/**
 * OS 211 ROOKIES (138 + 73 dos elementos novos) DE ELEMENTO COMBINADO — DADOS PUROS (gerado de assets/soulmon/novos-arquivo/manifest.json, 25/10/2026, M10).
 * [número, slug do arquivo, nome, elemento 1, elemento 2]. O elemento de combate do inimigo é o 1º (os golpes vêm da criatura
 * base desse elemento — enemyRoster.ts). A arte é combinados/NNN-slug.png (enemyRosterArt.ts). Só existe a forma rookie.
 */
export const COMBINADOS_DATA: ReadonlyArray<readonly [string, string, string, string, string]> = [
  ['001', 'vapor', 'Marisvus', 'fogo', 'agua'],
  ['002', 'lava', 'Fugaio', 'fogo', 'terra'],
  ['003', 'incendio', 'Ventison', 'fogo', 'ar'],
  ['004', 'plasma', 'Pyrama', 'fogo', 'eletricidade'],
  ['005', 'fogo_feiticeiro', 'Ignigo', 'fogo', 'arcano'],
  ['006', 'fogo_negro', 'Duskasa', 'fogo', 'sombra'],
  ['007', 'chama_solar', 'Saprati', 'fogo', 'luz'],
  ['008', 'fogo_infernal', 'Noxigo', 'fogo', 'vileza'],
  ['009', 'chama_azul', 'Embaha', 'fogo', 'morte'],
  ['010', 'fenix', 'Polaranyn', 'fogo', 'vida'],
  ['011', 'fervor', 'Argilvia', 'fogo', 'vigor'],
  ['012', 'pantano', 'Hydropax', 'agua', 'terra'],
  ['013', 'gelo', 'Undifuo', 'agua', 'ar'],
  ['014', 'agua_viva', 'Sadyna', 'agua', 'eletricidade'],
  ['015', 'mare', 'Marisma', 'agua', 'arcano'],
  ['016', 'abismo', 'Nyktasa', 'agua', 'sombra'],
  ['017', 'prisma', 'Albari', 'agua', 'luz'],
  ['018', 'acido', 'Boscocia', 'agua', 'vileza'],
  ['019', 'veneno', 'Trygafu', 'agua', 'morte'],
  ['020', 'nascente', 'Tesolis', 'agua', 'vida'],
  ['021', 'correnteza', 'Marisza', 'agua', 'vigor'],
  ['022', 'areia', 'Montifu', 'terra', 'ar'],
  ['023', 'magnetismo', 'Neviamix', 'terra', 'eletricidade'],
  ['024', 'cristal', 'Rialba', 'terra', 'arcano'],
  ['025', 'obsidiana', 'Dionyra', 'terra', 'sombra'],
  ['026', 'ouro_vivo', 'Astravel', 'terra', 'luz'],
  ['027', 'solo_profano', 'Morvoseo', 'terra', 'vileza'],
  ['028', 'ossuario', 'Oasisor', 'terra', 'morte'],
  ['029', 'flora', 'Grotafu', 'terra', 'vida'],
  ['030', 'tita', 'Boscoti', 'terra', 'vigor'],
  ['031', 'tempestade', 'Nimbofar', 'ar', 'eletricidade'],
  ['032', 'eter', 'Solarite', 'ar', 'arcano'],
  ['033', 'murmurio', 'Aeromul', 'ar', 'sombra'],
  ['034', 'aurora', 'Frostara', 'ar', 'luz'],
  ['035', 'enxofre', 'Ventixor', 'ar', 'vileza'],
  ['036', 'miasma', 'Mareofar', 'ar', 'morte'],
  ['037', 'alento', 'Abysafel', 'ar', 'vida'],
  ['038', 'impeto', 'Petromu', 'ar', 'vigor'],
  ['039', 'fluxo', 'Solarixor', 'eletricidade', 'arcano'],
  ['040', 'trovao_negro', 'Tromunix', 'eletricidade', 'sombra'],
  ['041', 'fulgor', 'Gozeka', 'eletricidade', 'luz'],
  ['042', 'tormento', 'Dynato', 'eletricidade', 'vileza'],
  ['043', 'galvanismo', 'Moservo', 'eletricidade', 'morte'],
  ['044', 'sinapse', 'Nabromia', 'eletricidade', 'vida'],
  ['045', 'reflexo', 'Petrason', 'eletricidade', 'vigor'],
  ['046', 'ocultismo', 'Mantrasa', 'arcano', 'sombra'],
  ['047', 'runa', 'Fulgosa', 'arcano', 'luz'],
  ['048', 'pacto', 'Fulgofu', 'arcano', 'vileza'],
  ['049', 'alma', 'Nyktamau', 'arcano', 'morte'],
  ['050', 'essencia', 'Astrinel', 'arcano', 'vida'],
  ['051', 'encantamento', 'Teraca', 'arcano', 'vigor'],
  ['052', 'crepusculo', 'Solarire', 'sombra', 'luz'],
  ['053', 'terror', 'Krowsa', 'sombra', 'vileza'],
  ['054', 'espectro', 'Cerape', 'sombra', 'morte'],
  ['055', 'parasita', 'Siduska', 'sombra', 'vida'],
  ['056', 'assassinio', 'Duskasir', 'sombra', 'vigor'],
  ['057', 'heresia', 'Luxafun', 'luz', 'vileza'],
  ['058', 'julgamento', 'Memira', 'luz', 'morte'],
  ['059', 'santidade', 'Mosada', 'luz', 'vida'],
  ['060', 'bravura', 'Orbesor', 'luz', 'vigor'],
  ['061', 'praga', 'Nimbrafel', 'vileza', 'morte'],
  ['062', 'mutacao', 'Floraceo', 'vileza', 'vida'],
  ['063', 'carnificina', 'Nakrow', 'vileza', 'vigor'],
  ['064', 'equilibrio', 'Quvinea', 'morte', 'vida'],
  ['065', 'ceifa', 'Fumonti', 'morte', 'vigor'],
  ['066', 'vitalidade', 'Dekripta', 'vida', 'vigor'],
  ['067', 'forja', 'Polarasix', 'marcial', 'fogo'],
  ['068', 'tempera', 'Zinkatax', 'marcial', 'agua'],
  ['069', 'aco', 'Cupraco', 'marcial', 'terra'],
  ['070', 'esgrima', 'Mechaman', 'marcial', 'ar'],
  ['071', 'aco_voltaico', 'Ferovor', 'marcial', 'eletricidade'],
  ['072', 'arsenal', 'Astrasa', 'marcial', 'arcano'],
  ['073', 'lamina_oculta', 'Ramuta', 'marcial', 'sombra'],
  ['074', 'lamina_radiante', 'Astralas', 'marcial', 'luz'],
  ['075', 'serrilha', 'Ricerni', 'marcial', 'vileza'],
  ['076', 'fio_funebre', 'Dynanon', 'marcial', 'morte'],
  ['077', 'lamina_viva', 'Mifero', 'marcial', 'vida'],
  ['078', 'maestria', 'Dynasax', 'marcial', 'vigor'],
  ['079', 'pira_eterna', 'Embapi', 'tempo', 'fogo'],
  ['080', 'erosao', 'Torenfu', 'tempo', 'agua'],
  ['081', 'fossil', 'Nimbosi', 'tempo', 'terra'],
  ['082', 'aceleracao', 'Sazonda', 'tempo', 'ar'],
  ['083', 'instante', 'Alizetel', 'tempo', 'eletricidade'],
  ['084', 'cronomancia', 'Alizesau', 'tempo', 'arcano'],
  ['085', 'entropia', 'Geodafun', 'tempo', 'sombra'],
  ['086', 'eon', 'Prismasura', 'tempo', 'luz'],
  ['087', 'ruina', 'Runebli', 'tempo', 'vileza'],
  ['088', 'ocaso', 'Sovespra', 'tempo', 'morte'],
  ['089', 'florescer', 'Aerofur', 'tempo', 'vida'],
  ['090', 'frenesi', 'Charkofeo', 'tempo', 'vigor'],
  ['091', 'contratempo', 'Sludgera', 'tempo', 'marcial'],
  ['092', 'estrondo', 'Saforna', 'som', 'fogo'],
  ['093', 'sonar', 'Skyefor', 'som', 'agua'],
  ['094', 'terremoto', 'Sabatia', 'som', 'terra'],
  ['095', 'estampido', 'Nautifu', 'som', 'ar'],
  ['096', 'trovao', 'Zinkaro', 'som', 'eletricidade'],
  ['097', 'cantico', 'Frondefu', 'som', 'arcano'],
  ['098', 'sussurro', 'Tromuro', 'som', 'sombra'],
  ['099', 'harmonia', 'Zekameo', 'som', 'luz'],
  ['100', 'dissonancia', 'Zondafu', 'som', 'vileza'],
  ['101', 'requiem', 'Onyrare', 'som', 'morte'],
  ['102', 'melodia', 'Bromiasa', 'som', 'vida'],
  ['103', 'brado', 'Sirosa', 'som', 'vigor'],
  ['104', 'cadencia', 'Akashaci', 'som', 'marcial'],
  ['105', 'eco', 'Nimbosao', 'som', 'tempo'],
  ['106', 'fornalha_estelar', 'Naorbe', 'gravidade', 'fogo'],
  ['107', 'voragem', 'Salsorax', 'gravidade', 'agua'],
  ['108', 'colapso', 'Ondraceo', 'gravidade', 'terra'],
  ['109', 'vacuo', 'Zephysa', 'gravidade', 'ar'],
  ['110', 'magnetar', 'Zinkasa', 'gravidade', 'eletricidade'],
  ['111', 'singularidade', 'Basalsia', 'gravidade', 'arcano'],
  ['112', 'buraco_negro', 'Vespracyn', 'gravidade', 'sombra'],
  ['113', 'halo_gravitacional', 'Sargil', 'gravidade', 'luz'],
  ['114', 'jugo', 'Terasor', 'gravidade', 'vileza'],
  ['115', 'implosao', 'Basalsa', 'gravidade', 'morte'],
  ['116', 'ancora_vital', 'Tasylva', 'gravidade', 'vida'],
  ['117', 'peso_descomunal', 'Rockofu', 'gravidade', 'vigor'],
  ['118', 'ariete', 'Argilfu', 'gravidade', 'marcial'],
  ['119', 'dilatacao', 'Akashala', 'gravidade', 'tempo'],
  ['120', 'onda_de_choque', 'Graniqur', 'gravidade', 'som'],
  ['121', 'meteoro', 'Alizesa', 'espaco', 'fogo'],
  ['122', 'cometa', 'Futoren', 'espaco', 'agua'],
  ['123', 'asteroide', 'Montide', 'espaco', 'terra'],
  ['124', 'estratosfera', 'Fufrosta', 'espaco', 'ar'],
  ['125', 'pulsar', 'Glacupu', 'espaco', 'eletricidade'],
  ['126', 'portal', 'Fulgopo', 'espaco', 'arcano'],
  ['127', 'vazio', 'Cavravia', 'espaco', 'sombra'],
  ['128', 'constelacao', 'Alizecao', 'espaco', 'luz'],
  ['129', 'devorador', 'Umbrador', 'espaco', 'vileza'],
  ['130', 'nebulosa', 'Vesprasa', 'espaco', 'morte'],
  ['131', 'semente_estelar', 'Tezonda', 'espaco', 'vida'],
  ['132', 'gigante_estelar', 'Aerola', 'espaco', 'vigor'],
  ['133', 'lamina_sideral', 'Siventi', 'espaco', 'marcial'],
  ['134', 'continuum', 'Saondra', 'espaco', 'tempo'],
  ['135', 'silencio_cosmico', 'Zephycis', 'espaco', 'som'],
  ['136', 'dobra', 'Teraror', 'espaco', 'gravidade'],
  ['137', 'planta', 'Krionasar', 'vida', 'terra'],
  ['138', 'industrial', 'Saglacu', 'marcial', 'terra'],
  // 27/10/2026: derivados dos elementos novos (fada, industrial, planta + trios/especiais); 3+ componentes guardam só os 2 primeiros.
  ['139', 'fogo_fatuo', 'Fatuxa', 'fada', 'fogo'],
  ['140', 'orvalho', 'Dewilu', 'fada', 'agua'],
  ['141', 'circulo_feerico', 'Ringofae', 'fada', 'terra'],
  ['142', 'brisa_cintilante', 'Brisilu', 'fada', 'ar'],
  ['143', 'glitter', 'Glimmix', 'fada', 'eletricidade'],
  ['144', 'feerie', 'Feeloka', 'fada', 'arcano'],
  ['145', 'sonho_sombrio', 'Lunambra', 'fada', 'sombra'],
  ['146', 'arco_iris', 'Iriska', 'fada', 'luz'],
  ['147', 'encanto_traicoeiro', 'Thornelle', 'fada', 'vileza'],
  ['148', 'banshee', 'Wailfae', 'fada', 'morte'],
  ['149', 'coracao', 'Corazu', 'fada', 'vida'],
  ['150', 'graca', 'Gracivel', 'fada', 'vigor'],
  ['151', 'lamina_purpurina', 'Purpuri', 'fada', 'marcial'],
  ['152', 'sono_encantado', 'Slumbrel', 'fada', 'tempo'],
  ['153', 'cancao_feerica', 'Harpelu', 'fada', 'som'],
  ['154', 'leveza', 'Plumeli', 'fada', 'gravidade'],
  ['155', 'poeira_estelar', 'Stardusa', 'fada', 'espaco'],
  ['156', 'fornalha', 'Furnavo', 'industrial', 'fogo'],
  ['157', 'hidraulica', 'Pistrel', 'industrial', 'agua'],
  ['158', 'mineracao', 'Pickoro', 'industrial', 'terra'],
  ['159', 'pneumatica', 'Puffero', 'industrial', 'ar'],
  ['160', 'usina', 'Dynamoru', 'industrial', 'eletricidade'],
  ['161', 'artificio', 'Cuprune', 'industrial', 'arcano'],
  ['162', 'fuligem', 'Sootel', 'industrial', 'sombra'],
  ['163', 'holofote', 'Spotlux', 'industrial', 'luz'],
  ['164', 'poluicao', 'Smogula', 'industrial', 'vileza'],
  ['165', 'ferro_velho', 'Scrapaw', 'industrial', 'morte'],
  ['166', 'biomecanica', 'Cyberhart', 'industrial', 'vida'],
  ['167', 'exoesqueleto', 'Exovigo', 'industrial', 'vigor'],
  ['168', 'armaria', 'Anvilar', 'industrial', 'marcial'],
  ['169', 'relojoaria', 'Tickory', 'industrial', 'tempo'],
  ['170', 'britadeira', 'Jackhamu', 'industrial', 'som'],
  ['171', 'prensa', 'Pressavo', 'industrial', 'gravidade'],
  ['172', 'estacao_orbital', 'Orbitexa', 'industrial', 'espaco'],
  ['173', 'brinquedo', 'Windolly', 'industrial', 'fada'],
  ['174', 'queimada', 'Cinderaf', 'planta', 'fogo'],
  ['175', 'mangue', 'Mangrovi', 'planta', 'agua'],
  ['176', 'raiz_profunda', 'Rootoro', 'planta', 'terra'],
  ['177', 'polen', 'Pollenyx', 'planta', 'ar'],
  ['178', 'fotossintese', 'Photola', 'planta', 'eletricidade'],
  ['179', 'druidismo', 'Druidow', 'planta', 'arcano'],
  ['180', 'fungo', 'Sporeko', 'planta', 'sombra'],
  ['181', 'girassol', 'Sunflor', 'planta', 'luz'],
  ['182', 'espinheiro', 'Thornivo', 'planta', 'vileza'],
  ['183', 'murcha', 'Witheru', 'planta', 'morte'],
  ['184', 'seiva', 'Sapiro', 'planta', 'vida'],
  ['185', 'carvalho', 'Oakrum', 'planta', 'vigor'],
  ['186', 'bambu', 'Bambuko', 'planta', 'marcial'],
  ['187', 'estacoes', 'Seasona', 'planta', 'tempo'],
  ['188', 'farfalhar', 'Rustlea', 'planta', 'som'],
  ['189', 'trepadeira', 'Creepvi', 'planta', 'gravidade'],
  ['190', 'arvore_mundo', 'Worldrae', 'planta', 'espaco'],
  ['191', 'jardim_encantado', 'Bloomfae', 'planta', 'fada'],
  ['192', 'estufa', 'Greenhu', 'planta', 'industrial'],
  ['193', 'chama_demoniaca', 'Hellicorn', 'fogo', 'vileza'],
  ['194', 'paradoxo', 'Paradux', 'tempo', 'arcano'],
  ['195', 'big_bang', 'Bangula', 'espaco', 'gravidade'],
  ['196', 'sinfonia', 'Symphonu', 'som', 'luz'],
  ['197', 'furacao', 'Hurrica', 'agua', 'ar'],
  ['198', 'selva', 'Junglex', 'agua', 'terra'],
  ['199', 'abominacao', 'Abomino', 'sombra', 'morte'],
  ['200', 'eclipse', 'Eclipsu', 'luz', 'sombra'],
  ['201', 'reencarnacao', 'Reborna', 'vida', 'morte'],
  ['202', 'sobrecarga', 'Overvolt', 'eletricidade', 'arcano'],
  ['203', 'ascensao', 'Ascendri', 'luz', 'vida'],
  ['204', 'nucleo', 'Coreon', 'fogo', 'terra'],
  ['205', 'pestilencia', 'Pestilo', 'planta', 'morte'],
  ['206', 'maldicao', 'Hexelle', 'fada', 'sombra'],
  ['207', 'cyber', 'Cyberia', 'industrial', 'eletricidade'],
  ['208', 'avatar_de_guerra', 'Warvatar', 'marcial', 'vigor'],
  ['209', 'primordial', 'Primora', 'fogo', 'agua'],
  ['210', 'ciclo', 'Cyclos', 'vida', 'morte'],
  ['211', 'nulo', 'Nullum', 'fogo', 'agua'],
];

