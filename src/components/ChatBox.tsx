import { aiFetch } from '../utils/aiClient';
import { HELPLINE_DIRECTORY_URL, helplineDirectoryLabel, helplineNumbers } from '../utils/supportLine';
import { chatSafetyDecision, idiomaSeguranca } from '../utils/chatSafety';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChatPanel, CHAT_MSGS_VISIVEIS, type ChatModo, type ChatMsg } from './ChatPanel';
import { CHAT_ERR, MIC_ERR, copiaErro, micErroPorStatus } from '../utils/chatErrorCopy';
import { audioExtension } from '../utils/audioFile';
import { fetchServerConfig, peekServerConfig } from '../utils/serverConfig';
import { Icon } from './ui/Icon';
import { toast } from 'sonner';
import { type AISettings } from './AISettingsModal';
import { type Language, tx } from '../utils/i18n';
import { detectMessageCategory } from '../utils/chatKeywords';
import { ChatActionCard } from './ChatActionCard';
import { parseChatActions, isCreateAction, type CreateAction } from '../utils/chatActions';
import { FEEDBACK_ASK, type BehaviorSummary } from '../utils/chatBehavior';
import { runChatLook, type ChatLookRef } from '../utils/chatLook';
import { applySpritePose, getSpritePose } from '../utils/spritePose';
import { readLocal, writeLocal } from '../utils/safeStorage';
import '../styles/lazy/ChatBox.css';

interface ChatBoxProps {
  petName: string;
  mood: 'idle' | 'happy' | 'tired';
  evolutionStage: string;
  dominantBranch?: string;
  useAI: boolean;
  onSendMessage: (response: string) => void;
  aiSettings?: AISettings;
  language?: Language;
  /** WP3.1 — o estado de AGORA, em INTEIROS (contrato `CONTEXT_SCHEMA` de
   *  `functions/api/chat.js`). Nunca texto: `soulGoal`/`soulStruggle` não
   *  passam por rota de IA (D8). Ausente = o pet responde sem contexto, que é
   *  o comportamento antigo e continua válido. */
  chatContext?: {
    hp?: number;
    energy?: number;
    bond?: number;
    daysAway?: number;
    /** Humor do dia normalizado para 0..4 (a `MoodValue` é 1..5). */
    moodToday?: number;
  };
  /** Criação proposta pelo chat e CONFIRMADA no cartão. `'cap'` = o teto do plano recusou; `'declined'` = a pessoa respondeu "Você tem razão" ao modal de sugestão de limite (sem aviso). */
  onChatCreate?: (action: CreateAction) => 'ok' | 'cap' | 'declined' | Promise<'ok' | 'cap' | 'declined'>;
  /** A pessoa contou que o dia foi difícil/atípico: o app abre o modal se ela tem direito. */
  onUnusualDay?: () => void;
  /** Aparência, idioma e som do app para os comandos da conversa (`utils/chatLook.ts`). Sem isto, o pedido segue para a conversa. */
  appLook?: ChatLookRef;
  /** Resumo agregado do comportamento recente. Lido SÓ quando a pessoa pergunta
   *  como está indo (ou no feedback proativo opt-in) — nunca a cada mensagem. */
  getBehavior?: () => BehaviorSummary | Promise<BehaviorSummary>;
  /** A pessoa MANDOU uma mensagem ao Soulmon (qualquer uma; sem olhar o conteúdo). Não dispara na resposta local da ponte nem sem rede. */
  onUserMessage?: () => void;
  /** Pedido de foco no campo (missão "Conte como você está se sentindo"): `Date.now()` do toque; só vale por 4 s (remontar a Home não refoca). */
  focusRequest?: number;
  /** Beta12/C2 — sprite equipado, mostrado no canto da tela cheia do chat. */
  spriteSrc?: string;
  /** Moldura de avatar equipada. */
  frameId?: string | null;
}

/** Chave do dia do último feedback proativo. Só local; nada vai ao servidor. */
const FEEDBACK_DAY_KEY = 'soulmon-chat-feedback-day';

/** Sem conexão: o chat não grava a troca nem apaga o texto digitado. */
class SemRede extends Error {}

/** Qualquer superfície que se declara diálogo: ao entrar no documento, o painel do chat sai de cena. */
const DIALOGO = '[role="dialog"],[role="alertdialog"],[aria-modal="true"]';

