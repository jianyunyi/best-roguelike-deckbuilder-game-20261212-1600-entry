// Deterministic make.fun package builder; only Node's standard library is needed.
import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function publishTree(source: string, target: string) {
  mkdirSync(target, { recursive: true });
  for (const item of readdirSync(source, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) {
    const from = join(source, item.name);
    const to = join(target, item.name);
    if (item.isDirectory()) publishTree(from, to);
    else if (item.isFile()) writeFileSync(to, readFileSync(from));
    else throw new DossierError(`Unsupported package entry: ${from}`);
  }
}

try {
  if (destination === root) throw new DossierError('Output directory must differ from the entry source.');
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    rmSync(join(destination, folder), { recursive: true, force: true });
    publishTree(join(root, folder), join(destination, folder));
  }
  writeFileSync(join(destination, 'dossier.json'), buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }));
  console.log('TIDEBINDER packaged successfully.');
} catch (error) {
  if (error instanceof DossierError) console.error(`DossierError: ${error.message}`);
  else console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
