import { readFlag, writeFlag } from './safeStorage';
import { STORAGE_KEYS } from './storageKeys';
import { garantirBarramento, tocarNa } from './audioBus';
import { CATEGORIA_DO_SOM, OFFSET_POR_SOM_DB, db2lin } from './loudness';

/** Ganho-base do `beep` de 0,12 × a calibração medida do som (hoje só o level up; o combate é de `sfxCombate.ts`). */
const GANHO_BASE_COMBATE = 0.12;
const GANHO_LEVELUP = GANHO_BASE_COMBATE * db2lin(OFFSET_POR_SOM_DB.playLevelUp);
import { ASSETS_DE_SOM, assetPronto, prepararAssets, prepararGrupo, prepararSfxLivres, sfxLivrePronto, tocarBuffer, type GrupoDeJogo, type NomeDeAsset } from './sonsAssets';
import { aoGestoSonoro } from './trilha';
import type { NomeSfxCombate } from './sfxCombate';
import { prepararSfxCombate, sfxCombatePronto } from './sfxCombateCarga';
import { prepararSonsInterface, sonsInterfaceProntos } from './sonsInterfaceCarga';
import type { NomeSomInterface } from './sonsInterface';
import { ATAQUE_S, PISO, duracaoDe, parciaisAvisoPesadelo, parciaisDing, parciaisImpactoEspecial, parciaisPop, parciaisSinoDeVento, parciaisTique, type Parcial } from './sonsRecompensa';

const MUTED_KEY = STORAGE_KEYS.SOUND_MUTED;

export function isMuted(): boolean {
  return readFlag(MUTED_KEY);
}

export function setMuted(v: boolean): void {
  // Preferência cosmética: se não persistir, o som volta na próxima sessão.
  // Não vale gastar o aviso único do usuário.
  writeFlag(MUTED_KEY, v, { silent: true });
}

/**
 * ⚠️ **O `AudioContext`-por-chamada MORREU aqui** (run `som-01`, Fase 2, fatia
 * 2). Esta função abria um contexto novo a cada som, tocava e fechava em 2 s:
 * sem barramento, sem sub-mix, sem ducking, sem volume. Hoje ela é só o **gate
 * de mudo** — e o gate continua vindo ANTES de qualquer construção de nó, que é
 * o que `sounds.contract.test.ts` mede. Quem constrói e reaproveita o contexto
 * é `utils/audioBus.ts`; a categoria vem de `utils/loudness.ts`, dono único.
 *
 * `fn` recebe o nó de ENTRADA da categoria, nunca `ctx.destination`, e devolve
 * a duração do som em segundos — é ela que fecha os duckings D-1 e D-2.
 */
function play(
  nomeDoSom: keyof typeof CATEGORIA_DO_SOM,
  fn: (ctx: AudioContext, destino: AudioNode) => number,
): void {
  if (isMuted()) return;
  aoGestoSonoro();
  tocarNa(CATEGORIA_DO_SOM[nomeDoSom], fn);
}

/**
 * S16 (21/09/2026): os três eventos LONGOS têm um asset de IA em
 * `public/sounds/` (`utils/sonsAssets.ts`). A regra é **asset se já
 * decodificou, senão o procedural desta vez** — nunca espera, nunca fica mudo.
 * A primeira chamada dispara a carga (depois do gate de mudo e do gesto: S6,
 * zero no bundle inicial). O buffer já está no alvo da categoria, então toca a
 * ganho 1 — o procedural continua com os ganhos calibrados de sempre.
 */
function playComAsset(
  nomeDoSom: NomeDeAsset,
  procedural: (ctx: AudioContext, destino: AudioNode) => number,
): void {
  play(nomeDoSom, (ctx, destino) => {
    prepararAssets(ctx);
    const grupo = (ASSETS_DE_SOM[nomeDoSom] as { grupo?: GrupoDeJogo }).grupo;
    if (grupo) prepararGrupo(ctx, grupo);
    const buf = assetPronto(nomeDoSom);
    return buf ? tocarBuffer(ctx, destino, buf) : procedural(ctx, destino);
  });
}