export function ChatBox({
  petName,
  mood,
  evolutionStage,
  dominantBranch,
  useAI,
  onSendMessage,
  aiSettings,
  onChatCreate,
  onUnusualDay,
  appLook,
  getBehavior,
  chatContext,
  onUserMessage,
  focusRequest,
  spriteSrc,
  frameId,
  language = 'en-US',
}: ChatBoxProps) {
  const [inputValue, setInputValue] = useState('');
  /* Beta12 / C1+C2 — o painel (meia tela / tela cheia) e as mensagens VISÍVEIS.
     Memória de sessão como o `history` logo abaixo: `useState`, nada no save nem
     no `localStorage`. Fechar o painel (ou ir para a tela cheia e voltar) NÃO
     apaga a conversa, porque o `ChatBox` segue montado no dock da Home. A tela
     guarda até `CHAT_MSGS_VISIVEIS` (20); o servidor continua recebendo só os 3
     turnos do `history`. */
  const [modo, setModo] = useState<ChatModo>('barra');
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const msgIdRef = useRef(0);
  const anotar = (de: ChatMsg['de'], texto: string): number => {
    const id = ++msgIdRef.current;
    setMsgs(prev => [...prev, { id, de, texto }].slice(-CHAT_MSGS_VISIVEIS));
    return id;
  };
  /* A barra (campo + microfone + cartão de ação) mora num nó `host` que é MOVIDO
     entre o dock da Home e o painel: o React mantém o estado e o <input> (o mesmo
     elemento), então microfone, gravação e texto digitado sobrevivem à troca de
     modo. Só o foco precisa ser devolvido depois do movimento. */
  const [host] = useState<HTMLDivElement | null>(() => {
    if (typeof document === 'undefined') return null;
    const el = document.createElement('div');
    el.className = 'sm3-chat-host';
    return el;
  });
  const dockSlotRef = useRef<HTMLDivElement | null>(null);
  const painelSlotRef = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!host) return;
    const alvo = modo === 'barra' ? dockSlotRef.current : painelSlotRef.current;
    if (!alvo || host.parentNode === alvo) return;
    const ativo = document.activeElement as HTMLElement | null;
    const tinhaFoco = !!ativo && host.contains(ativo);
    alvo.appendChild(host);
    if (tinhaFoco && ativo) ativo.focus({ preventScroll: true });
  }, [host, modo]);
  const fecharChat = useCallback(() => {
    const ativo = document.activeElement as HTMLElement | null;
    if (ativo && host?.contains(ativo)) ativo.blur(); // some o teclado
    setModo('barra');
  }, [host]);
  /* O painel é transitório: fecha ao tocar FORA dele, quando o foco vai para fora (outra aba, outro painel) e quando qualquer
     diálogo/modal novo entra no documento. Escuta no documento (captura) e não cobre a tela com um backdrop: o painel de meia
     tela deixa o resto visível, e um backdrop engoliria o toque da navegação (o toque que fecha também chega ao destino).
     Nada aqui inertiza irmãos nem prende foco: só fecha, e o `useBackLayer` do painel segue cuidando do botão voltar. */
  useEffect(() => {
    if (modo === 'barra') return;
    const dentro = (n: EventTarget | null) => n instanceof Element && (!!n.closest('.sm3-chatpanel') || !!host?.contains(n));
    const fora = (e: Event) => { if (!dentro(e.target)) fecharChat(); };
    const obs = typeof MutationObserver !== 'undefined' ? new MutationObserver(muts => {
      for (const m of muts) {
        for (const n of Array.from(m.addedNodes)) {
          if (!(n instanceof Element) || n.closest('.sm3-chatpanel') || n.querySelector('.sm3-chatpanel')) continue;
          if (n.matches(DIALOGO) || n.querySelector(DIALOGO)) { fecharChat(); return; }
        }
      }
    }) : null;
    obs?.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('pointerdown', fora, true);
    document.addEventListener('focusin', fora, true);
    return () => {
      obs?.disconnect();
      document.removeEventListener('pointerdown', fora, true);
      document.removeEventListener('focusin', fora, true);
    };
  }, [modo, host, fecharChat]);
  /* WP3.1 — MEMÓRIA DE SESSÃO, e só de sessão.
     Sem isto o `getPetResponse` perguntava "E você?" e processava a resposta
     como se fosse a primeira frase da conversa — o pet perguntava e não
     escutava. Três trocas é o que o servidor aceita (`CHAT_MEMORY_TURNS`), e
     quem corta de verdade é ELE: este estado é conveniência, não contrato.
     Mora em `useState` de propósito — nada disto vai para o save nem para o
     `localStorage`. Fechou o app, a conversa acabou. */
  const [history, setHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const lembrar = (papel: 'user' | 'assistant', texto: string) =>
    setHistory(prev => [...prev, { role: papel, content: texto }].slice(-6));
  const [isLoading, setIsLoading] = useState(false);
  /* Propostas do modelo aguardando o toque da pessoa. Só vive em memória: fechou
     o app, a proposta some — nada é criado por omissão. */
  const [pending, setPending] = useState<CreateAction[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  /* No TOPO de propósito: `isPt` é lido pelos handlers de erro logo abaixo
     (microfone, transcrição, IA). Declarado no fim do componente, como estava,
     ele só não explodia porque handler roda depois da pintura — bastava alguém
     chamar um deles durante o render para virar zona morta temporal. */
  const isPt = language === 'pt-BR';
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  /* O microfone só EXISTE quando o servidor tem provedor de transcrição
     (`/api/config` → `transcribeAvailable`; ver `utils/serverConfig.ts`).
     `null` = ainda não perguntamos.

     Decisão do dono (19/10/2026): o botão só aparece quando `/api/transcribe`
     está disponível, alinhado ao CLAUDE.md. `null` (ainda não perguntamos) e
     `false` se comportam igual: sem microfone, o botão fica como "enviar".
     Quem já tem a resposta desta sessão (`peekServerConfig`, sem rede) nasce
     com o valor certo. */
  const [micDisponivel, setMicDisponivel] = useState<boolean | null>(() => peekServerConfig()?.transcribeAvailable ?? null);

  /* ⚠️ NÃO no `mount`. O `CompanionHUD` fica montado na Home o tempo todo, e
     existe um guard que exige que montá-lo não toque a rede — buscar a
     configuração ali seria uma requisição por abertura do app para um valor que
     só importa quando a pessoa vai usar o chat. A busca acontece na primeira
     INTERAÇÃO com a barra (foco ou toque no campo); até lá não há microfone. */
  const garantirConfig = useCallback(async () => {
    const { transcribeAvailable } = await fetchServerConfig();
    setMicDisponivel(transcribeAvailable);
    return transcribeAvailable;
  }, []);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  /* O microfone aberto agora. O `CompanionHUD` (dono deste componente) desmonta
     quando a pessoa sai da Home: sem isto a gravação seguia viva — microfone do
     aparelho ligado e `chunks` crescendo sem teto — até fechar o app. Ao
     desmontar: para o gravador, solta as trilhas e marca o `onstop` como
     abandonado (um áudio que ninguém vai ver não é transcrito nem enviado). */
  const micRef = useRef<{ recorder: MediaRecorder; stream: MediaStream; abandoned: boolean } | null>(null);
  const vivoRef = useRef(true);
  const limiteRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    vivoRef.current = true; // StrictMode monta, desmonta e monta de novo
    return () => {
      vivoRef.current = false;
      if (limiteRef.current) { clearTimeout(limiteRef.current); limiteRef.current = null; }
      const m = micRef.current;
      if (!m) return;
      m.abandoned = true;
      try { if (m.recorder.state !== 'inactive') m.recorder.stop(); } catch { /* já parado */ }
      m.stream.getTracks().forEach(track => track.stop());
      micRef.current = null;
    };
  }, []);
  
  // Anti-autofill trick
  const [isInputReadOnly, setIsInputReadOnly] = useState(true);
  const campoRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (!focusRequest || Date.now() - focusRequest > 4000) return;
    setIsInputReadOnly(false);
    // A folha de Missões ainda está fechando: o foco espera ela soltar o foco dela.
    const t = setTimeout(() => {
      const el = campoRef.current;
      if (!el) return;
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { /* sem scroll suave: o foco basta */ }
      el.focus({ preventScroll: true });
    }, 150);
    return () => clearTimeout(t);
  }, [focusRequest]);
  /* minimal-ui F2 — o TERMINAL: o `_` pisca colado no `>` e SOME quando a
     pessoa começa a escrever (foco ou texto no campo), como no mock aprovado. */
  const [focado, setFocado] = useState(false);
  const [randomName] = useState(`chat-${Math.random().toString(36).substring(7)}`);

  // Soulmon responses based on keywords and mood
  const getPetResponse = (userMessage: string): string => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const category = detectMessageCategory(userMessage);
    // Respostas locais bilíngues. Antes só existiam em inglês, então TODO
    // usuário brasileiro conversava com um pet que respondia noutro idioma.
    const pt = language === 'pt-BR';

    switch (category) {
      case 'greeting':
        return pt
          ? pick([`Oi! Como você tá hoje?`, `Ei! Que bom te ver!`, `Olá! Tudo bem por aí?`, `Opa! Você apareceu!`, `Eaí! Como foi o dia?`])
          : pick([`Hello! How are you today?`, `Hey! Good to see you!`, `Hi! All good over there?`, `Yo! You showed up!`, `Hey! How was your day?`]);
      case 'farewell':
        // Sem "não suma!": culpa por ir embora contradiz o perdão de ausência.
        return pt
          ? pick([`Até mais!`, `Tchau! Vou ficar por aqui.`, `Até logo!`, `Vai com calma!`, `Volta quando der.`])
          : pick([`See you!`, `Bye! I'll be around.`, `Later!`, `Take it easy!`, `Come back whenever.`]);
      case 'feeling':
        if (mood === 'happy') return pt ? pick([`Muito bem!`, `Ótimo!`, `Tô radiante!`, `Feliz demais!`]) : pick([`Very happy!`, `Great!`, `Feeling amazing!`, `So happy!`]);
        if (mood === 'tired') return pt ? pick([`Meio cansado...`, `*bocejo*`, `Preciso de energia!`]) : pick([`A bit tired...`, `*yawn*`, `Need some energy!`]);
        return pt ? pick([`Tô bem!`, `Tranquilo!`, `De boa!`, `Por aqui, tudo certo.`]) : pick([`I'm good!`, `All chill!`, `Doing fine!`, `All good here.`]);
      case 'encouragement':
        return pt ? pick([`Bora!`, `Isso!`, `Tamo junto!`, `Vai dar certo!`]) : pick([`Let's go!`, `That's it!`, `We're in this together!`, `It'll work out!`]);
      case 'compliment':
        return pt ? pick([`Obrigado!`, `Que fofo!`, `Aww!`, `Você também!`, `Hehe!`]) : pick([`Thank you!`, `How sweet!`, `Aww!`, `You too!`, `Hehe!`]);
      case 'affection':
        return pt ? pick([`Também te amo!`, `Eu também!`, `Aww!`, `Fico feliz!`]) : pick([`Love you too!`, `Me too!`, `Aww!`, `That makes me happy!`]);
      case 'food':
        // Antes respondia "Complete tasks!" — o pet transformava conversa
        // casual em cobrança de produtividade.
        return pt ? pick([`Também tô com fominha!`, `Comida é a melhor parte.`, `Adoro a hora do lanche.`, `Que fome, hein!`]) : pick([`I'm peckish too!`, `Food is the best part.`, `I love snack time.`, `Hungry, huh!`]);
      case 'evolution':
        return pt ? pick([`Ainda não, mas tô chegando lá!`, `Mal posso esperar!`, `Sinto que tá vindo!`, `No meu tempo.`]) : pick([`Not yet, but I'm getting there!`, `Can't wait!`, `I feel it coming!`, `In its own time.`]);
      case 'name':
        return pt ? pick([`Sou o ${petName}!`, `${petName}!`, `${petName}, ao seu dispor!`]) : pick([`I'm ${petName}!`, `${petName}!`, `${petName}, at your service!`]);
      case 'task':
        return pt ? pick([`Uma de cada vez.`, `No seu ritmo.`, `Adoro te ver fazendo as suas coisas.`, `O que der hoje, tá bom.`]) : pick([`One at a time.`, `At your pace.`, `I love watching you do your thing.`, `Whatever fits today is fine.`]);
      case 'time':
        return pt ? pick([`Dia novo!`, `O tempo voa!`, `Aproveita!`, `Mais uma volta juntos.`]) : pick([`A new day!`, `Time flies!`, `Enjoy it!`, `Another round together.`]);
      case 'help':
        return pt ? pick([`Tô aqui.`, `A gente resolve.`, `Conta comigo.`, `Lado a lado.`]) : pick([`I'm here.`, `We'll figure it out.`, `Count on me.`, `Side by side.`]);
      case 'sad':
        // O pool antigo respondia "Don't be sad!", "Cheer up!", "You're
        // strong!" — invalidação direta do sentimento. O mesmo registro que
        // utils/mood.test.ts já proíbe no resumo de humor.
        return pt ? pick([`Tô aqui.`, `Pode falar.`, `Não precisa estar bem agora.`, `Fico com você.`, `Sinto muito.`]) : pick([`I'm here.`, `You can talk.`, `You don't have to be okay right now.`, `I'll stay with you.`, `I'm sorry.`]);
      case 'happy':
        return pt ? pick([`Fico feliz também!`, `Que energia boa!`, `Adorei ouvir isso.`, `Tô sorrindo aqui.`]) : pick([`That makes me happy too!`, `What good energy!`, `Love hearing that.`, `I'm smiling here.`]);
      case 'yes':
        return pt ? pick([`Isso!`, `Boa!`, `Sabia!`, `Combinado!`]) : pick([`That's it!`, `Nice!`, `I knew it!`, `Deal!`]);
      case 'no':
        return pt ? pick([`Tudo bem!`, `Entendi.`, `Sem problema.`, `Beleza.`]) : pick([`That's alright!`, `I understand.`, `No problem.`, `Okay.`]);
      case 'question':
        return pt
          ? pick([`Boa pergunta!`, `Deixa eu pensar... hmm...`, `Nunca tinha pensado nisso!`, `Não sei muito disso, mas quero aprender!`, `O que você acha?`])
          : pick([`Good question!`, `Let me think... hmm...`, `Never thought about that!`, `I don't know much about it, but I want to learn!`, `What do you think?`]);
      default: {
        if (Math.random() < 0.25) {
          // Sem "fez as tarefas?": o pet parava a conversa para interrogar.
          return pt
            ? pick([`E você?`, `Como tá indo?`, `Me conta mais.`, `Tá tudo bem?`, `Quer conversar?`])
            : pick([`And you?`, `How's it going?`, `Tell me more.`, `Are you okay?`, `Want to talk?`]);
        }
        if (mood === 'happy') return pt ? pick([`Adorei!`, `Legal!`, `Hehe!`, `Que bom!`, `Massa!`]) : pick([`Love it!`, `Cool!`, `Hehe!`, `That's good!`, `Nice!`]);
        if (mood === 'tired') return pt ? pick([`Hmm...`, `Tá...`, `Zzz...`, `Devagarinho...`]) : pick([`Hmm...`, `Okay...`, `Zzz...`, `Slowly...`]);
        return pt ? pick([`Entendi!`, `Hmm...`, `Me conta mais!`, `Tô ouvindo!`, `Saquei!`, `Fala aí!`]) : pick([`I see!`, `Hmm...`, `Tell me more!`, `I'm listening!`, `Got it!`, `Go on!`]);
      }
    }
  };

  // AI-powered response using Groq API
  const getAIResponse = async (userMessage: string): Promise<string> => {
    // Sem rede de saída: nem tenta; quem chamou devolve o texto ao campo.
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new SemRede();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await aiFetch('/api/chat', {
        message: userMessage,
        petName,
        mood,
        evolutionStage,
        dominantBranch,
        language,
        aiSettings,
        context: chatContext,
        history,
        actions: true,
        // Só vai quando a pessoa PERGUNTA como está indo (minimização).
        behavior: getBehavior && FEEDBACK_ASK.test(userMessage) ? await getBehavior() : undefined,
      }, { signal: controller.signal });

      if (!response.ok) {
        /* 429 = cota do dia (`_aiGuard`) ou os provedores gratuitos no limite
           (`ai-busy`). Não é falha: o próprio Soulmon diz que está cansado. */
        if (response.status === 429) return copiaErro(CHAT_ERR.busy, isPt);
        /* 502 'ai-upstream' = o provedor recusou o pedido (4xx) nas duas tentativas.
           Não é a rede do usuário caindo: mesma voz calma do "cansado". */
        if (response.status === 502) return copiaErro(CHAT_ERR.upstream, isPt);
        if (import.meta.env.DEV) console.error('AI API error:', await response.clone().text().catch(() => ''));
        const erro = (await response.clone().json().catch(() => null))?.error;
        /* Conta/acesso/app = toast (fala o app), e o chat local segue respondendo.
           500 'AI not configured' / 503 'chat-disabled' (kill-switch do dono) =
           "desligado de propósito", não falha. */
        const aviso = response.status === 401 ? CHAT_ERR.unauthenticated
          : (response.status === 403 && erro === 'beta-closed') ? CHAT_ERR.betaClosed
          : (response.status === 400 && erro === 'missing-save-id') ? CHAT_ERR.missingSaveId
          : ((response.status === 500 && erro === 'AI not configured') || (response.status === 503 && erro === 'chat-disabled')) ? CHAT_ERR.notSwitchedOn
          : null;
        if (aviso) {
          toast.warning(copiaErro(aviso, isPt));
          return getPetResponse(userMessage);
        }
        // Demais 5xx/4xx: o próprio Soulmon diz que perdeu o fio.
        return copiaErro(CHAT_ERR.serverError, isPt);
      }

      const data = await response.json();

      /* AÇÕES PROPOSTAS. Revalidadas aqui (a rede não é confiável, nem a nossa).
         Criar → vira CARTÃO e espera o toque; nada é gravado agora. Pose
         (virar/voar/pousar) é cosmética e reversível: aplica direto, com "Desfazer". */
      const acoes = parseChatActions(data?.actions);
      const criar = acoes.filter(isCreateAction);
      if (criar.length && onChatCreate) setPending(criar);
      /* A pose lida do estado só muda no próximo render: com 2+ ações na mesma
         resposta (ex.: virar e voar), reler `getSpritePose()` a cada volta daria
         a pose VELHA — o "Desfazer" da 2ª desfazia também a 1ª. Acompanha local. */
      let poseAtual = getSpritePose();
      for (const a of acoes) {
        if (isCreateAction(a)) continue;
        if (a.type === 'unusual_day') { onUnusualDay?.(); continue; }
        const antes = poseAtual;
        const patch = a.type === 'flip_soulmon' ? { flipX: !antes.flipX } : { altitude: a.type === 'fly' ? 'air' as const : 'ground' as const };
        applySpritePose(patch);
        poseAtual = { ...antes, ...patch };
        toast(tx('Pronto.', 'Done.'), {
          action: { label: tx('Desfazer', 'Undo'), onClick: () => { applySpritePose(antes); } },
        });
      }

      // Resposta sem texto (corpo {}, vazio, não-string): vira a resposta local
      // em vez de undefined — que ia para o balão e envenenava o history.
      if (typeof data?.response !== 'string' || !data.response.trim()) return getPetResponse(userMessage);
      return data.response;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return copiaErro(CHAT_ERR.serverError, isPt);
      // fetch sem rede rejeita com TypeError.
      if (error instanceof TypeError) throw new SemRede();
      if (import.meta.env.DEV) console.error('Failed to get AI response:', error);
      return copiaErro(CHAT_ERR.serverError, isPt);
    } finally {
      clearTimeout(timeout);
    }
  };

  /* A pessoa tocou em "Criar": só aqui a proposta vira dado, pelo portão único
     do App. Teto do plano recusou → aviso sem culpa e o cartão fica. */
  const confirmarCriacao = async (acao: CreateAction) => {
    const r = await onChatCreate?.(acao);
    if (r === 'ok') {
      setPending(prev => prev.slice(1));
      toast.success(tx('Criado.', 'Created.'));
    } else if (r !== 'declined') {
      toast.warning(tx('Não coube no seu plano agora. Dá para trocar por algo que já existe.', "That doesn't fit your plan right now. You can swap it for something you already have."));
    }
  };

  /* FEEDBACK PROATIVO — opt-in (Configurações do chat), no máximo 1x por dia, e
     SÓ quando a pessoa chega ao campo: nunca push, nunca notificação (o lembrete
     das 21h saiu por ser cobrança). Sem resposta de IA, não mostra nada. */
  const feedbackProativo = async () => {
    if (!useAI || !getBehavior || !(aiSettings as { proactiveFeedback?: boolean } | undefined)?.proactiveFeedback) return;
    const hoje = new Date().toDateString();
    if (readLocal(FEEDBACK_DAY_KEY) === hoje) return;
    writeLocal(FEEDBACK_DAY_KEY, hoje); // marca ANTES: falha de rede não vira insistência
    try {
      const r = await aiFetch('/api/chat', {
        mode: 'feedback', petName, mood, evolutionStage, dominantBranch, language, aiSettings, context: chatContext,
        behavior: await getBehavior(),
      });
      if (!r.ok) return;
      const d = await r.json();
      if (typeof d?.response === 'string' && d.response.trim()) { anotar('pet', d.response); onSendMessage(d.response); }
    } catch { /* silencioso: é um extra */ }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue;
    setInputValue('');
    const userMsgId = anotar('user', userMessage);

    /* WP3.9 (decisão D16) — A PONTE, antes de tudo.
       A checagem vem ANTES do `setIsLoading` e antes de qualquer rede: se a
       mensagem pede a ponte, ela **não sai do aparelho**. Nem para a IA, nem
       para telemetria, nem para o save. Quem escreveu aquilo não vira dado.
       A resposta é local, fixa, na voz do pet, sem alarme e sem push. */
    const safety = chatSafetyDecision(userMessage, idiomaSeguranca(language));
    if (safety.kind === 'local') {
      anotar('pet', safety.reply);
      onSendMessage(safety.reply);
      return;
    }

    /* COMANDO de aparência ("modo escuro"): resolvido no aparelho, sem IA e sem rede. */
    const look = appLook && runChatLook(userMessage, petName, appLook);
    if (look) {
      anotar('pet', look.fala);
      onUserMessage?.();
      onSendMessage(look.fala);
      if (look.undo) {
        // Quando a troca remonta as telas, a conversa e o balão somem: o toast espera e leva a fala.
        const avisar = () => toast(look.remonta ? look.fala : tx('Pronto.', 'Done.'), { action: { label: tx('Desfazer', 'Undo'), onClick: look.undo! } });
        if (look.remonta) setTimeout(avisar, 0); else avisar();
      }
      return;
    }

    setIsLoading(true);

    try {
      let response: string;
      
      if (useAI) {
        // Try AI response first
        // Rede de segurança: o aborto de 25 s só cobre o fetch; token do Firebase (`authStateReady`/`getIdToken`)
        // ou `getBehavior` pendurados deixavam o "..." e o campo travados para sempre.
        let alarme: ReturnType<typeof setTimeout> | undefined;
        response = await Promise.race([
          getAIResponse(userMessage),
          new Promise<string>(resolve => { alarme = setTimeout(() => resolve(copiaErro(CHAT_ERR.serverError, isPt)), 35000); }),
        ]).finally(() => clearTimeout(alarme));
      } else {
        // Use keyword-based response
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        response = getPetResponse(userMessage);
      }

      lembrar('user', userMessage);
      lembrar('assistant', response);
      anotar('pet', response);
      onUserMessage?.();
      onSendMessage(response);
    } catch (error) {
      if (error instanceof SemRede) {
        // Mensagem não saiu: devolve o texto ao campo e avisa por toast.
        setMsgs(prev => prev.filter(m => m.id !== userMsgId));
        setInputValue(userMessage);
        toast.warning(copiaErro(CHAT_ERR.offline, isPt));
        return;
      }
      if (import.meta.env.DEV) console.error('Error sending message:', error);
      onUserMessage?.();
      const oops = tx('Ops... deu algo errado aqui!', 'Oops... something went wrong!');
      anotar('pet', oops);
      onSendMessage(oops);
    } finally {
      setIsLoading(false);
    }
  };

  /* `onKeyDown` e não `onKeyPress`: o evento `keypress` está DEPRECADO e não
     é disparado por todo teclado virtual/IME de Android. Mesmo contrato —
     Enter envia, Shift+Enter não. */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle audio recording
  const handleMicClick = async () => {
    if (isLoading) return;
    /* Ainda não sabemos se há provedor: perguntar AQUI é o que impede uma
       gravação inteira que morreria no envio. `fetchServerConfig` já é uma
       requisição por sessão, então isto não custa nada depois da primeira. */
    if (!isRecording && !(await garantirConfig())) {
      toast.error(tx('O recado falado não está disponível agora. Dá para escrever aqui do mesmo jeito.', 'Spoken messages are not available right now. You can still type here.'));
      return;
    }
    if (isRecording) {
      // Stop recording
      if (mediaRecorder) {
        if (limiteRef.current) { clearTimeout(limiteRef.current); limiteRef.current = null; }
        mediaRecorder.stop();
        setIsRecording(false);
      }
    } else {
      // Start recording
      /* Sem motor de gravação na plataforma (WebView antigo, contexto não
         seguro): avisar em vez de ficar "ativo e mudo". */
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        toast.error(copiaErro(MIC_ERR.noEngine, isPt));
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Desmontou enquanto a permissão estava aberta: ninguém vai parar isto.
        if (!vivoRef.current) { stream.getTracks().forEach(track => track.stop()); return; }
        
        // Use audio/webm with opus codec for better compatibility
        const options = { mimeType: 'audio/webm;codecs=opus' };
        let recorder: MediaRecorder;
        
        try {
          recorder = new MediaRecorder(stream, options);
        } catch (e) {
          // Fallback to default if opus not supported
          if (import.meta.env.DEV) console.log('Opus codec not supported, using default');
          try {
            recorder = new MediaRecorder(stream);
          } catch (e2) {
            // Sem gravador nenhum: o microfone recém-aberto não pode ficar ligado.
            stream.getTracks().forEach(track => track.stop());
            throw e2;
          }
        }
        
        const chunks: Blob[] = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunks.push(e.data);
          }
        };

        const mic = { recorder, stream, abandoned: false };
        recorder.onstop = async () => {
          if (limiteRef.current) { clearTimeout(limiteRef.current); limiteRef.current = null; }
          // Solta o microfone ANTES de transcrever: a transcrição pode levar
          // até 30 s e o aparelho não deve mostrar "microfone em uso" nesse
          // tempo todo (antes as trilhas só paravam depois do `await`).
          stream.getTracks().forEach(track => track.stop());
          if (micRef.current === mic) micRef.current = null;
          if (mic.abandoned) return; // o chat foi desmontado: nada a transcrever

          setIsLoading(true);

          const audioBlob = new Blob(chunks, { type: recorder.mimeType });
          if (import.meta.env.DEV) console.log('Audio recorded:', { size: audioBlob.size, type: audioBlob.type, chunks: chunks.length });

          await transcribeAudio(audioBlob);
        };

        // Start recording
        recorder.start();
        /* Limite de 60 s (decisão do dono): para sozinho e segue para o envio.
           Limpa no stop manual e ao desmontar. */
        limiteRef.current = setTimeout(() => {
          limiteRef.current = null;
          if (vivoRef.current) { setIsRecording(false); toast.info(copiaErro(MIC_ERR.autoStop60, isPt)); }
          if (recorder.state !== 'inactive') recorder.stop();
        }, 60_000);
        micRef.current = mic;
        setMediaRecorder(recorder);
        setIsRecording(true);
        toast.info(copiaErro(MIC_ERR.recording, isPt));
      } catch (error) {
        /* Antes isto virava uma "mensagem do usuário" no chat; agora é aviso.
           NotAllowedError no Android também vem do WebView negando o pedido
           quando falta MODIFY_AUDIO_SETTINGS no manifesto (Capacitor exige). */
        const nome = error instanceof Error ? error.name : '';
        if (import.meta.env.DEV) console.warn('Microphone access issue:', error);
        toast.error(copiaErro(
          nome === 'NotAllowedError' || nome === 'SecurityError' ? MIC_ERR.denied
            : nome === 'NotFoundError' || nome === 'NotReadableError' ? MIC_ERR.noDevice
            : MIC_ERR.noEngine,
          isPt));
      }
    }
  };

  // Transcribe audio using server endpoint
  const transcribeAudio = async (audioBlob: Blob) => {
    const controller = new AbortController();
    /* 30 s no cliente de propósito: o servidor corta em 25 s, então o erro dele
       chega antes e o cliente só aborta se a rede travar. */
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, `voice.${audioExtension(audioBlob.type)}`);
      formData.append('language', language.split('-')[0]);

      // mesma origem; a credencial do provedor fica no servidor
      /* Desde 11/10/2026 a rota exige o ID token (deixou de ser anônima). */
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new TypeError('offline');
      const { authHeaders } = await import('../utils/auth');
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: await authHeaders(),
        body: formData,
        signal: controller.signal,
      });

      if (!response.ok) {
        if (import.meta.env.DEV) console.error('Transcription failed:', response.status);
        /* "Tente de novo" é MENTIRA para dois destes: um áudio de 4 MB vai
           falhar igual na segunda vez, e quem levou 429 precisa esperar, não
           repetir. A rota já distingue os casos (ver
           `functions/api/transcribe.js`); a tela passa a distinguir também. */
        const erro = (await response.clone().json().catch(() => null))?.error;
        toast.error(copiaErro(micErroPorStatus(response.status, erro), isPt));
        return;
      }

      const data = await response.json();
      const transcribedText = data.text || '';

      if (transcribedText.trim()) {
        setInputValue(transcribedText);
      } else {
        const naoEntendi = tx('Não consegui entender o áudio 🤔', 'Could not understand the audio 🤔');
        anotar('pet', naoEntendi);
        onSendMessage(naoEntendi);
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        toast.error(copiaErro(MIC_ERR.serverError, isPt));
      } else if (error instanceof TypeError || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        toast.error(copiaErro(MIC_ERR.offline, isPt));
      } else {
        if (import.meta.env.DEV) console.error('Transcription error:', error);
        toast.error(copiaErro(MIC_ERR.serverError, isPt));
      }
    } finally {
      clearTimeout(timeout);
      setIsLoading(false);
    }
  };

  const hasText = inputValue.trim().length > 0;
  /* O rótulo acompanha a AÇÃO do botão único (enviar / gravar / parar), e há
     um estado para o envio em curso — antes o spinner ficava com o rótulo
     "Enviar mensagem", que é o que o leitor de tela anunciava enquanto a
     resposta não chegava. */
  const actionLabel = isLoading
    ? tx('Enviando mensagem…', 'Sending message…')
    : hasText || !micDisponivel
      ? tx('Enviar mensagem', 'Send message')
      : isRecording
        ? tx('Parar gravação', 'Stop recording')
        : tx('Gravar mensagem', 'Record message');

  const barra = (
    /* MIGRADO para `--sm2-*` (`.sm2-chatbar` / `.sm2-chat-input` /
       `.sm2-chat-btn`, no fim do `index.css`).

       Estas três classes eram a última linguagem `sm-px-*` da Home: como a
       barra é `position: fixed`, a moldura de cobre chanfrada aparecia em
       100% da tela mais vista do app, ao lado de superfícies já migradas.
       Some junto o hack que redefinia `--sm-px-cyan` no elemento raiz — o
       ciano do kit tinha UM valor nos dois temas e dava ~1,4:1 no claro;
       agora o foco e o hover saem de `--sm2-primary-ink`/`--sm2-primary-soft`,
       que respondem ao tema e estão medidos na nota do `index.css`. */
    <div
      className="sm2-chatbar sm3-chatbar"
      /* O foco mora na BARRA inteira (campo, botão e o link de apoio): sair do
         campo para tocar no link não pode esconder o link antes do toque. */
      onFocus={() => { setFocado(true); setModo(m => (m === 'barra' ? 'meia' : m)); }}
      onPointerDown={() => { void garantirConfig(); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocado(false); }}
    >
      {/* O TERMINAL `>_` (minimal-ui F2): sempre aberto, o prompt `>` e o
          cursor `_` piscando à esquerda do campo. É um `<label>`: tocar em
          qualquer ponto da barra foca o campo. O `>` e o `_` são desenho
          (`aria-hidden`); o nome acessível do campo continua sendo o dele. */}
      {pending.length > 0 && onChatCreate && (
        <ChatActionCard
          key={JSON.stringify(pending[0])}
          action={pending[0]}
          isPt={isPt}
          onConfirm={confirmarCriacao}
          onDismiss={() => setPending(prev => prev.slice(1))}
        />
      )}
      <label className={`sm3-term${focado || inputValue ? ' sm3-term-digitando' : ''}`} data-terminal>
        <span className="sm3-term-prompt" aria-hidden="true">&gt;</span>
        {!(focado || inputValue) && (
          <span className="sm3-term-cur" aria-hidden="true" data-terminal-cursor>_</span>
        )}
        <input
          ref={campoRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { setIsInputReadOnly(false); void garantirConfig(); void feedbackProativo(); }}
          onBlur={() => setIsInputReadOnly(true)}
          readOnly={isInputReadOnly}
          /* NOME ACESSÍVEL. O `>_` é desenho, não rótulo — um leitor de tela
             o anunciaria como "maior que sublinhado". */
          aria-label={tx('Falar com seu Soulmon', 'Talk to your Soulmon')}
          /* NÃO usar `disabled` durante o envio: um controle focado que fica
             `disabled` joga o foco no `<body>` (medido). `aria-busy` anuncia o
             estado e o `handleSendMessage` já ignora envio repetido. */
          aria-busy={isLoading || undefined}
          autoComplete="new-password"
          data-form-type="other"
          spellCheck="false"
          autoCapitalize="off"
          name={randomName}
          id={randomName}
          /* Fonte MONO de dado (frase livre com acento) e o piso de 16px
             anti auto-zoom do iOS vivem em `.sm3-term-input` (index.css). */
          className="sm3-term-input"
          maxLength={200}
        />

        <button
          type="button"
          onClick={hasText || !micDisponivel ? handleSendMessage : handleMicClick}
          /* `aria-disabled`, nunca `disabled`: ver a nota do campo acima —
             desabilitar de verdade tira o botão da ordem de tabulação no meio
             do uso e derruba o foco. Os dois handlers já ignoram `isLoading`. */
          /* Sem texto E sem microfone, o botao nao tem acao nenhuma — mas
             continua no DOM: o comentario acima explica que o no do foco tem
             que ser estavel, e sumir com ele no meio da digitacao derrubaria o
             foco de quem navega por teclado. */
          aria-disabled={isLoading || (!hasText && !micDisponivel) || undefined}
          className="sm2-chat-btn"
          /* Paridade exata com o `&:disabled { opacity: .5 }` do
             `.sm2-chat-btn` (index.css), que o `aria-disabled` não dispara. */
          /* E3 (navegação do dono, 01/10/2026): campo VAZIO = microfone;
             com texto = enviar. Sem transcrição configurada não existe
             microfone (regra do `serverConfig`): com o campo vazio o botão
             fica INVISÍVEL e fora do toque (`visibility`, para a barra não
             mudar de largura) e volta como "enviar" na primeira letra. */
          style={isLoading
            ? { opacity: 0.5, cursor: 'default' }
            : (!hasText && !micDisponivel)
              ? { visibility: 'hidden' }
              : undefined}
          title={actionLabel}
          aria-label={actionLabel}
        >
          {isLoading ? (
            <Icon name="sync" size={32} tone="muted" className="animate-spin" />
          ) : hasText || !micDisponivel ? (
            <Icon name="send" size={32} weight={250} tone="primary" />
          ) : isRecording ? (
            <Icon name="stop_circle" size={32} fill={1} tone="danger" />
          ) : (
            <Icon name="mic" size={32} weight={250} tone="primary" />
          )}
        </button>
      </label>

      {/* A SUPERFÍCIE DE SUPORTE — parecer clínico de 21/09/2026.
          (`docs/NARRATIVA-COPY.md` §6; `docs/NARRATIVA-E-UNIVERSO.md` §16.)

          Por que ela mora AQUI e não nas Configurações: esta é a única tela do
          app onde a pessoa escreve texto livre e íntimo, para uma entidade que
          o produto apresenta como a alma dela, respondida por um modelo. Quem
          está mal às 2h da manhã não navega até Configurações — a frase precisa
          estar na tela em que ela está.

          Faz par com a cláusula SAFETY de `functions/api/chat.js`, que manda a
          criatura sair do personagem e encaminhar. Uma trava que encaminha para
          lugar nenhum é meia solução: aqui é o lugar.

          DISCRETA de propósito, e isso é decisão clínica, não de estética: um
          aviso de crise proeminente numa tela de bichinho virtual estigmatiza e
          assusta o uso normal. Texto pequeno, tom `muted`, sem ícone, sem caixa.

          A ORDEM da frase foi corrigida no parecer: o caminho vem primeiro, a
          limitação do produto depois — e a limitação é sobre O APP, nunca sobre
          a adequação de quem está lendo. A 1ª redação começava com "o Soulmon
          não é o lugar certo para isso" e foi reprovada: a pessoa acabou de se
          abrir, e a resposta começava dizendo que ela errou de lugar.

          SEM telefone e SEM nome de serviço, de propósito: caducam por país, e
          uma linha errada numa tela de crise pune quem teve a coragem de pedir
          ajuda. Se entra um diretório externo (e qual), é decisão do dono. */}
      {/* E2 (navegação do dono, 01/10/2026): a frase de apoio ("If you're
          going through a hard time…") SAIU da barra do chat — ela aparecia
          ao tocar no campo e mudava o layout (E1). ⚠️ REALOCAR DEPOIS: o dono
          vai decidir o lugar novo. O texto e o caminho continuam INTEIROS em
          `ChatSupportNote` (logo abaixo, exportado e sem consumidor por ora).
          O que continua valendo, e é a parte de SEGURANÇA: a ponte
          (`chatSafetyDecision`, antes de qualquer rede) responde com o CVV
          188 / findahelpline.com quando a mensagem pede ajuda, e o Refúgio
          (`refugio/SupportNote.tsx`) mantém a nota de apoio. */}
    </div>
  );

  /* Beta12/C1: tocar na barra abre o painel de meia tela. A barra em si vive no
     `host` (portal): no dock quando fechado, dentro do painel quando aberto. */
  return (
    <>
      <div ref={dockSlotRef} className="sm3-chat-dockslot" />
      {host && createPortal(barra, host)}
      {modo !== 'barra' && typeof document !== 'undefined' && createPortal(
        <ChatPanel
          modo={modo}
          msgs={msgs}
          petName={petName}
          spriteSrc={spriteSrc}
          frameId={frameId}
          isPt={isPt}
          carregando={isLoading}
          onFechar={fecharChat}
          onMaximizar={() => setModo('cheia')}
          onRestaurar={() => setModo('meia')}
          slotRef={painelSlotRef}
        />,
        document.body,
      )}
    </>
  );
}

