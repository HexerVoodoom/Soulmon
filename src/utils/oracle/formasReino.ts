// MOTIVOS DE REINO e CRESCIMENTO POR PAPEL (decisao do dono, 15/10/2026).
// NARRATIVA 6.2/7.2: reino e ONDE (clima/habitat), nunca confundir com
// elemento (DE QUE). Entram do Champion em diante; no Mega vale a regra da
// 5.8 (o corpo carrega cobre, videira, ferragem do reino onde assentou) -
// pool `mass`. `akasha` (7.2.1): sem superficie; so borda que nunca fecha -
// NUNCA memoria, arquivo, biblioteca ou saber. Sem cicatriz, rachadura,
// remendo ou desgaste (5.8). Itens novos entram SEMPRE no fim.
import type { LText, RealmId, RoleId } from '../oracle';

const t = (pt: string, en: string): LText => ({ pt, en });

export const REALM_MOTIFS: Record<RealmId, { motifs: LText[]; mass: LText[] }> = {
  deserto: {
    motifs: [t('areia fina nas dobras do corpo', 'fine sand settled in the folds of its body'), t('cobre exposto, sem videira', 'bare exposed copper without any vine'), t('longos espaços vazios entre duas pequenas fagulhas', 'wide empty gaps between two small sparks'), t('linhas econômicas e lisas', 'economical smooth lines'),
      t('ondulações de duna desenhadas ao longo do dorso', 'dune-like ripples traced along its back'), t('uma pequena flor do deserto aberta na cabeça', 'a small desert flower blooming on its head'), t('uma gola larga que faz sombra atrás da cabeça', 'a wide frill that shades the back of its head')],
    mass: [t('placas de cobre exposto recolhidas do deserto', 'plates of bare copper gathered from the desert'), t('uma cauda longa de cobre polido', 'a long tail of polished copper'),
      t('lajes de arenito recolhidas das dunas', 'slabs of sandstone gathered from the dunes'), t('um longo véu de areia soprada pelo vento', 'a long veil of wind-blown sand'), t('feixes de juncos secos trançados nas costas', 'bundles of dry reeds woven across its back')],
  },
  picos: {
    motifs: [t('estruturas altas e finas', 'tall thin structures'), t('uma fagulha ardendo no alto da cabeça', 'a single spark burning at the very top of its head'), t('silhueta esguia, legível de longe', 'a slender silhouette readable from afar'), t('cristas finas como agulhas', 'needle-thin crests'),
      t('uma juba de fiapos de nuvem ao vento alto', 'a mane of cloud wisps in the high wind'), t('patas firmes feitas para rocha íngreme', 'sure-footed paws made for steep rock'), t('um peito largo para o ar rarefeito da montanha', 'a broad chest for thin mountain air')],
    mass: [t('torres finas de ferragem recolhidas dos picos', 'thin towers of ironwork gathered from the peaks'), t('uma coroa alta de hastes de metal', 'a tall crown of metal rods'),
      t('lajes de rocha fria recolhidas dos cumes', 'slabs of cold rock gathered from the summits'), t('uma capa de nuvem de montanha à deriva', 'a cape of drifting mountain cloud'), t('uma coroa de cristais pontudos das cristas altas', 'a crown of pointed crystals from the high ridges')],
  },
  oceano: {
    motifs: [t('camadas sobrepostas até o escuro', 'overlapping layers deepening into darkness'), t('contornos sem nenhuma borda reta', 'outlines without any straight edge'), t('corpo ondulante de fundo escuro', 'a rippling dark-bottomed body'), t('mantos em véus sobrepostos', 'stacked veil-like mantles'),
      t('manchas luminosas suaves à deriva pelos flancos', 'soft glowing spots drifting along the flanks'), t('um corpo fluido que se move como correnteza', 'a streamlined body that moves like a current'), t('uma gola de nadadeiras que ondulam devagar', 'a frill of slow-swaying fins')],
    mass: [t('camadas de véu pesadas do fundo do mar', 'heavy veil layers from the deep sea'), t('uma saia ampla de camadas escuras', 'a wide skirt of dark layers'),
      t('fitas de alga recolhidas do fundo', 'ribbons of kelp gathered from the deep'), t('um manto de conchas perolizadas do leito do mar', 'a drape of pearly shells from the seabed'), t('uma coroa de coral crescida no fundo aberto', 'a crown of coral grown on the open sea floor')],
  },
  pantano: {
    motifs: [t('videira solta sem tubo por baixo', 'loose vine with no tube beneath it'), t('borra escura escorrendo', 'dark sludge hanging in soft drips'), t('partes meio assentadas, inacabadas', 'half-settled, unfinished-looking parts'), t('musgo mole nos ombros', 'soft moss on the shoulders'),
      t('vitórias-régias flutuando nas costas', 'lily pads floating on its back'), t('juncos e taboas crescendo dos ombros', 'reeds and cattails growing from the shoulders'), t('gotas de orvalho do brejo grudadas no couro', 'droplets of marsh water clinging to its hide')],
    mass: [t('videira pesada recolhida do pântano', 'heavy vine gathered from the swamp'), t('um manto de borra e videira', 'a mantle of sludge and vine'),
      t('um manto de musgo pendente do brejo', 'a mantle of hanging marsh moss'), t('um feixe de taboas e juncos recolhido do pântano', 'a bundle of cattails and reeds gathered from the bog'), t('raízes grossas como cordas arrastando atrás', 'rope-thick roots trailing behind it')],
  },
  floresta: {
    motifs: [t('cobertura vegetal completa sobre o corpo', 'a full plant cover over the whole body'), t('estrutura por baixo apenas adivinhada', 'the structure underneath only guessed at'), t('camada sobre camada de folhas', 'layer upon layer of leaves'), t('galhos que crescem por acréscimo', 'branches grown by slow addition'),
      t('casca texturizada com pequenos brotos nascendo', 'bark-textured skin with small sprouting twigs'), t('um anel de cogumelos em volta dos pés', 'a ring of mushrooms around its feet'), t('um pequeno ninho entre as galhadas', 'a small bird nest between its antlers')],
    mass: [t('cobre inteiro tomado por vegetação da floresta', 'copper wholly overgrown with forest plants'), t('uma carga de ramos e folhas empilhados', 'a load of stacked boughs and leaves'),
      t('uma pesada coroa de ramos como galhada', 'a heavy crown of antler-like boughs'), t('uma capa de samambaias em camadas', 'a cloak of layered ferns'), t('um manto de musgo e hera pendentes', 'a trailing mantle of hanging moss and ivy')],
  },
  cavernas: {
    motifs: [t('uma fagulha como única fonte de luz', 'a single spark as the only light source'), t('brilho que vem de dentro do próprio corpo', 'a glow that comes from within its own body'), t('formas recolhidas, sem nada apontado para fora', 'inward-gathered forms with nothing pointing outward'), t('tons profundos e escuros ao redor da fagulha', 'deep dark tones around the spark'),
      t('cogumelos de caverna que brilham suave nas costas', 'soft glowing cave mushrooms along the back'), t('aglomerados de cristal entre as omoplatas', 'crystal clusters growing between the shoulder blades'), t('bigodes longos que sentem o escuro', 'long whiskers that feel the dark')],
    mass: [t('ferragem escura recolhida das cavernas', 'dark ironwork gathered from the caves'), t('placas pesadas que só brilham por dentro', 'heavy plates that glow only from within'),
      t('aglomerados de cristal recolhidos das paredes', 'clusters of crystal gathered from the cave walls'), t('chifres de pedra lisa como estalactites', 'hanging stalactite-like horns of smooth stone'), t('um xale de fungo luminoso dos salões fundos', 'a shawl of glowing fungus from the deep halls')],
  },
  gelo: {
    motifs: [t('tudo exatamente como assentou, imóvel', 'everything exactly as it settled, perfectly still'), t('superfícies lisas e preservadas', 'smooth preserved surfaces'), t('tons pálidos e translúcidos', 'pale translucent tones'), t('contornos paralisados e nítidos', 'sharp frozen outlines'),
      t('padrões de geada abrindo-se como samambaias no couro', 'frost patterns spreading like ferns over the hide'), t('um pelo grosso e macio polvilhado de neve', 'a thick soft coat dusted with snow'), t('um sopro que flutua como uma pequena nuvem fria', 'breath that drifts as a small cloud of cold mist')],
    mass: [t('placas de gelo parado recolhidas do reino', 'slabs of still ice gathered from the realm'), t('um manto liso de gelo assentado', 'a smooth mantle of settled ice'),
      t('uma cortina de pingentes de gelo', 'a drape of hanging icicles'), t('uma capa pesada de neve compactada', 'a heavy cloak of packed snow'), t('estilhaços de gelo glacial recolhidos do reino', 'shards of clear glacier ice gathered from the realm')],
  },
  campina: {
    motifs: [t('videira baixa junto ao chão', 'low vine close to the ground'), t('postura aberta e acolhedora', 'an open welcoming posture'), t('cores suaves e generosas', 'soft generous colors'), t('pequenos companheiros ao redor, sem destaque', 'small companions around it, none standing out'),
      t('flores silvestres crescendo ao longo do dorso', 'wildflowers growing along its back'), t('um tufo macio de dentes-de-leão coroando a cabeça', 'a soft dandelion tuft crowning its head'), t('patas redondas pousadas de leve no trevo', 'rounded paws resting lightly in the clover')],
    mass: [t('videira baixa e trançada recolhida da campina', 'low braided vine gathered from the meadowland'), t('uma capa simples de grama trançada', 'a plain cape of woven grass'),
      t('uma guirlanda de flores silvestres trançadas', 'a garland of woven wildflowers'), t('feixes de trigo amarrados nas costas', 'sheaves of wheat tied across its back'), t('um cobertor de trevo e grama macia', 'a blanket of clover and soft grass')],
  },
  akasha: {
    motifs: [t('contorno que nunca fecha por completo', 'an outline that never fully closes'), t('corpo meio ausente, translúcido nas bordas', 'a half-absent body, translucent at the edges'), t('sem sombra no chão', 'no shadow cast on the ground'), t('partes que parecem sem superfície', 'parts that seem to have no surface'),
      t('um anel de luz que gira sem tocar o corpo', 'a ring of light circling without touching the body'), t('bordas que se dissolvem em luz de estrelas', 'edges that dissolve into soft starlight'), t('pequenas partículas de luz atravessando o corpo', 'small motes of light drifting through the body')],
    mass: [t('uma borda aberta que nunca se fecha', 'an open edge that never closes'), t('um manto translúcido sem peso', 'a weightless translucent mantle'),
      t('um véu de luz estelar que não pesa nada', 'a drape of starlight that holds no weight'), t('um anel lento de partículas de luz à deriva', 'a slow ring of drifting light motes'), t('um manto de estrelas girando devagar', 'a mantle of slowly turning stars')],
  },
};

