/**
 * A FIAÇÃO da geração incremental de sprite — quando o lote parte, e só isso.
 *
 * A regra não mora aqui (footgun 9 do `CLAUDE.md`): o gatilho é de
 * `utils/spriteTrigger.ts`, o acervo é de `utils/spriteLibrary.ts`, a execução
 * é de `utils/spriteRunner.ts`. Este hook é o agendador, e ele obedece às
 * **quatro regras de janela** do §3.3 da spec:
 *
 *  1. **Depois do primeiro paint**, nunca antes — o app desenha o pet com a
 *     arte de reserva primeiro (Invariante nº 1 garante que há o que desenhar).
 *  2. **Em ocioso**: `requestIdleCallback` com `timeout: 5000`, ou
 *     `setTimeout(2000)` onde ele não existir. Nunca em efeito de montagem
 *     síncrono — "na abertura do app" é o pior orçamento de CPU e rede que este
 *     app tem.
 *  3. **Nunca durante** a virada do dia, o relatório diário, a cerimônia ou uma
 *     animação de cuidado. Enfileira.
 *  4. **Um lote por vez, serial.** Duas vésperas acumuladas viram dois lotes em
 *     sequência, nunca seis requisições simultâneas.
 *
 * A adoção automática do §2.3.1 (a oferta de sintonizar que expira numa virada
 * de dia) usa **a mesma janela** — é a exigência literal do gate.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { creatureFormId } from '../utils/oracle/base';
import type { CreatureStage } from '../utils/oracle';
import { requestSprite, SpriteGenError, sinalComTeto } from '../utils/spriteGen';
import { runSpriteBatch } from '../utils/spriteRunner';
import { contaComoFalhaDoCristal, cristalPodeTentar } from '../utils/evolutionCrystal';
import {
  autoTuneDue, canManualRetry, imagemCarrega, displaySprite, recordFailure, recordSprite, tuneVisor,
  emptySpriteLibrary, type SpriteEntry, type SpriteLibrary,
} from '../utils/spriteLibrary';
import { baseFormOfKey } from '../utils/formasAlternativas';
import { urlDaFormaAnterior, type Linhagem } from '../utils/referenciaVisual';
import { spriteBatch, birthBatch, type SpriteTriggerInput } from '../utils/spriteTrigger';

/** Depois de um lote com falha, quanto esperar antes de reavaliar o próximo (5 min). */
export const SPRITE_REEVALUATE_AFTER_FAILURE_MS = 5 * 60 * 1000;

