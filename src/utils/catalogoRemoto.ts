/**
 * CATÁLOGO REMOTO (D-48, dono aprovou 07/12/2026): skin da Home, cenário e moldura do widget NOVOS sem APK e sem mexer em código.
 * Mesmo mecanismo das molduras do widget (`docs/design/PLANO-WIDGET-MOLDURAS-REMOTAS.md`): manifesto JSON estático + arte com hash no
 * nome, servidos pelo próprio Worker. Duas fontes:
 *  · `/catalogo-remoto/manifest.json` — skins da Home e cenários (este módulo é o único leitor);
 *  · `/widget-frames/manifest.json` — o MESMO que o widget Android lê; aqui só entram as molduras `acquire.type: free` novas.
 *
 * Segurança: só DADOS. Nomes (texto puro), cores `#rrggbb`, preço inteiro e NOMES DE ARQUIVO `<nome>.<sha8>.<webp|png>` (sem barra, sem
 * `..`), resolvidos na pasta da fonte, na mesma origem, e só se o host está na allowlist. Nada de CSS, HTML ou JS vindo de fora: o CSS
 * da skin é montado aqui com chaves fixas. Id que já existe no jogo fica com o EMBUTIDO (o remoto só acrescenta).
 * Offline: o último manifesto válido fica no aparelho (`STORAGE_KEYS.CATALOGO_REMOTO*`) e é aplicado ANTES do 1º render; a arte fica no
 * cache do SW (`RUNTIME_CACHE`). Rede, JSON ou host ruim = segue com o cache ou só com o embutido, sem erro na tela.
 */
import { HOME_SKIN_ID_RE } from '../../functions/api/_homeSkins.js';
import { injetarHomeSkins, homeSkinById, type HomeSkin } from './homeSkin';
import { HOME_SKIN_THUMBS } from './homeSkinArt';
import { registrarSkinRemota } from './homeSkinCarga';
import { PET_BACKGROUNDS, injetarCenariosNovos } from './backgrounds';
import { ALL_SHOP_ITEMS, injetarCatalogosNovos } from './shop';
import { injetarMoldurasWidgetGratis, isWidgetFrameId } from './widgetFrames';
import { STORAGE_KEYS } from './storageKeys';
import { readLocal, writeLocal } from './safeStorage';

/** Hosts de onde o catálogo vale: produção, prévia de versão do Worker (`<versão>-soulmon...`) e dev local. Outro host = só o embutido. */
const HOSTS = new Set(['soulmon.mateus-sprnd.workers.dev', 'localhost', '127.0.0.1']);
const PREVIA_RE = /^[a-z0-9]{1,40}-soulmon\.mateus-sprnd\.workers\.dev$/;
export const hostPermitido = (host: string): boolean => HOSTS.has(host) || PREVIA_RE.test(host);

export const PASTA_CATALOGO = '/catalogo-remoto/';
export const PASTA_MOLDURAS = '/widget-frames/';
const MAX_BYTES = 64 * 1024;
const ARQ_RE = /^[a-z0-9][a-z0-9_-]{0,47}\.[0-9a-f]{8}\.(?:webp|png)$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const BG_ID_RE = /^bg-[a-z0-9-]{1,48}$/;
const FRAME_ID_RE = /^[a-z][a-z0-9_]{1,31}$/;
const PRECO_MAX = 100_000;
/** Peças de arte (`--hs-<peça>`) e tintas (`--hs-<tinta>`) que uma skin remota pode dar: as mesmas de `scripts/gerar-skins-home.mjs`. */
const PECAS = ['fundo', 'moldura-topo', 'moldura-base', 'medalhao', 'placa', 'btn-mapa', 'btn-carta', 'btn-missao', 'btn-missao-vazio', 'btn-mochila',
  'btn-banho', 'btn-luz', 'btn-cuidado-vazio', 'btn-mais', 'painel-stats', 'cena-moldura', 'lista-painel', 'aba', 'barra-comando'] as const;
const TINTAS = ['ink', 'muted', 'accent', 'line', 'surface', 'scrim', 'destaque', 'aba-ink'] as const;
const TINTAS_OBRIGATORIAS = ['ink', 'muted', 'line', 'surface', 'scrim'] as const;

