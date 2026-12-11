// Notification utilities for Soulmon
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { PushNotifications } from '@capacitor/push-notifications';
import { SoulmonAlarm } from '../plugins/SoulmonAlarmPlugin';
import { VAPID_PUBLIC_KEY } from './vapid';
import { pushDestination, pushWebIcon } from '../../functions/api/_pushArt.js';
import { emitNotificationDestination } from './notificationRoute';
import { STORAGE_KEYS } from './storageKeys';
import { readJson, readLocal, removeLocal, writeJson, writeLocal } from './safeStorage';
import { authHeaders } from './auth';
import { dayKeyToIso } from './playerDay';
import { isEmbedMode } from './embedMode';
import type { ServerMeals } from './mealRhythm';
import type { ServerSleep } from './restWindow';
import type { ServerSkip, ServerPoop } from './petPushEvents';

export interface NotificationPermissionState {
  granted: boolean;
  denied: boolean;
  prompt: boolean;
}

/** A API `Notification` existe e está concedida? O WebView do APK NÃO tem
 *  `Notification` (identificador inexistente => ReferenceError), então todo
 *  leitor de `Notification.permission` passa por aqui. Nunca lança. */
const webNotificationGranted = (): boolean => {
  try {
    return typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted';
  } catch {
    return false;
  }
};

export const checkNotificationPermission = (): NotificationPermissionState => {
  if (!('Notification' in window)) {
    return { granted: false, denied: true, prompt: false };
  }
  return {
    granted: Notification.permission === 'granted',
    denied: Notification.permission === 'denied',
    prompt: Notification.permission === 'default',
  };
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;

  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch {
    return false;
  }
};

// Show a notification — prefers SW showNotification (works in background),
// falls back to new Notification() when SW is not yet active.
export const showNotification = (title: string, options?: NotificationOptions): void => {
  if (!webNotificationGranted()) return;

  const opts: NotificationOptions = {
    // Os mesmos do `public/sw.js`: ícone grande = mini-visor redondo do TIPO
    // (sem tipo, a chama); badge = alfa-only (a barra de status descarta cor — o favicon ali
    // virava um bloco preto). Canvas Fora do app, D-F14/D-F15.
    icon: pushWebIcon(options?.tag),
    badge: '/badge-96.png',
    requireInteraction: false,
    ...options,
  };

  // Sem service worker não há `notificationclick`: o toque é tratado aqui.
  const direta = () => {
    const n = new Notification(title, opts);
    n.onclick = () => { window.focus(); n.close(); emitNotificationDestination(pushDestination(opts.tag)); };
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration('/').then((registration) => {
      if (registration) {
        registration.showNotification(title, opts);
      } else {
        direta();
      }
    }).catch(() => {
      direta();
    });
  } else {
    try {
      direta();
    } catch { /* ignore */ }
  }
};

// ── Scheduled notification storage ────────────────────────────────────────

export interface ScheduledNotification {
  id: string;
  title: string;
  body: string;
  scheduledTime: string; // HH:mm format
  activityId?: string;
  taskId?: string;
  type: 'alarm' | 'daily';
}

const STORAGE_KEY = STORAGE_KEYS.SCHEDULED_NOTIFICATIONS;
// `STORAGE_KEYS.DAILY_NOTIFICATION_CHECK` continua existindo (chave de save de
// quem já joga), mas não é mais lida: o lembrete das 12h foi REMOVIDO — ver a
// nota em `checkAndShowNotifications`.

export const getScheduledNotifications = (): ScheduledNotification[] => {
  const stored = readJson<ScheduledNotification[]>(STORAGE_KEY, []);
  return Array.isArray(stored) ? stored : [];
};

export const scheduleNotification = (notification: ScheduledNotification) => {
  const stored = getScheduledNotifications();
  const filtered = stored.filter(n => {
    if (notification.activityId && n.activityId === notification.activityId) return false;
    if (notification.taskId && n.taskId === notification.taskId) return false;
    if (notification.type === 'daily' && n.type === 'daily') return false;
    return true;
  });
  filtered.push(notification);
  // Lembrete que o usuário PEDIU: perder o agendamento em silêncio é o app
  // deixando de avisar sem dizer que deixou. Avisa.
  writeJson(STORAGE_KEY, filtered);
};

export const removeScheduledNotification = (id: string) => {
  const stored = getScheduledNotifications();
  writeJson(STORAGE_KEY, stored.filter(n => n.id !== id));
  if (Capacitor.isNativePlatform()) {
    SoulmonAlarm.cancelAlarm({ id }).catch(() => {});
  }
};

export const clearScheduledNotifications = () => {
  removeLocal(STORAGE_KEY);
};

