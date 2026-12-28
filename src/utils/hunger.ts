// 🍽️ FOME E REGENERAÇÃO DE ENERGIA (pedido do dono, beta-2 itens 3.4 e 3.5 — REGISTRO §40).
//
// DONO ÚNICO da fome, da velocidade de regeneração e do relógio da energia. Funções PURAS: `now` (epoch ms) sempre por
// parâmetro, sem React, sem localStorage, sem `Date.now()` escondido. Importa só `types/progression` (folha) para o teto.
//
// ## O modelo (uma frase por peça)
//  · A FOME é um nível 0..`HUNGER_MAX` que DESCE com o tempo (por TIMESTAMP, nunca por tick, inclusive com o app fechado) e
//    SOBE só COMENDO. Comer NÃO dá energia: dá fome.
//  · A fome decide a VELOCIDADE com que a ENERGIA regenera: bem alimentado = 100%, mediano = `REGEN_FAIR_PCT`, faminto = 0
//    (a regeneração PARA — nada mais acontece com o bicho: fome NÃO tira coração, NÃO tira Bits, NÃO bloqueia nada além da
//    própria regeneração; o REGISTRO §28 recusou "fome como cobrança" e isto continua valendo).
//  · A energia regenera 1 unidade a cada `ENERGY_REGEN_MINUTES` a 100%. O progresso até a próxima unidade (`carry`) fica no
//    save, então fechar o app, navegar ou trocar de aparelho NÃO reinicia o relógio.
//  · O relógio é PAUSADO com a energia cheia e nasce de novo no instante em que ela deixa de estar cheia.
//
// ## Como o tempo é contado (por que não há contagem "só visual")
//  · A fome em `t` é `v − (t − at) × taxa` (clamp 0..máx) — função do registro, não de um contador de tela.
//  · A energia ganha entre dois instantes é a integral da VELOCIDADE (que depende da fome naquele instante). Como a fome só
//    desce entre duas refeições, a integral é feita por segmentos (as duas fronteiras de tier são calculadas a partir do
//    REGISTRO, nunca do instante da última leitura) — logo FATIAR o tempo não muda o total: ler a cada 20 s ou uma vez só
//    depois de 8 h dá o mesmo resultado (teste).
//  · O progresso é guardado em "ponto-ms" (velocidade em % × milissegundos, inteiro): sem float a derivar entre leituras.
//  · O timer da tela (`msToNextEnergy`) projeta a MESMA integral para a frente, incluindo a queda de tier que vai acontecer
//    por conta da fome descendo: o número que a pessoa vê é o que o motor vai fazer, e muda quando a velocidade muda.
//
// ## Onde a energia é GASTA ou GANHA fora da regeneração
//  Todo caminho (camada da masmorra, brincar, Level Up, pesadelo, virada do dia) passa por `setEnergy`, que primeiro acerta a
//  regeneração até `now` e depois reposiciona o relógio. Assim a regeneração nunca é contada em dobro nem perdida.
import { getMaxEnergyForStage } from '../types/progression';
import { BUFF_ENERGIA_PCT, clanBuffWindow } from './guildBuffs';
import { CRICKET_REGEN_PCT } from './dayMarks';
import { talentOf, type TalentState } from './talents';

// ── constantes (defaults propostos; o dono decide — REGISTRO §40) ─────────────────────────────────────────────────────