/** Espera o app ficar ocioso. Devolve o cancelador. */
export function whenIdle(fn: () => void): () => void {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(fn, { timeout: 5000 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(fn, 2000);
  return () => window.clearTimeout(id);
}

export interface UseSpriteGenerationArgs {
  /** Tudo que o gatilho lê, menos o acervo (que vem de `library`). */
  trigger: Omit<SpriteTriggerInput, 'library'>;
  library: SpriteLibrary;
  /** Grava o acervo no save. Recebe o acervo anterior — nunca um snapshot velho. */
  updateLibrary: (fn: (prev: SpriteLibrary) => SpriteLibrary) => void;
  /** Formas alternativas do save: escolhem a arte da forma anterior quando a atual é redesenhada. */
  formas?: Pick<Linhagem, 'formasAlt' | 'formaAltEquipada'>;
  /** A árvore de 11 formas do jogador (prompts de imagem por forma). */
  stages?: CreatureStage[];
  /** Dia civil corrente (`YYYY-MM-DD`) — governa a adoção automática. */
  dayKey: string;
  /**
   * Momento ruim: virada do dia, relatório diário, cerimônia ou animação de
   * cuidado em curso. Enquanto for `true`, nada parte e nada troca de rosto.
   */
  busy: boolean;
  /**
   * O jogador tem direito a sprite próprio? Isto **não** é pré-checagem de
   * tier — quem decide é o servidor (`custo-geracao-sprite.md` §8). É só o
   * corte de quem nem árvore própria tem (demo), que não teria prompt para
   * mandar.
   */
  enabled: boolean;
  /** Ocasião A: o reveal do Oráculo acabou de fechar. */
  newborn?: boolean;
  /**
   * Cristal da evolução: a geração da forma-destino falhou (uma tentativa). O App registra a falha no cristal (contagem, aviso, protocolo)
   * e devolve QUANDO a próxima tentativa é permitida (epoch ms); o hook reavalia nesse momento.
   */
  onCrystalFailure?: (formId: string, kind: string) => number;
  /** A forma-destino do cristal chegou (apaga o relato de falha do protocolo interno). */
  onCrystalSuccess?: (formId: string) => void;
  /** Epoch ms antes do qual a forma do cristal NÃO deve ser pedida de novo (persistido no cristal). */
  crystalRetryAt?: number;
}

export interface SpriteGenerationStatus {
  /** Formas com lote vivo agora — alimenta o card `GERANDO` (§2.2). */
  generating: string[];
  /** Anúncio de `aria-live` pendente ("Visor sintonizado"), uma vez por adoção. */
  tunedAnnouncement: boolean;
  clearAnnouncement: () => void;
  /** "Sintonizar o Visor" / "Voltar ao traço antigo" — gesto do jogador. */
  tune: (formId: string) => void;
  /**
   * "Tentar de novo" do card de falha de credencial. Obedece `canManualRetry`
   * (teto manual de 3 e cooldown de 60 s) e usa a MESMA máquina do lote — não
   * existe um segundo caminho de geração neste app.
   */
  retry: (formId: string) => void;
  force: (formId: string, stagesOverride?: CreatureStage[]) => boolean;
  /**
   * Desenho pedido por uma poção (`utils/potionForm.ts`): UMA tentativa, sem recuo, com a referência dada. NÃO grava a arte (quem
   * grava é o `applyPotionForm`, junto com o consumo); em falha devolve o motivo e só guarda os tetos terminais.
   */
  potion: (formKey: string, stage: CreatureStage, referencia?: string) => Promise<{ entry: SpriteEntry } | { reason: string }>;
}

/** Teto da espera da cena da poção: passado isto a cena fecha com o aviso sem culpa e a poção fica (o cristal da evolução nunca pode ficar pendurado). */
export const POCAO_TIMEOUT_MS = 7 * 60_000;

export function useSpriteGeneration(args: UseSpriteGenerationArgs): SpriteGenerationStatus {
  const { trigger, library, updateLibrary, stages, dayKey, busy, enabled, newborn, crystalRetryAt } = args;
  const [generating, setGenerating] = useState<string[]>([]);
  const [tunedAnnouncement, setTunedAnnouncement] = useState(false);
  /** Um lote por vez: a trava é um ref, não estado (não pode re-renderizar). */
  const running = useRef(false);
  /** Formas com uma retentativa MANUAL já pedida e ainda não despachada. */
  const manualPendente = useRef<Set<string>>(new Set());
  const argsRef = useRef(args);
  argsRef.current = args;
  /**
   * Reavaliação do lote (QA, 31/10/2026): o fim de um lote (`setGenerating([])`)
   * não mexe em nenhuma dependência do efeito "O lote", então o PRÓXIMO lote
   * devendo só saía quando outra coisa mudava (ex.: reabrir o app). Este
   * contador entra nas dependências e é o empurrão explícito.
   */
  const [reavaliar, setReavaliar] = useState(0);
  /** Um timer só para a reavaliação adiada; limpo ao desmontar. */
  const reavaliarTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (reavaliarTimer.current !== null) window.clearTimeout(reavaliarTimer.current);
    reavaliarTimer.current = null;
  }, []);

  const tune = useCallback((formId: string) => {
    updateLibrary(prev => tuneVisor(prev, formId));
    setTunedAnnouncement(true);
  }, [updateLibrary]);

  const clearAnnouncement = useCallback(() => setTunedAnnouncement(false), []);

  /**
   * A EXECUÇÃO de um lote — o único lugar deste app que chama a geração.
   *
   * Saiu de dentro do efeito para o botão "Tentar de novo" poder usá-la sem um
   * SEGUNDO caminho de geração. Um teto de dinheiro com duas contabilidades é
   * um teto que não existe: quem grava a falha aqui é o mesmo `recordFailure`
   * que alimenta o `canManualRetry`, e a trava `running` é a mesma, então o
   * gesto do jogador e o lote automático continuam sendo "um lote por vez".
   *
   * `manual` só muda UMA coisa: a falha passa a consumir o teto manual de
   * `SPRITE_MANUAL_RETRY_CAP` (`custo-geracao-sprite.md` §6). Se não consumisse,
   * o teto de 3 nunca chegaria e o botão viraria uma torneira aberta.
   */
  const executarLote = useCallback(
    (formIds: readonly string[], opts: { adoptCurrentNow: boolean; manual?: boolean; regenerate?: boolean; stagesOverride?: CreatureStage[] }) => {
      const a = argsRef.current;
      const byForm = new Map<string, CreatureStage>(
        (opts.stagesOverride ?? a.stages ?? []).map(s => [creatureFormId(s), s]),
      );
      // Forma sem prompt na árvore não vira requisição: `generate` lançaria, e
      // uma falha inventada aqui gastaria o teto manual do jogador por um erro
      // que é nosso. Melhor não partir.
      // Forma alternativa (`forma@elemento`, utils/formasAlternativas.ts): o prompt é o da forma, com o elemento da variante.
      const promptDe = (id: string): CreatureStage | undefined => byForm.get(baseFormOfKey(id));
      // O nome do elemento entra só na hora do pedido (import sob demanda: fora do bundle de entrada).
      const comElemento = async (id: string, st: CreatureStage): Promise<CreatureStage> => {
        const el = id.includes('@') ? id.split('@')[1] : null;
        if (!el || st.imagePrompt.includes('Elemental theme of this form')) return st;
        const { elementoNomeDe } = await import('../utils/soulProfile/ficha/elementoNome');
        const frase = ` Elemental theme of this form: ${elementoNomeDe(el).en}.`;
        return { ...st, imagePrompt: st.imagePrompt + frase, imagePromptFallback: st.imagePromptFallback + frase };
      };
      const alvos = formIds.filter(id => promptDe(id));
      const cristalDe = a.trigger.crystalFormId ?? null;
      let proximaCristal: number | null = null;
      // Falha do cristal que não chega ao onFailure (forma sem prompt, 202 esgotado) também conta: senão fica "gerando" para sempre.
      const contarFalhaCristal = (kind: string) => { proximaCristal = argsRef.current.onCrystalFailure?.(cristalDe!, kind) ?? null; };
      if (cristalDe && formIds.includes(cristalDe) && !promptDe(cristalDe)) contarFalhaCristal('sem-prompt');
      if (alvos.length === 0) {
        if (proximaCristal !== null) {
          if (reavaliarTimer.current !== null) window.clearTimeout(reavaliarTimer.current);
          reavaliarTimer.current = window.setTimeout(() => { reavaliarTimer.current = null; setReavaliar(n => n + 1); }, Math.max(0, proximaCristal - Date.now()));
        }
        return;
      }

      running.current = true;
      setGenerating([...alvos]);

      let cristalContou = false;
      void runSpriteBatch(alvos, {
        semRetentativa: !!cristalDe && alvos.includes(cristalDe),
        generate: async formId => {
          const st0 = promptDe(formId);
          if (!st0) throw new Error(`forma sem prompt: ${formId}`);
          const stage = await comElemento(formId, st0);
          // Cadeia image2image: a forma anterior já existe quando a próxima é
          // pedida — é o que a geração incremental compra de graça (§8.6).
          // Forma gerada é a PRÓPRIA atual (retentativa, redesenho): a referência é a forma ANTERIOR a ela, nunca o sprite atual (senão o
          // provedor copia o desenho antigo). `opts.regenerate` ("Gerar personagem") sorteia outra criatura: sem referência.
          // 22/11/2026: para a PRÓXIMA forma, a referência é a arte da forma EQUIPADA (`currentKey`: original ou `forma@elemento`); sem arte nela, a da original.
          // Só muda QUAL url segue em `referenceImageUrls` — dados do acervo, chave do cristal (§404) e campos do pedido ficam como estavam.
          const { evolutionStage, currentKey, currentBranch, unlockedEvolutions } = argsRef.current.trigger;
          const lib = argsRef.current.library;
          const referencia = opts.regenerate ? undefined
            : formId === evolutionStage || formId === currentKey
              ? urlDaFormaAnterior(lib, formId, { ...argsRef.current.formas, branch: currentBranch, unlocked: unlockedEvolutions })
              : ((currentKey ? displaySprite(lib, currentKey) : null) ?? displaySprite(lib, evolutionStage))?.url;
          const { image, provider } = await requestSprite(stage.imagePrompt, {
            promptFallback: stage.imagePromptFallback,
            formId,
            referenceImageUrls: referencia ? [referencia] : undefined,
            ...(opts.regenerate ? { regenerate: true } : {}),
          });
          return { url: image, formId, provider, at: Date.now() };
        },
        onResult: (formId, entry) => {
          // Rodada 7 (I6): o indicador "desenhando" sai FORMA A FORMA, assim que a
          // arte chega — antes só zerava no fim do lote inteiro e o nó ficava
          // "carregando" com o sprite já pronto.
          setGenerating(prev => prev.filter(id => id !== formId));
          if (cristalDe && formId === cristalDe) argsRef.current.onCrystalSuccess?.(formId);
          // A troca do rosto da forma ATUAL é sempre do jogador (§2.3.1) —
          // exceto no nascimento, onde ainda não há história a proteger.
          const éAtual = formId === argsRef.current.trigger.evolutionStage;
          const adopt = éAtual && !opts.adoptCurrentNow ? 'ask' : 'now';
          argsRef.current.updateLibrary(prev => recordSprite(prev, entry, { adopt, dayKey: argsRef.current.dayKey }));
        },
        onFailure: (formId, kind) => {
          setGenerating(prev => prev.filter(id => id !== formId));
          argsRef.current.updateLibrary(prev => recordFailure(prev, formId, kind, { manual: opts.manual }));
          if (cristalDe && formId === cristalDe) cristalContou = true;
          if (cristalDe && formId === cristalDe && contaComoFalhaDoCristal(kind)) contarFalhaCristal(kind);
        },
        isCancelled: () => !opts.regenerate && argsRef.current.busy,
      }).then(res => {
        // Cristal falhou sem passar pelo onFailure = 202 esgotado (o runner não marca): conta aqui.
        if (cristalDe && !cristalContou && res.failed.some(f => f.formId === cristalDe)) contarFalhaCristal('pending');
        return res.failed.length > 0;
      }, () => true).then(falhou => {
        running.current = false;
        setGenerating([]);
        // Lote limpo: reavalia na hora (o próximo lote devendo parte em
        // seguida). Lote com falha: espera SPRITE_REEVALUATE_AFTER_FAILURE_MS
        // — nunca um laço imediato de retentativa, que queimaria o teto.
        if (reavaliarTimer.current !== null) window.clearTimeout(reavaliarTimer.current);
        reavaliarTimer.current = null;
        if (!falhou) { setReavaliar(n => n + 1); return; }
        const espera = proximaCristal !== null ? Math.max(0, proximaCristal - Date.now()) : SPRITE_REEVALUATE_AFTER_FAILURE_MS;
        reavaliarTimer.current = window.setTimeout(() => {
          reavaliarTimer.current = null;
          setReavaliar(n => n + 1);
        }, espera);
      });
    },
    [],
  );

  /**
   * O botão "Tentar de novo" do card de falha de credencial
   * (`EvolutionPath.tsx`, commit 60b0c89b), que nasceu inerte porque
   * `onRetrySprite` é opcional e ninguém o ligava.
   *
   * Quem decide se PODE é `canManualRetry` — teto vitalício da conta, teto por
   * forma, teto manual de 3 e cooldown de 60 s. A tela já pergunta a mesma
   * coisa para decidir se DESENHA o botão; reperguntar aqui não é redundância:
   * entre o render e o toque passa tempo, e o clique é o único momento que
   * gasta dinheiro. Quem tem a última palavra continua sendo o servidor.
   */
  const retry = useCallback((formId: string) => {
    const a = argsRef.current;
    // Toque duplo no MESMO botão não pode virar dois lotes. A trava `running`
    // sozinha não pega este caso: entre o toque e o `whenIdle` o lote ainda não
    // partiu, e o acervo que o `canManualRetry` lê é o do render anterior — em
    // dinheiro, seriam duas chamadas para uma decisão só do jogador.
    if (manualPendente.current.has(formId)) return;
    if (running.current || a.busy) return;
    if (!canManualRetry(a.library, formId)) return;
    manualPendente.current.add(formId);
    // Retentativa manual é gesto: adota a arte na hora. Pedir "sintonizar?"
    // depois de o jogador ter pedido o traço de novo seria perguntar duas
    // vezes a mesma coisa.
    whenIdle(() => {
      manualPendente.current.delete(formId);
      const atual = argsRef.current;
      if (running.current || atual.busy || !canManualRetry(atual.library, formId)) return;
      executarLote([formId], { adoptCurrentNow: true, manual: true });
    });
  }, [executarLote]);

  /**
   * "Gerar personagem" (Configurações › Sua conta, 21/10/2026): gesto do dono da conta, já com o pagamento conferido.
   * Zera as falhas locais da forma (e o teto vitalício local — quem decide de verdade é o servidor) e pede o desenho
   * ignorando o cooldown/teto manual do "Tentar de novo". Um lote por vez (`running`). Devolve se o pedido partiu.
   */
  const force = useCallback((formId: string, stagesOverride?: CreatureStage[]): boolean => {
    if (running.current) return false;
    const a = argsRef.current;
    const fonte = stagesOverride ?? a.stages ?? [];
    if (!fonte.some(st => creatureFormId(st) === baseFormOfKey(formId))) return false;
    updateLibrary(prev => {
      const failures = { ...prev.failures };
      delete failures[formId];
      for (const [k, f] of Object.entries(failures)) if (f.terminal === 'lifetime-cap') delete failures[k];
      return { ...prev, failures };
    });
    executarLote([formId], { adoptCurrentNow: true, regenerate: true, stagesOverride });
    return true;
  }, [executarLote, updateLibrary]);

  const potion = useCallback(async (formKey: string, stage: CreatureStage, referencia?: string) => {
    if (running.current) return { reason: 'busy' };
    const limite = sinalComTeto(POCAO_TIMEOUT_MS);
    running.current = true;
    setGenerating([formKey]);
    try {
      const { image, provider } = await requestSprite(stage.imagePrompt, {
        promptFallback: stage.imagePromptFallback, formId: formKey, referenceImageUrls: referencia ? [referencia] : undefined, pocao: true, signal: limite.signal,
      });
      return { entry: { url: image, formId: formKey, provider, at: Date.now() } };
    } catch (err) {
      const reason = limite.estourou() ? 'timeout' : err instanceof SpriteGenError ? err.reason : 'error';
      if (reason === 'form-cap' || reason === 'lifetime-cap') updateLibrary(prev => recordFailure(prev, formKey, reason));
      return { reason };
    } finally {
      limite.limpar();
      running.current = false;
      setGenerating([]);
      setReavaliar(n => n + 1);
    }
  }, [updateLibrary]);

  // ── Adoção automática (§2.3.1): a oferta expira, o sprite não. Mesma janela
  //    do lote — nunca no meio da virada, do relatório ou da cerimônia.
  useEffect(() => {
    if (busy) return;
    const pendente = autoTuneDue(library, dayKey);
    if (!pendente) return;
    return whenIdle(() => {
      // Imagem nova que não abre NÃO é adotada sozinha: a oferta segue aberta e o jogador decide (ou vê o erro com "tentar de novo").
      const nova = library.sprites[pendente]?.url;
      void (nova ? imagemCarrega(nova) : Promise.resolve(true)).then(ok => {
        if (!ok) return;
        updateLibrary(prev => (autoTuneDue(prev, dayKey) ? tuneVisor(prev, pendente, { auto: true }) : prev));
        setTunedAnnouncement(true);
      });
    });
  }, [busy, library, dayKey, updateLibrary]);

  // ── O lote.
  useEffect(() => {
    if (!enabled || busy || running.current) return;
    if (!stages || stages.length === 0) return;

    return whenIdle(() => {
      const a = argsRef.current;
      if (running.current || a.busy || !a.enabled) return;
      // Cristal em espera (falhas seguidas): reagenda para o momento permitido em vez de insistir (10 min entre tentativas, persistido).
      const quando = a.crystalRetryAt;
      if (a.trigger.crystalFormId && !cristalPodeTentar({ next: quando }, Date.now())) {
        if (reavaliarTimer.current !== null) window.clearTimeout(reavaliarTimer.current);
        reavaliarTimer.current = window.setTimeout(() => { reavaliarTimer.current = null; setReavaliar(n => n + 1); }, (quando ?? 0) - Date.now());
        return;
      }
      const input: SpriteTriggerInput = { ...a.trigger, library: a.library };
      // No cristal (31/10/2026) o lote é o da forma-destino, mesmo com o acervo ainda vazio.
      const batch = a.trigger.crystalFormId ? spriteBatch(input) : a.newborn ? birthBatch(input) : spriteBatch(input);
      if (!batch) return;
      // Ocasião A é o NASCIMENTO: não há história a proteger, então a forma
      // atual adota na hora em vez de perguntar.
      executarLote(batch.formIds, { adoptCurrentNow: batch.occasion === 'A' || batch.occasion === 'R' });
    });
    // `library` entra de propósito: quando um lote grava um sprite, a
    // reconciliação roda de novo e pega o PRÓXIMO lote devendo — que é como
    // "duas vésperas acumuladas viram dois lotes em sequência".
    // `reavaliar` entra pelo mesmo motivo: o FIM do lote não muda mais nada.
  }, [enabled, busy, stages, library, trigger.evolutionStage, trigger.evolutionPoints, trigger.crystalFormId, trigger.currentKey, newborn, executarLote, reavaliar, crystalRetryAt]);

  return { generating, tunedAnnouncement, clearAnnouncement, tune, retry, force, potion };
}

/** Acervo com fallback — save antigo não tem o campo (`?? padrão` de sempre). */
export function libraryOf(state: { spriteLibrary?: SpriteLibrary }): SpriteLibrary {
  return state.spriteLibrary ?? emptySpriteLibrary();
}
