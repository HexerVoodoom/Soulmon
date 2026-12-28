# O Oráculo — como a criatura de alguém é decidida

O oráculo tem **duas metades**, e a separação entre elas é o que torna esta
troca possível sem quebrar nada:

| Metade | Onde mora | O que faz |
|---|---|---|
| **Leitura** | `src/utils/soulProfile/` (núcleo: `personality/`, `astrology/`, `numerology.ts`, `axes.ts`) | transforma quem a pessoa é em 4 eixos: elemento, papel, alinhamento, reino |
| **Criação** | `src/utils/oracle.ts` (criatura visual) + `soulProfile/ficha/`, `soulProfile/bestiary/`, `pipeline.ts` (ficha, companheiro, inspiração, skills) | transforma esses 4 eixos em TUDO que o jogador recebe: arquétipo, família, fusão, nome, bio, as 11 formas e prompts de sprite — **e também** a ficha do class-system nos 5 estágios, o companheiro capturável, a linhagem de inspiração do bestiário e as skills por forma |

A leitura só devolve 4 números (os eixos). Tudo o que vem depois disso —
tanto a criatura visual quanto a ficha/companheiro/bestiário/skills — é
**criação**, não uma terceira etapa à parte. A separação que importa é só
essa: **leitura** (quem a pessoa é) vs. **criação** (o que isso vira no jogo).

Historicamente, a geração visual da criatura (`oracle.ts`) já existia antes
da troca do motor de leitura e não mudou nessa troca — só passou a receber
eixos de uma fonte melhor. O resto da criação (ficha, companheiro, bestiário,
skills) é mais novo: entrou na "fusão" (rodada 2, ver abaixo) e desde então
faz parte do mesmo pipeline de criação, não de um sistema separado.

---

## O que a leitura era, e por que trocou

A leitura original lia um punhado de baldes discretos:

- signo solar por faixa de datas;
- **ascendente chutado**: um signo a cada 2 horas a partir das 6h, sem lugar de
  nascimento nenhum na conta;
- animal e elemento do horóscopo chinês;
- rashi védico;
- 4 números de numerologia;
- 6 perguntas de quiz com efeitos escritos à mão (`+4 tanque`, `+2 terra`).

Isso dava **pouca resolução**: duas pessoas do mesmo signo, mesmo animal chinês
e mesmas 6 respostas saíam idênticas, por mais diferentes que fossem. E o
ascendente — que pesa na leitura — era um palpite apresentado como leitura.

## O que a leitura é agora

Três camadas, com estatutos **diferentes e declarados**:

| Camada | Base | Validade empírica |
|---|---|---|
| Psicométrica | Big Five + Honestidade-Humildade (HEXACO) + 4 eixos junguianos | alta |
| Astrológica | efemérides reais (VSOP87/ELP) + astrologia tropical | nenhuma (simbólica) |
| Numerológica | numerologia pitagórica completa | nenhuma (simbólica) |

Só a primeira tem evidência científica. Nas outras duas o **cálculo** é correto
e verificável, a **interpretação** não tem poder preditivo demonstrado. Elas
estão aqui porque geram sabor narrativo denso e determinístico para a criatura,
não porque digam algo verdadeiro sobre a pessoa — e os coeficientes de
`axes.ts` pesam de acordo: os traços mandam, os símbolos temperam.

### 1. Teste de personalidade — 14 itens

Eram 20 até 11/10/2026. Hoje: 6 Likert/frequência, 4 de escolha forçada e 4
cenários (`personality/questions.ts`). Com as 6 perguntas do ritual são 20
respostas no total.

`soulProfile/personality/`. Seis fatores (os cinco grandes + Honestidade-
Humildade do HEXACO, que separa "gentil" de "íntegro" — distinção que importa
quando a saída vira algo parecido com alinhamento).

Três formatos misturados, de propósito: Likert sozinho se responde no piloto
automático; escolha forçada quebra o viés de concordar com tudo; cenário mede o
que a pessoa **faria**, não o que ela diz ser.

Cada fator tem **um** item Likert. Os pares invertidos saíram junto com o corte
para 14: o índice de inconsistência fica em 0 e o de aquiescência deixa de
valer. Os índices só alimentavam um aviso na `OraclePage`, nunca o jogador nem
a criatura.

> **Limite honesto, e ele é do tamanho que parece:** este teste **não é
> validado**. Os itens são originais e nunca passaram por análise fatorial,
> calibração de item ou normatização em amostra. Ele é construído *segundo*
> princípios psicométricos, o que não é a mesma coisa que ser um instrumento
> validado. Nada aqui serve para uso clínico, diagnóstico ou decisão sobre
> ninguém. É um gerador de criatura.

### 2. Mapa astral real

`soulProfile/astrology/`. Posições geocêntricas via `astronomy-engine`,
rotacionadas para a **eclíptica verdadeira da data** (que é o referencial da
astrologia tropical), verificadas em teste contra efemérides publicadas com
tolerância de 0,05° nos dez corpos.

O instante UTC vem do **fuso IANA da cidade** — é isso que honra as regras
históricas de horário de verão. Não é detalhe: um nascimento em janeiro de 1994
em São Paulo estava em UTC−2, não UTC−3, e errar isso desloca o Ascendente em
~15°. Há teste cobrindo exatamente esse caso.

Casas por **Placidus**, resolvidas por iteração de ponto fixo. Onde o cálculo
não é possível, o sistema **degrada explicitamente** em vez de inventar
precisão:

- **sem hora de nascimento** → meio-dia local, Ascendente/MC/casas
  **desligados**, e a pessoa é avisada;
- **acima dos círculos polares**, onde Placidus é matematicamente indefinido →
  cai para Signos Inteiros, e a pessoa é avisada.

É por isso que a cidade vem de uma **tabela embarcada** com fuso IANA, e não de
um campo de texto livre: um mapa precisa de coordenada boa a alguns
quilômetros e do fuso certo, e texto livre não entrega nenhum dos dois. Quem
nasceu fora da lista escolhe a cidade grande mais próxima — a própria tela diz
isso.