function beep(
  ctx: AudioContext,
  destino: AudioNode,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  gain = 0.12,
): void {
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.connect(vol);
  vol.connect(destino);
  osc.type = type;
  osc.frequency.value = freq;
  const t = ctx.currentTime + startOffset;
  vol.gain.setValueAtTime(0, t);
  vol.gain.linearRampToValueAtTime(gain, t + 0.005);
  vol.gain.setValueAtTime(gain, t + duration - 0.02);
  vol.gain.linearRampToValueAtTime(0, t + duration);
  osc.start(t);
  osc.stop(t + duration);
}

/* ── WP3.5 — O SOM DE PRESENÇA (decisão D11) ─────────────────────────────
   Um sonzinho curto, de duas notas, que o pet faz ao ser TOCADO. É a única
   coisa do app que existe para dizer "tem alguém aqui" — todos os outros sons
   confirmam uma ação (comeu, limpou, evoluiu).

   A fronteira da D11 é o pacote inteiro, e ela está no CHAMADOR e aqui:
    · **só em resposta a gesto** — toque, chegada, carinho. NUNCA idle, nunca
      com `document.hidden`. Som que sai sozinho não é presença, é alarme, e
      foi o bipe que fez as escolas banirem o Tamagotchi.
    · **uma vez por sessão.** Repetido, vira ruído; e a coisa que ele
      comunica ("estou aqui") só precisa ser dita uma vez.
   O `presencaTocadaRef` do `CompanionHUD` é quem guarda a segunda regra. */
export function playPresence(): void {
  play('playPresence', (ctx, destino) => {
    beep(ctx, destino, 587, 0, 0.07, 'sine', 0.399457);
    beep(ctx, destino, 880, 0.08, 0.12, 'sine', 0.359511);
    return 0.20;
  });
}

/** Ronrom do carinho (decisão do dono em 22/12, revê a S11). Uma vez por gesto, quem guarda é o `CompanionHUD`. */
export function playCarinho(): void {
  playComAsset('playCarinho', (ctx, destino) => {
    for (let i = 0; i < 18; i++) beep(ctx, destino, 70, i * 0.048, 0.035, 'sawtooth', 0.35);
    return 0.86;
  });
}

/** Short ascending 3-note arpeggio (C–E–G) */
export function playTaskComplete(): void {
  playComAsset('playTaskComplete', (ctx, destino) => {
    beep(ctx, destino, 523, 0,    0.08, 'square', 0.112767);
    beep(ctx, destino, 659, 0.09, 0.08, 'square', 0.112767);
    beep(ctx, destino, 784, 0.18, 0.15, 'square', 0.112767);
    return 0.33;
  });
}

/** Quick 2-note munch */
export function playFeed(): void {
  playComAsset('playFeed', (ctx, destino) => {
    beep(ctx, destino, 440, 0,    0.06, 'square', 0.250427);
    beep(ctx, destino, 330, 0.07, 0.09, 'square', 0.250427);
    return 0.16;
  });
}

/** Water-drip bursts */
export function playShower(): void {
  playComAsset('playShower', (ctx, destino) => {
    const pitches = [600, 750, 520, 680, 580, 720];
    pitches.forEach((freq, i) => {
      beep(ctx, destino, freq, i * 0.09, 0.06, 'sine', 0.232594);
    });
    return (pitches.length - 1) * 0.09 + 0.06;
  });
}

/** Dramatic power-up sweep + two high notes */
export function playEvolve(): void {
  playComAsset('playEvolve', (ctx, destino) => {
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.connect(vol);
    vol.connect(destino);
    osc.type = 'square';
    const t = ctx.currentTime;
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(1800, t + 0.55);
    vol.gain.setValueAtTime(0, t);
    vol.gain.linearRampToValueAtTime(0.180585, t + 0.01);
    vol.gain.setValueAtTime(0.180585, t + 0.53);
    vol.gain.linearRampToValueAtTime(0, t + 0.56);
    osc.start(t);
    osc.stop(t + 0.56);

    beep(ctx, destino, 1047, 0.58, 0.08, 'square', 0.180585);
    beep(ctx, destino, 1319, 0.68, 0.15, 'square', 0.180585);
    return 0.83;
  });
}

