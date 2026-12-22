// Tests for checks-passed.mjs ([TESTS-REQUIRED-ON-MAIN], chat 19, 8 Nov 26). Run: node --test raptor-port/scripts/ci/checks-passed.test.mjs
// — the Docs guard runs this file on every pull request and push to main, so the notes-only list cannot drift unseen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NOTES_ONLY, EXCEPT, GUARD, notesOnly, verdict } from './checks-passed.mjs';

const ok = (r) => ({ result: r });
const PR = 'pull_request';
const needs = (code, rest) => ({ changes: { result: 'success', outputs: { code: String(code) } }, ...rest });
const SPLIT = { pc: ok('skipped'), build: ok('success'), unit: ok('success'), geometry: ok('success'), 'held-by-runners': ok('success'), tracker: ok('success'), 'code-check': ok('success') };
const SKIPPED = { pc: ok('skipped'), build: ok('skipped'), unit: ok('skipped'), geometry: ok('skipped'), 'held-by-runners': ok('skipped'), tracker: ok('skipped'), 'code-check': ok('skipped') };

test('a pull request that changes only notes is notes-only; one code file anywhere is not', () => {
  assert.equal(notesOnly(['HANDOFF.md', 'OUTSTANDING.md', '.claude/rules/decisions/oil.md', '.impeccable/config.json', 'raptor-port/docs/x.md']), true);
  assert.equal(notesOnly(['raptor-port/scripts/docsize.mjs', 'raptor-port/scripts/docsize-lib.mjs', 'raptor-port/scripts/backlog-archive.mjs', '.github/workflows/docs-guard.yml']), true);
  assert.equal(notesOnly(['HANDOFF.md', 'raptor-port/src/ui/board.ts']), false);
  assert.equal(notesOnly(['.github/workflows/deploy.yml']), false);
  assert.equal(notesOnly(['raptor-port/.impeccable/config.json']), false);   // only the top folder's .impeccable is skipped
  assert.equal(notesOnly(['.gitattributes']), false);
  assert.equal(notesOnly([]), false);                                         // nothing read: run the gates
});

test('a change to the register of rules held by tests runs the tests, alone or with notes ([HELD-BY-RUNNERS], F-H2)', () => {
  assert.equal(notesOnly(['raptor-port/docs/held-by-tests.md']), false);
  assert.equal(notesOnly(['HANDOFF.md', 'raptor-port/docs/held-by-tests.md']), false);
  assert.equal(notesOnly(['raptor-port/docs/held-by-tests-notes.md']), true);   // only the register itself
});

test('the runner guard is a gate: skipped while code changed, or red, fails the run ([HELD-BY-RUNNERS], F-H1)', () => {
  assert.equal(verdict(needs(true, { ...SPLIT, 'held-by-runners': ok('skipped') }), PR).ok, false);
  assert.equal(verdict(needs(true, { ...SPLIT, 'held-by-runners': ok('failure') }), PR).ok, false);
  assert.equal(verdict(needs(true, { ...SPLIT, 'held-by-runners': ok('cancelled') }), PR).ok, false);
  const { 'held-by-runners': _gone, ...noGuard } = SPLIT;
  assert.equal(verdict(needs(true, noGuard), PR).ok, false);                      // missing from needs: never a pass
  assert.equal(verdict(needs(true, SPLIT), PR).ok, true);
});

