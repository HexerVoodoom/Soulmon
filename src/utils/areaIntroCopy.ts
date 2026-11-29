/**
 * A FALA DA INTRO DE CADA PRÉDIO (29/11/2026). PT-BR é o texto EXATO do dono; o EN é tradução no mesmo tom.
 * Dono único desta copy. Cada fala diz qual lote empresta o NPC (nome e busto); Arena e Forja têm dois, em sequência.
 */
import type { AreaId } from '../navigation';

export interface AreaIntroLine { lot: string; pt: string; en: string }

export const AREA_INTRO_COPY: Record<AreaId, readonly AreaIntroLine[]> = {
  mercado: [{
    lot: 'itens',
    pt: 'Aqui no Mercado você encontra itens que podem ser úteis para sua jornada ou para decorar o espaço do seu Soulmon! Conte conosco!',
    en: "Here at the Market you'll find items that can help on your journey or decorate your Soulmon's space! Count on us!",
  }],
  jogos: [{
    lot: 'salao',
    pt: 'Aqui você pode se divertir no Game Hall ou treinar suas habilidades no Mind Workshop!',
    en: 'Here you can have fun in the Game Hall or train your skills in the Mind Workshop!',
  }],
  arena: [{
    lot: 'torneio',
    pt: 'Aqui você pode duelar contra oponentes poderosos e subir no ranking, mostrando quem é o mais forte!',
    en: 'Here you can duel powerful opponents and climb the ranking, showing who is the strongest!',
  }, {
    lot: 'duelo',
    pt: 'Na arena você pode juntar essências de inimigos derrotados e usá-las para imbuir seu Soulmon com novos poderes.',
    en: 'In the arena you can gather essences from defeated foes and use them to imbue your Soulmon with new powers.',
  }],
  exploracao: [{
    lot: 'fenda',
    pt: 'Aqui você pode se aventurar no desconhecido e se desafiar. Quanto mais se aventurar, mais você evolui, tanto no mundo de Soulmon quanto no seu mundo.',
    en: "Here you can venture into the unknown and challenge yourself. The more you venture, the more you grow, in Soulmon's world and in yours.",
  }],
  forja: [{
    lot: 'ferreiro',
    pt: 'Na forja você encontra ferramentas para alcançar a melhor versão de si mesmo e do seu Soulmon!',
    en: "At the forge you'll find tools to reach the best version of yourself and your Soulmon!",
  }, {
    lot: 'refugio',
    pt: 'Explore todos os prédios e se familiarize. Você pode vir aqui para treinar seu foco e determinação ou para se acalmar e relaxar.',
    en: 'Explore all the buildings and get familiar. You can come here to train your focus and determination, or to calm down and relax.',
  }],
  hall: [{
    lot: 'guilda',
    pt: 'Aqui você encontra seus amigos e podem trabalhar juntos em prol da evolução mútua. Convide seus amigos para o Soulmon e sua jornada será mais fácil e divertida.',
    en: 'Here you meet your friends and can work together to grow side by side. Invite your friends to Soulmon and your journey will be easier and more fun.',
  }],
  laboratorio: [{
    lot: 'evolucao',
    pt: 'Bem-vindo! Aqui você pode conhecer mais sobre seu próprio Soulmon e aprofundar seus laços; conhecer sobre o universo e criaturas desse mundo, e evoluir seu Soulmon para formas mais poderosas e únicas!',
    en: 'Welcome! Here you can learn more about your own Soulmon and deepen your bond; discover the universe and the creatures of this world, and evolve your Soulmon into more powerful, unique forms!',
  }],
};