/** Descending sad tones + low thud */
export function playDegenerate(): void {
  playComAsset('playDegenerate', (ctx, destino) => {
    beep(ctx, destino, 440, 0,    0.12, 'square', 0.212903);
    beep(ctx, destino, 349, 0.14, 0.12, 'square', 0.212903);
    beep(ctx, destino, 262, 0.28, 0.15, 'square', 0.212903);
    beep(ctx, destino, 147, 0.45, 0.25, 'square', 0.141935);
    return 0.70;
  });
}

/** Soft descending lullaby notes */
export function playSleep(): void {
  play('playSleep', (ctx, destino) => {
    beep(ctx, destino, 523, 0,    0.18, 'sine', 0.201414);
    beep(ctx, destino, 440, 0.21, 0.18, 'sine', 0.176237);
    beep(ctx, destino, 349, 0.44, 0.25, 'sine', 0.125884);
    return 0.69;
  });
}

/* ── O SOM DO COMBATE (PR18, 06/10/2026; refeito em 19/10/2026, D-86..D-92) ───────────────────────────────────────
   Sete eventos de **uma tela de combate** (Arena, Duelo/Torneio, Masmorra, Pesadelo): ataque FÍSICO (corte), DEFESA,
   ataque MÁGICO, CARREGANDO o especial, SOLTANDO o especial, VITÓRIA e DERROTA. R-NOVA: a superfície nasceu muda e aqui o
   pedido é explícito — por isso entram na política (`loudness.ts`) e na tabela de chamadores (`cortes.contract.test.ts`).

   **A categoria vem do EVENTO (R-CAT), não do arquivo: as sete são `arcade`** — combate é minijogo, e golpe é o evento que
   MAIS repete (degrau mais baixo da escada; é o que o D-2 abaixa quando um som superior toca). Vencer/perder o combate
   também é `arcade`, pelo mesmo motivo do C-11: vitória de minijogo não é "concluir tarefa" nem "marco", e perder um
   combate NÃO é a degeneração real (C-6: `playDegenerate` é só do App).

   **Desde 20/10/2026 (§130, pedido do dono: "o som eu não gostei muito, vê se acha algum banco de dados GRATUITO") o PADRÃO
   é um SAMPLE de banco livre CC0** (`SFX_DE_COMBATE_LIVRES` em `sonsAssets.ts`: Kenney, procedência e licença por
   arquivo na `docs/Attributions.md`): um arquivo estático em `public/sounds/`, mestrado JÁ no alvo da categoria `arcade`
   (ganho 1 no grafo, como os assets de IA), baixado e decodificado ao montar a cena de luta (`sfxCombateCarga.ts`) ou, no
   limite, no 1º golpe. **A síntese procedural PRÓPRIA (`utils/sfxCombate.ts`, §120) virou FALLBACK**: arquivo que não chegou, não
   decodificou (Opus em WebM) ou o `fetch` falhou → o procedural toca naquele golpe, com o `OFFSET_POR_SOM_DB` de `loudness.ts`
   embutido; só se NENHUM dos dois estiver pronto o golpe sai mudo e o próximo toca. O gate de mudo (`SOUND_MUTED`) e o gesto
   são os de `play()`; o D11 mora no CHAMADOR (a cena de uma luta que o jogador abriu). Quem escolhe QUAL toca é
   `games/BattleStage.tsx` (pelo TIPO do ataque, pelo bloqueio e pela carga), nunca o som. Mapa evento → efeito: `sfxCombate.ts`. */

