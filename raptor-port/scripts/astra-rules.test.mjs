// Tests for astra-rules.mjs, the rules loader (his D3942, 12 Dec 26, [ASTRA-RULES-LOADER]). Run:
//   node --test raptor-port/scripts/astra-rules.test.mjs        (the Docs guard runs it on every pull request)
// The job tests read the LIVE rules files, so a rules page whose `paths:` stop covering its own area fails here.
// The glob table was cross-checked against picomatch 4 (dot: true) on 12 Dec 26, as were all 260 live patterns over
// every file in the repo (no difference); the Docs guard installs no packages, so the table stands in for picomatch.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { globToRegExp, frontPaths, normalisePath, readRules, pagesFor, itemText, unscopedOthers, GENERAL, DESIGN, BEGIN, END } from './astra-rules.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = execFileSync('git', ['-C', HERE, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
const SCRIPT = join(HERE, 'astra-rules.mjs')
const RULES = readRules(ROOT)
const paths = (files, opts) => pagesFor(files, RULES, opts).pages.map(p => p.path)

/* ---------- the matcher ---------- */

test('globs match as picomatch does', () => {
  const table = [
    ['raptor-port/src/**', 'raptor-port/src/ui/a/b.tsx', true],
    ['raptor-port/src/**', 'raptor-port/srcx/a.ts', false],
    ['**', 'any/thing.md', true],
    ['raptor-port/docs/**/*tracker*', 'raptor-port/docs/tracker.md', true],
    ['raptor-port/docs/**/*tracker*', 'raptor-port/docs/a/b/my-tracker-notes.md', true],
    ['raptor-port/docs/**/*tracker*', 'raptor-port/docs/tracker/a.md', false],
    ['raptor-port/docs/**/*lw-*/**', 'raptor-port/docs/a/x-lw-y/z/q.md', true],
    ['raptor-port/docs/**/*lw-*/**', 'raptor-port/docs/lw-a.md', false],
    ['raptor-port/e2e/*leavewar*', 'raptor-port/e2e/step4-leavewar.spec.ts', true],
    ['raptor-port/e2e/*leavewar*', 'raptor-port/e2e/sub/leavewar.spec.ts', false],
    ['raptor-port/src/ui/Inputs*.tsx', 'raptor-port/src/ui/InputsPage.tsx', true],
    ['raptor-port/src/ui/Inputs*.tsx', 'raptor-port/src/ui/InputsPage.ts', false],
    ['raptor-port/src/**/*Oil*', 'raptor-port/src/OilPanel.tsx', true],
    ['raptor-port/src/**/*Oil*', 'raptor-port/src/ui/x/OilPanel.tsx', true],
    ['raptor-port/src/ui/board-html.ts', 'raptor-port/src/ui/board-htmlXts', false],
    ['a/?.md', 'a/b.md', true],
    ['a/?.md', 'a/bb.md', false],
    ['.claude/skills/impeccable/**', '.claude/skills/impeccable/SKILL.md', true],
  ]
  for (const [g, f, want] of table) assert.equal(globToRegExp(g).test(f), want, `${g} vs ${f}`)
})

test('a glob it cannot read is refused, never guessed', () => {
  for (const g of ['a/{b,c}.ts', 'a/[ab].ts', '!a/b.ts']) assert.throws(() => globToRegExp(g), /unsupported glob/)
})

test('every live rules pattern is one the matcher reads', () => {
  let n = 0
  for (const r of RULES) for (const p of r.paths || []) { globToRegExp(p); n++ }
  assert.ok(n > 100, `only ${n} patterns read — the front matter reader may have stopped early`)
})

/* ---------- the front matter ---------- */

test('front matter: paths read, comments and other keys skipped, no front matter = always loaded', () => {
  assert.equal(frontPaths('# Title\n\ntext'), null)
  assert.deepEqual(frontPaths('---\npaths:\n  - a/**\n  # a note\n  - "b/*.ts"\n  - c.md   # why\n---\nbody'), ['a/**', 'b/*.ts', 'c.md'])
  assert.deepEqual(frontPaths('---\r\npaths:\r\n  - a/**\r\nother: x\r\n  - not-a-path\r\n---\r\n'), ['a/**'])
  assert.throws(() => frontPaths('---\npaths: [a, b]\n---\n'), /block list/)
  assert.equal(frontPaths('---\nname: x\n---\n'), null)
})

test('paths are written as the rules lists write them', () => {
  const root = 'C:\\repo'
  assert.equal(normalisePath('./raptor-port/src/a.ts', root), 'raptor-port/src/a.ts')
  assert.equal(normalisePath('raptor-port\\src\\a.ts', root), 'raptor-port/src/a.ts')
})

/* ---------- the three jobs the item names, on the live rules ---------- */