/** Fome cheia. */
export const HUNGER_MAX = 100;
/** Horas para a fome ir de CHEIA a ZERO, com o app aberto ou fechado. */
export const HUNGER_FULL_TO_EMPTY_HOURS = 14;
/** Fome devolvida por UMA comida comum (cada atividade concluída rende uma; 50 = 1,5 de 3 níveis, pedido do dono 03/11/2026). */
export const HUNGER_PER_FOOD = 50;
/** Fome devolvida pela comida premium ★ (era +5 de energia). */
export const HUNGER_PER_PREMIUM = 100;
/** Com a fome neste nível ou acima a comida premium é RECUSADA (o item volta para a pastinha: não queimar à toa). */
export const HUNGER_PREMIUM_REFUSE_AT = 80;
/** Fome mínima para estar BEM ALIMENTADO (regeneração a 100%). */
export const HUNGER_FED_MIN = 60;
/** Fome mínima para estar MEDIANO (abaixo disso o bicho está FAMINTO e a regeneração para). */
export const HUNGER_FAIR_MIN = 20;
/** Velocidade da regeneração por faixa, em % da velocidade cheia. */
export const REGEN_FED_PCT = 100;
export const REGEN_FAIR_PCT = 50;
export const REGEN_STARVING_PCT = 0;
/**
 * 💤 BÔNUS DE SONO (pedido do dono, REGISTRO §177): com o Soulmon DORMINDO a velocidade de regeneração é MULTIPLICADA por isto
 * (fator da fome × 1,5; prato do Restaurante incluso). Faminto continua em 0% (0 × 1,5 = 0): a regra da fome não muda.
 */
export const SLEEP_ENERGY_REGEN_BONUS = 1.5;
/** Minutos para regenerar UMA unidade de energia a 100%. */
export const ENERGY_REGEN_MINUTES = 80;
/** Unidade ANTIGA (120 min, até 26/10/2026): só o teto de sanidade do `carry` gravado — um save velho pode trazer até 2× a unidade nova. */
const LEGACY_ENERGY_REGEN_MINUTES = 120;

const MIN_MS = 60_000;
/** Energia cheia: de quanto em quanto tempo o relógio parado é re-ancorado no agora (ver `settleEnergy`). */
const FULL_REANCHOR_MS = 30 * MIN_MS;
const HOUR_MS = 3_600_000;
const FULL_TO_EMPTY_MS = HUNGER_FULL_TO_EMPTY_HOURS * HOUR_MS;
/** Fome perdida por ms. */
const DECAY_PER_MS = HUNGER_MAX / FULL_TO_EMPTY_MS;
/** Ponto-ms de UMA unidade de energia (velocidade em % × ms). */
export const UNIT_POINTS = ENERGY_REGEN_MINUTES * MIN_MS * 100;

export type HungerTier = 'fed' | 'fair' | 'starving';

/** O que fica no save: nível medido e o instante da medida. */
export interface HungerRecord { v: number; at: number }
/** O relógio da energia no save: instante até onde a regeneração já foi contada e o progresso até a próxima unidade (ponto-ms). */
export interface EnergyClock {
  at: number;
  carry: number;
  /** 💤 O Soulmon DORME desde `at`? É o estado que vale para o trecho `[at, agora)`: a regeneração offline usa o sono REGISTRADO aqui
   *  (gravado por `setSleeping` no instante em que o estado de sono troca). Ausente = acordado (saves antigos não mudam). */
  sleep?: boolean;
}

/** Relógio novo em `at` herdando o estado de sono do anterior (só grava `sleep` quando verdadeiro: save acordado fica idêntico). */
const clockAt = (prev: EnergyClock | undefined, at: number, carry: number): EnergyClock =>
  prev?.sleep ? { at, carry, sleep: true } : { at, carry };

export interface HungerState extends TalentState {
  energyPoints: number;
  evolutionStage?: string;
  hunger?: HungerRecord;
  energyClock?: EnergyClock;
  /** A descida idle em andamento (`utils/dungeonIdle.ts`): só o `since` importa aqui — ver `tickTime`. */
  dungeonAway?: { since: number } | null;
  /** 🍲 O prato do Restaurante (`utils/restaurant.ts`): só o buff `regen` importa aqui — ver `regenBoostOf`. */
  restaurant?: { buff?: { kind: string; value: number; from: number; until: number } };
  /** D-115 (`utils/markKitchen.ts`): só a janela do prato do grilo importa aqui. */
  markKitchen?: { regen?: { from: number; until: number } };
}

/** Buff de regeneração (prato do Restaurante): `pct` a MAIS de velocidade entre `from` e `until`. */
export interface RegenBoost { from: number; until: number; pct: number }

/** O buff de regeneração gravado no estado (ou `undefined`). Só a FORMA; a validade é a janela `from..until`. */
export function regenBoostOf(s: Pick<HungerState, 'restaurant'> | undefined): RegenBoost | undefined {
  const b = s?.restaurant?.buff;
  if (!b || b.kind !== 'regen' || !(b.value > 0) || !Number.isFinite(b.from) || !(b.until > b.from)) return undefined;
  return { from: b.from, until: b.until, pct: b.value };
}

