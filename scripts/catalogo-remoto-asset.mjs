#!/usr/bin/env node
// Copia uma arte para public/catalogo-remoto/ com o hash no nome (<nome>.<sha8>.<ext>) e imprime o nome para o manifest.json (D-48).
// Uso: node scripts/catalogo-remoto-asset.mjs <arte.webp|png> [nome]   (nome: [a-z0-9_-], padrão = o do arquivo)
// Depois: editar public/catalogo-remoto/manifest.json (subir "version"), `npx vitest run src/utils/catalogoRemoto.test.ts` e `npm run build`.
import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const [arte, nomeArg] = process.argv.slice(2);
if (!arte) { console.error('uso: node scripts/catalogo-remoto-asset.mjs <arte.webp|png> [nome]'); process.exit(1); }
const ext = extname(arte).toLowerCase();
const nome = (nomeArg ?? basename(arte, extname(arte))).toLowerCase();
if (!['.webp', '.png'].includes(ext) || !/^[a-z0-9][a-z0-9_-]{0,47}$/.test(nome)) { console.error('so .webp/.png e nome [a-z0-9_-] ate 48'); process.exit(1); }
if (statSync(arte).size > 512 * 1024) { console.error('arte acima de 512 KB: comprimir antes'); process.exit(1); }
const sha8 = createHash('sha256').update(readFileSync(arte)).digest('hex').slice(0, 8);
const saida = `${nome}.${sha8}${ext}`;
copyFileSync(resolve(arte), join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'catalogo-remoto', saida));
console.log(saida);
