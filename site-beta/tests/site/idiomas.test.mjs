// D-143: site em todas as linguas ligadas no app. Estrutura, paridade das traducoes com o ingles, rotas, hreflang e sitemap.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fonte } from '../../src/i18n/fonte';
import { LANGS, NOVAS, META } from '../../src/i18n/langs';
import { NOVAS_JSON } from '../../src/i18n/novas';
import { TEXTOS } from '../../src/i18n/textos';

const FONTE = 'src/i18n/novas/_fonte.json';
const src = fonte();
if (process.env.GERAR_FONTE) writeFileSync(FONTE, JSON.stringify(src, null, 1) + '\n');

// Cada folha: caminho -> valor. Strings viram o texto; numeros e caminhos de arquivo (/premios/..) nao se traduzem.
const folhas = (v, p = '', o = new Map()) => {
  if (Array.isArray(v)) { o.set(p + '#len', v.length); v.forEach((x, i) => folhas(x, `${p}[${i}]`, o)); }
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) folhas(v[k], p ? `${p}.${k}` : k, o);
  else o.set(p, v);
  return o;
};
// Todo numero do ingles tem de aparecer na traducao (pode haver a mais: "December" vira "12月").
const numeros = (s) => s.match(/\d+/g) ?? [];
const faltam = (de, em) => { const r = [...numeros(em)]; return numeros(de).filter((n) => { const i = r.indexOf(n); if (i < 0) return true; r.splice(i, 1); return false; }); };
const marcas = (s) => [...(s.match(/\{\w+\}|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/\S+/g) ?? [])].sort().join('|');
const ref = folhas(src);

describe('idiomas do app', () => {
  it('site cobre os idiomas ligados no app (src/utils/idiomas.ts)', () => {
    const app = readFileSync('../src/utils/idiomas.ts', 'utf8');
    const ligados = [...app.matchAll(/codigo: '([^']+)'[^}]*habilitado: true/g)].map((m) => m[1]).sort();
    const doSite = LANGS.map((l) => META[l].app).filter((c) => !['en-US', 'pt-BR'].includes(c)).sort();
    expect(doSite).toEqual(ligados);
  });
});

describe('traducoes', () => {
  it('_fonte.json acompanha o ingles do codigo (rode GERAR_FONTE=1 npx vitest run idiomas)', () => {
    expect(JSON.parse(readFileSync(FONTE, 'utf8'))).toEqual(JSON.parse(JSON.stringify(src)));
  });
  it.each(NOVAS)('%s: mesma forma do ingles, nada intraduzido, numeros/links/placeholders iguais', (l) => {
    const j = folhas(NOVAS_JSON[l]);
    expect([...j.keys()].sort()).toEqual([...ref.keys()].sort());
    const ruins = [];
    for (const [k, v] of ref) {
      const t = j.get(k);
      if (typeof v !== 'string') { if (t !== v) ruins.push(`${k}: ${t} != ${v}`); continue; }
      if (typeof t !== 'string' || (!t.trim() && k !== 't.soul.num2Pre')) { ruins.push(`${k}: vazio`); continue; } // "mais de 200" em ja vira "200以上": sem prefixo
      if (v.startsWith('/')) { if (t !== v) ruins.push(`${k}: caminho mudou`); continue; }
      if (faltam(v, t).length) ruins.push(`${k}: numeros ${faltam(v, t)} sumiram`);
      if (marcas(t) !== marcas(v)) ruins.push(`${k}: link/placeholder ${marcas(v)} -> ${marcas(t)}`);
    }
    expect(ruins).toEqual([]);
  });
  it.each(NOVAS)('%s: textos montados vem da traducao (a landing nao herda ingles)', (l) => {
    const t = TEXTOS[l]; const en = TEXTOS.en;
    expect(t.html).toBe(META[l].html);
    for (const k of ['pular', 'rodape', 'soul', 'colete']) expect(JSON.stringify(t[k])).not.toBe(JSON.stringify(en[k]));
  });
});

describe('rotas e hreflang', () => {
  it('cada lingua tem home, press e privacy proprias e unicas', () => {
    for (const p of ['home', 'press', 'priv']) expect(new Set(LANGS.map((l) => META[l][p])).size).toBe(LANGS.length);
    for (const l of NOVAS) for (const p of ['home', 'press', 'priv']) expect(META[l][p]).toMatch(new RegExp(`^/${l}/`));
  });
  it('sitemap: home e privacy de todas as linguas, com hreflang de todas e x-default = en', () => {
    const xml = readFileSync('edge/sitemap.xml', 'utf8');
    for (const p of ['home', 'priv']) {
      for (const l of LANGS) {
        const bloco = xml.match(new RegExp(`<url><loc>https://soulmon.pages.dev${META[l][p]}</loc>.*?</url>`))?.[0];
        expect(bloco, `${l} ${p}`).toBeTruthy();
        for (const o of LANGS) expect(bloco).toContain(`hreflang="${META[o].hreflang}" href="https://soulmon.pages.dev${META[o][p]}"`);
        expect(bloco).toContain(`hreflang="x-default" href="https://soulmon.pages.dev${META.en[p]}"`);
      }
    }
  });
  it('seletor e gate listam todas as linguas a partir de LANGS/META (sem script inline)', () => {
    const f = readFileSync('src/components/LandingD.astro', 'utf8');
    expect(f).toContain('LANGS.map((l) => <option value={META[l].home} data-lingua={l}');
    expect(f).toContain('data-lingua={l} hreflang={META[l].hreflang}');
    for (const js of ['public/lingua-seletor.js', 'public/lingua-gate.js']) expect(existsSync(js)).toBe(true);
    expect(readFileSync('edge/_headers', 'utf8')).toMatch(/script-src 'self' https:\/\/challenges/);
  });
});
