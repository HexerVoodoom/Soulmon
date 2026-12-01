import { defineConfig } from 'astro/config';
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// O site mora na raiz de https://soulmon.pages.dev (dono, 01/12; antes em /beta, que redireciona).
// _headers, _routes.json, _redirects, robots e sitemap ficam em edge/ e sao copiados para dist no fim do build.
const raizDist = fileURLToPath(new URL('./dist/', import.meta.url));
const levarParaRaiz = {
  name: 'levar-para-raiz',
  hooks: {
    'astro:build:done': () => {
      mkdirSync(raizDist, { recursive: true });
      for (const f of ['_headers', '_routes.json', '_redirects', 'robots.txt', 'sitemap.xml']) copyFileSync(fileURLToPath(new URL(`./edge/${f}`, import.meta.url)), raizDist + f);
    },
  },
};

// Sem JS/CSS inline: a CSP de producao nao precisa de hash nem de 'unsafe-inline'.
export default defineConfig({
  site: 'https://soulmon.pages.dev',
  base: '/',
  outDir: 'dist',
  output: 'static',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'never', format: 'directory' },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
  integrations: [levarParaRaiz],
});
