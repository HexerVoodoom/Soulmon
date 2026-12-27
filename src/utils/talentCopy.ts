/**
 * Os TEXTOS da árvore de talentos (EN e PT-BR). Separados de `talents.ts` de propósito: só a `TalentTree` (carregada `lazy`) os lê, e
 * `talents.ts` entra no chunk de entrada (orçamento de bytes). Neutro (`copy.semFomo`). "Vínculo", nunca "nível".
 * Os números nunca são escritos à mão: saem de `perRank × grau` (`talentAmount`), a mesma conta que o jogo consome.
 */
import { TALENT_BY_ID, essenceEvery, type TalentKind } from './talents';
import { ESSENCE_AWAY_DAILY_CAP } from './essences';
import { pick, tx } from './i18n';

export interface TalentCopy { readonly namePt: string; readonly nameEn: string; readonly descPt: string; readonly descEn: string }

export const TALENT_COPY: Readonly<Record<string, TalentCopy>> = {
  'com-ataque': { namePt: 'Ataque', nameEn: 'Attack', descPt: 'O seu Soulmon bate mais forte no Duelo, no Torneio, na Fenda, na Arena e no Pesadelo.', descEn: 'Your Soulmon hits harder in the Duel, Tournament, Endless Rift, Arena and Nightmare.' },
  'com-defesa': { namePt: 'Defesa', nameEn: 'Defense', descPt: 'O seu Soulmon recebe menos dano no Duelo, no Torneio e na Fenda. Na Arena e no Pesadelo entra no bônus único de combate.', descEn: 'Your Soulmon takes less damage in the Duel, Tournament and Endless Rift. In the Arena and Nightmare it joins the single combat bonus.' },
  'com-veloc': { namePt: 'Velocidade', nameEn: 'Speed', descPt: 'Os golpes saem mais cedo no Duelo, no Torneio e na Fenda. Na Arena e no Pesadelo entra no bônus único de combate.', descEn: 'Blows land sooner in the Duel, Tournament and Endless Rift. In the Arena and Nightmare it joins the single combat bonus.' },
  'com-energia': { namePt: 'Energia inicial no Duelo', nameEn: 'Duel starting energy', descPt: 'A luta do Duelo e do Torneio já começa com parte da energia do especial (de 100). O especial continua o mesmo.', descEn: 'Duel and Tournament fights start with part of the special energy (out of 100). The special stays the same.' },
  'com-cura': { namePt: 'Cura entre camadas', nameEn: 'Healing between layers', descPt: 'O seu Soulmon recupera mais HP ao passar de camada na Fenda.', descEn: 'Your Soulmon recovers more HP when it clears a layer of the Endless Rift.' },
  'com-resist': { namePt: 'Resistência a dano contínuo', nameEn: 'Damage-over-time resistance', descPt: 'Queimadura, veneno e outros danos contínuos machucam menos no Duelo e no Torneio.', descEn: 'Burn, poison and other damage over time hurt less in the Duel and Tournament.' },
  'com-escudo': { namePt: 'Escudo na 1ª luta', nameEn: 'First-fight shield', descPt: 'A primeira luta de cada camada da Fenda começa com um escudo leve.', descEn: 'The first fight of each Endless Rift layer starts with a light shield.' },

  'tar-xp': { namePt: 'XP por tarefa', nameEn: 'Task XP', descPt: 'Concluir tarefa ou hábito dá mais XP de Vínculo. Os passos da tarefa rendem o mesmo de antes.', descEn: 'Finishing a task or habit gives more Bond XP. Task steps pay the same as before.' },
  'tar-bits': { namePt: 'Bits do dia completo', nameEn: 'Complete-day Bits', descPt: 'Fechar o dia completo rende mais Bits.', descEn: 'Finishing a complete day pays more Bits.' },
  'tar-presente': { namePt: 'Presente para amigos', nameEn: 'Friend gifts', descPt: 'O presente que você manda chega maior para o amigo. Não custa nada a mais para você.', descEn: 'The gift you send arrives bigger for your friend. It costs you nothing extra.' },
  'tar-energia': { namePt: 'Energia volta mais rápido', nameEn: 'Faster energy', descPt: 'A energia do seu Soulmon se recupera mais rápido, acordado ou dormindo.', descEn: 'Your Soulmon recovers energy faster, awake or asleep.' },
  'tar-seiva': { namePt: 'Seiva do clã', nameEn: 'Clan sap', descPt: 'Cada missão do clã que você conclui rende mais Seiva para a Casa.', descEn: 'Each clan mission you finish gives more sap to the House.' },
  'tar-honra': { namePt: 'Honra na derrota', nameEn: 'Honor on loss', descPt: 'Perder uma partida do Torneio também rende mais Honra.', descEn: 'Losing a Tournament match also pays more Honor.' },
  'tar-dia': { namePt: 'XP do dia completo', nameEn: 'Complete-day XP', descPt: 'Fechar o dia completo dá mais XP de Vínculo.', descEn: 'Finishing a complete day gives more Bond XP.' },

  'sor-desconto': { namePt: 'Desconto em Bits', nameEn: 'Bits discount', descPt: 'Preços menores em Bits na loja, no restaurante, nas molduras e nos visuais da Home. Não vale na forja nem na Feira.', descEn: 'Lower Bits prices in the shop, restaurant, frames and Home looks. It does not apply to the forge or the Fair.' },
  'sor-coracao': { namePt: 'Achar corações', nameEn: 'Heart finder', descPt: 'Mais chance de um inimigo da Fenda deixar um coração. O limite por dia não muda.', descEn: 'A better chance for an Endless Rift foe to leave a heart. The daily limit does not change.' },
  'sor-essencia': { namePt: 'Essência extra', nameEn: 'Bonus essence', descPt: 'De tempos em tempos um inimigo da Fenda deixa uma essência a mais, e a descida automática junta mais essências por dia.', descEn: 'Every few foes in the Endless Rift one leaves an extra essence, and automatic runs can collect more essences a day.' },
  'sor-chefe': { namePt: 'Chefe raro no Elemental Fusion', nameEn: 'Rare Fusion boss', descPt: 'Mais chance de o chefe raro aparecer numa partida do Elemental Fusion.', descEn: 'A better chance for the rare boss to show up in an Elemental Fusion match.' },
  'sor-material': { namePt: 'Material extra', nameEn: 'Bonus material', descPt: 'As primeiras missões diárias que você resgata no dia rendem 1 material a mais.', descEn: 'The first daily missions you claim each day give 1 more material.' },
  'sor-teto': { namePt: 'Teto de Bits da Fenda e Arena', nameEn: 'Rift and Arena Bits cap', descPt: 'Você pode juntar mais Bits por dia na Fenda e na Arena. O que cada luta paga não muda.', descEn: 'You can collect more Bits a day in the Endless Rift and Arena. What each fight pays does not change.' },
  'sor-tesouro': { namePt: 'Mais corações por dia', nameEn: 'More hearts per day', descPt: 'A Fenda pode dar mais corações no mesmo dia.', descEn: 'The Endless Rift can give more hearts on the same day.' },
};

