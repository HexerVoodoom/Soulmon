import { ModalSheet, sm2Button, sm2Text } from './form/FormKit';
import { resolveLanguage, type Language, tx } from '../utils/i18n';
import { readLocal } from '../utils/safeStorage';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { playBotaoCancelar, playBotaoPrincipal } from '../utils/sounds';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  /** Rótulos dos botões. Sem eles o diálogo saía em inglês fixo. */
  confirmLabel?: string;
  cancelLabel?: string;
  /**
   * Idioma do chrome do diálogo (o "Fechar" do sheet). Opcional porque o
   * único call-site passa os rótulos já traduzidos; o padrão lê o idioma
   * escolhido, e não um inglês fixo.
   */
  language?: Language;
  /**
   * `true` só quando a ação DESTRÓI algo de verdade (apagar save, perder
   * progresso). Canvas Conta D-K6: perda irreversível vai em `outline` —
   * nunca em primário, nunca no acento de perigo (o gerador reprova). O
   * call-site de hoje ("refazer o ritual") preserva tudo, então é primário
   * (X4, decisão do lead).
   */
  destructive?: boolean;
  /** Pop-up CENTRALIZADO na tela (dono 06/12/2026, poção), em vez do sheet que sobe de baixo. */
  centered?: boolean;
}

export function ConfirmDialog({
  isOpen, onClose, onConfirm, title, message, confirmLabel, cancelLabel,
  language, destructive = false, centered = false,
}: ConfirmDialogProps) {
  const lang = language ?? resolveLanguage(readLocal(STORAGE_KEYS.LANGUAGE));
  const isPt = lang === 'pt-BR';

  const confirmStyle = sm2Button(destructive ? 'danger' : 'primary');

  return (
    <ModalSheet open={isOpen} moldura="dono" fundoVazio {...(centered ? { placement: 'center' as const, titulo: 'inline' as const } : {})} onClose={onClose} language={lang} title={title} maxWidth={420} dismissOnBackdrop={!destructive}
      footer={
        /* "Cancel" `outline` + "Redo" `primary`, D-87: empilhados, CTA em cima (destrutivo = `danger`), MESMA largura
           (canvas Conta `RefazerRitual`): cancelar é saída, nunca `quiet`. */
        <div className="sm2-acoes">
          <button type="button" data-confirmar onClick={() => { if (!destructive) playBotaoPrincipal(); onConfirm(); }} style={confirmStyle}>
            {confirmLabel ?? tx('Confirmar', 'Confirm')}
          </button>
          <button type="button" onClick={() => { playBotaoCancelar(); onClose(); }} style={sm2Button('outline')}>
            {cancelLabel ?? tx('Cancelar', 'Cancel')}
          </button>
        </div>
      }
    >
      <div className="sm2-nova-corpo">
        <p style={{ ...sm2Text, margin: 0 }}>{message}</p>
      </div>
    </ModalSheet>
  );
}
