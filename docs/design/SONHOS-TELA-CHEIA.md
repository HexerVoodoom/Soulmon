# Dormir → sonho ou pesadelo → acordar (S47 + S48), spec curta

Pedido do dono (06/12/2026). Esta spec vem ANTES do código; duas decisões abertas no fim.

## 1. Fluxo

1. A pessoa deita o Soulmon (gesto ou janela de descanso). Nada muda no sono real (energia, cocô, noite registrada).
2. Ao acordar (a mesma porta de hoje, `nightmareWake.ts`: slot único do começo do dia), **uma** função pura decide o que vem:
   `sleepOutcome(seed, fracaoDaMeta) → 'dream' | 'nightmare'`.
3. `nightmare` = o Pesadelo de sempre (tela da P4, `NightmareBattle`; nada muda nela).
4. `dream` = o SONHO em TELA CHEIA (novo, esta spec): cenário próprio (similar à cena do Passeio, `StrollScene`); o Soulmon do jogador anda na HORIZONTAL (o cenário desliza como no Passeio), encontra o ITEM, e a tela faz um FLASH BRANCO e ele ACORDA (volta à Home). Paga o prêmio do sonho (ver decisão A).
5. Música: a do sonho = a MESMA música de dormir (`musica.ts` › superfície `dormir`, a faixa calma do Refúgio). Sem arquivo novo; a cena nasce muda de efeitos (R-NOVA, `docs/SOM.md`). Flash e deslize respeitam movimento reduzido (corte seco).

## 2. S48: a escolha (função pura, determinística)

`p(sonho) = clamp(0,5 + k·(f − 0,5), 0,15, 0,85)` com **k = 0,8**.
- `f` = fração da meta do dia que ACABOU (peso feito ÷ `dailyGoalFor`, limitada a 0..1; dia sem nada cadastrado = 0,5, neutro). Mesma unidade de esforço da regra de coração.
- Em número: f=1 → 0,82 · f=0,5 → 0,50 · f=0 → 0,18 (os extremos quase não chegam ao limite 0,15/0,85; nunca é certo).
- Sorteio por SEMENTE: `hashDayKey(dayKey da noite + saveId)` → `u ∈ [0,1)`; `dream` se `u < p`. Mesma noite, mesmo resultado (recarregar não troca; nada de "sortear de novo").
- Substitui o ciclo "1 sonho bom a cada 6 pesadelos" (§15/10/2026); a Honra do sonho bom continua sendo paga pelo sonho. Nunca cobra: tom de convite, nenhuma linha diz "você foi mal por isso" (veto #12 da Janela de Descanso).
- Módulo novo: `src/utils/sleepOutcome.ts` (puro) + teste de distribuição (10 mil sementes por f) e de determinismo.

## 3. Interface com a P4 (pesadelo)

A tela do pesadelo não muda. O contrato é só: a porta (`nightmareWake` gate + fila) deixa de chamar o pesadelo direto e passa por `sleepOutcome`; se `nightmare`, abre o `NightmareBattle` com os mesmos props de hoje; se `dream`, abre o `DreamScene`. `hasPendingNightmare`/`markFought` seguem donos do "visto" (o sonho grava o mesmo slot, para não haver dois no dia).

## 4. Arte necessária (a P6 gera)

- **Cenário do sonho** (tela cheia vertical, mesma proporção do cenário do Passeio, `SCENE_RATIO`; faixa larga para o deslize horizontal; estilo de sonho calmo, identidade SOMENTE como acento sutil).
- **O ITEM do sonho**: nenhum sprite novo se a decisão A for "reusar o colecionável do Dex de sonhos" (cada sonho do `DREAM_CATALOG` já tem identidade; o ícone entra como arte pequena, 1 por raridade se faltar).
- Flash branco e deslize são CSS (sem arte).

## 5. Decisões do dono (modal)

A. **O que é o ITEM que o Soulmon encontra?** (recomendado: o sonho colecionável do Dex de sonhos da noite, mais a Honra do sonho bom; sem arte de item nova) · alternativa: um item novo com arte própria da P6.
B. **O sonho substitui o ciclo "1 a cada 6 pesadelos"?** (recomendado: sim, a chance passa a vir de S48; a Honra do sonho continua) · alternativa: manter o ciclo e usar S48 só para o modo do dia.
- **Sonho em celular (dono, 06/12/2026):** fica como FAIXA deitada em retrato por ora (sem AAB, sem mexer em `android/`); paisagem real só depois, se o dono pedir. Ver `SONHOS-CENARIOS.md`.
