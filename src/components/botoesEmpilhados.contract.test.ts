/**
 * D-87 (dono, 08/12/2026): par de botões de ação fica EMPILHADO, CTA em cima (`.sm2-acoes`, DESIGN-GUIDE §3.1).
 * Varre o AST de todo `.tsx` de `components/` e do `App.tsx`: contêiner em LINHA com 2+ botões como filhos
 * diretos só passa se estiver em `EXCECOES`, com o motivo. A contagem é exata: corrigiu um, baixe o número.
 * Limite: só enxerga contêiner com estilo inline ou classe do index.css/Tailwind; botões montados por `.map`
 * (segmentos, listas) ou escondidos dentro de componente próprio não entram.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..');
const css = readFileSync(join(SRC, 'index.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** classe → é uma linha? (regra simples `.classe {…}`; a última declaração vence) */
const classes = new Map<string, { flex?: boolean; column?: boolean; grid?: boolean }>();
for (const [, seletor, corpo] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  for (const s of seletor.split(',')) {
    const m = s.trim().match(/^\.((?:\\.|[\w-])+)$/);
    if (!m) continue;
    const c = classes.get(m[1]) ?? {};
    if (/display:\s*(inline-)?flex/.test(corpo)) c.flex = true;
    if (/flex-direction:\s*column/.test(corpo)) c.column = true;
    if (/grid-template-columns:\s*(repeat\(\s*[2-9]|[^;]*(fr|auto|px)\s+[^;]*(fr|auto|px))/.test(corpo)) c.grid = true;
    classes.set(m[1], c);
  }
}

function emLinha(el: ts.JsxOpeningElement): boolean {
  let flex = false, column = false, grid = false;
  for (const a of el.attributes.properties) {
    if (!ts.isJsxAttribute(a) || !a.initializer) continue;
    const nome = a.name.getText();
    const txt = a.initializer.getText();
    if (nome === 'className') {
      for (const k of txt.match(/[\w-]+/g) ?? []) {
        const c = classes.get(k);
        flex ||= !!c?.flex || k === 'flex'; column ||= !!c?.column || k === 'flex-col'; grid ||= !!c?.grid || /^grid-cols-[2-9]$/.test(k);
      }
    } else if (nome === 'style') {
      flex ||= /display:\s*'(inline-)?flex'/.test(txt);
      column ||= /flexDirection:\s*'column/.test(txt);
      grid ||= /gridTemplateColumns:\s*['`](repeat\(\s*[2-9]|[^'`]*(fr|auto|px)\s+[^'`]*(fr|auto|px))/.test(txt);
    }
  }
  return grid || (flex && !column);
}

/** Quantos botões este filho põe na linha (atravessa `&&`, ternário, parênteses e fragmento). */
function botoes(n: ts.Node): number {
  if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
    const tag = (ts.isJsxElement(n) ? n.openingElement : n).tagName.getText();
    return /button$|^Botao/i.test(tag) ? 1 : 0;
  }
  if (ts.isJsxFragment(n)) return n.children.reduce((s, c) => s + botoes(c), 0);
  if (ts.isJsxExpression(n) || ts.isParenthesizedExpression(n)) return n.expression ? botoes(n.expression) : 0;
  if (ts.isConditionalExpression(n)) return Math.max(botoes(n.whenTrue), botoes(n.whenFalse));
  if (ts.isBinaryExpression(n)) return botoes(n.right);
  return 0;
}

