import { useEffect, useState } from 'react';
import { ModalSheet } from './form/FormKit';
import { tx, type Language } from '../utils/i18n';
import { diasJogadosEmDezembro, NATAL_META_DIAS } from '../utils/natalMissoes';
import { NATAL_GUIRLANDA_ID, NATAL_ARVORE_ID, NATAL_NEVE_ID, NATAL_PISCA_ID, NATAL_CAIXA_ID, NATAL_CAIXAS_ID, NATAL_FUNDO_ID, NATAL_MOLDURA_ID, type NatalEstado } from '../utils/natal';

/** A tela do evento de Natal (§P3-NATAL, chunk lazy): período, as metas, progresso e o que já foi ganho. Só leitura. */
export function NatalSheet({ language, natal, saveId, onClose }: { language: Language; natal: NatalEstado; saveId?: string; onClose: () => void }) {
  const dias = diasJogadosEmDezembro(natal.natalDias ?? []);
  const presentes = natal.natalPresentes ?? 0;
  const de = (n: number, meta: number) => `${Math.min(n, meta)}/${meta}`;
  const metas = [
    { id: NATAL_FUNDO_ID, nome: tx('Fundo de Natal', 'Christmas Background'), progresso: de(dias, NATAL_META_DIAS),
      como: tx('Jogue 10 dias em dezembro (não precisam ser seguidos). O dia vale com 1 tarefa ou hábito concluído.', 'Play 10 days in December (they need not be consecutive). A day counts with 1 completed task or habit.') },
    { id: NATAL_MOLDURA_ID, nome: tx('Moldura Guirlanda', 'Garland Frame'), progresso: tx('19 a 25/12', 'Dec 19–25'),
      como: tx('Abra o jogo com internet, com o save na nuvem, entre 19 e 25/12.', 'Open the game online, with cloud save, between Dec 19 and 25.') },
    { id: NATAL_CAIXA_ID, nome: tx('Caixa de presente', 'Gift Box'), progresso: de(presentes, 10),
      como: tx('Dê 10 presentes de Bits a amigos durante o evento.', 'Send 10 Bit gifts to friends during the event.') },
    { id: NATAL_CAIXAS_ID, nome: tx('Pilha de presentes', 'Gift Stack'), progresso: de(presentes, 25),
      como: tx('Dê 25 presentes de Bits a amigos durante o evento.', 'Send 25 Bit gifts to friends during the event.') },
    { id: NATAL_GUIRLANDA_ID, nome: tx('Guirlanda de Natal', 'Christmas Garland'), progresso: de(natal.natalConvidados ?? 0, 3),
      como: tx('Convide 3 amigos: cada um usa o seu código e joga 3 dias.', 'Invite 3 friends: each uses your code and plays 3 days.') },
    { id: NATAL_ARVORE_ID, nome: tx('Árvore de Natal', 'Christmas Tree'), progresso: tx('Assinantes', 'Members'),
      como: tx('Para quem tiver a assinatura ativa em um dia do evento. Chega quando o jogo sincroniza.', 'For an active membership on a day of the event. Arrives when the game syncs.') },
    { id: NATAL_PISCA_ID, nome: tx('Pisca-pisca', 'String Lights'), progresso: tx('Assinantes', 'Members'),
      como: tx('Vem junto com a árvore e acende quando a luz apaga.', 'Comes with the tree and lights up when the lights go out.') },
    { id: NATAL_NEVE_ID, nome: tx('Natal com neve', 'Snowy Christmas'), progresso: de(dias, NATAL_META_DIAS),
      como: tx('Assinantes com 10 dias jogados em dezembro.', 'Members with 10 days played in December.') },
  ];
  return (
    <ModalSheet open moldura="dono" fundoVazio sobreTelas title={tx('Natal', 'Christmas')} onClose={onClose} language={language}>
      <div className="sm-natal">
        <p>{tx('De 15/12/2026 a 05/01/2027 (horário de Brasília). O que você ganhar fica com você.', 'Dec 15, 2026 to Jan 5, 2027 (Brasília time). What you earn is yours to keep.')}</p>
        <ul>
          {metas.map(m => {
            const ganho = !!natal.natalPremios?.includes(m.id);
            return (
              <li key={m.id} data-natal-meta={m.id} data-ganho={ganho ? '' : undefined}>
                <strong>{m.nome}</strong>
                <span data-natal-estado>{ganho ? tx('Ganho', 'Earned') : m.progresso}</span>
                <small>{m.como}</small>
              </li>
            );
          })}
        </ul>
        {saveId && <ConviteNatal saveId={saveId} />}
        <p><small>{tx('O progresso atualiza quando o jogo sincroniza. Cada amigo conta 1 presente por dia.', 'Progress updates when the game syncs. Each friend counts 1 gift per day.')}</small></p>
      </div>
    </ModalSheet>
  );
}

/** Convite de amigo (§P3-NATAL-CONVITE): meu código para mostrar e o campo para usar o de quem me convidou. O servidor decide tudo. */
function ConviteNatal({ saveId }: { saveId: string }) {
  const [painel, setPainel] = useState<{ codigo: string; validos: number; pendentes: number; meta: number } | null>(null);
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    let vivo = true;
    import('../utils/community').then(m => m.getNatalConvite(saveId)).then(r => { if (vivo) setPainel(r); }).catch(() => {});
    return () => { vivo = false; };
  }, [saveId]);
  const usar = async () => {
    try {
      await (await import('../utils/community')).usarNatalConvite(saveId, codigo);
      setAviso(tx('Código aceito! Jogue 3 dias e o presente chega por carta.', 'Code accepted! Play 3 days and the gift arrives by letter.'));
    } catch (e) {
      const m = String((e as Error)?.message ?? e);
      setAviso(/already-used/.test(m) ? tx('Você já usou um código.', 'You already used a code.')
        : /same-network|self|cycle/.test(m) ? tx('Esse código não vale para você.', 'That code does not work for you.')
          : tx('Código inválido ou fora do prazo.', 'Invalid code or out of time.'));
    }
  };
  return (
    <section data-natal-convite>
      <h3>{tx('Convide amigos', 'Invite friends')}</h3>
      {painel && (
        <p>
          {tx('Seu código', 'Your code')}: <strong data-natal-codigo>{painel.codigo}</strong>
          {' '}({painel.validos}/{painel.meta}{painel.pendentes ? tx(`, ${painel.pendentes} jogando`, `, ${painel.pendentes} playing`) : ''})
        </p>
      )}
      <label>
        {tx('Foi convidado? Digite o código', 'Were you invited? Enter the code')}
        <input value={codigo} maxLength={8} autoCapitalize="characters" onChange={e => setCodigo(e.target.value.toUpperCase())} />
      </label>
      <button type="button" disabled={codigo.length !== 8} onClick={usar}>{tx('Usar código', 'Use code')}</button>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
