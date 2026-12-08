// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { fireEvent, cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { installDomGlobals } from '../test/renderEnv';
import { ElementPotionSheet } from './ElementPotionSheet';
import { potionListFor, needsFlask, canAffordPotion } from '../utils/elementPotion';
import { BASE_ELEMENT_IDS } from '../utils/elementDex';

beforeEach(() => { installDomGlobals(); });
afterEach(() => cleanup());

const base = { open: true, language: 'pt-BR' as const, onBack: () => {} };

describe('ElementPotionSheet: lista completa', () => {
  it('mostra todas as poções (mesmo sem essência) com TEM/PRECISA por ingrediente', () => {
    render(<ElementPotionSheet {...base} essences={{ fogo: 40 }} unlocked={['fogo']} onCraft={() => {}} />);
    const item = document.querySelector('[data-potion-item="fogo"]')!;
    expect(item.getAttribute('data-can-craft')).toBe('false');
    expect(item.querySelector('[data-ing-essence="fogo"]')!.textContent).toContain('40/100');
    expect((item.querySelector('[data-potion-create]') as HTMLButtonElement).disabled).toBe(true);
  });
  it('quem já consegue criar vem primeiro, destacado e com Criar ativo; confirmar chama onCraft', () => {
    const onCraft = vi.fn();
    render(<ElementPotionSheet {...base} essences={{ agua: 100 }} inventory={{ soulflask: 1 }} unlocked={['agua']} onCraft={onCraft} />);
    const first = document.querySelector('[data-potion-item]')!;
    expect(first.getAttribute('data-potion-item')).toBe('agua');
    expect(first.getAttribute('data-can-craft')).toBe('true');
    fireEvent.click(first.querySelector('[data-potion-create]')!);
    // §316c: folha de poção é modal branco, fica com o botão padrão do app (não o CTA do site).
    expect(document.querySelector('[data-potion-confirm]')!.hasAttribute('data-cta-button')).toBe(false);
    expect((document.querySelector('[data-potion-confirm]') as HTMLElement).style.getPropertyValue('--sm2-btn')).toBe('primary');
    fireEvent.click(document.querySelector('[data-potion-confirm]')!);
    expect(onCraft).toHaveBeenCalledWith('agua');
  });
  it('17/11: sem a linha de filtros de status nem painel do Neutro; só os três espaços de elemento', () => {
    render(<ElementPotionSheet {...base} essences={{ agua: 100 }} inventory={{ soulflask: 1 }} unlocked={['agua']} onCraft={() => {}} />);
    expect(document.querySelector('[data-potion-filters]')).toBeNull();
    expect(document.querySelector('[data-filter]')).toBeNull();
    expect(document.querySelector('[data-neutro-potion]')).toBeNull();
  });
  it('08/12 (regra 1): a seção Especial vem POR ÚLTIMO, depois de Base e dos compostos', () => {
    render(<ElementPotionSheet {...base} essences={{ agua: 100 }} inventory={{}} unlocked={['agua', 'neutro']} onCraft={() => {}} />);
    const secoes = [...document.querySelectorAll('[data-acc-section]')].map(e => e.getAttribute('data-acc-section'));
    expect(secoes[0]).toBe('pocao-base');
    expect(secoes[secoes.length - 1]).toBe('pocao-special');
    expect(document.querySelector('[data-acc-section="pocao-special"] [data-potion-item="neutro"]')).not.toBeNull();
    expect(document.querySelector('[data-acc-section="pocao-base"] [data-potion-item="agua"]')).not.toBeNull();
  });
  it('06/12: só a BÁSICA exige frasco; Neutro e composta criam sem ele', () => {
    expect(needsFlask('agua')).toBe(true);
    expect(canAffordPotion({ agua: 100 }, 'agua', {})).toBe(false);
    expect(canAffordPotion({ agua: 100 }, 'agua', { soulflask: 1 })).toBe(true);
    expect(needsFlask('vapor')).toBe(false);
    expect(needsFlask('neutro')).toBe(false);
    const pots = Object.fromEntries(BASE_ELEMENT_IDS.map(id => [`potion:${id}`, 1]));
    expect(canAffordPotion({ neutro: 50 }, 'neutro', pots)).toBe(true);
  });
  it('08/12 (regra 3): básica mostra o frasco no custo; sem frasco, Criar desabilitado e o texto diz o que falta', () => {
    render(<ElementPotionSheet {...base} essences={{ agua: 100 }} inventory={{}} unlocked={['agua']} onCraft={() => {}} />);
    const item = document.querySelector('[data-potion-item="agua"]')!;
    expect(item.querySelector('[data-ing-flask]')!.textContent).toContain('Falta 1 Frasco de Alma');
    expect(item.querySelector('[data-ing-flask]')!.textContent).toContain('0/1');
    expect((item.querySelector('[data-potion-create]') as HTMLButtonElement).disabled).toBe(true);
    expect(document.querySelector('[data-potion-item="vapor"] [data-ing-flask]')).toBeNull();
  });
  it('08/12 (regra 2): linha do Neutro diz 1 poção de cada base, sem a troca por 100 essências', () => {
    render(<ElementPotionSheet {...base} essences={{}} inventory={{}} unlocked={['neutro']} onCraft={() => {}} />);
    const txt = document.querySelector('[data-ing-neutro-bases]')!.textContent!;
    expect(txt).toContain('1 poção de cada elemento base');
    expect(txt).not.toMatch(/100|essências ou/);
  });
  it('composta: lista a poção de cada base e as essências dela', () => {
    const l = potionListFor({ terra: 100, agua: 100, pantano: 50 }, { 'potion:terra': 1, 'potion:agua': 1, soulflask: 1 }, [], ['pantano']).filter(r => r.potions.length > 0);
    expect(l.length).toBeGreaterThan(0);
    expect(l.every(r => r.potions.length >= 2)).toBe(true);
    const p = l.find(r => r.id === 'pantano');
    if (p) { expect(p.essences[0].need).toBe(50); expect(p.canCraft).toBe(true); }
  });
});

describe('ElementPotionSheet: favoritas', () => {
  it('estrela alterna aria-pressed e leva a poção ao topo; persiste', () => {
    try { localStorage.removeItem('soulmon:potionFavorites'); } catch { /* */ }
    render(<ElementPotionSheet {...base} essences={{}} unlocked={['fogo', 'agua']} onCraft={() => {}} />);
    const ids = () => [...document.querySelectorAll('[data-potion-item]')].map(e => e.getAttribute('data-potion-item'));
    const antes = ids();
    const alvo = antes[antes.length - 1]!;
    const btn = () => document.querySelector(`[data-potion-fav="${alvo}"]`) as HTMLButtonElement;
    expect(btn().getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(btn());
    expect(btn().getAttribute('aria-pressed')).toBe('true');
    expect(ids()[0]).toBe(alvo);
    expect(localStorage.getItem('soulmon:potionFavorites')).toContain(alvo);
  });
});
