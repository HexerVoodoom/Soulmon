import { describe, it, expect } from 'vitest';
import { petElementOf } from './starterElements';
import { fighterIdentity } from './fighterIdentity';
import { hexIdentity } from './hexsmith';
import { CORVO_STRIKES } from './corvoPet';

// O corvinho do administrador era NEUTRO (20/10/2026; hoje Dark Dream, abaixo): a ficha e o elemento dominante que sobraram do oráculo
// no save dele não mandam na aura, no perfil nem nas lutas.
const fichaDeFogo = {
  basica: { elementoId: 'fogo', escolaId: 'combate_fisico', tipo: 'basica' },
  especial: { elementoId: 'agua', escolaId: 'combate_fisico', tipo: 'especial' },
  elementoDominante: { id: 'fogo' },
} as never;

describe('corvinho (ex-neutro)', () => {
  it('petElementOf: quem não é corvo segue com o dominante do oráculo', () => {
    expect(petElementOf({ soulmonMeta: { dominantElement: 'fogo' } })).toBe('fogo');
    expect(petElementOf({ soulmonMeta: null })).toBeUndefined();
  });
  it('fighterIdentity: pet comum — o elemento do sprite manda nos golpes (30/10/2026); a ficha decide só a forma', () => {
    const id = fighterIdentity(fichaDeFogo, 'terra');
    expect(id.basico.elemento).toBe('terra');
    expect(id.especial.elemento).toBe('terra');
  });
});

// Dono, 20/12/2026: o corvo de cartola deixa de ser neutro e vira Dark Dream (fada + sombra), com projétil mágico nos dois golpes.
describe('corvinho Dark Dream', () => {
  it('petElementOf: corvo → sonho_sombrio (o dominante do oráculo no save não vale)', () => {
    expect(petElementOf({ soulmonMeta: { creature: 'corvo', dominantElement: 'fogo' } })).toBe('sonho_sombrio');
  });
  it('fighterIdentity + golpes do corvo: elemento nos dois golpes, projétil mágico (à distância, splash) no básico e no especial', () => {
    const hx = { ...CORVO_STRIKES };
    const id = hexIdentity(fighterIdentity(fichaDeFogo, petElementOf({ soulmonMeta: { creature: 'corvo' } })), hx);
    expect([id.basico.elemento, id.especial.elemento]).toEqual(['sonho_sombrio', 'sonho_sombrio']);
    expect([id.basico.forma, id.basico.impacto, id.especial.forma, id.especial.impacto]).toEqual(['ranged', 'concussao', 'ranged', 'concussao']);
  });
});