/**
 * OS 5 INIMIGOS DA API "À PARTE" (27/10/2026, decisão do dono: poda de 20 para 7 códigos do banco — R10, R14, R12, R19, R42, R35, R26;
 * R35/#752 e R26/#734 nunca estiveram no roster nem têm arte aprovada, então ficaram de fora). Sprites aprovados (nº do banco
 * Higgsfield) que entram como inimigos EXTRAS da masmorra/Fenda. Eles NÃO representam elemento: o prompt original do banco não
 * escreve elemento nenhum, então o `element` abaixo é só o que o combate usa para os golpes e PODE repetir o de outra
 * criatura — nunca entram em contagem "um por elemento" (a distribuição é dos 17 base). [id, estágio, nome, elemento, nº do banco].
 * A arte é `assets/soulmon/inimigos-api/<id>-<estágio>.png` (256², alfa binário, olham para a DIREITA). Golpes = os da criatura
 * base do elemento (como nos combinados).
 */
export const INIMIGOS_API_DATA: ReadonlyArray<readonly [string, 'rookie' | 'champion' | 'ultimate', string, string, number]> = [
  ['cinderkit', 'champion', 'Forgefox', 'fogo', 739], // R12
  ['ashimp', 'rookie', 'Ashimp', 'fogo', 736], // R19
  ['tailhorn', 'rookie', 'Tailhorn', 'terra', 749], // R10
  ['tidewark', 'ultimate', 'Tidewark', 'agua', 746], // R14
  ['gloomhorn', 'champion', 'Gloomhorn', 'sombra', 823], // R42
];

