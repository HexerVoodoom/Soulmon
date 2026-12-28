// Medição pontual do refino (26/12). Fora do vitest.config.ts. Saída: ORACULO_OUT (JSON).
import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';
import { buildSoulProfile } from '../src/utils/soulProfile/profile';
import { CITIES } from '../src/utils/soulProfile/cities';
import { ORACLE_QUESTIONS, mulberry32 } from '../src/utils/oracle';
import type { Answers, Answer } from '../src/utils/soulProfile/personality/types';
import { items as ITEMS } from '../src/utils/soulProfile/personality/questions';
import { nomeSintetico, nascimentoSintetico } from '../src/utils/soulProfile/perfisSinteticos';
import { generateOracleComplete } from '../src/utils/soulProfile/pipeline';
import { applyRitualAnswers } from '../src/utils/soulProfile/ritualAnswers';
import { computeClassTitle } from '../src/utils/soulProfile/ficha/classTitle';
import { CLASS_DATA } from '../src/utils/soulProfile/ficha/buildSheet';
import { capturableCreatures } from '../src/utils/soulProfile/ficha/capture';
import { BESTIARY_POOL, scoreCreature, GRUPO_PESO } from '../src/utils/soulProfile/bestiary/select';
import { CLASS_ELEMENT_ORDER } from '../src/utils/soulProfile/types';

const SEED = 26122026;
const N = Number(process.env.ORACULO_N ?? 3000);
const OUT = process.env.ORACULO_OUT!;
type C = Record<string, number>;
const inc = (o: C, k: string, v = 1) => { o[k] = (o[k] ?? 0) + v; };
const stats = (o: C, keys?: string[]) => {
  const ks = keys ?? Object.keys(o);
  const v = ks.map(k => o[k] ?? 0); const n = v.reduce((a, b) => a + b, 0); const e = n / ks.length;
  const min = Math.min(...v), max = Math.max(...v);
  return {
    n, k: ks.length, maxmin: min ? +(max / min).toFixed(2) : null, chi2: +v.reduce((a, x) => a + (x - e) ** 2 / e, 0).toFixed(1), gl: ks.length - 1,
    abaixoTercoMedia: ks.filter(k => (o[k] ?? 0) < e / 3),
    pct: Object.fromEntries(ks.map(k => [k, +(100 * (o[k] ?? 0) / n).toFixed(2)]).sort((a: any, b: any) => b[1] - a[1])),
  };
};
const entropia = (o: C) => { const n = Object.values(o).reduce((a, b) => a + b, 0); const h = -Object.values(o).reduce((a, x) => a + (x / n) * Math.log2(x / n), 0); return { n, distintos: Object.keys(o).length, bits: +h.toFixed(2), efetivos: +(2 ** h).toFixed(1) }; };

// Pools por AST: todo array literal de um const de topo, com o caminho da chave.
function pools(file: string) {
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const out: { nome: string; len: number; itens: string[] }[] = [];
  const walk = (node: ts.Node, nome: string) => {
    if (ts.isArrayLiteralExpression(node)) {
      const itens = node.elements.map(e => ts.isStringLiteralLike(e) ? e.text : (e.getText().match(/en: '([^']*)'/)?.[1] ?? (e.getText().match(/^\w+\('[^']*', '([^']*)'/)?.[1]) ?? e.getText().slice(0, 40)));
      if (node.elements.every(e => ts.isObjectLiteralExpression(e) && /subs\b|\bsubs:/.test(e.getText()))) { node.elements.forEach((e, i) => walk(e, `${nome}[${i}]`)); }
      out.push({ nome, len: node.elements.length, itens });
      return;
    }
    if (ts.isObjectLiteralExpression(node)) { for (const p of node.properties) if (ts.isPropertyAssignment(p)) walk(p.initializer, `${nome}.${p.name.getText()}`); return; }
    if (ts.isCallExpression(node)) node.arguments.forEach((a, i) => walk(a, `${nome}(${i})`));
    if (ts.isAsExpression(node)) walk(node.expression, nome);
  };
  for (const st of sf.statements) if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (d.initializer) walk(d.initializer, d.name.getText());
  return out;
}

