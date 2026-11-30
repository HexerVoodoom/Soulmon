// Lançamento do acesso antecipado (dono, 29/11): entrada direta pela Play, sem grupo + opt-in obrigatório.
// Quando a versão aberta subir: conferir PLAY_URL (abrir sem login), build e deploy manual com OK do dono.
// Fluxo antigo (grupo + opt-in): PUBLIC_PLAY_PUBLICA=0 npm run build
export const PLAY_PUBLICA: boolean = import.meta.env.PUBLIC_PLAY_PUBLICA !== '0';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.soulmon';
// Enquanto a ficha dá 404 nada linka para ela. Quando abrir sem login: trocar para true, build e deploy.
export const PLAY_ABERTA: boolean = false;
