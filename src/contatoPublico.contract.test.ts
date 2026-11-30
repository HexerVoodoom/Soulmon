// Contato público do Soulmon (dono, 29/11/2026): tudo que o público lê, e todo destino de
// e-mail, usa a caixa de revisão. O endereço pessoal só sobrevive em identidade de conta
// (saveId do dono), allowlist e documento histórico.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { FEEDBACK_EMAIL, REVISOR_EMAIL } from './components/FeedbackLink';

const CONTATO = 'soulmon.revisor@gmail.com';
const PESSOAL = /mateus\.sprnd(@|%40)/i;
const raiz = resolve(__dirname, '..');
const ler = (p: string) => readFileSync(resolve(raiz, p), 'utf8');

const SUPERFICIES = [
  'index.html',
  ...readdirSync(resolve(raiz, 'public')).filter(f => f.endsWith('.html')).map(f => `public/${f}`),
  'src/components/FeedbackLink.tsx',
  'workers/push-scheduler.js',
  'site-beta/src/i18n/textos.ts',
  'site-beta/src/components/Privacidade.astro',
  'docs/PLAY-FICHA.md',
  'docs/PLAY-DATA-SAFETY.md',
  'docs/site-beta/POLITICA-PRIVACIDADE.md',
  'docs/site-beta/DEPLOY.md',
  'docs/lancamento/termos.rascunho.html',
];

describe('contato público', () => {
  it('feedback, bug e suporte vão para a caixa de revisão', () => {
    expect(FEEDBACK_EMAIL).toBe(CONTATO);
    expect(REVISOR_EMAIL).toBe(CONTATO);
  });
  it.each(SUPERFICIES)('%s não expõe o e-mail pessoal', arquivo => {
    // Registro datado do que foi respondido no Play Console não se reescreve.
    const vivo = ler(arquivo).split(/\r?\n/).filter(l => !l.startsWith('**Respondido de fato no Console')).join(' ');
    expect(vivo).not.toMatch(PESSOAL);
  });
  it.each(['public/privacidade.html', 'public/termos.html'])('%s publica o contato', arquivo => {
    expect(ler(arquivo)).toContain(CONTATO);
  });
});
