// Fase da entrada (campanha de dezembro). false = grupo + opt-in; true = app público na Play, botão direto.
// Virar no dia: trocar para true só depois de a ficha da Play abrir sem login, com OK do dono.
// Prévia sem mudar o código: PUBLIC_PLAY_PUBLICA=1 npm run build
export const PLAY_PUBLICA: boolean = false || import.meta.env.PUBLIC_PLAY_PUBLICA === '1';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.soulmon';
