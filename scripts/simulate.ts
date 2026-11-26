/**
 * Balance simulator: plays the game headlessly with a purchase strategy and
 * reports time to each Milestone and Completion.
 *
 *   npm run simulate -- --strategy value --seeds 5 --works sonnet18,sonnet116
 *   npm run simulate -- --seed 3 --timeline --csv out/income.csv
 *
 * Options:
 *   --strategy cheapest|value   purchase strategy (default: cheapest)
 *   --seed N                    first seed (default: 1)
 *   --seeds N                   number of seeds; reports min/median/max (default: 1)
 *   --works a,b                 Works to play in order (default: sonnet18,sonnet116)
 *   --max-hours H               give up on a Work after H game hours (default: 48)
 *   --player-cps N              active play: the player types N correct characters/s
 *   --player-minutes M          ...for the first M minutes of each Work (default: all)
 *   --timeline                  print the purchase timeline of the first seed
 *   --csv FILE                  write income samples of the first seed as CSV
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { simulate, type SimResult } from '../src/engine/sim/simulate';
import { STRATEGIES } from '../src/engine/sim/strategies';
import type { WorkId } from '../src/engine/works';

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const next = process.argv[i + 1];
  return next && !next.startsWith('--') ? next : 'true';
}

if (process.argv.includes('--help')) {
  console.log(`Usage: npm run simulate -- [options]

  --strategy cheapest|value   purchase strategy (default: cheapest)
  --seed N                    first seed (default: 1)
  --seeds N                   number of seeds; reports min/median/max (default: 1)
  --works a,b                 Works to play in order (default: sonnet18,sonnet116)
  --max-hours H               give up on a Work after H game hours (default: 48)
  --player-cps N              active play: the player types N correct characters/s
  --player-minutes M          ...for the first M minutes of each Work (default: all)
  --timeline                  print the purchase timeline of the first seed
  --csv FILE                  write income samples of the first seed as CSV`);
  process.exit(0);
}

const strategy = STRATEGIES[arg('strategy', 'cheapest')!];
if (!strategy) throw new Error(`Unknown strategy; choose one of ${Object.keys(STRATEGIES).join(', ')}`);
const firstSeed = Number(arg('seed', '1'));
const seeds = Number(arg('seeds', '1'));
const works = arg('works', 'sonnet18,sonnet116')!.split(',') as WorkId[];
const maxSeconds = Number(arg('max-hours', '48')) * 3600;

const fmtTime = (s: number | null | undefined) => {
  if (s === null || s === undefined) return '—';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return h ? `${h}h${String(m).padStart(2, '0')}m` : `${m}m${String(sec).padStart(2, '0')}s`;
};

const started = performance.now();
const results: SimResult[] = [];
const playerCps = Number(arg('player-cps', '0'));
const playerSeconds = Number(arg('player-minutes', 'Infinity')) * 60;
for (let k = 0; k < seeds; k++) {
  results.push(simulate({ seed: firstSeed + k, strategy, maxSeconds, works, playerCps, playerSeconds }));
}
const elapsed = ((performance.now() - started) / 1000).toFixed(1);

console.log(`Strategy: ${strategy.name}${playerCps ? ` + player typing ${playerCps}/s` : ' (idle)'} · seeds ${firstSeed}..${firstSeed + seeds - 1} · simulated in ${elapsed}s\n`);

const stats = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return { min: s[0], median: s[Math.floor(s.length / 2)], max: s[s.length - 1] };
};

for (const [i, workId] of works.entries()) {
  const runs = results.map((r) => r.works[i]).filter(Boolean);
  if (!runs.length) continue;
  console.log(`== ${workId} (time since the run started) ==`);
  const rows: [string, (number | null)[]][] = [];
  const milestoneIds = [...new Set(runs.flatMap((w) => w.milestones.map((m) => `${Math.round(m.fraction * 100)}%`)))];
  for (const label of milestoneIds) {
    rows.push([label, runs.map((w) => w.milestones.find((m) => `${Math.round(m.fraction * 100)}%` === label)?.time ?? null)]);
  }
  rows.push(['Completion', runs.map((w) => w.completion)]);
  console.log('Event'.padEnd(12) + (seeds > 1 ? 'min'.padEnd(10) + 'median'.padEnd(10) + 'max'.padEnd(10) + 'reached' : 'time'));
  for (const [label, times] of rows) {
    const reached = times.filter((x): x is number => x !== null);
    if (seeds > 1 && reached.length) {
      const st = stats(reached);
      console.log(label.padEnd(12) + fmtTime(st.min).padEnd(10) + fmtTime(st.median).padEnd(10) + fmtTime(st.max).padEnd(10) + `${reached.length}/${times.length}`);
    } else {
      console.log(label.padEnd(12) + fmtTime(times[0]));
    }
  }
  const folios = runs.map((w) => w.folios).filter((f) => f > 0);
  if (folios.length) console.log(`Folios on Publish: ${folios.join(', ')}`);
  console.log();
}

const first = results[0];
console.log('Income of seed', first.seed, '(every 10 min):');
console.log('time'.padEnd(10) + 'work'.padEnd(11) + 'bananas/s'.padEnd(14) + 'record');
for (const s of first.income.filter((_, i) => i % 10 === 0)) {
  console.log(fmtTime(s.time).padEnd(10) + s.workId.padEnd(11) + s.perSecond.toExponential(2).padEnd(14) + `${(s.record * 100).toFixed(1)}%`);
}

if (arg('timeline')) {
  console.log('\nPurchase timeline of seed', first.seed);
  for (const p of first.purchases) console.log(fmtTime(p.time).padEnd(10) + p.workId.padEnd(11) + p.item.padEnd(22) + p.cost.toExponential(2));
}

const csv = arg('csv');
if (csv) {
  mkdirSync(dirname(csv), { recursive: true });
  writeFileSync(csv, 'time,work,bananas,perSecond,record\n' + first.income.map((s) => [s.time, s.workId, s.bananas, s.perSecond, s.record].join(',')).join('\n'));
  console.log(`\nWrote ${csv}`);
}
