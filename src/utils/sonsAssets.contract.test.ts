/**
 * A RÉGUA DOS ASSETS DE ÁUDIO — S6 (bytes, zero no bundle inicial) e S9
 * (procedência nas duas direções). Ver o cabeçalho de `sonsAssets.ts`.
 *
 * O que ela prova: que cada arquivo do manifesto EXISTE em `public/sounds/`
 * com o hash e os bytes declarados, que a soma cabe no S6, que nenhum está na
 * lista de pré-cache do service worker, que `docs/Attributions.md` cita cada
 * hash, e que o manifesto não copia alvo de loudness (footgun 9). O que ela
 * NÃO prova: originalidade — não existe `grep` por melodia (S9/S15).
 */
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ASSETS_DE_SOM, MUSICAS_DE_COMBATE, SFX_DE_COMBATE_LIVRES, TEMA_DO_JOGO, recortarSilencio } from './sonsAssets';

const raiz = join(__dirname, '..', '..');
const TODOS = [...Object.values(ASSETS_DE_SOM)];
/** S17 (07/10/2026): a música-tema — manifesto próprio, fora do S6 de 300 KB, com orçamento por formato. */
const FORMATOS_DO_TEMA = TEMA_DO_JOGO.formatos;
/** 19/10/2026: o tema e as músicas de combate (Stone Hall Combat/Nightmare) têm a mesma forma e o mesmo orçamento. */
const NOVAS_S18 = ['masmorra', 'evolucao', 'meditacao'] as const;
/** As três do Suno (tema + combate + pesadelo); S18 (26/10/2026) acrescentou três trilhas fornecidas pelo dono. */
const MUSICAS_SUNO = [TEMA_DO_JOGO, MUSICAS_DE_COMBATE.combate, MUSICAS_DE_COMBATE.pesadelo];
const MUSICAS_S18 = NOVAS_S18.map(k => MUSICAS_DE_COMBATE[k]);
const MUSICA_PAREDE = MUSICAS_DE_COMBATE.parede;
/** 04/11/2026: as faixas próprias do Refúgio, do Suno do dono. */
const MUSICAS_REFUGIO = [MUSICAS_DE_COMBATE.respiracao, MUSICAS_DE_COMBATE.chama];
const MUSICAS = [...MUSICAS_SUNO, ...MUSICAS_S18, MUSICA_PAREDE, ...MUSICAS_REFUGIO];
const FORMATOS_DAS_MUSICAS = MUSICAS.flatMap(m => [...m.formatos]);
const TETO_TEMA_POR_FORMATO_BYTES = 2.5 * 1024 * 1024;
/** O conjunto anterior (tema + dungeon/pvp, 13/10 e 19/10/2026): o novo não pode pesar mais que ele. */
const TETO_CONJUNTO_ANTERIOR_BYTES = 13589741;
/** S6, literal: 300 KB no total. */
const TETO_S6_BYTES = 300 * 1024;

const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');

