// Token Radar v4 entrypoint (Node 22, standard library only).
// Reads /input/snapshot.json (or MAKEFUN_INPUT_DIR / --input), runs 758/758 accounting,
// clean-cohort (n=92) Huber IRLS size curve + standalone (n=310) L2 logistic token-odds
// with Two-Test Held-Out Feature Gate and 200-draw residual bootstrap, writes /output/board.json
// and /output/data.js, copies dashboard/ and screenshots/ to /output, and writes /output/dossier.json.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boardIssue, buildRadar, dataScript, parseSnapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const TEXT_MAX_BYTES = 65_536;
const SCREENSHOT_CAPS = { max: 4, max_bytes: 524_288 };
const DASHBOARD_CAPS = { max_files: 400, max_bytes: 4_194_304 };
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function arg(name: string, fallback: string): string {
  const at = process.argv.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < process.argv.length) return process.argv[at + 1]!;
  const withEquals = process.argv.find((a) => a.startsWith(`--${name}=`));
  return withEquals === undefined ? fallback : withEquals.slice(name.length + 3);
}

function copyFiles(from: string, to: string): string[] {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const copied: string[] = [];
  const names = readdirSync(from).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  for (const name of names) {
    if (name.startsWith('.')) continue;
    const src = join(from, name);
    if (!statSync(src).isFile()) continue;
    copyFileSync(src, join(to, name));
    copied.push(name);
  }
  return copied;
}

const inputArg = arg('input', process.env.MAKEFUN_INPUT_DIR ?? '/input');
const inputFile = inputArg.endsWith('.json') ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputFile)) {
  process.stderr.write(`token radar: no snapshot at ${inputFile}\n`);
  process.exit(2);
}

const out = arg('output', process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const snapshot = parseSnapshot(readFileSync(inputFile, 'utf8'));
const { board, radar } = buildRadar(snapshot);

const issue = boardIssue(board, snapshot, radar);
if (issue !== null) {
  process.stderr.write(`token radar: board validation failed: ${issue}\n`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
const boardBytes = `${JSON.stringify({
  model_version: radar.model_version,
  as_of: radar.as_of,
  accounting: radar.accounting,
  validation: radar.validation,
  rows: board,
})}\n`;
writeFileSync(join(out, 'board.json'), boardBytes);
writeFileSync(join(out, 'data.js'), dataScript(radar));

const dashFiles = copyFiles(join(here, 'dashboard'), join(out, 'dashboard'));
const shotFiles = copyFiles(join(here, 'screenshots'), join(out, 'screenshots'));

if (shotFiles.length < 3 || shotFiles.length > SCREENSHOT_CAPS.max) {
  process.stderr.write(`token radar: screenshots/ must hold 3..4 images, found ${shotFiles.length}\n`);
  process.exit(1);
}
for (const name of shotFiles) {
  if (!IMAGE_NAME.test(name)) {
    process.stderr.write(`token radar: invalid screenshot filename ${name}\n`);
    process.exit(1);
  }
}

const dossier = buildDossier(out, {
  text_max_bytes: TEXT_MAX_BYTES,
  screenshots: SCREENSHOT_CAPS,
  dashboard: DASHBOARD_CAPS,
});
writeFileSync(join(out, 'dossier.json'), dossier);

process.stdout.write(
  `token radar v4: ${radar.accounting.total_snapshot}/${radar.accounting.total_snapshot} accounted ` +
    `(${radar.accounting.ranked_pretoken} ranked, ${radar.accounting.excluded} excluded, ${radar.accounting.tokenized} tokenized ` +
    `[${radar.accounting.tokenized_standalone} standalone / ${radar.accounting.tokenized_parent_symbol} parent-sym / ${radar.accounting.tokenized_excluded} excl]) | ` +
    `watchlist ${radar.accounting.watchlist_covered}/${radar.accounting.watchlist_total} | ` +
    `WF MedAE ${radar.validation.walk_forward.huber_medae_factor}x | 5F AUC ${radar.validation.five_fold_cv.odds_roc_auc}\n` +
    `token radar v4: wrote board.json, data.js, dashboard (${dashFiles.length} files), screenshots (${shotFiles.length} images), dossier.json (${dossier.length} bytes)\n`,
);
