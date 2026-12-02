import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setTxLanguage } from './i18n';
import { escolherPlural, formatarData, formatarHora, formatarLista, formatarNumero, localeAtivo } from './formato';

const D = new Date(2026, 9, 4, 15, 7); // hora local: os dois lados usam o fuso do ambiente
// ambiente node: só o que `localeAtivo` lê de `document`
const dataset: Record<string, string> = {};
beforeEach(() => { vi.stubGlobal('document', { documentElement: { dataset } }); });
afterEach(() => { delete dataset.locale; setTxLanguage('en-US'); vi.unstubAllGlobals(); });

describe('localeAtivo', () => {
  it('base PT/EN, extra ativo vence, pseudo-idioma ignorado, flag pt força a base', () => {
    expect(localeAtivo()).toBe('en-US');
    setTxLanguage('pt-BR'); expect(localeAtivo()).toBe('pt-BR'); expect(localeAtivo(false)).toBe('en-US');
    dataset.locale = 'ja-JP'; expect(localeAtivo()).toBe('ja-JP');
    dataset.locale = 'en-XA'; expect(localeAtivo()).toBe('pt-BR');
  });
});

describe('helpers por locale', () => {
  const locales = ['pt-BR', 'en-US', 'es-419', 'ja-JP', 'zh-Hans', 'zh-Hant'];
  it.each(locales)('%s: igual ao Intl direto', l => {
    expect(formatarNumero(1234567.5, undefined, l)).toBe(new Intl.NumberFormat(l).format(1234567.5));
    expect(formatarData(D, { dateStyle: 'long' }, l)).toBe(new Intl.DateTimeFormat(l, { dateStyle: 'long' }).format(D));
    expect(formatarLista(['a', 'b', 'c'], 'conjunction', l)).toBe(new Intl.ListFormat(l, { type: 'conjunction' }).format(['a', 'b', 'c']));
    expect(escolherPlural(1, { one: 'um', other: 'outros' }, l)).toBe(new Intl.PluralRules(l).select(1) === 'one' ? 'um' : 'outros');
  });
  it('valores conhecidos', () => {
    expect(formatarNumero(1234567.5, undefined, 'pt-BR')).toBe('1.234.567,5');
    expect(formatarNumero(1234567.5, undefined, 'en-US')).toBe('1,234,567.5');
    expect(formatarLista(['A', 'B', 'C'], 'conjunction', 'en-US')).toBe('A, B, and C');
    expect(formatarLista(['A', 'B', 'C'], 'conjunction', 'pt-BR')).toBe('A, B e C');
    expect(formatarLista(['A', 'B'], 'conjunction', 'ja-JP')).toBe('A、B');
    expect(escolherPlural(0, { one: 'dia', other: 'dias' }, 'pt-BR')).toBe('dia'); // pt: 0 e 1 são "one"
    expect(escolherPlural(0, { one: 'day', other: 'days' }, 'en-US')).toBe('days');
    expect(escolherPlural(5, { one: 'x', other: 'y' }, 'ja-JP')).toBe('y');
    expect(escolherPlural(2, { one: 'x', few: 'f', other: 'y' }, 'zh-Hans')).toBe('y');
  });
  it('sem locale usa o ativo', () => {
    setTxLanguage('pt-BR');
    expect(formatarNumero(1234.5)).toBe('1.234,5');
    dataset.locale = 'es-419';
    expect(formatarNumero(1234.5)).toBe(new Intl.NumberFormat('es-419').format(1234.5));
  });
});

describe('paridade PT/EN com toLocale* (pontos migrados)', () => {
  const cenarios: Array<[string, Intl.DateTimeFormatOptions]> = [
    ['data longa', { day: 'numeric', month: 'long', year: 'numeric' }],
    ['curta com dia da semana', { weekday: 'short', day: 'numeric', month: 'short' }],
    ['dd/mm', { day: '2-digit', month: '2-digit' }],
    ['dateStyle long', { dateStyle: 'long' }],
    ['UTC mês/ano', { month: 'long', year: 'numeric', timeZone: 'UTC' }],
    ['UTC dia/mês', { day: 'numeric', month: 'long', timeZone: 'UTC' }],
    ['dateStyle+timeStyle', { dateStyle: 'short', timeStyle: 'short' }],
  ];
  it.each([['pt-BR', true], ['en-US', false]] as const)('%s', (l, pt) => {
    for (const [, o] of cenarios) {
      const antes = o.timeStyle ? D.toLocaleString(l, o) : D.toLocaleDateString(l, o);
      expect(formatarData(D, o, localeAtivo(pt))).toBe(antes);
    }
    expect(formatarData(D, { dateStyle: 'medium', timeStyle: 'short' }, localeAtivo(pt))).toBe(D.toLocaleString(pt ? 'pt-BR' : 'en', { dateStyle: 'medium', timeStyle: 'short' }));
    expect(formatarData(D, undefined, localeAtivo(pt))).toBe(D.toLocaleDateString(l));
    expect(formatarHora(D, undefined, localeAtivo(pt))).toBe(D.toLocaleTimeString(l, { hour: '2-digit', minute: '2-digit' }));
    for (const n of [0, 999, 1000, 4500, 10000, 1234567]) expect(formatarNumero(n, undefined, localeAtivo(pt))).toBe(n.toLocaleString(l));
  });
});
