// [PLAN-GATE], his D4642: the count of a branch's lines of code and the step of docs-guard that rests on it, each case in a throwaway project of
// real commits. The number a chat is told here is the number GitHub counts, so every case asks the one function both use.
// Run: node --test raptor-port/scripts/plan-gate-count.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as C from './plan-gate-count.mjs'
import * as P from './plan-gate-lib.mjs'

const PERMS = 'raptor-port/src/state/perms.ts', AUTH = 'raptor-port/src/state/auth.ts', STORE = 'raptor-port/src/state/store.ts', LW = 'raptor-port/src/leavewar/state/store.ts', FINAL = 'raptor-port/src/ui/final.ts', STEP = 'raptor-port/scripts/plan-gate-count.mjs', WALK = 'raptor-port/scripts/handpass/w1.mjs'
const lines = (n, x = 'x') => Array.from({ length: n }, (_, i) => `${x} ${i} of ${n}`).join('\n') + '\n', DAY = 86400, T0 = 1766800000
/** A project of its own: `main` holds the step since T0; the clock of its commits goes on by a minute each. */
function project(name, fn) {
  test(name, async () => {
    const dir = mkdtempSync(join(tmpdir(), 'plancount-')).replace(/\\/g, '/'), p = { dir, at: T0 }
    p.git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', '-c', 'merge.conflictStyle=merge', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_AUTHOR_DATE: `${p.at} +0000`, GIT_COMMITTER_DATE: `${p.at} +0000` } }).trim()
    p.put = (f, t) => { mkdirSync(dirname(`${dir}/${f}`), { recursive: true }); writeFileSync(`${dir}/${f}`, t) }
    /** Files written, or taken away (null), and committed. */
    p.save = (files) => { p.at += 60; for (const [f, t] of Object.entries(files)) if (t === null) p.git('rm', '-q', f); else { p.put(f, t); p.git('add', '-f', f) } p.git('commit', '-qm', 'x', '--allow-empty'); return p.git('rev-parse', 'HEAD') }
    p.move = (a, b) => { p.at += 60; mkdirSync(dirname(`${dir}/${b}`), { recursive: true }); p.git('mv', a, b); p.git('commit', '-qm', 'moved') }
    p.on = (b, from) => { p.git('checkout', '-q', ...(from ? ['-b', b, from] : [b])); return p }
    p.join = (b) => { p.at += 60; p.git('merge', '-q', '--no-ff', '-m', 'join', b); return p }
    /** A merge of `b` with files written into its own commit, as a mended clash is. */
    p.mend = (b, files) => { p.at += 60; try { p.git('merge', '--no-ff', '--no-commit', b) } catch { /* it clashes, as it should */ } return p.save(files) }
    /** The slip of a cleared plan that names this line of files, committed; its path. */
    p.slip = (line, { branch = 'b', wrote = 0, more = {} } = {}) => { const text = `# The rights\n\nFiles it changes: ${line}\nDo not change ${STORE}.\n`, v = P.versionOf(text, branch), at = `${C.SLIPS}/${v}.md`; p.save({ [at]: P.slipOf({ copy: P.copyOf(text, branch), v, by: 'aaaaaaa1', wrote }), ...more }); return at }
    /** His word for what was open at that commit, committed. */
    p.word = (commit) => { const r = C.count(dir, 'main', commit); p.save({ [`${C.SLIPS}/his-word-${commit.slice(0, 10)}.md`]: P.wordSlip({ commit, lines: r.open, files: r.files.filter((f) => f.left).map((f) => f.file), ask: 'Unchecked: as he was shown it' }) }) }
    p.count = (tip = 'HEAD', o) => C.count(dir, 'main', tip, o); p.open = (...a) => p.count(...a).open
    /** GitHub's trial merge of the branch, and what the step says on it, four days after it came to main unless told otherwise. */
    p.step = (branch = 'b', { days = 4, ...o } = {}) => { p.git('checkout', '-q', '--detach', 'main'); p.join(branch); const r = C.docsGuard({ root: dir, now: (T0 + days * DAY) * 1000, ...o }); p.git('checkout', '-q', branch); return r }
    try {
      p.git('init', '-q', '-b', 'main'); p.save({ [PERMS]: lines(5, 'old'), [AUTH]: lines(5, 'old'), [STORE]: lines(5, 'old'), [LW]: lines(5, 'old'), [WALK]: lines(300, 'walk'), [STEP]: 'the step\n' }); p.on('b', 'main')
      await fn(p)
    } finally { rmSync(dir, { recursive: true, force: true }) }
  })
}
const more = (n, x) => lines(5, 'old') + lines(n, x)