export interface SkinRemota {
  id: string; namePt: string; nameEn: string; origin: 'free' | 'shop'; price?: number; accent: string; bg: string;
  tintas: Partial<Record<(typeof TINTAS)[number], string>>; arte: Partial<Record<(typeof PECAS)[number], string>>; thumb?: string;
}
export interface CenarioRemoto { id: string; namePt: string; nameEn: string; price: number; baseColor: string; arte: string }
export interface MolduraRemota { id: string; namePt: string; nameEn: string; arte: string }
export interface Catalogo { version: number; skins: SkinRemota[]; cenarios: CenarioRemoto[] }
export interface Molduras { version: number; molduras: MolduraRemota[] }

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | undefined => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : undefined);
const texto = (v: unknown): string | undefined => (typeof v === 'string' && v.trim().length > 0 && v.length <= 40 ? v.trim() : undefined);
const arq = (v: unknown): string | undefined => (typeof v === 'string' && ARQ_RE.test(v) ? v : undefined);
const hex = (v: unknown): string | undefined => (typeof v === 'string' && HEX_RE.test(v) ? v : undefined);
const nomes = (v: unknown): { namePt: string; nameEn: string } | undefined => {
  const n = obj(v); const pt = texto(n?.['pt-BR']); const en = texto(n?.en);
  return pt && en ? { namePt: pt, nameEn: en } : undefined;
};
const preco = (v: unknown): number | undefined => (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= PRECO_MAX ? (v as number) : undefined);
/** Cabeçalho comum: `schema` 1 e `version` inteira. `enabled: false` = kill-switch (lista vazia). `null` = manifesto inválido. */
function cabecalho(raw: unknown): { m: Obj; version: number; ligado: boolean } | null {
  const m = obj(raw);
  if (!m || m.schema !== 1 || !Number.isInteger(m.version) || (m.version as number) < 0) return null;
  return { m, version: m.version as number, ligado: m.enabled !== false };
}
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v.slice(0, 200) : []);

function skinDe(v: unknown): SkinRemota | undefined {
  const s = obj(v); const n = nomes(s?.name);
  const id = typeof s?.id === 'string' && HOME_SKIN_ID_RE.test(s.id) ? s.id : undefined;
  const accent = hex(s?.accent); const bg = hex(s?.bg);
  if (!s || !id || !n || !accent || !bg) return undefined;
  const origin = s.origin === 'shop' ? 'shop' : s.origin === 'free' ? 'free' : undefined;
  const price = preco(s.price);
  if (!origin || (origin === 'shop' && price === undefined)) return undefined;
  const t = obj(s.tintas) ?? {}; const a = obj(s.arte) ?? {};
  const tintas: SkinRemota['tintas'] = {}; const arte: SkinRemota['arte'] = {};
  for (const k of TINTAS) { const c = hex(t[k]); if (c) tintas[k] = c; }
  // sem estas a Home perde a cor do texto (`index.css` lê `--hs-*` sem fallback); `destaque` e `aba-ink` caem na `ink`
  if (TINTAS_OBRIGATORIAS.some(k => !tintas[k])) return undefined;
  for (const k of PECAS) { const f = arq(a[k]); if (f) arte[k] = f; }
  const thumb = arq(s.thumb);
  return { id, ...n, origin, ...(origin === 'shop' ? { price } : {}), accent, bg, tintas, arte, ...(thumb ? { thumb } : {}) };
}

function cenarioDe(v: unknown): CenarioRemoto | undefined {
  const c = obj(v); const n = nomes(c?.name);
  const id = typeof c?.id === 'string' && BG_ID_RE.test(c.id) ? c.id : undefined;
  const price = preco(c?.price); const baseColor = hex(c?.baseColor); const arte = arq(c?.arte);
  return id && n && price !== undefined && baseColor && arte ? { id, ...n, price, baseColor, arte } : undefined;
}

/** Valida `/catalogo-remoto/manifest.json`. Entrada ruim cai sozinha; manifesto ruim = `null`. Ids repetidos: vale o primeiro. */
export function parseCatalogo(raw: unknown): Catalogo | null {
  const h = cabecalho(raw);
  if (!h) return null;
  if (!h.ligado) return { version: h.version, skins: [], cenarios: [] };
  const uniq = <T extends { id: string }>(xs: (T | undefined)[]) => xs.filter((x, i, a): x is T => !!x && a.findIndex(y => y?.id === x.id) === i);
  return { version: h.version, skins: uniq(lista(h.m.homeSkins).map(skinDe)), cenarios: uniq(lista(h.m.backgrounds).map(cenarioDe)) };
}

/** Do manifesto do widget, só as GRÁTIS (`acquire.type: free`) com PNG de nome válido. As de elemento e de concessão o app já conhece. */
export function parseMolduras(raw: unknown): Molduras | null {
  const h = cabecalho(raw);
  if (!h) return null;
  if (!h.ligado) return { version: h.version, molduras: [] };
  const molduras: MolduraRemota[] = [];
  for (const v of lista(h.m.frames)) {
    const f = obj(v); const n = nomes(f?.name);
    const id = typeof f?.id === 'string' && FRAME_ID_RE.test(f.id) ? f.id : undefined;
    const url = typeof f?.url === 'string' && f.url.endsWith('.png') ? arq(f.url) : undefined;
    if (id && n && url && obj(f?.acquire)?.type === 'free' && !molduras.some(m => m.id === id)) molduras.push({ id, ...n, arte: url });
  }
  return { version: h.version, molduras };
}

const urlDe = (origem: string, pasta: string, arquivo: string): string => `${origem}${pasta}${arquivo}`;

