# Servidores (reskins completas da UI)

Pedido do dono, 13/12/2026. Um **servidor** é uma reskin completa e SÓ visual: modais, molduras, botões, balões, mapa, prédios, NPCs. Nada de regra, ponto ou progresso lê o servidor.

- **Soul Flame** (`soul-flame`): padrão, o visual de hoje.
- **Cotton Candy** (`cotton-candy`): o rosa da skin "Algodão-doce" da Home.

## Onde mora

| O quê | Onde |
|---|---|
| Registro único slot → arquivo por servidor | `src/servidores/registro.json` |
| Leitura em runtime (fallback Soul Flame) | `src/servidores/index.ts` (`servidorDaSkin`), `src/servidores/arteMapa.ts`; o registro é só de ferramenta e teste, não entra no app |
| Atributo global | `<html data-servidor="…">`, ligado no `App.tsx` |
| Inventário + validação + planilha | `node scripts/servidores.mjs` (regera) · `--check` (só confere; roda no teste `src/servidores/servidores.test.ts`) |
| Planilha para atualizar em massa | `docs/servidores/slots.csv` (abre no Excel/Sheets) |

A escolha **não tem campo novo no save**: o servidor deriva de `equippedHomeSkin` (Rosa → Cotton Candy). Sem migração, sem chave nova em `STORAGE_KEYS`.

## A planilha

Uma linha por slot: categoria, arquivo da Soul Flame, arquivo do Cotton Candy, status (`existe` / `css` = desenhado em CSS / `falta` / `QUEBRADO`), dimensões lidas do arquivo, corte 9/3-slice, estados, prompt de geração quando falta e onde o asset é referenciado (`arquivo:linha`).

Campos à mão (`cottonCandy`, `fatia`, `estados`, `prompt`) se editam no `registro.json` e sobrevivem à regeração. O resto vem do código.

## Próximos passos (PRs em sequência)

1. ✅ Registro, inventário, planilha, `data-servidor` (sem mudar visual).
2. Migrar as referências de molduras/botões/modais para tokens `--sv-*` lidos do registro (prints antes/depois idênticos na Soul Flame).
3. Cotton Candy fora da Home: tokens e assets rosa nos modais, molduras e botões; o que falta fica marcado na planilha.
4. Tela de escolha de servidor no lugar do carrossel de skin da Home.

## Tokens `--sv-*` (PR 2)

`node scripts/servidores-tokens.mjs` troca, em `src/index.css`, cada `url()` de moldura, botão e modal por `var(--sv-<slot>)` e escreve o bloco `sv:tokens` no fim do arquivo (`:root` = Soul Flame; as versões Cotton Candy ficam em `src/servidores/cotton-candy.css`; `html[data-servidor="cotton-candy"]` só quando o registro tem arquivo próprio). Idempotente; `--check` falha se o CSS divergir. Os guards de contrato leem o CSS por `src/servidores/lerCss.ts`, que devolve os tokens a `url()`. Prova de Soul Flame idêntica: o CSS expandido é igual ao anterior.

## Homologação local

`npm run homolog` builda, migra o D1 local e sobe o Worker em http://localhost:8788 com KV/D1 simulados em disco (`.wrangler/`). Nada vai ao Cloudflare; só o login usa o Firebase real. Segredos de IA/push ficam em `.dev.vars` (sem eles essas funções ficam desligadas). O build mexe em `dist/`: não commitar (`git checkout -- dist && git clean -fdq dist` ao terminar).

## Cotton Candy: rosa claro e delicado (dono, 27/12/2026)

- O pink forte fica para a E-girl; a Cotton Candy é pastel (rosa-bebê, pêssego, lavanda) com texto ameixa.
- **Peças** (molduras, botões, Files, ranking, barrinha): `node scripts/servidores-recolorir.mjs` recolore a arte Soul Flame atual, grava em `src/assets/servidores/cotton-candy/` e preenche `cottonCandy` no registro. Depois rode `servidores-tokens.mjs` e `servidores.mjs`. Rodar de novo não muda nada. São recolorações automáticas: arte própria pode substituir uma peça depois, mas tire a peça do script, senão ele a sobrescreve.
- **Cores**: `src/servidores/cotton-candy.css` (paleta + tokens da skin; só baixa quem a equipa, via `carregarServidor`; contraste AA travado em `cottonCandy.contraste.test.ts`). As folhas, os resultados de partida e os avisos que forçam tema escuro (no próprio quadro ou num pai, como o `data-theme="dark"` do `AreaView`) recebem a mesma paleta: ela é reaplicada na superfície, não no `data-theme`. Superfície nova de fundo liso que nasça escura entra na lista do primeiro seletor. Cenário de combate, arte de NPC e jogo com cena própria seguem escuros de propósito.
- **Home**: `src/skins/home/rosa.css` e `src/assets/skins-home/rosa/` foram clareados uma vez.
- **Mapa e áreas (9 fundos, prédios inclusos):** gerados de novo no Gemini a partir do original, com fundo claro (dono, 27/12/2026); mestres em `E:/Soulmon-assets/cotton-candy-mapa/`, com contraste, luz e saturação igualados entre si por `node scripts/servidores-mapas.mjs` (dono, 28/12/2026: estavam lavados). O script lê SEMPRE os mestres, só mexe em tom e dá os mesmos bytes ao rodar de novo. Ligação em `src/servidores/arteMapa.ts`: arquivo `cc-<nome do original>.webp`, MESMA medida e geometria, porque os alvos de toque são % da imagem. O prefixo `cc-` os deixa fora do pré-download essencial.
- **Ainda com a arte Soul Flame:** NPCs, ícones, chips, cenários, telas de abertura e carregamento.