// ── Web Push subscription (PWA / browser) ─────────────────────────────────

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const pad = base64String.length % 4;
  const base64 = base64String.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(pad ? 4 - pad : 0);
  const raw = atob(base64);
  // Build over an explicit ArrayBuffer so the type is Uint8Array<ArrayBuffer>
  // (assignable to BufferSource — the bare constructor infers ArrayBufferLike).
  const buffer = new ArrayBuffer(raw.length);
  const out = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export const subscribeToPush = async (
  petName: string,
  language: 'pt-BR' | 'en-US',
  /** WP1.17 — `bornAt` do save (`YYYY-MM-DD`), para a copy dos dias 1 e 2.
   *  Opcional: quem não tem (save antigo) recebe a copy de sempre. */
  bornAt?: string,
  /** #23 (QA geral 21/09/2026) — o `saveId` amarra a inscrição à conta para
   *  que apagar a conta possa apagar o push no servidor também. Opcional: sem
   *  ele o body é o de sempre. */
  saveId?: string | null,
  /** Ritmo das refeições — só com o aviso LIGADO (`serverMeals` devolve `null`
   *  senão, e aí nada do ritmo vai para o servidor). */
  meals?: ServerMeals | null,
  /** Lembrete de deitar no push — `null`/ausente = desligado (nada vai). */
  sleep?: ServerSleep | null,
  /** O que o teto diário cortou HOJE (`serverSkipPayload`): o worker não manda. */
  skip?: ServerSkip | null,
  /** Agenda de cocô do dia (`serverPoopPayload`): o worker avisa com o app fechado. */
  poop?: ServerPoop | null,
): Promise<boolean> => {
  if (isEmbedMode()) return false; // /embed: nenhuma inscrição de push sai (embedMode.ts)
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
  if (!webNotificationGranted()) return false;

  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();

    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }

    const body = {
      ...sub.toJSON(),
      petName,
      language,
      // O servidor só aceita `AAAA-MM-DD` (e DESCARTA o resto em silêncio), mas
      // o `bornAt` do save vem de `playerDayKey` ("Sun Oct 04 2026"): sem
      // converter, a copy dos dias 1/2 nunca chegava a ninguém.
      bornAt: dayKeyToIso(bornAt) ?? undefined,
      ...(saveId ? { saveId } : {}),
      ...(meals ? { meals } : {}),
      ...(sleep ? { sleep } : {}),
      ...(skip ? { skip } : {}),
      ...(poop ? { poop } : {}),
    };

    // `Authorization` quando há sessão (QA rodada 2, segurança §2): o
    // servidor só indexa `pushidx:<saveId>` para saveId AUTENTICADO — sem o
    // token, 17 POSTs anônimos com o saveId de outra pessoa expulsavam a
    // inscrição real do índice. Sem sessão o header não vai e a inscrição
    // segue anônima (sem saveId indexado), que é o comportamento do servidor.
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: JSON.stringify(body),
    });

    return res.ok;
  } catch (err) {
    console.error('Push subscribe error:', err);
    return false;
  }
};

export const unsubscribeFromPush = async (): Promise<void> => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;

  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return;

    await fetch('/api/subscribe', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: sub.endpoint }),
    });

    await sub.unsubscribe();
  } catch (err) {
    console.error('Push unsubscribe error:', err);
  }
};

// ── FCM (native Android remote push) ──────────────────────────────────────
// The Web Push path above doesn't work inside the Capacitor WebView — Android
// WebView has no PushManager/Notification API. The native app instead uses
// Firebase Cloud Messaging via @capacitor/push-notifications; the token is
// uploaded to the SAME KV store the Web Push subscriptions live in (prefixed
// `fcm:` instead of `push:`), and the scheduled worker (workers/) sends to both.
let fcmListenersBound = false;
/** versionCodes publicados SEM `google-services.json`: neles o `register()` nativo lança
 *  fora do alcance do JS ("Default FirebaseApp is not initialized") e MATA o processo. */
const BUILDS_SEM_FIREBASE = ['35'];
/** O listener `registration` é ligado UMA vez; o que ele manda no POST vem
 *  destas refs, atualizadas a cada chamada — senão o primeiro `saveId` (ou a
 *  ausência dele) ficaria congelado na closure para sempre. */
let fcmPetName = '';
let fcmLanguage: 'pt-BR' | 'en-US' = 'en-US';
let fcmSaveId: string | null = null;
let fcmMeals: ServerMeals | null = null;
let fcmSleep: ServerSleep | null = null;
let fcmSkip: ServerSkip | null = null;
let fcmPoop: ServerPoop | null = null;

