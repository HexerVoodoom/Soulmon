/**
 * Mapeamento do erro do plugin nativo (APK) para `AuthErro` + código curto da tela.
 * O plugin só manda `code` para FirebaseAuthException; Credential Manager e Google Sign-In chegam só como texto.
 */
import { describe, it, expect } from 'vitest';
import { traduzErroNativo, codigoErroAuth, type AuthErro } from './auth';

describe('traduzErroNativo', () => {
  const casos: Array<[string, string, string, AuthErro]> = [
    ['developer error (10)', '', '10: Developer console is not set up correctly.', 'google-config'],
    ['ApiException 10', '', 'com.google.android.gms.common.api.ApiException: 10: ', 'google-config'],
    ['12500', '', '12500: ', 'google-12500'],
    ['12501 = cancelou', '', '12501: ', 'popup-fechado'],
    ['cancelou o seletor', '', 'activity is cancelled by the user.', 'popup-fechado'],
    ['sem conta', '', 'No credentials available', 'google-sem-conta'],
    ['play services', '', 'Google Play services is missing', 'google-servicos'],
    ['rede (ApiException 7)', '', '7: Network error', 'rede'],
    ['timeout', '', 'Request timed out', 'rede'],
    ['plugin ausente', 'UNIMPLEMENTED', 'not implemented', 'plugin-ausente'],
    ['sem idToken', 'nativo/sem-id-token', 'sem idToken', 'google-sem-token'],
    ['code do Firebase', 'auth/network-request-failed', '', 'rede'],
    ['nada casa', '', 'algo que ninguem previu', 'desconhecido'],
  ];
  it.each(casos)('%s', (_n, code, msg, esperado) => {
    expect(traduzErroNativo(code, msg), JSON.stringify([code, msg])).toBe(esperado);
  });
});

describe('codigoErroAuth', () => {
  it('os códigos pedidos pelo suporte', () => {
    expect(codigoErroAuth('google-config')).toBe('E-G10');
    expect(codigoErroAuth('google-12500')).toBe('E-G12500');
    expect(codigoErroAuth('rede')).toBe('E-NET');
    expect(codigoErroAuth('beta-fechado')).toBe('E-BETA');
    expect(codigoErroAuth('restauracao')).toBe('E-RST');
  });
});
