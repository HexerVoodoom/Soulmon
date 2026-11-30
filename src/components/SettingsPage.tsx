import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ActionRow, ModalSheet, Disclosure, Field, GroupCard, Segment, SwitchRow, TimeField, sm2Button, sm2Hint, sm2Text,
} from './form/FormKit';
import { Icon } from './ui/Icon';
import { InfoTip } from './ui/InfoTip';
import { Language, useTranslation, getLanguageName } from '../utils/i18n';
import { readFlag, readFlagOr, readLocal, writeFlag, writeLocal } from '../utils/safeStorage';
import { isVibrateOn, setVibrateOn } from '../utils/focoTimer';
import { AccountSection } from './AccountSection';
import { ReviewSoulmonRow, type ReviewRowState } from './ReviewSoulmonRow';
import { SubscriptionSection } from './SubscriptionSection';
import { AccountDataSection } from './AccountDataSection';
import { InstallPrompt } from './InstallPrompt';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { SLEEP_REMINDER_EVENT } from '../utils/restWindow';
import { isTelemetryEnabled, setTelemetryEnabled, telemetryConsentCopy } from '../utils/telemetry';
import { useTheme } from '../contexts/ThemeContext';
import { UiSkinRow } from './UiSkinRow';
import { desligarMusica, ligarMusica, musicaPreferida } from '../utils/musica';
import { APP_VERSION, FeedbackRow } from './FeedbackLink';
import { BugReportRow } from './BugReportRow';
import { ProfileEditor } from './perfil/ProfileEditor';
import { EditHomeScreen, type EditHomeProps } from './perfil/EditHomeScreen';
import { PerfilCardTile } from './perfil/PerfilCardTile';
import { WidgetFramePicker } from './WidgetFramePicker';
import { getSpriteForStage } from '../utils/sprites';
import { WIDGET_FRAME_LCD, widgetFramePreview, type WidgetFramePickerData } from '../utils/widgetFrames';
import { UserAvatar } from './ui/UserAvatar';
import { BondXpBar } from './perfil/BondXpBar';
import { GmPanel, type GmActions } from './GmPanel';
import { MealRhythmRows } from './MealRhythmRows';
import { requestOpenFrameShop } from '../utils/frameShopNav';
import { SpritePoseRows } from './SpritePoseRows';
import type { SpritePose } from '../utils/spritePose';
import type { MealRhythmSettings } from '../utils/mealRhythm';
import type { SoulmonVoiceMode } from '../utils/soulmonCharacter';


/**
 * CONFIGURAÇÕES — revamp minimalista.
 *
 * A tela era ONZE cartões empilhados na ordem histórica de implementação, com
 * `lucide-react`, PNG de ícone, `.sm-px-card`, `PixelSwitch`, tokens `--sm-*`
 * e um bloco de código de recuperação que ocupava um terço da rolagem para uma
 * tarefa que quase ninguém faz.
 *
 * Agora são CINCO grupos por intenção do usuário, uma única ação dominante
 * (entrar/sincronizar — o único botão preenchido da página), e o que é
 * avançado (código de recuperação, restauração manual) vive atrás de uma
 * revelação. Toda linha de configuração é alvo de toque inteiro.
 */
/**
 * G1 (navegação do dono, 01/10/2026): "Oráculo" e "Refazer o ritual" ficam OCULTOS, não apagados. Moraram no menu
 * da Home (que saiu em 07/10/2026, Tarefa C); a flag veio junto. Para reabrir, vire-a (`nav.render.test.tsx` trava o estado).
 */
export const MENU_SHOWS_RITUAL_TOOLS = false;

