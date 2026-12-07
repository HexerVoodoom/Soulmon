// @vitest-environment jsdom
/**
 * A navegação Home ↔ Mapa → áreas (minimal-ui F1). Substitui o
 * `BottomNav.render.test.tsx`: a barra saiu, e cada guard dela ganhou o
 * equivalente na peça nova —
 *
 * 1. **Teto de destinos** (era "4 destinos + menu"): o Mapa tem EXATAMENTE as
 *    6 áreas decididas pelo dono, e cada tela de topo tem UM link de canto.
 *    A contagem é o que impede a navegação de crescer um item por vez.
 * 2. **Rótulo visível == rótulo acessível**, com par PT/EN completo e real.
 * 3. **Ícone nunca dentro de box**: o link de canto e o menu da Home são
 *    glifo pelado; o ÚNICO anel é o do voltar das áreas (exceção D1).
 * 4. **Um `<h1>` por tela**: o topo da área só vira heading quando a página
 *    de baixo não tem o seu.
 * 5. **O avatar da Home substituiu o sanduíche** (Tarefa C): o que morava no menu foi para as Configurações.
 */
import { describe, it, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderWithCss } from '../../test/renderEnv';
import { MapPage } from './MapPage';
import { CornerLink } from './CornerLink';
import { CORNER_RING_TOP, CORNER_RING_SIDE, CORNER_BOX_TOP } from './cornerAnchor';
import { AreaTopBar } from './AreaTopBar';
import { ProfileAvatarButton } from '../perfil/ProfileAvatarButton';
import { MENU_SHOWS_RITUAL_TOOLS } from '../SettingsPage';
import { AREAS } from '../../navigation';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const mapProps = { bits: 260, emblems: 12, credits: 3 };

describe('MapPage', () => {
  it('teto: exatamente as 7 áreas, na ordem do dono (a Forja, #187, é a 7ª)', () => {
    const { container } = renderWithCss(<MapPage language="en-US" onOpenArea={() => {}} {...mapProps} />);
    const ids = Array.from(container.querySelectorAll('[data-map-area]')).map(b => b.getAttribute('data-map-area'));
    expect(ids).toEqual(['mercado', 'jogos', 'arena', 'exploracao', 'forja', 'laboratorio', 'hall']);
  });

  it('par PT/EN: o rótulo visível É o nome acessível, e os idiomas diferem', () => {
    const nomes = (lang: 'en-US' | 'pt-BR') => {
      const r = renderWithCss(<MapPage language={lang} onOpenArea={() => {}} {...mapProps} />);
      const out = Array.from(r.container.querySelectorAll('[data-map-area]'))
        .map(b => (b.querySelector('[data-map-label]')?.textContent ?? '').trim());
      const ariaOut = Array.from(r.container.querySelectorAll('[data-map-area]'))
        .map(b => b.getAttribute('aria-label'));
      const h1 = r.container.querySelector('h1')?.textContent;
      r.unmount();
      return { out, ariaOut, h1 };
    };
    const en = nomes('en-US');
    const pt = nomes('pt-BR');
    expect(en.h1).toBe('Map');
    expect(pt.h1).toBe('Mapa');
    expect(en.out).toEqual(['Market', 'Games', 'Arena', 'Exploration', 'The Forge', 'Laboratory', 'Citadel']);
    expect(pt.out).toEqual(['Mercado', 'Jogos', 'Arena', 'Exploração', 'A Forja', 'Laboratório', 'Cidadela']);
    // rótulo visível == nome acessível (aria-label do botão)
    expect(en.ariaOut).toEqual(en.out);
    expect(pt.ariaOut).toEqual(pt.out);
  });

  it('tocar num cartão abre a área dele', () => {
    const onOpen = vi.fn();
    const { container } = renderWithCss(<MapPage language="en-US" onOpenArea={onOpen} {...mapProps} />);
    fireEvent.click(container.querySelector('[data-map-area="arena"]')!);
    expect(onOpen).toHaveBeenCalledWith('arena');
  });

  it('as 7 áreas navegam para a rota certa (reusa AREAS de navigation.ts)', () => {
    const onOpen = vi.fn();
    const { container } = renderWithCss(<MapPage language="pt-BR" onOpenArea={onOpen} {...mapProps} />);
    for (const id of AREAS) {
      fireEvent.click(container.querySelector(`[data-map-area="${id}"]`)!);
    }
    expect(onOpen.mock.calls.map(c => c[0])).toEqual([...AREAS]);
  });

  it('barrinha do topo: as 3 moedas com o saldo passado por prop (as pílulas do canto inferior saíram)', () => {
    const { container } = renderWithCss(<MapPage language="en-US" onOpenArea={() => {}} {...mapProps} />);
    const menu = container.querySelector('[data-topbar]')!;
    expect(container.querySelector('[data-map-currencies]')).toBeNull();
    // Só ícone + valor: o nome da moeda vive no rótulo acessível de cada slot.
    expect(menu.textContent).toContain('260');
    expect(menu.textContent).toContain('12');
    expect(menu.textContent).toContain('3');
    const nomes = Array.from(menu.querySelectorAll('[data-info-tip]')).map(b => b.getAttribute('aria-label') ?? '');
    expect(nomes).toHaveLength(4);
    expect(nomes[0]).toContain('Bits');
    expect(nomes[2]).toContain('Honor');
    expect(nomes[3]).toContain('Diamonds');
  });

  it('fundo isométrico real (imagem de cena, não placeholder de ícone)', () => {
    const { container } = renderWithCss(<MapPage language="en-US" onOpenArea={() => {}} {...mapProps} />);
    const bg = container.querySelector('[data-map-page] [data-map-bg]')!;
    expect(bg.getAttribute('aria-hidden')).toBe('true');
    // os distritos vêm pintados no fundo: cada um é só alvo de toque + rótulo, sem sprite por cima
    expect(container.querySelectorAll('[data-map-area]').length).toBe(7);
    expect(container.querySelectorAll('[data-map-area] img').length).toBe(0);
  });
});

