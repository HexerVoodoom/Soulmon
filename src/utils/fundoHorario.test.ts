// @vitest-environment jsdom
import { readdirSync } from 'node:fs';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { PET_BACKGROUNDS } from './backgrounds';
import { cenaDoHorario, cenaEscura, periodoDoDia, turnoDaArte, usePeriodoDoDia, useTurnoDaArte } from './fundoHorario';
import { FUNDO_HORARIO_CORES } from './fundoHorarioCores';
import { cenaDaCaixa } from './backgroundPortrait';
import { aplicarCatalogosNovos } from './catalogosNovos';

const as = (h: number, m = 0) => new Date(2026, 0, 1, h, m);

afterEach(() => { vi.useRealTimers(); });

describe('fundo por horário', () => {
  it('6h–18h é dia; 18h–6h é noite, com as bordas', () => {
    for (const d of [as(6), as(12), as(17, 59)]) expect(turnoDaArte(d)).toBe('dia');
    for (const d of [as(18), as(23), as(0), as(5, 59)]) expect(turnoDaArte(d)).toBe('noite');
  });
  it('o céu sem cenário mantém as faixas dele', () => {
    expect([4, 5, 10, 11, 16, 17, 20, 21].map(h => periodoDoDia(as(h)))).toEqual(['night', 'dawn', 'dawn', 'day', 'day', 'dusk', 'dusk', 'night']);
  });
  it('cenário nascido noturno só troca de dia; nascido de dia, só à noite; alias usa a arte da origem', () => {
    expect(cenaDoHorario('bg-room', 'dia')?.css).toContain('hora-bg-room-dia');
    expect(cenaDoHorario('bg-room', 'noite')).toBe(PET_BACKGROUNDS['bg-room']);
    expect(cenaDoHorario('bg-el-ar', 'noite')?.css).toContain('hora-bg-el-ar-noite');
    expect(cenaDoHorario('bg-el-ar', 'dia')).toBe(PET_BACKGROUNDS['bg-el-ar']);
    expect(cenaDoHorario('bg-sub-2026q4-lago', 'dia')?.css).toContain('hora-bg-lakeside-dia');
    expect(cenaDoHorario('nao-existe', 'dia')).toBeUndefined();
  });
  it('os 4 fundos de presente (catálogo lazy) trocam de dia e voltam ao original à noite', () => {
    aplicarCatalogosNovos();
    for (const id of ['founder-fundo', 'ea-fundo', 'natal-fundo', 'natal-fundo-neve']) {
      expect(cenaDoHorario(id, 'dia')?.css, id).toContain(`hora-${id}-dia`);
      expect(cenaDoHorario(id, 'noite'), id).toBe(PET_BACKGROUNDS[id]);
      expect(PET_BACKGROUNDS[id], id).toBeTruthy();
    }
  });
  it('a cor do chão é a da arte exibida, e toda arte da pasta tem a sua', () => {
    expect(cenaDoHorario('bg-el-luz', 'noite')?.baseColor).toBe(FUNDO_HORARIO_CORES['hora-bg-el-luz-noite']);
    expect(cenaDoHorario('bg-desert', 'dia')?.baseColor).not.toBe(PET_BACKGROUNDS['bg-desert'].baseColor);
    const artes = readdirSync('src/assets/backgrounds/horario').map(f => f.replace(/\.\w+$/, '')).sort();
    expect(Object.keys(FUNDO_HORARIO_CORES).sort()).toEqual(artes); // falhou? node scripts/gen-fundo-horario-cores.mjs
  });
  it('retrato segue a hora e sem variante cai no original', () => {
    expect(cenaDaCaixa('bg-campina', 'dia', 100, 200)?.css).toContain('hora-bg-campina-dia-portrait');
    expect(cenaDaCaixa('bg-campina', 'noite', 100, 200)?.css).toContain('bg-campina-portrait');
    expect(cenaDaCaixa('bg-campina', 'noite', 100, 200)?.css).not.toContain('hora-');
  });
  it('folha do Z: arte de noite é escura, arte de dia clara não', () => {
    expect(cenaEscura('bg-el-luz', 'noite')).toBe(true);
    expect(cenaEscura('bg-night', 'dia')).toBe(false);
    expect(cenaEscura('bg-room', 'dia')).toBe(true);
    expect(cenaEscura('bg-room', 'noite')).toBe(true);
  });
  it('a tela aberta troca na virada: pelo timer e ao voltar para o app', () => {
    vi.useFakeTimers({ now: as(17, 55) });
    const { result } = renderHook(() => ({ turno: useTurnoDaArte(), periodo: usePeriodoDoDia() }));
    expect(result.current).toEqual({ turno: 'dia', periodo: 'dusk' });
    act(() => { vi.advanceTimersByTime(600000); });
    expect(result.current.turno).toBe('noite');
    vi.setSystemTime(new Date(2026, 0, 2, 7, 0));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(result.current).toEqual({ turno: 'dia', periodo: 'dawn' });
  });
});
