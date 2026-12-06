# S46 — Energia sobrando: números de hoje e 2 cenários (02–06/12/2026)

Só números e proposta. **Nenhum valor foi mudado.** Decisão é do dono (modal pela orquestradora).
Fontes: `src/utils/hunger.ts`, `src/utils/petNeeds.ts`, `src/utils/funTickets.ts`, `src/utils/duelInvites.ts`, `src/utils/dungeonIdle.ts`, `src/utils/restWindow.ts`, `src/types/progression.ts`.

## 1. Quanto o jogador enche por dia, hoje

Regeneração: 1 unidade a cada `ENERGY_REGEN_MINUTES` = **80 min** a 100% (fome ≥ 60 = "bem alimentado"). Dormindo × `SLEEP_ENERGY_REGEN_BONUS` = **1,5**. Faminto = 0%.

| Situação (comida sempre cheia) | Energia/dia |
|---|---|
| 24 h acordado | 24 × 60 / 80 = **18** |
| 16 h acordado + 8 h dormindo (dia típico) | 12 + 9 = **21** |
| mesmo dia + manhã na janela de descanso (`NIGHT_ENERGY_BONUS` = 1) | **22** |
| buff do clã (+10%) / prato do Restaurante | ainda mais (não somado acima) |

- Manter a fome ≥ 60 custa ~3,4 comidas/dia (`HUNGER_PER_FOOD` 50; fome cai 100→0 em 14 h = 7,1/h): sai de concluir atividades, não é gargalo.
- **Teto da barra** = requisito do estágio × 2 (`ENERGY_HEADROOM`): rookie 8, champion 10, ultimate 10, mega 12, ultra 12. Vazia→cheia leva 10,7 h (teto 8) a 16 h (teto 12). Energia que chega ao teto **é desperdiçada**: com 21/dia e teto 8–12, quem abre o app 2 vezes por dia deixa energia sobrar. É a origem do "sobrando".

## 2. Quanto cada coisa consome, hoje

| Atividade | Custo em energia | Rodadas/dia com 21 de energia |
|---|---|---|
| Minigame do salão (Dino, PPT etc.) | 1 energia compra **3 tickets** (`FUN_TICKET_COST` 1 / `FUN_TICKET_BATCH` 3); 1 rodada = 1 ticket → **0,33 por rodada**; compra só com ≤ 2 tickets, máx. 5 vivos, validade 24 h | **63** |
| Duelo da Arena | 1 energia = **3 convites**; 1 convite por run (estoque 7) → **0,33 por run** | **63** |
| Rift / Masmorra idle / descida de foco | **1 por andar** (`DUNGEON_ENERGY_PER_LAYER`); andar = 6 lutas × 4 s ≈ 25–30 s (≈ 9 s a 3×) | **21 andares** (~10 min de tela) |
| Brincar (`PlayCard`) | **1** (`PLAY_ENERGY_COST`) | 21 |
| Treino (PvP sem ranking) | ticket próprio, sem energia | — |
| Level up | **devolve** energia até o teto | — |

Leitura: o minigame e o duelo custam **1/3 do Rift** por ação. Com 21/dia o jogador paga 63 rodadas de minigame sem sentir; só o Rift e o brincar (1 cheio) pesam.

## 3. Dois cenários (nenhum aplicado)

### Cenário A — recuperação um pouco mais lenta
`ENERGY_REGEN_MINUTES` 80 → **100** (−20%). Nada mais muda.

| | Hoje (80) | A (100) |
|---|---|---|
| 24 h acordado | 18 | 14,4 |
| dia típico (16 h + 8 h dormindo) | 21 | **16,8** |
| vazia→cheia, teto 8 / 12 | 10,7 h / 16 h | 13,3 h / 20 h |
| minigames/dia (0,33 cada) | 63 | 50 |

Prós: uma constante, sem UI nova, preserva o hábito dos tickets. Contra: o minigame continua barato (50/dia); corta também o Rift (17 andares/dia) e o brincar, que o dono pode não querer.
Rollback: voltar a constante. Compat: `LEGACY_ENERGY_REGEN_MINUTES`/`carry` já tolera mudança de unidade (precedente 120→60→80).

### Cenário B — cada minigame consome 1 de energia direto; bilhete oculto, não apagado
Iniciar rodada de minigame gasta **1 energia** (sem ticket). Duelo e Rift ficam como estão (ou duelo também 1/run, decisão à parte). O sistema de tickets (`funTickets.ts`, `_funTickets.js`, `TicketFan`, `TicketBuyModal`, paridade) **fica no código**, atrás de um interruptor `FUN_TICKETS_ATIVAS = false` (precedente: `HOME_SKINS_ATIVAS`); nada é apagado, saves com `funTickets` seguem válidos e tickets já comprados valem até vencer (consumidos antes da energia).

| | Hoje | B |
|---|---|---|
| minigames/dia com 21 de energia, só jogando minigame | 63 | **21** |
| custo por rodada | 0,33 | **1** |
| minigame vs Rift (por ação) | 1 : 3 | 1 : 1 |

Prós: regra única ("tudo custa 1"), some o modal de compra e o teto 5/≤2/24 h. Contra: corta o minigame em ⅓ — com os Bits de minigame limitados a 75/dia por categoria, o jogador atinge o teto de Bits com menos energia, então o corte quase não perde Bits, mas perde "brincar mais". Exige tocar: hook de início de rodada (`startFunRound`), textos do botão "x1", `PlaySheets`/`ArcadeModal`, espelho do servidor e testes de paridade.
Rollback: ligar o interruptor.

### Recomendação
**B**, com **regen mantida em 80**: resolve o desequilíbrio real (minigame 3× mais barato que o resto) sem mexer no Rift. Se o corte parecer duro, a alternativa suave é A isolado.

## 4. Decisões para modal
1. Cenário A, B ou nenhum (recomendado: B).
2. Em B, o duelo da Arena também passa a 1 energia por run (hoje 0,33)? (recomendado: não, uma coisa por vez).
3. Tickets já comprados: valem até vencer (recomendado) ou são reembolsados em energia?