/** Prato do grilo: +`CRICKET_REGEN_PCT`% dentro da janela. Soma-se ao buff do clã, sem substituir o prato de regeneração. */
export function markRegenBoostOf(s: Pick<HungerState, 'markKitchen'> | undefined): RegenBoost | undefined {
  const w = s?.markKitchen?.regen;
  return w && w.until > w.from ? { from: w.from, until: w.until, pct: CRICKET_REGEN_PCT } : undefined;
}

/** Talento `tar-energia`: vale sempre e soma ao buff do clã e ao prato do grilo. */
function talentRegenBoost(s: TalentState): RegenBoost | undefined {
  const v = talentOf(s, 'energyRegen');
  return v > 0 ? { from: -Infinity, until: Infinity, pct: Math.round(v * 100) } : undefined;
}

const fin = (n: unknown, d = 0): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);

// ── higienização (load do disco e da nuvem) ───────────────────────────────────────────────────────────────────────────

/** Lixo → `undefined` (= fome cheia, sem dívida retroativa). */
export function sanitizeHunger(raw: unknown): HungerRecord | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as { v?: unknown; at?: unknown };
  if (typeof r.v !== 'number' || typeof r.at !== 'number' || !Number.isFinite(r.v) || !Number.isFinite(r.at)) return undefined;
  return { v: Math.min(HUNGER_MAX, Math.max(0, r.v)), at: Math.max(0, Math.floor(r.at)) };
}

/** Lixo → `undefined` (= o relógio nasce na próxima leitura, sem regeneração retroativa). */
export function sanitizeEnergyClock(raw: unknown): EnergyClock | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as { at?: unknown; carry?: unknown; sleep?: unknown };
  if (typeof r.at !== 'number' || !Number.isFinite(r.at)) return undefined;
  // Tolerante: carry da unidade antiga (< 120 min) NÃO é cortado (cortar = perder progresso). `settleEnergy` converte o excedente em
  // unidades inteiras na 1ª leitura (idempotente: depois o carry fica < UNIT_POINTS). Só o lixo absurdo é limitado.
  const carry = Math.min(LEGACY_ENERGY_REGEN_MINUTES * MIN_MS * 100 - 1, Math.max(0, Math.floor(fin(r.carry, 0))));
  return r.sleep === true ? { at: Math.max(0, Math.floor(r.at)), carry, sleep: true } : { at: Math.max(0, Math.floor(r.at)), carry };
}

// ── a fome ────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** A fome em `t`. Sem registro = cheia. `t` anterior à medida (relógio que voltou) vale o nível gravado. */
export function hungerAt(rec: HungerRecord | undefined, t: number): number {
  if (!rec) return HUNGER_MAX;
  const elapsed = Math.max(0, t - rec.at);
  return Math.min(HUNGER_MAX, Math.max(0, rec.v - elapsed * DECAY_PER_MS));
}

/**
 * O instante (ms) em que a fome fica abaixo de "bem alimentado" (`HUNGER_FED_MIN`), a mesma régua de `needsAttention`; `null` sem
 * registro (fome cheia). O widget guarda o INSTANTE, e não o nível, para acertar com o app fechado sem copiar a taxa no Kotlin.
 */
export function hungryFrom(rec: HungerRecord | undefined): number | null {
  if (!rec) return null;
  return rec.v < HUNGER_FED_MIN ? rec.at : Math.ceil(rec.at + (rec.v - HUNGER_FED_MIN) / DECAY_PER_MS);
}

export function tierOf(v: number): HungerTier {
  return v >= HUNGER_FED_MIN ? 'fed' : v >= HUNGER_FAIR_MIN ? 'fair' : 'starving';
}

export function speedPct(tier: HungerTier): number {
  return tier === 'fed' ? REGEN_FED_PCT : tier === 'fair' ? REGEN_FAIR_PCT : REGEN_STARVING_PCT;
}

