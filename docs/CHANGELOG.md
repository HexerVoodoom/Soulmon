# Changelog

> Termos renomeados em 29/09/2026: vírus→poder, dado→harmonia, vacina→benevolência.

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

<!-- doc-historico -->
> ⚠️ **As entradas até a v1.0.x são do DigiApp**, antes do fork virar Soulmon —
> falam de `DigiEgg`, de tabelas de HP e de evolução automática que **não são
> mais as regras**. Ficam porque changelog é registro, e registro não se
> reescreve; para saber o que vale hoje, `CLAUDE.md`. O inventário do que a
> documentação daquela época ensinava de errado está em
> `docs/historico-digiapp/LEIA-ANTES.md`.

---

## 2026-12 (9 a 29) — Tipos no combate, Grove que alimenta, talentos novos e chat que entende

- **Combate:** o tipo da forma (Poder, Benevolência, Harmonia) agora dá vantagem; o Pedra, Papel, Tesoura usa os três tipos. O especial ganhou rastro nas cores do elemento, impacto na tela e sons novos. No Pesadelo, quem torce ganha.
- **Rift:** do estágio Champion em diante a subida ficou gradual, sem parede.
- **Economia:** conquistas com níveis e novas conquistas, Frasco de Alma por Pontos de Conquista (e um por mês para assinantes), 6 materiais no lugar de 16.
- **Grove e cozinha:** o fruto das árvores do clã vira comida e enche fome e energia; sapos e grilos viram pratos.
- **Elementos e criaturas:** mais 16 elementos viram completos, com formas, poções e chips; criaturas larvais novas podem passar por casulo antes de virar besouro, borboleta ou mariposa.
- **Vínculo:** árvore de talentos refeita, com 48 pontos e três ramos.
- **Visual:** nova aparência Cotton Candy, cenários de dia e de noite, filtro de tela dos anos 90 opcional, ícones e sonhos com arte nova.
- **Hábitos:** pontos por categoria equilibrados, categoria obrigatória ao criar, retrospectiva do mês.
- **Chat:** o Soulmon fala no jeito do seu arquétipo, chama você pelo apelido, abre jogos e lugares, muda aparência, idioma e som a pedido, e responde com cuidado a sinais de crise.
- **Widget:** lista de compras e relógio.
- **Convites:** códigos de criador.
- **Computador:** mapa em 3D na versão desktop, ainda com blocos provisórios.
- **Correções e segurança:** recompra após estorno, login com Google no Android, aviso quando a nuvem tem um progresso mais novo, botão voltar e foco em telas cheias.

## 2026-12 (1 a 8) — Lançamento antecipado e Natal

- Prêmios por dias ativos no acesso antecipado e evento de Natal, com convite de amigo.
- Assinatura (Membership) e indicação de amigos.
- Hábitos com meta por nível, "quanto você fez?" e dia atípico.
- "Planejar o dia", sonho ou pesadelo em tela cheia, minijogo Hunt.
- Skins da Home, novos widgets e base de outros idiomas.
- A moeda paga passa a se chamar **Diamantes**.

## 2026-11 — Formas, Rift, clã e Home nova

- Árvore de evolução com três caminhos, troca de forma grátis e evoluir que nunca reduz.
- Rift sem teto de nível, com mapa de andares; companheiro invocado no especial.
- Forja (Hexsmith) com coroas de efeito; a criatura ganha elementos combinados.
- Amigos por convite, cartas do correio, guerra e prédios do clã.
- Home redesenhada, Configurações reorganizadas e telas de carregamento.
- Envio de feedback e pedido de revisão do desenho do seu Soulmon.

## 2026-10 — Teste fechado na Google Play

- Em 20/10/2026 o app entrou em teste fechado na Google Play.
- Combate refeito: cena em tela cheia, golpes por elemento, torcida e golpe especial.
- Arena, Torneio, Duelo, Endless Rift e guerra de clãs.
- Missões diárias e semanais, Vínculo com árvore de talentos, equipamento da Forja.
- Oficina de Foco, Caderno, Mapa renovado, registro de humor e novos minijogos.
- Trilha sonora, tour de boas-vindas com o corvo Rook e entrada em inglês primeiro.

