/**
 * COPY DA GUILDA — dono único (`docs/NARRATIVA-COPY-GUILDA.md`, 29/09/2026).
 *
 * Nenhum componente escreve texto de guilda solto no JSX: tudo o que o jogador
 * lê nasce aqui, com a chave do documento (`guild.*`) e o par [PT-BR, EN]. A
 * régua `src/components/guild/guildSemCobranca.contract.test.ts` varre esta
 * tabela contra o vocabulário vetado (LV-G1..G10) — inclusive "nenhum dígito
 * literal" (números vêm das constantes em `guildRules.ts`) e "nenhum `{n}` na
 * família do agregado".
 *
 * As linhas SILÊNCIO do documento NÃO têm chave: "não desenhar nada" é a
 * ausência do elemento, e uma chave com string vazia convidaria alguém a
 * renderizá-la.
 *
 * (Fatia B1: as chaves do Bosque por estágio, dos gestos, da cerimônia de marco e do
 * Mural vieram TODAS do documento — nenhuma é inventada.)
 *
 * ✅ As dez chaves que nasceram FORA das 149 (`guild.concha.*`, `guild.cenarios.titulo`,
 * `guild.help.concha.*`, `guild.gesto.recebido.agregado`, `guild.roda.voce/alguem`,
 * `guild.erro.tentar`) foram revisadas pelo `soulmon-narrative-critic` em 29/09/2026
 * (`docs/reviews/guilda/qa/L3-copy-critica.md`), estão FINAL e entraram no documento.
 * Chave nova nasce no documento primeiro; a régua reprova a que estiver só aqui.
 */
import type { Language } from './i18n';
import { GUILD_MAX_MEMBERS, type GroveStageId, type GuildGesture, type TideSize } from './guildRules';
import type { GuildErrorKind } from './community';
import { GUILD_COPY_CORE, STAGE_KEY, groveStageName, groveMarcoText, type GroveMarcoStage } from './guildCopyCore';

// A cerimônia e o App importam do núcleo (chunk de ENTRADA); a folha, daqui. Reexportado por compat.
export { groveStageName, groveMarcoText, type GroveMarcoStage };