/** Crescimento do corpo por PAPEL no Champion (5.8): itens NOVOS, anexados ao
 *  fim de `ROLE_METAMORPHS` em motor.ts. Sem cicatriz nem desgaste. */
export const ROLE_METAMORPHS_EXTRA: Record<RoleId, Array<{ en: string; pt: string }>> = {
  tanque: [
    { en: 'a bastion stalwart: a broad domed carapace, thick pillar-like legs and a wide shielding forearm', pt: 'baluarte firme: carapaça larga em cúpula, pernas grossas como pilares e um antebraço largo de escudo' },
    { en: 'a rampart beast: stacked armored ridges along the spine and a heavy low-slung frame', pt: 'fera-muralha: cristas blindadas empilhadas ao longo da coluna e uma testa baixa e pesada' },
    { en: 'a cliffside guardian: a thick rock-like hide in broad layers, short strong legs and a wide steady back', pt: 'guardião de penhasco: couro espesso como rocha em camadas largas, pernas curtas e fortes e costas largas e firmes' },
    { en: 'a tree-trunk warden: a bark-ringed torso, root-like toes gripping the ground and branching ridges over the shoulders', pt: 'sentinela-tronco: tronco anelado de casca, dedos como raízes agarrando o chão e cristas ramificadas sobre os ombros' },
  ],
  suporte: [
    { en: 'a gentle mender: long soft sleeves, a small glowing pouch and a tail curled like a cradle', pt: 'remendeiro gentil: mangas longas e macias, uma pequena bolsa luminosa e cauda enrolada como berço' },
    { en: 'a bell-bearer: a chiming charm at the throat, and wide sheltering shoulders', pt: 'portador de sino: um amuleto tilintante na garganta, ombros largos que abrigam e cabeça calma baixa' },
    { en: 'a dew carrier: leaf-cupped paws holding clear droplets, a soft rounded belly and a feathery calming tail', pt: 'portador de orvalho: patas em concha de folha segurando gotas claras, barriga macia e redonda e cauda emplumada que acalma' },
    { en: 'a lantern-wing healer: large fluttering wing veils, a faintly glowing abdomen and slender gentle limbs', pt: 'curador asa-lanterna: grandes véus de asa que tremulam, abdômen de brilho suave e membros finos e gentis' },
  ],
  fisico: [
    { en: 'a lunging striker: oversized hind legs, forward-leaning shoulders and sharpened forelimb tips', pt: 'atacante de bote: patas traseiras grandes, ombros inclinados à frente e pontas afiadas nos membros dianteiros' },
    { en: 'a heavy bruiser: a thick neck, broad fists and a barrel chest set in a wide stance', pt: 'brutamontes pesado: pescoço grosso, punhos largos e peito de barril em postura aberta' },
    { en: 'a ridge-backed climber: strong gripping claws, a muscular hooked tail and a low crouching frame', pt: 'escalador de dorso cristado: garras fortes de agarre, cauda musculosa em gancho e corpo baixo e agachado' },
    { en: 'a paw striker: broad padded paws with strong claws, a supple spine and quick springing steps', pt: 'golpeador de patas: patas largas e almofadadas com garras fortes, coluna flexível e passos rápidos e elásticos' },
  ],
  magico: [
    { en: 'a pattern-reader: a crest of fine glowing lines, long slender fingers and a tall poised neck', pt: 'leitor de padrões: crista de linhas finas brilhantes, dedos longos e esguios e pescoço alto e equilibrado' },
    { en: 'a sigil carrier: a floating ring behind the head and slow-drifting marks around the shoulders', pt: 'portador de sigilos: um anel flutuante atrás da cabeça e marcas à deriva ao redor dos ombros' },
    { en: 'a mist weaver: trailing sleeves of soft mist, a delicate antler crest and slow floating motes', pt: 'tecelão de névoa: mangas de névoa suave que se arrastam, crista delicada de galhada e partículas flutuando devagar' },
    { en: 'a bloom channeler: a flower-like crest that glows softly and long petal-like fingers', pt: 'canalizador de flor: crista em forma de flor que brilha suave e dedos longos como pétalas' },
  ],
  alcance: [
    { en: 'a long-sighted skirmisher: a long slim snout or beak, a tall upright frame and a spring-loaded tail', pt: 'escaramuçador de longa vista: focinho ou bico longo e esguio e cauda de mola' },
    { en: 'a lance thrower: a long prehensile arm with a shoulder rest for aiming, standing tall on slim legs', pt: 'lançador de dardos: braço longo e preênsil com apoio no ombro para mirar, de pé sobre pernas esguias' },
    { en: 'a quill launcher: a fan of long loose quills along the back, a narrow aiming snout and steady planted feet', pt: 'lançador de espinhos: um leque de espinhos longos e soltos nas costas, focinho estreito para mirar e pés firmes' },
    { en: 'a long-neck spotter: a tall slender neck, a small alert head and a tail used as a steadying prop', pt: 'vigia de pescoço longo: pescoço alto e esguio, cabeça pequena e alerta e cauda usada como apoio' },
  ],
};
