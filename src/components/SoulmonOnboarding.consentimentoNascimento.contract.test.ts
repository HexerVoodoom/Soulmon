import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * QA L05-05 (decisão do dono, 21/10/2026): o aceite dizia "não pedimos nem guardamos sua data de
 * nascimento" e o ritual pede a data logo depois. O texto agora diz que PEDIMOS, para quê e onde fica
 * (só no aparelho, como a Política de Privacidade). TERMS_VERSION/PRIVACY_VERSION não mudam.
 * 25/11/2026: o dono tirou o aviso da tela; a prova passou a ser a Política. As versões continuam sem mudar.
 */
describe('texto do consentimento sobre a data de nascimento', () => {
  const src = readFileSync(new URL('./SoulmonOnboarding.tsx', import.meta.url), 'utf8');
  it('não nega mais que pedimos a data (PT e EN)', () => {
    expect(src).not.toContain('Não pedimos nem guardamos sua data de nascimento');
    expect(src).not.toContain("We don't ask for or store your date of birth");
  });
  it('o aceite leva à Política de Privacidade, que diz que a data fica só no aparelho (PT e EN)', () => {
    // 25/11/2026 (pedido do dono): o parágrafo sob a caixa de idade saiu da tela. A declaração segue na Política.
    expect(src).toContain("'/privacidade.html#pt' : '/privacidade.html'");
    const pol = readFileSync(new URL('../../public/privacidade.html', import.meta.url), 'utf8').replace(/\s+/g, ' ');
    expect(pol).toContain("time and place of birth</strong> — are stored <strong>solely in your device's local storage</strong>");
    expect(pol).toContain('data, hora e local de nascimento</strong> — ficam armazenados <strong>somente no armazenamento local do seu aparelho</strong>');
  });
  it('as versões de termos e política não foram mexidas', () => {
    const consent = readFileSync(new URL('../utils/consent.ts', import.meta.url), 'utf8');
    expect(consent).toMatch(/TERMS_VERSION = '2026-10-26'/);
    expect(consent).toMatch(/PRIVACY_VERSION = '2026-12-01'/);
  });
});
