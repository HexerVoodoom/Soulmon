/**
 * Motor de geração do Oráculo (a "leitura"): pontuação de elementos/papéis/
 * alinhamentos/reinos, nomes, formas de evolução, prompts de sprite.
 *
 * Saiu de `../oracle.ts` em 04/10/2026 (rodada 6, perf): era ~70 KB do chunk de
 * ENTRADA e só roda na criação/renascimento — quem chama é `generateOracleAsync`
 * (em `../oracle.ts`) por `import()`. NUNCA importe este arquivo estaticamente
 * de código do chunk de entrada (`oracleBundleSplit.contract.test.ts` cobra).
 * Testes e scripts que precisam do corpo síncrono importam daqui.
 */
import { PODER_ACENTO, PODER_DETALHE } from '../../../functions/api/_poderVerde.js';
import { escolherChaveDeMatiz } from '../../../functions/api/_chromaHue.js';
import { semNomeProibido } from '../../../functions/api/_nomeProibido.js';
import { SPRITE_FACING_PROMPT } from '../spritePose';
import { bbNoNascimento } from '../bbStage';
import { umMotivoDeTempo, motivoTempoPorSemente, motivosNoTexto, MOTIVO_TEMPO_EN, type MotivoTempo } from '../motivoTempo';
import { FAMILY_KIN, CHAMPION_MORPHS_EXTRA, PERFECT_MORPHS_EXTRA, MEGA_MORPHS_EXTRA, ELEMENT_MOTIFS, THEME_MOTIFS, type EvoShape, type KinGroup } from './formas';
import { REALM_MOTIFS, ROLE_METAMORPHS_EXTRA } from './formasReino';
import { applyRitualAnswers } from '../soulProfile/ritualAnswers';
import { CLASS_ELEMENT_LOOK, CLASS_SCHOOL_LOOK, BESTIARY_GROUP_LOOK } from './vocabularioClasse';
import { CHANCE_METAMORFOSE, IMAGO_SHAPES, PUPA_SHAPES, ehLarval, faseDoTexto, linhaImago, textoNaFase, type Fase, type LinhaImago } from './metamorfose';
import type { OracleInputSync, OracleInputWithClass, FamiliasOraculo, ElementId, RoleId, AlignmentId, RealmId, LText, OracleInput, OracleOverrides, ScoreEntry, ArchetypeResult, CreatureStage, OracleResult, FamilySlot, FamilyResult, QuestionEffects, CaminhoRitual } from '../oracle';
import {
  hashString,
  mulberry32,
  pick,
  normalizeName,
  upperFirstText,
  computeNumerology,
  signInfoByName,
  westernSunSign,
  approximateAscendant,
  computeChinese,
  computeVedic,
  ELEMENT_INFO,
  ROLE_INFO,
  ALIGNMENT_INFO,
  REALM_INFO,
  ALIGNMENT_ORDER,
  REALM_ORDER,
  NUMBER_ELEMENTS,
  NUMBER_ROLES,
  ELEMENT_ORDER,
  ROLE_ORDER,
  ORACLE_QUESTIONS,
  RITUAL_ELEMENT_SCALE,
  RITUAL_ALIGNMENT_SCALE,
  RITUAL_REALM_SCALE,
  ROLE_DOMINANCE_COMPENSATION,
  ELEMENT_PATH_COMPENSATION,
  REALM_DOMINANCE_COMPENSATION,
  NUMBER_ALIGNMENT,
  ROLE_ALIGNMENT,
  REALM_WEIGHTS,
  STAGE_NAMES,
  VOWELS,
  CHINESE_ANIMALS,
  CHINESE_ELEMENTS,
  ZODIAC_ELEMENT_ROLE,
  MODALITY_ROLE,
  CHINESE_ANIMAL_ROLE,
  CHINESE_ELEMENT_MAP,
  ELEMENT_DOMINANCE_COMPENSATION,
  ZODIAC_ELEMENT_ALIGNMENT,
  CHINESE_ANIMAL_ALIGNMENT,
} from '../oracle';
import type { CreatureFamily, Subfamily } from './familias';
import type { SoulProfile } from '../soulProfile/profile';

const ALIGNMENT_REALM_BONUS: Record<AlignmentId, RealmId[]> = {
  poder: ['picos', 'deserto'],
  harmonia: ['akasha', 'cavernas'],
  benevolencia: ['campina', 'floresta'],
};

// ---------------------------------------------------------------------------
// 6. Arquétipo — bancos de palavras
// ---------------------------------------------------------------------------

const NOUNS_BY_ELEMENT: Record<ElementId, Array<{ pt: string; en: string }>> = {
  agua: [
    { pt: 'Sereia', en: 'mermaid' }, { pt: 'Leviatã', en: 'leviathan' }, { pt: 'Maré', en: 'tide' },
    { pt: 'Água-viva', en: 'jellyfish' }, { pt: 'Nascente', en: 'spring well' }, { pt: 'Kraken', en: 'kraken' },
  ],
  fogo: [
    { pt: 'Fênix', en: 'phoenix' }, { pt: 'Salamandra', en: 'salamander' }, { pt: 'Vulcão', en: 'volcano' },
    { pt: 'Braseiro', en: 'brazier' }, { pt: 'Cometa', en: 'comet' }, { pt: 'Dragão', en: 'dragon' },
  ],
  terra: [
    { pt: 'Golem', en: 'golem' }, { pt: 'Montanha', en: 'mountain' }, { pt: 'Cristal', en: 'crystal' },
    { pt: 'Urso', en: 'bear' }, { pt: 'Fortaleza', en: 'fortress' }, { pt: 'Menir', en: 'menhir' },
  ],
  ar: [
    { pt: 'Grifo', en: 'griffin' }, { pt: 'Ventania', en: 'gale' }, { pt: 'Pipa', en: 'kite' },
    { pt: 'Falcão', en: 'falcon' }, { pt: 'Nuvem', en: 'cloud' }, { pt: 'Zéfiro', en: 'zephyr' },
  ],
  sombra: [
    { pt: 'Eclipse', en: 'eclipse' }, { pt: 'Corvo', en: 'raven' }, { pt: 'Lanterna', en: 'lantern' },
    { pt: 'Esfinge', en: 'sphinx' }, { pt: 'Névoa', en: 'mist' }, { pt: 'Pantera', en: 'panther' },
  ],
  luz: [
    { pt: 'Farol', en: 'lighthouse' }, { pt: 'Unicórnio', en: 'unicorn' }, { pt: 'Aurora', en: 'aurora' },
    { pt: 'Estrela', en: 'star' }, { pt: 'Prisma', en: 'prism' }, { pt: 'Vaga-lume', en: 'firefly' },
  ],
  planta: [
    { pt: 'Mandrágora', en: 'mandrake' }, { pt: 'Carvalho', en: 'oak tree' }, { pt: 'Vitória-régia', en: 'giant water lily' },
    { pt: 'Cacto', en: 'cactus' }, { pt: 'Cogumelo', en: 'mushroom' }, { pt: 'Bambu', en: 'bamboo' },
  ],
  industrial: [
    { pt: 'Autômato', en: 'automaton' }, { pt: 'Fornalha', en: 'furnace' }, { pt: 'Dínamo', en: 'dynamo' },
    { pt: 'Bigorna', en: 'anvil' }, { pt: 'Locomotiva', en: 'locomotive' }, { pt: 'Satélite', en: 'satellite' },
  ],
};

// Adjetivos por função (concordância neutra impossível em PT — usamos formas que
// funcionam razoavelmente com os substantivos do banco; ajuste fino é estético).
const ADJECTIVES_BY_ROLE: Record<RoleId, LText[]> = {
  suporte: [
    { pt: 'acolhedor', en: 'nurturing' }, { pt: 'gentil', en: 'gentle' }, { pt: 'devotado', en: 'devoted' },
    { pt: 'curador', en: 'healing' }, { pt: 'leal', en: 'loyal' },
  ],
  tanque: [
    { pt: 'inabalável', en: 'unshakable' }, { pt: 'protetor', en: 'protective' }, { pt: 'colossal', en: 'colossal' },
    { pt: 'firme', en: 'steadfast' }, { pt: 'de casca dura', en: 'hard-shelled' },
  ],
  fisico: [
    { pt: 'feroz', en: 'fierce' }, { pt: 'indomável', en: 'untamable' }, { pt: 'veloz', en: 'swift' },
    { pt: 'implacável', en: 'relentless' }, { pt: 'valente', en: 'valiant' },
  ],
  magico: [
    { pt: 'arcano', en: 'arcane' }, { pt: 'enigmático', en: 'enigmatic' }, { pt: 'hipnótico', en: 'hypnotic' },
    { pt: 'visionário', en: 'visionary' }, { pt: 'etéreo', en: 'ethereal' },
  ],
  alcance: [
    { pt: 'certeiro', en: 'sharp-eyed' }, { pt: 'paciente', en: 'patient' }, { pt: 'vigilante', en: 'watchful' },
    { pt: 'astuto', en: 'cunning' }, { pt: 'preciso', en: 'precise' },
  ],
};

const ADJECTIVES_BY_ELEMENT: Record<ElementId, LText[]> = {
  agua: [
    { pt: 'profundo', en: 'deep' }, { pt: 'sereno', en: 'serene' }, { pt: 'fluido', en: 'flowing' },
    { pt: 'marinho', en: 'tidal' }, { pt: 'ondulante', en: 'rippling' }, { pt: 'glacial', en: 'glacial' },
    { pt: 'enevoado', en: 'misty' }, { pt: 'flutuante', en: 'buoyant' },
  ],
  fogo: [
    { pt: 'ardente', en: 'blazing' }, { pt: 'incandescente', en: 'incandescent' }, { pt: 'fervoroso', en: 'fervent' },
    { pt: 'fumegante', en: 'smoldering' }, { pt: 'fundido', en: 'molten' }, { pt: 'aceso', en: 'kindled' },
    { pt: 'vulcânico', en: 'volcanic' }, { pt: 'iluminado por brasas', en: 'ember-lit' },
  ],
  terra: [
    { pt: 'ancestral', en: 'ancient' }, { pt: 'sólido', en: 'solid' }, { pt: 'fértil', en: 'fertile' },
    { pt: 'rústico', en: 'rugged' }, { pt: 'musgoso', en: 'mossy' }, { pt: 'enraizado', en: 'rooted' },
    { pt: 'duradouro', en: 'enduring' }, { pt: 'de veios de cristal', en: 'crystal-veined' },
  ],
  ar: [
    { pt: 'ligeiro', en: 'nimble' }, { pt: 'etéreo', en: 'airy' }, { pt: 'imprevisível', en: 'unpredictable' },
    { pt: 'ventoso', en: 'breezy' }, { pt: 'altaneiro', en: 'soaring' }, { pt: 'plumoso', en: 'feathery' },
    { pt: 'rodopiante', en: 'swirling' }, { pt: 'sem peso', en: 'weightless' },
  ],
  sombra: [
    { pt: 'noturno', en: 'nocturnal' }, { pt: 'oculto', en: 'hidden' }, { pt: 'insondável', en: 'unfathomable' },
    { pt: 'velado', en: 'veiled' }, { pt: 'crepuscular', en: 'twilit' }, { pt: 'sussurrante', en: 'whispering' },
    { pt: 'enluarado', en: 'moonlit' }, { pt: 'reservado', en: 'secretive' },
  ],
  luz: [
    { pt: 'radiante', en: 'radiant' }, { pt: 'cintilante', en: 'shimmering' }, { pt: 'benevolente', en: 'benevolent' },
    { pt: 'luminoso', en: 'luminous' }, { pt: 'reluzente', en: 'gleaming' }, { pt: 'estrelado', en: 'starlit' },
    { pt: 'aureolado', en: 'haloed' }, { pt: 'prismático', en: 'prismatic' },
  ],
  planta: [
    { pt: 'florescente', en: 'blooming' }, { pt: 'perene', en: 'evergreen' }, { pt: 'silvestre', en: 'wild-grown' },
    { pt: 'verdejante', en: 'verdant' }, { pt: 'frondoso', en: 'leafy' }, { pt: 'vicejante', en: 'thriving' },
    { pt: 'em botão', en: 'budding' }, { pt: 'coroado de vinhas', en: 'vine-wreathed' },
  ],
  industrial: [
    { pt: 'cromado', en: 'chrome-plated' }, { pt: 'incansável', en: 'tireless' }, { pt: 'engenhoso', en: 'ingenious' },
    { pt: 'forjado', en: 'forged' }, { pt: 'esculpido', en: 'carved' }, { pt: 'cristalino', en: 'crystalline' },
    { pt: 'robusto', en: 'sturdy' }, { pt: 'aquecido pela fornalha', en: 'furnace-lit' },
  ],
};

// Pool GRANDE de traços concretos por elemento — usado para o ELEMENTO
// SECUNDÁRIO: vira só um adjetivo/material aplicado na criatura (nunca muda
// a classe definitiva, ver CLASS_MATRIX). Propositalmente maior e mais
// concreto que ADJECTIVES_BY_ELEMENT (que alimenta outros textos).
const ELEMENT_FLAVOR_WORDS: Record<ElementId, LText[]> = {
  agua: [
    { pt: 'aquático', en: 'aquatic' }, { pt: 'translúcido', en: 'translucent' },
    { pt: 'gelado', en: 'frosted' }, { pt: 'perolado', en: 'pearlescent' },
    { pt: 'salgado', en: 'briny' }, { pt: 'abissal', en: 'abyssal' },
    { pt: 'orvalhado', en: 'dew-kissed' }, { pt: 'de maré-viva', en: 'tidal' },
  ],
  fogo: [
    { pt: 'flamejante', en: 'blazing' }, { pt: 'incandescente', en: 'incandescent' },
    { pt: 'acinzentado', en: 'ashen' }, { pt: 'vulcânico', en: 'volcanic' },
    { pt: 'em brasa', en: 'ember-lit' }, { pt: 'fumegante', en: 'smoldering' },
    { pt: 'magmático', en: 'magmatic' }, { pt: 'chamuscado', en: 'scorched' },
  ],
  terra: [
    { pt: 'rochoso', en: 'rocky' }, { pt: 'ancestral', en: 'ancient' },
    { pt: 'argiloso', en: 'clay-formed' }, { pt: 'cristalino', en: 'crystalline' },
    { pt: 'musgoso', en: 'mossy' }, { pt: 'fossilizado', en: 'fossilized' },
    { pt: 'mineral', en: 'mineral-crusted' }, { pt: 'de casca dura', en: 'hard-shelled' },
  ],
  ar: [
    { pt: 'etéreo', en: 'ethereal' }, { pt: 'emplumado', en: 'feathered' },
    { pt: 'tempestuoso', en: 'stormy' }, { pt: 'veloz', en: 'swift' },
    { pt: 'diáfano', en: 'gossamer' }, { pt: 'nebuloso', en: 'misty' },
    { pt: 'eletrizado', en: 'static-charged' }, { pt: 'leve como o ar', en: 'airy' },
  ],
  sombra: [
    { pt: 'sombrio', en: 'shadowy' }, { pt: 'espectral', en: 'spectral' },
    { pt: 'enevoado', en: 'misty' }, { pt: 'sussurrante', en: 'whispering' },
    { pt: 'umbrio', en: 'umbral' }, { pt: 'esfumaçado', en: 'smoky' },
    { pt: 'encoberto', en: 'hidden' }, { pt: 'noturno', en: 'nocturnal' },
  ],
  luz: [
    { pt: 'radiante', en: 'radiant' }, { pt: 'perolado', en: 'pearl-sheened' },
    { pt: 'cintilante', en: 'shimmering' }, { pt: 'celestial', en: 'celestial' },
    { pt: 'luminoso', en: 'glowing' }, { pt: 'resplandecente', en: 'resplendent' },
    { pt: 'sagrado', en: 'sacred' }, { pt: 'brilhante', en: 'luminous' },
  ],
  planta: [
    { pt: 'musgoso', en: 'mossy' }, { pt: 'florido', en: 'flowering' },
    { pt: 'espinhoso', en: 'thorny' }, { pt: 'viçoso', en: 'verdant' },
    { pt: 'raizudo', en: 'root-laced' }, { pt: 'fúngico', en: 'fungal' },
    { pt: 'fotossintético', en: 'photosynthetic' }, { pt: 'silvestre', en: 'wild-grown' },
  ],
  industrial: [
    { pt: 'robótico', en: 'robotic' }, { pt: 'ciborgue', en: 'cybernetic' },
    { pt: 'mecânico', en: 'mechanical' }, { pt: 'enferrujado', en: 'rusted' },
    { pt: 'feito de sucata', en: 'scrap-built' }, { pt: 'tipo marionete', en: 'puppet-like' },
    { pt: 'poluído', en: 'polluted' }, { pt: 'cromado', en: 'chrome-plated' },
  ],
};

// ---------------------------------------------------------------------------
// 7. Criatura — bestiário de fusão, características e prompts
// ---------------------------------------------------------------------------

// Bancos AMPLOS de propósito: a máquina de nomes era o gargalo de entropia do
// pipeline (identidade ~96% única virava ~89% de nomes únicos). Regras dos
// bancos: radical curto (4-7 letras), pronunciável, com sabor do elemento/
// reino; NUNCA nome de franquia; evitar quase-gêmeos entre bancos (foi o
// 'Sylvo' da floresta colidindo com o 'Sylva' da planta — Sylvafa/Sylvofa
// eram perceptivelmente o mesmo nome).
const ELEMENT_NAME_STEMS: Record<ElementId, string[]> = {
  agua: ['Aqua', 'Hydro', 'Maris', 'Nixa', 'Undi', 'Coral', 'Naia', 'Torren'],
  fogo: ['Pyra', 'Igni', 'Flare', 'Vulko', 'Faiska', 'Emba', 'Ardo', 'Forna'],
  terra: ['Terra', 'Gaio', 'Rocko', 'Petra', 'Grani', 'Argil', 'Basal', 'Monti'],
  ar: ['Aero', 'Zephy', 'Venti', 'Skye', 'Aira', 'Nimbo', 'Alize', 'Zonda'],
  sombra: ['Umbra', 'Nykta', 'Noxi', 'Krow', 'Duska', 'Vespra', 'Morvo', 'Onyra'],
  luz: ['Lumi', 'Solari', 'Astra', 'Helio', 'Luxa', 'Fulgo', 'Alba', 'Prisma'],
  planta: ['Flora', 'Verdi', 'Sylva', 'Thorn', 'Bromia', 'Vinea', 'Mossa', 'Germi'],
  industrial: ['Mecha', 'Gear', 'Volta', 'Ferro', 'Servo', 'Dyna', 'Cupra', 'Zinka'],
};

const REALM_NAME_STEMS: Record<RealmId, string[]> = {
  deserto: ['Duna', 'Sahar', 'Mira', 'Oasi', 'Cactu', 'Siro'],
  picos: ['Zeka', 'Tromu', 'Raiku', 'Cumo', 'Alpi', 'Cerra'],
  oceano: ['Abyssa', 'Nauti', 'Mareo', 'Ondra', 'Salso', 'Batia'],
  pantano: ['Boggu', 'Mirena', 'Sludge', 'Brego', 'Lodru', 'Charko'],
  floresta: ['Bosco', 'Nebli', 'Kodama', 'Cerni', 'Ramu', 'Fronde'],
  cavernas: ['Grotta', 'Stalag', 'Ekko', 'Kripta', 'Geoda', 'Cavra'],
  gelo: ['Kriona', 'Frosta', 'Boreal', 'Nevia', 'Glacu', 'Polara'],
  campina: ['Prati', 'Leana', 'Solis', 'Tryga', 'Relva', 'Savna'],
  akasha: ['Akasha', 'Aetheri', 'Nimbra', 'Mantra', 'Orbe', 'Anima'],
};

// Codas de nome: começam em vogal e vêm sempre depois da consoante da sílaba
// pessoal (radical + consoante + coda) — é o que mantém o resultado
// pronunciável. Até a B4 havia um banco "após vogal" para radical + coda sem
// nada do nome, e esse padrão era o que mais colidia (C8).
const NAME_CODAS_AFTER_CONSONANT = ['is', 'ix', 'ar', 'el', 'yn', 'ia', 'or', 'us', 'eo', 'ax', 'on', 'ura'];
// Cauda curta do padrão radical+sílaba+cauda (a sílaba pessoal termina em
// vogal, então a cauda é 1 consoante ou vogal fechando: Flaredin, Flaredis…).
const NAME_TAILS = ['n', 'r', 's', 'l', 'x', 'a', 'o', 'u'];

// Prefixos de nome por LINHA de evolução (uma linha por tipo) — o nome conta
// a história: Fang→War→Zeed (Poder), Sage→Meta→Aeon (Harmonia), Holy→Arch→Seraph
// (Benevolência), e o Ultra é sempre Triune_. NENHUM nome de estágio leva sufixo
// fixo (ver `rookieName`/`ultraName`) — combinar prefixo + sufixo mecânico
// é o que soletrava nomes de outra franquia.
const CHAMPION_PREFIXES: Record<AlignmentId, string[]> = {
  poder: ['Fang', 'Dark', 'Rage', 'Grim'],
  harmonia: ['Sage', 'Rune', 'Gale', 'Echo'],
  benevolencia: ['Holy', 'Sol', 'Aegis', 'Bell'],
};
const PERFECT_STAGE_PREFIXES: Record<AlignmentId, string[]> = {
  poder: ['War', 'Chaos', 'Doom', 'Havoc', 'Titan', 'Tyrant'],
  harmonia: ['Meta', 'Astra', 'Prime', 'Nova', 'Lyra', 'Axis'],
  benevolencia: ['Arch', 'Radiant', 'Lumen', 'Aura', 'Grace', 'Solace'],
};
const MEGA_STAGE_PREFIXES: Record<AlignmentId, string[]> = {
  poder: ['Zeed', 'Omega', 'Abyss', 'Typhon', 'Ruin', 'Vorax'],
  harmonia: ['Aeon', 'Zenith', 'Cosmo', 'Orbis', 'Sophos', 'Eterna'],
  benevolencia: ['Seraph', 'Ultima', 'Elysium', 'Divina', 'Celeste', 'Empyrea'],
};

// ---------------------------------------------------------------------------
// POOL DE FORMAS DE EVOLUÇÃO por nível — arquétipos corporais no espírito dos
// Soulmon (e um pouco de Pokémon): shapes variados por estágio, com afinidade
// de tipo (alignments) e de elemento (elements). Vazio = serve para qualquer.
// A forma é sorteada por linha, sem repetir entre as 9 evoluções.
// ---------------------------------------------------------------------------