test('the notes-only list is the same as the workflow push trigger\'s paths list: everything, less the notes, the register put back last', () => {
  const yml = readFileSync(fileURLToPath(new URL('../../../.github/workflows/deploy.yml', import.meta.url)), 'utf8');
  const push = /\n  push:\n[\s\S]*?\n    paths:\n((?:      - .*\r?\n)+)/.exec(yml);
  assert.ok(push, 'the push trigger has a paths list');
  assert.ok(!/\n  push:\n(?:    .*\n|    #.*\n)*?    paths-ignore:/.test(yml), 'no paths-ignore beside it: GitHub refuses both on one trigger');
  const listed = push[1].trim().split(/\r?\n/).map((l) => l.replace(/^\s*- '?|'?\s*$/g, ''));
  assert.deepEqual(listed, ['**', ...NOTES_ONLY.map((p) => '!' + p), ...EXCEPT]);
});

test('passes a notes-only pull request, whose gates were skipped', () => {
  assert.equal(verdict(needs(false, SKIPPED), PR).ok, true);
});

test('passes a code pull request whose gates all passed — on GitHub\'s machines or on his PC', () => {
  assert.equal(verdict(needs(true, SPLIT), PR).ok, true);
  const pc = { ...SKIPPED, pc: ok('success'), 'code-check': ok('success') };
  assert.equal(verdict(needs(true, pc), PR).ok, true);
});

test('fails when any gate failed, was cancelled or timed out', () => {
  for (const k of ['build', 'unit', 'geometry', 'tracker', 'code-check']) {
    for (const r of ['failure', 'cancelled']) {
      const v = verdict(needs(true, { ...SPLIT, [k]: ok(r) }), PR);
      assert.equal(v.ok, false, `${k} ${r}`);
      assert.match(v.why, new RegExp(k));
    }
  }
});

test('fails a code pull request where no full gate run passed — every gate skipped', () => {
  assert.equal(verdict(needs(true, SKIPPED), PR).ok, false);
  assert.equal(verdict(needs(true, { ...SPLIT, geometry: ok('skipped') }), PR).ok, false);
});

test('fails a code pull request whose code check did not run', () => {
  assert.equal(verdict(needs(true, { ...SPLIT, 'code-check': ok('skipped') }), PR).ok, false);
});

test('fails when the first job, which decides what changed, did not pass', () => {
  assert.equal(verdict({ ...SKIPPED, changes: ok('failure') }, PR).ok, false);
  assert.equal(verdict({ ...SKIPPED, changes: ok('cancelled') }, PR).ok, false);
  assert.equal(verdict({ ...SPLIT }, PR).ok, false);
  assert.equal(verdict(null, PR).ok, false);
});

test('fails when the first job passed but gave no answer — never read as notes only (the Opus read, 8 Nov 26)', () => {
  for (const changes of [{ result: 'success', outputs: {} }, { result: 'success', outputs: { code: '' } }, { result: 'success' }]) {
    assert.equal(verdict({ ...SKIPPED, changes }, PR).ok, false, JSON.stringify(changes));
  }
  assert.equal(verdict(needs(false, SKIPPED), PR).ok, true);
});

// [CHECKS-ON-GITHUB] stage 2 (his D3500, 12 Dec 26): the adapted probes and the speed check are steps of the tracker
// job (measured: tracker plus them stays within the run's longest leg plus two minutes, so no new machine), so a red or
// skipped probes run fails a code change through `tracker`, already in GATES and SPLIT. And his PC's job runs them too,
// so going private (D3904) does not silently drop them. Each job's block is read from deploy.yml.
test('the probes gate runs in the tracker job and in his PC job, never left out of the verdict', () => {
  const yml = readFileSync(fileURLToPath(new URL('../../../.github/workflows/deploy.yml', import.meta.url)), 'utf8');
  const block = (name) => { const m = yml.match(new RegExp(`^  ${name}:\\n([\\s\\S]*?)(?=^  [a-z][a-z-]*:\\n|(?![\\s\\S]))`, 'm')); return m ? m[1] : ''; };
  for (const job of ['tracker', 'pc']) {
    assert.match(block(job), /node scripts\/ci\/probes-gate\.mjs --port \d+/, `the ${job} job runs the probes gate`);
  }
  assert.equal(/^  probes:\n/m.test(yml), false, 'no probes job of its own outside the verdict lists');
  assert.match(block('tracker'), /name: Build[\s\S]*probes-gate\.mjs/, 'the tracker job builds before the gate serves dist');
});

/* ---------- each required check holds the other's switch ([DOCS-GUARD-LEFTOVERS] 4, 23 Dec 26, D4270) ----------
   A skipped check counts as passed, and a check cannot hold its own switch: skipped, it runs nothing. So the first job of
   "checks passed" reads docs-guard.yml when a change touches it (what it accepts: docsize-history.test.mjs), and this
   file, which docs-guard runs, holds "checks passed". One pull request that switches off both is not caught. */
const guard = readFileSync(fileURLToPath(new URL('../../../' + GUARD, import.meta.url)), 'utf8').replaceAll('\r\n', '\n');
const skipped = guard.replace('  docs-guard:\n', '  docs-guard:\n    if: false\n');
/** `changes` run as GitHub's first job runs it, in a folder standing in for the checkout. */
function changes(setup, list) {
  const dir = mkdtempSync(join(tmpdir(), 'checks-passed-'));
  try {
    setup(dir);
    const script = fileURLToPath(new URL('./checks-passed.mjs', import.meta.url));
    const r = spawnSync(process.execPath, [script, 'changes'], { cwd: dir, input: list.join('\n') + '\n', encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: '' } });
    return { code: r.status, out: r.stdout + r.stderr };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const lay = (text) => (dir) => { mkdirSync(dirname(join(dir, GUARD)), { recursive: true }); writeFileSync(join(dir, GUARD), text); };
const git = (dir, ...a) => { const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
/* committed and not laid down, as in that job's own copy, which holds only this folder */
const commit = (text) => (dir) => {
  git(dir, 'init', '-q'); git(dir, 'config', 'user.email', 't@example.invalid'); git(dir, 'config', 'user.name', 't'); git(dir, 'config', 'core.autocrlf', 'false');
  lay(text)(dir); git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'x');
  rmSync(join(dir, '.github'), { recursive: true, force: true });
};

test('a pull request that switches docs-guard off fails the first job, so "checks passed" is red — the file laid down, or read from git', () => {
  for (const setup of [lay(skipped), commit(skipped)]) {
    const r = changes(setup, [GUARD, 'HANDOFF.md']);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /has an if: a skipped job counts as passed/);
  }
  assert.equal(verdict({ ...SKIPPED, changes: ok('failure') }, PR).ok, false);
});

test('…one that changes docs-guard.yml and leaves it running passes, still notes only', () => {
  for (const setup of [lay(guard), commit(guard)]) {
    const r = changes(setup, [GUARD, 'HANDOFF.md']);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /still a check that runs on every pull request\nnotes only/);
  }
});

test('…one that deletes it fails, and so does one where it cannot be read', () => {
  const gone = changes((dir) => { commit(guard)(dir); git(dir, 'rm', '-q', '--cached', GUARD); git(dir, 'commit', '-q', '-m', 'gone'); }, [GUARD]);
  assert.equal(gone.code, 1, gone.out);
  assert.match(gone.out, /no job is called docs-guard/);
  const unread = changes(() => {}, [GUARD]);
  assert.equal(unread.code, 1, unread.out);
  assert.match(unread.out, /could not be read/);
});

test('…and one that does not touch it never reads it', () => {
  const r = changes(() => {}, ['HANDOFF.md']);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /docs-guard/);
});

