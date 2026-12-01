// Versão Steam/desktop: o app é pago e não vende nada dentro (compra no app só pela Carteira Steam, regra da Valve).
// Nenhuma superfície de preço, compra, restauração ou link de loja aparece ali. Web e Android não mudam.

/** true só dentro do Electron (`desktop/electron/auth-preload.js` expõe `soulmonDesktopAuth`). */
export function isDesktopStore(): boolean {
  return typeof window !== 'undefined'
    && (window as unknown as { soulmonDesktopAuth?: { isDesktop?: boolean } }).soulmonDesktopAuth?.isDesktop === true;
}

/** A linha neutra de onde uma tela ficaria vazia. Não cita outra loja. */
export function noSalesLine(isPt: boolean): string {
  return isPt ? 'Não há compras nesta versão.' : 'There are no purchases in this version.';
}
