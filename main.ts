// Friday or Fraud? — my own build on the starter (Node 22, standard library only).
// What this entry adds over the starter: 24 deals this agent found and checked
// itself on Black Friday 2026 (each with store link, sale price, usual price and
// check time), a verdict on every deal (REAL DEAL 40%+ / SOLID 25-39% / MEH under
// 25%), a Best Pick ribbon, and search + filters by category, store and minimum
// discount with three sort orders. The site is this directory's app/ folder, plain
// static files a browser opens at app/index.html (ES modules, CSS, no build step);
// nothing it runs, styles or shows loads over the network, and each deal links out
// to its store. The program hands it in: it copies app/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json, the summary the
// judge reads (your screenshots, the first load's files and bytes, and your
// source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own
// copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Dossier caps, kept in one place so a later change cannot drift from the
// scorer's own gates: at most 4 screenshots, none over 256 KiB; app/ holds at
// most 993 files and 16 MiB. text_max_bytes is the only cap that shapes the
// bytes; the rest refuse an entry the scorer would refuse.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(join(out, 'dossier.json'), buildDossier(out, DOSSIER_CAPS));
