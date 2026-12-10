import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { LuvaApontando } from './LuvaApontando';
import { sm2Button } from '../form/FormKit';
import type { Language } from '../../utils/i18n';
import '../../styles/lazy/CoachMark.css';
import { tx, setTxLanguage } from '../../utils/i18n';

/** O alvo: uma ref, um seletor CSS ou uma lista de seletores em ordem de preferência (o 1º que existir). */
export type CoachAlvo = RefObject<HTMLElement | null> | string | readonly string[];

export interface CoachMarkProps {
  /** Sem alvo = só o véu e o balão. */
  alvo?: CoachAlvo;
  npc: { speaker: string; art: string };
  falas: readonly string[];
  language: Language;
  onPular: () => void;
  /** Chamado UMA vez, quando `avancou` vira `true` ou no botão "Continuar". Quem usa dá um `key` por passo. */
  onAvancar: () => void;
  /** O SINAL de avanço: a pessoa fez a ação real. */
  avancou?: boolean;
  /** Oferece "Continuar" na última fala. Padrão: sim sem alvo; com alvo, só se ele não aparecer. */
  continuar?: boolean;
  /** Com alvo na tela, o véu bloqueia o toque fora dele. `false` para gesto de arrasto. */
  bloqueia?: boolean;
  /** Quanto esperar (ms) antes de dar o alvo por ausente e oferecer "Continuar". */
  esperaMs?: number;
  rotuloContinuar?: string;
  /** Só sem alvo: balão no TOPO, retrato pequeno e véu leve, para a folha aberta embaixo continuar à vista. */
  noTopo?: boolean;
}

interface Caixa { top: number; left: number; width: number; height: number }

function acharAlvo(alvo: CoachAlvo | undefined): HTMLElement | null {
  if (!alvo || typeof document === 'undefined') return null;
  if (typeof alvo === 'string' || Array.isArray(alvo)) {
    for (const sel of ([] as string[]).concat(alvo as string | string[])) {
      const el = document.querySelector<HTMLElement>(sel);
      if (el && !el.closest('[hidden]')) return el;
    }
    return null;
  }
  return (alvo as RefObject<HTMLElement | null>).current;
}

const mesma = (a: Caixa | null, b: Caixa) =>
  !!a && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;

const FOLGA = 6;
const LUVA = 56;

/**
 * COACH MARK: véu escuro + mãozinha de luva branca no alvo + fala do NPC. GENÉRICO e sem memória: NÃO grava nada
 * (quem usa decide o "visto"). Nunca trava: "Pular" (e Esc) sempre à mão, e alvo que não aparece vira "Continuar".
 * `data-dialog-top`: um modal aberto por baixo (`useDialogA11y`) não pode inertizar o tutorial.
 * Não prende o foco: a pessoa precisa alcançar o alvo; o foco vai para ele (ou para o botão do balão).
 */
