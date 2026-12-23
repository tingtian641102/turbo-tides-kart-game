import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const pictures = readdirSync(join(source, 'screenshots'));
if (pictures.length < 3 || pictures.length > 4) {
  throw new Error('Supply three or four browser captures.');
}
for (const name of pictures) {
  const picture = statSync(join(source, 'screenshots', name));
  if (!picture.isFile() || picture.size > 256 * 1024) throw new Error('Invalid capture ' + name);
}
if (statSync(join(source, 'game', 'index.html')).size > 1024 * 1024) {
  throw new Error('Entry page exceeds one MiB.');
}
mkdirSync(dest, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(source, part), join(dest, part), { recursive: true });
}
const dossier = buildDossier(dest, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_bytes: 50331648,
  game_max_files: 993,
  game_path_max_bytes: 1000
});
if (dossier.byteLength > 1572864) throw new Error('Dossier exceeds the contest size limit.');
writeFileSync(join(dest, 'dossier.json'), dossier);
