# Plano do Oráculo — O QUE ele deve ser (28/09/2026, rodada 2)

Duas rodadas da squad-alpha (Sonnet): arquiteto, discovery, comportamento, product manager, QA, designer de monstrinhos, cético ×2. Relatórios completos em `docs/oraculo-plano/`. Este arquivo é o consolidado; decide **o quê**. O **como** está no §8 (anexo).

## 1. Goal

> **O bicho nasce único e continua sendo só dela: a leitura dá a semente, o comportamento decide o rumo, e ninguém vê a classe.**

Para o universo: o Oráculo é a prova de que a Malha registra **padrões de vida**, não desempenho (`NARRATIVA-E-UNIVERSO.md`).

O Oráculo **não é**: gerador de avatar bonito · RPG com build otimizável · teste psicométrico clínico · motor de raridade/gacha.

## 2. Decisões do dono (28/09/2026) — não reabrir
1. "Melhor instrumento" = melhor para o universo e a narrativa.
2. Classes-ápice são raras por design (só precisam ser alcançáveis).
3. **A classe nunca aparece ao jogador.** Age por trás.
4. Metas numéricas (§5) aceitas.

## 3. Papel de cada recurso

| Recurso | Para que serve | Hoje | Deve virar |
|---|---|---|---|
| **Leitura da pessoa** (6 perguntas + 20 itens + mapa + numerologia) | A **semente**: 4 eixos (elemento/papel/caminho/reino) | ✅ | Só semente. Nada dela vira número visível. |
| **Class-system** (20 elementos, 8 deles iguais aos do jogo; 6 escolas, 79 classes, 65 talentos, 11 profissões, 32 companheiros) | Motor de **ficha invisível** | Alimenta skills reais (`ficha/realSkillPower.ts`); classe salva e não exibida; talento/profissão/companheiro viram 1 linha de bio | Balanceador oculto de masmorra/torneio (dificuldade, drops). Talento → traço de personalidade do pet. Profissão → jeito de agir na masmorra. Companheiro → parceiro **nomeado e visível**. |
| **Bestiário** (7.386 criaturas, 23 grupos) | Lore + **linhagem de inspiração por estágio** | Inspiração visual e nome no prompt (D-B1) | Também captura/companheiro e lore da criatura; nunca catálogo de escolha. |
| **Famílias visuais** (71) | Identidade estética **herdável** entre estágios e no rebirth | ✅ | Silhueta reconhecível: é o "é único" lido a olho. |
| **Comportamento** (tarefas, ritmo, cuidado, masmorra) | O **rumo** | Ritmo desempata galho (`carePattern.ts`); perfectDays movem estágio | Tudo visível evolui por ele; o Oráculo só planta. |

**Regra nova: nenhum cálculo novo sem manifestação.** Toda saída do motor tem de virar algo que o jogador vê, ouve ou sente (forma, skill, fala de NPC, parceiro) — ou não se calcula. Foi o padrão de dívida repetido 3× (talento, profissão, companheiro; ficha calculada e morta).

## 4. Criação × evolução
- Leitura fixa a semente (4 eixos, família visual, criatura-inspiração rookie).
- Os 3 caminhos favorecem/dificultam elementos de forma assimétrica sustentada (±15–20%, nunca travam) — já implementado (`ALIGNMENT_ELEMENT_AFFINITY`).
- Linhagem: continuidade é o normal (~86% dos pares), travessia de família não é rara (~50% cruzam ao menos 1×) — já medido.
- **Rebirth carrega um traço herdado** do ciclo anterior (família visual ou elemento), em vez de reset puro. (Proposta — depende do dono.)

## 5. Balanceamento: o que é proporcional e o que é desigual de propósito

| Proporcional (nenhum vencedor estrutural) | Desigual por design |
|---|---|
| Os 4 eixos de criação · escola dominante · grupos do bestiário · famílias visuais · companheiros | Classes-ápice (Arauto do Fim, Demiurgo, Senhor do Clima…) raras como lendários |

**Como comunicar raridade sem ranking nem cobrança:** pela reação do mundo (NPC comenta) e pela forma/pose, nunca por número, selo, % ou "faltam N" (linha vermelha contra métrica de posse).

## 6. Critérios — métrica-norte e resultados-chave

**Métrica-norte anterior** (tupla visível única, 97,4%) mede unicidade **na largada** e está saturada. **Parar de investir nela.**

**Novo gargalo:** a *trajetória*. Dois perfis parecidos na largada, com comportamento oposto (Constante × Explosivo, cuidado × abandono), têm de terminar em criaturas diferentes. Hoje não existe métrica disso.