/**
 * O instante (ms) em que o registro passou a ser FAMINTO (fome < `HUNGER_FAIR_MIN`); `null` se não há registro (fome cheia). Sai do
 * REGISTRO (timestamp persistido), nunca de um contador de tela — é a âncora da penalidade de fome (`utils/hungerPenalty.ts`).
 * Comer troca o registro e, com ele, esta âncora: a contagem das 12 h recomeça sozinha.
 */
export function starvingSince(rec: HungerRecord | undefined): number | null {
  if (!rec) return null;
  const t = crossing(rec, HUNGER_FAIR_MIN);
  return t === -Infinity ? rec.at : t === Infinity ? null : t;
}

/**
 * OS VITAIS DO SOULMON PAGO NA CHEGADA (REGISTRO §81, dono, 15/10/2026): vida cheia (o chamador já grava `getMaxHPForStage`),
 * ENERGIA CHEIA e FOME VAZIA (nível 1/3, "faminto") — o relógio da fome conta já na chegada (`at: now`), então a regra de 12 h
 * faminto → meio coração (`hungerPenalty`) corre a partir do nascimento. Só o NASCIMENTO do Soulmon pago usa isto: o upgrade de
 * quem já jogava ("trocou de pele") e a demo (vitais cheios, `keepDemoVitalsFull`) não passam por aqui. Pura: `now` por parâmetro.
 */
export function paidArrivalVitals(now: number): { energyPoints: number; hunger: HungerRecord; energyClock: EnergyClock } {
  return {
    energyPoints: maxEnergyOf({ evolutionStage: 'rookie' }),
    hunger: { v: 0, at: now },
    energyClock: { at: now, carry: 0 },
  };
}

export const hungerTierAt = (rec: HungerRecord | undefined, t: number): HungerTier => tierOf(hungerAt(rec, t));

/** O instante (ms, inteiro) em que o registro cruza `level` descendo; `Infinity` se já está abaixo ou nunca cruza. */
function crossing(rec: HungerRecord | undefined, level: number): number {
  if (!rec) return Infinity; // sem registro a fome é cheia e não desce
  if (rec.v < level) return -Infinity; // já abaixo desde a medida
  return rec.at + Math.ceil((rec.v - level) / DECAY_PER_MS);
}

/**
 * Ponto-ms de regeneração entre `a` e `b` (a < b) com a fome do registro `rec`. As duas fronteiras (fome = FED_MIN e = FAIR_MIN)
 * saem do REGISTRO; o resultado é aditivo em intervalos adjacentes (fatiar não muda a soma).
 */
/**
 * Buff do CLÃ "Descanso rápido" (10/11/2026): +`BUFF_ENERGIA_PCT`% na velocidade, só dentro da janela do buff, MULTIPLICANDO tudo
 * (fome × prato × sono: 1,5 × 1,1 = 1,65 dormindo). `undefined` = sem buff. Quem chama passa o resultado para `regenPoints`/`msUntilPoints`.
 */
export function clanRegenBoost(): RegenBoost | undefined {
  const w = clanBuffWindow('energia');
  return w ? { from: w.desde, until: w.ate, pct: BUFF_ENERGIA_PCT } : undefined;
}

export function regenPoints(rec: HungerRecord | undefined, a: number, b: number, boost?: RegenBoost, sleeping = false, ...extras: (RegenBoost | undefined)[]): number {
  let total = regenPointsCore(rec, a, b, boost, sleeping);
  // cada extra (clã, prato do grilo, talento) soma o próprio percentual só dentro da janela dele
  for (const e of extras) {
    if (!e || !(e.pct > 0) || !(b > a)) continue;
    const x = Math.max(a, e.from), y = Math.min(b, e.until);
    if (y > x) total += Math.floor((regenPointsCore(rec, x, y, boost, sleeping) * e.pct) / 100);
  }
  return total;
}

