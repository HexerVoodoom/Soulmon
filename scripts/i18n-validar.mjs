#!/usr/bin/env node
/**
 * Valida os dicionários `src/locales/*.json` (chave = texto em inglês, `##contexto` opcional).
 * Falha: JSON inválido, valor vazio, placeholder `{x}` / tag HTML / emoji / espaço nas pontas / `\n` diferentes da chave,
 * `##` no valor, arquivo cujo código não está em `src/utils/idiomas.ts`. Chave `<base>##plural:<categoria>` (de `txPlural`): categoria válida e mesmos placeholders da base. Chave que o código não usa mais: só AVISO
 * (a conversão para `tx()` está parcial). Uso: `npm run i18n:validar`. O teste `i18nValidar.contract.test.ts` reusa estas funções.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const SEP = '\u0000';

/** Mesma regra de `txKey` em `src/utils/i18n.ts`. */
const txKey = (en, ctx) => (ctx ? `${en}##${ctx}` : en);

const arquivosTs = dir => readdirSync(dir, { withFileTypes: true }).flatMap(d =>
  d.isDirectory() ? arquivosTs(join(dir, d.name))
    : /\.tsx?$/.test(d.name) && !/\.(test|d)\.tsx?$/.test(d.name) ? [join(dir, d.name)] : []);

