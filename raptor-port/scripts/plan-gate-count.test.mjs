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
import { HIS_WORDS, versionOf } from './plan-gate-lib.mjs'

const PERMS = 'raptor-port/src/state/perms.ts', AUTH = 'raptor-port/src/state/auth.ts', STORE = 'raptor-port/src/state/store.ts', PLAN = 'raptor-port/docs/superpowers/plans/rights.md', STEP = 'raptor-port/scripts/plan-gate-count.mjs'
const lines = (n, x = 'x') => Array.from({ length: n }, (_, i) => `${x} ${i} of ${n}`).join('\n') + '\n', DAY = 86400, T0 = 1766800000
/** A project of its own: `main` holds the step since T0; the clock of its commits goes on by a minute each. */
function project(name, fn) {
  test(name, async () => {
    const dir = mkdtempSync(join(tmpdir(), 'plancount-')).replace(/\\/g, '/'), p = { dir, at: T0 }
    p.git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', '-c', 'merge.conflictStyle=merge', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_AUTHOR_DATE: `${p.at} +0000`, GIT_COMMITTER_DATE: `${p.at} +0000` } }).trim()
    p.put = (f, t) => { mkdirSync(dirname(`${dir}/${f}`), { recursive: true }); writeFileSync(`${dir}/${f}`, t) }
    /** Files written, or taken away (null), and committed. */
    p.save = (files) => { p.at += 60; for (const [f, t] of Object.entries(files)) if (t === null) p.git('rm', '-q', f); else { p.put(f, t); p.git('add', '-f', f) } p.git('commit', '-qm', 'x', '--allow-empty'); return p.git('rev-parse', 'HEAD') }
    p.on = (b, from) => { p.git('checkout', '-q', ...(from ? ['-b', b, from] : [b])); return p }
    p.join = (b) => { p.at += 60; p.git('merge', '-q', '--no-ff', '-m', 'join', b); return p }
    /** The slip a cleared plan leaves, committed with other files if any. */
    p.slip = (n, files, more = {}, over = {}) => p.save({ [`${C.SLIPS}/${n}.json`]: JSON.stringify({ plan: PLAN, version: versionOf(`Build: b\n${p.plan}`), build: 'b', files, branch: 'b', by: 'aaaaaaa1', at: 1, ...over }), ...more })
    p.plan = `# The rights\n\nFiles it changes: ${PERMS}\n`
    p.open = (...a) => C.count(dir, 'main', a[0] ?? 'HEAD', a[1]).open
    /** GitHub's trial merge of the branch, and what the step says on it, four days after it came to main unless told otherwise. */
    p.step = (branch, { days = 4, ...o } = {}) => { p.git('checkout', '-q', '--detach', 'main'); p.join(branch); const r = C.docsGuard({ root: dir, now: (T0 + days * DAY) * 1000, ...o }); p.git('checkout', '-q', branch); return r }
    try {
      p.git('init', '-q', '-b', 'main'); p.save({ [PERMS]: lines(5, 'old'), [AUTH]: lines(5, 'old'), [STORE]: lines(5, 'old'), 'raptor-port/src/ui/x.ts': 'x\n', [STEP]: 'the step\n' }); p.on('b', 'main')
      await fn(p)
    } finally { rmSync(dir, { recursive: true, force: true }) }
  })
}
const more = (n, x) => lines(5, 'old') + lines(n, x)

