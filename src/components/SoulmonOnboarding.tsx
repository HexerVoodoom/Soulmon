import { isDesktopStore, noSalesLine } from '../utils/desktopStore';
import { DEMO_BUTTON_ENABLED } from '../utils/demoButton';
import { useState, useRef, useEffect, useMemo, lazy, Suspense, type CSSProperties } from 'react';
import { Icon } from './ui/Icon';
import { Viewport } from './ui/Viewport';
import { BackArrow } from './ui/BackArrow';
import { BirthCard } from './BirthCard';
import { getSpriteForStage } from '../utils/sprites';
// PROVISÓRIO (01/10/2026): wordmark recortado localmente do original do
// Gemini, com autorização explícita do dono, até chegar a versão com alfa real.
import { FUNCTION_NPC_ART, LOT_NPC_ART } from '../assets/soulmon/npcs';
import { functionNpcVoice } from '../utils/areaNpcVoice';
import logoUrl from '../assets/brand/final/logo-wordmark.png';
import { recommendStarterSet } from '../utils/recommend';
import { PixelIcon } from './ui/PixelIcon';
import { ACTIVITY_ICON_ART } from '../assets/soulmon/icones-ui/interacao';
import { suggestFirstTask, firstTaskFrom, type FirstTaskDraft } from '../utils/firstTaskSuggestion';
import { ACTIVITY_CATALOG } from '../data/activityCatalog';
import {
  LIFE_AREAS, LIFE_AREA_LABEL, STRUGGLE_LABEL, STRENGTH_LABEL,
  type LifeArea, type StruggleId, type StrengthId,
} from '../types/activityCatalog';
import { PLACEHOLDER_ART } from '../utils/placeholderArt';
import { SOUL_LINK_ARTE } from './SoulLinkCard';
import { CRIACAO_ART } from '../utils/criacaoEvolucaoArt';
import { ONBOARDING_VELADO as VELADO_BUILD } from './onboarding/sequencia/flag';
import { isInicioBB, isOnboardingVelado } from '../utils/bbStage';
import { elementoDoInicial, inicialDoBB } from '../utils/inicioBB';
import { Mergulho } from './onboarding/mergulho/Mergulho';
import { useUnlockPriceLabel } from '../utils/priceLabel';
import { pedirVagaRookie, type RookieExclusivo } from '../utils/freeRookie';
/* Build OU testador (o teste por pessoa só chega depois do login; lido a cada render/uso, não no load). */
const veladoLigado = () => VELADO_BUILD || isOnboardingVelado();
import { ROTEIRO, BERCO, ANCIAO, t as tVelado } from './onboarding/sequencia/copy';
import { urlDoAsset } from './onboarding/sequencia/assets';
import { soulmonIntroLines } from '../utils/soulmonIntro';
import { sizeNotice, sizeSeedOf } from '../utils/spriteScale';
import { getPassive, rollPetPassive } from '../utils/passives';
import { ScreenSkeleton } from './ui/ScreenSkeleton';
import { ModalSheet, sm2Button, sm2Hint, sm2Label, sm2Text, sm2TitleStyle, Field, FieldWarn, CheckRow, Chip, TimeField } from './form/FormKit';
import { DEFAULT_SLEEP_WINDOW, onboardingSleepWindow } from '../utils/restSetup';
import type { RestWindow } from '../utils/restWindow';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { readLocal, writeLocal, writeJson, removeLocal } from '../utils/safeStorage';
import { lerOraculo } from '../utils/leituraOraculo';
import { guardarRookiePendente } from '../utils/rookiePendente';
import { readOracleDraft, writeOracleDraft, clearOracleDraft } from '../utils/oracleDraft';
import { readGateDraft, writeGateDraft, clearGateDraft } from '../utils/gateDraft';
import {
  buildConsentRecord, isAgeBlocked, isConsentCurrent, MIN_AGE_YEARS,
  type ConsentRecord,
} from '../utils/consent';
import {
  generateOracleAsync, ORACLE_QUESTIONS, ELEMENT_INFO,
  type OracleInput, type OracleResult, type LText, type ElementId,
} from '../utils/oracle';
import { elementChoiceCandidates, falaDaIris, descricaoCurtaElemento } from '../utils/revealEscolha';
import { items as SOUL_TEST_ITEMS } from '../utils/soulProfile/personality/questions';
import type { Answers as SoulAnswers } from '../utils/soulProfile/personality/types';
import { cityLabel, type City } from '../utils/soulProfile/cities';
import { CityPicker } from './CityPicker';
import { SoulTestItem, itemHint, itemPrompt } from './SoulTestItem';
import { PREMADE_CHARACTERS, getDemoSprite } from '../utils/monetization';
import type { StarterId } from '../utils/sprites';
import { DEMO_BOND_LEVEL } from '../utils/demoMode';
import { fetchBetaFull, fetchEntitlement } from '../utils/entitlements';
import { isEmbedMode } from '../utils/embedMode';
import { checarContaExcluidaNoLogin, restaurarContaNoLogin, emailToSaveId } from '../utils/cloudSave';
import { usarIndicacao } from '../utils/community';
import { isBetaClosedNow } from '../utils/betaClosed';
import { parseInstalledBuild } from '../utils/appUpdate';
import { formatBirthDate, maskBirthDate, parseBirthDate } from '../utils/birthDate';
import {
  isAuthConfigured, getCurrentEmail, entrarComGoogle, codigoErroAuth, detalheErroAuth, type AuthErro,
} from '../utils/auth';
import { resolveLanguage, setTxLanguage, type Language, tx } from '../utils/i18n';
import { trocarIdiomaExtra } from '../utils/i18nLoader';
import { bandeiraDoIdioma, idiomasDoSeletor } from '../utils/idiomas';
import { BandeiraIdioma } from './BandeiraIdioma';
import { track, flush as flushTelemetry, onboardingStepCode, TELEMETRY_FUNNEL, TELEMETRY_PURCHASE_REASON, revealDurationBucket, unlockReasonCode } from '../utils/telemetry';
import { UnlockAccountModal } from './UnlockAccountModal';
import { RevealContaNaoPaga } from './RevealContaNaoPaga';
import { NpcSequence, type NpcSequenceLine } from './NpcSequence';
import { ConfirmDialog } from './ConfirmDialog';
import { OvoCristal, LuzBranca, useLuzDeChocar } from './OnboardingOvo';
import type { ActivityCategory } from '../types/attributes';
import { CategoryChips } from './CreateModal';

// Ferramenta interna de dev — não entra no bundle inicial da intro (mesmo
// motivo do lazy() em App.tsx).
const OraclePage = lazy(() => import('./OraclePage').then(m => ({ default: m.OraclePage })));

// ---------------------------------------------------------------------------
// SoulmonOnboarding — o ritual de nascimento do Soulmon: o jogador responde
// nome/nascimento + um quiz (uma pergunta por página) e, ao final, recebe SEU
// pet único. O reveal mostra apenas o NOME e uma descrição breve de quem ele é.
// Por último, um cadastro obrigatório de nickname (identidade pública na
// Biblioteca/Torneio) + e-mail (sync na nuvem entre aparelhos).
//
// Dois caminhos a partir da intro (monetização — utils/monetization.ts):
// 'oracle' = compra única (placeholder, ainda sem processador real) libera o
// ritual completo (nome/nascimento/quiz → personagem ÚNICO); 'demo' = escolhe
// um dos 3 personagens pré-prontos, pula o oráculo inteiro.
//
// ── A ROUPA NOVA (onda final da limpeza) ────────────────────────────────────
// Esta é a PRIMEIRA superfície do app e era a mais antiga: `sm-px-*`, `sm-card`,
// `sm-btn`, três blocos de `@keyframes` inline iguais, ícones `lucide-react` e
// texto a 11,5px. Passou pela mesma régua das outras telas:
//
//   · tokens `--sm2-*`, tipografia Cinzel (título) / Rubik (texto), PISO DE
//     12px — não existe mais `fontSize: 11.5`;
//   · UMA ação dominante por passo. O que foi cortado é o que não decidia nada:
//     os dois parágrafos de propaganda embaixo dos botões da intro (o preço já
//     está no rótulo do botão), a legenda dupla do cadastro e a repetição do
//     "modo demo" na escolha de personagem;
//   · glifos pela `<Icon>` (`arrow_back`/`arrow_forward`/`sync`, os três
//     conferidos no inventário de `src/styles/tokens.md`);
//   · `Suspense fallback={null}` do atalho de debug virou `ScreenSkeleton`.
//
// O QUE NÃO MUDOU, de propósito: o FLUXO. O ritual continua com as 6 perguntas
// e o teste longo tem 14 itens desde 11/10/2026 (eram 20; os comentários abaixo que falam em "20 itens"/"26 perguntas" são do desenho anterior — ver REGISTRO §27); são regra de PRODUTO, não roupa.
// A barra de progresso mantém o denominador corrigido (inclui o tutorial que
// vem depois) e o desconto do bloco de 20 para quem recusa o teste.
// ---------------------------------------------------------------------------

/**
 * Os `@keyframes` do giro do carregando. Existiam TRÊS blocos `<style>`
 * idênticos espalhados pelo componente (intro, gerando, cadastro); agora é um
 * só, montado uma vez. `prefers-reduced-motion` corta o giro — o ícone fica
 * parado e o texto ao lado continua dizendo o que está acontecendo, então
 * nenhuma informação vive só no movimento.
 */
const SPIN_CSS = `
@keyframes soulspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){[data-sm-spin]{animation:none !important}}
`;

/** O giro do carregando. `sync` está no inventário da fonte; `progress_activity` não. */
function Spinner({ size = 20 }: { size?: number }) {
  return (
    // O giro vive num `<span>` de fora e não na `<Icon>`: o componente de
    // ícone não repassa props soltas, e um seletor por ATRIBUTO (em vez de
    // classe) é o que mantém o `prefers-reduced-motion` funcionando sem
    // declarar classe nova — `index.css` tem outro dono e classe fantasma não
    // aplica nada e não avisa (footgun 1).
    <span
      data-sm-spin=""
      aria-hidden="true"
      style={{ display: 'inline-flex', animation: 'soulspin 1.1s linear infinite' }}
    >
      <Icon name="sync" size={size} />
    </span>
  );
}

/**
 * Todo `role=alert` do funil é ÂMBAR (canvas Onboarding-funil D-O7 / SIS-06):
 * filete 3px `gold-ink` + texto 14 `ink`. Nenhuma dessas mensagens é culpa
 * da pessoa (pop-up bloqueado, janela sem resposta, compra cancelada, loja
 * indisponível) — âmbar convida, vermelho acusa; `danger-ink` fica para o
 * irreversível. O `role=status` (boa notícia: reset enviado) leva o filete
 * em `primary-ink`.
 */
const alertStyle: CSSProperties = {
  ...sm2Text,
  margin: 0,
  paddingLeft: 12,
  borderLeft: '3px solid var(--sm2-gold-ink)',
};
const statusStyle: CSSProperties = { ...alertStyle, borderLeftColor: 'var(--sm2-primary-ink)' };

/** A4 (02/10/2026): no onboarding os títulos usam a fonte de TEXTO (Rubik) em
    vez da display (Cinzel), por legibilidade. H2 (rodada 4): peso 500 — o
    arquivo da Rubik só vai até 500, e o 600 herdado de `sm2TitleStyle` virava
    NEGRITO SINTÉTICO (borrado e arredondado, lido como a Fredoka antiga). Só aqui — o resto do app segue com
    Cinzel nos títulos. O estilo inline vence a família da classe `.sm2-title`. */
const tituloOnboarding: CSSProperties = { ...sm2TitleStyle, fontFamily: 'var(--sm2-font-text)', fontWeight: 500 };

/** As listas de opção do catálogo, na ordem do intersticial antigo. */
const STRUGGLE_IDS: StruggleId[] = ['comecar', 'constancia', 'esquecer', 'energia', 'ansiedade', 'distracao', 'tempo', 'perfeccionismo'];
const STRENGTH_IDS: StrengthId[] = ['disciplina', 'curiosidade', 'criatividade', 'sociabilidade', 'organizacao', 'energiaFisica', 'calma', 'persistencia'];
/** As falas da Ambra (§81, texto do dono, 15/10/2026): a apresentação (depois dos Termos) e a despedida (ao entrar na demo). */
const AMBRA_FALAS = {
  intro: {
    pt: 'Bem-vindo. Eu sou a Ambra. Aqui você vai encontrar as profundezas da sua alma e evoluir junto ao seu Soulmon. Vamos te conhecer primeiro.',
    en: "Welcome. I am Ambra. Here you will find the depths of your soul and evolve alongside your Soulmon. Let's get to know you first.",
  },
  demo: {
    pt: 'Muito bem! Você pode conhecer o seu Soulmon a qualquer momento. Bem-vindo.',
    en: 'Well done! You can meet your Soulmon at any time. Welcome.',
  },
} as const;
function toggleUpTo<T>(list: T[], value: T, max: number): T[] {
  if (list.includes(value)) return list.filter(v => v !== value);
  if (list.length >= max) return list;
  return [...list, value];
}

export type OnboardingCompleteData = {
  userName: string;
  /**
   * O nome que a PESSOA deu ao Soulmon depois de ele ser gerado. Opcional de
   * propósito: ausente = fica valendo o nome sugerido pelo oráculo
   * (`creature.baseName`). Quem já jogava nunca teve este campo, e um save
   * antigo não pode ser forçado a nada.
   */
  petName?: string;
  email: string;
  initialActivities: Array<{ name: string; category: ActivityCategory; emoji: string }>;
  /** O "porquê" do usuário, perguntado ANTES de qualquer mecânica de jogo. */
  soulGoal: string;
  soulStruggle: string;
  /**
   * Prova do consentimento específico: timestamp + versão de CADA documento
   * aceito (utils/consent.ts). Opcional no TIPO porque o modo 'upgrade' e os
   * saves antigos não têm — ausência NUNCA vira bloqueio.
   */
  consent?: ConsentRecord;
  /**
   * B4/B5 (checklist do dono, 01/10/2026): as perguntas de METAS saíram do
   * intersticial do catálogo e entraram no onboarding — áreas (o que melhorar),
   * dificuldades e forças (≥1 de cada, obrigatório) e o ponto de partida (os
   * itens do catálogo que a pessoa manteve, ≥1). Opcional no tipo porque o
   * modo 'upgrade' e o rascunho do ritual pago antigo não carregam isto; quem
   * consome (`App.tsx`) só acrescenta atividades quando `itemIds` não é vazio.
   */
  /** 11/10/2026: a PRIMEIRA TAREFA (editável; `undefined` = a pessoa esvaziou o
   *  campo). Esforço 1; o `App.tsx` a grava em `tasks`. */
  firstTask?: FirstTaskDraft;
  /** O horário de dormir/acordar do passo de sono (25/11/2026). Ausente no 'upgrade': o horário salvo fica. */
  restWindow?: RestWindow;
  catalogChoice?: {
    areas: LifeArea[];
    struggles: StruggleId[];
    strengths: StrengthId[];
    itemIds: string[];
  };
  /**
   * 01/10/2026 (decisão do dono): as 20 respostas do teste longo, nos DOIS
   * caminhos — no grátis eram respondidas e descartadas. Vão para o save
   * (`GameState.soulTestAnswers`) para o upgrade não perguntar de novo.
   */
  soulTestAnswers?: SoulAnswers;
  /** Só com vaga confirmada pelo servidor: o prompt do rookie exclusivo grátis. */
  rookieExclusivo?: RookieExclusivo;
  /** Recusou o Soul Link sem vaga (D-27): o summon é receptáculo, selvagem do elemento do Oráculo. */
  receptaculo?: { elemento: string };
  /** O traço (id de `PET_PASSIVES`) que o Soulmon DISSE na apresentação: o App grava este mesmo no save. */
  petPassive?: string;
} & (
  | {
      mode: 'oracle';
      oracleResult: OracleResult;
      /** WP1.1 — o sprite da forma inicial, quando ele chegou a tempo do
       *  reveal. Vem daqui para o app poder ADOTAR o mesmo desenho que a
       *  pessoa acabou de ver: gerar de novo depois entregaria outro bicho no
       *  primeiro minuto, que é o oposto do que a cerimônia promete. */
      revealSprite?: { url: string; formId: string; at: number };
    }
  | {
      mode: 'demo';
      demoCharacterId: StarterId;
      /** WP1.12 — tonalidade escolhida. Cosmética; 0 = arte original.
       *  ⚰️ B10 (01/10/2026): a escolha de tonalidade SAIU do onboarding; o
       *  campo fica no tipo só para save/consumidor antigo — ninguém o envia. */
      demoTint?: number;
    }
);

interface SoulmonOnboardingProps {
  onComplete: (data: OnboardingCompleteData) => void | Promise<void>;
  /**
   * 'upgrade' = o MESMO ritual do oráculo, mas para quem já joga e acabou de
   * comprar o desbloqueio no meio do jogo. Pula a intro (não há mais o que
   * escolher), o caminho demo e o cadastro (nickname/e-mail já existem), e
   * termina no reveal chamando `onRevealed` — quem chama decide o que fazer
   * com o progresso atual. Reaproveitar este componente é de propósito: um
   * segundo quiz copiado divergiria em silêncio do original.
   */
  mode?: 'onboarding' | 'upgrade';
  /** Só em 'upgrade': entrega o resultado do oráculo e encerra. */
  onRevealed?: (result: OracleResult, revealSprite?: { url: string; formId: string; at: number }) => void;
  /** Só em 'upgrade': desistir e voltar ao jogo. */
  onCancel?: () => void;
  /**
   * Só em 'upgrade' (01/10/2026): as 20 respostas do teste que o caminho
   * grátis gravou no save. Com as 20, o ritual pula o teste — da última
   * pergunta do ritual vai direto à geração.
   */
  savedTestAnswers?: SoulAnswers;
  /** A1 (02/10/2026): avisa o App quando a pessoa escolhe o idioma na entrada,
   *  para o resto do app abrir no mesmo idioma sem recarregar. */
  onLanguageChange?: (lang: Language) => void;
  /**
   * DEMO LOCAL (07/10/2026, `utils/demoMode.ts`): o botão DEMO do portão abre a
   * escolha dos 5 iniciais e, ao escolher, chama isto — o `App` monta o save da
   * demo (Vínculo 5, só no aparelho). Ausente = o portão não mostra o botão.
   */
  onStartDemo?: (characterId: StarterId) => void;
  /** Só em 'upgrade': o traço que o save já tem, para a apresentação falar o mesmo. */
  introPetPassive?: string;
  /** Só em 'upgrade': categorias das atividades do jogador, para o "gosto" da apresentação. */
  introCategories?: readonly ActivityCategory[];
  /**
   * ONBOARDING_VELADO, cena 1 (D18): entrega o BB sorteado para o nascimento, sem esperar a API.
   * Default (ausente) = null = o nascimento atual (sprite gerado). TODO: ligar a `sortearBB` de
   * `src/data/bbPool.ts` quando a frente do sorteio chegar.
   */
  obterBB?: (leitura?: { elemento?: string | null; reino?: string | null }) => { url: string; formId: string } | null;
  /**
   * D31: o pagante que JÁ ENTRA pagando ganha o BB exclusivo GERADO (prompt do estágio bb em `creature.bbPrompts`).
   * Devolve `null` só para free confirmado (cai no `obterBB`, pool, D30); `'esperar'` = paga sem arte ou tier desconhecido.
   */
  obterBBExclusivo?: (prompts?: { imagePrompt: string; imagePromptFallback: string }) => Promise<{ url: string; formId: string } | 'esperar' | null>;
}

/** Quanto a oferta do Soul Link espera o servidor dizer se a conta já paga. */
const ACESSO_ESPERA_MS = 4000;
/** Marca de sessão: a leitura do rookie já recarregou a página uma vez. */
const LEITURA_RECARREGOU = 'soulmon-leitura-recarregou';

/**
 * WP1.1 — quanto o reveal espera pelo desenho antes de seguir só com o texto.
 *
 * 12s e não "o tempo que precisar": a espera é cerimônia enquanto tem fim
 * anunciado; sem teto ela vira tela travada, e travar alguém no primeiro
 * minuto de uso é o pior lugar possível para isso acontecer. Se o desenho
 * chegar depois, ele entra no jogo pelo caminho normal do acervo.
 */
export const REVEAL_WAIT_MS = 12_000;

/**
 * REDE DE SEGURANÇA DO LOGIN COM GOOGLE — o botão não pode travar para sempre.
 *
 * O fluxo de pop-up do Firebase descobre que a pessoa desistiu de UMA forma só:
 * `pollUserCancellation`, um laço que lê `popup.closed` de 2 em 2 segundos. É
 * ele que rejeita com `auth/popup-closed-by-user`, e é a única coisa que faz o
 * `await entrarComGoogle()` terminar quando a janela é fechada sem escolher
 * conta.
 *
 * Em 09/09/2026 o console de produção mostrou, duas vezes:
 *
 *     Cross-Origin-Opener-Policy policy would block the window.closed call.
 *       pollUserCancellation → setTimeout → …
 *
 * O `accounts.google.com` manda COOP e corta a relação com a janela que o
 * abriu, então esse `closed` fica ilegível deste lado. O caminho felizo passa
 * (confirmado pelo dono: entrou normalmente), mas se a promessa não terminar
 * quando alguém fecha a janela, o `authOcupado` nunca volta a `false` e o botão
 * fica desabilitado, sem mensagem, na PRIMEIRA tela do app — com recarregar a
 * página como única saída.
 *
 * ⚠️ **É hipótese, e não reprodução**: leitura do código (não existe timeout
 * nenhum em `utils/auth.ts`) mais o aviso do COOP. Não deu para reproduzir o
 * fechamento da janela em ambiente automatizado, e não verifiquei se o Firebase
 * desiste sozinho depois de algum tempo.
 *
 * Por isso a correção é uma REDE, não um cancelamento: passado este prazo o
 * botão volta e uma mensagem honesta aparece, **e a promessa original continua
 * viva**. Se o login concluir depois, `aposAutenticar` roda e a pessoa entra
 * normalmente — a rede nunca derruba um login de verdade.
 *
 * 2 minutos: escolher conta, digitar senha e resolver um segundo fator cabem
 * folgados. O outro caminho, mexer no `Cross-Origin-Opener-Policy` do
 * `public/_headers`, é decisão do dono e está registrado em `docs/STATUS.md` —
 * cabeçalho já derrubou este login uma vez (a CSP, em 07/09/2026).
 */
