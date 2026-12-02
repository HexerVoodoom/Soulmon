import { CheckRow } from './form/FormKit';
import { ATRIBUTOS_NIVEL, acaoAtributo, descricaoAtributo, limiteDeItens, type AtributoNivel, type ContagemAtributos, type ItemDoNivel } from '../utils/habitoNivel';

/** O "x2" do nível, em dourado (dono, 02/12/2026). */
export function MultiplicadorX({ x }: { x: number }) {
  return x >= 2 ? <b data-nivel-x style={{ color: 'var(--sm2-gold-ink)', fontWeight: 700 }}> x{x}</b> : null;
}

/** Os itens aumentados de um hábito ("intensidade aumentada x2"), um por linha. Usada no tooltip e na tela Editar. */
export function ItensDoNivel({ itens }: { itens: ItemDoNivel[] }) {
  if (!itens.length) return null;
  return (
    <ul data-nivel-itens style={{ margin: '4px 0 0', paddingLeft: 18 }}>
      {itens.map(i => <li key={i.atributo}>{i.texto}<MultiplicadorX x={i.x} /></li>)}
    </ul>
  );
}

/**
 * A lista de 3 itens com caixa de seleção e LIMITE (dono, 02/12/2026): ao ir para o nível 2 marca-se UM (marcar outro troca); ao ir para o
 * nível 3, até DOIS. Item já aumentado antes volta com o "x2" dourado (`anteriores`): "Aumentar a intensidade x2".
 */
export function ListaDeItens({ nivel, marcados, anteriores, isPt, onChange }: {
  nivel: 2 | 3;
  marcados: AtributoNivel[];
  anteriores: ContagemAtributos;
  isPt: boolean;
  onChange: (m: AtributoNivel[]) => void;
}) {
  const limite = limiteDeItens(nivel);
  const alterna = (a: AtributoNivel, on: boolean) => {
    if (!on) return onChange(marcados.filter(x => x !== a));
    if (limite === 1) return onChange([a]); // limite 1: marcar outro TROCA
    if (marcados.length < limite) onChange([...marcados, a]);
  };
  return (
    <div role="group" data-nivel-lista aria-label={isPt ? 'O que aumentar' : 'What to raise'}>
      {ATRIBUTOS_NIVEL.map(a => {
        const on = marcados.includes(a);
        const sem = !on && limite > 1 && marcados.length >= limite; // chegou ao limite: os outros ficam inertes
        return (
          <CheckRow key={a} checked={on} disabled={sem} onChange={v => alterna(a, v)}>
            {acaoAtributo(a, isPt)}<MultiplicadorX x={(anteriores[a] ?? 0) + 1} />
            <span data-nivel-desc style={{ display: 'block', color: 'var(--sm2-muted)', fontSize: 'var(--sm2-text-sm)' }}>{descricaoAtributo(a, isPt)}</span>
          </CheckRow>
        );
      })}
    </div>
  );
}