/** Toca um dos 7 efeitos de combate: o sample livre já decodificado, senão o buffer procedural, pelo gate de `play()`. */
function playSfx(nome: NomeSfxCombate): void {
  // A síntese é um chunk sob demanda (`sfxCombateCarga.ts`); o sample é um arquivo. Os dois são pedidos aqui se ainda faltam.
  const sfx = sfxCombatePronto();
  if (!sfx && !isMuted()) void prepararSfxCombate();
  play(nome, (ctx, destino) => {
    void prepararSfxLivres(ctx);
    const amostra = sfxLivrePronto(nome);
    if (amostra) return tocarBuffer(ctx, destino, amostra);
    if (!sfx) return 0; // nada pronto ainda: este golpe sai mudo, o próximo toca
    const sinal = sfx.sfxNoAlvo(nome, ctx.sampleRate, OFFSET_POR_SOM_DB[nome]);
    const buffer = ctx.createBuffer(1, sinal.length, ctx.sampleRate);
    buffer.getChannelData(0).set(sinal);
    const fonte = ctx.createBufferSource();
    fonte.buffer = buffer;
    fonte.connect(destino);
    fonte.start(ctx.currentTime);
    return sfx.SFX_DE_COMBATE[nome].duracaoS;
  });
}

/** D-86 — ataque FÍSICO: um corte (sopro de lâmina + "shing" + baque). */
export function playAttack(): void { playSfx('playAttack'); }

/** D-87 — DEFESA: o golpe foi bloqueado (baque grave + tinido de metal). */
export function playDefend(): void { playSfx('playDefend'); }

/**
 * D-88 — ataque MÁGICO (poder mágico): glissando brilhante + sino + cintilar. É o som do golpe À DISTÂNCIA (`ranged`) —
 * a arte do projétil do combate é mágica (11/10/2026 o par do físico; 19/10 virou "mágico" a pedido do dono). O nome
 * `playAttackRanged` fica: é o que os chamadores e as tabelas de contrato já usam.
 */
export function playAttackRanged(): void { playSfx('playAttackRanged'); }

/** D-89 — CARREGANDO o especial: energia subindo em crescendo (até ~0,95 s). */
export function playCharge(): void { playSfx('playCharge'); }

/* ── OS SONS DE INTERFACE (dono, 22/12/2026) ─────────────────────────────────────────────────────────────────
   Síntese própria de `sonsInterface.ts`, aprovada em prévia. Chunk sob demanda, pedido pelo App ao montar; se ainda não
   chegou, este toque sai mudo e o próximo toca. */
function tocarInterface(nome: NomeSomInterface): void {
  const mod = sonsInterfaceProntos();
  if (!mod && !isMuted()) void prepararSonsInterface();
  play(nome, (ctx, destino) => {
    if (!mod) return 0;
    const canais = mod.canaisDoSom(nome);
    const buffer = ctx.createBuffer(canais.length, canais[0].length, mod.SR);
    canais.forEach((c, i) => buffer.getChannelData(i).set(c));
    const fonte = ctx.createBufferSource();
    const vol = ctx.createGain();
    vol.gain.value = db2lin(OFFSET_POR_SOM_DB[nome]);
    fonte.buffer = buffer;
    fonte.connect(vol);
    vol.connect(destino);
    fonte.start(ctx.currentTime);
    return buffer.length / mod.SR;
  });
}

/** O especial ANUNCIADO (a entrada da faixa com o nome). O impacto é `playImpactoEspecial`. */
export function playSpecial(): void { tocarInterface('playSpecial'); }
/** Compra que passou (Transação). */
export function playCompra(): void { tocarInterface('playCompra'); }
/** Compra recusada ou toque em botão bloqueado. */
export function playErro(): void { tocarInterface('playErro'); }
/** Botão principal dos componentes padrão. */
export function playBotaoPrincipal(): void { tocarInterface('playBotaoPrincipal'); }
/** Botão cancelar dos componentes padrão. */
export function playBotaoCancelar(): void { tocarInterface('playBotaoCancelar'); }

/** VITÓRIA ("criatura digital", `sonsInterface.ts`). */
export function playVictory(): void { tocarInterface('playVictory'); }

/** DERROTA (`sonsInterface.ts`): duas notas que descem e um lamento curto. */
export function playDefeat(): void { tocarInterface('playDefeat'); }

