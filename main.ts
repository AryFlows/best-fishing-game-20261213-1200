// Stillwater Ledger — hand-in program.
// Copies game/ and screenshots/ to the output directory and writes the
// dossier the judge reads, using the kit's own buildDossier unchanged.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The output directory may be a mounted volume in the grader: never remove
// the directory itself (that throws EBUSY on a mount point). Create it if
// needed, then clear only its contents, child by child.
mkdirSync(outDir, { recursive: true });
for (const child of readdirSync(outDir)) {
  rmSync(join(outDir, child), { recursive: true, force: true });
}

for (const part of ['game', 'screenshots']) {
  const from = join(repoRoot, part);
  if (!existsSync(from)) throw new Error(`missing ${part}/ in repository`);
  cpSync(from, join(outDir, part), { recursive: true });
}

// Caps from the competition rules: 160 KiB of source text in the dossier,
// at most 4 screenshots of 256 KiB, game/ within 993 entries and 48 MiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Report what was handed in, so a local run proves the output at a glance.
const countFiles = (dir) => readdirSync(dir, { recursive: true })
  .filter((entry) => !String(entry).endsWith('/')).length;
console.log(
  `Stillwater Ledger handed in: game/ (${countFiles(join(outDir, 'game'))} entries), ` +
  `screenshots/ (${countFiles(join(outDir, 'screenshots'))} images), ` +
  `dossier.json (${dossier.length} bytes)`,
);