## 2026-09-28 — Catálogo de atividades curado (F1–F4)

- **Onboarding com sugestão inicial**: além das perguntas abertas de sempre
  (`soulGoal`/`soulStruggle`), agora existe um convite curto — áreas a
  melhorar, dificuldades e forças, de escolha múltipla (até 3 cada) — que
  termina numa tela de "ponto de partida" com 3–5 atividades sugeridas,
  todas ajustáveis ("trocar") antes de confirmar. Roda **uma vez só**, tanto
  para quem cria o pet agora quanto para quem já joga (jogadores antigos
  recebem o convite na próxima abertura, sem perder nenhuma atividade que já
  tinham).
- **"+" abre o Catálogo, não mais direto o formulário em branco**: busca,
  abas por área da vida, cada item com "por que funciona" em 1 linha e a
  fonte por trás. "Algo que não está aqui?" continua levando ao formulário de
  sempre (criar do zero), agora atrás desse botão.
- **Itens da área "Mente" derivados de TCC** (registrar um pensamento
  difícil, encarar de leve algo que se evita) exigem um toque em "Entendi"
  num aviso com o CVV (188) e a emergência (192), e contam com peso ZERO na
  meta do dia — evitá-los nunca custa coração.
- Nenhum campo novo quebra saves antigos; nenhuma atividade existente é
  apagada ou alterada por este trabalho.

Documentação: `docs/PLANO-CATALOGO-ATIVIDADES.md`,
`docs/CATALOGO-EVIDENCIAS.md`, `docs/reviews/2026-09-28-catalogo-psicologia.md`.

## [1.0.0] - 2024-12-28

### 🎉 Sistema de Progressão por Required/Cap

#### Added
- **Sistema de Required Fixo**: Cada forma evolutiva agora tem um número fixo de atividades necessárias por dia
- **Sistema de Cap Crescente**: Limite de atividades cadastradas aumenta com evolução mas nunca diminui
- **Campo `maxActivityCap`**: Adicionado ao GameState para tracking de cap máximo desbloqueado
- **Barra de Energia Fixa**: Sempre mostra `required` segmentos, independente de atividades cadastradas
- **Documentação Completa**: BACKLOG.md e README.md criados

#### Changed
- **Lógica de Dia Perfeito**: Agora requer `dailyDone >= required` ao invés de 100% das atividades
- **Cálculo de Energia**: `totalSteps` agora usa `FORM_REQUIREMENTS[level].required`
- **ProgressInfo**: Mostra "X / Y (mínimo)" ao invés de "precisa 100%"
- **Árvore Evolutiva**: Simplificada para DigiEgg → Pichimon → Pukamon → Tapirmon → Champions → etc
- **HP por Forma**: Atualizado para usar `MAX_HP_BY_FORM` do progression.ts
- **Degeneração**: Agora dá metade dos dias necessários já preenchidos ao degenerar

#### Fixed
- **Posição dos Corações**: Movidos de canto superior direito para esquerdo
- **HP do DigiEgg**: Corrigido de 2 para 1 HP
- **Barra de Energia Visual**: Agora renderiza corretamente com gap de 6px e efeito glow
- **Dias da Semana**: Atividades criadas antes de Rookie agora têm todos os dias marcados por padrão
- **Perda de HP**: Agora perde corações inteiros ao invés de metade

#### Removed
- **Funções Deprecated**: `getBaseDaysForStage()` e `calculateDaysNeeded()` removidas

---

## [0.9.0] - 2024-12-27

### Interface do Digimon Refinada

#### Changed
- **Box Principal**: Cantos ajustados para `rounded-[10px]` com borda `1.1px solid #1F2A39`
- **Área do Partner**: Refinamentos de proporção e posicionamento
- **Largura da Barra de Energia**: Reduzida para 26px fixos
- **ChatBox**: Removido círculo decorativo do microfone