/** Why "checks passed" in this text of deploy.yml may not be a check that always reports the run. Empty: it is one. */
function switchOf(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.trimStart().startsWith('#'));
  const under = (from, key) => { const at = from.indexOf(key); if (at < 0) return []; const pad = ' '.repeat(key.search(/\S/) + 2); const end = from.findIndex((l, i) => i > at && !l.startsWith(pad)); return from.slice(at + 1, end < 0 ? undefined : end); };
  const jobs = under(lines, 'jobs:');
  const keys = (job) => under(jobs, job).filter((l) => /^ {4}\S/.test(l)).map((l) => l.trim());
  const steps = (job) => under(under(jobs, job), '    steps:').map((l) => l.slice(6));
  const wrong = [];
  const holds = (what, got, want) => { if (got.join('\n') !== want.join('\n')) wrong.push(what); };
  holds('its trigger', under(under(lines, 'on:'), '  pull_request:'), ['    branches: [main]']);   // no paths filter: it must report on every pull request
  holds('its job', keys('  checks-passed:'), [
    'name: checks passed',                                                                       // the name GitHub requires
    'needs: [changes, pc, build, unit, geometry, held-by-runners, tracker, code-check]',         // every job the verdict reads
    "if: always() && github.event_name == 'pull_request'",                                       // always(): a failed gate must not skip it
    'runs-on: ubuntu-latest', 'timeout-minutes: 5', 'steps:']);
  holds('its verdict', steps('  checks-passed:').slice(-5), [
    '- name: Every gate passed, or the change is notes only', '  env:', '    NEEDS: ${{ toJSON(needs) }}', '    EVENT: ${{ github.event_name }}',
    '  run: node raptor-port/scripts/ci/checks-passed.mjs verdict']);
  holds('the first job', keys('  changes:'), ['name: what changed', 'runs-on: ubuntu-latest', 'timeout-minutes: 5', 'outputs:', 'steps:']);
  const loose = [...steps('  checks-passed:'), ...steps('  changes:')].filter((l) => /^(- |  )(?!(name|uses|with|id|env|run):)\S/.test(l));
  if (loose.length) wrong.push(`a step of theirs: ${loose.join(', ')}`);
  if (!steps('  changes:').some((l) => l.trim() === 'git diff --no-renames --name-only HEAD~1 HEAD | node raptor-port/scripts/ci/checks-passed.mjs changes')) wrong.push('the first job\'s command');
  return wrong;
}

test('"checks passed" keeps its name, is never skipped and reads every gate (D4270)', () => {
  const yml = readFileSync(fileURLToPath(new URL('../../../.github/workflows/deploy.yml', import.meta.url)), 'utf8').replaceAll('\r\n', '\n');
  assert.deepEqual(switchOf(yml), []);
  const always = "    if: always() && github.event_name == 'pull_request'\n";
  const verdictStep = '      - name: Every gate passed, or the change is notes only\n';
  for (const [from, to, what] of [
    ['    name: checks passed\n', '    name: gates\n', 'its job'],
    [always, '    if: false\n', 'its job'],
    [always, "    if: github.event_name == 'pull_request'\n", 'its job'],
    [always, '', 'its job'],
    [always, always + '    continue-on-error: true\n', 'its job'],
    ['held-by-runners, tracker, code-check]', 'held-by-runners, code-check]', 'its job'],
    [verdictStep, verdictStep + '        if: false\n', 'its verdict'],
    [verdictStep, verdictStep + '        continue-on-error: true\n', 'a step of theirs: '],
    ['checks-passed.mjs verdict\n', 'checks-passed.mjs verdict || true\n', 'its verdict'],
    ['  pull_request:\n    branches: [main]\n', "  pull_request:\n    branches: [main]\n    paths: ['raptor-port/src/**']\n", 'its trigger'],
    ['    name: what changed\n', '    name: what changed\n    if: false\n', 'the first job'],
    ['      - id: c\n', '      - id: c\n        continue-on-error: true\n', 'a step of theirs: '],
    ['checks-passed.mjs changes\n', 'checks-passed.mjs changes || true\n', "the first job's command"],
  ]) {
    const changed = yml.replace(from, () => to);
    assert.notEqual(changed, yml, from);
    assert.ok(switchOf(changed).some((w) => w.startsWith(what)), `${to} — said: ${switchOf(changed).join(' / ')}`);
  }
});