export function paresEmLinha(fonte: string): number[] {
  const sf = ts.createSourceFile('x.tsx', fonte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const linhas: number[] = [];
  const visita = (n: ts.Node) => {
    if (ts.isJsxElement(n) && emLinha(n.openingElement) && n.children.reduce((s, c) => s + botoes(c), 0) >= 2) {
      linhas.push(sf.getLineAndCharacterOfPosition(n.getStart()).line + 1);
    }
    ts.forEachChild(n, visita);
  };
  visita(sf);
  return linhas;
}

// Telas conferidas: todo `.tsx` de `components/` + `App.tsx` (varredura abaixo). Exceção = não é par principal/secundária.
const STEPPER = 'stepper −/+ (e "tudo")';
const SETAS = 'setas anterior/próximo';
const SEGMENTO = 'segmento de escolha (opções de mesmo peso)';
const LINHA = 'ações por linha de lista';
const ICONES = 'botões só de ícone';
const JOGO = 'controles dentro de minijogo';
const RESPOSTA = 'resposta binária de mesmo peso';
const EXCECOES: Record<string, [number, string]> = {
  'components/ChatActionCard.tsx': [1, 'três ações num cartão do chat (mantido na 1ª passada)'],
  'components/CompanionHUD.tsx': [4, 'palco do pet, bolha do cristal, HUD de status e dock de cuidado'],
  'components/CuidadoModal.tsx': [1, RESPOSTA],
  'components/DiaAtipicoModal.tsx': [1, RESPOSTA],
  'components/DinoGame.tsx': [1, JOGO],
  'components/DriveNavArrows.tsx': [1, SETAS],
  'components/DungeonPotionsModal.tsx': [1, STEPPER],
  'components/ElementosNovosModal.tsx': [1, SETAS],
  'components/ForgeCard.tsx': [1, 'três ações no diálogo da forja (mantido na 1ª passada)'],
  'components/GameTutorialFlow.tsx': [1, SEGMENTO],
  'components/IndicacaoCodigo.tsx': [1, ICONES],
  'components/LibraryPage.tsx': [1, LINHA],
  'components/MorningDream.tsx': [1, '"Equipar" ao lado de "Bom dia!" (decisão F2; confirmação do dono pendente)'],
  'components/OraclePage.tsx': [1, 'ferramenta de criação, sem entrada na navegação'],
  'components/StepsCard.tsx': [1, 'consentimento de passos, mesmo peso de propósito (DESIGN-GUIDE §3.1)'],
  'components/TalentTree.tsx': [1, STEPPER],
  'components/TournamentPage.tsx': [1, SEGMENTO],
  'components/ValorFeitoModal.tsx': [1, STEPPER],
  'components/WelcomeTour.tsx': [1, 'paginador Voltar/Próximo'],
  'components/guild/ClaProcurar.tsx': [1, LINHA],
  'components/guild/FeiraTrailPlay.tsx': [2, JOGO],
  'components/guild/GuildSheet.tsx': [1, ICONES],
  'components/guild/PracaVisor.tsx': [1, LINHA],
  'components/mente/MindTutorial.tsx': [1, 'paginador Pular/Próximo'],
  'components/mente/PicrossGame.tsx': [1, JOGO],
  'components/mente/RevisaoGame.tsx': [2, 'Editar/Apagar por linha e resposta Lembrei/Ainda não'],
  'components/mente/ZipGame.tsx': [1, JOGO],
  'components/mercado/EssenceBuySheet.tsx': [1, STEPPER],
  'components/mercado/MercadoSheets.tsx': [2, 'cartão de conquista: texto + ajuda, prêmio + texto (não é par de ação)'],
  'components/play/JourneyScreen.tsx': [1, ICONES],
  'components/play/MinigameModeGate.tsx': [1, SEGMENTO],
  'components/play/OficinaPrioridades.tsx': [1, 'Focus Workshop: linha da lista (checkbox + tarefa)'],
};

describe('D-87: nenhum par de botões lado a lado fora das exceções', () => {
  it('o detector pega o par em linha e solta o empilhado', () => {
    expect(paresEmLinha(`<div style={{ display: 'flex' }}><button/>{x && <PixelButton/>}</div>`)).toHaveLength(1);
    expect(paresEmLinha(`<div className="sm2-conta-two"><button/><button/></div>`)).toHaveLength(1);
    expect(paresEmLinha(`<div className="sm2-acoes"><button/><button/></div>`)).toHaveLength(0);
  });

  it('as telas batem com a lista de exceções', () => {
    const arquivos = (readdirSync(join(SRC, 'components'), { recursive: true }) as string[])
      .map(f => 'components/' + f.split(sep).join('/'))
      .filter(f => f.endsWith('.tsx') && !f.includes('.test.'))
      .concat('App.tsx');
    const achados: Record<string, number[]> = {};
    for (const f of arquivos) {
      const l = paresEmLinha(readFileSync(join(SRC, f), 'utf8'));
      if (l.length) achados[f] = l;
    }
    const contagem = Object.fromEntries(Object.entries(achados).map(([f, l]) => [f, l.length]));
    const esperado = Object.fromEntries(Object.entries(EXCECOES).map(([f, [n]]) => [f, n]));
    expect(contagem, JSON.stringify(achados)).toEqual(esperado);
  });
});
