import type { LugarId } from './lugares';

/** Os panoramas dos lugares (só as URLs). Importado apenas pelo chunk da visita: nada disto entra na abertura do app. */
const CENAS = import.meta.glob<string>('../assets/lugares/visita-*.webp', { eager: true, import: 'default' });
export const cenaDoLugar = (id: LugarId): string | undefined => CENAS[`../assets/lugares/visita-${id}.webp`];
