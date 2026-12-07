# Skins da Home (spec, 02/12/2026)

> **Dono:** P2 (Home e produtividade) · **Estado:** PROPOSTA para aprovação; nada implementado. O estado real é o código.
> **Fonte da arte:** `E:\Soulmon-assets\skins-home\` (10 pranchas + `folha-contato-skins-home.png`). As pranchas são mock completos, não peças: a P6 gera as peças abaixo.
> **Não cobre:** as peles `arte`/`minimal` dos modais (`utils/uiSkin.ts`), que são outra coisa e seguem como estão.

## 1. Conceito

Uma **skin da Home** é um conjunto de peças PINTADAS (fundo da página, moldura de topo e de base, medalhão, placa do nome, botões, painéis, barra de comando) mais uma paleta de tinta. A skin **pode reposicionar elementos** (decisão do dono, 07/12/2026, D-73b; REGISTRO §D73-SKIN-LAYOUT): mover medidores, trocar a arte da cena, mudar a forma de faixas e abas. Continua proibido esconder uma função, mudar a ordem lógica de leitura ou baixar um alvo de toque abaixo de 44 px. O layout de uma skin mora em `scripts/skins-home-layout/<id>.css`, que o gerador anexa ao CSS da skin, com toda regra sob `:root[data-home-skin="<id>"]`: a Padrão nunca muda.

A Home de hoje no tema escuro já é uma skin: a arte `home-*.webp` ligada por regras `[data-theme="dark"]` em `src/index.css`. Ela vira a skin **01 Cobre** (sem mudar um pixel). O tema claro continua marfim liso (`--sm2-home-marfim`) enquanto a skin ativa for a Cobre.

## 2. Registro e identidade (`src/utils/homeSkins.ts`, entra no bundle de entrada: só dados)

```ts
type HomeSkinId = 'rosa' | 'win98' | 'cobre' | 'vitral' | 'cristal-neon' | 'floresta' | 'pixel-retro' | 'origami' | 'pedra-runica' | 'aquario' | 'noite-estrelada' | 'minimal';
interface HomeSkin { id; ordem: number; namePt; nameEn; obtencao: { tipo: 'gratis' } | { tipo: 'dias'; dias: number } | { tipo: 'evento'; evento: string } | { tipo: 'assinante' }; }
```

Só metadados (sem URL de imagem) ficam na entrada. A lista de ids é a fonte única; `parseHomeSkin(x)` devolve `'rosa'` para qualquer valor desconhecido (fallback).

## 3. Obtenção (tabela decidida pelo dono, 02/12/2026)

| Skin | Obtenção | Chave no código |
|---|---|---|
| Rosa (clara) | grátis desde o início; é a skin PADRÃO e o fallback | n/a |
| Cobre | conquista "Árvore 66 dias" | `habit-66` |
| Pedra rúnica | conquista "Dez descidas da Fenda" | `dungeon-10` |
| Cristal neon | conquista "Campeão do torneio" | `tournament-champion` |
| Win98 | conquista "Primeiro dia completo" | `perfect-day` |
| Vitral, Noite estrelada | assinatura de 12 meses | `soulmon_member_12m` |
| Minimal | loja da Panora, aba Skins: 300 Bits | compra |
| Floresta, Aquário, Pixel retro | loja da Panora, aba Skins: 900 Bits cada | compra |
| Origami | loja da Panora, aba Skins: 1500 Bits | compra |

Posse: `ownedHomeSkins?: string[]` no save (ausente = só as grátis). Conquista: ao desbloquear o id (`unlockedAchievements`, `utils/achievements.ts`), a skin entra em `ownedHomeSkins` (idempotente, ids estáveis; vale também retroativo para quem já tem a conquista). Compra: item da loja (aba Skins) que grava o id em `ownedHomeSkins`, pelo mesmo caminho de compra dos cenários (preço em Bits, decidido pelo dono, 02/12/2026). Assinatura: SÓ o plano de 12 meses (`soulmon_member_12m`) libera Vitral e Noite estrelada; 1 e 6 meses NÃO; `useSubscriptionStatus()` + SKU do plano (`utils/subscription.ts`); valem **enquanto a assinatura de 12 meses estiver ativa**. Expirou: a skin ativa volta para a skin padrão, ou para a Cobre só se o jogador já a tiver (padrão = Rosa); nada é apagado, e ao reassinar a skin volta a poder ser usada.

## 4. Persistência e fallback

- Save: `homeSkin?: string` (id ativo), no mesmo lugar de `equippedFrame`. Cache local `soulmon-home-skin` só para aplicar antes do React montar (sem flash), como o `data-ui`.
- `data-home-skin="<id>"` no `<html>`; ausente ou inválido = Cobre.
- Fallback em cadeia: skin inválida, não possuída, assinatura expirada ou **chunk que falhou ao carregar** => `rosa`. A `rosa` é a skin embutida (até chegar a arte dela, o visual atual da Home, já no CSS de entrada), então a Home nunca fica sem arte.
- Nunca bloquear a Home esperando a skin: a Home pinta com a Cobre/marfim e a skin entra quando o chunk chega (fade de 150 ms; `prefers-reduced-motion`: sem fade).

## 5. Carregamento sob demanda (JS de entrada §380)

- Cada skin é UM arquivo CSS próprio `src/skins/home/<id>.css`, importado com `import()` dinâmico por `carregarHomeSkin(id)` (cache por id, erro => fallback). O Vite emite o CSS e as imagens como chunks: **só a skin ativa baixa**; o seletor baixa só os `thumb.webp` (um por skin, ≤ 15 KB) e a skin em pré-visualização.
- O CSS da skin só declara variáveis e regras `html[data-home-skin="<id>"]`; nada de JS por skin.
- Orçamento: o contrato `src/deploy/orcamentoDeBytes.contract.test.ts` não pode crescer na entrada além de `homeSkins.ts` (≈1 KB). Teto por skin: **≤ 220 KB** de imagens (webp q75–80, `effort 6`) + CSS ≤ 6 KB.
- Pré-aquecer a skin ativa na 2ª visita via `<link rel=prefetch>` não é necessário: o cache do service worker já guarda os assets visitados.

## 6. Contrato de variáveis (como a skin pinta o app)

O CSS do app passa a ler variáveis com o valor de hoje como padrão, e a skin só as sobrescreve. Exemplo: `background: var(--hs-fundo, url('./assets/backgrounds/home-fundo.webp'))`. Lista:

`--hs-fundo`, `--hs-moldura-topo`, `--hs-moldura-base`, `--hs-medalhao`, `--hs-placa`, `--hs-btn-mapa`, `--hs-btn-carta`, `--hs-btn-missao`, `--hs-btn-missao-vazio`, `--hs-btn-mochila`, `--hs-btn-banho`, `--hs-btn-luz`, `--hs-btn-cuidado-vazio`, `--hs-btn-mais`, `--hs-painel-stats`, `--hs-cena-moldura`, `--hs-lista-painel`, `--hs-aba`, `--hs-barra-comando`, e a paleta `--hs-ink`, `--hs-muted`, `--hs-accent`, `--hs-line`, `--hs-surface`, `--hs-scrim` (véu atrás de texto sobre arte).

## 7. Lista de peças por skin (pedido à P6)

Pasta por skin: `skins-home/<id>/`. Tamanhos em px da peça pintada (2× da caixa em CSS, como as de hoje), webp com alfa salvo onde disser "opaco". Referência de tamanho: as peças atuais em `src/assets/backgrounds/home-*.webp`.

| # | Arquivo | Tamanho | Alfa | Observação |
|---|---|---|---|---|
| 1 | `fundo.webp` | 941×1672 | opaco | página inteira; o centro tem de ser calmo (texto passa por cima); ≤ 60 KB |
| 2 | `moldura-topo.webp` | 530×250 | alfa | só o topo; esmaece para transparente embaixo (o app aplica máscara) |
| 3 | `moldura-base.webp` | 530×200 | alfa | só a base; esmaece para transparente em cima |
| 4 | `medalhao.webp` | 116×116 | alfa | anel do avatar; furo central circular de 96 px |
| 5 | `placa.webp` | 300×60 | alfa | placa do nome, 3 partes (esquerda 60, centro esticável, direita 60) |
| 6 | `btn-mapa.webp`, `btn-carta.webp`, `btn-missao.webp`, `btn-missao-vazio.webp` | 62×62 (missão 60×62) | alfa | botões do topo; SEM ícone novo: o ícone do jogo fica por cima |
| 7 | `btn-mochila.webp`, `btn-banho.webp`, `btn-luz.webp`, `btn-cuidado-vazio.webp` | 78×68 | alfa | botões de cuidado; o vazio serve de estado "ligado" |
| 8 | `btn-mais.webp` | 66×66 | alfa | botão "+" |
| 9 | `painel-stats.webp` | 354×64 | alfa | placa dos medidores (coração, energia, fome); estica |
| 10 | `cena-moldura.webp` | 400×300 | alfa | moldura em volta da cena do Soulmon; 9-slice, corte de 48 px; interior transparente |
| 11 | `lista-painel.webp` | 128×128 | alfa | painel das listas (TAREFAS/HÁBITOS); 9-slice, corte de 32 px; interior translúcido |
| 12 | `aba.webp` | 120×32 | alfa | etiqueta TAREFAS/HÁBITOS; 3 partes (cantos de 24) |
| 13 | `barra-comando.webp` | 354×56 | alfa | barra do chat (">_ … microfone"); 3 partes, esquerda e direita de 28 |
| 14 | `thumb.webp` | 180×390 | opaco | prévia do seletor (a prancha reduzida); ≤ 15 KB |
| 15 | `paleta.json` | n/a | n/a | `ink`, `muted`, `accent`, `line`, `surface`, `scrim` em hex, com contraste medido (abaixo) |

Regras para a P6:
- **Pinta, não desenha função**: nenhuma peça leva texto, número, ícone de função, checkbox ou o ícone do botão. Só moldura, textura, cantos e brilho.
- **Mesmas caixas em todas as skins**: o app cola as peças em caixas fixas; se uma peça passar do tamanho, é cortada.
- Margens seguras: nada importante a menos de 16 px (2× 8) da borda da peça, que o app corta em telas estreitas (360 px).
- Alfa real nas peças com alfa (nunca chroma); bordas sem franja clara.
- **Minimal (10)**: peças quase vazias (linhas finas), mesmo contrato; `fundo.webp` pode ser liso.
- **Cobre (01)** já existe: reaproveitar `home-*.webp` e só criar 10–13 (cena-moldura, lista-painel, aba, barra-comando) e a paleta.

## 8. Acessibilidade e temas

- Contraste: `paleta.ink` sobre `surface`/`scrim` ≥ 4,5:1 e `muted` ≥ 4,5:1 (texto pequeno), `accent` ≥ 3:1 como componente; um teste por skin (`homeSkins.contrast.test.ts`) lê `paleta.json` e falha abaixo disso.
- A skin nunca é o único sinal de estado: botão ligado/desligado, concluído e "dia completo" continuam por texto/ícone, não só por cor da peça.
- Foco visível e alvo ≥ 44 px vêm do CSS do app, não da peça.
- **Tema claro/escuro (decidido pelo dono, 02/12/2026)**: a skin SOBREPÕE o tema; é a mesma nos dois (as regras escuras da Home valem com `[data-home-skin]`) e traz a própria paleta de tinta (`--hs-ink` etc., escopada à Home), então ela garante o contraste. O resto do app segue o tema escolhido.
- `prefers-reduced-motion`: nenhuma skin tem animação; o fade de entrada some.

## 9. Seletor e pré-visualização

- **Carrossel na tela Editar Home** (decisão do dono, 02/12/2026; feito pela P5, `SkinCarousel`), com a loja na aba Skins da Panora. Skin trancada mostra como obter.
- Pré-visualizar = aplicar SEM gravar, com "Usar"/"Cancelar".

## 10. PRs e divisão de trabalho (02/12/2026)

**Aplicação (P2, feito):** um CSS por skin gerado (`scripts/gerar-skins-home.mjs` → `src/skins/home/<id>.css`), carregado sob demanda (`utils/homeSkinCarga.ts`); o `index.css` lê `--hs-*` com o visual de hoje como padrão; ícone por skin com `--hs-icone-vis` (visível nas skins só-moldura, oculto na Cobre, cujo botão já traz o ícone). Ligar o interruptor `HOME_SKINS_ATIVAS` é da P5.

1. `utils/homeSkins.ts` (registro, `parseHomeSkin`, regras de posse), campos `homeSkin`/`ownedHomeSkins` no save + migração, cache local, `data-home-skin`, `carregarHomeSkin` com fallback. Sem UI, sem arte nova.
2. CSS do app passa a ler `--hs-*` (padrão = valor de hoje); a skin Cobre vira arquivo de skin; teste de paridade: Cobre = Home atual (captura byte a byte).
3. Seletor nos Ajustes + pré-visualização + selos de obtenção.
4. Uma PR por skin ou duas por vez: instala as peças da P6 + `paleta.json` + teste de contraste + captura 360 px da Home com a skin.
5. Obtenção: recompensas por dias/eventos e a trava de assinante (depois do #1468).

## 11. Decisões e perguntas

Decididas (dono, via mestre, 02/12/2026; reversíveis): tema claro conforme §8; obtenção conforme §3 (conquistas, assinatura de 12 meses, loja da Panora); expiração conforme §3; **skin padrão e fallback = Rosa** (até ela ter arte, vale o visual atual da Home); só o plano de 12 meses libera Vitral e Noite estrelada.

Abertas: nenhuma. Observação: a Cobre (conquista) usa a arte da Home atual, e o padrão Rosa só a substitui quando a arte da Rosa chegar (§7: peças da P6).

## 12. Refino semana que vem (02/12/2026)

**Estado:** as skins estão aplicadas no app (`#1504`, `#1507`) mas OCULTAS por decisão do dono (`HOME_SKINS_ATIVAS = false`, P5): nada muda para o jogador até o refino.

