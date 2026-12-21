// @vitest-environment jsdom
/**
 * QA Rodada 2 (22/09/2026) — extensão do fuzz de `hydrateSave`.
 *
 * O arquivo irmão (`GameStateContext.hydrate.fuzz.test.tsx`) cobre formas
 * hostis ESCOLHIDAS À MÃO. Este varre os 98 campos declarados em `GameState`
 * com o MESMO conjunto de valores hostis, sem escolher — para pegar o campo
 * que ninguém lembrou (a regra do arquivo é "todo campo tem linha em
 * `hydrateSave`"; o `...loadedState` no topo deixa passar o que não tem).
 *
 * Dois consumidores que rodam em TODO render entram na régua além dos que o
 * irmão já usa: `soulmonDisplayName(gameState.soulmonMeta)` (nome do bicho no
 * HUD, widget, aniversário) e a virada do dia.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { installDomGlobals } from '../test/renderEnv';
import { GameStateProvider, useGameState } from './GameStateContext';
import { useDailyReset } from '../hooks/useDailyReset';
import { soulmonDisplayName } from '../utils/petName';
import { widgetPetName } from '../plugins/SoulmonWidgetPlugin';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { tiredness } from '../utils/petNeeds';
import { restConstancy } from '../utils/restWindow';
import { computeDailyReset } from '../utils/dailyReset';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function ComVirada() {
  const { gameState, setGameState } = useGameState();
  useDailyReset({ gameState: gameState as never, setGameState });
  return <pre data-testid="estado">{JSON.stringify(gameState)}</pre>;
}
function montar() {
  cleanup();
  render(<GameStateProvider><ComVirada /></GameStateProvider>);
  return JSON.parse(screen.getByTestId('estado').textContent!);
}

/** Os 98 campos, lidos do PRÓPRIO tipo — a lista não é copiada à mão. */
function camposDeGameState(): string[] {
  const src = readFileSync(resolve(__dirname, 'GameStateContext.tsx'), 'utf8');
  const bloco = /export interface GameState \{([\s\S]*?)\n\}/.exec(src)?.[1] ?? '';
  return [...bloco.matchAll(/^ {2}([A-Za-z_]+)\??:/gm)].map(m => m[1]);
}

// Só o que sobrevive a JSON.stringify chega ao load (localStorage e nuvem
// são JSON): `Infinity` vira `null`, `-0` vira `0`. Os dois entram mesmo
// assim — o que chega é o `null`/`0`, e é isso que se quer provar.
const HOSTIS: Array<[string, unknown]> = [
  ['null', null],
  ['Infinity (→ null no JSON)', Infinity],
  ['-0', -0],
  ['-1', -1],
  ['1e308', 1e308],
  ['string vazia', ''],
  ['string de 200 KB', 'x'.repeat(200_000)],
  ['"Infinity" como string', 'Infinity'],
  ['objeto no lugar de array', { a: 1 }],
  ['array no lugar de objeto', [1, 2]],
  ['array de null', [null]],
  ['objeto de null', { a: null }],
  ['true', true],
  ['__proto__ poluído', JSON.parse('{"__proto__":{"polluted":1}}')],
];

const BASE = { activities: [], tasks: [], lastResetDate: 'Mon Jan 01 2024' };