/**
 * AS DUAS CADEIAS DA API (dono, 09/11/2026): selvagens com rookie/champion/ultimate, gerados pelo processo REAL do Oráculo
 * (Higgsfield API, `E:\Soulmon-assets\playstore\duo\*.meta.json`; sprite de Soulmon só via API). Elemento = o PAR derivado do
 * catálogo; golpes = os da criatura base do tema do Oráculo. Arte em `assets/soulmon/inimigos-api/<id>-<estágio>.png` (256², alfa real).
 * [id, elemento (par), componentes, golpes de, nome rookie, nome champion, nome ultimate].
 */
export const INIMIGOS_DUO_DATA: ReadonlyArray<readonly [string, string, readonly [string, string], string, string, string, string]> = [
  ['krowlix', 'praga', ['vileza', 'morte'], 'sombra', 'Krowlix', 'RageKrowlix', 'ChaosKrowlix'],
  ['mantralun', 'arco_iris', ['fada', 'luz'], 'luz', 'Mantralun', 'AegisMantralun', 'LumenMantralun'],
];

/**
 * AS 2 ESPÉCIES DO ELENCO DO ORÁCULO (dono, 10/11/2026): Mareoror e Salsolura (fogo+água, elemento fundido `vapor`), cada uma com a LINHA
 * COMPLETA — rookie + 3 ramos (poder/harmonia/benevolência) × champion/ultimate/mega + ultra. Arte em `assets/soulmon/inimigos-api/`
 * (`<espécie>-rookie`, `<espécie>-<ramo>-<estágio>`, `<espécie>-ultra`; 256², alfa binário). Ultra NÃO entra no roster (só o chefe da Arena usa ultra);
 * a arte fica instalada. Golpes = os da criatura base `fogo`. Ids do roster: `<espécie>` (rookie) e `<espécie><ramo>` (champion/ultimate/mega).
 * [id, elemento (fundido), componentes, golpes de, nome rookie, {ramo: [champion, ultimate, mega]}, nome ultra].
 */