/* ── O SOM DO LEVEL UP (pedido do dono, 11/10/2026) ───────────────────────
   Subir de Vínculo é um MARCO (categoria `marco`, por `CATEGORIA_DO_SOM` — o EVENTO decide, R-CAT).
   Stinger curto e ascendente no motivo da paleta (arpejo de `square` + oitava em seno por baixo, como a
   vitória e a conclusão): três notas C5–G5–C6, a última SEGURA. Procedural, zero byte de asset.
   **D11 mora no CHAMADOR** (`LevelUpOverlay`): só toca se a aba está visível e o áudio JÁ foi liberado
   por um gesto da sessão — o level up que chega na abertura do app (evento pendente) nasce mudo. */
export function playLevelUp(): void {
  play('playLevelUp', (ctx, destino) => {
    beep(ctx, destino, 523, 0, 0.09, 'square', GANHO_LEVELUP);
    beep(ctx, destino, 784, 0.1, 0.09, 'square', GANHO_LEVELUP);
    beep(ctx, destino, 1047, 0.2, 0.55, 'square', GANHO_LEVELUP);
    beep(ctx, destino, 523, 0.2, 0.55, 'sine', GANHO_LEVELUP * 0.8);
    return 0.75;
  });
}

/**
 * O CHIADO DA SINTONIA — o terceiro terço da sintonia do Visor
 * (spec §2.3.1: "scanline de 400 ms + fade de 120 ms reserva→próprio + o
 * chiado curto que a ocasião A já usa").
 *
 * ⚠️ DIVERGÊNCIA doc↔código nº 10 do projeto (a 9ª está registrada em
 * `spriteGen.contract.test.ts`). A spec afirma que a ocasião A **já usa** o
 * chiado. Não usava: não existia som de sintonia nenhum no código, em
 * call-site nenhum, e a própria spec se contradiz — a tabela do §2.1 dá
 * "nada" na coluna de fora do visor para a ocasião A, enquanto a prosa do
 * §2.3 pede o chiado. O chiado nasceu nos DOIS call-sites de uma vez.
 *
 * **Por que ruído filtrado e não `beep`.** Os outros sons são osciladores — a
 * linguagem certa para nota, arpejo e sweep. Chiado não tem altura: é banda de
 * ruído. Um oscilador imitando estática só consegue soar como alarme, e a
 * sintonia é uma coisa BOA acontecendo (o Visor achou o rosto próprio do
 * bicho). Bandpass que SOBE de 900 Hz para 2,4 kHz — a mesma curva de um
 * rádio saindo do meio da faixa e travando na estação. Sem graves: grave
 * curto é impacto, e impacto assusta — por isso o ataque continua suave
 * (~8 ms) e a queda no fim nunca vira corte seco.
 *
 * **A duração é a da varredura, e é teto.** 400 ms = a scanline da spec
 * §2.3.1, não um número escolhido à parte. O envelope tem PLATÔ (abre em
 * ~8 ms, sustenta até ~30 ms do fim, cai): som e imagem começam e terminam
 * juntos, e o "travar na estação" coincide com o fim da varredura em vez de
 * acontecer antes dela. Não acompanhar o fade de 120 ms é deliberado.
 *
 * ⚠️ **DUAS AFIRMAÇÕES DESTE BLOCO CAÍRAM POR MEDIÇÃO (09/09/2026, run
 * `som-01`, `squad-alpha-runs/som-01/prototyper/decisao-visortune.md`):**
 *
 * 1. Este bloco dizia **180 ms**, sem nunca argumentar o número — só
 *    "curto". Medido em 12 realizações no motor real: nessa forma o som
 *    pedia **+36 dB** para alcançar o alvo de loudness, e o gate está certo
 *    ao dizer que |offset| > 20 dB não é calibração, é fonte errada. A causa
 *    é geométrica, não de nível: um evento de 180 ms medido numa janela de
 *    400 ms perde 10·log10(400/180) = 3,47 dB por construção, e um envelope
 *    que decai exponencialmente a zero concentra a energia nos primeiros
 *    milissegundos — pico alto, RMS baixo, ou seja, crista alta (~22 dB).
 *    Duas correções de engenharia foram testadas e **falharam** (0/12 cada):
 *    normalizar o buffer de ruído e alargar o bandpass. O que resolve é
 *    envelope + duração: 12/12, e a dispersão entre realizações cai de
 *    2,68 para 0,18 LU. Este som é `Math.random()`: sem platô ele não é um
 *    asset, é um sorteio.
 * 2. Este bloco dizia que o ganho 0,05 era "metade do som mais discreto do
 *    arquivo, o `playMenuOpen`". **A analogia é inválida**: `playMenuOpen`
 *    é um oscilador `square` e isto é ruído por bandpass, que descarta quase
 *    toda a energia — ganho idêntico produz níveis a dezenas de dB de
 *    distância (medido: 26,5 dB entre este som e `playPresence`, ambos em
 *    0,05). Ganho copiado entre timbres diferentes é coincidência de dígito,
 *    não calibração. (`playMenuOpen` também não existe mais: saiu no corte
 *    da Fase 0.) O ganho e o `Q` de hoje vêm da `spec-de-loudness.md`, dono
 *    único `som-engenheiro-audio` — **não os ajuste por analogia**.
 *
 * Com o bandpass mais largo, quem carrega a leitura "sintonizando" é o
 * MOVIMENTO da frequência central, não a estreiteza da banda. O sweep
 * 900→2400 percorrendo os 400 ms inteiros é obrigatório: sem ele isto vira
 * chuvisco parado.
 *
 * Categoria: **`sintonia`**, categoria PRÓPRIA — não `arcade`, que era
 * herança de material de teste (lacuna L-7, fechada em 09/09/2026). O
 * critério da escada é REPETIÇÃO, não importância, e este som dispara 0–2
 * vezes por sessão: repete menos que Cuidado e não pode estar dois degraus
 * abaixo dela. Também não é Marco — Marco exige silêncio antes, sem teto de
 * duração e ducking de tudo, e isto é a varredura que ANTECEDE a celebração,
 * não a celebração.
 *
 * O gate de mudo e o AudioContext são os do `play()`; aqui não nasce plumbing
 * nenhum. O corte por movimento reduzido NÃO mora aqui — mora no call-site,
 * porque quem sabe se a varredura correspondente existiu é quem varre. Veja o
 * raciocínio em `EvolutionPath.tsx`/`CompanionHUD.tsx`.
 */
