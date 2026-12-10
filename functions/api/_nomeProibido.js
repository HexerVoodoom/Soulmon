// Regra do dono (09/12/2026): nenhum nome criado por nós (Soulmon, NPC, inimigo, bot) contém "bru" nem soa igual.
// Fonte única, usada pelo gerador (motor.ts), pelo motor de simulados e pelos testes. Não se aplica a nome digitado por jogador.
const PROIBIDO = /bru|bhru|brhu|broo|brew|bryu/gi;
const normalizar = (nome) => String(nome).normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');

export const temNomeProibido = (nome) => normalizar(nome).search(PROIBIDO) >= 0;
/** Para nome GERADO (ASCII): troca o trecho proibido por "bri", mantendo a caixa da inicial. */
export const semNomeProibido = (nome) => nome.replace(PROIBIDO, (m) => `${m[0]}ri`);