| # | Resultado-chave | Medível por simulação hoje? |
|---|---|---|
| KR1 | Unicidade na largada ≥97% (manter, não investir mais) | ✅ (C8) |
| KR2 | **Divergência comportamental**: perfis próximos + trajetórias opostas → resultados finais diferentes (forma, skills, companheiro) | ✅ novo **C9** — entra na Fase 0/1 |
| KR3 | Raridade das classes-ápice percebida sem nome/número | ❌ só com usuário |
| KR4 | Fidelidade percebida ("é eu") — Barnum × especificidade | ❌ só com usuário (teste cego já planejado) |
| KR5 | Rebirth mantém identidade (traço herdado) | parcial |

Critérios C1–C8 (cobertura, sem vencedor estrutural nos 4 eixos ≤1,5×, escola ≤2×, grupos ≤4×/famílias topo ≤4%, fidelidade direcional ≥80%, caminho×elemento, linhagem 80–90%/30–65%, unicidade ≥97%/colisão de nome ≤2%) permanecem como estão (decisão 4). **Achado do crítico:** a régua bloqueante atual não mede nem papel nem reino — C2 ainda está aberto para os dois.

## 7. Riscos de produto
1. Unicidade estrutural ≠ percebida — só pessoas reais fecham; até lá, simulação é proxy.
2. Classe vazar numa tela nova — régua automática em CI (Fase 3).
3. Cálculo morto (talento/profissão/companheiro) — regra "sem manifestação, não se calcula".
4. Bio genérica (Barnum) — teste cego pendente.
5. Vocabulário negativo da numerologia ("dívida cármica") vazar — checagem de compliance obrigatória antes de qualquer exposição.

## 8. Anexo — o COMO (fases; detalhes em `docs/oraculo-plano/`)

**Fase 0 — régua única.** Régua em 2 lugares: `criacaoDistribuicao.test.ts` pequeno e bloqueante (C2/C4/C6/C7 + papel + reino); `scripts/oraculo-auditoria.mjs` grande (N≥800, C1/C8/C9), fora do vitest, grava JSON/MD em `docs/reviews/`. Seed de auditoria ≠ seed de calibração. Corrigir tabela velha de `docs/ORACULO.md` (reino 0,5–22,5% → 1,16× medido). Cobrir `timeUnknown` e "só 6 perguntas" na população sintética. Escopo fechado: sem loop de instrumentação.

**Fase 1 — dívidas do motor.** Papel/reino se fora de C2; C9; ponte 8→17 testada pela **saída** (17 alcançáveis); 2 classes e 6 criaturas nunca sorteadas: cada uma decidida "ápice raro" ou "conserto", registrada.

**Fase 2 — arquitetura** (6 PRs, `rodada2-fase2.md`): extrair `oracle/familias.ts` por import dinâmico (chunk de entrada −15 KB, provado por guard de bundle); `oracle/vocabulario.ts` (medir antes — pode não valer); tipar ponte 8↔17; `promptClassFlavor` sync×async por tipo. ⚠️ **Crítico:** `OraclePage.tsx` tem 6 chamadas de produção a `generateOracle` e ficou fora da lista de migração — cortar o alias síncrono antes de migrá-lo quebra a tela. Ordem: 1 → 1.5 (App, Onboarding **e OraclePage**) → 2 → 4 → 3 → 5 → 6.

**Fase 3 — manifestação e jogador.** Régua "classe/pontuação nunca renderizada"; traduzir numerologia negativa (compliance); companheiro nomeado e visível; talento→traço, profissão→masmorra; teste cego de Barnum (planejar; executar com usuários).

## 9. Decisões novas — DECIDIDAS pelo dono (28/09/2026, todas pela recomendação)
1. Rebirth **herda um traço** do ciclo anterior (família visual ou elemento); nunca reset puro. ✅
2. Companheiro vira **parceiro visível e nomeado** (Home/masmorra). ✅

## 10. Estado final — Fases 0, 1, 2 e 3 fechadas (28/09/2026)