export const GUILD_COPY = {
  // ── O MÍNIMO da entrada (cerimônia, aviso da Home, nome da Concha): vive em `guildCopyCore.ts` ──
  ...GUILD_COPY_CORE,
  // ── Mapa: NPC e lotes (§1) ─────────────────────────────────────────────
  'guild.npc.hall': ['Algumas criaturas cuidam de um bosque juntas. Ele só cresce.', 'Some creatures keep a grove together. It only grows.'],
  'guild.npc.feira': ['Toda semana algo chega da névoa. A roda chega até ele.', 'Every week something comes in from the mist. The circle reaches it.'],
  // ── A CASA (guilda-lancamento PR2): árvore mecânica + cristal que cresce com o que a roda faz junto ──
  'guild.casa.titulo': ['Casa', 'House'],
  'guild.aria.casa': ['A casa da roda: {estagio}', 'The circle’s house: {estagio}'],
  'guild.casa.nivel.fagulha': ['Fagulha', 'Spark'],
  'guild.casa.nivel.haste': ['Haste', 'Rod'],
  'guild.casa.nivel.latao': ['Folhas de latão', 'Brass leaves'],
  'guild.casa.nivel.flores': ['Flores', 'Blooms'],
  'guild.casa.nivel.cristais': ['Cristais', 'Crystals'],
  'guild.casa.nivel.aurora': ['Aurora', 'Dawn'],
  'guild.casa.linha.fagulha': ['Uma faísca no centro, esperando.', 'A spark at the center, waiting.'],
  'guild.casa.linha.haste': ['Uma haste de metal sobe do chão.', 'A metal rod rises from the ground.'],
  'guild.casa.linha.latao': ['A árvore abriu folhas de latão.', 'The tree opened brass leaves.'],
  'guild.casa.linha.flores': ['Nasceram flores entre as engrenagens.', 'Flowers grew between the gears.'],
  'guild.casa.linha.cristais': ['Cristais brotam ao redor do coração da casa.', 'Crystals sprout around the heart of the house.'],
  'guild.casa.linha.aurora': ['Tudo na casa brilha.', 'Everything in the house glows.'],
  'guild.casa.seiva': ['Evolução da seiva do clã (não é o crescimento da planta)', 'Clan sap evolution (not the plant’s growth)'],
  'guild.casa.perto': ['A casa está perto de virar {estagio}.', 'The house is close to becoming {estagio}.'],
  'guild.casa.regra': ['A roda cuida da casa junto: Bits trazidos, missões e guerras fazem a árvore crescer. Ela só cresce.', 'The circle tends the house together: Bits brought, missions and wars make the tree grow. It only grows.'],
  'guild.casa.doar.titulo': ['Trazer Bits', 'Bring Bits'],
  // W14b: o total de Bits do clã (um número do clã; nunca por pessoa).
  'guild.casa.bits.total': ['Bits do clã', 'Clan Bits'],
  'guild.bosque.predios.titulo': ['Cuidar do bosque', 'Tend the grove'],
  'guild.casa.doar.botao': ['Trazer', 'Bring'],
  'guild.casa.doar.ok': ['A casa recebeu o que você trouxe.', 'The house received what you brought.'],
  'guild.casa.doar.teto': ['Por hoje, é o bastante. A casa agradece.', 'That’s enough for today. The house is grateful.'],
  'guild.buffs.ok': ['O clã ganhou um Buff.', 'The clan has a new Buff.'],
  'guild.casa.doar.semBits': ['Você não tem Bits para trazer agora.', 'You have no Bits to bring right now.'],
  'guild.casa.slot.titulo': ['Seu cantinho na casa', 'Your corner of the house'],
  'guild.casa.slot.vazio': ['Um item seu pode morar aqui.', 'An item of yours can live here.'],
  'guild.casa.slot.escolher': ['Pôr um item', 'Place an item'],
  'guild.casa.slot.tirar': ['Levar de volta', 'Take it back'],
  'guild.casa.slot.aviso': ['Enquanto estiver na casa, o item não aparece no seu cenário.', 'While it’s in the house, the item doesn’t show in your own scene.'],
  'guild.casa.slot.nenhum': ['Você não tem itens livres para pôr.', 'You have no free items to place.'],
  'guild.casa.slot.ok': ['Seu item está na casa.', 'Your item is in the house.'],
  'guild.casa.slot.volta': ['Seu item voltou para você.', 'Your item came back to you.'],
  // ── A MISSÃO (guilda-lancamento PR3): o antigo circo/Feira vira investigação do Soulmon ──
  'guild.missao.titulo': ['Missão', 'Mission'],
  'guild.missao.mandar': ['Mandar investigar', 'Send to investigate'],
  'guild.missao.investigar': ['Investigar', 'Investigate'],
  'guild.missao.volteAmanha': ['Volte amanhã', 'Come back tomorrow'],
  // PENDENTE (decidida pelo dono em 23/11/2026; ainda não está em docs/NARRATIVA-COPY-GUILDA.md)
  'guild.feira.recuou.curto': ['O fenômeno voltou para a névoa.', 'The phenomenon went back into the mist.'],
  'guild.missao.historia': ['A feira abriu e algo chegou da névoa. Seu Soulmon vai ver de perto o que é e volta com o que achar. O que ele achar, a roda leva para a casa.', 'The fair opened and something came in from the mist. Your Soulmon goes to take a close look and comes back with what it finds. What it finds, the circle carries to the house.'],
  'guild.missao.fora': ['Seu Soulmon foi investigar. Volta às {hora}, em {min} min.', 'Your Soulmon went to investigate. Back at {hora}, in {min} min.'],
  'guild.missao.registrando': ['Seu Soulmon voltou. Estou buscando o que ele achou…', 'Your Soulmon is back. Fetching what it found…'],
  'guild.missao.verAchado': ['Ver o que ele achou', 'See what it found'],
  'guild.missao.volta.titulo': ['Seu Soulmon voltou da investigação.', 'Your Soulmon is back from investigating.'],
  'guild.missao.volta.cla': ['Para o clã: o que ele achou foi para a roda e regou a casa.', 'For the clan: what it found went into the circle and watered the house.'],
  'guild.missao.volta.eu': ['Para você: um lugar no resgate da semana. Se a roda desfizer {nome}, você colhe Honra e, às vezes, a Concha da Maré. Se não, nada se perde.', 'For you: a place in this week’s rescue. If the circle undoes {nome}, you gather Honor and, now and then, the Tide Shell. If not, nothing is lost.'],
  'guild.missao.proxima': ['Nada para fazer agora. A próxima ação libera amanhã, às {hora} (em {min}).', 'Nothing to do right now. The next action unlocks tomorrow at {hora} (in {min}).'],
  'guild.missao.escapou': ['O inimigo apareceu, mas escapou. Mande seu Soulmon investigar de novo e vença no mesmo dia.', 'The enemy showed up, but it escaped. Send your Soulmon to investigate again and win on the same day.'],
  'guild.missao.regra': ['Algo misterioso chegou. Mande seu Soulmon investigar: ele some da Home por um tempo e volta. Cada volta ajuda a roda e a casa. Uma por dia.', 'Something mysterious has arrived. Send your Soulmon to investigate: it leaves the Home for a while and comes back. Each return helps the circle and the house. One a day.'],
  'guild.misterio.fim.honra': ['O Mistério da feira foi encerrado; sua recompensa virou {n} Honra.', 'The fair’s Mystery has ended; your reward became {n} Honor.'],
  'guild.misterio.fim.bits': ['O Mistério da feira foi encerrado; sua recompensa virou {n} Bits.', 'The fair’s Mystery has ended; your reward became {n} Bits.'],
  // ── A GUERRA DE GUILDA (guilda-lancamento PR4): 4×4, pareada por tamanho, resolvida no servidor ──
  'guild.guerra.titulo': ['Guerra de clã', 'Clan war'],
  'guild.guerra.regra': ['Seu esquadrão (você e até três aliados) enfrenta o de outro clã do mesmo tamanho. O servidor resolve cada confronto, e o resultado rega a casa, vença ou não. Uma guerra por dia.', 'Your squad (you and up to three allies) faces another clan’s squad of the same size. The server settles each bout, and the result waters the house, win or not. One war a day.'],
  'guild.guerra.buscar': ['Procurar um clã rival', 'Look for a rival clan'],
  'guild.guerra.esperando': ['Seu esquadrão espera um clã do mesmo tamanho. O resultado chega sozinho.', 'Your squad is waiting for a clan of the same size. The result arrives on its own.'],
  'guild.guerra.pequena': ['Para a guerra são precisas ao menos duas pessoas com ficha de luta.', 'A war needs at least two people with a fighter sheet.'],
  'guild.guerra.semcla': ['A guerra é do clã. Entre num clã para lutar.', 'The war belongs to the clan. Join a clan to fight.'],
  'guild.guerra.hoje': ['Hoje a guerra já aconteceu.', 'Today’s war has already happened.'],
  'guild.guerra.semReplay': ['O replay não está mais disponível.', 'The replay is no longer available.'],
  'guild.guerra.resultado.win': ['Seu clã venceu a guerra!', 'Your clan won the war!'],
  'guild.guerra.resultado.draw': ['Empate com {nome}!', 'Draw against {nome}!'],
  'guild.guerra.resultado.loss': ['{nome} venceu a guerra!', '{nome} won the war!'],
  'guild.guerra.resultado.recompensa': ['Recompensa: {n} de seiva', 'Reward: {n} sap'],
  'guild.guerra.duelo.win': ['Confronto vencido', 'Bout won'],
  'guild.guerra.duelo.draw': ['Confronto empatado', 'Bout drawn'],
  'guild.guerra.duelo.loss': ['Confronto do outro lado', 'Bout went the other way'],
  'guild.aria.guerra': ['Um esquadrão da roda diante do esquadrão de um clã rival', 'A squad from the circle facing a rival clan’s squad'],
  // ── OS PRÉDIOS DO CLÃ (D-09, D-10/11, D-14..D-18): Informações, Praça, Plantio, Mistério ──
  'guild.info.titulo': ['Informações do clã', 'Clan info'],
  'guild.info.membros': ['Membros', 'Members'],
  'guild.info.nivel': ['Nível do clã: {estagio}', 'Clan level: {estagio}'],
  'guild.predios.titulo': ['Prédios do clã', 'Clan buildings'],
  'guild.predios.fechar': ['Fechar', 'Close'],
  'guild.cla.carregando': ['Abrindo…', 'Opening…'],
  'guild.cla.erro': ['Não deu para abrir agora. Tente de novo em instantes.', 'Couldn’t open that right now. Try again in a moment.'],
  'guild.cla.recebeu.bits': ['Você recebeu {bits} Bits.', 'You received {bits} Bits.'],
  'guild.cla.recebeu.item': ['Você recebeu: {nome}.', 'You received: {nome}.'],
  'guild.cla.recebeu.comida': ['Você recebeu uma comida.', 'You received a food item.'],
  'guild.cla.item.chip.power': ['Chip de Poder', 'Power Chip'],
  'guild.cla.item.chip.harmony': ['Chip de Harmonia', 'Harmony Chip'],
  'guild.cla.item.chip.benevolence': ['Chip de Benevolência', 'Benevolence Chip'],
  // Praça
  'guild.praca.titulo': ['Praça', 'Square'],
  'guild.praca.aria': ['A praça do clã: quatro lugares para decorar juntos', 'The clan’s square: four places to decorate together'],
  'guild.praca.regra': ['Qualquer pessoa do clã pode pôr, trocar ou tirar um item nos quatro lugares da praça. Dá para mandar um presente por dia a cada pessoa; ele abre quando ela quiser.', 'Anyone in the clan can place, swap or remove an item in the square’s four spots. You can send each person one gift a day; it opens whenever they like.'],
  'guild.praca.lugar': ['Lugar {nome}', 'Spot {nome}'],
  'guild.praca.lugar.vazio': ['Livre', 'Free'],
  'guild.praca.lugar.pos': ['Pôr um item', 'Place an item'],
  'guild.praca.lugar.trocar': ['Trocar', 'Swap'],
  'guild.praca.lugar.tirar': ['Tirar', 'Remove'],
  'guild.praca.lugar.nenhum': ['Você não tem itens livres para pôr.', 'You have no free items to place.'],
  'guild.praca.lugar.ok': ['O lugar da praça mudou.', 'The square’s spot changed.'],
  'guild.praca.presente.titulo': ['Enviar um presente', 'Send a gift'],
  'guild.praca.presente.enviar': ['Enviar presente', 'Send gift'],
  'guild.praca.presente.enviado': ['Presente enviado hoje', 'Gift sent today'],
  'guild.praca.presente.aria': ['Enviar presente para {nome}', 'Send a gift to {nome}'],
  'guild.praca.presente.ok': ['O presente está a caminho.', 'The gift is on its way.'],
  'guild.praca.presente.sozinho': ['Quando houver mais alguém no clã, dá para mandar presentes.', 'Once someone else joins the clan, you can send gifts.'],
  'guild.praca.recebidos.titulo': ['Presentes recebidos', 'Gifts received'],
  'guild.praca.recebidos.de': ['De {nome}', 'From {nome}'],
  'guild.praca.abrir': ['Abrir', 'Open'],
  'guild.praca.abrir.aria': ['Abrir o presente de {nome}', 'Open the gift from {nome}'],
  // Plantio
  'guild.plantio.titulo': ['Plantio', 'Garden'],
  'guild.plantio.aria': ['O plantio do clã: {nome}', 'The clan’s garden: {nome}'],
  'guild.plantio.regra': ['O clã cuida de uma planta por vez, uma por estação, e a próxima só começa quando a atual amadurece. Ela cresce nos dias em que boa parte do clã rega e alguém a defende. Dia sem cuidado só atrasa; a planta nunca morre. Madura, rende um fruto por pessoa por semana: comida para a Mochila, que alimenta e devolve energia.', 'The clan tends one plant at a time, one per season, and the next one only starts when the current one is ripe. It grows on days when a good part of the clan waters it and someone defends it. A day without care only delays it; the plant never dies. Once ripe, it gives one fruit per person a week: food for your bag that feeds and gives back energy.'],
  'guild.plantio.estacao.primavera': ['Primavera', 'Spring'],
  'guild.plantio.estacao.verao': ['Verão', 'Summer'],
  'guild.plantio.estacao.outono': ['Outono', 'Autumn'],
  'guild.plantio.estacao.inverno': ['Inverno', 'Winter'],
  'guild.plantio.especie.cerejeira': ['Cerejeira e acácia', 'Cherry and acacia'],
  'guild.plantio.especie.cacto': ['Cacto e coqueiro', 'Cactus and coconut palm'],
  'guild.plantio.especie.abobora': ['Abóbora', 'Pumpkin'],
  'guild.plantio.especie.pinheiro': ['Pinheiro', 'Pine tree'],
  'guild.plantio.estagio.0': ['Semente', 'Seed'],
  'guild.plantio.estagio.1': ['Broto', 'Sprout'],
  'guild.plantio.estagio.2': ['Muda', 'Seedling'],
  'guild.plantio.estagio.3': ['Quase no ponto', 'Almost ripe'],
  'guild.plantio.estagio.4': ['Madura', 'Ripe'],
  'guild.plantio.vazio': ['A terra desta estação está pronta para receber uma planta.', 'This season’s soil is ready for a plant.'],
  'guild.plantio.atrasada': ['A planta espera por cuidado. Ela só não avança; nada se perde.', 'The plant is waiting for care. It simply doesn’t advance; nothing is lost.'],
  'guild.plantio.arvore': ['Árvore do clã', 'Clan tree'],
  'guild.plantio.nivel': ['Nível', 'Level'],
  'guild.plantio.fruto': ['Fruto', 'Fruit'],
  'guild.plantio.plantar': ['Plantar a próxima árvore', 'Plant the next tree'],
  'guild.plantio.melhorar': ['Melhorar a árvore desta estação', 'Upgrade this season’s tree'],
  'guild.plantio.tarefas': ['Complete as tarefas', 'Complete your tasks'],
  'guild.plantio.regar': ['Regar o Jardim', 'Water the Garden'],
  'guild.plantio.regado': ['Você regou hoje', 'You watered today'],
  'guild.plantio.proteger': ['Defender o jardim', 'Defend the garden'],
  'guild.plantio.defender': ['Defender o Jardim', 'Defend the Garden'],
  'guild.plantio.volteAmanha': ['Volte amanhã', 'Come back tomorrow'],
  'guild.casa.arvore.aria': ['A árvore do clã', 'The clan tree'],
  'guild.plantio.cuidar': ['Cuidar do jardim', 'Tend the garden'],
  'guild.plantio.atacada': ['O jardim está sendo atacado', 'The garden is being attacked'],
  'guild.plantio.defesa.aria': ['Os inimigos do jardim', 'The garden’s attackers'],
  'guild.plantio.defesa.lutar': ['Lutar', 'Fight'],
  'guild.plantio.defesa.perdeu': ['Não foi dessa vez. Pode tentar de novo, sem custo.', 'Not this time. You can try again, at no cost.'],
  'guild.plantio.protegido': ['Hoje a planta está protegida', 'The plant is guarded today'],
  'guild.plantio.colher': ['Colher o fruto', 'Harvest the fruit'],
  'guild.plantio.plantadaPor': ['Plantada por {nome}', 'Planted by {nome}'],
  'guild.plantio.plantadaPorVoce': ['Plantada por você', 'Planted by you'],
  'guild.plantio.crescimento': ['Crescimento da árvore', 'Tree growth'],
  'guild.plantio.colhido': ['Você já colheu esta semana', 'You already harvested this week'],
  'guild.plantio.ok.plantar': ['A planta da estação foi plantada.', 'The season’s plant is in the ground.'],
  'guild.plantio.ok.regar': ['Regada.', 'Watered.'],
  'guild.plantio.ok.proteger': ['A planta está protegida.', 'The plant is guarded.'],
  'guild.plantio.ok.colher': ['Fruto colhido.', 'Fruit harvested.'],
  // Mistério
  'guild.lote.hall.label': ['Salão do Clã', 'Clan Hall'],
  'guild.lote.hall.aria': ['Entrar no Salão do Clã', 'Enter the Clan Hall'],
  'guild.lote.feira.label': ['Feira', 'Fair'],
  'guild.lote.feira.aria': ['Entrar na Feira', 'Enter the Fair'],
  // ── Salão sem guilda, criar, código, entrar (§2) ───────────────────────
  'guild.salao.carregando': ['Procurando sua roda…', 'Looking for your circle…'],
  'guild.salao.vazio.corpo': ['Ainda sem roda. Abra uma clareira ou entre com um código.', 'No circle yet. Open a clearing, or join with a code.'],
  'guild.criar.botao': ['Criar uma roda', 'Create a circle'],
  'guild.criar.nome.label': ['Nome da roda', 'Circle name'],
  'guild.criar.nome.placeholder': ['Um nome para a roda', 'A name for the circle'],
  // FINAL (L5, 29/09): dica para o leitor de tela quando o botão Criar está inerte (QA L1 #7).
  'guild.criar.nome.dica': ['Dê um nome à roda.', 'Give the circle a name.'],
  'guild.criar.codigo.corpo': ['Compartilhe este código com até {n} pessoas.', 'Share this code with up to {n} people.'],
  'guild.criar.compartilhar': ['Compartilhar código', 'Share code'],
  'guild.codigo.copiar': ['Copiar código', 'Copy code'],
  'guild.codigo.copiado': ['Copiado', 'Copied'],
  'guild.codigo.label': ['Código do clã', 'Clan Code'],
  'guild.entrar.botao.abrir': ['Entrar com um código', 'Join with a code'],
  'guild.entrar.codigo.label': ['Código', 'Code'],
  // FINAL (L5, 29/09): por que o botão Entrar está inerte com menos caracteres; `{n}` vem de `GUILD_CODE_LENGTH`.
  'guild.entrar.codigo.dica': ['O código tem {n} caracteres.', 'The code has {n} characters.'],
  'guild.entrar.botao': ['Chegar à roda', 'Join the circle'],
  'guild.erro.nome': ['O nome não pode ter contato nem link.', "Names can't carry contacts or links."],
  'guild.erro.codigo': ['Esse código não abriu nenhuma clareira.', "That code didn't open any clearing."],
  // ── PROCURAR CLÃ (REGISTRO §203): diretório + pedido aprovado pelo anfitrião ──
  'guild.procurar.botao.abrir': ['Procurar um clã', 'Find a clan'],
  'guild.procurar.titulo': ['Clãs com lugar', 'Clans with room'],
  'guild.procurar.vazio': ['Nenhum clã com lugar agora. Você pode criar o seu.', 'No clan has room right now. You can start your own.'],
  'guild.procurar.tamanho': ['{n} de {max}', '{n} of {max}'],
  'guild.procurar.pedir': ['Pedir para entrar', 'Request to join'],
  'guild.procurar.cheiosTitulo': ['Clãs cheios', 'Full clans'],
  'guild.procurar.cheia': ['Cheia', 'Full'],
  'guild.procurar.pendente': ['Pedido enviado a {nome}. Quem cuida do clã decide.', 'Request sent to {nome}. The clan host decides.'],
  'guild.procurar.pendente.semNome': ['Pedido enviado. Quem cuida do clã decide.', 'Request sent. The clan host decides.'],
  'guild.procurar.cancelar': ['Cancelar pedido', 'Cancel request'],
  'guild.procurar.erro.sumiu': ['Esse clã não está mais na lista.', 'That clan is no longer listed.'],
  'guild.procurar.erro.outro': ['Você já pediu para entrar em outro clã.', 'You already asked to join another clan.'],
  'guild.procurar.erro.fechado': ['Esse clã não está recebendo pedidos agora.', 'That clan isn’t taking requests right now.'],
  'guild.pedidos.abertos': ['Aceitar pedidos', 'Accept requests'],
  'guild.pedidos.abertos.nota': ['Desligado, o clã some da lista. O código continua valendo.', 'When off, the clan leaves the list. The code still works.'],
  'guild.pedidos.titulo': ['Pedidos para entrar', 'Requests to join'],
  'guild.pedidos.semNome': ['Alguém', 'Someone'],
  'guild.pedidos.aceitar': ['Aceitar', 'Accept'],
  'guild.pedidos.recusar': ['Recusar', 'Decline'],
  'guild.pedidos.aria': ['Pedido de {nome}', 'Request from {nome}'],
  'guild.erro.cheia': ['Esta roda está cheia.', 'This circle is full.'],
  'guild.erro.jaEmOutra': ['Esta conta já tem uma roda.', 'This account already has a circle.'],
  'guild.erro.colisao': ['Tente de novo.', 'Try once more.'],
  'guild.erro.semRede': ['Sem conexão. Nada mudou.', 'No connection. Nothing changed.'],
  'guild.erro.semLogin': ['Entre na sua conta para chegar a uma roda.', 'Sign in to reach a circle.'],
  // Demo sem conta (do documento, §2): acompanha o `UnlockNudge`, que nunca abre sozinho.
  'guild.erro.demo': ['Crie uma conta para ter uma roda.', 'Create an account to have a circle.'],
  'guild.erro.muitosToques': ['Muitos toques seguidos. Tente daqui a pouco.', 'Too many taps in a row. Try again shortly.'],
  'guild.erro.generico': ['Não deu certo agora. Tente de novo.', "That didn't work. Try again."],
  // FINAL (L3, 29/09): o botão da tela de carga que falhou.
  'guild.erro.tentar': ['Tentar de novo', 'Try again'],
  // FINAL (L5, 29/09): o caminho do 401 até a tela de entrar (Configurações).
  'guild.erro.entrar': ['Entrar na conta', 'Sign in'],
  // ── Bosque: só o que a fatia A desenha (§3) ────────────────────────────
  'guild.bosque.titulo': ['Bosque', 'Grove'],
  // Clan Hall: a árvore mora no Grove; aqui só a porta.
  // O panorama (18/10/2026): tela cheia, 4 árvores, uma por estação.
  'guild.bosque.entrar': ['Entrar no bosque', 'Enter the grove'],
  // D-49..D-53 (19/10/2026): o Bosque é UM cenário (Clã e panorama); os membros andam nele. Balões = banco FIXO, sem IA,
  // sem comparar nem cobrar ninguém. O nome do membro só aparece ao TOCAR, sem número.
  'guild.bosque.cena.aria': ['O bosque do clã, com as criaturas passeando', 'The clan grove, with the creatures strolling'],
  'guild.bosque.eu': ['Você', 'You'],
  'guild.bosque.fala.1': ['Que ventinho bom.', 'Nice breeze.'],
  'guild.bosque.fala.2': ['Essas folhas cheiram bem.', 'These leaves smell lovely.'],
  'guild.bosque.fala.3': ['Alguém viu uma borboleta?', 'Anyone seen a butterfly?'],
  'guild.bosque.fala.4': ['Aqui é tranquilo.', 'It is peaceful here.'],
  'guild.bosque.fala.5': ['Oi, amigo!', 'Hello, friend!'],
  'guild.bosque.fala.6': ['As árvores gostam de companhia.', 'The trees like company.'],
  'guild.bosque.fala.7': ['Vou dar uma voltinha.', 'Off for a little stroll.'],
  'guild.bosque.fala.8': ['Cheiro de terra molhada.', 'Smells like damp earth.'],
  'guild.bosque.panorama.aria': ['Panorama do bosque. Deslize para os lados ou use as setas do teclado.', 'Grove panorama. Swipe sideways or use the arrow keys.'],
  'guild.bosque.panorama.fechar': ['Fechar o bosque', 'Close the grove'],
  'guild.bosque.panorama.anterior': ['Ver à esquerda', 'View left'],
  'guild.bosque.panorama.proximo': ['Ver à direita', 'View right'],
  'guild.bosque.arvore.vazia': ['lugar vazio, esperando o plantio', 'empty spot, waiting to be planted'],
  'guild.bosque.nivel.0': ['Vazio', 'Empty'],
  'guild.bosque.nivel.1': ['Broto', 'Sprout'],
  'guild.bosque.nivel.2': ['Pequena', 'Small'],
  'guild.bosque.nivel.3': ['Média', 'Medium'],
  'guild.bosque.nivel.4': ['Completa', 'Complete'],
  'guild.bosque.nivel.5': ['Aperfeiçoada', 'Perfected'],
  'guild.bosque.fio.hoje': ['O seu fio firmou hoje.', 'Your strand settled today.'],
  'guild.bosque.fio.botao': ['Firmar meu fio', 'Settle my strand'],
  'guild.bosque.fio.toast': ['Um fio firmou no bosque.', 'A strand settled in the grove.'],
  // Chave ÚNICA do agregado: sem número, sem variante por quantidade (`{n}` proibido).
  'guild.bosque.agregado.um': ['Hoje o bosque recebeu fios.', 'The grove took in strands today.'],
  'guild.bosque.regra': [
    'Um fio firma quando alguém da roda alcança a própria meta do dia. O bosque só cresce.',
    'A strand settles when someone in the circle reaches their own goal for the day. The grove only grows.',
  ],
  'guild.bosque.estagio.clareira.linha': ['Chão aberto. Os primeiros fios firmaram.', 'Open ground. The first strands have settled.'],
  'guild.bosque.estagio.ramagem.linha': ['A videira achou onde se apoiar.', 'The vine found something to hold.'],
  'guild.bosque.estagio.copa.linha': ['A videira fechou por cima.', 'The vine closed overhead.'],
  'guild.bosque.estagio.mata.linha': ['Camadas sobre camadas.', 'Layer over layer.'],
  'guild.bosque.estagio.bosqueAntigo.linha': ['O cobre tomou o chão. A luz chega filtrada.', 'Copper took the ground. Light comes through filtered.'],
  // Faixa BINÁRIA (perto/silêncio): nunca barra de razão exata, nunca tempo estimado (parecer do guarda, 29/09).
  'guild.bosque.perto': ['Perto de {estagio}.', 'Near {estagio}.'],
  // ── Roda (§4) ──────────────────────────────────────────────────────────
  'guild.roda.titulo': ['Membros', 'Members'],
  'guild.roda.contagem': ['{n} na roda', '{n} in the circle'],
  'guild.roda.presente': ['no bosque hoje', 'in the grove today'],
  // Gestos: três fixos, anônimos, para a roda inteira. Sem texto livre, sem push.
  'guild.gesto.titulo': ['Gestos', 'Gestures'],
  'guild.gesto.aceno.nome': ['Aceno', 'Wave'],
  'guild.gesto.luz.nome': ['Luz', 'Light'],
  'guild.gesto.descanso.nome': ['Descanso', 'Rest'],
  'guild.gesto.aceno.enviado': ['Aceno enviado.', 'Wave sent.'],
  'guild.gesto.luz.enviado': ['Luz enviada.', 'Light sent.'],
  'guild.gesto.descanso.enviado': ['Descanso enviado.', 'Rest sent.'],
  'guild.gesto.aceno.recebido': ['Alguém acenou para a roda.', 'Someone waved at the circle.'],
  'guild.gesto.luz.recebido': ['Alguém deixou uma luz.', 'Someone left a little light.'],
  'guild.gesto.descanso.recebido': ['Alguém desejou bom descanso.', 'Someone wished everyone a good rest.'],
  // FINAL (L3, 29/09): numa roda de 2 o servidor NÃO manda o TIPO do gesto recebido (B5), só que
  // chegou algum. "Deixou" (não "fez") segue o verbo de `.luz.recebido` e evita a leitura de "gesto" ofensivo.
  'guild.gesto.recebido.agregado': ['Alguém deixou um gesto para a roda.', 'Someone left a gesture for the circle.'],
  // FINAL (L3, 29/09; já existiam no CoopPanel).
  'guild.roda.voce': ['· você', '· you'],
  'guild.roda.alguem': ['Alguém', 'Someone'],
  // ── Cerimônia e aviso de marco (§5) ────────────────────────────────────
  // ── Mural (§7) ─────────────────────────────────────────────────────────
  'guild.mural.titulo': ['Mural', 'Wall'],
  'guild.mural.marco': ['{estagio}, {data}', '{estagio}, {data}'],
  'guild.mural.mare': ['Floração colhida, {data}', 'Bloom gathered, {data}'],
  'guild.mural.mare.tamanho.petala': ['Pétala', 'Petal'],
  'guild.mural.mare.tamanho.corola': ['Corola', 'Corolla'],
  'guild.mural.mare.tamanho.floracao': ['Floração cheia', 'Full bloom'],
  // ── Feira (§6) ─────────────────────────────────────────────────────────
  'guild.feira.titulo': ['Feira', 'Fair'],
  // FINAL (L5, 29/09): a Feira sem roda explica o que é antes do formulário (QA L3 B9).
  'guild.feira.semroda': ['A Feira é da roda: toda semana algo chega da névoa, e a roda o recebe.', 'The Fair belongs to the circle: every week something comes in from the mist, and the circle receives it.'],
  // G4 (02/10/2026): a legenda de UMA linha no topo da sala — o dono não entendia o que a Feira é.
  // Sem número e sem "golpe/dano/quem": a régua da sala (GuildSheet.feira.render.test) varre isso.
  // A8 (rodada 7, 04/10/2026): o dono seguia sem entender a Feira. Três frases curtas para um leigo, dentro do
  // InfoTip ÚNICO da sala: o que é, o que o jogador faz, o que ganha. Mesma régua: sem número, "golpe", "vida", "quem".
  'guild.feira.legenda': ['A Feira é uma tarefa da semana feita em roda. Toda semana chega da névoa um fenômeno, e a sua roda (o grupo do app) precisa desfazê-lo junta.', 'The Fair is a weekly task done as a circle. Every week a phenomenon comes in from the mist, and your circle (your group in the app) has to undo it together.'],
  'guild.feira.como': ['Uma vez por dia, cada pessoa faz a própria rodada no botão abaixo. Cada rodada enfraquece o fenômeno; somadas, ele se desfaz.', "Once a day, each person takes their own round with the button below. Each round weakens the phenomenon; added up, it comes apart."],
  'guild.feira.ganho': ['Ganha-se Honra (a moeda dos enfeites) e, às vezes, a Concha da Maré, decoração do bosque. Se o fenômeno voltar à névoa, nada se perde.', 'You get Honor (the currency for decor) and, now and then, the Tide Shell, a grove decoration. If the phenomenon goes back into the mist, nothing is lost.'],
  'guild.feira.aberta.mundo': ['A maré abriu a Feira. Algo chegou da névoa.', 'The tide opened the Fair. Something came in from the mist.'],
  'guild.feira.fenomeno.nevoa.nome': ['Névoa', 'Mist'],
  'guild.feira.fenomeno.nevoa.linha': ['Uma camada que não assentou.', "A layer that hasn't settled."],
  'guild.feira.fenomeno.mare.nome': ['Maré alta', 'High tide'],
  'guild.feira.fenomeno.mare.linha': ['A maré subiu além do lugar dela.', 'The tide rose past its place.'],
  'guild.feira.fenomeno.estatica.nome': ['Estática', 'Static'],
  'guild.feira.fenomeno.estatica.linha': ['A Malha chiou fora de fase.', 'The Mesh hissed out of phase.'],
  'guild.feira.fenomeno.enxame.nome': ['Enxame', 'Swarm'],
  'guild.feira.fenomeno.enxame.linha': ['Camadas soltas, todas juntas.', 'Loose layers, all together.'],
  // `{cheio}`/`{piso}` vêm de `RAID_EMBLEMS`/`RAID_EMBLEMS_FLOOR` — nunca literal.
  'guild.feira.sobria': ['Uma rodada por dia. Semana dissipada: {cheio} de Honra. Se o fenômeno voltar à névoa: {piso}.', 'One round a day. Cleared week: {cheio} Honor. If the phenomenon goes back to the mist: {piso}.'],
  'guild.feira.rodada.botao': ['Fazer minha rodada', 'Take my round'],
  'guild.feira.rodada.feita': ['A sua rodada chegou até ele.', 'Your round reached it.'],
  'guild.feira.dissipado.mundo': ['O fenômeno se desfez diante da roda.', 'The phenomenon came apart before the circle.'],
  'guild.feira.recuou.mundo': ['O fenômeno voltou para a névoa. O bosque segue como estava.', 'The phenomenon went back into the mist. The grove stays as it was.'],
  'guild.feira.colher.botao': ['Colher', 'Collect'],
  'guild.feira.colhido': ['{n} de Honra colhida.', '{n} Honor collected.'],
  // FINAL (L3, 29/09): a peça da maré. `nome`/`desc` espelham `GUILD_ITEMS` (shop.ts).
  'guild.concha.chegou': ['A maré deixou uma Concha da Maré. Já está em Decoração.', 'The tide left a Tide shell. It is now under Decor.'],
  'guild.help.concha.termo': ['Concha da Maré', 'Tide shell'],
  'guild.help.concha.def': ['Cada {n} Feiras dissipadas rendem uma Concha da Maré, peça de decoração de quem colhe. Ela marca o que a roda fez junta, nunca uma pessoa.', 'Every {n} cleared Fairs bring a Tide shell, a decor piece for whoever collects. It marks what the circle did together, never one person.'],
  // Título da prateleira de posse (cenários do bosque + Concha): "do bosque", não "da sua roda" — a
  // posse fica com quem segue o próprio caminho (G12), e "sua roda" seria falso para essa pessoa.
  'guild.cenarios.titulo': ['Do bosque', 'From the grove'],
  // ── Ajustes e saída (§8) ───────────────────────────────────────────────
  'guild.ajustes.aria': ['Ajustes da roda', 'Circle settings'],
  'guild.ajustes.rotulo': ['Ajustes', 'Settings'],
  'guild.ajustes.titulo': ['Ajustes', 'Settings'],
  'guild.ajustes.somenteAbriu': ['Só quem abriu a clareira vê estes ajustes.', 'Only whoever opened the clearing sees these settings.'],
  'guild.ajustes.renomear': ['Renomear', 'Rename'],
  'guild.ajustes.renomear.salvar': ['Salvar', 'Save'],
  'guild.ajustes.codigoNovo': ['Gerar código novo', 'Generate a new code'],
  'guild.ajustes.codigoNovo.nota': ['O código antigo deixa de abrir.', 'The old code stops opening.'],
  'guild.sair.botao': ['Seguir o próprio caminho', 'Go your own way'],
  'guild.sair.nota': ['O que firmou fica no bosque.', 'What settled stays in the grove.'],
  // ── Guilda esvaziada (§9) ──────────────────────────────────────────────
  'guild.esvaziada.mundo': ['Esta clareira voltou a ser Malha aberta.', 'This clearing is open Mesh again.'],
  // ── aria (§10) ─────────────────────────────────────────────────────────
  'guild.aria.salao': ['Salão do Clã', 'Clan Hall'],
  'guild.aria.roda': ['Roda', 'Circle'],
  'guild.aria.codigo.copiar': ['Copiar o código do clã', 'Copy the Clan Code'],
  'guild.aria.fio': ['Firmar meu fio de hoje', 'Settle my strand for today'],
  'guild.aria.bosque': ['Bosque da roda, estágio {estagio}', "The circle’s grove, stage {estagio}"],
  'guild.aria.gesto.enviar': ['Enviar {gesto} para a roda', 'Send {gesto} to the circle'],
  'guild.aria.gesto.enviado': ['{gesto} já enviado hoje', '{gesto} already sent today'],
  'guild.aria.mural': ['Mural da roda', "The circle’s wall"],
  'guild.aria.feira': ['Fenômeno da semana: {nome}', 'This week’s phenomenon: {nome}'],
  // FINAL (L5, 29/09): o estado do fenômeno no nome acessível do visor, sem HP nem "ferido" (QA L3 M2).
  'guild.aria.feira.ferido': ['Fenômeno da semana: {nome}, com luz passando entre as camadas.', 'This week’s phenomenon: {nome}, with light showing between its layers.'],
  'guild.aria.feira.dissipado': ['Fenômeno da semana: {nome}, desfeito.', 'This week’s phenomenon: {nome}, come apart.'],
  'guild.aria.rodada': ['Fazer minha rodada de hoje', 'Take my round for today'],
  // ── HelpModal e GuideModal (§11) ───────────────────────────────────────
  'guild.help.guilda.termo': ['Clã e roda', 'Clan and circle'],
  'guild.help.guilda.def': ['O Clã é o lugar; a roda é quem está nele. Até {max} pessoas (clãs que já eram maiores seguem com até {legado}), uma roda por pessoa, entrada só por código. Sem chat e sem aviso no celular.', 'The Clan is the place; the circle is who is in it. Up to {max} people (clans that were already bigger keep up to {legado}), one circle each, joining by code only. No chat and no phone notifications.'],
  'guild.help.bosque.termo': ['Bosque', 'Grove'],
  'guild.help.bosque.def': ['O bosque da roda tem estes estágios: Clareira, Ramagem, Copa, Mata e Bosque antigo. Só cresce, nunca encolhe.', 'The circle’s grove has these stages: Clearing, Boughs, Canopy, Thicket and Old grove. It only grows and never shrinks.'],
  'guild.help.fio.termo': ['Fio', 'Strand'],
  'guild.help.fio.def': ['Um fio firma quando alguém da roda alcança a própria meta do dia. É um por pessoa por dia, sem nome e sem peso.', 'A strand settles when someone in the circle reaches their own goal for the day. One per person per day, unnamed and unweighted.'],
  'guild.help.feira.termo': ['Feira', 'Fair'],
  'guild.help.feira.def': ['Toda semana chega um fenômeno da névoa. Cada pessoa faz uma rodada por dia. Semana dissipada rende {cheio} de Honra; se ele voltar à névoa, {piso}. A Feira não mexe no bosque.', 'Every week a phenomenon comes in from the mist. Each person takes one round a day. A cleared week pays {cheio} Honor; if it goes back to the mist, {piso}. The Fair never touches the grove.'],
  'guild.help.casa.termo': ['Casa', 'House'],
  'guild.help.casa.def': ['A casa é o cenário da roda: uma árvore mecânica com um cristal no centro. Bits, missões e guerras a fazem crescer. Cada pessoa pode pôr um item seu nela; lá, ele não aparece no seu cenário.', 'The house is the circle’s scene: a mechanical tree with a crystal at its center. Bits, missions and wars make it grow. Each person can place one of their items in it; there, it doesn’t show in their own scene.'],
  'guild.help.buffs.termo': ['Buffs do clã', 'Clan Buffs'],
  'guild.help.buffs.def': ['Os Bits que a roda traz, um grupo de cada vez e uma doação por pessoa por dia, enchem o tesouro do clã. Quem recebe a roda gasta o tesouro num Buff que vale para todos por uma semana: mais progresso de evolução, mais chance da Feira de verdade, mais achados na masmorra ou energia que volta mais rápido. Qualquer Bit do seu saldo pode ser doado.', 'The Bits the circle brings, one donation per person per day, fill the clan treasury. Whoever hosts the circle spends it on a Buff that works for everyone for a week: more evolution progress, a better chance of the real Fair, more finds in the dungeon, or energy that comes back faster. Any Bits in your balance can be donated.'],
  'guild.help.missao.termo': ['Missão', 'Mission'],
  'guild.help.missao.def': ['Todo dia a roda pode mandar o Soulmon investigar o que chegou da névoa. Ele some da Home por um tempo e volta; cada volta ajuda a roda e a casa.', 'Every day the circle can send its Soulmon to investigate what came in from the mist. It leaves the Home for a while and comes back; each return helps the circle and the house.'],
  'guild.help.guerra.termo': ['Guerra de clã', 'Clan war'],
  'guild.help.guerra.def': ['Uma vez por dia o esquadrão da roda, até quatro pessoas, enfrenta o de outro clã do mesmo tamanho. O servidor resolve, e a casa recebe seiva vença ou não.', 'Once a day the circle’s squad, up to four people, faces another clan’s squad of the same size. The server settles it, and the house gets sap win or not.'],
  'guild.help.mare.termo': ['Maré', 'Tide'],
  'guild.help.mare.def': ['Uma maré dura {semanas} semanas. Na virada, o que assentou fica no bosque.', 'A tide lasts {semanas} weeks. When it turns, what settled stays in the grove.'],
  'guild.guide.titulo': ['O Clã', 'The Clan'],
  'guild.guide.corpo': ['Uma roda cuida de um bosque junta. Ninguém vê quanto o outro fez. Seguir o próprio caminho é um toque e o que firmou fica. Nada aqui é vendido.', 'A circle keeps a grove together. Nobody sees how much anyone else did. Going your own way takes one tap and what settled stays. Nothing here is for sale.'],
  // CONVIDAR (§321, 13/11/2026): o botão do Salão e a folha de convite (busca enquanto digita).
  'guild.convidar.botao': ['Convidar', 'Invite'],
  'guild.convidar.titulo': ['Convidar para o clã', 'Invite to the clan'],
  'guild.convidar.corpo': ['Procure pelo começo do nome. A pessoa recebe uma carta do Papus com o nome do clã e o código.', 'Search by the start of the name. The person gets a letter from Papus with the clan name and code.'],
  'guild.convidar.campo': ['Nome da pessoa para convidar ao clã', 'Name of the person to invite to the clan'],
  'guild.convidar.placeholder': ['Começo do nome…', 'Start of the name…'],
  'guild.convidar.acao': ['Convidar', 'Invite'],
  'guild.convidar.acao.aria': ['Convidar {nome} para o clã', 'Invite {nome} to the clan'],
  'guild.convidar.enviando': ['Enviando…', 'Sending…'],
  'guild.convidar.enviado': ['Convite enviado', 'Invite sent'],
  'guild.convidar.membro': ['Já está na roda', 'Already in the circle'],
  'guild.convidar.outroCla': ['Já tem clã', 'Already in a clan'],
  'guild.convidar.cheio': ['O clã está cheio', 'The clan is full'],
  'guild.convidar.naoAchou': ['Não deu para convidar', "Couldn't invite"],
  'guild.convidar.muitos': ['Muitos convites. Espere um pouco.', 'Too many invites. Wait a bit.'],
  'guild.convidar.semRede': ['Sem conexão', 'No connection'],
  'guild.convidar.erro': ['Não foi agora. Tente de novo.', "Didn't go through. Try again."],
  'guild.convidar.fechar': ['Fechar', 'Close'],
} as const satisfies Record<string, readonly [string, string]>;

