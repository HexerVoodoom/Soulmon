// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { installDomGlobals } from '../../test/renderEnv';
import { BotaoEspecial } from './BotaoEspecial';
import { readFileSync } from 'fs';
import { resolve } from 'path';

beforeEach(() => { installDomGlobals(); });
afterEach(() => cleanup());

describe('BotaoEspecial (botão de compra, 18/11/2026)', () => {
  it('é um botão com a classe própria, rótulo, largura total por padrão e dispara o clique', () => {
    const onClick = vi.fn();
    render(<BotaoEspecial data-x="1" onClick={onClick}>Comprar 3 tickets</BotaoEspecial>);
    const b = screen.getByRole('button', { name: 'Comprar 3 tickets' });
    expect(b.className).toContain('sm2-especial');
    expect(b.getAttribute('type')).toBe('button');
    expect(b.getAttribute('data-especial-width')).toBe('full');
    expect(b.getAttribute('data-x')).toBe('1');
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it('disabled não dispara o clique e marca aria-disabled; width auto', () => {
    const onClick = vi.fn();
    render(<BotaoEspecial width="auto" disabled onClick={onClick}>Comprar convites</BotaoEspecial>);
    const b = screen.getByRole('button', { name: 'Comprar convites' }) as HTMLButtonElement;
    fireEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
    expect(b.disabled).toBe(true);
    expect(b.getAttribute('aria-disabled')).toBe('true');
    expect(b.getAttribute('data-especial-width')).toBe('auto');
  });
  it('CSS: 3 estados com arte própria, alvo >= 44, sem all:unset, movimento reduzido só no bloco canônico', () => {
    const css = readFileSync(resolve(__dirname, '../../index.css'), 'utf8');
    const bloco = /^\.sm2-especial \{[\s\S]*?\n\}/m.exec(css)?.[0] ?? '';
    // A arte mora fora do bloco, escopada à pele de arte (dono, 08/12/2026: a minimal não usa arte em botão).
    const arte = css.split(/\r?\n/).filter(l => l.startsWith('html:not([data-ui="minimal"]) .sm2-especial')).join(' ');
    expect(arte).toContain('btn-especial.webp');
    expect(arte).toContain('btn-especial-press.webp');
    expect(arte).toContain('btn-especial-off.webp');
    expect(bloco).not.toContain('url(');
    expect(bloco).toMatch(/height: 5\d+px/);
    expect(bloco).not.toContain('all: unset');
    expect(bloco).not.toContain('prefers-reduced-motion');
    const canonico = css.slice(css.indexOf('SENTINELA-MOVIMENTO-REDUZIDO-CANONICO'));
    expect(css.indexOf('.sm2-especial { transition: none; }')).toBeGreaterThan(-1);
    expect(css.indexOf('.sm2-especial { transition: none; }')).toBeLessThan(css.indexOf('SENTINELA-MOVIMENTO-REDUZIDO-CANONICO'));
    expect(canonico.length).toBeGreaterThan(0);
  });
  it('variant: dourado por padrão; pve e pvp trocam a arte nos 3 estados (18/11/2026)', () => {
    render(<><BotaoEspecial>A</BotaoEspecial><BotaoEspecial variant="pve">B</BotaoEspecial><BotaoEspecial variant="pvp">C</BotaoEspecial></>);
    expect(screen.getByRole('button', { name: 'A' }).getAttribute('data-especial-variant')).toBe('dourado');
    expect(screen.getByRole('button', { name: 'B' }).getAttribute('data-especial-variant')).toBe('pve');
    expect(screen.getByRole('button', { name: 'C' }).getAttribute('data-especial-variant')).toBe('pvp');
    const css = readFileSync(resolve(__dirname, '../../index.css'), 'utf8');
    for (const v of ['pve', 'pvp']) for (const s of ['', '-press', '-off']) expect(css).toContain(`btn-${v}${s}.webp`);
  });
  it('variant rift e rift-sec: atributo, rótulo e arte nos 3 estados', () => {
    render(<><BotaoEspecial variant="rift">Enter</BotaoEspecial><BotaoEspecial variant="rift-sec">Map</BotaoEspecial></>);
    expect(screen.getByRole('button', { name: 'Enter' }).getAttribute('data-especial-variant')).toBe('rift');
    expect(screen.getByRole('button', { name: 'Map' }).getAttribute('data-especial-variant')).toBe('rift-sec');
    const css = readFileSync(resolve(__dirname, '../../index.css'), 'utf8');
    for (const v of ['rift', 'rift-sec']) for (const s of ['', '-press', '-off']) expect(css).toContain(`btn-${v}${s}.webp`);
  });
});

describe('D-142: "Entrar no Rift" variante D + raio turquesa', () => {
  const css = readFileSync(resolve(__dirname, '../../index.css'), 'utf8');
  it('rótulo escuro, número preto, ícone turquesa; travado cinza legível', () => {
    expect(css).toMatch(/\.sm2-especial\[data-especial-variant="rift"\] \{[^}]*color: #06231F/);
    expect(css).toMatch(/\[data-especial-variant="rift"\] \[data-energy-cost\] \{ color: #000; \}/);
    expect(css).toMatch(/\[data-especial-variant="rift"\] \[data-energy-cost\] img \{ filter: brightness\(0\) invert\(\.5\) sepia\(1\)[^}]*hue-rotate/);
    expect(css).toMatch(/\[data-especial-variant="rift"\]:disabled \[data-energy-cost\] \{ color: inherit; \}/);
    expect(css).toMatch(/\[data-especial-variant="rift"\]:disabled \[data-energy-cost\] img \{ filter: brightness\(0\) invert\(\.58\)/);
    expect(css).not.toMatch(/#8A2F12|#B5503A/);
  });
});