beforeEach(() => {
  installDomGlobals();
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('rede proibida no teste'))));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('AUTOVERIFICAÇÃO', () => {
  it('a lista de campos veio do tipo e tem os 120 (+ `rookieExclusivo`, 30/11/2026; + `megaPoints`, 30/11/2026, pontos de Mega guardados; + `weeklyBonus`, `lastWeeklyRetroDate`, `stageByWeek`, 16/11/2026; + `feats`, 26/10/2026, feitos vitalícios das conquistas de reconhecimento (rodada 6, L4); + `mindGameTutorials`, 26/10/2026; + `bosqueArvores`, 18/10/2026, as 4 árvores do Bosque; + `claReceipts`, 18/10/2026, recibos dos prédios do clã; + `guildMission`, 11/10/2026, missão da guilda; + `guildDonatedItem`, 11/10/2026, casa da guilda; + `buildingIntrosSeen`, 08/10/2026, apresentação do prédio; + `crossings`, 30/09/2026; + `onboardingProfile` e `soulTestAnswers`, 01/10/2026; + `hideFromPublicList`, 02/10/2026; + `caderno`, 04/10/2026; + `ownedFrames` e `equippedFrame`, 04/10/2026; + `talentPicks`, 06/10/2026, Combate v3 PR7; + `equipment` e `bitsOrigin`, 06/10/2026, Combate v3 PR8; + `fichaJornada`, 07/10/2026, Combate v3 PR15b); + `avatarId`, 07/10/2026, Tarefa C; + `buildingQuests`, 07/10/2026, missao por predio; + `forge`, 07/10/2026, Ferreiro; + `demoLocal`, 07/10/2026, demo local; + `mealRhythm` e `mealRitual`, 11/10/2026, ritmo das refeições)', () => {
    const campos = camposDeGameState();
    expect(campos.length).toBe(233); // + conquistasExtrasPagas (20/12/2026, conquistas novas em campo próprio); + pocaoEmCurso (14/12/2026, poção no cristal); + lista (13/12/2026, D-134, lista do widget); + markKitchen (10/12/2026, D-115); + lastMonthlyRetro (09/12/2026, retrospectiva mensal); + aguardaRookiePropria (09/12/2026, D-32, Evoluir espera a Rookie própria); + cuidado (08/12/2026, D-101, tarefas Special); + hexPetRenames (08/12/2026, D-95, trocas do nome do Soulmon); + receptaculo (07/12/2026, D-27, Soul Link recusado); + diaAtipico (07/12/2026, SPEC-v5 §4.4); + agenda e agendaSeeded (06/12/2026, Planejar o dia); + ownedHomeSkins/equippedHomeSkin (02/12/2026, skins da Home); + natalConvidados (§P3-NATAL-CONVITE); + natalDias/natalPremios/natalPresentes/natalAvisados (§P3-NATAL); + rookieExclusivo (30/11/2026, vaga do rookie gratis); + goldenGlitchtamaUsadoEm, goldenGlitchtamaCarry e bbGenerico (01/12/2026, §P5-BB-DEMORA); - evolutionPotion (30/11/2026, poção de efeito imediato); + conquistasNiveisPagas/conquistaBase/conquistaContagem (conquistas em 3 níveis); + eaDias/eaPremios/eaAvisados (29/11/2026, prêmios do early access); + areaIntrosSeen (29/11/2026, intro por prédio); + coachSeen (25/11/2026, tutoriais vistos); + fundadorAvisados (23/11/2026, aviso do Conjunto Fundador, PR 2 de 2: popup uma vez por prêmio); + fundadorDias, fundadorUltimoDia e fundadorPremios (23/11/2026, Conjunto Fundador, REGISTRO §507); + arenaSeason (22/11/2026, temporada mensal da Arena); + riftPortalsSeen (17/11/2026, portais do mapa do Rift, REGISTRO §471); + dungeonResumeLayer (16/11/2026, mapa de andares do Rift, REGISTRO §462); + duelInvites (16/11/2026, convites de Duelo, REGISTRO §458); + soulmonEvocacao (16/11/2026, companheiro invocado PR 1, REGISTRO §441); + weeklyBonus, lastWeeklyRetroDate e stageByWeek (16/11/2026, retrospectiva de segunda, REGISTRO §431); release/beta12-prod (13/11/2026): +2 campos das frentes mescladas (sem o objetivo anual, que fica fora desta release); soulmonVoiceMode (12/11/2026, beta12 B2, modo COMPLEMENTAR/SIMILAR); + balaoDourado e tarefaAuto (12/11/2026, beta12 §G/§J: balões dourados tocados hoje e check automático por recurso, ambos só do dia corrente); librarySeen e libraryForms (10/11/2026, memória da Biblioteca no save em nuvem); + glitchtamaUse -> glitchtamaUsadoEm + glitchtamaCarry (10/11/2026, §276, buff semanal do Glitchtama); + glitchtamaBuy (10/11/2026, TESTE: compras do Glitchtama no Desfeito por dia); + funTickets (09/11/2026, tickets dos minijogos do Salão, substituem a sessão); + formaSnapshots (09/11/2026, §257, foto por forma); + dungeonPotions (08/11/2026, §249, poções deixadas com o Soulmon); + journeyCredited (08/11/2026, §247); + formasAlt e formaAltEquipada (05/11/2026, formas alternativas por elemento, #615); + mailClaimed (05/11/2026, §241); + dungeonKeyDay (05/11/2026, §239); + restaurant (05/11/2026, Restaurante do Mercado, docs/RESTAURANTE.md); + elementoJornada (05/11/2026, §232); + evoStatFloor (05/11/2026, piso de atributo da evolução, REGISTRO §229); + glitchtamaDrop (05/11/2026, teto semanal do drop do Glitchtama); + widgetFramesOwned e widgetFrame (04/11/2026, molduras do widget V-Pet); + arenaLadder (04/11/2026, a escada da Arena); + especialNome e especialNomeAt (04/11/2026, nome público do especial, REGISTRO §222); + chipsReduceStage (04/11/2026, chips redutores, limite próprio); + funSession (04/11/2026, sessão dos minijogos de diversão: 1 energia = 3 rodadas em 30 min); + arenaRuns (04/11/2026, runs da Arena terminadas no dia, re-sorteia o trio); + bossShards (03/11/2026, Fragmento de Boss do Elemental Fusion); + refugioEnergyDay (02/11/2026, energia do Refúgio, 1×/dia); + hexsmith (01/11/2026, itens da Hexsmith); + libraryAck e strayPlayersSeen (01/11/2026, aviso NEW e desgarrados de jogadores, REGISTRO §213); + grants (31/10/2026, concessão única do beta, REGISTRO §209); + evolutionCrystal (31/10/2026, o cristal da evolução, REGISTRO §208); + essenceSpent, evolutionPotion e potionElement (30/10/2026, Poção de Elemento); + mercMission (30/10/2026, Guilda dos Mercenários, plano do onboarding velado §11); + conquistasPagas (30/10/2026, prêmio em Bits das conquistas pago uma vez); + essences e essenceAway (28/10/2026, essências dos elementos, REGISTRO §183); + arenaReroll (28/10/2026, rerolls dos cards da Arena livre); + defeatedElements (27/10/2026, dex de elementos); + feats (26/10/2026, contadores vitalícios das conquistas de reconhecimento, rodada 6 L4); + mindGameTutorials (26/10/2026, tutorial da 1ª abertura de Eco/Trilha/Colcha); + dungeonReturnPending (25/10/2026, resumo da volta sozinha persistido); + rogueDungeon (25/10/2026, beta3 M7); + riftMonth (25/10/2026, M6, score mensal do Endless Rift); + focusKeyDay (25/10/2026, beta3 F1, chave do Prepare to Focus); + chipsStage (19/10/2026, limite de 3 chips por estágio, D-97); + specialMission e stepGoal (19/10/2026, missao especial diaria, REGISTRO §106); + bosqueArvores (18/10/2026, pico das 4 árvores do Bosque e ano-ciclo de conclusão); + claReceipts (18/10/2026, recibos de prêmio dos prédios do clã); + dayPlan (15/10/2026, reafirmar o dia, REGISTRO §66); + missionsClaimed (14/10/2026, conquistas resgatadas, REGISTRO §56); + firstTimes (14/10/2026, primeiras vezes, REGISTRO §54); + dailyMissions (14/10/2026, missões diárias dos outros recursos, REGISTRO §52); + mapTutorialSeen (14/10/2026, tutorial do mapa); + hungerPenalty (14/10/2026, penalidade de fome, REGISTRO §45); FRENTE B beta-2 (+4: hunger, energyClock, dungeonDaily, checkIns — somar aos das outras frentes no merge); + spritePose (11/10/2026, flipX/altitude); + evolutionPoints (11/10/2026, gauge de evolução); + dungeonDepthRecord (11/10/2026, masmorra idle); + dungeonAway (11/10/2026, a descida que continua sozinha, REGISTRO §36)
    expect(campos).toContain('dungeonDepthRecord');
    expect(campos).toContain('dungeonAway');
    expect(campos).toContain('hunger');
    expect(campos).toContain('energyClock');
    expect(campos).toContain('dungeonDaily');
    expect(campos).toContain('checkIns');
    expect(campos).toContain('arenaReroll');
    expect(campos).toContain('evolutionPoints');
    expect(campos).toContain('spritePose');
    expect(campos).toContain('spritePose');
    expect(campos).toContain('guildMission');
    expect(campos).toContain('guildDonatedItem');
    expect(campos).toContain('buildingIntrosSeen');
    expect(campos).toContain('demoLocal');
    expect(campos).toContain('lastCelebratedLevel');
    expect(campos).toContain('forge');
    expect(campos).toContain('hexsmith');
    expect(campos).toContain('mealRhythm');
    expect(campos).toContain('mealRitual');
    expect(campos).toContain('ownedFrames');
    expect(campos).toContain('talentPicks');
    expect(campos).toContain('equipment');
    expect(campos).toContain('bitsOrigin');
    expect(campos).toContain('equippedFrame');
    expect(campos).toContain('avatarId');
    expect(campos).toContain('caderno');
    expect(campos).toContain("hideFromPublicList");
    expect(campos).toContain('onboardingProfile');
    expect(campos).toContain('soulTestAnswers');
    expect(campos).toContain('soulmonVoiceMode');
    expect(campos).toContain('conquistasHerdadas');
    expect(campos).toContain('consent');
    expect(campos).toContain('feats');
  });
});