export const GOOGLE_SEM_RESPOSTA_MS = 120_000;

/** Erro do login do Google → código de `gate_login.outcome` (utils/telemetry.ts). Só categoria, nunca texto. */
export function gateLoginOutcome(erro?: AuthErro): number {
  switch (erro) {
    case 'popup-fechado': return 2;
    case 'sem-resposta': return 3;
    case 'rede': return 4;
    case 'dominio-nao-autorizado': case 'provedor-desligado': case 'popup-bloqueado': return 5;
    case 'google-config': return 8;
    case 'google-12500': return 9;
    case 'google-sem-conta': return 10;
    case 'google-servicos': return 11;
    case 'google-cm': return 15;
    case 'google-sem-token': case 'plugin-ausente': case 'google-credencial': return 12;
    case 'restauracao': return 13;
    case 'beta-fechado': return 14;
    default: return 6;
  }
}

/** versionCode do APK (`App.getInfo().build`); 0 na web ou se não der para ler. Só o número entra no evento. */
let buildCache: number | null = null;
async function versionCodeNativo(): Promise<number> {
  if (buildCache !== null) return buildCache;
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { App } = await import('@capacitor/app');
      buildCache = Math.min(9999, parseInstalledBuild((await App.getInfo()).build) ?? 0);
      return buildCache;
    }
  } catch { /* princípio 5: telemetria nunca derruba o login */ }
  return 0;
}
/** `gate_login_vc`: o mesmo `outcome` do `gate_login`, contado por versionCode. Nunca lança. */
function trackGate(outcome: number): void {
  void versionCodeNativo().then(build => track('gate_login_vc', { outcome, build }));
}

interface SavedProfile extends OracleInput { seed: number }

export { SOUL_LINK_ARTE };

/** Preço visível, termos e os dois botões da oferta. Componente à parte: o preço da loja é um hook. */
function PrecoSoulLink({ isPt, onComprar, onRecusar }: { isPt: boolean; onComprar: () => void; onRecusar: () => void }) {
  const preco = useUnlockPriceLabel(isPt);
  return (
    <>
      <p data-soul-link-termos style={{ ...sm2Hint, margin: '0 0 16px' }}>
        {isPt
          ? `O Soul Link é o desbloqueio completo do Soulmon: ${preco}, compra única.`
          : `The Soul Link is the Soulmon full unlock: ${preco}, one-time purchase.`}
      </p>
      <div data-inicio-acesso style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button type="button" data-inicio-assinar style={{ ...sm2Button('primary'), width: '100%' }} onClick={onComprar}>
          {isPt ? `Comprar o Soul Link — ${preco}` : `Buy the Soul Link — ${preco}`}
        </button>
        <button type="button" data-inicio-gratis style={{ ...sm2Button('outline'), width: '100%' }} onClick={onRecusar}>
          {tx('Agora não', 'Not now')}
        </button>
      </div>
    </>
  );
}