it('medicao refino', async () => {
  const { ARQUETIPOS } = await import('class-system') as any;
  const files = ['motor', 'familias', 'formas', 'formasReino', 'metamorfose'].map(f => `src/utils/oracle/${f}.ts`);
  const POOLS = files.flatMap(f => pools(f).map(p => ({ ...p, file: f })));
  const byConst = (c: string) => POOLS.filter(p => p.nome === c || p.nome.startsWith(c + '.')).flatMap(p => p.itens);
  void byConst;
  const MOTIVOS = [...readFileSync('src/utils/oracle/familias.ts', 'utf8').split('export const MOTIVO_ELEMENTO_CLASSE')[1].matchAll(/en: '([^']*)'/g)].map(m => m[1]);

  const rng = mulberry32(SEED);
  const M: Record<string, C> = {};
  const c = (k: string) => (M[k] ??= {});
  const stagesK = ['rookie', 'champion', 'ultimate', 'mega', 'ultra'] as const;
  const talentos: C = {}, prof: C = {}, comp: C = {}, capturavel: C = {};
  const prog = { pares: 0, classeMuda: 0, rebaixa: 0, escolaMuda: 0, elemMuda: 0, totalNaoMonot: 0, escolaPerde: 0, perfisClasseUnica: 0, distintasPorPerfil: 0, profMuda: 0 };
  const classSum: Record<string, number> = {};
  const pesoPalavras: C = {}; let nPrompts = 0;
  const distintos = new Set<string>(), distintosFb = new Set<string>();
  const tokens: C = {};
  const porChave: Record<string, C[]> = {};
  // bestiário analítico (estágio inicial)
  const prob = new Float64Array(BESTIARY_POOL.length); const elegivel = new Int32Array(BESTIARY_POOL.length);
  const elegivelSemGrupo = BESTIARY_POOL.map((x, i) => ({ g: x.familia ?? x.nome, i }));
  const tk = (s: string) => s.split(/\s+/).filter(Boolean).length;
  const words = (s: string) => s.toLowerCase().match(/[a-z][a-z'-]+/g) ?? [];
  const t0 = Date.now();

  for (let i = 0; i < N; i++) {
    const r = rng();
    const grupo = r < 0.2 ? 'timeUnknown' : r < 0.5 ? 'curto' : 'completo';
    const city = CITIES[Math.floor(rng() * CITIES.length)];
    const nome = nomeSintetico(rng); const nasc = nascimentoSintetico(rng);
    const quiz: Record<string, string> = {};
    for (const q of ORACLE_QUESTIONS) quiz[q.id] = q.options[Math.floor(rng() * q.options.length)].id;
    const answers: Answers = {};
    if (grupo !== 'curto') for (const it of ITEMS) {
      let a: Answer;
      if (it.kind === 'likert' || it.kind === 'frequency') a = { kind: 'likert', value: (1 + Math.floor(rng() * 5)) as 1 };
      else if (it.kind === 'forced-choice') a = { kind: 'forced-choice', choice: rng() < 0.5 ? 'a' : 'b' };
      else a = { kind: 'scenario', optionId: it.options[Math.floor(rng() * it.options.length)].id };
      answers[it.id] = a;
    }
    const soulProfile = buildSoulProfile({ fullName: nome, ...nasc, timeUnknown: grupo === 'timeUnknown', placeLabel: city.name, latitude: city.latitude, longitude: city.longitude, timeZone: city.timeZone }, answers);
    const input = { fullName: nome, birthDate: nasc.birthDate, birthTime: nasc.birthTime, birthPlace: city.name, answers: quiz, soulProfile } as any;
    const o = await generateOracleComplete(input, SEED + i);
    const res = o.result;
    const axes = applyRitualAnswers(soulProfile.oracle, quiz, soulProfile.psychometric.answeredCount > 0 ? 'longo' : 'curto');
    const cam = grupo === 'curto' ? 'curto' : 'longo';

    inc(c('el8'), res.dominantElement); inc(c('el8_' + cam), res.dominantElement); inc(c('el8sec'), res.secondaryElement ?? 'nenhum');
    const top20 = [...CLASS_ELEMENT_ORDER].sort((a, b) => axes.classElements[b] - axes.classElements[a])[0];
    inc(c('el20'), top20); inc(c('el20_' + cam), top20);
    for (const e of CLASS_ELEMENT_ORDER) inc(classSum, e, axes.classElements[e]);
    for (const st of ['rookie', 'ultra'] as const) {
      const f = o.fichaByStage[st].elementos;
      inc(c('el20ficha_' + st), [...CLASS_ELEMENT_ORDER].sort((a, b) => (f[b] ?? 0) - (f[a] ?? 0))[0]);
    }
    inc(c('caminho'), res.dominantAlignment); inc(c('caminho_' + cam), res.dominantAlignment);
    inc(c('papel'), res.dominantRole); inc(c('reino'), res.dominantRealm);
    inc(c('familiaVisual'), res.creature.family.primary.family.en);

    for (const st of stagesK) {
      const p = o.bestiaryLineage[st].creature;
      inc(c('best_' + st), p.nome); inc(c('bestGrupo_' + st), String(p.familia));
      inc(c('best_todos'), p.nome);
    }

    // elegibilidade/probabilidade exata do sorteio inicial (replica sortearPorGrupo)
    const g = new Map<string, { i: number; s: number }[]>();
    for (const { g: k, i: j } of elegivelSemGrupo) { let l = g.get(k); if (!l) g.set(k, l = []); l.push({ i: j, s: scoreCreature(BESTIARY_POOL[j], axes) }); }
    const grupos = [...g.entries()].map(([k, l]) => [k, l, Math.max(...l.map(x => x.s))] as const).sort((a, b) => b[2] - a[2]);
    let faixa = grupos.filter(x => x[2] >= grupos[0][2] - 4); if (faixa.length < 6) faixa = grupos.slice(0, 6);
    const soma = faixa.reduce((a, x) => a + (GRUPO_PESO[x[0]] ?? 1), 0);
    for (const [k, l, best] of faixa) {
      const dentro = l.filter(x => x.s >= best - 6);
      for (const x of dentro) { prob[x.i] += (GRUPO_PESO[k] ?? 1) / soma / dentro.length / N; elegivel[x.i]++; }
    }

    // classe / progressão
    const ids: string[] = []; let prevRank = -1, prevF: any = null, prevEsc = '', prevEl = '';
    for (const st of stagesK) {
      const f = o.fichaByStage[st];
      const t = await computeClassTitle(f, res.dominantElement);
      const id = t.id ?? 'generico';
      inc(c('classe_' + st), id); inc(c('classeOrigem_' + st), t.origem); inc(c('classe_todos'), id);
      if (t.origem === 'arquetipo') inc(c('classePlena_todos'), id);
      for (const k of Object.keys(f.talentos)) inc(talentos, k);
      for (const k of Object.keys(f.profissoes)) inc(prof, k);
      const esc = Object.entries(f.escolas).sort((a, b) => b[1]! - a[1]!)[0]?.[0] ?? '-';
      const el = Object.entries(f.elementos).sort((a, b) => b[1]! - a[1]!)[0]?.[0] ?? '-';
      inc(c('escola_' + st), esc);
      const rank = { generico: 0, diluido: 1, arquetipo: 2 }[t.origem];
      if (prevF) {
        prog.pares++;
        if (ids[ids.length - 1] !== id) prog.classeMuda++;
        if (rank < prevRank) prog.rebaixa++;
        if (esc !== prevEsc) prog.escolaMuda++;
        if (el !== prevEl) prog.elemMuda++;
        if (f.totals.elementos < prevF.totals.elementos || f.totals.escolas < prevF.totals.escolas || f.totals.talentos < prevF.totals.talentos) prog.totalNaoMonot++;
        if (Object.keys(f.profissoes)[0] !== Object.keys(prevF.profissoes)[0]) prog.profMuda++;
      }
      ids.push(id); prevRank = rank; prevF = f; prevEsc = esc; prevEl = el;
    }
    prog.distintasPorPerfil += new Set(ids).size;
    if (new Set(ids).size === 1) prog.perfisClasseUnica++;
    inc(comp, o.companion?.id ?? 'nenhum');
    for (const x of capturableCreatures(o.fichaByStage.mega)) inc(capturavel, x.id);

    // prompts
    const flavor: string | undefined = (res.input as any).promptClassFlavor;
    inc(c('flavor'), flavor ?? '(sem)');
    const escUltra = Object.entries(o.fichaByStage.ultra.escolas).sort((a, b) => b[1]! - a[1]!)[0][0];
    const bloco: C = {};
    for (const s of res.creature.stages) {
      const p = s.imagePrompt; nPrompts++; distintos.add(p); distintosFb.add(s.imagePromptFallback);
      const insp = p.match(/Draw inspiration from (.*?)\. Do not copy/)?.[1] ?? '';
      const looks = p.match(/Distinguishing features: ([^.]*)\./)?.[1] ?? '';
      const design = p.match(/((?:POWER|HARMONY|BENEVOLENCE)-attribute design language:.*?)\. Distinguishing features/)?.[1] ?? '';
      const motivo = MOTIVOS.find(d => p.includes(d)) ?? '';
      const after = p.split('green fringe: ')[1] ?? p.split(/fringe: /)[1] ?? '';
      const conceito = after.split(design ? `. ${design}` : '. Distinguishing')[0];
      const nivel = p.split('Distinguishing features: ')[1]?.split('. ').slice(1).join('. ').split('. Simple neutral face')[0] ?? '';
      const cor = p.match(/Flat (.*?) colors with (.*?) accents/);
      inc(pesoPalavras, 'total', tk(p));
      inc(pesoPalavras, 'bestiario_nome', tk(insp));
      inc(pesoPalavras, 'classSystem_classe', flavor && conceito.includes(flavor) ? tk(flavor) : 0);
      inc(pesoPalavras, 'classSystem_motivo', tk(motivo));
      inc(pesoPalavras, 'caminho_design', tk(design));
      inc(pesoPalavras, 'caminho_looks', tk(looks));
      inc(pesoPalavras, 'caminho_acento', tk(cor?.[2] ?? ''));
      inc(pesoPalavras, 'conceito(matriz+identidade+flavor+motivo+classe)', tk(conceito));
      inc(pesoPalavras, 'nivel/forma', tk(nivel));
      inc(pesoPalavras, 'cores', tk(cor?.[1] ?? ''));
      inc(c('slot_conceito'), conceito); inc(c('slot_design'), design); inc(c('slot_looks'), looks); inc(c('slot_nivel_' + s.stage), nivel); inc(c('slot_cor'), cor?.[1] ?? ''); inc(c('slot_insp'), insp); inc(c('slot_motivo'), motivo);
      const variavel = [conceito, design, looks.replace(' and ', ' '), nivel, cor?.[1] ?? ''].join(' ');
      for (const w of words(variavel)) { inc(tokens, w); inc(bloco, w); }
    }
    for (const [dim, k] of [['elemento', res.dominantElement], ['caminho', res.dominantAlignment], ['papel', res.dominantRole], ['escola', escUltra]] as const) (porChave[`${dim}:${k}`] ??= []).push(bloco);
    if (i % 500 === 499) console.log(i + 1, Math.round((Date.now() - t0) / 1000) + 's');
  }

  // diversidade por chave, mesmo tamanho de amostra dentro da dimensão
  const variedade: any = {};
  for (const dim of ['elemento', 'caminho', 'papel', 'escola']) {
    const ks = Object.keys(porChave).filter(k => k.startsWith(dim + ':') && porChave[k].length >= 50);
    const m = Math.min(...ks.map(k => porChave[k].length));
    for (const k of ks) { const t: C = {}; for (const b of porChave[k].slice(0, m)) for (const [w, v] of Object.entries(b)) inc(t, w, v); variedade[k] = { perfis: porChave[k].length, amostra: m, ...entropia(t) }; }
  }

  // bestiário
  const P = BESTIARY_POOL; const nunca = P.map((_, i) => i).filter(i => !elegivel[i]);
  const dist = (idx: number[], f: (x: any) => string) => { const o: C = {}; idx.forEach(i => inc(o, f(P[i]))); return o; };
  const all = P.map((_, i) => i);
  const porProb = [...all].filter(i => prob[i] > 0).sort((a, b) => prob[b] - prob[a]);
  const desc = (i: number) => ({ nome: P[i].nome, grupo: P[i].familia, pct: +(100 * prob[i]).toFixed(3) });
  const soma = [...prob].reduce((a, b) => a + b, 0);
  const attrs: Record<string, (x: any) => string> = {
    grupo: x => String(x.familia), tamanho: x => x.tamanho, hostilidade: x => String(x.hostilidade), nElementos: x => String(x.elementos.length),
    temBioma: x => String(x.bioma.length > 0),
  };
  const cobertura = Object.fromEntries(stagesK.map(s => [s, { distintas: Object.keys(c('best_' + s)).length, grupos: stats(c('bestGrupo_' + s)) }]));
  const bestiario = {
    pool: P.length, origem: dist(all, x => x.origem), grupos: dist(all, attrs.grupo),
    elegiveisEstagioInicial: P.length - nunca.length, nuncaElegiveis: nunca.length, somaProb: +soma.toFixed(3),
    cobertura, distintasEmQualquerEstagio: Object.keys(c('best_todos')).length,
    analitico: {
      top10: porProb.slice(0, 10).map(desc), bottom10: porProb.slice(-10).map(desc),
      maxmin: +(prob[porProb[0]] / prob[porProb[porProb.length - 1]]).toFixed(0),
      medianaPct: +(100 * prob[porProb[Math.floor(porProb.length / 2)]]).toFixed(4),
      top1pctDaMassa: +porProb.slice(0, Math.round(P.length * 0.01)).reduce((a, i) => a + prob[i], 0).toFixed(3),
      n50: (() => { let a = 0, k = 0; while (a < soma / 2) a += prob[porProb[k++]]; return k; })(),
    },
    top10Sorteado: Object.entries(c('best_todos')).sort((a, b) => b[1] - a[1]).slice(0, 10),
    nuncaPorAtributo: Object.fromEntries(Object.entries(attrs).map(([k, f]) => { const nv = dist(nunca, f), tot = dist(all, f); return [k, Object.fromEntries(Object.keys(tot).map(v => [v, `${nv[v] ?? 0}/${tot[v]}`]))]; })),
  };

  // cobertura de formas/pools: itens de cada pool que apareceram em algum prompt
  const blobText = Object.keys(c('slot_conceito')).join('\n') + Object.keys(c('slot_looks')).join('\n') + Object.keys(c('slot_cor')).join('\n') + stagesArr().join('\n');
  function stagesArr() { return Object.keys(M).filter(k => k.startsWith('slot_nivel_')).flatMap(k => Object.keys(M[k])); }
  void blobText;

  const arqIds = Object.values(ARQUETIPOS).map((a: any) => a.id as string);
  const cob = (o: C, universo: string[]) => ({ universo: universo.length, vistos: universo.filter(k => o[k]).length, nunca: universo.filter(k => !o[k]), ...(() => { const v = universo.map(k => o[k] ?? 0).filter(Boolean).sort((a, b) => a - b); return { maxmin: +(v[v.length - 1] / v[0]).toFixed(1), top5: Object.entries(o).filter(([k]) => universo.includes(k)).sort((a, b) => b[1] - a[1]).slice(0, 5), bottom5: Object.entries(o).filter(([k]) => universo.includes(k)).sort((a, b) => a[1] - b[1]).slice(0, 5) }; })() });

  const out = {
    seed: SEED, N,
    elementos8: { todos: stats(c('el8')), curto: stats(c('el8_curto')), longo: stats(c('el8_longo')), secundario: stats(c('el8sec')) },
    elementos20: { leitura: stats(c('el20'), CLASS_ELEMENT_ORDER), curto: stats(c('el20_curto'), CLASS_ELEMENT_ORDER), longo: stats(c('el20_longo'), CLASS_ELEMENT_ORDER), fichaRookie: stats(c('el20ficha_rookie'), CLASS_ELEMENT_ORDER), fichaUltra: stats(c('el20ficha_ultra'), CLASS_ELEMENT_ORDER), shareMedio: Object.fromEntries(Object.entries(classSum).map(([k, v]) => [k, +(v / N).toFixed(2)])) },
    B: Object.fromEntries(['caminho', 'caminho_curto', 'caminho_longo', 'papel', 'reino'].map(k => [k, stats(c(k))])),
    familiaVisual: stats(c('familiaVisual')),
    bestiario,
    D: {
      classes: cob(c('classe_todos'), arqIds), classesPlenas: cob(c('classePlena_todos'), arqIds),
      porEstagio: Object.fromEntries(stagesK.map(s => [s, { origem: c('classeOrigem_' + s), distintas: Object.keys(c('classe_' + s)).length, top3: Object.entries(c('classe_' + s)).sort((a, b) => b[1] - a[1]).slice(0, 3), escola: stats(c('escola_' + s)).pct }])),
      talentos: cob(talentos, Object.keys(CLASS_DATA.talentos)), profissoes: cob(prof, Object.keys(CLASS_DATA.profissoes)),
      companheiros: cob(comp, Object.keys(CLASS_DATA.criaturas)), companheiroNenhum: comp.nenhum ?? 0, capturaveis: cob(capturavel, Object.keys(CLASS_DATA.criaturas)),
      progressao: prog,
    },
    E: {
      nPrompts, distintos: distintos.size, distintosFallback: distintosFb.size,
      palavrasMedias: Object.fromEntries(Object.entries(pesoPalavras).map(([k, v]) => [k, +(v / nPrompts).toFixed(1)])),
      slots: Object.fromEntries(Object.keys(M).filter(k => k.startsWith('slot_')).map(k => [k, { ...entropia(M[k]), top3: Object.entries(M[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, v]) => [s.slice(0, 80), v]) }])),
      tokensVariaveis: entropia(tokens), top20: Object.entries(tokens).sort((a, b) => b[1] - a[1]).slice(0, 40),
      variedadePorChave: variedade, flavor: stats(c('flavor')),
      pools: POOLS.map(p => ({ file: p.file, nome: p.nome, len: p.len })),
    },
    segundos: Math.round((Date.now() - t0) / 1000),
  };
  writeFileSync(OUT, JSON.stringify(out, null, 1));
}, 60 * 60 * 1000);
