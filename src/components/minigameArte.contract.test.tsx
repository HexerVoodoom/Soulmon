// @vitest-environment jsdom
/**
 * Dono, 08/12/2026: dentro dos minigames os botões MANTÊM a arte mesmo com a pele minimalista, e o tema é sempre o escuro.
 * Enquanto o jogo está aberto, `useArteNoMinigame` põe o `<html>` em `data-ui="arte"` (a arte é escopada por
 * `html:not([data-ui="minimal"])`) e devolve o valor anterior ao sair.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup } from '@testing-library/react';
import { render } from '../test/renderTx';
import { EntradaCombate } from './loading/EntradaCombate';

import { lerCss } from '../servidores/lerCss';
const css = lerCss(resolve(__dirname, '../index.css'));
/** Seletores das regras de uma linha com a arte do botão primário (`sm2Button`) e do `BotaoEspecial`. */
const seletoresDeArte = css.split(/\r?\n/)
  .filter(l => /btn-especial\.webp'\)|sm2-primary-normal\.webp'\)/.test(l) && l.includes('{') && l.includes(' button') || /^html.*\.sm2-especial \{ border-image: url/.test(l))
  .map(l => l.slice(0, l.indexOf('{')).trim());

afterEach(() => { cleanup(); document.documentElement.removeAttribute('data-ui'); document.body.innerHTML = ''; });

describe('minigame com pele minimalista', () => {
  it('EntradaCombate: com a pele minimal, o botão do jogo pega a arte; ao sair a minimal volta', () => {
    const html = document.documentElement;
    html.dataset.ui = 'minimal';
    const r = render(<EntradaCombate tela="arena" language="pt-BR" carregar={() => Promise.resolve()}><p>jogo</p></EntradaCombate>);
    expect(html.dataset.ui).toBe('arte');
    expect(r.container.querySelector('[data-theme="dark"]')).not.toBeNull();
    const botao = document.createElement('button');
    botao.className = 'sm2-especial';
    botao.setAttribute('style', '--sm2-btn-kind:primary; --sm2-btn-kind: primary'); // casa as duas grafias que o CSS aceita
    document.body.appendChild(botao);
    expect(seletoresDeArte.length).toBeGreaterThanOrEqual(2);
    for (const sel of seletoresDeArte) expect(botao.matches(sel), sel).toBe(true);
    r.unmount();
    expect(html.dataset.ui).toBe('minimal');
    for (const sel of seletoresDeArte) expect(botao.matches(sel), sel).toBe(false);
  });

  it('AreaView: jogo aberto força a arte, e os 3 contêineres de jogo ficam no tema escuro', () => {
    const fonte = readFileSync(resolve(__dirname, 'nav/AreaView.tsx'), 'utf8');
    expect(fonte).toContain('useArteNoMinigame(!!game)');
    const conteineres = fonte.match(/<div [^>]*zIndex: 6000[^>]*>/g) ?? [];
    expect(conteineres.length).toBe(3);
    for (const d of conteineres) expect(d).toContain('data-theme="dark"');
  });
});
