import { describe, it, expect } from 'vitest';
import { HELPLINE_DIRECTORY_URL, HELPLINE_TEL_BR, helplineNumbers, helplineDirectoryLabel, notProfessionalHelp } from './supportLine';

/** Os números de uma tela de crise não podem escorregar: valores travados. */
describe('supportLine — dono único dos números de apoio', () => {
  it('PT: CVV 188; EN: 988 e 116 123', () => {
    expect(helplineNumbers(true)).toContain('188');
    expect(helplineNumbers(false)).toContain('988');
    expect(helplineNumbers(false)).toContain('116 123');
    expect(HELPLINE_TEL_BR).toBe('tel:188');
  });
  it('o diretório internacional cobre os outros países', () => {
    expect(HELPLINE_DIRECTORY_URL).toBe('https://findahelpline.com');
    expect(helplineDirectoryLabel(false)).toBe('Find a helpline');
  });
  it('nunca promete tratamento', () => {
    for (const pt of [true, false]) expect(notProfessionalHelp(pt)).not.toMatch(/trata|cura|treat|cure/i);
  });
});

describe('supportLine ES', () => {
  it('só Chile *4141, España 024, Perú 113 opción 5 e findahelpline', () => {
    const t = helplineNumbers(false, true);
    expect(t).toContain('*4141'); expect(t).toContain('024'); expect(t).toContain('113 opción 5'); expect(t).toContain('findahelpline.com');
    expect(t).not.toMatch(/188|988|116 123/);
    expect(helplineNumbers(true)).toContain('188');
  });
});

describe('supportLine ja/zh/ru', () => {
  it('só os números conferidos em fonte oficial (06/12/2026)', () => {
    expect(helplineNumbers(false, 'ja-JP')).toContain('0120-279-338');
    expect(helplineNumbers(false, 'zh-Hans')).toContain('12356');
    expect(helplineNumbers(false, 'zh-Hant')).toContain('1925');
    expect(helplineNumbers(false, 'ru')).not.toMatch(/\d/);
    for (const l of ['ja-JP', 'zh-Hans', 'zh-Hant', 'ru'] as const) {
      expect(helplineNumbers(true, l)).not.toMatch(/188|988|116 123|024|4141/);
      expect(helplineDirectoryLabel(true, l).length).toBeGreaterThan(2);
      expect(notProfessionalHelp(true, l).length).toBeGreaterThan(2);
    }
    expect(helplineNumbers(true, 'pt-BR')).toContain('188');
    expect(helplineNumbers(false, 'en-US')).toContain('988');
  });
});