export const CHAMPION_SHAPES: EvoShape[] = [
  { pt: 'dinossauro tirano bípede com crista de caveira', en: 'a bipedal tyrant dinosaur with a horned skull crest', elements: ['fogo', 'terra'], alignments: ['poder'] },
  { pt: 'fera lupina selvagem de quatro patas', en: 'a savage four-legged wolf beast with bristling fur', elements: ['sombra', 'agua'], alignments: ['poder', 'harmonia'] },
  { pt: 'ogro brutamontes com clava de osso', en: 'a hulking ogre brute swinging a bone club', elements: ['terra'], alignments: ['poder'] },
  { pt: 'guerreiro demônio de asas rasgadas', en: 'a horned demon warrior with tattered wings', elements: ['sombra'], alignments: ['poder'] },
  { pt: 'predador marinho de barbatanas-navalha', en: 'a razor-finned sea predator with a harpoon snout', elements: ['agua'], alignments: ['poder'] },
  { pt: 'serpente venenosa de capuz', en: 'a hooded venomous serpent with dripping fangs', elements: ['sombra', 'planta'], alignments: ['poder'] },
  { pt: 'bípede ambulante de boca larga e dentada', en: 'a walking biped with a broad head and a lunging stance', elements: ['planta'], alignments: ['poder'] },
  { pt: 'fera elegante de cauda em meia-lua', en: 'a sleek quadruped beast with a crescent-tipped tail', elements: [], alignments: ['harmonia'] },
  { pt: 'inseto de carapaça e chifre elétrico', en: 'a giant carapaced insect with a crackling electric horn', elements: ['industrial', 'ar'], alignments: ['harmonia'] },
  { pt: 'coruja-fera de asas rúnicas', en: 'a great owl beast with rune-marked wings', elements: ['ar', 'sombra'], alignments: ['harmonia'] },
  { pt: 'golem sentinela de pedra', en: 'a stone golem sentinel with glowing core lines', elements: ['terra'], alignments: ['harmonia'] },
  { pt: 'raposa mística de várias caudas', en: 'a mystic fox with multiple flowing tails', elements: ['sombra', 'luz'], alignments: ['harmonia'] },
  { pt: 'andarilho bípede de juntas marcadas', en: 'a stiff-legged walking biped with clearly marked joints', elements: ['industrial'], alignments: ['harmonia'] },
  { pt: 'dragão-marinho de coral', en: 'a coral sea-dragon with gem-studded scales', elements: ['agua'], alignments: ['harmonia'] },
  { pt: 'corcel alado nobre', en: 'a noble winged stallion with a shining mane', elements: ['luz', 'ar'], alignments: ['benevolencia'] },
  { pt: 'cão de guarda de carapaça cor de bronze', en: 'a loyal guardian hound with a bronze-toned carapace', elements: ['luz', 'terra'], alignments: ['benevolencia'] },
  { pt: 'lutador angélico de bastão sagrado', en: 'an angelic fighter wielding a sacred staff', elements: ['luz'], alignments: ['benevolencia'] },
  { pt: 'dragão-flor de asas de pétala', en: 'a flower dragon with petal wings', elements: ['planta'], alignments: ['benevolencia'] },
  { pt: 'yeti guardião das neves', en: 'a gentle snow yeti guardian with icicle bracers', elements: ['agua', 'terra'], alignments: ['benevolencia'] },
  { pt: 'ave-canora gigante da alvorada', en: 'a giant dawn songbird with radiant tail feathers', elements: ['ar', 'luz'], alignments: ['benevolencia'] },
  { pt: 'fera de juba flamejante', en: 'a proud beast with a blazing flame mane', elements: ['fogo'], alignments: [] },
  { pt: 'raptor relâmpago', en: 'a lightning raptor crackling with static', elements: ['ar', 'industrial'], alignments: [] },
  { pt: 'bípede esguio de membros longos e articulados', en: 'a slender biped with long loosely jointed limbs', elements: ['sombra', 'industrial'], alignments: ['poder', 'harmonia'] },
  { pt: 'tartaruga guerreira de rio', en: 'a river turtle warrior with a shell-shield', elements: ['agua', 'terra'], alignments: [] },
];

export const PERFECT_SHAPES: EvoShape[] = [
  { pt: 'dinossauro bípede com um braço desproporcional', en: 'a bipedal dinosaur with one oversized arm and a heavy chest', elements: ['industrial', 'fogo'], alignments: ['poder'] },
  { pt: 'nobre vampiro de capa alta', en: 'a vampire noble with a high-collared cape', elements: ['sombra'], alignments: ['poder'] },
  { pt: 'general demônio de seis braços', en: 'a six-armed demon general gripping many weapons', elements: ['sombra', 'fogo'], alignments: ['poder'] },
  { pt: 'ceifador espectral de foice', en: 'a spectral reaper wraith carrying a great scythe', elements: ['sombra'], alignments: ['poder'] },
  { pt: 'leviatã de escamas em placas colossal', en: 'a colossal plate-scaled leviathan breaching the deep', elements: ['agua'], alignments: ['poder'] },
  { pt: 'minotauro de guerra acorrentado', en: 'a chained war minotaur with cracked horns', elements: ['terra', 'fogo'], alignments: ['poder'] },
  { pt: 'campeão de placas ósseas e grande chifre curvo', en: 'a towering bone-plated champion with a great curved horn', elements: ['industrial', 'terra'], alignments: ['harmonia', 'benevolencia'] },
  { pt: 'mago bípede de manto longo e mãos abertas', en: 'a long-robed biped with open channeling hands', elements: ['luz', 'agua'], alignments: ['harmonia'] },
  { pt: 'místico flutuante de ombros largos', en: 'a floating broad-shouldered mystic with trailing robes', elements: ['luz', 'sombra'], alignments: ['harmonia'] },
  { pt: 'esfinge enigmática', en: 'an enigmatic sphinx posing eternal riddles', elements: ['luz', 'terra'], alignments: ['harmonia'] },
  { pt: 'atirador bípede de braço longo e postura firme', en: 'a steady-stanced biped gunner with one long extended arm', elements: ['industrial'], alignments: ['harmonia'] },
  { pt: 'rainha-inseto da colmeia', en: 'a regal insect queen with layered wing veils', elements: ['planta', 'ar'], alignments: ['harmonia'] },
  { pt: 'valquíria de lança luminosa e crista alada', en: 'a valkyrie with a luminous lance and a winged crest', elements: ['luz', 'ar'], alignments: ['benevolencia'] },
  { pt: 'sumo-sacerdote bestial', en: 'a beastly high priest in ceremonial vestments', elements: ['luz'], alignments: ['benevolencia'] },
  { pt: 'paladino canino de escudo duplo', en: 'a canine paladin bearing twin shields', elements: ['luz', 'terra'], alignments: ['benevolencia'] },
  { pt: 'rainha do jardim vivo', en: 'a garden queen whose gown blooms with living flowers', elements: ['planta'], alignments: ['benevolencia'] },
  { pt: 'dama da geleira', en: 'a glacier maiden crowned with aurora ice', elements: ['agua', 'luz'], alignments: ['benevolencia'] },
  { pt: 'harpia rainha das tempestades', en: 'a storm harpy queen wreathed in lightning', elements: ['ar'], alignments: [] },
  { pt: 'ancião treant de galhos sábios', en: 'an elder treant with wise branching antlers', elements: ['planta', 'terra'], alignments: [] },
  { pt: 'juggernaut de carapaça em camadas', en: 'a layered-carapace juggernaut with a hulking frame', elements: ['fogo', 'terra'], alignments: [] },
];

export const MEGA_SHAPES: EvoShape[] = [
  { pt: 'dragão soberano de escamas negras e espinhos', en: 'a dragon overlord covered in black spiked scales', elements: ['fogo', 'sombra'], alignments: ['poder'] },
  { pt: 'deus-demônio do abismo', en: 'an abyssal demon god wreathed in dark flames', elements: ['sombra'], alignments: ['poder'] },
  { pt: 'deus da guerra berserker de machados gêmeos', en: 'a berserker war god swinging twin great-axes', elements: ['fogo', 'terra'], alignments: ['poder'] },
  { pt: 'serpente do fim que morde o horizonte', en: 'a doom serpent vast enough to bite the horizon', elements: ['agua', 'sombra'], alignments: ['poder'] },
  { pt: 'kaiju colossal de postura curvada', en: 'a hunched colossal kaiju form with a heavy tail', elements: ['industrial', 'fogo'], alignments: ['poder'] },
  { pt: 'lorde lobisomem da lua de sangue', en: 'a blood-moon werewolf lord in shredded regalia', elements: ['sombra'], alignments: ['poder'] },
  { pt: 'dragão cósmico da ordem', en: 'a cosmic dragon whose scales map the constellations', elements: ['luz', 'ar'], alignments: ['harmonia'] },
  { pt: 'divindade de anéis orbitais e halo', en: 'a deity-like body encircled by orbital rings and a halo', elements: ['industrial'], alignments: ['harmonia'] },
  { pt: 'soberano de postura régia e coroa-halo', en: 'a regal sovereign form crowned with a floating halo', elements: ['industrial', 'luz'], alignments: ['harmonia'] },
  { pt: 'imperador-fera dos sábios', en: 'a sage emperor beast draped in scholar silks', elements: ['terra', 'luz'], alignments: ['harmonia'] },
  { pt: 'imperatriz-esfinge estelar', en: 'a star sphinx empress with galaxy-pattern wings', elements: ['sombra', 'luz'], alignments: ['harmonia'] },
  { pt: 'duelista divino de mercúrio', en: 'a quicksilver divine duelist with flowing liquid-metal crests', elements: ['agua', 'industrial'], alignments: ['harmonia'] },
  { pt: 'campeão sagrado de couraça branca e capa', en: 'a holy champion with white plated hide and a flowing cape', elements: ['luz'], alignments: ['benevolencia'] },
  { pt: 'serafim de dez asas', en: 'a ten-winged seraph radiating gentle light', elements: ['luz', 'ar'], alignments: ['benevolencia'] },
  { pt: 'deusa da vida do jardim eterno', en: 'a life goddess of the eternal garden trailing blossoms', elements: ['planta', 'luz'], alignments: ['benevolencia'] },
  { pt: 'imperador fênix solar', en: 'a solar phoenix emperor with a corona crest', elements: ['fogo', 'luz'], alignments: ['benevolencia'] },
  { pt: 'colosso guardião da cidadela', en: 'a citadel guardian colossus sheltering a tiny town on its back', elements: ['terra'], alignments: ['benevolencia'] },
  { pt: 'soberana curadora dos oceanos', en: 'an ocean sovereign healer robed in living tides', elements: ['agua'], alignments: ['benevolencia'] },
  { pt: 'avatar da árvore-mundo', en: 'a world-tree avatar with continents of moss on its shoulders', elements: ['planta', 'terra'], alignments: [] },
  { pt: 'deus-cervo da aurora', en: 'an aurora stag god with antlers of northern lights', elements: ['luz', 'agua'], alignments: [] },
  { pt: 'fera de duas almas yin-yang', en: 'a twin-souled yin-yang beast, half light and half shadow', elements: ['luz', 'sombra'], alignments: [] },
];

CHAMPION_SHAPES.push(...CHAMPION_MORPHS_EXTRA);
PERFECT_SHAPES.push(...PERFECT_MORPHS_EXTRA);
MEGA_SHAPES.push(...MEGA_MORPHS_EXTRA);

/** Sorteia uma forma de evolução: prioriza afinidade de tipo e de elemento,
 *  nunca repete forma entre as 9 evoluções da mesma criatura. */
function pickShape(
  rng: () => number,
  pool: EvoShape[],
  branch: AlignmentId,
  elements: ElementId[],
  used: Set<string>,
  kin?: KinGroup,
): EvoShape {
  let candidates = pool.filter(s => !used.has(s.en) && (s.alignments.length === 0 || s.alignments.includes(branch)));
  const elMatches = candidates.filter(s => s.elements.length === 0 || s.elements.some(e => elements.includes(e)));
  if (elMatches.length >= 2) candidates = elMatches;
  // Afinidade LEVE com a espécie do rookie (só se sobrar escolha).
  if (kin) {
    const kinMatches = candidates.filter(s => s.kin?.includes(kin));
    if (kinMatches.length >= 2) candidates = kinMatches;
  }
  if (candidates.length === 0) candidates = pool.filter(s => !used.has(s.en));
  if (candidates.length === 0) candidates = pool;
  const shape = pick(rng, candidates);
  used.add(shape.en);
  return shape;
}

/** Sorteia o MOTIVO (eixo separado da morfologia): pool do(s) elemento(s) do
 *  Soulmon + temas afins (vileza, morte, arcano…); nunca repete entre as
 *  evoluções da mesma criatura. */
function pickMotif(rng: () => number, elements: ElementId[], used: Set<string>, tempo: MotivoTempo): LText {
  // §324: o motivo de tempo da OUTRA família (ampulheta x relógio) nem entra no sorteio — a criatura tem um lado só.
  const doLado = (x: LText) => motivosNoTexto(x.en).every(m => m === tempo);
  const pool: LText[] = [];
  for (const e of elements) pool.push(...ELEMENT_MOTIFS[e].filter(doLado));
  for (const th of Object.values(THEME_MOTIFS)) {
    if (th.elements.some(e => elements.includes(e))) pool.push(...th.motifs.filter(doLado));
  }
  let cand = pool.filter(x => !used.has(x.en));
  if (cand.length === 0) cand = Object.values(ELEMENT_MOTIFS).flat().filter(x => doLado(x) && !used.has(x.en));
  if (cand.length === 0) cand = pool;
  const m = pick(rng, cand);
  used.add(m.en);
  return m;
}

// FAMÍLIAS — os DADOS (`CREATURE_FAMILIES`, `MOTIVO_ELEMENTO_CLASSE`) moram
// em `./oracle/familias.ts`, carregado sob demanda por `generateOracleAsync`
// (Fase 2). Aqui fica só a lógica, que recebe as famílias por parâmetro.
const sf = (pt: string, en: string, nounPt: string, nounEn: string): Subfamily =>
  ({ pt, en, noun: { pt: nounPt, en: nounEn } });

/**
 * Ponte entre a taxonomia GROSSA do bestiário (`BestiaryCreature.familia`/
 * `.biologia`, `utils/soulProfile/bestiary/select.ts` — 12 valores de família
 * e 9 de biologia hoje no pool) e a taxonomia FINA daqui (`CREATURE_FAMILIES`,
 * 43 ids, cada um com subfamílias próprias). Nenhum dos dois lados inventa
 * bicho novo — é só a tradução necessária para `pickFamilies` conseguir usar
 * o que `pipeline.ts` já calcula e manda em `bestiaryInspiration.familia`/
 * `.biologia`, hoje escrito e nunca lido (achado de 28/09/2026). `biologia`
 * é mais específica que `familia` e vence quando as duas apontam famílias
 * diferentes — é o campo mais próximo de uma classificação inequívoca que o
 * bestiário tem.
 */
const BIOLOGIA_TO_FAMILY_IDS: Record<string, string[]> = {
  'Fungo': ['fungus'],
  'Planta': ['flower', 'tree', 'carniplant', 'desertplant', 'vine', 'fruitgourd'],
  'Anfíbio': ['amphibian'],
  'Ave': ['raptor', 'corvid', 'owl', 'songbird', 'waterfowl', 'seabird', 'ornamentalbird', 'ratite'],
  'Humanoide': ['halfhuman', 'goblinoid'],
  'Inseto/Aracnídeo': ['caterpillar', 'mantis', 'hymenopteran', 'dragonfly', 'orthopteran', 'myriapod', 'spider', 'scorpion'],
  'Invertebrado': ['cephalopod', 'crab', 'lobster'],
  'Mamífero': ['feline', 'canine', 'ursine', 'rodent', 'equine', 'bovine', 'deer', 'primate', 'mustelid', 'proboscidean', 'chiroptera'],
  'Molusco': ['cephalopod'],
  'Peixe': ['shark', 'deepsea', 'reeffish', 'eel', 'pelagicfish', 'cetacean'],
  'Réptil': ['reptile', 'dinosaur'],
};

/** ⚠️ Vocabulário trocado em 28/09/2026: a `familia` do pool passou a ser o
 *  GRUPO da criatura (os grupos pedidos pelo dono — `scripts/bestiario-
 *  originais.mjs`), fino o bastante para decidir sozinho. Por isso a
 *  família agora vence a biologia em `bestiaryFamilyIds` (cnidário e verme
 *  compartilham `biologia: ['Invertebrado']`). */
const FAMILIA_TO_FAMILY_IDS: Record<string, string[]> = {
  fungo: ['fungus'],
  planta: ['flower', 'tree', 'carniplant', 'desertplant', 'vine', 'fruitgourd'],
  peixe: ['shark', 'deepsea', 'reeffish', 'eel', 'pelagicfish'],
  inseto: ['caterpillar', 'mantis', 'hymenopteran', 'dragonfly', 'orthopteran', 'myriapod'],
  aracnideo: ['spider', 'scorpion'],
  anfibio: ['amphibian'],
  reptil: ['reptile', 'dinosaur', 'dragon'],
  ave: ['raptor', 'corvid', 'owl', 'songbird', 'waterfowl', 'seabird', 'ornamentalbird', 'ratite'],
  mamifero: ['feline', 'canine', 'ursine', 'rodent', 'equine', 'bovine', 'deer', 'primate', 'mustelid', 'proboscidean', 'chiroptera', 'cetacean'],
  cnidario: ['cnidarian'],
  // Fase 1 B1 (28/09/2026): o tardígrado saiu do grupo `invertebrado` (1
  // criatura só) para `verme`, e a centopeia que ele puxava veio junto.
  verme: ['worm', 'myriapod'],
  molusco: ['cephalopod'],
  crustaceo: ['crab', 'lobster'],
  monstro: ['chimeric', 'slime', 'aquamyth', 'lycan', 'dragon'],
  humanoide: ['halfhuman', 'goblinoid', 'giantkin', 'lycan'],
  construto: ['construct'],
  etereo: ['fae', 'yokai'],
  morto_vivo: ['zombie', 'skeleton', 'ghost', 'vampire'],
  extraplanetario: ['extraterrestrial'],
  geologico: ['geological'],
  elemental: ['elemental', 'genie', 'golem'],
  demonio: ['fiend', 'yokai'],
  angelical: ['celestial', 'unicornkin'],
  draconico: ['dragon'],
};

/** Ids de `CREATURE_FAMILIES` sugeridos pela inspiração do bestiário — `null`
 *  se ela não render nenhum id conhecido (aí `pickFamilies` cai no comportamento
 *  de sempre, só por elemento/reino). */
function bestiaryFamilyIds(familia: string | null, biologia: string[]): string[] | null {
  if (familia) {
    const ids = FAMILIA_TO_FAMILY_IDS[familia];
    if (ids) return ids;
  }
  for (const b of biologia) {
    const ids = BIOLOGIA_TO_FAMILY_IDS[b];
    if (ids) return ids;
  }
  return null;
}

// Pool ESPECIAL de OBJETOS — só pode aparecer no 2º slot de família e é raro.
const FAMILY_OBJECTS: Subfamily[] = [
  sf('luminária', 'lantern', 'lanterna', 'lantern'),
  sf('grimório', 'tome', 'livro de feitiços', 'spellbook'),
  sf('espelho', 'mirror', 'espelho', 'mirror'),
  sf('sino', 'bell', 'sino', 'bell'),
  sf('cálice', 'chalice', 'cálice', 'chalice'),
  sf('coroa', 'crown', 'coroa', 'crown'),
  sf('chave', 'key', 'chave', 'key'),
  sf('bússola', 'compass', 'bússola', 'compass'),
  sf('ampulheta', 'hourglass', 'ampulheta', 'hourglass'),
  sf('bigorna', 'anvil', 'bigorna', 'anvil'),
  sf('tambor', 'drum', 'tambor', 'drum'),
  sf('máscara', 'mask', 'máscara', 'mask'),
  sf('escudo', 'shield', 'escudo', 'shield'),
  sf('orbe', 'orb', 'orbe', 'orb'),
  sf('telescópio', 'telescope', 'telescópio', 'telescope'),
  sf('guarda-chuva', 'umbrella', 'guarda-chuva', 'umbrella'),
  sf('pipa', 'kite', 'pipa', 'kite'),
  sf('caixa de música', 'music box', 'caixa de música', 'music box'),
  sf('vela', 'candle', 'vela', 'candle'),
  sf('peça de xadrez', 'chess piece', 'peça de xadrez', 'chess piece'),
  sf('dado', 'die', 'dado', 'die'),
  sf('moeda', 'coin', 'moeda', 'coin'),
  sf('pergaminho', 'scroll', 'pergaminho', 'scroll'),
  sf('pena de escrever', 'quill', 'pena', 'quill'),
  sf('cajado', 'staff', 'cajado', 'staff'),
  sf('varinha', 'wand', 'varinha', 'wand'),
  sf('bola de cristal', 'crystal ball', 'bola de cristal', 'crystal ball'),
  sf('bule', 'teapot', 'bule', 'teapot'),
  sf('marionete', 'marionette', 'marionete', 'marionette'),
  sf('fonógrafo', 'phonograph', 'fonógrafo', 'phonograph'),
  sf('âncora', 'anchor', 'âncora', 'anchor'),
  sf('fechadura', 'lockbox', 'baú-fechadura', 'lockbox'),
  sf('foguete', 'rocket', 'foguete', 'rocket'),
];

/** Constrói um FamilySlot a partir de uma família + subfamília. */
function makeSlot(fam: CreatureFamily, sub: Subfamily): FamilySlot {
  return { family: fam.name, subfamily: { pt: sub.pt, en: sub.en }, noun: sub.noun, isObject: false };
}

/**
 * Seleciona as duas famílias. Regras:
 *  - Slot 1 (dominante): família com afinidade ao elemento/reino, subfamília
 *    sorteada. Descrição do pet citando um bicho tem prioridade.
 *  - Slot 2 (impacto menor): ~65% MESMA família (mono), ~30% 2ª família
 *    distinta, ~5% um OBJETO (pool especial, só aqui).
 */
/** Famílias/subfamílias citadas pelo nome num texto já normalizado. */
function familiasCitadas(CREATURE_FAMILIES: CreatureFamily[], text: string): Array<{ f: CreatureFamily; s: Subfamily }> {
  if (!text) return [];
  // Palavra inteira (com plural): por substring, "ant" casava "wearing a lantern", "crow" casava "crown", "eel" casava "steel".
  const cita = (nome: string) => new RegExp(`\\b${normalizeText(nome).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(e?s)?\\b`).test(text);
  return CREATURE_FAMILIES.flatMap(f => f.subs.filter(s => [s.noun.en, s.noun.pt, f.name.en, f.name.pt].some(cita))
    .map(s => ({ f, s })));
}

/**
 * Chance de o slot 1 seguir a sugestão do bestiário (quando há sugestão
 * compatível com a afinidade). ⚠️ Achado do Loop A (28/09/2026, N=400): com
 * a sugestão do bestiário DETERMINÍSTICA, só 13 das 44 famílias apareciam
 * (Canino 28% — toda inspiração "Cão" virava Canino, sempre) e a tupla
 * visível (elemento, família, base) colidia em 74% dos perfis. Como
 * puxão, o bestiário segue pesando — metade das vezes decide sozinho —
 * mas a afinidade elemento/reino da PESSOA volta a ter voz.
 */
const BESTIARY_FAMILY_PULL = 0.5;

/**
 * Sorteio de família com peso INVERSO à chance dela entrar no pool de
 * afinidade. ⚠️ 28/09/2026: o sorteio era uniforme dentro do pool, e família
 * que declara muitos elementos/reinos entra em quase todo pool — medido
 * (N=800): Inseto 6,1% contra Planta Carnívora 0,4% (15×). A leitura continua
 * decidindo QUEM entra no pool; o peso só tira a vantagem de ter uma
 * declaração mais larga. Chance de inclusão ≈ 1 − P(nenhum dos 2 elementos
 * bate) × P(reino não bate).
 */
/**
 * Correção EMPÍRICA por família (id), multiplicada sobre o peso inverso de
 * `pickFamiliaCompensada` (padrão 1). ⚠️ Fase 1 B3 (28/09/2026): o peso
 * inverso só enxerga a DECLARAÇÃO (quantos elementos/reinos), não o que puxa
 * a família de fora — o bestiário (`FAMILIA_TO_FAMILY_IDS`: Yokai vem de
 * etéreo E demônio) e os motivos de `MOTIVO_ELEMENTO_CLASSE`. Estrutural
 * (N=2400): Yokai 3,3% × Primata 0,7% (4,6×). Calibrado por simulação (seed
 * 20260928); exportado mutável só para o script de calibração.
 */
