// main.ts — hands Aurel Reach in (Node 22, standard library only).
// Copies this directory's game/ and screenshots/ to /output and writes
// /output/dossier.json with the vendored make.fun library, which is what the
// gate and the judge read. Runs twice in the grader; both runs must write
// the same bytes, so there is no timestamp, no randomness and no network
// anywhere in this program.
//
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps, from the kit's RULES.txt: dossier text at most
// 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most 993 files
// and 48 MiB in all, every path under game/ at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; the message names the path and
  // the cap it broke. A local run (above) is where you read it before you
  // submit — the grader keeps a run's output from you.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