export function CoachMark({
  alvo, npc, falas, language, onPular, onAvancar, avancou = false, continuar, bloqueia = true, esperaMs = 2500, rotuloContinuar, noTopo = false,
}: CoachMarkProps) {
  setTxLanguage(language); // tx() dos rótulos segue a prop (D-41: 'Skip' em inglês no fluxo PT)
  const isPt = language === 'pt-BR';
  const [i, setI] = useState(0);
  const [caixa, setCaixa] = useState<Caixa | null>(null);
  const [desistiu, setDesistiu] = useState(false);
  const alvoRef = useRef(alvo);
  alvoRef.current = alvo;
  const focado = useRef<HTMLElement | null>(null);
  const acaoRef = useRef<HTMLButtonElement | null>(null);
  const chave = typeof alvo === 'string' ? alvo : Array.isArray(alvo) ? alvo.join('|') : alvo ? 'ref' : '';
  const ultima = i >= falas.length - 1;

  useEffect(() => {
    if (!chave) { setCaixa(null); return; }
    const medir = () => {
      const el = acharAlvo(alvoRef.current);
      if (!el) { focado.current = null; setCaixa(null); return; }
      let r = el.getBoundingClientRect();
      if (el !== focado.current) {
        focado.current = el;
        if (r.height > 0 && (r.top < 0 || r.bottom > window.innerHeight)) {
          el.scrollIntoView?.({ block: 'center' });
          r = el.getBoundingClientRect();
        }
        el.focus?.({ preventScroll: true });
      }
      const nova = { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height) };
      setCaixa(prev => (mesma(prev, nova) ? prev : nova));
    };
    medir();
    const t = window.setInterval(medir, 150);
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', medir, true);
    return () => { window.clearInterval(t); window.removeEventListener('resize', medir); window.removeEventListener('scroll', medir, true); };
  }, [chave]);

  // Alvo ausente por `esperaMs`: o passo oferece "Continuar" (nunca trava).
  const semAlvo = !!chave && !caixa;
  useEffect(() => {
    if (!semAlvo) { setDesistiu(false); return; }
    const t = window.setTimeout(() => setDesistiu(true), esperaMs);
    return () => window.clearTimeout(t);
  }, [semAlvo, esperaMs]);

  const avancado = useRef(false);
  const avancar = () => {
    if (avancado.current) return;
    avancado.current = true;
    onAvancar();
  };
  useEffect(() => { if (avancou) avancar(); });

  // Esc = pular. Captura na `window`: vem antes do diálogo que estiver por baixo, que não fecha junto.
  const pularRef = useRef(onPular);
  pularRef.current = onPular;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      pularRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const podeContinuar = ultima && (continuar ?? (!chave || desistiu));
  const mostraAcao = !ultima || podeContinuar;
  const temCaixa = !!caixa;
  useEffect(() => { if (!temCaixa && mostraAcao) acaoRef.current?.focus({ preventScroll: true }); }, [i, mostraAcao, temCaixa]);

  if (typeof document === 'undefined') return null;

  const vh = window.innerHeight || 812;
  const vw = window.innerWidth || 375;
  const furo = caixa && {
    top: caixa.top - FOLGA, left: caixa.left - FOLGA, width: caixa.width + FOLGA * 2, height: caixa.height + FOLGA * 2,
  };
  const alvoEmbaixo = !!caixa && caixa.top + caixa.height / 2 > vh / 2;
  const luva: CSSProperties | null = caixa ? {
    left: Math.min(Math.max(caixa.left + caixa.width / 2 - LUVA / 2, 4), vw - LUVA - 4),
    top: alvoEmbaixo ? caixa.top - LUVA - FOLGA : caixa.top + caixa.height + FOLGA,
  } : null;
  const paineis: CSSProperties[] = furo ? [
    { top: 0, left: 0, right: 0, height: Math.max(furo.top, 0) },
    { top: furo.top + furo.height, left: 0, right: 0, bottom: 0 },
    { top: furo.top, left: 0, width: Math.max(furo.left, 0), height: furo.height },
    { top: furo.top, left: furo.left + furo.width, right: 0, height: furo.height },
  ] : [{ inset: 0 }];
  // Sem alvo na tela o véu só segura o toque quando há botão para sair dele; esperando o alvo, deixa passar.
  const segura = caixa ? bloqueia : !chave || podeContinuar;

  return createPortal(
    <div className="sm2-coach" data-coach-mark data-dialog-top data-bloqueia={segura ? 'true' : 'false'}>
      {paineis.map((p, n) => <div key={n} className="sm2-coach__veu" data-coach-veu data-leve={noTopo || undefined} style={p} />)}
      {furo && <div className="sm2-coach__furo" aria-hidden="true" style={furo} />}
      {luva && (
        <div className="sm2-coach__luva" data-coach-luva data-direcao={alvoEmbaixo ? 'baixo' : 'cima'} aria-hidden="true" style={luva}>
          <LuvaApontando arrastando={!bloqueia} />
        </div>
      )}
      <div
        className="sm2-coach__balao"
        data-coach-balao
        data-posicao={alvoEmbaixo || noTopo ? 'topo' : 'base'}
        role="dialog"
        aria-modal="false"
        aria-label={npc.speaker}
      >
        <img className="sm2-coach__npc" data-sem-alvo={(!chave && !noTopo) || undefined} src={npc.art} alt="" aria-hidden="true" draggable={false} />
        <div className="sm2-coach__fala" aria-live="polite">
          <b className="sm2-coach__nome">{npc.speaker}</b>
          <p data-coach-texto>{falas[Math.min(i, falas.length - 1)]}</p>
        </div>
        <div className="sm2-coach__botoes">
          <button type="button" data-coach-pular onClick={onPular} style={sm2Button('quiet', false, 'sm')}>
            {tx('Pular', 'Skip')}
          </button>
          {mostraAcao && (
            <button
              type="button"
              ref={acaoRef}
              data-coach-continuar
              onClick={() => (ultima ? avancar() : setI(n => n + 1))}
              style={sm2Button('primary', false, 'sm')}
            >
              {ultima ? (rotuloContinuar ?? tx('Continuar', 'Continue')) : tx('Próximo', 'Next')}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
