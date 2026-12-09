/** Forma segura da agenda do dia (espelho de src/utils/agendaSave.ts › normalizeAgenda; dado SENSÍVEL, como o Caderno). */
export const AGENDA_MAX_ITEMS = 100;
export const AGENDA_MAX_SKIPS = 200;
export const AGENDA_MAX_NAME = 80;
export const AGENDA_MAX_DONE = 200;
const DAY_END = 1440;
/** Espelho de LIFE_AREAS (src/types/categories.ts); há teste de paridade. */
export const AGENDA_CATEGORIES = ['sono', 'corpo', 'mente', 'foco', 'aprendizado', 'relacoes', 'casa', 'financas', 'proposito', 'criatividade'];
const ID_RE = /^[a-z0-9-]{1,40}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (v) => typeof v === 'string' && DAY_RE.test(v);
const isMin = (v) => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= DAY_END;

export function normalizeAgenda(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const items = [];
  const vistos = new Set();
  for (const e of Array.isArray(r.items) ? r.items : []) {
    if (items.length >= AGENDA_MAX_ITEMS) break;
    const o = e ?? {};
    if (typeof o.id !== 'string' || !ID_RE.test(o.id) || vistos.has(o.id)) continue;
    const name = typeof o.name === 'string' ? o.name.trim().slice(0, AGENDA_MAX_NAME) : '';
    if (!name || !isMin(o.start) || !isMin(o.end) || o.end <= o.start) continue;
    const category = AGENDA_CATEGORIES.includes(o.category) ? o.category : 'proposito';
    if (o.repeat === 'once') {
      if (!isDay(o.day)) continue;
      vistos.add(o.id);
      items.push({ id: o.id, name, category, start: o.start, end: o.end, repeat: 'once', day: o.day });
    } else if (Array.isArray(o.repeat)) {
      const days = [...new Set(o.repeat.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
      if (!days.length) continue;
      vistos.add(o.id);
      items.push({ id: o.id, name, category, start: o.start, end: o.end, repeat: days });
    }
  }
  return { items, skips: diasDeItem(r.skips, vistos).slice(-AGENDA_MAX_SKIPS), done: diasDeItem(r.done, vistos).slice(-AGENDA_MAX_DONE) };
}

function diasDeItem(raw, vistos) {
  const out = [];
  const chaves = new Set();
  for (const s of Array.isArray(raw) ? raw : []) {
    const o = s ?? {};
    if (typeof o.id !== 'string' || !vistos.has(o.id) || !isDay(o.day) || chaves.has(`${o.id}|${o.day}`)) continue;
    chaves.add(`${o.id}|${o.day}`);
    out.push({ id: o.id, day: o.day });
  }
  return out;
}
