import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { Icon } from './ui/Icon';
import { RestoreBackupSection } from './RestoreBackupSection';
import { InfoTip, InfoTipSection } from './ui/InfoTip';
import type { Language } from '../utils/i18n';
import { isAuthConfigured } from '../utils/auth';
import { readLocal } from '../utils/safeStorage';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { encerrarSessao } from '../utils/sessionReset';
import {
  requestExport, requestDelete, confirmDelete, downloadExport,
  type AccountFailure, type Bilingual, type DeletePlan, type DeleteRequest, type NotIncludedItem,
} from '../utils/accountData';

/**
 * SEUS DADOS — levar embora e apagar.
 *
 * Consome `functions/api/account.js` (contrato do servidor, não redesenhado
 * aqui). Três decisões desta tela, porque nenhuma delas é óbvia depois:
 *
 * 1. **503 é ESTADO, não erro.** As rotas são fail-closed enquanto o login não
 *    existe. A tela diz isso ANTES do toque — botão desabilitado com o motivo
 *    escrito —, em tinta neutra. Um botão que devolve erro sem explicação faz
 *    a pessoa achar que estragou alguma coisa, ou que o produto está mentindo
 *    sobre ter a função.
 * 2. **O inventário vem antes da confirmação.** O servidor devolve o que
 *    apaga, o que minimiza e o que SOBREVIVE; a pessoa lê os três antes de
 *    confirmar. Esconder o que sobrevive seria a única forma de dark pattern
 *    que ainda cabia aqui.
 * 3. **`naoIncluido` aparece NA TELA, não só dentro do arquivo baixado.** Quem
 *    exporta precisa saber que a psicometria e a data de nascimento nunca
 *    saíram do aparelho — e quem só abre o JSON depois já foi embora achando
 *    que levou tudo.
 *
 * Voz (trava do produto): quem está apagando a conta está indo embora. Sem
 * "tem certeza?", sem culpa, sem cancelar destacado. Confirmação clara, saída
 * sem fricção artificial — o Soulmon encoraja, inclusive na porta.
 */
interface AccountDataSectionProps {
  language: Language;
  /** Injeção para teste; em produção sai do localStorage. */
  saveId?: string | null;
  /** Injeção para teste: força o estado indisponível sem depender do env. */
  authAvailable?: boolean;
}

type ExportPhase = 'idle' | 'loading' | 'done';
type DeletePhase = 'idle' | 'loading' | 'plan' | 'deleting' | 'done';

const stackStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8 };

/**
 * Painel de leitura: `surface-2` em tinta neutra, sem filete, sem âmbar, sem
 * vermelho — é informação/ESTADO (o 503, o inventário), nunca alarme (canvas
 * Conta D-K7). A borda de perigo que o inventário de apagar tinha saiu: a
 * família não usa o acento de perigo.
 */
function Panel({ children }: { children: ReactNode }) {
  return <div className="sm2-conta-panel">{children}</div>;
}

function pick(b: Bilingual | undefined, isPt: boolean): string | null {
  if (!b) return null;
  return isPt ? b['pt-BR'] : b.en;
}

