#!/usr/bin/env node
// The "checks passed" summary of a pull request's run ([TESTS-REQUIRED-ON-MAIN], found by Astra 8 Nov 26; built by
// chat 19). GitHub's one ruleset on main requires only the secrets scan, so a pull request whose tests failed or timed
// out could still be merged there. One job that GitHub can REQUIRE closes that: it runs on every pull request, passes a
// notes-only one, and otherwise passes only when a whole gate run passed.
//
// Why the notes-only skip moved out of the workflow's trigger for pull requests: a workflow skipped by `paths-ignore`
// never starts, so its jobs report nothing, and a REQUIRED job that reports nothing leaves every notes-only pull request
// waiting for ever. So on a pull request the workflow always starts; its first job ("what changed") runs this script's
// `changes` mode, and the gate jobs run only when it says code changed. A push to main is filtered by the trigger itself: a
// `paths:` list since 7 Dec 26 — everything, `!` the notes, the register of rules held by tests put back last (EXCEPT).
//
//   node checks-passed.mjs changes   < file list   → writes code=true|false to $GITHUB_OUTPUT; exit 1 when the change
//                                                     touches docs-guard.yml and leaves it no check that runs and counts
//   node checks-passed.mjs verdict                 → reads NEEDS (the run's `needs` as JSON) and EVENT; exit 0 or 1
// Tests: node --test raptor-port/scripts/ci/checks-passed.test.mjs (the Docs guard runs them on every pull request)
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

/** The files a change of only notes may touch — the SAME list as deploy.yml's push `paths:` `!` lines (a test compares them; EXCEPT below follows them). */
export const NOTES_ONLY = [
  '**.md',
  '.claude/**',
  '.impeccable/**',
  'raptor-port/scripts/docsize*.mjs',
  'raptor-port/scripts/backlog-archive.mjs',
  'raptor-port/scripts/records-merge*',
  '.github/workflows/docs-guard.yml',
];
/** Files under a note's pattern that are NOT notes ([HELD-BY-RUNNERS], his D3392): the register of rules held by
 *  tests names the tests the runner guard must see pass, so a change to it alone still runs every test and the guard
 *  (the plan's F-H2). The push trigger lists them last, after its `!` lines (a test compares the two). */