describe('S9 — procedência nas duas direções', () => {
  it('a amostra não é vazia (o teste não pode passar por lista vazia)', () => {
    expect(TODOS.length).toBeGreaterThanOrEqual(3); // evolve + degenerate + task-complete (eram 5 com as 2 camadas da trilha, removidas em 20/10/2026)
  });

  it('todo asset do manifesto existe em public/ com o SHA-256 e os bytes declarados', () => {
    for (const a of TODOS) {
      const arq = join(raiz, 'public', a.url);
      expect(existsSync(arq), `${a.url} não existe em public/`).toBe(true);
      const b = readFileSync(arq);
      expect(sha256(b), `${a.url}: hash do disco ≠ manifesto`).toBe(a.sha256);
      expect(b.length, `${a.url}: bytes do disco ≠ manifesto`).toBe(a.bytes);
    }
  });

  it('todo arquivo em public/sounds/ está no manifesto (nada entra por fora)', () => {
    const emDisco = readdirSync(join(raiz, 'public', 'sounds')).filter(f => !f.startsWith('.'));
    const noManifesto = new Set([...TODOS, ...FORMATOS_DAS_MUSICAS, ...Object.values(SFX_DE_COMBATE_LIVRES)].map(a => a.url.replace('/sounds/', '')));
    for (const f of emDisco) expect(noManifesto.has(f), `${f} está em public/sounds/ e não no manifesto`).toBe(true);
  });

  it('docs/Attributions.md cita cada arquivo com o hash', () => {
    const attr = readFileSync(join(raiz, 'docs', 'Attributions.md'), 'utf8');
    for (const a of TODOS) {
      expect(attr, `Attributions.md não cita ${a.url}`).toContain(`public${a.url}`);
      expect(attr, `Attributions.md não cita o hash de ${a.url}`).toContain(a.sha256);
    }
  });

  it('a origem e a data são declaradas, e o prompt é referência (não texto no bundle)', () => {
    for (const a of TODOS) {
      if (a.origem === 'sintese/propria') continue;
      expect(a.origem).toMatch(/^higgsfield\//);
      expect(a.geradoEm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(a.promptRef).toMatch(/pacote-prompts\.md §2\.\d+/);
    }
  });
});

describe('S17 — as músicas em streaming (tema + Stone Hall Combat/Nightmare): procedência, formatos e orçamento próprio', () => {
  it('cada formato existe em public/ com o hash e os bytes declarados e está na Attributions.md', () => {
    const attr = readFileSync(join(raiz, 'docs', 'Attributions.md'), 'utf8');
    for (const m of MUSICAS) {
      expect(m.formatos.length, m.nome).toBe(2);
      for (const f of m.formatos) {
        const b = readFileSync(join(raiz, 'public', f.url));
        expect(sha256(b), `${f.url}: hash do disco ≠ manifesto`).toBe(f.sha256);
        expect(b.length, `${f.url}: bytes do disco ≠ manifesto`).toBe(f.bytes);
        expect(attr, `Attributions.md não cita ${f.url}`).toContain(`public${f.url}`);
        expect(attr, `Attributions.md não cita o hash de ${f.url}`).toContain(f.sha256);
      }
    }
  });

  it('A Parede (01/11/2026): origem Suno, hash do original e termos a confirmar escritos', () => {
    const attr = readFileSync(join(raiz, 'docs', 'Attributions.md'), 'utf8');
    expect(MUSICA_PAREDE.origem).toBe('suno/fornecida-pelo-dono');
    expect(attr).toContain('e21d74525ebef41fba223ab22a96fe6dc8f994c7647a0506677f20ef8d2f144d');
    expect(attr).toMatch(/A Parede[\s\S]{0,1800}termos comerciais a confirmar pelo dono/);
  });

  it('S18 — as 3 trilhas novas: origem "fornecida pelo dono" (gerador NÃO declarado, nada de licença inventada), hash e pendência escritos', () => {
    const attr = readFileSync(join(raiz, 'docs', 'Attributions.md'), 'utf8');
    for (const m of MUSICAS_S18) {
      expect(m.origem, m.nome).toBe('fornecida-pelo-dono');
      expect(m.geradoEm, m.nome).toBe('2026-10-26');
      expect(attr, m.nome).toContain(m.nome);
    }
    expect(attr).toMatch(/S18[\s\S]{0,400}gerador\/plano NÃO declarados/);
  });

  it('a procedência é "fornecida pelo dono, gerada no Suno" e a verificação dos termos é pendência ESCRITA (nada de licença inventada)', () => {
    for (const m of [...MUSICAS_SUNO, ...MUSICAS_REFUGIO]) {
      expect(m.origem, m.nome).toBe('suno/fornecida-pelo-dono');
      expect(m.geradoEm, m.nome).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const attr = readFileSync(join(raiz, 'docs', 'Attributions.md'), 'utf8');
    expect(attr).toMatch(/Fornecida pelo dono, gerada no Suno/);
    expect(attr).toMatch(/Pendência do dono — nada aqui afirma licença/);
    expect(attr).toMatch(/termos comerciais do plano Suno/);
  });

  it('a Attributions.md registra o plano Pro comprovado por print e a pendência do termo; não cita os arquivos removidos', () => {
    const attr = readFileSync(join(raiz, 'docs', 'Attributions.md'), 'utf8');
    expect(attr).toContain('Pro Plan');
    expect(attr).toContain('Commercial use rights');
    expect(attr).toContain('Falta só conferir o texto do termo');
    expect(attr).not.toContain('musica-masmorra');
    expect(attr).not.toContain('musica-pvp');
    for (const m of MUSICAS) expect(attr, m.nome).toContain(m.nome);
  });

  it('o guard de hash vale nas duas direções: nada em public/sounds/ fora do manifesto, e os removidos não existem', () => {
    const emDisco = new Set(readdirSync(join(raiz, 'public', 'sounds')));
    for (const f of ['musica-masmorra.webm', 'musica-masmorra.m4a', 'musica-pvp.webm', 'musica-pvp.m4a']) expect(emDisco.has(f), f).toBe(false);
    const noManifesto = new Set(FORMATOS_DAS_MUSICAS.map(f => f.url.replace('/sounds/', '')));
    for (const f of emDisco) if (/^(tema|musica)-/.test(f)) expect(noManifesto.has(f), `${f} sem manifesto`).toBe(true);
  });

  it('(f) a soma de bytes de tema + músicas de combate não passa a do conjunto anterior (13 589 741)', () => {
    const total = MUSICAS_SUNO.flatMap(m => [...m.formatos]).reduce((s, f) => s + f.bytes, 0);
    expect(total, `${total} bytes`).toBeLessThanOrEqual(TETO_CONJUNTO_ANTERIOR_BYTES);
    // S18: as 3 novas têm orçamento próprio (≤ 2,5 MB por formato, acima) e, juntas, ≤ 12 MB nos dois formatos (medido: ~8,1 MB).
    const novas = MUSICAS_S18.flatMap(m => [...m.formatos]).reduce((s, f) => s + f.bytes, 0);
    expect(novas, `${novas} bytes`).toBeLessThanOrEqual(12 * 1024 * 1024);
    // 04/11/2026: as 2 do Refúgio, juntas, ≤ 8,5 MB nos dois formatos (medido: ~7,9 MB).
    const refugio = MUSICAS_REFUGIO.flatMap(m => [...m.formatos]).reduce((s, f) => s + f.bytes, 0);
    expect(refugio, `${refugio} bytes`).toBeLessThanOrEqual(8.5 * 1024 * 1024);
    expect(Object.keys(MUSICAS_DE_COMBATE).sort()).toEqual(['chama', 'combate', 'evolucao', 'masmorra', 'meditacao', 'parede', 'pesadelo', 'respiracao']);
  });

  it('cada formato cabe no orçamento próprio (≤ 2,5 MB) e é o ÚNICO motivo de o S6 de 300 KB não valer para ele', () => {
    for (const f of FORMATOS_DAS_MUSICAS) expect(f.bytes, f.url).toBeLessThanOrEqual(TETO_TEMA_POR_FORMATO_BYTES);
    expect(TODOS.reduce((s, a) => s + a.bytes, 0)).toBeLessThanOrEqual(TETO_S6_BYTES); // elas não entram nessa conta e nada mais saiu dela
  });

  it('nenhum formato está em PRECACHE_URLS, e o sw.js não grava Range nem música fora do pedido versionado do pré-download', () => {
    const sw = readFileSync(join(raiz, 'public', 'sw.js'), 'utf8');
    const lista = sw.match(/PRECACHE_URLS\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? '';
    for (const f of FORMATOS_DAS_MUSICAS) expect(lista).not.toContain(f.url);
    // §P-PREFETCH: sem cópia guardada, Range e tema/música sem `?h=` vão à rede sem gravar (comportamento em `tests/swSons.test.ts`).
    expect(sw).toContain(String.raw`if (range || (!versionado && /^\/sounds\/(tema|musica)-/.test(url.pathname))) return fetch(request);`);
  });

  it('a pausa entre voltas e o fade-in são positivos (volta com respiro, não loop seco); o combate descansa menos que o tema', () => {
    for (const m of MUSICAS) {
      expect(m.pausaEntreVoltasS, m.nome).toBeGreaterThan(0);
      expect(m.fadeInS, m.nome).toBeGreaterThan(0);
    }
    for (const m of Object.values(MUSICAS_DE_COMBATE)) expect(m.pausaEntreVoltasS, m.nome).toBeLessThan(TEMA_DO_JOGO.pausaEntreVoltasS);
  });
});

describe('S6 — 300 KB no total, zero no bundle inicial', () => {
  it('a soma dos bytes cabe no teto', () => {
    const total = TODOS.reduce((s, a) => s + a.bytes, 0);
    expect(total, `${total} bytes > ${TETO_S6_BYTES}`).toBeLessThanOrEqual(TETO_S6_BYTES);
  });

  it('nenhum asset está em PRECACHE_URLS do service worker', () => {
    const sw = readFileSync(join(raiz, 'public', 'sw.js'), 'utf8');
    const lista = sw.match(/PRECACHE_URLS\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? '';
    expect(lista.length, 'não achei PRECACHE_URLS').toBeGreaterThan(0);
    for (const a of TODOS) expect(lista, `${a.url} está pré-cacheado: viola "zero no bundle inicial"`).not.toContain(a.url);
  });

  it('nenhum módulo de src/ importa um .webm (asset entra pela rede, depois do gesto)', () => {
    const varrer = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(e =>
      e.isDirectory() ? varrer(join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(dir, e.name)] : []);
    const arquivos = varrer(join(raiz, 'src'));
    expect(arquivos.length).toBeGreaterThan(100);
    for (const f of arquivos) {
      const src = readFileSync(f, 'utf8');
      expect(/import\s[^;]*\.(webm|m4a)/.test(src), `${f} importa um .webm/.m4a`).toBe(false);
    }
  });
});

describe('footgun 9 — o manifesto não copia alvo de loudness', () => {
  it('sonsAssets.ts não contém número de LUFS nem dBTP', () => {
    const src = readFileSync(join(__dirname, 'sonsAssets.ts'), 'utf8');
    expect(/-\s?(16|19|22|25|28)(\.0)?\s*(LUFS|dB)/i.test(src)).toBe(false);
    expect(src).not.toMatch(/ALVO_LUFS_M|OFFSET_POR_SOM_DB/);
  });

  it.each(['tema.ts', 'streamMusica.ts', 'musicaDeCombate.ts'])('%s também não contém número de LUFS nem dBTP', (arq) => {
    const src = readFileSync(join(__dirname, arq), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(/-\s?(16|19|22|25|28)(\.0)?\s*(LUFS|dB)/i.test(src)).toBe(false);
  });
});

describe('recortarSilencio — o pré-rolo do MediaRecorder sai, o som fica', () => {
  function bufferFalso(dados: number[]) {
    const ctx = {
      createBuffer: (_c: number, n: number, sr: number) => {
        const canal = new Float32Array(n);
        return {
          numberOfChannels: 1, length: n, sampleRate: sr, duration: n / sr,
          getChannelData: () => canal,
          copyToChannel: (src: Float32Array) => canal.set(src),
        } as unknown as AudioBuffer;
      },
    } as unknown as BaseAudioContext;
    const d = new Float32Array(dados);
    const buf = {
      numberOfChannels: 1, length: d.length, sampleRate: 48000, duration: d.length / 48000,
      getChannelData: () => d,
    } as unknown as AudioBuffer;
    return { ctx, buf };
  }

  it('corta o silêncio da cabeça até o primeiro sample audível', () => {
    const { ctx, buf } = bufferFalso([0, 0, 0.0005, 0, 0.25, 0.5, 0]);
    const r = recortarSilencio(ctx, buf);
    expect(Array.from(r.getChannelData(0))).toEqual([0.25, 0.5, 0]);
  });

  it('sem pré-rolo devolve o mesmo buffer; tudo silêncio também (nunca devolve vazio)', () => {
    const a = bufferFalso([0.5, 0]);
    expect(recortarSilencio(a.ctx, a.buf)).toBe(a.buf);
    const b = bufferFalso([0, 0, 0]);
    expect(recortarSilencio(b.ctx, b.buf)).toBe(b.buf);
  });
});