interface SettingsPageProps {
  /** Mudo global (S-som). Sem estes dois, o jogador não alcança o mudo — esta
   *  página é o ÚNICO caminho. ⚰️ 21/09/2026: o `SettingsModal` ("Ajustes
   *  rápidos"), duplicata destas chaves, foi apagado (decisão do dono #37). */
  soundMuted?: boolean;
  onToggleSound?: () => void;
  useAI: boolean;
  onToggleAI: () => void;
  /* ⚰️ `aiSettings`/`onSaveAISettings` saíram (G7, 01/10/2026): a
     personalidade do Soulmon deixou de ser escolha — é DERIVADA do
     onboarding (`utils/personality.ts`) e não tem mais linha aqui. */
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onOpenGuide: () => void;
  /** Rever o tour do corvo (sem recompensa nem marca nova). */
  onReplayWelcomeTour?: () => void;
  /** Glossário (HelpModal). */
  onOpenGlossary: () => void;
  /** O grupo Ajuda foi expandido (tutorial da Home). */
  onHelpOpen?: () => void;
  /** "Pedir revisão do meu Soulmon" (Ajuda): estado e toque do pedido da forma equipada. Sem ele a linha não existe. */
  review?: ReviewRowState;
  /** Cartões de estudo do jogador (Revisão da Malha): ler/editar fora do Ateliê (decisão do dono 25/10). */
  onOpenStudyCards?: () => void;
  notificationsEnabled: boolean;
  onToggleNotifications: () => void;
  /** "Gerar personagem": só existe para quem está sem a criatura própria; `until` = fim da espera (ms epoch). */
  /** "Gerar Soulmon" (teste fechado): aparece para todo testador, na demo ou não; `until` = fim da espera (ms epoch); `usesLeft`/`maxUses` = usos restantes e total. */
  generateCharacter?: { onGenerate: () => void; until: number; usesLeft: number; maxUses: number };
  /** Ritmo das refeições (`utils/mealRhythm.ts`). Sem o callback a linha não existe. */
  mealRhythm?: MealRhythmSettings;
  onChangeMealRhythm?: (next: MealRhythmSettings) => void;
  /** Beta12 (B2): como o Soulmon se relaciona com o seu jeito (`complementar` é o padrão). Sem o callback a linha não existe. */
  voiceMode?: SoulmonVoiceMode;
  onChangeVoiceMode?: (next: SoulmonVoiceMode) => void;
  /** Pose do sprite (`utils/spritePose.ts`). A escrita é do `applySpritePose`, não de callback. */
  spritePose?: Partial<SpritePose>;
  onRestoreFromCloud: (saveId: string) => Promise<boolean>;
  /** Amarra o save ao e-mail VERIFICADO pelo Google (G4: o campo de e-mail
   *  livre saiu; quem chama é o botão "Entrar com Google" da `AccountSection`). */
  onLoginWithEmail: (email: string) => Promise<'loaded' | 'created'>;
  /** WP4.19 — o pet já caiu e voltou? A linha da marca só existe para quem
   *  tem a volta; para os outros ela seria um ajuste sobre nada. */
  redeemed?: boolean;
  showRedeemed?: boolean;
  onToggleShowRedeemed?: () => void;
  /** TORC-5 — aparecer na lista pública do Torneio (padrão: sim). Sem o
   *  callback a linha não existe. */
  showInPublicList?: boolean;
  onToggleShowInPublicList?: () => void;
  /** Ações do painel de GM. O painel só aparece quando `useAdmin()` é true
   *  (flag vinda do servidor, `utils/adminFlag.ts`) — passar isto não basta. */
  gm?: GmActions;
  /** Perfil (Tarefa C): foto + moldura. Sem isto o grupo "Perfil" não existe. */
  profile?: {
    /** Elemento do Soulmon (molduras exclusivas de elemento). */
    petElement?: string;
    saveId: string; email?: string | null; avatarId: string | null; equippedFrame: string | null; ownedFrames: string[]; fundadorPremios?: string[];
    petStage: string; totalXP?: number; onChangeAvatar: (id: string) => void; onChangeFrame: (id: string | null) => void;
    userName?: string; onChangeName?: (name: string) => void;
    petName?: string;
    /** Nome do especial (Editar perfil, só leitura: a troca é na Hexsmith). */
    especial?: { nome: string };
    /** Editar Home: sem isto a linha nao existe. */
    editHome?: Pick<EditHomeProps, 'ownedFurniture' | 'equippedDecor' | 'equippedBackground' | 'ownedBackgrounds' | 'onSave' | 'onOpenShop'>;
    /** Moldura do widget V-Pet (`utils/widgetFrames.ts`): sem isto a linha não existe. */
    widgetFrames?: WidgetFramePickerData;
  };
  /** Créditos e ferramentas do ritual (vieram do menu da Home, que saiu). */
  onOpenCredits?: () => void;
  /** DEMO LOCAL (`utils/demoMode.ts`): troca "Sua conta"/"Seus dados" pelo cartão da demo, com a saída. */
  demo?: { onLeave: () => void };
  onOpenOracle?: () => void;
  onResetOnboarding?: () => void;
  /** ONBOARDING_VELADO: reabre a sequência narrativa (D12). Ausente = linha não aparece. */
  onReplayStory?: () => void;
  /** ONBOARDING_VELADO: reabre a cinemática de introdução. */
  onReplayIntro?: () => void;
}

/**
 * O grupo por intenção é o `GroupCard` do `FormKit` (canvas Conta D-K1: card
 * SIS-03 com o título Cinzel 20). A `RestWindowCard` e o `StepsCard`, que o
 * App monta logo abaixo desta página, desenham o MESMO card — por isso ele
 * saiu daqui.
 */
/**
 * G2 (navegação do dono, 01/10/2026): todo grupo das Configurações é um
 * ACORDEÃO FECHADO — só o título e o indicador de abrir. Uma tela de onze
 * assuntos abertos era uma parede; fechada, ela vira um índice.
 */
function Group({ title, children, titleAside, open, onOpenChange }: {
  title: string;
  children: ReactNode;
  titleAside?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <GroupCard collapsible title={title} titleAside={titleAside} open={open} onOpenChange={onOpenChange}>
      {children}
    </GroupCard>
  );
}

/**
 * ESTATÍSTICAS DE USO — o opt-out real, na tela.
 *
 * `utils/telemetry.ts` já tinha `setTelemetryEnabled` e `telemetryConsentCopy`
 * e nenhum call site: a coleta estava LIGADA e o desligar não existia em lugar
 * nenhum. Mora no grupo "Seus dados" porque é exatamente o mesmo assunto do
 * exportar/apagar — o direito de entrar e sair.
 *
 * O texto não barganha: diz o que sai e o que nunca sai, e não promete
 * benefício nem cobra de quem desliga (`metrica-norte.md` — encoraja, nunca
 * cobra). A copy nasce no módulo, não aqui: um segundo texto divergiria em
 * silêncio da allowlist que ele descreve.
 *
 * O padrão (ligado) NÃO é decidido aqui — `isTelemetryEnabled()` é a única
 * fonte, e trocar o padrão é uma linha lá.
 */
