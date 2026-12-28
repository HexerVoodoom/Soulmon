import { describe, it, expect } from 'vitest';
import { cenaDaCaixa, portraitUrl } from './backgroundPortrait';
import { PET_BACKGROUNDS } from './backgrounds';

describe('cenaDaCaixa', () => {
  const ids = ['bg-campina', 'bg-cavernas', 'bg-guild-clareira', 'bg-guild-ramagem', 'bg-guild-copa', 'bg-guild-mata', 'bg-guild-bosque-antigo', 'bg-arena-spotlight'];
  it('caixa vertical usa o retrato; horizontal ou sem medida usa a paisagem', () => {
    for (const id of ids) {
      expect(portraitUrl(id), id).toBeTruthy();
      expect(cenaDaCaixa(id, 'noite', 100, 200)?.css).toContain('portrait');
      expect(cenaDaCaixa(id, 'noite', 200, 100)?.css).toBe(PET_BACKGROUNDS[id].css);
      expect(cenaDaCaixa(id, 'noite')?.css).toBe(PET_BACKGROUNDS[id].css);
    }
  });
  it('sem retrato cai na paisagem', () => {
    expect(portraitUrl('bg-forest')).toBeUndefined();
    expect(cenaDaCaixa('bg-forest', 'noite', 100, 200)?.css).toBe(PET_BACKGROUNDS['bg-forest'].css);
  });
});
