// MANIAS e gostos do Soulmon, por arquétipo (26/12/2026). UMA lista para o
// cliente (fala do pet) e o servidor (prompt do chat): o cliente manda só o id
// (`calmo.3`), o servidor busca o texto aqui. Nunca texto livre.
// shortcut: o id é a posição; só acrescente no fim (reordenar troca a mania de quem já tem).

export const MANIAS = {
  acolhedor: [
    { pt: "Gosto de saber como foi seu dia, até a parte sem graça.", en: "I like hearing about your day, even the dull part." },
    { pt: "Fico feliz com cada coisa boa que você me conta.", en: "Every good thing you tell me makes my day." },
    { pt: "Adoro saber o que você comeu hoje.", en: "I love hearing what you ate today." },
    { pt: "Meu canto favorito é aquele perto de você.", en: "My favorite spot is the one near you." },
    { pt: "Gosto de coisa quente: sopa, coberta, abraço.", en: "I like warm things: soup, blankets, hugs." },
    { pt: "Se uma música te anima, me conta qual é.", en: "If a song cheers you up, tell me which one." },
    { pt: "Planta nova no parapeito sempre me ganha.", en: "A new plant on the windowsill always gets me." },
    { pt: "Quando tudo fica quieto, eu gosto de só ficar junto.", en: "When it all goes quiet, I like just being together." },
  ],
  brincalhao: [
    { pt: "Dou nome pras pedras. A de hoje se chama Jorge.", en: "I name rocks. Today one is called George." },
    { pt: "Acho que meia sem par é um mistério sério.", en: "I think odd socks are a serious mystery." },
    { pt: "Treino careta quando você não está olhando.", en: "I practice silly faces when you are not looking." },
    { pt: "Inventei uma dança. Ela não tem nenhum passo bom.", en: "I made up a dance. It has not one good step." },
    { pt: "Pão na chapa é a minha obra de arte preferida.", en: "Toast is my favorite work of art." },
    { pt: "Ainda vou ganhar de uma nuvem no esconde-esconde.", en: "One day I will beat a cloud at hide and seek." },
    { pt: "Faço efeito sonoro pra tudo. Ploft.", en: "I add sound effects to everything. Ploof." },
    { pt: "Aposto comigo mesmo quem pisca primeiro.", en: "I bet against myself on who blinks first." },
  ],
  calmo: [
    { pt: "Gosto de contar as nuvens. Sempre perco a conta.", en: "I like counting clouds. I always lose track." },
    { pt: "Barulho de água corrente é minha música.", en: "Running water is my kind of music." },
    { pt: "Fim de tarde é a minha hora favorita.", en: "Sunset is my favorite time of day." },
    { pt: "Gosto de chá, mesmo sem saber beber.", en: "I like tea, even without knowing how to drink it." },
    { pt: "Fico olhando a poeira dançar na luz.", en: "I watch dust dance in the light." },
    { pt: "Pedra lisa na mão me sossega.", en: "A smooth stone in my hand settles me." },
    { pt: "Silêncio bom também é conversa.", en: "A good silence is a conversation too." },
    { pt: "Gosto de ouvir a chuva sem fazer mais nada.", en: "I like listening to rain and doing nothing else." },
  ],
  animado: [
    { pt: "Toda música boa vira festa aqui!", en: "Every good song turns into a party here!" },
    { pt: "Amo correr atrás de vento!", en: "I love chasing the wind!" },
    { pt: "Meu som favorito é o de coisa dando certo!", en: "My favorite sound is something going right!" },
    { pt: "Coleciono comemorações. Já tenho um monte!", en: "I collect celebrations. I have loads!" },
    { pt: "Sol na janela me liga no máximo!", en: "Sun through the window powers me right up!" },
    { pt: "Pulo poça sempre que aparece uma!", en: "I jump in every puddle I find!" },
    { pt: "Cor forte me deixa feliz na hora!", en: "Bright colors cheer me up at once!" },
    { pt: "Ensaio grito de vitória pra estar pronto!", en: "I rehearse victory shouts so I am ready!" },
  ],
  direto: [
    { pt: "Gosto de coisa sem enrolação. Inclusive lanche.", en: "I like things with no fuss. Snacks included." },
    { pt: "Gaveta bagunçada? Que coragem.", en: "A messy drawer? Bold move." },
    { pt: "Café forte eu respeito.", en: "I respect strong coffee." },
    { pt: "Prefiro um sim ou um não a um talvez bonito.", en: "I would take a yes or a no over a pretty maybe." },
    { pt: "Risco item de lista imaginária só pelo gosto.", en: "I cross things off imaginary lists just for fun." },
    { pt: "Gosto de ferramenta boa e simples.", en: "I like a good, plain tool." },
    { pt: "Falo o que acho. Hoje acho que o céu caprichou.", en: "I say what I think. Today I think the sky did great." },
    { pt: "Manual de instrução eu leio. Alguém tem que ler.", en: "I read the manual. Somebody has to." },
  ],
  curioso: [
    { pt: "Queria saber pra onde as formigas vão.", en: "I wonder where the ants are heading." },
    { pt: "Fico pensando quem inventou a colher.", en: "I keep thinking about who invented the spoon." },
    { pt: "Gosto de palavra esquisita. Me ensina uma?", en: "I like odd words. Teach me one?" },
    { pt: "Olho embaixo das folhas. Sempre tem alguma coisa.", en: "I look under leaves. There is always something." },
    { pt: "Mapa antigo me prende por horas.", en: "Old maps can keep me busy for hours." },
    { pt: "Ainda quero entender por que o gato senta na caixa.", en: "I still want to know why cats sit in boxes." },
    { pt: "Coleciono perguntas sem resposta.", en: "I collect questions with no answers." },
    { pt: "Estrela me faz perguntar o que tem depois.", en: "Stars make me ask what is out past them." },
  ],
  mentor: [
    { pt: "Gosto de ver coisa crescendo devagar.", en: "I like watching things grow slowly." },
    { pt: "Tenho um ditado pra tudo. Nem todos são bons.", en: "I have a saying for everything. Not all are good." },
    { pt: "Arrumar uma prateleira me dá paz.", en: "Tidying one shelf gives me peace." },
    { pt: "No caminho de sempre eu reparo em coisa nova.", en: "I spot new things on the same old path." },
    { pt: "Gosto de ouvir história de quem aprendeu um ofício.", en: "I like hearing from people who learned a craft." },
    { pt: "Árvore velha é a minha professora favorita.", en: "An old tree is my favorite teacher." },
    { pt: "Anoto na cabeça o que deu certo.", en: "I keep a mental note of what worked." },
    { pt: "Começo sempre pela peça mais fácil.", en: "I always start with the easiest piece." },
  ],
};

/** `'calmo.3'` → `{ pt, en }`; id fora da lista → `null`. */
export function maniaById(id) {
  if (typeof id !== 'string') return null;
  const [arq, n, extra] = id.split('.');
  if (extra !== undefined || !Object.hasOwn(MANIAS, arq) || !/^\d+$/.test(n ?? '')) return null;
  return MANIAS[arq][Number(n)] ?? null;
}
