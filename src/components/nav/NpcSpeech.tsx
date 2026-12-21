import { useEffect, useState } from 'react';
import { TypewriterText } from '../ui/TypewriterText';
import { readJson, writeJson } from '../../utils/safeStorage';
import { STORAGE_KEYS } from '../../utils/storageKeys';

/** J2 (rodada 7): a digitação é só da PRIMEIRA vez que aquele NPC fala neste aparelho. */
export function npcJaFalou(speakerKey: string | undefined): boolean {
  if (!speakerKey) return false;
  const lista = readJson<unknown>(STORAGE_KEYS.NPC_FALA_VISTA, []);
  return Array.isArray(lista) && lista.includes(speakerKey);
}

function marcaNpcFalou(speakerKey: string): void {
  const lista = readJson<unknown>(STORAGE_KEYS.NPC_FALA_VISTA, []);
  const atual = Array.isArray(lista) ? lista.filter((x): x is string => typeof x === 'string') : [];
  if (atual.includes(speakerKey)) return;
  writeJson(STORAGE_KEYS.NPC_FALA_VISTA, [...atual, speakerKey].slice(-64), { silent: true });
}

/**
 * O BALÃO DE FALA DO NPC da folha do lote (I1, 02/10/2026): nome + fala que
 * surge letra a letra (`TypewriterText`). Mora aqui, e não dentro do
 * `AreaSheet`, para o estado "ainda falando" não brigar com os hooks da folha
 * (ela retorna `null` fechada) — o balão monta de novo a cada abertura, então
 * a fala é dita UMA vez por abertura e nunca bloqueia o resto da folha.
 *
 * Enquanto fala, o balão aceita toque (completa a fala na hora, sem fechar a
 * folha); terminada a fala ele volta a ser transparente ao toque, como antes
 * (a zona do NPC é `pointer-events: none` — toque ali fecha pelo backdrop).
 */
/** A fala é dita UMA vez por texto: trocar `line` (idioma, outro lote) recomeça limpo — `done`/`skip` do texto antigo não valem para o novo. */
export function NpcSpeech(p: { name: string; line: string; /** `area:lote` — sem ele a fala sempre digita (uso fora das folhas). */ speakerKey?: string; /** Dois bustos na zona (Restaurante): o balão tem largura própria, senão os chefs o empurram para fora da tela. */ estreito?: boolean }) {
  return <NpcSpeechInner key={`${p.name}|${p.line}`} {...p} />;
}

function NpcSpeechInner({ name, line, speakerKey, estreito }: { name: string; line: string; speakerKey?: string; estreito?: boolean }) {
  const [done, setDone] = useState(false);
  // Lido UMA vez, na montagem: marcar "visto" não pode encurtar a fala que está sendo dita agora.
  const [skip, setSkip] = useState(() => npcJaFalou(speakerKey));
  useEffect(() => { if (speakerKey) marcaNpcFalou(speakerKey); }, [speakerKey]);
  return (
    <p
      data-area-sheet-npc-line
      onClick={done ? undefined : e => { e.stopPropagation(); setSkip(true); }}
      style={{
        flex: estreito ? '0 0 44%' : 1, minWidth: 0, position: 'relative', zIndex: 1,
        margin: '0 0 8px',
        padding: '10px 12px',
        background: 'var(--sm2-balao-fundo, rgba(15,42,41,.96))',
        border: '2px solid var(--sm2-gold-fill)',
        borderRadius: '14px 14px 14px 2px',
        font: '500 13px/1.35 var(--sm2-font-text)',
        color: 'var(--sm2-balao-ink, #E9F5F2)',
        boxShadow: '0 6px 14px rgba(0,0,0,.45)',
        pointerEvents: done ? 'none' : 'auto',
      }}
    >
      <b style={{ display: 'block', marginBottom: 4, fontSize: 12, letterSpacing: '0.06em', color: 'var(--sm2-balao-nome, var(--sm2-gold-ink))' }}>
        {name}
      </b>
      <TypewriterText key={line} text={line} instant={skip} onDone={() => setDone(true)} />
    </p>
  );
}