export type GuildKey = keyof typeof GUILD_COPY;

/** `{n}` e cia. vêm sempre de constantes ou da vista — nunca de texto à mão. */
export function guildText(language: Language, key: GuildKey, vars?: Record<string, string | number>): string {
  const [pt, en] = GUILD_COPY[key];
  const raw = language === 'pt-BR' ? pt : en;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** "Compartilhe este código com até {n} pessoas" — n = teto − 1 (quem criou já está). */
export const guildInviteRoom = (max: number = GUILD_MAX_MEMBERS) => max - 1;

/**
 * Cada tipo de erro tem a SUA chave — nada de frase genérica quando o servidor
 * disse o que houve. `noGuild` conta o fato (a clareira voltou a ser Malha
 * aberta) em vez de dizer que algo falhou; `notHost`/`invalidDay`/`server`/
 * `deleted` não têm frase do documento além da genérica.
 */
export const GUILD_ERROR_KEY = {
  login: 'guild.erro.semLogin',
  invalidCode: 'guild.erro.codigo',
  noGuild: 'guild.esvaziada.mundo',
  alreadyIn: 'guild.erro.jaEmOutra',
  full: 'guild.erro.cheia',
  collision: 'guild.erro.colisao',
  invalidClan: 'guild.procurar.erro.sumiu',
  requestPending: 'guild.procurar.erro.outro',
  requestsClosed: 'guild.procurar.erro.fechado',
  invalidName: 'guild.erro.nome',
  invalidDay: 'guild.erro.generico',
  // Três que a TELA nunca mostra como alerta (a folha recarrega em silêncio): a
  // meta de coração não bateu (silêncio, nunca frase), o gesto do dia já saiu
  // (o botão passa a "enviado") e um `kind` que o cliente nunca manda.
  goalNotMet: 'guild.erro.generico',
  invalidKind: 'guild.erro.generico',
  dailyLimit: 'guild.erro.generico',
  notHost: 'guild.erro.generico',
  rateLimit: 'guild.erro.muitosToques',
  deleted: 'guild.erro.generico',
  // A Feira: nenhum dos três é frase de tela (a folha relê ou fica em silêncio).
  raidClosed: 'guild.erro.generico',
  alreadyClaimed: 'guild.erro.generico',
  nothingToClaim: 'guild.erro.generico',
  unavailable: 'guild.erro.semRede',
  server: 'guild.erro.generico',
} as const satisfies Record<GuildErrorKind, GuildKey>;

// ── Nomes por id (estágio, gesto, tamanho de maré) ─────────────────────────
// Os ids do servidor são `bosque-antigo`, `aceno`… e as chaves do documento são
// camelCase; estes mapas são a ÚNICA ponte, e o tipo impede uma chave inventada.

export const groveStageLine = (language: Language, stage: GroveStageId): string =>
  guildText(language, `guild.bosque.estagio.${STAGE_KEY[stage]}.linha`);

export const guildGestureName = (language: Language, gesture: GuildGesture): string =>
  guildText(language, `guild.gesto.${gesture}.nome`);
export const guildGestureSent = (language: Language, gesture: GuildGesture): string =>
  guildText(language, `guild.gesto.${gesture}.enviado`);
export const guildGestureReceived = (language: Language, gesture: GuildGesture): string =>
  guildText(language, `guild.gesto.${gesture}.recebido`);

export const tideSizeName = (language: Language, size: TideSize): string =>
  guildText(language, `guild.mural.mare.tamanho.${size}`);
