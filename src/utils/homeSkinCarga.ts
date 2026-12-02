/**
 * Carga SOB DEMANDA do CSS de uma skin da Home (`src/skins/home/<id>.css`, gerado por `scripts/gerar-skins-home.mjs`): só a skin ativa baixa
 * (JS de entrada §380 fica de fora: o `import.meta.glob` é preguiçoso e o CSS e as imagens saem em chunks próprios). Erro de rede = `false`:
 * quem chama NÃO liga `data-home-skin` e a Home segue como estava (fallback).
 */
const modulos = import.meta.glob('../skins/home/*.css');
const cache = new Map<string, Promise<boolean>>();

export function carregarHomeSkin(id: string): Promise<boolean> {
  const chave = Object.keys(modulos).find(k => k.endsWith(`/${id}.css`));
  if (!chave) return Promise.resolve(false);
  let p = cache.get(id);
  if (!p) {
    p = modulos[chave]().then(() => true, () => { cache.delete(id); return false; });
    cache.set(id, p);
  }
  return p;
}
