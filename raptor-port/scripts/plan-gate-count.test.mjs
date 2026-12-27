// [PLAN-GATE], his D4643: the count of a branch's lines of code and the step of docs-guard that rests on it, each case in a throwaway project of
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
    p.word = (commit) => { const r = C.count(dir, 'main', commit), at = `${C.SLIPS}/his-word-${commit.slice(0, 10)}.md`; p.save({ [at]: P.wordSlip({ commit, lines: r.open, files: r.files.filter((f) => f.left).map((f) => `${f.id} ${f.file}`), ask: 'Unchecked: as he was shown it' }) }); return at }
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
project('every space counts: two put to one inside words on screen, one taken away, a line set further in', (p) => {
  const labels = (a, first = '  ') => Array.from({ length: 50 }, (_, i) => `${first}const l${i} = "Label${a}${i}"`).join('\n') + '\n'
  p.on('main').save({ [PERMS]: labels('  ') }); p.on('c', 'main')
  for (const t of [labels(' '), labels(''), labels('  ', '    ')]) { p.save({ [PERMS]: t }); assert.equal(p.open(), 50) }
  assert.equal(p.step('c').code, 1)
})
project('a file of code in which git counts no lines is past a small fix, never none, and is named with the reason: one letter of no text, two bytes a letter, a mark in .gitattributes', (p) => {
  const red = (f) => { const { code, out } = p.step(); assert.equal(code, 1, out); assert.match(out, new RegExp(`41 in ${f}: git counts no lines in it`)); assert.match(out, /NOT CHECKED[^\n]*git counts no lines/) }
  p.save({ [FINAL]: `const SEP = '\u0000'\n` }); red(FINAL); p.save({ [FINAL]: null, 'raptor-port/scripts/a.ps1': Buffer.from('\ufeff' + lines(50), 'utf16le') }); red('raptor-port/scripts/a.ps1')
  p.save({ 'raptor-port/scripts/a.ps1': null, [FINAL]: lines(3), '.gitattributes': 'raptor-port/src/ui/** -diff\n' }); red(FINAL); p.slip(FINAL); assert.equal(p.step().code, 0)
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
project('the page the app starts from and what builds it count too, though they stand beside its code; a plan can name them', (p) => {
  const its = ['raptor-port/index.html', 'raptor-port/vite.config.ts']; p.save({ [its[0]]: lines(41), [its[1]]: lines(9), 'raptor-port/other.html': lines(9), 'raptor-port/src/a.html': lines(9) }); assert.deepEqual(p.count().files.map((f) => f.file), its); assert.equal(p.step().code, 1)
  p.slip(its.join(', ')); assert.equal(p.open(), 0)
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
project('a slip that main holds is spent on every branch: work copied to a second branch, not merged, brings it along for nothing', (p) => {
  const at = p.slip(PERMS, { more: { [PERMS]: more(60) } }), text = p.git('show', `HEAD:${at}`) + '\n'; p.on('two', 'main').save({ [at]: text, [PERMS]: more(400, 'new') }); assert.equal(p.open(), 0)
  p.on('main').join('b'); assert.equal(p.open('two'), 400); assert.deepEqual(p.count('two').slips, [])
})
project('lived with, and said by the count: what a merge adds to a file that a plan names goes under that plan', (p) => {
  p.on('side', 'main'); p.slip(PERMS, { branch: 'side' }); p.save({ [PERMS]: more(50) }); p.on('b').mend('side', { [PERMS]: more(50) + lines(70, 'extra') }); assert.equal(p.open(), 0); assert.match(p.step().out, /perms\.ts: 120 lines/)
})

/* ---------- his word ---------- */
project('his word covers each file that stands, whole, as it did when he was asked, one taken away among them; a file changed since counts whole', (p) => {
  p.word(p.save({ [PERMS]: more(60), [AUTH]: null })); assert.equal(p.open(), 0); const { code, out } = p.step(); assert.equal(code, 0, out); assert.match(out, /NOT CHECKED, ON HIS WORD[^\n]*65 lines/)
  p.save({ [STORE]: more(41) }); assert.equal(p.open(), 41); assert.equal(p.step().code, 1); p.save({ [STORE]: lines(5, 'old'), [PERMS]: more(61) }); assert.equal(p.open(), 61)
  p.save({ [PERMS]: more(60), [AUTH]: lines(2) }); assert.equal(p.open(), 5); p.save({ [PERMS]: more(70), [AUTH]: lines(2) }); assert.match(p.step().out, /ON HIS WORD[^\n]*0 lines, for no file he was asked about stands as it did/)
})
project('his word does not travel: the same lines in another file count whole, and a second word covers them there', (p) => {
  p.word(p.save({ [PERMS]: more(60) })); const c = p.save({ [PERMS]: lines(5, 'old'), [FINAL]: lines(60) + lines(39, 'extra') }); assert.equal(p.open(), 99); assert.equal(p.step().code, 1); p.word(c); assert.equal(p.open(), 0)
})
project('no history: a rebase, a squash and main brought in leave his word where the files stand as they did; main in the same file, or a merge\'s own lines, do not', (p) => {
  p.word(p.save({ [PERMS]: more(60) })); p.on('main').save({ [STORE]: more(9) }); p.on('b').join('main'); assert.equal(p.open(), 0); p.on('c', 'b~1'); p.git('rebase', '-q', 'main'); assert.equal(p.open(), 0); p.git('reset', '-q', '--soft', 'main'); p.git('commit', '-qm', 'one'); assert.equal(p.open(), 0)
  p.on('b').on('main').save({ [AUTH]: lines(9, 'new') }); p.on('b').mend('main', { [FINAL]: lines(62, 'added') }); assert.equal(p.open(), 62); p.save({ [FINAL]: null }); p.on('main').save({ [PERMS]: 'a new top\n' + lines(5, 'old') }); p.on('b').join('main'); assert.equal(p.open(), 60)
})
project('GitHub counts what comes into main, not the branch: main changed the same file meanwhile, so his word for it as it stood covers nothing there', (p) => {
  p.word(p.save({ [PERMS]: more(60) })); p.on('main').save({ [PERMS]: '// another job\n' + lines(5, 'old') }); p.on('b').save({ 'raptor-port/docs/a.md': 'ready' }); assert.equal(p.open(), 0)
  const { code, out } = p.step(); assert.equal(code, 1, out); assert.match(out, /60 lines of code, all of them[\s\S]*0 lines, for no file he was asked about stands/); assert.match(out, /bring main in first/)
  p.on('b').join('main'); assert.equal(p.open(), 60); p.word(p.git('rev-parse', 'HEAD')); assert.equal(p.step().code, 0)
})
project('his word is for the files no plan covered then, not for the rest; a slip of his that cannot be read covers nothing', (p) => {
  const at = p.slip(PERMS); p.save({ [PERMS]: more(200) }); const his = p.word(p.save({ [STORE]: more(60) })); assert.equal(p.open(), 0); p.save({ [at]: null }); assert.equal(p.open(), 200)
  p.save({ [his]: p.git('show', `HEAD:${his}`).replace('He was asked', 'He said') }); assert.equal(p.open(), 260)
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
project('the step breaking is red from its first day and says that nothing is lost; run by GitHub it reads its own folder and ends as it should', (p) => {
  p.save({ [PERMS]: more(41) }); for (const days of [1, 4]) { const r = C.docsGuard({ root: p.dir, now: (T0 + days * DAY) * 1000 }); assert.equal(r.code, 1); assert.match(r.out, /the plan check broke; nothing is lost/) }   // no trial merge stands here
  const r = p.step('b', { days: 1, fetch: () => { throw new Error('the download failed') } }); assert.equal(r.code, 1); assert.match(r.out, /the download failed/)
  p.git('checkout', '-q', '--detach', 'main'); p.join('b')
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('./plan-gate-count.mjs', import.meta.url))], { cwd: p.dir, encoding: 'utf8' })
  assert.equal(run.status, 1, run.stderr); assert.match(run.stdout, /41 lines of code/)
})
project('what the count will read is fetched in one go before it is read: his word among it or not', (p) => {
  const asked = [], c = p.save({ [PERMS]: more(60) }); p.word(c); p.count('HEAD', { fetch: (ids) => asked.push(ids) }); const id = p.git('rev-parse', `${c}:${PERMS}`); assert.equal(asked.length, 1); assert.ok(asked[0].includes(id))
})

/* ---------- the workflow ---------- */
test('the step stands last in docs-guard, on a pull request alone, and asks nobody whether it is a draft', () => {
  const y = readFileSync(new URL('../../.github/workflows/docs-guard.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), last = y.slice(y.lastIndexOf('\n      - '))
  assert.match(last, /plan-gate-count\.mjs/); assert.match(last, /if: github\.event_name == 'pull_request'/); assert.doesNotMatch(y, /DRAFT|ready_for_review/); assert.match(y, /timeout-minutes: 15\n/)
})
