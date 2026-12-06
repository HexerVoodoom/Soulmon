// @vitest-environment jsdom
/**
 * 29/11/2026 (dono): cada conquista ganha um "?" em círculo no canto; tocar abre "como conseguir" (PT/EN), Esc fecha, alvo ≥ 44.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { render } from '../../test/renderTx';
import { ConquistasSheet } from './MercadoSheets';
import { ModalInfoSlotProvider } from '../ui/InfoTip';
import { MISSIONS, MISSION_CATEGORIES } from '../../utils/missions';

afterEach(cleanup);

describe('Conquistas — o "?" de cada card', () => {
  for (const language of ['pt-BR', 'en-US'] as const) {
    it(`${language}: todo card tem o "?" e o toque diz como conseguir; Esc fecha`, () => {
      const pt = language === 'pt-BR';
      // Dentro de uma moldura (o prédio do Mercado) o "?" continua no card: não vai para o "i" único do canto.
      const slot = document.body.appendChild(document.createElement('span'));
      const { container, getAllByRole } = render(
        <ModalInfoSlotProvider slot={slot}><ConquistasSheet language={language} missionProgress={{}} /></ModalInfoSlotProvider>,
      );
      let vistos = 0;
      for (const tab of getAllByRole('tab').slice(0, MISSION_CATEGORIES.length)) {
        fireEvent.click(tab);
        for (const li of Array.from(container.querySelectorAll('[data-mission]'))) {
          const m = MISSIONS.find(x => x.id === li.getAttribute('data-mission'))!;
          const q = li.querySelector('button.sm2-conq-ajuda') as HTMLButtonElement;
          expect(q.textContent).toBe('?');
          expect(q.getAttribute('aria-label')).toBe(pt ? `Como ganhar: ${m.namePt}` : `How to earn: ${m.nameEn}`);
          expect(q.getAttribute('aria-expanded')).toBe('false');
          expect(parseInt(q.style.minWidth, 10)).toBeGreaterThanOrEqual(44);
          expect(parseInt(q.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
          fireEvent.click(q);
          expect(q.getAttribute('aria-expanded')).toBe('true');
          expect(document.querySelector('[data-mission-how]')!.textContent).toBe(pt ? m.descPt : m.descEn);
          fireEvent.keyDown(window, { key: 'Escape' });
          expect(document.querySelector('[data-info-tip-panel]')).toBeNull();
          expect(q.getAttribute('aria-expanded')).toBe('false');
          vistos += 1;
        }
      }
      expect(vistos).toBe(MISSIONS.length);
      slot.remove();
    });
  }
});