test('a Leave War job gets the general page first, the Leave War pages and its seams', () => {
  const p = paths(['raptor-port/src/leavewar/absences.ts'])
  assert.equal(p[0], GENERAL)
  for (const want of ['.claude/rules/decisions/leave-war.md', '.claude/rules/seams/leave-war.md', '.claude/rules/decisions/oil.md', '.claude/rules/raptor-executor.md']) assert.ok(p.includes(want), want)
  assert.ok(!p.includes('.claude/rules/decisions/tracker.md'))
})

test('a Tracker job gets the Tracker pages and not the Leave War ones', () => {
  const p = paths(['raptor-port/src/tracker/app/fileStore.js'])
  assert.equal(p[0], GENERAL)
  for (const want of ['.claude/rules/decisions/tracker.md', '.claude/rules/seams/tracker.md']) assert.ok(p.includes(want), want)
  assert.ok(!p.includes('.claude/rules/decisions/leave-war.md'))
})

test('a schedule-page job gets the scheduler page and the design rules', () => {
  const p = paths(['raptor-port/src/ui/SchedBoard.tsx'])
  assert.equal(p[0], GENERAL)
  for (const want of ['.claude/rules/decisions/scheduler.md', ...DESIGN]) assert.ok(p.includes(want), want)
  assert.ok(!p.includes('.claude/rules/decisions/tracker.md'))
})

test('a file shared by two areas brings both; each page once', () => {
  const p = paths(['raptor-port/src/state/store.ts', 'raptor-port/src/ui/Shell.tsx'])
  for (const want of ['.claude/rules/seams/leave-war.md', '.claude/rules/seams/tracker.md', '.claude/rules/decisions/scheduler.md']) assert.ok(p.includes(want), want)
  assert.equal(new Set(p).size, p.length)
})

test('screen work named only by documents: --screen adds the design rules, without it only the general page', () => {
  const doc = ['raptor-port/docs/walk-ledger.md']
  const plain = pagesFor(doc, RULES)
  assert.deepEqual(plain.pages.map(p => p.path), [GENERAL])
  assert.deepEqual(plain.uncovered, doc)
  const screen = paths(doc, { screen: true })
  for (const d of DESIGN) assert.ok(screen.includes(d), d)
})

test('the always-loaded rules files are named, never carried twice', () => {
  const others = unscopedOthers(RULES)
  assert.ok(others.includes('.claude/rules/plain-language.md'))
  assert.ok(!others.includes(GENERAL))
})

test('a backlog item comes with its own section and its look-only rows', () => {
  const it = itemText(ROOT, 'BANNER-OLD-FINDS')
  assert.match(it.section, /^### \[BANNER-OLD-FINDS\]/)
  assert.ok(!it.section.includes('\n### ['), 'the section stops at the next item')
  assert.ok(it.rows.length >= 1 && it.rows.every(r => r.includes('Look only: [BANNER-OLD-FINDS]')))
  assert.throws(() => itemText(ROOT, 'NO-SUCH-ITEM-XYZ'), /no item/)
})

/* ---------- the command, end to end ---------- */

const run = (args, cwd = ROOT) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: 'utf8' })

test('the order is written with every page whole, the general page first, byte for byte', () => {
  const dir = mkdtempSync(join(tmpdir(), 'astra-rules-'))
  try {
    const order = join(dir, 'order.md'), out = join(dir, 'full.md')
    writeFileSync(order, '# Work order\n\nDo the job.\n')
    const r = run(['--order', order, '--out', out, 'raptor-port/src/tracker/app/fileStore.js'])
    assert.equal(r.status, 0, r.stderr)
    const text = readFileSync(out, 'utf8')
    assert.ok(text.startsWith('# Work order\n\nDo the job.\n'))
    const want = paths(['raptor-port/src/tracker/app/fileStore.js'])
    const begins = [...text.matchAll(new RegExp('^' + BEGIN + '(.+)$', 'gm'))].map(m => m[1])
    assert.deepEqual(begins, want)
    for (const p of want) {
      const body = text.slice(text.indexOf(BEGIN + p + '\n') + (BEGIN + p + '\n').length, text.indexOf('\n' + END + p))
      assert.equal(body, readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n').trimEnd(), `${p} carried whole`)
    }
    // run again on its own output: refused, so a rules section is never doubled or left stale inside an order
    const again = run(['--order', out, '--out', join(dir, 'twice.md'), 'raptor-port/src/tracker/app/fileStore.js'])
    assert.equal(again.status, 2)
    assert.match(again.stderr, /already carries/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('it refuses to run with nothing to go on', () => {
  assert.match(run([]).stderr, /name the files/)
  assert.match(run(['--order', 'x.md', 'raptor-port/src/ui/SchedBoard.tsx']).stderr, /go together/)
  assert.match(run(['--bogus']).stderr, /unknown option/)
})

test('a path given from inside raptor-port/ is read from where the command runs', () => {
  const r = run(['src/tracker/app/fileStore.js'], join(ROOT, 'raptor-port'))
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /decisions\/tracker\.md/)
})