describe('cada um dos 98 campos × valores hostis: o app monta, a virada roda, os consumidores de todo render não lançam', () => {
  for (const campo of camposDeGameState()) {
    it(campo, () => {
      for (const [nome, valor] of HOSTIS) {
        localStorage.clear();
        localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ ...BASE, [campo]: valor }));
        let s: any;
        expect(() => { s = montar(); }, `${campo} = ${nome}: o app não montou`).not.toThrow();
        // Não pode ter caído no freshGameState por exceção: a virada carimbou hoje
        // E o save não foi descartado — `lastResetDate` de BASE existia.
        expect(typeof s.lastResetDate).toBe('string');
        const agora = new Date();
        expect(() => soulmonDisplayName(s.soulmonMeta), `${campo} = ${nome}: soulmonDisplayName`).not.toThrow();
        expect(() => widgetPetName(s.soulmonMeta), `${campo} = ${nome}: widgetPetName`).not.toThrow();
        expect(() => tiredness(s, agora), `${campo} = ${nome}: tiredness`).not.toThrow();
        expect(() => restConstancy(s.rest, agora), `${campo} = ${nome}: restConstancy`).not.toThrow();
        expect(() => computeDailyReset(s, { now: agora } as never), `${campo} = ${nome}: computeDailyReset`).not.toThrow();
        expect(Number.isFinite(s.healthPoints), `${campo} = ${nome}: healthPoints ${s.healthPoints}`).toBe(true);
        expect(Number.isFinite(s.totalXP), `${campo} = ${nome}: totalXP`).toBe(true);
      }
    });
  }
});

