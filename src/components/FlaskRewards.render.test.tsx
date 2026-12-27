// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../utils/subscription', () => ({ useSubscriptionStatus: () => ({ active: true }) }));
import { FlaskRewards } from './FlaskRewards';

afterEach(cleanup);

describe('FlaskRewards: botão de receber', () => {
  it('o rótulo é um texto só, "(N)" sem espaço nos parênteses', () => {
    const { container } = render(<FlaskRewards pontos={315} grants={{}} onClaim={async () => undefined} />);
    const botao = container.querySelector('[data-flask-claim]') as HTMLElement;
    expect(botao.textContent).toMatch(/\(\d+\)$/);
    expect(botao.querySelector('.sm2-num')).toBeNull();
  });
});