export function SoulmonOnboarding({ onComplete, mode = 'onboarding', onRevealed, onCancel, savedTestAnswers, onLanguageChange, onStartDemo, introPetPassive, introCategories, obterBB, obterBBExclusivo }: SoulmonOnboardingProps) {
  // WP5.8 — o preço que o Play vai cobrar NESTE aparelho; fora do Android
  // nativo cai na constante publicada (`utils/priceLabel.ts`).
  const isUpgrade = mode === 'upgrade';
  // A1 (02/10/2026): sem escolha gravada o app abre em INGLÊS (`resolveLanguage`);
  // o idioma só muda quando a pessoa escolhe no seletor da entrada, e a
  // escolha persiste.
  const [lang, setLang] = useState<Language>(() => resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE)));
  setTxLanguage(lang); // tx() segue o idioma do onboarding (o App só sincroniza depois da escolha)
  const isPt = lang === 'pt-BR';
  const escolherIdioma = (l: Language) => {
    setLang(l);
    writeLocal(STORAGE_KEYS.LANGUAGE, l, { silent: true });
    onLanguageChange?.(l);
  };
  // H1 (02/10/2026): o idioma se escolhe num MODAL na abertura (antes do portão),
  // só quando nada foi gravado ainda. Escolheu → grava, o modal fecha e cai no
  // login. Os seletores inline do portão e dos termos saíram. O modal é sempre
  // em inglês (o idioma-padrão antes da escolha).
  const [idiomaPendente, setIdiomaPendente] = useState(
    () => !isUpgrade && !isEmbedMode() && readLocal(STORAGE_KEYS.LANGUAGE) === null, // /embed: sem seletor, inglês (resolveLanguage)
  );
  const escolherInicial = (l: Language) => {
    escolherIdioma(l);
    setIdiomaPendente(false);
  };
  const L = (t: LText) => (isPt ? t.pt : t.en);

  // Atalho oculto pro dono: segurar o mascote na intro (~1.8s) abre a
  // OraclePage (ferramenta de dev, sem entrada na navegação) já no modo
  // debug. Nenhum indício visual pro jogador comum — sem esse gesto,
  // ninguém encontra isso por acidente.
  const [oracleDebugOpen, setOracleDebugOpen] = useState(false);
  const oracleDebugHoldTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startOracleDebugHold = () => {
    if (oracleDebugHoldTimer.current) clearTimeout(oracleDebugHoldTimer.current);
    oracleDebugHoldTimer.current = setTimeout(() => setOracleDebugOpen(true), 1800);
  };
  const cancelOracleDebugHold = () => {
    if (oracleDebugHoldTimer.current) {
      clearTimeout(oracleDebugHoldTimer.current);
      oracleDebugHoldTimer.current = null;
    }
  };

  // Passos (números, que o rascunho e a telemetria guardam — NÃO renumerar):
  //   1 nome completo · 2 data · 3 hora · 4 local · 5 criatura favorita (⚰️) ·
  //   6..11 as 6 perguntas do ritual · 12 (era a bifurcação; hoje é a tela de
  //   "tentar de novo" da geração) · 13..32 os 20 itens · gerando · reveal ·
  //   register (demo). Os ids negativos (portão, nome, metas, escolha, demo)
  //   ficam fora da sequência numérica.
  //
  // ⚠️ ORDEM NOVA (01/10/2026, pedido do dono: "vamos fazer todas as perguntas
  // que a gente tem, todas obrigatórias, vai fazer parte do onboarding"):
  //   conta → NOME → as 6 do ritual → os 20 itens → metas (melhorar /
  //   atrapalha / forças) → ponto de partida → escolha grátis/próprio →
  //   criatura (grátis: leitura demo → personagem pronto → batismo; pago:
  //   nome completo, data, hora, cidade → geração → reveal).
  // O teste longo DEIXOU DE SER BIFURCAÇÃO: todo jogador responde os 26 itens,
  // nos dois caminhos, sem "pular" e sem "prefiro não dizer". A regra antiga
  // ("20 itens como porta de entrada obrigatória são um formulário, não um
  // ritual" — decisão D3 do inventário) foi revertida pelo dono; o registro
  // está em `docs/INVENTARIO-PERGUNTAS-ONBOARDING.md`. A criatura continua
  // nascendo UMA vez só, depois de todas as respostas.
  // ⚰️ FAVORITE_STEP — "Qual sua criatura favorita?" SAIU DO RITUAL em
  // 22/09/2026 (decisão do dono).
  //
  // Regra nova: **o jogador só insere texto que vai para o prompt depois do
  // Renascimento**. Antes disso a criatura é inteiramente leitura — quem a
  // pessoa é, não o que ela digitou. O campo entrava como prefixo LITERAL nos
  // 11 prompts, e o prompt é inglês: um jogador brasileiro digitando "lobo"
  // produzia `transparent background: lobo ant-rose, Tide Priestess, …` nas
  // onze formas. Medido em 22/09/2026, com o pipeline real.
  //
  // O NÚMERO fica, e não vira 4: `utils/oracleDraft.ts` PERSISTE o `step` do
  // rascunho, então renumerar mandaria quem retomou um ritual para a tela
  // errada — é o mesmo motivo pelo qual os passos de "porquê" usam ids
  // negativos (ver `GOAL_STEP`). A escada continua inteira; o degrau é pulado
  // na navegação, e um rascunho parado nele é levado adiante.
  const FAVORITE_STEP = 5;
  const QUIZ_START = FAVORITE_STEP + 1;
  const QUIZ_END = QUIZ_START + ORACLE_QUESTIONS.length; // primeiro passo pós-quiz
  const REFINE_OFFER = QUIZ_END;
  const DEEP_START = REFINE_OFFER + 1;
  const DEEP_END = DEEP_START + SOUL_TEST_ITEMS.length;
  const GENERATING = DEEP_END;
  const REVEAL = GENERATING + 1;
  /** Depois do batismo: o Soulmon se apresenta (NpcSequence). Não é testado por `>=`/`<=` em lugar nenhum. */
  const SOULMON_INTRO = REVEAL + 1;
  /** D-150: a Iris diz o elemento ANTES do desenho; "Gostei" abre o REVEAL (e só aí o sprite é pedido). Id novo, sem
   *  renumerar nada. Fica FORA da telemetria `onboarding_step`: 36+ já são códigos de passos negativos (36 = AMBRA_INTRO). */
  const ELEMENT_DECIDE = SOULMON_INTRO + 1;
  const DEMO_PICK = -1;
  // REGISTRO §81 (15/10/2026): o REVEAL DEMO (-4, a leitura em silhueta + a oferta da 13.1) e a escolha grátis/própria
  // (`CHOICE_STEP`) SAÍRAM. O fim do ritual de perguntas é a tela do OVO-CRISTAL (`CHOICE_STEP`, abaixo); o -4 ficou livre.
  // A apresentação da Ambra, DEPOIS dos Termos e ANTES da primeira pergunta, e a fala dela ao entrar na demo são passos
  // próprios (ids negativos como os outros — o `step` mora na telemetria e no rascunho; códigos 36 e 35).
  const AMBRA_INTRO = -14;
  const AMBRA_DEMO = -15;
  // O "porquê" vem ANTES de nome, data e quiz: a razão para mudar precisa vir
  // da pessoa, não do app (Goal-Setting Theory + autonomia da SDT), e nenhuma
  // mecânica de jogo aparece antes dela. Ids negativos, como DEMO_PICK, para
  // não renumerar a sequência do ritual.
  const GOAL_STEP = -2;
  const STRUGGLE_STEP = -3;
  // Muro de idade: aparece ao AVANÇAR do passo da data, quando ela dá <18.
  // Não é alerta genérico — é um passo próprio, com o mesmo casco dos outros.
  const AGE_BLOCK = -5;
  // PORTÃO DE IDENTIDADE — e-mail comprovado antes de QUALQUER decisão de
  // dinheiro. Vem depois do consentimento e do 18+ de propósito: e-mail é dado
  // pessoal (D-07 exige os Termos antes) e mandar link para menor antes de
  // conferir a idade seria escrever para quem o app não pode atender.
  const IDENTITY_STEP = -6;
  // O FIM DO RITUAL DE PERGUNTAS (§81): a tela do OVO-CRISTAL (`OnboardingOvo.tsx`), de onde se compra ("Conhecer o seu
  // Soulmon") ou se pede um Soulmon guia (a demo). O id -7 é o da antiga escolha grátis/completo, que MORAVA no passo 0 e
  // desceu para cá porque a compra usa o `saveId` — e o saveId só existe derivado do e-mail. Comprar antes do portão
  // mandava a compra ao Play sem `obfuscatedExternalAccountId`, e com `PLAY_REQUIRE_ACCOUNT_BINDING` ligado ela seria
  // RECUSADA: a pessoa pagaria e não receberia. O rascunho do portão que parou no -7 retoma no ovo.
  const CHOICE_STEP = -7;
  // INÍCIO BB (dono, 17/11/2026; `utils/inicioBB.ts`): com ele ligado, o CHOICE_STEP deixa de ser o ovo e vira a
  // PERGUNTA DE ACESSO (pago segue direto; quem não tem acesso é convidado a assinar ou segue com um BB do pool), e o
  // onboarding termina em PRONTO_STEP ("pronto em breve") → o jogo abre com o Soulmon no cristal. O chocar é na Home.
  // Id -8 (livre, nunca usado; telemetria 42), sem renumerar nada.
  const PRONTO_STEP = -8;
  // A tela dos TERMOS (A3, 02/10/2026). Vem DEPOIS do login: o portão tem um
  // botão só ("Continue with Google") e, com a conta já autenticada, esta tela
  // pede o aceite dos Termos/Privacidade e a declaração de 18+. Sem aceitar
  // não se avança ao onboarding. Reaproveita o id -9 (era a tela do Google,
  // que saiu): o código de telemetria desse degrau continua o mesmo.
  const TERMS_STEP = -9;
  // B1 (checklist do dono, 01/10/2026; 01/11/2026: agora ANTES até da Ambra/ancião): o NOME DO JOGADOR é a PRIMEIRA
  // pergunta depois da conta — antes de metas, escolha e ritual. Era o
  // "apelido" do cadastro final; o valor é o mesmo (`userName`).
  const NAME_STEP = -10;
  // B4/B5: as metas do catálogo (áreas em GOAL_STEP, dificuldades em
  // STRUGGLE_STEP) ganharam as FORÇAS e o PONTO DE PARTIDA aqui dentro.
  // Ids negativos novos pelo mesmo motivo dos outros (não renumerar o ritual);
  // a telemetria ganhou folga para eles (`NEGATIVE_STEP_BASE`).
  const STRENGTH_STEP = -11;
  const STARTER_STEP = -12;
  // DEMO LOCAL: a escolha dos 5 iniciais aberta pelo botão DEMO do portão (código de telemetria 37).
  const DEMO_LOCAL_PICK = -13;
  // O HORÁRIO DE DORMIR (dono, 25/11/2026): era um modal da Home; mora entre as forças e o ponto de partida (telemetria 51, código novo; `onboardingStepCode`).
  const SLEEP_STEP = -16;
  // D-72 (dono, 07/12/2026): "Tem um código?" (indicação de amigo ou o promocional SOULMON), logo depois dos Termos de quem
  // acabou de entrar com o e-mail. Id -17 fica FORA da telemetria (`onboardingStepCode` devolve null acima do teto) e do rascunho.
  const CODIGO_STEP = -17;
  /** A ordem do onboarding ANTES da escolha grátis/próprio — é o trecho que o
   *  rascunho do portão (`gateDraft.ts`) sabe retomar. */
  const QUIZ_STEPS = ORACLE_QUESTIONS.map((_, i) => QUIZ_START + i);
  const DEEP_STEPS = SOUL_TEST_ITEMS.map((_, i) => DEEP_START + i);
  /** Os dados de nascimento do caminho pago (mapa astral). Faixa E (18/10/2026, decisão do dono): são pedidos ANTES
   *  do ovo-cristal; depois do "Chocar" a tela vai direto à geração. */
  const RITUAL_PAGO = [1, 2, 3, 4];
  const PRE_ESCOLHA = [
    NAME_STEP, ...QUIZ_STEPS, ...DEEP_STEPS,
    GOAL_STEP, STRUGGLE_STEP, STRENGTH_STEP, SLEEP_STEP, STARTER_STEP, ...RITUAL_PAGO, CHOICE_STEP,
  ];

  // No upgrade o ritual começa direto na primeira pergunta: a intro só existe
  // para escolher entre grátis e completo, e essa escolha já foi feita (paga).
  // WP1.7 — rascunho do ritual (`utils/oracleDraft.ts`). Lido UMA vez, na
  // montagem: se a pessoa fechou o app no meio do ritual pago, volta para o
  // mesmo passo com tudo que já respondeu. Nunca retoma na geração ou depois
  // (`DEEP_END - 1` é o último item do teste), e só no mesmo modo.
  const [draft] = useState(() => readOracleDraft(mode, DEEP_END - 1));
  /** Rascunho do trecho ANTES da escolha (`utils/gateDraft.ts`). Existe por
   *  causa do portão: abrir o link de e-mail leva a pessoa para FORA do app, e
   *  `App.tsx` recarrega a página ao concluir o login — sem isto, a viagem
   *  cobraria de volta o objetivo, a dificuldade e o aceite dos Termos. */
  const [gate] = useState(() => (isUpgrade ? null : readGateDraft()));
  // O onboarding ABRE no portão de identidade. Antes abria numa intro de
  // marca ("Começar") e a conta vinha três telas depois; o dono pediu a conta
  // logo após o carregamento, e a marca virou o cabeçalho do próprio portão.
  const [step, setStep] = useState(() => {
    // /embed (utils/embedMode.ts): sem portão de login — abre na escolha da DEMO.
    if (isEmbedMode() && !isUpgrade) return DEMO_LOCAL_PICK;
    if (!draft) return isUpgrade ? 1 : IDENTITY_STEP;
    // ⚰️ Rascunho salvo ANTES de 22/09/2026 pode estar parado no degrau da
    // criatura favorita, que não renderiza mais: quem retomasse veria o casco
    // do onboarding vazio, sem título, sem botão e sem saída — o mesmo dano
    // que o comentário do piso `1` em `back()` descreve. Segue para a 1ª
    // pergunta do ritual, que é para onde ele iria de qualquer jeito.
    // Rascunho anterior ao D-119: o ritual retomado pulava o ponto de partida e a 1ª tarefa sumia sem a categoria.
    if (gate && !gate.firstTaskCat && gate.firstTaskText !== '') return STARTER_STEP;
    return draft.step === FAVORITE_STEP ? QUIZ_START : draft.step;
  });
  /** Adendo 11 (21/09/2026): o servidor respondeu 410 `account-deleted` e
   *  `reagirContaExcluida` limpou o aparelho e voltou para cá. A mensagem é
   *  lida UMA vez e apagada — não pode reaparecer na próxima abertura. */
  const [avisoContaExcluida, setAvisoContaExcluida] = useState<string | null>(() => {
    const m = readLocal(STORAGE_KEYS.ACCOUNT_DELETED_NOTICE);
    if (m) removeLocal(STORAGE_KEYS.ACCOUNT_DELETED_NOTICE, { silent: true });
    return m;
  });
  /** A1 (QA rodada 2): região viva que já existe VAZIA na primeira pintura e
   *  só recebe o texto DEPOIS de montar — leitor de tela não anuncia
   *  `role=status` que já nasce com conteúdo. O `<h2>` dá âncora de
   *  navegação por cabeçalho. */
  const [avisoAnunciado, setAvisoAnunciado] = useState<string | null>(null);
  useEffect(() => {
    if (!avisoContaExcluida) { setAvisoAnunciado(null); return; }
    const t = window.setTimeout(() => setAvisoAnunciado(avisoContaExcluida), 0);
    return () => window.clearTimeout(t);
  }, [avisoContaExcluida]);
  const [flow, setFlow] = useState<'oracle' | 'demo' | null>(draft || isUpgrade ? 'oracle' : null);
  /** `null` = ainda não sabemos (a checagem é assíncrona); string = e-mail já
   *  comprovado; `''` = deslogado. O portão só decide depois de saber. */
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authUsavel, setAuthUsavel] = useState(false);
  const [authErro, setAuthErro] = useState<AuthErro | null>(null);
  const [authOcupado, setAuthOcupado] = useState(false);
  /** Temporizador da rede de segurança do Google (`GOOGLE_SEM_RESPOSTA_MS`).
   *  Em ref, e não em estado, porque ele não desenha nada — e porque o
   *  StrictMode monta o componente duas vezes, então um timer em estado
   *  ficaria órfão na primeira montagem. */
  const redeGoogleRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (redeGoogleRef.current !== null) clearTimeout(redeGoogleRef.current);
  }, []);
  const [demoCharacterId, setDemoCharacterId] = useState<StarterId | null>(null);
  /** A tela do ovo (§81): o modal de compra aberto, a compra já feita (vira o CTA "Chocar") e o aviso de confirmação
   *  da demo (só o caminho secundário confirma; o primário não). */
  const [compraAberta, setCompraAberta] = useState(false);
  const [comprado, setComprado] = useState(false);
  /** O mergulho (vídeo + flash) toca uma vez, por cima da cena do cristal. */
  const [mergulhou, setMergulhou] = useState(false);
  const [confirmaDemo, setConfirmaDemo] = useState(false);
  const [avisoCompra, setAvisoCompra] = useState<string | null>(null);
  /** A caixa de consentimento vive FORA do texto legal: é elemento de UI
   *  próprio, com rótulo e foco, e o botão de avançar só liga com ela marcada.
   *  Caixa embutida dentro do parágrafo dos Termos não é consentimento
   *  específico (achado do run 01, PLANO-TAREFAS.md:187). */
  // A3: só vale como "já aceitou" o registro da versão ATUAL dos documentos —
  // quem aceitou uma versão antiga vê a tela de novo.
  const consentInicial = (() => {
    const c = draft?.consent ?? gate?.consent ?? null;
    return c && isConsentCurrent(c) ? c : null;
  })();
  const [consentChecked, setConsentChecked] = useState(!!consentInicial);
  const [consent, setConsent] = useState<ConsentRecord | null>(consentInicial);
  /** Mês/ano de nascimento pedido SÓ no caminho demo, e SÓ para conferir 18+
   *  (utils/consent.ts). O demo pula o Oráculo inteiro e nunca chega ao passo
   *  da data — sem isto, o 18+ do dono valeria só para quem paga. Fica em
   *  estado de componente e NÃO é persistido: aqui ele não alimenta mapa astral
   *  nenhum, então guardar seria coletar sem finalidade. */
  /** 07/09/2026 — o campo de mês/ano virou uma CAIXA de maioridade, por
   *  decisão do dono. O Google NÃO informa a idade (o login devolve e-mail,
   *  nome e foto; data de nascimento não vem), então não havia como delegar a
   *  checagem a ele — a alternativa real era declarar, e declarar cabe numa
   *  caixa. O caminho PAGO segue conferindo pela data cheia do mapa astral
   *  (`isAgeBlocked`, passo 2), que é mais estrita e continua levando ao
   *  `AGE_BLOCK`. */
  const [maiorIdadeChecked, setMaiorIdadeChecked] = useState(false);
  /** O passo de consentimento é o ponto comum aos dois caminhos e vem ANTES da
   *  bifurcação — é onde a idade custa menos fricção no demo. No caminho do
   *  Oráculo o campo não aparece: a data cheia do mapa astral já confere. */
  // Antes valia só para o caminho demo, porque a escolha grátis/completo
  // acontecia no passo 0 e o `flow` já era conhecido no consentimento. Com a
  // escolha DEPOIS do portão, o fluxo ainda é desconhecido aqui — e o 18+ tem
  // de valer para todo mundo antes de qualquer e-mail sair. O caminho pago
  // reconfere pela data de nascimento mais adiante (`isAgeBlocked`).
  const precisaDeclararIdade = !isUpgrade;
  /** Nada de autenticar sem aceite dos Termos e sem a idade preenchida: criar
   *  conta é coletar dado pessoal (D-07) e abrir conta para menor é o que o
   *  18+ existe para impedir. Vale para TODOS os caminhos do portão — senha,
   *  criação e Google —, porque o Google também cria conta quando ela não
   *  existe. Se a idade declarada for de menor, quem barra é `aoAutenticar`,
   *  que manda para o `AGE_BLOCK` antes de tocar na rede. */
  const podeAutenticar = consentChecked && (!precisaDeclararIdade || maiorIdadeChecked);
  /** Os controles de conta só aparecem para quem PRECISA deles: sem auth
   *  configurada não há conta a oferecer, e quem já está autenticado não tem o
   *  que fazer com um formulário de login. Nos dois casos a tela vira só o
   *  aceite dos Termos e a idade, com um "Continuar". */
  const mostrarAuth = authUsavel && !authEmail;
  /* B2/B4 — as perguntas abertas ("o que quer melhorar", "o que atrapalha")
     viraram OBJETIVAS, com as opções do catálogo (`types/activityCatalog.ts`,
     o dono único dos rótulos). `soulGoal`/`soulStruggle` continuam existindo
     e indo para o save: são DERIVADOS dos rótulos escolhidos, no idioma da
     pessoa — os consumidores (`BirthCard`, `DailyReportModal`, `MemoriesCard`,
     `goalToCategory`, `tinyOffer`) seguem lendo uma frase. Sem escolha (rascunho
     antigo), vale o texto que o rascunho trouxe. */
  const [areas, setAreas] = useState<LifeArea[]>(gate?.areas ?? []);
  const [struggles, setStruggles] = useState<StruggleId[]>(gate?.struggles ?? []);
  const [strengths, setStrengths] = useState<StrengthId[]>(gate?.strengths ?? []);
  const [sleepStart, setSleepStart] = useState(gate?.sleepStart ?? DEFAULT_SLEEP_WINDOW.start);
  const [sleepEnd, setSleepEnd] = useState(gate?.sleepEnd ?? DEFAULT_SLEEP_WINDOW.end);
  /** Itens do ponto de partida que a pessoa DESMARCOU (o resto entra). */
  const [starterOff, setStarterOff] = useState<string[]>(gate?.starterOff ?? []);
  const starterSet = useMemo(
    () => recommendStarterSet({ areas, struggles, strengths }, ACTIVITY_CATALOG),
    [areas, struggles, strengths],
  );
  const starterKept = starterSet.filter(i => !starterOff.includes(i.id));
  // A tarefa sugerida acompanha a 1ª área; enquanto a pessoa não digitou nada
  // (`null`) o campo mostra a sugestão. Campo apagado de propósito = sem tarefa.
  const [firstTaskText, setFirstTaskText] = useState<string | null>(gate?.firstTaskText ?? null);
  const [firstTaskCat, setFirstTaskCat] = useState<ActivityCategory | undefined>(gate?.firstTaskCat); // D-119: sem padrão
  const firstTaskValue = firstTaskText ?? suggestFirstTask(areas, isPt).name;
  const labelsOf = <K extends string>(ids: K[], table: Record<K, { pt: string; en: string }>) =>
    ids.map(id => (isPt ? table[id].pt : table[id].en)).join(', ');
  const soulGoal = areas.length > 0
    ? labelsOf(areas, LIFE_AREA_LABEL)
    : (draft?.soulGoal ?? gate?.soulGoal ?? '');
  const soulStruggle = struggles.length > 0
    ? labelsOf(struggles, STRUGGLE_LABEL)
    : (draft?.soulStruggle ?? gate?.soulStruggle ?? '');
  const [fullName, setFullName] = useState(draft?.fullName ?? gate?.fullName ?? '');
  const [birthDate, setBirthDate] = useState(draft?.birthDate ?? gate?.birthDate ?? '');
  const [birthDateText, setBirthDateText] = useState(draft?.birthDateText ?? gate?.birthDateText ?? '');
  const [birthTime, setBirthTime] = useState(draft?.birthTime ?? gate?.birthTime ?? '12:00');
  // O local vira CIDADE da tabela (lat/lon/fuso IANA) em vez de texto livre: o
  // mapa astral precisa dos três, e o fuso é o que carrega o horário de verão
  // histórico. `birthPlace` continua existindo porque é o campo que o
  // `OracleInput` sempre teve (e o que os perfis já salvos guardam) — passa a
  // ser o rótulo legível da cidade escolhida.
  const [birthCity, setBirthCity] = useState<City | null>(draft?.birthCity ?? gate?.birthCity ?? null);
  const birthPlace = birthCity ? cityLabel(birthCity, isPt) : '';
  const [timeUnknown, setTimeUnknown] = useState(draft?.timeUnknown ?? gate?.timeUnknown ?? false);
  /** As 6 perguntas do ritual — todo mundo responde. O rascunho do ritual
   *  pago vence o do portão (é o mais recente quando existe). */
  const [answers, setAnswers] = useState<Record<string, string>>(draft?.answers ?? gate?.answers ?? {});
  /** Os 20 itens psicométricos — desde 01/10/2026, TODO mundo responde
   *  (a bifurcação "quer afinar a leitura?" saiu). */
  const [testAnswers, setTestAnswers] = useState<SoulAnswers>(
    () => ({ ...(savedTestAnswers ?? {}), ...(draft?.testAnswers ?? gate?.testAnswers ?? {}) }),
  );
  const [result, setResult] = useState<OracleResult | null>(null);
  /** D-150: o resultado ORIGINAL (e o que o gerou) — a escolha do elemento regera a partir daqui, com a MESMA seed. */
  const [escolha, setEscolha] = useState<{ original: OracleResult; input: OracleInput; completo: boolean } | null>(null);
  /** A tela de decisão está mostrando a lista "Escolha outro lado". */
  const [escolhendo, setEscolhendo] = useState(false);
  const [regerando, setRegerando] = useState(false);
  /** Travas no MESMO tick (o estado só vale no próximo render): um "Gostei" por resultado, uma regeração por vez. */
  const gosteiRef = useRef(false);
  const regerandoRef = useRef(false);
  const pedidoRef = useRef(0);
  const escolhendoAntesRef = useRef(false);
  useEffect(() => {
    if (step !== ELEMENT_DECIDE) { escolhendoAntesRef.current = false; return; }
    if (escolhendo) {
      document.querySelector<HTMLElement>('[data-element-option][aria-current="true"]')?.focus();
    } else if (escolhendoAntesRef.current) {
      document.querySelector<HTMLElement>('[data-gostei]')?.focus();
    }
    escolhendoAntesRef.current = escolhendo;
  }, [step, escolhendo, ELEMENT_DECIDE]);
  /* ── WP1.1 — A CERIMÔNIA DE ESPERA DO REVEAL ────────────────────────────
     O reveal é o momento mais importante do app e acontecia SEM a criatura:
     nome, descrição e nenhuma imagem — o desenho só chegava depois, já dentro
     do jogo. Agora ele segura alguns segundos com a cerimônia do casulo
     enquanto a forma inicial é gerada.
     A SAÍDA é a metade que importa: `REVEAL_WAIT_MS` corre contra a geração e
     o que vier primeiro manda. Geração que falha, ou que demora, não pode
     virar tela travada no primeiro minuto de uso de alguém. */
  const [revealSprite, setRevealSprite] = useState<{ url: string; formId: string; at: number } | null>(null);
  const [revealEsperando, setRevealEsperando] = useState(false);
  /** A geração do reveal foi RECUSADA por conta não paga (402 `paid-tier-required`): o cristal parado agora diz por quê e oferece o desbloqueio. */
  const [revealContaNaoPaga, setRevealContaNaoPaga] = useState(false);
  const [revealCompraAberta, setRevealCompraAberta] = useState(false);
  /** Quando o reveal apareceu — vira FAIXA em `reveal_seen.duration` (WP0.12). */
  const revealAbertoEmRef = useRef(0);
  // O NICKNAME é a 1ª pergunta (antes até da apresentação da Ambra). Quem já tem um (rascunho do portão ou o `userName`
  // local de um save antigo) chega com o campo preenchido: o passo conta como respondido e é pulado na retomada.
  /** A apresentação passa UMA vez: voltar ao nome e seguir de novo não a repete. */
  const ambraVista = useRef(false);
  const [nickname, setNickname] = useState(() => {
    const doRascunho = gate?.nickname ?? '';
    if (doRascunho.trim().length >= 2) return doRascunho;
    if (isUpgrade) return doRascunho;
    const local = (readLocal(STORAGE_KEYS.USER_NAME) ?? '').trim().slice(0, 24);
    return local.length >= 2 ? local : doRascunho;
  });
  /** Batismo do Soulmon. `null` = a pessoa não encostou no campo, e o que
   *  aparece na tela é a sugestão (`registerDisplayName`). Guardar assim, em
   *  vez de semear o estado por efeito, é o que faz MANTER o sugerido custar
   *  zero toque — e continua funcionando se a criatura mudar antes do
   *  cadastro (reroll do demo, por exemplo). */
  const [petNameEdit, setPetNameEdit] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  /** Link de acesso enviado — a tela passa a pedir que o usuário abra o e-mail. */

  // No caminho grátis o e-mail é OPCIONAL: pedir dado de contato antes de a
  // pessoa ter visto o pet andar é o maior ponto de abandono de um onboarding.
  // Ele é pedido depois, quando já existe progresso a proteger (ver
  // ProtectProgressModal). No caminho pago continua obrigatório — a compra fica
  // amarrada ao saveId derivado do e-mail, e perder isso é bem pior.
  // `emailRequired` saiu junto com o campo de e-mail deste passo: com o portão
  // antes da escolha, TODO onboarding chega aqui com e-mail comprovado (ou com
  // a auth desligada, e aí não há e-mail nenhum a exigir). A regra virou
  // pré-condição do fluxo em vez de validação de formulário.
  const canFinish = nickname.trim().length >= 2 && !submitting;
  const demoChar = flow === 'demo' && demoCharacterId ? PREMADE_CHARACTERS.find(c => c.id === demoCharacterId) ?? null : null;
  const registerDisplayName = demoChar?.name ?? result?.creature.baseName ?? '';
  /** O que o campo do batismo mostra. */
  const petNameValue = petNameEdit ?? registerDisplayName;
  /** O que SAI daqui. Campo apagado ou só com espaços volta para o sugerido:
   *  o pet nunca fica sem nome por causa de um campo em branco. */
  const petNameFinal = petNameValue.trim() || registerDisplayName;
  // O traço dito na apresentação é o MESMO que vai para o save (finish -> petPassive). No upgrade vem do save.
  const [introPassive] = useState(() => getPassive(introPetPassive)?.id ?? rollPetPassive());
  /** Início BB ligado (e não é o ritual de upgrade, que segue o fluxo dele). */
  const inicioBBLigado = () => isInicioBB() && !isUpgrade;
  const geracaoPagaRef = useRef(false);
  const introNome = isUpgrade ? (result?.creature.baseName ?? petNameFinal) : petNameFinal;
  const introLinhas = useMemo<NpcSequenceLine[]>(() => {
    if (!result) return [];
    const art = revealSprite?.url ?? PLACEHOLDER_ART.dormant;
    const aviso = sizeNotice(sizeSeedOf({ soulmonMeta: { seed: result.seed } }), isPt);
    const falas = soulmonIntroLines({
      name: introNome,
      element: result.dominantElement,
      alignment: result.dominantAlignment,
      petPassive: introPassive,
      categories: isUpgrade ? introCategories : starterKept.map(i => i.category),
      bio: result.creature.bio,
    }, isPt ? 'pt' : 'en');
    // A saudação ("Hi, I'm X") abre sempre; o aviso de porte vem logo depois dela.
    return [falas[0], ...(aviso ? [aviso] : []), ...falas.slice(1)].map(text => ({ speaker: introNome, art, text }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- starterKept é derivado dos mesmos estados do ritual
  }, [result, revealSprite, introNome, introPassive, isUpgrade, introCategories, isPt, starterOff, starterSet]);

  // O PROGRESSO são TRÊS PONTOS, um por bloco de perguntas (11/10/2026, pedido
  // do dono: "a contagem está errada: primeiro conta 6, depois 20, depois tem
  // outras perguntas"). Bloco 1 = as perguntas do ritual · 2 = o teste longo ·
  // 3 = metas + ponto de partida. Sem N/M: o número era o que mentia. Fora dos
  // blocos (conta, nome, escolha, nascimento, geração, reveal) não há pontos.
  const bloco: 0 | 1 | 2 | 3 =
    isUpgrade ? 0
      : step >= QUIZ_START && step < QUIZ_END ? 1
        : step >= DEEP_START && step < DEEP_END ? 2
          : [GOAL_STEP, STRUGGLE_STEP, STRENGTH_STEP, SLEEP_STEP, STARTER_STEP].includes(step) ? 3
            : 0;

  /** Um passo está respondido? B1/B4/B5 + 01/10/2026 — tudo obrigatório,
   *  sem "pular" e sem "prefiro não dizer". Serve ao "Continuar" E à
   *  retomada do rascunho (que não pode pular uma pergunta sem resposta). */
  const passoCompleto = (s: number): boolean => {
    if (s === NAME_STEP) return nickname.trim().length >= 2;
    if (s === GOAL_STEP) return areas.length > 0;
    if (s === STRUGGLE_STEP) return struggles.length > 0;
    if (s === STRENGTH_STEP) return strengths.length > 0;
    // Horário de dormir: já vem preenchido; esvaziar vale o padrão (`onboardingSleepWindow`).
    if (s === SLEEP_STEP) return true;
    // Ponto de partida: ≥1 item mantido (catálogo sem sugestão nenhuma não
    // tranca ninguém — o tutorial do app cobre esse caso).
    if (s === STARTER_STEP) return (starterSet.length === 0 || starterKept.length > 0) && (!firstTaskValue.trim() || !!firstTaskCat);
    if (s === 1) return fullName.trim().length >= 3;
    if (s === 2) return !!birthDate;
    if (s === 3) return timeUnknown || !!birthTime;
    if (s === 4) return !!birthCity;
    if (s >= QUIZ_START && s < QUIZ_END) {
      return !!answers[ORACLE_QUESTIONS[s - QUIZ_START].id];
    }
    // A tela de "tentar de novo" não tem "Continuar": a saída é o botão dela.
    if (s === REFINE_OFFER) return false;
    if (s >= DEEP_START && s < DEEP_END) {
      return !!testAnswers[SOUL_TEST_ITEMS[s - DEEP_START].id];
    }
    return true;
  };
  const canAdvance = (): boolean => passoCompleto(step);

  /** A primeira das 26 perguntas (6 do ritual + 20 do teste) ainda sem
   *  resposta, ou `null` quando todas foram respondidas. */
  const perguntaPendente = (a: Record<string, string> = answers, t: SoulAnswers = testAnswers): number | null => {
    const q = ORACLE_QUESTIONS.findIndex(x => !a[x.id]);
    if (q >= 0) return QUIZ_START + q;
    const d = SOUL_TEST_ITEMS.findIndex(x => !t[x.id]);
    if (d >= 0) return DEEP_START + d;
    return null;
  };

  /** Onde o onboarding retoma, a partir do rascunho do portão: o passo
   *  gravado — mas nunca DEPOIS de uma pergunta sem resposta (storage não é
   *  confiável, e retomar à frente de um buraco geraria a criatura sem ela). */
  const passoDeRetomada = (): number => {
    const alvo = gate?.step;
    for (const s of PRE_ESCOLHA) {
      if (s === alvo || !passoCompleto(s)) return s;
    }
    return CHOICE_STEP;
  };

  // -------------------------------------------------------------------------
  // Telemetria do funil (utils/telemetry.ts).
  //
  // O `onboarding_step` sozinho media a MÉDIA de duas populações opostas — o
  // demo de 4 telas e o ritual pago de 8+ — e por isso não respondia nada
  // (evidencia-comportamento.md §3). A prop `funnel` é o que separa as duas.
  //
  // Um efeito só, aqui, em vez de uma chamada em cada `setStep`: fiação
  // espalhada por 15 transições esquece uma e vira buraco silencioso no funil.
  // Nenhum texto do usuário entra — o passo é um NÚMERO e nada mais.
  // -------------------------------------------------------------------------
  const funnel = isUpgrade || flow === 'oracle'
    ? TELEMETRY_FUNNEL.paid
    : flow === 'demo'
      ? TELEMETRY_FUNNEL.demo
      : TELEMETRY_FUNNEL.unknown;
  useEffect(() => {
    if (step === ELEMENT_DECIDE) return; // sem código livre na allowlist (ver ELEMENT_DECIDE)
    const code = onboardingStepCode(step);
    if (code === null) return;
    track('onboarding_step', { step: code, funnel });
  }, [step, funnel, ELEMENT_DECIDE]);
  // `unlock_view` COM O MOTIVO (G-5): o modal de compra do ovo conta na MESMA faixa do antigo convite do reveal demo
  // (`unlockReasonCode('ovo')` → `revealDemo`), que é a casa que esta tela substituiu — o funil continua comparável.
  useEffect(() => {
    if (compraAberta) track('unlock_view', { reason: unlockReasonCode('ovo') });
  }, [compraAberta]);

  const [generateError, setGenerateError] = useState(false);

  // PORTÃO — resolve o estado de autenticação UMA vez, na montagem.
  //
  // `authUsavel` é falso quando `isAuthConfigured()` é falso (build sem as
  // `VITE_FIREBASE_*`). Nesse caso o portão NÃO EXISTE: um passo obrigatório
  // que depende de um serviço não configurado trancaria o app inteiro, e um
  // build de contribuidor sem `.env` deixaria de abrir. Falta de config vira
  // ausência de portão, nunca porta trancada.
  //
  // Se a pessoa já está autenticada (voltou pelo link, ou já entrou antes), o
  // portão também não aparece — e, com o aceite já guardado no rascunho, o
  // fluxo retoma direto na escolha grátis/completo, que é onde ela parou.
  useEffect(() => {
    let cancelado = false;
    (async () => {
      if (isUpgrade) return;
      const usavel = isAuthConfigured();
      const atual = usavel ? await getCurrentEmail() : null;
      if (cancelado) return;
      setAuthUsavel(usavel);
      // SESSÃO JÁ ABERTA NA MONTAGEM (17/11/2026, incidente do dono): quem chega aqui já autenticado (app reaberto, sessão do
      // Firebase persistida) NÃO passava por `aposAutenticar`, então a nuvem nunca era lida: iam os termos e o jogo abria com o
      // estado inicial por cima de uma conta que tinha save. Agora a montagem faz a MESMA restauração do login, uma vez por
      // sessão (o carimbo evita laço de reload quando o save adotado ainda não concluiu o onboarding).
      if (atual) {
        let jaTentou = false;
        try { jaTentou = sessionStorage.getItem('soulmon-restore-na-montagem') === '1'; sessionStorage.setItem('soulmon-restore-na-montagem', '1'); } catch { /* sem sessionStorage: tenta mesmo assim */ }
        if (!jaTentou) {
          const rest = await restaurarContaNoLogin(atual);
          if (cancelado) return;
          if (rest === 'restaurada') { window.location.reload(); return; }
          if (rest === 'indeterminado' || rest === 'storage') {
            try { sessionStorage.removeItem('soulmon-restore-na-montagem'); } catch { /* idem */ }
            setAuthErro(isBetaClosedNow() ? 'beta-fechado' : 'restauracao');
            trackGate(isBetaClosedNow() ? 14 : 13);
            setAuthEmail('');
            return;
          }
        }
      }
      setAuthEmail(atual ?? '');
      // Retomada: autenticado e com aceite já provado nesta instalação, o
      // portão não tem mais o que perguntar. Desde 01/10/2026 a retomada vai
      // ao PASSO em que a pessoa parou (nome, ritual, teste, metas, ponto de
      // partida ou escolha) com as respostas de volta — fechar o app no meio
      // de 26 perguntas não pode cobrá-las de novo. Sem auth configurada, o
      // aceite guardado é a prova de que o portão já foi atravessado, mas só
      // conta quando há passo gravado (rascunho antigo pergunta de novo).
      const podeRetomar = !!consent && (!!atual || (!usavel && gate?.step !== undefined));
      if (podeRetomar && step === IDENTITY_STEP) { setStep(depoisDoAceite()); return; }
      // A3: o login vem PRIMEIRO e os termos DEPOIS. Já autenticado (voltou do
      // redirect, ou já tinha sessão) sem aceite da versão atual → tela dos
      // termos. Sem auth configurada o portão não existe: vai direto aos
      // termos, que não dependem do Firebase.
      if (step === IDENTITY_STEP && !consent && (!!atual || !usavel)) setStep(TERMS_STEP);
    })();
    return () => { cancelado = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // BETA-FULL (18/10/2026): e-mail da allowlist `BETA_EMAILS` entra COMO PAGO. O servidor decide pelo token verificado
  // (`GET /api/entitlements?action=beta-full`); aqui só se espelha o booleano. Resultado: o ovo nasce no estado "comprado"
  // (só o "Chocar" → ritual completo), sem modal de compra e sem demo. Não é compra: nada de `track('purchase')`.
  // Falha/offline = false, e a pessoa vê a escolha de sempre.
  const [betaFull, setBetaFull] = useState(false);
  useEffect(() => {
    if (isUpgrade || !authEmail) return;
    let cancelado = false;
    void fetchBetaFull().then(ok => { if (!cancelado && ok) setBetaFull(true); });
    return () => { cancelado = true; };
  }, [authEmail, isUpgrade]);
  // O `flow` só vira 'oracle' AQUI, na tela do ovo (como `aoComprar`): mudá-lo antes trocaria as perguntas do caminho.
  useEffect(() => {
    if (!betaFull || step !== CHOICE_STEP || comprado) return;
    setFlow('oracle');
    setComprado(true);
    setCompraAberta(false);
  }, [betaFull, step, comprado]);

  // Início BB: a conta JÁ paga (compra antiga, outro aparelho, BETA_EMAILS) também conta como acesso. O servidor decide; a
  // oferta só aparece DEPOIS da resposta (quem já paga não a vê); falha ou demora = pergunta.
  const [acessoConferido, setAcessoConferido] = useState(false);
  /** O servidor CONFIRMOU a vaga do rookie exclusivo. Sem resposta = sem promessa. */
  const [vaga, setVaga] = useState(false);
  const [erroLeitura, setErroLeitura] = useState(false);
  const vagaEmVoo = useRef<Promise<boolean> | null>(null);
  const falhasLeitura = useRef(0);
  useEffect(() => {
    if (!inicioBBLigado() || step !== CHOICE_STEP || comprado || !authEmail) return;
    let cancelado = false;
    const teto = window.setTimeout(() => setAcessoConferido(true), ACESSO_ESPERA_MS);
    void Promise.all([fetchEntitlement().catch(() => null), Promise.resolve(fetchBetaFull()).catch(() => false)]).then(([ent, beta]) => {
      if (cancelado) return;
      if (ent?.tier !== 'paid' && !beta) {
        vagaEmVoo.current = pedirVagaRookie();
        void vagaEmVoo.current.then(ok => {
          // A vaga já foi gasta no servidor: o `ok` vale mesmo depois de a pessoa sair da oferta.
          if (ok) setVaga(true);
          if (cancelado) return;
          setAcessoConferido(true);
        });
        return;
      }
      setFlow('oracle');
      setComprado(true);
      setCompraAberta(false);
    });
    return () => { cancelado = true; window.clearTimeout(teto); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, authEmail]);

  // Início BB: quem TEM acesso (compra confirmada pelo servidor ou BETA_EMAILS) não vê pergunta nenhuma: a leitura do
  // oráculo é feita (local, sem custo de imagem) e o onboarding vai ao "pronto em breve".
  useEffect(() => {
    if (!inicioBBLigado() || step !== CHOICE_STEP || !comprado || geracaoPagaRef.current) return;
    geracaoPagaRef.current = true;
    setStep(GENERATING);
    runGenerate(testAnswers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, comprado]);

  // Rascunho do portão: gravado em todo o trecho do onboarding que não é o
  // ritual PAGO (este tem o rascunho dele, `oracleDraft`). Some assim que o
  // onboarding termina (ver `finish`). Guarda TUDO que já foi respondido —
  // nome, as 26 perguntas, metas e ponto de partida — e o passo: quem fecha o
  // app no meio volta de onde parou. No grátis, depois da escolha, o passo
  // gravado é a própria escolha (a leitura demo é refeita num toque). Nas
  // telas de conta o passo gravado é o que já estava: remontar no portão não
  // pode apagar a posição que a retomada vai procurar.
  // O ponto de partida grava mesmo no ritual retomado: senão a categoria escolhida ali se perde no próximo reload.
  const noPortao = !isUpgrade && (flow !== 'oracle' || step === STARTER_STEP) && step !== AGE_BLOCK;
  const passoGravado = PRE_ESCOLHA.includes(step)
    ? step
    : flow === 'demo' ? CHOICE_STEP : gate?.step;
  useEffect(() => {
    if (!noPortao) return;
    writeGateDraft({
      soulGoal, soulStruggle, consent, areas, struggles, strengths, sleepStart, sleepEnd,
      step: passoGravado, nickname, answers, testAnswers, starterOff, firstTaskText: firstTaskText ?? undefined, firstTaskCat,
      fullName, birthDate, birthDateText, birthTime, birthCity, timeUnknown,
    });
  }, [noPortao, passoGravado, soulGoal, soulStruggle, consent, areas, struggles, strengths, sleepStart, sleepEnd,
    nickname, answers, testAnswers, starterOff, firstTaskText, firstTaskCat, fullName, birthDate, birthDateText, birthTime, birthCity, timeUnknown]);

  // WP1.7 — grava o rascunho a cada mudança, só DENTRO do ritual pago (do nome
  // ao último item do teste) e só enquanto não existe resultado. Fora disso o
  // rascunho é apagado, não deixado para trás: um rascunho velho retomaria um
  // ritual que a pessoa já terminou.
  const inRitual = (isUpgrade || flow === 'oracle') && step >= 1 && step < GENERATING && !result;
  useEffect(() => {
    if (!inRitual) return;
    writeOracleDraft({
      mode, step, soulGoal, soulStruggle, fullName, birthDate, birthDateText, birthTime,
      // `refine` fica no formato do rascunho (leitura de rascunho antigo),
      // mas não decide mais nada: o teste é obrigatório.
      birthCity, timeUnknown, answers, testAnswers, refine: true, consent,
    });
  }, [inRitual, mode, step, soulGoal, soulStruggle, fullName, birthDate, birthDateText, birthTime,
    birthCity, timeUnknown, answers, testAnswers, consent]);

  /** Dispara a geração e, se ela falhar, devolve o usuário à última pergunta
   *  com um aviso — travar na animação de "revelando" para sempre é o pior
   *  final possível para um ritual que a pessoa acabou de responder inteiro. */
  const runGenerate = (finalTest?: SoulAnswers) => {
    setGenerateError(false);
    void doGenerate(finalTest).catch(() => {
      setGenerateError(true);
      // Vai para a tela de "tentar de novo" (o número 12, que era a
      // bifurcação): as respostas ficam todas, e um toque gera outra vez.
      setStep(REFINE_OFFER);
    });
  };

  const dadosDaLeitura = (finalTest: SoulAnswers) => ({ fullName, birthDate, birthTime, timeUnknown, birthPlace, birthCity, answers, testAnswers: finalTest });

  // `finalTest` existe porque o último item do teste dispara a geração no MESMO
  // clique que o responde: o `testAnswers` do estado ainda é o anterior nesse
  // instante, e sem isso a 20ª resposta nunca chegava ao perfil de alma.
  const doGenerate = async (finalTest: SoulAnswers = testAnswers) => {
    const { r, input } = await lerOraculo(dadosDaLeitura(finalTest));
    const completo = !!input.soulProfile;
    setResult(r);
    setEscolha({ original: r, input, completo });
    setEscolhendo(false);
    // O ritual acabou: o rascunho sai AGORA, antes do reveal. Quem fechar no
    // reveal tem o perfil com `seed` abaixo — retomar no item 20 regeneraria
    // a criatura, e geração custa.
    clearOracleDraft();
    const profile: SavedProfile = { ...input, seed: r.seed };
    // Perfil da alma = semente para REGERAR a criatura. Perder isso tira do
    // jogador o reroll pelo qual ele pode ter pagado. AVISA.
    writeJson(STORAGE_KEYS.SOULMON_PROFILE, profile);
    // Início BB: nada de desenho aqui; o BB exclusivo é pedido pelo App depois de entrar no jogo.
    if (inicioBBLigado()) { setStep(PRONTO_STEP); return; }
    // D-150: primeiro a Iris diz o elemento; o desenho (e o custo dele) só começam no "Gostei".
    setStep(ELEMENT_DECIDE);
  };

  /** "Gostei": segue para o reveal de sempre (casulo, batismo, Hatch) com o resultado ATUAL. */
  const gostei = () => {
    if (!result || gosteiRef.current) return;
    gosteiRef.current = true;
    setStep(REVEAL);
    revealAbertoEmRef.current = Date.now();
    iniciarCerimoniaDoReveal(result);
  };

  const TELA_GOSTEI_OCULTA = true as boolean;
  // Tela "Gostei / Tentar de novo" OCULTA por ora (dono, 21/10/2026): segue direto como se tivesse tocado "Gostei".
  useEffect(() => {
    if (step === ELEMENT_DECIDE && result) gostei();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, result]);

  /** Escolhe o elemento dominante. Mesma seed, só o override muda — nada de acaso, nada gravado. */
  const escolherElemento = async (x: ElementId) => {
    if (!escolha || regerandoRef.current) return;
    const { original, input, completo } = escolha;
    if (result && x === result.dominantElement) { setEscolhendo(false); return; }
    if (x === original.dominantElement) { setResult(original); setEscolhendo(false); return; }
    regerandoRef.current = true;
    const pedido = ++pedidoRef.current;
    setRegerando(true);
    try {
      const overrides = { dominantElement: x };
      let nr: OracleResult;
      if (completo) {
        const { generateOracleComplete } = await import('../utils/soulProfile');
        nr = (await generateOracleComplete(input, original.seed, overrides)).result;
      } else {
        nr = await generateOracleAsync(input, original.seed, overrides);
      }
      if (pedido !== pedidoRef.current) return; // "Ficar com" foi tocado enquanto isto corria: descarta
      setResult(nr);
      setEscolhendo(false);
    } catch {
      /* falhou: fica com o resultado atual, a lista continua aberta */
    } finally {
      if (pedido === pedidoRef.current) { regerandoRef.current = false; setRegerando(false); }
    }
  };

  /**
   * WP1.1 — pede o desenho da forma INICIAL e corre contra o relógio.
   *
   * Só a forma inicial: as outras dez são geradas depois, dentro do jogo, pelo
   * acervo (`useSpriteGeneration`). Pedir onze aqui multiplicaria por onze o
   * custo e a espera no exato ponto em que a pessoa ainda não sabe se fica.
   *
   * Nunca lança: qualquer falha simplesmente encerra a espera, e o reveal
   * segue com o texto — que é o comportamento que existia antes desta peça.
   */
  const iniciarCerimoniaDoReveal = (r: OracleResult) => {
    const inicial = r.creature.stages.find(st => st.stage === 'rookie') ?? r.creature.stages[0];
    if (!inicial) return;
    if (veladoLigado() && obterBB) {
      const doPool = () => {
        const bb = obterBB({ elemento: r.dominantElement });
        if (bb) { setRevealContaNaoPaga(false); setRevealSprite({ url: bb.url, formId: bb.formId, at: Date.now() }); }
        return !!bb;
      };
      if (obterBBExclusivo && r.creature.bbPrompts) {
        // D31: pagante -> BB exclusivo gerado (com espera própria); free -> pool. A espera só aparece enquanto decide.
        setRevealContaNaoPaga(false);
        setRevealEsperando(true);
        void obterBBExclusivo(r.creature.bbPrompts).then(ex => {
          // 'esperar' (paga sem arte ainda, ou tier desconhecido): sem pool; o cristal espera no jogo.
          if (ex === null) doPool();
          else if (ex !== 'esperar') setRevealSprite({ url: ex.url, formId: ex.formId, at: Date.now() });
        }).catch(() => { /* sem resposta: o cristal espera no jogo */ }).finally(() => setRevealEsperando(false));
        return;
      }
      if (doPool()) return;
    }
    setRevealContaNaoPaga(false);
    setRevealEsperando(true);
    let encerrado = false;
    const encerra = () => { if (!encerrado) { encerrado = true; setRevealEsperando(false); } };
    const relogio = setTimeout(encerra, REVEAL_WAIT_MS);
    void (async () => {
      try {
        const { requestSprite } = await import('../utils/spriteGen');
        const { image } = await requestSprite(inicial.imagePrompt, {
          promptFallback: inicial.imagePromptFallback,
          formId: 'rookie',
        });
        // Chegou DEPOIS do teto: não empurra o desenho numa tela que a pessoa
        // já leu como "sem imagem" — o acervo entrega no jogo, no tempo dele.
        if (encerrado) return;
        setRevealSprite({ url: image, formId: 'rookie', at: Date.now() });
      } catch (err) {
        /* falha de geração não é falha do ritual — mas a recusa por CONTA NÃO PAGA não pode ser muda: o cristal ficava parado
           sem aviso (QA, 21/10/2026). O ritual segue; a tela diz o porquê e oferece o desbloqueio. */
        if ((err as { reason?: string } | null)?.reason === 'paid-required') setRevealContaNaoPaga(true);
      } finally {
        clearTimeout(relogio);
        encerra();
      }
    })();
  };

  /** Depois da ÚLTIMA pergunta. Se ficou alguma sem resposta (rascunho
   *  antigo, storage mexido), volta a ela. Senão: no onboarding vêm as metas;
   *  no ritual pago (upgrade, ou rascunho do ritual pago), a geração. */
  const aposPerguntas = (a: Record<string, string> = answers, t: SoulAnswers = testAnswers) => {
    const falta = perguntaPendente(a, t);
    if (falta !== null) { setStep(falta); return; }
    if (isUpgrade || flow === 'oracle') {
      // ⚠️ Havia 1,4s de `setTimeout` antes de gerar "para a animação
      // respirar", e a auditoria de 06/09/2026 mostrou o custo: o pedido do
      // SPRITE só sai depois de `doGenerate` terminar, e ele corre contra
      // `REVEAL_WAIT_MS` (12s). A leitura do soulProfile e o import DINÂMICO
      // do motor de efemérides já produzem tempo de tela para a animação.
      setStep(GENERATING);
      runGenerate(t);
      return;
    }
    setStep(GOAL_STEP);
  };

  const next = () => {
    // O portão não avança por `next()`: quem o atravessa é uma autenticação
    // bem-sucedida (ver `aposAutenticar`).
    if (step === IDENTITY_STEP || step === TERMS_STEP) return;
    if (!canAdvance()) return;
    // B1 + 01/10/2026: do nome vai-se direto às perguntas do ritual.
    if (step === NAME_STEP) { setStep(gate?.step === undefined && !ambraVista.current ? AMBRA_INTRO : QUIZ_START); return; }
    if (step === GOAL_STEP) { setStep(STRUGGLE_STEP); return; }
    if (step === STRUGGLE_STEP) { setStep(STRENGTH_STEP); return; }
    if (step === STRENGTH_STEP) { setStep(SLEEP_STEP); return; }
    if (step === SLEEP_STEP) { setStarterOff([]); setStep(STARTER_STEP); return; }
    // Faixa E: nome completo, data, hora e cidade vêm ANTES do ovo (no upgrade/ritual o fluxo antigo segue).
    if (step === STARTER_STEP) { setStep(1); return; }
    // Gate 18+ (D-06): a MESMA data do mapa astral confirma a idade mínima.
    // `isAgeBlocked` só bloqueia data legível de menor — data vazia ou
    // ilegível segue o fluxo, que é o que impede barrar alguém por engano.
    if (step === 2 && isAgeBlocked(birthDate)) { setStep(AGE_BLOCK); return; }
    // ⚰️ O degrau da criatura favorita foi pulado (ver FAVORITE_STEP). Do
    // local de nascimento: no onboarding as 26 perguntas já foram feitas antes
    // da escolha, então vai-se à geração; no upgrade, às perguntas.
    if (step === FAVORITE_STEP - 1) {
      if (!isUpgrade && flow !== 'oracle') { setStep(CHOICE_STEP); return; }
      aposPerguntas();
      return;
    }
    setStep(s => s + 1);
  };

  // Aquece o motor do Oráculo enquanto a pessoa brinca com o ovo: se ela comprar, a geração (depois do "Chocar") já
  // encontra os chunks no cache.
  useEffect(() => {
    if (step !== CHOICE_STEP) return;
    void import('../utils/oracle/motor').catch(() => {});
    void import('../utils/oracle/familias').catch(() => {});
  }, [step]);

  // No upgrade não existe passo 0 (intro): voltar da primeira pergunta é
  // desistir do ritual e voltar ao jogo.
  const back = () => {
    if (isUpgrade && step === 1) { onCancel?.(); return; }
    // Dos termos não se volta ao portão: a conta já existe (A3).
    if (step === TERMS_STEP) return;
    // Do nome não se volta para o portão: a conta já existe, e desfazê-la
    // não é o que um botão de voltar deve sugerir.
    if (step === NAME_STEP) return;
    // 01/10/2026 — a ordem nova: nome → ritual → teste → metas → escolha.
    // Da 1ª pergunta do ritual volta-se ao nome (no onboarding) ou ao local
    // de nascimento (no ritual pago, onde as perguntas vêm depois dos dados).
    if (step === QUIZ_START) {
      setStep(isUpgrade || flow === 'oracle' ? FAVORITE_STEP - 1 : NAME_STEP);
      return;
    }
    // Do 1º item do teste, à última pergunta do ritual (o número 12, entre
    // os dois, não é pergunta).
    if (step === DEEP_START) { setStep(QUIZ_END - 1); return; }
    if (step === GOAL_STEP) { setStep(DEEP_END - 1); return; }
    if (step === STRUGGLE_STEP) { setStep(GOAL_STEP); return; }
    if (step === STRENGTH_STEP) { setStep(STRUGGLE_STEP); return; }
    if (step === SLEEP_STEP) { setStep(STRENGTH_STEP); return; }
    if (step === STARTER_STEP) { setStep(SLEEP_STEP); return; }
    if (step === CHOICE_STEP) { setStep(FAVORITE_STEP - 1); return; }
    // 13.19: da escolha do personagem volta-se ao reveal demo (a leitura
    // continua lá).
    if (step === DEMO_PICK) { setStep(CHOICE_STEP); return; }
    // A escolha da DEMO volta ao portão (a demo não tem estado a desfazer).
    if (step === DEMO_LOCAL_PICK) { if (!isEmbedMode()) setStep(IDENTITY_STEP); return; }
    if (step === 1 && !isUpgrade) { setStep(STARTER_STEP); return; }
    // O PISO É 1 NOS DOIS MODOS. Era `0` fora do upgrade, e o passo 0 era a
    // intro de marca — que foi APAGADA quando o portão virou a primeira tela.
    // Hoje nada renderiza no 0: quem caísse ali veria o casco do onboarding
    // vazio, sem título, sem botão e sem saída. Não há caminho vivo que chegue
    // lá (o passo 1 e todos os negativos têm ramo próprio acima), então isto é
    // uma trava, não um conserto de sintoma — o próximo `back` de uma tela nova
    // não vai estrear numa tela em branco.
    setStep(s => Math.max(1, s - 1));
  };

  /** Saída do muro de idade: nada de nome/data fica guardado, e o ritual
   *  recomeça do zero. Não é castigo — é não segurar dado de quem o app não
   *  pode atender. */
  const restartFromAgeBlock = () => {
    setFullName('');
    setBirthDate('');
    setBirthDateText('');
    setBirthCity(null);
    setAnswers({});
    setTestAnswers({});
    setNickname('');
    setAreas([]);
    setStruggles([]);
    setStrengths([]);
    setStarterOff([]);
    setConsentChecked(false);
    setConsent(null);
    setMaiorIdadeChecked(false);
    setFlow(null);
    removeLocal(STORAGE_KEYS.SOULMON_PROFILE);
    clearOracleDraft();
    // O rascunho do portão também some: ele guarda o ACEITE, e quem foi
    // barrado por idade não pode voltar com o aceite já dado de brinde.
    clearGateDraft();
    setConsentChecked(false);
    setStep(IDENTITY_STEP);
  };


  // Digitação na ordem do idioma (`utils/birthDate.ts`); o valor salvo é sempre ISO.
  /** Oito dígitos digitados que não formam uma data real (31/02, ano fora de 1900..hoje): `birthDate` fica vazio. */
  const dataImpossivel = birthDateText.replace(/\D/g, '').length === 8 && !birthDate;
  const handleBirthDateChange = (raw: string) => {
    const masked = maskBirthDate(raw);
    setBirthDateText(masked);
    setBirthDate(parseBirthDate(masked, lang));
  };
  // Idioma trocado ou rascunho retomado: o texto é redesenhado a partir do ISO, senão 03/04 trocaria de sentido.
  useEffect(() => {
    if (birthDate) setBirthDateText(formatBirthDate(birthDate, lang));
  }, [lang, birthDate]);
  /** Texto do erro de autenticação, nos dois idiomas. */
  const textoErroAuth = (() => {
    if (!authErro) return '';
    const pt: Record<AuthErro, string> = {
      'email-invalido': 'Digite um e-mail válido.',
      'senha-fraca': 'A senha precisa de pelo menos 6 caracteres.',
      'credencial-invalida': 'E-mail ou senha não conferem.',
      'email-em-uso': 'Já existe conta com esse e-mail. Entre com a conta Google dele.',
      'nao-encontrado': 'Não achamos conta com esse e-mail.',
      'muitas-tentativas': 'Muitas tentativas seguidas. Espere um pouco e tente de novo.',
      'rede': 'Sem conexão agora. Confira a internet e tente de novo.',
      'popup-fechado': 'A janela do Google fechou antes de terminar. Pode tentar de novo.',
      /* ⚠️ A PROMESSA FOI TIRADA DAQUI, e o motivo está registrado no
         `docs/STATUS.md`: o redirecionamento é tentado, mas pode não concluir.
         O `authDomain` é `soulmon-app.firebaseapp.com` e o app roda noutro
         domínio, e desde o SDK 9.19 o Firebase avisa que `signInWithRedirect`
         para de funcionar onde o armazenamento de terceiros é bloqueado —
         Chrome, Safari/ITP e Firefox/ETP, que são exatamente os navegadores
         que também bloqueiam pop-up. Prometer "estamos te levando para lá" a
         quem talvez não chegue a lugar nenhum deixa a pessoa esperando por uma
         tela que não vem. A saída que SEMPRE funciona é a que aparece primeiro:
         liberar o pop-up, ou entrar com e-mail e senha. */
      'popup-bloqueado': 'Seu navegador bloqueou a janela do Google. Libere pop-ups para este site e toque de novo.',
      'dominio-nao-autorizado': 'Este endereço ainda não está liberado para entrar com Google.',
      'provedor-desligado': 'Esse jeito de entrar está indisponível agora.',
      // Serve para os dois casos, porque daqui não se sabe qual é.
      'sem-resposta': 'A janela do Google não respondeu. Se ela ainda estiver aberta, termine por lá; se não, pode tentar de novo.',
      'desconhecido': 'Não deu para entrar agora. Tente de novo em instantes.',
      'google-config': 'O Google não reconheceu este app. Já estamos de olho; mande o código abaixo para o suporte.',
      'google-12500': 'O Google não conseguiu concluir a entrada. Tente de novo; se repetir, mande o código abaixo para o suporte.',
      'google-sem-conta': 'Não achamos uma conta Google neste aparelho. Adicione uma em Configurações > Contas e tente de novo.',
      'google-servicos': 'Os Serviços do Google Play estão ausentes ou desatualizados. Atualize-os na Play Store e tente de novo.',
      'google-credencial': 'O Soulmon não aceitou a conta do Google. Mande o código abaixo para o suporte.',
      'google-cm': 'Este aparelho não conseguiu entrar com Google. Atualize os Serviços do Google Play e tente de novo; se repetir, mande o código abaixo para o suporte.',
      'google-sem-token': 'O Google não devolveu a confirmação da conta. Tente de novo.',
      'plugin-ausente': 'Esta versão do app não consegue entrar com Google. Atualize o app na Play Store.',
      'restauracao': 'Você entrou, mas não deu para ler o seu save agora. Toque de novo em instantes.',
      'beta-fechado': 'O teste está fechado e este e-mail ainda não foi convidado.',
    };
    const en: Record<AuthErro, string> = {
      'email-invalido': 'Enter a valid email.',
      'senha-fraca': 'The password needs at least 6 characters.',
      'credencial-invalida': "Email or password don't match.",
      'email-em-uso': 'An account with that email already exists. Sign in with its Google account.',
      'nao-encontrado': 'No account found with that email.',
      'muitas-tentativas': 'Too many attempts in a row. Wait a moment and try again.',
      'rede': 'No connection right now. Check the internet and try again.',
      'popup-fechado': 'The Google window closed before finishing. You can try again.',
      'popup-bloqueado': 'Your browser blocked the Google window. Allow pop-ups for this site and tap again.',
      'dominio-nao-autorizado': 'This address is not approved for Google sign-in yet.',
      'provedor-desligado': 'That way of signing in is unavailable right now.',
      'sem-resposta': 'The Google window didn’t respond. If it’s still open, finish there; if not, you can try again.',
      'desconhecido': "Couldn't sign in right now. Please try again shortly.",
      'google-config': "Google didn't recognize this app. Send the code below to support.",
      'google-12500': "Google couldn't finish signing you in. Try again; if it repeats, send the code below to support.",
      'google-sem-conta': 'No Google account found on this device. Add one in Settings > Accounts and try again.',
      'google-servicos': 'Google Play Services is missing or out of date. Update it in the Play Store and try again.',
      'google-credencial': "Soulmon didn't accept the Google account. Send the code below to support.",
      'google-cm': "This device couldn't sign in with Google. Update Google Play Services and try again; if it repeats, send the code below to support.",
      'google-sem-token': "Google didn't return the account confirmation. Please try again.",
      'plugin-ausente': "This app version can't sign in with Google. Update the app in the Play Store.",
      'restauracao': "You're signed in, but we couldn't read your save right now. Tap again in a moment.",
      'beta-fechado': 'The test is closed and this email has not been invited yet.',
    };
    return isPt ? pt[authErro] : en[authErro];
  })();

  /** Para onde vai quem acabou de aceitar os Termos (ou já tinha aceitado): quem COMEÇA do zero (a retomada cai no nome e o
   *  rascunho do portão nunca chegou ao primeiro passo do ritual) vê a Ambra se apresentar antes da primeira pergunta
   *  (§81); quem retoma de um passo que já gravou (o nome ou adiante) segue direto, sem rever a apresentação. */
  const depoisDoAceite = (): number => {
    const alvo = passoDeRetomada();
    // O nome vem ANTES da Ambra; quem já tem nickname (passo pulado) vê a apresentação direto antes do ritual.
    return alvo === QUIZ_START && gate?.step === undefined ? AMBRA_INTRO : alvo;
  };

  /** Depois de autenticar, `App.tsx` recarrega a página e conclui a adoção do
   *  save. Aqui só registramos o e-mail e seguimos para a escolha — se o
   *  reload vier antes, melhor ainda. */
  const aposAutenticar = async (mailRecebido?: string) => {
    // APK: `signInWithCredential` pode devolver `user.email` vazio; sem e-mail a restauração era PULADA em silêncio
    // e a pessoa caía nos termos como conta nova. Cai para o e-mail da sessão do Firebase antes de desistir.
    const mail = mailRecebido || (await getCurrentEmail().catch(() => null)) || undefined;
    // F1 (QA rodada 2, FATAL): e-mail com lápide (410) NÃO entra no
    // onboarding. `checarContaExcluidaNoLogin` já deslogou e gravou o aviso;
    // aqui a pessoa fica no portão, com a mensagem e o caminho de volta
    // (o próximo login limpa a lápide no servidor).
    if (mail) {
      setAuthOcupado(true);
      const excluida = await checarContaExcluidaNoLogin(mail).catch(() => null);
      setAuthOcupado(false);
      if (excluida) {
        removeLocal(STORAGE_KEYS.ACCOUNT_DELETED_NOTICE, { silent: true });
        setAvisoContaExcluida(excluida.mensagem);
        setAuthEmail('');
        setStep(IDENTITY_STEP);
        return;
      }
    }
    setAvisoContaExcluida(null);
    setAuthEmail(mail ?? '');
    // H3 (02/10/2026, BUG): conta que JÁ tem save na nuvem restaura o save e
    // PULA os termos e o onboarding. Antes só o fim do onboarding (26 perguntas
    // depois) adotava o save — e o login por popup/nativo não passa pelo efeito
    // do `App.tsx`, que só roda na montagem. Web e APK entram por aqui.
    if (mail) {
      setAuthOcupado(true);
      const rest = await restaurarContaNoLogin(mail);
      if (rest === 'restaurada') { window.location.reload(); return; }
      setAuthOcupado(false);
      // Dúvida não vira conta nova (17/11/2026, bug do dono): se NÃO deu para ler a nuvem (5xx, 401 logo após o login, rede) ou
      // o storage recusou a adoção, a pessoa fica no portão com "tente de novo". Seguir para termos+onboarding tratava "não consegui
      // ler" como "não existe save" e abria o caminho de criar conta nova por cima de uma conta existente.
      if (rest === 'indeterminado' || rest === 'storage') {
        setAuthErro(isBetaClosedNow() ? 'beta-fechado' : 'restauracao');
        trackGate(isBetaClosedNow() ? 14 : 13);
        setAuthEmail('');
        setStep(IDENTITY_STEP);
        return;
      }
    }
    // A3: com a conta pronta, falta o aceite dos termos — a menos que esta
    // instalação já tenha provado o aceite da versão ATUAL. Autenticado e
    // aceito: a Ambra se apresenta e o NOME vem primeiro (B1) — ou o passo em que a pessoa parou.
    setStep(consent ? depoisDoAceite() : TERMS_STEP);
  };

  /** A3 — o aceite dos Termos + 18+, DEPOIS do login. O carimbo é feito
   *  NESTE instante (é ele que a prova de consentimento precisa registrar) e
   *  só com as duas caixas marcadas. Sem auth configurada o portão não existe
   *  e a pessoa chega aqui direto: falta de configuração nunca vira porta
   *  trancada, mas o aceite e o 18+ continuam obrigatórios. */
  const aoAceitarTermos = () => {
    if (!podeAutenticar) return;
    if (!consent) setConsent(buildConsentRecord());
    // Sem e-mail (auth não configurada) não há saveId para o servidor validar o código: segue direto.
    setStep(authEmail ? CODIGO_STEP : depoisDoAceite());
  };

  // D-72: código de indicação. `null` = ainda não respondeu "Tenho"/"Não tenho".
  const [temCodigo, setTemCodigo] = useState<boolean | null>(null);
  const [codigoInd, setCodigoInd] = useState('');
  const [codigoAviso, setCodigoAviso] = useState('');
  const [codigoOcupado, setCodigoOcupado] = useState(false);
  const [codigoAceito, setCodigoAceito] = useState<string | null>(null);
  const inserirCodigo = async () => {
    if (!codigoInd.trim() || codigoOcupado) return;
    setCodigoOcupado(true);
    setCodigoAviso('');
    try {
      const r = await usarIndicacao(await emailToSaveId(authEmail ?? ''), codigoInd);
      setCodigoAceito(r.criador
        ? tx('Código de {nome} aceito! A geração do seu Rookie é por nossa conta.', 'Code from {nome} accepted! Your Rookie generation is on us.').replace('{nome}', r.nome || tx('criador', 'creator'))
        : r.promo
        ? tx('Código SOULMON aceito! Um Glitchtama chegou na sua caixa de cartas.', 'SOULMON code accepted! A Glitchtama is waiting in your mailbox.')
        : tx('{nome} foi adicionado à sua lista de amigos. Um Glitchtama chegou na sua caixa de cartas.',
          '{nome} was added to your friends list. A Glitchtama is waiting in your mailbox.').replace('{nome}', r.nome || tx('Seu amigo', 'Your friend')));
    } catch (e) {
      const m = String((e as Error)?.message ?? e);
      setCodigoAviso(/already-used/.test(m) ? tx('Você já usou um código.', 'You already used a code.')
        : /exhausted/.test(m) ? tx('Esse código já foi usado o máximo de vezes.', 'That code has reached its use limit.')
        : /not-eligible/.test(m) ? tx('Você já tem o Rookie liberado, então esse código não muda nada.', 'Your Rookie is already unlocked, so this code adds nothing.')
        : /expired/.test(m) ? tx('Esse código promocional valia só no Early Access.', 'That promo code was only valid during Early Access.')
          : /same-network/.test(m) ? tx('Esse código não vale nesta rede (mesma conexão de quem indicou).', 'That code does not work on this network (same connection as the referrer).')
          : /self|cycle|not-allowed/.test(m) ? tx('Esse código não vale para você.', 'That code does not work for you.')
            : /ip-limit/.test(m) ? tx('Muitos códigos desta rede hoje. Tente amanhã.', 'Too many codes from this network today. Try tomorrow.')
              : /invalid-code/.test(m) ? tx('Código não encontrado. Confira e tente de novo.', 'Code not found. Check it and try again.')
                : tx('Não deu para conferir agora. Tente de novo.', 'Could not check it right now. Try again.'));
    } finally {
      setCodigoOcupado(false);
    }
  };
  const seguirDoCodigo = () => { setCodigoAceito(null); setTemCodigo(null); setCodigoAviso(''); setStep(depoisDoAceite()); };

  /* O portão não tem mais muro de idade próprio: com uma CAIXA, quem não tem
     a idade mínima simplesmente não a marca, e sem ela nenhuma conta nasce
     (ver `podeAutenticar`). Não há declaração de menoridade a interceptar. O
     `AGE_BLOCK` continua existindo para o caminho PAGO, onde a data cheia do
     mapa astral pode revelar um menor que já preencheu meia dúzia de telas. */

  /** O que ainda falta para deixar uma conta nascer. Sem isto o botão só fica
   *  apagado e o toque não faz nada — a pessoa não tem como saber o motivo. */
  const faltaParaAutenticar = !maiorIdadeChecked
    ? tx('Confirme que você tem {n} anos ou mais para continuar.', 'Confirm you are {n} or older to continue.').replace('{n}', String(MIN_AGE_YEARS))
    : tx('Marque a caixa dos Termos para continuar.', 'Check the Terms box to continue.');

  /** TERMOS + 18+, um só bloco usado nas DUAS telas que criam conta.
   *
   *  Escrito uma vez e reusado de propósito: duas cópias do mesmo bloco legal
   *  divergem em silêncio, e a que divergir vai ser justamente a que ninguém
   *  olhou. A caixa de aceite fica FORA do bloco dos links — embutida no texto
   *  legal não vale como consentimento específico (achado do run 01). */
  const blocoLegal = (
    <>
      {/* Os dois links como GHOST 44 em `primary-ink` (D-O6, W10): a cor + o
          verbo já dizem "abre"; `role=link` é o do `<a>`; abrem em aba nova.
          Empilhados, sem separador (X6) — os dois já são lista. */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0, marginBottom: 4 }}>
        <a
          href={isPt ? '/termos.html#pt' : '/termos.html'}
          target="_blank" rel="noopener noreferrer"
          style={{ ...sm2Button('ghost', false, 'sm'), padding: '0 8px', textDecoration: 'none' }}
        >
          {tx('Ler os Termos de Uso', 'Read the Terms of Use')}
        </a>
        <a
          href={isPt ? '/privacidade.html#pt' : '/privacidade.html'}
          target="_blank" rel="noopener noreferrer"
          style={{ ...sm2Button('ghost', false, 'sm'), padding: '0 8px', textDecoration: 'none' }}
        >
          {tx('Ler a Política de Privacidade', 'Read the Privacy Policy')}
        </a>
      </div>
      {/* AS DUAS CAIXAS JUNTAS, aceite em cima e idade logo abaixo — pedido
          do dono. Continuam sendo DUAS, e não uma frase só: juntar "sou
          maior" com "aceito os Termos" faz um marcar o outro por tabela, e aí
          nenhum dos dois é uma declaração específica, que é justamente o que
          o aceite precisa ser (achado do run 01). São perguntas diferentes;
          ficam vizinhas, não fundidas. */}
      <CheckRow checked={consentChecked} onChange={setConsentChecked}>
        {tx('Li e concordo com os Termos de Uso e a Política de Privacidade', 'I have read and agree to the Terms of Use and the Privacy Policy')}
      </CheckRow>
      {precisaDeclararIdade && (
        <div style={{ marginTop: 10 }}>
          <CheckRow checked={maiorIdadeChecked} onChange={setMaiorIdadeChecked}>
            {tx('Tenho {n} anos ou mais', 'I am {n} or older').replace('{n}', String(MIN_AGE_YEARS))}
          </CheckRow>
        </div>
      )}
    </>
  );

  const aoEntrarComGoogle = async () => {
    if (authOcupado) return;
    trackGate(0);
    setAuthOcupado(true);
    setAuthErro(null);
    // Rede de segurança: ver `GOOGLE_SEM_RESPOSTA_MS`. Ela LIBERA a tela sem
    // cancelar nada — a promessa segue viva, e um login que conclua depois
    // entra pelo caminho normal, logo abaixo.
    if (redeGoogleRef.current !== null) clearTimeout(redeGoogleRef.current);
    redeGoogleRef.current = window.setTimeout(() => {
      redeGoogleRef.current = null;
      setAuthOcupado(false);
      trackGate(3);
      setAuthErro('sem-resposta');
    }, GOOGLE_SEM_RESPOSTA_MS);

    const r = await entrarComGoogle();

    if (redeGoogleRef.current !== null) {
      clearTimeout(redeGoogleRef.current);
      redeGoogleRef.current = null;
    }
    setAuthOcupado(false);
    if (r.ok) { trackGate(1); await aposAutenticar(r.email); return; }
    trackGate(gateLoginOutcome(r.erro));
    setAuthErro(r.erro ?? 'desconhecido');
  };

  const [brindeAberto, setBrindeAberto] = useState(false);
  const brindeVisto = useRef(false);
  const fecharBrinde = () => { brindeVisto.current = true; setBrindeAberto(false); void finish(); };

  const finish = async () => {
    if (!canFinish) return;
    if (flow === 'demo' && !demoCharacterId) return;
    if (flow === 'oracle' && !result) return;
    setSubmitting(true);

    // O e-mail NAO e mais pedido aqui: quem prova a posse dele e o PORTAO
    // (`IDENTITY_STEP`), antes da escolha gratis/completo. Dois campos para o
    // mesmo dado divergem, e o de baixo nao provava nada — criava save com um
    // e-mail apenas DIGITADO, e o saveId e derivado dele: bastava digitar o
    // endereco alheio para reivindicar o save do outro.

    // Defensivo: a geracao ja apagou o rascunho; o demo nunca cria um.
    clearOracleDraft();
    const catalogChoice = { areas, struggles, strengths, itemIds: starterKept.map(i => i.id) };
    const firstTask = firstTaskFrom(firstTaskValue, areas, isPt, firstTaskCat) ?? undefined;
    const restWindow = isUpgrade ? undefined : onboardingSleepWindow(sleepStart, sleepEnd);
    if (flow === 'demo' && demoCharacterId) {
      let rookieExclusivo: RookieExclusivo | undefined;
      // Reserva ainda em voo: espera a resposta (com teto) para não gastar a vaga sem entregar.
      const temVaga = vaga || (!!vagaEmVoo.current && await Promise.race([
        vagaEmVoo.current,
        new Promise<boolean>(r => window.setTimeout(() => r(false), REVEAL_WAIT_MS)),
      ]));
      // Dono, 14/12/2026: quem é dos 100 é avisado antes de entrar; o OK do pop-up retoma o `finish`.
      if (temVaga && !brindeVisto.current) { setBrindeAberto(true); setSubmitting(false); return; }
      if (temVaga) {
        // A promessa depende deste prompt no save: 1ª falha pede outro toque; 2ª recarrega uma vez (o import volta); depois, entra e retoma em outra abertura.
        try {
          const st = (await lerOraculo(dadosDaLeitura(testAnswers))).r.creature.stages.find(x => x.stage === 'rookie');
          if (!st?.imagePrompt) throw new Error('sem prompt de rookie');
          rookieExclusivo = { imagePrompt: st.imagePrompt, imagePromptFallback: st.imagePromptFallback };
        } catch (err) {
          console.error('rookie exclusivo: leitura falhou', err);
          let recarregou = false;
          try { recarregou = sessionStorage.getItem(LEITURA_RECARREGOU) === '1'; } catch { recarregou = true; }
          if (!recarregou) {
            if (++falhasLeitura.current >= 2) {
              try { sessionStorage.setItem(LEITURA_RECARREGOU, '1'); window.location.reload(); return; } catch { /* sem sessionStorage: segue e entra */ }
            } else {
              setErroLeitura(true);
              setSubmitting(false);
              return;
            }
          }
          // Falhou de vez: entra agora e as próximas aberturas retomam a leitura (prazo curto, `rookiePendente.ts`).
          guardarRookiePendente(dadosDaLeitura(testAnswers));
        }
      }
      let receptaculo: { elemento: string } | undefined;
      // Dono, 14/12/2026: TODO grátis (com ou sem brinde, loja ou desktop) nasce do elemento das respostas, e o rookie pronto é o do mesmo bebê.
      if (inicioBBLigado()) {
        // Leitura falhou: o elemento do inicial, o mesmo que o BB do pool usaria antes do D-27.
        const elemento = await lerOraculo(dadosDaLeitura(testAnswers)).then(x => x.r.dominantElement, () => elementoDoInicial(demoCharacterId));
        receptaculo = { elemento };
      }
      await onComplete({
        rookieExclusivo,
        receptaculo,
        mode: 'demo',
        userName: nickname.trim(),
        petName: petNameFinal,
        email: authEmail ?? '',
        demoCharacterId,
        initialActivities: [],
        catalogChoice,
        firstTask,
        restWindow,
        soulGoal: soulGoal.trim(),
        soulStruggle: soulStruggle.trim(),
        consent: consent ?? undefined,
        // 01/10/2026: as 20 do teste deixam de ser descartadas no grátis.
        soulTestAnswers: testAnswers,
      });
      // Só DEPOIS do nascimento gravado: app fechado no meio retoma daqui.
      clearGateDraft();
    } else if (result) {
      await onComplete({
        mode: 'oracle',
        userName: nickname.trim(),
        petName: petNameFinal,
        email: authEmail ?? '',
        oracleResult: result,
        // WP1.1 — o MESMO desenho que a pessoa viu no reveal. Sem isto o app
        // geraria de novo e entregaria outra criatura no primeiro minuto.
        revealSprite: revealSprite ?? undefined,
        initialActivities: [],
        catalogChoice,
        firstTask,
        restWindow,
        soulGoal: soulGoal.trim(),
        soulStruggle: soulStruggle.trim(),
        consent: consent ?? undefined,
        soulTestAnswers: testAnswers,
        petPassive: introPassive,
      });
      clearGateDraft();
    }
    // Nota: o caminho feliz normalmente recarrega a página (troca de saveId
    // pro derivado do e-mail) — não há necessidade de setSubmitting(false) aqui.
  };

  /**
   * A compra voltou OK pelo modal de compra EXISTENTE (`UnlockAccountModal`, o mesmo do jogo: "Desbloquear", "Agora
   * não" e "Já comprei — restaurar", §49). Só chega aqui depois de o SERVIDOR confirmar. O modal já trata o que o
   * antigo `handleUnlockFull` tratava (web sem loja, cancelada, falha, loja fechada) e o PORTÃO continua sendo o que
   * garante o e-mail comprovado antes de qualquer cobrança (a tela do ovo só existe depois do login).
   *
   * Os dois botões SOMEM e fica o "Chocar" (`comprado`); o ritual pago (dados de nascimento → geração → reveal →
   * nome) só começa no "Chocar", quando a luz cobre a tela.
   */
  /** Só depois de a compra voltar OK — clique não é receita. WP0.9: `onboarding` é o caminho que não passa por convite. */
  const aoConfirmarCompra = () => {
    track('purchase', { reason: TELEMETRY_PURCHASE_REASON.onboarding });
    flushTelemetry();
  };
  /** Depois do toque no pop-up do item desbloqueado (D-31). */
  const aoComprar = () => {
    setFlow('oracle');
    setComprado(true);
    setCompraAberta(false);
  };

  /** "Conhecer o seu Soulmon": abre o modal de compra existente.
   *
   *  SEM E-MAIL COMPROVADO NÃO SE COBRA. `purchase()` manda o `saveId` como `obfuscatedAccountId`. Antes do login esse saveId
   *  é um UUID ALEATÓRIO gerado por `App.tsx` na primeira abertura — e ao entrar com e-mail ele é SUBSTITUÍDO pelo SHA-256 do
   *  endereço. `isPlayPurchaseBoundTo` compara os dois por igualdade, então comprar antes do login amarra o recibo a um id
   *  que a conta abandona no login seguinte, e o resgate é RECUSADO: a pessoa paga e não recebe. Por isso a guarda é o
   *  E-MAIL, não a presença do saveId (que sempre existe). O portão já torna isto inalcançável pela UI (a tela do ovo só
   *  vem depois do login); esta linha existe para que uma refatoração não reabra o furo em silêncio. */
  const abrirCompra = () => {
    if (authUsavel && !authEmail) {
      setAvisoCompra(tx('Entre com seu e-mail antes de comprar — é ele que amarra a compra à sua conta.', 'Sign in with your email before buying — it is what ties the purchase to your account.'));
      return;
    }
    setAvisoCompra(null);
    setCompraAberta(true);
  };

  /** "Chocar": a luz cobre a tela e, com ela toda branca, entra o ritual pago (passo 1); depois some em fade. */
  const luz = useLuzDeChocar(() => {
    // Os dados de nascimento já foram dados antes do ovo: o "Chocar" vai direto à geração.
    setStep(GENERATING);
    runGenerate(testAnswers);
  });

  /** Início BB: recusou assinar → BB do pool (o App sorteia) e, no rookie, um inicial pronto escolhido pela conta. */
  const escolherGratis = () => {
    track('demo_pick');
    setCompraAberta(false);
    setFlow('demo');
    setDemoCharacterId(inicialDoBB((authEmail ?? nickname).trim().toLowerCase()));
    setStep(PRONTO_STEP);
  };

  /** Recusou o Soul Link sem vaga do brinde (D-27): o Mysterious Summon explica o receptáculo antes de seguir. */
  const [receptaculoAberto, setReceptaculoAberto] = useState(false);
  const recusarSoulLink = () => { if (vaga) escolherGratis(); else { setCompraAberta(false); setReceptaculoAberto(true); } };

  /** A demo CONFIRMADA ("Sim"): a Ambra fala de novo e, ao fim dela, o app entra na demo (`finish`). */
  const confirmarDemo = () => {
    setConfirmaDemo(false);
    setFlow('demo');
    setStep(AMBRA_DEMO);
  };

  /* Campo, opção e cartão vivem em `style` inline sobre os tokens `--sm2-*`:
     o Tailwind daqui é PRÉ-COMPILADO, então classe utilitária que não existe
     no `index.css` não aplica nada e não avisa (footgun 1). O kit `sm-px-*`
     (moldura chanfrada, banda de quina) saiu — ele fica dentro do visor e nas
     telas de arcade, e um formulário nunca foi nenhum dos dois. */
  const fieldStyle: CSSProperties = {
    width: '100%', boxSizing: 'border-box', minHeight: 44,
    padding: '10px 12px', borderRadius: 'var(--sm2-radius-md)',
    /* Fronteira `muted` 1px (SIS-03, F2 do canvas Sistema: `line` dá 1,3:1). */
    border: '1px solid var(--sm2-muted)',
    backgroundColor: 'var(--sm2-surface-2)',
    fontFamily: 'var(--sm2-font-text)',
    fontSize: 'var(--sm2-text-sm)',
    lineHeight: 'var(--sm2-leading-body)',
    color: 'var(--sm2-ink)',
    outline: 'none',
  };
  /** O campo INERTE por forma (D-Q3 / Nascimento ONB-24): fundo transparente,
   *  tracejado `muted`, tinta `muted` — o mesmo desenho do `.is-inert` da Conta. */
  const inertFieldStyle: CSSProperties = {
    backgroundColor: 'transparent',
    border: '1px dashed var(--sm2-muted)',
    color: 'var(--sm2-muted)',
    boxShadow: 'none',
    cursor: 'default',
  };
  /** Opção de escolha única — as 6 do ritual E os 20 itens do teste (canvas
   *  Onboarding-oráculo D-Q4): card SIS-03 de 44 com anel `muted` 1px e texto
   *  14 centrado; a escolhida é TONAL — `primary-soft` + anel 2px
   *  `primary-ink` + tinta `primary-ink` 500 (Pet D-P1). Nunca placa cheia:
   *  nestas telas não há primário, escolher avança. O padding cai 1px quando o
   *  anel engrossa, para a caixa não pular. */
  const optionBtn = (selected: boolean): CSSProperties => ({
    width: '100%', boxSizing: 'border-box', textAlign: 'center',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: 44, padding: selected ? '7px 11px' : '8px 12px', marginBottom: 8,
    borderRadius: 'var(--sm2-radius-md)',
    fontFamily: 'var(--sm2-font-text)',
    fontSize: 'var(--sm2-text-sm)',
    lineHeight: 1.3,
    fontWeight: selected ? 500 : 400,
    cursor: 'pointer',
    border: selected ? '2px solid var(--sm2-primary-ink)' : '1px solid var(--sm2-muted)',
    backgroundColor: selected ? 'var(--sm2-primary-soft)' : 'var(--sm2-surface)',
    color: selected ? 'var(--sm2-primary-ink)' : 'var(--sm2-ink)',
    transition: 'background-color var(--sm2-dur-tap) var(--sm2-ease)',
  });

  /** Onde a seta de voltar existe (B6). Espelha os ramos de `back()`. */
  const temVolta = !oracleDebugOpen && (
    [GOAL_STEP, STRUGGLE_STEP, STRENGTH_STEP, SLEEP_STEP, STARTER_STEP, DEMO_PICK].includes(step)
    || (step === CHOICE_STEP && !comprado && luz.fase === null) // comprou: não se volta atrás do que já foi pago
    || (step === DEMO_LOCAL_PICK && !isEmbedMode())
    || (step >= 1 && step < FAVORITE_STEP)
    || (step >= QUIZ_START && step < QUIZ_END)
    || (step >= DEEP_START && step < DEEP_END)
  );

  /** A grade dos 5 iniciais (nome, TIPO e bio) — a mesma nas duas escolhas (cadastro grátis e DEMO). */
  const starterGrid = (onPick: (id: StarterId) => void) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
      {PREMADE_CHARACTERS.map(c => {
        const bio = isPt ? c.bioPt : c.bioEn;
        const tipo = isPt ? c.typePt : c.typeEn;
        return (
          <button
            key={c.id}
            type="button"
            data-demo-char={c.id}
            aria-label={`${c.name} — ${tipo}. ${bio}`}
            onClick={() => onPick(c.id)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              padding: 8, cursor: 'pointer', textAlign: 'center',
              borderRadius: 'var(--sm2-radius-md)', border: '1px solid var(--sm2-line)',
              backgroundColor: 'var(--sm2-surface)', color: 'var(--sm2-ink)',
            }}
          >
            <Viewport width={64} height={64} scale={2} breathing={false} style={{ borderRadius: 'var(--sm2-radius-md)' }}>
              <img src={getDemoSprite(c.id, 'rookie')} alt="" width={128} height={128}
                style={{ width: 128, height: 128, display: 'block', imageRendering: 'pixelated' }} />
            </Viewport>
            <span style={{ ...sm2Text, fontWeight: 500, lineHeight: 1.2, marginTop: 4 }}>{c.name}</span>
            <span style={{ ...sm2Label, lineHeight: 1.3 }}>{tipo}</span>
            <span style={{ ...sm2Hint, lineHeight: 1.35 }}>{bio}</span>
          </button>
        );
      })}
    </div>
  );

  if (idiomaPendente) {
    return (
      <div style={{
        position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20, boxSizing: 'border-box', backgroundColor: 'var(--sm2-bg)', color: 'var(--sm2-ink)',
        fontFamily: 'var(--sm2-font-text)',
      }}>
        <div role="dialog" aria-modal="true" aria-labelledby="onb-idioma-titulo" data-language-modal
          style={{
            width: '100%', maxWidth: 360, boxSizing: 'border-box', padding: 24,
            backgroundColor: 'var(--sm2-surface)', border: '1px solid var(--sm2-muted)',
            borderRadius: 16, display: 'flex', flexDirection: 'column', gap: 12,
          }}>
          <h2 id="onb-idioma-titulo" className="sm2-title" style={{ ...tituloOnboarding, textAlign: 'center' }}>
            Choose your language
          </h2>
          <p style={{ ...sm2Hint, textAlign: 'center', marginBottom: 6 }}>
            You can change it later in Settings.
          </p>
          {([['en-US', 'English', 'en'], ['pt-BR', 'Português', 'pt'], ...idiomasDoSeletor().map(i => [i.codigo, i.nome, i.htmlLang])] as const).map(([cod, nome, lang]) => (
            <button key={cod} type="button" lang={lang}
              style={{ ...sm2Button('primary'), width: '100%' }}
              onClick={() => { if (cod === 'pt-BR' || cod === 'en-US') escolherInicial(cod); else { escolherInicial('en-US'); void trocarIdiomaExtra(cod); } }}>
              <BandeiraIdioma pais={bandeiraDoIdioma(cod)} />{nome}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, overflowY: 'auto',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      backgroundColor: 'var(--sm2-bg)',
      color: 'var(--sm2-ink)',
      fontFamily: 'var(--sm2-font-text)',
    }}>
      <style>{SPIN_CSS}</style>
      {/* 28/08/2026: a moldura saiu DAQUI TAMBÉM — vivia só nesta tela desde
          27/08 (o `App.tsx` já tinha parado de montá-la), mas isso nunca foi
          uma decisão de design; era o resíduo de tirar o `PixelFrame` da
          Home. O dono revisou e pediu consistência total: nenhuma tela do
          app leva mais a linha de cobre ao redor. */}
      {oracleDebugOpen ? (
        /* Ferramenta interna de dev, carregada por `lazy()`. O `fallback` era
           `null` — meio segundo de tela branca; agora é o esqueleto do visor. */
        <Suspense fallback={<ScreenSkeleton language={isPt ? 'pt-BR' : 'en-US'} />}>
          <div style={{ width: '100%', maxWidth: 440, padding: '20px 20px 40px' }}>
            {/* I3: ferramenta de dev — fechar = ✕ no topo ESQUERDO, acima do título. */}
            <BackArrow icon="close" onClick={() => setOracleDebugOpen(false)} language={isPt ? 'pt-BR' : 'en-US'} />
            <OraclePage language={isPt ? 'pt-BR' : 'en-US'} initialDebugMode />
          </div>
        </Suspense>
      ) : (
      /* Coluna flex de altura inteira: é o que leva a nav dos passos com
         campo ao PÉ do telefone (`marginTop: auto` — canvas Onboarding-oráculo,
         dobra F2 da Home: voltar + "Continue" em 718–766 a 844). */
      <div style={{
        width: '100%', maxWidth: 440, padding: '24px 20px 40px', boxSizing: 'border-box',
        minHeight: '100%', display: 'flex', flexDirection: 'column',
      }}>
        {/* B6 (checklist do dono, 01/10/2026): o VOLTAR é a seta no canto
            SUPERIOR ESQUERDO, acima do título — um só ponto de montagem para o
            onboarding inteiro (`BackArrow`, o padrão do app). Os botões
            "Back" de texto no pé de cada tela saíram. Onde não há volta (a
            primeira tela, o nome logo depois da conta, a tela de tentar de
            novo, a geração, os reveals), a seta não aparece. */}
        {temVolta && <BackArrow minimal onClick={back} language={isPt ? 'pt-BR' : 'en-US'} />}

        {/* Três pontos, um por bloco (ver `bloco`). `role=progressbar` com
            valuetext falado — leitor de tela diz "bloco 2 de 3", sem contar
            perguntas. Os pontos não animam por JS; a transição de cor mora no
            bloco canônico de movimento reduzido. */}
        {bloco > 0 && (
          <div
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={3}
            aria-valuenow={bloco}
            aria-valuetext={isPt ? `Parte ${bloco} de 3` : `Part ${bloco} of 3`}
            aria-label={tx('Progresso do ritual', 'Ritual progress')}
            className="sm2-ora-dots"
          >
            {[1, 2, 3].map(n => (
              <span key={n} className="sm2-ora-dot" data-dot={n < bloco ? 'done' : n === bloco ? 'now' : 'next'} />
            ))}
          </div>
        )}

        {/* PORTAO DE IDENTIDADE.
            Entrar com Google, ou e-mail + senha com "Entrar" e "Criar conta".
            O Google existe porque nao depende de e-mail CHEGAR: o link deste
            projeto cai no spam do Gmail (remetente `firebaseapp.com` sem
            dominio proprio). Um caminho que nao passa por caixa de entrada e
            o que garante que da para entrar no app. */}
        {/* PORTÃO — TELA 1: SÓ as duas portas.
            "Continue with Google" ou "New User", e nada mais. O aceite dos
            Termos e o 18+ saíram daqui a pedido do dono e vivem nas telas
            seguintes — nas DUAS, porque entrar com Google também cria conta:
            deixar o aceite só no caminho do e-mail abriria conta sem aceite e
            sem checagem de idade por um lado da bifurcação. */}
        {step === IDENTITY_STEP && (
          <>
          {/* A1 (checklist do dono, 01/10/2026): A MARCA é o LOGO do app
              (`src/assets/brand/final/logo-wordmark.png`, o wordmark SOUL/MON
              — DEFINITIVO desde 04/10/2026: gerado pelo dono com alfa real,
              recortado na bbox e reduzido nearest a 480×357, 3× do exibido),
              solto — sem o slot-visor de gradiente e sem o wordmark em texto
              que vinham antes. Pixel art com contorno escuro próprio,
              `pixelated`; 160 de largura = 160×119.
              `role=img` + nome acessível: o logo é a única marca da tela. */}
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 24 }}>
            <img
              src={logoUrl}
              alt="Soulmon"
              width={160}
              height={119}
              data-brand-logo
              style={{ width: 160, height: 119, display: 'block', imageRendering: 'pixelated' }}
            />
          </div>
          {/* A1: a região viva está SEMPRE no DOM (vazia) e o texto entra
              pós-montagem via `avisoAnunciado`; o cabeçalho só aparece com
              o aviso. */}
          <div aria-live="polite" aria-atomic="true" data-account-deleted-live>
            {avisoAnunciado && (
              <section aria-labelledby="sm2-conta-excluida-titulo" style={{ margin: '12px 0 0', textAlign: 'center' }} data-account-deleted-notice>
                <h2 id="sm2-conta-excluida-titulo" style={{ ...sm2Label, margin: 0 }}>
                  {tx('Conta excluída', 'Account deleted')}
                </h2>
                <p style={{ ...sm2Text, margin: '4px 0 0' }}>{avisoAnunciado}</p>
              </section>
            )}
          </div>
          {/* A2 (02/10/2026): UM botão só. Conta existente entra direto; conta
              nova é criada pelo próprio Firebase no primeiro login Google. E-mail,
              senha e "New User" saíram da tela. Os termos vêm DEPOIS (A3). Enquanto
              a auth resolve (`authEmail === null`) ou se ela não existe, o portão
              não mostra botão: sem auth o fluxo segue direto para os termos. */}
          {mostrarAuth && (
          <StepShell
            title={tx('Entrar no Soulmon', 'Sign in to Soulmon')}>
            {authErro && (
              <p role="alert" style={{ ...alertStyle, marginBottom: 12 }}>
                {textoErroAuth}
                {/* Código curto para o jogador repetir ao suporte; só categoria. `detalheErroAuth` é o começo do texto cru do plugin e só aparece quando nada casou. */}
                <span data-auth-codigo style={{ display: 'block', marginTop: 6, opacity: 0.75 }}>
                  {tx('Código', 'Code')}: {codigoErroAuth(authErro)}{authErro === 'desconhecido' && detalheErroAuth() ? ` · ${detalheErroAuth()}` : ''}
                </span>
              </p>
            )}
            <button
              type="button"
              style={{ ...sm2Button('primary', authOcupado), width: '100%' }}
              onClick={aoEntrarComGoogle}
              /* O rótulo NÃO pode sumir enquanto o botão gira: com só um
                 `<Spinner />` dentro, o nome acessível vira vazio. O
                 `aria-label` fixo mantém o nome, e o `aria-busy` conta a
                 espera. */
              aria-label={tx('Entrar com Google', 'Continue with Google')}
              aria-busy={authOcupado}
              disabled={authOcupado}
            >
              {authOcupado ? <Spinner size={24} /> : tx('Entrar com Google', 'Continue with Google')}
            </button>
          </StepShell>
          )}
          {/* DEMO LOCAL (07/10/2026): a porta SEM conta. Peso de `outline` — a segunda
              escolha do portão, sem dourado e sem empurrão. Abre a escolha dos 5
              iniciais; o resto da regra (Vínculo 5, só no aparelho, sem XP/compra/PvP)
              é do `utils/demoMode.ts`, e a tela a diz em uma linha antes do toque. */}
          {DEMO_BUTTON_ENABLED && onStartDemo && (
            <div style={{ marginTop: mostrarAuth ? 12 : 24 }}>
              <button
                type="button"
                data-demo-button
                style={{ ...sm2Button('outline'), width: '100%' }}
                onClick={() => { trackGate(7); setStep(DEMO_LOCAL_PICK); }}
                aria-label={tx('DEMO — experimentar sem conta', 'DEMO — try it without an account')}
              >
                DEMO
              </button>
              <p style={{ ...sm2Hint, textAlign: 'center', marginTop: 8 }}>
                {tx('Experimente sem conta. Fica salvo só neste aparelho.', 'Try it without an account. Saved on this device only.')}
              </p>
            </div>
          )}
          </>
        )}

        {/* A3 — TERMOS DEPOIS DO LOGIN: aceite + 18+, e só então o onboarding. */}
        {step === TERMS_STEP && (
          <StepShell
            title={tx('Antes de começar', 'Before we start')}>
            {blocoLegal}
                        <button
              type="button"
              style={{ ...sm2Button('primary', !podeAutenticar), width: '100%', marginTop: 20 }}
              onClick={aoAceitarTermos}
              disabled={!podeAutenticar}
            >
              {tx('Continuar', 'Continue')}
            </button>
            {!podeAutenticar && <p style={{ ...sm2Hint, marginTop: 12, textAlign: 'center' }}>{faltaParaAutenticar}</p>}
          </StepShell>
        )}

        {step === CODIGO_STEP && (
          <StepShell title={tx('Tem um código?', 'Got a code?')}
            hint={tx('Código de um amigo ou promocional.', 'A friend code or a promo code.')}>
            {temCodigo !== true ? (
              <div className="sm2-acoes" style={{ marginTop: 8 }}>
                <button type="button" data-codigo-tenho style={sm2Button('primary')} onClick={() => setTemCodigo(true)}>
                  {tx('Tenho', 'I have one')}
                </button>
                <button type="button" data-codigo-nao style={sm2Button('outline')} onClick={seguirDoCodigo}>
                  {tx('Não tenho', "I don't")}
                </button>
              </div>
            ) : (
              <form onSubmit={e => { e.preventDefault(); void inserirCodigo(); }}>
                <Field id="onb-codigo" type="text" value={codigoInd} autoFocus maxLength={40}
                  aria-label={tx('Código', 'Code')} placeholder={tx('Cole o código aqui', 'Paste the code here')}
                  enterKeyHint="go" aria-invalid={codigoAviso ? true : undefined} aria-describedby={codigoAviso ? 'onb-codigo-erro' : undefined}
                  onChange={e => { setCodigoInd(e.target.value); setCodigoAviso(''); }} />
                {codigoAviso && <p id="onb-codigo-erro" role="alert" style={{ ...sm2Hint, marginTop: 8 }}>{codigoAviso}</p>}
                <button type="submit" data-codigo-inserir aria-busy={codigoOcupado || undefined} style={{ ...sm2Button('primary', !codigoInd.trim() || codigoOcupado), width: '100%', marginTop: 16 }}
                  disabled={!codigoInd.trim() || codigoOcupado}>
                  {codigoOcupado ? tx('Conferindo…', 'Checking…') : tx('Inserir código', 'Enter code')}
                </button>
                <button type="button" style={{ ...sm2Button('quiet'), width: '100%', marginTop: 8 }} onClick={seguirDoCodigo}>
                  {tx('Seguir sem código', 'Continue without a code')}
                </button>
              </form>
            )}
            <ConfirmDialog isOpen={codigoAceito !== null} centered language={lang}
              onClose={seguirDoCodigo} onConfirm={seguirDoCodigo}
              title={tx('Código aceito', 'Code accepted')} message={codigoAceito ?? ''}
              confirmLabel={tx('Continuar', 'Continue')} cancelLabel={tx('Fechar', 'Close')} />
          </StepShell>
        )}

        {/* AMBRA_INTRO (§81) — a Ambra, GRANDE, se apresenta logo depois dos Termos e antes da 1ª pergunta: a mesma
            `NpcSequence` das intros de prédio (toque avança, "Pular" no canto superior esquerdo). Pular e terminar levam ao
            mesmo lugar: o nome. Nada é gravado aqui (o "visto" do onboarding é o de sempre: `ONBOARDING_COMPLETE`). */}
        {step === AMBRA_INTRO && (
          <NpcSequence
            language={lang}
            label={tx('Apresentação da Ambra', 'Ambra introduces herself')}
            lines={veladoLigado()
              ? ROTEIRO.c0.map(f => ({ speaker: tVelado(ANCIAO.nome, lang), art: urlDoAsset('velado-anciao') ?? FUNCTION_NPC_ART.oraculo, text: tVelado(f, lang) }) satisfies NpcSequenceLine)
              : [{ speaker: 'Ambra', art: FUNCTION_NPC_ART.onboarding, text: AMBRA_FALAS.intro[isPt ? 'pt' : 'en'] } satisfies NpcSequenceLine]}
            onFinish={() => { ambraVista.current = true; setStep(QUIZ_START); }}
          />
        )}

        {/* AMBRA_DEMO (§81) — a demo foi confirmada: a Ambra fala de novo e, ao fim (ou ao pular), o app entra no jogo
            no modo demo/gratuito de sempre (`finish`, `mode: 'demo'`, o Soulmon guia escolhido). */}
        {step === AMBRA_DEMO && (
          <NpcSequence
            language={lang}
            label={tx('Despedida da Ambra', 'Ambra says goodbye')}
            lines={[{ speaker: 'Ambra', art: FUNCTION_NPC_ART.onboarding, text: AMBRA_FALAS.demo[isPt ? 'pt' : 'en'] } satisfies NpcSequenceLine]}
            onFinish={() => { void finish(); }}
          />
        )}

        {/* O OVO-CRISTAL (§81) — o fim das perguntas, no lugar da escolha grátis/completo e do reveal demo. Tocar balança;
            com 5 toques aparecem "Conhecer o seu Soulmon" (abre o modal de compra existente) e "Me empreste um Soulmon
            guia" (a escolha dos 5 iniciais, que pede confirmação). Comprado: só o "Chocar". */}
        {step === CHOICE_STEP && inicioBBLigado() && (
          comprado || (authEmail && !acessoConferido) ? (
            <div role="status" aria-live="polite" style={{ paddingTop: 40, textAlign: 'center' }}><Spinner /></div>
          ) : (
            <StepShell
              title={isDesktopStore() ? tx('Seu Soulmon vem do berçário', 'Your Soulmon comes from the nursery')
                : tx('Quer o seu Soul Link?', 'Do you want your Soul Link?')}
              hint={isDesktopStore() ? noSalesLine(isPt) : tx('O Soul Link permite o vínculo perfeito: o seu Soulmon nasce das suas respostas, uma criatura só sua, desenhada para você.', 'The Soul Link allows the perfect bond: your Soulmon is born from your answers, a creature that is yours alone, drawn for you.')}>
              {isDesktopStore() ? (
              <div data-inicio-acesso>
                <button type="button" data-inicio-gratis style={{ ...sm2Button('primary'), width: '100%' }} onClick={escolherGratis}>
                  {tx('Continuar', 'Continue')}
                </button>
              </div>
              ) : <>
              {/* Adendo do dono (17/11/2026): dito com calma, sem pressa — é um fato do nascimento, não uma oferta que acaba. */}
              {/* Caixa de tamanho fixo: a arte chegar, faltar ou falhar não move o texto. */}
              <img data-soul-link-arte src={SOUL_LINK_ARTE} alt="" aria-hidden="true" width={128} height={128}
                onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_ART.dormant; }}
                style={{ display: 'block', width: 128, height: 128, objectFit: 'contain', margin: '0 auto 12px' }} />
              <p data-inicio-bb-aviso style={{ ...sm2Text, margin: '0 0 12px' }}>
                {tx('Esta é a única oportunidade de ver uma forma bebê exclusiva: ela só é desenhada agora, no nascimento.', 'This is the only chance to see an exclusive baby form: it is only drawn now, at birth.')}
              </p>
              <p data-soul-link-depois style={{ ...sm2Text, margin: '0 0 12px' }}>
                {vaga ? tx('Sem o Soul Link agora, você começa com um Soulmon do berçário e a sua forma rookie exclusiva é garantida, sem custo. Ela é desenhada para você uma única vez, na evolução; se o desenho não sair na hora, um inicial pronto fica no lugar até ele chegar.', "Without the Soul Link now, you start with a Soulmon from the nursery and your exclusive rookie form is guaranteed, at no cost. It is drawn for you only once, when you evolve; if the drawing isn't ready then, a ready-made starter holds its place until it arrives.")
                  : tx('Sem o Soul Link agora, você segue com um Soulmon do berçário e a evolução até a forma rookie não custa nada. Se comprar depois, as próximas formas ainda podem ser só suas.', 'Without the Soul Link now, you go on with a Soulmon from the nursery, and evolving to the rookie form costs nothing. If you buy it later, the next forms can still be yours alone.')}
              </p>
              <PrecoSoulLink isPt={isPt} onComprar={abrirCompra} onRecusar={recusarSoulLink} />
              </>}
              {receptaculoAberto && (
                <NpcSequence
                  language={lang}
                  label={tx('Summon misterioso', 'Mysterious Summon')}
                  lines={[
                    tx('Não tem problema, vamos te dar um summon selvagem que funcionará como receptáculo até que você opte por usar o equipamento.', "No problem, we'll give you a wild summon that will act as a vessel until you choose to use the equipment."),
                    tx('Esse summon selvagem será do mesmo elemento que o Oráculo previu para você. Quando você quiser usar o Soul Link, o seu summon verdadeiro nascerá com o progresso salvo.', 'This wild summon will be of the same element the Oracle foresaw for you. Whenever you want to use the Soul Link, your true summon will be born with your progress saved.'),
                  ].map(text => ({ speaker: tx('Summon misterioso', 'Mysterious Summon'), art: LOT_NPC_ART['laboratorio:perfil'], text }) satisfies NpcSequenceLine)}
                  action={<button type="button" data-receptaculo-ok style={{ ...sm2Button('primary'), width: '100%' }} onClick={() => { setReceptaculoAberto(false); escolherGratis(); }}>OK</button>}
                  onFinish={() => { setReceptaculoAberto(false); escolherGratis(); }}
                />
              )}
              {avisoCompra && <p role="alert" style={{ ...alertStyle, marginTop: 16 }}>{avisoCompra}</p>}
              {compraAberta && (
                <UnlockAccountModal
                  language={lang}
                  reason="ovo"
                  onConfirmed={aoConfirmarCompra}
                  onUnlocked={aoComprar}
                  onClose={() => setCompraAberta(false)}
                />
              )}
            </StepShell>
          )
        )}

        {/* PRONTO_STEP (Início BB): o fim do onboarding. O jogo abre na hora, com o Soulmon no cristal; o chocar é na Home. */}
        {step === PRONTO_STEP && !mergulhou && <Mergulho language={lang} onFim={() => setMergulhou(true)} />}
        {step === PRONTO_STEP && (
          <StepShell
            title={tx('Seu Soulmon estará pronto em breve', 'Your Soulmon will be ready soon')}
            hint={tx('Ele está tomando forma dentro do cristal. Quando ficar pronto, você o ajuda a chocar.', "It's taking shape inside the crystal. When it's ready, you help it hatch.")}>
            <div data-inicio-pronto style={{ display: 'flex', justifyContent: 'center', margin: '8px 0 20px' }}>
              <img src={PLACEHOLDER_ART.forming} alt="" aria-hidden="true" width={128} height={128}
                style={{ width: 128, height: 128, objectFit: 'contain', imageRendering: 'pixelated' }} />
            </div>
            {erroLeitura && <p role="alert" style={{ ...alertStyle, marginBottom: 16 }}>{tx('Não deu para guardar a sua forma exclusiva agora. Toque em Entrar para tentar de novo.', "We couldn't save your exclusive form just now. Tap Enter to try again.")}</p>}
            <button type="button" data-inicio-entrar style={{ ...sm2Button('primary', submitting), width: '100%' }}
              onClick={() => { void finish(); }} disabled={submitting} aria-busy={submitting || undefined}>
              {submitting ? <Spinner /> : tx('Entrar', 'Enter')}
            </button>
          </StepShell>
        )}

        <ModalSheet open={brindeAberto} npcArt={FUNCTION_NPC_ART.onboarding} placement="center" titulo="inline" language={lang} title={tx('Parabéns!', 'Congratulations!')} maxWidth={420} onClose={fecharBrinde}
          footer={<div className="sm2-acoes"><button type="button" data-brinde-ok style={sm2Button('primary')} onClick={fecharBrinde}>{tx('Continuar', 'Continue')}</button></div>}>
          <p data-brinde style={{ ...sm2Text, margin: 0 }}>
            {tx('Parabéns, você ganhou uma geração exclusiva de graça por acessar o jogo nos seus primeiros dias!', 'Congratulations, you earned a free exclusive generation for joining the game in its first days!')}
          </p>
        </ModalSheet>

        {step === CHOICE_STEP && !inicioBBLigado() && (
          <>
            <OvoCristal
              language={lang}
              comprado={comprado}
              ocupado={luz.fase !== null}
              onConhecer={abrirCompra}
              onGuia={() => setStep(DEMO_PICK)}
              onChocar={luz.disparar}
            />
            {avisoCompra && !comprado && (
              <p role="alert" style={{ ...alertStyle, marginTop: 16 }}>{avisoCompra}</p>
            )}
            {compraAberta && !comprado && (
              <UnlockAccountModal
                language={lang}
                reason="ovo"
                onConfirmed={aoConfirmarCompra}
                onUnlocked={aoComprar}
                /* o "Agora não" do próprio modal já emite `unlock_dismiss` com este motivo (uma vez) */
                onClose={() => setCompraAberta(false)}
              />
            )}
          </>
        )}


        {/* NAME_STEP — B1: o nome do jogador, PRIMEIRA pergunta depois da
            conta. Sem copy explicativa embaixo (pedido do dono): o título
            pergunta, o campo responde. */}
        {step === NAME_STEP && (
          <StepShell title={tx('Como podemos te chamar?', 'What should we call you?')}>
            {/* 14/10/2026 (dono): o NPC de boas-vindas é a Ambra (`onboarding`), não a Iris (Oráculo). */}
            {veladoLigado() ? (
              <div data-anciao-npc style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <img src={urlDoAsset('velado-anciao') ?? FUNCTION_NPC_ART.oraculo} alt="" width={96} height={96}
                  style={{ width: 96, height: 96, objectFit: 'contain', flexShrink: 0 }} />
                <img data-soulmon-anciao src={PLACEHOLDER_ART.dormant} alt="" width={48} height={48}
                  style={{ width: 48, height: 48, objectFit: 'contain', flexShrink: 0 }} />
                <p style={{ ...sm2Hint, margin: 0 }}>
                  <strong>{tVelado(ANCIAO.nome, lang)}</strong>{' — '}{tVelado(ROTEIRO.c0[1], lang)}
                </p>
              </div>
            ) : (
            <div data-onboarding-npc style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <img src={FUNCTION_NPC_ART.onboarding} alt="" width={96} height={96}
                style={{ width: 96, height: 96, objectFit: 'contain', flexShrink: 0 }} />
              <p style={{ ...sm2Hint, margin: 0 }}>
                <strong>{functionNpcVoice('onboarding', isPt ? 'pt-BR' : 'en-US').name}</strong>
                {' — '}{functionNpcVoice('onboarding', isPt ? 'pt-BR' : 'en-US').line}
              </p>
            </div>
            )}
            <Field id="onb-nick" type="text" value={nickname} autoFocus maxLength={24}
              aria-label={tx('Seu nome', 'Your name')}
              /* A legenda de privacidade ("pode ser inventado") saiu por B1; o
                 exemplo INVENTADO fica no placeholder — é a única pista que
                 sobra de que o nome aparece para outros jogadores e não
                 precisa ser o real (achado da auditoria do diretório). */
              placeholder={tx('Ex.: CorvoAzul', 'E.g.: BlueRaven')}
              onChange={e => setNickname(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && next()} />
            <button type="button" style={{ ...sm2Button('primary', !canAdvance()), width: '100%', marginTop: 20 }}
              onClick={next} aria-disabled={!canAdvance() || undefined}>
              {tx('Continuar', 'Continue')}
            </button>
          </StepShell>
        )}

        {/* GOAL / STRUGGLE / STRENGTH — B2/B4/B5: as perguntas abertas viraram
            OBJETIVAS (opções do catálogo, até 3) e TODAS são obrigatórias: o
            "prefiro não responder" saiu (B3). As opções e os rótulos são os
            mesmos do catálogo — um vocabulário só, um dono só
            (`types/activityCatalog.ts`). */}
        {(step === GOAL_STEP || step === STRUGGLE_STEP || step === STRENGTH_STEP) && (() => {
          const titulo = step === GOAL_STEP
            ? tx('O que você quer melhorar?', 'What do you want to improve?')
            : step === STRUGGLE_STEP
              ? tx('O que mais te atrapalha hoje?', 'What gets in your way the most?')
              : tx('O que já é forte em você?', "What's already a strength?");
          const opcoes: Array<{ id: string; label: string; on: boolean; toggle: () => void }> =
            step === GOAL_STEP
              ? LIFE_AREAS.map(a => ({ id: a, label: isPt ? LIFE_AREA_LABEL[a].pt : LIFE_AREA_LABEL[a].en, on: areas.includes(a), toggle: () => setAreas(v => toggleUpTo(v, a, 3)) }))
              : step === STRUGGLE_STEP
                ? STRUGGLE_IDS.map(id => ({ id, label: isPt ? STRUGGLE_LABEL[id].pt : STRUGGLE_LABEL[id].en, on: struggles.includes(id), toggle: () => setStruggles(v => toggleUpTo(v, id, 3)) }))
                : STRENGTH_IDS.map(id => ({ id, label: isPt ? STRENGTH_LABEL[id].pt : STRENGTH_LABEL[id].en, on: strengths.includes(id), toggle: () => setStrengths(v => toggleUpTo(v, id, 3)) }));
          return (
            <StepShell title={titulo} hint={tx('Escolha de 1 a 3.', 'Pick 1 to 3.')}>
              <div role="group" aria-label={titulo} className="sm2-onb-chips">
                {opcoes.map(o => (
                  <Chip key={o.id} selected={o.on} onToggle={o.toggle}>{o.label}</Chip>
                ))}
              </div>
              <button type="button" style={{ ...sm2Button('primary', !canAdvance()), width: '100%', marginTop: 24 }}
                onClick={next} aria-disabled={!canAdvance() || undefined}>
                {tx('Continuar', 'Continue')}
              </button>
            </StepShell>
          );
        })()}

        {/* SLEEP_STEP — o horário de dormir (25/11/2026). A tela não julga a noite nem sugere duração. */}
        {step === SLEEP_STEP && (
          <StepShell title={tx('A que horas seu Soulmon dorme?', 'When does your Soulmon sleep?')}
            hint={tx('Escolha a hora de dormir e a de acordar.', 'Pick a bedtime and a wake-up time.')}>
            <div className="sm2-conta-times">
              <TimeField ariaLabel={tx('Dorme', 'Sleeps')} value={sleepStart} onChange={setSleepStart} />
              <TimeField ariaLabel={tx('Acorda', 'Wakes')} value={sleepEnd} onChange={setSleepEnd} />
            </div>
            <button type="button" style={{ ...sm2Button('primary'), width: '100%', marginTop: 24 }} onClick={next}>
              {tx('Continuar', 'Continue')}
            </button>
          </StepShell>
        )}

        {/* STARTER_STEP — B4: o ponto de partida (o starter set do catálogo,
            `recommendStarterSet`) agora mora no onboarding. Tudo vem marcado;
            desmarcar tira. ≥1 mantido para seguir — sem "pular" (C11 pede o
            mesmo na Home). O recomendador PROPÕE, a pessoa decide. */}
        {step === STARTER_STEP && (
          <StepShell title={tx('Adicionar tarefas à lista', 'Add tasks to list')}
            hint={tx('Fique com o que quiser começar.', 'Keep what you want to start with.')}>
            <p style={{ ...sm2Hint, margin: '0 0 8px' }}>{tx('Hábitos para repetir', 'Habits to repeat')}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {starterSet.map(item => (
                <div key={item.id} data-starter-item={item.id}>
                  <CheckRow
                    checked={!starterOff.includes(item.id)}
                    onChange={on => setStarterOff(v => (on ? v.filter(x => x !== item.id) : [...v, item.id]))}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      {ACTIVITY_ICON_ART[item.id] && <PixelIcon src={ACTIVITY_ICON_ART[item.id]} size={32} style={{ flex: 'none' }} />}
                      <span>{isPt ? item.name.pt : item.name.en}</span>
                    </span>
                  </CheckRow>
                  <p style={{ ...sm2Hint, margin: '0 0 8px 34px' }}>{isPt ? item.why.pt : item.why.en}</p>
                </div>
              ))}
            </div>
            {/* A TAREFA (11/10/2026): hábito é para repetir, tarefa é para
                terminar. Já vem preenchida, a pessoa reescreve ou esvazia. */}
            <div data-first-task style={{ marginTop: 16 }}>
              <label htmlFor="sm-first-task" style={{ ...sm2Hint, display: 'block', margin: '0 0 6px' }}>
                {tx('Uma tarefa para terminar (opcional)', 'One task to finish (optional)')}
              </label>
              <Field id="sm-first-task" type="text" value={firstTaskValue} maxLength={80}
                onChange={e => setFirstTaskText(e.target.value)}
                placeholder={tx('Escreva a sua, ou deixe vazio', 'Write your own, or leave it empty')} />
              {firstTaskValue.trim() && <CategoryChips dropdown category={firstTaskCat} setCategory={setFirstTaskCat} isPt={isPt} />}
            </div>
            <button type="button" style={{ ...sm2Button('primary', !canAdvance()), width: '100%', marginTop: 20 }}
              onClick={next} aria-disabled={!canAdvance() || undefined}>
              {tx('Continuar', 'Continue')}
            </button>
            {!canAdvance() && (
              <p style={{ ...sm2Hint, marginTop: 8, textAlign: 'center' }}>
                {starterSet.length > 0 && starterKept.length === 0
                  ? tx('Fique com pelo menos uma.', 'Keep at least one.')
                  : tx('Escolha a categoria da tarefa, ou apague o texto.', 'Pick a category for the task, or clear the text.')}
              </p>
            )}
          </StepShell>
        )}

        {/* AGE_BLOCK — muro de idade. Convite adiado, NÃO expulsão: sem "erro",
            sem ícone de alerta, sem vermelho. A voz do produto encoraja, e isso
            vale inclusive aqui. */}
        {step === AGE_BLOCK && (
          <StepShell
            title={tx('Ainda não dá para continuar', 'Not quite yet')}
            hint={isPt
              ? `O Soulmon pede ${MIN_AGE_YEARS} anos.`
              : `Soulmon asks for ${MIN_AGE_YEARS}+.`}>
            <p style={{ ...sm2Text, color: 'var(--sm2-muted)', margin: '0 0 20px' }}>
              {tx('O Soulmon é para maiores de 18 anos, e você ainda não chegou lá — nada que tenha feito errado. Volte quando fizer 18 anos.', "Soulmon is for people 18 and older, and you're not there yet — nothing you did wrong. Come back when you turn 18.")}
            </p>
            <button
              type="button"
              style={{ ...sm2Button('primary'), width: '100%' }}
              onClick={restartFromAgeBlock}
            >
              {tx('Voltar ao início', 'Back to start')}
            </button>
          </StepShell>
        )}

        {/* DEMO_PICK — escolha entre os 6 personagens pré-prontos (canvas
            EscolherPersonagem, D-O9/D-O10): grade 2×3 de cards SIS-03, cada um
            com o sprite 256² a 128 (0,5×, P2 a) num vidro 128² com anel — uma
            criatura, um tamanho; nome Rubik 14/500, bio 12 `muted`; iguais em
            peso. Os 6 cabem em 844 sem rolar. */}
        {step === DEMO_PICK && (
          <div style={{ paddingTop: 20 }}>
            <h2 className="sm2-title" style={{ ...tituloOnboarding, marginBottom: 12 }}>
              {tx('Escolha seu Soulmon guia', 'Choose your guide Soulmon')}
            </h2>
            {starterGrid(id => { track('demo_pick'); setDemoCharacterId(id); setConfirmaDemo(true); })}
            {/* SÓ este caminho pede confirmação (§81). "Voltar" fecha e deixa a grade como estava. */}
            <ConfirmDialog
              isOpen={confirmaDemo}
              onClose={() => { setConfirmaDemo(false); setDemoCharacterId(null); }}
              onConfirm={confirmarDemo}
              language={lang}
              title={tx('Versão demo', 'Demo version')}
              message={tx('Você tem certeza que quer experimentar o jogo na versão demo?', 'Are you sure you want to try the game in the demo version?')}
              confirmLabel={tx('Sim', 'Yes')}
              cancelLabel={tx('Voltar', 'Back')}
            />
          </div>
        )}

        {/* DEMO_LOCAL_PICK — os MESMOS 5 iniciais, aberta pelo botão DEMO do portão.
            Escolher um já abre o jogo (`onStartDemo`): sem cadastro, sem nome, sem
            perguntas — é uma demo. */}
        {step === DEMO_LOCAL_PICK && onStartDemo && (
          <div style={{ paddingTop: 20 }} data-demo-pick>
            <h2 className="sm2-title" style={{ ...tituloOnboarding, marginBottom: 4 }}>
              {tx('Escolha seu Soulmon', 'Choose your Soulmon')}
            </h2>
            <p style={{ ...sm2Hint, marginBottom: 12 }}>
              {isPt
                ? `Demo: Vínculo nível ${DEMO_BOND_LEVEL}, salva só neste aparelho. Sem XP, sem compras e sem PvP.`
                : `Demo: Bond level ${DEMO_BOND_LEVEL}, saved on this device only. No XP, no purchases and no PvP.`}
            </p>
            {starterGrid(id => onStartDemo(id))}
          </div>
        )}

        {/* 1 — Nome */}
        {step === 1 && (
          <StepShell title={tx('Qual é o seu nome completo?', 'What is your full name?')}>
            <Field type="text" value={fullName} autoFocus
              onChange={e => setFullName(e.target.value)}
              placeholder={tx('Ex.: Maria da Silva', 'E.g.: Jane Doe')}
              onKeyDown={e => e.key === 'Enter' && next()} />
          </StepShell>
        )}

        {/* 2 — Data */}
        {step === 2 && (
          /* A data serve ao mapa astral e ao bloqueio de 18+ (D-06). O dono tirou a frase da idade desta tela (25/11/2026);
             o 18+ é declarado nos Termos e o bloqueio (`isAgeBlocked`) segue igual. */
          <StepShell title={tx('Quando você nasceu?', 'When were you born?')}
            hint={tx('Sua data de nascimento define os elementos do seu mapa astral.', "Your birth date sets your astral chart's elements.")}>
            {/* QA L05-06/L05-07: data completa que não existe (31/02, ano fora de 1900..hoje) antes só "não avançava", sem dizer
                por quê. O aviso é âmbar, em texto, e liga ao campo por aria-describedby. */}
            <Field type="text" inputMode="numeric" autoComplete="off"
              value={birthDateText} autoFocus
              placeholder={tx('__/__/____ (DD/MM/AAAA)', '__/__/____ (MM/DD/YYYY)')}
              onChange={e => handleBirthDateChange(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && next()}
              warn={dataImpossivel} aria-invalid={dataImpossivel || undefined}
              aria-describedby={dataImpossivel ? 'onb-birth-warn' : undefined}
              maxLength={10} />
            {dataImpossivel && (
              <FieldWarn id="onb-birth-warn">
                {tx('Essa data não existe. Confira o dia, o mês e o ano.', "That date doesn't exist. Check the day, month and year.")}
              </FieldWarn>
            )}
          </StepShell>
        )}

        {/* 3 — Hora (com saída honesta para quem não sabe) */}
        {step === 3 && (
          <StepShell title={tx('A que horas?', 'At what time?')}
            hint={tx('A hora define o Ascendente e as casas do seu mapa.', 'The hour sets the Ascendant and the houses of your chart.')}>
            {/* D-Q3: inerte por FORMA — tracejado `muted` + tinta `muted`,
                `aria-disabled`, fora do Tab; nunca `opacity .5`. O campo
                continua no DOM porque é o que mostra o meio-dia assumido. */}
            <Field type="time" value={birthTime}
              readOnly={timeUnknown}
              aria-disabled={timeUnknown || undefined}
              tabIndex={timeUnknown ? -1 : undefined}
              aria-label={tx('Hora de nascimento', 'Birth time')}
              style={timeUnknown ? inertFieldStyle : undefined}
              onChange={e => { if (!timeUnknown) setBirthTime(e.target.value); }} />
            {/* Sem hora, o mapa NÃO inventa Ascendente — ele desliga o cálculo
                e avisa. Obrigar um palpite seria pedir para a pessoa mentir
                num dado que desloca o mapa inteiro. */}
            <div style={{ marginTop: 8 }}>
              <CheckRow checked={timeUnknown} onChange={setTimeUnknown}>
                {tx('Não sei a hora que nasci', "I don't know my birth time")}
              </CheckRow>
            </div>
          </StepShell>
        )}

        {/* 4 — Local (cidade da tabela: lat/lon + fuso IANA) */}
        {step === 4 && (
          <StepShell title={tx('Onde você nasceu?', 'Where were you born?')}
            hint={tx('O lugar posiciona o céu do seu nascimento — e o fuso certo.', 'The place positions the sky at your birth — and the right timezone.')}>
            {/* Os resultados = linhas de 44 num card SIS-03 (W10 — eram 36),
                separadas por `line`; a classe é a lista inteira. */}
            <CityPicker value={birthCity} onChange={setBirthCity} isPt={isPt}
              inputStyle={fieldStyle} optionStyle={() => ({})} optionClass="sm2-ora-cityrow" />
          </StepShell>
        )}

        {/* 5 — Criatura favorita (opcional) */}
        {/* 6..11 — As 6 perguntas do ritual (uma por página). O NÚMERO delas é
            regra de produto e não muda: só a roupa mudou. */}
        {step >= QUIZ_START && step < QUIZ_END && (() => {
          const q = ORACLE_QUESTIONS[step - QUIZ_START];
          return (
            <StepShell title={L(q.text)}
              hint={tx('Escolha a que mais parece com você.', 'Pick the one that sounds most like you.')}>
              <div>
                {q.options.map(opt => {
                  const selected = answers[q.id] === opt.id;
                  return (
                    <button key={opt.id} type="button" aria-pressed={selected} style={optionBtn(selected)}
                      onClick={() => {
                        const nextAnswers = { ...answers, [q.id]: opt.id };
                        setAnswers(nextAnswers);
                        // avança sozinho após escolher (fluido). Da última
                        // do ritual vai-se ao 1º item do teste (o número 12,
                        // entre os dois, não é pergunta).
                        setTimeout(() => {
                          // 01/10/2026: com as 20 do teste já no save (quem
                          // jogou no grátis e comprou), o teste é pulado.
                          if (step === QUIZ_END - 1) {
                            if (SOUL_TEST_ITEMS.every(x => !!testAnswers[x.id])) aposPerguntas(nextAnswers, testAnswers);
                            else setStep(DEEP_START);
                          } else setStep(s => s + 1);
                        }, 180);
                      }}>
                      {L(opt.text)}
                    </button>
                  );
                })}
              </div>
              {/* WP1.11 — FEEDBACK DE ORIGEM. O ritual pedia seis respostas e
                  não dizia o que fazia com nenhuma, então lia como
                  formulário. O hint diz de ONDE a resposta entra — nunca como
                  a criatura vai ficar: alvo transformaria a leitura num
                  formulário de otimização, e a pessoa passaria a responder o
                  que rende o bicho que ela quer. */}
              {q.hint && <p style={{ ...sm2Hint, marginTop: 12 }}>{L(q.hint)}</p>}
            </StepShell>
          );
        })()}

        {/* 12 — Era a bifurcação "Quer afinar a leitura?". ⚰️ SAIU em
            01/10/2026: o teste longo passou a ser obrigatório para todos
            (pedido do dono). O número ficou para a tela de TENTAR DE NOVO
            quando a geração falha — as respostas continuam todas, e um toque
            gera outra vez. Também é onde cai um rascunho antigo parado na
            bifurcação. */}
        {step === REFINE_OFFER && (
          <StepShell
            title={tx('Quase lá', 'Almost there')}
            hint={tx('Suas respostas estão guardadas.', 'Your answers are saved.')}>
            {/* ONB-29 (D-Q12): o erro de geração é âmbar — a falha não é da
                pessoa; o botão tenta outra vez. */}
            {generateError && (
              <p role="alert" style={{ ...alertStyle, margin: '0 0 18px' }}>
                {tx('Não foi possível revelar sua criatura agora. Toque para tentar outra vez.', "We couldn't reveal your creature just now. Tap to try again.")}
              </p>
            )}
            <button type="button" style={{ ...sm2Button('primary'), width: '100%' }}
              onClick={() => aposPerguntas()}>
              {tx('Revelar meu Soulmon', 'Reveal my Soulmon')}
            </button>
          </StepShell>
        )}

        {/* 13..32 — O teste longo, para TODOS desde 01/10/2026 (um item por página) */}
        {step >= DEEP_START && step < DEEP_END && (() => {
          const item = SOUL_TEST_ITEMS[step - DEEP_START];
          const index = step - DEEP_START;
          return (
            <StepShell title={L(itemPrompt(item))} hint={itemHint(item, index, SOUL_TEST_ITEMS.length, isPt)}>
              <SoulTestItem
                item={item}
                answer={testAnswers[item.id]}
                isPt={isPt}
                optionStyle={optionBtn}
                onAnswer={answer => {
                  const nextTest = { ...testAnswers, [item.id]: answer };
                  setTestAnswers(nextTest);
                  setTimeout(() => {
                    // O 20º item: o estado ainda é o anterior neste instante,
                    // por isso as respostas vão por parâmetro.
                    if (step === DEEP_END - 1) aposPerguntas(answers, nextTest);
                    else setStep(s => s + 1);
                  }, 180);
                }}
              />
            </StepShell>
          );
        })()}

        {/* Gerando — A ESPERA É RITUAL (canvas Onboarding-oráculo D-Q6/D-Q11,
            ONB-31): o `role=status` é o casulo — o placeholder `forming` (D1,
            o cristal aceso) 256² a 128 num vidro 192² com anel, pulsando
            DENTRO do vidro por POSIÇÃO em `steps(2)` (nunca opacidade — Home
            F1); `sync` 24 `primary-ink` girando fora do vidro (R1, o único
            movimento fora dele); a frase 14 `ink`. O corvo a 64 saiu: é a
            marca, não a criatura (funil D-O4 — só no vidro da intro); o
            spinner de sistema saiu com ele. Reduced-motion: o casulo e o
            `sync` param, e o anúncio fica (a frase é o conteúdo da região). */}
        {step === GENERATING && (
          <div role="status" aria-live="polite" className="sm2-ora-wait" style={{ paddingTop: 24 }}>
            <Viewport
              width={64}
              height={64}
              scale={3}
              breathing={false}
              screenStyle={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {/* 03/11/2026: depois do "Chocar" o cristal já está ABERTO (luz saindo), não o fechado de antes. */}
              <img
                className="sm2-ora-cocoon sm2-ora-pulse"
                data-ora-cristal-aberto
                src={CRIACAO_ART.crystalOpen}
                alt=""
                width={128}
                height={128}
              />
            </Viewport>
            <span className="sm2-ora-spin" aria-hidden="true">
              <Icon name="sync" size={24} tone="primary" />
            </span>
            <p style={{ ...sm2Text, margin: 0 }}>
              {tx('Revelando a criatura da sua alma…', 'Revealing your soul\'s creature…')}
            </p>
          </div>
        )}

        {/* ELEMENT_DECIDE (D-150..D-160) — a Iris diz o elemento ANTES do desenho. Sem sprite, sem casulo, sem pontos. */}
        {step === ELEMENT_DECIDE && result && escolha && !TELA_GOSTEI_OCULTA && (() => {
          const lingua = isPt ? 'pt' : 'en';
          const original = escolha.original;
          const candidatos = elementChoiceCandidates(original);
          const nomeEl = (e: ElementId) => ELEMENT_INFO[e].name[lingua];
          if (escolhendo) {
            const opcoes = [original.dominantElement, ...candidatos];
            return (
              <StepShell
                title={tx('Escolha outro lado', 'Pick another side')}
                hint={tx('Posso olhar sua alma por outro lado. Qual parece certo?', 'I can look at your soul from another side. Which one feels right?')}
              >
                <div role="group" aria-label={tx('Escolha outro lado', 'Pick another side')} aria-busy={regerando || undefined}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {opcoes.map(e => {
                    const atual = e === result.dominantElement;
                    return (
                      <button
                        key={e}
                        type="button"
                        data-element-option={e}
                        aria-current={atual ? 'true' : undefined}
                        disabled={regerando}
                        onClick={() => { void escolherElemento(e); }}
                        style={{
                          textAlign: 'left', padding: '12px 14px', borderRadius: 12, minHeight: 44, cursor: 'pointer',
                          border: `1px solid ${atual ? 'var(--sm2-gold-fill)' : 'var(--sm2-line)'}`,
                          backgroundColor: 'var(--sm2-surface)', color: 'inherit', font: 'inherit',
                        }}
                      >
                        <strong style={{ display: 'block', ...sm2Text, fontWeight: 600 }}>
                          {nomeEl(e)}{atual ? tx(' · atual', ' · current') : ''}
                        </strong>
                        <span style={{ ...sm2Hint, display: 'block', margin: 0 }}>{descricaoCurtaElemento(e, lingua)}</span>
                      </button>
                    );
                  })}
                </div>
                <button type="button" style={{ ...sm2Button('outline'), width: '100%', marginTop: 16 }}
                  onClick={() => { pedidoRef.current++; regerandoRef.current = false; setRegerando(false); setEscolhendo(false); }}>
                  {isPt ? `Ficar com ${nomeEl(result.dominantElement)}` : `Keep ${nomeEl(result.dominantElement)}`}
                </button>
              </StepShell>
            );
          }
          return (
            <div style={{ paddingTop: 24 }}>
              <div data-iris-card style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginBottom: 16, borderRadius: 16,
                border: '2px solid var(--sm2-gold-fill)', backgroundColor: 'var(--sm2-surface)',
              }}>
                {veladoLigado() ? (
                  <>
                    <img data-anciao src={urlDoAsset('velado-anciao') ?? FUNCTION_NPC_ART.oraculo} alt="" aria-hidden="true" width={96} height={96}
                      style={{ width: 96, height: 96, objectFit: 'contain', flexShrink: 0 }} />
                    <img data-soulmon-anciao src={PLACEHOLDER_ART.dormant} alt="" aria-hidden="true" width={48} height={48}
                      style={{ width: 48, height: 48, objectFit: 'contain', flexShrink: 0 }} />
                    <div role="status" aria-live="polite" aria-label={tVelado(ANCIAO.nome, lang)} style={{ minWidth: 0 }}>
                      <b style={{ display: 'block', marginBottom: 4, fontSize: 12, letterSpacing: '0.06em', color: 'var(--sm2-gold-ink)' }}>{tVelado(ANCIAO.nome, lang)}</b>
                      <p style={{ ...sm2Text, margin: '0 0 6px' }}>{tVelado(ROTEIRO.c0[0], lang)}</p>
                      <p style={{ ...sm2Text, margin: 0 }}>{falaDaIris(result, lingua)}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <img src={FUNCTION_NPC_ART.oraculo} alt="" aria-hidden="true" width={96} height={96}
                  style={{ width: 96, height: 96, objectFit: 'contain', flexShrink: 0 }} />
                <div role="status" aria-live="polite" aria-label={tx('Iris, a Oráculo, fala', 'Iris, the Oracle, speaks')} style={{ minWidth: 0 }}>
                  <b style={{ display: 'block', marginBottom: 4, fontSize: 12, letterSpacing: '0.06em', color: 'var(--sm2-gold-ink)' }}>Iris</b>
                  <p style={{ ...sm2Text, margin: 0 }}>{falaDaIris(result, lingua)}</p>
                    </div>
                  </>
                )}
              </div>
              <h2 className="sm2-title" style={{ ...tituloOnboarding, textAlign: 'center', marginBottom: 12 }}>{result.creature.baseName}</h2>
              <div style={{
                padding: '16px 16px', marginBottom: 20, borderRadius: 12,
                border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)', textAlign: 'left',
              }}>
                <p style={{ ...sm2Text, margin: 0 }}>{L(result.creature.bio)}</p>
              </div>
              <button type="button" data-gostei style={{ ...sm2Button('primary'), width: '100%' }} onClick={gostei}>
                {tx('Gostei', 'I love it')}
              </button>
              {candidatos.length >= 1 && (
                <button type="button" style={{ ...sm2Button('outline'), width: '100%', marginTop: 10 }} onClick={() => setEscolhendo(true)}>
                  {tx('Me deixa tentar de novo', 'Let me try again')}
                </button>
              )}
            </div>
          );
        })()}

        {/* Reveal — apenas nome + descrição breve */}
        {step === REVEAL && result && (
          <div style={{ textAlign: 'center', paddingTop: 40 }}>
            <p style={{ ...sm2Hint, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 500 }}>
              {tx('A criatura da sua alma', 'Your soul\'s creature')}
            </p>

            {/* WP1.1 — O CASULO, e depois a criatura — DENTRO do vidro do
                cartão (canvas Onboarding-oráculo D-Q9: uma peça, um lugar; a
                criatura toma forma onde vai ficar). Enquanto o desenho vem, o
                casulo `forming` pulsa por posição no vidro 192² (D-Q11) numa
                região `role=status` com texto. Passado o teto (`REVEAL_WAIT_MS`,
                D9), o vidro mostra o cristal APAGADO (`dormant` — "ainda vai
                nascer", que é a definição do D1) e uma linha diz que o desenho
                chega sozinho: nunca `glitch` (rachado = falhou + retry, e aqui
                não há retry), nunca arte de reserva (S4). O sprite tardio entra
                no jogo pelo acervo, no tempo dele.
                WP1.6 — o cartão de nascimento é a MESMA peça que aparece
                depois nas Estatísticas. Ser a mesma coisa é o ponto: um
                cartão desenhado duas vezes divergiria, e o que a pessoa
                guarda na memória não seria o que ela reencontra. */}
            <div style={{ margin: '8px 0 20px' }}>
              {veladoLigado() && revealSprite && obterBB && (
                <p data-berco style={{ ...sm2Hint, margin: '0 0 8px', textAlign: 'center' }}>
                  <b>{tVelado(BERCO.titulo, lang)}</b> · {tVelado(BERCO.legenda, lang)}
                </p>
              )}
              <BirthCard
                spriteUrl={revealSprite?.url}
                pending={revealSprite ? null : revealEsperando ? 'forming' : 'dormant'}
                name={result.creature.baseName}
                epithet={null}
                soulGoal={soulGoal}
                language={isPt ? 'pt-BR' : 'en-US'}
              />
              {!revealSprite && !revealEsperando && revealContaNaoPaga && (
                <RevealContaNaoPaga isPt={isPt} onDesbloquear={() => setRevealCompraAberta(true)} />
              )}
              {revealCompraAberta && (
                <UnlockAccountModal
                  language={lang}
                  reason="ovo"
                  onUnlocked={() => { setRevealCompraAberta(false); setRevealContaNaoPaga(false); if (result) iniciarCerimoniaDoReveal(result); }}
                  onClose={() => setRevealCompraAberta(false)}
                />
              )}
              {!revealSprite && !revealEsperando && !revealContaNaoPaga && (
                /* §17 V6 / achado e — a frase sob a moldura sem sprite (copy
                   proposta pelo canvas, `RevealSemSprite`): 12 `muted`, sem
                   `role`, sem "retry", sem erro. */
                <p style={{ ...sm2Hint, margin: '12px 0 0', textAlign: 'center' }}>
                  {tx('O desenho ainda está sendo feito — chega sozinho, mais tarde.', 'The drawing is still being made — it arrives on its own, later.')}
                </p>
              )}
            </div>

            <div style={{
              padding: '16px 16px', marginBottom: 20, borderRadius: 12,
              border: '1px solid var(--sm2-line)', backgroundColor: 'var(--sm2-surface)',
              textAlign: 'left',
            }}>
              <p style={{ ...sm2Text, margin: 0 }}>{L(result.creature.bio)}</p>
            </div>

            {/* WP1.15 — O BATISMO ACONTECE AQUI, e não no cadastro.
                Batizar é o gesto de posse do momento em que a criatura
                aparece; no meio de "últimos detalhes", entre apelido e
                e-mail, ele lia como mais um campo de formulário. O campo vem
                PREENCHIDO com o nome sugerido: manter é seguir em frente,
                trocar é digitar por cima. */}
            {/* B11: "Name your Soulmon" SOLTO, como título da seção, sem
                caixa e sem a explicação embaixo. O campo vem preenchido com o
                nome sugerido — manter é seguir em frente. */}
            {!isUpgrade && (
              <div style={{ textAlign: 'left', marginBottom: 20 }}>
                <label className="sm2-title" style={{ ...tituloOnboarding, display: 'block', marginBottom: 10 }} htmlFor="onb-petname">
                  {tx('Dê nome ao seu Soulmon', 'Name your Soulmon')}
                </label>
                <Field
                  id="onb-petname"
                  type="text"
                  value={petNameValue}
                  maxLength={24}
                  onChange={e => setPetNameEdit(e.target.value)}
                />
              </div>
            )}

            <button
              type="button"
              style={{ ...sm2Button('primary'), width: '100%' }}
              onClick={() => {
                /* WP0.12 — `reveal_seen` com a FAIXA de tempo. O schema
                   existia desde o WP0.5 com `has_sprite`, e a duração entrou
                   no WP0.8/0.12 esperando exatamente esta fiação: sem ela não
                   dava para saber se o reveal foi OLHADO ou pulado — que é a
                   única pergunta que justifica ter feito a cerimônia. */
                const seg = (Date.now() - (revealAbertoEmRef.current || Date.now())) / 1000;
                track('reveal_seen', {
                  has_sprite: revealSprite ? 1 : 0,
                  funnel: TELEMETRY_FUNNEL.paid,
                  duration: revealDurationBucket(seg),
                });
                // ⚠️ O `revealSprite` viaja JUNTO, e a auditoria de 06/09/2026
                // achou esta assinatura sem ele: o upgrade mostrava um bicho no
                // reveal e o app gerava outro logo depois, porque a biblioteca
                // do recém-comprador nasce vazia (o demo nunca gera sprite) e o
                // `birthBatch` pedia a forma inicial do zero. É o MESMO dano
                // que o WP1.1 consertou no nascimento, sobrevivendo na única
                // rota de quem acabou de pagar pela criatura própria.
                // B1: o nome do jogador já veio no começo, então o cadastro
                // final ficou vazio no caminho pago — o reveal CONCLUI.
                // D-110: o Soulmon se apresenta antes de entrar no app (a saída vive no `onFinish` da apresentação).
                setStep(SOULMON_INTRO);
              }}
              disabled={submitting}
              aria-busy={submitting || undefined}
            >
              {/* Sem seta: o verbo já é o botão (canvas Reveal — "Hatch ‹nome›"
                  primário, 2 paradas de foco no reveal pago: o nome e este). */}
              {submitting ? <Spinner /> : (isPt ? `Nascer ${petNameFinal}` : `Hatch ${petNameFinal}`)}
            </button>
          </div>
        )}

        {/* D-110: o Soulmon pago se apresenta (a mesma NpcSequence da Ambra). Pular e terminar levam ao mesmo lugar;
            nada é gravado: "visto" = o próprio ritual, que roda uma vez. A arte é a do reveal; sem ela, o casulo. */}
        {step === SOULMON_INTRO && result && (
          <NpcSequence
            language={lang}
            label={isPt ? `${introNome} se apresenta` : `${introNome} introduces itself`}
            lines={introLinhas}
            smallArt
            onFinish={() => {
              if (isUpgrade) { onRevealed?.(result, revealSprite ?? undefined); return; }
              // Volta ao cartão do reveal (com o spinner do "Hatch") enquanto o save sai: se `finish` falhar, a pessoa
              // não fica presa numa NpcSequence já encerrada, e o "Hatch" continua sendo a forma de tentar de novo.
              setStep(REVEAL);
              void finish();
            }}
          />
        )}

        {/* Navegação (para passos com input manual) */}
        {/* D-Q2: o voltar é `arrow_back` 24 PELADO num alvo 44 em `ink` (regra
            do dono: ícone nunca em box), rótulo só no nome acessível;
            "Continue" primário toma o resto da linha e é INERTE POR SUPERFÍCIE
            (`surface-2` + `muted`, D-Q3) até o passo valer. Sem seta no
            "Continue": o verbo já é o botão. */}
        {step >= 1 && step <= FAVORITE_STEP && (
          <div className="sm2-ora-nav" style={{ marginTop: 'auto', paddingTop: 24 }}>
            <button
              type="button"
              style={{ ...sm2Button('primary', !canAdvance()), flex: 1, minWidth: 0 }}
              onClick={next}
              aria-disabled={!canAdvance() || undefined}
              tabIndex={canAdvance() ? undefined : -1}
            >
              {tx('Continuar', 'Continue')}
            </button>
          </div>
        )}
      </div>
      )}
      {/* A luz branca do "Chocar" (§81): por cima de tudo; a tela de baixo troca quando ela cobre. */}
      {luz.fase && <LuzBranca fase={luz.fase} />}
    </div>
  );
}

/** O casco de um passo: título em Cinzel, legenda em Rubik no piso de 12px. */
function StepShell({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ paddingTop: 20 }}>
      <h2 className="sm2-title" style={{ ...tituloOnboarding, marginBottom: hint ? 6 : 18 }}>{title}</h2>
      {hint && <p style={{ ...sm2Hint, marginBottom: 18 }}>{hint}</p>}
      {children}
    </div>
  );
}