### 3. Numerologia completa

`soulProfile/numerology.ts`. Caminho de vida, expressão, motivação, impressão,
dia natalício, maturidade, equilíbrio, ano pessoal, lições cármicas, paixão
oculta, 4 desafios, 4 pináculos e dívidas cármicas. Números mestres (11/22/33)
preservados na redução, exceto nos desafios (convenção). O Y conta como vogal
só quando carrega o som vocálico (SYLVIA sim, MAYA não).

---

## Como as três viram 4 eixos (`soulProfile/axes.ts`)

Somas ponderadas documentadas e determinísticas — **sem RNG**, ao contrário do
desempate por hash do motor antigo, porque aqui os insumos já são contínuos.

Os coeficientes foram **calibrados empiricamente** (simulação de 2000 perfis),
não no olho. O critério é um só: **nenhum elemento, papel, alinhamento ou reino
pode ter vantagem estrutural sobre os outros** — quem vence tem que vencer pela
pessoa, não pela forma da fórmula. Cada coeficiente tem, no código, o comentário
da assimetria que ele corrigiu (industrial vencendo 31% das vezes contra 12,5%
esperados; akasha inflado por sombra/luz terem teto maior; poder suprimido por
só 1 dos 5 papéis apontar para ele). **Mexer num coeficiente sem refazer a
simulação reabre exatamente o buraco que ele fechou.**

As tabelas de afinidade (`NUMBER_ELEMENTS`, `NUMBER_ROLES`, `NUMBER_ALIGNMENT`,
`ROLE_ALIGNMENT`, `REALM_WEIGHTS`) **não são copiadas** para cá: são importadas
do `oracle.ts`. São vocabulário do jogo, não deste motor, e uma segunda cópia
divergiria em silêncio (footgun 9 do `CLAUDE.md`).

`REALM_WEIGHTS` foi rebalanceada nessa passada: os pesos de cada reino agora
somam 6. Antes o oceano somava 4 e picos/floresta/gelo/campina somavam 5 contra
6 dos concorrentes — um teto estruturalmente menor que deixava o oceano
**inalcançável** (0 de 2000 perfis).

---

## O fluxo: 6 perguntas para todo mundo, 20 para quem quiser