export const registerForPushNotifications = async (
  petName: string,
  language: 'pt-BR' | 'en-US',
  onForegroundNotification?: (title: string, body: string, dest?: unknown) => void,
  /** #23 — ver `subscribeToPush`. */
  saveId?: string | null,
  /** Ritmo das refeições — ver `subscribeToPush`. */
  meals?: ServerMeals | null,
  /** Lembrete de deitar — ver `subscribeToPush`. */
  sleep?: ServerSleep | null,
  /** O que o teto diário cortou hoje — ver `subscribeToPush`. */
  skip?: ServerSkip | null,
  /** Agenda de cocô do dia — ver `subscribeToPush`. */
  poop?: ServerPoop | null,
): Promise<boolean> => {
  if (isEmbedMode()) return false; // /embed: nenhum token de push sai (embedMode.ts)
  if (Capacitor.getPlatform() !== 'android') return false;
  fcmPoop = poop ?? null;
  fcmSleep = sleep ?? null;
  fcmSkip = skip ?? null;
  fcmPetName = petName;
  fcmLanguage = language;
  fcmSaveId = saveId ?? null;
  fcmMeals = meals ?? null;

  try {
    const current = await PushNotifications.checkPermissions();
    let granted = current.receive === 'granted';
    if (!granted) {
      const requested = await PushNotifications.requestPermissions();
      granted = requested.receive === 'granted';
    }
    if (!granted) return false;

    // Falhar ao ler a versão não desliga o push: só o build sabidamente quebrado é pulado.
    const info = await CapApp.getInfo().catch(() => null);
    if (info && BUILDS_SEM_FIREBASE.includes(info.build)) return false;

    if (!fcmListenersBound) {
      fcmListenersBound = true;

      PushNotifications.addListener('registration', (token) => {
        // Token de push: falhar aqui só faz o app reenviar na próxima abertura.
        writeLocal(STORAGE_KEYS.FCM_TOKEN, token.value, { silent: true });
        // Mesmo `Authorization` do Web Push (ver `subscribeToPush`).
        authHeaders().then(auth => fetch('/api/fcm-subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...auth },
          body: JSON.stringify({
            token: token.value, petName: fcmPetName, language: fcmLanguage,
            ...(fcmSaveId ? { saveId: fcmSaveId } : {}),
            ...(fcmMeals ? { meals: fcmMeals } : {}),
            ...(fcmSleep ? { sleep: fcmSleep } : {}),
            ...(fcmSkip ? { skip: fcmSkip } : {}),
            ...(fcmPoop ? { poop: fcmPoop } : {}),
          }),
        })).catch((err) => console.error('FCM token upload failed:', err));
      });

      PushNotifications.addListener('registrationError', (err) => {
        console.error('FCM registration error:', err);
      });

      // The OS only auto-displays a system notification for background/killed
      // app state. While the app is open, we get the payload here instead —
      // surface it however the caller wants (e.g. an in-app toast).
      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        onForegroundNotification?.(notification.title ?? 'Soulmon', notification.body ?? '', notification.data?.dest);
      });
    }

    await PushNotifications.register();
    return true;
  } catch (err) {
    console.error('FCM register error:', err);
    return false;
  }
};

export const unregisterFromPushNotifications = async (): Promise<void> => {
  if (Capacitor.getPlatform() !== 'android') return;

  const token = readLocal(STORAGE_KEYS.FCM_TOKEN);
  if (!token) return;

  // O token local só sai DEPOIS do servidor confirmar a remoção. Apagar antes
  // (como era) deixava o aparelho sem saber que ainda está inscrito: um DELETE
  // que falha (rede, 5xx) não pode ser repetido porque o token sumiu, e o
  // servidor segue mandando push para uma conta que a pessoa mandou apagar.
  // A falha é propagada — `revokePushBeforeDelete` (accountData.ts) já a trata
  // com `allSettled` e não bloqueia a exclusão. Achado do skeptic (rodada A,
  // 21/09/2026, #2).
  const res = await fetch('/api/fcm-subscribe', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) throw new Error(`FCM token removal failed: HTTP ${res.status}`);
  removeLocal(STORAGE_KEYS.FCM_TOKEN, { silent: true });
};

// ── Check & fire due notifications ────────────────────────────────────────

/**
 * O lembrete diário das 12h foi REMOVIDO (auditoria de tom).
 *
 * Ele disparava incondicionalmente com "Não se esqueça de checar suas
 * atividades hoje! 💪" — o único texto de push do app que cobrava, e o único
 * fora do dono único de horário/texto (`functions/api/_pushCopy.js`), que
 * declara `PUSH_HOURS_BRT = [10, 16, 22]` e tirou o nudge das 21h de propósito,
 * pelo mesmo motivo. O papel dele já é coberto — e melhor — pelo push das 10h
 * ("Tem algo do seu dia que você já fez?"), que pergunta em vez de mandar.
 * Reescrever o texto aqui só recriaria uma quarta visita diária ao app fora do
 * arquivo que governa isso; por isso ele sai em vez de mudar de palavra.
 */
