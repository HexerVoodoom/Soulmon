# SPEC D-110: vantagem por TIPO no combate

Etiqueta: plano. Decisões do DONO por modal em 09/12/2026. Implementação só depois do PR #1730 (PPT do D-109) entrar na `main`.

## 1. Regra

- Ciclo de tipos (o mesmo do PPT do D-109): **Harmonia > Benevolência > Poder > Harmonia**.
- Tipo do jogador = o caminho da forma (`power` / `harmony` / `benevolence`). **Rookie sem caminho = neutro**: nunca ganha nem perde bônus de tipo.
- Vantagem de tipo = **±1 golpe exibido**, a mesma régua da vantagem por elemento (`elementHits`, h0 = 10: a favor ×1,111, contra ×0,909).

## 2. Como junta com o elemento

- Tipo e elemento **somam em golpes**, com **teto de ±2**: `adv = clamp(elemento + tipo, -2, +2)`.
- Os dois a favor = 2 golpes a menos; um a favor e outro contra se anulam.
- O dano usa `elementHits(adv)` com o `adv` somado (a função já aceita qualquer número). Não entra no teto de 5% do `COMBAT_BONUS_CAP`: aquele teto é de atributo, este é de matchup, igual ao elemento hoje.

## 3. Onde aplica

| Modo | Tipo do jogador | Tipo do adversário |
|---|---|---|
| Duelo, Torneio, Treino, Guerra (PvP) | caminho da forma | caminho da forma do outro save |
| Arena, Rift/Masmorra, Pesadelo, Calabouço roguelike, Match3 (PvE) | caminho da forma | **sorteado com semente** da run por inimigo (determinístico: a mesma run dá o mesmo tipo) |

- O inimigo de PvE mostra o ícone do tipo (`EstagioIcone`/cor de `CAMINHO_COR`) junto do elemento.
- O sorteio é uniforme entre os 3 tipos, por `mulberry32` com a semente já usada na run.

## 4. Servidor

- O PvP é re-simulado no servidor (`functions/api/_combate.js`, `_duelLoad.js`): o espelho da regra entra lá, com `*.parity.test.js`.

## 5. Interface e texto

- O selo "Super eficiente / Pouco eficiente" passa a refletir o `adv` somado (sinal > 0 ou < 0).
- Uma frase de loading nova, voz coloquial, sem diminutivo, PT e EN (a escrever na implementação e conferir com a squad de narrativa).
- `tournamentTiers.ts` ("nada aqui dá vantagem") continua verdade para as FAIXAS; o comentário ganha a ressalva de que o tipo dá vantagem no combate.
- Guia (`GuideModal`) e glossário (`HelpModal`) explicam o ciclo.

## 6. Balanceamento

- PvP: soma zero entre caminhos (ciclo simétrico).
- PvE: o jogador ganha vantagem em 1/3 dos inimigos e perde em 1/3; esperado neutro, mas a variância por run sobe. Rodar as simulações de equilíbrio da Arena (`arena.v3.test.ts`, régua `CHEFE_DO_JOGO`), do Rift e do Match3 e manter as taxas atuais dentro da tolerância dos testes.
- Rookie neutro: os primeiros dias não mudam.

## 7. Testes previstos

1. `typeAdvantage`: ciclo completo (+1, −1, 0 para mesmo tipo e para sem caminho).
2. Soma com elemento e teto ±2.
3. Sorteio de tipo do inimigo PvE determinístico pela semente.
4. Paridade cliente × servidor do PvP.
5. Simulações de equilíbrio (Arena, Rift, Match3) dentro da tolerância.
6. Selo coerente com o `adv` somado.
