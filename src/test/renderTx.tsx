import { afterEach } from 'vitest';
import { render as rtlRender } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { setTxLanguage } from '../utils/i18n';

/** Faz o papel do App: o idioma de tx() segue a prop `language` do elemento montado (ou de um filho direto). */
const achar = (n: ReactNode, d = 0): string | undefined => {
  const p = (n as ReactElement | null)?.props as { language?: string; isPt?: boolean; children?: ReactNode } | undefined;
  if (!p || d > 3) return undefined;
  if (p.language === undefined && typeof p.isPt === 'boolean') return p.isPt ? 'pt-BR' : 'en-US';
  return p.language ?? (Array.isArray(p.children) ? p.children : [p.children]).map(c => achar(c, d + 1)).find(Boolean);
};
const sync = (ui: ReactNode) => { const l = achar(ui); if (l) setTxLanguage(l === 'pt-BR' ? 'pt-BR' : 'en-US'); };
export const render: typeof rtlRender = ((ui: ReactElement, o?: object) => {
  sync(ui);
  const r = rtlRender(ui, o);
  const re = r.rerender;
  r.rerender = (next: ReactNode) => { sync(next); re(next); };
  return r;
}) as typeof rtlRender;
afterEach(() => setTxLanguage('en-US'));
