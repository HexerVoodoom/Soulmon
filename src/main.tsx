
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  // Fonte de display do kit pixel (Silkscreen, SIL OFL 1.1 — livre para uso
  // comercial). Importados os subsets `latin` (400/700) e SÓ eles: o subset
  // `latin-ext` desta fonte tem 18 glifos e NENHUM acento do PT-BR — os
  // acentos (ã ç õ á ê …) estão todos no `latin` (U+0000–00FF, 215 glifos,
  // conferidos no cmap do arquivo). Puxar `latin-ext` custaria 6,8 kB para
  // ganhar zero letra que o app use. `font-display: swap` vem do pacote.
  import "@fontsource/silkscreen/latin-400.css";
  import "@fontsource/silkscreen/latin-700.css";
  import "./index.css";
  import { ErrorBoundary } from './components/ErrorBoundary';
  import { GameStateProvider } from './contexts/GameStateContext';
  import { ThemeProvider } from './contexts/ThemeContext';
  import { UiSkinProvider } from './contexts/UiSkinContext';
  import { migrateLegacyStorageKeys } from './utils/storageKeys';
  import { armarTemaNoPrimeiroGesto } from './utils/tema';
  import { iniciarMusica } from './utils/musica';
  import { installGlobalCrashHandlers } from './utils/crashReport';
  import { installChunkReloadHandlers } from './utils/recargaPorChunk';
  import { DesktopSoundModal } from './components/DesktopSoundModal';
  import { BetaClosedGate } from './components/BetaClosedGate';
  import { installEmbedNetworkGuard, isEmbedMode } from './utils/embedMode';
  import { carregarCatalogosNovos } from './utils/catalogosNovosLoader';
  import { aplicarCatalogoDoCache, atualizarCatalogoRemoto } from './utils/catalogoRemoto';
  import { carregarIdiomaExtra } from './utils/i18nLoader';
  import { comPrazo, esperar, restaDoMinimo } from './utils/loadingMinimo';
  import { preloadDaTela } from './utils/preloadImage';
  import { aberturaDaTemporada } from './utils/aberturaTemporada';

  // /embed (demo do portfólio): sem termo, então NADA sai — corta `/api/*` e beacon
  // antes de qualquer provider ou handler de crash (ver `utils/embedMode.ts`). Fora do embed é no-op.
  installEmbedNetworkGuard();

  // ANTES de montar qualquer provider: o `GameStateProvider` lê o save no
  // inicializador do próprio estado, então uma migração que rodasse depois
  // chegaria tarde. Copia as chaves `digiapp-*` para os nomes novos, uma vez,
  // sem apagar nada — ver o cabeçalho de `migrateLegacyStorageKeys`.
  migrateLegacyStorageKeys();

  // Diagnóstico de falhas (error + unhandledrejection) para /api/crash: leve, sem
  // SDK de terceiro, sem conteúdo do usuário. Antes do render, para pegar o crash de boot.
  installGlobalCrashHandlers();
  // Chunk velho depois de deploy: UM reload com guarda anti-laço (`utils/recargaPorChunk.ts`).
  installChunkReloadHandlers();
  // O bundle rodou: desliga o socorro de boot preso do `index.html`.
  (window as Window & { __soulmonBoot?: boolean }).__soulmonBoot = true;
  try { sessionStorage.removeItem('soulmon-boot-retry'); } catch { /* storage bloqueado */ }

  // A música-TEMA (S17, 07/10/2026): só instala ouvintes de gesto. Nada toca nem
  // é baixado até o primeiro toque/clique/tecla da sessão — D11, sem autoplay cego.
  armarTemaNoPrimeiroGesto();
  // O diretor de música (11/10/2026): só DECIDE a faixa da Home; nada toca antes do gesto.
  iniciarMusica();

  // Os catálogos grandes de cosméticos vêm de um chunk lazy (fora da entrada, REGISTRO §498): o 1º render espera a carga, para o
  // `GameStateProvider` ler o save e a Home pintar já com a loja, os cenários e as molduras completos.
  // A splash é tela de loading: fica ao menos o mínimo contado do início da navegação (não soma com carga lenta).
  // Abertura da temporada (Prelúdio): a arte cobre a splash inteira, a mesma da intro (`.sm2-abertura-arte`).
  const abertura = aberturaDaTemporada();
  if (abertura) {
    const img = Object.assign(document.createElement('img'), { className: 'sm2-abertura-arte', src: abertura.src, alt: '', draggable: false });
    img.setAttribute('aria-hidden', 'true');
    document.getElementById('splash')?.appendChild(img);
  }
  // A splash emenda na intro, que é quem mostra o "Toque para continuar": aqui só o mínimo.
  // `/desktop-login` (aberta no navegador do sistema pelo app de computador): só a página do login Google, sem o jogo.
  if (window.location.pathname === '/desktop-login') {
    void import('./components/DesktopGoogleLogin').then(m => {
      createRoot(document.getElementById('root')!).render(<m.DesktopGoogleLogin />);
      document.getElementById('splash')?.remove();
    });
  } else void Promise.all([carregarCatalogosNovos(), carregarIdiomaExtra(), esperar(restaDoMinimo(0, performance.now()))]).then(() => {
    // Catálogo remoto (D-48): o guardado entra antes do save ser lido; o da rede chega em paralelo, sem atrasar a abertura.
    aplicarCatalogoDoCache();
    if (!isEmbedMode()) void atualizarCatalogoRemoto();
    createRoot(document.getElementById("root")!).render(
    <ErrorBoundary>
      <ThemeProvider>
       <UiSkinProvider>
        <GameStateProvider>
          {/* Beta fechado (release/beta-1): 403 `beta-closed` troca o app pela tela própria. */}
          <BetaClosedGate>
            <App />
            <DesktopSoundModal />
          </BetaClosedGate>
        </GameStateProvider>
       </UiSkinProvider>
      </ThemeProvider>
    </ErrorBoundary>
  ); sairDaSplash(); baixarAcervo(); });

  // Pré-download do acervo (§P-PREFETCH): 5 s depois do 1º render, para não disputar com o boot. Nunca no /embed.
  const baixarAcervo = () => {
    if (isEmbedMode()) return;
    window.setTimeout(() => {
      import('./utils/prefetchOnboarding').then(m => m.iniciarPrefetchOnboarding()).catch(() => undefined);
    }, 5000);
  };

  // Splash estática do index.html: some com fade assim que o app pinta o
  // primeiro frame (2× rAF = depois do primeiro paint de verdade). Dura o
  // carregamento (e a decodificação da 1ª tela), e ao menos `MINIMO_LOADING_MS` (acima). O nó
  // sai do DOM no fim da transição pra não ficar um overlay morto por cima
  // de tudo (mesmo invisível, é um fixed inset-0 no topo do stacking).
  //
  // ⚠️ 27/08/2026 — a rede de segurança vivia DENTRO do duplo rAF, e por isso
  // não era rede de segurança nenhuma: `requestAnimationFrame` NUNCA dispara
  // numa aba em segundo plano (a aba some assim que o app abre atrás de outro
  // app, o celular bloqueia com a tela em carregamento, ou o WebView abre
  // oculto) — e como o `setTimeout` só era agendado DEPOIS do rAF rodar, ele
  // também nunca disparava. Resultado: a splash (fixed, no topo do
  // stacking) ficava para sempre em cima de um app que já tinha carregado
  // por baixo — "não consigo passar da tela de loading", reportado pelo
  // dono. Agora o timeout é agendado NA HORA, fora do rAF: ele dispara
  // independente de a aba estar visível, e some a splash mesmo sem o fade.
  // A saída da splash só começa DEPOIS do 1º render (a carga dos catálogos lazy vem antes dele): senão ela sumiria sobre um app ainda vazio.
  const sairDaSplash = () => {
    const remover = () => {
      const sp = document.getElementById('splash');
      if (!sp) return;
      sp.remove();
    };
    const pintou = comPrazo(new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))), 1200);
    // Só a 1ª tela: espera as imagens dela decodificarem, com teto (`comPrazo`).
    void comPrazo(pintou.then(() => preloadDaTela(document.getElementById('root')!))).then(() => {
      const sp = document.getElementById('splash');
      if (!sp) return;
      // Fade curto (REGISTRO §50).
      sp.classList.add('done');
      sp.addEventListener('transitionend', remover, { once: true });
      window.setTimeout(remover, 1200);
    });
  };
