/**
 * Quem entrega a arte do BB (nascimento e troca do veterano; dono, 01/12/2026).
 *  · Free CONFIRMADO pelo servidor, ou sem identidade para desenhar (inicial/demo): no cristal, o BB do pool.
 *  · Conta completa: BB exclusivo gerado. Falhou = o cristal espera, avisa uma vez e tenta de novo (com intervalo, e na
 *    próxima abertura). NUNCA o do pool. Tier desconhecido não é free.
 * A trava de uma geração por conta é do servidor (`_aiGuard.js`, forma `bb`).
 */
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { bbExclusivoPendente, identidadeDoBB, type BBNascimento } from '../utils/inicioBB';
import { gerarBBPeloPipeline } from '../utils/bbNascimento';
import { fetchEntitlement } from '../utils/entitlements';

/** Intervalos entre tentativas na mesma abertura; o último se repete. */
export const BB_RETENTAR_MS = [60_000, 300_000, 900_000, 1_800_000];
/** 202 (outro pedido desenhando): não é falha. */
export const BB_PENDENTE_MS = 45_000;
/** Recusas em que "tentar mais tarde" seria mentira. */
const ESGOTADAS = new Set(['sprite-form-cap', 'sprite-bb-exhausted']);
/** Recusas que não mudam nesta abertura. */
const DEFINITIVAS = new Set(['sprite-lifetime-cap', 'paid-tier-required']);
/** Pedidos de desenho que falharam nesta sessão antes de parar (o servidor conta 3 por dia e 9 no total). */
export const BB_FALHAS_MAX = 3;

export const BB_AVISO_ESPERA = {
  pt: 'O cristal ainda está se formando. Vamos tentar de novo mais tarde.',
  en: 'The crystal is still forming. We will try again later.',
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
  desistir: () => void;
}): void {
  const ref = useRef(args);
  ref.current = args;
  const [vez, setVez] = useState(0);
  const emCurso = useRef(false);
  const encerrado = useRef('');
  const falhas = useRef(0);
  const falhasDeDesenho = useRef(0);
  const avisou = useRef(false);
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined);
  const esperando = useRef(false);
  const [aviso, setAviso] = useState<typeof BB_AVISO_ESPERA | null>(null);
  useEffect(() => {
    if (!aviso || !args.podeAvisar) return;
    if (ref.current.noCristalSemArte) toast(ref.current.isPt ? aviso.pt : aviso.en);
    setAviso(null);
  }, [aviso, args.podeAvisar]);
  const pendente = args.ativo && bbExclusivoPendente(args.state, args.noCristalSemArte);
  // Mudou a situação (comprou, entrou no cristal): vale perguntar de novo.
  const chave = `${args.noCristalSemArte}|${args.state.accountTier}`;
  const chaveEmEspera = useRef('');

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
    const avisar = () => {
      if (!ref.current.noCristalSemArte || avisou.current) return;
      avisou.current = true;
      setAviso(BB_AVISO_ESPERA);
    };
    const falhou = () => {
      avisar();
      depois(BB_RETENTAR_MS[Math.min(falhas.current++, BB_RETENTAR_MS.length - 1)]);
    };
    const peloPool = async () => {
      encerrado.current = chave;
      if (!ref.current.noCristalSemArte) return;
      const url = await ref.current.doPool();
      if (url) ref.current.adotar(url);
      else ref.current.desistir();
    };
    void (async () => {
      let pediuDesenho = false;
      try {
        const id = identidadeDoBB(ref.current.state, ref.current.marcador);
        if (!id) return await peloPool();
        const ent = await fetchEntitlement().catch(() => null);
        if (!ent) return falhou();
        if (ent.tier !== 'paid') return await peloPool();
        if (falhasDeDesenho.current >= BB_FALHAS_MAX) { encerrado.current = chave; return avisar(); }
        pediuDesenho = true;
        const url = await gerarBBPeloPipeline(id.imagePrompt, id.imagePromptFallback, id.referencia);
        encerrado.current = chave;
        ref.current.adotar(url);
      } catch (err) {
        const e = err as { reason?: string; message?: string };
        if (e?.reason === 'pending') depois(BB_PENDENTE_MS);
        // O servidor ainda vê o save de antes do sync: nada foi desenhado, não conta como falha.
        else if (e?.message === 'bb-birth-only') falhou();
        else if (ESGOTADAS.has(e?.message ?? '')) {
          encerrado.current = chave;
          if (ref.current.noCristalSemArte) setAviso(BB_AVISO_ESGOTADO);
        }
        else if (DEFINITIVAS.has(e?.message ?? '')) { encerrado.current = chave; avisar(); }
        else if (pediuDesenho && ++falhasDeDesenho.current >= BB_FALHAS_MAX) { encerrado.current = chave; avisar(); }
        else falhou();
      } finally {
        emCurso.current = false;
      }
    })();
  }, [pendente, chave, vez]);
}
