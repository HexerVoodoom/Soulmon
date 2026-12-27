/** Tarefa B (§2.37) — o GRAFO e o DESENHO da árvore de talentos. */
import { describe, it, expect } from 'vitest';
import {
  TALENT_TREE, TALENT_BY_ID, TALENT_POINTS_MAX, prereqsMet, missingPrereqs, isValidPicks, sanitizeTalentPicks,
  canTakeBack, applyRespecOne, pickTalent,
} from './talents';
import { LAYOUT_NODES, LAYOUT_EDGES, BOARD, NODE_SIZE, neighborIn, pointOf } from './talentLayout';

const refs = (n: (typeof TALENT_TREE)[number]) => [...(n.requires ?? []), ...(n.requiresAny ?? [])];

describe('o grafo', () => {
  it('só exige nós que existem, com grau possível, e nunca a si mesmo', () => {
    for (const n of TALENT_TREE) for (const r of refs(n)) {
      const d = TALENT_BY_ID.get(r.id)!;
      expect(d, `${n.id}→${r.id}`).toBeDefined();
      expect(r.rank).toBeGreaterThanOrEqual(1);
      expect(r.rank).toBeLessThanOrEqual(d.maxRank);
      expect(r.id).not.toBe(n.id);
      expect(d.path).toBe(n.path);
    }
  });
  it('não tem ciclo (ordem topológica existe)', () => {
    const done = new Set<string>();
    let rest = [...TALENT_TREE];
    while (rest.length) {
      const ok = rest.filter((n) => refs(n).every((r) => done.has(r.id)));
      expect(ok.length, 'ciclo').toBeGreaterThan(0);
      ok.forEach((n) => done.add(n.id));
      rest = rest.filter((n) => !done.has(n.id));
    }
  });
  it('a árvore fecha com EXATAMENTE os pontos do Vínculo máximo, 16 por ramo, comprando em alguma ordem', () => {
    const tudo = TALENT_TREE.flatMap((n) => Array<string>(n.maxRank).fill(n.id));
    expect(tudo).toHaveLength(TALENT_POINTS_MAX);
    for (const p of ['combate', 'tarefas', 'sorte']) expect(TALENT_TREE.filter((n) => n.path === p).reduce((s, n) => s + n.maxRank, 0), p).toBe(16);
    expect(isValidPicks(tudo, TALENT_POINTS_MAX)).toBe(true);
    expect(isValidPicks(tudo, TALENT_POINTS_MAX - 1)).toBe(false);
  });
  it('pré-requisito de UM nó e de DOIS nós: só abre com os dois; ANY abre com qualquer um', () => {
    const xpDia = TALENT_BY_ID.get('tar-dia')!; // um
    expect(prereqsMet(xpDia, new Map())).toBe(false);
    expect(prereqsMet(xpDia, new Map([['tar-honra', 1]]))).toBe(true);
    const escudo = TALENT_BY_ID.get('com-escudo')!; // dois
    expect(prereqsMet(escudo, new Map([['com-cura', 1]]))).toBe(false);
    expect(prereqsMet(escudo, new Map([['com-cura', 1], ['com-resist', 1]]))).toBe(true);
    expect(missingPrereqs(escudo, new Map([['com-cura', 1]])).all.map((r) => r.id)).toEqual(['com-resist']);
    const resist = TALENT_BY_ID.get('com-resist')!; // um OU outro
    expect(prereqsMet(resist, new Map([['com-defesa', 1], ['com-veloc', 1]]))).toBe(false);
    expect(prereqsMet(resist, new Map([['com-veloc', 2]]))).toBe(true);
    expect(prereqsMet(resist, new Map([['com-defesa', 2]]))).toBe(true);
    expect(missingPrereqs(resist, new Map()).any).toHaveLength(2);
  });
  it('comprar fora de ordem é recusado; vetor com nó sem pré-requisito é inválido', () => {
    expect(pickTalent([], 'com-defesa', 20)).toEqual([]);
    expect(isValidPicks(['com-defesa'], 20)).toBe(false);
    expect(isValidPicks(['com-defesa', 'com-ataque'], 20)).toBe(true); // a ORDEM do vetor não importa: dá para comprar em alguma
  });
  it('vetor que só viola pré-requisito: poda o que viola, mantém o que compra', () => {
    const s = sanitizeTalentPicks(['com-escudo', 'com-defesa', 'com-ataque', 'sor-teto'], 10);
    expect(s).toEqual(['com-ataque', 'com-defesa']);
    expect(sanitizeTalentPicks(['com-ataque', 'lixo'], 10)).toEqual([]); // malformado descarta tudo
  });
  it('tirar o grau de que outro nó depende é recusado (needed) e não cobra', () => {
    const picks = ['com-ataque', 'com-defesa', 'com-defesa', 'com-resist'];
    expect(canTakeBack(picks, 'com-defesa')).toBe(false);
    expect(applyRespecOne({ talentPicks: picks, gamePoints: 999 }, 'com-defesa')).toMatchObject({ ok: false, reason: 'needed' });
    expect(canTakeBack(picks, 'com-resist')).toBe(true);
  });
});

describe('o desenho', () => {
  it('todo nó tem posição dentro do tabuleiro, sem sobreposição', () => {
    expect(LAYOUT_NODES).toHaveLength(TALENT_TREE.length);
    for (const n of LAYOUT_NODES) {
      expect(n.x).toBeGreaterThan(NODE_SIZE / 2); expect(n.x).toBeLessThan(BOARD.width - NODE_SIZE / 2);
      expect(n.y).toBeGreaterThan(NODE_SIZE / 2); expect(n.y).toBeLessThan(BOARD.height - NODE_SIZE / 2);
    }
    for (const a of LAYOUT_NODES) for (const b of LAYOUT_NODES) if (a.id < b.id) {
      expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id}/${b.id}`).toBeGreaterThan(NODE_SIZE + 8);
    }
  });
  it('as ligações saem do grafo: cada nó tem ao menos uma, e os pontos de partida ligam ao hub', () => {
    for (const n of TALENT_TREE) expect(LAYOUT_EDGES.some((e) => e.to === n.id), n.id).toBe(true);
    expect(LAYOUT_EDGES.filter((e) => e.from === 'hub').map((e) => e.to).sort()).toEqual(['com-ataque', 'sor-desconto', 'tar-xp']);
  });
  it('nenhuma ligação passa por cima de outro nó', () => {
    for (const e of LAYOUT_EDGES) for (const n of LAYOUT_NODES) {
      if (n.id === e.from || n.id === e.to) continue;
      const a = pointOf(e.from), b = pointOf(e.to);
      const t = Math.max(0, Math.min(1, ((n.x - a.x) * (b.x - a.x) + (n.y - a.y) * (b.y - a.y)) / Math.hypot(b.x - a.x, b.y - a.y) ** 2));
      expect(Math.hypot(n.x - a.x - t * (b.x - a.x), n.y - a.y - t * (b.y - a.y)), `${e.from}>${e.to} sobre ${n.id}`).toBeGreaterThan(NODE_SIZE / 2 + 4);
    }
  });
  it('setas: sempre achar um vizinho a partir de qualquer nó, em alguma direção', () => {
    for (const n of LAYOUT_NODES) expect((['left', 'right', 'up', 'down'] as const).some((d) => neighborIn(n.id, d) !== null), n.id).toBe(true);
  });
});