export const FAMILIA_PESO: Record<string, number> = {
  amphibian: 0.43, aquamyth: 1.97, bovine: 1.71, caterpillar: 3,
  canine: 0.42, carniplant: 2.29, celestial: 0.87, cephalopod: 0.35,
  cetacean: 1.56, chimeric: 1.33, chiroptera: 1.23, cnidarian: 0.29,
  construct: 0.48, corvid: 1.64, crab: 0.89, deepsea: 1.63, deer: 1.24,
  desertplant: 1.6, dinosaur: 1.31, dragon: 0.95, dragonfly: 2.12, eel: 1.55,
  elemental: 1.16, equine: 1.76, extraterrestrial: 0.16, fae: 0.78,
  feline: 1.47, fiend: 0.48, flower: 1.68, fruitgourd: 1.79, fungus: 0.37,
  genie: 1.33, geological: 0.15, ghost: 1.52, giantkin: 0.94, goblinoid: 1.96,
  golem: 1.11, halfhuman: 1.56, hymenopteran: 0.3, lobster: 0.86, lycan: 1.23,
  mantis: 1.64, mustelid: 2.52, myriapod: 1.11, ornamentalbird: 1.78,
  orthopteran: 1.6, owl: 1.52, pelagicfish: 1.41, primate: 2.68,
  proboscidean: 1.3, raptor: 1.58, ratite: 1.25, reeffish: 1.8, reptile: 0.91,
  rodent: 1.85, scorpion: 0.76, seabird: 2.1, shark: 1.97, skeleton: 1.52,
  slime: 1.93, songbird: 2.55, spider: 0.78, tree: 1.26, unicornkin: 0.8,
  ursine: 2.02, vampire: 1.83, vine: 2.47, waterfowl: 1.75, worm: 0.63,
  yokai: 0.34, zombie: 1.09,
};

function pickFamiliaCompensada(rng: () => number, pool: CreatureFamily[]): CreatureFamily {
  const peso = (f: CreatureFamily) => {
    const semElemento = Math.pow(1 - Math.min(f.elements.length, 8) / 8, 2);
    const semReino = 1 - Math.min(f.realms.length, 9) / 9;
    return (FAMILIA_PESO[f.id] ?? 1) / Math.max(0.05, 1 - semElemento * semReino);
  };
  const total = pool.reduce((s, f) => s + peso(f), 0);
  let alvo = rng() * total;
  for (const f of pool) { alvo -= peso(f); if (alvo < 0) return f; }
  return pool[pool.length - 1];
}


function pickFamilies(
  CREATURE_FAMILIES: CreatureFamily[],
  rng: () => number,
  dominantElement: ElementId,
  secondaryElement: ElementId | null,
  dominantRealm: RealmId,
  descText: string,
  bestiaryFamilyHint?: string[] | null,
  bestiaryText?: string,
  familiasDoMotivo: string[] = [],
): FamilyResult {
  // Descrição do PRÓPRIO jogador: bicho citado pelo nome manda (é dado dele).
  const mentioned = familiasCitadas(CREATURE_FAMILIES, descText);

  const affinity = (f: CreatureFamily) =>
    f.elements.includes(dominantElement) ||
    (secondaryElement !== null && f.elements.includes(secondaryElement)) ||
    f.realms.includes(dominantRealm) ||
    familiasDoMotivo.includes(f.id);

  const pool1 = CREATURE_FAMILIES.filter(affinity);
  // Sugestão do bestiário = taxonomia estruturada (`familia`/`biologia`) +
  // bichos citados na descrição da criatura-inspiração. Até 28/09/2026 a
  // citação no texto do bestiário tinha o MESMO poder da descrição do
  // jogador (override determinístico) — ver `BESTIARY_FAMILY_PULL`.
  const citadasBestiario = familiasCitadas(CREATURE_FAMILIES, bestiaryText ?? '');
  const sugeridas = new Set<string>([...(bestiaryFamilyHint ?? []), ...citadasBestiario.map(m => m.f.id)]);
  const bestiaryPool = pool1.filter(f => sugeridas.has(f.id));
  const seguirBestiario = bestiaryPool.length > 0 && rng() < BESTIARY_FAMILY_PULL;
  const fam1 = mentioned[0]?.f
    ?? pickFamiliaCompensada(rng, seguirBestiario ? bestiaryPool : (pool1.length ? pool1 : CREATURE_FAMILIES));
  // Se a família escolhida é uma que o texto do bestiário citou, usa a
  // subfamília citada (coerência: "Cão" → canino/cão, não canino/raposa).
  const citadaNaFam = mentioned[0]?.f === fam1 ? mentioned[0] : citadasBestiario.find(m => m.f === fam1);
  const sub1 = citadaNaFam?.s ?? pick(rng, fam1.subs);
  const primary = makeSlot(fam1, sub1);

  // Slot 2
  const roll = rng();
  let secondary: FamilySlot;
  let mono = false;
  if (mentioned[1]) {
    secondary = makeSlot(mentioned[1].f, mentioned[1].s);
  } else if (roll < 0.65) {
    // mono — mesma família E mesma subfamília (criatura única nos dois slots)
    secondary = makeSlot(fam1, sub1);
    mono = true;
  } else if (roll < 0.95) {
    // 2ª família distinta (afinidade ao elemento secundário quando existe)
    const el2 = secondaryElement ?? dominantElement;
    const pool2 = CREATURE_FAMILIES.filter(f => f.id !== fam1.id && (f.elements.includes(el2) || f.realms.includes(dominantRealm)));
    const fam2 = pick(rng, pool2.length ? pool2 : CREATURE_FAMILIES.filter(f => f.id !== fam1.id));
    secondary = makeSlot(fam2, pick(rng, fam2.subs));
  } else {
    // raro — OBJETO no 2º slot
    const obj = pick(rng, FAMILY_OBJECTS);
    secondary = { family: { pt: 'Objeto', en: 'Object' }, subfamily: { pt: obj.pt, en: obj.en }, noun: obj.noun, isObject: true };
  }
  return { primary, secondary, mono };
}

// POOLS por elemento: paletas e texturas variadas (sorteio semeado)
export const ELEMENT_PALETTES: Record<ElementId, string[]> = {
  agua: [
    'cool blue and teal color palette',
    'deep navy and seafoam color palette',
    'turquoise and pearl-white color palette',
    'aquamarine and soft white color palette',
    'ocean blue and coral-pink color palette',
    'glacier blue and pale silver color palette',
    'sapphire and sea-glass color palette',
    'lagoon cyan and shell-pink color palette',
  ],
  fogo: [
    'warm red and burnt-orange color palette',
    'crimson and charcoal-smoke color palette',
    'sunset orange and plum-purple color palette',
    'molten orange and obsidian-black color palette',
    'ember red and ash-gray color palette',
    'rust-red and warm sand color palette',
    'scarlet and deep brown color palette',
    'burnt sienna and smoky violet color palette',
  ],
  terra: [
    'earthy brown and ochre color palette',
    'clay-red and sandstone color palette',
    'moss-brown and slate color palette',
    'sandstone tan and deep umber color palette',
    'slate gray and lichen-green color palette',
    'terracotta and bone-white color palette',
    'granite gray and rust-brown color palette',
    'cocoa brown and mineral-blue color palette',
  ],
  ar: [
    'sky blue, white and pale silver color palette',
    'cloud-white and periwinkle color palette',
    'pale gray-blue and silver-lining color palette',
    'storm gray and pale lilac color palette',
    'pastel cyan and feather-white color palette',
    'lavender and misty silver color palette',
    'powder blue and soft peach color palette',
    'twilight blue and cloud-white color palette',
  ],
  sombra: [
    'deep purple and charcoal color palette',
    'midnight blue and smoky black color palette',
    'dark violet and ash-gray color palette',
    'indigo and moonlit silver color palette',
    'obsidian black and deep plum color palette',
    'dusk violet and slate-blue color palette',
    'raven black and midnight teal color palette',
    'charcoal and soft lilac color palette',
  ],
  luz: [
    'pearl-white, pale gold and sky-blue color palette',
    'dawn-pink and radiant white color palette',
    'ivory and soft lavender color palette',
    'opal white and soft aqua color palette',
    'champagne and pale blush color palette',
    'silver-white and pale rose color palette',
    'daybreak peach and ivory color palette',
    'moonstone and sky-blue color palette',
  ],
  planta: [
    'leafy green and lime color palette',
    'deep fern and blossom-pink color palette',
    'sage green and coral color palette',
    'forest green and bark-brown color palette',
    'mint green and ivory color palette',
    'olive and warm orange color palette',
    'lichen green and soft lavender color palette',
    'emerald and dewdrop-white color palette',
  ],
  industrial: [
    'steel gray and gunmetal color palette',
    'brass and copper color palette',
    'chrome and signal-orange color palette',
    'slate gray and forge-orange color palette',
    'obsidian and crystal-blue color palette',
    'iron gray and soft violet color palette',
    'carved-stone beige and dark bronze color palette',
    'pewter and ember-red color palette',
  ],
};






// ---------------------------------------------------------------------------
// Descrição livre do pet — palavras-chave (PT/EN) que pontuam nos eixos.
// A descrição também é injetada crua no prompt (50% de peso).
// ---------------------------------------------------------------------------

const DESC_KEYWORDS: {
  elements: Record<ElementId, string[]>;
  realms: Record<RealmId, string[]>;
  alignments: Record<AlignmentId, string[]>;
  roles: Record<RoleId, string[]>;
} = {
  elements: {
    agua: ['agua', 'mar', 'oceano', 'peixe', 'azul', 'chuva', 'rio', 'onda', 'aquatic', 'water', 'sea', 'fish', 'blue', 'rain', 'wave'],
    fogo: ['fogo', 'chama', 'lava', 'brasa', 'vermelho', 'quente', 'vulcao', 'fire', 'flame', 'ember', 'red', 'burn', 'volcano'],
    terra: ['terra', 'pedra', 'rocha', 'montanha', 'marrom', 'cristal', 'areia', 'earth', 'stone', 'rock', 'brown', 'crystal', 'sand'],
    ar: ['vento', 'voar', 'asas', 'ceu', 'nuvem', 'passaro', 'leve', 'wind', 'fly', 'wings', 'sky', 'cloud', 'bird', 'feather'],
    sombra: ['sombra', 'escuro', 'noite', 'roxo', 'preto', 'misterio', 'lua', 'shadow', 'dark', 'night', 'purple', 'black', 'moon', 'mist'],
    luz: ['luz', 'brilho', 'dourado', 'sol', 'estrela', 'sagrado', 'anjo', 'light', 'glow', 'golden', 'sun', 'star', 'holy', 'angel'],
    planta: ['planta', 'folha', 'flor', 'verde', 'arvore', 'musgo', 'semente', 'plant', 'leaf', 'flower', 'green', 'tree', 'moss', 'seed'],
    industrial: ['metal', 'robo', 'maquina', 'engrenagem', 'cromado', 'aco', 'cyber', 'robot', 'machine', 'gear', 'chrome', 'steel', 'mech', 'tech'],
  },
  realms: {
    deserto: ['deserto', 'duna', 'arido', 'desert', 'dune', 'arid'],
    picos: ['pico', 'tempestade', 'raio', 'trovao', 'montanha', 'peak', 'storm', 'lightning', 'thunder'],
    oceano: ['oceano', 'abissal', 'profundo', 'mar', 'ocean', 'abyss', 'deep sea'],
    pantano: ['pantano', 'brejo', 'lodo', 'veneno', 'toxico', 'swamp', 'marsh', 'bog', 'poison', 'toxic'],
    floresta: ['floresta', 'mata', 'selva', 'bosque', 'forest', 'jungle', 'woods'],
    cavernas: ['caverna', 'gruta', 'subterraneo', 'cave', 'cavern', 'underground'],
    gelo: ['gelo', 'neve', 'frio', 'congelado', 'artico', 'ice', 'snow', 'cold', 'frozen', 'arctic'],
    campina: ['campo', 'campina', 'prado', 'jardim', 'meadow', 'field', 'garden', 'prairie'],
    akasha: ['espirito', 'etereo', 'cosmico', 'astral', 'dimensao', 'spirit', 'ethereal', 'cosmic', 'astral', 'void'],
  },
  alignments: {
    poder: ['feroz', 'bravo', 'selvagem', 'garra', 'presa', 'espinho', 'assustador', 'forte', 'fierce', 'wild', 'savage', 'claw', 'fang', 'spike', 'scary', 'strong', 'demon', 'demonio'],
    harmonia: ['calmo', 'sereno', 'sabio', 'equilibrado', 'zen', 'inteligente', 'calm', 'serene', 'wise', 'balanced', 'smart', 'neutral'],
    benevolencia: ['fofo', 'gentil', 'protetor', 'amoroso', 'heroi', 'nobre', 'bondoso', 'cute', 'gentle', 'protective', 'loving', 'hero', 'noble', 'kind'],
  },
  roles: {
    suporte: ['curar', 'cuidar', 'apoiar', 'heal', 'care', 'support'],
    tanque: ['escudo', 'armadura', 'defender', 'proteger', 'shield', 'armor', 'defend', 'protect', 'tank'],
    fisico: ['lutar', 'garras', 'punho', 'briga', 'fight', 'punch', 'melee', 'brawl'],
    magico: ['magia', 'feitico', 'runa', 'arcano', 'magic', 'spell', 'rune', 'arcane', 'wizard', 'mago'],
    alcance: ['arco', 'flecha', 'canhao', 'atirar', 'longe', 'bow', 'arrow', 'cannon', 'shoot', 'sniper', 'ranged'],
  },
};