export const talentName = (id: string): string => (TALENT_COPY[id] ? pick(TALENT_COPY[id], 'name') : id);
export const talentDesc = (id: string): string => (TALENT_COPY[id] ? pick(TALENT_COPY[id], 'desc') : '');

const PCT: ReadonlySet<TalentKind> = new Set(['atk', 'def', 'spd', 'healBoost', 'dotResist', 'startShield', 'taskXp', 'energyRegen', 'bitsDiscount', 'heartChance', 'bossChance']);
export const pctText = (f: number): string => `${(f * 100).toFixed(1).replace(/\.0$/, '').replace('.', tx(',', '.'))}%`;

/** O valor de um talento em palavras ("+15 Bits no dia completo"). É o mesmo texto no modal do nó e no resumo da árvore. */
export function talentAmount(kind: TalentKind, value: number): string {
  if (kind === 'essence') {
    return tx('1 essência extra a cada {n} inimigos, até {m} por dia no automático', '1 bonus essence every {n} foes, up to {m} a day on automatic runs')
      .replace('{n}', String(essenceEvery(value))).replace('{m}', String(ESSENCE_AWAY_DAILY_CAP + 4 * value));
  }
  const t: Record<Exclude<TalentKind, 'essence'>, string> = {
    atk: tx('+{n} de dano', '+{n} damage'),
    def: tx('+{n} de defesa', '+{n} defense'),
    spd: tx('+{n} de ritmo', '+{n} rhythm'),
    startEnergy: tx('+{n} de energia na largada do Duelo', '+{n} energy at the start of the Duel'),
    healBoost: tx('+{n} do HP máximo na cura entre camadas', '+{n} of max HP healed between layers'),
    dotResist: tx('{n} menos dano contínuo', '{n} less damage over time'),
    startShield: tx('escudo de {n} do HP na 1ª luta da camada', 'shield worth {n} of HP in the first fight of a layer'),
    taskXp: tx('+{n} de XP de Vínculo por tarefa e hábito', '+{n} Bond XP from tasks and habits'),
    dayBits: tx('+{n} Bits no dia completo', '+{n} Bits on a complete day'),
    giftBits: tx('+{n} Bits no presente do amigo', '+{n} Bits in the gift your friend gets'),
    energyRegen: tx('+{n} de energia recuperada por hora', '+{n} energy recovered per hour'),
    clanSap: tx('+{n} de Seiva por missão do clã', '+{n} sap per clan mission'),
    honorLoss: tx('+{n} de Honra na derrota do Torneio', '+{n} Honor on a Tournament loss'),
    dayXp: tx('+{n} de XP de Vínculo no dia completo', '+{n} Bond XP on a complete day'),
    bitsDiscount: tx('{n} de desconto em Bits', '{n} off Bits prices'),
    heartChance: tx('+{n} de chance de coração por inimigo', '+{n} heart chance per foe'),
    bossChance: tx('+{n} de chance de chefe raro', '+{n} rare boss chance'),
    dailyMaterial: tx('+1 material em {n} das missões diárias do dia', '+1 material on {n} of the daily missions each day'),
    riftBitsCap: tx('+{n} no teto diário de Bits da Fenda e da Arena', '+{n} to the daily Bits cap of the Endless Rift and Arena'),
    heartCap: tx('+{n} coração por dia na Fenda', '+{n} heart a day in the Endless Rift'),
  };
  return t[kind].replace('{n}', PCT.has(kind) ? pctText(value) : String(value));
}

/** A linha "Agora / No grau máximo" do modal do nó. `null` = nó que não existe. */
export function talentEffectLine(id: string, rank: number): string | null {
  const node = TALENT_BY_ID.get(id);
  if (!node) return null;
  const now = rank > 0 ? talentAmount(node.kind, node.perRank * rank) : tx('nada ainda', 'nothing yet');
  return tx('Agora: {a}. No grau máximo: {b}.', 'Now: {a}. At top rank: {b}.').replace('{a}', now).replace('{b}', talentAmount(node.kind, node.perRank * node.maxRank));
}
