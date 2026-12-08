// Lançamento do acesso antecipado (dono, 29/11): entrada direta pela Play, sem grupo + opt-in obrigatório.
// Quando a versão aberta subir: conferir PLAY_URL (abrir sem login), build e deploy manual com OK do dono.
// Fluxo antigo (grupo + opt-in): PUBLIC_PLAY_PUBLICA=0 npm run build
export const PLAY_PUBLICA: boolean = import.meta.env.PUBLIC_PLAY_PUBLICA !== '0';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.soulmon';
// Ficha pública desde 08/12 (D-58): abre sem login.
export const PLAY_ABERTA: boolean = true;