function regenPointsCore(rec: HungerRecord | undefined, a: number, b: number, boost?: RegenBoost, sleeping = false): number {
  if (!(b > a)) return 0;
  // 💤 dormindo: MULTIPLICA a velocidade efetiva (fome × prato). Inteiro (floor): o erro é < 1 ponto-ms por trecho, sem deriva.
  if (sleeping) return Math.floor(regenPointsCore(rec, a, b, boost) * SLEEP_ENERGY_REGEN_BONUS);
  let extra = 0;
  if (boost && boost.pct > 0) {
    // o prato acelera a velocidade da faixa (100% → 125%…), só dentro da janela dele: aditivo como o resto (fatiar não muda a soma)
    const x = Math.max(a, boost.from), y = Math.min(b, boost.until);
    if (y > x) extra = Math.floor((regenPointsCore(rec, x, y) * boost.pct) / 100);
  }
  return extra + baseRegenPoints(rec, a, b);
}

function baseRegenPoints(rec: HungerRecord | undefined, a: number, b: number): number {
  const tFed = crossing(rec, HUNGER_FED_MIN);   // até aqui: bem alimentado (fome ≥ 60)
  const tFair = crossing(rec, HUNGER_FAIR_MIN); // até aqui: pelo menos mediano
  let pts = 0;
  // Antes da medida vale o nível gravado (como `hungerAt`): por isso a fronteira "já abaixo" é -Infinity e cai em `a`.
  const bounds = [a, Math.min(b, Math.max(a, tFed)), Math.min(b, Math.max(a, tFair)), b];
  const pcts = [REGEN_FED_PCT, REGEN_FAIR_PCT, REGEN_STARVING_PCT];
  for (let i = 0; i < 3; i++) pts += (bounds[i + 1] - bounds[i]) * pcts[i];
  return pts;
}

// ── a energia ─────────────────────────────────────────────────────────────────────────────────────────────────────────

export const maxEnergyOf = (s: { evolutionStage?: string }): number => getMaxEnergyForStage(s.evolutionStage ?? '');

/**
 * Acerta a regeneração até `now`. IDEMPOTENTE e sem efeito colateral: devolve a MESMA referência quando nada muda (nenhuma
 * unidade nova e o relógio já existe), então pode rodar em tick sem re-render. O `at` do relógio só avança quando uma unidade
 * é ganha — o resto do progresso é refeito por inteiro na próxima leitura (mesmo total). Energia cheia = relógio parado.
 * `materialize` grava também o progresso parcial (usado ANTES de mudar a fome ou a energia).
 */
export function settleEnergy<T extends HungerState>(prev: T, now: number, materialize = false): T {
  const max = maxEnergyOf(prev);
  const energy = Math.max(0, Math.floor(fin(prev.energyPoints, 0)));
  const clock = prev.energyClock;
  if (!clock) return { ...prev, energyClock: { at: now, carry: 0 } }; // o relógio nasce agora (sem regeneração retroativa)
  // Cheia: nada a contar. O estado só muda de tempos em tempos (re-ancora o relógio): se o MÁXIMO subir (evoluir) com o relógio velho,
  // a regeneração não pode ser contada retroativamente desde a última vez que a energia estava cheia. Quem tira a energia do máximo
  // (`setEnergy`) recomeça o relógio na hora.
  if (energy >= max) return now - clock.at >= FULL_REANCHOR_MS ? { ...prev, energyClock: clockAt(clock, now, 0) } : prev;
  if (!(now > clock.at)) return prev; // relógio que voltou não regenera nem tira
  const total = clock.carry + regenPoints(prev.hunger, clock.at, now, regenBoostOf(prev), !!clock.sleep, clanRegenBoost(), markRegenBoostOf(prev), talentRegenBoost(prev));
  const gained = Math.floor(total / UNIT_POINTS);
  // `materialize`: antes de a FOME mudar (comer) o progresso pendente tem de ser gravado com a fome de ANTES — senão o intervalo
  // passado seria reavaliado com a fome nova. Sem ele (tick) o estado fica estável e o total é o mesmo na leitura seguinte.
  if (gained <= 0) return materialize ? { ...prev, energyClock: clockAt(clock, now, total) } : prev;
  const nextEnergy = Math.min(max, energy + gained);
  if (nextEnergy >= max) return { ...prev, energyPoints: max, energyClock: clockAt(clock, now, 0) };
  // avança `at` só até onde as unidades inteiras foram contadas: o resto continua como progresso (carry) a partir de `now`
  return { ...prev, energyPoints: nextEnergy, energyClock: clockAt(clock, now, total - gained * UNIT_POINTS) };
}

