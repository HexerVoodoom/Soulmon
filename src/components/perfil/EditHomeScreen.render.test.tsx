// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen, cleanup } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { afterEach } from 'vitest';
import { EditHomeScreen } from './EditHomeScreen';
import { HOME_SKINS_VISIVEIS } from '../../utils/homeSkin';
import { decorOptionsForSlot } from '../../utils/editHome';
import { PET_BACKGROUNDS } from '../../utils/backgrounds';
import { ALL_SHOP_ITEMS } from '../../utils/shop';

afterEach(cleanup);

const BG = 'bg-room';
const indoorLeft = ALL_SHOP_ITEMS.filter(i => i.kind === 'furniture' && i.slot === 'floor-left' && i.fits === 'indoor').slice(0, 2);
const outdoorLeft = ALL_SHOP_ITEMS.find(i => i.kind === 'furniture' && i.slot === 'floor-left' && i.fits === 'outdoor');
const rightItem = ALL_SHOP_ITEMS.find(i => i.kind === 'furniture' && i.slot === 'floor-right' && i.fits !== 'outdoor');

function setup(over: Record<string, unknown> = {}) {
  const onSave = vi.fn(); const onClose = vi.fn();
  const props = {
    language: 'pt-BR' as const,
    ownedFurniture: [...indoorLeft.map(i => i.id), ...(outdoorLeft ? [outdoorLeft.id] : []), rightItem!.id],
    equippedDecor: { 'floor-left': indoorLeft[0].id } as Record<string, string>,
    equippedBackground: BG, onSave, onClose, ...over,
  };
  render(<EditHomeScreen {...(props as unknown as Parameters<typeof EditHomeScreen>[0])} />);
  return { onSave, onClose };
}
const slot = (id: string) => document.querySelector(`[data-edit-slot="${id}"]`) as HTMLButtonElement;

