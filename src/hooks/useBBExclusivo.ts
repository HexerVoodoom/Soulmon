/**
 * Quem entrega a arte do BB (nascimento e troca do veterano; dono, 01/12/2026).
 *  · Free CONFIRMADO pelo servidor, ou sem identidade para desenhar (inicial/demo): no cristal, o BB do pool.
 *  · Conta completa: BB exclusivo gerado. Falhou = o cristal espera e tenta de novo (intervalo crescente; teto do dia = volta
 *    no dia seguinte). Tier desconhecido não é free.
 *  · No cristal, após 1 falha ou 180 s: aviso "está demorando" (`BBDemorando`). Só por ESCOLHA a conta completa fica com o do
 *    pool (`state.bbGenerico`), e aí a troca não roda mais.
 * A trava de uma imagem por conta é do servidor (`_aiGuard.js`, forma `bb`).
 */
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { bbExclusivoPendente, identidadeDoBB, type BBNascimento } from '../utils/inicioBB';
import { gerarBBPeloPipeline } from '../utils/bbNascimento';
import { BB_GENERICO } from '../utils/sprites';
import { escolherBBGenerico, fetchEntitlement } from '../utils/entitlements';
import { readNumber, writeLocal } from '../utils/safeStorage';
import { STORAGE_KEYS } from '../utils/storageKeys';

/** Intervalos entre tentativas na mesma abertura; o último se repete. */
export const BB_RETENTAR_MS = [60_000, 300_000, 900_000, 1_800_000];
/** 202 (outro pedido desenhando): não é falha. */
export const BB_PENDENTE_MS = 45_000;
/** Esperando há tanto tempo, o aviso aparece mesmo sem falha. */
export const BB_DEMORA_MS = 180_000;
/** Depois de "esperar", o aviso fica quieto por isto. */
export const BB_SONECA_MS = 6 * 3_600_000;
/** O servidor ainda não libera a escolha: perguntar de novo depois disto. */
export const BB_RECONSULTA_MS = 30_000;
/** Recusas que só mudam no dia seguinte (UTC): volta lá, sem martelar. */
const SO_AMANHA = new Set(['sprite-bb-daily', 'ai-daily-limit', 'ip-sprite-limit', 'ai-daily-budget-reached']);
export const ateAmanhaUTC = (agora = Date.now()) => 86_400_000 - (agora % 86_400_000) + 60_000;

export const BB_AVISO_FALHOU_ESCOLHA = {
  pt: 'Não deu para guardar sua escolha agora. Tente de novo daqui a pouco.',
  en: 'We could not save your choice right now. Please try again in a moment.',
};

export const BB_AVISO_ESGOTADO = {
  pt: 'O cristal não conseguiu se formar. Fale com o suporte para liberar uma nova tentativa.',
  en: 'The crystal could not form. Contact support to unlock a new attempt.',
};

