// Tests for checks-passed.mjs ([TESTS-REQUIRED-ON-MAIN], chat 19, 8 Nov 26). Run: node --test raptor-port/scripts/ci/checks-passed.test.mjs
// — the Docs guard runs this file on every pull request and push to main, so the notes-only list cannot drift unseen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NOTES_ONLY, EXCEPT, GUARD, DEPLOY, copyOf, differs, held, notesOnly, oddShape, verdict as judged } from './checks-passed.mjs';

/** `draft`: what GitHub's event itself says, given to the verdict apart from the first job's answer. */
const verdict = (n, event, draft = 'false') => judged(n, event, draft);

const ok = (r) => ({ result: r });
const PR = 'pull_request';
const needs = (code, rest, quick = false) => ({ changes: { result: 'success', outputs: { code: String(code), quick: String(quick) } }, ...rest });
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

// Two workflows start on a push to main, and only on one that starts the checks: deploy.yml, and pages.yml, which may show the merge on
// the GitHub link before those checks end (early-link.mjs, 28 Dec 26). With another list the link would ask about a merge main never tests.
for (const file of ['deploy.yml', 'pages.yml']) test(`the notes-only list is the same as the push trigger's paths list in ${file}: everything, less the notes, the register put back last`, () => {
  const yml = readFileSync(fileURLToPath(new URL('../../../.github/workflows/' + file, import.meta.url)), 'utf8');
  assert.match(yml, /\n  push:\n    branches: \[main\]\n/);
  const push = /\n  push:\n[\s\S]*?\n    paths:\n((?:      - .*\r?\n)+)/.exec(yml);
  assert.ok(push, 'the push trigger has a paths list');
  assert.ok(!/\n  push:\n(?:    .*\n|    #.*\n)*?    paths-ignore:/.test(yml), 'no paths-ignore beside it: GitHub refuses both on one trigger');
  const listed = push[1].trim().split(/\r?\n/).map((l) => l.replace(/^\s*- '?|'?\s*$/g, ''));
  assert.deepEqual(listed, ['**', ...NOTES_ONLY.map((p) => '!' + p), ...EXCEPT]);
});

/* ---------- the quick check of a draft (his D4701; the plan docs/superpowers/plans/2026-12-28-checks-step1-plan.md §3) ---------- */
const QUICK = { ...SKIPPED, build: ok('success'), 'code-check': ok('success') };

test('a quick check passes on its build and its code check alone, and says it is not enough to go live', () => {
  const v = verdict(needs(true, QUICK, true), PR, 'true');
  assert.equal(v.ok, true);
  assert.match(v.why, /quick check passed: not enough to go live/);
  for (const k of ['build', 'code-check']) for (const r of ['failure', 'cancelled', 'skipped']) {
    assert.equal(verdict(needs(true, { ...QUICK, [k]: ok(r) }, true), PR, 'true').ok, false, `${k} ${r}`);
  }
  assert.equal(verdict(needs(false, SKIPPED, true), PR, 'true').ok, true);     // notes alone on a draft
});

test('a quick run is never taken for a full one: the first job and GitHub\'s event must say the same, each a plain true or false', () => {
  assert.equal(verdict(needs(true, QUICK, false), PR, 'false').ok, false);     // said to be full: its parts were skipped
  assert.equal(verdict(needs(true, QUICK, true), PR, 'false').ok, false);      // the first job says quick, GitHub says ready
  assert.equal(verdict(needs(true, SPLIT, false), PR, 'true').ok, false);      // …and the other way round
  for (const odd of ['', 'yes', 'undefined', 'True']) {
    assert.equal(verdict(needs(true, SPLIT, odd), PR, 'false').ok, false, `first job "${odd}"`);
    assert.equal(verdict(needs(true, SPLIT, false), PR, odd).ok, false, `event "${odd}"`);
    assert.equal(verdict(needs(true, QUICK, true), PR, odd).ok, false, `quick, event "${odd}"`);
    assert.equal(verdict(needs(false, SKIPPED, odd), PR, 'false').ok, false, `notes, first job "${odd}"`);
  }
});

const NAME = "    name: ${{ github.event.pull_request.draft && 'quick check only' || 'checks passed' }}\n";
test('the last job bears the required name on a job that is ready, and another on a draft, read from GitHub\'s own event', () => {
  assert.ok(text(DEPLOY).replace(/^ *#.*\n/gm, '').includes('  checks-passed:\n' + NAME), 'the name is made as planned');
  assert.match(text(DEPLOY), /\n  pull_request:\n    branches: \[main\]\n    types: \[opened, synchronize, reopened, ready_for_review\]\n/);
});

test('the heavy parts and the record of the tested files are left out of a quick run; the build and the code check are not', () => {
  const yml = text(DEPLOY), block = (name) => new RegExp(`^  ${name}:\\n([\\s\\S]*?)(?=^  [a-z][a-z-]*:\\n|(?![\\s\\S]))`, 'm').exec(yml)[1];
  for (const job of ['pc', 'unit', 'geometry', 'held-by-runners', 'tracker']) assert.match(block(job), /needs\.changes\.outputs\.quick != 'true'/, job);
  assert.match(block('build'), /needs\.changes\.outputs\.quick == 'true'/);          // built on GitHub on a private project too
  assert.doesNotMatch(/\n    if: .*/.exec(block('code-check'))[0], /quick/);
  assert.equal(block('build').match(/if: github\.event_name == 'pull_request' && needs\.changes\.outputs\.quick != 'true'\n/g)?.length, 2, 'both steps of the record');
  assert.match(block('build'), /if: needs\.changes\.outputs\.quick == 'true'\n[\s\S]*?reading-tests\.mjs/);
});

test('a document or a guard that a test reads is no note; its neighbour is', () => {
  for (const f of ['raptor-port/docs/data-model.md', 'raptor-port/docs/engine-rules.md', 'raptor-port/docs/remarks-vocabulary.md', 'raptor-port/docs/walk-scripts.md', '.claude/hooks/push-guard.mjs', '.claude/settings.json']) {
    assert.equal(notesOnly([f]), false, f);
    assert.equal(notesOnly(['HANDOFF.md', f]), false, f);
  }
  assert.equal(notesOnly(['raptor-port/docs/file-map.md', '.claude/rules/shipping.md', '.claude/settings.local.json']), true);
});

test('the test machines download no document but what counts as code (what the app ships too), so a test that reads another fails there', () => {
  const yml = text(DEPLOY), docs = EXCEPT.map((p) => '/' + p);
  for (const job of ['unit', 'geometry', 'tracker']) {
    const list = new RegExp(`^  ${job}:\\n[\\s\\S]*?sparse-checkout: \\|\\n((?: {12}.*\\n)+)`, 'm').exec(yml)[1].trim().split(/\n\s*/);
    assert.deepEqual(list.slice(list.indexOf('!*.md')), ['!*.md', ...docs], job);
  }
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
  // and with the draft's answer in order, so that it is the missing code answer that is refused
  for (const outputs of [{ quick: 'false' }, { quick: 'false', code: '' }, { quick: 'false', code: 'no' }]) {
    assert.match(verdict({ ...SKIPPED, changes: { result: 'success', outputs } }, PR).why, /gave no answer on what changed/, JSON.stringify(outputs));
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

/* ---------- what the two required checks rest on, held as plain copies ([DOCS-GUARD-LEFTOVERS] 4, 23 Dec 26, D4270) ----------
   A skipped check counts as passed, and a check cannot hold its own switch: skipped, it runs nothing. So the first job of
   "checks passed" compares docs-guard.yml with its copy on every pull request, and this file, which docs-guard runs,
   compares both workflows. No list says which edits are bad: any line that does something, changed, added or gone, is
   refused until the copy says the same. One pull request that switches off both workflows is not caught. */
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const text = (file) => readFileSync(join(ROOT, file), 'utf8').replaceAll('\r\n', '\n');
const copy = (file) => readFileSync(copyOf(file), 'utf8');
const guard = text(GUARD), deploy = text(DEPLOY);
/** `whole` with one piece swapped, sure that the piece was there. */
function swap(whole, from, to) {
  const changed = whole.replace(from, () => to);
  assert.notEqual(changed, whole, `this test alters a line the workflow no longer holds, so nothing was tried: bring the test up to date with the workflow. It looked for ${from}`);
  return changed;
}

test('docs-guard.yml and deploy.yml say what their held copies say', () => {
  assert.equal(held(GUARD, ROOT), '');
  assert.equal(held(DEPLOY, ROOT), '');
});

test('any line of docs-guard.yml that does something, changed, added or taken out, is refused', () => {
  const job = '  docs-guard:\n', gate = '      - name: Inventory and ceilings against the base\n';
  const tests = "      - name: The \"checks passed\" script's tests\n        run: node --test raptor-port/scripts/ci/checks-passed.test.mjs\n";
  for (const [from, to] of [
    // the second round's reads: each left the old lists green
    ['          filter: blob:none\n', '          ref: main\n          filter: blob:none\n'],           // the job would check main, not the pull request
    ['          mkdir "$GIT_TRACE2_EVENT"\n', '          mkdir "$GIT_TRACE2_EVENT"\n          exit 0\n'],
    ["          DOCSGUARD_STRICT: '1'\n          DOCSGUARD_BASE: ${{ github.event.pull_request.base.sha || github.event.before }}\n", "          DOCSGUARD_STRICT: '1'\n          DOCSGUARD_BASE: HEAD\n"],
    [gate, '      - name: decoy\n        run: |\n          node raptor-port/scripts/docsize.mjs\n' + gate + '        if: false\n'],
    [tests, ''],                                                                                       // the step that holds the other check's switch
    ['        run: node --test raptor-port/scripts/ci/checks-passed.test.mjs\n', '        run: echo\n'],
    ['        run: node --test raptor-port/scripts/docsize-history.test.mjs\n', '        run: echo\n'],
    ['      - name: The history download and proof tests\n        run: node --test raptor-port/scripts/docsize-history.test.mjs\n', ''],
    ['      - name: Self-test — the gate still catches a destroyed record\n        run: node raptor-port/scripts/docsize-selftest.mjs --parts 4\n', ''],
    ['      - name: Self-test — the gate still catches a destroyed record\n', '      -   if: false\n          name: x\n'],
    ['        run: node raptor-port/scripts/docsize-selftest.mjs --parts 4\n', '        run: node raptor-port/scripts/docsize-selftest.mjs --parts 4 || true\n'],
    // the first round's
    [job, job + '    if: false\n'],
    [job, job + '    "i\\u0066": false\n'],
    [job, job + "    if: github.event_name == 'push'\n"],
    [job, job + "    'if' : false\n"],
    [job, job + '    <<: *skipped\n'],
    [job, job + '    environment: production\n'],
    [job, job + '    concurrency: one\n'],
    [job, job + '    strategy: { matrix: { os: [a, b] } }\n'],
    [job, job + '    needs: other\n'],
    [job, job + '    continue-on-error: true\n'],
    [job, job + '    name: Docs guard\n'],
    [job, '  document-guard:\n'],
    [job, '  docs-guard: # the check\n'],
    ['    runs-on: ubuntu-latest\n', '    runs-on: self-hosted\n'],
    ['  pull_request:\n    branches: [main]\n', "  pull_request:\n    branches: [main]\n    paths: ['raptor-port/docs/**']\n"],
    ['  pull_request:\n    branches: [main]\n', ''],
    ['  pull_request:\n    branches: [main]\n', '  pull_request:\n    branches: [main]\n    types: [opened]\n'],
    ['  push:\n    branches: [main]\n', ''],
    ['  workflow_dispatch:\n', ''],
    ['on:\n', '"on":\n'],
    ['  group: docs-guard-${{ github.event_name }}-', '  group: docs-guard-'],
    ['jobs:\n', 'jobs:\n  other:\n    name: docs-guard\n    runs-on: ubuntu-latest\n'],
    ['jobs:\n', 'env:\n  X: 1\njobs:\n'],
    [gate, gate + '        if: false\n'],
    [gate, gate + '        "i\\u0066": false\n'],
    [gate, gate + '        continue-on-error: true\n'],
    ['      - name: Self-test — the gate still catches a destroyed record\n', '      - name: Self-test — the gate still catches a destroyed record\n        if: false\n'],
    ['          node raptor-port/scripts/docsize.mjs\n', '          echo skipped\n'],
    ['          node raptor-port/scripts/docsize.mjs\n', '          # node raptor-port/scripts/docsize.mjs\n'],   // commented out is taken out
    // a line may end in more ways than one: YAML would read the second half, so it is read here too
    [job, job + '    # a comment\r    if: false\n'],
    [job, job + '    # a comment\u2028    if: false\n'],
    // YAML takes only spaces and tabs for white space: after a no-break space this is no comment, it joins the value above
    ['    runs-on: ubuntu-latest\n', '    runs-on: ubuntu-latest\n      \u00a0# x\n'],
  ]) {
    assert.match(differs(GUARD, swap(guard, from, to), copy(GUARD)), /no longer says what its held copy says/, to);
  }
});

test('…and so is any such line of deploy.yml above the jobs, in its first job and in "checks passed"', () => {
  const always = "    if: always() && github.event_name == 'pull_request'\n";
  const verdictStep = '      - name: Every gate passed, or the change is notes only\n';
  for (const [from, to] of [
    ['      code: ${{ steps.c.outputs.code }}\n', "      code: 'false'\n"],                               // every pull request "notes only"
    ['checks-passed.mjs changes\n', 'checks-passed.mjs changes\n            echo "code=false" >> "$GITHUB_OUTPUT"\n'],
    ['          persist-credentials: false\n          fetch-depth: 2\n', '          persist-credentials: false\n          ref: main\n          fetch-depth: 2\n'],
    ['            /.github/workflows/docs-guard.yml\n', ''],                                            // the first job could no longer read it
    [NAME, '    name: gates\n'],
    [NAME, '    name: checks passed\n'],                                                                   // every draft's quick check would let it in
    ["      quick: ${{ github.event_name == 'pull_request' && github.event.pull_request.draft }}\n", "      quick: 'false'\n"],
    ['          DRAFT: ${{ github.event.pull_request.draft }}\n', "          DRAFT: 'false'\n"],
    ['    types: [opened, synchronize, reopened, ready_for_review]\n', '    types: [opened, synchronize, reopened]\n'],
    [always, '    if: false\n'],
    [always, "    if: github.event_name == 'pull_request'\n"],
    [always, ''],
    [always, always + '    continue-on-error: true\n'],
    // with the line below it: the job "failed then passed" waits for the same parts
    ['held-by-runners, tracker, code-check]\n' + always, 'held-by-runners, code-check]\n' + always],
    [verdictStep, verdictStep + '        if: false\n'],
    [verdictStep, verdictStep + '        continue-on-error: true\n'],
    ['checks-passed.mjs verdict\n', 'checks-passed.mjs verdict || true\n'],
    ['  pull_request:\n    branches: [main]\n', "  pull_request:\n    branches: [main]\n    paths: ['raptor-port/src/**']\n"],
    ['    name: what changed\n', '    name: what changed\n    if: false\n'],
    ['      - id: c\n', '      - id: c\n        continue-on-error: true\n'],
    ['checks-passed.mjs changes\n', 'checks-passed.mjs changes || true\n'],
  ]) {
    assert.match(differs(DEPLOY, swap(deploy, from, to), copy(DEPLOY)), /no longer says what its held copy says|names 0 jobs "checks passed"/, to);
  }
  // a gate job, which the copy does not hold, under the required name
  for (const name of ['name: checks passed', "name: 'checks passed'", 'name: checks passed   # the gates', '"name" : "checks passed"', "name: ${{ 'checks passed' }}"]) {
    assert.match(differs(DEPLOY, swap(deploy, '  pc:\n    name: all gates (your PC)\n', '  pc:\n    ' + name + '\n'), copy(DEPLOY)), /names 2 jobs "checks passed"/, name);
  }
});

/* one job's whole block, its keys moved `by` spaces deeper and its name changed */
const deeper = (key, by, name) => {
  const at = deploy.indexOf(`\n  ${key}:\n`) + 1, rest = deploy.slice(at + 3), block = deploy.slice(at, at + 3 + /\n {2}[a-z][a-z0-9-]*:\n/.exec(rest).index + 1);
  return deploy.replace(block, () => block.split('\n').map((l, i) => (i && l.trim() ? ' '.repeat(by) + l : l)).join('\n').replace(/name: .*/, () => 'name: ' + name));
};
const PC = '    name: all gates (your PC)\n', CODE = '    name: code check\n';
test('deploy.yml has one shape, in which no job\'s name can say anything but what it seems to (the code reads, 28 Dec 26)', () => {
  const odd = {
    'six spaces and an expression': deeper('code-check', 2, '${{ github.event_name }}'),
    'five spaces and an expression': deeper('pc', 1, '${{ github.event_name }}'),
    'the unit line borrowed by another job': swap(deploy, PC, /^ {4}name: unit .*\n/m.exec(deploy)[0]),
    'a job on one line': swap(deploy, '\n  pc:\n', '\n  other: { name: checks passed, runs-on: ubuntu-latest }\n  pc:\n'),
    'a job on one line, its name in pieces': swap(deploy, '\n  pc:\n', '\n  other: { name: "checks\\x20passed", runs-on: ubuntu-latest }\n  pc:\n'),
    'an escaped key': swap(deploy, PC, '    "na\\x6de": checks passed\n'),
    'a capital': swap(deploy, PC, '    name: Checks passed\n'),
    'two spaces between': swap(deploy, PC, '    name: checks  passed\n'),
    'the name on the next line': swap(deploy, PC, '    name:\n      checks passed\n'),
    'the name over two lines': swap(deploy, PC, '    name: checks\n      passed\n'),
    'an escape in the name': swap(deploy, PC, '    name: "checks\\x20passed"\n'),
    'a borrowed beginning': swap(deploy, PC, '    name: unit (${{ github.event_name }})\n'),
    'a second name': swap(deploy, PC, PC + '    name: other\n'),
    'a merge key': swap(deploy, PC, '    <<: *all\n'),
    'a folded name': swap(deploy, PC, '    name: >-\n      checks passed\n'),
    'a quoted key': swap(deploy, PC, "    'name': checks passed\n"),
    'a space before the colon': swap(deploy, PC, '    name : checks passed\n'),
    'a tab': swap(deploy, PC, '\tname: checks passed\n'),
    'a second jobs': deploy + '"jobs":\n  x:\n    name: checks passed\n',
    'a line end YAML knows': swap(deploy, PC, PC.trimEnd() + ' x\u2028    name: checks passed\n'),
    'a comment after the name (harmless, refused all the same)': swap(deploy, CODE, '    name: code check # quick and full\n'),
  };
  for (const [what, text] of Object.entries(odd)) {
    assert.notEqual(oddShape(text), '', what);
    assert.notEqual(differs(DEPLOY, text, copy(DEPLOY)), '', what);
  }
  for (const text of [deploy, swap(deploy, CODE, '    name: code check (quick and full)\n'), swap(deploy, CODE, '    # quick and full\n' + CODE), swap(deploy, '\n  pc:\n', '\n  extra:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo\n  pc:\n')]) {
    assert.equal(oddShape(text), ''); assert.equal(differs(DEPLOY, text, copy(DEPLOY)), '');
  }
});

test('no other workflow has a line that names something "checks passed"', () => {
  const dir = fileURLToPath(new URL('../../../.github/workflows/', import.meta.url));
  for (const f of readdirSync(dir).filter((x) => /\.ya?ml$/.test(x) && x !== 'deploy.yml')) assert.doesNotMatch(readFileSync(join(dir, f), 'utf8'), /^ {1,5}["']?name["']?\s*:.*checks\s+passed/im, f); // a job's own line; a step may say what it likes
});

test('a document in the app\'s public folder goes out with the app: it is no note', () => {
  assert.equal(notesOnly(['raptor-port/public/help.md']), false);
  assert.equal(notesOnly(['raptor-port/docs/find-your-way.md']), false);
});

test('the verdict\'s own command takes the draft\'s state from GitHub\'s event, not from the first job', () => {
  const its = deploy.slice(deploy.indexOf('\n  checks-passed:\n'));
  assert.match(its, /\n {10}DRAFT: \$\{\{ github\.event\.pull_request\.draft \}\}\n/);
  const run = (draft) => spawnSync(process.execPath, [fileURLToPath(new URL('./checks-passed.mjs', import.meta.url)), 'verdict'], { encoding: 'utf8', env: { ...process.env, NEEDS: JSON.stringify(needs(true, SPLIT)), EVENT: PR, DRAFT: draft } }).status;
  assert.equal(run('false'), 0); assert.equal(run('true'), 1); assert.equal(run(''), 1);
});

test('the guards\' own tests run on every check, and a red one hides no later step', () => {
  assert.match(deploy, /\n {6}- name: The guards' own tests\n {8}if: \$\{\{ !cancelled\(\) \}\}\n {8}run: node --test (?:\.claude\/hooks\/[\w-]+\.test\.mjs ?){5}\n/);
  const build = deploy.slice(deploy.indexOf('\n  build:\n')).split(/\n {2}[a-z][a-z0-9-]*:\n/)[1];
  // after them the one known step that publishes, which a pull request never runs, and not a line more: no spelling to look for
  const after = build.slice(build.indexOf("- name: The guards' own tests")).split('\n').slice(3).filter((l) => !/^ *(#|$)/.test(l));
  assert.deepEqual(after, ["      - if: github.event_name != 'pull_request'", '        uses: actions/upload-pages-artifact@v3', '        with:', '          path: raptor-port/dist'], 'nothing runs after them');
});

test('no other job\'s name is made by an expression: it could spell the required one', () => {
  const pc = '  pc:\n    name: all gates (your PC)\n';
  for (const name of ["${{ format('checks {0}', 'passed') }}", "'${{ vars.X }}'", '>-\n      ${{ vars.X }}', "unit${{ vars.X }}"]) {
    assert.match(differs(DEPLOY, swap(deploy, pc, '  pc:\n    name: ' + name + '\n'), copy(DEPLOY)), /not plain words on one line/, name);
  }
});

test('the refusal names the first line that differs, in the workflow and in the copy, and says what to do', () => {
  const limit = /^ {4}timeout-minutes: \d+$/m.exec(guard)?.[0];   // whatever the limit is, so that raising it leaves this test be
  assert.ok(limit, 'docs-guard has no time limit');
  const at = guard.split('\n').indexOf(limit) + 1;
  const said = differs(GUARD, swap(guard, limit + '\n', limit + '\n    if: false\n'), copy(GUARD));
  assert.ok(said.includes(`The workflow has line ${at + 1}, "    if: false" where docs-guard.held.yml has line `), said);
  assert.ok(said.includes('"    steps:"') && said.endsWith('. If this change is meant, make the same change in raptor-port/scripts/ci/docs-guard.held.yml, in this pull request; if it is not, put the workflow back as it was'), said);
  assert.match(differs(GUARD, swap(guard, '        run: node raptor-port/scripts/plan-gate-count.mjs\n', ''), copy(GUARD)), /The workflow has its end where/);
  // a difference in white space alone can be seen
  const runs = '    runs-on: ubuntu-latest\n';
  assert.match(differs(GUARD, swap(guard, runs, '    runs-on: ubuntu-latest \n'), copy(GUARD)), /"    runs-on: ubuntu-latest " where .*"    runs-on: ubuntu-latest"/);
  assert.match(differs(GUARD, swap(guard, runs, '     runs-on: ubuntu-latest\n'), copy(GUARD)), /"     runs-on: ubuntu-latest" where .*"    runs-on: ubuntu-latest"/);
});

test('a comment, a blank line, another line end, and any change to a gate job are not refused', () => {
  assert.equal(differs(GUARD, swap(guard, 'jobs:\n', '# a new comment\n \t\njobs:\n \t    # and one further in\n'), copy(GUARD)), '');
  assert.equal(differs(GUARD, guard.replaceAll('\n', '\r\n'), copy(GUARD)), '');
  assert.equal(differs(GUARD, guard, copy(GUARD).replaceAll('\n', '\r\n')), '');
  const gates = swap(deploy, '  pc:\n    name: all gates (your PC)\n', '  lint:\n    runs-on: ubuntu-latest\n    if: false\n  pc:\n    name: every gate\n    timeout-minutes: 1\n');
  assert.equal(differs(DEPLOY, gates, copy(DEPLOY)), '');
});

/** `changes` run as GitHub's first job runs it, in a folder standing in for its copy of the project. */
function changes(guardText, list) {
  const dir = mkdtempSync(join(tmpdir(), 'checks-passed-'));
  try {
    if (guardText !== null) { mkdirSync(dirname(join(dir, GUARD)), { recursive: true }); writeFileSync(join(dir, GUARD), guardText); }
    const script = fileURLToPath(new URL('./checks-passed.mjs', import.meta.url));
    const r = spawnSync(process.execPath, [script, 'changes'], { cwd: dir, input: list.join('\n') + '\n', encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: join(dir, 'out') } });
    return { code: r.status, out: r.stdout + r.stderr, wrote: existsSync(join(dir, 'out')) ? readFileSync(join(dir, 'out'), 'utf8') : '' };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('the first job of "checks passed" fails, with no answer written, when docs-guard.yml is switched off, gone or not laid down — whatever the pull request lists', () => {
  for (const [guardText, said] of [[swap(guard, '  docs-guard:\n', '  docs-guard:\n    if: false\n'), /no longer says what its held copy says/], [null, /is not here/]]) {
    for (const list of [[GUARD, 'HANDOFF.md'], ['HANDOFF.md']]) {
      const r = changes(guardText, list);
      assert.equal(r.code, 1, r.out);
      assert.match(r.out, said);
      assert.equal(r.wrote, '');
    }
  }
  assert.equal(verdict({ ...SKIPPED, changes: ok('failure') }, PR).ok, false);
});

test('…and passes, answering as before, when it says what the copy says', () => {
  assert.deepEqual(changes(guard, [GUARD, 'HANDOFF.md']), { code: 0, out: 'notes only: the gates skip this change\n', wrote: 'code=false\n' });
  assert.equal(changes(guard, ['HANDOFF.md', 'raptor-port/src/ui/board.ts']).wrote, 'code=true\n');
  assert.equal(changes(guard, [GUARD, 'raptor-port/scripts/ci/docs-guard.held.yml']).wrote, 'code=true\n');   // a meant change runs the gates
});