/* ---------- the count ---------- */
project('41 uncovered lines of code are red, 40 green; notes, tests, style sheets and data count nothing', (p) => {
  p.save({ [PERMS]: more(40), 'raptor-port/src/state/perms.test.ts': lines(90), 'raptor-port/docs/a.md': lines(90), 'raptor-port/src/ui/x.css': lines(90), 'raptor-port/src/engine/seed.json': lines(90) }); assert.equal(p.open(), 40)
  const green = p.step(); assert.equal(green.code, 0, green.out); assert.match(green.out, /40/)
  p.save({ [AUTH]: more(1) }); const r = p.count(); assert.equal(r.open, 41); assert.deepEqual(r.files.map((f) => [f.file, f.left]), [[PERMS, 40], [AUTH, 1]])
  const red = p.step(); assert.equal(red.code, 1); assert.match(red.out, /NOT CHECKED[^\n]*41 lines of code \([^\n]*state\/perms\.ts/); assert.match(red.out, /Files it changes:/); assert.match(red.out, /start it unchecked/)
})
project('the count is of the branch, whoever wrote it, and of the larger of added and taken away; the same lines written twice count once', (p) => {
  p.save({ [PERMS]: more(25) }); p.save({ [PERMS]: lines(5, 'old') }); p.save({ [PERMS]: more(25) }); assert.equal(p.open(), 25)
  p.save({ [STORE]: 'one\ntwo\n' }); assert.equal(p.open(), 30)   // five taken away, two written
  p.on('c', 'main').save({ [PERMS]: null }); assert.equal(p.open(), 5)
})
project('lines only set in or out count nothing', (p) => {
  p.on('main').save({ [PERMS]: lines(90) }); p.on('c', 'main').save({ [PERMS]: lines(90).replace(/^/gm, '  ') + 'one\n' }); assert.equal(p.open(), 1)
})
project('main brought in, a rebase, a base left behind: none of it adds a line of main\'s own', (p) => {
  p.save({ [PERMS]: more(10) }); p.on('main').save({ [STORE]: more(300) }); assert.equal(p.open('b'), 10)
  p.on('b').join('main'); assert.equal(p.open(), 10); p.on('c', 'b~1'); p.git('rebase', '-q', 'main'); assert.equal(p.open(), 10)
  p.on('main').save({ [AUTH]: more(200) }); assert.match(p.step().out, /\b10\b/)   // a stale base, on GitHub's own trial merge
})
project('a file moved counts whole, under the name it had and the one it has: so does a walk\'s script that comes to stand among the project\'s own', (p) => {
  p.move(AUTH, 'raptor-port/src/state/sign.ts'); assert.deepEqual(p.count().files.map((f) => [f.file, f.lines]).sort(), [[AUTH, 5], ['raptor-port/src/state/sign.ts', 5]])
  p.on('c', 'main').move(WALK, 'raptor-port/scripts/w1.mjs'); assert.equal(p.open(), 300); assert.equal(p.step('c').code, 1)
})
project('a new app file nobody has listed counts, one of words too; so do the guards and scripts that keep the project; held copies, timings and one walk\'s scripts do not', (p) => {
  p.save({ 'raptor-port/src/newtab/deep/any.tsx': lines(7), 'raptor-port/src/ui/words.ts': lines(5) }); assert.equal(p.open(), 12); p.save({ 'raptor-port/src/newtab/deep/any.tsx': null, 'raptor-port/src/ui/words.ts': null })
  p.save({ '.github/workflows/deploy.yml': lines(9), 'raptor-port/scripts/ci/checks-passed.mjs': lines(9), 'raptor-port/scripts/docsize.mjs': lines(9), 'raptor-port/scripts/records-merge.mjs': lines(9), 'raptor-port/scripts/live-check.mjs': lines(9) }); assert.equal(p.open(), 45)
  p.save({ 'raptor-port/scripts/ci/deploy.held.yml': lines(99), 'raptor-port/scripts/handpass/w2.mjs': lines(99), 'raptor-port/scripts/ci/e2e-times.json': lines(99) }); assert.equal(p.open(), 45)
})
project('a branch of very many files is counted', (p) => {
  for (let i = 0; i < 700; i++) p.put(`raptor-port/src/ui/a-rather-long-name-of-a-screen-file/number-${i}.ts`, 'one\n'); p.git('add', '-f', 'raptor-port'); const c = p.save({}); assert.equal(p.open(), 700); p.word(c); assert.equal(p.open(), 0)
})

/* ---------- what a cleared plan covers ---------- */
project('a slip covers the files its own text names, and no other; the count names it, its files and the lines, and says whether it came before the code', (p) => {
  const at = p.slip(`${PERMS}, ${FINAL}`); p.save({ [PERMS]: more(120), [AUTH]: more(41) }); const r = p.count(); assert.equal(r.open, 41); assert.deepEqual(r.slips.map((s) => [s.path, s.lines, s.wrote, s.no]), [[at, 120, 0, null]])
  const { out, code } = p.step(); assert.equal(code, 1); assert.ok(out.includes(`Cleared: ${at}`), out); assert.match(out, /perms\.ts[^\n]*120 lines, cleared before the code\./); assert.doesNotMatch(out.split('\n').find((l) => /NOT CHECKED/.test(l)), /perms\.ts/)
  p.save({ [AUTH]: more(40) }); assert.equal(p.step().code, 0)
  p.on('c', 'main'); p.slip(PERMS, { wrote: 60, more: { [PERMS]: more(80) } }); assert.match(p.step('c').out, /80 lines, cleared after 60 lines of its files were written\./)
})
project('a rebase after the clearance, and main brought in, change nothing of what a plan covers', (p) => {
  p.slip(PERMS); p.save({ [PERMS]: more(80) }); p.on('main').save({ [AUTH]: more(9) }); p.on('b').join('main'); assert.equal(p.open(), 0); p.on('c', 'b~1'); p.git('rebase', '-q', 'main'); assert.equal(p.open(), 0); assert.equal(p.count().slips[0].lines, 80)
})
project('a slip whose text is no longer the one that was cleared covers nothing, one line joined to the next among it; nor does one that cannot be read', (p) => {
  const at = p.slip(PERMS), text = p.git('show', `HEAD:${at}`); p.save({ [at]: text.replace('\nDo not', ' Do not'), [STORE]: more(55) }); const r = p.count(); assert.equal(r.open, 55); assert.match(r.slips[0].no, /not the one that was cleared/); assert.match(p.step().out, /covers nothing: its text is not the one/)
  for (const bad of ['', '{', 'Cleared: V-00000000 by helper aaaaaaa1, 0 lines of its files written before', text.replace('Build: b', 'Build: c')]) { p.save({ [at]: bad }); assert.equal(p.open(), 55, bad) }
})
project('a short path on a plan\'s line covers neither of the two stores it could mean', (p) => { p.slip('state/store.ts'); p.save({ [LW]: more(55) }); assert.equal(p.open(), 55) })
project('a slip is spent by its merge: on main already it covers nothing; a branch joined into another brings its own', (p) => {
  const at = p.slip(PERMS, { more: { [PERMS]: more(60) } }); p.on('main').join('b'); p.on('c', 'main').save({ [PERMS]: more(60) + lines(60, 'second') }); assert.equal(p.open(), 60); assert.deepEqual(p.count().slips, [])
  p.save({ [at.replace('.md', '-2.md')]: p.git('show', `HEAD:${at}`) + '\n' }); assert.equal(p.open(), 0)
  p.on('side', 'main'); p.slip(AUTH, { branch: 'side', more: { [AUTH]: more(70) } }); p.on('d', 'main').save({ [STORE]: more(1) }); p.join('side'); assert.equal(p.open(), 1)
})
project('lived with, and said by the count: what a merge adds to a file that a plan names goes under that plan', (p) => {
  p.on('side', 'main'); p.slip(PERMS, { branch: 'side' }); p.save({ [PERMS]: more(50) }); p.on('b').mend('side', { [PERMS]: more(50) + lines(70, 'extra') }); assert.equal(p.open(), 0); assert.match(p.step().out, /perms\.ts: 120 lines/)
})

/* ---------- his word ---------- */
project('his word covers the lines he was asked about, through a merge of main that touched the same file, and none written later', (p) => {
  p.word(p.save({ [PERMS]: more(60) })); assert.equal(p.open(), 0); p.on('main').save({ [PERMS]: 'a new top\n' + lines(5, 'old') }); p.on('b').join('main')
  const { code, out } = p.step(); assert.equal(code, 0, out); assert.match(out, /NOT CHECKED, ON HIS WORD[^\n]*60 lines/)
  p.save({ [PERMS]: 'a new top\n' + lines(5, 'old') + lines(60).replace('x 7 of 60', 'mended') }); assert.equal(p.open(), 1); p.save({ [AUTH]: more(41) }); assert.equal(p.open(), 42); assert.equal(p.step().code, 1)
  p.save({ [FINAL]: 'x 8 of 60\n'.repeat(30) }); assert.equal(p.open(), 72)   // a line he let by, written thirty times more
})
project('after a rebase his word is void, and the count says to ask him again; so it is when the commit he was asked about is amended', (p) => {
  const c = p.save({ [PERMS]: more(60) }); p.save({ [STORE]: more(41) }); p.word(c); assert.equal(p.open(), 41); p.on('main').save({ 'n.md': 'x\n' }); p.on('b'); p.git('rebase', '-q', 'main'); assert.equal(p.open(), 101); assert.match(p.count().slips[0].no, /ask him again/); assert.equal(p.step().code, 1)
  const d = p.on('c', 'main').save({ [PERMS]: more(60) }); p.put(FINAL, lines(500, 'later')); p.git('add', '-A'); p.git('commit', '-q', '--amend', '-m', 'x'); p.save({ [`${C.SLIPS}/his.md`]: P.wordSlip({ commit: d, lines: 60, files: [PERMS], ask: 'x' }) }); assert.equal(p.open(), 560)
})
project('after his word, lines written into a merge count: a clash mended with more, a new file of the merge\'s own commit', (p) => {
  p.word(p.save({ [PERMS]: more(60), [STORE]: lines(5, 'other') })); p.on('main').save({ [STORE]: lines(9, 'new') }); p.on('b').mend('main', { [STORE]: lines(9, 'new') + lines(41, 'followup') }); assert.equal(p.open(), 41); assert.equal(p.step().code, 1)
  p.on('c', 'main'); p.word(p.save({ [PERMS]: more(55) })); p.on('main').save({ 'n.md': 'base\n' }); p.on('c').mend('main', { [FINAL]: lines(62, 'added') }); assert.equal(p.open(), 62)
})
project('after his word, a file renamed once or twice hides nothing', (p) => {
  p.word(p.save({ [PERMS]: more(50) })); p.save({ 'raptor-port/src/ui/draft.ts': lines(500, 'later') }); p.move('raptor-port/src/ui/draft.ts', FINAL); assert.equal(p.open(), 500)
  p.on('main').save({ 'raptor-port/src/a.ts': lines(200, 'a') }); p.on('c', 'main'); p.word(p.save({ [PERMS]: more(50) })); p.move('raptor-port/src/a.ts', 'raptor-port/src/b.ts'); p.save({ 'raptor-port/src/b.ts': lines(200, 'a') + lines(59, 'new') }); p.move('raptor-port/src/b.ts', 'raptor-port/src/c.ts'); assert.equal(p.step('c').code, 1)
})
project('his word is for the lines no plan covered then, not for the rest', (p) => {
  const at = p.slip(PERMS); p.save({ [PERMS]: more(200) }); p.word(p.save({ [STORE]: more(60) })); assert.equal(p.open(), 0); p.save({ [at]: null }); assert.equal(p.open(), 200)
})

/* ---------- the step ---------- */
project('for three days after it came to main the step says what it would do and stays green; not on main yet, the same', (p) => {
  p.save({ [PERMS]: more(41) }); const early = p.step('b', { days: 2.9 }); assert.equal(early.code, 0); assert.match(early.out, /41 lines[\s\S]*only counts until 2025-12-30/); assert.equal(p.step('b', { days: 3.1 }).code, 1)
  p.on('main').save({ [STEP]: null }); p.save({ [STEP]: 'back again\n' }); assert.equal(p.step('b', { days: 3.1 }).code, 1)   // its first day counts
})
test('the step on a main that never held it: green, and says so', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plancount-')).replace(/\\/g, '/'), git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: ['ignore', 'pipe', 'pipe'] })
  try {
    git('init', '-q', '-b', 'main'); git('commit', '-qm', 'x', '--allow-empty'); git('checkout', '-qb', 'b'); mkdirSync(`${dir}/raptor-port/src/state`, { recursive: true }); writeFileSync(`${dir}/${PERMS}`, lines(41)); git('add', '-f', '.'); git('commit', '-qm', 'y'); git('checkout', '-q', 'main'); git('merge', '-q', '--no-ff', '-m', 'z', 'b')
    const r = C.docsGuard({ root: dir, now: Date.now() }); assert.equal(r.code, 0); assert.match(r.out, /41 lines[\s\S]*not on main yet/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
project('the multi-squadron build is printed and never refused, until main holds it; any other branch is counted as ever', (p) => {
  const line = p.save({ 'raptor-port/docs/line.md': 'the line begins\n' }); p.save({ [STORE]: more(500) }); const r = p.step('b', { line }); assert.equal(r.code, 0); assert.match(r.out, /NOT CHECKED[^\n]*multi-squadron build/)
  p.on('c', 'main').save({ [PERMS]: more(41) }); assert.equal(p.step('c', { line }).code, 1); p.on('main').join('b'); p.on('d', 'main').save({ [PERMS]: more(41) }); assert.equal(p.step('d', { line }).code, 1)
})
project('the step breaking is red from its first day and says that nothing is lost; run by GitHub it reads its own folder and ends as it should', (p) => {
  p.save({ [PERMS]: more(41) }); for (const days of [1, 4]) { const r = C.docsGuard({ root: p.dir, now: (T0 + days * DAY) * 1000 }); assert.equal(r.code, 1); assert.match(r.out, /the plan check broke; nothing is lost/) }   // no trial merge stands here
  const r = p.step('b', { days: 1, fetch: () => { throw new Error('the download failed') } }); assert.equal(r.code, 1); assert.match(r.out, /the download failed/)
  p.git('checkout', '-q', '--detach', 'main'); p.join('b')
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('./plan-gate-count.mjs', import.meta.url))], { cwd: p.dir, encoding: 'utf8' })
  assert.equal(run.status, 1, run.stderr); assert.match(run.stdout, /41 lines of code/)
})
project('what the count will read is fetched in one go before it is read: the branch\'s own, and what he was asked about', (p) => {
  const asked = [], c = p.save({ [PERMS]: more(60) }); p.word(c); p.count('HEAD', { fetch: (ids) => asked.push(ids) }); const id = p.git('rev-parse', `${c}:${PERMS}`); assert.equal(asked.length, 2); for (const ids of asked) assert.ok(ids.includes(id))
})

/* ---------- the workflow ---------- */
test('the step stands last in docs-guard, on a pull request alone, and asks nobody whether it is a draft', () => {
  const y = readFileSync(new URL('../../.github/workflows/docs-guard.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), last = y.slice(y.lastIndexOf('\n      - '))
  assert.match(last, /plan-gate-count\.mjs/); assert.match(last, /if: github\.event_name == 'pull_request'/); assert.doesNotMatch(y, /DRAFT|ready_for_review/); assert.match(y, /timeout-minutes: 12\n/)
})