/** Normaliza texto para casar palavras-chave (minúsculas, sem acento). */
function normalizeText(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function countKeywordHits<K extends string>(text: string, dict: Record<K, string[]>, keys: K[]): Record<K, number> {
  const hits = Object.fromEntries(keys.map(k => [k, 0])) as Record<K, number>;
  for (const key of keys) {
    for (const kw of dict[key]) {
      if (text.includes(kw)) hits[key] += 1;
    }
  }
  return hits;
}

// ---------------------------------------------------------------------------
// Prompt de sprite — TEMPLATE VALIDADO pelo dono do projeto em testes reais.
// Regra de ouro: prompt CURTO, estilo Tamagotchi, sem fundo — frases longas
// ("wielding X to Y", blocos extra de tipo/elemento/bioma) geram sprites
// PIORES na prática. A descrição do monstro é uma lista curta de traços
// (espécie + classe definitiva + adjetivo do elemento secundário), não uma
// frase corrida — ver composeSpritePrompt.
//
//   "Tamagotchi-style v-pet sprite, 16x16 pixel art, no background:
//    octopus-frog, Druid, mechanical. it has evolved into a towering
//    shape. Flat cool blue and teal colors with gold accents, no shading,
//    no outlines, no anti-aliasing."
//
// Parametrizamos as cores sem travar demais: a paleta base vem do POOL variado
// do elemento (muda por seed) e o ACENTO marca o tipo p/ reconhecibilidade
// (Poder=verde pantanoso mínimo, Harmonia=cyan, Benevolência=gold).
// ---------------------------------------------------------------------------

// ===========================================================================
// BLOCOS DO PROMPT — o prompt final é a soma de blocos pré-definidos:
//   [estilo fixo, sem fundo] + [espécie + classe + adjetivo] + [nível/forma] + [paleta]
// Espécie vem do sistema de família/subfamília; classe vem de CLASS_MATRIX
// (função × alinhamento × elemento dominante); o adjetivo vem do elemento
// SECUNDÁRIO (ELEMENT_FLAVOR_WORDS). A descrição livre do pet SUBSTITUI esse
// bloco inteiro (não soma).
// ===========================================================================

// Benevolência = rosado com dourado só como DETALHE pequeno (decisão do dono,
// 25/10/2026): o dourado nunca é a cor inteira nem o acento sozinho.
const BENEVOLENCE_ACCENT = 'soft rose-pink with small gold trim';
const BENEVOLENCE_ACCENT_NO_GOLD = 'soft rose-pink';
export const ALIGNMENT_ACCENT: Record<AlignmentId, string> = {
  poder: PODER_ACENTO,
  harmonia: 'cyan',
  benevolencia: BENEVOLENCE_ACCENT,
};

const YELLOW_FAMILY = /yellow|gold|amber|sunflower|brass|ochre|cream/i;

/** Acento do alinhamento. O detalhe dourado da benevolência é raro (`goldTrim`, 1 em 4
 *  criaturas, sorteado por criatura) e sai quando a paleta já é amarela ou o elemento é
 *  Luz (benevolência+luz não pode ficar monocromática). */
export function accentFor(al: AlignmentId, colorDesc: string, element: ElementId, goldTrim = true): string {
  if (al !== 'benevolencia') return ALIGNMENT_ACCENT[al];
  return !goldTrim || element === 'luz' || YELLOW_FAMILY.test(colorDesc) ? BENEVOLENCE_ACCENT_NO_GOLD : BENEVOLENCE_ACCENT;
}

/** 2ª cor de cada elemento: entra no prompt quando há elemento SECUNDÁRIO. */
export const ELEMENT_SECONDARY_HUE: Record<ElementId, string> = {
  agua: 'teal', fogo: 'ember-red', terra: 'clay-brown', ar: 'sky-blue',
  sombra: 'deep violet', luz: 'pearl-white', planta: 'leaf-green', industrial: 'steel-gray',
};

/**
 * Cor do chroma por DISTÂNCIA DE MATIZ (`functions/api/_chromaHue.js`): a chave (verde/magenta/azul) mais longe, no círculo cromático,
 * das cores da criatura. Planta conta como verde; sombra como violeta escuro (ignorado: escuro demais para o recorte comer).
 */
export function chromaFor(colorDesc: string, accent: string, elements: ElementId[]): 'green' | 'magenta' | 'blue' {
  const texto = `${colorDesc} ${accent}${elements.includes('planta') ? ' green' : ''}`;
  return escolherChaveDeMatiz(texto).key;
}

// ---------------------------------------------------------------------------
// Bloco CONCEITO — versão rica: "um(a) <bicho> humanoide <arquétipo>, que
// empunha <poder>, para <efeito>" (ex.: "a humanoid triceratops witch doctor,
// wielding hex magic that warps reality, to heal allies and harm foes").
// Escolhido UMA vez por criatura (constante nos 11 prompts — é a identidade
// fixa da espécie); a descrição livre do pet SUBSTITUI esse bloco inteiro.
// ---------------------------------------------------------------------------


// ---------------------------------------------------------------------------
// CLASSE DEFINITIVA — função × alinhamento × elemento DOMINANTE (5×3×8 = 120
// combinações, FIXAS — não sorteadas). É o nome de classe estilo RPG que
// aparece curto no prompt de imagem ("um polvo-sapo Druida, robótico") e na
// bio. O elemento SECUNDÁRIO nunca entra aqui — vira só um adjetivo
// (ELEMENT_FLAVOR_WORDS) aplicado na criatura, sem alterar a classe.
// Onde um único substantivo já é icônico pra a combinação (Druida, Patrulheiro,
// Caçador, Paladino, Curandeiro Bruxo/Witch Doctor, Berserker, Bruxo,
// Tecnomante, Mago, Zelote...) ele é usado puro, sem prefixo de elemento.
// ---------------------------------------------------------------------------
export const CLASS_MATRIX: Record<RoleId, Record<AlignmentId, Record<ElementId, LText>>> = {
  suporte: {
    poder: {
      agua: { pt: 'Xamã da Maré', en: 'Tide Shaman' },
      fogo: { pt: 'Xamã de Sangue', en: 'Blood Shaman' },
      terra: { pt: 'Xamã de Ossos', en: 'Bone Shaman' },
      ar: { pt: 'Xamã da Tempestade', en: 'Storm Shaman' },
      sombra: { pt: 'Curandeiro Bruxo', en: 'Witch Doctor' },
      luz: { pt: 'Xamã do Sol', en: 'Sun Shaman' },
      planta: { pt: 'Xamã de Espinhos', en: 'Thorn Shaman' },
      industrial: { pt: 'Xamã da Sucata', en: 'Scrap Shaman' },
    },
    harmonia: {
      agua: { pt: 'Clérigo da Maré', en: 'Tide Cleric' },
      fogo: { pt: 'Sábio da Lareira', en: 'Hearth Sage' },
      terra: { pt: 'Sábio de Pedra', en: 'Stone Sage' },
      ar: { pt: 'Clérigo do Céu', en: 'Sky Cleric' },
      sombra: { pt: 'Sábio da Noite', en: 'Night Sage' },
      luz: { pt: 'Clérigo', en: 'Cleric' },
      planta: { pt: 'Herborista', en: 'Herbalist' },
      industrial: { pt: 'Artífice', en: 'Artificer' },
    },
    benevolencia: {
      agua: { pt: 'Sacerdotisa da Maré', en: 'Tide Priestess' },
      fogo: { pt: 'Guardiã do Lar', en: 'Hearthkeeper' },
      terra: { pt: 'Guardião da Vida', en: 'Life Warden' },
      ar: { pt: 'Curandeira do Vento', en: 'Windsong Healer' },
      sombra: { pt: 'Curandeira do Crepúsculo', en: 'Dusk Healer' },
      luz: { pt: 'Sacerdote', en: 'Priest' },
      planta: { pt: 'Guardiã da Flor', en: 'Bloomkeeper' },
      industrial: { pt: 'Médica de Campo', en: 'Field Medic' },
    },
  },
  tanque: {
    poder: {
      agua: { pt: 'Juggernaut das Marés', en: 'Tide Juggernaut' },
      fogo: { pt: 'Juggernaut de Magma', en: 'Magma Juggernaut' },
      terra: { pt: 'Colosso', en: 'Colossus' },
      ar: { pt: 'Senhor da Tempestade', en: 'Storm Warlord' },
      sombra: { pt: 'Portador da Guerra', en: 'Warbringer' },
      luz: { pt: 'Cruzado', en: 'Crusader' },
      planta: { pt: 'Juggernaut de Espinhos', en: 'Bramble Juggernaut' },
      industrial: { pt: 'Máquina de Guerra', en: 'War Machine' },
    },
    harmonia: {
      agua: { pt: 'Guardião da Maré', en: 'Tide Warden' },
      fogo: { pt: 'Guardião da Forja', en: 'Forge Warden' },
      terra: { pt: 'Guardião de Pedra', en: 'Stone Warden' },
      ar: { pt: 'Sentinela do Céu', en: 'Sky Sentinel' },
      sombra: { pt: 'Sentinela do Crepúsculo', en: 'Twilight Sentinel' },
      luz: { pt: 'Sentinela da Alvorada', en: 'Dawn Sentinel' },
      planta: { pt: 'Guardião das Raízes', en: 'Root Warden' },
      industrial: { pt: 'Sentinela de Ferro', en: 'Iron Sentinel' },
    },
    benevolencia: {
      agua: { pt: 'Protetor da Maré', en: 'Tide Protector' },
      fogo: { pt: 'Guarda-Brasa', en: 'Emberguard' },
      terra: { pt: 'Guarda-Terra', en: 'Earthguard' },
      ar: { pt: 'Guarda-Céu', en: 'Skyguard' },
      sombra: { pt: 'Guarda-Noturno', en: 'Nightguard' },
      luz: { pt: 'Paladino', en: 'Paladin' },
      planta: { pt: 'Guarda-Espinhos', en: 'Thornguard' },
      industrial: { pt: 'Engenheiro-Égide', en: 'Aegis Engineer' },
    },
  },
  fisico: {
    poder: {
      agua: { pt: 'Assolador da Maré', en: 'Tide Reaver' },
      fogo: { pt: 'Berserker', en: 'Berserker' },
      terra: { pt: 'Assolador de Pedra', en: 'Stone Reaver' },
      ar: { pt: 'Assolador da Tempestade', en: 'Storm Reaver' },
      sombra: { pt: 'Assolador de Sangue', en: 'Blood Reaver' },
      luz: { pt: 'Zelote', en: 'Zealot' },
      planta: { pt: 'Assolador de Espinhos', en: 'Thorn Reaver' },
      industrial: { pt: 'Berserker Mecânico', en: 'Mechanized Berserker' },
    },
    harmonia: {
      agua: { pt: 'Duelista da Maré', en: 'Tide Duelist' },
      fogo: { pt: 'Duelista da Brasa', en: 'Ember Duelist' },
      terra: { pt: 'Duelista de Pedra', en: 'Stone Duelist' },
      ar: { pt: 'Mestre-Lâmina da Tempestade', en: 'Storm Blademaster' },
      sombra: { pt: 'Mestre-Lâmina das Sombras', en: 'Shadow Blademaster' },
      luz: { pt: 'Duelista da Lâmina Solar', en: 'Sunblade Duelist' },
      planta: { pt: 'Duelista da Lâmina de Espinhos', en: 'Thornblade Duelist' },
      industrial: { pt: 'Duelista da Lâmina de Engrenagens', en: 'Gearblade Duelist' },
    },
    benevolencia: {
      agua: { pt: 'Monge da Maré', en: 'Tide Monk' },
      fogo: { pt: 'Campeão da Brasa', en: 'Ember Champion' },
      terra: { pt: 'Campeão de Pedra', en: 'Stone Champion' },
      ar: { pt: 'Monge do Vento', en: 'Windmonk' },
      sombra: { pt: 'Campeão do Crepúsculo', en: 'Dusk Champion' },
      luz: { pt: 'Campeão Radiante', en: 'Radiant Champion' },
      planta: { pt: 'Campeão da Flor', en: 'Bloom Champion' },
      industrial: { pt: 'Monge de Ferro', en: 'Iron Monk' },
    },
  },
  magico: {
    poder: {
      agua: { pt: 'Feiticeiro da Maré', en: 'Tide Sorcerer' },
      fogo: { pt: 'Piromante', en: 'Pyromancer' },
      terra: { pt: 'Bruxo de Pedra', en: 'Stone Warlock' },
      ar: { pt: 'Feiticeiro da Tempestade', en: 'Storm Sorcerer' },
      sombra: { pt: 'Bruxo', en: 'Warlock' },
      luz: { pt: 'Feiticeiro do Sol', en: 'Sun Sorcerer' },
      planta: { pt: 'Bruxo de Espinhos', en: 'Bramble Warlock' },
      industrial: { pt: 'Tecnomante', en: 'Technomancer' },
    },
    harmonia: {
      agua: { pt: 'Mago da Maré', en: 'Tide Mage' },
      fogo: { pt: 'Arcanista da Brasa', en: 'Ember Arcanist' },
      terra: { pt: 'Arcanista de Pedra', en: 'Stone Arcanist' },
      ar: { pt: 'Arcanista da Tempestade', en: 'Storm Arcanist' },
      sombra: { pt: 'Mago do Vazio', en: 'Void Mage' },
      luz: { pt: 'Mago', en: 'Mage' },
      planta: { pt: 'Arcanista Verdejante', en: 'Verdant Arcanist' },
      industrial: { pt: 'Ferreiro de Runas', en: 'Runesmith' },
    },
    benevolencia: {
      agua: { pt: 'Mística da Maré', en: 'Tide Mystic' },
      fogo: { pt: 'Mística da Brasa', en: 'Ember Mystic' },
      terra: { pt: 'Místico de Pedra', en: 'Stone Mystic' },
      ar: { pt: 'Mística do Vento', en: 'Windsong Mystic' },
      sombra: { pt: 'Mística do Crepúsculo', en: 'Dusk Mystic' },
      luz: { pt: 'Tecelã da Luz', en: 'Lightweaver' },
      planta: { pt: 'Druida', en: 'Druid' },
      industrial: { pt: 'Mística da Forja', en: 'Forge Mystic' },
    },
  },
  alcance: {
    poder: {
      agua: { pt: 'Caçador da Maré', en: 'Tide Hunter' },
      fogo: { pt: 'Caçador da Brasa', en: 'Ember Hunter' },
      terra: { pt: 'Caçador de Pedra', en: 'Stone Hunter' },
      ar: { pt: 'Caçador da Tempestade', en: 'Storm Hunter' },
      sombra: { pt: 'Caçador das Sombras', en: 'Shadow Hunter' },
      luz: { pt: 'Caçador Solar', en: 'Solar Hunter' },
      planta: { pt: 'Caçador', en: 'Hunter' },
      industrial: { pt: 'Caçador de Sucata', en: 'Scrap Hunter' },
    },
    harmonia: {
      agua: { pt: 'Batedor da Maré', en: 'Tide Scout' },
      fogo: { pt: 'Batedor da Brasa', en: 'Ember Scout' },
      terra: { pt: 'Batedor de Pedra', en: 'Stone Scout' },
      ar: { pt: 'Batedor da Tempestade', en: 'Storm Scout' },
      sombra: { pt: 'Batedor das Sombras', en: 'Shadow Scout' },
      luz: { pt: 'Batedor Solar', en: 'Sun Scout' },
      planta: { pt: 'Batedor da Mata', en: 'Wildwood Scout' },
      industrial: { pt: 'Batedor da Sucata', en: 'Scrapline Scout' },
    },
    benevolencia: {
      agua: { pt: 'Patrulheiro da Maré', en: 'Tide Ranger' },
      fogo: { pt: 'Patrulheiro da Brasa', en: 'Ember Ranger' },
      terra: { pt: 'Patrulheiro de Pedra', en: 'Stone Ranger' },
      ar: { pt: 'Patrulheiro do Céu', en: 'Sky Ranger' },
      sombra: { pt: 'Patrulheiro do Crepúsculo', en: 'Dusk Ranger' },
      luz: { pt: 'Patrulheiro da Alvorada', en: 'Dawn Ranger' },
      planta: { pt: 'Patrulheiro', en: 'Ranger' },
      industrial: { pt: 'Patrulheiro de Ferro', en: 'Ironline Ranger' },
    },
  },
};


/** Efeito final ("para ___"), marcado por afinidade de ALINHAMENTO — a mesma
 *  função tem sabores diferentes conforme o tipo (ex.: suporte Poder cura E
 *  pune; suporte Benevolência cura com compaixão pura). */
// ----- Bloco TIPO (visual): nem todo Poder é demoníaco, mas sempre feroz;
//       Harmonia sempre equilibrado; Benevolência sempre nobre. ~24 opções cada.
const TYPE_LOOK: Record<AlignmentId, string[]> = {
  poder: [
    'a hunched broad back', 'bristling sharp spikes', 'jagged claws', 'battle scars',
    'sturdy clawed feet', 'a ridged spine', 'an aggressive spiky silhouette', 'a single curved horn',
    'a wild spiky mane', 'clenched fists', 'a thick plated tail', 'angular hide plates',
    'a spiked whip-tail', 'spiked shoulders', 'a torn ragged cape', 'a muscular hunched stance',
    'twin sharp horns', 'a menacing pose', 'a low charging stance', 'broad clawed paws',
    'a ridged forearm', 'a crest of quills', 'a predator crouch', 'a chipped tusk',
  ],
  harmonia: [
    'a tall slender neck', 'a symmetric balanced body', 'a draped sash', 'glowing rune marks',
    'a small floating orb', 'a smooth rounded shape', 'floating twin rings', 'tidy geometric patterns',
    'a scholarly posture', 'gentle glowing lines', 'a small halo ring', 'neat crystalline edges',
    'a smooth curved crest', 'balanced twin features', 'a zen sitting pose', 'soft flowing curves',
    'a tidy folded cloak', 'tiny orbiting dots', 'a mirrored pattern', 'a poised stance',
    'a spiral emblem', 'a monk-like robe', 'a delicate tail curl', 'clean minimal lines',
    'a rounded crystal pendant', 'a harmonious form', 'a measured stride', 'a layered collar', 'a long flowing scarf',
  ],
  benevolencia: [
    'a rounded sturdy body', 'a flowing short mantle', 'wide sheltering shoulders', 'a small halo',
    'angelic feather tufts', 'a protective posture', 'a soft glowing chest gem', 'a gentle glowing aura',
    'a tiny cape', 'a pair of small wings', 'a shield emblem', 'a gem pendant',
    'a ribbon sash', 'a little bell charm', 'a noble upright stance', 'a braided trim',
    'a gentle bow', 'open welcoming arms', 'a soft rounded tail', 'a guardian sigil',
    'a leaf-shaped crest', 'a star badge', 'a neat feathered collar', 'a small crown',
    'an elegant bearing', 'an imposing presence', 'a confident stance', 'a courageous posture', 'a smooth round belly',
  ],
};

// ----- Bloco ELEMENTO (visual): 1 traço extra em "Distinguishing features". Sem cor, rosto, máquina ou arma.
export const ELEMENT_LOOK: Record<ElementId, string[]> = {
  agua: ['dripping water droplets', 'side fins', 'fish-scale skin', 'a wavy body line', 'bubble details', 'a teardrop-shaped tail tip', 'gill slits', 'a splashing tail', 'a water-drop crest', 'rippling patterns', 'webbed feet', 'a coral fin', 'a trail of small bubbles', 'a sea-foam tuft', 'a wave-shaped ear'],
  fogo: ['little flame tufts', 'glowing embers', 'a fiery crest', 'smoldering cracks', 'spark details', 'a flame tail', 'ember-flecked skin', 'a small fire mane', 'heat-glow marks', 'a torch-tip tail', 'molten seams', 'flickering flames along the back', 'smoke wisps', 'ash patches'],
  terra: ['rocky plates', 'pebble bumps', 'crystal shards', 'a stony hide', 'cracked-earth skin', 'moss patches', 'a boulder shape', 'jagged rock spikes', 'a mineral crest', 'a clay-like body', 'fossil marks', 'earthy ridges', 'a gravel mane', 'a stone-slab back', 'quartz knuckles'],
  ar: ['small cloud puffs', 'feather tufts', 'a wispy trail', 'light plumage', 'wind-swept fur', 'small wings', 'a floating pose', 'a cloud-like body', 'a gust-shaped crest', 'nimble thin limbs', 'a swirl mark', 'drifting wisps', 'a feathered collar', 'a kite tail'],
  sombra: ['smoky edges', 'a shadowy body', 'a dark mist trail', 'a crescent mark', 'ink-dark patches', 'a single glowing seam', 'faint star specks', 'a hooded shape', 'a wispy shadow tail', 'a drifting veil', 'a soft dark aura', 'a fading outline', 'a smoke plume'],
  luz: ['a soft glow', 'a small halo', 'pearl-like skin', 'sunbeam streaks', 'a star mark', 'radiant edges', 'a shining crest', 'prism sparkles', 'twinkling dots', 'a lantern glow', 'a sunburst crest', 'a ray-of-light tail', 'a glowing chest gem', 'a floating halo ring'],
  planta: ['leaf details', 'a flower bud', 'vine wraps', 'sprout tufts', 'bark patches', 'petal edges', 'a mossy hide', 'a leafy crest', 'berry clusters', 'a seed-shaped body', 'ivy trails', 'a bud crown', 'a petal collar', 'a twig tail', 'a clover mark'],
  industrial: ['forged-metal plates', 'smooth rivets', 'a faceted crystal core', 'polished metal trim', 'hammered-metal seams', 'carved stone joints', 'a small furnace glow in the chest', 'an anvil-shaped brow ridge', 'interlocking carved segments', 'a metal-capped tail', 'crystal nodes along the back', 'a coil-shaped metal horn'],
};

// ----- Bloco BIOMA (visual): 1 traço extra, mesmas regras.
export const BIOME_LOOK: Record<RealmId, string[]> = {
  deserto: ['wind-rippled dune patterns', 'a sun-disc mark', 'heat-hardened skin', 'a nomad wrap', 'a small cactus bloom', 'a sun-baked crest', 'a sand-swept tail', 'a dry cracked coat', 'a wide shade frill'],
  picos: ['a windswept crest', 'lightning-shaped marks', 'a sure-footed climber build', 'a highland cloak', 'jagged mountain ridges', 'a soaring pose', 'frost-touched tips', 'a cliffside stance', 'a gale-blown mane'],
  oceano: ['bioluminescent dots', 'coral trim', 'a fin crest', 'pearl studs', 'a tide mark', 'kelp streamers', 'a nautilus spiral', 'a glowing lure', 'a shell plate', 'anemone tufts', 'a jellyfish veil'],
  pantano: ['glowing marsh dots', 'a miasma haze', 'twisted-root trim', 'swamp-slick skin', 'orchid marks', 'a will-o-wisp light', 'mossy patches', 'a lily-pad ear', 'a reed crest', 'a fungal bloom'],
  floresta: ['a leafy mane', 'mushroom caps on the back', 'an acorn charm', 'a wild-antler crest', 'a woodland cloak', 'dappled-light marks', 'a fern tail', 'a bramble collar', 'a bird-nest crest'],
  cavernas: ['crystal clusters', 'glowworm light dots', 'a geode crest', 'mineral-vein marks', 'a stone-dust hide', 'a stalactite horn', 'echoing rune marks', 'a crystal horn', 'a gem-studded back'],
  gelo: ['an aurora glow', 'frost marks', 'icicle spikes', 'a snowflake crest', 'a snow-dusted coat', 'clear ice edges', 'a small blizzard swirl', 'an ice-shard tail', 'glassy frost plates'],
  campina: ['a flower crown', 'clover marks', 'a daisy motif', 'morning-dew sparkles', 'wildflower dots', 'petal confetti', 'a honeycomb charm', 'a dandelion tuft', 'a grassy tail'],
  akasha: ['twin-crescent marks', 'an infinity glyph', 'cosmic sparkles', 'an ethereal aura', 'floating light motes', 'a celestial crest', 'a galaxy-swirl mark', 'a halo of runes', 'a phasing outline'],
};

// ----- Bloco NÍVEL para rookie/ultra (champion/perfeito/mega usam os SHAPES)
const ROOKIE_LOOK: string[] = [
  'a tiny round chibi body', 'small and simple with a big head', 'a little blob-like body',
  'a small egg-shaped body', 'a chubby palm-sized body', 'a tiny two-legged sprout',
  'a small curled-up shape', 'a baby-sized round form', 'a soft little body',
  'a pint-sized simple shape', 'a tiny bouncy body', 'a small compact plain form',
];
const ULTRA_LOOK: string[] = [
  'a grand fused body merging its three final forms', 'a towering tri-part fusion silhouette',
  'a radiant fusion of three great forms', 'a colossal combined body of all three lines',
  'a majestic three-in-one fused shape', 'an imposing unified apex body',
  'a transcendent triple-fusion form', 'a supreme combined silhouette',
];

/** Junta os blocos num prompt CURTO — lista de traços, não frase longa.
 *  Testes empíricos: prompt estilo Tamagotchi, sem fundo, descrição bem
 *  curta (espécie + classe + adjetivo) gera sprites melhores que frases
 *  longas tipo "wielding X to Y" ou blocos extras de tipo/elemento/bioma. */
/** Referências de gênero citadas na PRIMEIRA tentativa. Decisão do dono do
 *  projeto: citar as inspirações puxa um resultado visivelmente melhor, então
 *  toda criação começa por aqui. O risco (o gerador chegar perto demais de um
 *  personagem registrado) fica contido por dois lados: a frase "original
 *  creature / do not copy any existing franchise character" continua no prompt,
 *  e quando o provedor RECUSA por política de conteúdo a geração cai
 *  automaticamente no `imagePromptFallback`, que não cita ninguém. */
const GENRE_REFERENCES =
  'Digimon, Pokémon, Monster Rancher, Yu-Gi-Oh, Warhammer, Palworld, Legend of Mana, ' +
  'Final Fantasy, Hello Kitty, Tamagotchi, Ragnarok Online and World of Warcraft';

/** Estágio BB (D31): o bebê fofinho e redondo, forma única do pagante que já entra pagando. */
export const BB_LEVEL_BLOCK = 'a tiny newborn baby creature, very round and chubby, soft blob-like body, Baby stage: the smallest, cutest form of its species';

/** Rosto neutro e com pouco detalhe (decisão do dono, 15/10/2026): vale em todo estágio e nas duas variantes. */
export const NEUTRAL_FACE_CLAUSE = 'Simple neutral face with minimal facial detail, small plain eyes, no smile, no frown.';

export type SpritePromptArgs = {
  concept: string; colorDesc: string; accent: string; levelBlock: string;
  /** "Qual sua criatura favorita?" (1-2 palavras) — prefixo literal antes do
   *  conceito, em todos os estágios (ver OracleInput.favoriteCreature). */
  favoriteCreature?: string;
  /** Cláusula do renascimento, já composta (ver `rebirthPromptClause`). Entra
   *  nas DUAS variantes: é escolha do jogador, não referência de franquia. */
  rebirth?: string;
  /** Nome da criatura-inspiração do bestiário. Entra SÓ na variante com
   *  referências — ver `OracleInput.bestiaryInspiration.nome`. */
  inspiracao?: string;
  /** Frase de design do alinhamento (`ALIGNMENT_DESIGNS`) — vai cedo, logo após o conceito. */
  design?: string;
  /** 2 itens de `TYPE_LOOK` do alinhamento, já unidos ("a, b"). */
  looks?: string;
  /** Cor do fundo chroma (padrão verde). 'magenta' quando a criatura tem verde; 'blue' quando tem verde e magenta. */
  chroma?: 'green' | 'magenta' | 'blue';
  /** true = cita GENRE_REFERENCES (1ª tentativa); false = prompt limpo (2ª). */
  withReferences: boolean;
};

/** Troca o pedido de fundo verde pelo magenta (criatura com verde). */
function withChroma(text: string, chroma?: 'green' | 'magenta' | 'blue'): string {
  if (chroma === 'blue') {
    return text
      .replace('#00FF00 chroma-green', '#0000FF chroma-blue')
      .replace('contains no green and no green fringe', 'contains no blue and no blue fringe');
  }
  if (chroma !== 'magenta') return text;
  return text
    .replace('#00FF00 chroma-green', '#FF00FF chroma-magenta')
    .replace('contains no green and no green fringe', 'contains no magenta, no hot pink and no magenta fringe');
}

/** `<conceito>. <design>. Distinguishing features: <looks>. <nível>.` — o mesmo miolo nos dois estilos. */
function conceptAndLevel(args: SpritePromptArgs, concept: string): string {
  return `${concept}. ${args.design ? `${args.design}. ` : ''}${args.looks ? `Distinguishing features: ${args.looks}. ` : ''}${args.levelBlock}. ${NEUTRAL_FACE_CLAUSE}`;
}

/** BACKUP do estilo ANTERIOR (até 14/10/2026), preservado sem alteração de texto.
 *  Selecionável com SPRITE_PROMPT_STYLE='legacy'. Ver docs/PROMPT-SPRITE-ESTILOS.md. */
export function composeSpritePromptLegacy(args: SpritePromptArgs): string {
  const concept = args.favoriteCreature ? `${args.favoriteCreature} ${args.concept}` : args.concept;
  return (
    `Generate an original creature for a monster-raising RPG` +
    (args.withReferences ? ` inspired by ${GENRE_REFERENCES}` : '') + `. ` +
    // A inspiração do bestiário, nomeada, só na 1ª tentativa (D-B1,
    // 27/09/2026). A cláusula logo abaixo FICA: citar de onde veio a
    // inspiração não é pedir uma cópia, e é ela que mantém o pedido em
    // "criatura original" nas duas variantes.
    (args.withReferences && args.inspiracao ? `Draw inspiration from ${args.inspiracao}. ` : '') +
    // Vale nas DUAS variantes: mesmo citando inspirações, o que sai não pode ser
    // um personagem registrado — o sprite vai pro app de um usuário real.
    `Do not copy any existing franchise character. ` +
    withChroma(`Retro virtual-pet sprite, 16x16 pixel art, isolated subject, on a solid flat pure #00FF00 chroma-green background (uniform, no gradient, no shadow), the creature itself contains no green and no green fringe: `, args.chroma) +
    `${conceptAndLevel(args, concept)} ` +
    (args.rebirth ? `${args.rebirth} ` : '') +
    // DIREÇÃO (11/10/2026): o app desenha a arte olhando para a DIREITA e espelha ao
    // andar para a esquerda; sem esta frase o gerador entregava o bicho virado para
    // qualquer lado e ele parecia andar de costas. Dono: `utils/spritePose.ts`.
    `${SPRITE_FACING_PROMPT} ` +
    `Flat ${args.colorDesc} colors with ${args.accent} accents, no shading, no outlines, no anti-aliasing. ` +
    // As paletas do pool já citam 2–3 cores, mas o gerador ainda entrega
    // resultados quase monocromáticos (uma cor só em tons diferentes) —
    // principalmente com paletas do tipo "crimson and charcoal-smoke". Este
    // pedido é explícito de propósito.
    //
    // Escala de cinza é EXCEÇÃO PERMITIDA: preto e branco lê como escolha de
    // arte, enquanto o bicho inteiro tingido de um vermelho só parece filtro.
    // Por isso o veto é ao TINGIMENTO de matiz única, não à falta de cor.
    `Do not tint the whole creature in a single hue — use clearly distinct colors. ` +
    `Grayscale/black-and-white is acceptable.`
  );
}


/** Estilo do template de prompt de sprite. 'v-pet' (padrão, decisão do dono
 *  14/10/2026, §47) ou 'legacy' (backup do texto anterior). Trocar por
 *  `VITE_SPRITE_PROMPT_STYLE` no build ou pelo argumento `style`. */
export type SpritePromptStyle = 'v-pet' | 'legacy';
export const DEFAULT_SPRITE_PROMPT_STYLE: SpritePromptStyle = 'v-pet';

function envSpriteStyle(): SpritePromptStyle {
  const v = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_SPRITE_PROMPT_STYLE;
  return v === 'legacy' || v === 'v-pet' ? v : DEFAULT_SPRITE_PROMPT_STYLE;
}

/* ===== TEMPLATE v-pet — UM bloco, ajuste aqui (dono manda mais exemplos) =====
 * Estrutura (EX1/EX2 do dono):
 *   <ABERTURA> <CLÁUSULAS> <ESTILO>: <criatura/classe/elemento>. <forma>. <rebirth> <direção>
 *   Flat <cores> colors with <acentos> accents, <ACABAMENTO>.
 * Cada constante abaixo é um botão. */
export const VPET_TEMPLATE = {
  /** Abertura com referências (1ª tentativa). */
  openRefs: (refs: string) => `Generate this RPG creature inspired by ${refs}.`,
  /** Abertura SEM nomes de franquia (fallback p/ recusa do provedor). */
  openClean: 'Generate this original RPG creature.',
  /** Vale nas duas variantes (IP). Não remover. */
  antiCopy: 'Do not copy any existing franchise character.',
  /** Estilo + fundo, com marca (1ª tentativa). */
  styleRefs: 'Tamagotchi-style v-pet sprite, 16x16 pixel art, isolated subject, on a solid flat pure #00FF00 chroma-green background (uniform, no gradient, no shadow), the creature itself contains no green and no green fringe:',
  /** Estilo + fundo, sem marca (fallback). */
  styleClean: 'Retro virtual-pet sprite, 16x16 pixel art, isolated subject, on a solid flat pure #00FF00 chroma-green background (uniform, no gradient, no shadow), the creature itself contains no green and no green fringe:',
  /** Acabamento plano (fim da frase de cores). */
  finish: 'no shading, no outlines, no anti-aliasing.',
  /** Veto ao tingimento de matiz única; o exemplo do dono não o tem. true = acrescenta. */
  hueGuard: true,
  hueGuardText:
    'Do not tint the whole creature in a single hue — use clearly distinct colors. Grayscale/black-and-white is acceptable.',
};

export function composeSpritePromptVPet(args: SpritePromptArgs): string {
  const T = VPET_TEMPLATE;
  const concept = args.favoriteCreature ? `${args.favoriteCreature} ${args.concept}` : args.concept;
  return [
    args.withReferences ? T.openRefs(GENRE_REFERENCES) : T.openClean,
    args.withReferences && args.inspiracao ? `Draw inspiration from ${args.inspiracao}.` : '',
    T.antiCopy,
    withChroma(args.withReferences ? T.styleRefs : T.styleClean, args.chroma),
    conceptAndLevel(args, concept),
    args.rebirth || '',
    SPRITE_FACING_PROMPT,
    `Flat ${args.colorDesc} colors with ${args.accent} accents, ${T.finish}`,
    T.hueGuard ? T.hueGuardText : '',
  ].filter(Boolean).join(' ');
}

function composeSpritePrompt(args: SpritePromptArgs, style: SpritePromptStyle = envSpriteStyle()): string {
  return style === 'legacy' ? composeSpritePromptLegacy(args) : composeSpritePromptVPet(args);
}

/** Par de prompts de uma forma: o COM referências (sempre a 1ª tentativa) e o
 *  limpo (2ª tentativa, para quando o provedor recusa). Quem gera a imagem
 *  manda os dois — ver `requestSprite` e `functions/api/generate-sprite.js`. */
function composeSpritePrompts(
  args: Omit<SpritePromptArgs, 'withReferences'>,
): { imagePrompt: string; imagePromptFallback: string } {
  return {
    imagePrompt: composeSpritePrompt({ ...args, withReferences: true }),
    imagePromptFallback: composeSpritePrompt({ ...args, withReferences: false }),
  };
}


const ROLE_METAMORPHS: Record<RoleId, Array<{ en: string; pt: string }>> = {
  tanque: [
    { en: 'a bulwark beast: heavy layered shell plates, massive shoulders and one broad flattened forelimb held like a wall', pt: 'fera-baluarte: placas de casco em camadas, ombros massivos e um membro dianteiro largo erguido como muro' },
    { en: 'a living fortress: castle-wall plating, battlement ridges along the back and a gate-like chest guard', pt: 'fortaleza viva: blindagem de muralha, ameias ao longo das costas e um protetor de peito em forma de portão' },
    { en: 'an immovable colossus: dense oversized forearms planted like pillars and a low unshakable stance', pt: 'colosso imóvel: antebraços densos e desproporcionais fincados como pilares e postura baixa inabalável' },
    { en: 'a boulder warden: a rounded shell of layered stone plates, thick rooted legs and a calm lowered head', pt: 'guardião-rochedo: carapaça arredondada de placas de pedra em camadas, pernas grossas enraizadas e cabeça calma baixa' },
    { en: 'a glacier bulwark: broad overlapping ice-like plates over the shoulders, wide planted feet and a deep steady chest', pt: 'baluarte-geleira: largas placas sobrepostas como gelo nos ombros, pés largos fincados e peito fundo e firme' },
    { en: 'a tortoise sentinel: a high domed shell crowned with small crystals, columnar legs and a patient bearing', pt: 'sentinela-tartaruga: casco alto em cúpula coroado de pequenos cristais, pernas em coluna e porte paciente' },
  ],
  suporte: [
    { en: 'a radiant cleric: flowing vestment drapes, a relic censer and small floating healing orbs', pt: 'clérigo radiante: vestes esvoaçantes, um turíbulo-relíquia e pequenos orbes de cura flutuantes' },
    { en: 'a field medic spirit: satchels of remedies, bandage wraps and a stretcher-tail for carrying allies', pt: 'espírito de médico de campo: bolsas de remédios, faixas enroladas e uma cauda-maca para carregar aliados' },
    { en: 'a hearth keeper: a warm lantern staff, a cloak that shelters smaller creatures and steam of comfort rising', pt: 'guardião da lareira: cajado-lanterna aquecido, manto que abriga criaturas menores e vapor de conforto subindo' },
    { en: 'a blossom caretaker: petal-fringed shoulders, soft cradling forelimbs and a tail tipped with a gentle glow', pt: 'cuidador-flor: ombros franjados de pétalas, membros dianteiros macios que embalam e cauda com ponta de brilho suave' },
    { en: 'a spring-water mender: a small basin of clear water carried on the back and slow dew dripping from the paws', pt: 'curador da nascente: uma pequena bacia de água clara nas costas e orvalho pingando devagar das patas' },
    { en: 'a lullaby keeper: wide soft ears like cupped leaves, a warm rounded chest and a slow rocking sway', pt: 'guardião da cantiga: orelhas largas e macias como folhas em concha, peito redondo e quente e um balanço lento' },
  ],
  fisico: [
    { en: 'a battle master: thick wrapped forelimbs, sharp limb ridges and a fierce combat stance', pt: 'mestre de batalha: membros dianteiros grossos e enfaixados, cristas afiadas e postura feroz de combate' },
    { en: 'a martial-arts adept: wrapped fists, a training-belt sash and a coiled ready-to-strike pose', pt: 'adepto de artes marciais: punhos enfaixados, faixa de treinamento e pose enrolada pronta pro golpe' },
    { en: 'a wild brawler: heavy knuckle ridges, a flowing mane and spiked shoulders', pt: 'brigador selvagem: nós dos punhos pesados, juba esvoaçante e ombros com espinhos' },
    { en: 'a swift sprinter: long springy hind legs, a streamlined crest and a low forward-leaning pose', pt: 'corredor veloz: patas traseiras longas e elásticas, crista aerodinâmica e pose baixa inclinada à frente' },
    { en: 'a horned charger: a broad curved horn crown, a thick neck and hooves braced for the rush', pt: 'investidor chifrudo: coroa larga de chifres curvos, pescoço grosso e cascos firmes para o impulso' },
    { en: 'a tail-whip dancer: a long ridged muscular tail, supple shoulders and light balanced footing', pt: 'dançarino de cauda: cauda longa, forte e com sulcos, ombros flexíveis e passos leves e equilibrados' },
  ],
  magico: [
    { en: 'an arcane sage: rune-etched robe folds, a floating grimoire and glowing sigils orbiting the body', pt: 'sábio arcano: dobras de manto gravadas com runas, um grimório flutuante e sigilos brilhantes orbitando o corpo' },
    { en: 'an elemental conduit: energy channels glowing along the limbs and a focusing crystal at the chest', pt: 'condutor elemental: canais de energia brilhando pelos membros e um cristal focalizador no peito' },
    { en: 'a hex weaver: threads of spell-light between the fingers and charm talismans hanging from the crest', pt: 'tecelão de feitiços: fios de luz-mágica entre os dedos e talismãs pendurados na crista' },
    { en: 'a moonlit seer: a crescent-shaped crest, a calm lifted head and soft motes drifting between the horns', pt: 'vidente lunar: crista em formato de crescente, cabeça erguida e calma e partículas suaves à deriva entre os chifres' },
    { en: 'a crystal channeler: small crystal shards floating above the palms and a slender glowing spine ridge', pt: 'canalizador de cristal: pequenos cristais flutuando sobre as palmas e uma crista esguia e luminosa ao longo da coluna' },
    { en: 'a star weaver: fine thread-like tendrils trailing from the shoulders and a faint ring of tiny stars around the head', pt: 'tecelão de estrelas: finos tentáculos como fios descendo dos ombros e um leve anel de pequenas estrelas ao redor da cabeça' },
  ],
  alcance: [
    { en: 'a sharpshooter: a long tapering forelimb for throwing, a narrow aiming snout and stabilizer fins', pt: 'atirador certeiro: um membro dianteiro longo para arremessar, focinho estreito para mirar e aletas estabilizadoras' },
    { en: 'a phantom archer: an energy bow grown from the forearm and a quiver of light arrows on the back', pt: 'arqueiro fantasma: um arco de energia crescido do antebraço e uma aljava de flechas de luz nas costas' },
    { en: 'a volley beast: clusters of seed pods on the shoulders, a braced low back and widely planted legs', pt: 'fera de rajada: cachos de vagens nos ombros, dorso baixo e firme e pernas bem abertas' },
    { en: 'a keen glider: broad feathered membranes along the arms, a sharp beak-like snout and a long balancing tail', pt: 'planador atento: largas membranas emplumadas nos braços, focinho afilado como bico e cauda longa de equilíbrio' },
    { en: 'a seed shooter: swollen cheek pouches, a narrow aiming snout and a coiled springy tail', pt: 'atirador de sementes: bolsas largas nas bochechas, focinho estreito para mirar e cauda enrolada e elástica' },
    { en: 'a vine slinger: a long supple vine-like tail that coils back to throw, a narrow focused head and a lean upright frame', pt: 'arremessador de cipó: cauda longa e flexível como cipó que se enrola para lançar, cabeça estreita e atenta e corpo esguio e ereto' },
  ],
};

for (const r of Object.keys(ROLE_METAMORPHS_EXTRA) as RoleId[]) ROLE_METAMORPHS[r].push(...ROLE_METAMORPHS_EXTRA[r]);

// O elemento vira matéria física no estágio perfeito (pool por elemento)
const ELEMENT_MANIFESTS: Record<ElementId, Array<{ en: string; pt: string }>> = {
  agua: [
    { en: 'flowing water veils and liquid ribbons around the limbs', pt: 'véus de água corrente e fitas líquidas nos membros' },
    { en: 'a living tide that swirls around its feet', pt: 'uma maré viva que rodopia em volta dos pés' },
    { en: 'a frost-and-spray crust condensing over the shoulders', pt: 'crosta de névoa e respingo condensada nos ombros' },
    { en: 'a crown of slowly rising bubbles above the shoulders', pt: 'uma coroa de bolhas que sobem devagar acima dos ombros' },
    { en: 'translucent fin-like sails unfolding along the forearms', pt: 'velas translúcidas em forma de barbatana se abrindo nos antebraços' },
    { en: 'a ring of floating water droplets orbiting the chest', pt: 'um anel de gotas flutuantes orbitando o peito' },
    { en: 'smooth tide-polished shells layered across the back', pt: 'conchas lisas polidas pela maré em camadas nas costas' },
    { en: 'a trailing mantle of gentle waterfall mist', pt: 'um manto de névoa suave de cachoeira que se arrasta' },
  ],
  fogo: [
    { en: 'magma plating and glowing ember vents on the shoulders', pt: 'placas de magma e aberturas de brasa nos ombros' },
    { en: 'a mane of controlled flame down the spine', pt: 'uma juba de chama controlada ao longo da espinha' },
    { en: 'twin torch-tips burning at the elbows', pt: 'duas pontas de tocha ardendo nos cotovelos' },
    { en: 'a halo of slow-turning embers above the head', pt: 'uma auréola de brasas que giram devagar acima da cabeça' },
    { en: 'soft glowing vents along the flanks breathing small sparks', pt: 'aberturas de brilho suave nos flancos soltando pequenas faíscas' },
    { en: 'a tail ending in a calm lantern-like flame', pt: 'uma cauda terminando em uma chama calma como lanterna' },
    { en: 'smooth volcanic-glass plates over the shoulders', pt: 'placas lisas de vidro vulcânico sobre os ombros' },
    { en: 'a drifting veil of heat shimmer around the limbs', pt: 'um véu de ar quente tremulante à deriva ao redor dos membros' },
  ],
  terra: [
    { en: 'heavy stone slabs growing from the back and forearms', pt: 'lajes de pedra crescendo das costas e antebraços' },
    { en: 'floating orbiting boulders bound to its will', pt: 'pedregulhos flutuantes orbitando sob seu comando' },
    { en: 'crystal crusts grown over the fists', pt: 'crostas de cristal crescidas sobre os punhos' },
    { en: 'moss-covered stone plates over the shoulders', pt: 'placas de pedra cobertas de musgo sobre os ombros' },
    { en: 'a crown of crystal spires rising from the back of the head', pt: 'uma coroa de espiras de cristal subindo da nuca' },
    { en: 'veins of ore glowing faintly along the arms', pt: 'veios de minério brilhando de leve ao longo dos braços' },
    { en: 'a ring of small standing stones circling its waist', pt: 'um anel de pequenas pedras eretas circulando a cintura' },
    { en: 'a mantle of living soil dotted with tiny sprouts', pt: 'um manto de terra viva pontilhado de pequenos brotos' },
  ],
  ar: [
    { en: 'wind-swept plumes and small cyclone rings around the arms', pt: 'plumas ao vento e pequenos anéis de ciclone nos braços' },
    { en: 'a personal whirlwind that lifts it slightly off the ground', pt: 'um redemoinho pessoal que o ergue de leve do chão' },
    { en: 'razor-thin air currents visible as white streaks', pt: 'correntes de ar finas como lâminas, visíveis em riscos brancos' },
    { en: 'long feathered streamers trailing from the wrists', pt: 'longas fitas de penas descendo dos pulsos' },
    { en: 'a halo of small drifting clouds', pt: 'uma auréola de pequenas nuvens à deriva' },
    { en: 'a spiral of gentle breezes curling around the tail', pt: 'uma espiral de brisas suaves enrolando-se na cauda' },
    { en: 'translucent wing-like veils fluttering at the shoulders', pt: 'véus translúcidos como asas tremulando nos ombros' },
    { en: 'tiny seed-fluffs carried in a soft updraft', pt: 'pequenos flocos de semente levados por uma corrente suave' },
  ],
  sombra: [
    { en: 'smoky shadow trails and a dark mist cloak', pt: 'rastros de sombra fumegante e um manto de névoa escura' },
    { en: 'its own shadow moving independently as a second pair of arms', pt: 'a própria sombra se movendo sozinha como um segundo par de braços' },
    { en: 'a veil of dusk that dims the light around it', pt: 'um véu de crepúsculo que escurece a luz ao redor' },
    { en: 'a hood of drifting night mist', pt: 'um capuz de névoa noturna à deriva' },
    { en: 'a scatter of tiny stars caught inside its cloak', pt: 'um punhado de pequenas estrelas presas dentro do manto' },
    { en: 'a crescent-moon curve of soft shadow behind the head', pt: 'uma curva de lua crescente de sombra suave atrás da cabeça' },
    { en: 'trailing ribbons of dusk that fade at the tips', pt: 'fitas de crepúsculo que se desfazem nas pontas' },
    { en: 'a quiet pool of shadow that follows beneath its feet', pt: 'uma poça quieta de sombra que o segue sob os pés' },
  ],
  luz: [
    { en: 'shards of solid light forming a broken halo', pt: 'estilhaços de luz sólida formando uma auréola partida' },
    { en: 'sunbeam ribbons woven through its limbs', pt: 'fitas de raio de sol trançadas nos membros' },
    { en: 'a constellation of small stars orbiting the crest', pt: 'uma constelação de pequenas estrelas orbitando a crista' },
    { en: 'a soft halo of orbiting motes of light', pt: 'uma auréola suave de partículas de luz em órbita' },
    { en: 'prism feathers scattering tiny glints', pt: 'penas de prisma espalhando pequenos reflexos' },
    { en: 'a gentle aurora veil draped over the shoulders', pt: 'um suave véu de aurora caído sobre os ombros' },
    { en: 'translucent petal-like wings made of pure glow', pt: 'asas translúcidas como pétalas feitas de puro brilho' },
    { en: 'a ring of small floating lanterns made of light', pt: 'um anel de pequenas lanternas flutuantes feitas de luz' },
  ],
  planta: [
    { en: 'blooming vines, bark guards and flower buds along the body', pt: 'vinhas floridas, proteções de casca e botões de flor pelo corpo' },
    { en: 'a small living garden sprouting along the spine', pt: 'um pequeno jardim vivo brotando ao longo da espinha' },
    { en: 'root-whips coiled around the forearms', pt: 'chicotes de raiz enrolados nos antebraços' },
    { en: 'a mantle of broad leaves layered over the shoulders', pt: 'um manto de folhas largas em camadas sobre os ombros' },
    { en: 'glowing seed pods hanging along the tail', pt: 'vagens de semente luminosas penduradas ao longo da cauda' },
    { en: 'a crown of budding flowers opening slowly', pt: 'uma coroa de botões de flor se abrindo devagar' },
    { en: 'moss-draped root legs spreading like a small tree', pt: 'pernas de raiz cobertas de musgo abertas como uma pequena árvore' },
    { en: 'trailing ivy ribbons wound along the arms', pt: 'fitas de hera enroladas ao longo dos braços' },
  ],
  industrial: [
    { en: 'forged-metal growths and antenna-like crystal rods', pt: 'crescimentos de metal forjado e hastes de cristal como antenas' },
    { en: 'thin forged-metal wings folded on the back', pt: 'asas finas de metal forjado dobradas nas costas' },
    { en: 'a humming power core visible in the chest', pt: 'um núcleo de energia zumbindo visível no peito' },
    { en: 'carved stone plates joined by smooth forged-metal bands', pt: 'placas de pedra talhada unidas por faixas lisas de metal forjado' },
    { en: 'a faceted crystal core glowing softly in the chest', pt: 'um núcleo de cristal facetado brilhando suave no peito' },
    { en: 'a small arcane furnace glowing calmly at the belly', pt: 'uma pequena fornalha arcana brilhando calma na barriga' },
    { en: 'forged-metal horns polished like still water', pt: 'chifres de metal forjado polidos como água parada' },
    { en: 'crystal spires rising from the shoulders like a quiet crown', pt: 'espiras de cristal subindo dos ombros como uma coroa quieta' },
  ],
};

// Linguagem de design por alinhamento — entra CEDO no prompt e em TODOS os
// estágios, como o atributo dos Soulmon (Poder/Harmonia/Benevolência). POOL grande por
// tipo: nem todo Poder é demoníaco, mas é sempre mais feroz, voraz e
// perspicaz; nem todo Benevolência é angelical, mas é sempre nobre e protetor.
const ALIGNMENT_DESIGNS: Record<AlignmentId, string[]> = {
  poder: [
    `POWER-attribute design language: jagged asymmetric silhouette, sharp angular spikes, pointed claws, ${PODER_DETALHE}, villainous but charming build`,
    `POWER-attribute design language: apex-predator build, lean muscular stance ready to pounce, scratch-mark motifs, ${PODER_DETALHE}, wild untamed build`,
    `POWER-attribute design language: gladiator bearing, broad plated-hide frame, a chipped horn, ${PODER_DETALHE}, veteran brawler build`,
    `POWER-attribute design language: cunning trickster energy, sharp angular ears or fins, mismatched asymmetric details, ${PODER_DETALHE}, streetwise rogue build`,
    `POWER-attribute design language: stormy berserker energy, bristling fur or plating standing on end, jagged lightning-shaped marks, ${PODER_DETALHE}, untamable build`,
    `POWER-attribute design language: silent hunter poise, low crouched stance, arrow-sharp silhouette edges, ${PODER_DETALHE}, ruthless precision build`,
    `POWER-attribute design language: thunder-beast bulk, thick plated shoulders, a heavy swinging tail, ${PODER_DETALHE}, imposing storm-warden build`,
    `POWER-attribute design language: lone-wolf poise, lean long-limbed frame, a ragged flowing mane, ${PODER_DETALHE}, aloof pack-leader build`,
    `POWER-attribute design language: thorn-crowned sovereign look, a ridge of tall pointed horns, regal stiff posture, ${PODER_DETALHE}, proud warlord build`,
  ],
  harmonia: [
    'HARMONY-attribute design language: clean symmetric silhouette, balanced geometric shapes with smooth rounded edges, one cool cyan accent, composed scholarly bearing',
    'HARMONY-attribute design language: wandering-monk simplicity, minimal serene lines, circular zen motifs, one soft turquoise accent, tranquil sage bearing',
    'HARMONY-attribute design language: inventor-tinkerer energy, tidy modular body segments, subtle blueprint-line marks, one cyan accent, clever craftsman bearing',
    'HARMONY-attribute design language: night-sky poise, upright contemplative posture, tiny constellation dot patterns, quiet oracle bearing',
    'HARMONY-attribute design language: tactician bearing, neat symmetric body lines, chessboard-like subtle patterning, one turquoise accent, strategist bearing',
    'HARMONY-attribute design language: flowing dancer grace, smooth continuous curves, ripple and wave motifs, one pale cyan accent, effortless equilibrium bearing',
    'HARMONY-attribute design language: gardener-of-stars calm, soft glowing orbs floating nearby, smooth layered curves, one cool cyan accent, patient dreamer bearing',
    'HARMONY-attribute design language: temple-guardian stillness, symmetric horns like a lyre, quiet arcs of light, one turquoise accent, steady keeper bearing',
    'HARMONY-attribute design language: nocturne quiet grace, soft feathery antennae, folded patterned wings, one pale cyan accent, gentle wanderer bearing',
  ],
  benevolencia: [
    'BENEVOLENCE-attribute design language: noble heroic silhouette, soft rounded shapes with upright proud posture, white and pearl highlights, noble guardian bearing',
    'BENEVOLENCE-attribute design language: gentle-healer build, rounded sturdy proportions, ribbon or bandage motifs, soft white and blush highlights, caretaker bearing',
    'BENEVOLENCE-attribute design language: loyal-shepherd bearing, sturdy dependable frame, bell or lantern charm, ivory and sky highlights, protector bearing',
    'BENEVOLENCE-attribute design language: cheerful-champion energy, bouncy confident posture, star and medal motifs, sky-blue and white highlights, inspiring hero bearing',
    'BENEVOLENCE-attribute design language: serene-priestess aura, flowing graceful lines, subtle halo or petal ornaments, pearl and soft blush highlights, blessed bearing',
    'BENEVOLENCE-attribute design language: big-brother bulk, broad gentle frame that shields smaller creatures, shield motifs (no hearts), silver and warm-white highlights, dependable bearing',
    'BENEVOLENCE-attribute design language: sunrise-guardian warmth, soft rounded antlers or crest, welcoming open stance, soft white and sky highlights, gentle warden bearing',
    'BENEVOLENCE-attribute design language: meadow-friend charm, soft rounded frame, small flower and leaf ornaments, ivory and blush highlights, kindly companion bearing',
    'BENEVOLENCE-attribute design language: lighthouse-keeper calm, tall steady frame, a soft lantern glow charm, pearl and sky highlights, reassuring guide bearing',
  ]
};


// Traços de temperamento por alinhamento (usados nos TEXTOS das descrições —
// substituem qualquer menção simbólica a signos/horóscopo)
const ALIGNMENT_TRAIT_WORDS: Record<AlignmentId, LText[]> = {
  poder: [
    { pt: 'feroz e perspicaz', en: 'fierce and sharp-witted' },
    { pt: 'voraz e destemido', en: 'voracious and fearless' },
    { pt: 'implacável quando provocado', en: 'relentless when provoked' },
    { pt: 'audaz e territorial', en: 'bold and territorial' },
    { pt: 'orgulhoso e indomado', en: 'proud and untamed' },
    { pt: 'ousado e determinado', en: 'daring and determined' },
    { pt: 'imponente e obstinado', en: 'imposing and stubborn' },
  ],
  harmonia: [
    { pt: 'sereno e observador', en: 'serene and observant' },
    { pt: 'curioso e equilibrado', en: 'curious and balanced' },
    { pt: 'paciente e engenhoso', en: 'patient and resourceful' },
    { pt: 'contemplativo e preciso', en: 'contemplative and precise' },
    { pt: 'gentil e harmonioso', en: 'gentle and harmonious' },
    { pt: 'equilibrado e sábio', en: 'balanced and wise' },
    { pt: 'sereno', en: 'serene' },
  ],
  benevolencia: [
    { pt: 'gentil e protetor', en: 'gentle and protective' },
    { pt: 'leal até o fim', en: 'loyal to the end' },
    { pt: 'acolhedor e corajoso', en: 'warm-hearted and brave' },
    { pt: 'altruísta e vigilante', en: 'selfless and watchful' },
    { pt: 'elegante e imponente', en: 'elegant and imposing' },
    { pt: 'confiante e corajoso', en: 'confident and brave' },
    { pt: 'benevolente', en: 'benevolent' },
  ],
};

export const MEGA_REGALIAS: Record<AlignmentId, Array<{ en: string; pt: string }>> = {
  poder: [
    { en: 'warlord-monarch apotheosis: a crown-like crest, a tattered banner-cape and one oversized weapon-arm', pt: 'apoteose de monarca da guerra: crista em coroa, capa-estandarte esfarrapada e um braço-arma desproporcional' },
    { en: 'apex-predator apotheosis: a colossal beast frame, saber fangs and trophy scars worn like medals', pt: 'apoteose de predador supremo: corpo colossal de fera, presas de sabre e cicatrizes-troféu exibidas como medalhas' },
    { en: 'grand-gladiator apotheosis: spiked champion carapace, a chain-marked forelimb and an arena-champion stance', pt: 'apoteose de grande gladiador: carapaça de campeão com espinhos, membro dianteiro marcado por correntes e postura de campeão de arena' },
    { en: 'storm-tyrant apotheosis: crackling energy horns, a mantle of living lightning and thunderous presence', pt: 'apoteose de tirano da tempestade: chifres de energia crepitante, manto de relâmpago vivo e presença trovejante' },
  ],
  harmonia: [
    { en: 'celestial arbiter apotheosis: detached floating body segments, orbiting rings and a serene extra pair of eyes', pt: 'apoteose de árbitro celeste: segmentos do corpo flutuando separados, anéis em órbita e um sereno par extra de olhos' },
    { en: 'grand-sage apotheosis: a levitating lotus throne of energy, flowing scholar robes and a third-eye gem', pt: 'apoteose de grande sábio: trono de lótus de energia levitante, vestes de erudito esvoaçantes e joia de terceiro olho' },
    { en: 'world-clock apotheosis: rotating orrery rings around the body and planetary orbs in orbit', pt: 'apoteose de relógio do mundo: anéis de planetário girando ao redor do corpo e esferas planetárias em órbita' },
    { en: 'perfect-form apotheosis: an impossibly clean geometric body of pure balance, hovering in stillness', pt: 'apoteose da forma perfeita: corpo geométrico de equilíbrio puro, pairando em quietude absoluta' },
  ],
  benevolencia: [
    { en: 'guardian seraph apotheosis: a protective mantle of layered wings, a soft aureole and open embracing arms', pt: 'apoteose de serafim guardião: manto protetor de asas em camadas, auréola suave e braços abertos que acolhem' },
    { en: 'holy-paladin apotheosis: a radiant carapace, a banner of hope and a greatshield planted at its side', pt: 'apoteose de paladino sagrado: carapaça radiante, estandarte da esperança e escudo enorme fincado ao lado' },
    { en: 'great-shepherd apotheosis: a colossal gentle frame that smaller creatures shelter beneath, lantern staff in hand', pt: 'apoteose de grande pastor: corpo colossal e gentil sob o qual criaturas menores se abrigam, cajado-lanterna na mão' },
    { en: 'life-fountain apotheosis: healing springs flowing from the shoulders and blooming flowers in its footsteps', pt: 'apoteose de fonte da vida: nascentes curativas fluindo dos ombros e flores brotando por onde pisa' },
  ],
};

export const REALM_EMBLEMS: Record<RealmId, Array<{ en: string; pt: string }>> = {
  deserto: [
    { en: 'a sun-disc emblem', pt: 'um emblema de disco solar' },
    { en: 'a scarab-seal emblem', pt: 'um emblema de selo de escaravelho' },
    { en: 'a mirage-eye emblem', pt: 'um emblema de olho de miragem' },
    { en: 'a dune-ripple emblem', pt: 'um emblema de ondulação de duna' },
    { en: 'a desert-bloom emblem', pt: 'um emblema de flor do deserto' },
    { en: 'an oasis-palm emblem', pt: 'um emblema de palmeira de oásis' },
    { en: 'a sandstone-arch emblem', pt: 'um emblema de arco de arenito' },
  ],
  picos: [
    { en: 'a storm-bolt emblem', pt: 'um emblema de raio' },
    { en: 'a summit-peak emblem', pt: 'um emblema de pico nevado' },
    { en: 'a wind-spiral emblem', pt: 'um emblema de espiral de vento' },
    { en: 'a cloud-crown emblem', pt: 'um emblema de coroa de nuvens' },
    { en: 'an eagle-wing emblem', pt: 'um emblema de asa de águia' },
    { en: 'a crag-spire emblem', pt: 'um emblema de pináculo de rochedo' },
    { en: 'a thunderhead emblem', pt: 'um emblema de nuvem de trovoada' },
  ],
  oceano: [
    { en: 'a tide-crest emblem', pt: 'um emblema de crista de maré' },
    { en: 'a nautilus-spiral emblem', pt: 'um emblema de espiral de náutilo' },
    { en: 'an abyssal-lantern emblem', pt: 'um emblema de lanterna abissal' },
    { en: 'a pearl-shell emblem', pt: 'um emblema de concha de pérola' },
    { en: 'a kelp-spiral emblem', pt: 'um emblema de espiral de alga' },
    { en: 'a jellyfish-bell emblem', pt: 'um emblema de água-viva' },
    { en: 'a whale-tail emblem', pt: 'um emblema de cauda de baleia' },
  ],
  pantano: [
    { en: 'a miasma-orchid emblem', pt: 'um emblema de orquídea do miasma' },
    { en: 'a will-o-wisp emblem', pt: 'um emblema de fogo-fátuo' },
    { en: 'a twisted-root emblem', pt: 'um emblema de raiz retorcida' },
    { en: 'a lily-pad emblem', pt: 'um emblema de vitória-régia' },
    { en: 'a reed-bloom emblem', pt: 'um emblema de flor de junco' },
    { en: 'a marsh-light emblem', pt: 'um emblema de luzes do brejo' },
    { en: 'a cattail emblem', pt: 'um emblema de taboa' },
  ],
  floresta: [
    { en: 'a wild-antler emblem', pt: 'um emblema de galhada selvagem' },
    { en: 'an ancient-leaf emblem', pt: 'um emblema de folha ancestral' },
    { en: 'a beast-claw emblem', pt: 'um emblema de garra de fera' },
    { en: 'a fern-spiral emblem', pt: 'um emblema de espiral de samambaia' },
    { en: 'an acorn-crown emblem', pt: 'um emblema de coroa de bolotas' },
    { en: 'a mushroom-ring emblem', pt: 'um emblema de círculo de cogumelos' },
    { en: 'a canopy-branch emblem', pt: 'um emblema de galho de copa' },
  ],
  cavernas: [
    { en: 'a geode emblem', pt: 'um emblema de geodo' },
    { en: 'a stalactite-fang emblem', pt: 'um emblema de presa de estalactite' },
    { en: 'an echo-rune emblem', pt: 'um emblema de runa do eco' },
    { en: 'a crystal-cluster emblem', pt: 'um emblema de aglomerado de cristal' },
    { en: 'a glowworm-constellation emblem', pt: 'um emblema de constelação de vaga-lumes de gruta' },
    { en: 'a stalagmite-spire emblem', pt: 'um emblema de pináculo de estalagmite' },
    { en: 'a cave-pearl emblem', pt: 'um emblema de pérola de caverna' },
  ],
  gelo: [
    { en: 'a snowflake-sigil emblem', pt: 'um emblema de floco de neve' },
    { en: 'an aurora-arc emblem', pt: 'um emblema de arco de aurora' },
    { en: 'a frozen-star emblem', pt: 'um emblema de estrela congelada' },
    { en: 'an icicle-crown emblem', pt: 'um emblema de coroa de pingentes de gelo' },
    { en: 'a frost-fern emblem', pt: 'um emblema de samambaia de geada' },
    { en: 'a glacier-ridge emblem', pt: 'um emblema de crista de geleira' },
    { en: 'a frozen-feather emblem', pt: 'um emblema de pena congelada' },
  ],
  campina: [
    { en: 'a golden-bloom emblem', pt: 'um emblema de flor dourada' },
    { en: 'a honeycomb emblem', pt: 'um emblema de favo de mel' },
    { en: 'a morning-dew emblem', pt: 'um emblema de orvalho da manhã' },
    { en: 'a clover-wreath emblem', pt: 'um emblema de guirlanda de trevo' },
    { en: 'a wheat-sheaf emblem', pt: 'um emblema de feixe de trigo' },
    { en: 'a songbird-wing emblem', pt: 'um emblema de asa de ave canora' },
    { en: 'a dandelion-seed emblem', pt: 'um emblema de semente de dente-de-leão' },
  ],
  akasha: [
    { en: 'a twin-crescent emblem of light and shadow', pt: 'um emblema de crescentes gêmeos de luz e sombra' },
    { en: 'an all-seeing-prism emblem', pt: 'um emblema de prisma onisciente' },
    { en: 'an infinity-loop emblem', pt: 'um emblema de laço do infinito' },
    { en: 'a star-ring emblem', pt: 'um emblema de anel de estrelas' },
    { en: 'a veil-spiral emblem', pt: 'um emblema de espiral de véu' },
    { en: 'a comet-trail emblem', pt: 'um emblema de rastro de cometa' },
    { en: 'a lotus-of-stars emblem', pt: 'um emblema de lótus de estrelas' },
  ],
};


// ---------------------------------------------------------------------------
// 8. Geração principal
// ---------------------------------------------------------------------------

function addScore<K extends string>(
  scores: Record<K, number>,
  breakdown: Record<K, ScoreEntry[]>,
  key: K,
  points: number,
  source: LText,
) {
  scores[key] += points;
  breakdown[key].push({ source, points });
}
/** O corpo puro da geração: as famílias entram por parâmetro. */
export function generateOracleWithFamilies(input: OracleInputSync | OracleInputWithClass, familias: FamiliasOraculo, seed?: number, overrides?: OracleOverrides): OracleResult {
  const { CREATURE_FAMILIES, MOTIVO_ELEMENTO_CLASSE } = familias;
  const [year, month, day] = input.birthDate.split('-').map(Number);
  const [hour, minute] = (input.birthTime || '12:00').split(':').map(Number);

  const soul = input.soulProfile;

  const numerology = computeNumerology(input.fullName, input.birthDate);
  // Com o perfil de alma, o Sol e o Ascendente vêm do mapa astral REAL
  // (efemérides + casas), não da faixa de datas e do palpite de 1 signo a cada
  // 2h a partir das 6h que `approximateAscendant` faz. Quando a pessoa não
  // soube a hora de nascimento, o mapa se recusa a dar Ascendente (e diz isso
  // em `astrology.warnings`) — aí a aproximação antiga volta, porque um
  // ascendente lúdico declarado como lúdico é melhor do que campo vazio no
  // resumo de personalidade.
  const chartSun = soul ? signInfoByName(soul.astrology.bigThree.sun) : null;
  const chartAsc = soul?.astrology.bigThree.ascendant
    ? signInfoByName(soul.astrology.bigThree.ascendant)
    : null;
  const sun = chartSun ?? westernSunSign(month, day);
  const ascendant = chartAsc ?? approximateAscendant(sun.id, hour, minute);
  const chinese = computeChinese(year, month, day);
  const vedic = computeVedic(month, day);

  // ----- Pontuação de elementos -----
  const elementScores = Object.fromEntries(ELEMENT_ORDER.map(e => [e, 0])) as Record<ElementId, number>;
  const elementBreakdown = Object.fromEntries(ELEMENT_ORDER.map(e => [e, [] as ScoreEntry[]])) as Record<ElementId, ScoreEntry[]>;

  addScore(elementScores, elementBreakdown, sun.element, 3,
    { pt: `Signo solar (${sun.name.pt})`, en: `Sun sign (${sun.name.en})` });
  addScore(elementScores, elementBreakdown, ascendant.element, 2,
    { pt: `Ascendente aproximado (${ascendant.name.pt})`, en: `Approximate ascendant (${ascendant.name.en})` });
  addScore(elementScores, elementBreakdown, vedic.element, 2,
    { pt: `Rashi védico (${vedic.rashi})`, en: `Vedic rashi (${vedic.rashi})` });

  const chineseElementIdx = CHINESE_ELEMENTS.findIndex(e => e.pt === chinese.element.pt);
  addScore(elementScores, elementBreakdown, CHINESE_ELEMENT_MAP[chineseElementIdx], 3,
    { pt: `Elemento chinês (${chinese.element.pt})`, en: `Chinese element (${chinese.element.en})` });

  addScore(elementScores, elementBreakdown, chinese.yinYang === 'yin' ? 'sombra' : 'luz', 2,
    { pt: `Polaridade chinesa (${chinese.yinYang})`, en: `Chinese polarity (${chinese.yinYang})` });

  const bornAtNight = hour < 6 || hour >= 18;
  addScore(elementScores, elementBreakdown, bornAtNight ? 'sombra' : 'luz', 2,
    bornAtNight
      ? { pt: 'Nascimento noturno', en: 'Night birth' }
      : { pt: 'Nascimento diurno', en: 'Day birth' });

  const numberContribs: Array<[number, number, LText]> = [
    [numerology.lifePath, 3, { pt: `Caminho de vida ${numerology.lifePath}`, en: `Life path ${numerology.lifePath}` }],
    [numerology.expression, 2, { pt: `Número de expressão ${numerology.expression}`, en: `Expression number ${numerology.expression}` }],
    [numerology.soulUrge, 1, { pt: `Motivação ${numerology.soulUrge}`, en: `Soul urge ${numerology.soulUrge}` }],
    [numerology.personality, 1, { pt: `Impressão ${numerology.personality}`, en: `Personality ${numerology.personality}` }],
  ];
  for (const [num, pts, source] of numberContribs) {
    const [primary, secondary] = NUMBER_ELEMENTS[num];
    addScore(elementScores, elementBreakdown, primary, pts, source);
    if (pts > 1) addScore(elementScores, elementBreakdown, secondary, 1, source);
  }

  // Local de nascimento: um toque místico determinístico (+1 em um elemento)
  const placeElement = ELEMENT_ORDER[hashString(input.birthPlace.trim().toLowerCase()) % ELEMENT_ORDER.length];
  addScore(elementScores, elementBreakdown, placeElement, 1,
    { pt: 'Eco do local de nascimento', en: 'Echo of the birthplace' });

  // Respostas do quiz somam na LEITURA (fazem parte da base, como os astros)
  const answerSource: LText = { pt: 'Suas respostas', en: 'Your answers' };
  const questionEffects: QuestionEffects[] = [];
  if (input.answers) {
    for (const q of ORACLE_QUESTIONS) {
      const chosen = q.options.find(o => o.id === input.answers?.[q.id]);
      if (chosen) questionEffects.push(chosen.effects);
    }
  }
  for (const fx of questionEffects) {
    for (const [el, pts] of Object.entries(fx.elements ?? {}) as Array<[ElementId, number]>) {
      addScore(elementScores, elementBreakdown, el, pts, answerSource);
    }
  }

  const baseSortedElements = [...ELEMENT_ORDER].sort((a, b) => elementScores[b] - elementScores[a]);
  const baseDominantElement = baseSortedElements[0];

  // ----- Pontuação de funções -----
  const roleScores = Object.fromEntries(ROLE_ORDER.map(r => [r, 0])) as Record<RoleId, number>;
  const roleBreakdown = Object.fromEntries(ROLE_ORDER.map(r => [r, [] as ScoreEntry[]])) as Record<RoleId, ScoreEntry[]>;

  addScore(roleScores, roleBreakdown, ZODIAC_ELEMENT_ROLE[sun.element], 3,
    { pt: `Elemento do signo solar (${sun.name.pt})`, en: `Sun sign element (${sun.name.en})` });
  addScore(roleScores, roleBreakdown, MODALITY_ROLE[sun.modality], 2,
    { pt: `Modalidade ${sun.modality}`, en: `${sun.modality} modality` });
  addScore(roleScores, roleBreakdown, ZODIAC_ELEMENT_ROLE[ascendant.element], 1,
    { pt: `Ascendente (${ascendant.name.pt})`, en: `Ascendant (${ascendant.name.en})` });

  const animalIdx = CHINESE_ANIMALS.findIndex(a => a.en === chinese.animalEn);
  addScore(roleScores, roleBreakdown, CHINESE_ANIMAL_ROLE[animalIdx], 3,
    { pt: `Animal chinês (${chinese.animal.pt})`, en: `Chinese animal (${chinese.animal.en})` });

  addScore(roleScores, roleBreakdown, ZODIAC_ELEMENT_ROLE[vedic.element], 1,
    { pt: `Rashi védico (${vedic.rashi})`, en: `Vedic rashi (${vedic.rashi})` });

  for (const [num, pts, source] of numberContribs) {
    addScore(roleScores, roleBreakdown, NUMBER_ROLES[num], pts, source);
  }

  // Sombra puxa dano mágico; industrial puxa longo alcance (afinidade temática)
  if (baseDominantElement === 'sombra') {
    addScore(roleScores, roleBreakdown, 'magico', 2, { pt: 'Elemento dominante Sombra', en: 'Dominant Shadow element' });
  }
  if (baseDominantElement === 'industrial') {
    addScore(roleScores, roleBreakdown, 'alcance', 2, { pt: 'Elemento dominante Industrial', en: 'Dominant Industrial element' });
  }
  if (baseDominantElement === 'planta') {
    addScore(roleScores, roleBreakdown, 'suporte', 2, { pt: 'Elemento dominante Planta', en: 'Dominant Plant element' });
  }
  if (baseDominantElement === 'luz') {
    addScore(roleScores, roleBreakdown, 'suporte', 1, { pt: 'Elemento dominante Luz', en: 'Dominant Light element' });
  }

  for (const fx of questionEffects) {
    for (const [role, pts] of Object.entries(fx.roles ?? {}) as Array<[RoleId, number]>) {
      addScore(roleScores, roleBreakdown, role, pts, answerSource);
    }
  }

  const sortedRoles = [...ROLE_ORDER].sort((a, b) => roleScores[b] - roleScores[a]);
  let dominantRole = sortedRoles[0];

  // ----- Pontuação de alinhamento (poder / harmonia / benevolência) -----
  const alignmentScores = Object.fromEntries(ALIGNMENT_ORDER.map(a => [a, 0])) as Record<AlignmentId, number>;
  const alignmentBreakdown = Object.fromEntries(ALIGNMENT_ORDER.map(a => [a, [] as ScoreEntry[]])) as Record<AlignmentId, ScoreEntry[]>;

  addScore(alignmentScores, alignmentBreakdown, ZODIAC_ELEMENT_ALIGNMENT[sun.element], 3,
    { pt: `Signo solar (${sun.name.pt})`, en: `Sun sign (${sun.name.en})` });
  addScore(alignmentScores, alignmentBreakdown, ZODIAC_ELEMENT_ALIGNMENT[ascendant.element], 1,
    { pt: `Ascendente (${ascendant.name.pt})`, en: `Ascendant (${ascendant.name.en})` });
  addScore(alignmentScores, alignmentBreakdown, CHINESE_ANIMAL_ALIGNMENT[animalIdx], 3,
    { pt: `Animal chinês (${chinese.animal.pt})`, en: `Chinese animal (${chinese.animal.en})` });
  addScore(alignmentScores, alignmentBreakdown, chinese.yinYang === 'yang' ? 'poder' : 'harmonia', 1,
    { pt: `Polaridade ${chinese.yinYang}`, en: `${chinese.yinYang} polarity` });
  addScore(alignmentScores, alignmentBreakdown, ROLE_ALIGNMENT[dominantRole], 2,
    { pt: `Função dominante (${ROLE_INFO[dominantRole].name.pt})`, en: `Dominant role (${ROLE_INFO[dominantRole].name.en})` });
  for (const [num, pts, source] of numberContribs) {
    addScore(alignmentScores, alignmentBreakdown, NUMBER_ALIGNMENT[num], pts, source);
  }
  for (const fx of questionEffects) {
    for (const [al, pts] of Object.entries(fx.alignments ?? {}) as Array<[AlignmentId, number]>) {
      addScore(alignmentScores, alignmentBreakdown, al, pts, answerSource);
    }
  }

  const baseSortedAlignments = [...ALIGNMENT_ORDER].sort((a, b) => alignmentScores[b] - alignmentScores[a]);
  const baseDominantAlignment = baseSortedAlignments[0];

  // ----- Pontuação de reino -----
  // Matriz de pesos sobre os elementos + bônus do alinhamento + respostas do
  // quiz + jitter determinístico por pessoa (desempate único por input).
  const inputKey = [
    normalizeName(input.fullName), input.birthDate, input.birthTime,
    input.birthPlace.trim().toLowerCase(),
    JSON.stringify(input.answers ?? {}), JSON.stringify(input.preferences ?? {}),
    (input.petDescription ?? '').trim().toLowerCase(),
    // Duas pessoas de mesmo nome/nascimento e respostas DIFERENTES precisam de
    // fluxos de RNG diferentes, senão saem com a mesma criatura. No caminho
    // legado quem garantia isso era `input.answers`; no caminho novo são os
    // escores do teste, que é onde as respostas viram número.
    JSON.stringify(input.soulProfile?.psychometric.traitPoints ?? {}),
  ].join('|');
  const realmScores = Object.fromEntries(REALM_ORDER.map(r => [r, 0])) as Record<RealmId, number>;
  for (const realm of REALM_ORDER) {
    let score = 0;
    for (const [el, weight] of Object.entries(REALM_WEIGHTS[realm]) as Array<[ElementId, number]>) {
      score += weight * elementScores[el];
    }
    if (ALIGNMENT_REALM_BONUS[baseDominantAlignment].includes(realm)) score += 3;
    for (const fx of questionEffects) {
      score += (fx.realms?.[realm] ?? 0) * 3; // quiz pesa forte no reino
    }
    score += hashString(`${inputKey}|${realm}`) % 4; // 0–3: assinatura pessoal
    realmScores[realm] = score;
  }

  // ----- Troca do MOTOR da leitura (utils/soulProfile/) -----
  // Tendo perfil de alma, os quatro eixos acima são SUBSTITUÍDOS pelos que o
  // motor novo calculou. O que veio antes vira leitura descartada — de
  // propósito: é mais barato deixar o caminho legado rodar do que espalhar um
  // `if` por 150 linhas de pontuação, e a diferença é imperceptível ao lado do
  // mapa astral que a UI já calculou.
  //
  // A escala não importa daqui pra frente: `combineAxis` normaliza cada eixo
  // pelo próprio total, então shares que somam 100 e pontos crus de 0 a 20
  // produzem exatamente a mesma mistura com preferências e descrição.
  if (soul) {
    const axes = soul.oracle;
    // O detalhamento por fonte fica GROSSO neste caminho, e isso é honesto: o
    // motor novo é uma soma ponderada contínua de dezenas de termos das três
    // camadas, não uma pilha de "+3 por causa do signo". Rachar o resultado em
    // três números por eixo seria inventar uma atribuição que a fórmula não
    // faz. Quem quiser o porquê fino tem a leitura inteira em `soulProfile`
    // (traços, facetas, mapa e números), que vai junto no OracleResult.
    const soulSource: LText = {
      pt: 'Perfil de alma (teste + mapa astral + numerologia)',
      en: 'Soul profile (test + natal chart + numerology)',
    };
    const replace = <K extends string>(
      scores: Record<K, number>, breakdown: Record<K, ScoreEntry[]>,
      order: K[], next: Record<K, number>,
    ) => {
      for (const k of order) {
        scores[k] = next[k];
        breakdown[k] = [{ source: soulSource, points: Math.round(next[k]) }];
      }
    };
    replace(elementScores, elementBreakdown, ELEMENT_ORDER, axes.elements);
    // Compensação de DOMINÂNCIA dos 8 elementos do jogo — só aqui, no eixo
    // que a bio e o reveal mostram. ⚠️ Achado do Loop B (28/09/2026): com o
    // ritual igualado (`RITUAL_ELEMENT_SCALE`), apareceu o que ele escondia —
    // `sombra` dominava 3% dos perfis e `ar` 19%: a leitura base de `sombra`
    // é baixa aqui porque o valor é COMPARTILHADO com o class-system, onde
    // ela já é a mais comum dos 17 (`axes.ts` documenta por que não dá pra
    // subi-la lá). Compensar AQUI mexe só no rótulo de 8, nunca na ficha.
    // Calibrado por medição até todos ficarem perto de 1/8; régua
    // `criacaoDistribuicao.test.ts`.
    for (const el of ELEMENT_ORDER) elementScores[el] += ELEMENT_DOMINANCE_COMPENSATION[el];
    // Fase 1 (28/09/2026): ajuste POR CAMINHO por cima da tabela acima, que
    // foi calibrada só no caminho curto — com os 20 itens o elemento ia a
    // 2,68× (auditoria). Ver `ROLE_DOMINANCE_COMPENSATION`.
    const caminhoEl: CaminhoRitual = soul.psychometric.answeredCount > 0 ? 'longo' : 'curto';
    for (const el of ELEMENT_ORDER) elementScores[el] += ELEMENT_PATH_COMPENSATION[caminhoEl][el];
    replace(roleScores, roleBreakdown, ROLE_ORDER, axes.roles);
    replace(alignmentScores, alignmentBreakdown, ALIGNMENT_ORDER, axes.alignments);
    for (const realm of REALM_ORDER) realmScores[realm] = axes.realms[realm];
    // Compensação de DOMINÂNCIA de papel e reino, por caminho do ritual
    // (Fase 1 do Oráculo, 28/09/2026 — ver `ROLE_DOMINANCE_COMPENSATION`).
    const caminhoRitual: CaminhoRitual = soul.psychometric.answeredCount > 0 ? 'longo' : 'curto';
    for (const role of ROLE_ORDER) roleScores[role] += ROLE_DOMINANCE_COMPENSATION[caminhoRitual][role];
    for (const realm of REALM_ORDER) realmScores[realm] += REALM_DOMINANCE_COMPENSATION[caminhoRitual][realm];

    // As 6 perguntas do ritual entram DE NOVO, por cima dos eixos do motor.
    // Elas fazem parte da leitura nos DOIS caminhos, e para quem não responde
    // o teste de 20 elas são o ÚNICO sinal de personalidade que existe — o
    // resto é céu de nascimento e nome. Substituir os eixos sem reaplicá-las
    // fazia o ritual inteiro não contar para nada.
    //
    // Escala: os eixos vêm normalizados para somar 100, então a média de cada
    // chave é 100/N (12,5 num elemento, 20 num papel, 33 num alinhamento, 11
    // num reino). Os efeitos do quiz são inteiros de 1 a 4, ou seja, um efeito
    // forte move um elemento em ~⅓ da média — mexe de verdade sem apagar o
    // mapa e o teste. O reino NÃO leva o ×3 do caminho legado: lá os escores
    // eram somas de peso×pontos (números grandes), aqui são shares de ~11, e
    // ×3 faria uma única resposta decidir o bioma sozinha.
    for (const fx of questionEffects) {
      for (const [el, pts] of Object.entries(fx.elements ?? {}) as Array<[ElementId, number]>) {
        addScore(elementScores, elementBreakdown, el, pts * RITUAL_ELEMENT_SCALE[el], answerSource);
      }
      for (const [role, pts] of Object.entries(fx.roles ?? {}) as Array<[RoleId, number]>) {
        addScore(roleScores, roleBreakdown, role, pts, answerSource);
      }
      for (const [al, pts] of Object.entries(fx.alignments ?? {}) as Array<[AlignmentId, number]>) {
        addScore(alignmentScores, alignmentBreakdown, al, pts * RITUAL_ALIGNMENT_SCALE[al], answerSource);
      }
      for (const realm of REALM_ORDER) {
        realmScores[realm] += (fx.realms?.[realm] ?? 0) * RITUAL_REALM_SCALE[realm];
      }
    }
  }

  // ----- Combinação de pesos: leitura + preferências (25%) + descrição (50%) -----
  // Sem preferências e sem descrição → 100% leitura (astros + numerologia + quiz).
  const descText = input.petDescription?.trim() ? normalizeText(input.petDescription) : '';
  const descHits = {
    elements: descText ? countKeywordHits(descText, DESC_KEYWORDS.elements, ELEMENT_ORDER) : null,
    realms: descText ? countKeywordHits(descText, DESC_KEYWORDS.realms, REALM_ORDER) : null,
    alignments: descText ? countKeywordHits(descText, DESC_KEYWORDS.alignments, ALIGNMENT_ORDER) : null,
    roles: descText ? countKeywordHits(descText, DESC_KEYWORDS.roles, ROLE_ORDER) : null,
  };

  function combineAxis<K extends string>(
    base: Record<K, number>,
    order: K[],
    pref: K | undefined,
    hits: Record<K, number> | null,
    arredondar = true,
  ): Record<K, number> {
    const totalBase = order.reduce((s, k) => s + base[k], 0) || 1;
    const totalHits = hits ? order.reduce((s, k) => s + hits[k], 0) : 0;
    const wPref = pref ? 0.25 : 0;
    const wDesc = totalHits > 0 ? 0.5 : 0;
    const wBase = 1 - wPref - wDesc;
    const out = {} as Record<K, number>;
    for (const k of order) {
      let f = wBase * (base[k] / totalBase);
      if (pref && k === pref) f += wPref;
      if (hits && totalHits > 0) f += wDesc * (hits[k] / totalHits);
      out[k] = arredondar ? Math.round(f * 100) : f * 100;
    }
    return out;
  }

  const finalElementScores = combineAxis(elementScores, ELEMENT_ORDER, input.preferences?.element, descHits.elements);
  const finalRoleScores = combineAxis(roleScores, ROLE_ORDER, undefined, descHits.roles);
  const finalAlignmentScores = combineAxis(alignmentScores, ALIGNMENT_ORDER, input.preferences?.alignment, descHits.alignments);
  const finalRealmScores = combineAxis(realmScores, REALM_ORDER, input.preferences?.realm, descHits.realms);

  // Registra as influências extras no breakdown (transparência)
  if (input.preferences?.element) {
    addScore(elementScores, elementBreakdown, input.preferences.element, 0,
      { pt: 'Preferência direta (25%)', en: 'Direct preference (25%)' });
  }
  if (descText) {
    addScore(elementScores, elementBreakdown,
      [...ELEMENT_ORDER].sort((a, b) => (descHits.elements?.[b] ?? 0) - (descHits.elements?.[a] ?? 0))[0], 0,
      { pt: 'Descrição do pet (50%)', en: 'Pet description (50%)' });
  }

  const sortedElements = [...ELEMENT_ORDER].sort((a, b) => finalElementScores[b] - finalElementScores[a]);
  let dominantElement = sortedElements[0];
  // Elemento ÚNICO por padrão; só há um segundo elemento se a pontuação for
  // próxima da do primeiro (≥ 75%).
  let secondaryElement: ElementId | null =
    finalElementScores[sortedElements[1]] >= finalElementScores[sortedElements[0]] * 0.75
      ? sortedElements[1]
      : null;

  // Renascimento (Fase 3, decisão 1): o traço herdado do ciclo anterior. Só
  // preenche o 2º slot quando ele está VAZIO e o elemento herdado não é o
  // dominante — influência leve, registrada no breakdown por transparência.
  const herdado = input.rebirth?.herdado?.elemento;
  if (herdado && ELEMENT_ORDER.includes(herdado) && herdado !== dominantElement && secondaryElement === null) {
    secondaryElement = herdado;
    addScore(elementScores, elementBreakdown, herdado, 0,
      { pt: 'Herança do ciclo anterior', en: 'Inherited from the previous cycle' });
  }

  // Papel e reino decidem pelo escore NÃO arredondado (Fase 1, 28/09/2026):
  // com shares inteiros de ~11 (reino) e ~20 (papel), o empate era comum e
  // caía na ordem fixa de `ROLE_ORDER`/`REALM_ORDER` — viés estrutural sem
  // significado, e o que deixava a calibração por simulação oscilando.
  // Os escores exibidos (`finalRoleScores`/`finalRealmScores`) seguem inteiros.
  const roleExato = combineAxis(roleScores, ROLE_ORDER, undefined, descHits.roles, false);
  const realmExato = combineAxis(realmScores, REALM_ORDER, input.preferences?.realm, descHits.realms, false);
  dominantRole = [...ROLE_ORDER].sort((a, b) => roleExato[b] - roleExato[a])[0];
  let dominantAlignment = [...ALIGNMENT_ORDER].sort((a, b) => finalAlignmentScores[b] - finalAlignmentScores[a])[0];
  let dominantRealm = [...REALM_ORDER].sort((a, b) => realmExato[b] - realmExato[a])[0];

  // ----- Ajustes manuais do usuário (override direto dos vencedores) -----
  if (overrides) {
    dominantElement = overrides.dominantElement ?? dominantElement;
    if (overrides.secondaryElement !== undefined) secondaryElement = overrides.secondaryElement; // pode ser null (único)
    if (secondaryElement === dominantElement) {
      secondaryElement = sortedElements.find(e => e !== dominantElement) ?? null;
    }
    dominantRole = overrides.dominantRole ?? dominantRole;
    dominantAlignment = overrides.dominantAlignment ?? dominantAlignment;
    dominantRealm = overrides.dominantRealm ?? dominantRealm;
  }

  // ----- RNG semeado (parte criativa) -----
  const baseHash = hashString(inputKey);
  const salt = seed ?? Math.floor(Math.random() * 0xffffffff);
  const rng = mulberry32((baseHash ^ salt) >>> 0);

  // ----- Arquétipo: 1 substantivo + 2 adjetivos -----
  const nounPool = [
    ...NOUNS_BY_ELEMENT[dominantElement],
    ...(secondaryElement ? NOUNS_BY_ELEMENT[secondaryElement] : []),
  ];
  const noun = pick(rng, nounPool);
  const adjRole = pick(rng, ADJECTIVES_BY_ROLE[dominantRole]);
  const adjElement = pick(rng, ADJECTIVES_BY_ELEMENT[secondaryElement ?? dominantElement]);
  const archetype: ArchetypeResult = {
    noun: { pt: noun.pt, en: noun.en },
    nounEn: noun.en,
    adjectives: [adjRole, adjElement],
    phrase: {
      pt: `${noun.pt} ${adjRole.pt} e ${adjElement.pt}`,
      en: `${adjRole.en} and ${adjElement.en} ${noun.en}`,
    },
  };

  // ----- Resumo de personalidade (deduzida dos astros + numerologia + quiz;
  // os símbolos ficam SÓ aqui — a criatura não os representa) -----
  const sunTrait = pick(rng, sun.traits);
  const ascTrait = pick(rng, ascendant.traits);
  const chinTrait = chinese.traits[0];
  const vedTrait = vedic.traits[0];
  const personalitySummary: LText = {
    pt: `${ELEMENT_INFO[dominantElement].personality.pt} No fundo é ${sunTrait.pt}, mostra-se ${ascTrait.pt}, carrega a essência de quem é ${chinTrait.pt} e a alma védica de "${vedTrait.pt}". ${ROLE_INFO[dominantRole].profile.pt} Alinhamento ${ALIGNMENT_INFO[dominantAlignment].name.pt.toLowerCase()}: ${ALIGNMENT_INFO[dominantAlignment].profile.pt.toLowerCase()}`,
    en: `${ELEMENT_INFO[dominantElement].personality.en} Deep down ${sunTrait.en}, outwardly ${ascTrait.en}, carrying the essence of someone ${chinTrait.en} and the Vedic soul of "${vedTrait.en}". ${ROLE_INFO[dominantRole].profile.en} ${ALIGNMENT_INFO[dominantAlignment].name.en} alignment: ${ALIGNMENT_INFO[dominantAlignment].profile.en.toLowerCase()}`,
  };

  // ----- Criatura: FAMÍLIA (2 slots) -----
  // Slot 1 dominante + slot 2 (menor impacto, quase sempre a mesma família;
  // raramente 2ª família distinta; mais raro ainda, um OBJETO). Descrição do
  // pet citando um bicho tem prioridade. O horóscopo NUNCA aparece no corpo.
  // Dica de família: a descrição do USUÁRIO manda; sem ela, a inspiração do
  // bestiário guia a escolha de família/subfamília (por menção textual aos
  // substantivos internos — o nome da criatura já foi removido antes de
  // chegar aqui). Só a ESCOLHA de família lê este texto: bio, conceito e
  // prompts continuam saindo dos bancos de palavras próprios.
  const familyHintText = textoNaFase(descText || (input.bestiaryInspiration ? normalizeText(input.bestiaryInspiration.texto) : ''), 'larva');
  /* ⚠️ **O NOME da inspiração passou a ir no prompt em 27/09/2026 (D-B1,
     decisão do dono).** Antes ele era removido de propósito — `pipeline.ts`
     cortava o nome da descrição e havia teste travando a ausência dele nos 11
     prompts. O dono decidiu o contrário, sabendo do risco de direito autoral:
     tenta COM o nome, e se o provedor recusar, a 2ª tentativa vai sem.
     Entra SÓ em `imagePrompt`; `imagePromptFallback` segue limpo. */
  const inspiracaoNome = input.bestiaryInspiration?.nome?.trim() || undefined;
  // Por estágio, prefere a base da LINHAGEM (proximidade de espécie já
  // calculada); sem lineage (caminho legado/`generateOracle` puro), cai no
  // nome único de sempre — nunca quebra quem não passa o campo novo.
  const inspiracaoPorEstagio = input.bestiaryLineageNomes;
  // Metamorfose: inspiração de outra fase sai do prompt (citar um besouro
  // desenharia um besouro antes da hora). `fase` null = criatura não larval.
  const inspiracaoDe = (estagio: CreatureStage['stage'], fase: Fase | null): string | undefined => {
    const daLinhagem = inspiracaoPorEstagio?.[estagio]?.trim();
    const nome = daLinhagem || inspiracaoNome;
    const faseDela = (daLinhagem ? input.bestiaryLineageFases?.[estagio] : faseDoTexto(input.bestiaryInspiration?.texto ?? ''))
      ?? faseDoTexto(nome ?? '');
    return !faseDela || faseDela === fase || (faseDela === 'larva' && fase === null) ? nome : undefined;
  };
  // ⚠️ Achado de 28/09/2026: `familia`/`biologia` chegavam em
  // `bestiaryInspiration` e nunca eram lidos aqui — a taxonomia que
  // `select.ts` já calculou com confiança (bônus de `REALM_TO_FAMILIAS`) era
  // jogada fora na hora de escolher a família visual. Hoje reforça o slot 1
  // quando a descrição do usuário não citou bicho nenhum explicitamente.
  const bestiaryFamilyHint = input.bestiaryInspiration
    ? bestiaryFamilyIds(input.bestiaryInspiration.familia, input.bestiaryInspiration.biologia)
    : null;
  // O mais forte dos 11 elementos exclusivos do class-system (ver
  // `MOTIVO_ELEMENTO_CLASSE`). Só existe no caminho com perfil de alma.
  // Sempre o PÓS-ritual (o que a ficha consome): os offsets de `axes.ts` só equilibram depois dos pontos do ritual.
  const classElements = soul ? applyRitualAnswers(soul.oracle, input.answers).classElements : undefined;
  const motivoId = classElements
    ? Object.keys(MOTIVO_ELEMENTO_CLASSE)
      .sort((a, b) => (classElements[b as keyof typeof classElements] ?? 0) - (classElements[a as keyof typeof classElements] ?? 0))[0]
    : undefined;
  // Tempo (dono, 13/11/2026, REGISTRO §324): UM motivo por criatura, OU ampulheta OU relógio, pelo hash estável da criatura (+ salt do
  // reroll). Vale para o motivo de classe e para TODA forma (pós-passe `umTempo` abaixo troca a outra família e põe a cláusula negativa).
  const sementeTempo = `${inputKey}|${salt}`;
  const motivoTempo = motivoTempoPorSemente(sementeTempo);
  const motivoBruto = motivoId ? MOTIVO_ELEMENTO_CLASSE[motivoId] : undefined;
  const motivo = motivoBruto && motivoId === 'tempo'
    ? { ...motivoBruto, en: `a single small ${MOTIVO_TEMPO_EN[motivoTempo]} motif` }
    : motivoBruto;
  const umTempo = <P extends { imagePrompt: string; imagePromptFallback: string }>(p: P): P => ({
    ...p,
    imagePrompt: umMotivoDeTempo(p.imagePrompt, { preferido: motivoTempo, semente: sementeTempo, forcar: motivoId === 'tempo' }),
    imagePromptFallback: umMotivoDeTempo(p.imagePromptFallback, { preferido: motivoTempo, semente: sementeTempo, forcar: motivoId === 'tempo' }),
  });
  const family = pickFamilies(
    CREATURE_FAMILIES, rng, dominantElement, secondaryElement, dominantRealm,
    descText ? familyHintText : '', bestiaryFamilyHint,
    descText ? '' : familyHintText,
    motivo?.familias ?? [],
  );
  // fusionA/fusionB = substantivos concretos dos dois slots (compat + conceito)
  const fusionA = family.primary.noun;
  const fusionB = family.secondary.noun;
  // Identidade CURTA da criatura (espécie): mono = 1 conceito só (ex.: "Cérberus");
  // híbrido bicho+bicho = composto com hífen (ex.: "octopus-frog"); híbrido
  // bicho+objeto = objeto qualificando o bicho (ex.: "hammer-crab" / "caranguejo
  // de martelo"). Curta de propósito — prompts de sprite curtos funcionam melhor.
  /** Funde dois rótulos sem repetir radical: quando um contém o outro (dois
   *  bichos da mesma família, tipo "urso" + "urso polar"), o composto saía
   *  "urso-urso polar". Fica só o mais específico. */
  const fundir = (a: string, b: string, sep: string): string => {
    const na = a.trim().toLowerCase(); const nb = b.trim().toLowerCase();
    if (na === nb) return a;
    if (nb.includes(na)) return b;
    if (na.includes(nb)) return a;
    return `${a}${sep}${b}`;
  };
  const identity: LText = family.mono
    ? { pt: fusionA.pt, en: fusionA.en }
    : family.secondary.isObject
      ? { pt: fundir(fusionA.pt, fusionB.pt, ' de '), en: fundir(fusionB.en, fusionA.en, '-') }
      : { pt: fundir(fusionA.pt, fusionB.pt, '-'), en: fundir(fusionA.en, fusionB.en, '-') };

  // Prompt de sprite curto: paleta do elemento, acento do tipo, fusão mínima, forma do estágio e poucos traços.
  const alignTrait = pick(rng, ALIGNMENT_TRAIT_WORDS[dominantAlignment]);
  // RNG DEDICADO (decorrelado) ao visual do prompt: design do alinhamento,
  // 2 itens de TYPE_LOOK e motivo de elemento. Não consome `rng`, então nada
  // do resto (nomes, formas, descrições) muda por causa dele.
  const lookRng = mulberry32((hashString(`${inputKey}|visual`) ^ salt) >>> 0);
  const usedLooks = new Set<string>();
  const traco = (pool: string[]): string => {
    const livres = pool.filter(x => !usedLooks.has(x));
    const x = pick(lookRng, livres.length ? livres : pool);
    usedLooks.add(x);
    return x;
  };
  const visualFor = (al: AlignmentId): { design: string; looks: string } => {
    const a = pick(lookRng, TYPE_LOOK[al]);
    const rest = TYPE_LOOK[al].filter(x => x !== a);
    return {
      design: pick(lookRng, ALIGNMENT_DESIGNS[al]),
      looks: `${a}, ${pick(lookRng, rest)}, ${traco(ELEMENT_LOOK[dominantElement])} and ${traco(BIOME_LOOK[dominantRealm])}`,
    };
  };
  // Class system e bestiário (dono, 26/12): 1 traço do elemento de classe dominante, 1 da escola e 1 do grupo da
  // inspiração. Iguais em todas as formas. Sem perfil/ficha/inspiração nada é sorteado.
  const classElement = classElements
    ? (Object.keys(CLASS_ELEMENT_LOOK) as Array<keyof typeof CLASS_ELEMENT_LOOK>)
      .sort((a, b) => (classElements[b] ?? 0) - (classElements[a] ?? 0))[0]
    : undefined;
  const classElementLook = classElement ? pick(lookRng, CLASS_ELEMENT_LOOK[classElement]) : undefined;
  const escola = 'classSchool' in input ? input.classSchool : undefined;
  const escolaLook = escola ? pick(lookRng, CLASS_SCHOOL_LOOK[escola]) : undefined;
  const grupoLooks = BESTIARY_GROUP_LOOK[input.bestiaryInspiration?.familia ?? ''];
  const grupoLook = grupoLooks ? pick(lookRng, grupoLooks) : undefined;
  const speciesFamilyId = CREATURE_FAMILIES.find(f => f.name.en === family.primary.family.en)?.id;
  const speciesKin: KinGroup | undefined = speciesFamilyId ? FAMILY_KIN[speciesFamilyId] : undefined;
  const usedMotifs = new Set<string>();
  // Papel (o que o corpo CRESCE no champion, §5.8) e reino (clima/habitat; no
  // mega, a massa que o corpo carrega, §5.8). Eixos separados, uma cláusula cada.
  const roleGrowth = pick(lookRng, ROLE_METAMORPHS[dominantRole]).en.split(': ')[1] ?? '';
  const realmPool = REALM_MOTIFS[dominantRealm];
  const realmChamp = pick(lookRng, realmPool.motifs);
  const realmPerf = pick(lookRng, realmPool.motifs.filter(x => x.en !== realmChamp.en));
  const realmMass = pick(lookRng, realmPool.mass);
  const palette = pick(rng, ELEMENT_PALETTES[dominantElement]);
  const realmInfo = REALM_INFO[dominantRealm];
  const emblem = pick(rng, REALM_EMBLEMS[dominantRealm]);

  // Nome: radical de elemento(s) OU de reino combinado com sílaba pessoal,
  // em PADRÕES variados. RNG dedicado ao nome (mesmos bits de identidade +
  // salt, stream decorrelacionado do principal): o pipeline entrega uma
  // identidade ~96% única e a máquina de nomes não pode jogar isso fora.
  // Antes: radical + (1ª letra + 1ª vogal do nome) — as sílabas pessoais
  // colapsavam em "ma/ca/jo/pe" e ~11% dos nomes colidiam em N=200. Agora:
  // bancos maiores, TODAS as sílabas CV do nome como candidatas, e 4 padrões
  // de composição (a posição variável da sílaba do elemento é o que separa
  // pares quase-iguais tipo Sylvafa/Sylvofa). Estilo preservado: curto,
  // pronunciável, com sabor de elemento.
  const stemPool = [
    ...ELEMENT_NAME_STEMS[dominantElement],
    ...(secondaryElement ? ELEMENT_NAME_STEMS[secondaryElement] : []),
    ...REALM_NAME_STEMS[dominantRealm],
  ];
  const nameRng = mulberry32((hashString(`${inputKey}|nome`) ^ salt) >>> 0);
  const stem = pick(nameRng, stemPool);
  const nameLetters = normalizeName(input.fullName);
  // Sílabas consoante+vogal extraídas do nome INTEIRO (não só a inicial):
  // "MATEUSSPERANDIO" → ma/te/pe/ra/di… — mais bits da identidade na escolha.
  const cvSyllables: string[] = [];
  for (let i = 0; i + 1 < nameLetters.length; i++) {
    if (!VOWELS.has(nameLetters[i]) && VOWELS.has(nameLetters[i + 1])) {
      cvSyllables.push((nameLetters[i] + nameLetters[i + 1]).toLowerCase());
    }
  }
  const nameSyllable = cvSyllables.length
    ? pick(nameRng, cvSyllables)
    : nameLetters
      ? (nameLetters[0] + (nameLetters.slice(1).match(/[AEIOU]/)?.[0] ?? 'a')).toLowerCase()
      : 'mo';
  const codaAfterPersonal = pick(nameRng, NAME_CODAS_AFTER_CONSONANT);
  const tail = pick(nameRng, NAME_TAILS);
  const patternRoll = nameRng();
  let rawName: string;
  if (patternRoll < 0.4) {
    rawName = stem + nameSyllable; // clássico: Flaredi
  } else if (patternRoll < 0.6) {
    // sílaba pessoal na FRENTE, elemento atrás: Diflare
    rawName = nameSyllable[0].toUpperCase() + nameSyllable.slice(1) + stem.toLowerCase();
  } else if (patternRoll < 0.8) {
    // radical + consoante pessoal + coda: Aquamis, Thornedix. Até a B4 era
    // só radical + coda, sem nada do nome — o padrão que mais colidia (C8).
    rawName = stem + nameSyllable[0] + codaAfterPersonal;
  } else {
    rawName = stem + nameSyllable + tail; // Flaredin, Flaredis
  }
  const baseName = semNomeProibido(rawName.replace(/(.)\1+/g, '$1'));

  // Nome sem sufixo mecânico: um "-mon" fixo em toda criatura, combinado com
  // prefixos de linha (War/Omega/Omni…), soletrava nomes reais do Digimon
  // (WarGreymon, Omegamon/Omnimon) — o mesmo tipo de risco que já tirou os
  // 74 sprites da Bandai daqui (ver "Arte e nomes" no CLAUDE.md). O radical
  // (`baseName`) já é próprio e único; ele é o nome inteiro do rookie.
  const rookieName = baseName;

  const elName = ELEMENT_INFO[dominantElement].name;
  const el2Name = secondaryElement ? ELEMENT_INFO[secondaryElement].name : null;
  const roleName = ROLE_INFO[dominantRole].name;
  const alignName = ALIGNMENT_INFO[dominantAlignment].name;

  const attribute = ALIGNMENT_INFO[dominantAlignment].attribute;
  const elementPhrase = {
    pt: el2Name ? `Elemento ${elName.pt} com traços de ${el2Name.pt}` : `Elemento ${elName.pt} puro`,
    en: el2Name ? `${elName.en} element with ${el2Name.en} traits` : `pure ${elName.en} element`,
  };
  const concept: LText = {
    pt: `Família ${family.primary.family.pt} (${family.primary.subfamily.pt})${family.mono ? '' : family.secondary.isObject ? ` + objeto ${family.secondary.subfamily.pt}` : ` + ${family.secondary.family.pt} (${family.secondary.subfamily.pt})`}, nascida no reino ${realmInfo.name.pt} ${realmInfo.emoji}. ${elementPhrase.pt}, alinhamento ${alignName.pt} (atributo ${attribute.pt}), função ${roleName.pt} — encarnação do arquétipo "${archetype.phrase.pt}". Do rookie partem 3 linhas de evolução (Poder, Harmonia e Benevolência), e os três Megas se fundem no Ultra.`,
    en: `${family.primary.family.en} family (${family.primary.subfamily.en})${family.mono ? '' : family.secondary.isObject ? ` + ${family.secondary.subfamily.en} object` : ` + ${family.secondary.family.en} (${family.secondary.subfamily.en})`}, born in the ${realmInfo.name.en} realm ${realmInfo.emoji}. ${elementPhrase.en}, ${alignName.en} alignment (${attribute.en} attribute), ${roleName.en} role — incarnation of the archetype "${archetype.phrase.en}". From the rookie, 3 evolution lines branch out (Power, Harmony and Benevolence), and the three Megas fuse into the Ultra.`,
  };

  // ----- BLOCOS DO PROMPT -----
  // Cor base (paleta variada do pool, sem "color palette").
  const baseColor = palette.replace(/\s*color palette\s*$/i, '');
  // A 2ª cor do elemento SECUNDÁRIO entra na cor (≈90% dos perfis têm secundário):
  // sem isso a criatura saía de uma paleta só, e a de Luz/amarelo virava monocromática.
  const colorDesc = secondaryElement ? `${baseColor}, ${ELEMENT_SECONDARY_HUE[secondaryElement]}` : baseColor;
  // Classe DEFINITIVA (função × alinhamento × elemento dominante, ver
  // CLASS_MATRIX) + elemento SECUNDÁRIO como adjetivo solto (nunca muda a
  // classe). Escolhidos UMA vez — constantes nos 11 prompts, é a identidade
  // fixa da espécie. A descrição livre do pet SUBSTITUI o bloco (não soma).
  const dominantClass = CLASS_MATRIX[dominantRole][dominantAlignment][dominantElement];
  const secondaryFlavor = secondaryElement ? pick(rng, ELEMENT_FLAVOR_WORDS[secondaryElement]) : null;
  // Prompt de sprite CURTO — lista de traços, não frase longa (testes empíricos:
  // "Tamagotchi style, sem fundo, descrição bem curta" gera sprites melhores
  // que frases tipo "wielding X to Y"). `promptClassFlavor` é o 4º traço,
  // OPCIONAL — só quando o pipeline calculou um arquétipo pleno de verdade
  // (não o fallback genérico "Adept of X"); dá o mesmo detalhe extra que o
  // reveal já tinha antes de virar mais genérico, mas só na imagem.
  const spriteTraitsEn = [identity.en, dominantClass.en, secondaryFlavor?.en, motivo?.en, classElementLook, escolaLook, input.promptClassFlavor, grupoLook]
    .filter(Boolean).join(', ');
  // A bio é o ÚNICO texto descritivo do reveal — o momento mais importante do
  // ritual. Era um fragmento em EN ("angel-seraph, Sky Cleric": minúscula, sem
  // verbo, sem ponto, e o traço secundário sumia) e uma frase truncada em PT
  // ("de traços cintilante", sem concordância nem ponto). Agora é frase de
  // verdade nos dois idiomas, com o traço secundário presente em ambos.
  const upperFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  // "marcado por algo X" evita o problema de concordância: os flavors vêm em
  // formatos diferentes (adjetivo "aquático", locução "de maré-viva") e
  // "de traços cintilante" saía sem plural nem gênero.
  // Companheiro capturado (achado do LOOP 1, ver `companionName` acima):
  // sentença final opcional, do mesmo jeito que `secondaryFlavor` já soma —
  // nunca substitui nada, só acrescenta se existir.
  const companionName = input.companionName?.pt.trim() ? input.companionName : undefined;
  const companionClauseEn = companionName ? ` Bonded with a ${companionName.en.trim()} companion.` : '';
  const companionClausePt = companionName ? ` Vínculo com um companheiro ${companionName.pt.trim()}.` : '';
  const richConceptEn = (secondaryFlavor
    ? `${upperFirst(dominantClass.en)} of the ${identity.en} bloodline, marked by something ${secondaryFlavor.en}.`
    : `${upperFirst(dominantClass.en)} of the ${identity.en} bloodline.`) + companionClauseEn;
  const richConceptPt = (secondaryFlavor
    ? `${upperFirst(dominantClass.pt)} da linhagem ${identity.pt}, marcado por algo ${secondaryFlavor.pt}.`
    : `${upperFirst(dominantClass.pt)} da linhagem ${identity.pt}.`) + companionClausePt;
  const petConceptRaw = input.petDescription?.trim()
    ? input.petDescription.trim().replace(/\s+/g, ' ').slice(0, 200)
    : null;
  const spriteConcept = petConceptRaw ?? spriteTraitsEn;
  // "Qual sua criatura favorita?" — prefixo literal (1-2 palavras) injetado
  // antes do conceito em TODOS os prompts de imagem (não substitui, só soma).
  const favoriteCreature = input.favoriteCreature?.trim()
    ? input.favoriteCreature.trim().replace(/\s+/g, ' ').split(' ').slice(0, 2).join(' ')
    : undefined;
  // Renascimento: a criatura é campo ABERTO e por isso vai entre aspas no
  // prompt — delimitar é o que impede o texto do jogador de ser lido como
  // instrução. Escola e elemento são de catálogo fechado e entram soltos.
  // O traço herdado (Fase 3, decisão 1) é a marca de continuidade — "É ele.
  // Ainda é ele." — e por isso vai em TODAS as formas, nas duas variantes.
  const herdadoEl = input.rebirth?.herdado?.elemento;
  const herancaClause = herdadoEl && ELEMENT_INFO[herdadoEl]
    ? ` Carries a trace of its previous cycle: subtle ${ELEMENT_INFO[herdadoEl].name.en.toLowerCase()} tones in its markings.`
    : '';
  const rebirthClauseDe = (criatura: string) => input.rebirth
    ? `Reborn form: shaped after "${criatura}", `
      + `of the ${input.rebirth.escolaNome} school, `
      + `${input.rebirth.elementoNome} element.` + herancaClause
    : undefined;
  // Metamorfose: larval é a criatura cuja espécie OU texto do jogador cita uma
  // das fases; pedir "borboleta" direto faz nascer a lagarta dela (a regra vence).
  const criaturaRenascida = input.rebirth?.criatura ?? '';
  const textosJogador = [criaturaRenascida, petConceptRaw ?? '', favoriteCreature ?? ''];
  const outrosBichos = CREATURE_FAMILIES.flatMap(f => [f.name, ...f.subs.map(s => s.noun)].flatMap(n => [n.pt, n.en]))
    .filter(n => !faseDoTexto(n));
  // Sem texto do pet, o bicho principal é o 1º slot; o 2º (lobo-centopeia) não conta (dono).
  const larval = (!petConceptRaw && faseDoTexto(fusionA.en) !== null)
    || [petConceptRaw ?? '', ...textosJogador].some(t => ehLarval(t, outrosBichos));
  const linhaPedida = textosJogador.map(linhaImago).find(Boolean);
  const metaRng = mulberry32((hashString(`${inputKey}|metamorfose`) ^ salt) >>> 0);
  const conceitoNa = (estagio: CreatureStage['stage'], fase: Fase | null, linha?: LinhaImago) => {
    const t = (texto: string) => (fase ? textoNaFase(texto, fase, linha) : texto);
    return {
      concept: t(spriteConcept),
      favoriteCreature: favoriteCreature && t(favoriteCreature),
      rebirth: rebirthClauseDe(t(criaturaRenascida)),
      inspiracao: inspiracaoDe(estagio, fase),
    };
  };
  const conceitoRookie = conceitoNa('rookie', larval ? 'larva' : null);
  // Bio: descrição breve e legível da criatura (não some no prompt, é exibida
  // na página/exportação). Se o dono descreveu o pet, essa descrição vale.
  const bio: LText = petConceptRaw
    ? { pt: petConceptRaw, en: petConceptRaw }
    : { pt: richConceptPt, en: richConceptEn };

  const goldTrim = hashString(`${inputKey}|ouro`) % 4 === 0;
  const chroma = chromaFor(colorDesc, '', [dominantElement, ...(secondaryElement ? [secondaryElement] : [])]);
  // Acento verde do Poder tira o fundo verde (o recorte comeria o detalhe).
  const chromaDe = (accent: string) => accent.includes('swamp-green')
    ? chromaFor(colorDesc, `${accent} accents`, [dominantElement, ...(secondaryElement ? [secondaryElement] : [])])
    : chroma;
  const stages: CreatureStage[] = [];

  // COMPORTAMENTO — a metade que faltava na descrição por forma. Reusa sinal
  // REAL já computado (papel + alinhamento dominantes), em vez de inventar
  // texto — as mesmas frases que hoje só apareciam na OraclePage interna
  // (`personalitySummary`), nunca para o jogador. Uma frase só, plana, sem
  // termos de jogo (nada de "alinhamento X" ou pontuação) — pura descrição de
  // COMO ele age, igual em toda a espécie (é o traço nascido junto com ela).
  const behaviorSentence: LText = {
    pt: `${ROLE_INFO[dominantRole].profile.pt} ${ALIGNMENT_INFO[dominantAlignment].profile.pt}`,
    en: `${ROLE_INFO[dominantRole].profile.en} ${ALIGNMENT_INFO[dominantAlignment].profile.en}`,
  };

  // ----- Rookie: forma base ÚNICA (usa o tipo dominante da leitura) -----
  const rookieLevel = pick(rng, ROOKIE_LOOK);
  stages.push({
    stage: 'rookie',
    stageName: STAGE_NAMES.rookie,
    name: rookieName,
    description: {
      pt: `${rookieName} é a forma base: um monstrinho pequeno e simples em que ${family.mono ? `a família ${fusionA.pt}` : `a mistura de ${fusionA.pt} e ${fusionB.pt}`} já aparece, ${alignTrait.pt}. Todas as 3 linhas de evolução partem daqui. ${behaviorSentence.pt}`,
      en: `${rookieName} is the base form: a small, simple little monster where ${family.mono ? `the ${fusionA.en} family` : `the ${fusionA.en}-${fusionB.en} blend`} already shows, ${alignTrait.en}. All 3 evolution lines branch from here. ${behaviorSentence.en}`,
    },
    ...composeSpritePrompts({
      ...conceitoRookie, colorDesc, accent: accentFor(dominantAlignment, colorDesc, dominantElement, goldTrim), chroma: chromaDe(accentFor(dominantAlignment, colorDesc, dominantElement, goldTrim)),
      ...visualFor(dominantAlignment),
      levelBlock: rookieLevel,
    }),
  });

  // ----- BB exclusivo (Onboarding Velado D31): com o Início BB ou o interruptor ligado; não consome o `rng` -----
  const bbPrompts = bbNoNascimento()
    ? composeSpritePrompts({
        ...conceitoRookie, inspiracao: undefined, colorDesc, accent: accentFor(dominantAlignment, colorDesc, dominantElement, goldTrim), chroma: chromaDe(accentFor(dominantAlignment, colorDesc, dominantElement, goldTrim)),
        ...visualFor(dominantAlignment),
        levelBlock: BB_LEVEL_BLOCK,
      })
    : undefined;

  // ----- 3 linhas de evolução: champion → perfeito → mega por TIPO -----
  const usedShapes = new Set<string>();
  const petElements: ElementId[] = [dominantElement, ...(secondaryElement ? [secondaryElement] : [])];
  const megaShapeByBranch = {} as Record<AlignmentId, EvoShape>;
  const faseMegaByBranch = {} as Record<AlignmentId, { fase: Fase | null; linha?: LinhaImago }>;
  const imagoPool = linhaPedida ? IMAGO_SHAPES.filter(s => linhaImago(s.en) === linhaPedida) : IMAGO_SHAPES;

  for (const branch of ALIGNMENT_ORDER) {
    const bInfo = ALIGNMENT_INFO[branch];
    const bTrait = pick(rng, ALIGNMENT_TRAIT_WORDS[branch]);
    const bManifest = pick(rng, ELEMENT_MANIFESTS[secondaryElement ?? dominantElement]);
    const bRegalia = pick(rng, MEGA_REGALIAS[branch]);
    const bAccent = accentFor(branch, colorDesc, dominantElement, goldTrim);
    const [sorteioPupa, sorteioImago] = [metaRng(), metaRng()];
    const virouPupa = larval && sorteioPupa < CHANCE_METAMORFOSE;
    const virouImago = virouPupa && sorteioImago < CHANCE_METAMORFOSE;
    const champShape = pickShape(rng, virouPupa ? PUPA_SHAPES : CHAMPION_SHAPES, branch, petElements, usedShapes, speciesKin);
    const champMotif = pickMotif(lookRng, petElements, usedMotifs, motivoTempo);
    const perfMotif = pickMotif(lookRng, petElements, usedMotifs, motivoTempo);
    const megaMotif = pickMotif(lookRng, petElements, usedMotifs, motivoTempo);
    const perfShape = pickShape(rng, virouImago ? imagoPool : PERFECT_SHAPES, branch, petElements, usedShapes);
    const faseSemPupa: Fase | null = larval ? 'larva' : null; // quem escapa segue larval
    const fasePerf = virouImago ? 'imago' : faseSemPupa;
    const linha = virouImago ? linhaImago(perfShape.en) ?? undefined : undefined;
    faseMegaByBranch[branch] = { fase: fasePerf, linha };
    const megaShape = pickShape(rng, MEGA_SHAPES, branch, petElements, usedShapes);
    megaShapeByBranch[branch] = megaShape;

    const champName = `${pick(rng, CHAMPION_PREFIXES[branch])}${baseName}`;
    const perfName = `${pick(rng, PERFECT_STAGE_PREFIXES[branch])}${baseName}`;
    const megaName = `${pick(rng, MEGA_STAGE_PREFIXES[branch])}${baseName}`;
    const linePt = `linha ${bInfo.name.pt} (${bInfo.attribute.pt})`;
    const lineEn = `${bInfo.name.en} (${bInfo.attribute.en}) line`;

    stages.push({
      stage: 'champion',
      branch,
      stageName: STAGE_NAMES.champion,
      name: champName,
      description: {
        pt: `${champName} — Champion da ${linePt}: ${rookieName} evolui para ${champShape.pt}, ${bTrait.pt}. ${virouPupa ? 'Quieto por fora, mudando por dentro. A mesma alma, guardada na casca.' : 'Maior e mais selvagem, mas com o mesmo rosto e a mesma crista.'} ${behaviorSentence.pt}`,
        en: `${champName} — Champion of the ${lineEn}: ${rookieName} evolves into ${champShape.en}, ${bTrait.en}. ${virouPupa ? 'Still on the outside, changing within. The same soul, held in its shell.' : 'Bigger and wilder, yet with the same face and crest.'} ${behaviorSentence.en}`,
      },
      ...composeSpritePrompts({
        ...conceitoNa('champion', virouPupa ? 'pupa' : faseSemPupa), colorDesc, accent: bAccent, chroma: chromaDe(bAccent), ...visualFor(branch),
        levelBlock: virouPupa
          ? `it has transformed into ${champShape.en}, with ${champMotif.en}. Habitat trait: ${realmChamp.en}. This is the resting pupa stage of its species`
          : `it has evolved into a larger, more defined version of its own species, ${champShape.en}, with ${champMotif.en}. It now shows ${roleGrowth}. Habitat trait: ${realmChamp.en}`,
      }),
    });

    stages.push({
      stage: 'perfeito',
      branch,
      stageName: STAGE_NAMES.perfeito,
      name: perfName,
      description: {
        pt: `${perfName} — Perfeito da ${linePt}: metamorfose completa — vira ${perfShape.pt}. Seu elemento se materializa (${bManifest.pt}) e ${emblem.pt} do ${realmInfo.name.pt} marca o corpo. Mesmo rosto, mesma crista. ${behaviorSentence.pt}`,
        en: `${perfName} — Perfect of the ${lineEn}: full metamorphosis — it becomes ${perfShape.en}. Its element materializes (${bManifest.en}) and ${emblem.en} of the ${realmInfo.name.en} marks its body. Same face, same crest. ${behaviorSentence.en}`,
      },
      ...composeSpritePrompts({
        ...conceitoNa('perfeito', fasePerf, linha), colorDesc, accent: bAccent, chroma: chromaDe(bAccent), ...visualFor(branch),
        levelBlock: `it has transformed into ${perfShape.en}, with ${perfMotif.en}. Habitat trait: ${realmPerf.en}`,
      }),
    });

    stages.push({
      stage: 'mega',
      branch,
      stageName: STAGE_NAMES.mega,
      name: megaName,
      description: {
        pt: `${megaName} — Mega da ${linePt}: a apoteose — ascende como ${megaShape.pt}. ${bRegalia.pt}. O corpo se transmuta parcialmente em ${elName.pt} vivo. ${behaviorSentence.pt}`,
        en: `${megaName} — Mega of the ${lineEn}: the apotheosis — it ascends as ${megaShape.en}. ${upperFirstText(bRegalia.en.split(':')[0])}. Its body partially transmutes into living ${elName.en}. ${behaviorSentence.en}`,
      },
      ...composeSpritePrompts({
        ...conceitoNa('mega', fasePerf, linha), colorDesc, accent: bAccent, chroma: chromaDe(bAccent), ...visualFor(branch),
        levelBlock: `in its final form, it is ${megaShape.en}, with ${megaMotif.en}. It carries ${realmMass.en}`,
      }),
    });
  }

  // ----- Ultra: a fusão dos 3 Megas (o ápice absoluto) -----
  // "Triune" (três-em-um), não "Omni_mon" — o prefixo antigo + o sufixo
  // fixo juntos soletravam demais um fusão bem específica e famosa de outra
  // franquia. Ver nota do `baseName`/`rookieName` acima.
  const ultraName = `Triune${baseName}`;
  stages.push({
    stage: 'ultra',
    stageName: STAGE_NAMES.ultra,
    name: ultraName,
    description: {
      pt: `${ultraName} é o Ultra: a fusão dos três Megas — ${megaShapeByBranch.poder.pt}, ${megaShapeByBranch.harmonia.pt} e ${megaShapeByBranch.benevolencia.pt} — em um único ser transcendente que une a ferocidade do Poder, o equilíbrio da Harmonia e a nobreza da Benevolência. O ápice absoluto do arquétipo "${archetype.phrase.pt}". ${behaviorSentence.pt}`,
      en: `${ultraName} is the Ultra: the fusion of the three Megas — ${megaShapeByBranch.poder.en}, ${megaShapeByBranch.harmonia.en} and ${megaShapeByBranch.benevolencia.en} — into a single transcendent being uniting the ferocity of Power, the balance of Harmony and the nobility of Benevolence. The absolute apex of the archetype "${archetype.phrase.en}". ${behaviorSentence.en}`,
    },
    ...composeSpritePrompts({
      ...conceitoNa('ultra', faseMegaByBranch[dominantAlignment].fase, faseMegaByBranch[dominantAlignment].linha), colorDesc, accent: `${PODER_ACENTO}, cyan and ${accentFor('benevolencia', colorDesc, dominantElement, goldTrim)}`, chroma: chromaDe(PODER_ACENTO), ...visualFor(dominantAlignment),
      levelBlock: `${pick(rng, ULTRA_LOOK)}, the ultra fusion of its three mega forms`,
    }),
  });

  return {
    input,
    seed: salt,
    numerology,
    western: { sun, ascendant },
    chinese,
    vedic,
    // Pontuações FINAIS (leitura + preferências 25% + descrição 50%), 0–100
    elementScores: finalElementScores,
    elementBreakdown,
    dominantElement,
    secondaryElement,
    roleScores: finalRoleScores,
    roleBreakdown,
    dominantRole,
    alignmentScores: finalAlignmentScores,
    alignmentBreakdown,
    dominantAlignment,
    realmScores: finalRealmScores,
    dominantRealm,
    personalitySummary,
    archetype,
    creature: {
      baseName,
      concept,
      bio,
      fusion: { a: { pt: fusionA.pt, en: fusionA.en }, b: { pt: fusionB.pt, en: fusionB.en } },
      family,
      stages: stages.map(umTempo),
      ...(bbPrompts ? { bbPrompts: umTempo(bbPrompts) } : {}),
    },
  };
}


/** Pools cujo texto entra no prompt de imagem — lidos por `vocabulario.test.ts` (≥5 opções, sem termo proibido). */
export const POOLS_DE_PROMPT = {
  ELEMENT_PALETTES, ELEMENT_LOOK, BIOME_LOOK, TYPE_LOOK, ALIGNMENT_DESIGNS, ROLE_METAMORPHS, ELEMENT_MANIFESTS,
  ELEMENT_FLAVOR_WORDS, ROOKIE_LOOK, ULTRA_LOOK, CHAMPION_SHAPES, PERFECT_SHAPES, MEGA_SHAPES, FAMILY_OBJECTS,
};
