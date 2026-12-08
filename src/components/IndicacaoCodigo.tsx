import { useEffect, useState } from 'react';
import { getIndicacao } from '../utils/community';
import { sm2Button } from './form/FormKit';

/** D-72: o código de indicação de quem joga (amigo cola no cadastro) e quantos já entraram com ele (5 = Golden Glitchtama). */
export function IndicacaoCodigo({ saveId, isPt }: { saveId: string; isPt: boolean }) {
  const tx = (pt: string, en: string) => (isPt ? pt : en);
  const [painel, setPainel] = useState<{ codigo: string; indicados: number; meta: number } | null>(null);
  const [copia, setCopia] = useState<'' | 'ok' | 'falhou'>('');
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let vivo = true;
    getIndicacao(saveId).then(r => { if (vivo) setPainel(r); }).catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, [saveId]);
  if (!painel) return erro ? <p className="sm2-lib-s" style={{ margin: 0 }}>{tx('Não deu para carregar seu código de indicação.', 'Could not load your referral code.')}</p> : null;
  const copiar = () => {
    const fim = (r: 'ok' | 'falhou') => { setCopia(r); setTimeout(() => setCopia(''), 2000); };
    if (!navigator.clipboard) { fim('falhou'); return; }
    navigator.clipboard.writeText(painel.codigo).then(() => fim('ok'), () => fim('falhou'));
  };
  const feito = painel.indicados >= painel.meta;
  return (
    <section data-indicacao aria-label={tx('Indique amigos', 'Refer friends')} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <h3 className="sm2-lib-s" style={{ margin: 0, fontWeight: 600 }}>{tx('Indique amigos', 'Refer friends')}</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}>
        <span className="sm2-lib-s" style={{ flex: 1, color: 'var(--sm2-ink)' }}>
          {tx('Seu código', 'Your code')}: <strong data-indicacao-codigo>{painel.codigo}</strong>
        </span>
        <button type="button" onClick={copiar} style={sm2Button('outline', false, 'sm')}><span aria-live="polite">{copia === 'ok' ? tx('Copiado', 'Copied') : copia === 'falhou' ? tx('Copie à mão', 'Copy manually') : tx('Copiar', 'Copy')}</span></button>
      </div>
      <p className="sm2-lib-s" data-indicacao-progresso style={{ margin: 0 }}>
        {feito
          ? tx(`100 Bits por amigo que entrar com ele. ${painel.indicados} indicados: Golden Glitchtama conquistado.`, `100 Bits for each friend who joins with it. ${painel.indicados} referred: Golden Glitchtama earned.`)
          : tx(`100 Bits por amigo que entrar com ele. ${painel.indicados}/${painel.meta} para um Golden Glitchtama.`,
            `100 Bits for each friend who joins with it. ${painel.indicados}/${painel.meta} for a Golden Glitchtama.`)}
      </p>
    </section>
  );
}