describe('CornerLink', () => {
  it('um botão com nome acessível, ícone de arte de 32 (papel nav) e SEM caixa', () => {
    const { container } = renderWithCss(
      <CornerLink icon="mapa" side="right" label="Map" onClick={() => {}} />,
    );
    const btn = container.querySelector('button')!;
    expect(btn.getAttribute('aria-label')).toBe('Map');
    expect(btn.style.background).toBe('transparent');
    expect(btn.style.border === 'none' || btn.style.border === '' || btn.style.borderStyle === 'none').toBe(true);
    // alvo ≥ 44 é do BOTÃO
    expect(parseFloat(btn.style.width)).toBeGreaterThanOrEqual(44);
    expect(parseFloat(btn.style.height)).toBeGreaterThanOrEqual(44);
    // o ícone é a ARTE do squad de arte (pixel art, alfa real), 32 = papel nav,
    // decorativo (o nome é do botão) — e pelado: nenhuma caixa em volta dele
    const img = btn.querySelector('img[data-pixel-icon="mapa"]') as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute('width')).toBe('32');
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('aria-hidden')).toBe('true');
    expect(btn.querySelector('svg')).toBeNull();
  });

  it('L2: sem brilho externo (nenhum filter/drop-shadow/box-shadow), sem virar caixa', () => {
    const r = renderWithCss(<CornerLink icon="home" side="left" label="Home" onClick={() => {}} />);
    const btn = r.container.querySelector('button')!;
    expect(btn.style.filter).toBeFalsy();
    expect(btn.style.boxShadow).toBeFalsy();
    expect(btn.style.background).toBe('transparent');
    expect(btn.style.border === 'none' || btn.style.border === '' || btn.style.borderStyle === 'none').toBe(true);
  });

  it('B2: os dois links moram no TOPO (nunca embaixo), somando a safe-area (Home) — a barrinha do topo é que a dispensa', () => {
    const r = renderWithCss(<CornerLink icon="mapa" side="right" label="Map" onClick={() => {}} />);
    const btn = r.container.querySelector('button')!;
    expect(btn.style.top).toContain('safe-area-inset-top');
    expect(btn.style.top).toContain('--sm2-topbar-push');
    expect(btn.style.bottom).toBe('');
  });

  it('Home no canto ESQUERDO, Mapa no DIREITO', () => {
    const l = renderWithCss(<CornerLink icon="home" side="left" label="Home" onClick={() => {}} />);
    expect(l.container.querySelector('button')!.style.left).not.toBe('');
    l.unmount();
    const r = renderWithCss(<CornerLink icon="mapa" side="right" label="Map" onClick={() => {}} />);
    expect(r.container.querySelector('button')!.style.right).not.toBe('');
  });
});