describe('campos novos de 21–22/09', () => {
  it('conquistasHerdadas: só ids conhecidos sobrevivem; lixo vira []', () => {
    for (const valor of ['dias-completos-30', { 0: 'dias-completos-30' }, 5, null]) {
      localStorage.clear();
      localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ ...BASE, conquistasHerdadas: valor }));
      const s = montar();
      expect(Array.isArray(s.conquistasHerdadas), JSON.stringify(valor)).toBe(true);
    }
    localStorage.clear();
    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ ...BASE, conquistasHerdadas: ['dias-completos-30', 'nao-existe', 7, null, {}] }));
    expect(montar().conquistasHerdadas).toEqual(['dias-completos-30']);
  });

  it('consent: registro sem acceptedAt string some; versões não-string viram "desconhecida"; nunca lança', () => {
    const casos: Array<[unknown, unknown]> = [
      ['sim', undefined],
      [{}, undefined],
      [{ acceptedAt: 5 }, undefined],
      [{ acceptedAt: '' }, undefined],
      [[], undefined],
      [{ acceptedAt: '2026-09-22T00:00:00Z', termsVersion: 5, privacyVersion: null },
        { acceptedAt: '2026-09-22T00:00:00Z', termsVersion: 'desconhecida', privacyVersion: 'desconhecida' }],
    ];
    for (const [entrada, esperado] of casos) {
      localStorage.clear();
      localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ ...BASE, consent: entrada }));
      const s = montar();
      expect(s.consent, JSON.stringify(entrada)).toEqual(esperado);
    }
  });

  it('soulmonMeta hostil não derruba o nome do bicho (HUD, widget, aniversário leem em todo render)', () => {
    for (const meta of [{ petName: 5 }, { baseName: {} }, { petName: null, baseName: 7 }, 'Bito', 3, [1]]) {
      localStorage.clear();
      localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify({ ...BASE, soulmonMeta: meta }));
      const s = montar();
      expect(() => soulmonDisplayName(s.soulmonMeta), JSON.stringify(meta)).not.toThrow();
      expect(typeof widgetPetName(s.soulmonMeta)).toBe('string');
    }
  });
});