/**
 * E2 — REALOCAR DEPOIS (decisão pendente do dono). A superfície de suporte do
 * parecer clínico de 21/09/2026, intacta, fora da barra do chat. Nenhum
 * consumidor hoje: quem for realocá-la importa daqui, sem reescrever o texto.
 */
export function ChatSupportNote({ isPt }: { isPt: boolean }) {
  return (
    <>
      {/* minimal-ui F2: com o terminal SEMPRE aberto no rodapé, a frase fica
          visível enquanto a pessoa ESCREVE (campo focado ou com texto) — é o
          momento em que o parecer quer o caminho na tela. Decisão de desenho
          registrada para o dono (PERGUNTAS-DO-DONO). */}
      <p className="sm2-chat-support">
        {tx('Num momento difícil, procure ajuda de verdade: serviço de saúde, linha de apoio ou alguém de confiança. O Soulmon não substitui isso.', "In a hard moment, reach out for real help: a health service, a support line or someone you trust. Soulmon is no substitute.")}
        {' '}
        {/* O CAMINHO — decisão do dono, 21/09/2026.
            Sem ele, a cláusula SAFETY de `functions/api/chat.js` manda procurar
            ajuda e não diz como chegar lá, o que transfere a pesquisa para
            quem está no estado em que iniciativa e função executiva estão mais
            comprometidas. O parecer clínico foi explícito: "nenhum caminho"
            não é opção.

            ⚠️ Esta lista é CURADA, ESTÁTICA e HUMANA — ela nunca pode sair do
            modelo. Um `llama-3.1-8b-instant` alucina número de telefone com
            facilidade, e número alucinado numa tela de crise pune quem teve a
            coragem de pedir ajuda. Por isso a cláusula SAFETY proíbe o modelo
            de citar qualquer número, serviço ou site: quem cita é esta linha.

            O diretório resolve POR PAÍS (é o que Apple e Google usam), e os
            dois serviços nomeados cobrem o público real medido do app. Manter
            só o diretório deixaria PT-BR e EN-US a um toque a mais do que
            precisam estar; manter só os dois deixaria todo o resto do mundo
            sem caminho nenhum. */}
        <a
          href={HELPLINE_DIRECTORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="sm2-chat-support-link"
        >
          {helplineDirectoryLabel(isPt, idiomaSeguranca(isPt ? 'pt-BR' : 'en-US'))}
        </a>
        {` · ${helplineNumbers(isPt, idiomaSeguranca(isPt ? 'pt-BR' : 'en-US'))}`}
      </p>
    </>
  );
}