/** O que NÃO está aqui — lista legível, com a chave técnica como rótulo. */
function NotIncluded({ items, isPt }: { items: NotIncludedItem[]; isPt: boolean }) {
  if (!items?.length) return null;
  return (
    <div style={stackStyle}>
      <p style={{ ...sm2Text, fontWeight: 500 }}>
        {isPt ? 'O que NÃO está aqui' : 'What is NOT here'}
      </p>
      <ul style={{ ...stackStyle, listStyle: 'none', margin: 0, padding: 0 }}>
        {items.map(item => (
          <li key={item.what} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <p className="sm2-num" style={{ ...sm2Hint, fontWeight: 500, flex: 1, minWidth: 0 }}>{item.what}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Os rótulos das três colunas do inventário e a explicação de cada uma (a explicação mora no "i" único da seção). */
function inventoryBlocks(isPt: boolean): Array<{ key: keyof DeletePlan; title: string; hint: string }> {
  return [
    {
      key: 'apaga',
      title: isPt ? 'Some para sempre' : 'Gone for good',
      hint: isPt ? 'Seu bichinho, seu progresso e seu perfil público.' : 'Your buddy, your progress and your public profile.',
    },
    {
      key: 'minimiza',
      title: isPt ? 'Fica só o essencial' : 'Only the essentials stay',
      hint: isPt ? 'Sai o uso (IA, anúncios); ficam os campos da compra.' : 'Usage (AI, ads) goes; the purchase fields stay.',
    },
    {
      key: 'sobrevive',
      title: isPt ? 'Continua existindo' : 'Stays around',
      hint: isPt
        ? 'O vínculo do seu comprovante de compra: impede que um recibo vire várias contas e deixa você restaurar a compra com o mesmo e-mail.'
        : 'The link to your purchase receipt: it stops one receipt from becoming several accounts and lets you restore the purchase with the same email.',
    },
  ];
}

/** As três colunas do inventário, sempre as três — inclusive a que sobrevive. */
function Inventory({ plan, isPt }: { plan: DeletePlan; isPt: boolean }) {
  const blocks = inventoryBlocks(isPt);
  return (
    <div style={stackStyle}>
      {blocks.map(b => (
        <div key={b.key}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <p style={{ ...sm2Text, fontWeight: 500, flex: 1, minWidth: 0 }}>{b.title}</p>
          </div>
          {plan[b.key].length > 0 ? (
            <ul className="sm2-num" style={{ ...sm2Hint, margin: '4px 0 0', paddingLeft: 18 }}>
              {plan[b.key].map(line => <li key={line}>{line}</li>)}
            </ul>
          ) : (
            <p style={{ ...sm2Hint, marginTop: 4 }}>{isPt ? '— nada aqui' : '— nothing here'}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export function AccountDataSection({ language, saveId: saveIdProp, authAvailable }: AccountDataSectionProps) {
  const isPt = language === 'pt-BR';
  const saveId = saveIdProp !== undefined ? saveIdProp : readLocal(STORAGE_KEYS.SAVE_ID);
  const available = authAvailable !== undefined ? authAvailable : isAuthConfigured();

  const [exportPhase, setExportPhase] = useState<ExportPhase>('idle');
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [notIncluded, setNotIncluded] = useState<NotIncludedItem[] | null>(null);
  const [exportFail, setExportFail] = useState<AccountFailure | null>(null);

  const [deletePhase, setDeletePhase] = useState<DeletePhase>('idle');
  const [pending, setPending] = useState<DeleteRequest | null>(null);
  const [deleteFail, setDeleteFail] = useState<AccountFailure | null>(null);
  const [farewell, setFarewell] = useState<string | null>(null);

  // A janela é de 15 minutos e ela pode vencer com a tela aberta. Deixar o
  // botão vivo depois do vencimento entrega um 409 no rosto de quem já tinha
  // decidido — melhor a tela virar sozinha e oferecer pedir de novo.
  const expiryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (expiryTimer.current) clearTimeout(expiryTimer.current); }, []);

  /**
   * Sem 503 do servidor a gente ainda sabe: as rotas exigem login verificado e
   * o login não está configurado neste build. Dizer isso antes do toque é a
   * diferença entre "indisponível" e "quebrado".
   */
  const localUnavailable: AccountFailure | null = available ? null : { kind: 'unavailable' };

  const failText = (f: AccountFailure | null): string | null => {
    if (!f) return null;
    if (f.kind === 'unavailable') {
      return pick(f.aviso, isPt) ?? (isPt
        ? 'Esta função liga junto com o login, porque sem login não temos como saber que é você. Preferimos deixar indisponível a arriscada. Não é nada que você fez.'
        : 'This feature turns on with sign-in, because without it we cannot be sure it is you. We’d rather leave it unavailable than risky. Nothing you did caused this.');
    }
    if (f.kind === 'assinatura-ativa') {
      return pick(f.aviso, isPt) ?? (isPt
        ? 'Sua assinatura ainda está ativa e apagar a conta não a cancela na Google. Cancele na Google Play (Pagamentos e assinaturas) e peça de novo.'
        : 'Your subscription is still active and deleting the account does not cancel it on Google. Cancel it in Google Play (Payments & subscriptions) and ask again.');
    }
    if (f.kind === 'expired') {
      return isPt
        ? 'Este pedido venceu (ele vale 15 minutos). Peça de novo e a lista volta igual.'
        : 'This request has expired (it lasts 15 minutes). Ask again and the list comes back the same.';
    }
    if (f.kind === 'denied') {
      return isPt
        ? 'Entre com o e-mail desta conta para continuar.'
        : 'Sign in with this account’s email to continue.';
    }
    if (f.kind === 'network') {
      return isPt
        ? 'Não conseguimos falar com o servidor. Nada foi alterado — dá para tentar de novo quando a conexão voltar.'
        : 'We could not reach the server. Nothing changed — you can try again when the connection is back.';
    }
    return isPt
      ? `O servidor respondeu ${f.status}. Nada foi alterado.`
      : `The server answered ${f.status}. Nothing changed.`;
  };

  const handleExport = async () => {
    if (!saveId) return;
    setExportPhase('loading');
    setExportFail(null);
    const res = await requestExport(saveId);
    if (!res.ok) {
      setExportFail(res.failure);
      setExportPhase('idle');
      return;
    }
    setNotIncluded(res.value.naoIncluido || []);
    const delivered = downloadExport(res.value);
    setExportNote(delivered
      ? pick(res.value.aviso, isPt)
      : (isPt ? 'Seus dados vieram, mas este aparelho não conseguiu salvar o arquivo.' : 'Your data arrived, but this device could not save the file.'));
    setExportPhase('done');
  };

  const handleDeleteRequest = async () => {
    if (!saveId) return;
    setDeletePhase('loading');
    setDeleteFail(null);
    const res = await requestDelete(saveId);
    if (!res.ok) {
      setDeleteFail(res.failure);
      setDeletePhase('idle');
      return;
    }
    setPending(res.value);
    setDeletePhase('plan');
    if (expiryTimer.current) clearTimeout(expiryTimer.current);
    expiryTimer.current = setTimeout(() => {
      setPending(null);
      setDeletePhase('idle');
      setDeleteFail({ kind: 'expired' });
    }, Math.max(1, res.value.expiresInSeconds) * 1000);
  };

  const handleDeleteConfirm = async () => {
    if (!saveId || !pending) return;
    setDeletePhase('deleting');
    setDeleteFail(null);
    const res = await confirmDelete(saveId, pending.confirmToken);
    if (!res.ok) {
      setDeleteFail(res.failure);
      // Token vencido/recusado: a lista antiga não vale mais, volta ao começo.
      setDeletePhase(res.failure.kind === 'expired' ? 'idle' : 'plan');
      if (res.failure.kind === 'expired') setPending(null);
      return;
    }
    // A resposta do servidor DECLARA que as inscrições de push não são
    // alcançáveis por ele. Desfazer as deste aparelho é o que torna aquela
    // frase verdadeira — melhor esforço, e o resultado não bloqueia a saída.
    try {
      const notif = await import('../utils/notifications');
      await notif.unsubscribeFromPush();
      await notif.unregisterFromPushNotifications();
    } catch { /* sem push neste ambiente: a exclusão já aconteceu */ }
    // O servidor apagou a conta: o aparelho também larga o save dela, a sessão e as
    // inscrições (dono único `sessionReset`). Sem reload agora — a despedida
    // continua na tela; "Voltar ao início" recarrega na entrada.
    await encerrarSessao({ motivo: 'account-deleted', copiaDeSeguranca: false, revogarPush: false, recarregar: null });
    setPending(null);
    setFarewell(pick(res.value.aviso, isPt));
    setNotIncluded(res.value.naoIncluido || []);
    setDeletePhase('done');
  };

  const busy = exportPhase === 'loading' || deletePhase === 'loading' || deletePhase === 'deleting';
  const blocked = !!localUnavailable || !saveId;

  // R8-i (04/10/2026): UM "i" por tela — os porquês do inventário e do "o que não está aqui"
  // moram aqui; os rótulos e itens continuam visíveis (EXCECOES-TEXTO-VISIVEL, ROT).
  const planoAberto = (deletePhase === 'plan' || deletePhase === 'deleting') && !!pending;
  const itensFora = planoAberto ? pending!.naoIncluido : (exportPhase === 'done' || deletePhase === 'done') ? notIncluded : null;
  const temDica = planoAberto || !!itensFora?.length;

  return (
    <div style={stackStyle}>
      {temDica && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: -8 }}>
          <InfoTip language={language} label={isPt ? 'Sobre seus dados' : 'About your data'} align="right" style={{ minHeight: 24 }}>
            {planoAberto && inventoryBlocks(isPt).map((b, i, arr) => (
              <InfoTipSection key={b.key} title={b.title} last={!itensFora?.length && i === arr.length - 1}>{b.hint}</InfoTipSection>
            ))}
            {itensFora?.map((item, i, arr) => (
              <InfoTipSection key={item.what} title={item.what} last={i === arr.length - 1}>{pick(item, isPt)}</InfoTipSection>
            ))}
          </InfoTip>
        </div>
      )}
      {/* INDISPONÍVEL — primeiro, e antes de qualquer botão. */}
      {localUnavailable && (
        <Panel>
          <p style={{ ...sm2Text, fontWeight: 500 }}>
            {isPt ? 'Ainda não disponível' : 'Not available yet'}
          </p>
          <p id="sm-account-unavailable" style={sm2Hint}>{failText(localUnavailable)}</p>
        </Panel>
      )}
      {!localUnavailable && !saveId && (
        <p style={sm2Hint}>
          {isPt
            ? 'Entre com seu e-mail acima para ver e apagar o que o servidor guarda.'
            : 'Sign in with your email above to see and erase what the server keeps.'}
        </p>
      )}

      {/* ── LEVAR EMBORA ────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={handleExport}
        disabled={blocked || busy}
        aria-describedby={localUnavailable ? 'sm-account-unavailable' : undefined}
        style={{ ...sm2Button('outline', blocked || busy), width: '100%' }}
      >
        {/* `download` 20 em `primary-ink` no exportar (canvas DadosTelemetria);
            inerte = `muted`, por tinta, nunca alfa. */}
        <Icon name="download" size={20} tone={blocked || busy ? 'muted' : 'primary'} />
        {exportPhase === 'loading'
          ? (isPt ? 'Preparando…' : 'Preparing…')
          : (isPt ? 'Baixar meus dados' : 'Download my data')}
      </button>

      {/* ── APAGAR ──────────────────────────────────────────────────────── */}
      {deletePhase !== 'plan' && deletePhase !== 'done' && (
        <button
          type="button"
          onClick={handleDeleteRequest}
          disabled={blocked || busy}
          aria-describedby={localUnavailable ? 'sm-account-unavailable' : undefined}
          style={{ ...sm2Button('outline', blocked || busy), width: '100%' }}
        >
          {deletePhase === 'loading'
            ? (isPt ? 'Montando a lista…' : 'Building the list…')
            : (isPt ? 'Apagar minha conta' : 'Delete my account')}
        </button>
      )}

      {/* O INVENTÁRIO — o que você perde, antes de confirmar. */}
      {deletePhase === 'plan' || deletePhase === 'deleting' ? (
        <Panel>
          <p style={sm2Text}>{pick(pending?.aviso, isPt)}</p>
          {pending && <Inventory plan={pending.plano} isPt={isPt} />}
          {pending && <NotIncluded items={pending.naoIncluido} isPt={isPt} />}
          <p style={sm2Hint}>{pick(pending?.prazo, isPt)}</p>
          {/* "Erase now" em `outline` (D-K6: perda irreversível nunca em
              primário, nunca no acento de perigo) e "Go back" `quiet` — de
              largura inteira, um sobre o outro. */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={deletePhase === 'deleting'}
              style={{ ...sm2Button('outline', deletePhase === 'deleting'), width: '100%' }}
            >
              {deletePhase === 'deleting'
                ? (isPt ? 'Apagando…' : 'Erasing…')
                : (isPt ? 'Apagar agora' : 'Erase now')}
            </button>
            {/* Voltar existe, e é QUIETO. Destacar o "cancelar" numa saída é a
                definição de dark pattern — quem chegou até aqui decidiu. */}
            <button
              type="button"
              onClick={() => { setDeletePhase('idle'); setPending(null); setDeleteFail(null); }}
              disabled={deletePhase === 'deleting'}
              style={{ ...sm2Button('quiet'), width: '100%' }}
            >
              {isPt ? 'Voltar' : 'Go back'}
            </button>
          </div>
        </Panel>
      ) : null}

      {/* ── SAÍDAS: sucesso, o que não estava incluído, e as falhas ─────── */}
      <div aria-live="polite" style={stackStyle}>
        {/* As respostas em `muted` 12; as boas em `ink` 500 — nenhuma em
            vermelho (D-K7). */}
        {exportPhase === 'done' && exportNote && (
          <p style={{ ...sm2Hint, color: 'var(--sm2-ink)', fontWeight: 500 }}>{exportNote}</p>
        )}
        {farewell && <p style={{ ...sm2Text, fontWeight: 500 }}>{farewell}</p>}
        {deletePhase === 'done' && (
          <button type="button" data-farewell-restart onClick={() => { try { globalThis.location?.reload(); } catch { /* sem window */ } }} style={{ ...sm2Button('outline'), width: '100%' }}>
            {isPt ? 'Voltar ao início' : 'Back to start'}
          </button>
        )}
        {(exportPhase === 'done' || deletePhase === 'done') && notIncluded && (
          <Panel><NotIncluded items={notIncluded} isPt={isPt} /></Panel>
        )}
        {exportFail && exportFail.kind !== 'unavailable' && (
          <p style={sm2Hint}>{failText(exportFail)}</p>
        )}
        {exportFail?.kind === 'unavailable' && <p style={sm2Hint}>{failText(exportFail)}</p>}
        {deleteFail && deleteFail.kind !== 'unavailable' && (
          <p style={sm2Hint}>{failText(deleteFail)}</p>
        )}
        {deleteFail?.kind === 'unavailable' && <p style={sm2Hint}>{failText(deleteFail)}</p>}
      </div>

      {/* ── RESTAURAR BACKUP (L08-04): cópias do aparelho + arquivo exportado ── */}
      <RestoreBackupSection language={language} />
    </div>
  );
}