export function playVisorTune(): void {
  play('playVisorTune', (ctx, destino) => {
    const DUR = 0.4;
    const taxa = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(taxa * DUR), taxa);
    const canal = buffer.getChannelData(0);
    for (let i = 0; i < canal.length; i++) canal[i] = Math.random() * 2 - 1;
    // Normalização de pico do sorteio: sem ela, cada realização do
    // `Math.random()` entrega um nível diferente e o som deixa de ser um asset.
    let pico = 0;
    for (let i = 0; i < canal.length; i++) pico = Math.max(pico, Math.abs(canal[i]));
    if (pico > 0) for (let i = 0; i < canal.length; i++) canal[i] /= pico;

    const fonte = ctx.createBufferSource();
    fonte.buffer = buffer;

    // Bandpass largo: quem lê "sintonizando" é o MOVIMENTO da central, não a
    // estreiteza da banda (`Q = 3` → `0.7`, medido em M-3).
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.Q.value = 0.7;

    const vol = ctx.createGain();
    fonte.connect(filtro);
    filtro.connect(vol);
    vol.connect(destino);

    const t = ctx.currentTime;
    filtro.frequency.setValueAtTime(900, t);
    filtro.frequency.exponentialRampToValueAtTime(2400, t + DUR);
    vol.gain.setValueAtTime(0, t);
    vol.gain.linearRampToValueAtTime(0.4393463, t + 0.008);
    vol.gain.setValueAtTime(0.4393463, t + DUR - 0.03);
    vol.gain.linearRampToValueAtTime(0.0001, t + DUR);

    fonte.start(t);
    fonte.stop(t + DUR);
    return DUR;
  });
}

