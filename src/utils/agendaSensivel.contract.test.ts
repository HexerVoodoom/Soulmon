/**
 * A AGENDA DO DIA É DADO SENSÍVEL (06/12/2026, `docs/discovery/planejar-dia/05-seguranca.md`), no mesmo padrão do Caderno.
 *
 * Mora em `GameState.agenda` (save do titular) e NUNCA entra em payload de IA/chat, telemetria, métricas, perfil público ou
 * guilda. Este contrato varre por NOME os arquivos que montam esses payloads: nenhum pode citar a agenda do dia.
 * Quem precisar de um caminho novo muda esta lista de propósito, com decisão do dono.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const ler = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');

const PROIBIDOS = [
  'src/utils/aiClient.ts', 'src/components/ChatBox.tsx', 'src/components/CompanionHUD.tsx',
  'src/components/OraclePage.tsx', 'src/utils/oracle.ts', 'src/utils/personality.ts',
  'src/utils/soulProfile/pipeline.ts', 'src/utils/spriteGen.ts', 'src/utils/spriteLibrary.ts',
  'src/utils/telemetry.ts', 'src/utils/chatSafety.ts', 'src/utils/chatKeywords.ts',
  'functions/api/chat.js', 'functions/api/metrics.js', 'functions/api/generate-sprite.js',
  'functions/api/suggest-tasks.js', 'functions/api/transcribe.js', 'functions/api/_redact.js',
  'functions/api/_aiGuard.js', 'functions/api/_profile.js', 'functions/api/community.js',
  'functions/api/guild.js', 'functions/api/_coop.js', 'functions/api/_bond.js',
];

describe('Agenda do dia: nunca em payload de IA, telemetria ou dado público', () => {
  it('AUTOVERIFICAÇÃO: os arquivos varridos existem', () => {
    expect(PROIBIDOS.filter(f => !existsSync(join(ROOT, f)))).toEqual([]);
  });
  it.each(PROIBIDOS)('%s não cita a agenda do dia', (f) => {
    expect(ler(f)).not.toMatch(/agendaSave|AgendaItem|AgendaState|normalizeAgenda|_agenda\.js|state\.agenda\b|gameState\.agenda\b|agendaSeeded/);
  });
  it('o servidor do save higieniza a agenda', () => {
    expect(ler('functions/api/save.js')).toMatch(/normalizeAgenda\(state\.agenda\)/);
  });
});
