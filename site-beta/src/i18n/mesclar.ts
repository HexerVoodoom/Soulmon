// Objetos se fundem em profundidade; arrays e valores simples da traducao substituem os do ingles.
export type Obj = Record<string, unknown>;
const eObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
export function mesclar<T>(base: T, sobre: unknown): T {
  if (!eObj(base) || !eObj(sobre)) return (sobre === undefined ? base : sobre) as T;
  const r: Obj = { ...base };
  for (const k of Object.keys(sobre)) r[k] = k in base ? mesclar((base as Obj)[k], sobre[k]) : sobre[k];
  return r as T;
}
// Monta {a:{b:..}} so com os caminhos 'a.b' pedidos.
export function pegar(o: Obj, caminhos: string[]): Obj {
  const r: Obj = {};
  for (const c of caminhos) {
    const ps = c.split('.'); let de: unknown = o; let para = r;
    ps.forEach((p, i) => {
      de = (de as Obj)[p];
      if (i === ps.length - 1) para[p] = de;
      else para = (para[p] ??= {}) as Obj;
    });
  }
  return r;
}
