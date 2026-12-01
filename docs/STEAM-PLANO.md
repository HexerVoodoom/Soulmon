# Plano da versão Steam (lançamento de janeiro/2027)

Redigido em 29/11/2026 (branch `feat/steam-poc`). Complementa, sem repetir,
`docs/PLANO-DESKTOP-STEAM.md` (arquitetura e dinheiro entre lojas),
`desktop/STEAM.md` (SteamPipe/VDF) e `docs/VINCULO-STEAM-PLAY.md` (login).
**Nada foi criado, pago, aceito nem publicado.**

## 0. Decisões do dono (29/11/2026)

1. **Lançamento Steam em 12/01/2027**; em 01/01 a campanha aponta para a lista de desejos.
2. **App pago:** quem compra na Steam recebe o desbloqueio completo. Preço ainda a definir.
3. **App em janela + pet opcional** na barra de tarefas.

O que as decisões 2 e 3 acrescentam, até 18/12:
- cliente `steamworks.js`: pedir o *session ticket* e enviar ao servidor
  (`verifySteamOwnership` já existe); Family Sharing não herda o desbloqueio;
- segredos `STEAM_APP_ID` e `STEAM_PUBLISHER_KEY` no Cloudflare (**dono**);
- esconder as outras compras (créditos, assinatura, apoio) na versão Steam;
- corrigir o preload do overlay (§2, achado 1) e criar o liga/desliga do pet.

## 1. Decisão técnica: continuar no Electron

| Critério | **Electron (recomendado)** | Tauri 2 | Neutralino / PWA empacotada (MSIX) |
|---|---|---|---|
| Estado no repo | pronto: overlay, testes, CI, `dist:steam`, políticas de navegação | zero; exige Rust e reescrever `main.js` e as pontes | zero |
| Tamanho | 277 MB desempacotado (medido) | dezenas de MB ou menos (não medido) | pequeno (não medido) |
| Motor | Chromium fixo, igual para todos | WebView2 do Windows | navegador do sistema |
| Login Google/Firebase | não funciona na janela embutida; precisa de OAuth pelo navegador do sistema (loopback) | mesmo problema | MSIX não serve à Steam |
| Pagamentos Steam | servidor já tem MicroTxn e posse; falta o cliente | idem, via crate `steamworks` | sem SDK |
| Auto-update | SteamPipe (updater próprio já desligado no build Steam) | SteamPipe | não se aplica |
| Conquistas e cloud | `steamworks.js` (Node) | `steamworks-rs` | inviável |
| Overlay (Shift+Tab) | funciona com `steamworks.js` + flags de GPU; pode dar artefato visual, e conflita com janela transparente [não testado aqui] | WebView2 desenha em outro processo: precisa de plugin de comunidade | inviável |

**Por quê:** o que falta para a Steam é igual nos dois (SDK, login, loja). Trocar
de casca em 5 semanas só acrescenta trabalho. Rever se o tamanho virar
reclamação.

Recomendações ligadas à casca:
- **Cloud save:** não usar Steam Cloud. O save já sincroniza pelo nosso servidor.
- **Conquistas e overlay:** ficam para depois do lançamento. Não são exigidos.
- **Conteúdo remoto:** a janela carrega a produção, como o APK. Correção de web
  chega à Steam sem novo build. Custo: precisa de internet (há tela de aviso), e
  todo push na `main` atinge também quem joga na Steam.

## 2. Prova de conceito (feita)

Modo app em `desktop/`: abre o app completo numa janela, sem overlay. O padrão
(overlay) e o `dist:steam` não mudaram; web e Android não foram tocados.

```powershell
cd desktop
npm run dist:steam-app
```

Saída: `desktop/release/win-unpacked/Soulmon.exe`. Em desenvolvimento:
`$env:SOULMON_DESKTOP_MODE='app'; npm run dev`.

Evidência em 29/11/2026, Windows 10 x64:
- `tsc -p desktop/tsconfig.json` EXIT 0.
- `vitest run desktop/renderer src/deploy/appUrl.contract.test.ts`: 13 arquivos,
  177 passaram, 1 pulado.
- `dist:steam-app` EXIT 0, 277 MB, não assinado.
- `.exe` aberto: carregou a produção, desenhou a splash e a escolha de idioma
  (464×821, service worker ativo).

**Não testado:** login, jogo completo, tela de sem conexão, mouse/teclado em
janela larga (o app é vertical), Steam real.

### Achados

