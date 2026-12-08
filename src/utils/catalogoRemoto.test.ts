// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

/** Item de TESTE só no catálogo remoto: nenhum destes ids existe no código. */
const SKIN = {
  id: 'teste-remoto', name: { 'pt-BR': 'Teste remoto', en: 'Remote test' }, origin: 'free', accent: '#12AB34', bg: '#101010',
  tintas: { ink: '#111111', muted: '#222222', line: '#333333', surface: '#444444', scrim: '#555555' },
  arte: { fundo: 'teste-fundo.0123abcd.webp' }, thumb: 'teste-thumb.0123abcd.webp',
};
const CENARIO = { id: 'bg-teste-remoto', name: { 'pt-BR': 'Cenário teste', en: 'Test scene' }, price: 300, baseColor: '#203040', arte: 'bg-teste.89abcdef.webp' };
const MOLDURA = { id: 'teste_remoto', name: { 'pt-BR': 'Moldura teste', en: 'Test frame' }, acquire: { type: 'free' }, url: 'teste_remoto.89abcdef.png' };
const catalogo = (extra: object = {}) => ({ schema: 1, version: 2, enabled: true, homeSkins: [SKIN], backgrounds: [CENARIO], ...extra });
const molduras = { schema: 1, version: 9, enabled: true, frames: [MOLDURA] };
const LOC = { hostname: 'soulmon.mateus-sprnd.workers.dev', origin: 'https://soulmon.mateus-sprnd.workers.dev' };

function servidor(rotas: Record<string, unknown>) {
  return vi.fn(async (url: string) => {
    const path = new URL(url).pathname;
    return path in rotas ? new Response(JSON.stringify(rotas[path]), { status: 200 }) : new Response('nope', { status: 404 });
  }) as unknown as typeof fetch;
}

/** Módulos novos a cada teste: a injeção mexe em catálogos globais. */
async function carregar() {
  vi.resetModules();
  const cr = await import('./catalogoRemoto');
  const homeSkin = await import('./homeSkin');
  const bg = await import('./backgrounds');
  const shop = await import('./shop');
  const wf = await import('./widgetFrames');
  const carga = await import('./homeSkinCarga');
  return { cr, homeSkin, bg, shop, wf, carga };
}

beforeEach(() => { localStorage.clear(); document.head.innerHTML = ''; });