export const ELENCO_ORACULO_DATA: ReadonlyArray<readonly [string, string, readonly [string, string], string, string, Readonly<Record<'poder' | 'harmonia' | 'benevolencia', readonly [string, string, string]>>, string]> = [
  ['mareoror', 'vapor', ['fogo', 'agua'], 'fogo', 'Mareoror', {
    poder: ['FangMareoror', 'ChaosMareoror', 'OmegaMareoror'],
    harmonia: ['SageMareoror', 'AstraMareoror', 'ZenithMareoror'],
    benevolencia: ['SolMareoror', 'ArchMareoror', 'SeraphMareoror'],
  }, 'TriuneMareoror'],
  ['salsolura', 'vapor', ['fogo', 'agua'], 'fogo', 'Salsolura', {
    poder: ['FangSalsolura', 'ChaosSalsolura', 'AbyssSalsolura'],
    harmonia: ['SageSalsolura', 'AstraSalsolura', 'CosmoSalsolura'],
    benevolencia: ['AegisSalsolura', 'ArchSalsolura', 'SeraphSalsolura'],
  }, 'TriuneSalsolura'],
];

/**
 * OS 40 RAMOS EVOLUÍDOS COMO INIMIGOS (dono, 04/11/2026, REGISTRO §220): os 2 ramos de alinhamento que cada uma das 20 criaturas não usa,
 * cada um em champion/ultimate/mega (120 sprites, `assets/soulmon/novos-arquivo/ramos/<elemento>/<ramo>-<estágio>.png`). Elemento e golpes =
 * os da criatura. Nomes GERADOS (raiz da criatura + sufixo fixo por ramo e estágio; PT = EN como `FORMAS_ALTAS`): o dono renomeia aqui, sem
 * migração (a chave do bestiário usa o id `<criatura><ramo>`). [id da criatura, elemento, ramo, nome champion, nome ultimate, nome mega].
 */
