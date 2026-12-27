import { describe, it, expect } from 'vitest';
import { PET_BACKGROUNDS } from './backgrounds';
import { cenaCss, periodoDoDia, urlDoHorario } from './fundoHorario';
import { sceneCss } from './backgroundPortrait';

const as = (h: number) => periodoDoDia(new Date(2026, 0, 1, h, 0));

describe('fundo por horário', () => {
  it('5h–17h é dia; 17h–5h é noite', () => {
    // bg-room nasceu noturno: só tem a versão de dia
    for (const h of [5, 12, 16]) expect(urlDoHorario('bg-room', as(h))).toContain('hora-bg-room-dia');
    for (const h of [17, 23, 4]) expect(cenaCss('bg-room', as(h))).toBe(PET_BACKGROUNDS['bg-room'].css);
  });
  it('cenário nascido de dia troca à noite; alias usa a arte da origem', () => {
    expect(urlDoHorario('bg-el-ar', 'night')).toContain('hora-bg-el-ar-noite');
    expect(cenaCss('bg-el-ar', 'day')).toBe(PET_BACKGROUNDS['bg-el-ar']?.css);
    expect(urlDoHorario('bg-sub-2026q4-lago', 'day')).toContain('hora-bg-lakeside-dia');
  });
  it('retrato segue a hora e sem variante cai no original', () => {
    expect(sceneCss('bg-campina', 100, 200, 'day')).toContain('hora-bg-campina-dia-portrait');
    expect(sceneCss('bg-campina', 100, 200, 'night')).toContain('bg-campina-portrait');
    expect(sceneCss('bg-campina', 100, 200, 'night')).not.toContain('hora-');
    expect(cenaCss('nao-existe', 'day')).toBeUndefined();
  });
});
