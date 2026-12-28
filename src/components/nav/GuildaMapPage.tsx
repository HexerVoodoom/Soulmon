import { useEffect, useState } from 'react';
import type { Language } from '../../utils/i18n';
import { MAPA_PALCO_STYLE, type LotBounds } from '../../utils/areaLotGeometry';
import { useBackLayer } from '../../utils/backStack';
import type { MercMissionState, MercOrdem } from '../../utils/mercMissionSave';
import { MercGuildSheet } from '../MercGuildSheet';
import { LockNotice } from '../ui/LockBadge';
import { ModalSheet, sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { useBlockedAction } from '../ui/BlockedActionModal';
import { GLITCHTAMA_TESTE_ON, GLITCHTAMA_TESTE_PRECO_BITS, GLITCHTAMA_TESTE_COMPRAS_POR_DIA, type GlitchtamaBuyRefusal } from '../../utils/glitchtamaTeste';
import { arteOnboarding } from '../onboarding/sequencia/assets';
import { Icon } from '../ui/Icon';
import bgGuilda from '../../assets/soulmon/mapa/bg-guilda.png';
import { fundoDoServidor } from '../../servidores/arteMapa';
import { tx } from '../../utils/i18n';

export type GuildaPredio = MercOrdem | 'remendados' | 'desfeitos';

/** Os cinco prédios pintados no mapa da Guilda (05/11/2026, dono), em % da imagem, com a medida de `LOT_PINTADO`. */
export const GUILDA_PREDIOS: Record<GuildaPredio, { rect: LotBounds; pt: string; en: string }> = {
  filtrador: { rect: [0, 17, 31, 40], pt: 'Filtradores', en: 'Filterers' },
  tecelao: { rect: [32, 12, 68, 33], pt: 'Tecelões', en: 'Weavers' },
  rompente: { rect: [69, 18, 100, 39], pt: 'Rompentes', en: 'Breakers' },
  remendados: { rect: [1, 51, 53, 71], pt: 'Remendados', en: 'Patched Ones' },
  desfeitos: { rect: [60, 56, 100, 81], pt: 'Desfeitos', en: 'Undone' },
};

/** As duas Ordens sem missão ainda: o toque abre só o NPC. */
const SO_NPC = {
  remendados: { retrato: 'velado-anciao.png', pt: 'O Ancião', en: 'The Elder', falaPt: 'Aqui ninguém pergunta como você chegou. Descanse um pouco.', falaEn: 'No one here asks how you arrived. Rest a while.' },
  desfeitos: { retrato: 'desfeito.png', pt: 'Um Desfeito', en: 'One of the Undone', falaPt: 'Esta torre não te chamou. Volte.', falaEn: 'This tower did not call you. Go back.' },
} as const;

/** A GUILDA DOS MERCENÁRIOS: mapa de um nível só, sem área interna; cada prédio abre direto o NPC. Fica por cima do Mapa até o jogador voltar. */
export function GuildaMapPage({ language, onClose, hoje, dayKey, bb = false, onAccept, onConfirm, glitchtama }: {
  language: Language;
  onClose: () => void;
  /** A missão de hoje (dia do jogador), ou `null`. */
  hoje: MercMissionState | null;
  dayKey: string;
  bb?: boolean;
  onAccept: (ordem: MercOrdem) => void;
  onConfirm: () => void;
  /** ⚠️ TESTE (`utils/glitchtamaTeste.ts`): o Desfeito vende o 🌀. `left` = compras que ainda cabem hoje; `bits` = saldo; `onBuy` devolve a recusa (ou nada). */
  glitchtama?: { left: number; bits: number; onBuy: () => GlitchtamaBuyRefusal | undefined };
}) {
  const isPt = language === 'pt-BR';
  const [blocked, explain] = useBlockedAction(language);
  const [comprou, setComprou] = useState(false);
  const [npc, setNpc] = useState<keyof typeof SO_NPC | null>(null);
  const [lider, setLider] = useState<MercOrdem | null>(null);
  const [aviso, setAviso] = useState(false);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(false), 5000);
    return () => clearTimeout(t);
  }, [aviso]);
  useBackLayer(true, onClose);
  const aberto = npc ? SO_NPC[npc] : null;
  return (
    <section
      data-guilda-map className="sm2-mapa-fundo"
      aria-label={tx('Guilda dos Mercenários', 'Mercenary Guild')}
      style={{ position: 'fixed', inset: 0, zIndex: 30, overflow: 'hidden', containerType: 'size', background: `url(${fundoDoServidor(bgGuilda)}) center / cover no-repeat, var(--sm2-bg)` }}
    >
      <div style={MAPA_PALCO_STYLE}>
        {(Object.keys(GUILDA_PREDIOS) as GuildaPredio[]).map(id => {
          const { rect: b, pt, en } = GUILDA_PREDIOS[id];
          return (
            <button
              key={id}
              type="button"
              data-guilda-predio={id}
              onClick={() => (id === 'remendados' || id === 'desfeitos' ? setNpc(id) : setLider(id))}
              aria-label={isPt ? pt : en}
              style={{
                position: 'absolute', left: `${b[0]}%`, top: `${b[1]}%`, width: `${b[2] - b[0]}%`, height: `${b[3] - b[1]}%`,
                background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', pointerEvents: 'auto',
              }}
            >
              <span
                style={{
                  position: 'absolute', left: '50%', bottom: 0, transform: 'translateX(-50%)', whiteSpace: 'nowrap',
                  padding: '3px 10px', borderRadius: 999, background: 'color-mix(in srgb, #06171A 82%, transparent)', border: '1px solid rgba(200, 150, 80, .75)',
                  boxShadow: '0 1px 4px rgba(0,0,0,.55)',
                  fontFamily: 'var(--sm2-font-display)', fontSize: 'var(--sm2-text-xs)', fontWeight: 800, letterSpacing: '0.06em', color: '#E9F5F2',
                }}
              >
                {isPt ? pt : en}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        data-guilda-voltar
        onClick={onClose}
        aria-label={tx('Voltar ao Mapa', 'Back to the Map')}
        style={{ position: 'absolute', left: 12, top: 'calc(12px + env(safe-area-inset-top, 0px))', width: 44, height: 44, display: 'grid', placeItems: 'center', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer' }}
      >
        <Icon name="arrow_back" size={32} tone="gold" />
      </button>
      {lider && (
        <MercGuildSheet
          ordem={lider} language={language} hoje={hoje} dayKey={dayKey} bb={bb}
          onClose={() => setLider(null)}
          onAccept={onAccept}
          onThink={() => { setLider(null); setAviso(true); }}
          onConfirm={onConfirm}
        />
      )}
      {blocked}
      {aviso && <LockNotice text={tx('Só dá para pegar uma missão por dia, de um dos três.', 'You can take only one mission a day, from one of the three.')} />}
      {npc && aberto && (
        <ModalSheet open moldura="dono" fundoVazio sobreTelas npcArt={arteOnboarding(aberto.retrato)} onClose={() => setNpc(null)} language={language} maxWidth={440} title={isPt ? aberto.pt : aberto.en}>
          <div data-guilda-npc={npc} className="sm2-nova-corpo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <p style={{ ...sm2Text, margin: 0, textAlign: 'center' }}>{isPt ? aberto.falaPt : aberto.falaEn}</p>
            {npc === 'desfeitos' && GLITCHTAMA_TESTE_ON && glitchtama && (
              <>
                <p style={{ ...sm2Text, margin: 0, textAlign: 'center' }} data-glitchtama-fala>
                  {tx('Mas eu tenho algo que a torre deixou cair. Um Glitchtama, por um Bit.', 'But I have something the tower dropped. A Glitchtama, for one Bit.')}
                </p>
                <button
                  type="button"
                  data-glitchtama-comprar
                  onClick={() => {
                    const r = glitchtama.onBuy();
                    if (!r) { setComprou(true); return; }
                    setComprou(false);
                    if (r === 'bits') {
                      explain({ kind: 'recursos', faltam: [{ namePt: 'Bits', nameEn: 'Bits', have: glitchtama.bits, need: GLITCHTAMA_TESTE_PRECO_BITS }] });
                    } else {
                      explain({
                        kind: 'limite',
                        textoPt: `O Desfeito só vende ${GLITCHTAMA_TESTE_COMPRAS_POR_DIA} Glitchtama por dia. Volte amanhã.`,
                        textoEn: `The Undone sells only ${GLITCHTAMA_TESTE_COMPRAS_POR_DIA} Glitchtama a day. Come back tomorrow.`,
                      });
                    }
                  }}
                  style={{ ...sm2Button('primary', false), width: 'auto', minWidth: 220 }}
                >
                  {isPt ? `Comprar Glitchtama · ${GLITCHTAMA_TESTE_PRECO_BITS} Bit` : `Buy Glitchtama · ${GLITCHTAMA_TESTE_PRECO_BITS} Bit`}
                </button>
                <p style={{ ...sm2Hint, margin: 0 }} data-glitchtama-restam>
                  {isPt ? `restam ${glitchtama.left} hoje` : `${glitchtama.left} left today`}
                  {comprou ? (tx(' · na mochila (Especiais)', ' · in your bag (Specials)')) : ''}
                </p>
              </>
            )}
          </div>
        </ModalSheet>
      )}
    </section>
  );
}
