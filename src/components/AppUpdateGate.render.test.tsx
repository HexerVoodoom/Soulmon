import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { UpdateBlockScreen } from './AppUpdateGate';

describe('UpdateBlockScreen (atualização obrigatória)', () => {
  it('tela cheia com título e um único botão, sem fechar nem "Depois"', () => {
    const html = renderToStaticMarkup(<UpdateBlockScreen onUpdate={vi.fn()} />);
    expect(html).toContain('data-app-update-block');
    expect(html).toContain('position:fixed');
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('data-app-update-ok');
    expect(html).not.toContain('data-app-update-later');
    expect(html).toMatch(/nova versão está disponível|new version is available/);
  });
});
