/**
 * Baixa e decodifica imagens antes de elas entrarem na tela. Aceita URL ou um `background` CSS (`url(x) center/cover #abc`).
 * Erro é silencioso: sem a pré-carga a imagem só chega na hora, como antes. A promessa nunca rejeita (serve a telas de loading).
 */
export function preloadImages(fontes: readonly (string | undefined)[]): Promise<void> {
  const urls = fontes.flatMap(f => {
    if (!f) return [];
    const css = [...f.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/g)].map(m => m[2]);
    return css.length ? css : /gradient\(|^#/.test(f) ? [] : [f];
  });
  return Promise.all([...new Set(urls)].map(async url => {
    try {
      const img = new Image();
      img.src = url;
      await img.decode?.();
    } catch { /* silencioso */ }
  })).then(() => undefined);
}

/** As imagens que a tela JÁ desenhou (`img`, pôster de vídeo, fundo inline): quem sorteou foi o próprio jogo. */
export function preloadDaTela(raiz: ParentNode): Promise<void> {
  // shortcut: fundo vindo só de folha de estilo não entra; se aparecer na 1ª tela, marcá-lo inline.
  return preloadImages([...raiz.querySelectorAll<HTMLElement>('img, video[poster], [style*="url("]')].flatMap(el => [
    el.tagName === 'IMG' ? el.getAttribute('src') ?? undefined : undefined,
    el.getAttribute('poster') ?? undefined,
    el.style.backgroundImage || el.style.background || undefined,
  ]));
}