export const EXCEPT = ['raptor-port/docs/held-by-tests.md'];
/** GitHub's pattern rules: `**` crosses folders, `*` does not. */
const toRe = (g) => new RegExp('^' + g.split(/(\*\*|\*)/).map((p) => (p === '**' ? '.*' : p === '*' ? '[^/]*' : p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('') + '$');
const PATTERNS = NOTES_ONLY.map(toRe);

/** True when every file is a note; an empty list (nothing could be read) is never notes-only — the gates run. */
export function notesOnly(files) {
  const list = files.map((f) => f.trim()).filter(Boolean);
  return list.length > 0 && list.every((f) => !EXCEPT.includes(f) && PATTERNS.some((re) => re.test(f)));
}

/* 'held-by-runners' ([HELD-BY-RUNNERS], his D3392): the guard that reads which named tests ran and passed. In SPLIT too,
   so a guard GitHub skipped (its condition wrong, a leg it needs skipped) is never taken as a pass (the plan's F-H1). */
const GATES = ['pc', 'build', 'unit', 'geometry', 'held-by-runners', 'tracker', 'code-check'];
const SPLIT = ['build', 'unit', 'geometry', 'held-by-runners', 'tracker'];

/** { ok, why } for a run's `needs`. A job skipped by its condition reports success to GitHub, so a skipped gate is
 *  never taken as a pass: a code change passes only when the PC's whole run, or every split job, passed. */
export function verdict(needs, event) {
  const n = needs && typeof needs === 'object' ? needs : {};
  const r = (k) => (n[k] && n[k].result) || 'missing';
  if (r('changes') !== 'success') return { ok: false, why: `the first job, which decides what changed, ended "${r('changes')}"` };
  const bad = GATES.filter((k) => ['failure', 'cancelled'].includes(r(k)));
  if (bad.length) return { ok: false, why: `${bad.map((k) => `${k} ${r(k)}`).join(', ')}` };
  // only a plain "false" is notes only: a first job that passed without writing its answer (its step id or output
  // renamed) would otherwise skip every gate and pass (the Opus read, 8 Nov 26)
  const code = String(n.changes.outputs && n.changes.outputs.code);
  if (code === 'false') return { ok: true, why: 'notes only — the gates skip a change of only notes' };
  if (code !== 'true') return { ok: false, why: `the first job gave no answer on what changed (code "${code}")` };
  if (r('pc') !== 'success' && !SPLIT.every((k) => r(k) === 'success')) {
    return { ok: false, why: `no whole gate run passed (pc ${r('pc')}; ${SPLIT.map((k) => `${k} ${r(k)}`).join(', ')})` };
  }
  if (event === 'pull_request' && r('code-check') !== 'success') return { ok: false, why: `code-check ${r('code-check')}` };
  return { ok: true, why: 'every gate passed' };
}

/* WHAT THE OTHER REQUIRED CHECK RESTS ON (D4270, [DOCS-GUARD-LEFTOVERS] 4). GitHub lets nothing into main until a check
   called "docs-guard" passes. A skipped check counts as passed, and one that never starts or never ends keeps every pull
   request waiting. It is read HERE, in the first job of "checks passed", because a change that skips docs-guard skips
   every test docs-guard runs. The lists say what MAY stand, so a line nobody thought of is refused, not passed. */
export const GUARD = '.github/workflows/docs-guard.yml';
const TOP = /^(name|on|permissions|concurrency|jobs):/;
/* Every pull request into main, with no paths filter: a code-only one can delete a ruling's home, and a check that never
   starts leaves it waiting. Every push to main, so what landed is checked. By hand, for a commit already on main. */
const ON = ['  pull_request:', '    branches: [main]', '  push:', '    branches: [main]', '  workflow_dispatch:'];
const GROUP = [
  '  group: docs-guard-${{ github.event_name }}-${{ github.event.pull_request.number || github.ref }}',
  '  cancel-in-progress: true',
];
const JOB = /^ {4}(runs-on: ubuntu-latest|timeout-minutes: \d+|steps:)$/;
const STEP = /^(name|uses|with|id|env|run):/;
const GATE = '  node raptor-port/scripts/docsize.mjs';
const WHY = {
  name: 'the job has a name of its own: GitHub would report that name, not docs-guard',
  strategy: 'the job has a matrix: GitHub would add each part of it to the name',
  if: 'the job has an if: a skipped job counts as passed',
  needs: 'the job needs another: when that one fails this one is skipped, and counts as passed',
  'continue-on-error': 'the job passes even when one of its steps fails',
  'runs-on': 'the job runs on another machine: on one that is not there it waits for ever',
};
/** The lines under `key`, or null when it does not stand there exactly so. */
function under(lines, key) {
  const at = lines.indexOf(key);
  if (at < 0) return null;
  const pad = ' '.repeat(key.search(/\S/) + 2);
  const end = lines.findIndex((l, i) => i > at && !l.startsWith(pad));
  return lines.slice(at + 1, end < 0 ? undefined : end);
}
/** Why docs-guard.yml, as this text has it, may not be a check that always runs and counts. Empty: it is one. */
export function requiredCheck(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.trimStart().startsWith('#'));
  const same = (key, want) => (under(lines, key) || []).join('\n') === want.join('\n');
  const wrong = lines.filter((l) => !l.startsWith(' ') && !TOP.test(l)).map((l) => `the workflow has a line not known to be safe for a required check: ${l}`);
  if (!same('on:', ON)) wrong.push('the on: list has changed: it is every pull request into main, with no paths filter, every push to main, and by hand');
  if (!same('concurrency:', GROUP)) wrong.push('the concurrency group has changed: two pull requests in one group cancel each other, and a cancelled check never passes');
  const jobs = under(lines, 'jobs:') || [];
  const job = under(jobs, '  docs-guard:');
  if (!job) return [...wrong, 'no job is called docs-guard: every pull request would wait for a check that never comes'];
  for (const l of jobs.filter((x) => /^ {2}\S/.test(x) && x !== '  docs-guard:')) wrong.push(`the workflow has a second job, which could report under the same name: ${l.trim()}`);
  for (const l of job.filter((x) => /^ {4}\S/.test(x) && !JOB.test(x))) {
    const key = /^ {4}["']?([\w-]+)["']?\s*:/.exec(l)?.[1];
    wrong.push(WHY[key] ?? `the job has a line not known to be safe for a required check: ${l.trim()}`);
  }
  for (const need of ['runs-on: ubuntu-latest', 'steps:']) if (!job.includes('    ' + need)) wrong.push(`the job has no ${need}`);
  // The steps up to the document check itself: one skipped, or allowed to fail, leaves the job green with nothing checked.
  const steps = [];
  for (const l of under(job, '    steps:') || []) {
    if (l.startsWith('      - ')) steps.push([l.slice(8)]);
    else if (steps.length) steps.at(-1).push(l.slice(8));
  }
  const gate = steps.findIndex((step) => step.includes(GATE));
  if (gate < 0) wrong.push('no step runs the document check (node raptor-port/scripts/docsize.mjs)');
  for (const step of steps.slice(0, gate + 1)) {
    for (const l of step) if (/^\S/.test(l) && !STEP.test(l)) wrong.push(`the step "${step[0]}" has ${l.trim()}: a step skipped, or allowed to fail, leaves the check green`);
  }
  return wrong;
}
/** docs-guard.yml as this change leaves it: from the folder where the job laid it down, else from git, which fetches that
 *  one file. '' when it is gone; null when it could not be read, which is never taken as right. */
function readGuard() {
  if (existsSync(GUARD)) return readFileSync(GUARD, 'utf8');
  const git = (...a) => spawnSync('git', a, { encoding: 'utf8', timeout: 120_000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  const tree = git('ls-tree', 'HEAD', '--', GUARD);
  if (tree.status !== 0) return null;
  if (!tree.stdout.trim()) return '';
  const file = git('cat-file', 'blob', `HEAD:${GUARD}`);
  return file.status === 0 ? file.stdout : null;
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  const mode = process.argv[2];
  if (mode === 'changes') {
    const files = readFileSync(0, 'utf8').split('\n');
    if (files.some((f) => f.trim() === GUARD)) {
      const text = readGuard();
      const wrong = text === null ? [`${GUARD} is changed here and could not be read, so nothing shows it still runs`] : requiredCheck(text);
      for (const why of wrong) console.error(`docs-guard is a check GitHub requires (D4270) — ${why}`);
      if (wrong.length) process.exit(1);
      console.log(`${GUARD} is changed here and is still a check that runs on every pull request`);
    }
    const code = !notesOnly(files);
    console.log(code ? `code changed: the gates run (${files.filter(Boolean).length} files)` : 'notes only: the gates skip this change');
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `code=${code}\n`);
  } else if (mode === 'verdict') {
    let needs = null;
    try { needs = JSON.parse(process.env.NEEDS || 'null'); } catch { needs = null; }
    const v = verdict(needs, process.env.EVENT);
    console.log(`${v.ok ? 'PASSED' : 'FAILED'}: ${v.why}`);
    process.exit(v.ok ? 0 : 1);
  } else {
    console.error('usage: checks-passed.mjs changes|verdict');
    process.exit(2);
  }
}