/**
 * 💤 O ÚNICO ponto que registra a TROCA do estado de sono no relógio da energia (REGISTRO §177). Acerta a regeneração até `now`
 * com o estado ANTERIOR (o trecho que acabou conta como estava), e só então grava o novo: o progresso é contado POR TRECHOS
 * (dormindo × acordado) sem erro mesmo que a troca caia no meio de uma unidade. IDEMPOTENTE: mesmo estado = mesma referência.
 * Limitação (documentada, nada inventado): se o app esteve FECHADO quando o sono trocou, o aparelho só percebe a troca ao abrir —
 * o intervalo fechado conta com o estado REGISTRADO por último (não há histórico do que aconteceu com o app fechado).
 * O sono "para acordar" do 1º dia (`dayWake`) é só APRESENTAÇÃO e não conta: só o `isSleeping` real chega aqui.
 */
export function setSleeping<T extends HungerState>(prev: T, now: number, sleeping: boolean): T {
  if (!!prev.energyClock?.sleep === sleeping && prev.energyClock) return prev;
  const t = tickTime(prev, now);
  const s = settleEnergy(prev, t, true);
  const c = s.energyClock ?? { at: t, carry: 0 };
  if (!!c.sleep === sleeping) return s;
  const { sleep: _drop, ...rest } = c;
  void _drop;
  return { ...s, energyClock: sleeping ? { ...rest, sleep: true } : rest };
}

/**
 * O ÚNICO jeito de mexer na energia fora da regeneração (gasto, Level Up, pesadelo, virada). Acerta até `now`, aplica `fn` ao valor
 * já acertado (limitado a 0..máx) e reposiciona o relógio: cheia → parado; saiu de cheia → começa agora.
 */
export function setEnergy<T extends HungerState>(prev: T, now: number, fn: (current: number, max: number) => number): T {
  const s = settleEnergy(prev, now, true);
  const max = maxEnergyOf(s);
  const cur = Math.max(0, Math.floor(fin(s.energyPoints, 0)));
  const next = Math.min(max, Math.max(0, Math.floor(fin(fn(cur, max), cur))));
  if (next === cur && s.energyClock) return s;
  const clock: EnergyClock = next >= max || cur >= max
    ? clockAt(s.energyClock, now, 0) // entrou ou saiu de "cheia": o relógio recomeça agora (o estado de sono continua o mesmo)
    : (s.energyClock ?? { at: now, carry: 0 });
  return { ...s, energyPoints: next, energyClock: clock };
}

// ── comer ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Comer: acerta a energia até `now` (com a fome DE ANTES, que é a que valeu até agora) e só então sobe a fome. Nunca toca na
 * energia. Idempotência é do chamador (a comida já foi debitada do estoque).
 */
export function eat<T extends HungerState>(prev: T, now: number, amount: number): T {
  const s = settleEnergy(prev, now, true);
  const v = Math.min(HUNGER_MAX, hungerAt(s.hunger, now) + Math.max(0, fin(amount, 0)));
  return { ...s, hunger: { v, at: now } };
}

// ── a descida idle e o relógio da energia ──────────────────────────────────────────────────────────────────────────────

/**
 * O instante até onde o TICK da Home e a leitura de tela acertam a energia: o `now`, EXCETO com o Soulmon na masmorra — aí fica
 * congelado em `dungeonAway.since`. Quem acerta a energia ao longo da descida é a conta de quem ficou fora (`applyDungeonAway`), que
 * rejoga a LINHA DO TEMPO gastando camada por camada e regenerando entre elas. Se o tick creditasse a regeneração de antemão, a conta
 * veria no começo da descida uma energia que só existiria horas depois (camadas "de graça"). Congelar é ADIAR, não perder: o relógio
 * (`energyClock`) não anda, e o acerto depois da volta credita o intervalo todo, uma vez.
 */
export function tickTime(state: { dungeonAway?: { since: number } | null }, now: number): number {
  const since = state.dungeonAway?.since;
  return typeof since === 'number' && Number.isFinite(since) ? Math.min(now, since) : now;
}