1. **Defeito anterior à PoC:** a ponte de login do overlay nunca carrega no app
   real. Log: `Unable to load preload script … auth-preload.js` /
   `module not found: ./jwtExp.js` (preload em sandbox não faz `require` de
   arquivo local; o teste passa porque simula o `require`). Não afeta o login
   dentro da janela do modo app; quebra a sincronização autenticada do overlay.
   Corrigido em 29/11 (função movida para o preload; falta rodar no app real).
2. **Login com Google no desktop (por leitura do código, não executado):**
   `setWindowOpenHandler` nega o popup e a política de navegação barra o
   redirecionamento. Só e-mail e senha devem funcionar.
3. **Compras:** nenhuma tela sabe que está na Steam. Antes de publicar é preciso
   esconder todo preço, assinatura, crédito, apoio e link de pagamento.

## 3. Datas e regras da Valve

| Regra | Valor | Fonte (consulta 29/11/2026) |
|---|---|---|
| Taxa por app | US$ 100, recuperável após US$ 1.000 de receita | [Steam Direct](https://partner.steamgames.com/steamdirect) |
| Espera entre pagar a taxa e lançar | **30 dias** | [Onboarding](https://partner.steamgames.com/doc/gettingstarted/onboarding) |
| Página "Em breve" no ar | **mínimo 2 semanas** | [Release](https://partner.steamgames.com/doc/store/releasing) |
| Enviar a página para revisão | ≥7 dias úteis antes de querê-la no ar | [Coming Soon](https://partner.steamgames.com/doc/store/coming_soon) |
| Revisão do build | enviar com folga; "3 a 5 dias úteis" é a referência usual, **não confirmada** nesta consulta | [Review](https://partner.steamgames.com/doc/store/review_process) |
| Winter Sale 2026 | 17/12/2026 a 04/01/2027 | [evento](https://partner.steamgames.com/doc/marketing/upcoming_events/2026_winter_sale) |
| Equipe reduzida da Valve no fim do ano | **não confirmado** em fonte oficial; contar com demora | — |
| IA | declarar conteúdo de IA que o jogador vê; para IA ao vivo, descrever as proteções; há botão de denúncia no overlay | [Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey); [PC Gamer, jan/2026](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/) |
| Alemanha | sem classificação (sai do Content Survey), o jogo fica oculto | [Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) |
| Compras dentro do app | só pela Steam Wallet; sem link para pagar fora | [Microtransactions](https://partner.steamgames.com/doc/features/microtransactions) |
| Honrar compra feita em outra loja | **confirmar** no acordo antes de depender disso | — |
| Imposto | pessoa no Brasil: W-8BEN com CPF; retenção de 30% nas vendas dos EUA (**confirmar** no cadastro) | [Tax FAQ](https://partner.steamgames.com/doc/finance/taxfaq) |

### O 1º de janeiro

Pagando a taxa em 29/11, o primeiro dia possível é 29/12, desde que cadastro,
página e build passem de primeira, no fim do ano. Cada dia de atraso no
pagamento empurra um dia; pagando depois de 02/12, 01/01 fica impossível.
**Decidido:** em 01/01 a campanha aponta para a **lista de desejos** na
Steam, e o lançamento na Steam sai em **terça, 12/01/2027**, depois da Winter
Sale. A taxa precisa ser paga até 13/12 (ideal: já).

## 4. Checklist com prazos (alvo 12/01/2027)

| Até | Quem | O quê |
|---|---|---|
| 02/12 | **dono** | criar conta Steamworks, aceitar acordo, dados fiscais (CPF), banco (SWIFT), identidade, pagar US$ 100, reservar App ID |
| 02/12 | **dono** | definir preço e nome de publisher |
| 08/12 | campanha | capsules e screenshots (abaixo) |
| 08/12 | agente + dono | textos EN/PT, requisitos, link de privacidade, e-mail de suporte, Content Survey (inclui IA) |
| 10/12 | **dono** | enviar a página para revisão |
| 22/12 | página | "Em breve" no ar (limite técnico: 28/12) |
| 18/12 | agente | modo app como padrão da Steam; esconder compras; login Google ou ocultar o botão; ícone, `author`, versão |
| 22/12 | agente + dono | `.vdf` com App ID/Depot; `steamcmd` com login do dono |
| 28/12 | **dono** | enviar o build para revisão (folga para uma reprovação) |
| 12/01 | **dono** | apertar "Release" |

### Assets da loja

| Asset | Tamanho |
|---|---|
| Header capsule | 920×430 |
| Small capsule | 462×174 |
| Main capsule | 1232×706 |
| Vertical capsule | 748×896 |
| Library capsule | 600×900 |
| Library hero (sem texto) | 3840×1240 |
| Library logo (transparente) | 1280×720 |
| Screenshots | 5 ou mais, 1920×1080 |
| Ícones | conforme o painel |
| Trailer | recomendado; 1920×1080 MP4 |

Capsules só com arte e nome do jogo (sem desconto, prêmio ou chamada). Confirmar
os tamanhos em [Graphical Assets](https://partner.steamgames.com/doc/store/assets)
antes de produzir. A tabela de `desktop/STEAM.md` é a antiga. O app é vertical:
screenshots 16:9 precisam de composição (janela sobre cenário do próprio jogo).

### Textos (rascunho)

**EN, curto:** Turn your habits into a living creature. Soulmon is a habit
companion: complete real tasks, care for your Soulmon and watch it evolve into a
form that is yours alone.

**PT, curto:** Transforme seus hábitos numa criatura viva. Soulmon é um
companheiro de hábitos: cumpra tarefas reais, cuide do seu Soulmon e veja-o
evoluir para uma forma só sua.

**EN, longo:** Your Soulmon is born from you and grows with you. Add the habits
and tasks that matter, feed and care for your companion, and unlock new
evolutions as you show up for yourself. Focus sessions, mini games and friends
included. Internet connection and a free account required. Art and creature
conversations use AI.

**PT, longo:** Seu Soulmon nasce de você e cresce com você. Cadastre os hábitos
e tarefas que importam, alimente e cuide do companheiro e libere novas evoluções
conforme você cuida de si. Com sessões de foco, minijogos e amigos. Requer
internet e conta gratuita. A arte e as conversas das criaturas usam IA.

Passar pela régua de narrativa e pelo revisor antes de publicar. Sem promessa de
saúde.

### Classificação etária e IA (respostas a preparar)

- O onboarding exige 18+. Declarar de forma coerente na página.
- IA pré-gerada: arte, som. IA ao vivo: sprites por jogador e chat. Descrever
  filtros existentes e um caminho de denúncia; auditar antes de declarar.
- Listar qualquer sorteio que se compre com dinheiro ou moeda comprável (Brasil,
  Lei 15.211/2025, e regras regionais) [não auditado].

## 5. Riscos e bloqueios

| | Item | Saída |
|---|---|---|
| 🔴 | Conta/taxa não paga: nada anda | dono, já |
| 🔴 | 01/01 quase inviável | lista de desejos em 01/01, lançamento 12/01 |
| 🔴 | Compras fora da Steam visíveis: reprovação | na versão Steam, só o preço da própria loja |
| 🔴 | Contradição aberta: MicroTxn × resgate de chave (`PLANO-DESKTOP-STEAM.md` §5d) | v1 vende só o app (posse); MicroTxn fica fora |
| 🟠 | Valve pode ver "site embrulhado" ou app mobile com pouca adaptação | janela redimensionável decente, ícone, offline; considerar o overlay como diferencial |
| 🟠 | Login Google não funciona no desktop | v1: e-mail e senha, botão oculto. Quem criou conta com Google precisa definir senha: **testar** se cai no mesmo save |
| 🟠 | Declaração de IA ao vivo sem moderação/denúncia suficiente | auditar `functions/api` antes do Content Survey |
| 🟠 | Custo de IA por jogador novo (saldo de sprites baixo) | o preço precisa cobrir; definir teto antes de abrir |
| 🟠 | Push na `main` vai direto aos jogadores | branch de versão, como já decidido |
| 🔴 | Preload do overlay quebrado | o pet opcional vai na v1: corrigir antes |
| 🟠 | Posse não verificada no cliente: sem isso quem paga não recebe | integrar `steamworks.js` e testar com App ID real |
| 🟡 | `electron` 33 já antigo | atualizar após o lançamento |

## 6. M1: passeio e moldura (29/11)

Decisões do dono: botão "Passear" na área do Soulmon ou arrastar o Soulmon para
fora do app; clique no pet abre balão com "Enviar para casa" e "Abrir app"; só o
monitor principal, borda de baixo da área útil; moldura no estilo do widget, sem
borda do Windows, com barra própria.

Conferido no Electron real com uma página local de teste: janela 390×844, pet
sai, balão, fechar com o pet fora só esconde, "Enviar para casa" traz de volta.

Não conferido: o app web real (o botão e o arrastar só aparecem depois que o
`src/` for publicado), arrastar com mouse de verdade, tela baixa (zoom).

Falta: arte retrato da moldura e revisão da squad de design (a atual é CSS),
esconder compras na Steam, lembrar o passeio entre aberturas.
