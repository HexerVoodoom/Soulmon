import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { getIndicacao } from '../utils/community';
import { tx } from '../utils/i18n';
import { Icon } from './ui/Icon';

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.soulmon';
/** Arte de marketing que já existe (a do link do site); vai junto quando o aparelho aceita arquivo no compartilhamento. */
const IMAGEM_CONVITE = '/og-image.png';

const botaoIcone = {
  minWidth: 48, minHeight: 48, padding: 0, border: 'none', background: 'none', cursor: 'pointer',
  color: 'var(--sm2-ink)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
} as const;

/** O plugin de share do app só anexa arquivo por file://: grava a arte no cache e devolve a URI; falhou = só texto, com log. */
async function imagemNoCache(): Promise<string | undefined> {
  try {
    const blob = await (await fetch(IMAGEM_CONVITE)).blob();
    const data = await new Promise<string>((ok, erro) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result).split(',')[1] ?? '');
      fr.onerror = () => erro(fr.error);
      fr.readAsDataURL(blob);
    });
    return (await Filesystem.writeFile({ path: 'soulmon-convite.png', data, directory: Directory.Cache })).uri;
  } catch (e) {
    console.warn('[indicacao] imagem do convite não foi junto', e);
    return undefined;
  }
}

export function mensagemConvite(codigo: string): string {
  return tx('Vem cuidar de um Soulmon comigo! Entre com o meu código {c} e ganhe um Glitchtama de 1 semana. {u}',
    'Come raise a Soulmon with me! Join with my code {c} and get a 1-week Glitchtama. {u}')
    .replace('{c}', codigo).replace('{u}', PLAY_URL);
}

/** D-72: o código de indicação de quem joga (amigo cola no cadastro) e quantos já entraram com ele (5 = Golden Glitchtama). */
export function IndicacaoCodigo({ saveId }: { saveId: string }) {
  const [painel, setPainel] = useState<{ codigo: string; indicados: number; meta: number } | null>(null);
  const [erro, setErro] = useState(false);
  // A imagem vem antes do toque: buscar depois do clique pode vencer o gesto e o Android recusa o share.
  const [imagem, setImagem] = useState<File[] | undefined>();
  useEffect(() => {
    fetch(IMAGEM_CONVITE).then(r => r.blob()).then(b => {
      const f = [new File([b], 'soulmon.png', { type: 'image/png' })];
      if (navigator.canShare?.({ files: f })) setImagem(f);
    }).catch(() => { /* sem imagem: vai só o texto */ });
  }, []);
  useEffect(() => {
    let vivo = true;
    getIndicacao(saveId).then(r => { if (vivo) setPainel(r); }).catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, [saveId]);
  if (!painel) return erro ? <p className="sm2-lib-s" style={{ margin: 0 }}>{tx('Não deu para carregar seu código de indicação.', 'Could not load your referral code.')}</p> : null;

  const falhou = () => toast(tx('Copie o código à mão', 'Copy the code manually'));
  const copiar = () => {
    if (!navigator.clipboard) { falhou(); return; }
    navigator.clipboard.writeText(painel.codigo).then(() => toast(tx('Código copiado', 'Code copied')), falhou);
  };
  const compartilhar = () => {
    const text = mensagemConvite(painel.codigo);
    const cancelou = (e: unknown) => /cancel|abort/i.test(String((e as Error)?.message ?? e));
    if (Capacitor.isNativePlatform()) {
      void imagemNoCache().then(uri => Share.share(uri ? { text, files: [uri] } : { text }))
        .catch((e: unknown) => { if (!cancelou(e)) falhou(); });
      return;
    }
    if (typeof navigator.share !== 'function') { // WebView sem Web Share: a mensagem vai para a área de transferência
      if (!navigator.clipboard) { falhou(); return; }
      navigator.clipboard.writeText(text).then(() => toast(tx('Convite copiado', 'Invite copied')), falhou);
      return;
    }
    navigator.share(imagem ? { text, files: imagem } : { text }).catch((e: unknown) => {
      if ((e as Error)?.name !== 'AbortError') falhou();
    });
  };

  const feito = painel.indicados >= painel.meta;
  return (
    <section data-indicacao aria-label={tx('Indique um amigo', 'Refer a friend')} style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
      <h3 className="sm2-lib-s" style={{ margin: 0, fontWeight: 600 }}>{tx('Indique um amigo', 'Refer a friend')}</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, minHeight: 48 }}>
        <span className="sm2-lib-s" style={{ flex: 1, color: 'var(--sm2-ink)' }}>
          {tx('Seu código', 'Your code')}: <strong data-indicacao-codigo>{painel.codigo}</strong>
        </span>
        <button type="button" data-indicacao-copiar onClick={copiar} style={botaoIcone} aria-label={tx('Copiar código', 'Copy code')}>
          <Icon name="content_copy" size={20} tone="inherit" />
        </button>
        <button type="button" data-indicacao-compartilhar onClick={compartilhar} style={botaoIcone} aria-label={tx('Compartilhar convite', 'Share invite')}>
          <Icon name="share" size={20} tone="inherit" />
        </button>
      </div>
      <p className="sm2-lib-s" data-indicacao-progresso style={{ margin: 0 }}>
        {feito
          ? tx('100 Bits por amigo que entrar com ele. {n} indicados: Golden Glitchtama conquistado.', '100 Bits for each friend who joins with it. {n} referred: Golden Glitchtama earned.').replace('{n}', String(painel.indicados))
          : tx('100 Bits por amigo que entrar com ele. {n}/{m} para um Golden Glitchtama.', '100 Bits for each friend who joins with it. {n}/{m} for a Golden Glitchtama.').replace('{n}', String(painel.indicados)).replace('{m}', String(painel.meta))}
      </p>
    </section>
  );
}