describe('AreaTopBar', () => {
  it('voltar com nome que diz PARA ONDE, e o anel é traço (exceção D1), sem fundo', () => {
    const onBack = vi.fn();
    const { container } = renderWithCss(
      <AreaTopBar title="Arena" backLabel="Back to map" onBack={onBack} />,
    );
    const back = container.querySelector('[data-area-back]') as HTMLButtonElement;
    expect(back.getAttribute('aria-label')).toBe('Back to map');
    expect(back.style.borderRadius).toBe('50%');
    expect(back.style.background).toBe('transparent');
    // L11-03: o conteúdo que rola sob o voltar fixo fica desfocado (sem preencher o anel)
    expect(back.style.backdropFilter).toContain('blur');
    fireEvent.click(back);
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('14/10/2026: ícone do Mapa SEM círculo (pelado); a casinha VOLTOU a ter o anel (28/10/2026) — ícone pelado, alvo de toque ≥ 44, SEM brilho externo (L2)', () => {
    for (const [icon, side] of [['home', 'left'], ['mapa', 'right']] as const) {
      const r = renderWithCss(<CornerLink icon={icon} side={side} label="X" onClick={() => {}} />);
      const btn = r.container.querySelector('button') as HTMLButtonElement;
      expect(!!r.container.querySelector('[data-corner-ring]')).toBe(icon === 'home');
      expect(btn.style.background).toBe('transparent');
      expect(btn.style.border === '' || btn.style.border === 'none' || btn.style.border.startsWith('medium')).toBe(true);
      expect(parseInt(btn.style.width, 10)).toBeGreaterThanOrEqual(44);
      expect(parseInt(btn.style.height, 10)).toBeGreaterThanOrEqual(44);
      expect(btn.style.filter).toBeFalsy();
      expect(btn.style.boxShadow).toBeFalsy();
      r.unmount();
    }
  });

  it('H9: o voltar fica FIXO na âncora do canto — a mesma do anel da casinha, em qualquer tela', () => {
    const casinha = renderWithCss(<CornerLink icon="home" side="left" label="Home" onClick={() => {}} />);
    const caixa = casinha.container.querySelector('button')!;
    expect(caixa.style.top).toContain('safe-area-inset-top');
    // o jsdom normaliza `calc()`: compara pelo MESMO caminho de normalização
    const norm = (prop: 'top' | 'left', v: string) => { const el = document.createElement('div'); el.style[prop] = v; return el.style[prop]; };
    expect(casinha.container.querySelector('[data-corner-ring]')).not.toBeNull(); // anel de volta na casinha (28/10/2026)
    expect(caixa.style.width).toBe('56px');
    for (const overScene of [true, false]) {
      const r = renderWithCss(<AreaTopBar title="T" backLabel="Voltar" onBack={() => {}} icon={overScene ? 'map' : 'arrow_back'} overScene={overScene} />);
      const back = r.container.querySelector('[data-area-back]') as HTMLButtonElement;
      expect(back.style.position).toBe('fixed');
      expect(back.style.top).toBe(norm('top', CORNER_RING_TOP));
      expect(back.style.left).toBe(norm('left', CORNER_RING_SIDE));
      expect(back.style.width).toBe('44px');
      expect(back.style.height).toBe('44px');
      r.unmount();
    }
    // o anel da casinha = caixa de 56 + 6px de folga → mesmas coordenadas do voltar
    expect(CORNER_RING_TOP).toContain('12px'); // 6 + 6 de folga
    expect(CORNER_RING_TOP).toContain('safe-area-inset-top');
    expect(CORNER_RING_SIDE).toContain('+ 6px');
  });

  it('glifo do voltar: mapa nas ÁREAS, seta por padrão (Pet/Biblioteca/menu da Home)', () => {
    const glyph = (props: Record<string, unknown>) => {
      const r = renderWithCss(<AreaTopBar title="T" backLabel="Voltar ao mapa" onBack={() => {}} {...props} />);
      const svg = r.container.querySelector('[data-area-back]')!.innerHTML;
      r.unmount();
      return svg;
    };
    const seta = glyph({});
    const mapa = glyph({ icon: 'map' });
    expect(seta).not.toBe(mapa);
    // o ícone ILUSTRADO `mapa` (o mesmo do CornerLink da Home, 32px), e a seta não o contém
    expect(mapa).toContain('data-pixel-icon="mapa"');
    expect(mapa).toContain('width="32"');
    expect(mapa).not.toContain('<svg');
    expect(seta).not.toContain('data-pixel-icon');
    expect(seta).toContain('<svg');
    // fiação: só a área troca o glifo e fica sobre a cena
    const app = readFileSync(resolve(__dirname, '../../App.tsx'), 'utf8');
    expect(app).toContain("icon={area ? 'map' : 'arrow_back'}");
    expect(app).toContain('overScene={!!area}');
  });

  it('sobre a cena: tinta clara, scrim, alvo 44px e aria-label do destino', () => {
    const { container } = renderWithCss(
      <AreaTopBar title="Mercado" backLabel="Voltar ao mapa" onBack={() => {}} icon="map" overScene />,
    );
    const back = container.querySelector('[data-area-back]') as HTMLButtonElement;
    expect(back.getAttribute('aria-label')).toBe('Voltar ao mapa');
    expect(back.style.width).toBe('44px');
    expect(back.style.color).toBe('rgb(233, 245, 242)');
    expect(container.querySelector('[data-area-topbar-scrim]')).not.toBeNull();
    expect((container.querySelector('h1') as HTMLElement).style.color).toBe('rgb(233, 245, 242)');
    const sem = renderWithCss(<AreaTopBar title="Pet" backLabel="Voltar ao início" onBack={() => {}} />);
    expect(sem.container.querySelector('[data-area-topbar-scrim]')).toBeNull();
  });

  it('um <h1> por tela: vira heading só quando a página não tem o seu', () => {
    const a = renderWithCss(<AreaTopBar title="Market" backLabel="Back" onBack={() => {}} />);
    expect(a.container.querySelector('h1')?.textContent).toBe('Market');
    a.unmount();
    const b = renderWithCss(<AreaTopBar title="Games" backLabel="Back" onBack={() => {}} ownsHeading={false} />);
    expect(b.container.querySelector('h1')).toBeNull();
    const p = b.container.querySelector('p')!;
    expect(p.textContent).toBe('Games');
    expect(p.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('Botão de avatar da Home (Tarefa C, substitui o sanduíche)', () => {
  it('é UM botão de 44 no fluxo (avatar de 42 sobreposto) com nome acessível PT/EN, sem barras de sanduíche, e abre a ação', () => {
    const onClick = vi.fn();
    const en = renderWithCss(<ProfileAvatarButton language="en-US" seed="s1" onClick={onClick} />);
    const btn = en.container.querySelector('[data-profile-avatar-btn]') as HTMLButtonElement;
    expect(btn.getAttribute('aria-label')).toBe('Settings and profile');
    expect(btn.style.width).toBe('44px');
    expect(btn.style.height).toBe('44px');
    expect(btn.querySelector('[data-profile-avatar-overlay]')).not.toBeNull();
    expect(en.container.querySelector('[data-menu-bars]')).toBeNull();
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledOnce();
    en.unmount();
    const pt = renderWithCss(<ProfileAvatarButton language="pt-BR" seed="s1" onClick={() => {}} />);
    expect(pt.container.querySelector('[data-profile-avatar-btn]')!.getAttribute('aria-label')).toBe('Configurações e perfil');
  });

  it('Oráculo e "Refazer o ritual" seguem ocultos (G1) — a flag mora nas Configurações', () => {
    expect(MENU_SHOWS_RITUAL_TOOLS).toBe(false);
  });
});

describe('Home: header e canto do Mapa somam o MESMO inset de topo', () => {
  it('o .sm2-hud soma env(safe-area-inset-top), como o CORNER_BOX_TOP (viewport-fit=cover, a3807ecf7)', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/index.css', 'utf8');
    const hud = css.split('\n').find(l => l.startsWith('.sm2-hud {')) ?? '';
    expect(hud).toContain('padding-top: env(safe-area-inset-top, 0px)');
    // 24/11/2026 (dono): a Home MANTÉM o inset nos cantos; só a barrinha (Mapa e prédios) não soma —
    // `max(inset, --sm2-topbar-push)`: sem barrinha (push 0) vale o inset; com ela vale só a barrinha.
    expect(CORNER_BOX_TOP).toContain('max(env(safe-area-inset-top, 0px), var(--sm2-topbar-push, 0px))');
    expect(CORNER_RING_TOP).toContain('max(env(safe-area-inset-top, 0px), var(--sm2-topbar-push, 0px))');
    expect(CORNER_BOX_TOP).not.toContain('+ var(--sm2-topbar-push'); // não soma: é o MAIOR dos dois
  });
  it('Home: top dos links de canto (push 0) == calc de ANTES do #1229, para qualquer inset', () => {
    const LEGADO_BOX = 'calc(env(safe-area-inset-top, 0px) + 6px + var(--sm2-topbar-push, 0px))';
    const LEGADO_RING = 'calc(env(safe-area-inset-top, 0px) + 12px + var(--sm2-topbar-push, 0px))';
    // avalia os dois calc() com inset I e push P (só +, max, px)
    const aval = (css: string, inset: number, push: number) => {
      const js = css.split('env(safe-area-inset-top, 0px)').join(String(inset)).split('var(--sm2-topbar-push, 0px)').join(String(push))
        .replace(/calc/g, '').replace(/max/g, 'Math.max').replace(/px/g, '');
      return Function(`return (${js})`)() as number;
    };
    for (const inset of [0, 24, 38, 47]) {
      expect(aval(CORNER_BOX_TOP, inset, 0)).toBe(aval(LEGADO_BOX, inset, 0));
      expect(aval(CORNER_RING_TOP, inset, 0)).toBe(aval(LEGADO_RING, inset, 0));
    }
    expect(aval(CORNER_BOX_TOP, 38, 38)).toBe(44); // Home com inset 38: caixa em 44 = .sm2-hud (38) + 6
    // com a barrinha (push 52, colada no topo físico): só a barrinha, sem somar o inset
    expect(aval(CORNER_BOX_TOP, 38, 52)).toBe(58);
  });
});