describe('catálogo remoto (D-48): item novo sem APK', () => {
  it('item publicado só no manifesto remoto aparece na loja, no carrossel, nos cenários e no seletor do widget', async () => {
    const { cr, homeSkin, bg, shop, wf, carga } = await carregar();
    const f = servidor({ '/catalogo-remoto/manifest.json': catalogo(), '/widget-frames/manifest.json': molduras });
    await cr.atualizarCatalogoRemoto(LOC, f);

    expect(homeSkin.HOME_SKINS_VISIVEIS.map(k => k.id)).toContain('teste-remoto');
    expect(homeSkin.homeSkinsDoJogador({}).has('teste-remoto')).toBe(true);
    expect(homeSkin.homeSkinAplicada({ equippedHomeSkin: 'teste-remoto' })?.id).toBe('teste-remoto');
    expect(await carga.carregarHomeSkin('teste-remoto')).toBe(true);
    const css = document.head.querySelector('style[data-home-skin-remota="teste-remoto"]')?.textContent ?? '';
    expect(css).toContain(':root[data-home-skin="teste-remoto"]');
    expect(css).toContain('--hs-fundo: url("https://soulmon.mateus-sprnd.workers.dev/catalogo-remoto/teste-fundo.0123abcd.webp")');
    expect(css).toContain('--hs-ink: #111111');

    expect(bg.PET_BACKGROUNDS['bg-teste-remoto']?.css).toBe('url("https://soulmon.mateus-sprnd.workers.dev/catalogo-remoto/bg-teste.89abcdef.webp")');
    expect(shop.ALL_SHOP_ITEMS.find(i => i.id === 'bg-teste-remoto')).toMatchObject({ kind: 'bg', price: 300 });

    const owned = wf.effectiveOwnedFrames([], []);
    expect(owned).toContain('teste_remoto');
    expect(wf.widgetFrameRows(owned, '', 'pt-BR').find(r => r.id === 'teste_remoto')).toMatchObject({ element: 'Moldura teste', status: 'owned' });
    expect(wf.widgetFramePreview('teste_remoto')).toBe('https://soulmon.mateus-sprnd.workers.dev/widget-frames/teste_remoto.89abcdef.png');
    expect(wf.resolveWidgetFrame('teste_remoto', owned)).toBe('teste_remoto');
  });

  it('offline: o último catálogo válido do aparelho entra no boot, sem rede', async () => {
    const a = await carregar();
    await a.cr.atualizarCatalogoRemoto(LOC, servidor({ '/catalogo-remoto/manifest.json': catalogo(), '/widget-frames/manifest.json': molduras }));
    const b = await carregar();
    b.cr.aplicarCatalogoDoCache(LOC);
    expect(b.homeSkin.homeSkinById('teste-remoto')).toBeDefined();
    expect(b.wf.isWidgetFrameId('teste_remoto')).toBe(true);
    expect(b.homeSkin.sanitizeEquippedHomeSkin('teste-remoto')).toBe('teste-remoto');
  });

  it('remoto falhou (rede, 404, JSON ruim): fica só o embutido e o cache não é apagado', async () => {
    const a = await carregar();
    await a.cr.atualizarCatalogoRemoto(LOC, vi.fn(async () => { throw new TypeError('offline'); }) as unknown as typeof fetch);
    await a.cr.atualizarCatalogoRemoto(LOC, servidor({}));
    await a.cr.atualizarCatalogoRemoto(LOC, vi.fn(async () => new Response('{nao json', { status: 200 })) as unknown as typeof fetch);
    expect(a.homeSkin.homeSkinById('teste-remoto')).toBeUndefined();
    expect(a.homeSkin.HOME_SKINS_VISIVEIS.map(k => k.id)).toEqual(['padrao', 'rosa']);

    await a.cr.atualizarCatalogoRemoto(LOC, servidor({ '/catalogo-remoto/manifest.json': catalogo() }));
    await a.cr.atualizarCatalogoRemoto(LOC, servidor({}));
    expect(localStorage.getItem('soulmon-catalogo-remoto')).toContain('teste-remoto');
  });

  it('host fora da allowlist: nem busca, nem aplica o cache', async () => {
    const { cr, homeSkin } = await carregar();
    const f = servidor({ '/catalogo-remoto/manifest.json': catalogo() });
    await cr.atualizarCatalogoRemoto({ hostname: 'evil.example', origin: 'https://evil.example' }, f);
    expect(f).not.toHaveBeenCalled();
    localStorage.setItem('soulmon-catalogo-remoto', JSON.stringify(catalogo()));
    cr.aplicarCatalogoDoCache({ hostname: 'soulmon.mateus-sprnd.workers.dev.evil.example', origin: 'https://soulmon.mateus-sprnd.workers.dev.evil.example' });
    expect(homeSkin.homeSkinById('teste-remoto')).toBeUndefined();
    expect(cr.hostPermitido('abc123-soulmon.mateus-sprnd.workers.dev')).toBe(true);
    expect(cr.hostPermitido('soulmon.mateus-sprnd.workers.dev.evil.example')).toBe(false);
  });

  it('versão menor que a guardada é ignorada (cache velho de CDN); enabled:false desliga o remoto', async () => {
    const { cr } = await carregar();
    await cr.atualizarCatalogoRemoto(LOC, servidor({ '/catalogo-remoto/manifest.json': catalogo() }));
    await cr.atualizarCatalogoRemoto(LOC, servidor({ '/catalogo-remoto/manifest.json': catalogo({ version: 1, homeSkins: [] }) }));
    expect(localStorage.getItem('soulmon-catalogo-remoto')).toContain('teste-remoto');
    await cr.atualizarCatalogoRemoto(LOC, servidor({ '/catalogo-remoto/manifest.json': catalogo({ version: 3, enabled: false }) }));
    expect(cr.parseCatalogo(JSON.parse(localStorage.getItem('soulmon-catalogo-remoto')!))).toEqual({ version: 3, skins: [], cenarios: [] });
  });

  it('só dados: arquivo com caminho, URL, aspas ou cor que não é hex derruba a entrada; id do jogo fica com o embutido', async () => {
    const { cr, homeSkin } = await carregar();
    const ruins = [
      { ...SKIN, id: 'r1', arte: { fundo: '../api/save.0123abcd.webp' } },
      { ...SKIN, id: 'r2', arte: { fundo: 'https://evil.example/x.0123abcd.webp' } },
      { ...SKIN, id: 'r3', arte: { fundo: 'x.0123abcd.webp") } body { background: url("//evil' } },
      { ...SKIN, id: 'r4', accent: 'red; } body { display: none' },
      { ...SKIN, id: 'r5', tintas: { ...SKIN.tintas, ink: 'expression(alert(1))' } },
      { ...SKIN, id: 'R6' },
      { ...SKIN, id: 'r7', origin: 'shop', price: 300 },
    ];
    const c = cr.parseCatalogo(catalogo({ homeSkins: ruins }))!;
    const css = c.skins.map(s => cr.cssDaSkin(s, LOC.origin)).join('\n');
    expect(css).not.toMatch(/evil|\.\.|body|expression/);
    expect(c.skins.map(s => s.id)).toEqual(['r1', 'r2', 'r3']); // a peça ruim cai; a skin fica sem ela
    expect(c.skins.every(s => !s.arte.fundo)).toBe(true);
    expect(cr.parseCatalogo({ schema: 2, version: 1 })).toBeNull();

    const rosaAntes = homeSkin.homeSkinById('rosa');
    cr.aplicarCatalogo(cr.parseCatalogo(catalogo({ homeSkins: [{ ...SKIN, id: 'rosa', accent: '#000000' }] })), null, LOC.origin);
    expect(homeSkin.homeSkinById('rosa')).toBe(rosaAntes);
  });
});