/* ── A REVELAÇÃO DE RECOMPENSA (pedido do dono, 28/10/2026) ──────────────────────────────────────────────────────────
   Três sons para a tela de resultado: `playRewardPop` (bolha; cada ícone sucessivo sobe um semitom), `playCoinRoll` (rajada de
   tiques do odômetro, chamada pelo cronograma a cada ~140 ms) e `playCoinLand` (o "ding" de pouso). Categoria `arcade` (R-CAT: o
   EVENTO é o fim de partida e o tique repete), loudness pelo offset MEDIDO em `loudness.ts` (nunca um alvo escrito aqui).
   **Decisão do dono que revoga a R-NOVA SÓ para esta superfície** (a tela de resultado nasce com som); o resto segue mudo.
   **D11 mora no CHAMADOR** (`useRewardReveal`): aba visível + áudio já liberado por um gesto da sessão. Os parciais vêm de
   `sonsRecompensa.ts` — a mesma lista que o teste de loudness renderiza e mede. NÃO OUVIDOS (sem escuta humana ainda — S8). */
function tocarParciais(
  nomeDoSom: 'playRewardPop' | 'playCoinRoll' | 'playCoinLand' | 'playWindChime' | 'playImpactoEspecial' | 'playAvisoPesadelo',
  parciais: readonly Parcial[],
): void {
  play(nomeDoSom, (ctx, destino) => {
    const k = db2lin(OFFSET_POR_SOM_DB[nomeDoSom]);
    for (const p of parciais) {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.connect(vol);
      vol.connect(destino);
      osc.type = p.type;
      const t = ctx.currentTime + p.t;
      const g = p.gain * k;
      if (p.f0 === p.f1) osc.frequency.value = p.f0;
      else {
        osc.frequency.setValueAtTime(p.f0, t);
        osc.frequency.exponentialRampToValueAtTime(p.f1, t + p.dur);
      }
      vol.gain.setValueAtTime(0, t);
      vol.gain.linearRampToValueAtTime(g, t + ATAQUE_S);
      vol.gain.exponentialRampToValueAtTime(g * PISO, t + p.dur);
      osc.start(t);
      osc.stop(t + p.dur);
    }
    return duracaoDe(parciais);
  });
}

/** Bolha que estoura: `pitch` = semitons acima da nota-base (o cronograma sobe um por ícone, com teto). */
export function playRewardPop(pitch = 0): void { tocarParciais('playRewardPop', parciaisPop(pitch)); }
/** Uma rajada de tiques do odômetro (~120 ms). Quem repete é o cronograma, num passo MAIOR que a janela da R-EX. */
export function playCoinRoll(): void { tocarParciais('playCoinRoll', parciaisTique()); }
/** O "ding" de quando o contador pousa no valor. */
export function playCoinLand(): void { tocarParciais('playCoinLand', parciaisDing()); }

/** Sino de vento da decoração (`variacao` escolhe uma das badaladas). D11 mora no chamador (`useWindChime`). */
export function playWindChime(variacao = 0): void { tocarParciais('playWindChime', parciaisSinoDeVento(variacao)); }

/** Baque do golpe especial que ACERTA (junto do tremor e do clarão da cena de combate). D11 mora no chamador (`BattleStage`). */
export function playImpactoEspecial(): void { tocarParciais('playImpactoEspecial', parciaisImpactoEspecial()); }
/** Aviso do Pesadelo ao "Encarar" (tropeço digital). D11: sai de um toque do jogador (`NightmareBattle`). */
export function playAvisoPesadelo(): void { tocarParciais('playAvisoPesadelo', parciaisAvisoPesadelo()); }

/* ── OS SONS DOS MINIJOGOS (dono, 23/12/2026: "Tudo A") ─────────────────────────────────────────────────────────────
   Síntese própria (`docs/Attributions.md`), um WebM por evento em `public/sounds/`, categoria `arcade` (R-CAT: o evento é de
   minijogo e repete), já no alvo: toca a ganho 1. **Carga por jogo**: a tela do jogo chama `prepararSonsDoJogo(grupo)` ao montar
   (só com o áudio ligado); nada sai da rede na abertura do app. Se o arquivo ainda não chegou, toca um tique de 30 ms no lugar.
   **A R-EX (120 ms, uma fonte por gesto) vale sem exceção**: quem chama é que não pode disparar mais de um som por passo. */
