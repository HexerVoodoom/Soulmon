// D-143: o texto em INGLES que cada traducao (src/i18n/novas/<slug>.json) precisa cobrir, na mesma forma do JSON.
// _fonte.json (gerado por `npm run i18n:fonte`) e a copia para o tradutor; tests/site/idiomas.test.mjs confere que ela nao ficou velha.
import { TEXTOS } from './textos';
import { TEXTOS_B, PRODUCAO } from './textosB';
import { TEXTOS_NB } from './textosNovaB';
import { SOBRE, IMPRENSA, PRIV, D } from './paginas';
import { pegar, type Obj } from './mesclar';

const T = [
  'ogAlt', 'pular', 'logoAlt', 'logoTopo', 'vb.tocar', 'vb.falas', 'video.alt', 'jogo.tocar',
  'ciclo.nomes', 'ciclo.alt', 'ciclo.fechar', 'ciclo.tarefas', 'form.h2', 'form.ovo',
  'soul.h2', 'soul.frase', 'soul.num', 'soul.numTx', 'soul.num2Pre', 'soul.num2', 'soul.num2Tx', 'soul.arvoreH', 'soul.caminhos', 'soul.arvoreRotulo', 'soul.descobrir',
  'soul.estagio', 'soul.ramoFechar', 'soul.ramoModal', 'soul.linhas', 'soul.linhaNoturno', 'soul.linhaAnt', 'soul.linhaProx',
  'colete.h2', 'colete.frase', 'colete.falta', 'colete.nomes', 'universo.els', 'faq.privLink', 'rodape',
];
const X = [
  'titulo', 'desc', 'cta', 'como.h2', 'como.passos', 'como.demoH', 'como.demoRotulo', 'como.hoje', 'como.missao', 'como.progresso', 'como.demoFim', 'como.recomecar',
  'skins', 'meet.h2', 'meet.p', 'meet.gerar', 'meet.outro', 'mundo.h2', 'mundo.p', 'mundo.alts', 'acao.h2', 'acao.p', 'acao.telasH', 'acao.printAlt',
  'fundador.eyebrow', 'fundador.h2', 'fundador.p', 'fundador.itens', 'fundador.nota', 'faq.h2',
];
export function fonte(): Obj {
  const xb = TEXTOS_B.en; const pr = PRODUCAO.en;
  const x = pegar(xb as unknown as Obj, X) as any;
  x.mundo.pilares = xb.mundo.pilares.filter(([id]) => id !== 'colecionar'); // "Colecione" não aparece na landing D
  // Com o app público na Play (PLAY_PUBLICA), a FAQ da página é a pergunta casada com PRODUCAO.faq.
  x.faq.itens = xb.faq.itens.map(([q, a]) => pr.faq[q] ?? [q, a]);
  return { t: pegar(TEXTOS.en as unknown as Obj, T), x, prod: pegar(pr as unknown as Obj, ['entrar', 'breve', 'ea', 'steam']), d: D.en, sobre: SOBRE.en, imprensa: IMPRENSA.en, priv: PRIV.en, nb: TEXTOS_NB.en };
}
