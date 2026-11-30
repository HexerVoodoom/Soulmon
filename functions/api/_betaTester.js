// BETA TESTER (carta de pré-lançamento, dono, 29/11/2026): ids dos cosméticos e a ELEGIBILIDADE, decididos só no servidor.
// Elegível = conta com login usada antes de 01/12/2026 00:00 BRT. Quem lê a própria caixa antes disso está usando o beta agora;
// depois, vale só o que o SERVIDOR gravou antes do corte: metadata do cloud save (`f` = 1ª gravação, `t` = última) ou as datas do
// perfil (`createdAt`/`lastLoginAt`). Nada que venha do corpo do save conta.
// Os ids são definitivos: a arte é trocada nos arquivos (REGISTRO, seção "Carta de pré-lançamento"), sem mudar código.
import { getProfile } from './_profile.js';

/** 01/12/2026 00:00 BRT. */
export const CORTE_DA_CONTA = Date.UTC(2026, 11, 1, 3, 0);
/** Skin do widget V-Pet (id do manifesto `public/widget-frames/`; forma aceita pelo Android: `^[a-z][a-z0-9_]{1,31}$`). */
export const BETA_WIDGET_FRAME = 'beta_tester';
/** Moldura de avatar (`src/assets/soulmon/molduras/<id>.png`). */
export const BETA_AVATAR_FRAME = 'beta-tester-moldura';

const antesDoCorte = (v) => typeof v === 'number' && v > 0 && v < CORTE_DA_CONTA;

/** A conta existia/foi usada antes do corte? Quem chama já provou o dono (token). Falha de leitura propaga. */
export async function contaDoBeta(env, kv, saveId, now = Date.now()) {
  if (now < CORTE_DA_CONTA) return true;
  const save = await kv.getWithMetadata?.(saveId);
  if (save?.value && (antesDoCorte(save.metadata?.f) || antesDoCorte(save.metadata?.t))) return true;
  const p = await getProfile(env, saveId);
  return antesDoCorte(p?.createdAt) || antesDoCorte(p?.lastLoginAt);
}
