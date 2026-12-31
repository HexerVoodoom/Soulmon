import { tx } from '../utils/i18n';
import { nomeDoLugar, type Lugar, type LugarId } from '../utils/lugares';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';

/** Os lugares abertos de Além dos Portões, na aba Evento das Missões: a porta permanente da visita. Lugar fechado não aparece nem é contado. */
export function LugaresLista({ abertos, visitado, onVisitar }: { abertos: readonly Lugar[]; visitado: (l: Lugar) => boolean; onVisitar: (id: LugarId) => void }) {
  return (
    <ul data-lugares style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {abertos.map(l => {
        const nome = nomeDoLugar(l.id);
        const ja = visitado(l);
        const acao = ja ? tx('Voltar lá', 'Go again') : tx('Visitar', 'Visit');
        return (
          <li key={l.id} data-lugar={l.id} data-visitado={ja || undefined}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', border: '1px solid var(--sm2-line)', borderRadius: 'var(--sm2-radius-md)' }}>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ ...sm2Text, display: 'block', fontWeight: 600 }}>{nome}</span>
              {ja && <span style={{ ...sm2Hint, display: 'block' }}>{tx('Visitado', 'Visited')}</span>}
            </span>
            <button type="button" aria-label={`${acao}: ${nome}`} onClick={() => onVisitar(l.id)} style={sm2Button(ja ? 'outline' : 'primary')}>
              {acao}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
