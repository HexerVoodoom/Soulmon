/**
 * PACOTE MENSAL DA ASSINATURA (dono, 01/12/2026): por mês de assinatura ativa, 1 Golden Glitchtama, 2 Corações e 2
 * recargas de energia. Quem decide é o servidor: um pacote a cada 30 dias, contado em `ent.memberPack` (reassinar ou
 * trocar de plano não adianta o próximo). `n` é também a contagem de meses para o programa de fidelidade.
 * Corações e recargas moram no save (mesmo limite dos outros itens); o Golden é conferido no `save.js`.
 * @module
 */
import { readEntitlement, writeEntitlement, comTravaDoEnt, isMemberActive } from './_entitlements.js';

export const MEMBER_PACK_PERIOD_MS = 30 * 86400000;

/**
 * Idempotente: dentro do mesmo período devolve o MESMO `n` (o app só entrega o que o save ainda não marcou).
 * @returns {Promise<{ ok: true, n: number, nextAt: number, replay: boolean } | { ok: false, reason: 'not-member' | 'spent' }>}
 */
export async function claimMemberPack(env, saveId, now = Date.now(), betaFull = false) {
  return comTravaDoEnt(env, saveId, async () => {
    const ent = await readEntitlement(env, saveId);
    // Beta tester (`_betaFull.js`) é membro vitalício sem cadeia de assinatura no `ent`.
    if (!betaFull && !isMemberActive(ent, now)) return { ok: false, reason: 'not-member' };
    const n = Number(ent.memberPack?.n) || 0;
    const at = Number(ent.memberPack?.at) || 0;
    if (n > 0 && now - at < MEMBER_PACK_PERIOD_MS) {
      // Conta excluída e recriada no mesmo período: o save novo não tem a marca, então não se reentrega.
      if (ent.memberPack.gasto) return { ok: false, reason: 'spent' };
      return { ok: true, n, nextAt: at + MEMBER_PACK_PERIOD_MS, replay: true };
    }
    ent.memberPack = { n: n + 1, at: now };
    await writeEntitlement(env, saveId, ent);
    return { ok: true, n: n + 1, nextAt: now + MEMBER_PACK_PERIOD_MS, replay: false };
  });
}

/** Quantos Golden o servidor já concedeu a esta conta: a compensação do bebê genérico + um por pacote mensal + o de 5 indicações (D-72). */
export function goldenConcedidos(ent) {
  return (ent?.bbDourado === true ? 1 : 0) + (Number(ent?.memberPack?.n) || 0) + (ent?.indicacaoGolden === 1 ? 1 : 0);
}