/** `viaTx`: chamadas `tx()` importadas de `utils/i18n`. `catalogo`: textos de `…En` / `en:` (o que `pick` consulta). */
export function coletar(fonte, nome) {
  const viaTx = [], catalogo = [], naoLiterais = [], plural = [];
  const arvore = ts.createSourceFile(nome, fonte, ts.ScriptTarget.Latest, true, nome.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  // Há `tx` locais no repo: só conta o importado de `utils/i18n`.
  const usaTx = arvore.statements.some(s => ts.isImportDeclaration(s) && /\/i18n['"]$/.test(s.moduleSpecifier.getText())
    && /\btx\b/.test(s.importClause?.getText() ?? ''));
  const usaPlural = arvore.statements.some(s => ts.isImportDeclaration(s) && /\/i18n['"]$/.test(s.moduleSpecifier.getText())
    && /\btxPlural\b/.test(s.importClause?.getText() ?? ''));
  const forma = (o, k) => ts.isObjectLiteralExpression(o) && o.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText() === k)?.initializer;
  const lit = x => x && ts.isStringLiteralLike(x);
  const visitar = n => {
    if (usaTx && ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'tx') {
      const [, en, ctx] = n.arguments;
      if (en && ts.isStringLiteralLike(en) && (!ctx || ts.isStringLiteralLike(ctx))) viaTx.push(txKey(en.text, ctx?.text));
      else naoLiterais.push(`${nome}: ${n.getText()}`);
    }
    if (usaPlural && ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'txPlural') {
      const [, pt, en, ctx] = n.arguments;
      const ok = pt && en && ['one', 'other'].every(k => lit(forma(pt, k)) && lit(forma(en, k))) && (!ctx || lit(ctx));
      if (ok) plural.push(txKey(forma(en, 'other').text, ctx?.text));
      else naoLiterais.push(`${nome}: ${n.getText()}`);
    }
    if (ts.isPropertyAssignment(n) && /(^en|En)$/.test(n.name.getText()) && ts.isStringLiteralLike(n.initializer)) catalogo.push(n.initializer.text);
    ts.forEachChild(n, visitar);
  };
  visitar(arvore);
  return { viaTx, catalogo, naoLiterais, plural };
}

/** Chaves do código inteiro (`src/`). */
export function chavesDoCodigo() {
  const tudo = arquivosTs(SRC).map(f => coletar(readFileSync(f, 'utf8'), f));
  const viaTx = new Set(tudo.flatMap(r => r.viaTx));
  const plural = new Set(tudo.flatMap(r => r.plural));
  return { viaTx, plural, todas: new Set([...viaTx, ...tudo.flatMap(r => r.catalogo)]), naoLiterais: tudo.flatMap(r => r.naoLiterais) };
}

/** Códigos registrados em `IDIOMAS` (`src/utils/idiomas.ts`), lidos do texto: o arquivo é TS. */
export const codigosRegistrados = () =>
  [...readFileSync(join(SRC, 'utils/idiomas.ts'), 'utf8').matchAll(/codigo:\s*'([^']+)'/g)].map(m => m[1]);

const marcas = (s, re) => (s.match(re) ?? []).sort().join(SEP);
const PLACEHOLDER = /\{[^{}]+\}/g;
const TAG = /<\/?[a-zA-Z][^<>]*>/g;
const EMOJI = /\p{Extended_Pictographic}/gu;
const pontas = s => [s.match(/^\s*/)[0], s.match(/\s*$/)[0]].join(SEP);
const quebras = s => (s.match(/\n/g) ?? []).length;

export const CATEGORIAS_PLURAL = ['zero', 'one', 'two', 'few', 'many', 'other'];
/** `<base>##plural:<categoria>` -> { base, categoria }; `null` se a chave não é de plural. */
export const separarPlural = chave => chave.match(/^(.*)##plural:([^#]*)$/s)?.slice(1) ?? null;

/** Erros de uma entrada (`chave` em inglês [+ `##ctx`], `valor` traduzido). */
export function errosDaEntrada(chave, valor) {
  if (typeof valor !== 'string') return ['valor não é texto'];
  if (!valor.trim()) return ['valor vazio'];
  const en = chave.split('##')[0];
  const erros = [];
  const pl = separarPlural(chave);
  if (pl && !CATEGORIAS_PLURAL.includes(pl[1])) erros.push(`categoria de plural "${pl[1]}" inválida (${CATEGORIAS_PLURAL.join('/')})`);
  if (valor.includes('##')) erros.push('valor contém "##"');
  if (marcas(en, PLACEHOLDER) !== marcas(valor, PLACEHOLDER)) erros.push(`placeholders diferentes (chave: ${marcas(en, PLACEHOLDER).split(SEP).join(' ') || '-'})`);
  if (marcas(en, TAG) !== marcas(valor, TAG)) erros.push('tags HTML diferentes');
  if (marcas(en, EMOJI) !== marcas(valor, EMOJI)) erros.push('emoji diferentes');
  if (pontas(en) !== pontas(valor)) erros.push('espaço inicial/final diferente');
  if (quebras(en) !== quebras(valor)) erros.push('"\\n" diferente');
  if (valor.includes('\\') && !en.includes('\\')) erros.push('barra invertida sobrando (resto de markdown do ChatGPT)');
  return erros;
}

/** Valida o texto bruto de um dicionário. `codigo` = nome do arquivo sem `.json`. */
export function validarDicionario(texto, codigo, { codigos, chaves } = {}) {
  const erros = [], avisos = [];
  let dict;
  try { dict = JSON.parse(texto); } catch (e) { return { erros: [`JSON inválido: ${e.message}`], avisos, total: 0, cobertas: 0 }; }
  if (!dict || typeof dict !== 'object' || Array.isArray(dict)) return { erros: ['o JSON não é um objeto { chave: tradução }'], avisos, total: 0, cobertas: 0 };
  if (codigos && !codigos.includes(codigo)) erros.push(`código "${codigo}" não está em IDIOMAS (src/utils/idiomas.ts)`);
  for (const [k, v] of Object.entries(dict)) {
    for (const e of errosDaEntrada(k, v)) erros.push(`${JSON.stringify(k)}: ${e}`);
    if (chaves && !chaves.todas.has(k) && !chaves.plural?.has(separarPlural(k)?.[0])) avisos.push(`${JSON.stringify(k)}: chave sem uso no código`);
  }
  const cobertas = chaves ? [...chaves.viaTx].filter(k => dict[k]).length : 0;
  return { erros, avisos, total: Object.keys(dict).length, cobertas };
}

/** Todos os `src/locales/*.json` do repo. */
export function validarRepo(dir = join(SRC, 'locales')) {
  const chaves = chavesDoCodigo(), codigos = codigosRegistrados();
  const arqs = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.json')).sort() : [];
  const idiomas = arqs.map(f => {
    const codigo = f.replace(/\.json$/, '');
    return { codigo, ...validarDicionario(readFileSync(join(dir, f), 'utf8'), codigo, { codigos, chaves }) };
  });
  return { idiomas, viaTx: chaves.viaTx.size, catalogo: chaves.todas.size, naoLiterais: chaves.naoLiterais };
}

function imprimir(r) {
  console.log(`i18n: ${r.viaTx} chaves tx() no código (${r.catalogo} contando catálogos); ${r.idiomas.length} dicionário(s)\n`);
  console.log('idioma      chaves  tx() cobertas   erros  avisos');
  for (const i of r.idiomas) {
    const pct = r.viaTx ? (100 * i.cobertas / r.viaTx).toFixed(1) : '0.0';
    console.log(`${i.codigo.padEnd(10)} ${String(i.total).padStart(7)}  ${`${i.cobertas}/${r.viaTx} (${pct}%)`.padStart(14)} ${String(i.erros.length).padStart(7)} ${String(i.avisos.length).padStart(7)}`);
  }
  for (const i of r.idiomas) {
    for (const e of i.erros.slice(0, 50)) console.error(`ERRO  ${i.codigo}: ${e}`);
    if (i.erros.length > 50) console.error(`ERRO  ${i.codigo}: ... e mais ${i.erros.length - 50}`);
    if (i.avisos.length) console.warn(`AVISO ${i.codigo}: ${i.avisos.length} chave(s) sem uso no código (conversão para tx() parcial)`);
  }
  for (const n of r.naoLiterais) console.error(`ERRO  tx() não literal: ${n}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = validarRepo();
  imprimir(r);
  const falhas = r.idiomas.reduce((n, i) => n + i.erros.length, 0) + r.naoLiterais.length;
  console.log(falhas ? `\nFALHOU: ${falhas} erro(s)` : '\nOK');
  process.exit(falhas ? 1 : 0);
}
