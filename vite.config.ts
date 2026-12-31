
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import { readFileSync } from 'fs';

// VERSÃO ÚNICA (design-critic B1, 21/09/2026): a tela mostrava "1.0.2", o
// `package.json` dizia 0.1.0 e o `build.gradle` 1.1.4. Fonte única = o
// `version` do `package.json`; a UI lê `__APP_VERSION__` (FeedbackLink.tsx) e
// `src/deploy/versaoUnica.contract.test.ts` prende o gradle ao mesmo número.
const APP_VERSION: string = JSON.parse(readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')).version;

// IDENTIDADE DO BUNDLE (QA rodada 2, skeptic #7): "1.1.4" não diz QUAL build
// web a pessoa está rodando — a versão só muda quando alguém lembra de
// bumpar, e o Pages publica a cada push. `__BUILD_ID__` = `CACHE_VERSION` do
// `public/sw.js` (que já é o que decide quem fica preso em cache velho) + o
// SHA curto do commit quando o CI o informa (Cloudflare Pages:
// `CF_PAGES_COMMIT_SHA`; GitHub Actions: `GITHUB_SHA`). Vai no corpo do
// e-mail de feedback (`FeedbackLink.tsx`).
const CACHE_VERSION: string = readFileSync(path.resolve(__dirname, 'public/sw.js'), 'utf8')
  .match(/const CACHE_VERSION = '([^']+)'/)?.[1] ?? 'v?';
const COMMIT_SHA = (process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || '').slice(0, 7);
const BUILD_ID = COMMIT_SHA ? `${CACHE_VERSION}+${COMMIT_SHA}` : CACHE_VERSION;

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
    __BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      // O motor do Class-System entra pelo ARTEFATO COMPILADO commitado em
      // `vendor/class-system/`, e NÃO por dependência npm de git (ADR-002 §1).
      // A resolução antiga (`git+ssh://…/Class-System.git` no package-lock) só
      // funcionava porque o repositório é público; no dia em que ele virar
      // privado o `npm ci` do Cloudflare Pages falha e a `main` para de
      // publicar. Com o alias, o build não busca rede nem credencial nenhuma.
      // Atualizar o vendor: `npm run vendor:class-system` (clone irmão).
      'class-system': path.resolve(__dirname, './vendor/class-system/index.js'),
      // ⚰️ 21/09/2026 (QA GERAL, decisão #33): saíram daqui 38 aliases
      // `pkg@versão → pkg` (26 `@radix-ui/*`, `vaul`, `recharts`, `cmdk`,
      // `class-variance-authority`, `embla-carousel-react`, `input-otp`,
      // `next-themes`, `react-day-picker`, `react-hook-form`,
      // `react-resizable-panels`, `@jsr/supabase__supabase-js`) junto com os
      // pacotes — eram o scaffold shadcn do Figma, sem um único import. Quem
      // impede a volta silenciosa é `src/deploy/depsVivas.contract.test.ts`.
      'sonner@2.0.3': 'sonner',
      'lucide-react@0.487.0': 'lucide-react',
      'figma:asset/90d2794255a0abd49ab9e2ca8c9f1c54b45d7cd0.png': path.resolve(__dirname, './src/assets/90d2794255a0abd49ab9e2ca8c9f1c54b45d7cd0.png'),
      'figma:asset/7e77e9ec45ca6381843c93b205d4f8cdd7ddf568.png': path.resolve(__dirname, './src/assets/7e77e9ec45ca6381843c93b205d4f8cdd7ddf568.png'),
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    // Keep sprites as real files (never inlined base64): they stay out of the
    // JS parse cost and the service worker can serve their WebP variants.
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks: {
          // Long-term-cacheable vendor chunk — app changes don't invalidate it.
          vendor: ['react', 'react-dom'],
          // Corte do `index.js` (15/10/2026, REGISTRO §80): `sonner` (64 KB, CSS-in-JS incluso) e o
          // `@capacitor/core` (24 KB) mudam raramente e não dependem do app — fora do chunk de
          // entrada, um ajuste de copy não invalida mais 88 KB de cache. NÃO reduz o 1º load (são
          // `modulepreload` do mesmo HTML); reduz bytes que o RETORNO re-baixa a cada deploy.
          'vendor-sonner': ['sonner'],
          'vendor-capacitor': ['@capacitor/core'],
          // Corte da entrada (02/12/2026, REGISTRO §P-CORTE-BYTES): módulos-folha só de dados/arte (sem import
          // de outro módulo do app), lidos no 1º render. Saem do `index-*.js` que o guard de bytes mede, mas
          // seguem `modulepreload` no mesmo HTML: NÃO reduzem o 1º load, só o que um ajuste de código re-baixa
          // (mesmo critério do §80). Sem mudança de comportamento.
          'dados-entrada': [
            './src/components/ui/NavGlyphs.tsx',
            './src/utils/i18n.ts',
            './src/utils/petVoice.ts',
            './src/utils/potionArt.ts',
            './src/utils/soulProfile/derivedElements.ts',
            './src/utils/sonsAssets.ts',
            './src/utils/frames.ts',
            './src/utils/soulmonOverrides.data.ts',
            './src/utils/novosSoulmonData.ts',
            './src/utils/spriteFeetTable.ts',
            './src/utils/npcMissions.ts',
            './src/assets/soulmon/icones-ui/interacao.ts',
            './src/assets/soulmon/ui/moldura/fundos.ts',
            // 07/12/2026 (bundle-enxuto): tabela de arte dos ícones de elemento (glob eager de ~154 PNGs) e os
            // dados dos elementos combinados/curados que ela lê, e os rótulos de essência. Mesmo critério acima.
            './src/utils/elementIconArt.ts',
            './src/utils/elementosCurados.ts',
            './src/utils/elementosLote1.data.ts',
            './src/utils/elementosLote2.data.ts',
            './src/utils/elementosLote3.data.ts',
            './src/utils/elementosLote4.data.ts',
            './src/utils/elementosLote5.data.ts',
            './src/utils/soulProfile/essenceLabels.ts',
            // 09/12/2026 (D-113, decisão do dono em modal): mais folhas de dados/texto lidas no 1º render. Mesmo critério:
            // saem do arquivo medido, NÃO reduzem o 1º load.
            './src/utils/dicasDeLoading.ts',
            './src/utils/chatSafety.ts',
            './src/utils/seasons.ts',
            './src/utils/backgrounds.ts',
            './src/utils/fundoHorario.ts',
            './src/utils/fundoHorarioCores.ts',
            './src/utils/personality.ts',
            './src/utils/gates.ts',
            './src/utils/forge.ts',
            './src/utils/restaurantMenu.ts',
            './src/utils/natal.ts',
            './src/utils/lugares.ts',
            './src/utils/mente/revisao.ts',
            // 27/12/2026: arte dos 280 rookies selvagens (glob eager), catálogo dos sonhos e substantivos dos especiais. Mesmo critério.
            './src/utils/dreamCatalog.data.ts',
            './src/utils/dreamItems.ts',
            './src/utils/loudness.ts',
            './src/utils/soulProfile/ficha/nomeEspecial.data.ts',
            './src/data/rookiesSelvagens.ts',
            // Árvore de 48 talentos (#1919): falas e arte, sem import em runtime. Mesmo critério.
            './src/utils/talentoVoice.ts',
            './src/utils/talentArt.ts',
          ],
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});