19 PRs mergeados na `main` (#146–#166 + 3 consolidações do orquestrador), 3 modelos usados por tipo de trabalho (Sonnet no mecânico, Opus no que precisava calibrar por medição, Fable no que é desenho/texto pro jogador). Auditoria final em `docs/reviews/oraculo-auditoria/2026-09-28.md` (N=800, seeds de validação):

| Critério | Alvo | Resultado final |
|---|---|---|
| Elemento | ≤1,5× | 1,56× (ruído 1,33×) |
| Caminho | ≤1,5× | 1,27× ✅ |
| Papel | ≤1,5× | 1,42× ✅ (medido pela 1ª vez) |
| Reino | ≤1,5× | 1,36× ✅ (medido pela 1ª vez) |
| Escola | ≤2× | 1,44× ✅ (era 3,14× depois de um efeito colateral do papel — corrigido em B8) |
| Grupos do bestiário | ≤4× | 1,8× ✅ |
| Famílias visuais | ≤4× | 6,67× (N=2400: 2,58×, dentro do piso de ruído) |
| Classes alcançáveis | 79/79 | 78/79 — Jardineiro Eterno não saiu em N=800; ápice raro por design, não buraco |
| Criaturas sorteadas | 194/194 | 181/194 |
| Linhagem: continuidade / travessia | 70–90% / 30–65% | 84,7% / 57,3% ✅ |
| Unicidade / colisão de nome | ≥85% / ≤2% | 94,4% / 1,75% ✅ |
| **C9 (novo, KR2)** | — | **0%**: nenhum dado de comportamento entra em `OracleInput` hoje. O galho final muda em 14% (via empate de atributo, não por ritmo direto), o caminho de galhos em 41%. A evolução ainda não responde à trajetória como o goal pede — fica registrado como pendência de mecânica para um WP futuro, maior que uma sessão. |

**Fase 2 — bundle:** chunk de entrada caiu de 671.504 B para 649.647 B (−22 KB), com as famílias visuais num chunk próprio carregado só na criação. PR de vocabulário (item 3) foi **adiado**: o ganho seria de ~7 KB e exigiria partir o `oracle.ts` síncrono — registrado, não forçado.

**Fase 3 — jogador:**
- Classe nunca aparece: era bug ativo (a `PetPage` escrevia o nome do arquétipo), não só risco — corrigido, com régua em CI.
- Companheiro visível e nomeado na Ficha (PT+EN, 32/32).
- Talento vira fala do pet (65/65), profissão vira modificador leve na masmorra (11/11).
- Numerologia: nenhum campo pesado chegava ao jogador; vocabulário traduzido mesmo assim ("desafio" → "travessia").
- Rebirth herda o elemento dominante do ciclo anterior nas 11 formas.

**Achados fora do escopo desta rodada, registrados:**
- `RebirthBoost` (×1,5) nunca é aplicado — `fromInput`/`pipeline` não passam `boost`.
- Caches da ficha não invalidam em upgrade/rebirth.
- Dois testes de UI (`playArea.render`, `SoulmonOnboarding.portao`) são intermitentes sob carga da suíte cheia, verdes isolados — pré-existentes, não tocados por este trabalho.
- O mecanismo de C9 (evolução reagir de verdade ao comportamento) é o próximo passo natural do Oráculo — não cabe numa sessão.
3. Class-system é **balanceador oculto** de masmorra/torneio (dificuldade, drops). ✅
4. Raridade comunicada só por NPC/forma; **nunca** selo, porcentagem ou "faltam N". ✅

## 11. Refino de 26/12/2026

### Decisões do dono
1. Os 20 elementos com chance quase igual de dominar (≤1,25×).
2. Bestiário igualado por grupo e depois por espécie.
3. Personalidade: nascimento primeiro; personalidade que muda com o comportamento fica para PR separado. O reequilíbrio das vozes vale para todos os pets.
4. Palavras-chave novas validadas só por texto (sem gerar imagem).
5. Pools mortos: ligar os coerentes e apagar o resto.
6. Class system e bestiário sobem para ~10 palavras no prompt; o caminho fica como está.

### Resultados medidos
Fonte: mensagens dos 3 commits da branch e `docs/reviews/oraculo-auditoria/2026-12-26-refino.md` (os valores "antes").

| O quê | Antes | Depois |
|---|---|---|
| 20 elementos, max/min do dominante (N=30.000) | 27× | 1,15× |
| Grupo do bestiário no ultra, max/min | 64× | 1,56× |
| Continuidade de grupo na linhagem (`LINEAGE_STAY` 0,86) | | 86% |
| Palavras do class system por prompt | 4,6 | 14,5 |
| Palavras do bestiário por prompt | 2 | 8,3 |
| Combinações de personalidade | 8 | ~1700 |

### Pendências abertas
- **(a)** FEITA (26/12): empate no topo vira sorteio por pet, só em perfil criado com `fichaVersao: 2` (nascimento, nova leitura, renascimento); pets antigos idênticos.
  Topo no rookie (N=4000): 9,6× → 1,8× (`ficha/desempateTopo.test.ts`).
- **(b)** Recorte "sem hora de nascimento" em 1,46× (meta 1,4). Valor não conferido no repositório.
- **(c)** Classe sem progressão coerente entre estágios: o título troca em 66% das evoluções.
- **(d)** O caminho muda conforme a rota: poder 26% com o teste longo × 37% só com as 6 perguntas.
- **(e)** A afinidade do companheiro não filtra: na ficha mega todos capturam praticamente os 32.
- **(f)** A auditoria antiga (`npm run oraculo:auditoria`) imprime rótulos defasados e passa mesmo acima das próprias metas.
- **(g)** Formas de estágio ainda com armadura, cavaleiro e lâmina; `motivoTempo.ts` com "clockwork dial".
- **(h)** `pool.json` tem entradas de franquia cujo nome-base vai ao prompt: revisar com o guarda de IP.
- **(i)** Personalidade que muda com o comportamento.
