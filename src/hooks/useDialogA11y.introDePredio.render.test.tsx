// @vitest-environment jsdom
/**
 * A tela travada ao abrir o NPC de um prédio. O `NpcSequence` real é IRMÃO DIRETO do ramo da folha (o `PresentationSlot`
 * não cria DOM no `App`): um diálogo que monta depois dele não pode inertizá-lo. Inerte, ele continua pintado por cima
 * (z 200, fixed) mas não recebe toque: nada responde, só o voltar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { render } from '../test/renderTx';
import { useState } from 'react';
import { AreaIntro } from '../components/AreaIntro';
import { AreaSheet } from '../components/nav/AreaSheet';
import { closeTopBackLayer, hasBackLayer } from '../utils/backStack';
import type { AreaId } from '../navigation';

afterEach(cleanup);

function Tela({ area, folha }: { area: AreaId | null; folha: boolean }) {
  const [aberta, setAberta] = useState(true);
  const [pulada, setPulada] = useState<AreaId | null>(null);
  return (
    <div data-app-root>
      <main>
        {folha && (
          <AreaSheet areaId="mercado" lotId="itens" language="pt-BR" title="Loja" closeLabel="Fechar loja"
            open={aberta} onClose={() => setAberta(false)}><button>comprar</button></AreaSheet>
        )}
      </main>
      {area && pulada !== area && <AreaIntro key={area} area={area} language="pt-BR" onFinish={() => setPulada(area)} />}
    </div>
  );
}

const fala = () => document.querySelector<HTMLElement & { inert?: boolean }>('[data-npc-sequence]');
const inertes = () => document.querySelectorAll('[data-sm2-inert]');
const viva = (el: Element) => !el.closest('[data-sm2-inert], [inert], [aria-hidden="true"]');

describe('intro de prédio + folha do prédio: nada trava', () => {
  it('a folha que monta DEPOIS da fala não a inertiza', () => {
    const { rerender } = render(<Tela area="mercado" folha={false} />);
    rerender(<Tela area="mercado" folha />);
    expect(viva(fala()!)).toBe(true);
  });

  it('dois prédios novos em sequência: as duas falas respondem e nada fica preso no fim', () => {
    const { rerender } = render(<Tela area="mercado" folha={false} />);
    fireEvent.click(document.querySelector('[data-npc-skip]')!);
    rerender(<Tela area="arena" folha={false} />);
    rerender(<Tela area="arena" folha />);
    expect(viva(fala()!)).toBe(true);
    fireEvent.click(document.querySelector('[data-npc-skip]')!);
    expect(fala()).toBeNull();
    expect(viva(document.querySelector('[data-area-sheet-frame]')!)).toBe(true);
    expect(inertes()).toHaveLength(0);
  });

  it('voltar do Android: fecha as duas camadas e devolve o app destravado', () => {
    const { rerender } = render(<Tela area="mercado" folha={false} />);
    rerender(<Tela area="mercado" folha />);
    for (let n = 0; n < 2; n++) { const had = hasBackLayer(); expect(had).toBe(true); rerenderBack(); }
    expect(fala()).toBeNull();
    expect(document.querySelector('[data-area-sheet]')).toBeNull();
    expect(hasBackLayer()).toBe(false);
    expect(inertes()).toHaveLength(0);
    expect(document.body.style.overflow).toBe('');
  });
});

function rerenderBack() { act(() => { closeTopBackLayer(); }); }