/** A vibração curta ao fim do foco (Oficina do Foco, 04/10/2026): ligada por padrão, só do aparelho. */
function FocoVibrateRow({ language }: { language: Language }) {
  const isPt = language === 'pt-BR';
  const [on, setOn] = useState(() => isVibrateOn());
  return (
    <SwitchRow
      checked={on}
      onToggle={() => { const n = !on; setOn(n); setVibrateOn(n); }}
      label={isPt ? 'Vibrar quando o foco acabar' : 'Vibrate when Focus ends'}
      language={language}
      infoLabel={isPt ? 'Sobre a vibração do foco' : 'About the focus vibration'}
      info={isPt
        ? 'Uma vibração curta quando o tempo do timer da Oficina do Foco acaba, se o seu aparelho vibra. Vale só neste aparelho.'
        : 'A short buzz when the Focus Workshop timer ends, if your device can vibrate. Applies to this device only.'}
    />
  );
}

function TelemetrySection({ language }: { language: Language }) {
  const isPt = language === 'pt-BR';
  const copy = telemetryConsentCopy(isPt ? 'pt-BR' : 'en-US');
  // Lido uma vez: o estado real mora no localStorage, e a tela é o espelho.
  const [enabled, setEnabled] = useState(() => isTelemetryEnabled());

  const list = (items: string[]) => (
    <ul style={{ ...sm2Hint, margin: '4px 0 0', paddingLeft: 18 }}>
      {items.map(item => <li key={item} style={{ marginBottom: 4 }}>{item}</li>)}
    </ul>
  );

  return (
    <div>
      <SwitchRow
        checked={enabled}
        onToggle={() => {
          // Gravar FORA do updater (footgun 6: StrictMode roda 2×).
          const next = !enabled;
          setTelemetryEnabled(next);
          setEnabled(next);
        }}
        label={copy.toggleLabel}
        language={language}
        infoLabel={isPt ? 'Sobre as métricas de uso' : 'About usage metrics'}
        info={isPt
          ? 'Contadores de uso do app. Nunca o que você escreveu.'
          : 'Counters about app usage. Never what you wrote.'}
      />
      <Disclosure label={copy.title}>
        <div>
          <p style={{ ...sm2Text, fontWeight: 500 }}>{isPt ? 'O que é enviado' : 'What is sent'}</p>
          {list(copy.sent)}
          <p style={{ ...sm2Text, fontWeight: 500, marginTop: 12 }}>{isPt ? 'O que nunca é enviado' : 'What is never sent'}</p>
          {list(copy.never)}
          <p style={{ ...sm2Hint, marginTop: 12 }}>{copy.footnote}</p>
        </div>
      </Disclosure>
    </div>
  );
}

/**
 * "Gerar Soulmon" (teste fechado, 23/10/2026): confere o pagamento e gera; depois do toque fica em espera até o
 * desenho chegar (`until`). Mostra os usos que restam (`usesLeft` de `maxUses`) e avisa para usar o "Keep the old look"
 * (`spriteCopy` › `revert`) no Centro de Evolução antes de gerar de novo. Sem usos, o botão fica desligado.
 */
function GenerateCharacterButton({ isPt, onGenerate, until, usesLeft, maxUses }: { isPt: boolean; onGenerate: () => void; until: number; usesLeft: number; maxUses: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= Date.now()) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [until]);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const wait = left > 0;
  const semUsos = usesLeft <= 0;
  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return (
    <div style={{ marginTop: 8 }} data-generate-character>
      <button type="button" disabled={wait || semUsos} style={{ ...sm2Button('primary', wait || semUsos), width: '100%' }} onClick={onGenerate}>
        {semUsos
          ? (isPt ? `Gerar Soulmon (0/${maxUses})` : `Generate Soulmon (0/${maxUses})`)
          : wait
            ? (isPt ? `Gerando… volte em ${mmss} (${usesLeft}/${maxUses})` : `Generating… check back in ${mmss} (${usesLeft}/${maxUses})`)
            : (isPt ? `Gerar Soulmon (${usesLeft}/${maxUses})` : `Generate Soulmon (${usesLeft}/${maxUses})`)}
      </button>
      <p style={{ ...sm2Hint, margin: '6px 0 0' }} data-generate-character-uses>
        {isPt ? `Usos disponíveis: ${usesLeft} de ${maxUses}` : `Uses available: ${usesLeft} of ${maxUses}`}
      </p>
      <p style={{ ...sm2Hint, margin: '6px 0 0' }}>
        {isPt
          ? 'Antes de gerar de novo, use o recurso "Voltar ao traço antigo" no Centro de Evolução se preferir a versão anterior.'
          : 'Before regenerating again, use the "keep the old look" resource on Evolution Center if you prefer the previous version.'}
      </p>
    </div>
  );
}

