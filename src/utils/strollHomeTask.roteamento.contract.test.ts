import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

/** A tarefa do Stroll na Home é derivada (não está em gameState.tasks): o App tem de desviar toggle, edição e "segurar" pelo prefixo `stroll:`. */
const app = readFileSync('src/App.tsx', 'utf8');

describe('roteamento da tarefa do Stroll no App', () => {
  it('toggle conclui o passeio antes de tocar em tasks', () => {
    expect(app).toMatch(/handleToggleTask[^]*?if \(isStrollTaskId\(taskId\)\) \{ concluirPasseio\(\); return; \}/);
  });
  it('editar e segurar ignoram o id derivado', () => {
    expect(app).toMatch(/if \(!isStrollTaskId\(r\.id\)\) setHoldDone\(r\)/);
    expect((app.match(/isStrollTaskId\(/g) ?? []).length).toBeGreaterThanOrEqual(3);
  });
});