> ⚰️ **Esta seção descreve o fluxo ATÉ 01/10/2026.** Naquele dia o dono
> decidiu o contrário ("vamos fazer todas as perguntas que a gente tem… todas
> elas obrigatórias, vai fazer parte do onboarding"): **a bifurcação saiu**, e
> as 6 do ritual + os 20 itens são respondidos por **todo** jogador, grátis ou
> pago, logo depois do nome e antes das metas. A criatura continua nascendo
> uma vez só, depois de todas as respostas; a classe continua invisível. O
> fluxo vivo, passo a passo, está em `docs/INVENTARIO-PERGUNTAS-ONBOARDING.md`.
> O texto abaixo fica como registro da regra que perdeu. Onde ele diz "20
> itens", hoje o teste tem 14 (20 respostas contando as 6 do ritual).

O ritual de nascimento continua sendo **6 perguntas**. Vinte itens
psicométricos como porta de entrada obrigatória seriam um formulário, não um
ritual — e o ritual é a primeira coisa que a pessoa faz no app.

Depois delas vem uma **bifurcação**, e ela é oferecida **antes do reveal**:

- *Revelar meu Soulmon agora* → a leitura é o mapa astral real + a numerologia
  completa + as 6 respostas. A camada psicométrica fica vazia (traços neutros).
- *Responder mais 20 perguntas* → a mesma leitura, com a camada psicométrica
  preenchida, que passa a ser o sinal mais forte.

**Escolha de elemento (20/10/2026, REGISTRO §157).** No fluxo pago, antes do
desenho, o Oráculo (Iris) diz o elemento lido e a pessoa pode aceitar ("Gostei")
ou escolher outro lado ("Me deixa tentar de novo"). Regra: o jogador vê só o
**nome e a descrição** de cada elemento, nunca pontos. Os candidatos são o 2º
colocado e os empatados no 1º/2º. A escolha regera com o mesmo seed e o elemento
dominante trocado; ficha de combate e essência ficam como lidas. Nada é desenhado
nem cobrado antes do "Gostei".

Duas decisões de produto que o código precisa respeitar:

1. **A escolha é antes do reveal, e isso é o desenho.** Se o convite viesse
   depois, refinar significaria trocar por outra a criatura que a pessoa acabou
   de conhecer. Aqui ela nasce **uma vez só**, já com a leitura escolhida.
2. **A escolha não tem volta.** Não existe caminho para responder o teste
   depois — e a tela diz isso, com essas palavras, antes de a pessoa escolher.
   Uma porta de mão única que se apresenta como reversível é a pior versão
   possível dessa tela.

As 6 respostas entram na leitura nos **dois** caminhos. Isso não é detalhe de
implementação: para quem não faz o teste longo, elas são o **único** sinal de
personalidade que existe — o resto é céu de nascimento e nome. Os eixos do
motor novo são substituídos e os efeitos do quiz reaplicados por cima; na
escala normalizada (cada eixo soma 100), um efeito forte move um elemento em
cerca de ⅓ da média. O reino **não** leva o ×3 do caminho legado, senão uma
resposta só decidiria o bioma sozinha.

### O que a pessoa vê do resultado

Nome e uma descrição breve. **Não** vê pontuação de eixo, barra de elemento nem
prompt de sprite. A `OraclePage` — que mostra tudo isso, mais geração de imagem
— é ferramenta de criação e **não tem entrada na navegação do app**.

## Onde as duas metades se encontram

`OracleInput` ganhou um campo opcional: `soulProfile`.

- **Com** ele, os 4 eixos vêm do motor novo, e o Sol/Ascendente do resumo de
  personalidade vêm do mapa real.
- **Sem** ele, o caminho legado roda inteiro — é o que mantém funcionando o
  perfil já salvo no aparelho de quem jogou antes da troca (o reroll relê o
  mesmo `SOULMON_PROFILE`).

Daí para frente **nada muda**: preferências diretas (25%), descrição livre do
pet (50%), overrides do usuário, arquétipo, famílias, fusão e as 11 formas são
exatamente o mesmo código. Dado o mesmo par (eixos, seed), a criatura que sai
pelos dois caminhos é idêntica.

### Peso no bundle

O motor puxa a `astronomy-engine` e é pesado. Ele é sempre alcançado por
**import dinâmico** (`await import('../utils/soulProfile')`), e o `oracle.ts`
importa dele **só tipos** — que somem na compilação. Resultado: a engine de
efemérides fica fora do bundle inicial, num chunk próprio que só é baixado na
tela de geração. O `SoulProfile` resultante é JSON puro, serializável, e vai
para o `SOULMON_PROFILE` no localStorage junto com a seed.

---

## Equilíbrio medido (e a dívida conhecida)

⚠️ **Tabela substituída em 28/09/2026 (Fase 0 do `PLANO-ORACULO.md`).** A
versão anterior (400 perfis, sem soulProfile de verdade, comparando com o
oráculo legado) está desatualizada desde a troca do motor de leitura. Os
números atuais vêm de `scripts/oraculo-auditoria.mjs` (`npm run
oraculo:auditoria`), N=800 (seeds de validação `19870412` + `31415926`,
nenhuma delas a seed de calibração `20260928`), pipeline real
(`generateOracleComplete`), população sintética cobrindo `timeUnknown` (~20%)
e "só 6 perguntas, sem teste longo" (~30%). Relatório completo, com JSON:
`docs/reviews/oraculo-auditoria/2026-09-28.md`.

| Eixo | k distintos | faixa (piso–topo) | razão topo/piso | meta do plano |
|---|---|---|---|---|
| Elemento | 8/17 | 9,6%–17,3% | 1,79× | ≤1,5× |
| Caminho (alinhamento) | 3/3 | 29,1%–36,9% | 1,27× | ≤1,5× — ✅ |
| Papel | 5/5 | 14,5%–27,4% | 1,89× | ≤1,5× |
| Reino | 9/9 | 6,5%–17,9% | 2,75× | ≤1,5× |

**Papel e reino nunca tinham sido medidos por esta régua antes** — achado do
crítico da rodada 2 (`docs/oraculo-plano/rodada2-critica.md`): "a régua não
mede papel nem reino". Agora medem, e os dois ficam **vermelhos** contra a
meta de 1,5× (registrado, não recalibrado — recalibração é trabalho da
**Fase 1**, não desta tarefa). O teste bloqueante
(`criacaoDistribuicao.test.ts`) trava REGRESSÃO a partir da baseline medida
em N pequeno, não a meta ainda não alcançada.

"Elemento" mostra 8/17: os "17 elementos" do plano (§6) são do **class-system**
(a ficha invisível); o oráculo mede **8 elementos cósmicos** próprios
(`ELEMENT_ORDER`; desde 25/10/2026 o class-system tem 20, ver "Refino de
26/12/2026") — os dois números não são a mesma coisa e a tabela antiga
os confundia implicitamente. Cobertura real dos 17 do class-system está em
C1 do relatório de auditoria (companheiros 32/32, classes 79/79).

Outros achados da auditoria de 800: colisão de nome de criatura **3,00%**
(meta ≤2% — vermelho), grupo do bestiário com razão 58× e família visual
9,67× (ambos muito acima da meta ≤4×/topo≤4% do plano — vermelho, herda o
mesmo "não recalibrar aqui"). Linhagem (C7) dentro da meta: 85,7% de pares
contínuos, 52,7% atravessam família ao menos uma vez. Unicidade de tupla
(C8) em 95,4%, dentro da meta.

---

## A fusão: ficha, bestiário e a constelação (ago/2026, rodada 2)

O oráculo deixou de parar nos 4 eixos. Com os três repositórios ligados, o
pipeline completo é:

```
leitura (soulProfile)
  → ficha do class-system nos 5 estágios     [soulProfile/ficha/]
  → companheiro capturável (mecânica real)   [ficha/capture.ts]
  → criatura-inspiração do bestiário         [soulProfile/bestiary/]
  → geração da criatura                      [oracle.ts]
```

**Dados sincronizados, nunca copiados à mão** (`scripts/sync-oracle-data.mjs`):
snapshots com procedência (repo + SHA + data) — `ficha/classSystem.data.json`
(65 talentos, 11 profissões, 32 criaturas, 14 famílias) e `bestiary/pool.json`
(7.386 criaturas em 23 grupos, contado em 26/12/2026). Atualizar = `npm run sync:oracle-data` com os clones
irmãos. ⚠️ O pool aponta para a branch `claude/canonical-classification` do
Besti-rio- até a classificação canônica ser mergeada na main de lá.

**A constelação ancora os 12 elementos órfãos** (eram 11 nesta rodada) (`astrology/prominence.ts` +
`axes.ts`): proeminência planetária real (aspectos pesados por orbe + casas
angulares) via a associação clássica — Marte→marcial, Saturno→tempo,
Urano→eletricidade, Plutão→morte/vileza, Mercúrio→som, Vênus→vida,
Júpiter→espaço, Lua+Saturno→gravidade, Netuno→arcano. O sinal está no DESVIO
do neutro (shares reais: p50 9,9 · p99 18,6), amplificado por
`ANCHOR_GAIN` — um elemento cósmico só domina quando o planeta domina o mapa.

**Cobertura TOTAL, medida em simulação com mapas reais (800 perfis)** (números
de ago/2026, com 17 elementos e pool de 2.000) — a
regra é "todo elemento, talento, profissão e criatura alcançável":

| O quê | Cobertura |
|---|---|
| 17 elementos como dominante | 17/17 (piso: vileza ~0,1% — gangorra com morte, mesmo planeta) |
| combos derivados distintos | 88 |
| 65 talentos (43 com pré-requisito) | 65/65 — alocação ciente de pré-requisito |
| 11 profissões | 11/11 (5,6%–19,1%) |
| 32 criaturas do class-system | 32/32 capturáveis no ultra (12 como companheiro rookie) |
| 2.000 criaturas do pool | 2.000/2.000 alcançáveis por faixa |

**O nome da inspiração entra no prompt** (D-B1, 27/09/2026, decisão do dono,
sabendo do risco de direito autoral): a BASE do nome vai no `imagePrompt` como
"Draw inspiration from X", por estágio da linhagem. O `imagePromptFallback`
sai sem ele e é usado quando o provedor recusa. Bio e nome da criatura não o
citam. A descrição (sem o nome) alimenta a escolha de família.

**Estabilidade**: a ficha e o companheiro são funções da IDENTIDADE (nome +
nascimento + respostas) — reroll troca a criatura e a inspiração, nunca a
ficha. O jogador vê UMA linha nova no reveal ("Essência Crepúsculo · Ofício
Joalheiro", PT+EN via `essenceLabels.ts`); pontuações continuam invisíveis.

---

## Relação com o repositório `teste-personalidade`

Este motor foi **prototipado** em `HexerVoodoom/teste-personalidade` e migrado
para cá. **A partir daqui o Soulmon é a fonte da verdade dele.** O outro
repositório segue sendo o laboratório da ponte com o class-system e o bestiário
(ficha de personagem, captura, seleção de criatura do bestiário) — trabalho que
não é do Soulmon.

Regra prática: mudou regra do oráculo, muda **aqui**. Regra copiada é regra que
diverge em silêncio.

## Alocação geracional, linhagem e skills (ago/2026, rodada 3)

Pedido do dono, implementado nos dois lados:

**Class-system (PR #5 de lá):** ponto direto nasce restrito aos 17 base; a
CASCATA rende pontos passivos nos derivados (5+5→1 no par; divisores 5/4/3 por
aridade), 10 passivos destravam a alocação direta (limiares 10/6/4), e o peso
de geração entra como CUSTO de orçamento {1,3,10,30} — não multiplicador
(a potência por aridade já existia). Duas contabilidades convivem: o nível
efetivo antigo (skills/arquétipos intocados) e a cascata (destrave + alimento
da geração seguinte).

**Soulmon:** a ficha distribui por essa regra com orçamento PRÓPRIO de
elementos (`ELEMENT_ORCAMENTO_BY_STAGE` 30/60/120/300/500) e especialização
progressiva (`FOCUS_EXPONENT` — evoluir é focar). A escada medida em 120
perfis reais: rookie–ultimate só bases · mega chega "quase destravando" (a
antecipação é conteúdo) · ultra destrava e compra o par em ~73% dos perfis
(23 pares distintos). A réplica da regra é gen-2 SÓ (a linguagem de essência
do pet); paridade travada por fixtures que o `sync:oracle-data` gera rodando
o MOTOR REAL via tsx (`cascata.parity.test.ts` — antídoto do footgun 9).

**Linhagem do bestiário:** uma inspiração POR estágio, encadeada por
proximidade de espécie (família +4 · biologia até +4,5 · elementos até +2 ·
tamanho vizinho +1 — família domina, a soma pode vencê-la). Medido: 86,8% das
transições preservam a família; travessias (dragão→mamífero) acontecem só com
forte sobreposição. O 1º estágio é BIT A BIT o pick clássico que alimenta a
geração; nenhuma criatura se repete na linhagem.

**Skills por forma:** cada estágio ganha o par básica (custo baixo, frequente)
/ especial (custo alto, rara), derivado da ficha — elemento dominante com peso
por geração (par comprado ×3), escola distribuída dominante, recurso da ficha.
A especial do ultra herda o PAR comprado ("Fúria de Prisma"). Custo é
QUALITATIVO por desenho: o motor de skills do class-system é validador, não
gerador, e portar a fórmula de custo acoplaria o app ao balanceamento de lá.
Nomes/descrições EN+PT de léxico próprio. Skills são função da IDENTIDADE
(reroll não troca).

**Página do Pet** (`PetPage.tsx`, chip Evolução | Pet | Estatísticas): as
formas já desbloqueadas (nunca as futuras), com a `description` por forma que
o save sempre teve e nunca renderizou, e as duas skills. As skills são
recomputadas sob demanda do `SOULMON_PROFILE` (determinístico) — zero campo
novo no save; saves legados só não mostram a seção.

## Revisão de unicidade e fidelidade (ago/2026, rodada 4)

Medição com 200 perfis reais (metade só-6, metade com os 20 itens), pedida
pelo dono. O que estava forte: fidelidade (respostas opostas mudam a tupla de
identidade 10/10; os 6 traços movem elemento/papel/alinhamento em direções
semanticamente coerentes), bestiário sem concentração (top-10 = 10,5%),
gap de diversidade entre os dois caminhos zerado (98% vs 98% de tuplas
distintas). O que estava quebrado e foi corrigido:

- **Nomes** (`oracle.ts`): 20,5% de colisão de baseName → **1,5%**. A tupla
  de identidade era 96,5% única, mas o funil de nomes jogava essa unicidade
  fora (sílaba pessoal = 1ª letra+1ª vogal; bancos pequenos). Agora: todas as
  sílabas do nome inteiro são candidatas, RNG dedicado (`|nome`), bancos
  dobrados (8 radicais/elemento, 6/reino), 4 padrões de composição com a
  sílaba do elemento em posição variável. Estilo preservado.
- **Papéis no só-6** (`axes.ts`): alcance 46%→12–22%, suporte 5%→18–22%
  (nivelamento das constantes neutras: alcance tinha a maior média em traços
  50 E o quiz o empurrava em ~5 das 6 perguntas). Validado em 3 seeds.
- **Identidades fantasma** (`axes.ts`): sombra 2,5%→≥10%, água 7%→≥7,5%,
  pântano 0,5%→6,5–9%, akasha→≥3,5%, gelo→≥5% — piso
  `REALM_SPLIT_COMPENSATION` compensando o racha estrutural das perguntas de
  reino (+4 concentrado vs +1 rachado), sem tocar no ritual.

Direções de fidelidade re-verificadas depois de cada mudança (hi/lo por
traço). Regra de sempre: mexer em coeficiente de `axes.ts` sem refazer a
simulação reabre o buraco que ela fechou.

## QA rodada 1 pós-merge (ago/2026): o que a auditoria achou

Quatro auditorias paralelas (regra de investimento, pipeline end-to-end,
integração cruzada, UX real com Playwright). Os achados que viraram correção:

- **P0 — nome sem letra latina derrubava a geração inteira.** `normalizeName`
  só preserva A–Z, então cirílico/CJK/árabe/grego somavam 0 e
  `NUMBER_ELEMENTS[0]` estourava com "undefined is not iterable". A pessoa
  ficava presa no ritual, sem conseguir criar personagem nenhum — e o app é
  vendido em EN. Agora `sumLetters` nunca devolve 0: sem letra latina, o número
  vem do HASH do nome (o nome continua influenciando a leitura). O mesmo vale
  para data inválida no `lifePath`.
- **P1 — as 6 respostas do ritual não alcançavam metade do resultado.** Ficha,
  companheiro, skills e bestiário liam `soul.oracle` cru; o quiz só era
  aplicado nas cópias locais do `generateOracle`. Medido: mesmo nascimento com
  respostas OPOSTAS dava ficha, ofício, essência, companheiro, skills e
  criatura do bestiário IDÊNTICOS. `ritualAnswers.ts` é a fonte única que
  aplica o ritual sobre os eixos, e o `identityKey` passou a incluir as
  respostas SEMPRE. Cobertura re-medida depois: 11/11 profissões, 65/65
  talentos, 9 reinos, 5 papéis.
- **P2 — o reroll cobrava 50 Créditos (dinheiro real) e podia falhar depois.**
  Um perfil salvo corrompido fazia a geração lançar DEPOIS do débito. Agora
  gera antes de cobrar, e o modal tem `try/finally` (o botão ficava preso em
  "carregando" para sempre).
- **UX**: chip "Estatísticas" cortado no viewport de celular (a fileira foi de
  323 para 412px quando o chip "Pet" entrou); sprite genérico nas formas
  passadas do jogador demo; realce da forma atual invisível (sombra externa é
  recortada pelo `clip-path` do `.sm-card`); skills repetidas entre estágios;
  bio do reveal que em EN era um fragmento sem verbo ("angel-seraph, Sky
  Cleric") e em PT tinha erro de concordância; "do reino Reino de Akasha";
  parênteses de gênero ("hipnótico(a)") em texto de jogador.
- **Skills sumiam num aparelho novo**: o perfil do oráculo vive só no
  localStorage e não sobe para a nuvem. Agora as skills entram no save
  (`soulmonSkills`), preenchidas pela própria página do Pet quando ela
  consegue recomputar.

## QA rodada 2 (ago/2026)

- **Paridade dos diais fechada.** Mutar `CUSTO_PONTO_PAR` de 2 para 3 na
  réplica gen-2 do Soulmon **não quebrava nenhum teste** (1253/1253 passavam):
  os fixtures do sync mediam só COMPORTAMENTO (passivos/destrave), e o dial
  ECONÔMICO — justamente o que o class-system já mudou uma vez — podia divergir
  em silêncio. Agora o `taxonomy.json` v2 leva o bloco `geracoes` para dentro
  do snapshot e o teste de paridade afirma os QUATRO diais contra a fonte;
  cada uma das 4 mutações foi verificada falhando.
- **Skills repetiam ao longo da jornada**: o banco de substantivos tinha 2 por
  (escola, tipo) para 5 estágios, então o anti-repetição esgotava no 3º e
  rookie e ultimate saíam com o MESMO nome, custo e descrição. São 6 agora,
  com teste travando a não-repetição nos 5 estágios.
- **Estilo**: os 20 itens do teste e o seletor de cidade eram texto puro
  (`SoulTestItem` sem `className`, input sem `sm-px-field`) logo depois de 6
  telas com botões chanfrados — o jogador não percebia que eram clicáveis.
  Agora usam o mesmo `sm-px-choice` + `aria-pressed` do ritual.
- **Rótulo de linhagem duplicava radical** ("urso-urso polar"): a fusão de
  nomes agora mantém só o mais específico quando um contém o outro.
- Re-verificado com Playwright em PT e EN: a fileira de chips não corta mais
  (foi preciso zerar o `letter-spacing` além do `minWidth`), as formas passadas
  do demo usam a linha certa, o realce `inset` aparece, e a bio do reveal é
  frase completa nos dois idiomas.

## Descrição por forma + poder real da skill (ago/2026, rodada 5)

Pedido do dono, testando o app ao vivo: (1) a descrição por forma só cobria a
metade FÍSICA (forma, elemento, marca do reino); a metade de COMPORTAMENTO
("o que ele faz") não existia pro jogador. Já havia sinal real pra isso —
`personalitySummary` (papel + alinhamento dominantes) só aparecia na
`OraclePage` interna, nunca no jogo. Virou `behaviorSentence` (mesmo texto,
extraído de `ROLE_INFO`/`ALIGNMENT_INFO`), somado como frase final às 5
templates de `description` em `oracle.ts`. (2) O custo básica/especial das
skills era só um RÓTULO fixo por tipo (`custo: tipo === 'basica' ? 'baixo' :
'alto'`) — a rodada 3 já tinha decidido não portar a fórmula do motor pra não
acoplar o app ao balanceamento de lá (footgun 9). A saída que faltava: chamar
o motor DE VERDADE em vez de copiar a fórmula dele. `ficha/realSkillPower.ts`
monta um `Personagem` real a partir da `Ficha` (são o mesmo formato — ver
`ficha/types.ts`), chama `calcularLimites` + `calcularSkill` do `class-system`
(import dinâmico, só quando a página do Pet precisa) com energia como fração
do teto da escola (básica ~18%, especial ~85% — perto do teto que JÁ escala
com o nível da escola, então o reajuste por forma pedido pelo dono vem de
graça da progressão real) e devolve `poder` = impacto total calculado pelo
motor. Mostrado como um número relativo ao lado do rótulo baixo/alto — nunca
substitui o par qualitativo, que continua sendo a fonte que `pipeline.ts` e os
testes usam sem precisar do motor pesado. Testado: `poder` da especial > da
básica em todo estágio, e cresce do rookie ao ultra (`realSkillPower.test.ts`).
Saves com skills salvas antes desta mudança simplesmente não mostram o número
até a página recomputar — mesmo padrão de todo campo novo aqui.

## Nome da aba + contraste do tema escuro (ago/2026, rodada 6)

Mesma sessão de teste ao vivo, duas frases: "troca o nome pet por Soulmon" e
"olha esse contraste aí, em fundo escuro tem que ser texto branco". (1) A aba
`Pet` (`App.tsx`) virou `Soulmon` — era o único rótulo da navegação sem PT/EN
porque funciona igual nos dois idiomas (nome próprio). (2) O contraste era um
bug de verdade, achado por amostragem de PIXEL na página do Pet (não só
`getComputedStyle` — o screenshot pequeno enganava o olho): nome da criatura,
descrição por forma e nome da skill renderizavam quase pretos
(`rgb(10,10,10)`) sobre o card verde-escuro (`rgb(23,58,55)`). Causa: dois
sistemas de tema convivem no mesmo `index.css` — o app alterna
`[data-theme]` no `<html>` e usa `--sm-*`; o scaffold shadcn do Figma também
define `--background`/`--foreground`, mas só sob a classe `.dark`, que este
app nunca aplica. `body { color: var(--foreground) }` ficava preso no valor
claro (quase preto) mesmo com o tema escuro ativo, e qualquer texto sem
`color` próprio (nome/descrição/skill na página do Pet — nenhum deles setava
`color` explícito) herdava esse preto. Ver footgun 10 em `CLAUDE.md`.

## Classe da criatura (ago/2026, rodada 7)

Pedido do dono: "senti falta de ter também a classe da criatura, gerada a
partir do que ela faz, suas skills, talvez talentos e também de seus
elementos". O class-system já TEM esse conceito — não precisou inventar
nada: **arquétipos** (`registry/arquetipos.ts`, 79 no total) são identidades
que EMERGEM da distribuição de pontos (elemento + escola + recurso — a
MESMA ficha que já gera as skills), nunca escolhidas à mão, exatamente como
"a classe é gerada a partir do que ela faz e de seus elementos" pede.
`calcularProgressao` (motor real, mesmo import dinâmico das skills) já
devolve `arquetipos` (condição plena) e `arquetiposDiluidos` (meia-
identidade — combinações amplas que só bateram PARTE da exigência de um
arquétipo).

`ficha/classTitle.ts` escolhe, por estágio: o arquétipo pleno mais
ESPECÍFICO (mais dimensões de exigência + limiares mais altos, quando mais
de um bate ao mesmo tempo) → senão o diluído mais específico, rotulado
"Aspirante a X" → senão um fallback genérico pelo elemento BASE dominante da
ficha ("Adepto de Fogo"). Medido em 24 perfis: rookie NUNCA bate um
arquétipo pleno (a ficha ainda não concentrou); mega e ultra bateram em
100% dos perfis — a mesma escada "só bases → quase destravando → destrava"
que a cascata de pares já tinha, sem precisar recalibrar nada.

Nome PT vem AO VIVO do motor (`ArquetipoDef.nome`) — zero cópia, o que
elimina o risco de divergir se o class-system renomear um arquétipo
(footgun 9). O EN é tradução própria do Soulmon (`CLASS_TITLE_EN`),
indexada pelo `id` do arquétipo (a parte ESTÁVEL — a prosa do `nome` muda
com mais frequência que o id); teste de paridade (`classTitle.test.ts`)
garante que os 79 ids do registro têm tradução e que nenhuma tradução ficou
órfã. A `descricao` do arquétipo NÃO é usada — só o nome vira classe; copiar
a prosa acoplaria o app ao texto de lá pra sempre.

`ficha/realEngine.ts` extrai a construção do `Personagem` real e a chamada
de `calcularProgressao`, compartilhada agora entre `realSkillPower.ts` (poder
da skill) e `classTitle.ts` (classe) — regra copiada é regra que diverge.
Persistida no save (`soulmonClassTitles`), mesmo padrão de cache que
`soulmonSkills`.

**Decisão do dono (mesmo dia): não aparece pro jogador.** A classe continua
sendo computada e cacheada no save — infraestrutura reaproveitável, testada,
sem custo de exibir nada — mas `PetPage.tsx` não renderiza o rótulo. Se um
dia isso mudar, o dado já está pronto; só falta o JSX.

## Sufixo "-mon" removido da geração de nomes (ago/2026, rodada 8)

Achado do dono testando um exemplo real: `rookieName`/`champName`/
`perfName`/`megaName`/`ultraName` em `oracle.ts` sufixavam `mon`
MECANICAMENTE em toda criatura — e combinado com os prefixos de linha
(`War`/`Chaos`/`Zeed`… no Vírus, `Omega` no Mega Vírus, `Omni` no Ultra),
isso soletrava nomes REAIS de outra franquia (WarGreymon, Omegamon/Omnimon
— a própria fusão dos três Megas, que é exatamente o que o Ultra representa
aqui). O mesmo tipo de risco que já tirou os 74 sprites da Bandai do
projeto (ver "Arte e nomes" no `CLAUDE.md`), só que na CAMADA DE TEXTO em
vez da visual.

Correção: nenhum estágio leva sufixo fixo. `rookieName` é só o `baseName`
(já próprio, gerado por radical de elemento/reino + sílaba do nome — nunca
mudou). Champion/Perfeito/Mega continuam `{prefixo}{baseName}` (prefixos
como War/Chaos/Omega sozinhos, sem o sufixo, não são especificamente
identificáveis com nenhuma franquia — são palavras genéricas do gênero
fantasia). O Ultra trocou o prefixo `Omni` (que sozinho já cola demais no
personagem específico) por `Triune` ("três em um" — descreve o MESMO
conceito de fusão dos 3 Megas sem o nome emprestado). Teste que fixava
`ultra.name.startsWith('Omni')` atualizado para `'Triune'`.

## Classe real como 4º traço do prompt de sprite (ago/2026, rodada 9)

Depois de ver um prompt de exemplo, o dono achou que ficou "mais genérico
do que antes" e pediu pra somar mais detalhe — a classe, mas **só no prompt,
nunca em texto que o jogador vê**. A causa da "genericidade" era variância
normal (o prompt já tinha 3 traços — `identity, dominantClass,
secondaryFlavor` — mas o 3º só existe quando há elemento SECUNDÁRIO; um
perfil de elemento puro caía pra 2), não regressão de nenhuma mudança
recente. Mas o pedido em si — usar a classe REAL (arquétipo do
class-system, `ficha/classTitle.ts`) como ingrediente do prompt — é uma
melhoria genuína: mais um traço, sempre presente, sempre específico.

**Problema de arquitetura**: `computeClassTitle` chama o motor real por
import dinâmico (`async`), mas `generateOracle` (quem monta o prompt) é
**síncrono** e tem dezenas de call sites, muitos em caminhos que não podem
virar `async` sem uma reforma grande. Cogitado e descartado: sincronizar os
79 arquétipos num snapshot e reimplementar o casamento de condição aqui —
mas o casamento de verdade lê `niveisEfetivos` (elementos DERIVADOS, com
receita mínima por componente), que só o motor real deriva direito;
reimplementar isso seria exatamente o footgun 9 que as outras integrações
(`realSkillPower.ts`, `classTitle.ts`) tomaram cuidado de evitar.

**Solução adotada**: `pipeline.ts` — que já teria o `fichaByStage` pronto
ANTES de chamar `generateOracle` — virou `async` (só ele; `generateOracle`
continua 100% síncrono, intocado, e o caminho legado/`OraclePage` nem sabe
que isso existe). Computa `computeClassTitle(fichaByStage.ultra)` (ficha
ultra: mede 100% de arquétipo pleno, é a mais concentrada — e o traço fica
CONSTANTE nos 11 prompts, mesmo tratamento que `identity`/`dominantClass`
já tinham) e passa o nome EN como `OracleInput.promptClassFlavor` — um
campo novo, documentado como "só entra no prompt de sprite, nunca em nome/
bio/descrição", só preenchido pelo pipeline. Só entra quando a origem é
`'arquetipo'` (pleno) — o fallback genérico não acrescentaria nada que
`dominantClass` já não desse.

Os 2 call sites reais (`SoulmonOnboarding.tsx`, `App.tsx`) já rodavam
dentro de `await import(...)`, então só ganharam mais um `await`. Os ~20
call sites de `pipeline.test.ts` viraram `async`/`await` mecanicamente.
Teste novo confere as duas pontas: a palavra da classe aparece no
`imagePrompt` de toda forma e NÃO aparece em `description`/`bio` nenhuma.

## Modo debug na geração de imagem (ago/2026, rodada 10)

Pedido do dono: uma versão em que "o custo fica 0" e, em vez de gerar
sozinho no Higgsfield, entrega o prompt. `OraclePage.tsx` (ferramenta de
criação interna, sem entrada na navegação do app — só chega quem edita
`currentView` localmente) já tinha DOIS botões separados: "🎨 Gerar
imagens" (chama `/api/generate-sprite` → Higgsfield/Gemini, dinheiro de
verdade, sob a cota de `AI_LIMITS.sprite` em `_aiGuard.js` — 20/dia por
conta, 400/dia global) e "📋 Prompts" (só copia o texto, zero chamada de
rede). O que faltava era um jeito de usar o MESMO botão de gerar sem correr
o risco de esquecer e disparar a chamada paga.

Adicionado checkbox "🐛 Modo debug (custo R$0)" em `OraclePage.tsx`: com
ele ligado, `handleGenerateImages` NUNCA chama `generateAllSprites` —
retorna cedo, chama `copyAllPrompts()` e mostra um toast confirmando que
nenhuma imagem foi gerada. Custo zero por CONSTRUÇÃO (a chamada de rede
simplesmente não acontece), não por um limite que ainda bateria na API.
Default desligado — preserva o comportamento de sempre pra quem já usa o
botão pra gerar de verdade.

## Controles diretos desligados + página dentro da UI (ago/2026, rodada 12)

Duas direções do dono no mesmo passe.

**1) A `OraclePage` estava FORA da UI do app.** Era um card BRANCO com
inputs e botões cinza cravado dentro de um app pixel-art escuro — e o teste
de personalidade, que é o MESMO componente do onboarding
(`SoulTestItem`), renderizava ali sem nenhuma peça do kit. A causa estava
documentada no próprio componente: `SoulTestItem` e `CityPicker` recebem
`optionClass`/`inputClass` do onboarding (`sm-px-choice`/`sm-px-field`) e a
`OraclePage` "não passa nada e segue com o próprio visual inline". Agora
passa. As constantes de estilo da página (`cardCls`, `inputCls`,
`selectCls`…) trocaram hex solto por classes do kit e tokens de tema — era
o hex que a prendia no tema claro. Dois ajustes que vieram junto: `minWidth:
0` na dupla data/hora (a fonte pixel é mais larga que a monoespaçada e o
campo de hora vazava do painel) e o `#fff` inline do `CityPicker`, que
deixava só aquele campo branco.

**2) Controles diretos desligados** (`DIRECT_CONTROLS_ENABLED = false`):
elemento favorito, bioma/reino e a descrição livre de 50% de impacto. A
criatura passa a vir da LEITURA, não de o usuário escolher o resultado a
dedo. É **flag, não deleção** — "se os usuários pedirem mais controle no
futuro nós reativamos" é a direção literal, então virar `true` devolve os
três de uma vez. `alignment` (Tipo) não estava na lista e continua valendo.

⚠️ **O gate NÃO pode viver só no JSX.** Os inicializadores de `useState`
chamam `generateOracle(s, …)` com o rascunho do `localStorage`
(`ORACLE_FORM`) DIRETO — esconder os campos sem podar o rascunho deixaria
um formulário salvo antes do desligamento continuar mandando
elemento/bioma/descrição para o gerador: invisível na tela e ativo no
resultado. A poda vive em `loadSavedForm()` (ponto único de carga) e há uma
segunda barreira em `input()`, que lê o estado vivo.

## Atalho oculto pro modo debug (ago/2026, rodada 11)

A rodada 10 resolveu o CUSTO, mas deixou de fora o problema que a rodada 8
(footnote: `OraclePage` "não tem entrada na navegação do app") sempre
implicou — pra usar o checkbox era preciso editar `currentView` no código.
O dono perguntou onde ficava o toggle e pediu pra colocá-lo na tela de
intro do onboarding (`SoulmonOnboarding.tsx`, step 0 — "Soulmon / Começar
agora — é grátis / Já quero o completo").

**Essa tela é a primeira coisa que todo jogador real vê.** Um checkbox de
verdade ali seria visível pra qualquer um que abrisse o app — quebraria a
mesma regra que já vale pra classe da criatura (rodada 7: "não precisa
aparecer pro usuário") e pro próprio motivo de `OraclePage` não ter nav.
Perguntado ao dono antes de implementar: a resposta foi que o atalho é só
pra ele, escondido do jogador comum.

**Implementação — gesto, não controle visível:** segurar o **logo** da intro
por ~1.8s (`onPointerDown`/`onPointerUp`/`onPointerLeave`/`onPointerCancel`
com `setTimeout`, `SoulmonOnboarding.tsx`) abre a `OraclePage` por cima da
intro, com um botão "Fechar" pra voltar. O logo é o corvo (`ravenMascot`) e
o wordmark "SOULMON" num wrapper ÚNICO — pedido do dono numa segunda rodada
("mergeia esse toggle com o corvo no título"), e o alvo maior também acerta
mais fácil no dedo. Como o alvo passou a incluir TEXTO, o wrapper precisa de
`userSelect: none` + `WebkitTouchCallout: none`: segurar texto no mobile abre
seleção e menu de contexto, que comeriam o gesto (a `<img>` sozinha não tinha
esse problema).
Nenhum indício visual do gesto existe na tela — quem não sabe que ele
existe não vai descobrir por acidente (toque curto, o normal pra quem só
está olhando o app, não faz nada).

`OraclePage` ganhou a prop `initialDebugMode?: boolean`, que só semeia o
`useState` do checkbox (`useState(initialDebugMode)`) — o atalho passa
`initialDebugMode` (chega já marcado, sem precisar lembrar de marcar toda
vez); o uso normal via `App.tsx` (`currentView === 'oracle'`, que continua
sem gatilho nenhum) não passa a prop e mantém o default `false`.

Verificado com Playwright (`npx vite preview` + hold simulado via
`page.mouse.down()`/`waitForTimeout(2100)`/`page.mouse.up()`): segurar no
wordmark E no corvo abre a `OraclePage`, um toque de 400ms não abre nada,
"Fechar" volta pra intro limpa, e o botão "Começar agora" continua navegando
(o gesto não rouba o clique).

⚠️ **Armadilha ao testar a intro com Playwright:** ela tem animação de
entrada. Antes de a animação assentar, o bloco do logo está numa posição
DIFERENTE (medido: y≈457 contra y=190 no fim) e com `pointer-events: none`.
Medir o `boundingBox()` cedo faz o clique cair noutro elemento e o teste
"reprova" um gesto que funciona — foi exatamente o que aconteceu aqui, e
`document.fonts.ready` + `networkidle` NÃO são suficientes. Espere ~3s (ou
faça polling até `pointer-events` virar `auto`) antes de medir.


## Refino de 26/12/2026 (elementos, bestiário, palavras-chave)

- **20 elementos.** 8 têm o mesmo nome no jogo e no class-system
  (`ELEMENT_BRIDGE`, `derivedElements.ts`); os outros 12 vêm principalmente da
  proeminência planetária. `axes.ts` padroniza os 20 (média, desvio, offset)
  antes de escolher o dominante: max/min de 27× para 1,15× (N=30.000, medida do
  commit `8acdcf47e`).
- **Bestiário.** 7.386 criaturas, 23 grupos. Sorteio por grupo, espécie e
  variante, também na linhagem (`bestiary/select.ts`).
- **Famílias visuais.** 71 (`oracle/familias.ts`).
- **Palavras no prompt.** `oracle/vocabularioClasse.ts` dá traços por elemento de
  classe, escola e grupo do bestiário.

## Regras de criatura e de texto (dez/2026)

**Metamorfose** (`src/utils/oracle/metamorfose.ts`). Criatura larval no rookie
(lagarta, larva, centopeia) tem 90% de virar pupa no champion, e a pupa 90% de
virar besouro, borboleta ou mariposa no perfeito, um sorteio por ramo. Pupa só
vem de larva e adulto só vem de pupa. Mega e ultra seguem o sorteio normal.

**Poder em verde pantanoso** (`functions/api/_poderVerde.js`). O caminho Poder usa
só detalhes mínimos em verde pantanoso, nunca como cor do corpo. O módulo também
reescreve prompts antigos já gravados (acento vermelho e outros) e, se o fundo
era chroma verde, troca para magenta ou azul.

**Nomes sem "bru"** (`functions/api/_nomeProibido.js`). Nenhum nome criado pelo
jogo contém "bru" nem soa igual; o gerador troca o trecho por "bri". Não
vale para nome digitado pelo jogador.

**Início BB** (`src/utils/bbStage.ts`). Todo save novo nasce BB, antes do rookie:
HP máximo 1, sem perda por cuidado, sem Torneio, Duelo e Guilda, e evolui para
rookie no Vínculo 2. Saves existentes não mudam.