/** O acerto periódico da Home (tick): `settleEnergy` até `tickTime`. Devolve a MESMA referência quando não há o que mudar. */
export function tickEnergy<T extends HungerState>(prev: T, now: number): T {
  return settleEnergy(prev, tickTime(prev, now));
}

// ── o que a tela mostra ───────────────────────────────────────────────────────────────────────────────────────────────

export type EnergyMode = 'full' | 'regen' | 'slow' | 'paused';

export interface EnergyStatus {
  energy: number;
  max: number;
  /** Fome 0..100 arredondada. */
  hunger: number;
  tier: HungerTier;
  /** Velocidade efetiva AGORA, em % (0, 50 ou 100 nos defaults; ×1,5 dormindo: 0, 75 ou 150). */
  speed: number;
  /** 💤 O relógio está contando como DORMINDO (bônus `SLEEP_ENERGY_REGEN_BONUS` já incluso em `speed` e `msToNext`). */
  sleeping: boolean;
  mode: EnergyMode;
  /** Ms até a PRÓXIMA unidade de energia, projetando a queda de tier da fome. `null` = cheia ou pausada (faminto). */
  msToNext: number | null;
  /** Ms até a fome CAIR de nível (bem alimentado → mediano → faminto), sem nova refeição. `null` = já faminto (não há nível abaixo) ou sem previsão. */
  msToHungerDrop: number | null;
}

/** Nível de fome em 3 (REGISTRO §43): bem alimentado = 3, mediano = 2, faminto = 1. */
export const hungerLevelOf = (tier: HungerTier): 1 | 2 | 3 => (tier === 'fed' ? 3 : tier === 'fair' ? 2 : 1);

/**
 * Nível MOSTRADO no indicador (Faixa E2, 18/10/2026): igual a `hungerLevelOf`, exceto que fome EXATAMENTE vazia (0) mostra
 * 0/3 — o Soulmon pago chega assim (`paidArrivalVitals`). Antes o piso era 1/3 e a tela contradizia "fome vazia". Sem o valor
 * (`undefined`) vale o nível do tier; o tier em si (arte "faminto", regra das 12 h) não muda.
 */
export const hungerDisplayLevel = (tier: HungerTier, value?: number): 0 | 1 | 2 | 3 =>
  value !== undefined && Math.round(value) <= 0 ? 0 : hungerLevelOf(tier);

/**
 * Ms (a partir de `now`) até a regeneração acumular `needPoints`, projetando a fome descendo SEM nova refeição. `null` se nunca.
 * Segmentos: [agora, tFed) a 100%, [tFed, tFair) a 50%, depois 0.
 */
function msUntilPoints(rec: HungerRecord | undefined, now: number, needPoints: number, boost?: RegenBoost, sleeping = false, mark?: RegenBoost, talent?: RegenBoost, clan = clanRegenBoost()): number | null {
  if (needPoints <= 0) return 0;
  const tFed = crossing(rec, HUNGER_FED_MIN);
  const tFair = crossing(rec, HUNGER_FAIR_MIN);
  const cuts = [tFed, tFair, ...(boost ? [boost.from, boost.until] : []), ...(clan ? [clan.from, clan.until] : []), ...(mark ? [mark.from, mark.until] : [])].filter(t => Number.isFinite(t) && t > now);
  const points = [now, ...Array.from(new Set(cuts)).sort((x, y) => x - y), Infinity];
  const pctAt = (t: number): number => {
    const base = t < tFed ? REGEN_FED_PCT : t < tFair ? REGEN_FAIR_PCT : REGEN_STARVING_PCT;
    const withBoost = boost && t >= boost.from && t < boost.until ? base * (1 + boost.pct / 100) : base;
    const withSleep = sleeping ? withBoost * SLEEP_ENERGY_REGEN_BONUS : withBoost;
    const extra = [clan, mark, talent].reduce((sum, e) => sum + (e && t >= e.from && t < e.until ? e.pct : 0), 0);
    return withSleep * (1 + extra / 100);
  };
  let left = needPoints;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const pct = pctAt(a);
    if (pct <= 0) continue;
    const cap = (b - a) * pct;
    if (left <= cap) return Math.max(1, Math.ceil((a - now) + left / pct));
    left -= cap;
  }
  return null;
}

