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