export function prepararSonsDoJogo(grupo: GrupoDeJogo): void {
  if (isMuted()) return;
  const b = garantirBarramento();
  if (b) prepararGrupo(b.ctx, grupo);
}

/** O reserva de enquanto o arquivo do jogo não chegou: um tique curto e baixo, só para a chamada nunca ficar sem resposta. */
function tique(ctx: AudioContext, destino: AudioNode): number {
  beep(ctx, destino, 660, 0, 0.03, 'sine', 0.05);
  return 0.03;
}
function somDeJogo(nome: NomeDeAsset): void { playComAsset(nome, tique); }

/** Match 3 — o tabuleiro. Quem escolhe QUAL toca é `Match3Game.tsx` (e `match3Sons.ts`, o ponto único dos passos). */
export function playM3Selecionar(): void { somDeJogo('playM3Selecionar'); }
export function playM3Trocar(): void { somDeJogo('playM3Trocar'); }
export function playM3TrocaInvalida(): void { somDeJogo('playM3TrocaInvalida'); }
export function playM3Comb3(): void { somDeJogo('playM3Comb3'); }
export function playM3Comb4(): void { somDeJogo('playM3Comb4'); }
export function playM3Comb5(): void { somDeJogo('playM3Comb5'); }
export function playM3CascataX2(): void { somDeJogo('playM3CascataX2'); }
export function playM3CascataX3(): void { somDeJogo('playM3CascataX3'); }
export function playM3CascataX4(): void { somDeJogo('playM3CascataX4'); }
export function playM3CascataX5(): void { somDeJogo('playM3CascataX5'); }
export function playM3GemasCaindo(): void { somDeJogo('playM3GemasCaindo'); }
export function playM3EspecialCriada(): void { somDeJogo('playM3EspecialCriada'); }
export function playM3EspecialExplode(): void { somDeJogo('playM3EspecialExplode'); }
export function playM3Embaralhar(): void { somDeJogo('playM3Embaralhar'); }
export function playM3Dica(): void { somDeJogo('playM3Dica'); }
export function playM3TurnoExtra(): void { somDeJogo('playM3TurnoExtra'); }
/** Os dois tiques dos últimos segundos do relógio do Boss do Match 3 (único relógio do app com aviso de "acabando"). */
export function playTempoAcabando(): void { somDeJogo('playTempoAcabando'); }

/** Puzzles da Mente. */
export function playMenteMarcar(): void { somDeJogo('playMenteMarcar'); }
export function playMenteDesmarcar(): void { somDeJogo('playMenteDesmarcar'); }
export function playMenteErrada(): void { somDeJogo('playMenteErrada'); }
export function playMenteResolvido(): void { somDeJogo('playMenteResolvido'); }
/** As quatro notas do Eco (marimba: dó, mi, sol, dó agudo). `pedra` 0..3 é o índice da pedra. */
export function playMenteEco1(): void { somDeJogo('playMenteEco1'); }
export function playMenteEco2(): void { somDeJogo('playMenteEco2'); }
export function playMenteEco3(): void { somDeJogo('playMenteEco3'); }
export function playMenteEco4(): void { somDeJogo('playMenteEco4'); }
export function playMenteBolha(): void { somDeJogo('playMenteBolha'); }

/** Dino e Pedra, papel, tesoura. */
export function playDinoPulo(): void { somDeJogo('playDinoPulo'); }
export function playDinoBatida(): void { somDeJogo('playDinoBatida'); }
export function playPptEscolha(): void { somDeJogo('playPptEscolha'); }
export function playPptVitoria(): void { somDeJogo('playPptVitoria'); }
export function playPptDerrota(): void { somDeJogo('playPptDerrota'); }
