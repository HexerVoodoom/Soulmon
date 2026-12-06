# Handoff: versão Steam (exe Electron)

**Objetivo:** Soulmon no PC como app Electron "modo app": moldura com o app web (phone 390x844, carrega o worker publicado) e o pet andando na barra de tarefas. Venda única na Steam (US$ 9,99 alvo, sem demo, compras escondidas): `product/steam/PRECO.md`.

**Onde mora:** `desktop/` (`electron/main.js`, `preload.js`, `auth-preload.js`, `frame.html`, `googleLogin.js`; overlay do pet em `renderer/src/`). Lado do app web: `src/utils/desktopPet.ts`, `src/components/CompanionHUD.tsx`, `src/components/DesktopSoundModal.tsx`, volumes em `src/utils/audioBus.ts`.

**Build:** `cd desktop && npm run dist:steam-app` (saída `release/win-unpacked/Soulmon.exe`). Worktree sem `desktop/node_modules`: junction para `D:\Soulmon\repo\desktop\node_modules`. Job pesado: lock `D:\locks\heavy`, sempre liberar. Depuração: `--remote-debugging-port=9333` e CDP.

**Estado (06/12/2026):**
- #1549 login Google não fica preso se `openExternal` falhar.
- #1556 pet por estágio (1x/1,25x/1,6x/2x/2,5x/3x; Mini 0,7x, Huge 1,4x), cartão ao clicar, modal de som (efeitos e música independentes). O exe só mostra isso depois do deploy do app web.
- #1562 chat "..." travado: hipótese (token Firebase pendurado), não reproduzida.
- Exe para testar o #1554: empacotar só depois dele na main.

**Pendências:** janela dupla Home+Mapa lado a lado (padrão) com botão de recolher; molduras de widget com arte (recolhida/expandida, com vão entre telas); versão só tarefas; login Google com conta real ponta a ponta; posse na Steam → conta completa (`steamworks.js`); custo de IA por jogador; auditoria de moderação; autor/versão/ícone do pacote; arte da cápsula P6; passos do Steamworks só do dono. Bugs vistos: caixa preta atrás do Soulmon no "I missed you!"; janela fixa 414x896.

**Regras:** nada publicado/pago/mergeado na Steam sem OK do dono; não aceitar termos nem criar contas pelo dono; PC só no turno da orquestradora; ícones da área de trabalho ficaram ocultos (dono: botão direito > Exibir > Mostrar ícones); worktree `E:\Soulmon-wt\steam-exe` (rmdir nas duas junctions de node_modules antes de `git worktree remove`).