export const RAMOS_INIMIGOS_DATA: ReadonlyArray<readonly [string, string, string, string, string, string]> = [
  ['embrit', 'fogo', 'benevolencia', 'Embrellis', 'Embrelyra', 'Embrethiel'],
  ['embrit', 'fogo', 'harmonia', 'Embraris', 'Embralune', 'Embranthos'],
  ['spinvex', 'vileza', 'benevolencia', 'Spinvellis', 'Spinvelyra', 'Spinvethiel'],
  ['spinvex', 'vileza', 'harmonia', 'Spinvaris', 'Spinvalune', 'Spinvanthos'],
  ['ossumi', 'morte', 'benevolencia', 'Ossuellis', 'Ossuelyra', 'Ossuethiel'],
  ['ossumi', 'morte', 'harmonia', 'Ossuaris', 'Ossualune', 'Ossuanthos'],
  ['umbrae', 'sombra', 'benevolencia', 'Umbrellis', 'Umbrelyra', 'Umbrethiel'],
  ['umbrae', 'sombra', 'harmonia', 'Umbraris', 'Umbralune', 'Umbranthos'],
  ['brawnu', 'vigor', 'benevolencia', 'Brawnellis', 'Brawnelyra', 'Brawnethiel'],
  ['brawnu', 'vigor', 'harmonia', 'Brawnaris', 'Brawnalune', 'Brawnanthos'],
  ['kenjo', 'marcial', 'benevolencia', 'Kenvellis', 'Kenvelyra', 'Kenvethiel'],
  ['kenjo', 'marcial', 'harmonia', 'Kenvaris', 'Kenvalune', 'Kenvanthos'],
  ['runix', 'arcano', 'benevolencia', 'Runellis', 'Runelyra', 'Runethiel'],
  ['runix', 'arcano', 'poder', 'Runarok', 'Runaxion', 'Runokhan'],
  ['chronib', 'tempo', 'benevolencia', 'Chronellis', 'Chronelyra', 'Chronethiel'],
  ['chronib', 'tempo', 'poder', 'Chronarok', 'Chronaxion', 'Chronokhan'],
  ['voidlet', 'espaco', 'benevolencia', 'Voidellis', 'Voidelyra', 'Voidethiel'],
  ['voidlet', 'espaco', 'poder', 'Voidarok', 'Voidaxion', 'Voidokhan'],
  ['gravul', 'gravidade', 'benevolencia', 'Gravellis', 'Gravelyra', 'Gravethiel'],
  ['gravul', 'gravidade', 'poder', 'Gravarok', 'Gravaxion', 'Gravokhan'],
  ['vibri', 'som', 'benevolencia', 'Vibrellis', 'Vibrelyra', 'Vibrethiel'],
  ['vibri', 'som', 'poder', 'Vibrarok', 'Vibraxion', 'Vibrokhan'],
  ['voltrix', 'eletricidade', 'benevolencia', 'Voltellis', 'Voltelyra', 'Voltethiel'],
  ['voltrix', 'eletricidade', 'poder', 'Voltarok', 'Voltaxion', 'Voltokhan'],
  ['sprouti', 'vida', 'harmonia', 'Sproutaris', 'Sproutalune', 'Sproutanthos'],
  ['sprouti', 'vida', 'poder', 'Sproutarok', 'Sproutaxion', 'Sproutokhan'],
  ['solion', 'luz', 'harmonia', 'Soliaris', 'Solialune', 'Solianthos'],
  ['solion', 'luz', 'poder', 'Soliarok', 'Soliaxion', 'Soliokhan'],
  ['bubbo', 'agua', 'harmonia', 'Bubbaris', 'Bubbalune', 'Bubbanthos'],
  ['bubbo', 'agua', 'poder', 'Bubbarok', 'Bubbaxion', 'Bubbokhan'],
  ['pebblo', 'terra', 'harmonia', 'Pebblaris', 'Pebblalune', 'Pebblanthos'],
  ['pebblo', 'terra', 'poder', 'Pebblarok', 'Pebblaxion', 'Pebblokhan'],
  ['zephir', 'ar', 'harmonia', 'Zepharis', 'Zephalune', 'Zephanthos'],
  ['zephir', 'ar', 'poder', 'Zepharok', 'Zephaxion', 'Zephokhan'],
  ['glimmi', 'fada', 'harmonia', 'Glimmaris', 'Glimmalune', 'Glimmanthos'],
  ['glimmi', 'fada', 'poder', 'Glimmarok', 'Glimmaxion', 'Glimmokhan'],
  ['smeltu', 'industrial', 'benevolencia', 'Smeltellis', 'Smeltelyra', 'Smeltethiel'],
  ['smeltu', 'industrial', 'harmonia', 'Smeltaris', 'Smeltalune', 'Smeltanthos'],
  ['brotto', 'planta', 'benevolencia', 'Brottellis', 'Brottelyra', 'Brottethiel'],
  ['brotto', 'planta', 'poder', 'Brottarok', 'Brottaxion', 'Brottokhan'],
];