/**
 * O estado real da energia/fome em `now` — o que o indicador e o timer leem. NÃO é uma contagem própria: acerta o relógio com
 * `settleEnergy` (sem gravar) e projeta com as MESMAS fronteiras do motor.
 */
export function energyStatus(state: HungerState, nowMs: number): EnergyStatus {
  const now = tickTime(state, nowMs); // com o Soulmon na masmorra a tela mostra a energia congelada na saída (o que o estado realmente tem)
  const s = settleEnergy(state, now);
  const max = maxEnergyOf(s);
  const energy = Math.max(0, Math.floor(fin(s.energyPoints, 0)));
  const v = hungerAt(s.hunger, now);
  const tier = tierOf(v);
  const sleeping = !!s.energyClock?.sleep;
  const speed = speedPct(tier) * (sleeping ? SLEEP_ENERGY_REGEN_BONUS : 1);
  const drop = tier === 'fed' ? crossing(s.hunger, HUNGER_FED_MIN) : tier === 'fair' ? crossing(s.hunger, HUNGER_FAIR_MIN) : Infinity;
  const msToHungerDrop = Number.isFinite(drop) ? Math.max(0, drop - now) : null;
  const base = { energy, max, hunger: Math.round(v), tier, speed, sleeping, msToHungerDrop };
  if (energy >= max) return { ...base, mode: 'full', msToNext: null };
  if (speed <= 0) return { ...base, mode: 'paused', msToNext: null };
  // `settleEnergy` só grava quando uma unidade fecha: o que andou desde `clock.at` ainda é progresso pendente.
  const c = s.energyClock;
  const boost = regenBoostOf(s);
  const pending = c ? c.carry + (now > c.at ? regenPoints(s.hunger, c.at, now, boost, sleeping, clanRegenBoost(), markRegenBoostOf(s), talentRegenBoost(s)) : 0) : 0;
  return { ...base, mode: speed >= 100 ? 'regen' : 'slow', msToNext: msUntilPoints(s.hunger, now, UNIT_POINTS - pending, boost, sleeping, markRegenBoostOf(s), talentRegenBoost(s)) };
}

/**
 * Ms (a partir de `nowMs`) até a energia ficar CHEIA, projetando a fome descendo SEM nova refeição (as mesmas fronteiras do motor).
 * `0` = já cheia; `null` = não enche sem comer (a fome vai a faminto antes). Base do push "energia cheia" (REGISTRO §113).
 */
export function msToFullEnergy(state: HungerState, nowMs: number): number | null {
  const now = tickTime(state, nowMs);
  const s = settleEnergy(state, now);
  const max = maxEnergyOf(s);
  const energy = Math.max(0, Math.floor(fin(s.energyPoints, 0)));
  if (energy >= max) return 0;
  const c = s.energyClock;
  const boost = regenBoostOf(s);
  const sleeping = !!c?.sleep;
  const pending = c ? c.carry + (now > c.at ? regenPoints(s.hunger, c.at, now, boost, sleeping, clanRegenBoost(), markRegenBoostOf(s), talentRegenBoost(s)) : 0) : 0;
  return msUntilPoints(s.hunger, now, (max - energy) * UNIT_POINTS - pending, boost, sleeping, markRegenBoostOf(s), talentRegenBoost(s));
}

/** Texto curto do timer ("1 h 05 min" / "1h 05m", "42 min"), arredondado PARA CIMA em minutos. */
export function formatEnergyEta(ms: number, pt: boolean): string {
  const min = Math.max(1, Math.ceil(ms / MIN_MS));
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return pt ? `${m} min` : `${m}m`;
  return `${h}h${String(m).padStart(2, '0')}`;
}

/** Contagem ao vivo (14/10/2026, REGISTRO §43): "H:MM:SS" quando há hora, "M:SS" caso contrário; arredonda PARA CIMA em segundos. */
export function formatEnergyCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil((Number.isFinite(ms) ? ms : 0) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