/** O CSS da skin remota: só chaves fixas e valores validados (cor hex, url montada de nome de arquivo validado). */
export function cssDaSkin(s: SkinRemota, origem: string): string {
  const vars = [`--sm2-viewport-accent: ${s.accent}`, `--sm2-home-skin-bg: ${s.bg}`, `--hs-accent: ${s.accent}`];
  for (const [k, c] of Object.entries(s.tintas)) vars.push(`--hs-${k}: ${c}`);
  for (const [k, f] of Object.entries(s.arte)) vars.push(`--hs-${k}: url("${urlDe(origem, PASTA_CATALOGO, f)}")`);
  return `:root[data-home-skin="${s.id}"] { ${vars.join('; ')}; }`;
}

/** Põe o catálogo no jogo, nos MESMOS lugares do embutido (loja, carrossel, cenários, seletor do widget). Idempotente; embutido vence. */
export function aplicarCatalogo(c: Catalogo | null, m: Molduras | null, origem: string): void {
  if (c) {
    const skins = c.skins.filter(s => !homeSkinById(s.id));
    injetarHomeSkins(skins.map((s): HomeSkin => ({
      id: s.id, namePt: s.namePt, nameEn: s.nameEn, origin: s.origin, ...(s.price ? { price: s.price } : {}), accent: s.accent, bg: s.bg, arte: true,
      ...(s.origin === 'free' ? { howPt: 'De todo jogador.', howEn: 'Everyone gets it.' } : {}),
    })));
    for (const s of skins) {
      registrarSkinRemota(s.id, cssDaSkin(s, origem));
      if (s.thumb) HOME_SKIN_THUMBS[s.id] = urlDe(origem, PASTA_CATALOGO, s.thumb);
    }
    const tem = new Set(ALL_SHOP_ITEMS.map(i => i.id));
    const cenarios = c.cenarios.filter(b => !(b.id in PET_BACKGROUNDS) && !tem.has(b.id));
    injetarCenariosNovos(cenarios.map(b => ({ id: b.id, namePt: b.namePt, nameEn: b.nameEn, css: `url("${urlDe(origem, PASTA_CATALOGO, b.arte)}")`, baseColor: b.baseColor })));
    injetarCatalogosNovos(cenarios.map(b => ({
      id: b.id, kind: 'bg', icon: '🖼️', namePt: b.namePt, nameEn: b.nameEn, descPt: 'Cenário novo.', descEn: 'New scene.', price: b.price,
    })), []);
  }
  if (m) {
    injetarMoldurasWidgetGratis(m.molduras.filter(f => !isWidgetFrameId(f.id))
      .map(f => ({ id: f.id, namePt: f.namePt, nameEn: f.nameEn, url: urlDe(origem, PASTA_MOLDURAS, f.arte) })));
  }
}

function lerCache<T>(chave: string, parse: (raw: unknown) => T | null): T | null {
  try { const s = readLocal(chave); return s ? parse(JSON.parse(s)) : null; } catch { return null; }
}

/** Boot (antes do 1º render, depois dos catálogos embutidos): o último catálogo válido do aparelho, sem rede. */
export function aplicarCatalogoDoCache(loc: Pick<Location, 'hostname' | 'origin'> = location): void {
  if (!hostPermitido(loc.hostname)) return;
  aplicarCatalogo(lerCache(STORAGE_KEYS.CATALOGO_REMOTO, parseCatalogo), lerCache(STORAGE_KEYS.CATALOGO_REMOTO_MOLDURAS, parseMolduras), loc.origin);
}

/** Baixa um manifesto (sem cookie, 8 s, teto de 64 KB). Recusa versão MENOR que a guardada (cache velho de CDN). `null` = fica o que está. */
async function baixar<T extends { version: number }>(url: string, chave: string, parse: (raw: unknown) => T | null, f: typeof fetch): Promise<T | null> {
  try {
    const r = await f(url, { cache: 'no-cache', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const corpo = await r.text();
    if (corpo.length > MAX_BYTES) return null;
    const novo = parse(JSON.parse(corpo));
    const atual = lerCache(chave, parse);
    if (!novo || (atual && novo.version < atual.version)) return null;
    writeLocal(chave, corpo, { silent: true });
    return novo;
  } catch {
    return null;
  }
}

/** Depois do 1º render: busca os dois manifestos, guarda o válido e aplica o que for novo (a peça aparece na próxima vez que a tela desenhar). */
export async function atualizarCatalogoRemoto(loc: Pick<Location, 'hostname' | 'origin'> = location, f: typeof fetch = fetch): Promise<void> {
  if (!hostPermitido(loc.hostname)) return;
  const [c, m] = await Promise.all([
    baixar(`${loc.origin}${PASTA_CATALOGO}manifest.json`, STORAGE_KEYS.CATALOGO_REMOTO, parseCatalogo, f),
    baixar(`${loc.origin}${PASTA_MOLDURAS}manifest.json`, STORAGE_KEYS.CATALOGO_REMOTO_MOLDURAS, parseMolduras, f),
  ]);
  aplicarCatalogo(c, m, loc.origin);
}