#### Fixed
- **Sistema de Corações**: Agora perde inteiros ao invés de metade
- **Barra de Energia**: Corrigido de `w-3` para `w-full` no componente EnergyBar

---

## [0.8.0] - 2024-12-26

### Sistema de Onboarding Completo

#### Added
- **Tela de Boas-vindas**: Background específico e input de nome
- **Modal Adaptado**: Primeira atividade criada através de modal personalizado
- **Textos Personalizados**: Mensagens de boas-vindas contextuais

#### Removed
- **Atividades Padrão**: Eliminadas todas as tarefas "nativas" pré-criadas

---

## [0.7.0] - 2024-12-25

### Sistema de Chat com IA

#### Added
- **Chat Integrado**: Comunicação com Digimon usando API Groq
- **Criação Automática de Atividades**: IA gera atividades via chat
- **Configurações de IA**: Modal para ajustar preferências da IA
- **Sistema de Skins**: Múltiplas aparências para o Digimon

---

## [0.6.0] - 2024-12-24

### Sistema de Atividades Reformulado

#### Added
- **Tasks vs Activities**: Checkbox único para tasks, seleção de dias para activities
- **Timer/Alarme**: Sistema sempre disponível para ambos os tipos
- **Ícones Automáticos**: Aplicados por categoria
- **Steps Opcionais**: Ambos os tipos podem ter etapas

#### Changed
- **Layout**: Migrado para full-screen
- **Grid de Dias**: Interface melhorada para seleção de dias da semana

---

## [0.5.0] - 2024-12-23

### Sistema de Evolução

#### Added
- **3 Branches**: Virus (Verde), Data (Azul), Vaccine (Amarelo)
- **Sistema de Atributos**: Categorias concedem pontos específicos
- **Evolução por Branch**: Caminho evolutivo determinado por pontos dominantes
- **Unlock System**: Rastreamento de formas desbloqueadas

---

## [0.4.0] - 2024-12-22

### Sistema de HP e Care

#### Added
- **Sistema de Corações**: HP visual com sprites pixel-art
- **Care Events**: Poop e food events aleatórios
- **Degeneração**: Perda de HP leva a formas anteriores
- **Restore HP**: HP restaurado ao evoluir

---

## [0.3.0] - 2024-12-21

### Sistema de Temas

#### Added
- **Tema Default**: Design moderno e clean
- **Tema Win98**: Estética Windows 98 retrô com efeitos CRT
- **Tema Glitch**: Visual cyberpunk com efeitos de distorção

---

## [0.2.0] - 2024-12-20

### Core Features

#### Added
- **CompanionHUD**: Área de exibição do Digimon
- **Animações**: Walking, squash/stretch, mood states
- **Daily Reset**: Sistema de reset à meia-noite
- **LocalStorage**: Persistência de dados
- **Sprites**: Múltiplas formas evolutivas

---

## [0.1.0] - 2024-12-19

### Initial Release

#### Added
- **Estrutura Base**: React + TypeScript + Tailwind
- **Supabase Integration**: Backend configurado
- **Activity System**: Criação e tracking de atividades
- **XP System**: Ganho de experiência básico

---

## Próximas Versões Planejadas

### [1.1.0] - Futuro
- [ ] Sons e efeitos sonoros
- [ ] Animações de evolução elaboradas
- [ ] Tutorial interativo
- [ ] Sistema de conquistas

### [1.2.0] - Futuro
- [ ] Exportar/importar dados
- [ ] Múltiplos slots de save
- [ ] Compartilhamento de progresso

### [2.0.0] - Futuro
- [ ] Multiplayer features
- [ ] Leaderboards
- [ ] Daily challenges
- [ ] Special events

---

## Formato do Changelog

Este changelog segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

### Tipos de Mudanças
- **Added** para novas funcionalidades
- **Changed** para mudanças em funcionalidades existentes
- **Deprecated** para funcionalidades que serão removidas
- **Removed** para funcionalidades removidas
- **Fixed** para correções de bugs
- **Security** para vulnerabilidades de segurança
