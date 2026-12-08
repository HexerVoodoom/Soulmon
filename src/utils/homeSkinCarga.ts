/**
 * Carga SOB DEMANDA do CSS de uma skin da Home (`src/skins/home/<id>.css`, gerado por `scripts/gerar-skins-home.mjs`): só a skin ativa baixa
 * (JS de entrada §380 fica de fora: o `import.meta.glob` é preguiçoso e o CSS e as imagens saem em chunks próprios). Erro de rede = `false`:
 * quem chama NÃO liga `data-home-skin` e a Home segue como estava (fallback).
 * Skin do catálogo remoto (D-48): o CSS é MONTADO em `catalogoRemoto.ts` a partir de valores já validados, nunca baixado.
 */
const modulos = import.meta.glob('../skins/home/*.css');
const cache = new Map<string, Promise<boolean>>();
const remotas = new Map<string, string>();

/** Regra `:root[data-home-skin="<id>"]{...}` de uma skin remota (só `catalogoRemoto.ts` chama, com valores validados). */
export function registrarSkinRemota(id: string, css: string): void {
  remotas.set(id, css);
}

export function carregarHomeSkin(id: string): Promise<boolean> {
  const remota = remotas.get(id);
  if (remota !== undefined) {
    if (!document.querySelector(`style[data-home-skin-remota="${id}"]`)) {
      const el = document.createElement('style');
      el.dataset.homeSkinRemota = id;
      el.textContent = remota;
      document.head.appendChild(el);
    }
    return Promise.resolve(true);
  }
  const chave = Object.keys(modulos).find(k => k.endsWith(`/${id}.css`));
  if (!chave) return Promise.resolve(false);
  let p = cache.get(id);
  if (!p) {
    p = modulos[chave]().then(() => true, () => { cache.delete(id); return false; });
    cache.set(id, p);
  }
  return p;
}
