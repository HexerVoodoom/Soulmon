import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

/** D-133: o To Do não mostra horário. A linha de tarefa reusa o layout da linha de compromisso: tem de esconder `widget_home_time` explicitamente. */
describe('widget To Do: sem horário por padrão', () => {
  const src = readFileSync('android/app/src/main/java/com/soulmon/widget/WidgetHomeTasksService.kt', 'utf8');
  const taskView = src.slice(src.indexOf('private fun taskView'), src.indexOf('private fun apptView'));

  it('taskView esconde o horário (não herda o da Agenda)', () => {
    expect(taskView).toMatch(/setViewVisibility\(R\.id\.widget_home_time,\s*android\.view\.View\.GONE\)/);
  });
  it('só o compromisso da Agenda mostra horário', () => {
    expect(src.slice(src.indexOf('private fun apptView'))).toMatch(/setViewVisibility\(R\.id\.widget_home_time,\s*android\.view\.View\.VISIBLE\)/);
  });
});
