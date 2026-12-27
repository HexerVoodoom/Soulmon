// Regrava src/utils/fundoHorarioCores.ts: a baseColor (média dos 32 px de baixo, como em instalar-cosmeticos.mjs) de cada arte de
// src/assets/backgrounds/horario/. Rodar ao pôr ou trocar uma arte: node scripts/gen-fundo-horario-cores.mjs (idempotente).
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = new URL('../', import.meta.url);
const PASTA = new URL('src/assets/backgrounds/horario/', RAIZ);
const linhas = [];
for (const f of readdirSync(PASTA).filter(n => /\.(png|webp)$/.test(n)).sort()) {
  const arq = fileURLToPath(new URL(f, PASTA));
  const { width, height } = await sharp(arq).metadata();
  // `stats()` ignora o `extract()` da mesma cadeia: a faixa passa por buffer antes de medir.
  const faixa = await sharp(arq).removeAlpha().extract({ left: 0, top: height - 32, width, height: 32 }).png().toBuffer();
  const { channels } = await sharp(faixa).stats();
  linhas.push(`  '${f.replace(/\.\w+$/, '')}': '#${channels.slice(0, 3).map(c => Math.round(c.mean).toString(16).padStart(2, '0')).join('')}',`);
}
writeFileSync(new URL('src/utils/fundoHorarioCores.ts', RAIZ),
  `// GERADO por \`node scripts/gen-fundo-horario-cores.mjs\` — não editar. baseColor (média dos 32 px de baixo) de cada arte do outro horário.\nexport const FUNDO_HORARIO_CORES: Readonly<Record<string, string>> = {\n${linhas.join('\n')}\n};\n`);
console.log(linhas.length, 'cores');