/**
 * FORMAS PARALELAS (09/11/2026, dono): a versão alternativa do Champion e do Ultimate da linha de fogo (lagarto-dragão de crânio e
 * capa) em 5 elementos. `[id, elemento do sprite (id fundido nos combinados), componentes, elemento DOS GOLPES, champion, ultimate]`.
 * Só entram no sorteio quando o elemento é pedido (masmorra temática, Arena de run do elemento): ficam FORA do sorteio comum de estágio,
 * que não muda. Os dois de elemento base (`agua`, `industrial`) são irmãos dos ramos; os 3 combinados dão a Chama Azul, o Brinquedo e a
 * Raiz Profunda um Champion e um Ultimate (antes só tinham rookie). Nomes propostos: o dono pode vetar.
 */
export const PARALELOS_DATA: ReadonlyArray<readonly [string, string, readonly string[], string, string, string]> = [
  ['paragua', 'agua', ['agua'], 'agua', 'Aquarisk', 'Marevorn'],
  ['parindustrial', 'industrial', ['industrial'], 'industrial', 'Rivetisk', 'Ferrovorn'],
  ['parchamaazul', 'chama_azul', ['fogo', 'morte'], 'fogo', 'Cyanolisk', 'Azurvorn'],
  ['parbrinquedo', 'brinquedo', ['industrial', 'fada'], 'industrial', 'Clockolisk', 'Springvorn'],
  ['parraizprofunda', 'raiz_profunda', ['planta', 'terra'], 'planta', 'Rootolisk', 'Rhizovorn'],
];

