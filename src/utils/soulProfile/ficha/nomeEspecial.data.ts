/** Substantivos dos nomes de especial (só dados). A regra mora em `nomeEspecial.ts`, que os reexporta; separados para sair do JS de entrada (`dados-entrada`, vite.config.ts). */
import type { SpecialFamily } from '../../combate/specials';
import type { TextoPar } from './elementoNome';

export const SUBSTANTIVOS_ESPECIAL: Record<SpecialFamily, TextoPar[]> = {
  direct: [
    { en: 'Fury', pt: 'Fúria' }, { en: 'Avalanche', pt: 'Avalanche' }, { en: 'Devastation', pt: 'Devastação' },
    { en: 'Colossus', pt: 'Colosso' }, { en: 'Cataclysm', pt: 'Cataclismo' }, { en: 'Meteor', pt: 'Meteoro' },
    { en: 'Nova', pt: 'Nova' }, { en: 'Onslaught', pt: 'Investida Total' },
  ],
  dot: [
    { en: 'Erosion', pt: 'Erosão' }, { en: 'Seep', pt: 'Infiltração' }, { en: 'Undertow', pt: 'Correnteza' },
    { en: 'Drizzle', pt: 'Garoa' }, { en: 'Smolder', pt: 'Brasa Lenta' }, { en: 'Corrosion', pt: 'Corrosão' },
    { en: 'Ripple', pt: 'Ondulação' }, { en: 'Lingering', pt: 'Persistência' },
  ],
  heal: [
    { en: 'Solace', pt: 'Alento' }, { en: 'Sanctuary', pt: 'Santuário' }, { en: 'Choir', pt: 'Coral' },
    { en: 'Halo', pt: 'Aurora' }, { en: 'Renewal', pt: 'Renovo' }, { en: 'Bloom', pt: 'Floração' },
    { en: 'Lullaby', pt: 'Cantiga' }, { en: 'Respite', pt: 'Trégua' },
  ],
  shield: [
    { en: 'Bulwark', pt: 'Baluarte' }, { en: 'Aegis', pt: 'Égide' }, { en: 'Bastion', pt: 'Bastião' },
    { en: 'Rampart', pt: 'Muralha' }, { en: 'Citadel', pt: 'Cidadela' }, { en: 'Veil', pt: 'Véu' },
    { en: 'Cocoon', pt: 'Casulo' }, { en: 'Carapace', pt: 'Carapaça' },
  ],
  atkBuff: [
    { en: 'Fervor', pt: 'Fervor' }, { en: 'Zeal', pt: 'Zelo' }, { en: 'Surge', pt: 'Surto' },
    { en: 'Rally', pt: 'Brado' }, { en: 'Mettle', pt: 'Brio' }, { en: 'Ascendance', pt: 'Ascensão' },
    { en: 'Valor', pt: 'Bravura' }, { en: 'Crescendo', pt: 'Crescendo' },
  ],
  defDebuff: [
    { en: 'Eclipse', pt: 'Eclipse' }, { en: 'Requiem', pt: 'Réquiem' }, { en: 'Collapse', pt: 'Colapso' },
    { en: 'Sunder', pt: 'Fissura' }, { en: 'Fracture', pt: 'Fratura' }, { en: 'Sentence', pt: 'Sentença' },
    { en: 'Ruin', pt: 'Ruína' }, { en: 'Breach', pt: 'Brecha' },
  ],
  spdBuff: [
    { en: 'Slipstream', pt: 'Esteira' }, { en: 'Zephyr', pt: 'Zéfiro' }, { en: 'Quickening', pt: 'Aceleração' },
    { en: 'Dash', pt: 'Disparada' }, { en: 'Momentum', pt: 'Embalo' }, { en: 'Swiftness', pt: 'Presteza' },
    { en: 'Rapids', pt: 'Corredeira' }, { en: 'Haste', pt: 'Celeridade' },
  ],
  // Hexsmith H2 (famílias só de Coroa): 8 por família, coerentes com o efeito e disjuntos dos das outras (o teste varre)
  defBuff: [
    { en: 'Temper', pt: 'Têmpera' }, { en: 'Fortitude', pt: 'Fortitude' }, { en: 'Resolve', pt: 'Resolução' },
    { en: 'Steadfast', pt: 'Firmeza' }, { en: 'Hardening', pt: 'Endurecimento' }, { en: 'Ironclad', pt: 'Couraça de Ferro' },
    { en: 'Stoneskin', pt: 'Pele de Pedra' }, { en: 'Unyielding', pt: 'Inflexível' },
  ],
  atkDebuff: [
    { en: 'Wither', pt: 'Definhar' }, { en: 'Languor', pt: 'Langor' }, { en: 'Malaise', pt: 'Mal-estar' },
    { en: 'Sapping', pt: 'Esgotamento' }, { en: 'Fatigue', pt: 'Fadiga' }, { en: 'Dulling', pt: 'Embotamento' },
    { en: 'Dread', pt: 'Pavor' }, { en: 'Slump', pt: 'Abatimento' },
  ],
  spdDebuff: [
    { en: 'Creep', pt: 'Rastejo' }, { en: 'Lag', pt: 'Atraso' }, { en: 'Plod', pt: 'Passo Pesado' },
    { en: 'Mudflat', pt: 'Lodaçal' }, { en: 'Drift', pt: 'Deriva' }, { en: 'Dawdle', pt: 'Demora' },
    { en: 'Snare', pt: 'Armadilha' }, { en: 'Tether', pt: 'Amarra' },
  ],
};

export const SUBSTANTIVOS_EFEITO: Record<'slow' | 'silence', TextoPar[]> = {
  slow: [
    { en: 'Mire', pt: 'Lamaçal' }, { en: 'Drag', pt: 'Arrasto' }, { en: 'Tar', pt: 'Piche' },
    { en: 'Quagmire', pt: 'Atoleiro' }, { en: 'Sludge', pt: 'Lodo' }, { en: 'Stupor', pt: 'Torpor' },
    { en: 'Ebb', pt: 'Vazante' }, { en: 'Shackles', pt: 'Grilhões' },
  ],
  silence: [
    { en: 'Hush', pt: 'Sossego' }, { en: 'Muzzle', pt: 'Mordaça' }, { en: 'Mutism', pt: 'Mutismo' },
    { en: 'Stifle', pt: 'Abafo' }, { en: 'Gag', pt: 'Rolha' }, { en: 'Muffle', pt: 'Surdina' },
    { en: 'Seal', pt: 'Lacre' }, { en: 'Quiet', pt: 'Quietude' },
  ],
};

export const SUBSTANTIVOS_LEGADO: Partial<Record<SpecialFamily, Record<number, TextoPar>>> = {
  heal: { 4: { en: 'Rapture', pt: 'Êxtase' } },
  spdBuff: { 7: { en: 'Flurry', pt: 'Torvelinho' } },
};