export function useBBExclusivo(args: {
  ativo: boolean;
  state: Parameters<typeof bbExclusivoPendente>[0] & { accountTier?: string };
  marcador: BBNascimento | null;
  noCristalSemArte: boolean;
  /** O `<Toaster>` está montado. Antes disso (abertura) o sonner descarta o toast: o aviso espera. */
  podeAvisar: boolean;
  isPt: boolean;
  adotar: (url: string) => void;
  doPool: () => Promise<string | null>;
  /** O servidor registrou a escolha do genérico: gravar no save (`aplicarBBGenerico`). */
  escolheuGenerico: (dourado: boolean) => void;
}): { demorando: boolean; oferta: { dourado: boolean; entregue: boolean }; escolhendo: boolean; esperar: () => void; pegarGenerico: () => void } {
  const ref = useRef(args);
  ref.current = args;
  const [vez, setVez] = useState(0);
  const emCurso = useRef(false);
  const encerrado = useRef('');
  const falhas = useRef(0);
  const [quer, setQuer] = useState(false);
  const [soneca, setSoneca] = useState(() => readNumber(STORAGE_KEYS.BB_ESPERA_ATE, 0));
  const [escolhendo, setEscolhendo] = useState(false);
  const ocupado = useRef(false);
  const generico = useRef(false);
  const paga = useRef(false);
  const [oferta, setOferta] = useState<{ dourado: boolean; entregue: boolean } | null>(null);
  const [reconsulta, setReconsulta] = useState(0);
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined);
  const esperando = useRef(false);
  const jaBuscou = useRef(false);
  const [aviso, setAviso] = useState<typeof BB_AVISO_ESGOTADO | null>(null);
  useEffect(() => {
    if (!aviso || !args.podeAvisar) return;
    if (ref.current.noCristalSemArte) toast(ref.current.isPt ? aviso.pt : aviso.en);
    setAviso(null);
  }, [aviso, args.podeAvisar]);
  const pendente = args.ativo && bbExclusivoPendente(args.state, args.noCristalSemArte);
  // Mudou a situação (comprou, entrou no cristal): vale perguntar de novo.
  const chave = `${args.noCristalSemArte}|${args.state.accountTier}`;
  const chaveEmEspera = useRef('');
  const noCristal = args.ativo && args.noCristalSemArte && !args.state.bbGenerico;
  useEffect(() => {
    if (!noCristal) return;
    const t = setTimeout(() => { setSoneca(0); setQuer(true); }, Math.max(BB_DEMORA_MS, soneca - Date.now()));
    return () => clearTimeout(t);
  }, [noCristal, soneca]);

  // O aviso só aparece quando o SERVIDOR diz que a escolha está liberada (houve tentativa que terminou, ou 180 s de uma).
  useEffect(() => {
    if (!noCristal || !quer || oferta) return;
    let vivo = true;
    let t: ReturnType<typeof setTimeout> | undefined;
    void escolherBBGenerico(true).then(r => {
      if (!vivo) return;
      if (r.ok) setOferta({ dourado: r.dourado, entregue: r.entregue === true });
      // Pronto no servidor com a geração em recuo (até amanhã): buscar agora, uma vez por abertura.
      else if (r.reason === 'bb-delivered' && esperando.current && !jaBuscou.current) { jaBuscou.current = true; setQuer(false); buscarAgora(); }
      else t = setTimeout(() => setReconsulta(v => v + 1), BB_RECONSULTA_MS);
    });
    return () => { vivo = false; clearTimeout(t); };
  }, [noCristal, quer, oferta, reconsulta]);

  const buscarAgora = () => {
    clearTimeout(relogio.current);
    encerrado.current = ''; esperando.current = false; setVez(v => v + 1);
  };

  /** Registra no servidor e adota o do pool. Do botão, e de quando o servidor diz que a conta já escolheu (outro aparelho). */
  const ficarComGenerico = async () => {
    if (ocupado.current) return;
    ocupado.current = true;
    setEscolhendo(true);
    try {
      // A arte vem antes do registro: sem pool não se fecha o exclusivo de ninguém.
      const url = await ref.current.doPool();
      const r = url ? await escolherBBGenerico() : null;
      if (url && r?.ok) {
        generico.current = true;
        clearTimeout(relogio.current);
        ref.current.escolheuGenerico(r.dourado);
        if (ref.current.noCristalSemArte) ref.current.adotar(url);
      } else if (r && !r.ok && r.reason === 'bb-delivered') {
        // O exclusivo já saiu: buscar agora (volta pelo cache).
        setQuer(false); buscarAgora();
      } else toast(ref.current.isPt ? BB_AVISO_FALHOU_ESCOLHA.pt : BB_AVISO_FALHOU_ESCOLHA.en);
    } finally {
      ocupado.current = false;
      setEscolhendo(false);
    }
  };

  useEffect(() => () => clearTimeout(relogio.current), []);
  useEffect(() => {
    if (!pendente || emCurso.current || encerrado.current === chave) return;
    if (esperando.current && chaveEmEspera.current === chave) return; // há uma retentativa marcada: não martela o servidor
    clearTimeout(relogio.current);
    esperando.current = false;
    emCurso.current = true;
    const depois = (ms: number) => {
      esperando.current = true;
      chaveEmEspera.current = chave;
      relogio.current = setTimeout(() => { esperando.current = false; setVez(v => v + 1); }, ms);
    };
    const falhou = (ms?: number) => {
      setQuer(true);
      depois(ms ?? BB_RETENTAR_MS[Math.min(falhas.current++, BB_RETENTAR_MS.length - 1)]);
    };
    const peloPool = async () => {
      encerrado.current = chave;
      if (!ref.current.noCristalSemArte) return;
      // Pool indisponível (rede/chunk): nasce o bebê genérico. Sem BB a Home mostraria o cristal para sempre.
      ref.current.adotar(await ref.current.doPool() ?? BB_GENERICO);
    };
    void (async () => {
      try {
        if (ref.current.state.bbGenerico) return await peloPool();
        const id = identidadeDoBB(ref.current.state, ref.current.marcador);
        if (!id) return await peloPool();
        const ent = await fetchEntitlement().catch(() => null);
        if (!ent) return falhou();
        if (ent.tier !== 'paid') return await peloPool();
        paga.current = true;
        const url = await gerarBBPeloPipeline(id.imagePrompt, id.imagePromptFallback, id.referencia);
        encerrado.current = chave;
        // Escolheu o genérico com o desenho em voo: a escolha vale.
        if (!generico.current) ref.current.adotar(url);
      } catch (err) {
        const e = err as { reason?: string; message?: string };
        const motivo = e?.message ?? '';
        if (generico.current) return;
        if (e?.reason === 'pending') depois(BB_PENDENTE_MS);
        // O servidor ainda vê o save de antes do sync: nada foi desenhado, não conta como falha.
        else if (motivo === 'bb-birth-only') depois(BB_RETENTAR_MS[0]);
        else if (motivo === 'sprite-bb-generic') { encerrado.current = chave; await ficarComGenerico(); }
        // A entrega desta conta já saiu e a arte se perdeu: só o suporte.
        else if (motivo === 'sprite-form-cap') {
          encerrado.current = chave;
          if (ref.current.noCristalSemArte) { paga.current = true; setAviso(BB_AVISO_ESGOTADO); setQuer(true); }
        }
        else if (motivo === 'paid-tier-required') encerrado.current = chave;
        else falhou(SO_AMANHA.has(motivo) ? ateAmanhaUTC() : undefined);
      } finally {
        emCurso.current = false;
      }
    })();
  }, [pendente, chave, vez]);

  return {
    demorando: noCristal && quer && !!oferta && Date.now() >= soneca && (paga.current || args.state.accountTier === 'paid'),
    oferta: oferta ?? { dourado: false, entregue: false },
    escolhendo,
    esperar: () => {
      const ate = Date.now() + BB_SONECA_MS;
      writeLocal(STORAGE_KEYS.BB_ESPERA_ATE, String(ate), { silent: true });
      setSoneca(ate);
      setQuer(false);
      setOferta(null);
    },
    pegarGenerico: () => { void ficarComGenerico(); },
  };
}