/**
 * LINHAS COMPLETAS DE UM ROOKIE COMBINADO (dono, 31/12/2026): a do Embaha, a primeira. 3 ramos × champion/ultimate/mega, cada forma com o PRÓPRIO
 * elemento (todos contêm os componentes do rookie) + o nome do Ultra, que só existe como chefe da Arena (`arena.ts`). Arte em
 * `novos-arquivo/combinados-formas/<NNN-slug>-<ramo>-<estágio>.png` e `<NNN-slug>-ultra.png`.
 * [NNN-slug do rookie, id da linha (só letras: a forma é `<id><ramo>`, o Ultra é `<id>`), {ramo: [[nome, elemento] champion, ultimate, mega]}, [nome, elemento] do Ultra].
 */
type FormaDeLinha = readonly [string, string];
export const LINHAS_COMBINADOS_DATA: ReadonlyArray<readonly [string, string, Readonly<Record<'poder' | 'harmonia' | 'benevolencia', readonly [FormaDeLinha, FormaDeLinha, FormaDeLinha]>>, FormaDeLinha]> = [
  ['009-chama_azul', 'embaha', {
    poder: [['Embarok', 'chama_demoniaca'], ['Cranivorn', 'ragnarok'], ['Mortagnar', 'ragnarok']],
    harmonia: [['Pyrelith', 'chama_azul'], ['Pyrelune', 'chama_demoniaca'], ['Sepulume', 'ragnarok']],
    benevolencia: [['Embaward', 'chama_azul'], ['Vigilantern', 'chama_azul'], ['Ossanctor', 'ragnarok']],
  }, ['Trinosseth', 'ragnarok']],
];
