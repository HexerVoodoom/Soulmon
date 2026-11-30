// Contrato do NATIVO (sem emulador): o toque na notificação local abre o app, e cada tipo tem a sua imagem.
// Causa raiz do toque morto (29/11/2026): `AlarmReceiver` publicava sem `setContentIntent`.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { PUSH_ART_PREFIXES, PUSH_DESTINATIONS, pushArtKind } from '../../functions/api/_pushArt.js';

const ler = (p: string) => readFileSync(p, 'utf8');
const BASE = 'android/app/src/main';
const receiver = ler(`${BASE}/java/com/soulmon/notifications/AlarmReceiver.kt`);
const kinds = [...new Set(PUSH_ART_PREFIXES.map(([, k]) => k))];

describe('toque na notificação local', () => {
  it('a notificação tem contentIntent', () => {
    expect(receiver).toMatch(/\.setContentIntent\(/);
  });
  it('abre a Activity direto (sem trampoline, proibido no Android 12+) com FLAG_IMMUTABLE', () => {
    expect(receiver).toMatch(/PendingIntent\.getActivity\(/);
    expect(receiver).toMatch(/Intent\(context, MainActivity::class\.java\)/);
    expect(receiver).toMatch(/PendingIntent\.FLAG_IMMUTABLE/);
    expect(receiver).not.toMatch(/startActivity\(|PendingIntent\.getBroadcast|PendingIntent\.getService/);
  });
});

describe('imagem por tipo', () => {
  it('o ícone grande sai da tag', () => {
    expect(receiver).toMatch(/\.setLargeIcon\([^\n]*PushArt\.largeIconFor\(tag\)/);
  });
  it('a tabela Kotlin é igual à do dono único (_pushArt.js), na mesma ordem', () => {
    const kt = ler(`${BASE}/java/com/soulmon/notifications/PushArt.kt`);
    const pares = [...kt.matchAll(/"([^"]+)" to R\.drawable\.push_(\w+)/g)].map(m => [m[1], m[2]]);
    expect(pares).toEqual(PUSH_ART_PREFIXES);
    expect(kt).toMatch(/R\.drawable\.push_large/);
  });
  it('todo tipo tem drawable, ícone web e faixa do FCM', () => {
    for (const k of kinds) {
      expect(existsSync(`${BASE}/res/drawable-nodpi/push_${k}.png`), k).toBe(true);
      expect(existsSync(`public/push/${k}.png`), k).toBe(true);
      expect(existsSync(`public/push/${k}-wide.png`), k).toBe(true);
    }
    expect(existsSync('public/push/chama-wide.png')).toBe(true);
  });
  it('toda tag que o app emite cai no tipo certo', () => {
    const casos: Array<[string, string | null]> = [
      ['poop-event-1', 'banho'], ['poop-drain-warning', 'banho'], ['pet-pantry', 'comida'], ['meal-lunch', 'comida'],
      ['pet-energy-full', 'energia'], ['pet-progress', 'progresso'], ['pet-sleep-reminder', 'sono'], ['pet-goodnight', 'sono'],
      ['foco-fim', 'foco'], ['foco-descanso-fim', 'foco'], ['task-abc', 'lembrete'], ['activity-abc', 'lembrete'],
      ['feira-missao-volta', 'feira'], ['pet-nudge-10', null], ['pet-newborn', null], ['evening-reminder', null],
    ];
    for (const [tag, k] of casos) expect(pushArtKind(tag), tag).toBe(k);
    expect(pushArtKind(undefined)).toBe(null);
  });
});

describe('destino do toque (nativo)', () => {
  const kt = ler(`${BASE}/java/com/soulmon/notifications/PushArt.kt`);
  const plugin = ler(`${BASE}/java/com/soulmon/plugins/SoulmonAlarmPlugin.kt`);
  it('o receiver põe no intent o destino derivado da tag', () => {
    expect(receiver).toMatch(/putExtra\(PushArt\.EXTRA_DESTINATION, PushArt\.destinationFor\(tag\)\)/);
  });
  it('a lista fechada é a mesma do dono único', () => {
    const lista = kt.match(/DESTINATIONS = listOf\(([^)]*)\)/)?.[1].match(/\w+/g);
    expect(lista).toEqual(PUSH_DESTINATIONS);
  });
  it('o plugin entrega ao app (fechado ou aberto), só destino da lista, sem repetir pelos Recentes', () => {
    expect(plugin).toMatch(/override fun handleOnNewIntent/);
    expect(plugin).toMatch(/FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY/);
    expect(plugin).toMatch(/PushArt\.DESTINATIONS/);
    expect(plugin).toMatch(/notifyListeners\("notificationDestination",[^\n]*true\)/);
  });
});