describe('Editar Home', () => {
  it('cenário de interior oferece espaços; vazio tem ponto, equipado não', () => {
    expect(PET_BACKGROUNDS[BG].setting).toBe('indoor');
    setup();
    expect(slot('floor-left').getAttribute('data-filled')).toBe('true');
    expect(slot('floor-right').getAttribute('data-filled')).toBe('false');
    expect(slot('floor-right').querySelector('[data-edit-dot]')).toBeTruthy();
    // Espaço com peça também leva marcador (e segue tocável).
    expect(slot('floor-left').querySelector('[data-edit-dot]')).toBeTruthy();
  });

  it('todo espaço do cenário leva marcador, com ou sem peça', () => {
    setup();
    for (const id of PET_BACKGROUNDS[BG].slots) {
      expect(slot(id), id).toBeTruthy();
      expect(slot(id).querySelector('[data-edit-dot]'), id).toBeTruthy();
    }
    // Espaço com peça abre a folha de troca.
    fireEvent.click(slot('floor-left'));
    expect(document.querySelector('[data-edit-options]')).toBeTruthy();
  });

  it('peça guardada que o cenário não desenha conta como espaço livre (ponto, não oculto)', () => {
    setup({ equippedDecor: { 'floor-left': outdoorLeft!.id }, ownedFurniture: [outdoorLeft!.id] });
    expect(slot('floor-left').getAttribute('data-filled')).toBe('false');
    expect(slot('floor-left').querySelector('[data-edit-dot]')).toBeTruthy();
  });

  it('só lista o que a pessoa tem E cabe no espaço/cenário', () => {
    const ids = decorOptionsForSlot('floor-left', BG, [...indoorLeft.map(i => i.id), outdoorLeft!.id, rightItem!.id]).map(i => i.id);
    expect(ids.sort()).toEqual(indoorLeft.map(i => i.id).sort());
    setup();
    fireEvent.click(slot('floor-left'));
    expect(document.querySelector('[data-edit-option="empty"]')).toBeTruthy();
    for (const i of indoorLeft) expect(document.querySelector(`[data-edit-option="${i.id}"]`)).toBeTruthy();
    expect(document.querySelector(`[data-edit-option="${rightItem!.id}"]`)).toBeNull();
    if (outdoorLeft) expect(document.querySelector(`[data-edit-option="${outdoorLeft.id}"]`)).toBeNull();
  });

  it('rascunho: nada vai ao estado até Salvar; Salvar entrega o mapa final', () => {
    const { onSave } = setup();
    fireEvent.click(slot('floor-right'));
    fireEvent.click(document.querySelector(`[data-edit-option="${rightItem!.id}"]`)!);
    expect(onSave).not.toHaveBeenCalled();
    expect(slot('floor-right').getAttribute('data-filled')).toBe('true');
    fireEvent.click(document.querySelector('[data-edit-home-save]')!);
    expect(onSave).toHaveBeenCalledWith({ 'floor-left': indoorLeft[0].id, 'floor-right': rightItem!.id }, BG);
  });

  it('Vazio desequipa no rascunho', () => {
    const { onSave } = setup();
    fireEvent.click(slot('floor-left'));
    fireEvent.click(document.querySelector('[data-edit-option="empty"]')!);
    expect(slot('floor-left').getAttribute('data-filled')).toBe('false');
    fireEvent.click(document.querySelector('[data-edit-home-save]')!);
    expect(onSave).toHaveBeenCalledWith({}, BG);
  });

  it('Cancelar descarta: fecha sem salvar', () => {
    const { onSave, onClose } = setup();
    fireEvent.click(slot('floor-left'));
    fireEvent.click(document.querySelector('[data-edit-option="empty"]')!);
    fireEvent.click(document.querySelector('[data-edit-home-cancel]')!);
    expect(onClose).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('Salvar fica desligado sem mudança', () => {
    setup();
    expect((document.querySelector('[data-edit-home-save]') as HTMLButtonElement).disabled).toBe(true);
  });

  it('nada possuído: estado vazio aponta para a loja', () => {
    const onOpenShop = vi.fn();
    setup({ ownedFurniture: [], equippedDecor: {}, onOpenShop });
    fireEvent.click(document.querySelector('[data-edit-home-shop]')!);
    expect(onOpenShop).toHaveBeenCalled();
    expect(screen.getByText(/ainda não tem decoração/)).toBeTruthy();
  });

  it('trocar cenário: lista os que a pessoa tem, é rascunho e Salvar entrega o cenário', () => {
    const other = Object.keys(PET_BACKGROUNDS).find(id => id !== BG && PET_BACKGROUNDS[id].slots.length > 0)!;
    const { onSave } = setup({ ownedBackgrounds: [BG, other, 'bg-nao-existe'] });
    fireEvent.click(document.querySelector('[data-edit-bg-open]')!);
    expect(document.querySelector(`[data-edit-bg-option="${BG}"]`)).toBeTruthy();
    expect(document.querySelector('[data-edit-bg-option="bg-nao-existe"]')).toBeNull();
    fireEvent.click(document.querySelector(`[data-edit-bg-option="${other}"]`)!);
    expect(onSave).not.toHaveBeenCalled();
    expect((document.querySelector('[data-edit-home-save]') as HTMLButtonElement).disabled).toBe(false);
    for (const id of PET_BACKGROUNDS[other].slots) expect(slot(id)).toBeTruthy();
    fireEvent.click(document.querySelector('[data-edit-home-save]')!);
    expect(onSave).toHaveBeenCalledWith({ 'floor-left': indoorLeft[0].id }, other);
  });

  it('trocar cenário e Cancelar descarta', () => {
    const other = Object.keys(PET_BACKGROUNDS).find(id => id !== BG && PET_BACKGROUNDS[id].slots.length > 0)!;
    const { onSave, onClose } = setup({ ownedBackgrounds: [BG, other] });
    fireEvent.click(document.querySelector('[data-edit-bg-open]')!);
    fireEvent.click(document.querySelector(`[data-edit-bg-option="${other}"]`)!);
    fireEvent.click(document.querySelector('[data-edit-home-cancel]')!);
    expect(onClose).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
  it('skin da interface: carrossel só com `homeSkins`; 1º slide é a Rosa; escolhe no rascunho e Salvar entrega o id', () => {
    setup();
    expect(document.querySelector('[data-edit-skins]')).toBeNull();
    cleanup();
    const { onSave } = setup({ homeSkins: { owned: ['padrao', 'rosa', 'minimal'], equipped: null } });
    const slides = [...document.querySelectorAll('[data-skin-slide]')].map(e => e.getAttribute('data-skin-slide'));
    expect(slides[0]).toBe('padrao');
    expect(slides).toHaveLength(HOME_SKINS_VISIVEIS.length); // o carrossel segue o catálogo visível, não um número fixo
    expect(slides).not.toContain('origami'); // reservada para evento: fora do carrossel
    expect(document.querySelector('[data-skin-bloqueada="floresta"]')?.textContent).toBe('lock'); // bloqueada: só imagem e cadeado (a ligatura do ícone), sem texto
    expect(document.querySelector('[data-skin-nome]')?.textContent).toBe('Padrão'); // só o nome, embaixo
    expect(document.querySelector('[data-edit-skin-option="floresta"]')).toBeNull(); // bloqueada não se escolhe
    expect(document.querySelector('[data-skin-em-uso]')).not.toBeNull(); // a Padrão é a escolhida
    fireEvent.click(document.querySelector('[data-edit-skin-option="minimal"]')!);
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(document.querySelector('[data-edit-home-save]')!);
    expect(onSave).toHaveBeenCalledWith(expect.anything(), BG, 'minimal');
  });
  it('carrossel: setas andam e a Padrão salva como null', () => {
    const { onSave } = setup({ homeSkins: { owned: ['padrao', 'rosa', 'minimal'], equipped: 'minimal' } });
    expect(document.querySelector('[data-edit-home-save]')).toHaveProperty('disabled', true); // nada mudou
    fireEvent.click(document.querySelector('[data-skin-seta="prox"]')!);
    expect(document.querySelector('[data-skin-seta="ant"]')).toHaveProperty('disabled', false);
    fireEvent.click(document.querySelector('[data-edit-skin-option="padrao"]')!);
    fireEvent.click(document.querySelector('[data-edit-home-save]')!);
    expect(onSave).toHaveBeenCalledWith(expect.anything(), BG, null);
  });
});
