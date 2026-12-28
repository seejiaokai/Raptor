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
//   node checks-passed.mjs changes   < file list   → writes code=true|false to $GITHUB_OUTPUT; exit 1 when docs-guard.yml
//                                                     no longer says what its held copy says
//   node checks-passed.mjs verdict                 → reads NEEDS (the run's `needs` as JSON), EVENT and DRAFT; exit 0 or 1
// Tests: node --test raptor-port/scripts/ci/checks-passed.test.mjs (the Docs guard runs them on every pull request)
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
/** What stands under a note's pattern and is NOT a note, patterns as above, because a test reads it: a change to it alone
 *  runs every test. The register of rules held by tests ([HELD-BY-RUNNERS], his D3392; the plan's F-H2); since 28 Dec 26
 *  ([CHECKS-EACH-MERGE] step 1) the documents a test holds against the app or a guard, the guards, and the settings two
 *  guards' tests read. The push triggers list them last, after their `!` lines (a test compares them). So that this list
 *  cannot go stale, deploy.yml's test parts download no other .md file: a test that reads one more fails there.
 *  And everything in the app's public folder, which goes out with the app as it stands, a document there too. */
export const EXCEPT = [
  'raptor-port/docs/held-by-tests.md',
  'raptor-port/docs/data-model.md',
  'raptor-port/docs/engine-rules.md',
  'raptor-port/docs/find-your-way.md',
  'raptor-port/docs/remarks-vocabulary.md',
  'raptor-port/docs/walk-scripts.md',
  '.claude/hooks/**',
  '.claude/settings.json',
  'raptor-port/public/**',
];
/** GitHub's pattern rules: `**` crosses folders, `*` does not. */
const toRe = (g) => new RegExp('^' + g.split(/(\*\*|\*)/).map((p) => (p === '**' ? '.*' : p === '*' ? '[^/]*' : p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('') + '$');
const PATTERNS = NOTES_ONLY.map(toRe), READ = EXCEPT.map(toRe);

/** True when every file is a note; an empty list (nothing could be read) is never notes-only — the gates run. */
export function notesOnly(files) {
  const list = files.map((f) => f.trim()).filter(Boolean);
  return list.length > 0 && list.every((f) => !READ.some((re) => re.test(f)) && PATTERNS.some((re) => re.test(f)));
}

/* 'held-by-runners' ([HELD-BY-RUNNERS], his D3392): the guard that reads which named tests ran and passed. In SPLIT too,
   so a guard GitHub skipped (its condition wrong, a leg it needs skipped) is never taken as a pass (the plan's F-H1). */
const GATES = ['pc', 'build', 'unit', 'geometry', 'held-by-runners', 'tracker', 'code-check'];
const SPLIT = ['build', 'unit', 'geometry', 'held-by-runners', 'tracker'];

/** { ok, why } for a run's `needs`. A job skipped by its condition reports success to GitHub, so a skipped gate is
 *  never taken as a pass: a code change passes only when the PC's whole run, or every split job, passed.
 *  A DRAFT GETS A QUICK CHECK (his D4701): its build and its code check. That is never enough to go live. Three things keep
 *  it so: GitHub merges no draft; on a draft this job bears another name than the one GitHub requires (deploy.yml); and
 *  the first job's answer, `quick`, must say what GitHub's own event says, `draft`, or nothing passes. */
export function verdict(needs, event, draft) {
  const n = needs && typeof needs === 'object' ? needs : {};
  const r = (k) => (n[k] && n[k].result) || 'missing';
  if (r('changes') !== 'success') return { ok: false, why: `the first job, which decides what changed, ended "${r('changes')}"` };
  const bad = GATES.filter((k) => ['failure', 'cancelled'].includes(r(k)));
  if (bad.length) return { ok: false, why: `${bad.map((k) => `${k} ${r(k)}`).join(', ')}` };
  // only a plain "false" is notes only: a first job that passed without writing its answer (its step id or output
  // renamed) would otherwise skip every gate and pass (the Opus read, 8 Nov 26)
  const code = String(n.changes.outputs && n.changes.outputs.code), quick = String(n.changes.outputs && n.changes.outputs.quick);
  if (!['true', 'false'].includes(quick) || quick !== String(draft)) return { ok: false, why: `the first job and GitHub do not both say whether this is a draft (quick "${quick}", draft "${draft}")` };
  if (code === 'false') return { ok: true, why: 'notes only — the gates skip a change of only notes' };
  if (code !== 'true') return { ok: false, why: `the first job gave no answer on what changed (code "${code}")` };
  if (quick === 'true') {
    const lacks = ['build', 'code-check'].filter((k) => r(k) !== 'success');
    return lacks.length ? { ok: false, why: lacks.map((k) => `${k} ${r(k)}`).join(', ') } : { ok: true, why: 'quick check passed: not enough to go live. Mark the pull request ready for its full check' };
  }
  if (r('pc') !== 'success' && !SPLIT.every((k) => r(k) === 'success')) {
    return { ok: false, why: `no whole gate run passed (pc ${r('pc')}; ${SPLIT.map((k) => `${k} ${r(k)}`).join(', ')})` };
  }
  if (event === 'pull_request' && r('code-check') !== 'success') return { ok: false, why: `code-check ${r('code-check')}` };
  return { ok: true, why: 'every gate passed' };
}

/* WHAT THE TWO REQUIRED CHECKS REST ON (D4270, [DOCS-GUARD-LEFTOVERS] 4). GitHub lets nothing into main until "docs-guard"
   and "checks passed" pass. It counts a skipped check as passed, and a check emptied by one small edit passes too. No list
   of bad edits, or of good ones, is kept here: twice a list missed what a step does. The lines that do something are held
   as plain copies beside this script, and any difference is refused, so a change is made twice, on purpose, or not at all.
   Each check holds the other's switch, since a skipped check runs nothing: the first job of "checks passed" compares
   docs-guard.yml (`changes`, below), and docs-guard runs checks-passed.test.mjs, which compares deploy.yml and
   docs-guard.yml both. One pull request that switches off both workflows is not caught. */
export const GUARD = '.github/workflows/docs-guard.yml';
export const DEPLOY = '.github/workflows/deploy.yml';
const HELD_JOBS = ['  changes:', '  checks-passed:'];
export const copyOf = (file) => fileURLToPath(new URL(`./${basename(file, '.yml')}.held.yml`, import.meta.url));
/* a line ends wherever YAML ends one, so nothing can stand unseen behind a comment */
const LINE_END = /\r\n|[\r\n\u0085\u2028\u2029]/;
/** The lines of a workflow that do something, each with its number in the file: no comment lines and no blank ones; and of
 *  deploy.yml no job but the first and "checks passed" — the others are the gates, which change with the tests. */
export function heldLines(file, text) {
  let jobs = false, keep = true;
  return text.split(LINE_END).map((l, i) => [l, i + 1]).filter(([l]) => {
    if (/^[ \t]*(#|$)/.test(l)) return false; // spaces and tabs only, as YAML has it: a no-break space is text
    if (/^\S/.test(l)) { jobs = file === DEPLOY && l === 'jobs:'; keep = true; }
    else if (jobs && /^ {2}\S/.test(l)) keep = HELD_JOBS.includes(l);
    return keep;
  });
}
/* the job name GitHub requires, in any spelling of the line and inside an expression too; the gates are not held, so one of them could take it */
const NAMED = /^\s*["']?name["']?\s*:.*checks\s+passed/i;
/* the names that are no plain words, each known letter for letter and its own job's alone */
const KNOWN = {
  unit: "    name: unit (${{ matrix.project }}${{ matrix.shard && format(' {0}', matrix.shard) || '' }})",
  geometry: "    name: geometry (${{ matrix.project }}${{ (matrix.shard || matrix.part) && format(' {0}', matrix.shard || matrix.part) || '' }})",
  'checks-passed': "    name: ${{ github.event.pull_request.draft && 'quick check only' || 'checks passed' }}",
};
const PLAIN = /^ {4}name: [A-Za-z0-9][A-Za-z0-9 (),'-]*$/;
/** '' when deploy.yml has the one shape in which no job's name can say anything but what it seems to; else the line that has not. It does not
 *  look for bad spellings, which have no end: it asks that "jobs:" stands once, that a job opens alone on its line, two spaces in, with its own keys
 *  exactly four in and plain, and that a name is one line of plain words, or that job's known one. It catches a slip: whoever may edit
 *  deploy.yml may edit this file too. */
export function oddShape(text) {
  const all = text.split(LINE_END).filter((l) => !/^[ \t]*(#|$)/.test(l)), from = all.indexOf('jobs:');
  if (from < 0 || all.filter((l) => /^["']?jobs["']?\s*:/.test(l)).length !== 1) return 'it has not one single line "jobs:"';
  const lines = all.slice(from + 1), show = (why, l) => `${why}, ${JSON.stringify(l)}`;
  let job = null, named = false;
  for (const [i, l] of lines.entries()) {
    const next = lines[i + 1] ?? '', depth = /^ */.exec(l)[0].length;
    if (depth < 4) {
      job = /^ {2}([a-z][a-z0-9-]*):$/.exec(l)?.[1]; named = false;
      if (!job) return show('it has a job that does not open alone on its line', l);
      if (!/^ {4}\S/.test(next)) return show(`the keys of its job "${job}" do not stand four spaces in`, next);
    } else if (depth === 4) {
      if (!/^ {4}[a-z][a-z-]*:( |$)/.test(l)) return show(`its job "${job}" has a line that is no plain key`, l);
      if (!/^ {4}name:/.test(l)) continue;
      if (named) return show(`its job "${job}" has two names`, l);
      named = true;
      if (/^ {5}/.test(next) || (l !== KNOWN[job] && (job === 'checks-passed' || !PLAIN.test(l) || /checks\s+passed/i.test(l)))) return show(`its job "${job}" has a name that is not plain words on one line`, l);
    }
  }
  return '';
}
/** '' when the workflow's text says what its copy says; else the first line that differs, and what to do about it. */
export function differs(file, text, copy) {
  const named = text.split(LINE_END).filter((l) => NAMED.test(l)).length;
  if (file === DEPLOY && named !== 1) return `${file} names ${named} jobs "checks passed", the name GitHub requires (D4270). Give that name to the job "checks-passed" and to no other job`;
  const now = heldLines(file, text), was = heldLines(file, copy);
  const at = Array.from({ length: Math.max(now.length, was.length) }, (_, i) => i).find((i) => now[i]?.[0] !== was[i]?.[0]);
  const odd = at === undefined && file === DEPLOY && oddShape(text);
  if (odd) return `${file}: ${odd}. Another spelling could say "checks passed", the name GitHub requires (D4270). Write it out as the other jobs have it`;
  if (at === undefined) return '';
  const show = (x) => (x ? `line ${x[1]}, ${JSON.stringify(x[0])}` : 'its end');
  return `${file} is what a check GitHub requires rests on (D4270), and it no longer says what its held copy says. The workflow has ${show(now[at])} where ${basename(copyOf(file))} has ${show(was[at])}. If this change is meant, make the same change in raptor-port/scripts/ci/${basename(copyOf(file))}, in this pull request; if it is not, put the workflow back as it was`;
}
/** The same for the file as it stands under `root`. A workflow that is not there is never taken as right. */
export function held(file, root = '.') {
  const at = join(root, file);
  if (!existsSync(at)) return `${file} is not here, and a check GitHub requires rests on it (D4270). Put the file back, or its line in the download list of the first job of deploy.yml`;
  return differs(file, readFileSync(at, 'utf8'), readFileSync(copyOf(file), 'utf8'));
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  const mode = process.argv[2];
  if (mode === 'changes') {
    const files = readFileSync(0, 'utf8').split('\n');
    const wrong = held(GUARD);
    if (wrong) { console.error(wrong); process.exit(1); }
    const code = !notesOnly(files);
    console.log(code ? `code changed: the gates run (${files.filter(Boolean).length} files)` : 'notes only: the gates skip this change');
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `code=${code}\n`);
  } else if (mode === 'verdict') {
    let needs = null;
    try { needs = JSON.parse(process.env.NEEDS || 'null'); } catch { needs = null; }
    const v = verdict(needs, process.env.EVENT, process.env.DRAFT);
    console.log(`${v.ok ? 'PASSED' : 'FAILED'}: ${v.why}`);
    process.exit(v.ok ? 0 : 1);
  } else {
    console.error('usage: checks-passed.mjs changes|verdict');
    process.exit(2);
  }
}