/* ---------- the count ---------- */
project('41 uncovered lines of code are red, 40 green; notes, tests, style sheets and data count nothing', (p) => {
  p.save({ [PERMS]: more(40), 'raptor-port/src/state/perms.test.ts': lines(90), 'raptor-port/docs/a.md': lines(90), 'raptor-port/src/ui/x.css': lines(90), 'raptor-port/src/engine/seed.json': lines(90) }); assert.equal(p.open(), 40)
  const green = p.step('b'); assert.equal(green.code, 0, green.out); assert.match(green.out, /40/)
  p.save({ [AUTH]: more(1) }); const r = C.count(p.dir, 'main', 'HEAD'); assert.equal(r.open, 41); assert.deepEqual(r.files.map((f) => [f.file, f.left]), [[PERMS, 40], [AUTH, 1]])
  const red = p.step('b'); assert.equal(red.code, 1); assert.match(red.out, /NOT CHECKED[^\n]*41 lines of code \([^\n]*state\/perms\.ts/); assert.match(red.out, /Files it changes:/); assert.doesNotMatch(red.out, /risky place/); assert.match(red.out, /start it unchecked/)
})
project('the count is of the branch, whoever wrote it, and of the larger of added and taken away; the same lines written twice count once', (p) => {
  p.save({ [PERMS]: more(25) }); p.save({ [PERMS]: lines(5, 'old') }); p.save({ [PERMS]: more(25) }); assert.equal(p.open(), 25)
  p.save({ [STORE]: 'one\ntwo\n' }); assert.equal(p.open(), 30)   // five taken away, two written
})
project('lines only set in or out count nothing', (p) => {
  p.on('main').save({ [PERMS]: lines(90) }); p.on('c', 'main').save({ [PERMS]: lines(90).replace(/^/gm, '  ') + 'one\n' }); assert.equal(p.open(), 1)
})
project('main brought in, a rebase, a base left behind: none of it adds a line of main\'s own', (p) => {
  p.save({ [PERMS]: more(10) }); p.on('main').save({ [STORE]: more(300) }); assert.equal(p.open('b'), 10)
  p.on('b').join('main'); assert.equal(p.open(), 10); p.on('c', 'b~1'); p.git('rebase', '-q', 'main'); assert.equal(p.open(), 10)
  p.on('main').save({ [AUTH]: more(200) }); assert.match(p.step('b').out, /\b10\b/)   // a stale base, on GitHub's own trial merge
})
project('a file of code under another name counts, by what it was or by what it is; one moved and left as it was counts nothing', (p) => {
  mkdirSync(`${p.dir}/raptor-port/src/testing`); p.git('mv', AUTH, 'raptor-port/src/testing/sign.ts'); p.save({}); assert.equal(p.open(), 0)
  p.save({ 'raptor-port/src/testing/sign.ts': more(4) }); const [f] = C.count(p.dir, 'main', 'HEAD').files; assert.deepEqual([f.file, f.lines], ['raptor-port/src/testing/sign.ts', 4])
})
project('a rollback of 300 lines goes: a file put back as main once had it is not counted; a file taken away is', (p) => {
  p.on('main').save({ [PERMS]: more(300) }); p.save({ [PERMS]: more(300) + 'more\n' }); p.on('c', 'main').save({ [PERMS]: lines(5, 'old') })
  const r = C.count(p.dir, 'main', 'HEAD'); assert.equal(r.open, 0); assert.deepEqual(r.back, [PERMS])
  p.save({ [PERMS]: lines(5, 'old') + 'one line more\n' }); assert.equal(p.open(), 301)
  p.on('d', 'main').save({ [PERMS]: null }); assert.equal(p.open(), 306)
})
project('a new app file nobody has listed counts, one of words too; so do the guards and scripts that keep the project; held copies, timings and one walk\'s scripts do not', (p) => {
  p.save({ 'raptor-port/src/newtab/deep/any.tsx': lines(7), 'raptor-port/src/ui/words.ts': lines(5) }); assert.equal(p.open(), 12); p.save({ 'raptor-port/src/newtab/deep/any.tsx': null, 'raptor-port/src/ui/words.ts': null })
  p.save({ '.github/workflows/deploy.yml': lines(9), 'raptor-port/scripts/ci/checks-passed.mjs': lines(9), 'raptor-port/scripts/docsize.mjs': lines(9), 'raptor-port/scripts/records-merge.mjs': lines(9), 'raptor-port/scripts/live-check.mjs': lines(9) }); assert.equal(p.open(), 45)
  p.save({ 'raptor-port/scripts/ci/deploy.held.yml': lines(99), 'raptor-port/scripts/handpass/w1.mjs': lines(99), 'raptor-port/scripts/ci/e2e-times.json': lines(99) }); assert.equal(p.open(), 45)
})

/* ---------- what a cleared plan covers ---------- */
project('a slip covers the files it lists, before it and after it on its own line, and no other; the count names the plan, its files and the lines', (p) => {
  p.save({ [PLAN]: p.plan, [PERMS]: more(60) }); p.slip('s', [PERMS], { [PERMS]: more(90) }); p.save({ [PERMS]: more(120), [AUTH]: more(41) })
  const r = C.count(p.dir, 'main', 'HEAD'); assert.equal(r.open, 41); assert.deepEqual(r.plans.map((x) => [x.plan, x.lines, x.changed, x.no]), [[PLAN, 120, false, null]])
  const { out, code } = p.step('b'); assert.equal(code, 1); assert.match(out, /rights\.md[^\n]*perms\.ts[^\n]*120 lines/); assert.doesNotMatch(out.split('\n').find((l) => /NOT CHECKED/.test(l)), /perms\.ts/)
  p.save({ [AUTH]: more(40) }); assert.equal(p.step('b').code, 0)
})
project('the count says whether a plan was cleared before the code, or after how many of its lines; what comes in the slip\'s own commit was written by then', (p) => {
  p.save({ [PLAN]: p.plan }); p.slip('s', [PERMS]); p.save({ [PERMS]: more(80) }); assert.match(p.step('b').out, /80 lines, cleared before the code\./)
  p.on('c', 'main').save({ [PLAN]: p.plan, [PERMS]: more(60) }); p.slip('s', [PERMS]); p.save({ [PERMS]: more(60) + lines(20, 'then') }); assert.match(p.step('c').out, /80 lines, cleared after 60 of its 80 lines were written\./)
  p.on('d', 'main').save({ [PLAN]: p.plan }); p.slip('s', [PERMS], { [PERMS]: more(50) }); assert.match(p.step('d').out, /cleared after 50 of its 50 lines/)
})
project('a branch of very many files is counted: their names together are too long for one command', (p) => {
  for (let i = 0; i < 700; i++) p.put(`raptor-port/src/ui/a-rather-long-name-of-a-screen-file/number-${i}.ts`, 'one\n'); p.git('add', '-f', 'raptor-port'); p.save({}); assert.equal(p.open(), 700)
})
project('a plan changed since it was cleared covers still, and the count says so; one whose text stands nowhere covers nothing', (p) => {
  p.save({ [PLAN]: p.plan, [PERMS]: more(60) }); p.slip('s', [PERMS]); p.save({ [PLAN]: p.plan + 'More.\n' })
  const r = C.count(p.dir, 'main', 'HEAD'); assert.equal(r.open, 0); assert.equal(r.plans[0].changed, true); assert.match(p.step('b').out, /changed since it was cleared/)
  p.on('c', 'main').save({ [PLAN]: p.plan + 'Another text.\n', [PERMS]: more(60) }); p.slip('s', [PERMS])
  const no = C.count(p.dir, 'main', 'HEAD'); assert.equal(no.open, 60); assert.match(no.plans[0].no, /stands in no commit/)
  p.on('d', 'main').save({ [PERMS]: more(60), [`${C.SLIPS}/broken.json`]: '{' }); assert.equal(p.open(), 60); assert.match(C.count(p.dir, 'main', 'HEAD').plans[0].no, /cannot be read/)
})
project('a slip is spent by its merge: on main already it covers nothing, taken off main since or not; a plan built over two pull requests leaves one in each', (p) => {
  p.save({ [PLAN]: p.plan, [PERMS]: more(60) }); p.slip('s-1', [PERMS]); p.on('main').join('b'); p.on('c', 'main').save({ [PERMS]: more(60) + lines(60, 'second') }); assert.equal(p.open(), 60)
  p.slip('s-2', [PERMS]); assert.equal(p.open(), 0)   // the plan itself stands on main alone by now
  p.on('main').save({ [`${C.SLIPS}/s-1.json`]: null }); p.on('d', 'main'); p.slip('s-1', [PERMS], { [PERMS]: more(200) }); assert.ok(p.open() > 40)
})
project('a branch joined into another brings its slip, for its own commits and not for the other\'s', (p) => {
  p.on('side', 'b').save({ [PLAN]: p.plan, [PERMS]: more(60) }); p.slip('s', [PERMS]); p.on('b').save({ [AUTH]: more(1) }); p.join('side'); assert.equal(p.open(), 1)
  // the same file, written on the branch that joined it: those lines count, up to the file's own sum
  p.save({ [PERMS]: more(60) + lines(45, 'mine') }); assert.equal(p.open(), 46)
  p.on('other', 'main').save({ [PERMS]: lines(50, 'above') + lines(5, 'old') }); p.join('side'); const [f] = C.count(p.dir, 'main', 'HEAD').files; assert.deepEqual([f.lines, f.left], [110, 50])
})

/* ---------- the multi-squadron line ---------- */
project('on the multi-squadron line a slip covers only what comes after it; the sum here is of the line\'s own commits since the check was switched on', (p) => {
  const line = p.save({ 'raptor-port/docs/line.md': 'the line begins\n' }); p.at = T0 - 9 * DAY; p.save({ [STORE]: more(500) }); p.at = T0 + DAY
  p.save({ [PLAN]: p.plan, [PERMS]: more(60) }); p.slip('s', [PERMS]); p.save({ [PERMS]: more(60) + lines(70, 'later') })
  const own = C.count(p.dir, 'main', 'HEAD', { line, own: true }); assert.equal(own.line, true); assert.equal(own.open, 60); assert.ok(!own.files.some((f) => f.file === STORE))
  assert.equal(C.count(p.dir, 'main', 'HEAD', { line }).open, 560)   // what GitHub counts, the moment it is to go live
  const draft = p.step('b', { line, draft: true }); assert.equal(draft.code, 0); assert.match(draft.out, /560[\s\S]*draft of the multi-squadron line/); assert.equal(p.step('b', { line }).code, 1)
  p.on('c', 'main').save({ [PERMS]: more(41) }); assert.equal(p.step('c', { line, draft: true }).code, 1)   // any other draft is counted like the rest
})

/* ---------- his word ---------- */
project('his word covers what the branch held when it was refused, through a merge of main and a rebase, and no later line of code', (p) => {
  const holds = p.save({ [PERMS]: more(60) }), word = { [`${C.SLIPS}/his.json`]: JSON.stringify({ word: HIS_WORDS, branch: 'b', holds, at: 1 }) }
  p.save(word); const r = C.count(p.dir, 'main', 'HEAD'); assert.equal(r.open, 0); assert.equal(r.his[0].lines, 60)
  p.on('main').save({ [STORE]: more(9) }); p.on('b').join('main'); const { code, out } = p.step('b'); assert.equal(code, 0); assert.match(out, /NOT CHECKED, ON HIS WORD[^\n]*60 lines/)
  p.save({ [AUTH]: more(41) }); assert.equal(p.open(), 41); assert.equal(p.step('b').code, 1)
  p.on('c', 'b~2'); p.git('rebase', '-q', 'main'); assert.equal(p.open(), 0)
})

/* ---------- git's answers, got together and kept (the guard's, plan-gate-ahead.mjs) ---------- */
// what is kept between two calls stands in the store as JSON: by way of JSON the test meets it as the program does
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the round trip is what is tested, not a copy
const plain = (r) => JSON.parse(JSON.stringify(r))
/** The count made with what was kept, held against the count made afresh: { r, kept, started }, how many times git was started for it. */
const both = async (p, was) => {
  const { ahead } = await import('./plan-gate-ahead.mjs'), a = await ahead(p.dir, 'main', 'HEAD', was), r = C.count(p.dir, 'main', 'HEAD', { own: true, ask: a.ask })
  assert.deepEqual(plain(r), plain(C.count(p.dir, 'main', 'HEAD', { own: true }))); return { r, kept: plain(a.keep()), started: a.started() }
}
/** Every answer kept made false: whoever still goes by one counts wrong. */
const spoilt = (kept) => ({ ...kept, answers: kept.answers.map(([k]) => [k, { status: 0, out: '' }]) })
project('what git said is kept by the commits it was asked of: a new head, a new base, a slip changed or gone, and it is asked again', async (p) => {
  p.save({ [PLAN]: p.plan, [PERMS]: more(90) }); p.slip('one', [PERMS]); let k = await both(p); assert.equal(k.r.open, 0)
  // the same head, base and slips: git is asked only which commits these are, and what was kept is what is gone by
  const same = await both(p, k.kept); assert.equal(same.started, 2)   // and the first commit of the multi-squadron line, which this pretend project has not: no answer, so none is kept
 ; const { ahead } = await import('./plan-gate-ahead.mjs'), bad = await ahead(p.dir, 'main', 'HEAD', spoilt(k.kept)); assert.notDeepEqual(plain(C.count(p.dir, 'main', 'HEAD', { own: true, ask: bad.ask })), plain(k.r))
  p.save({ [AUTH]: more(50) }); k = await both(p, k.kept); assert.equal(k.r.open, 50)                     // a new head
  p.save({ [`${C.SLIPS}/one.json`]: '{' }); k = await both(p, k.kept); assert.equal(k.r.open, 140)       // the slip changed
  p.save({ [`${C.SLIPS}/one.json`]: null }); k = await both(p, k.kept); assert.equal(k.r.plans.length, 0); assert.equal(k.r.open, 140)
  p.slip('two', [PERMS, AUTH]); k = await both(p, k.kept); assert.equal(k.r.open, 0)
  // a new base alone: main takes the slip in by another road, so it is spent, while the branch stands as it stood
  const text = p.git('show', `HEAD:${C.SLIPS}/two.json`); p.on('main').save({ [`${C.SLIPS}/two.json`]: text }); p.on('b'); k = await both(p, k.kept); assert.equal(k.r.open, 140); assert.equal(k.r.plans.length, 0)
  p.on('main').save({ [PERMS]: more(90) }); p.on('b'); k = await both(p, k.kept); assert.deepEqual(k.r.back, [PERMS]); assert.equal(k.r.open, 50)   // and a file put back as main now has it
})
project('no answer is kept that names a branch, nor one that failed; answers of an earlier head are gone once a newer is asked', async (p) => {
  p.save({ [PLAN]: p.plan, [PERMS]: more(90) }); const old = p.slip('one', [PERMS]); let k = await both(p); p.git('rm', '-q', PLAN); p.save({}); k = await both(p, k.kept)
  assert.ok(k.kept.answers.length); for (const [q, x] of k.kept.answers) { assert.doesNotMatch(q, /\bHEAD\b|(?:^|[\0.])main\b|rev-parse/); assert.ok(x.status === 0 || /merge-base/.test(q), q); assert.ok(!q.includes(old), q) }
})
project('the multi-squadron line, counted with what was kept, is counted the same', async (p) => {
  const { ahead } = await import('./plan-gate-ahead.mjs'), line = p.save({ [STORE]: more(300) }); p.at = T0 + 5 * DAY; p.save({ [PERMS]: more(60) }); let was
  for (let i = 0; i < 3; i++) { const a = await ahead(p.dir, 'main', 'HEAD', was), said = C.count(p.dir, 'main', 'HEAD', { own: true, line, ask: a.ask }); assert.deepEqual(plain(said), plain(C.count(p.dir, 'main', 'HEAD', { own: true, line }))); was = plain(a.keep()); p.save({ [AUTH]: more(10 + i) }) }
})

/* ---------- the step ---------- */
project('for three days after it came to main the step says what it would do and stays green; not on main yet, the same', (p) => {
  p.save({ [PERMS]: more(41) }); const early = p.step('b', { days: 2.9 }); assert.equal(early.code, 0); assert.match(early.out, /41 lines[\s\S]*only counts until 2025-12-30/); assert.equal(p.step('b', { days: 3.1 }).code, 1)
  p.on('main').save({ [STEP]: null }); p.on('main').save({ [STEP]: 'back again\n' }); assert.equal(p.step('b', { days: 3.1 }).code, 1)   // its first day counts
})
test('the step on a main that never held it: green, and says so', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plancount-')).replace(/\\/g, '/'), git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: ['ignore', 'pipe', 'pipe'] })
  try {
    git('init', '-q', '-b', 'main'); git('commit', '-qm', 'x', '--allow-empty'); git('checkout', '-qb', 'b'); mkdirSync(`${dir}/raptor-port/src/state`, { recursive: true }); writeFileSync(`${dir}/${PERMS}`, lines(41)); git('add', '-f', '.'); git('commit', '-qm', 'y'); git('checkout', '-q', 'main'); git('merge', '-q', '--no-ff', '-m', 'z', 'b')
    const r = C.docsGuard({ root: dir, now: Date.now() }); assert.equal(r.code, 0); assert.match(r.out, /41 lines[\s\S]*not on main yet/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
project('the step breaking is red and says that nothing is lost; run by GitHub it reads its own folder and ends as it should', (p) => {
  p.save({ [PERMS]: more(41) }); const r = C.docsGuard({ root: p.dir, now: (T0 + 4 * DAY) * 1000 })   // no trial merge stands here
  assert.equal(r.code, 1); assert.match(r.out, /the plan check broke; nothing is lost/)
  p.git('checkout', '-q', '--detach', 'main'); p.join('b')
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('./plan-gate-count.mjs', import.meta.url))], { cwd: p.dir, encoding: 'utf8', env: { ...process.env, PULL_IS_DRAFT: 'false' } })
  assert.equal(run.status, 1, run.stderr); assert.match(run.stdout, /41 lines of code/)
})

/* ---------- the workflow ---------- */
test('the step stands last in docs-guard, on a pull request alone, told whether it is a draft, and counts again when one is made ready', () => {
  const y = readFileSync(new URL('../../.github/workflows/docs-guard.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), last = y.slice(y.lastIndexOf('\n      - '))
  assert.match(last, /plan-gate-count\.mjs/); assert.match(last, /if: github\.event_name == 'pull_request'/); assert.match(last, /PULL_IS_DRAFT: \$\{\{ github\.event\.pull_request\.draft \}\}/)
  assert.match(y, /types: \[opened, synchronize, reopened, ready_for_review\]/); assert.match(y, /timeout-minutes: 12\n/)
})
