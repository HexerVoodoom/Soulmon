import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { welcomeBackLines } from './welcomeBack';

// Revisão da voz com o dono (08/12/2026): o Soulmon não cobra, não elogia a pessoa
// (L1/L12), não sente pela ausência (L11) e não chama a pessoa de "parceiro".
const fontes = ['src/utils/i18n.ts', 'src/components/ChatBox.tsx', 'src/utils/petNeeds.ts',
  'src/hooks/useCareSystem.ts', 'src/components/DailyReportModal.tsx', 'src/utils/welcomeBack.ts'];
const codigo = (p: string) => readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('voz do Soulmon', () => {
  it.each(fontes)('%s sem frase vetada', (p) => {
    expect(codigo(p)).not.toMatch(
      /Complete tasks to keep me|Complete tarefas para me|Você está incrível|doing amazing|acredito em você|believe in you|Você é o melhor|You're the best|parceiro!|partner!|Senti sua falta|I missed you|Que saudade|Dê um banho para limpar|To com uma fominha|se voce quiser/,
    );
  });
  it('reencontro sem saudade', () => {
    expect(JSON.stringify([0, 1, 2, 3].map((b) => welcomeBackLines(b as 0)))).not.toMatch(/falta|saudade|missed/i);
  });
});
