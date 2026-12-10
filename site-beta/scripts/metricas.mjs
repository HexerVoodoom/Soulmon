// Resumo do site (só leitura) do coletor site-analytics. Uso: npm run metricas [-- 7]
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REDES = ['youtube', 'youtu.be', 'instagram', 'tiktok', 'facebook'];

// Uma linha por aba (sid): a origem é a UTM da visita; sem UTM, o primeiro site externo. Assim o clique
// continua atribuído depois de trocar de idioma. Dia no fuso de Brasília.
export function consultas(dias) {
  const n = Math.min(Math.max(Math.trunc(Number(dias)) || 7, 1), 395);
  const rede = REDES.map((r) => `WHEN o LIKE '%${r}%' THEN '${r === 'youtu.be' ? 'youtube' : r}'`).join(' ');
  const base = `WITH s AS (
    SELECT sid, MIN(date(ts/1000,'unixepoch','-3 hours')) dia, MAX(vid) vid, SUM(type='pageview') pv,
      COALESCE(MAX(utm_source), MAX(CASE WHEN ref_host <> 'soulmon.pages.dev' THEN ref_host END)) o,
      SUM(type='click' AND target LIKE 'play.google.com/store/%') loja,
      SUM(type='click' AND (target LIKE 'play.google.com/apps/testing/%' OR target LIKE 'groups.google.com/%')) teste
    FROM events WHERE site='soulmon' AND COALESCE(utm_campaign,'') <> 'sa-e2e' AND ts >= (strftime('%s','now','-${n} days'))*1000
    GROUP BY sid)`;
  const cols = 'COUNT(DISTINCT vid) pessoas, COUNT(*) visitas, SUM(pv) paginas, SUM(loja) cliques_play, SUM(teste) cliques_teste';
  return {
    'Por dia': `${base} SELECT dia, ${cols} FROM s GROUP BY dia ORDER BY dia`,
    'Por origem': `${base} SELECT CASE WHEN o IS NULL THEN 'direto ou sem origem' WHEN o='ig' THEN 'instagram' ${rede} ELSE o END origem, ${cols} FROM s GROUP BY 1 ORDER BY visitas DESC`,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bin = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
  for (const [titulo, sql] of Object.entries(consultas(process.argv[2]))) {
    const out = execFileSync(process.execPath, [bin, 'd1', 'execute', 'site_analytics', '--remote', '--json', '--command', sql.replace(/\s+/g, ' ')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
    console.log('\n' + titulo);
    console.table(JSON.parse(out)[0].results);
  }
  console.log('Instalacoes: Play Console > Soulmon > Estatisticas (a pagina publica so mostra faixa).');
}
