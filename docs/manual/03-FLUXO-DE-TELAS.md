# Fluxo de telas do Soulmon

> **Dono:** doc-redator-telas · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`: só as passagens listadas em "Delta de 29/12/2026", no fim, e as de §1.3, §1.4, §3.1, §4.3, §4.8, §4.23, §4.26, §4.28, §5.1 e §5.2 tocadas em 29/12/2026; o resto não foi relido) · **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta `c8c639d0..8aba8c29`) · anterior: 09/12/2026 (lote 4: `PRESENTATION_ORDER` e ids da fila, §3.1; anterior: 09/11/2026, delta `5229b1be..62f204e1b`: ver "Delta de 09/11/2026" no fim; só existência de superfície e ponto de entrada, conferidos por leitura do código) ; anterior: 11/10/2026 (delta `e71061b8..f3acead1`: telas novas (Level Up, apresentação do prédio, tour do corvo, cartão de refeição, gauge na Home, Soulsmith em cards, casa da guilda, Oficina em etapas) conferidas só no nível de existência de componente; detalhe de regra em `02 §63`); anterior: 07/10/2026 (sincronização `e3d55bb8..e71061b8`, Combate v3 PR1–PR18, prédios, missões, avatar: o menu sanduíche saiu (Configurações pelo avatar, Créditos pela SettingsPage)); anterior: 01/10/2026 (delta `bcfe7ca6..e3d55bb8`, rodada 3 de arte: Corrida com obstáculos, Honra, cenas da masmorra, fundos/lotes/NPCs, mini-visores); anterior: 30/09/2026 (delta `cfe27cc7..3532ccf5`: §1.3 a Exploração ganha o lote Passeio (folha `PasseioSheet`) e o marcador 🎒 no palco); anterior: 30/09/2026 (sincronização `8e6d0d9a..ae366480`: §1.3 mapa interno (ícone de mapa, fundo full screen, topo escondido, NPC 1,4×); §4.23 painel de GM); anterior: 28/09/2026 (sincronização do delta `1d9e278d..8110efc5`: §1.3 — `AreaScene` perdeu o NPC anfitrião fixo do rodapé, que passou a morar dentro da `AreaSheet`, por sub-loja (`lotNpcArt`), com a folha em altura fixa 2/3 da tela); anterior: 27/09/2026 (sincronização do delta `78ef5367..c510c7e4`, correções pós-F3 da minimal-ui: §1.1 o voltar físico do Android sai do `App.tsx` para `utils/androidBack.ts` (minimiza, não fecha), §1.2 `CornerLink icon="mapa"` e o saldo do Mapa no canto inferior direito em pílulas `chip-moeda`, §4.2 ⚰️ o deck de CINCO ações (não existe desde a F2) e no lugar dele OS TRÊS CUIDADOS (`sm3-cuidar`) com a arte em pixel; anterior: 24/09/2026 (fechamento F6 da minimal-ui: §1 reescrito para Home + Mapa + 6 áreas — `navigation.ts`, `goTo`/`goBack`/`viewBack`, `HomeMenuSheet`, `AreaView`; lápides ⚰️ em §4.2b `ItemsWindow`, §4.4 `ActivitiesPage`, §4.6 `ShopModal`; §4.1/§4.9/§4.10/§4.13/§4.14/§4.15/§4.22/§4.23a e a tabela do §6 com o caminho novo; conferido contra o fonte, sem passar pelo doc-verificador); anterior: 22/09/2026 (5ª sincronização do dia, delta `89554b5d..c7bca6d`: a linha `FAVORITE_STEP` da tabela de passos do ritual virou ⚰️ e ganhou o parágrafo do degrau pulado nos dois sentidos (e do rascunho antigo desviado); anterior: 22/09/2026 (3ª sincronização do dia, delta `cd66940f..cf6315e1`: §4.5 marcar feito abre 5 s de "Desfazer" (os dois handlers, inclusive a última etapa) e §4.25 ganhou a linha do `UndoToast` entre as superfícies globais (#57); anterior: 2ª sincronização do dia, delta `a6c1cd8a..592e2c14`, QA Rodada 2: §2.1 gate `; wv)`, §2.3 portão com lápide ANTES do onboarding + região viva + `OfflineSeal`, §2.4 falha de IA com nome e hint que fica, §3.2 banner de termos em posição 1 na primeira vez, §4.2 fallback do sprite e falas do fallback, §4.17 âncora visível, §4.23 Termos na Ajuda e `#en`, §4.25 selo nas telas pré-Home))) · **Estado anterior:** verificado em 01/10/2026 por doc-verificador (delta `bcfe7ca6..e3d55bb8` — só as passagens tocadas, conferidas contra o fonte em `e3d55bb8`: §1.3 (`assets/soulmon/areas/index.ts`, `npcs/index.ts` › `LOT_NPC_ART`/`FUNCTION_NPC_ART`/`EXTRA_NPC_ART`, `areaNpcVoice.ts`, `AreaView.tsx`), §4.2 (`CompanionHUD.tsx` › `UI_ICON_ART.mochila`, `PixelIcon name="acordar"`), §4.14 (`DinoGame.tsx` › `OBSTACLE_TIERS`, `visorScenes.ts`, jogos da Mente/Refúgio, `dungeonScenes.ts`), §4.15 (`TournamentPage.tsx` › `TierMark`, `currencies.ts` › `name` Honra, `dueloArt.ts`), §4.26 (`FeiraVisor.tsx`, `fairArt.ts`), Honra em `MercadoSheets`/`ShopShelf`/`MapPage`/`GmPanel`/`HelpModal`/`RebirthModal`; a contagem "53 telas" é do commit, não remedida); anterior: verificado em 28/09/2026 por doc-verificador (delta `1d9e278d..8110efc5` — §1.3 conferido contra `src/components/nav/AreaScene.tsx` (sem bloco `data-area-npc`, sem import de `areaNpcVoice`/`AREA_NPC_ART`) e `src/components/nav/AreaSheet.tsx` (`height: '66.6667dvh'`, `data-area-sheet-npc-zone` com `flex: '0 0 50%'`, props `lotId`/`language`) e `src/assets/soulmon/npcs/index.ts` (`lotNpcArt`, `LOT_NPC_ART`, `PLACEHOLDER_NPC_ART`)); anterior: verificado em 27/09/2026 por doc-verificador (delta `78ef5367..c510c7e4` — §1.1 contra `src/utils/androidBack.ts` (`Capacitor.isNativePlatform`, `App.minimizeApp`/`exitApp`) e `src/App.tsx`; §1.2 contra `CornerLink.tsx` (`icon: 'mapa' | 'home'`) e `MapPage.tsx` (`zIndex: 2`, `bottom`, `border-image`); §4.2 contra `CompanionHUD.tsx` (`sm3-cuidar`, `data-cuidado`, `sm3-cuidado-inerte`, `aria-pressed`) e `grep -c 'sm2-deck"'` → 0; alvo de 44 medido em `.sm3-cuidado` do `index.css`); anterior: verificado em 24/09/2026 por doc-verificador (HEAD `78ef5367` — §3.2 slot `'incubacao'` (`incubandoAgora`, `isIncubating`, `Icon egg`, copy) e §4.10 `evoluiNoToque`/`incubating`/`fraseProgresso`/`rotuloDoVisor` conferidos em `App.tsx` e `EvolutionPath.tsx`; §1 e amostra de §4.1/§4.9/§4.13–§4.15/§4.22/§4.23a/§6 contra `navigation.ts`, `goTo`/`goBack`/`backButton`, `HomeMenuSheet`, `CornerLink`, `AreaView`; corrigidos: fila 2 sem `incubacao` no diagrama §1.4 e §6 #9, contagem "oito"→"nove", §4.9 `pane === 'oracle'` e `OraclePage`/`PixelizerCard` alcançáveis em §4.9 e §6 #7); anterior: verificado em 22/09/2026 por doc-verificador (delta `89554b5d..c7bca6d` — `FAVORITE_STEP = 5` e `QUIZ_START = FAVORITE_STEP + 1` intactos no fonte; os dois desvios (`next()` em `FAVORITE_STEP - 1`, `back()` em `QUIZ_START`) e o inicializador de `step` conferidos em `SoulmonOnboarding.tsx`; nenhum bloco `step === FAVORITE_STEP` renderiza); anterior: verificado em 22/09/2026 por doc-verificador (delta `cd66940f..cf6315e1` — `src/components/UndoToast.tsx` e as duas chamadas de `ofereceDesfazer` no `src/App.tsx` conferidas); anterior: verificado em 22/09/2026 por doc-verificador (delta `a6c1cd8a..592e2c14` — as seções acima conferidas símbolo a símbolo contra `index.html`, `SoulmonOnboarding.tsx`, `GameTutorialFlow.tsx`, `App.tsx`, `CompanionHUD.tsx`, `MorningCheckIn.tsx`, `SettingsPage.tsx`; anterior no mesmo dia: delta `f4086ce0..a6c1cd8a`, QA Rodada 1 — §2.1 gate por plataforma (`index.html`), §2.3 aviso de conta excluída no portão (`SoulmonOnboarding.tsx` › `avisoContaExcluida`), §2.4 hint de IA, §3.2 item 7 `changed`/`region`/"Entendi", §4.23 Sobre e Ajuda conferidos símbolo a símbolo contra o fonte; anterior: delta `f02a3166..4a8b8049`, execução das respostas #11–#39 — §2.1 aviso de WebView, §3.2 item 6 `termos`, §4.23 grupo Sobre, §4.23a/§4.23b ⚰️ `SettingsModal`, §4.25 `ErrorBoundary` conferidos símbolo a símbolo; anterior: §4.23/§4.23b, delta `5ac3d351..8d318529`, som/S16 + grupo "Som" na `SettingsPage`; verificação anterior do mesmo dia: delta `dc72579e..9875477b`, 30 commits: copy da bíblia §1–§6-bis, superfície de suporte, rodada 2 da arte; verificação anterior do delta `2580b73a..dc72579e`, Fase 2, identidade "O Visor", 14 fluxos: 21/09/2026)
> **Verificado em 09/11/2026 por doc-verificador** (delta `5229b1be..62f204e1b`: símbolos, caminhos e contagens do delta conferidos contra o código).
**Estado:** escrito em 09/12/2026 por doc-redator-telas (lote 4: §3.1, `PRESENTATION_ORDER` e os ids `homeCoach`, `skinCoach`, `valorFeito`, `bbDemora`, `earlyAccess`, `vescaSurvey`), verificado em 09/12/2026 por doc-verificador; anterior: verificado em 09/12/2026 por doc-verificador (lote 1: delta 34c8a1b0..3990a1eb3, áreas Hunt/DreamScene/Hoje/dia atípico/codigos de criador/Strolls/widgets/voz; demais áreas do delta pendentes); anterior: verificado em 16/11/2026 por doc-verificador (delta `b0c1e59c..6b7773143`; amostra de alto risco: `BITS_PACKS`/`BITS_PACK_DAILY_CAP`, `ARENA_CHOICES`, `DUNGEON_BITS_FACTOR`, `BOND_RANKED_MIN_LEVEL`=5, `needsWeeklyRetro`, filas `presentationQueue`, existência de componentes, widgets, `entitlements.js`; corrigido 410→404); anterior: verificado em 02/11/2026 por doc-verificador (sincronizado até 5229b1be); anterior: verificado em 29/10/2026 por doc-verificador (delta `f3acead1..HEAD`, só as passagens tocadas — §1.3 (áreas, mapas, Forja, Hall, Arena, Laboratório), §2.1 (splash), §3.1/§3.2 (filas), §4.5 e §4.25 (`CompletionTag`), §4.19-A (`EvoRecapModal`), §4.23 (Configurações), §4.26 (Feira) e o Delta de 29/10/2026 — conferidas símbolo a símbolo por `grep` contra `src/App.tsx`, `components/CompletionTag.tsx`, `components/EvoRecapModal.tsx`, `components/ui/RewardPreview.tsx`, `utils/presentationQueue.ts`, `utils/areaSheetCopy.ts`, `utils/playAreaLots.ts`, `utils/areaLotGeometry.ts`, `components/nav/MapPage.tsx`/`AreaScene.tsx`/`AreaView.tsx`, `SettingsPage.tsx`, `index.html`; a contagem de arquivos das medições do §1.3 foi refeita com `ls`); anterior: verificado em 30/09/2026 por doc-mantenedor (delta `cfe27cc7..3532ccf5`, só as passagens tocadas, conferidas símbolo a símbolo contra o fonte em `3532ccf5` — `utils/travessias.ts`, `utils/travessiasSave.ts`, `types/travessias.ts`, `PasseioSheet.tsx`, `adventure.ts` › `adventureOfNight`, `playAreaLots.ts`, `CompanionHUD` › `walkingTo`, `GameStateContext` › `crossings`; sem verificador independente — subagentes `doc-*` não registrados); anterior: verificado em 30/09/2026 por doc-verificador (delta `ae366480..5edfcfba` — §1.3/§1.4/§3.2/§4.3/§4.4/§4.14/§4.15/§6 #9 conferidos símbolo a símbolo: `LOT_NPC_ART` = 17 lotes (medido), `AreaTopBar` `PixelIcon name="mapa"`, `PlaySheets.tsx` (`SalaoSheet`/`MenteSheet`/`RefugioSheet`, `BitsHoje`), `AreaView.tsx` (`PlayGame`, `initialGame`), fila 2 de `App.tsx` e `utils/refugio/convite.ts` (constantes), `supportLine.ts`/`SupportNote`/`ChatBox`, `TermsUpdateBanner` (`#pt`), `DUNGEON_BITS_FACTOR`/`clearBonus`, `TournamentPage`/`DuelScreen`; corrigidos: `BolhasGame` mora em `components/mente/`, `GameRow` só no Ateliê e no Refúgio); anterior: verificado em 30/09/2026 por doc-mantenedor (sem verificador independente nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — `_admin.js`, `gmTools.ts`, `corvoAdocao.ts`, `AreaTopBar.tsx`, `npcScale.ts`, `attributes.ts`; só as seções tocadas; delta `8e6d0d9a..ae366480`); anterior: verificado em 29/09/2026 por doc-mantenedor (sem a ferramenta Agent nesta sessão: verificação própria, símbolo a símbolo por `grep` contra o fonte — exports de `_coop.js`/`guild.js`/`_profile.js`, módulos novos de `src/`, constantes e chaves de KV; delta `38c3ccb5..b657a340`, só as seções tocadas; `docsManual`/`docsSemMentira` verdes)
> **Sincronização 09/12/2026 (lote 1, delta `34c8a1b..3990a1eb3`):** ver "Delta de 09/12/2026" no fim (Hunt, sonho em tela cheia, "Hoje" com sapo e grilo, dia atípico, códigos de indicação e de criador, Strolls, widgets) e as lápides de `restSetup` (§4.23) e da frase "só em inglês" do widget (§5.1); verificado pelo `doc-verificador` (lote 1).
> **Verificação:** `npx vitest run src/components/filaDeAvisos.contract.test.ts src/components/evolucaoManual.contract.test.ts src/components/ofertaDoisCanais.contract.test.ts src/components/upgradeReveal.contract.test.ts src/components/textoBilingue.contract.test.ts src/plugins/widgetSemCobranca.contract.test.ts src/components/SoulmonOnboarding.oraculo.render.test.tsx src/components/StatsPage.render.test.tsx src/utils/petVoice.test.ts src/narrativa.contract.test.ts` · guard do manual: `npx vitest run src/docsManual.contract.test.ts`
> **Não cobre:** aparência (cor, tipografia, espaçamento, tokens `--sm2-*`) — é do `04-IDENTIDADE-VISUAL.md`; as REGRAS que as telas aplicam (corações, meta do dia, evolução, moedas) — são do `02-REGRAS-DE-NEGOCIO.md`; a assinatura de cada componente — é de [`06-REFERENCIA/components.md`](06-REFERENCIA/components.md); percurso real com o app rodando — é do procedimento "Inventário de superfícies" de `.claude/skills/squad-design/METODO.md` (⚰️ agente `soulmon-screen-cartographer`, 21/09/2026), cuja medição de 19/08/2026 está em [`../INVENTARIO-TELAS.md`](../INVENTARIO-TELAS.md).
> **Precedência:** código > teste > `CLAUDE.md` > este documento. Onde discordarem, o código está certo e este doc tem defeito.

---

## Como ler este documento

Cada superfície é descrita por sete campos fixos:

| Campo | O que é |
|---|---|
| **Chega por** | o gesto e o SÍMBOLO que faz a transição (`setCurrentView('shop')`, `handleOpenTriage`) |
| **Sai para** | o símbolo que fecha ou navega para fora |
| **Aparece quando** | a condição **transcrita** do código, em bloco — nunca parafraseada |
| **Estados** | vazio · carregando · erro · travado · demo × pago · movimento reduzido |
| **O que se vê/faz** | as ações que a tela oferece |
| **Dono** | o arquivo do componente |
| **Régua** | o teste que trava o comportamento, ou `régua: nenhuma` |

Duas medições que este documento usa e que envelhecem — o comando está junto para
poder ser refeito. Em 09/09/2026 → em 20/09/2026 (delta `2580b73a..dc72579e`) → em
21/09/2026 (delta `dc72579e..9875477b`):

```
wc -l src/App.tsx                       → 6245 → 6100 → 6139
wc -l src/components/SoulmonOnboarding.tsx → 1979 → 2302 → 2302
grep -rn "<UnlockNudge" src --include=*.tsx | grep -v "\.test\." | wc -l → 6 → 6 (conjunto diferente, ver §4.13) → 6
```

**O que o delta `dc72579e..9875477b` (21/09/2026, 30 commits) mudou NESTE
documento** — nenhuma tela nasceu nem morreu; mudaram **textos que o jogador lê**
(a copy da bíblia `docs/NARRATIVA-E-UNIVERSO.md`, régua `src/narrativa.contract.test.ts`)
e **três superfícies ganharam conteúdo novo**: a linha de suporte fixa no `ChatBox`
(§4.3), o grupo "Sobre" das Configurações (§4.23) e a frase do `not-ultra` na
Evolução (§4.10). As falas de comida cheia e teto de carinho saíram do
`CompanionHUD` para `petVoice.ts`, e dormir/acordar/borra ganharam fala (§4.2,
§4.2a, §4.2b). A rodada 2 da `squad-arte` trocou o que se vê nos mini-visores
(miniaturas na Loja §4.6, ícones-ficha no Torneio §4.15 e na Corrida com obstáculos §4.14, aura 96²
na Ficha §4.7, `sleep-z` claro sobre cenário escuro §4.2) — o que é aparência fica
no `04-IDENTIDADE-VISUAL.md`; aqui entra só o símbolo que decide o que se vê.
⚰️ `src/components/EvoTrail.tsx` continua morto — foi apagado em `7ea27825`
(delta anterior, `2580b73a..dc72579e`), não neste; as lápides de §1.4, §4.1 e
§4.10 já valem.

**O que a Fase 2 (identidade "O Visor", 16–20/09/2026) mudou NESTE documento**:
pixel só existe dentro de um vidro (`Viewport`/`MiniGlass`/`GameVisor`); tudo o
resto virou vetor sobre tokens `--sm2-*` e ícones Material Symbols. Isso é
assunto do `04-IDENTIDADE-VISUAL.md`. O que entra aqui é só o que mudou de
**fluxo**: passo novo no ritual grátis (`REVEAL_DEMO`, §2.3), o Brincar que saiu
do card e virou célula do deck (§4.2, §4.14), a trilha `EvoTrail` que morreu
(§1.4, §4.1, §4.10), a lista do dia que ganhou dono (`DailyRituals`, §4.1), o
`EditModal` que deixou de criar (§4.5, §4.13), o toque no visor da Evolução que
evolui (§4.10), a cerimônia como `role="dialog"` (§4.11), `hideMetrics` chegando à
`StatsPage` (§4.8), a escada do widget em inglês e o contador que some no zero
(§5.1) e o overlay com ícones em vez de emoji (§5.2). Fonte de decisão por
fluxo: `docs/design/DECISOES-WIREFRAME.md` §18–§31.

A medição por percurso real mais recente é de **19/08/2026**
([`../INVENTARIO-TELAS.md`](../INVENTARIO-TELAS.md), 114 superfícies contadas). O que
mudou depois dela está medido aqui no código e marcado com a data.

---

## 1. Mapa de navegação

> **Reescrito em 24/09/2026 (minimal-ui F6).** A navegação de 5 abas
> (`BottomNav` + `ActivitiesPage` + `ShopModal` como página) saiu nas fatias
> F1–F5 da minimal-ui (`docs/design/minimal-ui/`, PRs das fatias F1–F5). O que
> segue descreve a navegação **Home + Mapa + 6 áreas**. As seções de §4 que
> ainda citam `currentView === '<aba>'` descrevem o CONTEÚDO da tela, que
> continua o mesmo; o caminho até ela é o desta seção.

### 1.1 O estado que decide a tela

Não existe roteador. A tela vem de **um** estado no `src/App.tsx`, com o tipo
definido em `src/navigation.ts`:

```ts
export const AREAS = ['mercado', 'jogos', 'arena', 'exploracao', 'forja', 'laboratorio', 'hall'] as const;
export const MENU_PAGES = ['settings', 'oracle'] as const;
export type ViewType = 'home' | 'map' | `area:${AreaId}` | `page:${MenuPageId}`;
const [currentView, setCurrentView] = useState<ViewType>('home');
```

Toda troca passa por `goTo(v)` (empilha no `history`; área → área substitui) e
todo voltar por `goBack()`. O grafo do voltar é **uma** função pura,
`viewBack` (`navigation.ts`): área → Mapa → Home; página do menu → Home; Home →
`null` (o voltar é do sistema). O mesmo grafo serve ao voltar da tela
(`AreaTopBar`), ao voltar do navegador (`popstate`) e ao botão físico do
Android. ⚠️ Até 24/09/2026 o plugin do Android era **procurado em tempo de
execução** (`window.Capacitor.Plugins.App`) porque `@capacitor/app` não estava
instalado, e na Home ele chamava `exitApp` — FECHAR o app onde o Android manda
apenas mandar a tarefa para trás. Hoje o pacote é dependência de verdade e o
dono da fiação é `src/utils/androidBack.ts` (`registerAndroidBack`): mesmo
grafo, e na Home `App.minimizeApp()` (com `exitApp()` só se o minimizar
falhar), porque registrar o listener DESLIGA o padrão do Capacitor e sem esse
ramo o voltar na Home travaria o app. Só registra em plataforma nativa
(`Capacitor.isNativePlatform()`) — na web/PWA fica o `popstate`. Réguas:
`src/components/nav/nav.render.test.tsx` e `src/utils/androidBack.test.ts`.

Antes de `currentView` chegar a decidir qualquer coisa, o `App` tem **quatro portões
de tela cheia**, nesta ordem literal (`src/App.tsx`, `showIntro` →
`hasCompletedOnboarding` → `hasCompletedTutorial` → `upgradeRitual`):

```
showIntro            → <IntroScreen>            (retorna, nada mais renderiza)
!hasCompletedOnboarding → <SoulmonOnboarding>   (retorna)
!hasCompletedTutorial   → <GameTutorialFlow>    (retorna)
upgradeRitual           → <SoulmonOnboarding mode="upgrade">  (retorna)
```

### 1.2 Home, Mapa e o menu ícone

- **Home** (`'home'`): um único link para o Mapa, `CornerLink icon="mapa"` no
  canto **SUPERIOR direito** ("Mapa"/"Map"; B2, 02/10/2026 — era o inferior). O header (`HomeHud`) é `[avatar do usuário] [nome do Soulmon] [Mapa]`: desde 07/10/2026 (Tarefa C) o botão de avatar (`ProfileAvatarButton`: foto NPC + moldura) abre `page:settings` e ⚰️ substituiu o sanduíche/`HomeMenuSheet`, cujas linhas viraram: Configurações (`page:settings`, a própria porta), Guia e Créditos em Configurações › Ajuda, Oráculo e "Refazer o ritual" ocultos (`MENU_SHOWS_RITUAL_TOOLS`, em `SettingsPage`); Configurações › Perfil › Editar perfil abre o `ProfileEditor`; a Home mostra só o NOME do Soulmon (B1) — o título do Vínculo ("Companheiro") não é desenhado nela:
  Configurações (`page:settings`), Oráculo (`page:oracle`, oculto), Guia
  (`GuideModal`), Créditos (`CreditsModal`, só se a prop existir) e "Refazer o
  ritual" (só se a prop existir). ⚠️ **Estatísticas saiu do menu em 02/10/2026
  (G2)**: moram só no Laboratório, no lote Santuário do Vínculo (ex-Observatório) (`labTab` `stats`).
- **Mapa** (`'map'`, `src/components/nav/MapPage.tsx`): cena isométrica com as
  6 construções (cada uma um `<button>` que chama `goTo(areaView(id))`), o
  saldo das 3 moedas no canto inferior **direito** (⚠️ ficava no topo até
  24/09/2026, e a arte do "Jogos" pintava por cima dele; hoje `zIndex` 2, e é
  o espelho do link da Home, no esquerdo) e um único link para a Home,
  `CornerLink icon="home"` no canto **SUPERIOR esquerdo** (B2, 02/10/2026; "Início"/"Home",
  `goBack`). Cada moeda é uma **pílula** com a moldura `chip-moeda` do squad
  de arte em 9-slice (`border-image`, miolo opaco) — é moldura de TEXTO, não
  de ícone, então a regra "ícone nunca dentro de box" não se aplica.
- **Páginas do menu** (`page:*`): `AreaTopBar` com "Voltar ao início"/"Back to
  home"; Configurações e Oráculo renderizam as páginas de sempre.

### 1.3 As 7 áreas

> **Divisão atual das áreas (28/10/2026, REGISTRO #187 — vale sobre o resto deste capítulo onde ele disser o contrário).** São **sete** áreas (`AREAS` em `src/navigation.ts`: mercado, jogos, arena, exploracao, **forja**, laboratorio, hall). **A Forja** (EN "The Forge", PT "A Forja"; industrial — produtividade e disciplina) fica abaixo da Exploração no Mapa e tem 4 lotes: Soulsmith (`forja.ferreiro`, ex-Mercado), Oficina do Foco (`forja.oficina`), Caderno (`forja.caderno`) e Refúgio (`forja.refugio`), os três últimos ex-Exploração. **A Exploração** tem Passeio, **Fenda Sem Fim** (`exploracao.fenda`, ex-Arena) e **Calabouço** roguelike (`exploracao.dungeon`, ex-Jogos). **Arena**: Torneio, Arena livre e Guerra de Clãs. **Jogos**: Salão de Jogos e Ateliê da Mente. **Laboratório**: Centro de Evolução, Santuário do Vínculo, Biblioteca e Perfil — o **Arquivo** (`laboratorio.pet`) virou a aba "Arquivo" do lote Perfil e o **Círculo de Amigos** (`laboratorio.amigos`) a aba "Amigos" do lote Salão do Clã (Hall); os dois ids seguem como prédios sem lote (`BUILDING_HOME` em `navigation.ts`: missão, material, atalhos). Ids antigos de prédio redirecionam (`MOVED_BUILDINGS` em `utils/gates.ts`). ⚰️ "A Forja usa fundo e prédios provisórios" valeu até 28/10/2026: o fundo `bg-forja.png` e os quatro `lote-forja-*.png` entraram em `a348d84476` e o resolvedor `resolveArt` já os prefere (tabela abaixo). A Arena abre no Vínculo 3 desde 28/10/2026 (era 5; a Fenda, Vínculo 1, saiu dela).

Toda área é desenhada por **um** componente, `src/components/nav/AreaView.tsx`
(lazy), sob o `AreaTopBar` ("Voltar ao mapa"/"Back to map" + título da área).
Cada uma é uma `AreaScene` (fundo + lotes/construções, sem NPC próprio) e cada
lote abre um `AreaSheet` (folha de baixo). ⚠️ **Até o PR #125 (main
`8110efc5`) o NPC anfitrião morava na `AreaScene`, fixo no rodapé da cena, e
"espiava" por cima da folha por posição absoluta com `top` negativo — hoje ele
saiu da cena e mora DENTRO da `AreaSheet`.** A folha tem altura FIXA em 2/3 da
tela (`height: '66.6667dvh'`, antes era um range `min-height:62%`/`max-height:82%`)
e reserva a metade de cima dela (= 1/3 da tela) para o NPC + balão, numa
`data-area-sheet-npc-zone` com `flex: '0 0 50%'`. A **arte** do NPC agora é
resolvida por SUB-LOJA (lote), não mais por área inteira: `lotNpcArt(areaId,
lotId)` (`src/assets/soulmon/npcs/index.ts`, tabela `LOT_NPC_ART` cobrindo os
17 lotes (medido em 30/09/2026: `jogos:salao`, `jogos:mente`, `jogos:refugio` entram no lugar de `jogos:ppt`/`exploracao:dino`); todos com busto próprio desde 30/09/2026 (leva `npcs-flare`); ⚰️ `PLACEHOLDER_NPC_ART` (a coruja-cervo e o poring) saiu do bundle). Há ainda dois mapas de bustos **sem chamada hoje** — nenhuma tela os desenha, decisão de design pendente do dono (`PERGUNTAS-DO-DONO.md`, NPC-1): `FUNCTION_NPC_ART` (seis NPCs de função: Ambra/onboarding, Iris/oráculo, Faro/conta, Sona/sono, Nuri/cuidados, Tobi/config; fala em `functionNpcVoice`) e `EXTRA_NPC_ART` (15 bustos de ofício, Scoria, Kama, Sable… Selene, Mallo, Kova; fala em `EXTRA_NPC_VOICE`). Nomes dos 17: Medra (`mercado:conquistas`), Tuska (`arena:duelo`), Fanfare (`arena:feira`), Mirk (`exploracao:passeio`, ⚰️ Zeph), Tessela (`jogos:mente`), Bobbi (`jogos:refugio`), Bento (`laboratorio:pet`, ⚰️ Tico — nome de terceiro), Quill (`laboratorio:stats`), Nino (`hall:amigos`), Bastia (`hall:guilda`; era a Marla-árvore até 02/10/2026).
A **fala** (nome + linha) continua vindo de `areaNpcVoice(areaId, language)` —
ainda por ÁREA, não por sub-loja. `AreaSheet` ganhou as props `lotId?: string |
null` e `language: Language` (agora obrigatória):

**Fundos e prédios da rodada 3 (30/09–01/10/2026, arte aprovada pelo dono).** Hall e Laboratório deixaram o degradê de tokens do `AreaScene`: `AreaView` passa `background={HALL_BG}` / `{LABORATORIO_BG}` (`assets/soulmon/areas`, fundos noturnos 760×1344; as posições dos lotes em `areaSheetCopy.ts` › `LABORATORIO_LOTS`/`HALL_LOTS` seguem as clareiras medidas) e os seis lotes ganharam prédio próprio (`lote-laboratorio-*`, `lote-hall-*`; ⚰️ os empréstimos das isométricas do Mercado e de Jogos); Mercado › Conquistas ganhou a torre-treliça (`lote-mercado-conquistas`) e a Feira a tenda-cúpula (`lote-arena-feira`, ⚰️ o empréstimo `lote-loja-conquistas`, que ficou sem consumidor). Os fundos noturnos `fundos-v2` e o tom da Home v2 chegaram em 53 telas (contagem do commit `1c834193`, não remedida aqui); os cinco estágios do Bosque (`bg-guild-*`, `utils/backgrounds.ts`) viraram arte pintada 1200×648 — `GroveVisor`, `GroveMilestoneCeremony` e a prateleira `GuildOwnedShelf` desenham `url(...) center bottom` em vez do degradê — e a campina e as cavernas ganharam o postal que faltava no Passeio (`bgId` deixou de ser `null`). O vidro da Feira é a cena pintada `visor-feira`. O `RebirthModal` abre com o ovo da cerimônia (`OVO_RENASCIMENTO`, `data-rebirth-egg`, 128 px) e diz "Bits, Honra, Créditos" no que não se perde. As formas de linha por galho (`utils/lineFullArt.ts`, `LINE_FULL_ART`, 29 + 40 da rodada 3) e o corpo inteiro do Arauto estão instalados, mas `lineFullArt` está **sem consumidor** (a Masmorra usa só 4 sprites por linha, `DUNGEON_LINE_SPRITES`); os postais das Travessias são 48 PNGs `adv-trv-*` (`utils/adventureArt.ts`).

**Reforma dos lotes + o Soulsmith (07/10/2026, pedido do dono: "Focus, Workshop e Journal estão horríveis, o Hall muito monocromático; Market, Arena e Games são os bons exemplos").** Medido nos PNG (alfa > 20) e na cena de 390×812: nos lotes bons, **~60% dos pixels saturados dos prédios são quentes** (matiz 0–75°/330°+: Itens 60, Decoração 65, Duelo 59) contra o fundo frio, a largura opaca fica entre 25% e 48% da tela e os pés da mesma fila diferem ≤ 2,5 pontos. Nos ruins era o inverso: Oficina 9%, Caderno 13%, Biblioteca 12%, Amigos 18%, **Guilda 4%** de quente (teal sobre teal), Caderno com 30% de largura opaca contra 47% da Oficina e pés a 88%/91% (colados no rodapé, 3 pontos de diferença). Troca, só com arte própria que já estava no repo (`src/assets/dominios/<dom>/predios`, copiada para `assets/soulmon/areas/` porque o contrato de geometria lê só essa pasta): Oficina → `deserto-oficina` (quente 69%), Caderno → `campina-abrigo` (87%), Amigos → `campina-loja` (78%), Guilda → `luz-oficina` (52%), Mente → `akasha-oficina` (pálido, 80% ciano — aqui o ganho é o CONTRASTE com o chão de terra do cogumelo; o cogumelo antigo sumia entre os cogumelos do fundo). A Biblioteca (cassete) ficou. Escala e linha de chão (`left`/`top`/`width`, % da cena): Oficina 28/86/50 → 27/80/50 (larg. opaca 47→46%, pé 88,0→81,7%); Caderno 71/90/40 → 73/82/44 (30→39%, pé 91,2→82,8%: os dois pés agora a 1,1 ponto, eram 3,2); Mente 69/39/52 → 73/38/50 (28→38%, pé 41,2→39,9%, afastada do Salão, que ocupa 9–53% e ela 54–92%); Amigos larg. opaca 33→38%; Guilda 38→51%. O **Ferreiro** (`mercado.ferreiro`, EN "Blacksmith", PT "Ferreiro") ocupa o chão livre do meio-baixo do Mercado (50/83/50 → 46% opaca, pé a 84,2%, 63% quente) e usa `dominios/fogo/predios/lote-fogo-oficina` (lava, a oficina mais coerente de um ferreiro; arte própria pedida em `docs/ARTE-MELHORIAS-FUTURAS.md`). Abre a `EquipmentCard` (PR8b, lazy, **saiu da `StatsPage`**; nada apagado) por `AreaView`; Vínculo mínimo **2** em `BUILDING_GATES`/`_gates.js` (o mesmo da Decoração: o Vínculo 1 é a Loja de Itens e a vitrine abre com o uso); NPC Mallo (`LOT_NPC_ART`/`LOT_NPC_VOICE`, busto `npc-f-ferreiro` já no bundle). O aprimoramento de equipamento é de outra frente; marca de missão também.

**Mapa interno (29–30/09/2026, pedidos do dono).** (1) **Ícone de mapa no voltar:** o `AreaTopBar` das áreas recebe `icon='map'` (desde 30/09/2026 o ícone ILUSTRADO `PixelIcon name="mapa"` a 32px — o mesmo do `CornerLink` da Home —, ⚰️ o glifo `map` da `NavGlyphs`) — o ícone diz o DESTINO; Pet/Biblioteca/menu da Home seguem com `arrow_back` (voltam à Home), ainda pelo `NavGlyph`. (2) **Fundo full screen:** a `AreaScene` é `position: fixed; inset: 0; zIndex: 0` — o fundo pintado cobre a tela inteira, atrás do topo (safe-area) e do rodapé; lote e clareira usam a mesma caixa (a correspondência `left/top` em % não escorrega em nenhuma proporção). O topo sobe com `overScene` (tinta clara fixa `#E9F5F2` + degradê escuro sob ele, sem box no ícone) e nada rola. (3) **Topo escondido sob camada:** com folha (`AreaSheet`), jogo ou duelo abertos o `AreaView` avisa por `onLayerChange`, o `App` guarda `areaLayerOpen` e passa `covered` — o topo fica `visibility:hidden` (R1: não compete com o ✕ da camada). (4) **NPC 1,4×:** `src/components/nav/npcScale.ts` › `NPC_SCALE = 1.4` sobre o teto de largura de 46% (`NPC_MAX_WIDTH_PCT` = 64,4%); a ALTURA segue presa à zona de 1/3 da tela, então em tela baixa o ganho fica abaixo de 1,4×; o balão ficou 13px e não passa do topo em viewport baixa (R2).

**Mapas encaixados nas marcas do dono (29/10/2026, `bd752dea96`, `5cd9c0965c`, `bddec535a7`, `2b2fe9fab4`).** (1) **Mapa principal:** `AREA_POS` (`MapPage.tsx`) ganhou `width` por zona — cada construção ocupa a ilha dela no `bg-mapa` (padrão 34%): Exploração 30,3%, Forja 30,7%, Arena 29,4%, Hall 30,8%; Mercado, Jogos e Laboratório ficam no padrão. A **Forja** é a sétima zona (`mapa/zona-forja.png`, v3 de 29/10/2026: fundição de pedra no estilo do mapa interno; `mapa/zonas.ts` a resolve). (2) **Caixas medidas pelo alfa:** `LOT_ART_BOUNDS` (`utils/areaLotGeometry.ts`) é a caixa OPACA (alfa > 20) de cada prédio — foi remedida nos lotes novos da Forja, do Laboratório e do Hall; `LOT_HIT_INSET` é o miolo de toque (a arte fica inteira, só o alvo encolhe, e o contrato `areaLotGeometry.contract.test.ts` mede o mesmo retângulo que o botão real `data-area-lot-hit`). (3) **Rótulo colado na base desenhada:** `lotLabelLift` sobe o rótulo `(1 − base da caixa opaca) × 100 − 2` % da largura do lote (o botão do lote tem `containerType: 'inline-size'` e o `top` do rótulo usa `cqw`), em vez de deixá-lo no fim da caixa transparente; `LOT_LABEL_OFFSET` desloca o rótulo à mão onde um vizinho o cobriria. As posições `left/top/width` dos lotes vivem em `areaSheetCopy.ts` (Mercado, Arena, Laboratório, Hall) e `playAreaLots.ts` (Exploração, Forja, Jogos), com a data e o motivo de cada ajuste no comentário do lote.

**Viewport do Mapa principal (09/10/2026).** A página do Mapa ocupa o espaço disponível do `main` sem padding próprio, com altura flexível e `overflow:hidden`; o `main` zera padding e limita o scroll só quando `pane === 'map'`. O teste `MapPage.layout.render.test.tsx` verifica que o mapa não introduz margem nem scroll.

| Área (`AreaId`) | Rótulo PT / EN | Lotes → o que a folha abre |
|---|---|---|
| `mercado` | Mercado / Market | Itens, Decoração, Background (abas por moeda, `MercadoSheets` + `utils/mercadoCatalog.ts`) · Conquistas · **Cambista** (`cambista`) · **Restaurante** (`restaurante`, `RestauranteSheet`) — `MERCADO_LOTS` em `utils/areaSheetCopy.ts` |
| `jogos` | Jogos / Games | **dois prédios** (`JOGOS_LOTS` em `playAreaLots.ts`; o Refúgio mora na Forja): **Salão de Jogos** (`salao`, `SalaoSheet`; `SalaoGame` = `match3`, `dino` (Corrida de obstáculos), `ppt`, `barrage`) · **Ateliê da Mente** (`mente`, `MenteSheet`; `MenteGame` = `eco`, `zip`, `selo`, `redil`) — §4.14 |
| `arena` | Arena | Torneio (`TournamentPage`, com a loja de Honra — a moeda `emblems`, rótulo "Honra"/"Honor" desde 30/09/2026, `REGISTRO-DE-DECISOES.md` §17; ⚠️ reverte a D3 de 23/09/2026, que mantinha "Emblemas"; só o rótulo mudou, o campo `emblems` e `EMBLEMS_PER_WIN` ficam, e os emblemas de CONQUISTA da Ficha não mudaram de nome) · **Arena livre** (`duelo`, `DueloSheet` → `ArenaGame`; sorteio geral e *Sortear de novo* — Delta de 28/10/2026) · **Guerra de Clãs** (`guerra`, `GuildSheet room="guerra"`). Os três abrem no Vínculo 3. ⚰️ O lote **Feira** saiu da Arena para o Hall (11/10/2026) e a **Fenda Sem Fim** voltou para a Exploração (#187). Layout (29/10/2026, `c1bcb6e275`, `2b2fe9fab4`): Torneio à esquerda, Arena livre na borda direita (o rótulo dela desloca −28 px, `LOT_LABEL_OFFSET`; as duas ficaram maiores e mais baixas) e a Guerra de Clãs, menor, na plataforma de cima (ela e a Arena livre trocaram de lugar a pedido do dono) |
| `exploracao` | Exploração / Exploration | **Fenda Sem Fim** (`fenda`, `MasmorraSheet` → `DungeonGame`; `RiftMap` por "Ver o mapa") · **Calabouço** (`dungeon`, roguelike) · **Passeio / Stroll** (`passeio`, desde `3532ccf5`, clareira da direita; NPC Lisel, `exploracao:passeio`; prédio próprio — a ilha flutuante com arco de raízes, `lote-exploracao-passeio`, desde a leva `lotes-v2` de 30/09/2026; ⚰️ o placeholder da galeria de cenários e o nome Zeph): folha `PasseioSheet` (lazy; **desde 08/10/2026 a experiência inteira do Passeio mora AQUI, no NPC Lisel** — a Home só lista a linha "Take a stroll", ver §50-B do 02) — postais das regiões abertas para escolher o destino (casa inclusa) e, se não escondidas, as Travessias (a ativa com "Fiz" / "Trocar" / "Deixar pra lá", os "Fiz" guardados, as regiões em névoa sem número) e o link "Esconder/Mostrar Travessias"; sem jogo em tela cheia. Com destino ≠ casa, a Home mostra 🎒 nas costas do pet (`CompanionHUD` › `walkingTo`, sem bloquear gesto). Regra: [02 §43](02-REGRAS-DE-NEGOCIO.md#aventura) |
| `forja` | A Forja / The Forge | **cinco prédios** (`FORJA_LOTS` em `playAreaLots.ts`; o quinto, **Hexsmith** (`hexsmith`, tablado de cima à direita), está descrito no delta de 01/11/2026): **Soulsmith** (`ferreiro`, `AreaSheet` com a Vitra (retrato + fala) e a `ForgeCard` em lista DENTRO dela, rolável, ✕ único, tablado de cima à esquerda; desde 23/11/2026, REGISTRO §506; ⚰️ a folha intermediária `SoulsmithSheet` e a tela cheia do #1130 saíram) · **Oficina do Foco** (`oficina`, tablado do meio à direita; desde 08/11/2026, REGISTRO §247, abre o quadro `FocusBoard` — card Sessão + 6 cards de chave — e a jornada em tela cheia `JourneyScreen`; ⚰️ `PrepararFocoSheet` e `OficinaSheet` foram apagadas em `5b3c6105b`) · **Caderno** (`caderno`, `CadernoSheet`) · **Refúgio** (`refugio`, `RefugioSheet`) — os três últimos vieram da Exploração/Jogos. ⚠️ A Forja tem arte PRÓPRIA desde 28/10/2026 (`a348d84476`): o fundo `bg-forja.png` e `lote-forja-{ferreiro,oficina,caderno,refugio}.png` assumem sozinhos pelo resolvedor `resolveArt` (`FORJA_BG`, `FORJA_LOT_ART`); ⚰️ "fundo e prédios provisórios" valeu até esse commit (o comentário do código ainda diz isso) |
| `laboratorio` | Laboratório / Laboratory | (31/10/2026: no Drive (id `biblioteca`), tocar num Soulmon de outro jogador abre o modal com TODAS as formas já vistas — sprite, estágio, elemento, a atual marcada; REGISTRO §210) **quatro prédios** (`LaboratorioLotId`, `areaSheetCopy.ts`): **Centro de Evolução** (`evolucao`; o lote seleciona a aba por `labTab`, e traz o "Gerar a aparência de novo" — Delta de 27/10/2026), **Vínculo** (`stats`, o Santuário do Vínculo — rótulo curto desde 20/10/2026), **Perfil** (`perfil`, Vínculo 2) e **Drive** (`biblioteca`, rótulo "Drive" em `LABORATORIO_LOTS`; `LibraryPage` — veio do Hall em 19/10/2026, REGISTRO §104). O **Arquivo** (`laboratorio.pet`) virou a aba "Arquivo" do Perfil. Layout (29/10/2026, `4876752463`, `bddec535a7`): Biblioteca, Vínculo e Centro de Evolução ocupam mais a plataforma de cada um (`LOT_HIT_INSET` tira das bordas da Biblioteca e do topo do Centro o alvo de toque que roubava o do vizinho) |
| `hall` | Cidadela / Citadel (id `hall`; ex-Hall, renomeada em 10/11/2026, REGISTRO §278) | **três prédios, um por plataforma do fundo** (`HALL_LOTS`, D-50): **Feira** (`feira`, NPC Fanfare, `GuildSheet room="feira"` — [§4.26](#guilda-tela)) · **Grove** (`grove`, `room="grove"`) · **Salão do Clã** (`guilda`, NPC Bastia, `room="salao"` + abas Clã/Amigos). ⚰️ A Biblioteca e o Círculo de Amigos saíram do Hall (a Biblioteca para o Laboratório; os Amigos viraram aba do Salão). Layout (29/10/2026): Salão (−15%) ocupa a plataforma grande de baixo; Feira e Grove, uma plataforma de cima cada (o topo do Salão perde 25% de toque para a torre dele não roubar o do Grove) |

**Passeio — missões do dia (04/10/2026).** O lote do Passeio leva a marca de missão
("!" = missão do dia por fazer ou em andamento; nada depois do "Fiz"). **Marcas de missão
(07/10/2026, `utils/questMarks.ts`):** o card de missões saiu da Home; todas as missões moram na
folha do ícone do canto direito, e cada local (ícone, Passeio, Torneio, Conquistas) mostra "!"
com missão disponível e "?" com missão pronta — com as duas, só o "?". **Cor (07/10/2026, dono: "Missão semanal fica com ! e ? azul"):** as marcas das missões SEMANAIS (aba Missões do Torneio, seção "Da semana") são azuis (token `--sm2-primary-ink`); Passeio e Conquistas seguem amarelas; as permanentes só acendem "?" quando prontas (nunca "!"); o ícone do canto herda o tom da marca vencedora. Dentro da folha: os destinos, e em Travessias os 3 cards do dia (postal da
região, título, área) — tocar abre o ato, a versão pequena e "Escolher esta"; escolhida, vira o
card da missão com "Fiz" e "Recuar". Depois do "Fiz": "esta noite o Soulmon viaja para
<região>" e, no relatório do dia seguinte, a historinha da viagem. O total ("Marcos de
Aventura · N") aparece discreto a partir de 1. Textos explicativos ficam atrás do `InfoTip`.

A linha de resumo de cada área é `areaHint` (`navigation.ts`): é uma frase curta escrita à mão, não derivada das listas de lotes (a de Jogos ainda cita o Refúgio, que mora na Forja); o que há em cada área sai das listas de lotes.

Rótulos: `areaLabel` (`navigation.ts`); lotes: `utils/areaSheetCopy.ts`
(Mercado, Arena, lote único de Laboratório/Hall) e `utils/playAreaLots.ts`
(Exploração, Jogos). Os jogos montam **por cima** da área e voltam a ela no
`onExit`. `PlayGame` (`AreaView.tsx`) = `'masmorra' | SalaoGame | MenteGame | RefugioGame`. Réguas: `areaShell.render.test.tsx`, `areaLabHall.render.test.tsx`,
`play/playArea.render.test.tsx`, `mercado/MercadoSheets.render.test.tsx`.

⚰️ **Saíram na minimal-ui**: `BottomNav.tsx` (F1), `ActivitiesPage.tsx` e
`ShopModal.tsx` (F5), a tela `ItemsWindow` (pastinha, F6 — a Mochila da Home,
`home/Mochila.tsx`, é a entrada de item desde a F2; o arquivo ficou só com os
helpers `getFoodName`/`getFoodDesc`).

### 1.4 Diagrama

```
[splash do index.html]  (estática, some no 1º frame — main.tsx)
        │
        ▼
  IntroScreen ──(onFinish)──▶ SoulmonOnboarding ──(onComplete)──▶ GameTutorialFlow ──(onComplete)──▶ app
                                    │                                        (handleCompleteTutorial)
                                    └─ mode='upgrade' (compra no meio do jogo) ──(onRevealed)──▶ app

   Home ('home') ──CornerLink mapa─▶ Mapa ('map') ──construção──▶ área ('area:<id>')
    │  ▲                               │  ▲                          │  (AreaTopBar voltar → Mapa)
    │  └──────── CornerLink home ──────┘  └──────────────────────────┘
    │                                        área ─lote─▶ AreaSheet ─▶ jogo por cima (onExit volta)
    ├── avatar ▸ page:settings (Perfil › Editar perfil; Ajuda › Créditos) (voltar → Home)
    │                               · Guia · Créditos · Refazer o ritual (modais)
    ├── FILA 1: intersticiais (um por vez, tela cheia)
    │     (ordem e ids: `PRESENTATION_ORDER`, §3.1)
    │
    └── FILA 2: slot de avisos da Home (só o primeiro; resto vira "+N")
          firstDay → refugio → hp → incubacao → semanal → triagem → priming → recomeco → carga → termos
```

Não há mais `setCurrentView('<literal>')` espalhado: os três únicos
`setCurrentView` do `App.tsx` estão em `goTo`, `goBack` e no `popstate`
(medido em 24/09/2026 com `grep -n "setCurrentView(" src/App.tsx`).
**O Oráculo agora é alcançável** (menu da Home → `page:oracle`); a nota de §4.9
de que ele era inalcançável vale só até a F1.

---

### 1.5 Convenção de voltar e fechar (I3, 02/10/2026)

Três gestos, três lugares — valem para toda tela, folha e diálogo do app:

| Gesto | Quando | Onde | Peça |
|---|---|---|---|
| **Voltar** | sair de uma sub-tela para a anterior | seta no canto superior ESQUERDO, ACIMA do título | `BackArrow` (`arrow_back`); em folha com sub-tela, `ModalSheet onBack` |
| **Fechar** (modal/folha simples) | descartar uma folha que não encerra conteúdo significativo | MESMO lugar do voltar, ícone `close` | `BackArrow icon="close"`; já embutido em `ModalSheet` e `RitualDialog` (`closeSide="start"`, padrão), `AreaSheet` e `Mochila` |
| **Encerrar atividade** | fechar ENCERRA algo em andamento (luta, minijogo, run) | X no canto superior DIREITO | `GameHeader` (jogos) e `RitualDialog closeSide="end"` (pesadelo) |

**Minijogos e lutas (`GameHeader`, `BattleStage`).** O ✕ só vai para a DIREITA enquanto há partida em andamento (`activity`/`exitConfirm`); ocioso (lobby, carregando, erro, resultado, formulário) ele vira o ✕ do canto superior ESQUERDO (`data-game-close-start`) e, havendo `onBack`, só a seta de voltar. Quando sair PERDE progresso, `exitConfirm` abre o diálogo "Continuar / Sair" e `onPauseChange` pausa a partida (Dino, Troca, Bolhas, Masmorra e Arena pausam; o Eco e o Picross não têm relógio). Sem confirmação, por não perderem nada: Pedra-Papel-Tesoura em 0×0, Respiração (sessão de bem-estar) e Bolhas no modo calmo; a Revisão grava a cada resposta.

**Classificação das superfícies (auditoria de 04/10/2026):**

| Superfície | Classe | Como fica |
|---|---|---|
| `ModalSheet` (Guia, Glossário, Renascimento, Triagem, Edição, Criação, Ajustes de IA, créditos…) | fechar-modal | ✕ à esquerda; sem botão "Fechar/Voltar" de texto no pé (Guia, Glossário e a Pilha perderam o deles) |
| `ModalSheet onBack` (Renascimento em confirmação, aviso do catálogo) | voltar | seta à esquerda; o "Voltar/Agora não" do pé do Renascimento saiu |
| `RitualDialog` (relatório do dia, sonho, descanso, 1ª tarefa, jogador) | fechar-modal | ✕ à esquerda (`closeSide="start"`); o "Fechar" de texto do jogador saiu |
| `RitualDialog closeSide="end"` (Pesadelo) | encerrar-atividade | ✕ à direita |
| `AreaSheet`, Mochila, lightbox de fundo | fechar-modal | ✕ à esquerda |
| Minijogos e Masmorra/Arena/Duelo | encerrar-atividade | ✕ à direita + confirmação quando perde progresso |
| Lobby/erro/resultado dos jogos | fechar-modal | ✕ à esquerda (o "Voltar" de texto da Arena saiu) |
| Tutorial do primeiro jogo, ferramenta do Oráculo (dev) | voltar / fechar | seta/✕ no topo esquerdo (o "Voltar" de texto saiu) |
| Cerimônias (evolução, marco, bosque) e "Entendi" | reconhecimento | CTA primário no pé (ação, não saída) |
| Ofertas ("Agora não": check-in, Desbloquear conta, Instalar, Proteger progresso, Boas-vindas, Leitura nova) | recusa | CTA no pé — é recusa de oferta |
| "Cancelar/Salvar" (Edição, Criação, Confirmar) e "Voltar" do apagar conta | decisão | par de ações com consequência; o ✕ do topo também existe |
| Banners e cards (aviso de HP, convite do relatório, relatório da semana, busca do catálogo, remover passo) | dispensar-inline | ✕/"Fechar" no próprio card; não é modal |

O contrato `src/components/ui/voltarFechar.contract.test.ts` reprova um ✕ novo fora desta tabela e um ✕ de base à direita fora do ramo `end`.

Folhas de BASE (`ModalSheet`, `AreaSheet`, Mochila) entram SUBINDO (`translateY(100%)→0`, 260 ms, com o véu em fade de 220 ms; classes `sm2-sheet-rise`/`sm2-sheet-fade` do `index.css`). Só a entrada anima — a saída continua instantânea, para o foco devolvido do `useDialogA11y` não esperar. Movimento reduzido: aparece direto (regra no bloco canônico do `index.css`).

## 2. Primeira abertura, passo a passo

### 2.1 Splash estática do `index.html`

- **Chega por**: carregar a página. É HTML puro, pintado **antes** do bundle.
- **Sai para**: `main.tsx` a remove — `requestAnimationFrame` duplo adiciona a
  classe `done` e o `transitionend` chama `remover()`; um `window.setTimeout(remover, 1200)`
  é agendado **fora** do rAF, como rede de segurança.
- **Aparece quando**: sempre. `<div id="splash" class="sm2-visor sm2-splash">` com UMA barra fina turquesa (`.sm2-loadbar.sm2-loadbar-boot`, `role="progressbar"` `aria-busy`) — a MESMA do componente `LoadingBar` (REGISTRO §50, 14/10/2026). ⚰️ A chama, o wordmark, `LOADING DATA...`, `SOUL_LINK ESTABLISHED` e os três cristais saíram do `index.html` (`grep -c '<rect' index.html` → 0, 29/10/2026); o `aria-hidden` também saiu — a barra se anuncia.
- **Estados**: **erro de WebView** — um `<script>` inline testa
  `CSS.supports('color','oklch(0 0 0)')`, `color-mix` e, desde `42b07bec`
  (decisão #19), **`CSS.supports('selector(&)')`** — o aninhamento CSS que o
  `src/index.css` usa em mais de cem regras (`grep -c "^\s*&" src/index.css` → 101, 21/09/2026; o comentário do `index.html` diz 122) só existe a partir do Chromium 112, e um WebView
  111 passava no teste antigo e abria o app sem hover/foco/variante (pior que a
  tela branca, porque parece bug nosso); falhando, ele monta um
  aviso bilíngue ("Precisamos de uma atualização" / "An update is needed") no
  `#root` **e remove a splash**, senão o aviso ficaria por baixo dela para sempre.
  **Desde `a6c1cd8a` o aviso tem DOIS ramos por plataforma** (skeptic #4 /
  design D1–D4, QA Rodada 1): o ramo Android exige a marca de WebView no UA —
  **`/; wv\)/`** ou o UA antigo `Version/x.y … Chrome/` (desde `592e2c14`,
  `00-skeptic-r2` #5; ⚰️ `/Android/i` sozinho mandava Samsung Internet e Firefox
  no Android, que NÃO são WebView, atualizar o "Android System WebView") → corpo
  "Android System WebView desatualizado" + **dois `<a>` para a Play** (criados
  por `createElement`, 44 px de altura: "Atualizar Android System WebView" →
  `com.google.android.webview` e "Atualizar Google Chrome" →
  `com.android.chrome`); **não-Android** (iOS/Firefox/desktop) → "Seu navegador
  está desatualizado" + "Atualize o navegador (ou abra o Soulmon em outro mais
  recente)" — ⚰️ antes todo mundo recebia a instrução da Play, que não vale para
  iPhone. Os dois ramos trazem `documentElement.lang` (`pt-BR`/`en`) e um
  `mailto:` de contato (o mesmo endereço de `FEEDBACK_EMAIL` — contrato em
  `tests/indexHtmlGateWebView.test.ts`); a última linha diz "WebView: …" ou
  "Browser: …" conforme o ramo.
  **Idioma**: um segundo script troca só o `aria-label` da barra (`Loading` → `Carregando`)
  quando `navigator.language` começa com `pt` — ⚰️ não há mais texto visível na splash.
- **Prelúdio (até 31/12/2026, UTC)**: `main.tsx` põe sobre a splash a arte `.sm2-abertura-arte` (`aberturaDaTemporada()`, `src/utils/aberturaTemporada.ts`; PT/EN, `cover`, `aria-hidden`), a mesma da intro. Depois da virada a splash volta a ser só a barra.
- **Saída mínima**: a splash também respeita `MINIMO_LOADING_MS` (2 s, `utils/loadingMinimo.ts`) contado do início da navegação; não soma com carga lenta.
- **O que se vê/faz**: nada é clicável.
- **Dono**: `index.html` (`#splash`) + `src/main.tsx` (`remover`).
- **Régua**: `src/security/oldWebview.test.ts` (o aviso em vez de tela branca; ⚠️ o caso "antigo" só falha em oklch/color-mix — `selector(&)` não é exercitado sozinho), `tests/indexHtmlGateWebView.test.ts` (desde `a6c1cd8a`: os dois ramos, os dois links da Play só no Android, `lang`, o e-mail igual ao de `FeedbackLink.tsx`) e `src/security/csp.test.ts` (o hash do script mudou em `42b07bec` e de novo em `a6c1cd8a`, e a CSP em `public/_headers` acompanhou as duas vezes).

⚠️ O rAF sozinho não era rede de segurança: numa aba em segundo plano ele nunca
dispara, e o `setTimeout` agendado dentro dele também não — a splash ficava por
cima de um app já carregado. Corrigido em 27/08/2026 (comentário em `main.tsx`).

(m)=>"### 2.2 `IntroScreen` — a abertura (vídeo de marca ou Prelúdio)\n\n- **Chega por**: "+m.match(/\*\*Chega por\*\*: ([^\n]*)/)[1].replace("a intro abre direto no vídeo + \"Carregando dados...\"","a intro abre direto no vídeo (ou na arte do Prelúdio) + o loader padrão")+"\n- **Sai para**: `onFinish` → `setShowIntro(false)`, depois do `Continuar` (abaixo)."
- **Aparece quando**:

  ```jsx
  if (showIntro) {
    return <IntroScreen onFinish={() => setShowIntro(false)} />;
  }
  ```

- **Estados**: **Prelúdio** — de 01/12 a 31/12/2026 (`arenaSeasonKey` ≤ `2026-12`), a arte única `preludio-{pt,en}.webp` (`img[data-abertura]`, `cover`) SUBSTITUI vídeo, pôster, texto de carga e vidro; fora da temporada volta o vídeo. **erro** — `onError` do `<video>` liga `videoFailed` e a tela cai no mascote + wordmark dentro do mesmo `.sm2-splash` (⚰️ o gradiente Tailwind e o literal `#0b0d16` saíram em `f6a0fadf`, 20/09/2026). **Autoplay recusado** — aparece "Toque para começar"/"Tap to start" e o toque só destrava o vídeo (e liga a música-tema).
- **O que se vê/faz** (regra de TODA tela de loading, 01/12/2026): fica ao menos **2 s** (`MINIMO_LOADING_MS`; não soma com carga lenta); passados os 2 s, e com a carga pronta, entra o `Continuar` (`loading/Continuar.tsx`): botão "Toque para continuar"/"Tap to continue" embaixo (texto branco, negrito, pulsação lenta) cobrindo a tela inteira — **tocar em qualquer lugar continua** — e a contagem **5→1** no canto superior direito (`aria-hidden`); no zero segue sozinha. O loader padrão (`ui/Loader`, §10.2 do manual 04) fica sempre na mesma posição. A saída tem fade de 400 ms. ⚰️ O "Pular introdução" na superfície inteira e o botão "Pular" de 3 s saíram. A **cinemática da 1ª vez** (`IntroCinematica`) continua com o próprio "Pular" no canto.
- **Quando a carga demora**: as telas de loading dos combates e de apresentações (`EntradaCombate`, `LoadingComDicas`, Pesadelo e Sonho bom) esperam a carga até `TETO_LOADING_MS` (10 s, `comPrazo`), mas o vigia da fila de apresentações (`PresentationSlot`) só os descarta em `PRESENTATION_COM_LOADING_TIMEOUT_MS` (60 s; o padrão sem loading é 8 s). Estouro ou erro **pula sem consumir** o evento (`usePresentationQueue.skip`): o Pesadelo e o Sonho bom voltam na próxima abertura.
- **Dono**: `src/components/IntroScreen.tsx`.
- **Régua**: nenhuma.

### 2.3 `SoulmonOnboarding` — o ritual

Dono: `src/components/SoulmonOnboarding.tsx`. Um único estado `step` percorre a
sequência inteira. **Os passos negativos existem para não renumerar o ritual** —
é a mesma razão declarada de `DEMO_PICK`.

| Constante | Valor | O que é | Pulável? |
|---|---|---|---|
| `IDENTITY_STEP` | −6 | portão: "Continue with Google" ou "New User" | não (é o passo inicial) |
| `GOOGLE_STEP` | −9 | aceite dos Termos + 18+ e então o pop-up do Google | volta ao portão (`back`) |
| `EMAIL_STEP` | −8 | e-mail + senha, aceite e 18+ | volta ao portão (`back`) |
| `GOAL_STEP` | −2 | "por que você quer mudar" (`soulGoal`) | **sim** — botão que limpa o campo e chama `next()` |
| `STRUGGLE_STEP` | −3 | "o que te atrapalha" (`soulStruggle`) | **sim**, idem |
| `CHOICE_STEP` | −7 | grátis × completo | não |
| `REVEAL_DEMO` | −4 | **novo em `a1181a5b` (20/09/2026)** — a leitura do caminho GRÁTIS: criatura em silhueta + descrição + oferta `UnlockNudge reason="reveal-demo"`; só renderiza com `demoReading` | é a própria escolha: "Continuar com um personagem demo" e o × "Agora não" levam os dois a `DEMO_PICK` |
| `DEMO_LOCAL_PICK` | −13 | **novo em 07/10/2026** — a escolha dos mesmos 5 iniciais, aberta pelo botão **DEMO** do portão (`IDENTITY_STEP`); escolher chama `onStartDemo(id)` e o `App` abre o jogo sem login, Vínculo 5, só no aparelho (`02-REGRAS-DE-NEGOCIO.md` §62). Código de telemetria 37 (acima de `REGISTER`). O botão só existe quando há auth configurada (sem ela o portão nem aparece) | seta de voltar → portão |
| `DEMO_PICK` | −1 | os **5** personagens iniciais (`PREMADE_CHARACTERS` em `utils/monetization.ts`: `industrial`, `nascente`, `alento`, `vida`, `meteoro` — eram 6 até 07/10/2026) | volta ao `REVEAL_DEMO` quando há `demoReading`; senão ao `CHOICE_STEP` |
| `AGE_BLOCK` | −5 | muro de idade | saída única: `restartFromAgeBlock` |
| `1` | 1 | nome completo | não |
| `2` | 2 | data de nascimento (mapa astral **e** 18+) | não |
| `3` | 3 | hora | não |
| `4` | 4 | cidade (`CityPicker`) | não |
| ⚰️ `FAVORITE_STEP` | 5 | **não renderiza mais nada** — o degrau da criatura favorita saiu em 22/09/2026 (decisão do dono: texto do jogador no prompt só depois do Renascimento). A constante **continua valendo 5** porque `utils/oracleDraft.ts` persiste o `step`, e renumerar mandaria quem retomou um rascunho para a tela errada | — |
| `QUIZ_START`..`QUIZ_END − 1` | 6..11 | as 6 de `ORACLE_QUESTIONS`, uma por página (`QUIZ_END` = 12 é o "primeiro passo pós-quiz", pelo comentário do código). **Desde `a1181a5b` o caminho grátis também passa por aqui** (`flow === 'demo'`): ao escolher a última, `setDemoReading(generateOracle({… answers: nextAnswers}))` e `setStep(REVEAL_DEMO)` em vez de `s + 1` | não (avançam sozinhas ao escolher); `back()` na 1ª com `flow === 'demo'` volta ao `CHOICE_STEP` |
| `REFINE_OFFER` | 12 | a bifurcação do teste longo | é a própria escolha |
| `DEEP_START`..`DEEP_END − 1` | 13..32 | os 20 de `SOUL_TEST_ITEMS` (`DEEP_END` = 33, que é o próprio `GENERATING`) | só quem aceitou |
| `GENERATING` | — | tela de geração — o `role="status"` é o casulo `forming` num `BirthCard`/vidro, pulsando por posição (`55d02ccc`; ⚰️ o corvo e o `Spinner` saíram) | — |
| `ELEMENT_DECIDE` | `SOULMON_INTRO` + 1 | **novo em 20/10/2026 (§157)** — entre `GENERATING` e `REVEAL`. O Oráculo (Iris) diz "seu Soulmon é X, alma de Elemento (, tocada por Secundário): personalidade". CTAs "Gostei" (primário) e "Me deixa tentar de novo" (secundário). O segundo abre "Escolha outro lado": o dominante original + `elementChoiceCandidates`; só nome e descrição, sem pontos. Escolher regera com o MESMO seed + `overrides.dominantElement`. O `requestSprite` só sai no "Gostei". Só no fluxo pago (nascimento e upgrade demo->pago); demo grátis não vê. Fora de `onboarding_step` | "Gostei" segue para `REVEAL`; a escolha volta à decisão com o result novo |
| `REVEAL` | — | `BirthCard` (nome + epíteto + batismo). **Estados do sprite**: `pending='forming'` enquanto `revealEsperando`; passado `REVEAL_WAIT_MS`, `pending='dormant'` (cristal apagado) e a frase "The drawing is still being made — it arrives on its own, later." — nunca arte de reserva | — |
| `REGISTER` | — | apelido (+ tonalidade, no demo) | — |

Fluxo pago antes do `REVEAL` (20/10/2026, §157): Geração -> `ELEMENT_DECIDE` (Gostei / tentar de novo, sem custo de cota, imagem ou Créditos) -> Reveal. A linha "Essência" saiu do cartão do `REVEAL`.

Fluxo pago depois do `REVEAL` (20/10/2026, §156): Reveal -> Hatch -> apresentação do Soulmon (`SOULMON_INTRO`, uma `NpcSequence` de fundo escuro com Pular; a arte é o sprite do reveal ou o casulo) -> app. No upgrade demo->pago a mesma apresentação roda antes do `onRevealed`. Demo grátis não tem.

Os números 1..5 e 6..11 vêm das constantes derivadas
(`QUIZ_START = FAVORITE_STEP + 1`, `QUIZ_END = QUIZ_START + ORACLE_QUESTIONS.length`),
não de literais escritos à mão.

**O degrau 5 é pulado nos dois sentidos** (22/09/2026): `next()` em
`FAVORITE_STEP − 1` (a cidade) vai direto a `QUIZ_START`, e `back()` em
`QUIZ_START` volta a `FAVORITE_STEP − 1`. Cair no 5 mostraria o casco do
onboarding vazio — sem título, sem botão, sem saída. Pela mesma razão, o
inicializador de `step` desvia para `QUIZ_START` o **rascunho salvo antes de
22/09/2026** que estiver parado em `FAVORITE_STEP`.

**Aparece quando**:

```jsx
if (!hasCompletedOnboarding) {
  return <Suspense …><SoulmonOnboarding onComplete={handleCompleteOnboarding} /></Suspense>;
}
```

**O portão de conta (`IDENTITY_STEP`)**

- `next()` **não** atravessa o portão:

  ```ts
  if (step === IDENTITY_STEP || step === EMAIL_STEP || step === GOOGLE_STEP) return;
  ```

  Quem atravessa é `aposAutenticar`, que grava o e-mail, carimba o
  `ConsentRecord` e faz `setStep(GOAL_STEP)`.
- **Sem Firebase configurado o portão não tranca**: `aoContinuarSemConta` existe
  exatamente para isso, e o cabeçalho diz que "falta de configuração vira
  ausência de conta, nunca porta trancada" — mas o aceite e o 18+ continuam
  obrigatórios (`podeAutenticar`).
- **Aviso de conta excluída** (desde `a6c1cd8a`, adendo 11; **reescrito em
  `592e2c14`**, QA Rodada 2 F1/A1/A2): quando o servidor respondeu **410
  `account-deleted`** ao cloud save (a conta foi apagada neste ou em outro
  aparelho), `reagirContaExcluida` (`utils/cloudSave.ts`) guardou o local em
  `CONFLICT_BACKUP`, limpou o save, deslogou e recarregou — e o portão é para
  onde a pessoa volta. `avisoContaExcluida` é um `useState` cujo inicializador
  **lê e apaga** `STORAGE_KEYS.ACCOUNT_DELETED_NOTICE` (uma vez; não reaparece
  na abertura seguinte). **O portão também confere a lápide NO LOGIN, antes de
  qualquer passo do ritual**: `aposAutenticar(mail)` (os dois logins, senha e
  Google) chama `checarContaExcluidaNoLogin` — conta com lápide **não entra no
  "porquê"**: apaga a notice, mostra o aviso, limpa o e-mail e volta a
  `IDENTITY_STEP`. ⚰️ Na R1 a lápide só era vista DEPOIS de a pessoa criar conta
  nova sob o mesmo saveId — 410 → wipe → login → onboarding → 410, em loop, por
  30 dias (FATAL). O aviso hoje é uma `<section aria-labelledby>` com cabeçalho
  **"Conta excluída" / "Account deleted"** e a frase de `mensagemContaExcluida`
  com a data: "Esta conta foi excluída em DD/MM. O servidor libera o e-mail no
  próximo login — tente entrar de novo." (⚰️ "excluída neste ou em outro
  aparelho", sem saída para "se não foi você"). A região
  `<div aria-live="polite" aria-atomic data-account-deleted-live>` existe
  **vazia na primeira pintura** e o texto entra pós-montagem
  (`avisoAnunciado`, `setTimeout(0)`) — senão o leitor de tela não anuncia.
  Idioma por `resolveLanguage`. O `OfflineSeal` cobre o onboarding, o tutorial
  e o upgrade desde `592e2c14` (E1 — ⚰️ o portão não tinha selo; um login
  offline falhava sem dizer por quê). Régua:
  `SoulmonOnboarding.contaExcluida.render.test.tsx`.
- **Estados**: `authEmail === null` = ainda não se sabe (checagem assíncrona);
  `''` = deslogado; string = comprovado. `authOcupado` desabilita o botão, e
  `GOOGLE_SEM_RESPOSTA_MS` (120 000 ms) é a **rede de segurança**: passado o
  prazo o botão volta e uma mensagem honesta aparece, **sem cancelar a promessa
  original**. Erros vêm de `textoErroAuth`, tabelados nos dois idiomas
  (`popup-bloqueado`, `dominio-nao-autorizado`, `sem-resposta`, …).
- **Rascunho**: `readGateDraft()` (de `utils/gateDraft.ts`) devolve objetivo,
  dificuldade e aceite quando o link de e-mail levou a pessoa para fora do app e
  o `App.tsx` recarregou a página.

**Delta 30/11/2026 (Soul Link e mergulho, Início BB):** o `CHOICE_STEP` é a oferta do Soul Link (o desbloqueio completo de sempre, com preço na tela); conta já paga espera o servidor e não a vê. Antes de `PRONTO_STEP` aparecer, `Mergulho` cobre a tela (vídeo, flash, revela o cristal). Ver REGISTRO §P-ONB-SOUL-LINK.

**Free × pago (`CHOICE_STEP`)**

```jsx
onClick={() => { setFlow('demo'); setDemoReading(null); setStep(QUIZ_START); }}   // "Começar agora — é grátis"
onClick={handleUnlockFull}                                                        // "Quero o completo — <precoLabel>"
```

⚰️ Até `a1181a5b` o grátis ia direto a `DEMO_PICK` (`setStep(DEMO_PICK)`). Hoje
responde as 6 perguntas e vê o `REVEAL_DEMO` antes de escolher o personagem
(`REGISTRO-DE-DECISOES.md` §13.19; canvas Onboarding-oráculo,
`DECISOES-WIREFRAME.md` §31). A oferta do `REVEAL_DEMO` compra pelo **mesmo**
`handleUnlockFull`; o × emite `track('unlock_dismiss', { reason: unlockReasonCode('reveal-demo') })`
e a montagem emite `unlock_view` com o mesmo motivo.

`handleUnlockFull` (mesmo arquivo) tem quatro saídas:

1. `!isBillingAvailable()` → mensagem "A compra está disponível no app Android
   (Google Play)…" e nada acontece;
2. `authUsavel && !authEmail` → recusa com "Entre com seu e-mail antes de
   comprar" (a compra manda o `saveId` como `obfuscatedAccountId`, e comprar
   antes do login amarra o recibo a um id que a conta abandona);
3. `result.ok` → `track('purchase', …)`, `setFlow('oracle')` e `setStep(1)`;
4. compra recusada → `setUnlockMessage`, com texto próprio para
   `result.reason === 'cancelled'` ("Compra cancelada.") e outro para o resto.

**O reveal**

O botão "Nascer <nome>" emite `track('reveal_seen', { has_sprite, funnel, duration })`
e então bifurca:

```ts
if (isUpgrade) onRevealed?.(result, revealSprite ?? undefined); else setStep(REGISTER);
```

`REVEAL_WAIT_MS` = 12 000 ms é o teto da espera pelo sprite; passado ele, o
reveal segue só com o texto e o desenho entra pelo acervo depois.

**`mode='upgrade'`**

- **Chega por**: `setUpgradeRitual(true)` — disparado no card da página de
  Evolução quando `gameState.accountTier === 'paid'` e ainda há
  `demoCharacterId`.
- **Aparece quando**:

  ```jsx
  if (upgradeRitual) { return <SoulmonOnboarding mode="upgrade" onComplete={handleCompleteOnboarding} onRevealed={handleUpgradeRevealed} onCancel={() => setUpgradeRitual(false)} /> }
  ```

- **O que muda**: `step` começa em `1`, `flow` já é `'oracle'`, não há portão,
  não há `CHOICE_STEP`, não há `DEMO_PICK` e não há `REGISTER`. `back()` no
  passo 1 chama `onCancel?.()` e volta ao jogo.
- **Régua**: `src/components/upgradeReveal.contract.test.ts`.

**Estados gerais do ritual**: barra de progresso (`.meter` do kit) montada sob
`(step > 0 && step <= lastStep) || step === REVEAL_DEMO` (no reveal demo ela
conta como `REVEAL`: `const progressStep = step === REVEAL_DEMO ? REVEAL : step`);
rascunho do ritual por `readOracleDraft(mode, DEEP_END - 1)` (nunca retoma na
geração ou depois); `generateError` renderiza um `role="alert"` na bifurcação.
"Continuar" inerte é por **superfície** (`aria-disabled`, fora do Tab), nunca
`disabled`/opacidade (`2b334035`).

**Régua**: `SoulmonOnboarding.portao.render.test.tsx`,
`SoulmonOnboarding.batismo.render.test.tsx`,
`SoulmonOnboarding.reveal.render.test.tsx`,
`SoulmonOnboarding.rascunho.render.test.tsx`,
`SoulmonOnboarding.copyRitual.render.test.tsx`,
`SoulmonOnboarding.funil.render.test.tsx` e
`SoulmonOnboarding.oraculo.render.test.tsx` (os dois novos na Fase 2; o ritual
grátis é atravessado nos testes por `src/test/ritualDemo`).

### 2.4 `GameTutorialFlow` — o segundo onboarding

- **Chega por**: o portão `if (!hasCompletedTutorial)`, depois do onboarding.
- **Sai para**: `onComplete(item)` → `handleCompleteTutorial`; `kind` mantém a
  distinção entre tarefa pontual e hábito recorrente.
- **Aparece quando**: `!hasCompletedTutorial`.
- **O que se vê/faz**: três etapas com três pontos: (1) nascimento (uma tela de
  conceito), (2) objetivo + áreas da vida (`CATEGORIES`, 8) e pedido explícito
  de sugestões à API, (3) escolher uma sugestão e decidir entre tarefa única
  ou hábito recorrente. A primeira sugestão vem selecionada como tarefa; hábito
  só é salvo como recorrente após escolha explícita. O texto continua com aviso
  claro antes de sair do aparelho para a IA. Não há tela de confirmação extra.
- **Estados**: **erro/offline** — `fallbackTasks` devolve até 4 tarefas locais
  de dois minutos (`FALLBACK_BY_CATEGORY`); **desde `592e2c14` a falha tem
  nome** (E1, QA Rodada 2): `suggestTasksResult` distingue `offline`
  (`navigator.onLine === false` ou a requisição nem saiu) de `error` (o
  provedor não respondeu), e a tela mostra `<p role="status"
  data-ai-failure="offline|error">` — "Sem conexão agora — estas são sugestões
  locais. Com rede, toque de novo para pedir à IA." / "A IA não respondeu agora
  — estas são sugestões locais. Pode tentar de novo." (⚰️ os três casos —
  offline, erro e vazio legítimo — mostravam o mesmo "não veio sugestão"); vazio
  legítimo não mostra falha nenhuma. O hint "Este texto vai para o provedor de
  IA…" (`data-ai-hint`) **fica enquanto o botão puder ser tocado** (A10; ⚰️
  sumia depois da 1ª busca com o texto ainda saindo a cada toque); **primeira ordenação** —
  `orderCategoriesForGoal` põe na frente a área que o `soulGoal` descreveu, e
  essa ORDENAÇÃO não sai do aparelho (decisão D8). ⚠️ **Mas o campo do objetivo
  nasce pré-preenchido com o `soulGoal`** (`useState(soulGoal ?? '')`), e o que
  está no campo VAI ao provedor de IA quando a pessoa pede sugestões — a
  política dizia que o `soulGoal` não passava por IA (compliance #2, QA Rodada
  1). Desde `a6c1cd8a` o hint sob o campo diz "Este texto vai para o provedor
  de IA se você pedir sugestões." (⚰️ "Seu objetivo é enviado à IA para
  escrever as sugestões."), a tela de conceito diz "O nome da tarefa vai para o
  provedor de IA", e a política §2b declara os dois; provisório "declarar" até
  o dono decidir declarar × cortar (#42). A fronteira tem dono:
  `src/ia.camposEnviados.contract.test.ts`.
- **Dono**: `src/components/GameTutorialFlow.tsx`.
- **Régua**: `src/components/GameTutorialFlow.render.test.tsx` (etapas, escolha
  de tipo, fallback e consentimento) e `textoBilingue.contract.test.ts` para o
  texto bilíngue.

⚰️ As **5 páginas de conceito** (HP, comida/energia, dia perfeito, cocô/banho/sono,
loja/moedas) **não existem mais** — quatro estavam ditas melhor no `GuideModal`, e
o assunto restante virou a constante exportada `SHOP_AND_CURRENCY_PRIMER`.

### 2.5 `FirstDayCard`

- **Chega por**: desde 07/10/2026 NÃO é mais um aviso da Home — é uma **missão**, e missão vive no menu de Missões: `MissionsSheet`, seção "Primeiro dia" (`id="first-day"`), com a marca "!" no ícone de missões da Home (`questMarks().firstDay`). Nunca na lista de tarefas.
- **Sai para**: some sozinho na virada — não tem botão de fechar.
- **Aparece quando**:

  ```jsx
  if (shouldShowFirstDay(gameState.firstDay ?? null, playerDayKey(new Date(), gameState.playerDayTz))) {
  ```

  e a regra é `src/utils/firstDay.ts` (`shouldShowFirstDay`): `false` sem
  progresso, `false` se `p.day !== today`, e `!allGesturesDone(p)`.
- **O que se vê/faz**: três gestos (`FIRST_DAY_GESTURES`) — carinho, comida,
  concluir uma atividade — cada um com uma dica. **Não dá prêmio, não abre modal
  e não cobra.**
- **Dono**: `src/components/FirstDayCard.tsx`.
- **Régua**: `src/components/filaDeAvisos.contract.test.ts` (exige que o cartão
  NÃO volte à fila, que `shouldShowFirstDay(` apareça **uma vez só** no `App` e
  que o `MissionsSheet` o monte) +
  `FirstDayCard.render.test.tsx`.

### 2.6 `WelcomePromptModal`

- **Chega por**: é o **último** da fila de intersticiais.
- **Aparece quando**: `interstitial === 'welcome'` — ou seja, **nada mais está
  aberto**. Ele decide sozinho se tem o que dizer e devolve `null` quando não
  tem, e é por isso que não dá para consultá-lo de fora.
- **Estados**: duas metades independentes. **Instalar a PWA** some com
  `Capacitor.isNativePlatform()`, com `display-mode: standalone`, com
  `PWA_INSTALL_DISMISSED` ou sem `beforeinstallprompt` (há um `setTimeout(800)`
  antes de decidir). **Notificações** exigem `notificationsUnlocked`, que o
  `App.tsx` alimenta com `jaConcluiuAlgo`:

  ```ts
  const jaConcluiuAlgo = useMemo(
    () => (gameState.completedTasks?.length ?? 0) > 0
      || (gameState.activityLog?.length ?? 0) > 0
      || Object.values(gameState.activityStats ?? {}).some(s => (s?.completionCount ?? 0) > 0),
  ```

- **Dono**: `src/components/WelcomePromptModal.tsx`.
- **Régua**: nenhuma específica; a condição de entrada está descrita no bloco da
  fila em `src/App.tsx`.

---

## 3. As duas filas

### 3.1 Fila 1 — os intersticiais (um por vez, tela cheia)

Desde 14/10/2026 (REGISTRO §42) a prioridade é **uma fila central só**: `src/utils/presentationQueue.ts`
(`PRESENTATION_ORDER` + `pickPresentation`, puros), ligada ao React por `src/hooks/usePresentationQueue.ts`, chamada UMA vez no
`src/App.tsx` (`const presentation = usePresentationQueue({ ready, onShow, onDismiss })`; `const interstitial = presentation.current`).
O inventário de quem dispara o quê é `docs/FILA-DE-MODAIS.md`.

```ts
PRESENTATION_ORDER = [
  'welcomeTour', 'homeCoach', 'skinCoach', 'triage', 'valorFeito', 'dungeonReturn', 'feiraEvento',
  'evoStats', 'elementoNovo', 'habitLevelUp', 'bbDemora', 'nightmare', 'dailyReport', 'evoRecap',
  'areaIntro', 'mapTutorial', 'catalogOnboarding', 'dayGoals', 'checkIn', 'fundador', 'earlyAccess',
  'levelUp', 'evolveTask', 'groveMilestone', 'messenger', 'formaCoach', 'pocaoCoach', 'vescaSurvey',
  'diaAtipico', 'catalogLevelInvite', 'stepsInvite', 'visitaLugar', 'weekendInvite', 'groveColheita', 'unlockToast', 'noticeToast',
  PRESENTATION_IDLE]   // PRESENTATION_IDLE = 'welcome'
```

Ordem conferida em `src/utils/presentationQueue.ts` em 29/12/2026 (36 ids, contando `welcome`; em 31/12/2026 entrou `visitaLugar`: 37). ⚰️ `dream` não existe mais como id (sonho e pesadelo dividem a vaga `nightmare`); entraram `habitLevelUp`, `formaCoach`, `pocaoCoach` e `groveColheita`. **Mudou desde `34c8a1b0`** (a lista anterior neste bloco estava defasada desde 16/11/2026): entraram `homeCoach`, `skinCoach`, `valorFeito`, `bbDemora`, `fundador`, `earlyAccess`, `vescaSurvey`, `diaAtipico` e `weekendInvite`; `buildingIntro` virou `areaIntro` (mesma vaga, §4.28); ⚰️ `restSetup` saiu (o horário de dormir virou passo do onboarding, §4.23). `INVITE_IDS` encolheu para `['catalogLevelInvite']`; `stepsInvite`, `weekendInvite` e `vescaSurvey` não são mais "convite fora do início de dia": entram DEPOIS dele, sem gastar o teto, e só o Soulmon dormindo (`HELD_WHILE_ASLEEP`) os segura.

**Condições de `habitLevelUp`, `formaCoach`, `pocaoCoach` e `groveColheita`** (`src/App.tsx`, 29/12/2026):

```
habitLevelUp  = habitLvUp !== null   // gravado só ao ACEITAR o catalogLevelInvite de SUBIR, com nivelDe(atividade) < 3

vescaCoachPode = !demo && hasCompletedOnboarding && hasCompletedTutorial && !showIntro
              && currentView === 'home' && jogadorOcioso && evolutionCeremony === null && pocaoCena === null
formaCoach    = vescaCoachPode && buildingGateFor('laboratorio.evolucao', nivel).open && formaParaEnsinar(gameState)
pocaoCoach    = vescaCoachPode && pocaoParaEnsinar(gameState, temArtePropria && accountTier === 'paid')

groveColheita = shouldShowGroveColheitaConvite({ active: onboarding && tutorial, demo, colhivel, visto, saveId, dia })
              && currentView === 'home' && !showIntro
```

`formaParaEnsinar`/`pocaoParaEnsinar` (`utils/vescaCoach.ts`): uma vez cada (`coachSeen`) e nunca na mesma abertura de outro tutorial; a forma não é ensinada com cristal ou poção ativos; a poção só se criaria uma forma ainda sem arte. O Grove convida no máximo 1×/dia do jogador (`utils/groveColheitaConvite.ts`, visto local gravado ao mostrar), só com fruto colhível.

**Os ids da fila de apresentação que nascem fora do início de dia (09/12/2026; tudo `não percorrida`).** "Pronto" é o que o `App.tsx` passa em `readyFor(...)`; o "visto" é gravado AO MOSTRAR; a saída pelo voltar do Android é o `onDismiss` do id.

| id | Onde nasce | Aparece quando (condição do código) | Quem consome | Como some |
|---|---|---|---|---|
| `homeCoach` | `coachElegivel` + `startHomeCoach()` (`utils/homeCoach.ts`); tela `components/coach/HomeCoach` sobre o `CoachMark` | `!demo && hasCompletedOnboarding && hasCompletedTutorial && !showIntro && currentView === 'home' && !bbNoCristal` e `shouldStartHomeCoach({ coachSeen, firstDayIsToday: primeiroDiaAtivo, completedSomething: jaConcluiuAlgo })`: só no dia do onboarding, sem nada concluído e sem `home:ambra` em `coachSeen`. Cria a tarefa "Conheça seu Soulmon" (`ensureMeetTask`). Pronto desde o MESMO render, para um popup (ex.: Fundador) não entrar na frente. 2ª posição da ordem: segura a fila até acabar | `HomeCoach` (passos `task` → `folder` → `feed` → `energy` → `shower` → `plus` → `later` → `avatar` → `help` → `welcome`; cada passo de ação só avança pelo gesto real, via `avisarCoach`) | "visto" (`markCoachSeen`, `home:ambra`) ao MOSTRAR: visto, pulado ou interrompido nunca volta. Sai pelo último passo, `onPular`, Esc ou voltar (`encerrarCoach`) |
| `skinCoach` | `skinCoachElegivel` + `shouldStartSkinCoach` (mesmo arquivo); tela `components/coach/SkinCoach` | `HOME_SKINS_ATIVAS && !demo && hasCompletedOnboarding && hasCompletedTutorial && !showIntro && currentView === 'home' && !bbNoCristal`, e: sem outro tutorial nesta abertura (`houveTutorialNestaAbertura`), fora do dia do onboarding, com a skin `rosa` na mão e não equipada, sem `home:skin` em `coachSeen`. O onboarding desta abertura conta como "tutorial da vez" (`marcarTutorialNestaAbertura`) | `SkinCoach` (ensina a trocar a skin da Home) | "visto" (`home:skin`) ao MOSTRAR, UMA vez na vida; sai por `onFim` ou voltar (`setSkinCoachAberto(false)`) |
| `valorFeito` | `valorFeito !== null`, preenchido no handler de concluir hábito (`App.tsx`) | só por TOQUE: concluir um hábito com meta (`catalogId` com `meta` no nível) grava o valor (`valorDoCheck`) e mostra o toast "<meta> registrados" com a ação **Ajustar**; tocar nela abre o modal com `{ id, dia, valor, meta }` | `ValorFeitoModal` ("Quanto você fez?", SPEC-v5 §3b) | nada é gravado ao mostrar. **Salvar** grava `registrarValor` em `habitRhythms[id]` e mostra o toast "Salvo"; **Manter a meta** / voltar = `setValorFeito(null)` |
| `bbDemora` | `bbEspera.demorando` (`hooks/useBBExclusivo.ts`) | `bbEspera.demorando && currentView === 'home' && evolutionCeremony === null` (nunca por cima de outra folha). `demorando` = o bebê (`bb`) está no cristal sem arte, `quer` (passaram `BB_DEMORA_MS` = 180 s, ou o servidor liberou a escolha), o servidor respondeu a oferta, a soneca (`BB_ESPERA_ATE`) já passou e a conta é paga (`accountTier === 'paid'`, ou a flag interna `paga`, ligada quando o servidor confirmou o tier pago ou devolveu `sprite-form-cap`). 4ª posição depois de `elementoNovo` | `BBDemorando` (dois botões: esperar, ou ficar com o bebê genérico via `pegarGenerico`, dourado se a oferta diz) | **Esperar** (e o voltar) = `esperar()`: grava `BB_ESPERA_ATE` e some por `BB_SONECA_MS` (6 h); escolher o genérico grava `bbGenerico` (`aplicarBBGenerico`) |
| `earlyAccess` | `eaPend` = `earlyAccessPendentes(gameState)` + `natalPendentes(gameState)` (o prêmio de Natal usa o MESMO id) | `eaPodeAbrir` = `hasCompletedOnboarding && !showIntro && !isDemoMode && currentView === 'home' && !bonusIntroOpen && (retroFechada \|\| !needsWeeklyRetro) && eaPend.length > 0`. Os prêmios vêm do SERVIDOR (resposta do save, `assinarEarlyAccess`): 3 dias ativos = fundo `ea-fundo`, 7 = moldura, 14 = skin de widget `ea_dezembro`, 21 = decoração `furn-ea-farol`, contados de 01/12/2026 a 31/12/2026 (Brasília). Logo depois do `fundador`, fora do teto de 3 | `EarlyAccessAvisoModal`, UM por prêmio (o próximo abre ao fechar o anterior) | "visto" gravado ao FECHAR (`eaAvisados`, aditivo). **Equipar** aplica (fundo/moldura/skin do widget) e fecha; ✕ ou voltar só fecha (`fecharEaAviso`) |
| `vescaSurvey` | `surveyAutoOpen`/`surveyAutoPronto` (`hooks/useVescaSurveyAuto.ts`) | `surveyAutoOpen \|\| (surveyAutoPronto && currentView === 'home' && evolutionCeremony === null)`; `surveyAutoPronto` = o servidor diz `eligible`, não `done` e há save na nuvem (2ª rodada, 27/12/2026: toda conta; a 1ª era só beta), com `!demo`, onboarding e tutorial feitos, `!primeiroDiaAtivo`, `Toaster` montado, `!showIntro`, `!bbNoCristal`, `!chocarAberto` e sem `grants[SURVEY_AUTO_GRANT]`/`grants[SURVEY_GRANT]`. Fora do teto de 3; segurado pelo Soulmon dormindo (`HELD_WHILE_ASLEEP`). Depois de `messenger`, antes de `diaAtipico` | `VescaSurveyDoor` (a pesquisa da Vesca; a porta na Vesca continua a existir) | "visto" ao MOSTRAR (`grants['pesquisaVescaAuto2_2026_12']`): fechar não perde a pesquisa. Sai por `onAutoClose` ou voltar (`setSurveyAutoOpen(false)`) |

**Pesquisa da Vesca, 2ª rodada (27/12/2026).** `components/VescaSurvey.tsx` › `VescaSurveyDoor`: botão no menu do Centro de Evolução e o mesmo modal pela fila. Quatro perguntas (`surveyQuestions`: `help`, `extras`, `nps`, `visuals`), um texto livre (até `SURVEY_TEXT_MAX` = 500) e a escolha do elemento; "Enviar e receber a poção" entrega uma poção por conta (`applySurveyPotion`, `grants[SURVEY_GRANT]`). Respondida, a porta some; na demo não existe.

Régua: `src/utils/presentationQueue.test.ts` (ordem sem repetição, `PRESENTATION_IDLE` por último), `src/components/filaDeAvisos.contract.test.ts`. Inventário de quem dispara o quê: `docs/FILA-DE-MODAIS.md` §2.

**Início de dia (19/10/2026, REGISTRO §110–§112):** o Soulmon aparece DORMINDO na 1ª abertura de cada dia e um toque no "Acordar" o acorda (gesto, não modal; `utils/dayWake.ts`; só o pet e os jogos param até lá). Acordou → **pesadelo OU sonho → resumo de ontem (com o humor, numa tela) → "Hoje" (`dayGoals` + `checkIn` fundidos)**, TETO de 3 modais; celebrações (level-up, "crie mais atividades", marco do Bosque) só se sobrar vaga, convites e configuração (convite de nível, sono, priming de push) ficam para outra abertura.

Ordem (a lista exata está no bloco acima; o texto resume o que a pessoa vê): **tour do corvo (§4.27) → mini-tutorial da Home com a Ambra (`homeCoach`) → tutorial da skin (`skinCoach`) → triagem (aberta por TOQUE) → "Quanto você fez?" (`valorFeito`, também por toque) → "enquanto você esteve fora" da masmorra (`dungeonReturn`, `DungeonReturnModal`) → evento da Feira na volta da Missão (`feiraEvento`, §4.26: aviso de gesto, fora do teto de início de dia) → **atributos da evolução** (`evoStats`, `EvolutionStatsModal`: depois da cerimônia, "antes → depois (+N)" de Vida, Ataque, Defesa e Velocidade, vindos de `utils/evolutionStatsDelta.ts`; aviso de gesto, fora do teto, 1× por evolução, não vai para o save) → elemento novo (`elementoNovo`) → aviso "está demorando" do bebê exclusivo (`bbDemora`) → pesadelo → sonho → resumo do dia (modal centralizado
"ontem + corações + humor", depois a aventura, depois convite/memórias) → **recap da evolução** (`evoRecap`, `EvoRecapModal`, §4.19-A: a 2ª página do resumo, MESMA vaga do teto de 3; só abre com progresso) → NPC apresenta o prédio (`areaIntro`, §4.28, tela cheia, só na PRIMEIRA visita à área) → tutorial do mapa → escolha das metas
(catálogo) → **"Hoje"** (`dayGoals`, §4.17a, com o compromisso do check-in dentro) → aviso do Conjunto Fundador (`fundador`) → prêmio do early access (`earlyAccess`) → level-up → "crie mais atividades" (`EvolveTaskModal`) → marco do Bosque → carta do Papus (`messenger`) → pesquisa da Vesca (`vescaSurvey`) → "Foi um dia atípico?" (`diaAtipico`) →
convite de nível do catálogo → convite dos passos (`stepsInvite`) → convite de um lugar de Além dos Portões (`visitaLugar`) → convite do fim de semana (`weekendInvite`) → balão "prédio desbloqueado" (`unlockToast`, não bloqueante) → balão de aviso acionável (`noticeToast`, não bloqueante, 1× por dia por chave) → welcome prompt (ocioso)**. Regras: **um por vez**; **quem está
na tela NÃO é expulso** por um mais prioritário que fica pronto depois (a cadeia antiga recalculava a cada render e
desmontava o resumo); o **"visto" é gravado AO MOSTRAR** (`onShow`), não ao fechar — fechar o app no meio não repete o evento;
o **voltar do Android** fecha o item da tela (`onDismiss`) e a fila avança; item que **lança no render, não carrega em 8 s
(`PresentationSlot`) ou cujo fechamento lança** é pulado até a próxima abertura. Quem está mais abaixo continua pendente e
monta sozinho quando o de cima fecha.

Superfícies que **entram por gate reativo** em vez de entrar na fila:

```jsx
{protectPrompt && interstitial === 'welcome' && (   // ProtectProgressModal
```

(O `EvolveTaskModal` ENTROU na fila como `evolveTask`: `isOpen={interstitial === 'evolveTask'}`, "pronto" = evolução pendente e
`evolutionCeremony === null`.) As cerimônias de gesto (`EvolutionCeremony`, `MilestoneCeremony`) e os sheets abertos por
toque ficam de fora de propósito — a tabela está em `FILA-DE-MODAIS.md` §4.

- **Régua**: `src/utils/presentationQueue.test.ts`, `src/hooks/usePresentationQueue.test.tsx` (inclui o cenário exato do dono:
  dia novo + level-up + prédio + compromisso, e a reabertura sem repetição) e `src/components/filaDeAvisos.contract.test.ts`
  (ordem, montagem única de cada item, "visto ao mostrar").

### 3.2 Fila 2 — o slot de avisos da Home

Uma IIFE monta o array `avisos`. ⚠️ **Desde o beta-2 (F3, 13/10/2026) ela não desenha mais nada na faixa acima de "HOJE"** (`return null`; altura zero, com ou sem aviso): grava a lista em `avisosDoDia.lista`, que alimenta o `AvisosLink` (botão do canto direito, linha 2) e a `AvisosSheet` (folha). ⚠️ O `AvisosLink` está **oculto por constante** (`AVISOS_LINK_ENABLED = false` em `nav/AvisosLink.tsx`, REGISTRO §54, 14/10/2026), então em 29/10/2026 a folha não tem porta: o que o jogador vê dos avisos acionáveis é o balão `noticeToast` da fila 1 (§3.1). ⚰️ A descrição antiga ("renderiza só `avisos[0]`" e botão `+N` com `avisosAbertos`) valeu até o F3. A
ordem literal dos `push`, com a chave de cada um:

| # | `key` | Condição (do código) | Componente |
|---|---|---|---|
| ~~0~~ | ~~`'firstDay'`~~ | saiu da fila em 07/10/2026: é missão, vive no menu de Missões (§2.5) | — |
| 0b | `'refugio'` | `shouldInviteRefuge(gameState.refugeInvite, moodFor(gameState.moodLog, playerDayKey(agoraA, gameState.playerDayTz)), playerDayIso(agoraA, gameState.playerDayTz))` (`utils/refugio/convite.ts`; humor de hoje em `REFUGE_INVITE_MOODS` = 1–2, intervalo `REFUGE_INVITE_GAP_DAYS` = 3, silêncio por `REFUGE_INVITE_SILENCE_DAYS` = 7 após `REFUGE_INVITE_DISMISSALS_TO_SILENCE` = 2 recusas) — entra **depois do `firstDay` e ANTES do `hp`** (comentário do código: num dia difícil o primeiro cartão não pode ser coração perdido). Nada paga, nada conta | `RefugeInviteCard` (`data-refugio-convite`): "Um respiro?" / "A breather?"; **`onShown`** roda ao MONTAR (`handleRefugeShown` → `markRefugeShown`; escondido no "+N" não gasta a vez); "Respirar com o Soulmon" → `handleRefugeAccept` (`acceptRefugeInvite` + `setRefugeLaunch(true)`) e `goTo(areaView('jogos'))` — a área Jogos monta com `initialGame='respiracao'` (one-shot, `onInitialGameConsumed` → `handleRefugeLaunchConsumed`); "Hoje não" / "Not today" → `handleRefugeDismiss` (`dismissRefugeInvite`) |
| 1 | `'hp'` | `gameState.healthPoints <= 1 && gameState.healthPoints > 0 && dailyDone < hpSafeToday && !hpBannerDismissed` | bloco `sm2-notice-warn` inline |
| 2 | `'incubacao'` | `incubandoAgora` (`useMemo` no `App.tsx`: a forma de `evolutionTarget(...)` é diferente de `gameState.evolutionStage` **e** `isIncubating(gameState.incubation, proxima, agoraParaIncubacao)`) — WP4.29, D-G8c, incubação de 30 min na elegibilidade | bloco `sm2-notice` inline com `Icon egg` dourado: "A próxima forma está tomando corpo. Leva um tempo — volte quando quiser, ela espera por você." — **sem contagem nem hora** (R-I); some sozinho |
| ~~3~~ | ~~`'semanal'`~~ | ⚰️ saiu da fila 2 em `5003a2fd3` (16/11/2026): `filaDeAvisos.contract.test.ts` exige que `key: 'semanal',` NÃO exista; no lugar, a retrospectiva de segunda (`WeeklyRetroModal`, ver Delta de 16/11/2026) | — |
| 4 | `'triagem'` | `triageQueue(gameState.tasks, agoraA).length > 0` | botão "Arrumar a pilha" → `handleOpenTriage` |
| 5 | `'priming'` | `mostrarPrimingDePush` (`shouldPrimePush`, `utils/pushPriming.ts`) | seção inline com "Pode sim" / "Agora não" |
| 6 | `'recomeco'` | `freshStartDismissed ? null : freshStartOffer(gameState, agoraA, language)` | bloco `sm2-notice` inline |
| 7 | `'carga'` | `isOvercommitted(plannedEffort(gameState.tasks, gameState.activities, dayKeyOf(agoraA), gameState.habitRhythms))` (`utils/taskTriage.ts`; `OVERCOMMIT_EFFORT` em `types/taskModel.ts`) — **é AVISO, NUNCA BLOQUEIO** (`CLAUDE.md` › Carga do dia); canvas Atividades D10 | `<p role="status">` inline com `Icon info` dourado: "É bastante pra um dia só — quer deixar uma pra amanhã? (Tudo bem de qualquer jeito.)". ⚰️ esta tabela omitia a linha até 21/09/2026 (QA Rodada 1, `07-growth-comportamento-r1.md` N5) |
| 8 | `'marcoBosque'` | `groveAvisoFor(grove, playerDayKey(new Date(), gameState.playerDayTz))` (`utils/groveLocal.ts`) — só NO DIA em que ESTE aparelho viu o estágio novo; na virada some sozinho (é aviso, não pendência). Atrás de `recomeco` e `carga`: é o mais adiável. Sem "não perca", sem número | bloco `sm2-notice` inline (`data-guild-marco-aviso`, ícone `eco`, texto `guild.marco.aviso`) |
| 9 | `'termos'` | `precisaAvisarTermos(gameState.consent, TERMS_VERSION, PRIVACY_VERSION, termsNoticeSeen)` (`utils/termsNotice.ts`, desde `42b07bec`, decisão #24 — só quem já consentiu a uma versão ANTERIOR; save sem registro nunca vê) | `TermsUpdateBanner changed={qualDocMudou(gameState.consent!, TERMS_VERSION, PRIVACY_VERSION)}` (`.sm2-notice`, **`role="region"` + `aria-labelledby`** desde `a6c1cd8a` — ⚰️ `role="status"`): o título diz **qual documento mudou** ("Os Termos de Uso mudaram" / "A Política de Privacidade mudou" / "Os Termos e a Política de Privacidade mudaram", por `changed`), só o link do que mudou ("Ler os Termos" / "Ler a Política", em aba nova, com "(abre em nova aba)" no nome acessível; EN aponta para a página sem âncora e PT para `#pt` — inglês primeiro desde 30/09/2026, ⚰️ `#en`), subtítulo "Você continua jogando normalmente. Se quiser ler o que mudou, está aqui." (⚰️ "Nada muda no seu jogo…") e **"Entendi" / "Got it"** (⚰️ "Ok"), que grava `marcaAvisoTermos` em `STORAGE_KEYS.TERMS_NOTICE_SEEN`. Informativo, **sem re-aceite**, e **o último da fila** — é o único aviso que não fala do dia da pessoa; travado como último em `filaDeAvisos.contract.test.ts` desde `a6c1cd8a`; o comentário do código o chama de "7." porque conta o `hp` como 1. As versões subiram para **2026-09-22** em `a6c1cd8a` (mudança material da política — o que vai ao Groq), então quem consentiu antes vê o banner de "ambos" uma vez |

- **Régua**: `src/components/filaDeAvisos.contract.test.ts` — exige as chaves
  `'firstDay'` e `'priming'`, exige que `shouldShowFirstDay(` e
  `if (mostrarPrimingDePush) avisos.push` apareçam **uma vez cada**, e trava a
  ordem `key: 'semanal'` **antes** de `key: 'triagem'`.

⚠️ O comentário do slot no `App.tsx` numera "1. HP" duas vezes (a primeira antes
do item 0). É defeito de comentário, não de comportamento: a ordem executada é a
dos `push`, que é a da tabela acima (o convite ao Refúgio, `0b`, é o segundo: entre `firstDay` e `hp`, desde 30/09/2026) — sete itens desde `42b07bec`, nove desde a incubação, **dez** desde o marco do Bosque (29/09/2026) (contando a `carga`, que a tabela omitia até 21/09/2026; WP4.29, `8be8f9c5`; `'incubacao'` entra logo depois do `hp`), o banner de
termos por último ("é o único aviso que não fala do dia da pessoa") — **exceto
na PRIMEIRA aparição de cada versão, que entra em posição 1** (desde
`592e2c14`, QA Rodada 2 A3: `termsNoticePrimeiraVez` = `STORAGE_KEYS.TERMS_NOTICE_SHOWN`
≠ `marcaAvisoTermos(...)` → `avisos.unshift(termos)`, senão `push`; um
`useEffect` grava `TERMS_NOTICE_SHOWN` na primeira exibição; ⚰️ um banner que
nunca chegava ao topo nunca era lido — o "+N" o escondia atrás do HP e da
triagem todo dia). `filaDeAvisos.contract.test.ts` trava o `unshift`/`push`
literal. Régua do banner: `src/components/TermsUpdateBanner.render.test.tsx` e
`src/utils/termsNotice.test.ts` (`qualDocMudou` com versão ilegível → `'both'`,
desde `592e2c14`).

---

## 4. As superfícies, uma a uma

### 4.1 Home — `currentView === 'home'` (`pane === 'main'`)

**Chega por**: valor inicial de `currentView`; `CornerLink icon="home"` do Mapa
(`goBack`) e o voltar de qualquer página do menu (§1.1) · **Sai para**:
`CornerLink icon="mapa"` → `goTo('map')`, ou o avatar do canto (`ProfileAvatarButton`,
§1.2). ⚠️ Desde a minimal-ui F2 a Home segue a abordagem B (faixa de cenário
com o pet grande, HP/EN, 3 cuidados — mochila, lua/sol, banho —, lista do dia
com botão +, `ChatBox` sempre aberto); onde o texto abaixo descreve o deck de
cinco ações ou a pastinha, vale o que o `CompanionHUD` e `home/Mochila.tsx`
desenham hoje.

A Home empilha, nesta ordem de render:

1. **`HomeHud`** — o `<h1>` da Home (o wordmark) + `focusSealed` (o selo do dia,
   binário: `focoDoDiaCompleto`). **Só isso**: ⚰️ a barra DOM de HP/energia
   (`hideMeters`) saiu em `f5ead7c0` (16/09/2026, canvas Home achado 1,
   `DECISOES-WIREFRAME.md` §19) — a leitura de HP/energia mora **uma vez**, na
   `VisorBar` dentro do vidro do `CompanionHUD`.
2. **O slot de avisos** (§3.2).
3. **`CompanionHUD`** — §4.2. Brincar é a **5ª célula do deck** dele
   (`play={playDeck}`), não um card.
4. ⚰️ **`PlayCard`** — não é mais montado (`f5ead7c0`); o arquivo
   `src/components/PlayCard.tsx` continua no repo **sem consumidor**
   (`grep -rn "PlayCard" src --include=*.tsx` devolve só um comentário do
   `App.tsx`, 20/09/2026).
5. ⚰️ **`EvoTrail`** — apagado em `72196da2` (S1 do canvas Home): a escada de
   altura fora da própria tela saiu, e a célula Evolução da barra é o caminho.
6. **`QuickAddBar`** (`onCommit={handleQuickAdd}`).
7. **Botão "Equilibrar minha semana"**, sob `{podeEquilibrar && (…)}` →
   `setBalanceOpen(true)`.
8. **`DailyRituals`** (`src/components/DailyRituals.tsx`, novo em `682835a3`,
   canvas Atividades §20) — a lista do dia inteira ganhou dono: o `RitualPanel`
   com as tarefas (`RitualRow` + `TaskMeta`), as atividades (`RitualRow` +
   `StepRow` + `HabitConstancy`) **e** a gaveta "Guardadas" (`<details>` sob
   `{guardadas.length > 0 && (…)}`, com `guardadas = tasks.filter(t => !isActive(t))`
   e o botão "Retomar" → `onRestoreTask`). Ordem declarada no cabeçalho: tarefas
   ativas → hábitos devidos hoje → hábitos fora do dia → concluídas de hoje por
   último. O `App.tsx` só passa o save e os handlers.

**Estados**: **vazio** — `DailyRituals` passa ao `RitualPanel`
`emptyMessage={tarefas.length + atividades.length + feitasHoje.length === 0 ? emptyMessage : undefined}`
(com `emptyMessage={t.main.noActivityRegistered}` vindo do `App`);
**hábito fora do dia** — `dimmed={!activity.disponivelHoje}` e as etapas ficam
inertes (esmaecer é tinta `muted`, nunca `opacity` — é regra do componente);
**sem métricas** — `hideMetrics={gameState.rest?.hideMetrics === true}` desce
pelo `DailyRituals` até o `HabitConstancy`; **contador "feitos/total"** = devido
hoje + concluídas de hoje (a tarefa concluída fica riscada na lista até a virada);
**"N/M steps" só com N ≥ 1** — antes do primeiro passo é "M steps".

**Dono**: `src/App.tsx` (bloco `currentView === 'main'`) +
`src/components/DailyRituals.tsx` · **Régua**:
`src/components/dailyList.sm2.render.test.tsx`,
`src/components/p5DiaCompleto.contract.test.ts`.

### 4.2 `CompanionHUD` — a área do pet

**Chega por**: está montado o tempo todo na Home · **Sai para**: nada (não navega).

- **O balão ocioso e o do toque** (desde `592e2c14`, QA Rodada 2 `07` §2.9): a
  escada de fallback — borra (`dirty`), pedido de comida (`hungry`) e as quatro
  faixas de energia (`energized` ≥ 1 / `fine` ≥ 0,6 / `peckish` ≥ 0,1 / `starving`)
  — vem de `petVoiceLine` (`utils/petVoice.ts`), nunca de literal no componente.
  ⚰️ "Me limpa!", "Me alimenta!", "Me alimenta por favor!" — a única fala que o
  jogador que menos faz ouvia (89 de 90 dias na simulação), e era pedido
  imperativo (L12). Hoje a criatura fala do corpo dela e constata ("Barriga
  fazendo barulho.", "Tô perto do chão hoje."). **O sprite próprio** (URL do
  acervo) cai na arte de reserva por `onError` quando não carrega (offline, cache
  do provedor fora — E2; ⚰️ visor quebrado).
- **O gesto de carinho**: um `<button>` transparente sobreposto ao sprite
  (`className="sm2-rub"`), com `aria-label` "Fazer carinho no Soulmon (segure
  para curar)" / "Pet your Soulmon (hold to heal)", `onPointerDown/Move/Up` e
  `onKeyDown` (Enter/Espaço rodam um ciclo de 2 s). A regra e o teto de cura são
  de `onPet` (`handlePet` no `App.tsx`), nunca daqui.
- ⚰️ **O deck de CINCO ações** (`div.sm2-deck`, `role="group"`: `feed`, `items`,
  `bath`, `sleep`, `play`) **não existe mais** — saiu na Home B da minimal-ui
  (F2, `78dc6ddb`). `grep -n "sm2-deck\"" src/components/CompanionHUD.tsx` → 0.
  Comer virou **arrasto da Mochila até o pet** (`components/home/Mochila.tsx`);
  **brincar e carinho não têm botão**, são gesto sobre o pet.
- **OS TRÊS CUIDADOS** (`div.sm3-cuidar`, `role="group"`, `aria-label`
  "Cuidar do pet"/"Care for your pet"), no canto inferior DIREITO da cena, na
  ordem literal: **mochila** (`data-cuidado="mochila"` → `openMochila`, com
  `aria-haspopup="dialog"` + `aria-expanded`), **dormir**
  (`data-cuidado="dormir"` → `onSleep`, `aria-pressed={isSleeping}`,
  `data-on` quando dormindo) e **banho** (`data-cuidado="banho"` →
  `handleShowerClick`; `showerCooldown` põe a classe `sm3-cuidado-inerte` e
  `aria-disabled` — é cooldown de 5 s contra o toque duplo, **não** gate de
  regra: o banho está sempre disponível). Ícone de **24** (degrau `action`),
  alvo de 44 no botão. Estes três são a **exceção D1** do dono (23/09/2026): é
  a única caixa em volta de ícone na Home. Desde 24/09/2026 o ícone é a ARTE em
  pixel do squad (`PixelIcon` `itens`/`dormir`/`banho`); só o estado "acordar"
  o "acordar" também é arte (`PixelIcon name="acordar"`, o sol da rodada 3, 30/09/2026; ⚰️ o glifo `wb_sunny`). O marcador 🎒 do Passeio também é arte desde 30/09/2026 (`UI_ICON_ART.mochila`, 20 px; ⚰️ o emoji).
- **Botão "Evoluir"**: montado sob `{canEvolve && !isSleeping && (…)}`, chama
  `onEvolveRequest` — hoje é a placa "EVOLVE" na moldura do vidro.
- **Estados**: `hauntedWatching` acrescenta a classe `sm-pet-haunted` ao sprite —
  é gesto, sem texto junto; `hasNewItems` acende o selo do botão de itens
  (o ponto `sm2-deck-dot` sobre o ícone `itens` — ⚰️ era o glifo `inventory_2`
  com `fill={1}`, e a arte em pixel **não tem eixo de FILL**, então desde
  24/09/2026 o selo é só o ponto); `isSleeping` troca a ação de dormir por
  acordar.
- **A voz do gesto (21/09/2026, copy §1 da bíblia)**: `fullSignal` e
  `healCapSignal` continuam sendo os contadores que o `App.tsx` acende, mas a
  frase vem do dono único `PET_VOICE_LINES` (`src/utils/petVoice.ts`, kinds
  `full` e `healCap`) — ⚰️ as três frases inline de cada um ("Estou cheio! Me dá
  uma horinha…", "Já recebi muito carinho hoje!") não existem mais:

  ```ts
  speak(petVoiceLine('full', language === 'pt-BR', Math.random(), petPassive), 3500);
  speak(petVoiceLine('healCap', language === 'pt-BR', Math.random(), petPassive), 3500);
  ```

  Três gestos que eram mudos falam pelo `falar(kind)` do `App.tsx`
  (`setSpeakSignal`): **dormir/acordar manual** — `falar(isSleeping ? 'wake' : 'sleep')`
  fora do updater, só no toque (o sono automático segue calado); **a borra que
  chegou** — `falar('residue')` na transição `careEvent?.type === 'poop'`
  (`borraAnteriorRef`), nunca no dreno; **vida cheia ao usar 💗** — `falar('steady')`
  (§4.2b). `wake` nunca comenta a noite de quem lê — `src/utils/petVoice.test.ts`
  exige.
- **O "Z" do sono** troca de folha pelo cenário: `cenaEscura(cenarioId, turno)`
  (`utils/fundoHorario.ts`) escolhe `ANIM_ART.sleepZLight` sobre cenário escuro e
  `ANIM_ART.sleepZ` nos demais (R2-4 da `squad-arte`, 21/09/2026).
- **Dono**: `src/components/CompanionHUD.tsx` · **Régua**:
  `CompanionHUD.render.test.tsx`, `CompanionHUD.cta.test.tsx`,
  `CompanionHUD.vinculo.render.test.tsx`, `CompanionHUD.voz.render.test.tsx`,
  `CompanionHUD.reacao.render.test.tsx`, `src/components/som-presenca-d11.render.test.tsx`.

### 4.2a O seletor de comida — a folha "Alimentar" (medido em 13/09/2026, a pedido do inventário de wireframes)

**Chega por**: a ação `feed` do deck do `CompanionHUD` —
`onClick: () => setFeedOpen(true)` · **Sai para**:
`onClose={() => setFeedOpen(false)}`, o × / Escape do `ModalSheet`, ou escolher
uma comida — `handleDeckFeed` **fecha a folha antes** de chamar `onFeed`.
Desde `91b0deb8` (16/09/2026) a folha sai por **`createPortal(folha, document.body)`**:
montada dentro do `.sm-pet-sticky`, ela ficava presa sob o dock do chat e a nav
(medido no comentário do próprio arquivo); sem `document` (jsdom/SSR) fica onde
estava.

**Aparece quando** (condição literal):

```jsx
<ModalSheet
  open={feedOpen}
  onClose={() => setFeedOpen(false)}
  title={language === 'pt-BR' ? 'Alimentar' : 'Feed'}
  language={language}
>
  {foodStock.length === 0 ? (…parágrafo…) : (…grade…)}
</ModalSheet>
```

com

```ts
const foodStock = Object.entries(foodInventory)
  .filter(([emoji, n]) => n > 0 && !isSpecialItem(emoji))
  .sort((a, b) => b[1] - a[1]);
```

**Estados** — os três existem, e o terceiro **não é uma tela**:

| Estado | Condição | O que se vê |
|---|---|---|
| com estoque (`HOME-35`) | `foodStock.length > 0` | grade `.sm2-gcell-grid` (canvas `AlimentarFolha`, D-H6, desde `91b0deb8`); cada célula é um `<button className="sm2-gcell">` com a arte (`ITEM_ART[emoji]`, 48px, dentro de `.sm2-gcell-art`), o nome (`FOOD_NAME_BY_EMOJI[emoji] ?? ''`), `×N` em `sm2-num`, e `aria-label` = `` `${FOOD_NAME_BY_EMOJI[emoji] ?? emoji} × ${n}` ``. ⚰️ **Item sem arte não cai mais no emoji do sistema** — mostra o quadro vazio. Abaixo, a dica: "Cada comida dá +1 de energia e pontos de atributo. Se a barriga estiver cheia, seu Soulmon avisa." / "Each food gives +1 energy and attribute points. If its belly is full, your Soulmon will say so." |
| vazio | `foodStock.length === 0` | **um parágrafo, e só** — "Sua pastinha está sem comida. Conclua uma tarefa ou hábito para ganhar comida — é assim que seu Soulmon come." / "You're out of food. Complete a task or habit to earn some — that's how your Soulmon eats." Sem grade, sem botão, sem ilustração |
| recusa por teto (`HOME-36`) | acontece **depois** de a folha fechar | ver abaixo |

**A recusa (`HOME-36`) é fala do pet, não superfície.** `handleDeckFeed` faz
`setFeedOpen(false)` e delega; quem recusa é o `handleFeed` do `App.tsx`:

```ts
if (feedTimesFor(gameState.careCaps, now).length >= FOOD_LIMIT_PER_HOUR) {
  setFullSignal(n => n + 1); // pet says "I'm full"
  return;
}
```

`fullSignal` é um contador que **só cresce**; no `CompanionHUD` ele dispara um
`speak(…, 3500)` com `petVoiceLine('full', …)` — a frase mora em `PET_VOICE_LINES`
(`src/utils/petVoice.ts`) desde 21/09/2026; ⚰️ até então eram três frases inline
no `CompanionHUD` ("Estou cheio! Me dá uma horinha…" / "I'm full! Give me an
hour…"), fora do alcance do teste de tom. **Sem toast, sem modal, sem estado de
erro na folha** — e o item **não** é decrementado (o `return` é antes do
updater). `FOOD_LIMIT_PER_HOUR` é `MAX_STAGE_REQUIREMENT` (derivado do maior
`FORM_REQUIREMENTS[…].required`, nunca um literal) e a janela é deslizante de
1 h sobre `careCaps.feedTimes`, que mora no SAVE.

**Item especial não entra aqui**: `isSpecialItem` (dono: `src/utils/shop.ts`)
tira 🌀 / 💗 / 👊 / 🎶 / 🤲 do `foodStock` — eles se usam na pastinha (§4.2b).
Misturá-los faria "Alimentar" gastar um consumível caro por engano.

**Dono**: `src/components/CompanionHUD.tsx` (`feedOpen`, `foodStock`,
`handleDeckFeed`) para a TELA; a REGRA é do `handleFeed` (`src/App.tsx`) sobre
`src/utils/careRules.ts` (`feedFood`, `FOOD_LIMIT_PER_HOUR`) ·
**Régua**: `src/components/CompanionHUD.cta.test.tsx` (abre a folha, escolhe a
comida, exige que o especial NÃO apareça e que o vazio explique como conseguir),
`src/utils/careRules.test.ts` (o teto por hora).

### 4.2b `ItemsWindow` — a pastinha: o vazio e o uso de item especial (medido em 13/09/2026, a pedido do inventário de wireframes)

> ⚰️ **A tela da pastinha foi apagada no fechamento da minimal-ui (F6,
> 24/09/2026)**: desde a F2 nada abria `showItemsWindow` (o `handleOpenItems`
> ficou sem chamador quando a Mochila da Home, `src/components/home/Mochila.tsx`,
> virou a entrada de item — itens se usam arrastando até o pet). O
> `ItemsWindow.tsx` guarda só `getFoodName`/`getFoodDesc`. O texto abaixo é
> registro histórico.

**Chega por**: a ação `items` do deck → `onOpenItems` → `handleOpenItems`, que
**alterna** (`setShowItemsWindow(prev => !prev)`) e apaga o selo
(`setNewItemsReady(false)`) · **Sai para**:
`onClose={() => setShowItemsWindow(false)}`.

**Aparece quando**: `{showItemsWindow && (<ItemsWindow … />)}` na raiz do
`App.tsx` (§4.25). O componente não tem prop `open` própria: monta já com
`<ModalSheet open …>`. O selo do botão do deck vem de `hasNewItems={newItemsReady}`,
e `newItemsReady` acende quando o total do inventário cresce
(`if (total > prevInventoryTotalRef.current) setNewItemsReady(true);`).

**Estados**:

| Estado | Condição literal | O que se vê |
|---|---|---|
| vazio (`HOME-38`) | `items.length === 0`, com `const items = Object.entries(foodInventory).filter(([, c]) => c > 0)` | **ilustração, não texto cru**: `mascot-raven.png` 72×72 **dentro de um `Viewport` 32×32 a `scale={3}`** (pixel só vive em vidro — canvas Home `ItensVazio`, D-H7; ⚰️ o `opacity: .85` saiu em `91b0deb8`), centralizado, e a frase "Sua pastinha está vazia. Conclua uma atividade para ganhar comida." / "Your item folder is empty. Complete an activity to earn food." **Sem rodapé** — o `footer` do `ModalSheet` só existe com `detail` |
| com itens, nada escolhido | `detail === null` | grade de 3 (`.sm2-gcell-grid`, a mesma da folha Alimentar — §4.2a); cada célula (`.sm2-gcell`) tem arte (`ITEM_ART`, 48px; ⚰️ sem fallback de emoji desde `91b0deb8`), nome e `×N`, com `aria-pressed={active}` e `aria-label` = `` `${getFoodName(emoji, language)} ×${count}` `` |
| item escolhido | `const detail = selected && foodInventory[selected] > 0 ? selected : null` | a célula ganha borda `--sm2-primary-ink` e fundo `--sm2-primary-soft`; o **rodapé** mostra nome + `effectLine` e o botão "Usar" / "Use" |

**O uso (`HOME-39`)**. "Usar" chama `use(emoji)` → `onFeed(emoji)` (que é o
`handleFeed` do `App.tsx`) e limpa a seleção. **A tela não decide nada**:
`effectLine` lê `CHIP_BOOST` / `HEART_HEAL` de `src/utils/shop.ts` — nunca um
número à mão —, e o dono do USO é `src/utils/specialItemUse.ts`
(`specialRefusal` / `applySpecialItem`), não o `careUpdaters.ts`. As três
recusas, transcritas do `handleFeed`:

```ts
const refused = specialRefusal(gameState, foodEmoji, agora);
if (refused === 'no-stock') return;
if (refused === 'daily-cap') {
  toast(language === 'pt-BR'
    ? '🌀 Um Glitchtama por dia. Ele te espera amanhã.'
    : "🌀 One Glitchtama a day. It'll wait for you tomorrow.");
  return;
}
if (refused === 'already-full') { falar('steady'); return; }
```

- **`'weekly-cap'`** (🌀 Glitchtama com o buff de 7 dias ainda ativo): **toast** com os dias restantes, e a
  pastinha continua aberta com o item **ainda na grade** — a recusa acontece
  antes do decremento, então ele volta e vale depois da semana. A frase diz o que fazer,
  não o que foi negado.
- **`'already-full'`** (💗 Coraçãozinho com `healthPoints >= maxHealthPoints`):
  **fala do pet**, kind `steady` de `petVoice.ts` ("Tô firme. Guarda essa.") via
  `falar('steady')` (21/09/2026, copy §5.1: a recusa PROTEGE o item). ⚰️ Até
  então acendia o `healCapSignal`, o canal do teto de carinho — a frase dizia que
  o carinho tinha acabado, não que a vida estava cheia. Nenhum toast, nenhum
  texto dentro da pastinha.
- **`'no-stock'`**: silêncio total.

**Sucesso**: `playTaskComplete()` para 🌀 e 💗, `playFeed()` para chip;
`setFeedAnim` roda a mesma animação de comer do caminho comum; só o 🌀 ganha
toast ("🌀 Glitchtama! +1 dia completo" / "🌀 Glitchtama! +1 complete day").
A folha **não fecha** ao usar — só a seleção é limpa.

**Dono**: `src/components/ItemsWindow.tsx` (a tela) + `src/utils/specialItemUse.ts`
(a regra) · **Régua**: `src/utils/specialItemUse.test.ts` (cada número e as três
recusas, inclusive os dois toques no mesmo lote do React).
⚠️ **A TELA não tem régua**: não existe nenhum `ItemsWindow.*.test.tsx`
(`ls src/components | grep ItemsWindow` devolve só o `.tsx`, 13/09/2026).

### 4.3 `ChatBox` — a barra de conversa

**Chega por**: montada dentro do `CompanionHUD` · **Sai para**: nada.

- **O botão da direita é UM só, e troca de ação** — nunca dois em `? :`, porque
  desmontar o nó no instante do envio derruba o foco do teclado:

  ```jsx
  onClick={hasText || micDisponivel === false ? handleSendMessage : handleMicClick}
  ```

- **O microfone**: `micDisponivel` nasce `null` (**otimista**: `null` desenha o
  microfone) e só vira `false` quando o servidor responde. A busca acontece na
  **primeira interação** com a barra, nunca na montagem — há guard exigindo que
  montar o `CompanionHUD` não toque a rede (`CompanionHUD.render.test.tsx`, caso
  "monta sem tocar a rede"):

  ```ts
  const garantirConfig = useCallback(async () => {
    const { transcribeAvailable } = await fetchServerConfig();
    setMicDisponivel(transcribeAvailable);
    return transcribeAvailable;
  }, []);
  ```

  ⚠️ **Divergência com o `CLAUDE.md`**, que diz "sem elas o botão de microfone
  **não é desenhado**": com `micDisponivel === false` o **botão continua no DOM**
  — o que muda é o glifo (vira `send`) e o `aria-disabled` quando também não há
  texto. O comentário do próprio arquivo explica: "continua no DOM: o nó do foco
  tem que ser estável".
- **Estados**: `isLoading` → glifo `sync` girando; `isRecording` → `stop_circle`
  em tom `danger`; permissão negada → o pet fala "Não consegui acessar o
  microfone. Dá para escrever aqui do mesmo jeito 🎤" / "I could not reach the
  microphone. You can still type here 🎤".
- **Memória**: `history` vive em `useState`, cortado em 6 entradas — **nada vai
  para o save nem para o `localStorage`**.
- **A superfície de suporte** (`6ad2e629` + `f3654076`, 21/09/2026 — parecer
  clínico, `docs/NARRATIVA-COPY.md` §6): um `<p className="sm2-chat-support">`
  **sempre montado** sob o campo, sem condição, sem ícone, sem caixa — é a única
  tela em que a pessoa escreve texto livre para a criatura, então o caminho de
  ajuda mora aqui e não nas Configurações. Ordem da frase: o caminho primeiro
  ("procure ajuda de verdade: um serviço de saúde, uma linha de apoio da sua
  região, ou alguém de confiança"), a limitação do produto depois ("O Soulmon é
  um app de hábitos e não substitui isso"). Um link `<a href={HELPLINE_DIRECTORY_URL} target="_blank" rel="noopener noreferrer">` (`https://findahelpline.com`; desde 30/09/2026 o link, o rótulo e os números vêm do dono único `utils/supportLine.ts` — `helplineDirectoryLabel`, `helplineNumbers` —, o mesmo do `SupportNote` do Refúgio)
  ("Encontrar uma linha de apoio" / "Find a helpline") e dois serviços fixos por
  idioma — PT: "No Brasil: CVV, 188 (24h, gratuito)"; EN: "US/Canada: 988. UK/IE:
  116 123". A lista é **estática e humana**: faz par com a cláusula SAFETY de
  `functions/api/chat.js`, que **proíbe o modelo** de citar número, serviço ou
  site — quem cita é esta linha. Mais serviços ou um diretório diferente é
  decisão do dono.
- **Dono**: `src/components/ChatBox.tsx` · **Régua**:
  `src/security/transcribe.contract.test.ts` (as quatro peças da transcrição);
  a linha de suporte: `régua: nenhuma` (`grep -rl "sm2-chat-support" src --include=*.test.*`
  → vazio em 21/09/2026).

**Comandos que abrem telas, jogos e áreas.** Antes de qualquer IA ou rede (e depois da checagem de segurança), `runChatLook` (`utils/chatLook.ts`) usa `detectChatCommand` (`utils/chatCommands.ts`); `utils/chatActions.ts` não navega (criar, pose, dia atípico). Frase com mais de 80 caracteres (`MAX_COMMAND_LENGTH`) não é comando.

| Comando | Alvos | Efeito e recusas |
|---|---|---|
| `open_screen` | `map`, `settings`, `missions`, `mail`, `agenda`, `backpack`, `guide` | abre a tela; `settings`, `guide` e `mail` recusam na demo; `mail` sem carta só avisa |
| `play_game` | `match3`, `dino`, `ppt`, `barrage` | sem ticket/energia leva ao Salão (`jogos.salao`) sem comprar nada; com o Soulmon dormindo avisa |
| `go_building` | lista fechada `COMMAND_BUILDINGS` | as travas são as da própria área; prédio escondido na demo recusa |
| `go_area` | `AreaId` | o mesmo cadeado do Mapa (`areaLockedAt`); trancada, o Soulmon diz a linha do cadeado |

Os quatro acima respondem "Depois do tutorial a gente vai." enquanto o tutorial da Home (Ambra) está aberto. Os demais comandos (interface, tema, idioma, visual da Home, som, música, tela anos 90) aplicam e oferecem "Desfazer".

### 4.4 ⚰️ `ActivitiesPage` — `currentView === 'games'` (apagada na minimal-ui F5)

> **Registro histórico.** O hub de cartões saiu: a Masmorra é o lote da área Exploração, a Corrida com obstáculos (então "do Dino") e o Pedra-papel-tesoura moram no Salão de Jogos (prédio da área Jogos, desde 30/09/2026; antes o Dino era da Exploração e o PPT o lote único de Jogos), a Arena (duelo)
> é lote da área Arena e o Torneio é o outro lote da Arena — todos no
> `AreaView` (§1.3). Os jogos montam por cima da área e saem por `onExit`.

**Chega por**: célula 2 da `BottomNav` · **Sai para**: `onOpenTournament` →
`setCurrentView('tournament')`; cada jogo monta **dentro** desta página.

- **O que se vê/faz**: um card destacado (`featured: true`) para o **Torneio** e
  a lista `games` com **quatro** minijogos, na ordem literal do array:
  `dungeon` (Masmorra), `arena` (Arena), `dino` (Corrida do Dino), `rps`
  (Pedra, Papel e Tesoura). Cada card é um `<button>` inteiro.
- **Aparece quando**: o jogo monta sob `{openGame === '<id>' && (…)}` — estado
  `useState<'dungeon' | 'arena' | 'dino' | 'rps' | null>(null)`; cada jogo sai
  por `onExit={() => setOpenGame(null)}`.
- ⚠️ **A Arena está viva desde então**: o `../INVENTARIO-TELAS.md` de 19/08/2026
  a lista como código morto ("`grep -rn "ArenaGame" src --include=*.tsx` fora do
  próprio arquivo: zero"). Em 09/09/2026 ela é o segundo card da lista. O
  comentário da `BottomNav.tsx` ainda descreve a página como "dungeon + dino +
  pedra-papel-tesoura + torneio" — **são quatro minijogos, não três**. O
  `CLAUDE.md` não descreve os minijogos da página (`grep -ni 'arena\|dino' CLAUDE.md`
  devolve só as linhas de Bits, Masmorra e áudio).
- **Dono**: `src/components/ActivitiesPage.tsx` · **Régua**:
  `src/components/ArenaGame.render.test.tsx`, `src/utils/cortes.contract.test.ts`
  (a régua de som que a Arena reintroduziu).

### 4.5 A lista de atividades (Home) e seus modais

| Superfície | Chega por | Aparece quando | Sai para | Dono |
|---|---|---|---|---|
| `QuickAddBar` | está na Home | sempre (acima do painel) | `onCommit={handleQuickAdd}` | `QuickAddBar.tsx` |
| `CreateModal` | CTA `+ Nova atividade` (`handleAddNewActivity`) e `EvolveTaskModal.onCreateTask` | `{createModalOpen && (…)}` | `onClose={() => setCreateModalOpen(false)}` | `CreateModal.tsx` |
| `EditModal` | toque no lápis de uma atividade (`handleEditActivity`, **único gatilho**: `setEditingActivity(id); setEditModalOpen(true)`) | `{editModalOpen && (…)}` | `onClose` limpa `editModalOpen` e `editingActivity` | `EditModal.tsx` |
| `TaskEditModal` | toque no lápis de uma tarefa (`handleEditTask`) | `{taskEditModalOpen && (…)}` | idem, com `editingTask` | `TaskEditModal.tsx` |
| `PostponeNudgeSheet` | `TaskMeta` → `handlePostponeNudge` | `task={nudgeTaskId ? … : null}` | `handleCloseNudge` | dentro do `App.tsx` |
| `BalanceWeekModal` | botão "Equilibrar minha semana" | `{balanceOpen && (…)}` | `onClose={() => setBalanceOpen(false)}` | `BalanceWeekModal.tsx` |
| `TriagePile` | botão "Arrumar a pilha" → `handleOpenTriage` | `interstitial === 'triage' && triageTasks` | `onClose={() => setTriageTasks(null)}` | `TriagePile.tsx` |

**Demo × pago**: `CreateModal` recebe `capIsDemoBoundary={gameState.accountTier === 'demo'}`
e `onUnlock={() => { setCreateModalOpen(false); setUnlockReason('task-limit'); }}`.
⚰️ **O `EditModal` não monta mais o `UnlockNudge`** (`d044fb2e`, 20/09/2026,
canvas Atividades A1 — "um modal de criação só"): as props `atCap` /
`capIsDemoBoundary` / `activitiesCap` / `onUnlock` saíram, e ele **só edita** —
hoje recebe `rhythm` (a ficha do hábito: janela de 7, "N of the last 7",
maturidade, escudos) e `hideMetrics`. O teto do demo bate num lugar só, o
`CreateModal`. ⚠️ **Divergência com o `CLAUDE.md`**, que ainda diz que o
`EditModal` "passou a exibir o `UnlockNudge` também" (item "Desbloqueio no meio
do jogo") — ver §4.13 e §6.

**`TriagePile`**: quatro saídas de peso igual, `TriageAction = 'today' | 'week' | 'someday' | 'drop'`;
quem aplica é `handleTriageResolve` no `App.tsx`, delegando a `toOpen`,
`postpone`, `toSomeday` e `drop`. A fila é **congelada** ao abrir (`setTriageTasks(triageQueue(…))`),
para o contador não mentir enquanto encolhe.

**Modais de criar e editar (dono, 29/11/2026)**: o tipo (hábito ou tarefa) vem do escolhedor do "+" e não muda dentro do modal (saiu o seletor "Tipo"; data ou repetição no texto não transformam hábito em tarefa). "Quando" tem "Marcar todos" à direita e os 7 quadrados, na criação e na edição (saíram os atalhos de rotina); "Uma vez" fica abaixo, só na criação de tarefa. O box Poder/Harmonia/Benevolência é o último bloco dos três modais.

**Novo hábito (§295, 11/11/2026)**: com `kind === 'habit'` o `CreateModal` mostra tudo de uma vez — sem o botão "Mais opções"/"Menos opções", categoria aberta, rótulo **Quando/When** no horário, placeholder da captura rápida **Exemplo: Caminhar 20 minutos / Example: Walk 20 minutes** e UM só campo de nome (o de cima; o `sm-create-name` não é montado). A tela "Nova tarefa" segue com o recolher. Hábito do catálogo entra com agenda **todo dia** (antes herdava 3x/semana do nível 1 e caía na linha de Tarefas). Régua: `CreateModal.habito.render.test.tsx`.

**Marcar feito abre 5 s de "Desfazer"** (desde 22/09/2026, decisão do dono
**#57**): os handlers de conclusão do `App.tsx` chamam `ofereceDesfazer`
— o da atividade inteira, o da ÚLTIMA etapa (que fecha um hábito com etapas) e,
para a tarefa avulsa, `ofereceDesfazer(antesDaTarefa, task.name, true)` (o snapshot leva
`tasks`/`completedTasks`). ⚰️ **O `UndoToast` (toast do topo, `sonner`) não existe mais** —
`src/components/UndoToast.tsx` foi apagado em `744c06633b` (29/10/2026, pedido do dono): quem aparece é a
**`CompletionTag`**, UMA tag no RODAPÉ com as duas funções — «nome» · feito + o ganho exato (XP e Bits, `RewardPreview mode="after"`) + o botão **Desfazer** (§4.25).
⚰️ O aviso do progresso do dia ("📋 x/y do dia") também saiu do topo: `announceTaskGains` não mostra mais nada, a tag é a única confirmação da conclusão. A tag é global (§4.25), então aparece igual na Home e
na lista de atividades; a regra e o que a reversão devolve estão em
[02 §24-A](02-REGRAS-DE-NEGOCIO.md#desfazer). Passada a janela, marcar continua
sendo irreversível — não existe caminho de desmarcar na UI.

**Régua**: `CreateModal.presets.render.test.tsx`, `QuickAddBar.render.test.tsx`,
`TaskMeta.render.test.tsx`, `StepRow.render.test.tsx`,
`HabitConstancy.hideMetrics.render.test.tsx`,
`BalanceWeekModal.render.test.tsx`.

### 4.6 Loja — `currentView === 'shop'` (hoje: área Mercado)

> ⚠️ **Minimal-ui F5**: o `ShopModal` foi apagado. A vitrine virou as lojinhas
> do Mercado (`area:mercado` → lotes Itens/Decoração/Background com abas por
> moeda e Conquistas, `src/components/mercado/MercadoSheets.tsx` +
> `ShopShelf.tsx`, catálogo em `src/utils/mercadoCatalog.ts`), e a loja de
> Honra (a moeda `emblems`, antes rotulada "Emblemas") mora no Torneio da Arena. O texto abaixo descreve o comportamento
> que as lojinhas herdaram (card sem saldo, troca Créditos → Bits); onde cita
> `ShopModal`, leia `ShopShelf`/`MercadoSheets`.

**Chega por** (histórico): célula 4 da `BottomNav` · **Sai para**: `onClose={() => setCurrentView('main')}`.

⚠️ **Divergência com o `CLAUDE.md`**, que descreve "Loja em ABAS
(Itens/Cenários/Mobílias/Torneio/Missões)". O código tem **dois segmentos**:

```ts
type ShopSegment = 'shop' | 'tournament';
```

- Dentro de `'shop'` há **três seções** de rolagem única (`sections`): Itens
  (`kind === 'chip' || kind === 'heart'`), Cenários (`kind === 'bg'`) e Mobílias
  (`kind === 'furniture'`).
- Dentro de `'tournament'` há uma seção (`TOURNAMENT_ITEMS`) e, **no topo**, as
  missões semanais, sob `{seg === 'tournament' && (weeklyMissions?.length ?? 0) > 0 && (…)}`.
- ⚰️ **A aba Missões não existe mais** — o próprio card bloqueado diz a missão e
  o progresso; o estado `hintFor` ("tocar para revelar") saiu junto.
- **Demo × pago**: `{seg === 'shop' && accountTier === 'demo' && onUnlock && (…)}`
  monta o `UnlockNudge` com `reason="shop"`.
- **Como página × como modal**: `asPage` (o valor que o `App.tsx` passa) devolve
  um `<div>` com o saldo no topo; sem ele, a mesma `body` vai dentro de um
  `ModalSheet` com título "Loja"/"Shop".
- **O que o card de cenário mostra** (`66e32d43`, rodada 2 da `squad-arte`,
  21/09/2026): `const src = BG_THUMBS[item.id] ?? bgImage(bg?.css);` — a
  miniatura 96×52 de `src/assets/backgrounds/thumbs/<id>.png` (`import.meta.glob`
  eager em `BG_THUMBS`); cenário sem miniatura cai na ilustração 1200×648
  reduzida por CSS, ⚰️ que era o caminho de todos até então ("transição
  declarada").
- **Dono**: `src/components/mercado/MercadoSheets.tsx` · **Régua**:
  `mercado/MercadoSheets.render.test.tsx`, `mercadoCatalog.test.ts`,
  `src/utils/weeklyMissions.fiacao.test.ts`.
- **Missão por prédio (07/10/2026).** O lote **não** conta mais a visita da missão listada (desde 12/11/2026, REGISTRO §309, nenhum prédio é listado: o Caderno diário saiu das diárias); o lote **não** leva marca
  e a folha do prédio **não** tem painel de missão (**exceção: o Passeio**, cuja experiência inteira fica no lote — 08/10/2026; a Home só lista a linha "Take a stroll"): a UI das demais vive só no menu de Missões da Home
  (`MissionsSheet`, **UMA folha com três ABAS compactas**, mais a aba **Evento**/"Winterveil" (`NatalSheet`), primeira da ordem, só com save (não na demo) e dentro da janela de `natalAtivo` — 15/12/2026 a 05/01/2027, `utils/natalMissoes.ts` — `PixelTabs variant="compact"`, o mesmo componente do Centro de Evolução —
  desde 14/10/2026 (REGISTRO §52): **Diárias** ("Primeiro dia" + "Hoje"/"Today": Passeio e as 3 missões do dia dos outros
  recursos, numa lista só, o `DailyMissionBoard`: especial do dia aberta no topo com o rótulo "Missão especial", linha fina, prontas "?", abertas e as resgatadas no fim, REGISTRO §132), **Semanal** (mesma ordem: prontas, abertas, resgatadas no fim) ("Esta semana"/"This week") e **Conquistas**; toque ou deslize troca de aba, as já visitadas
  ficam montadas; **um ícone só** na Home (`MissionsLink`), sempre presente — esmaecido sem pendência — com um ponto discreto na aba que
  tem "!"/"?" (§54: até 6 diárias; seção "Primeiras vezes" na aba Diárias; botão Avisos oculto). **Conquistas (§56):** a aba tem Resgatar explícito (cumpriu → Resgatar → a compra abre no Mercado, prédio Conquistas; resgatar não concede o item) e os avisos acionáveis viram balão na fila (`noticeToast`). Os dois ícones antigos (diário/semanal) saíram; linha aponta, pronta, Resgatar). Ver
  [§50-B](02-REGRAS-DE-NEGOCIO.md#50-b-missao-por-predio--materiais-decisao-do-dono-07102026).

### 4.6a Loja — o card sem saldo (medido em 13/09/2026, a pedido do inventário de wireframes)

**Chega por**: tocar o card de um item cujo preço passa do saldo da moeda dele
(`LOJA-07`) · **Sai para**: nada — não navega, não fecha, não abre modal.

⚠️ **O card NÃO é desabilitado por saldo.** `disabled={!action}` só alcança o
item bloqueado por missão (`unlocked === false`, que deixa `action` `undefined`)
e o item já possuído troca a ação por equipar. Com saldo insuficiente o card
segue clicável, e a recusa é o retorno de `onBuy`:

```ts
const buy = (item: ShopItem) => {
  const name = isPt ? item.namePt : item.nameEn;
  const ok = onBuy(item.id);
  say(item.id, ok, ok
    ? (isPt ? `${name} comprado.` : `${name} purchased.`)
    : (isPt ? `Saldo insuficiente para ${name}.` : `Not enough to buy ${name}.`));
};
```

**Aparece quando** — dois sinais, um permanente e um momentâneo:

```ts
const affordable = (isEmblem ? emblems : points) >= item.price;   // permanente
const failing = flash?.id === item.id && !flash.ok;               // 2600 ms
```

**O que se vê/faz**:

- **Antes do toque**, só o PREÇO esmaece: `opacity: affordable ? 1 : 0.5` no
  número (Bits em `bitsNum`, **sem ícone**; Honra em `emblemNum` com o
  `military_tech` dourado ao lado). Arte, nome, descrição e borda **não mudam** —
  a loja continua mostrando o catálogo inteiro.
- **No toque**, `say(...)` acende `flash` e três coisas duram 2600 ms: a borda do
  card vira `--sm2-danger-ink`; a linha `sub` do card (a descrição) troca de cor
  para `--sm2-danger-ink`; e a região `role="status" aria-live="polite"` do topo
  substitui a dica ("Ganhe Bits nos minijogos.") pela frase de recusa, em tinta
  de perigo. Junto vai `navigator.vibrate?.(60)` — o sucesso vibra 25.
- Passados os 2600 ms, `setFlash(f => (f && f.id === id ? null : f))` devolve
  tudo ao estado normal. **Não há tela de "comprar Bits"**, nem atalho para o
  minijogo, nem convite de Créditos no ponto da recusa.

⚠️ **A frase é a mesma para as duas recusas de `shopBuyRefusal`** (`'no-funds'`
e `'already-owned'`): a prateleira (`mercado/ShopShelf.tsx`) lê só o `boolean`, nunca o motivo. Na prática
só `'no-funds'` chega pelo card, pelo desvio de ação descrito acima.

**Dono**: `src/components/mercado/ShopShelf.tsx` (`buy`, `say`, `affordable`, `failing`)
para a TELA; a regra é de `src/utils/shopBuy.ts` (`shopBuyRefusal`, reconferida
sobre o `prev` em `applyShopBuy`) e do `handleShopBuy` (`src/App.tsx`) ·
**Régua**: `src/utils/shopBuy.test.ts` (a recusa `'no-funds'` e o duplo clique
com saldo exatamente igual ao preço) e, para o ESTADO VISUAL (preço em tinta
`muted`, filete e região em `gold-ink`, nunca `danger`), desde 24/09/2026
`src/components/mercado/MercadoSheets.render.test.tsx` ("saldo insuficiente").

### 4.6b Loja — a troca Créditos → Bits (medido em 13/09/2026, a pedido do inventário de wireframes)

**Chega por**: rolar até o fim do segmento `'shop'` (`LOJA-13`) · **Sai para**:
nada — a troca acontece ali mesmo.

**Aparece quando**: `{seg === 'shop' && exchange}` — **último nó do corpo da
Loja**, depois das três seções e depois do `UnlockNudge` do demo. No segmento
`'tournament'` ela não existe.

**O que se vê/faz**: uma linha de cabeçalho com o ícone `diamond` (tom primário)
+ "Trocar Créditos por Bits — você tem N" / "Swap Credits for Bits — you have N",
e abaixo os **três** pacotes de `BITS_PACKS`, lado a lado (grade de 3 colunas).

⚠️ **§373 (14/11/2026):** a troca livre por Crédito saiu. Hoje mora no Cambista (`CreditExchange` em
`src/components/mercado/ShopShelf.tsx`) e são três PACOTES pagos em Créditos, com desconto derivado das constantes:

```ts
export const BITS_PACKS = [
  { id: 'bits-200', bits: 200, credits: 200 },   // sem desconto
  { id: 'bits-500', bits: 500, credits: 460 },   // ~8% off
  { id: 'bits-1000', bits: 1000, credits: 800 }, // ~20% off
] as const;
export const BITS_PACK_DAILY_CAP = 1000; // por dia do jogador (§386), contado no servidor
```

Cada cartão mostra nome (Bolsinha/Bolsa/Baú · Pouch/Purse/Chest), Bits, preço em Créditos, a etiqueta `~N% off` e,
em pt-BR, "cerca de R$ X" (estimado pelo Crédito mais barato; o preço real é o da Play). Embaixo: "Até 1.000 Bits por
dia em pacotes. Hoje ainda cabem N Bits." O pacote que não cabe no que resta do dia (ou nos Créditos) fica desabilitado.
O texto a seguir descreve a versão ANTIGA (troca livre), mantido como histórico:

Cada botão é `diamond` + `credits` → `arrow_forward` → `bits`, com `aria-label`
"Trocar N Créditos por M Bits" / "Swap N Credits for M Bits".

**Estados**:

| Estado | Condição literal | O que se vê |
|---|---|---|
| disponível | `const can = credits >= pack.credits && exchanging === null` | `sm2Button('ghost')`, ícones em tom primário |
| sem Créditos | `credits < pack.credits` | `disabled`, `sm2Button('ghost', true)`, ícones em `muted` |
| em voo | `const busy = exchanging === pack.credits` | o `diamond` do degrau em voo vira `sync`; **os outros dois também ficam `disabled`**, porque `can` exige `exchanging === null` |
| falhou | `ok === false` no `await onExchangeCredits(pack.credits)` | a região `aria-live` diz "A troca não foi concluída. Tente de novo." / "The swap did not go through. Try again."; e o `handleExchangeCredits` do `App.tsx` ainda dá `toast('Créditos insuficientes.')` quando é o servidor que recusa |
| concluiu | `ok === true` | "+M Bits." na região `aria-live` + `toast('+M Bits!')`; o saldo do rodapé (ou do topo, com `asPage`) já mostra o número novo |

**A direção é uma só, e a ausência é a regra**: não existe Bits → Créditos, porque
Créditos são a moeda que libera gerar o pet próprio e farmá-los em minijogo
anularia a única coisa que o dinheiro real compra com exclusividade
(`src/utils/currencies.ts`). **O gasto é do SERVIDOR**:
(hoje `buyBitsPack(packId)` → `POST /api/entitlements?action=buy-bits`; ⚰️ antes
`spendCredits(pack.credits, 'exchange-bits')`, que agora responde 404 `exchange-moved` (não 410, §381: o app leria 410 como conta excluída)); os Bits só entram depois que ele
confirma, e entram os que ELE devolveu, e `credits`/`accountTier` são reescritos com o que ele devolveu (`ent`).

⚠️ **O achado de 19/08/2026 do [`../INVENTARIO-TELAS.md`](../INVENTARIO-TELAS.md)
§5.11 — o emoji 💎 convivendo com `icon-gem.png` nesta tela — não vale mais.**
Hoje há **um** desenho de Crédito no app, o glifo `diamond` do `<Icon>`, e a
lápide está no cabeçalho do `ShopModal.tsx` ("o emoji de gem e o `icon-gem.png`
que conviviam NESTA tela morreram aqui"). Bits continuam **sem ícone nenhum** —
a ausência é a distinção.

**Dono**: `src/components/ShopModal.tsx` (`exchange`, `exchanging`, `say`) +
`src/utils/currencies.ts` (`BITS_PACKS`, `BITS_PACK_DAILY_CAP`; ⚰️ `BITS_EXCHANGE`/`CREDIT_TO_BITS`) +
`handleExchangeCredits` (`src/App.tsx`) · **Régua**:
`src/utils/currencies.test.ts` (os degraus e a fronteira das três moedas).
⚠️ **Nenhum teste monta os botões de troca.**

### 4.7 Soulmon — `currentView === 'pet'`

**Chega por**: chip "Soulmon" da fileira de sub-abas · **Sai para**: os outros
dois chips.

Três blocos, cada um com condição própria e cada um em `Suspense` com
`<ScreenSkeleton language={language} />`:

```jsx
{currentView === 'pet' && (<Suspense …><PetPage …/></Suspense>)}
{currentView === 'pet' && (… <DreamDex rest={gameState.rest ?? createRestState()} …/> …)}
{currentView === 'pet' && (… <AdventureDiary entries={gameState.adventures ?? []} …/> …)}
```

- **`PetPage`** mostra as formas **já desbloqueadas** (nunca as futuras), a
  descrição do oráculo, a classe do estágio (`classTitle`) e as duas habilidades.
  **Novo no delta** (`a388ddb9` em 15/09/2026, refeito em `f1413ddc` pelo canvas
  Pet, `DECISOES-WIREFRAME.md` §22): o **visor de emblemas** — prop
  `achievements={unlockedAchievements(gameState)}` (`utils/achievements.ts`,
  `ACHIEVEMENT_IDS` = 9); **só os abertos são desenhados**, os fechados não viram
  cadeado nem silhueta, e a linha quieta sob o visor diz "Achievements · N of 9";
  o **sigilo de classe** aparece no canto do vidro sob
  `{classeAtual?.sigilo && sigilArt(classeAtual.sigilo) && (…)}`.
  **A aura atrás do herói** (`66e32d43`, 21/09/2026): `auraForElement(dominantElement, 96)`
  — a 96² da rodada 2 preenche o vidro inteiro (`AURA`); quando a 96² não
  existe e a chamada devolve a 128², entra `AURA_128` (o anel a 256 num vidro de
  192, 32 px de cada lado fora — ⚰️ era o único caminho até então):

  ```ts
  const aura = auraForElement(dominantElement, 96);
  const auraStyle = aura && aura === auraForElement(dominantElement, 128) ? AURA_128 : AURA;
  ```

  **Estado**: save legado sem `soulProfile` simplesmente não mostra habilidades;
  sem conquista aberta, sem faixa.
- **`DreamDex`**: os 30 do `DREAM_CATALOG`; o não coletado é **silhueta**, nunca
  "faltando".
- **`AdventureDiary`**: só o que já aconteceu — **não** mostra lacuna, de
  propósito (o contrário do Dex).
- **Régua**: `AdventureDiary.render.test.tsx`.

### 4.8 Estatísticas — Laboratório › Santuário do Vínculo (ex-Observatório) (`labTab === 'stats'`)

> **Árvore de talentos:** na `StatsPage` há só o cartão `TalentTreeEntry` (pontos livres e o botão "Árvore de talentos"; sem save ele não aparece). O botão abre a árvore em **tela cheia** (`createPortal`, `data-talent-fullscreen`, `TalentTreeCard bare`); sai pelo ✕, Esc ou voltar do sistema, e o foco volta ao botão. A árvore abre sempre a 100% (sem zoom, rolagem nativa). Tocar num nó abre um modal sobre ele: descrição, o que falta (texto), quantos pontos atribuir e Confirmar/Cancelar. Detalhe: `docs/manual/06-REFERENCIA/components.md` › `TalentTree.tsx`.

**Chega por**: área Laboratório → lote Santuário do Vínculo (G2, 02/10/2026: não é mais página do menu da Home) · **Sai para**: os outros dois chips.

Quatro cartões, cada um com condição literal dentro da `StatsPage`:

| Cartão | Aparece quando | Observação |
|---|---|---|
| `BirthCard` | `{birth && (…)}` — o `App.tsx` monta `birth` sob `gameState.bornAt \|\| gameState.soulmonMeta?.baseName \|\| gameState.demoCharacterId` | **Demo**: `displaySprite` lê o acervo, que o demo nunca preenche, então há fallback `getSpriteForStage('rookie', gameState.demoCharacterId)` |
| ⚰️ `BestiaryCard`, `FormAlbum` e a linha "Formas já alcançadas" | — | **Saíram do Santuário do Vínculo em 07/10/2026 (pedido do dono: "Encounters e Forms lived podem sair")**. `bestiary` e `formReachedAt` seguem no save (masmorra, cerimônia de evolução); só a tela saiu. |

`MemoriesCard` **não mora aqui** — ele é montado dentro do `DailyReportModal`
(§4.16).

**`hideMetrics` chega à `StatsPage`** (`05808e27`, 20/09/2026, canvas Estatísticas
§27 — até então não chegava): `hideMetrics={gameState.rest?.hideMetrics === true}`
esconde os NÚMEROS — "Nível N" e o `role="progressbar"` do vínculo
(`{!hideMetrics && (…)}`), `daysTogether`, os `feitos`, as frações da estação e
"done N×" — e **preserva as recompensas**: a palavra do vínculo, o `BirthCard`,
as artes do bestiário e do álbum, as medalhas e as listas sem contagem. O
`BirthCard` é o **mesmo** do reveal (§2.3).

**Régua**: `StatsPage.render.test.tsx` (novo — cobre `hideMetrics`),
`BirthCard.render.test.tsx`, `MemoriesCard.render.test.tsx`.

### 4.8a Estatísticas — a primeira vez / o vazio (medido em 13/09/2026, a pedido do inventário de wireframes)

**Chega por**: o chip "Estatísticas" no primeiro uso (`STAT-02`) · **Sai para**:
os outros dois chips.

⚠️ **A medição de 19/08/2026 do [`../INVENTARIO-TELAS.md`](../INVENTARIO-TELAS.md)
está vencida.** Ela descreve **três** listas vazias em texto cru ("No activities
completed yet." / "No tasks completed yet." / "No history yet."); nenhuma das três
strings existe hoje — `grep -n "No activities\|No tasks\|No history" src/components/StatsPage.tsx`
não devolve nada (13/09/2026). As duas tabelas de topo viraram **uma** ("O que
você mais repete"), e as frases foram reescritas.

**O que a tela mostra com o save zerado**, seção por seção:

| Seção | Condição literal | Na primeira vez |
|---|---|---|
| Vínculo | nenhuma — **sempre monta** | a PALAVRA primeiro: `title ?? (isPt ? 'Recém-chegados' : 'Just met')`, "Nível 0" embaixo, `role="progressbar"` em 0% e a frase "Ele só sobe. Cuidar de você é o que aproxima vocês dois — nada aqui desce, nunca." |
| Quem é o seu Soulmon | `{passive && (…)}` | **some inteira** sem traço. Desde a tarefa 23 (p5/bond-aneis) o **ritmo de cuidado** (`carePattern`, só com leitura confiável) saiu daqui e mora no **Perfil** (`perfil/SoulmonPerfil`, linha `ritmo` do cartão "Quem ele é"). Na `EvolutionPath` o número de pontos de cada ramo virou um anel circular (`EvolutionRing`, preenchimento = pontos do ramo ÷ pontos do ramo líder; só visualiza dado existente). Antes: traço e ritmo no mesmo cartão. |
| A jornada | nenhuma — **sempre monta** | "0 dias completos até aqui" (`streakDays`, em `--sm2-font-display`). Tudo o mais é condicional: `daysTogether` (`typeof daysTogether === 'number'`), `BirthCard` (`{birth && …}`), `BestiaryCard` (`{(bestiary?.length ?? 0) > 0 && …}`), `FormAlbum` (`{album && album.length > 0 && …}`), a linha legada (`{!album && formNames.length > 0 && …}`), `feitos` (`{feitos.length > 0 && …}`) e `soulGoal` (`{journey?.soulGoal && …}`) |
| A estação | `{season && (…)}` | o rótulo da estação; **os caminhos só aparecem andados** (`const andados = status.paths.filter(p => p.current >= 1)`) — progresso zero **não** vira `0/20` na tela |
| O que você mais repete | `topRepeated.length === 0` | "Nada concluído ainda. A primeira vez já aparece aqui." / "Nothing finished yet. The very first one shows up here." |
| Últimas conclusões | `recent.length === 0` | "O histórico começa na sua próxima conclusão." / "History starts at your next completion." |

com (as duas derivações, sem o `useMemo` que as envolve no arquivo):

```ts
const topRepeated = Object.entries(activityStats)
  .filter(([, s]) => s.completionCount > 0)
  .sort((a, b) => b[1].completionCount - a[1].completionCount)
  .slice(0, 5);
const recent = completedTasks.slice(-10).reverse();
```

**O vazio tem forma declarada, e ela é mínima**: as duas listas **mantêm** o
`<section>` e o `<h3>`, e trocam só o `<ul>` por um `<p style={sm2Hint}>`.
**Não há ilustração e não há CTA** — ao contrário da pastinha (§4.2b), que usa o
mascote. As duas frases falam do FUTURO ("já aparece aqui", "começa na sua
próxima conclusão"), nunca da falta; é a mesma trava de forma que proíbe o
`0/20` da estação e o "faltam N" do bestiário.

**Dono**: `src/components/StatsPage.tsx` (`topRepeated`, `recent`) ·
**Régua**: `StatsPage.render.test.tsx` — existe desde `05808e27` (20/09/2026).
⚰️ Até 13/09/2026 **nenhum teste montava a `StatsPage`**; hoje
`ls src/components | grep -i 'StatsPage.*test'` devolve o arquivo. Os cartões
continuam com `BirthCard.render.test.tsx` (os de `BestiaryCard`/`FormAlbum` saíram com os componentes). A linha "Nível 0" e o `progressbar` da tabela acima
**somem** com `hideMetrics` (§4.8).

### 4.9 `OraclePage` — `currentView === 'oracle'`, inalcançável (até a minimal-ui F1)

> ⚠️ **Mudou em 23/09/2026 (minimal-ui F1, decisão D6)**: o Oráculo é linha do
> menu ícone da Home (⚰️ o menu da Home saiu; a flag `MENU_SHOWS_RITUAL_TOOLS` vive em `SettingsPage`), e portanto
> **alcançável**. As medições abaixo são o registro de antes.

- **Aparece quando**: `{pane === 'oracle' && (…)}` (`pane = paneFor(currentView, labTab)`, com `currentView === 'page:oracle'`; ⚰️ antes `{currentView === 'oracle' && (…)}`).
- **Como se sabe que é inalcançável** — duas medições de 09/09/2026:
  1. `grep -rn "setCurrentView(" src/ --include=*.tsx | grep -o "setCurrentView('[a-z]*'"`
     devolve **só** `'evolution'`, `'main'` e `'tournament'`; a `BottomNav`
     oferece `main`, `games`, `evolution`, `shop`, `library` e `settings`.
     **Nada leva a `'oracle'`.**
  2. O segundo caminho, o atalho de dono do onboarding, **também morreu**:
     `grep -n "startOracleDebugHold\|cancelOracleDebugHold" src/components/SoulmonOnboarding.tsx`
     devolve apenas as duas **declarações** (`const startOracleDebugHold = () =>`
     e `const cancelOracleDebugHold = () =>`) e **nenhuma chamada** — a intro de
     marca que segurava o mascote por 1,8 s foi apagada quando o portão de
     identidade virou a primeira tela. Sem chamador, `setOracleDebugOpen(true)`
     nunca roda, e o `{oracleDebugOpen ? … : …}` fica preso no ramo falso.
- **Consequência** (até a F1): `PixelizerCard` também era inalcançável — o único
  `<PixelizerCard` do `src/` está dentro da `OraclePage`; desde a F1 chega junto com ela.
- **Dono**: `src/components/OraclePage.tsx`, `src/components/PixelizerCard.tsx`.
- **Régua**: nenhuma. ⚠️ Vai para o `../STATUS.md` como achado.

### 4.10 Evolução — `currentView === 'evolution'`

**Chega por**: área Laboratório (`area:laboratorio`, lote Evolução — `goTo`
chama `contarMissao('evolve-view')` ao entrar na área); ⚰️ a célula 3 da
`BottomNav` saiu na minimal-ui F1 e `EvoTrail.onOpen` não existe mais
(`72196da2`, 20/09/2026) · **Sai para**: as abas sublinhadas Evolução /
Soulmon / Estatísticas (`labTab`) ou o voltar ao Mapa.

Seis blocos, com estas condições literais (a quarta ganhou `!gameState.demoCharacterId`
em `acf4413e` — dois convites iguais na mesma tela é cobrança, EVO-20; o quinto
nasceu em `84ae4937`, 21/09/2026 — eram cinco):

```jsx
{currentView === 'evolution' && gameState.demoCharacterId && (…UnlockNudge…)}
{currentView === 'evolution' && (…EvolutionPath…)}
{currentView === 'evolution' && canRebirth(gameState) && (…botão Renascimento…)}
{currentView === 'evolution' && rebirthRefusal(gameState) === 'not-paid' && !gameState.demoCharacterId && (…UnlockNudge…)}
{currentView === 'evolution' && rebirthRefusal(gameState) === 'not-ultra' && !gameState.demoCharacterId && (…frase "O padrão ainda não chegou ao limite do que esta forma ocupa."…)}
{currentView === 'evolution' && gameState.rebirth && (…linha "Já aconteceu, uma vez. Renasceu do … como …. É ele. Ainda é ele."…)}
```

- **`not-ultra`** (copy §5.4): é **uma frase em `sm2Hint`**, `data-rebirth-block`,
  sem botão e sem convite — a própria página já conta a escada. O `CLAUDE.md`
  ("`not-ultra` não vira convite") continua verdadeiro: o que entrou é
  contexto, não saída. **`already-used`** segue sendo a linha de registro, que
  ganhou a família obrigatória da §11 ("É ele. Ainda é ele." / "Same pattern.
  Still the same one.") — ⚰️ dizia só "Renasceu do X como "Y"".

- **Demo × pago no convite**: `variant={gameState.accountTier === 'paid' ? 'reveal' : 'buy'}`;
  `onOpen` chama `setUpgradeRitual(true)` para quem já pagou e
  `setUnlockReason('evolution')` para quem não pagou.
- **`EvolutionPath`**: o visor da forma atual é **um gesto com dois sentidos**
  (`acf4413e`, canvas Evolução V2, `DECISOES-WIREFRAME.md` §24):

  ```ts
  const evoluiNoToque = prontoParaEvoluir && !incubating && !evolutionLocked && Boolean(onEvolveRequest);
  const acaoDoVisor = evoluiNoToque ? onEvolveRequest : onToggleEvolutionLock;
  ```

  Com a barra cheia, sem incubação e o cadeado aberto o toque **evolui** (`onEvolveRequest` →
  `handleEvolveRequest`, o mesmo do botão "EVOLVE" da Home); nos outros casos
  alterna `evolutionLocked` (`onToggleEvolutionLock` → `handleToggleEvolutionLock`).
  O `aria-label` do visor (`rotuloDoVisor`) diz qual dos dois vai acontecer
  ("Pronto — toque para evoluir" / "Evolução segurada, toque para liberar" /
  "Evolução liberada, toque para segurar"). O `title` do visor (`tituloDoVisor`)
  nomeia o gesto desde `84ae4937` (21/09/2026, copy §3.2/§3.3): "Encostar" /
  "Touch it" quando evolui, "Soltar" / "Release" quando segurada, "Segurar" /
  "Hold" quando liberada — ⚰️ era "Evoluir" / "Liberar evolução" / "Segurar
  evolução"; nunca "travar"/"lock" em texto de jogador. A frase da barra
  (`fraseProgresso`) com a barra cheia: cadeado aberto → "O padrão está pronto.
  Ele espera você encostar. Toque no seu Soulmon para evoluir." (a 2ª oração
  continua ensinando o gesto — `evolucaoManual.contract.test.ts` exige); cadeado
  fechado → "Ele espera. Esperar não tira nada dele." ⚰️ ("Pronto para evoluir —
  mas você segurou a evolução."). A dica sob o cadeado fechado perdeu "nos dias
  difíceis": "Segurar a forma não protege os corações." O mesmo estado do cadeado continua
  como botão de 44px (`data-lock-button`, `aria-pressed={evolutionLocked}`) para
  quem não descobre o gesto; segurada = placa "ON HOLD"/"SEGURADA" dentro do
  vidro. ⚰️ Até `2580b73a` o toque no visor **só** alternava o cadeado.
  **Incubação** (WP4.29, D-G8c, `8be8f9c5`/`355959b4`): `EvolutionPath` recebe
  `incubating={incubandoAgora}`. Com a barra cheia e a incubação correndo, o
  toque **não evolui** (o `!incubating` do `evoluiNoToque` acima) — e a frase da barra (que vem **antes** do ramo do cadeado) e o `aria-label`
  do visor dizem por quê: "A próxima forma está tomando corpo. Leva um tempo —
  volte quando quiser, ela espera por você." / "A próxima forma está tomando
  corpo". Sem número nem unidade de tempo (R-I). ⚰️ Antes de `355959b4` a
  página dizia "toque para evoluir" durante a incubação. A mesma frase aparece
  na Home como aviso `'incubacao'` (§3.2).
  **Nós da árvore** são `SoulNode` (SVG por token, `evolution/nodeArt.tsx`);
  ⚰️ os PNGs de nó saíram junto com o `EvoTrail`.
  **Estados de sprite**: `generatingSprites` (o card `GERANDO`), `onRetrySprite`,
  `onRevertVisor`, `onTuneVisor`, `onSeenTune`; `carePattern` só é passado
  quando `carePatternReading.confident`.
- **Régua**: `src/components/evolucaoManual.contract.test.ts` (a régua VIVA da
  evolução manual), `EvolutionPath.estados.render.test.tsx`,
  `EvolutionPath.silhueta.render.test.tsx`, `EvolutionPath.sprite.render.test.tsx`,
  `EvolutionPath.credencial.render.test.tsx`,
  `EvolutionPath.sintonia-anuncio.render.test.tsx`.

### 4.11 `EvolutionCeremony` e `EvolveTaskModal`

- **`EvolutionCeremony`** — **Chega por**: `handleEvolveRequest`, que só abre se
  o destino for diferente do estágio atual:

  ```ts
  if (next !== evolutionStage) setEvolutionCeremony({ from: evolutionStage, to: next });
  ```

  **Aparece quando**: `{evolutionCeremony && (…)}` · **Sai para**:
  `onEvolved={handleEvolve}` (o commit) e `onClose={() => setEvolutionCeremony(null)}`.
  **O que se vê**: um **visor de tela cheia** (`b83f30cd`, canvas Evolução D-E6):
  o vídeo é o cenário **dentro** do vidro; os sprites da forma atual e da
  próxima intercalam por `TOTAL_MS` (3000 ms), brancos, até estabilizar na
  evoluída — **nunca abaixo de `MIN_STEP_MS` (340 ms)** entre trocas (WCAG
  2.3.1; antes o intervalo caía a 55 ms). Fora do vidro, a faixa "EVOLVED INTO" +
  nome + data (`reachedAt`) + o primário "Seguimos juntos" / "We keep going
  together" (`84ae4937`, 21/09/2026, copy §3.2 — a mesma saída do
  `MilestoneCeremony`; ⚰️ era "Vamos seguir juntos" / "Let's keep going together").
  É `role="dialog"` + `aria-modal` com foco preso (`useDialogA11y`); **Escape só
  depois de `done`** — fechar antes seria abandonar a evolução no meio, e o commit
  acontece em `onEvolved`.
  **Movimento reduzido** (`usePrefersReducedMotion`): muda a ESTRUTURA, não a
  pausa — quadro parado antes (64) → `arrow_forward` → depois (128), sem burst e
  sem vídeo, com a evolução commitada na montagem; a cerimônia continua
  esperando o gesto.

- **`EvolveTaskModal`** — **Aparece quando**:

  ```jsx
  isOpen={evolveModalStage !== null && evolutionCeremony === null}
  ```

  ⚠️ O `evolutionCeremony === null` é o encadeamento que **faltava**: evoluir
  abria a cerimônia (z-500) e este modal montava por baixo (z-50), reaparecendo
  cobrando "crie mais atividades" quando ela fechava.
  **Sai para**: `onCreateTask` → `setEvolveModalStage(null)` + `setCreateModalOpen(true)`.
  **Número que ele mostra**: `registeredForDay(gameState, new Date().getDay(), new Date().toDateString())`
  — cadastradas **para hoje**, nunca `activities.length` cru; o texto
  "complete N tasks per day" tem plural real (`acf4413e`, X7).
  **Superfície**: desde `acf4413e` é um `RitualDialog` (`ritual/RitualKit.tsx`,
  `zIndex={200}`) — trap, Escape e devolução de foco vêm dele.
- **Régua**: `src/components/filaDeAvisos.contract.test.ts` trava a string do
  `isOpen`.

### 4.12 `RebirthModal`

- **Chega por**: botão "Renascimento" da página de Evolução ·
  **Aparece quando**: `{rebirthOpen && (…)}`, e o botão que o abre só existe sob
  `canRebirth(gameState)`.
- **Sai para**: `onConfirm` (async — só fecha com `ok`) e `onClose`.
- **Estados**: a confirmação exige **um segundo toque** (`confirmando`); a perda
  é dita **antes** de qualquer escolha, com nome e número, e o que **não** se
  perde é dito junto. "Renascer" sem nome de criatura (`podeSeguir = criaturaLimpa.length > 0 && !ocupado`)
  é inerte **por superfície** (`aria-disabled={!podeSeguir}`, tinta `muted`),
  nunca opacidade; o erro é um
  `role="alert"` âmbar (`acf4413e`).
- **Recusa motivada**: `rebirthRefusal` distingue `not-paid` / `not-ultra` /
  `already-used`; só `not-paid` vira convite (`UnlockNudge` com `reason="evolution"`),
  e só quando o convite do demo não está na mesma tela (§4.10).
- **Dono**: `src/components/RebirthModal.tsx` + `src/utils/rebirth.ts`.

### 4.13 `UnlockNudge` e `UnlockAccountModal`

- **`UnlockAccountModal`** — **Aparece quando**: `{unlockReason && (…)}`, na raiz
  do `App`. **Nunca abre sozinho.** `UnlockReason = 'task-limit' | 'evolution' | 'report' | 'shop' | 'reveal-demo'`
  (o quinto entrou em `a1181a5b`, com o código `revealDemo` no schema de
  telemetria, cliente e servidor).
  **Sai para**: `onUnlocked={handleAccountUnlocked}` (só depois de o **servidor**
  confirmar) e `onClose={() => setUnlockReason(null)}`.
- **`UnlockNudge`** — ⚠️ **Divergência com o `CLAUDE.md`**, que fala em "dois
  lugares" e depois corrige para "TRÊS", **e cita o `EditModal`, que já não
  monta o convite**. Medido em 20/09/2026
  (`grep -rn "<UnlockNudge" src --include=*.tsx | grep -v "\.test\." | wc -l` → **6**,
  o mesmo número de 09/09/2026 com um lugar trocado):

  | Onde | `reason` | Condição |
  |---|---|---|
  | `CreateModal.tsx` | `task-limit` | teto do demo |
  | ⚰️ `EditModal.tsx` | `task-limit` | **saiu em `d044fb2e`** (A1 do canvas Atividades: um modal de criação só — o `EditModal` não cria mais, então não há teto para bater) |
  | `SoulmonOnboarding.tsx` (`REVEAL_DEMO`) | `reveal-demo` | `step === REVEAL_DEMO && demoReading` — novo em `a1181a5b` (§2.3) |
  | `mercado/MercadoSheets.tsx` (⚰️ antes `ShopModal.tsx`, apagado na minimal-ui F5) | `shop` | `seg === 'shop' && accountTier === 'demo' && onUnlock` |
  | `DailyReportModal.tsx` | `report` | `showOffer` (`ofereceNoRelatorio`, com cap semanal por `offerShownWeek`) |
  | `App.tsx` (Evolução) | `evolution` | `currentView === 'evolution' && gameState.demoCharacterId` |
  | `App.tsx` (Renascimento) | `evolution` | `rebirthRefusal(gameState) === 'not-paid' && !gameState.demoCharacterId` |

- **Régua**: `src/components/ofertaDoisCanais.contract.test.ts`,
  `UnlockAccountModal.copy.render.test.tsx`,
  `UnlockAccountModal.dismiss.render.test.tsx`.

### 4.14 Os jogos

| Jogo | Chega por | Sai para | Estados | Dono |
|---|---|---|---|---|
| `DungeonGame` | lote da área Exploração (⚰️ card na `ActivitiesPage` até a F5) | `onExit` | `phase`: `intro` → `attack`/`defend`/`result` → `enemy-down` → `floor-clear` → `run-complete` \| `lost`; `floor` até `MAX_FLOORS` (5); o bônus por camada `clearBonus` passa por `DUNGEON_BITS_FACTOR` (desde 14/11/2026 ×0,2 → 2/3/4/5/6 Bits, REGISTRO §372; ⚰️ 4/6/8/10/12 de 30/09 a 14/11; ⚰️ 10/15/20/25/30) e a folha `MasmorraSheet` mostra `BitsHoje`. **O vocabulário na tela é o da bíblia desde `84ae4937` (21/09/2026, copy §4)**: o subtítulo diz "Camada N de 5" / "Layer N of 5" (números de `MAX_FLOORS`, nunca à mão); o primário do `intro` é "Descer" / "Go down" (⚰️ "Entrar na masmorra"); `enemy-down` diz "‹nome› parou de insistir aqui." (⚰️ "derrotado!" — nenhuma criatura da Malha morre); `floor-clear` = "Camada N limpa."; `run-complete` = "As 5 camadas ficaram para trás." + a frase do Glitchtama "com um dia inteiro preso dentro" + "Descer de novo" (⚰️ "Nova run"); `lost` = "Você subiu. A descida ficou pelo caminho — e só ela." + "Seus corações continuam intactos." | `DungeonGame.tsx` |
| `ArenaGame` | lote Duelo da área Arena (⚰️ card na `ActivitiesPage` até a F5) | `onExit` | usa a ficha (`skills`, elemento) | `ArenaGame.tsx` |
| `DinoGame` | **Salão de Jogos** (`SalaoSheet` → `onStart('dino')`; desde 30/09/2026 — ⚰️ lote da Exploração e card da `ActivitiesPage` até a F5) | `onExit` | `onScore={onDinoScore}` alimenta o recorde; **Obstáculos** (rodada 3, 30/09/2026): ossos e cristais de fogo frio, cada um dos quatro degraus (`OBSTACLE_TIERS`) com TRÊS variantes `a`/`b`/`c` sorteadas no spawn, cada uma com a própria caixa de colisão medida (`hit` na horizontal e `top` de vazio acima); o título da folha é "Corrida com obstáculos"/"Obstacle Run". O corredor é `lineIconForStage(evolutionStage, 64, demoCharacterId) ?? getSpriteForStage(…)` (`utils/lineIcons.ts`, rodada 2, 21/09/2026 — o ícone-ficha 64² da linha; sprite a 0,25× quando o estágio não é de linha) | `DinoGame.tsx` |
| `RPSGame` | **Salão de Jogos** (`SalaoSheet` → `onStart('ppt')`; ⚰️ lote único `ppt` da área Jogos e card da `ActivitiesPage` até a F5) | `onExit` | duelo curto | `RPSGame.tsx` |
| `EcoGame` · `BolhasGame` (`mode="foco"`) · `TrocaGame` · `PicrossGame` · `RevisaoGame` | **Ateliê da Mente** (`MenteSheet` → `onStart(id)`; `MenteGame` = `'eco' \| 'bolhas' \| 'troca' \| 'picross' \| 'revisao'`) | `onExit` | cada jogo tem o vidro pintado (`GameVisor scene=`): `ATELIE_SCENE` na Eco/Revisão, `REFUGIO_SCENE` nas Bolhas, `trocaCeuScene`/`trocaGrutaScene` na Troca, e sprites 48² de `MINI_FX` (pedras da Eco por FORMA — anel, losango, quadrado, triângulo —, bolha-sonho/fiapo/pop/fumaça nas Bolhas) — leva `visores`, 01/10/2026, `utils/visorScenes.ts`; pagam Bits pelo **mesmo funil** (`onEarnPoints`, teto diário); `PicrossGame` e `RevisaoGame` recebem `todayKey` (`playerDayIso`) e a `RevisaoGame` os cartões do save (`review` / `onReviewChange` → `gameState.review`); a linha da Revisão mostra "N para hoje" (`dueCards`) ou `REVIEW_SESSION_BITS` | `mente/*.tsx` |
| `RespiracaoGame` · `BolhasGame` (`mode="calma"`) | **Refúgio** (`RefugioSheet` → `onStart('respiracao' \| 'bolhas-calmas')`; ou o convite da fila 2, §3.2 `'refugio'`, que abre a respiração direto) | `onExit` | **não recebem `onEarnPoints`**: não pagam, não pontuam; vidro `REFUGIO_SCENE` e a bolha da respiração é o sprite `MINI_FX.bolhaRespiro` a 144 px (3×); rodapé `SupportNote` (aviso de ajuda, `tel:188` em PT) sempre visível na folha | `refugio/*.tsx` |
| `NightmareBattle` | **fila de intersticiais** | `onWin={handleNightmareWin}` / `onLose`/`onClose` = `closeNightmare`; desde `6fe6c73a` é um `RitualDialog` (trap, Escape, devolução de foco) | perder não custa nada, e a tela diz isso | `NightmareBattle.tsx` |
| ⚰️ `PlayCard` | **não é mais montado** (`f5ead7c0`, 16/09/2026) — Brincar é a célula `play` do deck do `CompanionHUD` (§4.2) | — | `available` / `canPlay` / `playedToday` (`playDeck` no `App.tsx`) | `PlayCard.tsx` segue no repo sem consumidor |

**Diferenciar Arena e Torneio (09/10/2026):** o Torneio é disputa social com
ranking de temporada (`TournamentPage`); o Duelo da Arena é PvE solo, com cinco
rodadas contra inimigos ajustados automaticamente ao nível do Soulmon
(`arenaFoeSides`). A escolha entre essas atividades existe nos dois lotes da
área Arena. A Arena ainda não oferece controle manual de dificuldade; seus
parâmetros continuam no balanceamento medido. A Corrida com obstáculos ganhou
uma opção visual de Pesadelo: o pet vira silhueta com olhos brilhantes; a
física, pontuação e Bits continuam iguais. O consumível Premium com estrela não
foi criado nesta fatia porque o catálogo e as regras de recompensa ainda não
definem um SKU Premium; não classificar itens comuns como Premium.

**Os três prédios de Jogos (30/09/2026)** — `AreaView` monta `SalaoSheet`,
`MenteSheet` ou `RefugioSheet` conforme `open?.id` (`'salao'`/`'mente'`/`'refugio'`)
e o jogo por cima quando `game` é setado (`start`); cada linha de jogo do Ateliê e do Refúgio é uma porta
(`GameRow`: nome, o que pede, descrição, "até N Bits" ou meta, CTA "Jogar"/"Abrir"/"Começar").
`Salão`, `Ateliê` e a `Masmorra` mostram `BitsHoje` ("Bits de minijogo hoje: X de
`MINIGAME_BITS_PER_DAY`", de `minigameBitsToday` via `PlayHandlers.minigameBitsToday`; cheio
= jogos abertos, Bits voltam amanhã); o Refúgio não mostra. **Mudos:** `DinoGame` e
`RPSGame` deixaram de chamar `playTaskComplete` ao vencer (C-11, 30/09/2026 — vencer
minijogo não é concluir tarefa, R-CAT).

**Chrome comum dos quatro jogos** (`src/components/games/GameKit.tsx`, novo em
`6fe6c73a`, canvas Jogos §25): `GameRoot` (a página, `position: fixed`, **reserva a
faixa da nav inferior** — a nav continua visível, e sair pelo Início é caminho
legítimo) › `GameHeader` (título + × 44 que chama `onClose` = o `onExit` do jogo, e
é **o primeiro interativo** da tela) › `GameVisor` (o minijogo é o conteúdo do
vidro) › `HpBars`/`TimingBar`/`FxPopup` (`role="status"`) embaixo — ⚠️ a LUTA da Masmorra, do Pesadelo e da Arena saiu do visor e é a `BattleStage` em tela cheia (04/10/2026, REGISTRO §20.10; o visor segue nos lobbies, na Home e no Dino) (`TimingBar` mora em
`src/components/pixel/TimingBar.tsx`; os outros dois no `GameKit`). Sem `Suspense`
novo: ⚰️ o ponto de montagem era `{openGame === '<id>' && (…)}` na
`ActivitiesPage`; desde a minimal-ui F5 é `{game === '<id>' && (…)}` no
`AreaView`, por cima da área, dentro de um `Suspense`.

**`NightmareBattle` — aparece quando** (efeito no `App.tsx`, transcrito):

```ts
if (nightmareOpen) return;
const gate = {
  nowMs: now.getTime(),
  sleeping: isSleeping,
  wakePending: dayWakePending,
  busy: naMasmorra || isMissionAway(guildMission, now.getTime()),
  onHome: currentView === 'home',
  completionWokeAt,
};
if (!nightmareGateOpen(gate)) { /* timer de nightmareRetryInMs(gate) re-dispara */ return; }
if (hasPendingGoodDream(gameState.nightmares)) { setGoodDreamNow(true); setNightmareOpen(true); return; }
const rest = gameState.rest;
if (!rest) return;
if (!hasPendingNightmare(gameState.nightmares ?? EMPTY_NIGHTMARES, rest, now)) return;
setNightmareOpen(true);
```

`não percorrida` — depende de noite registrada. Desde o REGISTRO §149 não há
janela de horas: é a primeira coisa do dia do jogador, a qualquer hora, depois
de acordar o Soulmon (depois da celebração se ele acordou por conclusão;
esperando se ele está na Masmorra ou em missão da guilda).

**Brincar — a célula `play` do deck**: `available: jaConcluiuAlgo` (`playDeck`,
`useMemo` no `App.tsx`). ⚰️ O `PlayCard` era montado sob `{jaConcluiuAlgo && (…)}`;
o gate é o mesmo, mas hoje é **célula inerte, não card ausente** — antes da
primeira conclusão `canPlay` exige energia ≥ `PLAY_ENERGY_COST` (1), energia vem
de comida e comida vem de concluir, então no dia 1 a célula nasce inerte com o
rótulo "Brincar — depois da primeira atividade".

**Cenas da masmorra (30/09/2026):** os cinco andares clássicos deixaram de ser degradês CSS (dois deles magenta, fora do kit) e viraram CINCO cenas pintadas 1080×1920 na paleta petróleo/turquesa/cobre da Home (`utils/dungeonScenes.ts`, `bg/dungeon-classic-*`; ⚰️ Retro Pet/VHS/Neon Sunset/CRT/Glitch como degradês); a cena não é gravada no save, só os nomes mudaram. `bg` agora é o SHORTHAND `url(...) center/cover <cor>` (cor de reserva = média da cena).

**`MAX_FLOORS`** mora em `src/components/DungeonGame.tsx` (medido em 09/09/2026;
o `CLAUDE.md` já registra que ele **não** está em `utils/dungeon.ts`).
⚠️ **Divergência de vocabulário com o `CLAUDE.md`** (linha ⚔️ Masmorra: "uma run =
5 andares", "Concluir os 5 andares"): desde 21/09/2026 o jogador lê **descida** e
**camada**; `run`/`andar`/`floor` seguem sendo os nomes de código (`MAX_FLOORS`,
`floor`, `startRun`, `'run-complete'`). A mecânica não mudou — só o texto.

### 4.15 Torneio — `currentView === 'tournament'`

**Chega por**: área Arena → lote Torneio (`AreaSheet`, minimal-ui F5); ⚰️ antes,
`onOpenTournament` da `ActivitiesPage` · **Sai para**: fechar a folha ou voltar ao Mapa.

- **O que se vê/faz** (desde 02/10/2026): o menu tem **três entradas só de ícone** —
  Desafiar (`swords`), Missões (`task_alt`) e Loja (`storefront`, só com `shop`); o nome
  fica em `aria-label`/`title`. A folha **abre em Desafiar** (cai direto no combate). A
  linha do topo é só `tournamentWindowLabel` ("Dias restantes: N" / "Remaining days: N")
  + a Honra. ⚰️ A aba "Faixa" saiu do menu: a **faixa** atual virou um **indicador no canto
  direito da linha do título** (`data-tier-indicator`, `TierMark` 32 px, portal para o
  `headSlotRef` do `AreaSheet`); tocar abre a **folha das faixas** (`RitualDialog`, seta de
  voltar no topo esquerdo `data-tiers-back`) com a faixa atual, as cinco insígnias, o
  progresso e "só sobe". A faixa (`getTierStanding`) continua **antes** do ranking; o ranking é uma **janela de ±`RANK_WINDOW` (3) posições**, com a season inteira a um toque; o
  placar de derrota é tinta neutra; perder também rende Honra e a tela diz. A marca da faixa (`TierMark`) é, desde a rodada 7 (A1, 04/10/2026), um GLIFO sem box (`TIER_ICON`: park · military_tech · star · emoji_events · auto_awesome · diamond · swords para Madeira→Mestre; 32 px na faixa atual e 24 px na escada de sete); `TIER_INSIGNIA_ART` ficou vazio (as insígnias antigas da rodada 3 não casam com as faixas novas — arte de metal por faixa é o prompt P3 do dono). A aba de Missões do Torneio usa o "?" amarelo (`question`, A2). O oponente continua com o sprite do ESTÁGIO REAL dele; `dueloArt.ts` (`dueloOponenteArt`, seis retratos de criatura por elemento) está **sem chamada** (DUELO-1 em `PERGUNTAS-DO-DONO.md`).
- **Estados**: **requisito** — desde 02/10/2026 (H13) NÃO há interruptor de PvP (o
  personagem já nasce nele). Abaixo do Vínculo `BOND_PVP_MIN_LEVEL` (5) a aba Desafiar
  mostra o card `data-torneio-requisito`: "A Ranqueada abre no Vínculo 5" (só na aba Ranqueada; o Treino abre no Vínculo 1), barra de
  progresso, onde a pessoa está e quanto falta, o porquê (é social) e "sem pressa"; o
  gate real continua sendo decidido pelo servidor. Aberto, sobra o aviso do apelido
  público (`data-torneio-aviso-publico`).
- **Efeitos ao jogar**: `onEarnEmblems` soma Honra **e** chama
  `contarMissao('tournament-match')` (conta a PARTIDA, não a vitória);
  `onMatchPlayed` credita XP de Vínculo.
- **Duelo fantasma (30/09/2026)**: se o oponente traz `opp.duel` e o servidor mandou
  `myDuel` (`r.me?.duel`), o "Desafiar" chama `startDuel` (o servidor gasta a partida e
  sorteia `seed`) e `setDuel(...)`; o componente devolve `<DuelScreen>` **no lugar** da
  página, em **TELA CHEIA** (`games/BattleStage.tsx`, rodada 5/I10, 02/10/2026): o background da
  Arena cobre a viewport, o seu Soulmon fica embaixo à esquerda (grande) e o oponente em
  cima à direita (menor), cada um com as barras de HP e de ENERGIA EM CIMA do personagem
  (desde 04/10/2026, REGISTRO §20.10, e os lutadores ficaram BEM maiores); a barra de
  cheer (24 toques, lenta; "?" com a explicação — nenhuma frase na cena) fica no pé, ao
  lado do **mascote da torcida** (um bichinho de pixel no canto inferior direito que pula e
  grita "VAI!"/"CHEER!" a cada toque), e o **X no canto superior
  direito** pede confirmação ("Sair do duelo? Conta como derrota."). Os pets lutam sozinhos
  num passo de ~1,7 s (~35–42 s no total; investida ou projétil com a arte de skill do
  ELEMENTO; o especial é o projétil grande); toque em QUALQUER lugar enche a barra de cheer e,
  cheia, ela despeja energia no pet; **energia cheia de qualquer um dos dois = o ESPECIAL,
  DIRETO, sem mecânica de uso nem de defesa**. A torcida só soma; não torcer não tira nada. Fim da luta (`phase === 'done'`,
  "Conferindo o resultado…") → `onDone(cheers)` → `resolveMatch(opp, cheers)` →
  `playMatch(saveId, opp.id, cheers, forfeit)`. **Sair** ("Sair do duelo"/"Leave the
  duel", `onClose`, inerte em `done`) → `leaveDuel` → `resolveMatch(opp, [], true)` =
  **derrota**. Sem a ficha de luta (servidor antigo) a partida segue direto por
  `resolveMatch(opp, [])`. Falha → `fightError` ("A partida não aconteceu. Tente de
  novo."). A tela nasce **muda** (R-NOVA, `docs/SOM.md`); o Guia (`GuideModal`) ganhou
  o parágrafo "No duelo do Torneio os pets lutam sozinhos…". Dono: `DuelScreen.tsx`
  (regra em `functions/api/_duel.js`); `não percorrida`.
- **Resultado da partida**: um `RitualDialog` (`zIndex={400}`, `3f359acc`) com as
  duas criaturas em mini-visor; "Fight" tem nome acessível "Fight — challenge
  ‹nome›" (WCAG 2.5.3). (⚰️ o switch de PvP travado, inerte por forma, saiu em 02/10/2026.)
- **O que os mini-visores mostram** (`66e32d43`, rodada 2, 21/09/2026 — D-J13
  cumprida): o oponente a 64 é `lineIconForStage(o.stage, 64) ?? getSpriteForStage(o.stage)`;
  a linha do ranking a 32 é `lineIconForStage(r.stage, 32)` com `imageRendering:
  'pixelated'`, e cai no sprite a 0,125× com `imageRendering: 'auto'` (⚰️ o
  único caminho, "transição até os ícones 32²") quando o estágio não é de linha.
- **Dono**: `src/components/TournamentPage.tsx` · **Régua**:
  `TournamentPage.bondGate.test.tsx`.

### 4.16 `DailyReportModal` (+ humor, aventura, memórias, oferta)

- **Chega por**: a fila de intersticiais · **Aparece quando**:

  ```jsx
  {interstitial === 'dailyReport' && gameState.lastDayReport && (
  ```

  e o `showDailyReport` é ligado por um efeito com a trava de 1×/dia:

  ```ts
  if (readLocal(STORAGE_KEYS.DAILY_REPORT_SHOWN) === report.date) return;
  setShowDailyReport(true);
  ```

  Desde 14/10/2026 a marca `DAILY_REPORT_SHOWN` é gravada **AO MOSTRAR** (`onShow` da fila central, §3.1), não só ao fechar:
  fechar o app com o resumo aberto não o traz de volta. **Forma:** modal CENTRALIZADO (`ModalSheet placement="center"`), em
  passos — **ontem** (a manchete, as tarefas de ontem e os corações NO MESMO modal, `data-report-step="yesterday"`), a
  **aventura** (`AreaSheet` com o NPC do scroll, passo separado; desde 15/10/2026 (REGISTRO §66) o conteúdo é o `StrollFind` — a missão e o destino escolhidos no dia anterior ligados ao que o Soulmon encontrou —, a MESMA peça da seção "Da aventura de ontem" da folha do Passeio, sem pop-up com visual próprio) e **hoje** (humor/oferta/memórias).

- **Sai para**: `onClose` (`closeDailyReport` no `App.tsx`, o mesmo caminho do botão, do ✕, do Esc, do voltar do Android e
  da falha do item) — que **primeiro** grava o marco de memória
  (`markMemoryShown`, idempotente; registrado ao FECHAR, não ao abrir) e depois
  chama `handleCloseDailyReport`.
- **O que se vê/faz**: o resumo do dia; o **check-in de humor** (5 carinhas,
  `moodToday={moodFor(…)}` / `onPickMood={handlePickMood}` — opcional e nunca
  alimenta pontuação); `onRecoverHearts`; a aventura da noite (`aventuraDaNoite`,
  com `adventureIsNew`); o `MemoriesCard` sob `memories !== null`
  (`memoryToShow` compara por **igualdade**, então o cartão aparece uma vez em 30
  e uma em 90 dias); e a **oferta** sob `showOffer={ofereceNoRelatorio}`, que ao
  abrir marca a semana **antes** (`offerShownWeek`) e chama `setUnlockReason('report')`.
- **Estados**: `soulGoal` volta em dias completos e no retorno de ausência.
- **As manchetes e as notas** (`84ae4937`, 21/09/2026, copy §2 — o mundo
  constata, sem `!`; a decisão ordena `welcome` → `degenerated` → `wasPerfect` →
  `heartsLost > 0` → o resto): `welcome` → "Que saudade!" (mantida, decisão 3 do
  dono); `degenerated` → "Ele recolheu para uma forma que se sustenta com menos."
  (⚰️ "Seu Soulmon voltou um estágio") **mais a nota** "Nada do que foi
  descoberto saiu. O caminho de volta é o mesmo caminho."; `wasPerfect` → "Um
  trecho fechou." (⚰️ "Dia completo!") **mais a nota** "A fagulha firmou.";
  `heartsLost > 0` → "Um dia mais devagar."; senão "Dia novo." (⚰️ "Novo dia!").
  A linha de corações com perda diz "O padrão afrouxou um pouco." (⚰️ "meio em
  recuperação" / "N em recuperação" — sem número, sem causa). `restDayUsed` →
  "A maré absorveu ontem. Nada foi cobrado. Ela recarrega na segunda." (⚰️ "usou
  a folga da semana"); `weeklyRelief` → "A maré devolveu um pouco. Semana nova."
  **Sem saldo** de folga em lugar nenhum (§10 da bíblia).
- **Dono**: `src/components/DailyReportModal.tsx` · **Régua**:
  `DailyReportModal.aventura.render.test.tsx`,
  `src/components/ofertaDoisCanais.contract.test.ts`, `src/narrativa.contract.test.ts`
  (vocabulário vetado).

### 4.17 `MorningCheckIn`

- **Chega por**: a fila · **Aparece quando**: `{interstitial === 'checkIn' && checkInPlanData && (…)}`,
  e o plano é congelado por um efeito com **quatro** guardas literais:

  ```ts
  if (checkInPromptedRef.current === hoje) return;
  if (!hasCompletedOnboarding || !hasCompletedTutorial) return;
  if (!needsCheckIn(gameState, now)) return;
  const plan = checkInPlan(gameState, now);
  if (plan.habitsToday.length === 0 && plan.suggestedFocus.length === 0 && plan.carryOver.length === 0) return;
  ```

- **Sai para**: `onConfirm={handleCheckInConfirm}` (grava focos, conta missão,
  credita XP, emite `checkin_commit`) ou `onSkip={handleCheckInSkip}` (**marca o
  dia do mesmo jeito** — um ritual que reaparece por ter sido recusado é
  cobrança).
- **O que se vê/faz**: pendências de ontem primeiro, hábitos do dia, até
  `MAX_DAILY_FOCUS` focos, humor. Na segunda falta seguida o pet oferece a
  **versão reduzida**, e aceitar usa o **mesmo** caminho de conclusão
  (`onTinyHabit={handleToggleActivityCompletion}`).
  A **âncora** do hábito ("depois do café — na cozinha", `h.anchor.after`/`where`)
  é texto visível ao lado do nome (`data-habit-anchor`, 12 px `--sm2-muted`) desde
  `592e2c14` (A12 — ⚰️ vivia num `title`, que só existe no hover: no celular e no
  leitor de tela, nunca).
- **Dono**: `src/components/MorningCheckIn.tsx` · **Régua**:
  `MorningCheckIn.commit.render.test.tsx`,
  `MorningCheckIn.ofertaReduzida.render.test.tsx`.

### 4.17a `DayGoalsModal` — reafirmar o dia (15/10/2026, REGISTRO §66)

- **Chega por**: a fila (`dayGoals`, depois do resumo do dia e da escolha de metas, antes do check-in) · **Aparece quando**:
  `dayGoalsOpen && dayPlanCandidatesNow.length > 0`, aberto por um efeito de 1×/dia (`dayGoalsPromptedRef`) quando o `dayPlan` do
  save é de OUTRO dia, depois de o resumo do dia ter sido visto, ou pelo convite discreto "Comprometer-se com o dia" da lista de Hoje.
- **O que se vê/faz**: modal centralizado com caixas de marcar (hábitos e tarefas que JÁ existem e caem hoje), **desmarcadas**; a
  pessoa marca e confirma. Só o marcado aparece no Hoje; o resto não aparece e a virada não o julga (sem falta na constância).
  Atividade de dias específicos que não cai hoje não é oferecida. A meta do dia e o `Missão N/G` seguem a regra de sempre.
- **"Visto" ao mostrar**: `onShow` grava `dayPlan = { day, offered, picked: [], confirmed: false }`. Fechar sem confirmar (✕/Esc/voltar)
  deixa a lista vazia com o convite e **não reabre no mesmo dia**. Confirmar grava `picked` e `confirmed: true`. Quem nasce depois
  (criado no meio do dia) não estava em `offered` e aparece sozinho — também ANTES da reafirmação (plano de outro dia, §371): o
  nascido hoje (`createdAt` no dia do jogador, `bornTodayIds`) escapa do "esconde tudo" e, se o modal abrir depois, já vem marcado.
- **Save antigo**: sem `dayPlan`, a 1ª abertura grava o de hoje como "já reafirmado" (a lista do dia já estava montada).
  Saneado no cliente (`sanitizeDayPlan`) e no servidor (`functions/api/_dayPlan.js`, paridade testada).
- **Dono**: `src/components/DayGoalsModal.tsx` + `src/utils/dayPlan.ts` · **Régua**: `DayGoalsModal.render.test.tsx`,
  `dayPlan.test.ts`, `DailyRituals.dayPlan.render.test.tsx`, `dailyReset.dayPlan.test.ts`, `functions/api/dayPlan.parity.test.js`.

### 4.18 `MorningDream` — ⚰️ removido em 20/12/2026

O modal "Bom dia! Você ganhou uma cena de sonho" (e o intersticial `dream`) acabou: o sonho é UM só, sempre em tela cheia. O item que ele entregava (a cena na coleção e a decoração gêmea, com o "Equipar") é achado e mostrado dentro da `DreamScene` (§ "Sonho em tela cheia"). O que segue vale para a COLETA, que ficou igual:

- **Chega por**: a fila · **Aparece quando**: `{interstitial === 'dream' && morningDream && (…)}`.
  As guardas do efeito, transcritas:

  ```ts
  if (isSleeping) return;
  if (hour < 4 || hour >= 12) return; // só de manhã
  if (!rest) return;
  if (dreamShownRef.current === key) return;
  if (!rest.nights.some(n => n.date === key)) return; // nenhuma noite registrada
  if (readLocal(STORAGE_KEYS.MORNING_DREAM_SHOWN) === key) return;
  ```

- **Coleta**: a guarda `readLocal(MORNING_DREAM_SHOWN)` virou `dreamOfNight(rest, key)` (o `lastDream` vai no save: uma coleta por noite, também entre aparelhos). `dreamMode` (`DREAM_SCENE_HOURS` 4h–12h) manda coletar; com o pesadelo/sonho bom no slot a coleta é silenciosa.
- **Sonho avulso** (noite sem convite do Pesadelo, 4h–12h): `standaloneDreamPending` pede o aviso + a cena; sem Honra. A marca `MORNING_DREAM_SHOWN` agora quer dizer "a cena foi vista".
- **Estados**: **nenhuma variante julga a noite** — sem score, sem duração, sem nota.
- **Dono**: `src/utils/nightmareWake.ts` (`dreamMode`, `standaloneDreamPending`) e o efeito da manhã no `App`.

### 4.19-A `EvoRecapModal` — a barra da evolução enchendo (29/10/2026, REGISTRO §190)

- **Chega por**: o intersticial `evoRecap` da fila 1 (§3.1) — logo DEPOIS do `dailyReport` e na MESMA vaga do teto de 3 do início de dia. O `onShow` do `dailyReport` calcula `setEvoRecap(buildEvoRecap({ report: lastDayReport, evolutionStage, unlockedEvolutions, seen }))`; o `onShow` do próprio `evoRecap` grava o "visto" (`STORAGE_KEYS.EVO_RECAP_SNAPSHOT` = `soulmon-evo-recap-v1`, `{date, before, after}`) — gravar ao MOSTRAR, como as demais cerimônias. · **Sai para**: o botão "Seguir"/"Continue", o ✕ do `RitualDialog` ou o voltar do Android (`onDismiss` → `setEvoRecap(null)`).
- **Aparece quando**: `buildEvoRecap` (`utils/evoRecap.ts`, pura) devolve algo — ou seja, NÃO abre sem progresso (`gaugeGain <= 0`), no estágio final (`gaugeGoalFor` ≤ 0), quando a barra reiniciou por evolução (`evolutionPoints < gaugeGain`) nem quando aquele `date` já foi visto. "Ontem" = `evolutionPoints − gaugeGain` do `lastDayReport` (sem snapshot em tempo de virada). Uma página só para dizer "nada mudou" seria cobrança disfarçada.
- **O que se vê/faz**: título "Sua evolução avançou" (ou "Barra cheia!"), o fragmento de alma (`SoulFragmentIcon`), a barra (`role="progressbar"`) que sai do "Ontem" e, 350 ms depois, enche com brilho 1× até o "Agora"; abaixo, "Ontem N%", "Agora N%", "+N% desde ontem" e "Faltam K para evoluir" (cheia: "Ela evolui na próxima virada do dia."). `RitualDialog` claro, `maxWidth` 320. Sem som novo.
- **Estados**: **movimento reduzido** — a transição de largura e o brilho (`sm2-evo-recap-fill`/`-glow` em `index.css`) zeram pela regra global de `prefers-reduced-motion` e a barra salta ao valor final. Sem demo/pago diferente.
- **Dono**: `src/components/EvoRecapModal.tsx` + `src/utils/evoRecap.ts` · **Régua**: `src/utils/evoRecap.test.ts`, `src/utils/presentationQueue.test.ts`, `src/components/filaDeAvisos.contract.test.ts`. Regra do gauge: [02](02-REGRAS-DE-NEGOCIO.md).

### 4.19 ⚰️ `WeeklyReportCard` (apagado em `5003a2fd3`, 16/11/2026; substituído por `WeeklyRetroModal`, ver Delta de 16/11/2026)

- **Chega por**: posição 2 da fila de avisos · **Aparece quando**:
  `needsWeeklyReport(gameState, agoraA)` (checado por **semana**, não por dia).
- **Sai para**: `onDismiss={handleDismissWeeklyReport}`.
- **O que se vê/faz**: constância por hábito, esforço concluído, categoria
  dominante, sonhos e `stackingSuggestion` — que devolve `null` sem dados
  suficientes, e o silêncio é a metade importante.
- **Dono**: `src/components/WeeklyReportCard.tsx`. `não percorrida` (domingo).

### 4.20 `MilestoneCeremony`

- **Chega por**: `setMilestoneCeremony({…})` quando um hábito cruza um marco.
- **Aparece quando**: `{milestoneCeremony && (…)}` — **fora das duas filas**, de
  propósito.
- **Sai para**: `onDone={() => setMilestoneCeremony(null)}`.
- **Estados**: `reducedMotion` é calculado no `App.tsx` por
  `window.matchMedia?.('(prefers-reduced-motion: reduce)').matches` e **só
  desliga as animações e o háptico** — a cerimônia é a mesma, com a mesma pausa.
- ⚰️ **Divergência fechada em `4f5d2aac` (20/09/2026)**: o comentário do `App.tsx`
  dizia que ela "some sozinha em 2,5s"; hoje diz "não pede nada além do gesto".
  O componente continua sem `setTimeout` (`grep -n "setTimeout" src/components/MilestoneCeremony.tsx`
  → vazio), é `zIndex: 300` e **espera o gesto**. Desde o canvas Rituais (§21) é
  um `RitualDialog` (`role="dialog"` + `aria-labelledby`), com o sprite e o emblema
  do marco (`emblemFor(tier)`) num vidro.
- **O texto do marco** vem de `MILESTONE_TEXT[tier]` no `App.tsx`; o de 66 dias
  diz "66 dias! Isso virou raiz." / "66 days! This one took root." desde
  `84ae4937` (21/09/2026) — ⚰️ dizia "virou parte de quem você é" / "is part of
  who you are", a pessoa como sujeito de um verbo de ser (L1 da bíblia). O botão
  de saída é "Seguimos juntos" / "We keep going together" (o EN era "Let's keep
  going together").
- **Dono**: `src/components/MilestoneCeremony.tsx` · **Régua**:
  `MilestoneCeremony.render.test.tsx`.

### 4.21 `ProtectProgressModal`

- **Chega por**: um efeito com quatro guardas + um `setTimeout(15_000)`:

  ```ts
  if (!hasCompletedOnboarding || !hasCompletedTutorial) return;
  if (readLocal(STORAGE_KEYS.USER_EMAIL)) return;   // já protegido
  const last = readNumber(STORAGE_KEYS.PROTECT_PROMPT_AT, 0);
  if (Date.now() - last < 7 * 24 * 3600_000) return;
  if (!jaEvoluiu && !jaEngajou) return;
  ```

- **Aparece quando** (o **gate**, que substituiu a esperança depositada no timer):

  ```jsx
  {protectPrompt && interstitial === 'welcome' && (
  ```

- **Sai para**: `onDismiss={dismissProtectPrompt}` (só adia o próximo pedido) ou
  `onConfirm={handleProtectProgress}`. **Nunca bloqueia.**
- **Dono**: `src/components/ProtectProgressModal.tsx` · **Régua**:
  `src/components/filaDeAvisos.contract.test.ts` (trava a string do gate).

### 4.22 Biblioteca — `currentView === 'library'`

**Chega por**: área Hall → lote Biblioteca (minimal-ui F5, decisão D4); ⚰️ antes,
linha "Biblioteca" do menu sanduíche da `BottomNav` (⚰️ o menu sanduíche inteiro saiu em 07/10/2026) · **Sai para**: fechar a
folha ou voltar ao Mapa.

- **O que se vê/faz**: uma ação dominante por linha — tocar no jogador abre o
  `PlayerDetailModal` (visitar já não conta missão; o presente enviado chama `onGiftSent` → `contarMissao('gift-sent')`, §296).
  Presentear e adicionar/remover amigo são botões com rótulo e 44px. NPCs de
  `utils/libraryNpcs.ts` aparecem misturados aos jogadores reais, marcados por
  `isNpc`.
- **Estados**: **quatro, e é de propósito** — carregando · vazio · erro · sem
  rede. ⚰️ A versão anterior tratava falha de rede como "nenhum jogador
  encontrado" (`.catch(() => setPlayers([]))`), a pior mentira possível numa tela
  social.
- **`CoopPanel`** ⚰️ (corrigido em 29/09/2026 — dizia "montado dentro da página"): o único
  mount na Biblioteca passa `view`, que esconde as abas, então a aba "Grupo" é
  **inalcançável**; a Guilda vive nas duas salas do [§4.26](#guilda-tela), e `CoopPanel`
  é só um reexport de `GuildSheet`. A meta que autoriza o fio vem do `App.tsx`
  (`fioMetaCumprida`, pela meta de CORAÇÃO) — o painel não tem segunda cópia dela.
- **Superfícies desde `f757ed26`** (canvas Social, `DECISOES-WIREFRAME.md` §28):
  o `PlayerDetailModal` é um `RitualDialog` com × "Fechar"/"Close"; as abas são
  `role="tab"`; ação sem rede/sem saldo é **inerte por forma** (tracejado +
  `muted` + `aria-disabled`, fora do Tab); alertas `role="alert"` em âmbar (⚰️ o
  `danger-ink` saiu); a criatura do outro aparece em `MiniGlass` (nunca avatar).
- **Dono**: `src/components/LibraryPage.tsx`, `CoopPanel.tsx`,
  `PlayerDetailModal.tsx` · **Régua**: `LibraryPage.amigos.render.test.tsx`,
  `CoopPanel.render.test.tsx`, `PlayerDetailModal.semMetrica.render.test.tsx`.

### 4.23 Configurações — `currentView === 'settings'`

**Chega por**: botão de avatar do topo da Home (`ProfileAvatarButton` → `goTo('page:settings')`; ⚰️ antes, a linha "Configurações" do menu sanduíche, removido em 07/10/2026) · **Sai para**: a barra.

Três blocos, com condições literais:

```jsx
{currentView === 'settings' && (…SettingsPage…)}
{pane === 'settings' && shouldShowStepsSettingsEntry(stepsAvailable) && (…StepsCard…)}
```

- **Painel de GM / GM panel** (29/09/2026): `GmPanel` (`src/components/GmPanel.tsx`) é um grupo extra das Configurações, **só desenhado para o administrador** (`useAdmin() === true`; o `App` só passa a prop `gm` a ele — para os demais o grupo não existe no DOM). Ações: dar saldo (Bits e Honra 999999), desbloquear tudo, adotar o Corvinho (só se ainda não é), encher cuidados, ir para uma das 11 formas, somar 1/7/30 dias completos. Aviso na tela: a mudança vai para a conta inteira (M-2, o save sobe à nuvem). Regra em [02 §60](02-REGRAS-DE-NEGOCIO.md#administrador-gm).
- **Idioma e "Tela anos 90" (29/12/2026)**: o seletor de idioma lista EN, PT-BR e os extras habilitados em `utils/idiomas.ts` › `IDIOMAS` (es-419, ja-JP, zh-Hans, zh-Hant, ru); com um extra ativo o idioma efetivo dos ternários é EN (`idiomaEfetivo`). "Visual" tem o interruptor "Tela anos 90 no fundo" (`utils/fundoCrt.ts`, só neste aparelho).
- **`SettingsPage`**: grupos por intenção (`grep -c "<Group title=" src/components/SettingsPage.tsx`
  → **9** em 21/09/2026 depois de `980bc84c`, dois deles condicionais — "Sua
  história" só sob `redeemed && onToggleShowRedeemed`, "Som" só sob
  `onToggleSound`; ⚰️ "8" era a contagem antes de `980bc84c` no mesmo dia e
  "cinco grupos" a de 09/09/2026), uma ação dominante
  (entrar/sincronizar). Contém `AccountSection` (conta e compras, com
  "Restaurar compras" — mantido pelo dono em 14/10/2026, só reconhece o que a conta já comprou; a compra credita sozinha ao concluir/abrir/voltar ao app, REGISTRO §49), `AccountDataSection` (exportar e
  apagar), `InstallPrompt` (cartão, **não** modal) e os botões que abrem o
  `GuideModal` (`onOpenGuide`) e o `HelpModal` (`onOpenGlossary`).
  **Grupo "Sobre" / "About"** (`5b91717c`, 21/09/2026 — os três limites da §16
  da bíblia, em voz de PRODUTO, sem metáfora): três parágrafos `sm2Text` — o
  Soulmon "não avalia, não diagnostica, não trata e não substitui acompanhamento
  de saúde"; o questionário "não é um teste validado" e o mapa astral "não prevê
  nada"; o app "não sabe nada sobre a sua vida além do que você escreveu nele" —
  e um `sm2Hint` de fecho ("Nada do que aparece aqui é uma afirmação sobre a sua
  saúde, a sua mente ou o seu futuro"). Sempre montado, entre "Ajuda" e "Seu
  ritmo". Desde `42b07bec` o grupo ganhou três linhas (⚰️ "sem botão, sem
  link"): o **aviso de IA** (decisão #22, tom de fato — "A imagem da sua criatura
  e as falas do chat são geradas por IA (Higgsfield e Gemini para a imagem, Groq
  para a conversa)"), o `ActionRow` **"O que o chat recebe"** →
  `/privacidade.html#chat-contexto` (EN: `#chat-context`), e a linha de **feedback** `FeedbackRow`
  (no grupo **Ajuda** desde `a6c1cd8a` — que desde `592e2c14`, QA Rodada 2 A4/A5/A6,
  também tem o `ActionRow` **"Termos de Uso" / "Terms of Use"** → `/termos.html`
  (⚰️ os Termos não tinham link dentro do app) e a **Política** abrindo por idioma:
  desde 30/09/2026 os dois documentos são **inglês primeiro**: EN abre a página
  sem âncora e PT vai para **`#pt`** (`/termos.html#pt`, `/privacidade.html#pt`;
  ⚰️ antes era PT no topo e EN em `#en`; ⚰️ antes disso abria sempre a versão PT), com o sufixo só-para-leitor-de-tela "(abre em nova
  aba)" / "(opens in a new tab)" em todo `ActionRow` externo — o `mailto:` não
  ganha o sufixo; régua `SettingsPage.sobre.render.test.tsx`)
  ("Falar com quem faz o Soulmon" / "Talk to the people who make Soulmon", hint
  "Abre seu e-mail para <endereço>. A versão do app já vai preenchida.") — um `mailto:` para
  `FEEDBACK_EMAIL` com assunto "Soulmon", `APP_VERSION`, 8 caracteres do `saveId`
  e `Origem: configurações` (`src/components/FeedbackLink.tsx`; não é formulário porque
  não há backend de suporte). **Desde `a6c1cd8a` (QA Rodada 1, design-critic B3/C1/C2) a linha de
  feedback mora no grupo AJUDA**, logo acima da linha "Soulmon `APP_VERSION`" (que mostra
  **1.1.4**, vinda do `package.json` via `__APP_VERSION__` — ⚰️ "1.0.2"); o aviso de IA
  passou a dizer "A imagem da sua criatura, as falas do chat e alguns sons (evolução,
  regressão e conclusão de tarefa) são gerados por IA (…), sem revisão humana. O chat não é
  um serviço de emergência."; e o fecho da §16.3 é `sm2Text` como os outros dois limites
  (⚰️ `sm2Hint`). O `ActionRow` de `mailto:` abre sem `_blank` (`FormKit.tsx`). Régua:
  `src/components/SettingsPage.sobre.render.test.tsx`.
  **Grupo "Som" / "Sound"** (`980bc84c`, 21/09/2026 — achado do
  doc-mantenedor: o `SettingsModal` ficou sem gatilho e com ele o mudo e a
  trilha eram inalcançáveis): dois `SwitchRow`, entre "Sua história" e "O que o
  Soulmon te manda" — **"Sons" / "Sound effects"** (`checked={!soundMuted}`,
  toque → `onToggleSound`, que é `handleToggleSound` do `App.tsx`: `setMuted`,
  `setSoundMuted`, `pausarTrilha()`/`retomarTrilha()`, `trackSoundOff()` só ao
  ficar mudo; hint "Confirmam o que você fez. Nunca tocam sozinhos.") e
  **"Trilha" / "Music"** (`checked={trilha}`, estado local iniciado por
  `trilhaPreferida()`; toque → `desligarTrilha()` se ligada, senão
  `ligarTrilha()` — este toque É o gesto da S2; hint com `soundMuted`: "Com os
  sons desligados, a trilha fica em silêncio.", senão "Duas camadas calmas, em
  loop. Para sozinha quando o app sai de vista."). O grupo **só monta se
  `onToggleSound` chegar** — sem a prop, nada de switch morto. Régua:
  `src/components/settingsSom.render.test.tsx` (PT/EN, o toque chega ao dono).
  Regra em [`02` §58-A](02-REGRAS-DE-NEGOCIO.md#som).
  **Estados do `AccountDataSection`**: `503` é **estado**, não erro — o botão
  nasce desabilitado com o motivo escrito, em tinta neutra.
  **"Restaurar backup" (`RestoreBackupSection`, dentro do `AccountDataSection`,
  desde 21/10/2026 — L08-04, REGISTRO §164):** o botão abre a lista das cópias
  do aparelho (anel `soulmon-backup-ring-v1`, `soulmon-reconcile-backup` e a
  quarentena só quando inteira e legível), da mais nova para a mais antiga, cada
  uma com data, "nome · estágio" e a origem em palavras — **nenhum número além da
  data** (sem XP, percentual nem contagem). "Importar arquivo" aceita o
  `soulmon-local-backup-v1` exportado. Restaurar pede confirmação ("o que você
  tem agora fica guardado antes como cópia"), guarda o estado atual no anel
  ANTES (sem cópia, não troca nada). Com conta, lê a nuvem ANTES de trocar:
  sem resposta mostra "Conecte-se à internet para restaurar esta cópia." (nada
  muda), conta excluída tem aviso próprio, e a cópia da nuvem também vai para o
  anel (não coube = nada muda); só então grava a revisão lida, congela as
  gravações do app (`congelarGravacoes`), grava o local sem mexer na identidade,
  sobe para a nuvem (409 = relê e tenta uma vez) e recarrega. Rede falhando
  depois disso não desfaz a restauração local (a revisão já está gravada, o
  próximo save sobe). Se a gravação local negar por cota, não há reload: a tela
  pede "Libere espaço e abra o app de novo" (as gravações ficam congeladas).
  Lógica em `src/utils/backupRestore.ts`. Régua:
  `backupRestore.test.ts`, `RestoreBackupSection.render.test.tsx`.
- ⚰️ **`RestWindowCard` não existe mais** — `src/components/RestWindowCard.tsx` foi apagado no beta-2 (faixa B, `e4bbe9361`, 18/10/2026, REGISTRO §90) e o `App.tsx` não o monta. O que ele fazia mora em dois lugares: (1) o grupo **"Seu ritmo"/"Your rhythm"** da `SettingsPage` — os horários "Dorme"/"Acorda" (`TimeField`, gravam `AUTO_SLEEP_START`/`AUTO_SLEEP_END`; o `App` copia para `rest.window` no tique seguinte) e o interruptor "Lembrete de deitar" (`SLEEP_REMINDER_ENABLED`); o sono automático deixou de ter interruptor (D-25/D-26); (2) ⚰️ o intersticial `restSetup` (`RestSetupModal`, o convite do sono, saída "Confirmar" `handleConfirmRestWindow`) **não existe mais**: o horário de dormir virou passo do onboarding (`SoulmonOnboarding` › `SLEEP_STEP`, `c565b9571`, 29/11/2026) e o `restSetup` saiu da `PRESENTATION_ORDER` (régua `utils/restSetup.test.ts`). **Proibido nesta tela**: score de
  0 a 100 e gráfico de estágios do sono.
- **`StepsCard`**: **some por completo** sem sensor (PWA); com sensor segue em Configurações
  mesmo após `'declined'` (porta para mudar de ideia; o CONVITE é que não volta,
  porque insistir depois de um "não" é assédio). O consentimento vem **antes** do diálogo do
  sistema.
- ⚰️ **`SettingsModal`** (o painel rápido "Ajustes rápidos") **foi apagado em
  `4a8b8049`** (decisão do dono #37): `{settingsOpen && (…)}`, `settingsOpen`,
  `handleOpenAISettings` e o `lazy()` saíram do `App.tsx`, e a prop
  `onOpenAISettings` saiu de `CompanionHUD` e `ChatBox` (`grep -rn
  "onOpenAISettings\|SettingsModal" src --include=*.tsx` → só três comentários
  ⚰️, 21/09/2026). O
  caminho real de "Personalidade" continua sendo esta página (§4.23a), e o par
  "Sons"/"Trilha" só existe no grupo "Som" acima — a `SettingsPage` é o ÚNICO
  caminho do mudo (comentário da prop `soundMuted`).
- **Dono**: `src/components/SettingsPage.tsx` e vizinhos · **Régua**:
  `AccountDataSection.render.test.tsx`,
  `src/components/settingsTelemetry.render.test.tsx`,
  `src/components/settingsSom.render.test.tsx`.

### 4.23a `AISettingsModal` — o caminho real de abertura (medido em 13/09/2026, a pedido do inventário de wireframes)

**Chega por**: **`SettingsPage` → `ActionRow` "Personalidade" / "Personality" →
`setShowAISettings(true)`**, no mesmo grupo que tem o switch "Conversa com IA" /
"AI chat". E a `SettingsPage` chega-se pela linha "Configurações" do menu ícone
da Home (botão de avatar → `goTo('page:settings')`; ⚰️ antes, o menu
sanduíche da `BottomNav`) · **Sai para**:
`onClose={() => setShowAISettings(false)}`; "Salvar" / "Save" faz
`onSave(settings)` e fecha no mesmo gesto.

⚠️ **Este é o achado do inventário de wireframes (`CONTA-14`), e os dois docs
discordavam**: o [`../INVENTARIO-TELAS.md`](../INVENTARIO-TELAS.md) (19/08/2026)
diz "via `CompanionHUD`", e este documento não repetia o caminho. **O caminho
pelo `CompanionHUD` existe como FIAÇÃO e está MORTO** — medido em 13/09/2026:

```
$ grep -n "handleOpenAISettings" src/App.tsx
4072:  const handleOpenAISettings = useCallback(() => setSettingsOpen(true), []);
5032:                onOpenAISettings={handleOpenAISettings}

$ grep -n "onOpenAISettings" src/components/ChatBox.tsx
19:  onOpenAISettings?: () => void;
48:  onOpenAISettings,
```

A prop descia `App.tsx` → `CompanionHUD` → `ChatBox`, e o `ChatBox` **nunca a
chamava**: as duas ocorrências eram a declaração no tipo e a desestruturação.
Como `handleOpenAISettings` era o único chamador de `setSettingsOpen(true)`,
`{settingsOpen && (…SettingsModal…)}` **nunca montava** — e com ele ficava
inalcançável a **segunda** instância de `AISettingsModal`, a que vivia dentro do
`SettingsModal`. Era a mesma família do §4.9 (`OraclePage`): componente montado
atrás de um estado sem gatilho. ⚰️ **Fechado em `4a8b8049`** (decisão #37): o
modal, o estado, o handler e a prop foram apagados — a medição acima fica como
registro; hoje só existe UMA instância de `AISettingsModal`, a desta página.

**Aparece quando**: `<AISettingsModal isOpen={showAISettings} … />` — a folha é o
próprio componente (`ModalSheet` com `open={isOpen}`, `role="dialog"`,
`aria-modal="true"`, `aria-label` "Personalidade" / "Personality", z-index 120,
Escape e foco presos por `useDialogA11y`).

**O que se vê/faz** — quatro grupos de chips, todos PT/EN, e um bloco escondido:

| Bloco | Campo | Opções |
|---|---|---|
| "Como seu Soulmon fala" / "How it talks" | `tone` | Tranquilo · Elétrico · Sereno · Brincalhão |
| "Emojis" | `emojiIntensity` | Nenhum · Poucos · Alguns · Muitos |
| "Como seu Soulmon te incentiva" / "How it encourages you" | `motivationStyle` | Anima · Provoca · Acolhe · Equilibrado |
| `Disclosure` "Mais opções" / "More options" | `temperature` (`CREATIVITY`, três degraus; o marcado é `nearestCreativity(s.temperature)`) e `customKeywords` (`<textarea>` de `maxLength={500}`) | Previsível · Equilibrado · Criativo |

O contador do `<textarea>` **só aparece perto do limite**
(`{s.customKeywords.length > 400 && (…)}`), em `aria-live="polite"`. O rodapé tem
dois botões: "Padrão" / "Default" (`setS(defaultSettings)`, **local** — não
salva) e "Salvar" / "Save".

**Estados**: o estado local `s` é ressincronizado a cada abertura —
`useEffect(() => { setS(currentSettings || defaultSettings); }, [currentSettings, isOpen])`
—, então **fechar sem salvar descarta** tudo o que foi mexido.

**Dono**: `src/components/AISettingsModal.tsx` (a folha) e
`src/components/SettingsPage.tsx` (o caminho vivo) · **Régua: nenhuma.**
`grep -rln "AISettingsModal" src --include=*.test.tsx` devolve um único arquivo,
`src/components/settingsTelemetry.render.test.tsx`, e **só por `import type`** —
ele monta a `SettingsPage`, nunca a folha (13/09/2026).
⚠️ **Nada trava o caminho de abertura** (a morte do `SettingsModal` já aconteceu).

### 4.23b ⚰️ `SettingsModal` "Ajustes rápidos" / "Quick settings" — apagado em `4a8b8049` (21/09/2026, decisão #37)

**Registro histórico.** O arquivo `src/components/SettingsModal.tsx` não existe
mais (`ls src/components/SettingsModal.tsx` → não encontrado, 21/09/2026); tudo
abaixo descreve o que ele montava **se** abrisse — e ele nunca abria (§4.23a).
Motivo da remoção: duplicata da `SettingsPage` (as quatro linhas já viviam lá)
sem gatilho vivo. **Chegava por**: `{settingsOpen && (…SettingsModal…)}` da raiz
do `App` — reconferido em `8d318529`, sem gatilho vivo. Desde `980bc84c` o par
"Sons"/"Trilha" tem caminho vivo na `SettingsPage` (§4.23, grupo "Som") ·
**Saía para**: X/Escape do `ModalSheet` (`onClose`).

**O que se vê/faz** — `ModalSheet` com `title` "Ajustes rápidos" / "Quick
settings" e, desde `ee79fd44`, **quatro** linhas de `SwitchRow`/`ActionRow`, na
ordem do arquivo:

| Linha | Rótulo PT / EN | Gesto | Hint |
|---|---|---|---|
| 1 | "Sons" / "Sound" | `onToggleSound?.()` → `handleToggleSound` em `App.tsx` (único desde `980bc84c`, o mesmo da `SettingsPage`): `setMuted`, `setSoundMuted`, e **`pausarTrilha()` se ficou mudo / `retomarTrilha()` se religou** (E0: o mudo global cala a trilha); `trackSoundOff()` só na transição ligado → mudo | — |
| 2 | **"Trilha" / "Music"** | `checked={trilha}` (estado local iniciado por `trilhaPreferida()`); toque: `if (trilha) desligarTrilha(); else ligarTrilha(); setTrilha(!trilha)` — este toque É o gesto da S2 | com `soundMuted`: "Com os sons desligados, a trilha fica em silêncio." / "With sound off, music stays silent."; senão: "Duas camadas calmas, em loop. Para sozinha quando o app sai de vista." / "Two calm looping layers. Stops by itself when the app is out of view." (⚰️ dizia "Uma camada" até `980bc84c`) |
| 3 | "Conversa com IA" / "AI chat" | `onToggleAI` | "Desligado, seu Soulmon responde por palavras-chave." / "Off, it answers from keywords." |
| 4 | "Personalidade" / "Personality" | `setShowAISettings(true)` → segunda instância de `AISettingsModal` | — |

**Aparece quando**: a linha 2 não tem condição própria — monta sempre que o
modal monta, mudo ou não; o que muda com `soundMuted` é só o hint.

**Estados**: `trilha` é estado local lido uma vez na montagem
(`useState(() => trilhaPreferida())`, isto é, a chave
`STORAGE_KEYS.SOUND_TRACK_ENABLED`; ⚰️ desde 19/10/2026, §129, é a preferência única `SOUND_MUSIC_OFF`); não reage a mudança externa enquanto o
modal está aberto. A trilha em si para sozinha em `document.hidden`, no sono
(`handleSleep` chama `pausarTrilha`/`retomarTrilha`) e no mudo — regra em
[`02` §58-A](02-REGRAS-DE-NEGOCIO.md#som).

⚰️ **Consequência do gatilho morto, fechada em `980bc84c`** (21/09/2026,
mesmo dia): entre `ee79fd44` e `980bc84c`, `ligarTrilha` só era chamada por
esta linha e por `aoGestoSonoro` (`src/utils/trilha.ts`, que exige a chave já
ligada), e `setMuted` só pelo `onToggleSound` deste modal — **não existia
caminho vivo** para o jogador ligar a trilha nem mudar o mudo global. Hoje
`ligarTrilha`/`desligarTrilha` são chamadas também pela `SettingsPage` (§4.23,
grupo "Som"; `grep -rln "ligarTrilha" src/components` → `SettingsModal.tsx`,
`SettingsPage.tsx` e a régua `settingsSom.render.test.tsx`) e `setMuted` continua sendo chamado só em `App.tsx`
(`handleToggleSound`; `grep -rn "setMuted(" src --include=*.tsx` → só
`App.tsx`), agora alcançável pela página. Registrado como fechado no
[`../STATUS.md`](../STATUS.md). ⚰️ O hint dizia "Uma camada" com a trilha em
**duas** (`CAMADAS_DA_TRILHA`, `8a930657`; ⚰️ 20/10/2026 (§136): removido) — D33 em
[`02` §59](02-REGRAS-DE-NEGOCIO.md#divergencias), fechada em `980bc84c`.

**Dono (era)**: `src/components/SettingsModal.tsx` (⚰️ `4a8b8049`) · `src/App.tsx`
(`handleToggleSound`, `handleSleep` — continuam, agora só para a `SettingsPage`) ·
**Régua: nenhuma** para o modal, nunca houve; o par de chaves na `SettingsPage` é
travado por `src/components/settingsSom.render.test.tsx`, e a chave separada do
mudo por `src/utils/audioBus.contract.test.ts`.

### 4.24 Créditos e Nova Leitura

```jsx
{creditsOpen && (…CreditsModal…)}
{newReadingOpen && (…NewReadingModal…)}
```

- **`CreditsModal`** — **Chega por**: `onOpenCredits` (linha "Créditos" da `SettingsPage`; ⚰️ antes, a linha do menu sanduíche, removido em 07/10/2026)
  → `openCredits`. **Sai para**: `onClose`, e a linha de reroll faz
  `setCreditsOpen(false); setNewReadingOpen(true)`. `canReroll` é
  `!!readLocal(STORAGE_KEYS.SOULMON_PROFILE)`.
- **`NewReadingModal`** — **Chega por**: só do `CreditsModal`. ⚰️ Substituiu o
  reroll por `Math.random()` que o `termos.html` chamava de "sorteio pago": a
  semente passa a vir das respostas (`utils/newReading.ts`). **Sai para**:
  `onConfirm` (async; só fecha com `ok`) e `onClose`.

### 4.27 O tour de boas-vindas do corvo <a id="tour-corvo"></a>

- **Chega por**: o intersticial `welcomeTour`, **o primeiro da fila 1** (§3.1) — depois do ritual (`SoulmonOnboarding`) e do tutorial de 1ª tarefa (`GameTutorialFlow`), antes do check-in e do priming. Condição (`needsWelcomeTour`): flag local `STORAGE_KEYS.WELCOME_TOUR_SHOWN` (`soulmon-welcome-tour-shown`) ausente E nenhuma conclusão no save (`jaConcluiuAlgo`) — quem já joga não é interrompido. Roda igual na demo (flag local, sem XP). Replay: Configurações › Ajuda › "Replay tutorial" (`onReplayWelcomeTour`), sem gravar nada. Sem campo novo no save.
- **Estados**: oito cartões, `WelcomeTour` (`RitualDialog` z-200). Parte 1 (básico): boas-vindas · hábitos e tarefas · por que importam (comida/energia, dia completo — meta inicial lida de `FORM_REQUIREMENTS.rookie.required`) · evolução manual · cuidado em uma frase. Parte 2 (mapa): Laboratório/Mercado/Arena · Jogos/Exploração/Hall · Missões (ícone do canto da Home) e Mochila (entre os cuidados). Os cartões do mapa são texto: o tour NÃO navega o app.
- **Sai para**: "Let's go" no último = `finished`; "Skip" (sempre visível) ou Esc = `skipped`. Os dois gravam a MESMA flag, uma vez; pular nunca repete nem cobra. Texto só em EN por enquanto (`{ en }`, fallback para pt-BR). Muda (R-NOVA). Dono: `src/components/WelcomeTour.tsx`, `src/utils/welcomeTour.ts`.

### 4.28 A intro de cada prédio <a id="npc-apresenta-predio"></a>

- **Chega por**: o intersticial `areaIntro` (§3.1), na **1ª visita a cada área** do Mapa (`pendingAreaIntro(currentView, areaIntrosSeen)`). O Mapa central não tem intro. As 26 apresentações por lote saíram (29/11/2026, dono; ⚰️ `BuildingIntro`, apagado em `c686fc590`). O level-up segue só com o balão `UnlockToast`.
- **Save**: `areaIntrosSeen?: string[]` (ids de área), gravado AO MOSTRAR. Ausente = `[]`: quem já joga vê cada intro uma vez.
- **Estados**: `AreaIntro` → `NpcSequence` (tela cheia, NPC grande, janela de texto; toque avança). Arena: NPC do torneio e depois a da arena; Forja: Vitra e depois o NPC do refúgio. Textos em `utils/areaIntroCopy.ts` (EN + PT-BR).
- **Sai para**: toque na última fala ou **"Pular/Skip"**, Esc ou voltar do Android. Nada fecha sozinho. Muda e sem recompensa.

### 4.25 Superfícies globais (montadas uma vez, cobrem tudo)

| Superfície | Aparece quando | O que faz | Dono |
|---|---|---|---|
| `ErrorBoundary` | envolve a árvore inteira em `main.tsx` | `getDerivedStateFromError` troca a tela pelo fallback; loga só em `DEV` | `ErrorBoundary.tsx` |
| `OfflineSeal` | montado na raiz do `App`, sempre — e desde `592e2c14` também nas três telas ANTES da Home (onboarding, tutorial, upgrade: `const selo = <OfflineSeal language={language} topOffset={8} />` antes do `Suspense`; ⚰️ o portão ficava sem selo, E1) | acende pelos eventos `online`/`offline`; **não bloqueia nada** | `ui/OfflineSeal` |
| "Pular para o conteúdo" | primeiro nó focável do documento | `<a href="#conteudo">` para o `<main tabIndex={-1}>` | `App.tsx` |
| região `aria-live` do visor | sempre, fora da tela | anuncia `spriteText('tuned', language)` quando `visorAnunciou` | `App.tsx` |
| `XpGainDisplay` | todo ganho de XP do Vínculo (08/10/2026): "+N EXP" entra pela esquerda (0,35 s), para 1 s no centro e sai pela direita; `role="status"` "Gained N XP"/"Ganhou N XP"; `pointer-events: none`, z-index 90; **não é intersticial nem aviso da Home — fora das duas filas**; sem som; movimento reduzido tira o deslize e mantém a pausa. Não aparece na hidratação, em delta ≤ 0, em salto de adoção/migração (> `XP_GAIN_DISPLAY_CAP`) nem na demo | `XpGainDisplay.tsx` (lazy no `App.tsx`), detector em `utils/xpGain.ts` |
| `Toaster` (sonner) | último nó do `App` | avisos de uma linha | `ui/sonner.tsx` |
| `CompletionTag` | 5 s depois de MARCAR uma atividade ou tarefa como feita (Home e lista de atividades): estado `doneTag` do `App.tsx`, aberto por `ofereceDesfazer`, que some sozinho em `UNDO_WINDOW_MS` (= 5000) | Tag **fixa no rodapé** (`position: fixed`, `maxWidth: 420`, `zIndex: 60`; `bottom` = altura do canto + `env(safe-area-inset-bottom)` + altura do chat + 8, logo ACIMA do dock) com `role="status"`: ícone `check_circle`, «nome» · feito/done, o **ganho exato** (`RewardPreview mode="after"`: só o que for > 0, calculado como a diferença de `totalXP` e `gamePoints` entre o estado de antes e o primeiro depois da conclusão) e o botão **Desfazer**/**Undo** (alvo de 44×44; reverte a conclusão inteira por `undoCompletion` e fecha a tag — decisão do dono **#57**, [02 §24-A](02-REGRAS-DE-NEGOCIO.md#desfazer)). Unifica o que eram duas coisas: confirmar a conclusão e oferecer o desfazer. Pedido do dono, 29/10/2026. ⚰️ O `UndoToast` (toast do topo via `toast.custom` do `sonner`, que só trazia o botão) foi apagado em `744c06633b` | `CompletionTag.tsx` (lazy no `App.tsx`; régua `CompletionTag.render.test.tsx`) |
| `NotificationManager` | sempre | agenda os pushes locais — §5.3 | `NotificationManager.tsx` |
| `ItemsWindow` | `{showItemsWindow && (…)}` | a pastinha; `handleOpenItems` **alterna** e zera `newItemsReady` | `ItemsWindow.tsx` |
| `FirstTaskCompletedPopup` | `showFirstTaskPopup` | **uma vez na vida**, guardado por `FIRST_TASK_POPUP_SHOWN` e por uma varredura (`anyStepCompleted` / `anyTaskCompleted`). Desde `eb932ebb` (canvas Rituais R8/S8) mudou de CLASSE: ⚰️ era `ModalSheet` em z-120, **sob** os intersticiais (invisível quando o gatilho era o "só 5 minutos?" do check-in); hoje é `RitualDialog` **z-300, espera o gesto**, como a cerimônia do marco — fora das filas de propósito | `GamePopups.tsx` |
| `ContentModals` → `GuideModal` | `guideModalOpen` | o guia; os números saem das CONSTANTES | `GuideModal.tsx` |
| `HelpModal` | `showHelpModal` | o glossário, idem; a linha de abertura diz, desde `5b91717c` (21/09/2026, copy §6): "O que cada palavra da tela quer dizer. O Soulmon tem um universo próprio: estes são os nomes dele, e nenhum deles descreve você." — a 2ª oração bloqueia a leitura de tipologia ("então eu sou akasha") | `HelpModal.tsx` |
| `ConfirmDialog` | `resetOnboardingOpen` | "Refazer o ritual" — o texto diz que Soulmon, atividades, Bits e progresso **continuam** | `ConfirmDialog.tsx` |
| `ScreenSkeleton` | `Suspense fallback` de toda página carregada por `lazy()` | ⚰️ substituiu os `Suspense fallback={null}` que deixavam a tela **em branco** (13 pontos, medidos em 19/08/2026) | `ui/ScreenSkeleton.tsx` |

**Régua**: `GuideModal.gateReal.render.test.tsx`,
`src/components/textoBilingue.contract.test.ts`.

### 4.26 A Guilda — o Salão do Clã, a Feira e o Grove (Hall) <a id="guilda-tela"></a>

**Chega por**: área **Hall** → lote **Salão do Clã** (NPC Bastia, `hall:guilda`) abre
`GuildSheet room="salao"` (com as abas "Clã"/"Amigos" — o Círculo de Amigos é uma SEÇÃO dele, `SectionTabs`); lote **Feira** (NPC **Fanfare**, `hall:feira`)
abre `GuildSheet room="feira"`; lote **Grove** abre `GuildSheet room="grove"` — a mesma folha, três salas (`AreaView`). A **Guerra de Clãs** é da Arena (`room="guerra"`). ⚠️ **A Feira mora no Hall desde 11/10/2026** (`HALL_LOTS` em `areaSheetCopy.ts` tem exatamente três prédios: `feira`, `grove`, `guilda` — D-50, 19/10/2026); ⚰️ o texto anterior a 29/10/2026 dizia "área Arena → lote Feira", e antes da fatia B2 a Arena tinha um lote `guilda` que abria a folha inteira. · **Sai para**: fechar a folha
(o foco volta ao lote que abriu, `useDialogA11y`) ou o voltar do sistema.

- **Salão** — UM scroll com três seções, e **vazio é SILÊNCIO** (seção sem nada a dizer
  não desenha nem título):
  - **Bosque**: o visor (`GroveVisor`: cenário `bg-guild-<estágio>` e as criaturas na linha
    do chão — 5 membros ou mais → só a SUA; ≤ 4 → todos, em ordem de chegada), o nome do estágio,
    uma frase `perto` BINÁRIA e o botão do fio (só existe quando a meta de coração do dia
    foi cumprida; "ainda não" é silêncio, nunca frase). Sem roda: a **Clareira** no vazio e
    o formulário de criar/entrar.
  - **Roda**: os três gestos fixos e anônimos (`aceno`, `luz`, `descanso`, um de cada por
    dia; os gestos recebidos aparecem **no topo**), presença nominal só com ≤ 4 (e só quando
    é verdade — ausência não desenha nada), e com 5+ UMA frase qualitativa quando há fio.
  - ⚰️ **Mural**: saiu do Grove em 30/11/2026. Hoje o Grove tem o card do plantio (cena + um
    botão: Plantar a próxima árvore / Complete as tarefas / Regar o Jardim / Defender o Jardim /
    Volte amanhã) e o card da árvore do clã com a barra até o próximo estágio.
  - **Rodapé fixo**: "Sair" (um toque, sem diálogo) e, para o anfitrião, renomear e trocar o código.
- **Feira** — o visor do fenômeno (`FeiraVisor`: três estados `aberto`/`ferido`/`dissipado`,
  quatro tipos `nevoa`/`mare`/`estatica`/`enxame`; arte real por TIPO × ESTADO desde 30/09/2026 (`fairFenomenoId` → `fair-fenomeno-<tipo>-<estado>` em `FAIR_ART`, 12 sprites; o SVG ficou de fallback para id sem arte), o FX (`fx-fair-*`) como motivo 64² espelhado nos dois cantos de cima, sobre o fundo pintado `visor-feira` (`VISOR_ART.visorFeira`, `utils/visorScenes.ts`), sem rosto, número
  nem barra de HP), UM botão de rodada por dia (`guild.feira.rodada.botao` → `...feita`),
  a frase sóbria com a Honra (`guild.feira.sobria`, números de `RAID_EMBLEMS`/`_FLOOR`)
  e o **cartão de colher** — visível também para quem já saiu da roda. Sem roda: um convite
  curto (`guild.feira.semroda`).
- **Feira do Chefe e do Desafio — LIGADA em produção em 29/10/2026** (`FEIRA_CHEFE_DESDE = '2026-10-29'` em `functions/api/_feira.js`, `7b5e8ca172`; antes `'2099-12-31'` = desligada; a variável de ambiente `FEIRA_CHEFE_DESDE`, se for data válida, manda sobre a constante; plano e decisões do dono em `docs/PLANO-FEIRA-CHEFE.md`, REGISTRO §179 — que nasceu "liga DESLIGADA"; a ligação de 29/10/2026 foi aprovada pelo dono em modal). Quando o Soulmon VOLTA da Missão, o servidor devolve o `evento` do mistério do clã e o `App.tsx` abre (se ainda não visto: `FEIRA_EVENTO_VISTO` = `feiraShownKey`, gravado ao MOSTRAR) o intersticial **`feiraEvento`** (§3.1), que monta a `FeiraEventoSheet` (`guild/`): **Chefe** (`boss`) — "Atacar" 1×/dia, o servidor re-simula e devolve o registro que a `BossFightScreen` toca na `BattleStage` em modo `boss` (só o AGREGADO do clã e o dano da própria pessoa; o chefe "recua", nunca "você falhou"); **Desafio** (`trail`) — a instância vem do servidor, o cliente a desenha (`FeiraTrailPlay`), espera o piso `FEIRA_TRAIL_MIN_MS` e envia a solução; a porta travada é informativa, nunca bloqueia a Missão; **Descanso** (`rest`) — dia calmo, com "Colher" o agradecimento do abate (crédito UMA vez por recibo, `creditFeiraOnce`). A prévia de ganho do rodapé usa o `RewardPreview` (§4.25). Na sala da Feira, o `FeiraMisterio` mostra o agregado (nome/nível do chefe, barra do que resta, marcas) e reabre a folha à mão; depois de enfrentar o chefe no dia, o botão fica INATIVO (`aria-disabled`, focável, contorno) com "Chefe enfrentado hoje · volte amanhã" (`room.boss.amanha`, D-50, 08/12/2026) e volta ativo ("Enfrentar o chefe") na virada do dia. Mudo; tom caloroso, sem cobrança.
- **Estados de erro**: falha de CARGA nunca vira "sem roda" — é tela de erro com "tentar de
  novo"; **401** vira "Entrar na conta" (+ `UnlockNudge` para o demo), nunca um formulário morto.
  409/429/404 do resgate e da rodada são estados, não frases (a folha relê em silêncio).
- **Fora da folha, no App**: (1) a **cerimônia `groveMilestone`** (`GroveMilestoneCeremony`,
  z 300, espera o gesto, saídas botão/Escape/voltar, sem "parabéns" nem número) entra na fila de
  intersticiais ([§3.1](#3-as-duas-filas)) a partir da **Ramagem** (`CEREMONY_MIN_INDEX` = 2; a
  Clareira é o chão e a primeira vez que o aparelho vê a roda é baseline, sem cerimônia);
  (2) o **aviso `marcoBosque`** da Home ([§3.2](#3-as-duas-filas)); (3) ⚰️ a seção **"Do bosque"** no
  topo dos segmentos Background e Decoração do Mercado (`GuildOwnedShelf`, apagado em `8a1b2d383`, 10/12/2026, D-55: o que a pessoa já tem não
  aparece no Mercado; equipa-se em Configurações, `EditHomeScreen`).
- **Dono**: `src/components/guild/GuildSheet.tsx`, `GroveVisor.tsx`, `FeiraVisor.tsx`, `FeiraMisterio.tsx`,
  `FeiraEventoSheet.tsx`, `BossFightScreen.tsx`, `FeiraTrailPlay.tsx`, `GroveMilestoneCeremony.tsx`; ⚰️ `src/components/mercado/GuildOwnedShelf.tsx` (apagado em `8a1b2d383`, 10/12/2026);
  `src/hooks/useGroveWatch.ts`; `src/utils/groveLocal.ts`, `groveStage.ts`, `guildCopy.ts` ·
  **Régua**: `guild/GuildSheet.render.test.tsx`, `guild/GuildSheet.feira.render.test.tsx`,
  `guild/GroveMilestoneCeremony.render.test.tsx`, `guild/guildSemCobranca.contract.test.ts`,
  `filaDeAvisos.contract.test.ts`. Regra: [02 §56-A](02-REGRAS-DE-NEGOCIO.md#guilda).
- ⚠️ **Wireframes GUI-01..16 ainda não existem** (WPG-W); o desenho acima é o do código.

---

## 5. Superfícies fora do app

### 5.1 Widgets Android

**Sync 09/11/2026:** o manifesto tem hoje OITO provedores: aos cinco abaixo (A–E) somam-se `SoulmonWidgetAdaptiveProvider` ("Soulmon (resizable)", F — um widget redimensionável quadrado/horizontal/vertical, frase por prioridade, `WidgetAdaptive.kt`, REGISTRO §221), `SoulmonWidgetClearProvider` ("Soulmon", G — transparente) e `SoulmonWidgetVpetProvider` ("Soulmon V-Pet", H — dentro de uma moldura por elemento, `WidgetVpet.kt`; a moldura é escolhida em Configurações › "Moldura do widget" e na lojinha de Background do Mercado, `WidgetFramePicker`). Só G e H aparecem no seletor do Android: A–F ficam REGISTRADOS (tirar um receiver apagaria o widget já colocado) mas com `widgetFeatures="hide_from_picker"` nos `soulmon_widget_*_info.xml`. Release: `versionCode 26`, `1.3.0-beta6` (`android/app/build.gradle`).

Cinco provedores originais, todos em `android/app/src/main/java/com/soulmon/widget/`:
`SoulmonWidgetProvider`, `SoulmonWidgetVerticalProvider`, `SoulmonWidgetPetProvider`,
`SoulmonWidgetChatProvider`, `SoulmonWidgetScreenProvider`. Os cinco `android:label`
do `AndroidManifest.xml` são "Soulmon", "Soulmon Vertical", "Soulmon Pet",
"Soulmon Chat" e "Soulmon Tela" — é o texto que a pessoa lê na lista de widgets.

- **O que mostram** (`WidgetRenderer.kt`, refeito em `6affd501` pelo canvas
  Fora do app, `DECISOES-WIREFRAME.md` §30): nome do pet (`pet_name`), rótulo do
  estágio, o contador `"$completed/$total"` **só com ≥1 feita**
  (`taskCounter` devolve `null` e a linha `widget_tasks` vai a `View.GONE` com zero
  feitas ou zero tarefas — REGISTRO 13.16; ⚰️ o `"—"` no zero saiu), corações,
  barra de energia, sprite (a criatura do estágio via `setImageViewBitmap`) e uma
  **frase do pet**. Por widget: **A** (`renderFull`, horizontal) tem contador e
  frase; **B** (vertical) tem o contador **na linha do estágio** e ⚰️ **sem
  frase**; **C** (`renderPet`) só sprite + cocô; **D** (`renderChat`) frases e
  ⚰️ **sem contador**; **E** (`renderScreen`) corações + energia + sprite.
- **Para onde levam**: `attachClick` monta um `PendingIntent` com o
  `getLaunchIntentForPackage` e o liga ao `R.id.widget_root` — **tocar em
  qualquer lugar do widget abre o app**. Não há alvo por região.
- ⚠️ **A "só em inglês" deste item e o "13.18" abaixo envelheceram em 08/12/2026**: as falas do widget agora vêm do mesmo pool do jogo, em PT ou EN pelo idioma do aparelho (ver "Delta de 09/12/2026", Widgets). O resto do item (não cobra) segue valendo.
- **O widget NÃO cobra** — a escada de frases (`contextualMessage`), na ordem em
  que a função decide (três `if` e então um `when`), **só em inglês e sem emoji**
  (REGISTRO 13.18 — o widget não tem idioma; D-F3 — o RemoteViews não tem fonte
  de ícone): `hp <= 20` → "I've been missing you"; `needsIntervention` → "Today,
  just five minutes?"; `total == 0` → "You've been steady" (com `habit_steady`)
  ou "One day at a time"; depois `ratio >= 1.0` → "Complete day!"; `>= 0.7` →
  "Almost there!"; `>= 0.4` → "Keep it up!"; senão → "You started — that already
  counts". No widget D (`buildChatPhrases`): `hp <= 20` → "I miss you...";
  `total == 0` → "Let's add a task?"; `completed >= total` → "We crushed it
  today! ✨"; senão "Whenever you're ready, I'm here."; ⚰️ "Don't forget about
  me today!" saiu do pool.
  ⚰️ `"📋 $completed de $total feitas"`, `"⚠️ Cuide de mim!"` e
  `"N task(s) left, let's go!"` **não existem mais**; ⚰️ a escada em PT-BR
  ("💛 Tô com saudade de você" … "✨ Dia perfeito!") **também não** — saiu em
  `6affd501` (20/09/2026).
- **O corvinho e o Bosque (29/09/2026, decisão do dono)**: com `pet_line == "corvo"`
  no bridge, `resolveSprite` usa a tabela fechada `CORVO_SPRITES` (11 formas →
  `drawable-nodpi/sprite_corvo_<forma>.png`, forma desconhecida → `sprite_rookie`),
  nos cinco widgets. Só o **A** (`renderFull`, horizontal) ganha a linha
  `widget_grove`: o NOME do estágio do Bosque que este aparelho viu por último
  (`grove_stage`), 11sp em `#AAB6B4`, sem número, sem "faltam", sem membros, sem
  barra; `View.GONE` sem roda, e a frase cai para 1 linha quando ela aparece. É a
  única string do widget com idioma: vem de `res/values` (EN) / `res/values-pt`
  (PT) pelo idioma do aparelho — a escada de frases continua só EN (13.18).
- **Régua**: `src/plugins/widgetSemCobranca.contract.test.ts` — lê o FONTE
  Kotlin, porque nenhum teste em `node` alcança Kotlin; desde `6affd501` trava
  também `"0/"`, o traço e o veto de presença.

⚰️ As duas observações de 09/09/2026 (frase só em PT-BR; "Dia perfeito!" no topo
da escada) **fecharam em `6affd501`**: a escada é só em inglês por decisão
(13.18) e o degrau diz "Complete day!" (P5).

### 5.2 Overlay Electron

- **Mapa 3D flutuante — a tela que abre por padrão (27/12/2026, `desktop/renderer/src/map/map.ts`).** Ilha principal com os sete
  distritos → clicar num distrito entra no mapa interno dele (`goInto`) → clicar num prédio abre o app completo naquele prédio
  (`useDesktopNav`: espera o app pronto e sem modal, e não tira o jogador de área de atividade). `Esc` ou a seta da barra voltam à
  ilha; clicar no Soulmon abre o menu abaixo. A barra tem voltar, grão, manter por cima, abrir o app, interface clássica, minimizar
  e fechar. O Passeio não aparece (R-38). Sem WebGL2, cai na clássica. Os distritos e prédios ainda são blocos provisórios (`desktop/renderer/src/map/blocks.ts`). O resto desta seção descreve o menu e a interface clássica.

Dono da fronteira: `desktop/renderer/src/menu.ts` (`renderMain`, `renderTasks`,
`renderSettings`) — e a fronteira de **cuidado** é `desktop/renderer/src/care.ts`,
não este arquivo.

- **Painel principal** (`renderMain`, refeito em `e2e196b2` pelo canvas Fora do
  app, `DECISOES-WIREFRAME.md` §30 D-F7..D-F13): cabeçalho com `stageName` (por
  `textContent`, nunca `innerHTML` — o nome vem do save remoto), a linha de
  estado `statusLine()` — corações `favorite` num `role="img"` com `aria-label`
  "N de M corações", `bolt` + `energy/maxEnergy` **só com energia > 0**,
  `restaurant` + `×foodCount` (⚰️ os emojis ❤️/⚡/🍎 saíram; a linha **não é
  montada dormindo**: `if (!state.sleeping) pb.appendChild(statusLine())`), o
  retrato do pet num vidro (dormindo = filtro + Z, nunca opacidade), a fala
  (`aria-live="polite"`), e a **fileira de cuidado** com quatro `careButton`:
  `volunteer_activism` Carinho (`doPet`), `restaurant` Comida (`doFeed`),
  `shower` Banho (`doShower`) e `bedtime` Dormir / `wb_sunny` Acordar
  (`doSleepToggle`).
- **Tarefas de hoje**: `button('task_alt', …)` **sem dígito** (REGISTRO 13.17 —
  ⚰️ o contador na porta da lista saiu) → `panel = 'tasks'; render()`.
- **Para onde leva**: `window.soulmonDesktop?.openFullApp()` — a linha
  "📱 Abrir Soulmon completo" nas Configurações e o botão de entrar quando não há
  sessão. **Criar e editar tarefas é só no app**, e a nota do painel diz isso:
  "Tudo aqui vale no celular também. Criar e editar tarefas é no app."
- **Estados**: sem conta — "Conecte a sua conta para cuidar do pet e marcar
  tarefas daqui."; com conta — e-mail + "🔄 Sincronizar agora" (`syncNow`).
- **Régua**: `desktop/renderer/src/cloudSync.test.ts`,
  `care.parity.test.ts`, `care.feed.parity.test.ts`,
  `care.banhoSono.parity.test.ts`.

### 5.3 Notificações

Dono único do texto e do horário: `functions/api/_pushCopy.js`.

```js
export const PUSH_HOURS_BRT = [10, 16, 22];
export const PUSH_HOURS_UTC = PUSH_HOURS_BRT.map(h => (h + 3) % 24).sort((a, b) => a - b);
```

| Hora | `tag` | Título (PT) | Para onde leva |
|---|---|---|---|
| 10h | `pet-nudge-10` | "<nome> passou pra dizer oi" | abre o app |
| 10h, `ageDays` 1 ou 2 | `pet-newborn` | "<nome> acordou" | abre o app |
| 16h | `pet-nudge-16` | "<nome> pensou em você" | abre o app |
| 20h (só no cliente) | `evening-reminder` ou `hp-critical-evening` | "🌙 <nome> está te esperando" / "<nome> está meio pra baixo" | abre o app |
| 22h | `pet-goodnight` | "🌙 <nome> te deseja boa noite" | abre o app |
| janela −30 min | `pet-sleep-reminder` | "<nome> está ficando com sono" | abre o app |

- **As 20h moram no cliente**, e a **condição** tem de continuar lá — o worker
  não sabe se a meta foi cumprida. As guardas do `NotificationManager`,
  transcritas:

  ```ts
  if (hh !== 20 || mm !== 0) return;
  if (lastEveningWarnDate.current === today) return;
  if (completedSteps >= totalRequired) return;
  if (restWindow) return;
  ```

  A última é a **precedência do lembrete de deitar**: com a janela padrão
  (23:00) a noite mandava três pushes em 2h30, e o das 20h é o único dos três
  que pede EXECUÇÃO — então é ele que cede.
- **Toque** (29/11/2026): a notificação local do APK leva `setContentIntent`
  (`PendingIntent.getActivity` para a `MainActivity`); o FCM usa o padrão do
  Android (abre o launcher); o `sw.js` foca a janela do app ou abre `/?src=push`.
  O toque leva à tela do tipo (`pushDestination`, lista fechada; navega
  `hooks/useDestinoDaNotificacao.ts`): comida abre a Mochila na Home, foco a
  Forja > Foco, feira a Cidadela > Feira, o resto a Home. Espera os modais; não
  tira ninguém de Arena, Jogos ou Exploração.
- **Imagens** (29/11/2026; canvas Fora do app D-F14/D-F15 revisto): o tipo sai da
  tag (`functions/api/_pushArt.js`, com cópias travadas em `public/sw.js` e
  `PushArt.kt`). Web Push e `AlarmReceiver.kt` usam o redondo do tipo como ícone
  grande; `workers/fcm.js` manda a faixa 2:1 em `android.notification.image`,
  além de `icon = ic_notification` e `color`. Sem tipo, a chama
  (`push-large-192.png`). Badge: `badge-96.png`. PNGs: `scripts/gen-push-art.mjs`.
- **Dedupe entre os dois canais**: a **tag da copy** é o que impede a duplicata;
  o `AlarmReceiver.kt` usa `notify(tag, 0, …)` casando com o
  `android.notification.tag` do `workers/fcm.js`.
- ⚰️ O nudge das 21h **não existe mais**, e o comentário de `PUSH_HOURS_BRT` diz
  por quê: "nada deve pedir uma quarta visita ao app".
- **Régua**: `workers/pushCopy.parity.test.js` (trava as três árvores).

---

## 6. Divergências abertas (para o `../STATUS.md`)

| # | Afirmação | Onde está | O que o código diz (09/09/2026; recheado em 20/09/2026 sobre `dc72579e`; linhas 12–13 medidas em 21/09/2026 sobre `9875477b`) |
|---|---|---|---|
| 1 | "Loja em ABAS (Itens/Cenários/Mobílias/Torneio/Missões)" | `CLAUDE.md` | `type ShopSegment = 'shop' \| 'tournament'` — **dois** segmentos; Itens/Cenários/Mobílias são seções de um scroll, e a aba Missões não existe |
| 2 | ⚰️ "a página é dungeon + dino + pedra-papel-tesoura + torneio" — **fechada na minimal-ui** (`BottomNav.tsx` e `ActivitiesPage.tsx` apagados; os jogos são lotes das áreas, §1.3) | comentário de `BottomNav.tsx` | `openGame` aceita `'dungeon' \| 'arena' \| 'dino' \| 'rps'` — **quatro** minijogos |
| 3 | "`UnlockNudge` só aparece em dois lugares… hoje são TRÊS", e "o `EditModal` passou a exibir o `UnlockNudge` também" | `CLAUDE.md` | `grep -rn "<UnlockNudge" src --include=*.tsx \| grep -v "\.test\." \| wc -l` → **6**; e o `EditModal` **não** monta mais o convite desde `d044fb2e` (o sexto lugar é o `REVEAL_DEMO` do onboarding) — §4.13 |
| 4 | "sem elas o botão de microfone **não é desenhado**" | `CLAUDE.md` | o `<button>` continua montado; com `micDisponivel === false` ele vira o botão de enviar, com `aria-disabled` quando não há texto |
| 5 | ⚰️ "a cerimônia de marco… some sozinha em 2,5s" | comentário do `src/App.tsx` | **fechada em `4f5d2aac`** (20/09/2026): o comentário passou a dizer "não pede nada além do gesto"; o componente segue sem `setTimeout`, `zIndex: 300` |
| 6 | "`ArenaGame` é código morto" | `docs/INVENTARIO-TELAS.md` §6.3 (19/08/2026) | foi o segundo card da `ActivitiesPage`; desde a minimal-ui F5 é o lote Duelo da área Arena (`DueloSheet` → `ArenaGame`) |
| 7 | "`OraclePage` é alcançável pelo atalho de dono (segurar o mascote)" — o atalho segue morto, mas desde a minimal-ui F1 o Oráculo é linha do menu da Home (§4.9) | `SoulmonOnboarding.tsx` (comentário) e `docs/INVENTARIO-TELAS.md` §5.13 | `startOracleDebugHold`/`cancelOracleDebugHold` **não têm chamador** — a intro que os usava foi apagada. ⚰️ "`OraclePage` e `PixelizerCard` são inalcançáveis" valeu até a F1; hoje os dois chegam pelo menu da Home (⚰️ o menu da Home saiu; a flag `MENU_SHOWS_RITUAL_TOOLS` vive em `SettingsPage`) |
| 8 | ⚰️ frase do widget e nome do dia | `WidgetRenderer.kt` | **fechada em `6affd501`** (20/09/2026): a escada é só em inglês por decisão (REGISTRO 13.18) e o topo diz "Complete day!" (P5) — §5.1 |
| 9 | comentário do slot de avisos numera "1. HP" duas vezes | `src/App.tsx` | a ordem executada é a dos `push`: firstDay → refugio → hp → incubacao → semanal → triagem → priming → recomeco → carga → termos (8 desde 21/09/2026, 9 desde a incubação `8be8f9c5`; o `refugio` entra em 30/09/2026) |
| 10 | "Brincar" é um card na Home (`PlayCard`), e a IIFE do `PlayCard` no `App.tsx` é consumidora de `playLog` | `CLAUDE.md` (linha 🧮, "**brincar** `playLog` (`utils/petNeeds.ts` + a IIFE do `PlayCard` no `App.tsx`)") | o `PlayCard` não é montado desde `f5ead7c0`; Brincar é a célula `play` do deck do `CompanionHUD`, alimentada por `playDeck` (`useMemo` no `App.tsx`) — §4.2, §4.14. `src/components/PlayCard.tsx` segue no repo sem consumidor |
| 11 | "o fundo do widget é vetor `pet_grid.xml`" | `CLAUDE.md` (footgun 4) | `android/app/src/main/res/drawable/pet_grid.xml` foi **apagado** no delta (`6affd501`); o fundo é `widget_bg.xml` (`<shape>`, `drawable/` e `drawable-v31/`) — §5.1 |
| 12 | "uma **run = 5 andares**", "Concluir os 5 andares", "bônus de andar" | `CLAUDE.md` (linha ⚔️ Masmorra) e linha ⭐ ("os 5 andares da masmorra") | desde `84ae4937` (21/09/2026) o jogador lê **descida** e **camada** ("Camada N de 5", "Descer", "Descer de novo", "As 5 camadas ficaram para trás"); `run`/`floor`/`MAX_FLOORS` continuam sendo os nomes de código — vocabulário, não mecânica — §4.14 |
| 13 | "Recusa = pet fala que está cheio (sem toast)" e a tabela 🫶 sem dizer o que acontece ao usar 💗 com a vida cheia | `CLAUDE.md` (linhas 🍎 e 🫶) | continua sem toast; mas a frase de comida cheia vem de `PET_VOICE_LINES.full` (`petVoice.ts`), não do `CompanionHUD`, e a vida cheia ao usar 💗 fala `steady` ("Tô firme. Guarda essa."), ⚰️ não mais o canal do teto de carinho (`healCapSignal`) — §4.2, §4.2b |
| 14 | "`CoopPanel`: montado dentro da página [Biblioteca]" e "`LibraryPage` (abas Todos / Amigos / Coop)" | `03 §4.22` (antes de 29/09/2026) e `02 §56` | a aba é inalcançável (`hallContent` passa `view`); a Guilda mora em `GuildSheet` (Salão no Hall, Feira na Arena), e o comentário do `CoopPanel.tsx` é um reexport de uma linha (L1-conformidade #28) |

### Prédios por Vínculo e renome do Laboratório (Tarefa A, 07/10/2026)

Cada prédio do Mapa abre num Vínculo mínimo (`BUILDING_GATES` em `src/utils/gates.ts`, espelho em `functions/api/_gates.js`, paridade em `gates.parity.test.js`; números só lá, decisão do dono, confirmada em 07/10/2026 (ajuste só em `gates.ts`)). Trancado = arte cinza + cadeado SVG com "Vínculo N"/"Bond N" (`components/ui/LockBadge.tsx`) e aviso neutro ao tocar. A área do Mapa só trava se todos os seus prédios travam (`areaLockedAt`). Sempre livres: `BUILDINGS_ALWAYS_OPEN`. Laboratório (ids internos `evolucao`/`pet`/`stats` intactos): Centro de Evolução / Evolution Center, Arquivo / Archive (sem a seção de formas anteriores), Santuário do Vínculo / Bond Sanctum e, desde 13/10/2026, **Perfil / Profile** (`perfil`, Vínculo 2; leitura curta do Soulmon — §Delta de 13/10/2026 abaixo).

**O Soulsmith (07/10/2026, aprimoramento).** O lote `forja.ferreiro` (ex-`mercado.ferreiro`, #187) abre a `ForgeCard` (`src/components/ForgeCard.tsx`, lazy): sem texto introdutório nem painel de materiais — só UMA entrada por tipo de peça (3 cards; o nome acompanha o tier da peça possuída, já equipada, sem Equipar nem Tirar; peça ainda não obtida = card informativo da missão, sem botão e com orientação para concluir/resgatar a missão para liberar upgrades), cada uma em seu card com "Lv N → Lv N+1" (ou "Max", sem botão), bônus atual e próximo, os custos como chips e o botão Upgrade (desabilitado com o motivo em texto), modal de ESCOLHA A/B com Confirmar/Cancelar e "Refazer escolha" (confirmação, Bits ganhos ou fragmentos). Reforma de apresentação (07/10/2026): regra intacta. **Mochila → Especiais (07/10/2026):** a seção Materiais lista os 16 materiais sempre (×0 incluso); tocar no ícone abre um painel "onde conseguir mais" com "Go there"/"Ir lá", que fecha a Mochila e leva ao prédio (todos: área + folha do lote; o Caderno deixou de ter linha no menu de Missões em 12/11/2026).

## Delta de 11/10/2026 (2): masmorra que continua sozinha e Elemental Fusion

- **Masmorra (luta):** título único "Camada N · luta k de 6"; **Pausar** à esquerda e **avanço rápido 1×/2×/3×** no canto inferior direito; o especial é automático (sem anel nem esquiva); drop de item abre o modalzinho (ícone, nome, quantidade) sem pausar a luta. O × pergunta "Sair da tela? Ele continua descendo sozinho…" com **Ficar / Sair / Retirar da masmorra**. Desde 22/12/2026 o especial (dos dois lados) não acelera: roda em tempo real, com projétil e tremor, e o nome do inimigo entra pela direita com contorno vermelho.
- **Voltar à masmorra:** se a descida seguiu fora da tela, abre o cartão "Enquanto você esteve fora, a descida seguiu" (**Ver a descida** / **Retirar da masmorra**) ou, se ela terminou sozinha, a tela de fim com a nota.
- **Home com o Soulmon na masmorra:** o pet some e a plaquinha "Estou na masmorra, volto logo" fica no lugar; tocar abre o aviso com **Ir à Fenda** (leva à tela da descida, em Exploração) e, menor, **Trazer de volta** (pede confirmação e só então retira). Evoluir, renascer, missão da guilda, Duelo, Torneio e Passeio abrem o mesmo aviso.
- **Salão de Jogos:** terceiro card, **Elemental Fusion** (recorde, "até 8 Bits"); a tela do jogo tem movimentos, pontos e Bits, o tabuleiro 7×7, **Dica** e, no fim, o resultado com **De novo / Sair**.

## Delta de 13/10/2026 (beta-2, frente D): mercado, jogos, Arena, Santuário, Evolução e Perfil

- **Mercado:** a descrição do chip é uma linha — nome, efeito, valor (`+3 Poder` / `+3 Harmonia` / `+3 Benevolência`, EN `+3 Power`…). A miniatura do item (chip, mobília) abre a pré-visualização ampliada, como a dos cenários: na folha do item (`data-item-zoom`) e nas prateleiras "Da sua roda" e "Do trimestre" (`data-thumb-preview`). Comprar/equipar não mudou.
- **Salão de Jogos:** mais espaço entre os três cards; a Corrida usa a bota (`ativ-corpo-caminhar`) e o Pedra-papel-tesoura o punho (`hand-rock`; desde D-109 as jogadas dentro do jogo são os ícones dos tipos Poder/Benevolência/Harmonia); o Elemental Fusion mantém a gema. **Elemental Fusion:** trocar duas peças vizinhas é livre — pontue ou não, gasta 1 dos 20 movimentos; sem aviso de "troca inválida".
- **Arena:** o Torneio fica no tablado da esquerda e a Arena livre no da direita (um bloco para cada modo). A folha da Arena livre perdeu o elemento e os golpes (moram no Perfil); ficam o poder, a escolha dos adversários e **Lutar**.
- **Carregamento:** o esqueleto de tela (`ScreenSkeleton`) é uma palavra e um visor parado; dentro de uma folha, a variante `inline`; estados `loading`/`error` (com "Tentar de novo")/`done`.
- **Santuário do Vínculo:** as listas de atividades usam o ícone de categoria do repo no lugar do emoji; a árvore de talentos nasce aberta (sem "Abrir/Recolher a árvore" e sem o cartão de resumo repetido).
- **Centro de Evolução:** as três pílulas dos caminhos viraram abas compactas (sublinhado fino na ativa, separadores, nome inteiro + número); tocar ou deslizar na área da árvore troca de aba.
- **Perfil (novo prédio do Laboratório, Vínculo 2):** "Quem ele é" (personalidade, atributo principal, equipamento do Soulsmith) e "Como luta" (elemento, ataque, especial, efeito, elemento do especial quando difere). Sem pontuação; linha ausente quando o app não tem o dado. NPC: o Corvo, mascote (`mascot-raven.png`; decisão do dono, 14/10/2026).
- **Humor ("E você, como está hoje?"):** ícones de 40 px em alvos de 64, e o nome do humor escolhido aparece sob a fileira.

## Delta de 14/10/2026: Masmorra no Vínculo 1, tutorial do mapa e ícones de canto sem círculo

- **Masmorra livre desde o Vínculo 1** (`BUILDING_GATES['exploracao.masmorra']`, `gates.ts` + espelho `_gates.js`; REGISTRO §42). Energia (único limite: não há mais teto diário de camadas desde 25/10/2026), portão dos andares altos (Vínculo 8) e a ocupação do Soulmon não mudaram.
- **Tutorial do mapa:** o tour de boas-vindas tem 6 cartões (sem a Parte 2). Na 1ª abertura do Mapa abre o MESMO `WelcomeTour` com `MAP_TOUR_STEPS` (abertura + 1 cartão por área, 1 linha por prédio, EN/PT-BR); visto ou pulado grava `mapTutorialSeen` no save (`sanitizeMapTutorialSeen`: save com progresso ou com o tour já visto = `true`). O replay de Configurações repete só o básico.
- **Casinha e ícone do Mapa sem círculo:** `CornerLink` perdeu a prop `ring`; ficam o ícone de 32 px, o brilho e o alvo de 56 px.

## Delta de 27/10/2026: Arena por tema e "Gerar a aparência de novo" no Centro de Evolução

- **Arena por tema** (`utils/arenaTema.ts`; pedido do dono). O elemento que o jogador VÊ no próprio ícone (a identidade de `fighterIdentity`, com o elemento do oráculo como fallback) escolhe os inimigos e o cenário. **Inimigos:** `buildArenaRound(…, theme)` filtra as criaturas de `NOVOS_DATA` pelos elementos-base do tema (`arenaTemaElementos`: base = ela mesma; par derivado = os dois componentes; neutro/desconhecido = `[]` = sorteio geral, o fallback explícito). Há 1 criatura por elemento-base, então a espécie repete entre rodadas (e na rodada 4); a força segue relativa ao level (`arenaFoe`, contrato v3) e o sorteio segue por semente. A folha `DueloSheet` usa o mesmo tema nos cards. **Cenário:** `dominioDoElemento` → `combatDomainSceneBg` (`combate/dominio/<dominio>-<1..3>.png`, 360×640, tiradas de `assets/dominios/*/masmorra`); a `BattleStage` recebe `sceneDomain`/`sceneVariant` (variante por semente e rodada, `arenaVarianteDaRodada`) e esse cenário vence o do elemento do inimigo. Os 8 elementos do Oráculo têm domínio próprio; os outros 12 usam o mais próximo (`DOMINIO_DO_ELEMENTO_BASE`, `proprio: false`) e estão no backlog `docs/ASSETS-A-GERAR.md` §19. Masmorra e Pesadelo não mudaram.
- **Ícone do jogador na Arena:** sem ficha no estágio, o ícone caía em `atributos.principal` (o `vigor` padrão, um marrom desconhecido). Agora é sempre `ident.basico.elemento`.
- **"Gerar a aparência de novo"** (`components/perfil/RegenAparencia.tsx`, o mesmo componente e o mesmo `useRegenAparencia`) saiu do **Perfil** (`SoulmonPerfil` não recebe mais `regen`) e mora na aba do **Centro de Evolução** do Laboratório, logo abaixo da árvore de evolução (`App.tsx`, `data-testid="evolucao-regen-aparencia"`). Textos EN/PT e regras (50 Créditos, 1 por forma por mês) intactos.

## Delta de 28/10/2026: Arena livre com sorteio geral, reroll e cenário de arena (REGISTRO §180; revoga a "Arena por tema")

- **Cards:** a `DueloSheet` mostra `ARENA_CHOICES` (**4** desde 14/11/2026, §370; eram 3) desafios sorteados entre os 20 elementos (distintos entre si), numa coluna só de cards de largura cheia (cabe em 360 px sem rolagem lateral), os mesmos ao fechar e reabrir no mesmo dia do jogador. O botão **Sortear de novo** (ícone `refresh` + "N grátis" ou "N Bits") troca todos e volta a seleção para o 1º card: 3 grátis por dia, depois 15, 30, 45 e 45 Bits. Sem Bits suficientes o botão fica desabilitado, com o texto de quanto falta. Só Bits, nunca Crédito/Emblema.
- **Luta:** o cenário é sempre a Arena Noturna ou o Coliseu Ancião (fixo na run, escolhido pela semente); os visores de intro/vitória/derrota usam o mesmo. O cenário por elemento saiu.

## Delta de 29/10/2026: RewardPreview, tag de conclusão no rodapé, recap da evolução, mapas e Feira ligada

- **`RewardPreview`** (`components/ui/RewardPreview.tsx`; pedido do dono, 29/10/2026): a linha ÚNICA de recompensas, ANTES e DEPOIS de uma ação. `mode="before"` (botão de entrada): valor fixo `+20`, faixa `até N`/`up to N` (o máximo) ou só o ícone; `mode="after"` (resultado): sempre o valor concedido, só o que for > 0. Aceita Bits (`BitsAmount`), XP (glifo `star`), Honra, energia, material (`rewardIcons`) e `custom`; os números vêm das funções que concedem (`bondXP`, `*Bits`, `nightmareRewards`) — nenhuma regra mora no componente. Onde aparece em `before`: entrada do `ArenaGame`, `DungeonGame`, `RPSGame`, `SoulBarrage`, `TournamentPage`, `MorningCheckIn` (XP do check-in), `OficinaSheet`, os cards do Salão/Ateliê (`PlaySheets`: `até N Bits`) e o rodapé da `FeiraEventoSheet`; em `after`: a `CompletionTag` (§4.25) e a vitória do `NightmareBattle`. ⚠️ **NÃO aparece na linha do "Hoje"**: o REGISTRO §188 (chip de recompensa em `DailyRituals`) foi REVERTIDO no mesmo dia por decisão do dono — vale a regra de 14/10/2026.
- **`CompletionTag`** substitui o `UndoToast` e o aviso "📋 x/y do dia" — §4.5 e §4.25. **`EvoRecapModal`** entra na fila da manhã — §3.1 e §4.19-A.
- **`RestWindowCard` removido** da tela de Configurações (já em 18/10/2026; o doc ainda o descrevia) — §4.23. **Splash do `index.html`** é só a barra fina (14/10/2026) — §2.1. **Avisos do slot da Home** não ocupam mais a faixa acima de "HOJE" — §3.2.
- **Mapas e áreas:** a Forja é a sétima área, com arte própria; o Hall tem Feira + Grove + Salão do Clã; a Biblioteca mora no Laboratório; o rótulo de cada prédio cola na base desenhada; as larguras das zonas do Mapa são próprias — §1.3.
- **Feira do Chefe e do Desafio ligada em produção** (`FEIRA_CHEFE_DESDE = '2026-10-29'`) — o intersticial `feiraEvento` e a `FeiraEventoSheet` — §3.1 e §4.26.

## Delta de 01/11/2026 (`8649fa426..5229b1be`): Hexsmith, onboarding do Velado, Poção de Elemento, Mercenários, Biblioteca NEW, ranking único, torcida do chefe, procurar clã

Cobertura só no nível de existência de componente e de ponto de entrada (regra de cada um: `02-REGRAS-DE-NEGOCIO.md`; assinatura: `06-REFERENCIA/components.md`). Tudo abaixo conferido por `grep`/leitura do cabeçalho do fonte, sem o app rodando.

- **Hexsmith** (nova, 01/11/2026): o quinto lote da área Forja (`ForjaLotId` ganhou `'hexsmith'`, `utils/playAreaLots.ts`). Toque no lote abre `components/hex/HexsmithSheet.tsx` por `AreaView` (`open?.id === 'hexsmith'`): mapa de cinco slots (coroa, amuleto, garra, luvas, couraça) em volta do Soulmon (`hex/HexSlotGlyph.tsx` é o glifo SVG de fallback); tocar um slot abre o painel com itens possuídos (equipar/esvaziar) e a forja (custo e motivo da recusa). Filtro por elemento base reusa `ElementBaseSlots`. Sem botão de vender/descartar. A forja é ação do servidor (§216). Textos em `utils/hexsmithCopy.ts`. Desde 30/11/2026 são SEIS slots (entra `especial`).
- **Poção de Elemento** (30/10/2026; lista completa em 12/11/2026, §311): o botão "Criar poção" da Vesca (Laboratório, aba Centro de Evolução, `labTab === 'evolution' && potionOpen` em `App.tsx`) abre `ElementPotionSheet`, que lista TODAS as poções com o ícone e, por ingrediente, quanto o jogador tem de quanto precisa (`potionListFor`). Filtro: três espaços de elemento base (`ElementBaseSlots`) + chips (todas, posso criar, essências ok, base, composta). As que dá para criar vêm primeiro, destacadas, com "Criar" ativo, que pede confirmação com o custo. O elemento pendente vira o do Soulmon na próxima evolução (`applyPotionOnEvolve`). **30/11/2026:** a folha mostra o saldo de Frascos de Alma com compra confirmada (60 Créditos); o toque em "Criar poção" entrega os 3 de presente; usar a poção (Arquivos) abre confirmação e desenha a forma alternativa na hora (`utils/potionForm.ts`), sem poção pendente.
- **Opening** (fora do Velado; toca para todo mundo na 1ª abertura de quem é novo): seletor de idioma (`SeletorIdiomaAbertura`, só se ainda não escolheu) e então `IntroCinematica` no idioma escolhido, com Pular; marca `INTRO_CINEMATICA_VISTA`; quem já tem onboarding nunca vê.
- **Onboarding do Velado** (novo, atrás do interruptor `ONBOARDING_VELADO`, desligado por padrão; liga por build ou por teste de servidor `veladoTesterOn`): (1) `IntroCinematica` (opening, ver acima — ⚠️ desde 05/11/2026 toca independentemente do interruptor `ONBOARDING_VELADO`, `deveTocarIntro`; 9 painéis ilustrados `intro/painel-1..9.webp` com pan/zoom e efeito CRT em CSS, legendas e Pular; o vídeo saiu em 04/11/2026) antes do login, só na primeira abertura; (2) depois do nascimento, `SequenciaReal`/`SequenciaOnboarding` (cenas do ancião, bifurcação cosmética, vídeos mudos, clarão) no lugar do tutorial; as cenas 4, 6 e 7 são slots reais (`EtapaPuzzle` com `Match3Game`, `EtapaTarefa`, `EtapaDuelo` local, sem servidor nem recompensa; `EtapaAlimentar` com `FeedBubble`). "Rever a história" e "Rever a introdução" nas Configurações reabrem as duas. Quem já tinha onboarding nunca é interrompido. Nickname virou a primeira pergunta do onboarding (antes da Ambra/ancião).
- **Guilda dos Mercenários** (nova, só com o Velado ligado): chip fixo `data-merc-chip` no Mapa (`pane === 'map'`) abre `MercGuildSheet` (escolha da ordem do dia; regra em `utils/mercMission.ts`).
- **Biblioteca com selo NEW** (`LibraryNewBadge`): `NewBadge` sobre o ícone e um toast único quando entram entradas novas (`useLibraryNewNotice`); abrir a Biblioteca dá o acknowledge (`handleLibraryOpened`).
- **`StrayRecoveryNotice`** (Home): linha âmbar curta para quem voltou após 90+ dias e tem o Soulmon desgarrado, com o progresso `n/needed`; sem modal, some sozinha.
- **`RankingList`** (novo): lista única de ranking (pódio, top 50, linha do jogador fixa no fim) usada por `RankingPanel`. **`MinigameModeGate`** (novo): a pergunta do Pipo antes de cada minijogo, com "Ver ranking" em modal (abas Comum | Avançado) e escolha de dificuldade.
- **Guilda:** `guild/ClaProcurar.tsx` (Procurar clã para quem não tem; Pedidos de entrada para o anfitrião; montado em `GuildSheet`); `guild/BossCheerPrelude.tsx` (tela de torcida ANTES do golpe do chefe da Feira, aberta por `FeiraEventoSheet`); na folha da Feira (`FeiraEventoSheet`, fase chefe) o botão secundário "Torcer pelos Soulmon do clã" (D-49, 1x/dia, anônimo: o torcido lê "Alguém do clã torceu pelo seu Soulmon hoje", sem efeito no dano; rota `guildFeiraCheer`); `guild/GroveRaidFight.tsx` (o ataque ao Plantio virou combate em grupo na `BattleStage`, carregado `lazy` por `PlantioVisor`).
- Retoques de forma em telas existentes (cabeçalhos e props tocados, sem mudança de rota): `CompanionHUD`, `PetPage`, `EvoRecapModal`, `EvolutionCeremony`, `Mochila`, `SettingsPage`, `AccountSection`, `AreaSheet`/`AreaView`, os minijogos da Mente/Refúgio e `ResultScreen`.
- ⚰️ `components/EvolutionLight.tsx` removido (a arte da evolução não o usa mais; resta só a menção no teste de orçamento de bytes).

**Não coberto neste delta (honesto):** o corpo das ~100 telas tocadas foi conferido só nas entradas acima; textos exatos, estados vazios/erro e a ordem das filas §3.1/§3.2 não foram refeitos; os dois fluxos do Velado (cenas 4 a 9 em detalhe) e o `DueloSheet`/`NightmareBattle` ficaram só no nível de existência.


## Delta de 09/11/2026 (`5229b1be..62f204e1b`): jornada do Foco, árvore de evolução, caixa de cartas, Amigos, Restaurante, Editar Home e a Fenda por elemento

Cobertura só no nível de existência de superfície e de ponto de entrada (regra: `02-REGRAS-DE-NEGOCIO.md`; assinatura: `06-REFERENCIA/components.md`). Conferido por leitura do código, sem o app rodando. Não refeitos: estados vazio/erro, textos exatos e a ordem das filas §3.1/§3.2 fora do que está dito aqui.

- **Oficina do Foco (§247)** — ⚰️ a folha com timer (`OficinaSheet`) e a etapa "Preparar" (`PrepararFocoSheet`) saíram. O lote `oficina` (`AreaView`, `open?.id === 'oficina'`) abre `play/FocusBoard`: card Sessão em destaque + 6 cards de chave (Bancada, Relâmpago, **Prioridades** (era «Matriz»/Quadrantes até 12/11/2026, §313: uma lista com TODAS as tarefas abertas, classificadas de 1 a 5 em tempo, esforço, recompensa e urgência numa folha, e ordenada sozinha pela pontuação ICE; sem nota ficam no fim com o chip «Classificar»), Brejo, Elo, Pena — as técnicas de `OficinaPlano` em modo `only`); começar leva à jornada em tela cheia `play/JourneyScreen` (card de tempo no topo, sem trilha, botões redondos em linha, baús e chaves pintados de `journeyArt.ts`, relógio/pausas/encerrar num modal pequeno; a posição é função do tempo do SERVIDOR, então sair ou recarregar não muda nada). A chave não ganha mais cadeado: fica esmaecida, e o cenário é escolhido num modal. O portão do Calabouço sem a chave do dia abre `RogueKeyGate` (NPC Bastion no modal padrão `NpcSequence`, manda à Oficina).
- **Lista de tarefas na jornada (§304)** — `play/FocusTaskDock` (dentro de `JourneyScreen`, na metade de baixo acima do aviso «Baú aberto»): as tarefas e hábitos do dia, com subtópicos (`RitualRow` + `StepRow`, o checkbox da Home); ~1/4 da tela com rolagem; a alça (arrastar para cima ou botão com setinha) cresce até perto do card do relógio e minimizar volta ao padrão. Marcar usa os handlers da Home (`onCompleteFocusTask`, `onToggleFocusStep`). Com o timer rodando a tela fica acordada (`utils/keepAwake.ts`: Wake Lock API, reaquisição ao voltar à aba, solta ao pausar/chegar/sair; aviso se o aparelho não suporta).
- **Escolher a tarefa, baú da sessão e câmera (§300)** — «Começar jornada» abre o modal `play/FocusTaskPicker` (`ModalSheet`): sempre se escolhe uma tarefa aberta (ou se cria uma na hora quando não há); ela fica ligada à sessão (`utils/focusSession.ts`), é a ÚNICA tarefa do box da sessão (`FocusTaskDock`: só o nome e os subtópicos dela, sem cabeçalho «Tarefas» nem etiqueta «Em foco»; a altura cresce com o conteúdo e a alça de aumentar só aparece se os subtópicos não couberem) e aparece no card Sessão. Na linha selecionada do modal o ✓ turquesa aparece sobre fundo de superfície com borda turquesa (§312). Embaixo à ESQUERDA (alinhado às chaves) mora o baú da sessão (`play/FocusBag`): cada item achado voa do baú do mapa para ele (com movimento reduzido, só o contador muda); tocar abre o tooltip com o coletado (ícone, nome, ×qty) e tocar fora fecha. A câmera (`utils/focusJourneyCamera.ts`) rola antes de o Soulmon chegar sob o card do relógio.
- **Sala de descanso e ciclos (§301, §315)** — NÃO há porta nem quadrado de chegada no mapa (§315, o dono achou a porta feia e o quadrado era a arte `cena-chegada`, apagada): o fim dos 25 min é o fim de uma SEÇÃO — o cenário se dissolve (~0,9 s, sem animação com movimento reduzido) na cor do céu do oásis e a sala de descanso assume em TELA CHEIA, sem moldura (`play/RestRoom`, oásis do cenário (`play/RestRoom`, oásis do cenário; arte em `src/assets/soulmon/jornada/oasis-<cenário>`, fundo em código sem ela): relógio de 5 min (10 no 50/10) por timestamp (`utils/focusRest.ts`: sair do app não para), o «Baú aberto» com a chave do Calabouço e dois botões: «Seguir» (outro foco, mesma tarefa) e «Concluir a missão» (resumo e fim da sessão). Sair da sala mantém o descanso («Voltar ao descanso» no card da Oficina). Avisos com o app fechado: `utils/focusNotify.ts` (alarme nativo existente; web só em segundo plano).
- **Soulsmith e Vitra** — (23/11/2026: a folha intermediária `SoulsmithSheet` foi removida; o lote `ferreiro` abre direto) o lote `ferreiro` abre a `AreaSheet` com a Vitra e monta o mapa de chakras INLINE no corpo, sem tela cheia (`ForgeCard view="map" inline` + `forge/VitraMap`, chakras com balão de duas opções de aprimoramento; cada peça mostra o bônus que dá agora).
- **Árvore de evolução (§256)** — a página Evolução (§4.10) deixou as abas por galho: os três caminhos aparecem lado a lado, saindo do rookie e voltando ao ultra, com o ícone de estágio (`EstagioIcone`, `assets/soulmon/icones-ui/estagio*.png`) ao lado do nome. **Tocar numa forma liberada abre um modal** (`FormasAlternativasSheet`): nível abaixo = "Degenerar para…" (até o rookie), mesmo nível = equipar/trocar de forma (grátis, sem queda; equipar a forma atual aplica elemento, ataque e especial dela, `formaSnapshot`), nível acima = só ver; forma trancada ("?") não abre nada. Depois da cerimônia, `EvolutionStatsModal` (fila `evoStats`) mostra Vida/Ataque/Defesa/Velocidade "antes → depois (+N)" com os ícones `hp`, `stat-ataque`, `stat-defesa`, `stat-velocidade`; os atributos aparecem ×10 na tela (`statExibido`) e o duelo mostra o HP base da Arena (`hpExibidoPvp`) — só exibição.
- **Faixa de evoluções** — `EvoBanner` (lazy no `App`): uma tira logo abaixo da linha do voltar que rola "<jogador> evoluiu <criatura> …" (feed global + aviso local, fila de um por vez, sem capturar toque; movimento reduzido fica parado).
- **Caixa de cartas do Papus (§246)** — ícone de carta na Home (`nav/MailLink`, linha 1 da pilha do canto direito; só existe com carta na caixa, fora do demo — `mostraCarta` no `App`): abre `MailboxSheet` (lista; tocar numa carta abre o `LetterModal`, modal de NPC com cara de papel, onde ficam Resgatar/Deletar/convites; na lista, "Excluir todas lidas" e "Resgatar tudo"). Sem carta, o "!/?" das Missões (`MissionsLink row`) SOBE para o lugar do envelope (linha 1). O aviso "chegou carta" é `MessengerSequence` (NPC Papus no modal padrão, item `messenger` da fila de apresentação; desde §390 só na 1ª carta da vida da conta, depois só a bolinha vermelha do ícone; fechar não credita).
- **Home — botões novos** — ⚰️ o botão só-ícone abaixo do avatar saiu em 29/11/2026; `BugReportRow` (Configurações › Ajuda) abre `FeedbackModal` (Feedback/Sugestão/Bug, envia a `/api/feedback`, rascunho nunca se perde em falha); o Mapa recebe o ícone das Missões no mesmo anel da casinha; marcas sobre os prédios: `LotIndicator` (disco "há o que gastar") e `LotCoin` (moeda de recurso a pegar).
- **Editar Home e moldura do widget** — Configurações › Perfil ganhou "Editar Home" (`perfil/EditHomeScreen`, tela cheia em portal: cenário + ponto branco em cada espaço vazio + folha com as peças; rascunho até Salvar) e "Moldura do widget" (`WidgetFramePicker`, compra pela Play).
- **Amigos (§242/§243)** — na Biblioteca (aba Amigos, até 20): convites recebidos, presentes, histórico, "Remover amigos" (duas confirmações) e o ícone de combate abre `FriendTraining` (luta de treino local, sem prêmio, na `DuelScreen`). A aba **Selvagens** virou uma lista só rookie → mega com subtítulo por estágio e desgarrado de jogador no fim, com filtro por elementos base (§254).
- **Mercado — Restaurante** (05/11/2026): o lote `restaurante` abre `mercado/RestauranteSheet` (12 pratos; um chef por dia — Snapjaw seg/qua/sex, Caldo ter/qui/sáb, os dois no domingo, `chefsOn`; até 2 pratos por dia do jogador, `DISHES_PER_DAY`; um buff de 24 h por vez).
- **Passeio em cena cheia** — no resumo do dia (§4.16) o passo "aventura" com Passeio vira `StrollScene` (cenário da região → "Espera… tem alguma coisa ali." → descoberta de um Soulmon novo → volta).
- **Masmorra / Fenda por elemento** — cada camada tem o cenário do elemento dela (2 camadas por elemento; composto sem arte gira entre as bases); a descida recomeça no ponto de retorno de 2 em 2 camadas (`startLayerFor`/`DUNGEON_RETURN_EVERY` = 2) e o prêmio de marco segue a cada 5 (§251); ao sair com a descida viva, `DungeonPotionsModal` ("Poções para o Soulmon"); inimigos incluem formas paralelas e as formas champion/ultimate/mega dos combinados (`enemyRoster`, §257/§261). O botão 1×/Fast é padrão em todos os combates (`BattleSpeedButton`).
- **Poção de elemento / Vesca (§249/§250)** — com 100 essências de um elemento base o `App` abre `VescaPotionOffer` ("Fazer a poção" / "Depois"; recusar é de graça e a poção segue no Laboratório); o composto também consome 1 poção de cada base (`ElementPotionSheet`).
- **Arena / Torneio** — `ArenaCuraModal` entre rodadas (cenário escurecido, 3 corações, "Pronto pro combate"; segue sozinho em 3 s); o Torneio mostra Rank e dias da temporada, e o coliseu da faixa; `BossSplash` (tela cheia, 9:16) antes de chefes dos minigames.
- **Jogos** — o Selo Faltante (`mente/SeloGame`) substitui a Colcha no Ateliê; o Refúgio ganhou a Respiração subaquática em tela cheia (`CenaSubaquatica`) e o exercício Chama (`ChamaGame`); as folhas do Salão/Ateliê/Refúgio usam cartas ilustradas (`play/GameCard`).
- **Talentos** — a árvore deixou de ser inline na `StatsPage`: `TalentTreeEntry` é um cartão com os pontos livres e abre a árvore em tela cheia (arrasta por toque/mouse).
- **Opening** — mesma regra da nota "Opening" do delta de 01/11/2026 (`SeletorIdiomaAbertura` e `IntroCinematica`, 1ª abertura de quem é novo, independe do `ONBOARDING_VELADO`: `deveTocarIntro` em `introGate`); nada mudou desde.
- **Privacidade (`PRIVACY_VERSION` 2026-11-09)** — o bump (`utils/consent.ts`: passos pelo Health Connect, só o total do dia, só com opt-in) reabre o re-aceite para quem aceitou a versão anterior; `TERMS_VERSION` segue 2026-10-26.
- ⚠️ As páginas `/gm/*` não abrem no navegador hoje (o SPA fallback devolve o `index.html`); `run_worker_first` no `wrangler` foi tentado e REVERTIDO em `9454d68a8` porque derrubava `/api/*` — não habilitar.

- **Hexsmith, tabela de criação (12/11/2026, REGISTRO §305):** o catálogo de cada Porta é uma tabela **Item | Custo**; o custo é Bits + ícone da poção do elemento (com `tem/precisa` embaixo) + fragmentos, ligados por "+". Tocar o ícone da poção abre o tooltip "como conseguir" (`InfoTip` com `trigger`, fecha ao tocar fora/Voltar); tocar o item o seleciona para forjar.

- **Vesca espera o ócio; poção criada (12/11/2026, REGISTRO §306):** a oferta da poção (essência de um base chegou a 100) fica numa fila e só abre quando o jogador está ocioso: fora de Arena/Jogos/Exploração, fora da Masmorra, sem foco rodando/pausado e sem modal aberto. Ao concluir a atividade a Vesca aparece (modal de sempre, "Fazer a poção" / "Depois"). Fazer abre a tela cheia **Poção de <elemento> criada**: véu escuro, ícone da poção grande, luz girando atrás (parada com movimento reduzido), texto e OK centralizado, sem caixa.

### Delta de 12/11/2026 — Mochila › Materiais

O tooltip de cada material tem 2 linhas: **Encontrado em** (lugares) e **Usar em** (Soulsmith/Restaurante). As Essências saíram da aba (a lista fica em Laboratório › Arquivo, `EssencesSection`). REGISTRO §308. Desde 20/12/2026 são 6 materiais e o detalhe abre com a frase de lore (`materialCopy.ts`, `data-material-lore`; §ECONOMIA-FRASCOS).

### Delta de 12/11/2026 — Missões do dia com NPC

Cada cartão da lista do dia mostra NOME (missões de NPC), o que fazer, RECOMPENSA (sempre, também depois de resgatada: "Recompensa: +1 Essência") e "Com <NPC>" com retrato pequeno (`npcGiver.ts`; as diárias comuns usam o anfitrião do prédio). Abrem a lista a missão fixa do Trilho ("Faça 1 registro no Caderno") e os 2 NPCs da SEMANA (rodízio semanal, só prédios abertos); a lista vai a 8 itens. REGISTRO §314, §318.


## Delta de 16/11/2026 (`b0c1e59c..6b7773143`, PRs #977 a #998): retrospectiva de segunda, chat em painel, passos, Rift em mapa, Elemento novo, widgets, Guilda

Cobertura só no nível de existência de superfície e de ponto de entrada, por leitura do código (sem o app rodando). Regras: `02-REGRAS-DE-NEGOCIO.md`; assinatura: `06-REFERENCIA/components.md`. Não refeitos: estados vazio/erro, textos exatos e as ordens das filas §3.1/§3.2 além do dito aqui. Os ~200 arquivos do diff foram cobertos por família; retoques de forma (props, estilo, copy) em telas já descritas não estão listados um a um.

**Filas**
- **Fila 1 (`PRESENTATION_ORDER`)** ganhou dois ids: `'elementoNovo'` (logo depois de `evoStats`; aviso de gesto, fora do teto de 3 do início de dia; `ElementosNovosModal`, o modalzinho transparente "Elemento novo", vários liberados = UM modal em carrossel; só abre sem cerimônia, sem `evolveModalStage`, `evoStats` ou `evoRecap` e quando `elementoNovoPodeAbrir(...)` aceita a tela/atividade em curso: a carta abre ao sair de qualquer atividade, REGISTRO §452) e `'stepsInvite'` (convite, entra em `INVITE_IDS` junto de `catalogLevelInvite` e ⚰️ `restSetup` (saiu da fila em 29/11/2026, ver §4.23): só numa abertura sem nada do início de dia; `shouldShowStepsInvite({ available, consent, onboarded })`, só no app Android com contador e depois do onboarding; `StepsInviteModal` sem X e sem Esc, as duas saídas são os dois botões de mesmo peso; o diálogo do Health Connect só abre depois dele; REGISTRO §283).
- **Fila 2:** ⚰️ a chave `'semanal'` e o `WeeklyReportCard` saíram (`5003a2fd3`); ver abaixo.

**Superfícies novas (montadas no `App`, fora das filas)**
- **`MonthlyRetroModal`** (§RETRO-MENSAL): mesmo gate da semanal com `needsMonthlyRetro` (dias 1 a 7, nunca no mesmo dia da semanal); fechar grava `lastMonthlyRetro` e arma o pedido de avaliação.
- **`WeeklyRetroModal`** (REGISTRO §431/§433): retrospectiva de **segunda-feira**, gate reativo no `App` (`!retroFechada && hasCompletedOnboarding && !showIntro && !isDemoMode && currentView === 'home' && needsWeeklyRetro(...)`; `needsWeeklyRetro` = `now.getDay() === 1`, ainda não vista nesta segunda e (`habits.length > 0 || tasksDone > 0`)). Um card liso com a chama da alma animada (`ui/SoulFlameAnim`) num cristal, o Soulmon do jogador (e o da semana anterior se evoluiu, `evolvedLastWeek`), título por qualidade (`retroQuality`), contadores, e um CTA de toque único que preenche e fecha. Fechar (`handleCloseWeeklyRetro`) marca a segunda como vista (`lastWeeklyRetroDate`) e ativa o bônus de retorno da semana para o hábito mais difícil (`makeWeeklyBonus`). `não percorrida` (segunda). D-15 (08/12/2026): o modal termina ACIMA do dock de chat da Home (`bottom: --sm-chatdock-h + safe-area`), então o campo `>_` continua à mostra embaixo (inerte enquanto o modal está aberto).
- **`BonusTaskIntroModal`** (13/11/2026): abre UMA vez, na primeira conclusão de tarefa bônus (`bonusIntroSeen` no save), com dois exemplos "Item comum" e "Item especial" (só ilustram: `aria-hidden` + `inert`).
- **`PlayReviewModal`** (09/11/2026): "Gostando do Soulmon?" nos momentos de `utils/playReview.ts` (evolução para cima; 1º dia completo; 1ª tarefa do 2º dia de uso; fechar a retrospectiva semanal), no máximo 1 por dia, só com a tela livre (sem cerimônia, atributos ou outro modal), e nunca mais depois de aceitar; "Agora não" só fecha. Ponte nativa `SoulmonReviewPlugin` (Play In-App Review; sem a janela do Google cai no link da loja).
- **`AppUpdateGate`** (11/11/2026): montado uma vez no `App`, só no Capacitor, lê o `versionCode` instalado e `/api/app-config`; `'block'` = sem fechar, só "Atualizar"; `'suggest'` = "Depois" fecha e só volta na próxima abertura; qualquer falha = não aparece.
- **`WakeToEnter`** (REGISTRO §329): o portão único das atividades com o Soulmon dormindo ("Seu Soulmon está dormindo. Quer acordá-lo?"); `useRequireAwake()(entrada, seguir)`; "Acordar" roda `handleSleep` e só então segue para a atividade; "Agora não"/Esc/toque fora ficam onde estava. O `WakeToEnterProvider` envolve o `App`.
- **`BlockedActionModal`** (`useBlockedAction`, 09/11/2026): o modalzinho padrão de ação bloqueada, diz POR QUE não dá; o nome do lugar em "pode ser obtido em <lugar>" é tocável e leva até lá (`requestGoToBuilding`).
- **`PocaoCriada`** e **`PratoFeito`** (12/11 e 16/11/2026): telas de confirmação sem caixa (véu escuro, luz girando, ícone grande, texto, OK com `CtaButton`); "Poção criada" fecha o ciclo da Vesca (§306); "Prato feito" confirma que o prato foi guardado na pastinha (NÃO usado; o Restaurante agora entrega à pastinha, `04448d857`). Contam como modal (`modalDepth`) e o voltar fecha.
- **`StepGoalModal`** (REGISTRO §413): ao adotar o hábito de caminhar pergunta a meta de passos (3 mil/5 mil/7 mil/10 mil); fechar sem escolher não muda nada. **`StrollNowScene`**: o Passeio conclui NA HORA (sem timer), com a cena (`applyStrollNow`) e depois leva à Home; linha "Stroll" na Home.
- **Tickets do Salão:** `play/TicketBuyModal` ("Sem ticket, quer comprar?") abre ao tocar jogar (ou jogar de novo) sem ticket; `play/TicketFan` (leque de tickets fora do modal, o "x1" inclinado a -45 graus no botão de jogar). Gesto do jogador: fora da fila de modais.

**Superfícies tocadas**
- **Chat:** `ChatPanel` (+ `ChatPanel.css`) é a casca do chat com o Soulmon em 3 modos (`ChatModo` = `'barra' | 'meia' | 'cheia'`): meia tela (cobre a lista de tarefas; fechar à esquerda, maximizar à direita) e tela cheia (sprite no canto, seta volta à meia); a tela guarda e mostra um número fixo de mensagens da sessão; o `ChatBox` segue dono de mensagem/memória/IA. Fecha ao tocar fora (§439).
- **Foco:** `play/FocusTaskPicker` (escolher a tarefa ao «Começar jornada»), `play/FocusTaskDock`, `play/FocusBag` (baú da sessão, canto inferior esquerdo), `play/RestRoom` (oásis em tela cheia no fim do trajeto; descanso 5 min, 10 no 50/10, por timestamp; botões «Seguir» e «Concluir a missão»), `play/OficinaPrioridades` (folha de classificação com 4 seletores 1 a 5 e pontuação ao vivo), `nav/DungeonKeyBadge` (chave do Calabouço e relógio no mapa da Exploração; a chave vale 48 h, 1 uso por dia, §299).
- **Rift (Fenda):** `rift/RiftMap` (REGISTRO §462), mapa de andares com um nó por conjunto de 2 andares, caminho tracejado, rolagem vertical virtualizada (269 nós); aberto pelo `onMap` da `MasmorraSheet` no lote `fenda` (`riftMapOpen` no `AreaView`, `lazy`). Sem limite diário de lutas e sem teto por level (§441/§451). `games/RiftResultExtras` soma o extra de Bits da Agulha de bússola só na tela de resultado. `games/SummonLayer` + `AlvoAliadoMarca` desenham o companheiro invocado ao lado do invocador na `BattleStage` (Duelo, Calabouço); calabouço em incursão 3x5 (15 passos, §456).
- **Poção do Neutro:** `NeutroPotionPanel` (receita navegável "x de 20 bases completas" e "Neutro x/50"; a lista só do que falta abre sob demanda); ⚰️ `NeutroPotionPanel` foi apagado em 17/11/2026 (§468): o Neutro é uma linha comum, a última da lista do `ElementPotionSheet`, e a Vesca NÃO o oferece mais (só elemento base).
- **Hexsmith:** `hex/HexRenameModal` + `HexRenameButton` (renomear o especial: caixa de texto, custo em Bits, confirmação; o servidor decide); `perfil/EspecialNomeLeitura` substitui ⚰️ `EspecialNomeEditor` (apagado) no Editar perfil: o nome do especial passa a ser só leitura e aponta para a Hexsmith. `perfil/PerfilCardTile` (cards Perfil/Home/Widget com slot de arte).
- **Guilda:** `guild/GuildBuffs` (Buffs do clã, 7 dias; quem compra é o anfitrião) substitui ⚰️ `guild/GuildLoja` (apagado em `e91c1f8bd`, 10/11/2026); `guild/GuildInviteSheet` + `PlayerSearch` (convite do clã e "Convidar" da aba Amigos: busca enquanto digita, 2 letras, pausa de 200 ms, um toque por linha, desfecho por linha; o convidado recebe uma carta do Papus e entra pelo "Entrar com código"; §321); `guild/FeiraLojaSheet` (Feira de verdade: vendedor com 4 a 6 itens com 10% a 50% de desconto, só em Bits; §294).
- **Ranking:** `RankingPodium` (linha do pódio, clã embaixo do nome, §319) dentro de `RankingList`; `ui/PlayerName`. A aba Treino do Torneio (§279) e a Arena livre com 4 desafios (§370) estão no `CLAUDE.md`.
- **Onboarding/Intro:** `IntroScreen` abre direto, SEM a tela "Tap to start" (§292, 11/11/2026): o áudio é liberado pelo ouvinte passivo `armarTemaNoPrimeiroGesto` (`main.tsx`). `GameTutorialFlow`, `SoulmonOnboarding` e `WelcomeTour` receberam retoques de forma, sem passo novo conferido aqui.
- **UI base:** `ui/CtaButton` (CTA do site em telas cheias de celebração/revelação, §364), `ui/ChevronAcao`, `ui/SoulFragmentTerm`, `ui/EstagioMarca`, `nav/RewardChip`, `nav/npcGiver.ts`.
- **Mercado:** `RestauranteSheet` (prato feito vai para a pastinha, chef do dia), `ShopShelf` e `MercadoSheets` retocadas.
- **Missões/Mapa:** `nav/MissionsSheet`, `MissionCard`, `DailyMissionBoard`/`DailyMissionList` (NPC por cartão, ver "Delta de 12/11/2026"); `GuildaMapPage`, `MapPage`, `AreaScene`.

**Fora do app**
- **Widgets Android:** novo widget **Companion** (`SoulmonWidgetCompanionProvider`, `widget_soulmon_companion.xml`, 2x2 ou 3x3, a criatura grande numa tela retrô); o Clear ganhou layouts `compact` e `vertical`; as molduras do V-Pet vêm de manifesto remoto (`WidgetFramesSync`/`WidgetFramesSyncWorker`/`WidgetFrameStore`: host/esquema, teto de bytes, `sha256`, dimensão 576x384, escrita atômica; arquivo ausente = casco padrão); `WidgetOwnSprite` mostra o sprite gerado do jogador. Rótulos da lista de widgets: "Soulmon", "Cage", "Companion", "Soulmon (resizable)". `CartaTutorialWidget` é a imagem da carta global que ensina o widget (§288).
- **Plugins nativos novos:** `SoulmonStepsPlugin` + `HealthRationaleActivity` (Health Connect: a tela exigida só abre a política de privacidade no navegador), `KeepAwakePlugin` (tela acordada na sessão do Foco), `SoulmonReviewPlugin`. `AlarmReceiver` e `SoulmonAlarmPlugin` foram retocados (notificações): o texto de cada uma não foi refeito.
- **Overlay Electron:** nenhum arquivo do overlay no diff.

**Não coberto (honesto):** o corpo de ~60 telas retocadas só por forma (`DuelScreen`, `DungeonGame`, `ArenaGame`, minijogos da Mente/Refúgio, `TalentTree`, `LibraryPage`, `SettingsPage`, `CreateModal`/`EditModal`, `EvolutionPath`, `MorningCheckIn`, `DailyReportModal`, `GuideModal`/`HelpModal`); a ordem completa de `PRESENTATION_ORDER` não foi transcrita de novo (só os ids novos); o que mais o `5003a2fd3` mudou na fila 2 além de `'semanal'`.

## Delta de 17/11/2026 (`6b7773143..65ba36dc7`, PRs #1001–#1008, REGISTRO §467–§470): cartas no Salão e na Mente, Rift e Arena, Vesca e Centro de Evolução

- **Salão e Ateliê (§469).** `SalaoSheet` (dino, ppt, match3, barrage) e `MenteSheet` (eco, zip, selo) usam `GameCardGrid` + `GameCard`, como o Refúgio; os ganchos `data-dino-start`/`data-ppt-start`/`data-match3-start`/`data-barrage-open`/`data-mente-start=<id>` ficam no botão da carta; recorde, Bits e ticket "x1" são selos (`Badge`) sob a carta.
- **Folha da Fenda (§470).** `MasmorraSheet` tem só "Entrar no Rift" (1 energia no botão; abre a `DungeonGame` com `autoStart`) e "Ver o mapa" (`sm2Button('outline')`); recorde e Bits do dia ficam; a nota "Pode cair" virou o "i" "Drop rate" (`ModalInfo`, até 300 px); o botão "Ranking" (outline, negrito, sublinhado) entra à esquerda do título pelo `AreaSheet.headStartRef` (`AreaView` guarda `riftHeadStart`) e abre o `RankingPanel` do `endless-rift` mensal; sem `saveId` ele some. O HUD diz "Camada N · luta k de 6 · Fogo 1/2" (`riftFloorName`).
- **Mapa do Rift (§470).** O que ainda não foi alcançado fica sob uma película PRETA estática (`data-rift-map-veil`, `RIFT_VEIL_START` 24 px, `RIFT_VEIL_FADE` 110 px, alfa 0,96; sem animação, vale com `prefers-reduced-motion`); o nó diz "Fogo 1 e 2" (`riftSetName`), o bloqueado segue com os números; borda e rótulo dos bloqueados clareados.
- **Folha do Duelo (§470).** "Comprar convites" abre a folha (`ComprarConvites`: "1 energia = 5 convites · você tem N de 7"); o leque de convites fica no topo pelo `TicketFan` com `art` (`conviteDueloFan`); "Duelar" fica desabilitado sem convite.
- **Vesca e Centro de Evolução (§468).** `VescaPotionOffer` só abre para elemento base (100 essências); `ElementPotionSheet` perdeu a linha de filtros de status e o painel do Neutro (⚰️ `NeutroPotionPanel`).
- **Hexsmith (§467).** Descrição PT/EN em todas as 10 Coroas; placa atrás da Coroa encaixada (CSS).

- **Modal de resultado de forja (23/11/2026):** depois que o servidor confirma a forja de um HEX (e não é reentrega `already`), a Hexsmith abre `ForgeResultModal` (popup central, título inline, ✕ à direita) com arte, nome e efeito, e as ações «Equipar agora» / «Fechar»; erro ou recusa só mostram a mensagem. A «Criar poção» da Vesca (`ElementPotionSheet`) abre o mesmo modal para poção base ou composta, só com «Fechar», quando o craft é aceito.

- **Aviso do Conjunto Fundador (23/11/2026, REGISTRO §523; um modal por prêmio desde 24/11/2026):** item `fundador` da fila central (nunca por cima de outro modal). Abre na Home (depois do onboarding, sem retrospectiva/intro de bônus na frente) UM modal por prêmio ganho e ainda não avisado, em sequência Fundo → Moldura → Retrato → Cristal (o próximo só depois de fechar o anterior): arte grande, nome PT/EN, "Ganho por constância: N dias.", e "Equipar" (fundo/moldura/retrato; o Cristal não tem botão no rodapé). SEM botão "Fechar": só o ✕ no topo (decisão do dono 24/11/2026). Cada fechamento grava só aquele id em `fundadorAvisados`.

## Delta de 09/12/2026 (`34c8a1b..3990a1eb3`, lote 1): Hunt, sonho em tela cheia, "Hoje" com sapo e grilo, dia atípico, códigos, Strolls e widgets

Cobertura só no nível do que a pessoa vê e do ponto de entrada, por leitura do código (sem o app rodando; tudo `não percorrida`). Regras: `02-REGRAS-DE-NEGOCIO.md`; assinatura: `06-REFERENCIA/components.md`. Os ids da fila 1 `homeCoach`, `skinCoach`, `valorFeito`, `bbDemora`, `earlyAccess` e `vescaSurvey` foram escritos no lote 4 (09/12/2026), na tabela logo abaixo do bloco `PRESENTATION_ORDER` do §3.1; a troca de `buildingIntro` por `areaIntro` está em §4.28. Fica para outros lotes o resto do diff de `src/components`.

**Filas (`PRESENTATION_ORDER` em `utils/presentationQueue.ts`)**
- Entram dois ids deste lote: `'diaAtipico'` (depois de `vescaSurvey`, antes de `catalogLevelInvite`; ver "Dia atípico") e `'weekendInvite'` (depois de `stepsInvite`, antes de `unlockToast`; ver "Convite do fim de semana").
- ⚰️ `restSetup` saiu da fila (lápide em §4.23).
- `'nightmare'` e `'dream'` seguem onde estavam; o sonho em tela cheia ocupa a vaga de `'nightmare'` (ver "Sonho em tela cheia").

**Hunt (ex-Redil) — minijogo do Ateliê da Mente (REGISTRO D-65 a D-69; PRs #1522, #1593, #1642, #1653, #1719)**
- **Chega por**: carta "Hunt" do `MenteSheet` (`MenteGame` ganhou `'redil'`; o id interno ficou `redil`); `onStart('redil')` → `AreaView` monta `RedilGame` (`game === 'redil'`, carregado por `loadRedilGame`). Com o Soulmon dormindo, o portão `WakeToEnter` segura (`'redil'` está em `WAKE_BLOCKED_GAMES`).
- **O que se vê/faz**: campo hexagonal de topo plano (`REDIL_COLS` x `REDIL_ROWS`, 9 x 13) com o Soulmon selvagem (sorteado do mesmo roster dos inimigos da Arena e do Rift, estágio por campo). Toque numa casa livre = UM bloqueio; depois dele o selvagem anda uma casa rumo à borda (borda passável marcada em dourado). Quatro tipos de casa: livre, inativa, superativa (ele pisa, você NÃO bloqueia) e buraco; o bloqueio do jogador é a casa escura com um cabo de cobre. Cercado sem caminho até a borda = pop-up "Você conseguiu prender!" (`Próximo campo` abre um campo mais difícil / `Sair`); ele pisar na borda = pop-up "Ele fugiu" (`Jogar de novo` / `Sair`; "Sair" leva à tela de resultado com Capturas, Campo, Bloqueios e Recompensa). Cabeçalho com "Como se joga" e confirmação ao sair no meio. Título "Hunt" nas duas línguas.
- **Pago**: `REDIL_BITS_PER_CAPTURE` Bits por captura, no máximo `REDIL_MAX_BITS` por sessão, pagos UMA vez (ao fugir ou ao sair com capturas; fechar o app com o pop-up de fuga aberto não perde as capturas). Nasce MUDO de efeitos; movimento reduzido tira o pulo e o quique.
- **Arte**: `huntTileArt(tile)` (`mente/huntTileArt.ts`, pasta `assets/soulmon/minigames/hunt/`, ver `ls`); sem o arquivo do tile, `RedilGame` desenha o placeholder em SVG.
- **Dono**: `src/components/mente/RedilGame.tsx` + `src/utils/mente/redil.ts`. **Régua**: `mente/redil.render.test.tsx`.

**Sonho em tela cheia (S47/S48; REGISTRO D-07; PRs #1530, #1582, #1585, #1683)**
- **Chega por**: o efeito do pesadelo no `App` (mesmo portão `nightmareGateOpen`, primeiro acordar do dia, na Home). Em vez do ciclo "1 sonho bom a cada 6 pesadelos" (⚰️ como regra de sorteio; `hasPendingGoodDream` ainda drena saves antigos), a noite é decidida UMA vez por semente: `recordedOutcome`/`recordOutcome` gravam, `sleepOutcome(outcomeSeed(...), goalFraction(...))` decide (quanto mais da meta de ontem cumprida, maior a chance de sonho; limitada entre `DREAM_MIN` e `DREAM_MAX`). Resultado `'dream'` = `setDreamSceneNow(true)`; `'nightmare'` = o pesadelo de sempre (`NightmareBattleHost`).
- **Aparece quando**: `interstitial === 'nightmare' && !goodDreamNow` e `dreamSceneNow`; é a MESMA vaga do pesadelo (um contrato, um `skip` na falha). **Desde 20/12/2026 a entrada tem DOIS passos:** primeiro o aviso `DreamInvite` ("Seu Soulmon está sonhando" · "Entrar no sonho" / "Agora não"), depois a `DreamScene` (`dreamEntered`). "Agora não", Esc e o voltar do Android chamam `deferDream`: nada é gasto (o item já está creditado na coleta, a Honra e a marca de cena vista só saem ao terminar), o sonho some desta abertura do app e volta na próxima abertura do mesmo dia (o mesmo ponto do pesadelo). O sonho avulso (noite sem convite do Pesadelo) usa o mesmo caminho, sem Honra.
- **O que se vê/faz**: `DreamScene` (tela cheia, `zIndex` 210): o cenário panorâmico (`dreamSceneArt(seed, dream?.id)`, escolhido pela semente da noite via `dreamSceneSeed`) desliza enquanto o Soulmon anda; ele para junto do item do sonho da noite (`dreamOfNight`); título fixo "Um bom sonho", cartão com o nome e `+N de Honra` (`GOOD_DREAM_HONOR`), botão **Pegar**. Pegar = flash branco só na saída e fade até a Home; `onClaim` (`claimGoodDreamNow`) paga a Honra uma vez (idempotente: noite já lutada não paga). O × e o Esc fazem o mesmo caminho. Música = a de dormir (`entrarNaSuperficie('dormir')`). Movimento reduzido: sem deslize e sem flash, fade curto.
- O item achado = o que o antigo modal entregava: a cena do sonho (com "Nova na sua coleção" se for inédita) e a decoração gêmea (`dreamTwin`, já creditada) com o "Equipar" na tela de recompensa.
- **Dono**: `src/components/DreamScene.tsx`, `utils/sleepOutcome.ts`, `utils/dreamScene.ts`. **Régua**: `DreamScene.render.test.tsx`. Spec: `docs/design/SONHOS-TELA-CHEIA.md`.

**Modal "Hoje" (`DayGoalsModal`, §4.17a) — o que mudou (REGISTRO §474; PRs #1573, #1606, #1627, D-39, D-40)**
- **Título e texto**: com `fuse` (modo "Hoje") o título é "Meu compromisso de hoje" (era "Hoje"); a frase-guia sob o título só aparece fora desse modo.
- **Sapo e grilo** (`MarkKind` = `'frog' | 'cricket'`, `utils/dayMarks.ts`; a chave que cada um paga na Oficina é `MARK_KEY`): uma bandeja fixa no topo (`DayMarksTray`) com os dois ícones; segurar/tocar o ícone e tocar numa linha, ou ARRASTAR (`useMarkDrag`) até a linha, marca o item; tocar no ícone já posto o remove. Só entra o que já está marcado e é tarefa do save ou hábito diário (`eligible`/`markable`); desmarcar a linha tira o ícone. Na lista da Home (`DailyRituals`, prop `dayPlan.marks`) o ícone aparece na linha do item. Confirmar entrega `marks` ao 3º argumento de `onConfirm`.
- **Tutorial do gesto**: na 1ª vez, `GestureCoach` mostra o sapo arrastando até a tarefa mais difícil; só um soltar VÁLIDO ou "Pular" o encerra e grava a flag (`COACH_SAPO_GRILO`, em `grants`).
- **Hábito com oferta reduzida (bufado)**: sai a antiga seção com botão "só 5 minutos?"; a linha do hábito fica em negrito dourado ("· bônus de 5 min"), separada por um traço e sob o texto "Você está com dificuldade de cumprir estas tarefas. Elas receberam um buff, espero que ajude."; marcar a linha e confirmar É aceitar (`onTinyHabit` registra a tarefa bônus do dia; várias bufadas valem todas).
- **Sugestões e confirmar**: `onAcceptSuggestions` pode ser assíncrono; "Confirmar" espera os ids criados. Régua: `DayGoalsModal.render.test.tsx`, `DayGoalsModal.marks.render.test.tsx`, `DayGoalsModal.demoSuggestions.render.test.tsx`.
- **Botão da lista de Hoje**: na 1ª abertura do dia (Soulmon dormindo, `dayWakePending`) o convite vira **"Começar o dia"** (`dayPlan.startDay`) e `onInvite` acorda o Soulmon (`handleSleep`, o mesmo gesto do "Acordar") antes de abrir o modal; nos demais momentos segue "Comprometer-se com o dia".
- **Stroll na lista da Home**: o Passeio escolhido no NPC vira uma linha derivada ("Passeio · <título>", `strollHomeTask`, id com prefixo `STROLL_TASK_PREFIX`, só concluir: nunca entra no save, não se edita nem se exclui, não pesa na meta do dia); tocar nela chama `concluirPasseio`, o MESMO caminho do "Concluir" do NPC. Escondida no 1º dia (`primeiroDiaAtivo`).
- **Criar e editar hábito/tarefa (SPEC-v4, `docs/design/habitos/SPEC-v4.md`)**: `CreateModal` (e o `TaskEditModal`/`EditModal` sobre ele), `CatalogBrowserModal` e o convite de nível `CatalogLevelInviteModal` passam a pop-up CENTRAL (`placement="center"`, título dentro, sem fechar no fundo); ⚠️ o §4.5 e a menção a "bottom" em outros trechos descrevem o formato anterior. Na edição só UMA caixa fica aberta por vez (o passo do nível ou o "Excluir?"; `caixaAberta`): "Excluir tarefa/hábito" vira uma confirmação no próprio pop-up com "Excluir" e "Manter" de peso igual; com o passo aberto, "Salvar" fica `aria-disabled` e o motivo ("Salve ou cancele o passo para continuar.") recebe o foco.
- **Convite do fim de semana (`weekendInvite`, 06/12/2026, `utils/weekendInvite.ts`)**: UMA vez na vida, no 1º sábado, na Home depois do onboarding e do tutorial, fora da demo (`shouldShowWeekendInvite`; "visto" gravado ao MOSTRAR em `grants` como `WEEKEND_INVITE_GRANT`). `WeekendInviteModal` (pop-up central, sem X e sem Esc, voltar do Android = "Agora não"): pergunta, chips de sugestão de tarefa e dois botões empilhados de mesmo tamanho ("Criar tarefas" / "Agora não"). Aceitar abre o `CreateModal` em tarefa com sábado e domingo marcados (`WEEKEND_DAYS`, `presetWeekDays`/`presetName`); salvar uma abre o mesmo modal em `mode="more"` ("Criar outra?").

**Dia atípico (`DiaAtipicoModal`; SPEC-v5 §4; PRs #1599, #1606, #1646)**
- **Chega por**: intersticial `diaAtipico`. **Aparece quando** (`atipicoElegivel` no `App`): fora da demo, na Home, sem intro, "Agora não" ainda não dado nesta abertura, e `deveOferecerDiaAtipico` aceita: nada marcado no dia (`nadaMarcadoHoje`), sem resposta no dia, menos de `DIA_ATIPICO_POR_SEMANA` usos na semana (seg-dom), com janela de sono definida e a partir de `DIA_ATIPICO_ANTECEDENCIA_MIN` antes do início dela (a janela precisa começar depois do meio-dia).
- **O que se vê/faz**: pop-up central. 1) "Foi um dia atípico?" com **Sim** e **Não** de mesmo peso e "Agora não"; 2) "Como você se sente com o dia de hoje?" com a escala de 3 níveis (`radiogroup`: nada, mais ou menos, muito satisfeito) e "Responder"; 3) uma frase de acolhimento + "OK"; quando a proteção do mês é poupada, uma linha diz que ela não será gasta. Sem veredito sobre o dia. "Agora não", Esc e voltar adiam sem gastar o uso (`fecharAtipico`).
- **Grava**: `registrarDiaAtipico` na lista `diaAtipico` do save (a virada em `dailyReset.ts` lê dela; espelho no servidor `functions/api/_diaAtipico.js`). Configurações › "Seu ritmo" mostra quantos usos restam na semana (`diaAtipicoRestam`); o push de deitar leva o texto do dia atípico quando `diaAtipicoDisponivel`.
- **Dono**: `src/components/DiaAtipicoModal.tsx`, `utils/diaAtipico.ts`. **Régua**: `DiaAtipicoModal.render.test.tsx`, `diaAtipico.parity.test.js`.

**Códigos: indicação e criador (REGISTRO D-72 e D-102; PRs #1656, #1709)**
- **Onboarding**: depois dos Termos, SÓ para quem entrou com e-mail (`authEmail`; sem e-mail segue direto), um passo "Tem um código?" (`CODIGO_STEP`, id `-17`, fora da telemetria e do rascunho do portão): "Tenho" abre o campo e "Inserir código" (`usarIndicacao`); "Não tenho" e "Seguir sem código" seguem para `depoisDoAceite`. O mesmo campo aceita o código de amigo, o promocional SOULMON e, desde D-102, o código de criador (`SOULMON-<CANAL>`, 30 usos, um por pessoa): o `ConfirmDialog` "Código aceito" diz o prêmio (Rookie por conta da casa para o criador; Glitchtama na caixa de cartas para o SOULMON). Recusas viram frase no campo (já usou um código, esgotado, já tem o Rookie, expirado, mesma rede, não vale para você, muitas tentativas da rede).
- **`IndicacaoCodigo`** (`components/IndicacaoCodigo.tsx`): bloco "Indique um amigo" com o código do jogador, botão de copiar e de compartilhar (mensagem de convite com a arte do site; sem o Web Share cai para copiar a mensagem) e a linha de progresso ("100 Bits por amigo ... n/m para um Golden Glitchtama"). Aparece na aba Amigos da Biblioteca (`LibraryPage`, `tab === 'friends'`) e no topo da `AccountSection` (só com sessão). Falha ao carregar mostra uma linha de erro, não some em silêncio. Dono: `getIndicacao`/`usarIndicacao` em `utils/community.ts`; servidor `functions/api/_indicacao.js`.

**Passeios (Strolls; REGISTRO D-85, D-86; PRs #1636, #1665, #1715)**
- **`StrollScene`**: o título da cena passou de "Da aventura de ontem" para "Passeio"/"Stroll" (`tx`). Resto igual (cenário, "Espera… tem alguma coisa ali.", "Olhar", descoberta, "Continuar"/"Voltar para casa").
- **`StrollNowScene`**: a mesma cena, rodada NA HORA do "Concluir" (`applyStrollNow`); fechar leva à Home.
- **`StrollQuestLine`/`strollEntries`**: a linha "Passeio · <título>" do menu de Missões ("Feito" conclui pelo mesmo caminho; sem passeio escolhido diz "Faça um passeio" e aponta ao NPC).
- **`StrollFind`**: rótulos "Missão", "Destino" e "Novo" por `tx`.
- **Catálogo**: 10 Strolls aprovados em 08/12/2026 (`trv-c-floresta-6`, `trv-c-oceano-6`, `trv-c-deserto-6`, `trv-c-deserto-7`, `trv-c-picos-6`, `trv-c-pantano-6`, `trv-c-pantano-7`, `trv-c-cavernas-6`, `trv-c-gelo-6`, `trv-c-gelo-7`): cada região (menos a casa) oferece 6 ou 7 passeios de áreas distintas (régua `travessias.contract.test.ts`, que também fixa 45 propostas no total).

**Widgets (só o que a pessoa vê)**
- **Lista de widgets do Android** (`values/strings.xml`): "Soulmon" (transparente), "Cage" (V-Pet), "Companion", "Soulmon (pet only)" (D-99: só o bichinho, de 1x1 até a tela toda; cresce com o widget e o toque abre o jogo), "Soulmon: today" (a Home, abaixo) e os cinco antigos, ainda escondidos do seletor (`widgetFeatures="hide_from_picker"`).
- **"Soulmon: today"** (`SoulmonWidgetHomeProvider`, `soulmon_widget_home_info.xml`, 4x5 sugerido, redimensionável): o Soulmon e, abaixo, a lista; três abas, **List** (a lista de compras, `WidgetLista`: marcar risca e dá para desmarcar, sem ganho; "Editar" ou lista vazia abrem `soulmon://lista`), **To Do** (seções Tasks e Habits) e **Agenda** (compromissos de hoje, "Antes" apagados mas marcáveis e "Próximos"). O check quadrado só MARCA e entra numa fila (`WidgetEventQueue`); o ganho só vale quando a pessoa abre o jogo (`utils/widgetEvents.ts`), por isso o widget não promete ganho. Hábito com etapas diz para abrir o jogo. Agenda vazia ou encerrada mostra "Tap to plan the day"/"tomorrow" e o toque abre o Planejar o dia (`soulmon://planejar-dia`, `AgendaSheet`). Abaixo de `PET_MIN_HEIGHT_DP` de altura o bichinho sai e a lista ocupa o espaço (`WidgetHomeLayout`); lista vazia diz "Nothing left on today's list." e lista velha pede para abrir o jogo.
- **Falas** (`WidgetVoice`, `WidgetRenderer.say`): o widget fala as mesmas falas do jogo (fome, sujeira, tarefa pendente com o nome, dia fechado, padrão), pela personalidade do Soulmon quando o app as manda (`voice_json`), em PT ou EN pelo idioma do aparelho; sem cobrança pesada (régua `widgetSemCobranca.contract.test.ts`). ⚠️ O §5.1 dizia "só em inglês"; o código manda (as falas por idioma e o nome dos estágios em `widget_stage_*` — Awakened, Ascendant, Transcendent, Apotheosis, Zenith).
- **Fundos de evento** (D-94, `WidgetVpet.kt`): os fundos beta, early access, fundador e natal aparecem no V-Pet.
- **Relógio** (`WidgetRenderer.setClock`, `WidgetVpet.clock`): o V-Pet, o Companion e o "Soulmon: today" (quando mostra o bichinho) desenham a hora sobre o visor; sem o tamanho informado pelo launcher o relógio fica oculto.
- **Seletor de moldura** (`WidgetFramePicker`, D-55): no Mercado (`shopOnly`) lista só o que ainda dá para comprar (a recém-comprada fica até sair da aba, e vazio diz só "Tudo daqui já é seu.", sem linha de dica); usar e trocar ficam nas Configurações; na loja de desktop (`isDesktopStore`) some o preço e a dica de compra.
- **`CartaTutorialWidget`**: só trocou o texto alternativo para `tx`; mesma imagem na carta global do widget.

**Lápides deste lote (⚰️)**: `RestSetupModal` (e o intersticial `restSetup`) apagado em `c565b9571`; `IntroWelcomePill` ("Welcome"/"Bem-vindo" sobre a arte da intro) apagado em `611b8e7be` (30/11/2026, "uma única tela de loading"); o botão do besourinho de feedback da Home (`HomeFeedbackButton`) apagado em `fd8d8716e` (29/11/2026); no lugar dele há o item "Reportar bug"/"Report a bug" de Ajuda (`BugReportRow`); a antiga seção "só 5 minutos?" do `DayGoalsModal` (ver acima). `TelaDoMes` (`loading/TelaDoMes.tsx`) apagada em `611b8e7be`.

## Delta de 29/12/2026 (`c8c639d01..8aba8c290`)

Só o que foi lido no código em 29/12/2026. Onde este bloco discordar do corpo, vale este bloco. Não relidos neste delta: as condições de aparição do aviso e da reabertura do sonho, da lista de compras, do save recusado na nuvem e da luta simulada (não transcritas), e o restante do corpo do documento.

| Superfície | O que é | Dono |
|---|---|---|
| Aviso do sonho | "Entrar no sonho" abre a cena; "Agora não", Esc e voltar adiam sem gastar (vaga `nightmare` da fila) | `components/DreamInvite.tsx`, `DreamScene` |
| Reabrir sonho | Laboratório › Perfil › Arquivo: tocar num sonho salvo mostra só o panorama, sem prêmio | `components/DreamSceneViewer.tsx` |
| Retrospectiva do mês | conta o mês anterior, com card em imagem para compartilhar. Aparece na Home, fora da fila central, com onboarding feito, sem demo nem abertura na tela: dias 1 a 7 (8 se o dia 7 é segunda), só com hábito ou tarefa feita no mês, uma vez por mês (`lastMonthlyRetro`); a semanal tem a frente (pendente, ou fechada na própria segunda, a mensal espera) | `components/MonthlyRetroModal.tsx`, `utils/monthlyRetro.ts` |
| Hábito subiu de nível | tela cheia (`habitLevelUp`), nasce de aceitar `catalogLevelInvite` | `components/HabitLevelUpCelebration.tsx` |
| Colheita do Grove | convite da Lilia (`groveColheita`), com "Colher" / "Agora não"; "Colher" chama `requestGoToBuilding('hall.grove')` | `components/GroveColheitaConviteModal.tsx` |
| Vesca ensina | trocar de forma (`formaCoach`) e usar a primeira poção (`pocaoCoach`) | `components/coach/VescaCoach.tsx` |
| Lista de compras | abre por `setListaOpen` (Agenda e atalho do widget `WIDGET_LIST_URL`) | `components/ListaSheet.tsx` |
| Save recusado na nuvem | oferece restaurar a nuvem | `components/CloudRegressionPrompt.tsx` |
| Luta simulada ("Try") | sem prêmio e sem escrita no save; única saída "End simulation" | `components/SimulationFight.tsx` |
| Comandos pelo chat | reconhecedor local, antes de qualquer IA: aparência, tema, idioma, som, música, tela anos 90, jogos, lugares (áreas do mapa) e telas | `utils/chatCommands.ts`, `utils/chatLook.ts` |
| Servidores | Soul Flame e Cotton Candy; só visual, derivado da skin da Home equipada (só a Rosa vira Cotton Candy). Escolhe-se no carrossel de skins de Configurações › Editar Home (`SkinCarousel` em `EditHomeScreen`; a Rosa é grátis para todos) ou pelo chat. O `SkinCoach` ensina isso uma vez, na Home, depois do dia do onboarding, a quem não está com a Rosa e sem outro tutorial na mesma abertura (`shouldStartSkinCoach`) | `servidores/index.ts`, `components/perfil/SkinCarousel.tsx`, `utils/homeCoach.ts` |

Morreram no período: ⚰️ `components/GamePopups.tsx`, ⚰️ `components/MorningDream.tsx`, ⚰️ `components/mercado/GuildOwnedShelf.tsx`.