**Verificação "Home sem skin = antes" (feita em 02/12/2026):** build completo do app com o `index.css` atual contra build com o `index.css` de antes das skins, mesmo save semeado, sem `data-home-skin`, em claro e escuro, Edge headless a 360×800. Faixas da lista, botões de cuidado, stats, dock e fundo: 0 pixel diferente; só variam avatar e pet/Z, que são aleatórios a cada execução (~3%). Refazer após qualquer mudança no `index.css` da Home. Método: `npx vite build` (sem servidor) + Edge servindo o `dist` por CDP; flag forçada só local.

**Achados nas skins pagas a refinar (capturas em `E:\Soulmon-assets\capturas-p2\skin-vivo-*.png`; conferido ao vivo em Cobre, Rosa, Vitral, Floresta, Cristal neon e PC bege, não nas outras 13):**
1. Floresta e Cobre: os stats e os botões de cuidado encostam na borda inferior da moldura da cena (`cena-moldura`).
2. Floresta: o ">_" da barra de comando fica apagado entre as vinhas.
3. Floresta e Vitral: enfeites laterais do fundo sobrepõem a borda direita da lista.
4. Rosa: corte seco entre o cabeçalho rosa e a cena escura.

**Limites conhecidos:** o painel da lista só vale em `.sm2-ritual-list` / `.sm2-conta-card`; a aba pinta com tinta derivada da luminância da arte (`--hs-aba-ink`); o "+" é texto por cima do botão (`--hs-mais-cor`, oculto só na Cobre); posições vêm do app, a skin só pinta (ver §1). Conferir as 13 skins ainda não vistas no app vivo antes de ligar.
