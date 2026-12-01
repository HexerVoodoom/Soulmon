/**
 * REGRA DE MODAL DE NPC (01/12/2026, dono): quem usa `ModalSheet` para um NPC falar passa `npcArt` (NPC acima, painel em ~metade da tela,
 * conteúdo rolando dentro). `PENDENTES` só pode ENCOLHER.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const RAIZ = join(process.cwd(), 'src', 'components');
/** Modais de NPC ainda fora do padrão (arquivo → quantos). */
const PENDENTES: Record<string, number> = { 'VescaPotionOffer.tsx': 1, 'nav/GuildaMapPage.tsx': 1 };
const FALA_DE_NPC = /areaNpcVoice\(|lotNpcVoice\(|functionNpcVoice\(|data-guilda-npc/;

const arquivos = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? arquivos(join(dir, e.name)) : e.name.endsWith('.tsx') && !e.name.includes('.test.') ? [join(dir, e.name)] : []);

describe('modal de NPC', () => {
  it('todo ModalSheet de NPC passa npcArt (fora os pendentes listados)', () => {
    const fora: Record<string, number> = {};
    for (const f of arquivos(RAIZ)) {
      const s = readFileSync(f, 'utf8');
      if (!FALA_DE_NPC.test(s)) continue;
      // as props vêm antes do `footer={` ou do primeiro filho em linha nova
      const sem = s.split('<ModalSheet').slice(1).filter(t => !t.split(/\n\s*(?:footer=|<)/)[0].includes('npcArt=')).length;
      if (sem) fora[relative(RAIZ, f).split('\\').join('/')] = sem;
    }
    expect(fora).toEqual(PENDENTES);
  });
  it('com npcArt o painel fica em ~metade da tela', () => {
    expect(readFileSync(join(RAIZ, 'form', 'FormKit.tsx'), 'utf8')).toContain("npcArt ? { flexShrink: 0, maxHeight: '55dvh' }");
  });
});
