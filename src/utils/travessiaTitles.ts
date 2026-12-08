/**
 * OS TÍTULOS DAS TRAVESSIAS (01/10/2026, H12 da navegação do dono): ao abrir
 * uma região na névoa, as três propostas viram CARDS FECHADOS, separados, cada
 * um com um título — e o título é o que a pessoa lê antes de abrir.
 *
 * Dono único desta copy (texto de jogador não nasce solto no JSX). Inglês
 * primeiro (`CLAUDE.md`, "Idioma"); o par PT-BR vem junto.
 *
 * Regras de escrita, da bíblia (`docs/NARRATIVA-E-UNIVERSO.md`) e das condições
 * já escritas no `PasseioSheet` (R-31, parecer de menores):
 *  · o título nomeia o ATO, nunca o prêmio nem o mérito (L12, R-31);
 *  · nenhum título tem a pessoa como sujeito de um verbo de ser (L1);
 *  · nenhum número, prazo, urgência ou "desafio"/"challenge" (04 R-5);
 *  · nada sobre a mente ou o corpo da pessoa (L9).
 *
 * Proposta sem título aqui cai em `null` e o card mostra o texto do ato — nunca
 * quebra (há teste exigindo título para TODA proposta do catálogo).
 */
export const TRAVESSIA_TITLES: Record<string, { en: string; pt: string }> = {
  'trv-c-floresta-1': { en: 'A New Way to Move', pt: 'Um Jeito Novo de Se Mexer' },
  'trv-c-floresta-2': { en: 'Made by Hand, the First Time', pt: 'Feito à Mão, pela Primeira Vez' },
  'trv-c-floresta-3': { en: 'The Green Neighbour’s Name', pt: 'O Nome do Vizinho Verde' },
  'trv-c-oceano-1': { en: 'A Letter Across the Water', pt: 'Uma Carta que Atravessa' },
  'trv-c-oceano-2': { en: 'One Whole Album', pt: 'Um Disco Inteiro' },
  'trv-c-oceano-3': { en: 'Pantry Voyage', pt: 'Viagem pela Despensa' },
  'trv-c-deserto-1': { en: 'Only What Gets Used', pt: 'Só o que Se Usa' },
  'trv-c-deserto-2': { en: 'A Stretch Without Screens', pt: 'Um Trecho sem Tela' },
  'trv-c-deserto-3': { en: 'One Step Past the Usual', pt: 'Um Degrau Além' },
  'trv-c-picos-1': { en: 'The Street Not Yet Taken', pt: 'A Rua Ainda Não Andada' },
  'trv-c-picos-2': { en: 'How It Works Inside', pt: 'Por Dentro das Coisas' },
  'trv-c-picos-3': { en: 'Teach Me Something', pt: 'Me Ensina uma Coisa' },
  'trv-c-pantano-1': { en: 'Begun, Not Finished', pt: 'Começado, sem Fim' },
  'trv-c-pantano-2': { en: 'A Kitchen Sprout', pt: 'Broto de Cozinha' },
  'trv-c-pantano-3': { en: 'A Habit, Another Way', pt: 'Um Hábito de Outro Jeito' },
  'trv-c-cavernas-1': { en: 'An Afternoon Kept for Itself', pt: 'Uma Tarde Guardada' },
  'trv-c-cavernas-2': { en: 'Built from What Is Here', pt: 'Montado com o que Há' },
  'trv-c-cavernas-3': { en: 'A Memory for Two', pt: 'Uma Lembrança a Dois' },
  'trv-c-gelo-1': { en: 'Where It Came From', pt: 'De Onde Isso Veio' },
  'trv-c-gelo-2': { en: 'Old Doors, Open', pt: 'Portas Antigas, Abertas' },
  'trv-c-gelo-3': { en: 'A Habit, Somewhere New', pt: 'Um Hábito em Lugar Novo' },
  'trv-c-floresta-4': { en: 'Where a Name Came From', pt: 'De Onde Vem um Nome' },
  'trv-c-floresta-5': { en: 'A Habit, Backwards', pt: 'Um Hábito ao Contrário' },
  'trv-c-oceano-4': { en: 'Barefoot, on Purpose', pt: 'Descalço de Propósito' },
  'trv-c-oceano-5': { en: 'Good Morning, Elsewhere', pt: 'Bom Dia em Outra Língua' },
  'trv-c-picos-4': { en: 'A Meal in Slow Motion', pt: 'Uma Refeição em Câmera Lenta' },
  'trv-c-picos-5': { en: 'A Habit, Explained', pt: 'Um Hábito Explicado' },
  'trv-c-cavernas-4': { en: 'The Fix You Keep Stepping Around', pt: 'O Conserto Adiado' },
  'trv-c-cavernas-5': { en: 'Names for the Clouds', pt: 'Nome de Nuvem' },
  'trv-c-deserto-4': { en: 'Something That Stayed', pt: 'Algo que Ficou' },
  'trv-c-deserto-5': { en: 'An Ode to Something Dull', pt: 'Ode a uma Coisa Sem Graça' },
  'trv-c-pantano-4': { en: 'One Foot Down', pt: 'Num Pé Só' },
  'trv-c-pantano-5': { en: 'Every Sound in Earshot', pt: 'Todo Som ao Redor' },
  'trv-c-gelo-4': { en: 'The Spot Nobody Looks At', pt: 'O Canto que Ninguém Vê' },
  'trv-c-gelo-5': { en: 'A Letter Forward', pt: 'Uma Carta para a Frente' },
  'trv-c-floresta-6': { en: 'Breakfast for Dinner', pt: 'Café da Manhã na Janta' },
  'trv-c-cavernas-6': { en: 'The Other Hand', pt: 'A Outra Mão' },
  'trv-c-pantano-6': { en: 'A Tip from Someone You Know', pt: 'A Dica de Alguém Conhecido' },
  'trv-c-picos-6': { en: 'Lunch Somewhere Else', pt: 'Almoço em Outro Lugar' },
  'trv-c-deserto-6': { en: 'The Long Way Home', pt: 'O Caminho Mais Longo' },
  'trv-c-gelo-6': { en: 'A Compliment Out Loud', pt: 'Um Elogio em Voz Alta' },
  'trv-c-pantano-7': { en: 'A Song in Another Language', pt: 'Uma Música em Outra Língua' },
  'trv-c-oceano-6': { en: 'A Photo of Something Ordinary', pt: 'Foto de uma Coisa Comum' },
  'trv-c-gelo-7': { en: 'Just for You', pt: 'Só pra Você' },
  'trv-c-deserto-7': { en: 'The Library Shelf', pt: 'A Prateleira da Biblioteca' },
};

/** O título de uma proposta no idioma, ou `null` se ela não tiver um. */
export function travessiaTitle(challengeId: string, isPt: boolean): string | null {
  const t = TRAVESSIA_TITLES[challengeId];
  return t ? (isPt ? t.pt : t.en) : null;
}