describe('manifestos publicados', () => {
  it('moldura de CONCESSÃO (early access, beta) marcada free no manifesto do widget é conhecida do app: nunca vira grátis para todos', async () => {
    const { EA_PREMIOS } = await import('./earlyAccess');
    const { cr, wf } = await carregar();
    const raw = JSON.parse(readFileSync('public/widget-frames/manifest.json', 'utf8'));
    const concessoes = new Set<string>([wf.BETA_WIDGET_FRAME_ID, ...EA_PREMIOS]);
    const gratis = cr.parseMolduras(raw)!.molduras.map(m => m.id);
    for (const id of gratis.filter(i => concessoes.has(i))) expect(wf.isWidgetFrameId(id), id).toBe(true);
  });

  it('é válido e cada arquivo citado existe com o hash do nome', async () => {
    const { cr } = await carregar();
    const { createHash } = await import('node:crypto');
    const raw = JSON.parse(readFileSync('public/catalogo-remoto/manifest.json', 'utf8'));
    const c = cr.parseCatalogo(raw)!;
    expect(c).not.toBeNull();
    expect(c.skins.length).toBe((raw.homeSkins ?? []).length); // nenhuma entrada caiu na validação
    expect(c.cenarios.length).toBe((raw.backgrounds ?? []).length);
    const arquivos = [...c.skins.flatMap(s => [...Object.values(s.arte), ...(s.thumb ? [s.thumb] : [])]), ...c.cenarios.map(b => b.arte)];
    for (const a of arquivos) {
      const hash = createHash('sha256').update(readFileSync(`public/catalogo-remoto/${a}`)).digest('hex');
      expect(a.split('.').at(-2), a).toBe(hash.slice(0, 8));
    }
  });
});