export function SettingsPage({
  soundMuted = false,
  onToggleSound,
  useAI,
  onToggleAI,
  onChangeLanguage,
  language,
  onOpenGuide,
  onReplayWelcomeTour,
  onOpenGlossary,
  onHelpOpen,
  review,
  onOpenStudyCards,
  notificationsEnabled,
  onToggleNotifications,
  generateCharacter,
  mealRhythm,
  onChangeMealRhythm,
  voiceMode = 'complementar',
  onChangeVoiceMode,
  spritePose,
  redeemed = false,
  showRedeemed = false,
  onToggleShowRedeemed,
  showInPublicList = true,
  onToggleShowInPublicList,
  onRestoreFromCloud,
  onLoginWithEmail,
  gm,
  profile,
  onOpenCredits,
  demo,
  onOpenOracle,
  onResetOnboarding,
  onReplayStory,
  onReplayIntro,
}: SettingsPageProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [editHomeOpen, setEditHomeOpen] = useState(false);
  const [widgetFramesOpen, setWidgetFramesOpen] = useState(false);
  const [musica, setMusica] = useState(() => musicaPreferida());
  const isPt = language === 'pt-BR';
  const t = useTranslation(language);

  const [copied, setCopied] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [restoreStatus, setRestoreStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [dataOpen, setDataOpen] = useState(false);

  // Janela de sono automático: lida e gravada direto no localStorage; o efeito
  // do App pega a mudança no tique de minuto seguinte.
  const [sleepReminderOn, setSleepReminderOn] = useState(() => readFlagOr(STORAGE_KEYS.SLEEP_REMINDER_ENABLED, true));
  const [autoSleepStart, setAutoSleepStart] = useState(() => readLocal(STORAGE_KEYS.AUTO_SLEEP_START) || '23:00');
  const [autoSleepEnd, setAutoSleepEnd] = useState(() => readLocal(STORAGE_KEYS.AUTO_SLEEP_END) || '07:00');

  const { mode: themeMode, setMode: setThemeMode } = useTheme();
  const saveId = readLocal(STORAGE_KEYS.SAVE_ID);
  const lastSyncRaw = readLocal(STORAGE_KEYS.LAST_CLOUD_SYNC);
  const lastSyncLabel = lastSyncRaw
    ? new Date(lastSyncRaw).toLocaleString(isPt ? 'pt-BR' : 'en-US', { dateStyle: 'short', timeStyle: 'short' })
    : null;

  // Timers dos avisos num ref: copiar 2x não encurta o "copiado", e o "erro" de
  // uma restauração anterior não volta para `idle` NO MEIO de uma nova (isso
  // reabilitava o botão durante o `loading` e permitia restaurar 2x).
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restoreTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    if (restoreTimer.current) clearTimeout(restoreTimer.current);
  }, []);

  const handleCopy = () => {
    if (!saveId) return;
    navigator.clipboard.writeText(saveId).then(() => {
      setCopied(true);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleRestore = async () => {
    const id = restoreInput.trim();
    if (!id) return;
    if (restoreTimer.current) { clearTimeout(restoreTimer.current); restoreTimer.current = null; }
    setRestoreStatus('loading');
    const ok = await onRestoreFromCloud(id);
    setRestoreStatus(ok ? 'ok' : 'err');
    if (!ok) restoreTimer.current = setTimeout(() => setRestoreStatus('idle'), 3000);
  };

  const petImg = profile ? getSpriteForStage(profile.petStage) : '';

  return (
    <>
      <InstallPrompt language={language} />

      {/* ── PERFIL — foto e moldura (a foto do canto da Home). ───────────── */}
      {profile && (
        <GroupCard title={isPt ? 'Perfil' : 'Profile'}>
          {/* Soulmon PRÓPRIO (nunca oponente): piso por estágio, como no ProfileEditor. */}
          <div data-profile-cards style={{ display: 'flex', gap: 8, alignItems: 'stretch', width: '100%' }}>
            {([
              { key: 'profile', attr: { 'data-edit-profile': true }, label: isPt ? 'Perfil' : 'Profile', on: () => setProfileOpen(true),
                img: <UserAvatar avatarId={profile.avatarId} frameId={profile.equippedFrame} seed={profile.saveId} size={56} /> },
              ...(profile.editHome ? [{ key: 'home', attr: { 'data-edit-home-open': true }, label: 'Home', on: () => setEditHomeOpen(true),
                img: <img src={petImg} alt="" width={56} height={56} style={{ objectFit: 'contain', imageRendering: 'pixelated' }} /> }] : []),
              ...(profile.widgetFrames ? [{ key: 'widget', attr: { 'data-widget-frames-open': true }, label: 'Widget', on: () => setWidgetFramesOpen(true),
                img: (() => {
                  const url = widgetFramePreview(profile.widgetFrames!.selected || null);
                  return url
                    ? (
                      <span style={{ position: 'relative', width: 84, height: 56 }}>
                        <img src={petImg} alt="" style={{ position: 'absolute', objectFit: 'contain', imageRendering: 'pixelated', left: `${WIDGET_FRAME_LCD.left * 100}%`, top: `${WIDGET_FRAME_LCD.top * 100}%`, width: `${WIDGET_FRAME_LCD.width * 100}%`, height: `${WIDGET_FRAME_LCD.height * 100}%` }} />
                        <img src={url} alt="" width={84} height={56} style={{ position: 'absolute', inset: 0, objectFit: 'contain' }} />
                      </span>
                    )
                    : <img src={petImg} alt="" width={56} height={56} style={{ objectFit: 'contain', imageRendering: 'pixelated' }} />;
                })() }] : []),
            ]).map(c => (
              <PerfilCardTile key={c.key} cardKey={c.key} attr={c.attr} label={c.label} onClick={c.on}
                ariaLabel={isPt ? `Editar ${c.label}` : `Edit ${c.label}`}>{c.img}</PerfilCardTile>
            ))}
          </div>
          {profile.widgetFrames && (
            <ModalSheet open={widgetFramesOpen} moldura="dono" fundoVazio title={isPt ? 'Moldura do widget' : 'Widget frame'} onClose={() => setWidgetFramesOpen(false)} language={language}>
              <div className="sm2-nova-corpo">
                <WidgetFramePicker language={language} data={{ petSrc: petImg, ...profile.widgetFrames }} />
              </div>
            </ModalSheet>
          )}
          {profile.editHome && editHomeOpen && (
            <EditHomeScreen
              language={language}
              {...profile.editHome}
              onSave={(d, b) => { profile.editHome!.onSave(d, b); setEditHomeOpen(false); }}
              onClose={() => setEditHomeOpen(false)}
            />
          )}
          <ProfileEditor
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            language={language}
            saveId={profile.saveId}
            email={profile.email}
            avatarId={profile.avatarId}
            equippedFrame={profile.equippedFrame}
            ownedFrames={profile.ownedFrames}
            fundadorPremios={profile.fundadorPremios}
            petStage={profile.petStage}
            petElement={profile.petElement}
            onChangeAvatar={profile.onChangeAvatar}
            onChangeFrame={profile.onChangeFrame}
            userName={profile.userName}
            onChangeName={profile.onChangeName}
            petName={profile.petName}
            especialNome={profile.especial?.nome}
            onOpenFrameShop={requestOpenFrameShop}
          />
          <BondXpBar totalXP={profile.totalXP ?? 0} language={language} />
        </GroupCard>
      )}

      {/* ── DEMO LOCAL (07/10/2026, `utils/demoMode.ts`) — no lugar de "Sua conta" e
             "Seus dados": a demo não tem conta, nuvem nem dados no servidor. A única
             saída é SAIR da demo (apaga o save local e volta ao portão). ─────── */}
      {demo && (
        <Group title="Demo">
          <p data-demo-settings style={{ ...sm2Text, margin: 0 }}>
            {isPt
              ? 'Você está na demo: Vínculo nível 5, salva só neste aparelho. Sem XP, sem compras e sem PvP.'
              : 'You are in the demo: Bond level 5, saved on this device only. No XP, no purchases and no PvP.'}
          </p>
          {generateCharacter && <GenerateCharacterButton isPt={isPt} {...generateCharacter} />}
          <ActionRow label={isPt ? 'Sair da demo' : 'Leave the demo'} onClick={demo.onLeave} />
        </Group>
      )}
      {!demo && (
      <>
      {/* ── SUA CONTA — a única ação dominante da página mora aqui ────────── */}
      <Group title={isPt ? 'Sua conta' : 'Your account'}>
        {/* G4 (01/10/2026): o campo de e-mail + "Entrar" saiu — o login é o
            Google do portão. Quem está sem sessão ganha o botão do Google
            DENTRO da `AccountSection`, que é quem sabe se há sessão. */}
        <AccountSection language={language} onSignedIn={onLoginWithEmail} />

        {generateCharacter && <GenerateCharacterButton isPt={isPt} {...generateCharacter} />}

        {/* Assinatura cosmética trimestral (D10): divulgação pré-compra, "Assinar" e
            "Gerenciar assinatura". Só enfeite — não toca em Créditos nem em cuidado. */}
        <SubscriptionSection language={language} />

        {/* AGRUPAR E ESCONDER (régua nº 3): o código de recuperação é a saída
            de emergência de quem não usa e-mail. Antes ocupava um terço da
            rolagem da tela inteira. */}
        <Disclosure label={isPt ? 'Recuperar com um código' : 'Recover with a code'}>
          {saveId && (
            <div>
              {/* O código em mono sobre `surface-2` + "Copy"/"Copied" num alvo
                  44 com `check` FILL `primary-ink` (achado 5: era 32). */}
              <div className="sm2-conta-code">
                <span style={sm2Hint}>{isPt ? 'Seu código' : 'Your code'}</span>
                <span className="sm2-conta-cd" title={saveId}>{saveId}</span>
                <button type="button" onClick={handleCopy} className="sm2-conta-copy" aria-live="polite">
                  {copied && <Icon name="check" size={24} fill={1} tone="inherit" />}
                  {copied ? (isPt ? 'Copiado' : 'Copied') : (isPt ? 'Copiar' : 'Copy')}
                </button>
              </div>
              {lastSyncLabel && (
                <p className="sm2-num" style={{ ...sm2Hint, marginTop: 4 }}>
                  {isPt ? `Última sincronização: ${lastSyncLabel}` : `Last sync: ${lastSyncLabel}`}
                </p>
              )}
            </div>
          )}
          <div>
            <Field
              type="text"
              value={restoreInput}
              onChange={e => setRestoreInput(e.target.value)}
              placeholder={isPt ? 'cole um código aqui' : 'paste a code here'}
              aria-label={isPt ? 'Código de recuperação' : 'Recovery code'}
            />
            <button
              type="button"
              onClick={handleRestore}
              disabled={!restoreInput.trim() || restoreStatus === 'loading'}
              style={{ ...sm2Button('outline', !restoreInput.trim() || restoreStatus === 'loading'), marginTop: 8, width: '100%' }}
            >
              {restoreStatus === 'loading'
                ? (isPt ? 'Restaurando…' : 'Restoring…')
                : restoreStatus === 'ok'
                  ? (isPt ? 'Pronto' : 'Done')
                  : (isPt ? 'Restaurar' : 'Restore')}
            </button>
            <p aria-live="polite" className="sm2-conta-live">
              {restoreStatus === 'err' && (isPt ? 'Código não encontrado.' : 'Code not found.')}
            </p>
          </div>
        </Disclosure>
      </Group>

      {/* ── SEUS DADOS — levar embora e apagar. Grupo PRÓPRIO, e não uma
             revelação dentro de "Sua conta": exportar e apagar não são
             ajustes avançados, são o direito de entrar e sair. ─────────── */}
      <Group
        title={isPt ? 'Seus dados' : 'Your data'}
        open={dataOpen}
        onOpenChange={setDataOpen}
        titleAside={(
          /* G5 → I13 (02/10/2026): o "?" próprio virou o `InfoTip` padrão; as
             explicações dos botões e da lista pública moram TODAS atrás dele. */
          <InfoTip language={language} label={isPt ? 'O que estes botões fazem' : 'What these buttons do'} align="right" style={{ alignSelf: 'center' }}>
            <span data-data-help-panel style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span data-data-help-text="export">
                {isPt
                  ? 'Baixar meus dados: um arquivo com tudo o que o Soulmon guarda sobre você nos servidores dele.'
                  : 'Download my data: a file with everything Soulmon keeps about you on its servers.'}
              </span>
              <span data-data-help-text="delete">
                {isPt
                  ? 'Apagar minha conta: primeiro a gente mostra exatamente o que some; você confirma depois.'
                  : 'Delete my account: first we show exactly what goes; you confirm after that.'}
              </span>
              {onToggleShowInPublicList && (
                <span data-data-help-text="public-list">
                  {isPt
                    ? 'Seu apelido e seu Soulmon aparecem para outros jogadores do Torneio e na faixa de evoluções. Desligado, você some da lista na hora, sai da faixa e continua podendo jogar.'
                    : 'Your nickname and Soulmon show to other Tournament players and on the evolution banner. Off, you leave the list right away, leave the banner and can still play.'}
                </span>
              )}
            </span>
          </InfoTip>
        )}
      >
        <AccountDataSection language={language} />
        <TelemetrySection language={language} />
        <SwitchRow
          checked={useAI}
          onToggle={onToggleAI}
          label={isPt ? 'Enviar a conversa ao provedor de IA' : 'Send chat to AI provider'}
          language={language}
          infoLabel={isPt ? 'Sobre o envio da conversa à IA' : 'About sending chat to AI'}
          info={isPt
            ? 'Ligado, o que você escreve no chat vai ao provedor de IA para o Soulmon responder. Desligado, nada é enviado e ele responde por palavras-chave.'
            : 'On, what you type in the chat goes to the AI provider so Soulmon can reply. Off, nothing is sent and it answers from keywords.'}
        />
        {onToggleShowInPublicList && (
          <SwitchRow
            checked={showInPublicList}
            onToggle={onToggleShowInPublicList}
            label={isPt ? 'Aparecer na lista pública do Torneio e na faixa de evoluções' : 'Show me on the public Tournament list and the evolution banner'}
          />
        )}
      </Group>
      </>
      )}

      {/* ── PAINEL DE GM — só existe para `useAdmin()` (o próprio GmPanel
             confere; ver utils/adminFlag.ts). */}
      {gm && <GmPanel language={language} gm={gm} />}

      {/* ── A MARCA DA VOLTA (WP4.19) ───────────────────────────────────────
             Só aparece para quem TEM a volta. E vem desligada: quem caiu e
             subiu de novo decide se quer contar isso — o app não conta por
             ninguém. Nada aqui é marca de QUEDA: não existe tela dizendo
             "este bicho já caiu", e desligar não apaga nada do save. */}
      {redeemed && onToggleShowRedeemed && (
        <Group title={isPt ? 'Sua história' : 'Your story'}>
          <SwitchRow
            checked={showRedeemed}
            onToggle={onToggleShowRedeemed}
            label={isPt ? 'Mostrar a marca da volta' : 'Show the comeback mark'}
            language={language}
            infoLabel={isPt ? 'Sobre a marca da volta' : 'About the comeback mark'}
            info={isPt
              ? 'Seu Soulmon já se recuperou por inteiro. Mostrar isso é escolha sua.'
              : 'Your Soulmon has fully recovered before. Showing it is up to you.'}
          />
        </Group>
      )}

      {/* ── SOM ─────────────────────────────────────────────────────────────
             D11: som só por gesto; o app funciona 100 % mudo. "Música" é UMA preferência
             (§129) que vale para todas as faixas; nasce LIGADA e este toque É o gesto que a liga. */}
      {onToggleSound && (
        <Group title={isPt ? 'Som' : 'Sound'}>
          <SwitchRow
            checked={!soundMuted}
            onToggle={onToggleSound}
            label={isPt ? 'Sons' : 'Sound effects'}
            language={language}
            infoLabel={isPt ? 'Sobre os sons' : 'About sound effects'}
            info={isPt
              ? 'Confirmam o que você fez. Nunca tocam sozinhos.'
              : 'They confirm what you did. Never play on their own.'}
          />
          <SwitchRow
            checked={musica}
            onToggle={() => {
              // §129: UMA preferência para tema da Home + combate + Pesadelo. O toque É o gesto que liga.
              if (musica) desligarMusica(); else ligarMusica();
              setMusica(!musica);
            }}
            label={isPt ? 'Música' : 'Music'}
            language={language}
            infoLabel={isPt ? 'Sobre a música' : 'About the music'}
            info={soundMuted
              ? (isPt ? 'Com os sons desligados, a música fica em silêncio.' : 'With sound off, the music stays silent.')
              : (isPt ? 'Vale para o tema da Home, a música de combate (Fenda, Arena, Duelo, Torneio) e a do Pesadelo. Começa no primeiro toque e para quando o app sai de vista.' : 'Covers the Home theme, the combat music (Dungeon, Arena, Duel, Tournament) and the Nightmare. Starts on your first tap and stops when the app is out of view.')}
          />
        </Group>
      )}

      {/* ── O QUE O SOULMON TE MANDA ──────────────────────────────────────── */}
      <Group title={isPt ? 'O que o Soulmon te manda' : 'What Soulmon sends you'}>
        <SwitchRow
          checked={notificationsEnabled}
          onToggle={onToggleNotifications}
          label={t.settings.notifications}
          language={language}
          infoLabel={isPt ? 'Sobre as notificações' : 'About notifications'}
          info={t.settings.notificationsDescription}
        />
        {onChangeMealRhythm && (
          <MealRhythmRows
            language={language}
            settings={mealRhythm}
            notificationsEnabled={notificationsEnabled}
            onChange={onChangeMealRhythm}
          />
        )}
        <FocoVibrateRow language={language} />
      </Group>

      {/* ── APARÊNCIA ─────────────────────────────────────────────────────── */}
      <Group title={isPt ? 'Aparência' : 'Appearance'}>
        {/* Segmentos TONAIS (D-K2): o ativo em `primary-soft` + `primary-ink` +
            borda; nunca placa cheia — "onde estou" não é ação. O rótulo 12
            `muted` à esquerda é o nome do radiogroup, visível. */}
        <div className="sm2-conta-rg">
          <span className="sm2-conta-rg-lb" id="sm-conta-theme-lb">{isPt ? 'Tema' : 'Theme'}</span>
          <div role="radiogroup" aria-labelledby="sm-conta-theme-lb" className="sm2-conta-rg-seg">
            {([
              { k: 'light' as const, l: isPt ? 'Claro' : 'Light' },
              { k: 'dark' as const, l: isPt ? 'Escuro' : 'Dark' },
              { k: 'system' as const, l: isPt ? 'Sistema' : 'System' },
            ]).map(o => (
              <Segment key={o.k} tonal selected={themeMode === o.k} onSelect={() => setThemeMode(o.k)} label={o.l} />
            ))}
          </div>
        </div>
        <UiSkinRow language={language} />
        <SpritePoseRows language={language} pose={spritePose} />
        {/* Beta12 (B2): COMPLEMENTAR (padrão) ou o mesmo jeito do jogador. O rótulo não diz o tipo de ninguém. */}
        {onChangeVoiceMode && (
          <div className="sm2-conta-rg">
            <span className="sm2-conta-rg-lb" id="sm-conta-voice-lb">{t.settings.voiceMode}</span>
            <div role="radiogroup" aria-labelledby="sm-conta-voice-lb" className="sm2-conta-rg-seg">
              {([
                { k: 'complementar' as const, l: t.settings.voiceModeComplementary },
                { k: 'similar' as const, l: t.settings.voiceModeSimilar },
              ]).map(o => (
                <Segment key={o.k} tonal selected={voiceMode === o.k} onSelect={() => onChangeVoiceMode(o.k)} label={o.l} />
              ))}
            </div>
            <span className="sm2-conta-rg-lb" style={{ display: 'block', marginTop: 4 }}>{t.settings.voiceModeHint}</span>
          </div>
        )}
        <div className="sm2-conta-rg">
          <span className="sm2-conta-rg-lb" id="sm-conta-lang-lb">{t.settings.language}</span>
          <div role="radiogroup" aria-labelledby="sm-conta-lang-lb" className="sm2-conta-rg-seg">
            {(['en-US', 'pt-BR'] as Language[]).map(l => (
              <Segment key={l} tonal selected={language === l} onSelect={() => onChangeLanguage(l)} label={getLanguageName(l)} />
            ))}
          </div>
        </div>
      </Group>

      {/* ── AJUDA ─────────────────────────────────────────────────────────── */}
      <div data-coach="help" style={{ display: 'contents' }}>
      <Group title={isPt ? 'Ajuda' : 'Help'} onOpenChange={o => { if (o) onHelpOpen?.(); }}>
        <ActionRow label={t.settings.openGuide} onClick={onOpenGuide} />
        {onReplayWelcomeTour && <ActionRow label={isPt ? 'Rever o tutorial' : 'Replay tutorial'} onClick={onReplayWelcomeTour} />}
        <ActionRow label={t.settings.openGlossary} onClick={onOpenGlossary} />
        {onOpenStudyCards && <ActionRow label={isPt ? 'Meus cartões de estudo' : 'My study cards'} onClick={onOpenStudyCards} />}
        {onOpenCredits && <ActionRow label={isPt ? 'Créditos' : 'Credits'} onClick={onOpenCredits} />}
        {onReplayIntro && <ActionRow label={isPt ? 'Ver abertura' : 'Watch the opening'} onClick={onReplayIntro} />}
        {onReplayStory && <ActionRow label={isPt ? 'Ver intro' : 'Watch the intro'} onClick={onReplayStory} />}
        {MENU_SHOWS_RITUAL_TOOLS && onOpenOracle && <ActionRow label={isPt ? 'Oráculo' : 'Oracle'} onClick={onOpenOracle} />}
        {MENU_SHOWS_RITUAL_TOOLS && onResetOnboarding && <ActionRow label={isPt ? 'Refazer o ritual' : 'Redo the ritual'} onClick={onResetOnboarding} />}
        {/* A4/A5 (QA rodada 2): os Termos não tinham link dentro do app, e a
            Política abria sempre a versão PT. Em EN os dois apontam para a
            âncora `#en` (mesma tabela do `TermsUpdateBanner`). */}
        <ActionRow
          label={isPt ? 'Termos de Uso' : 'Terms of Use'}
          href={isPt ? '/termos.html#pt' : '/termos.html'}
          language={language}
        />
        <ActionRow
          label={isPt ? 'Política de privacidade' : 'Privacy policy'}
          href={isPt ? '/privacidade.html#pt' : '/privacidade.html'}
          language={language}
        />
        <ActionRow
          label={isPt ? 'Sobre e licenças' : 'About and licenses'}
          href={isPt ? '/licencas.html#pt' : '/licencas.html'}
          language={language}
        />
        {/* O canal de feedback fica em Ajuda, logo acima da versão que vai no
            e-mail: é onde a pessoa procura quando algo não funciona
            (design-critic B3, 21/09/2026; `FeedbackLink.tsx`). */}
        <FeedbackRow language={language} saveId={saveId} />
        <BugReportRow language={language} />
        <ReviewSoulmonRow language={language} review={review} />
        <p className="sm2-num" style={{ ...sm2Hint, minHeight: 24, display: 'flex', alignItems: 'center' }}>Soulmon {APP_VERSION}</p>
      </Group>
      </div>

      {/* ── SOBRE — os três limites da §16 da bíblia (`docs/NARRATIVA-E-UNIVERSO.md`),
             em voz de PRODUTO. É a exceção declarada ao registro diegético
             (L10): enquanto este grupo não existia, a ficção era a única
             descrição disponível do que acontece com a pessoa. Sóbrio, sem
             metáfora, sem "a Malha" — fora do visor, nada de kit pixel. ──── */}
      <Group title={isPt ? 'Sobre' : 'About'}>
        <p style={sm2Text}>
          {isPt
            ? 'O Soulmon é um app de hábitos com um bichinho virtual. Ele não avalia, não diagnostica, não trata e não substitui acompanhamento de saúde.'
            : 'Soulmon is a habit app with a virtual pet. It does not assess, diagnose or treat anything, and it is not a substitute for health care.'}
        </p>
        <p style={sm2Text}>
          {isPt
            ? 'O questionário de personalidade não é um teste validado, e o mapa astral não prevê nada: os dois servem para gerar sua criatura.'
            : 'The personality questionnaire is not a validated test, and the birth chart predicts nothing: both exist to generate your creature.'}
        </p>
        <p style={sm2Text}>
          {isPt
            ? 'O Soulmon não sabe nada sobre a sua vida além do que você escreveu nele.'
            : 'Soulmon knows nothing about your life beyond what you typed into it.'}
        </p>
        {/* §16.3 da bíblia é um dos três limites, não uma nota de rodapé:
            mesmo peso tipográfico dos outros dois (design-critic C2). */}
        <p style={sm2Text}>
          {isPt
            ? 'Nada do que aparece aqui é uma afirmação sobre a sua saúde, a sua mente ou o seu futuro.'
            : 'Nothing shown here is a statement about your health, your mind or your future.'}
        </p>
        {/* IA DECLARADA (decisão #22 do QA geral, 21/09/2026): a imagem da
            criatura e as falas do chat são geradas por modelo, e a pessoa tem
            o direito de saber sem procurar na política. Tom de FATO, não de
            alerta (L11 da bíblia): não é um risco a avisar, é como o app
            funciona. Os nomes dos provedores ficam aqui porque a ficha da loja
            e a política já os dizem — divergir seria pior que repetir. */}
        <p style={sm2Text}>
          {isPt
            ? 'A imagem da criatura, as falas do chat e alguns sons são gerados por IA (Higgsfield e Gemini na imagem, Groq no chat), sem revisão humana. O chat não é serviço de emergência.'
            : 'The creature’s image, the chat lines and some sounds are AI-generated (Higgsfield and Gemini for the image, Groq for the chat), with no human review. The chat is not an emergency service.'}
        </p>
        <ActionRow
          label={isPt ? 'O que o chat recebe' : 'What the chat receives'}
          hint={isPt ? 'Na política de privacidade.' : 'In the privacy policy.'}
          href={isPt ? '/privacidade.html#chat-contexto' : '/privacidade.html#chat-context'}
          language={language}
        />
      </Group>

      {/* ── SEU RITMO — encosta na Janela de Descanso, que o App desenha logo
             abaixo desta página. Os dois falam da mesma coisa. ───────────── */}
      <Group title={isPt ? 'Seu ritmo' : 'Your rhythm'}>
        {/* D-25/D-26 (18/10/2026): o sono automático não tem mais interruptor — só os horários. */}
        {/* As horas em `.inp` 44 com `schedule` 20 + mono `tabular-nums`
             (D-K3). O nome do campo vai no `aria-label`, como no canvas. */}
        <div className="sm2-conta-times">
          {([
            { label: isPt ? 'Dorme' : 'Sleeps', value: autoSleepStart, set: setAutoSleepStart, key: STORAGE_KEYS.AUTO_SLEEP_START },
            { label: isPt ? 'Acorda' : 'Wakes', value: autoSleepEnd, set: setAutoSleepEnd, key: STORAGE_KEYS.AUTO_SLEEP_END },
          ] as const).map(f => (
            <TimeField
              key={f.key}
              ariaLabel={f.label}
              value={f.value}
              onChange={v => { f.set(v); writeLocal(f.key, v, { silent: true }); }}  /* o App copia o horário para `rest.window` no tique seguinte */
            />
          ))}
        </div>
        <SwitchRow
          checked={sleepReminderOn}
          onToggle={() => {
            // Gravar FORA do updater: no StrictMode o updater roda 2× (footgun 6).
            const next = !sleepReminderOn;
            writeFlag(STORAGE_KEYS.SLEEP_REMINDER_ENABLED, next, { silent: true });
            setSleepReminderOn(next);
            // O NotificationManager relê a flag e reenvia a inscrição de push.
            try { window.dispatchEvent(new Event(SLEEP_REMINDER_EVENT)); } catch { /* sem window */ }
          }}
          label={isPt ? 'Lembrete de deitar' : 'Bedtime reminder'}
          language={language}
          infoLabel={isPt ? 'Sobre o lembrete de deitar' : 'About the bedtime reminder'}
          info={isPt
            ? 'Um aviso 30 minutos antes da hora de dormir. Sem o lembrete, a noite pode não ser registrada e o pesadelo do dia não aparece.'
            : 'A nudge 30 minutes before bedtime. Without the reminder, the night may not be recorded and the day\'s nightmare will not show up.'}
        />
      </Group>

    </>
  );
}
