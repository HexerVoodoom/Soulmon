// Códigos de criador (D-102). Precisa de SEASON_ADMIN_KEY no ambiente.
//   node scripts/codigos-criador.mjs criar <planilha.md|.csv>   cria todo SOULMON-<CANAL> achado (nome = 1ª coluna da tabela)
//   node scripts/codigos-criador.mjs relatorio                  usos por código
// SOULMON_API muda o alvo (padrão: produção).
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const API = process.env.SOULMON_API ?? 'https://soulmon.pages.dev';
const adminKey = process.env.SEASON_ADMIN_KEY;
const [cmd, arquivo] = process.argv.slice(2);

/** Uma linha por código; a linha de exemplo ("ex.:") fica de fora. */
export function codigosDaPlanilha(texto) {
  const vistos = new Map();
  for (const linha of texto.split(/\r?\n/)) {
    if (/\bex\.:/i.test(linha)) continue;
    for (const [codigo] of linha.matchAll(/SOULMON-[A-Z0-9]+/gi)) {
      const nome = linha.trim().startsWith('|') ? linha.split('|')[1].trim() : linha.split(/[,;\t]/)[0].trim();
      if (!vistos.has(codigo.toUpperCase())) vistos.set(codigo.toUpperCase(), { codigo: codigo.toUpperCase(), nome });
    }
  }
  return [...vistos.values()];
}

async function chamar(action, extra = {}) {
  const r = await fetch(`${API}/api/community?action=${action}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ adminKey, ...extra }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${action}: HTTP ${r.status} ${j.error ?? ''}`);
  return j;
}

async function main() {
  if (!adminKey) throw new Error('falta SEASON_ADMIN_KEY');
  if (cmd === 'criar' && arquivo) {
    const lista = codigosDaPlanilha(readFileSync(arquivo, 'utf8'));
    for (let i = 0; i < lista.length; i += 200) {
      const r = await chamar('criadorCriar', { codigos: lista.slice(i, i + 200) });
      console.log(`criados: ${r.criados.join(', ') || '-'}\njá existiam: ${r.existentes.join(', ') || '-'}\ninválidos: ${r.invalidos.join(', ') || '-'}`);
    }
  } else if (cmd === 'relatorio') {
    const { codigos } = await chamar('criadorRelatorio');
    console.table(codigos.sort((a, b) => b.usos - a.usos));
  } else {
    console.error('uso: node scripts/codigos-criador.mjs criar <planilha> | relatorio');
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error(e.message); process.exitCode = 1; });
}