export const checkAndShowNotifications = (
  _userName = 'Trainer',
  _language: 'pt-BR' | 'en-US' = 'en-US'
) => {
  // No APK (WebView sem `Notification`) isto lançava ReferenceError dentro de
  // um efeito do NotificationManager e derrubava o app no ErrorBoundary.
  if (!webNotificationGranted()) return;

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // Alarm notifications scheduled for this exact minute (web/PWA path)
  // On native Android, AlarmManager handles this — no polling needed.
  if (!Capacitor.isNativePlatform()) {
    const scheduled = getScheduledNotifications();
    scheduled
      .filter(n => n.scheduledTime === currentTime)
      .forEach(n => {
        showNotification(n.title, { body: n.body, tag: n.id });
      });
  }
};

// ── Sync alarms from activities/tasks → scheduled notifications ───────────

export const syncActivityAlarms = (
  activities: Array<{
    id: string;
    name: string;
    alarm?: { time: string };
    weekDays?: number[];
  }>,
  language: 'pt-BR' | 'en-US' = 'en-US'
) => {
  const todayWeekDay = new Date().getDay();
  const isNative = Capacitor.isNativePlatform();

  // Replace old activity alarms with fresh set
  const stored = getScheduledNotifications();
  const nonActivity = stored.filter(n => !n.activityId);
  writeJson(STORAGE_KEY, nonActivity);

  activities.forEach(activity => {
    if (!activity.alarm?.time) return;
    const isToday = !activity.weekDays || activity.weekDays.includes(todayWeekDay);
    if (!isToday) return;

    const id = `activity-${activity.id}`;
    const title = language === 'pt-BR' ? '⏰ Lembrete de Atividade!' : '⏰ Activity Reminder!';
    const body = language === 'pt-BR' ? `Hora de: ${activity.name}` : `Time for: ${activity.name}`;

    scheduleNotification({ id, title, body, scheduledTime: activity.alarm.time, activityId: activity.id, type: 'alarm' });

    if (isNative) {
      SoulmonAlarm.scheduleAlarm({ id, title, body, scheduledTime: activity.alarm.time }).catch(() => {});
    }
  });
};

export const syncTaskAlarms = (
  tasks: Array<{
    id: string;
    name: string;
    alarm?: { type: '2h' | '1h' | '30min' | 'custom'; time?: string };
    deadline?: { date: string; time: string };
  }>,
  language: 'pt-BR' | 'en-US' = 'en-US'
) => {
  // Dia LOCAL (`deadline.date` vem de um <input type="date">): `toISOString` é
  // UTC e, em UTC−3, vira "amanhã" às 21h — a tarefa de hoje perdia o alarme e
  // a de amanhã ganhava um hoje.
  const hoje = new Date();
  const p2 = (n: number) => String(n).padStart(2, '0');
  const todayISO = `${hoje.getFullYear()}-${p2(hoje.getMonth() + 1)}-${p2(hoje.getDate())}`;
  const isNative = Capacitor.isNativePlatform();

  // Replace old task alarms with fresh set
  const stored = getScheduledNotifications();
  const nonTask = stored.filter(n => !n.taskId);
  writeJson(STORAGE_KEY, nonTask);

  tasks.forEach(task => {
    if (!task.alarm || !task.deadline) return;
    if (task.deadline.date !== todayISO) return;

    let alarmTime = '';
    if (task.alarm.type === 'custom' && task.alarm.time) {
      alarmTime = task.alarm.time;
    } else if (task.deadline.time) {
      const [h, m] = task.deadline.time.split(':').map(Number);
      const offsetMin = task.alarm.type === '2h' ? 120 : task.alarm.type === '1h' ? 60 : 30;
      const totalMin = h * 60 + m - offsetMin;
      if (totalMin >= 0) {
        alarmTime = `${String(Math.floor(totalMin / 60)).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`;
      }
    }

    if (!alarmTime) return;

    const id = `task-${task.id}`;
    const title = language === 'pt-BR' ? '⏰ Lembrete de Tarefa!' : '⏰ Task Reminder!';
    const body = language === 'pt-BR' ? `Lembrete: ${task.name}` : `Reminder: ${task.name}`;

    scheduleNotification({ id, title, body, scheduledTime: alarmTime, taskId: task.id, type: 'alarm' });

    if (isNative) {
      SoulmonAlarm.scheduleAlarm({ id, title, body, scheduledTime: alarmTime }).catch(() => {});
    }
  });
};
