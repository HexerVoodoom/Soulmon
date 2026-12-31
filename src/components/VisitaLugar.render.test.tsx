// @vitest-environment jsdom
/** Além dos Portões: a visita (cena do sonho com o achado do lugar), o passeio de quem já visitou, o convite e a lista. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, cleanup, act } from '@testing-library/react';
import { render } from '../test/renderTx';
import { ConviteLugar, VisitaLugar } from './VisitaLugar';
import { LugaresLista } from './LugaresLista';
import { MissionsSheet } from './nav/MissionsSheet';
import { CROSSINGS_EMPTY } from '../types/travessias';
import { LUGARES } from '../utils/lugares';
import { cenaDoLugar } from '../utils/lugaresArte';

afterEach(() => { cleanup(); vi.useRealTimers(); });
const visita = (posse = {}, onFim = vi.fn(), onEquipar = vi.fn()) => {
  render(<VisitaLugar id="mar-suspenso" posse={posse} petSprite="x.png" language="en-US" onEquipar={onEquipar} onFim={onFim} />);
  return { onFim, onEquipar };
};

describe('VisitaLugar', () => {
  it('todo lugar tem a sua pintura', () => {
    for (const l of LUGARES) expect(cenaDoLugar(l.id), l.id).toContain(`visita-${l.id}`);
  });
  it('1ª visita: título do lugar, achado, Equipar e um fim só; nada de sonho nem de Honra', () => {
    vi.useFakeTimers();
    const { onFim, onEquipar } = visita();
    expect(document.querySelector('[data-scene-title]')?.textContent).toBe('Hanging Sea');
    expect((document.querySelector('[data-scene-track]') as HTMLElement).style.background).toContain('visita-mar-suspenso');
    act(() => { vi.advanceTimersByTime(6100); });
    expect(document.querySelector('[data-dream-label]')?.textContent).toBe('Upward Drop');
    fireEvent.click(document.querySelector('[data-scene-next="found"]')!);
    expect(document.querySelector('[data-visita-fala]')).not.toBeNull();
    expect(document.querySelector('[data-reward-honor]')).toBeNull();
    expect(onFim).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Equip' }));
    act(() => { vi.advanceTimersByTime(1500); });
    expect(onEquipar).toHaveBeenCalledTimes(1);
    expect(onFim).toHaveBeenCalledTimes(1);
  });
  it('quem já tem o achado só passeia: panorama do lugar, sem item', () => {
    const { onFim } = visita({ ownedFurniture: ['furn-jan27-gota'] });
    expect(document.querySelector('[data-dream-scene]')).toBeNull();
    expect(document.querySelector('[data-dream-viewer-art]')?.getAttribute('src')).toContain('visita-mar-suspenso');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onFim).toHaveBeenCalledTimes(1);
  });
});

describe('portas da visita', () => {
  it('convite: visitar ou agora não', () => {
    const onVisitar = vi.fn(), onDepois = vi.fn();
    render(<ConviteLugar id="campina-de-vidro" onVisitar={onVisitar} onDepois={onDepois} />);
    expect(document.body.textContent).toContain('Glass Meadow');
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    fireEvent.click(screen.getByRole('button', { name: 'Visit' }));
    expect([onVisitar.mock.calls.length, onDepois.mock.calls.length]).toEqual([1, 1]);
  });
  it('lista: visitar e voltar lá', () => {
    const onVisitar = vi.fn();
    render(<LugaresLista abertos={LUGARES.slice(0, 2)} visitado={l => l.id === 'mar-suspenso'} onVisitar={onVisitar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Go again: Hanging Sea' }));
    fireEvent.click(screen.getByRole('button', { name: 'Visit: Glass Meadow' }));
    expect(onVisitar.mock.calls).toEqual([['mar-suspenso'], ['campina-de-vidro']]);
  });
  it('Missões: a aba Evento segue de pé depois do Winterveil enquanto houver lugar aberto; sem lugar, some', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2027-06-01T12:00:00Z'));
    const folha = (abertos: typeof LUGARES | []) => (
      <MissionsSheet open initialTab="event" onClose={() => {}} language="en-US" crossings={CROSSINGS_EMPTY} onClaimStroll={() => {}} todayKey="2027-06-01"
        weekly={[]} onClaimWeekly={() => {}} missionProgress={{}} marks={{ daily: null, torneio: null, conquistas: null }} natal={{}}
        lugares={{ abertos, visitado: () => false, onVisitar: () => {} }} />
    );
    render(folha(LUGARES));
    expect(await screen.findByRole('button', { name: 'Visit: Hanging Sea' }, { timeout: 20000 })).toBeTruthy();
    expect(document.querySelector('[data-missions-section="event"]')).toBeNull(); // Winterveil acabou
    cleanup();
    render(folha([]));
    expect(document.querySelector('[role="tab"][data-tab-key="event"]')).toBeNull();
  });
});
