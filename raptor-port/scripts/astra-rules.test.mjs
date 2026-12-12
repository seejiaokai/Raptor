// Tests for astra-rules.mjs, the rules loader (his D3942, 12 Dec 26, [ASTRA-RULES-LOADER]). Run:
//   node --test raptor-port/scripts/astra-rules.test.mjs        (the Docs guard runs it on every pull request)
// Two halves. The LIVE tests read the real rules files: each named job's page list is stated in full, so a page whose
// `paths:` stop covering its area — or start covering another — fails here, not silently in Astra's next order. The
// FIXTURE tests build a small throwaway repo, so the loader's own behaviour is held whatever the live files hold.
// The glob table was cross-checked against picomatch 4 (dot: true) on 12 Dec 26, as were all 260 live patterns over
// every file in the repo (no difference); the Docs guard installs no packages, so the table stands in for picomatch.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { globToRegExp, frontPaths, readRules, pagesFor, itemText, unscopedSplit, repoPath, GENERAL, DESIGN, HEADING, BEGIN, END } from './astra-rules.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = execFileSync('git', ['-C', HERE, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
const SCRIPT = join(HERE, 'astra-rules.mjs')
const RULES = readRules(ROOT)
const live = (files, opts) => pagesFor(files, RULES, opts)

/* ---------- the matcher and the front matter ---------- */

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
    ['raptor-port/src/**/*Oil*', 'raptor-port/src/ui/oilpanel.tsx', false],
    ['raptor-port/src/ui/board-html.ts', 'raptor-port/src/ui/board-htmlXts', false],
    ['a/?.md', 'a/b.md', true],
    ['a/?.md', 'a/bb.md', false],
    ['.claude/skills/impeccable/**', '.claude/skills/impeccable/SKILL.md', true],
  ]
  for (const [g, f, want] of table) assert.equal(globToRegExp(g).test(f), want, `${g} vs ${f}`)
})

test('a glob it cannot read is refused, never guessed', () => {
  for (const g of ['a/{b,c}.ts', 'a/[ab].ts', '!a/b.ts', 'a/@(b|c).ts', 'a/+(b).ts', 'a/(b).ts']) assert.throws(() => globToRegExp(g), /unsupported glob/, g)
})

test('front matter: every list shape read; anything unreadable refused, never taken for "always loaded"', () => {
  assert.equal(frontPaths('# Title\n\ntext'), null)
  assert.equal(frontPaths('---\nname: x\n---\n'), null)
  assert.deepEqual(frontPaths('---\npaths:\n  - a/**\n  # a note\n  - "b/*.ts"\n  - c.md   # why\n---\nbody'), ['a/**', 'b/*.ts', 'c.md'])
  assert.deepEqual(frontPaths('---\npaths:\n- a/**\n- b/**\n---\n'), ['a/**', 'b/**'], 'a list at column 0')
  assert.deepEqual(frontPaths('---\r\npaths:\r\n  - a/**\r\nother: x\r\n---\r\n'), ['a/**'])
  assert.deepEqual(frontPaths("---\npaths:\n  - 'a #b/*.md'  # note\n---\n"), ['a #b/*.md'], 'a # inside quotes is the path')
  assert.throws(() => frontPaths('---\npaths: [a, b]\n---\n'), /block list/)
  assert.throws(() => frontPaths('---\npaths:\n  a/**\n---\n'), /unreadable line/)
  assert.throws(() => frontPaths('---\npaths:\n---\n'), /no items/)
  assert.throws(() => frontPaths('---\npaths:\n  - a/**\n'), /never closed/)
  assert.throws(() => frontPaths('---\npaths:\n  - "a/**\n---\n'), /unclosed quote/)
})

/* ---------- the live rules: the three jobs the item names, each page list in full ---------- */

const D = '.claude/rules/decisions/', S = '.claude/rules/seams/', X = '.claude/rules/raptor-executor.md', U = '.claude/rules/ui-design.md'

test('every live rules file is read and every pattern is one the matcher reads', () => {
  let n = 0
  for (const r of RULES) for (const p of r.paths || []) { globToRegExp(p); n++ }
  assert.ok(n > 100, `only ${n} patterns read`)
})

test('a Leave War job: exactly the general page, design, the Leave War and OIL pages, the build policy, the Leave War seams', () => {
  const { pages, uncovered } = live(['raptor-port/src/leavewar/absences.ts'])
  assert.deepEqual(pages.map(p => p.path), [GENERAL, D + 'design.md', D + 'leave-war.md', D + 'oil.md', X, S + 'leave-war.md', U])
  assert.deepEqual(uncovered, [])
})

test('a Tracker job: exactly the general page, design, the Tracker page, the build policy, the Tracker seams', () => {
  const { pages, uncovered } = live(['raptor-port/src/tracker/app/fileStore.js'])
  assert.deepEqual(pages.map(p => p.path), [GENERAL, D + 'design.md', D + 'tracker.md', X, S + 'tracker.md', U])
  assert.deepEqual(uncovered, [])
})

test('a schedule-page job: exactly the general page, design, the scheduler page, the build policy', () => {
  const { pages, uncovered } = live(['raptor-port/src/ui/SchedBoard.tsx'])
  assert.deepEqual(pages.map(p => p.path), [GENERAL, D + 'design.md', D + 'scheduler.md', X, U])
  assert.deepEqual(uncovered, [])
})

test('a file only the build policy or the design rules match is named as covered by no area page', () => {
  assert.deepEqual(live(['raptor-port/scripts/docsize.mjs']).uncovered, ['raptor-port/scripts/docsize.mjs'])
  assert.deepEqual(live(['raptor-port/src/brandnew/bell.ts']).uncovered, ['raptor-port/src/brandnew/bell.ts'])
})

test('every always-loaded live rules file is one AGENTS.md has Astra read at start, so none is left unread', () => {
  const { named, carried } = unscopedSplit(RULES, readFileSync(join(ROOT, 'AGENTS.md'), 'utf8'))
  assert.deepEqual(carried.map(r => r.path), [])
  assert.deepEqual(named.sort(), ['.claude/rules/bug-check.md', '.claude/rules/doc-structure.md', '.claude/rules/plain-language.md', '.claude/rules/record-decisions.md', '.claude/rules/shipping.md'])
})

const caseBlind = existsSync(join(ROOT, 'raptor-port', 'SRC'))
test('a live file named in the wrong letter case keeps its pages (Windows and macOS)', { skip: !caseBlind && 'this disk tells letter cases apart' }, () => {
  const p = repoPath('raptor-port/src/ui/oilconfirm.tsx', ROOT, ROOT)
  assert.equal(p, 'raptor-port/src/ui/OilConfirm.tsx')
  assert.ok(live([p]).pages.some(x => x.path === D + 'oil.md'))
})

/* ---------- the fixture repo ---------- */

const W = (dir, rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text) }
const gitIn = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' })
const fm = (...ps) => `---\npaths:\n${ps.map(p => `  - ${p}`).join('\n')}\n---\n`
const ROW = (id, last) => `| ${id} | 1 Dec 26 | words | meaning | ${last} |`

function fixture() {
  const dir = realpathSync.native(mkdtempSync(join(tmpdir(), 'astra-rules-')))
  gitIn(dir, 'init', '-q')
  gitIn(dir, 'config', 'user.email', 't@example.invalid'); gitIn(dir, 'config', 'user.name', 't')
  W(dir, GENERAL, '# General\r\nline with trailing spaces   \r\n\r\nno final break')
  W(dir, D + 'design.md', fm('src/**') + '# Design\n')
  W(dir, U, fm('src/**') + '# UI design\n')
  W(dir, X, fm('src/**', 'scripts/**') + '# Build policy\n')
  W(dir, D + 'area.md', fm('src/area/**', 'src/**/*Oil*') + '# Area\n')
  W(dir, S + 'area.md', fm('src/shared.ts') + '# Area seams\n')
  W(dir, '.claude/rules/plain.md', '# Plain, always loaded\n')
  W(dir, '.claude/rules/extra.md', '# Extra, always loaded, AGENTS.md silent\n')
  W(dir, 'AGENTS.md', 'Read first: `.claude/rules/plain.md` and `' + GENERAL + '`.\n')
  W(dir, 'OUTSTANDING.md', '# Outstanding\n\n## Items\n\n### [ALPHA] The first\n\nAlpha text.\n\n### [ALPHA-TWO] The second\n\nTwo text.\n')
  W(dir, '.claude/decisions-full/x.md', [ROW('D1', 'Look only: [ALPHA]'), ROW('D2', 'filed; Look only: [ALPHA]'), ROW('D3', 'Look only:  [ALPHA], `plan.md`'), ROW('D4', 'Look only: [ALPHA-TWO]'), ROW('D5', 'the page')].join('\n') + '\n')
  W(dir, 'src/area/a.ts', 'a\n'); W(dir, 'src/OilThing.ts', 'o\n'); W(dir, 'scripts/s.mjs', 's\n'); W(dir, 'docs/d.md', 'd\n')
  gitIn(dir, 'add', '-A'); gitIn(dir, 'commit', '-qm', 'base')
  return dir
}
const run = (dir, args, cwd = dir) => spawnSync(process.execPath, [SCRIPT, '--root', dir, ...args], { cwd, encoding: 'utf8' })
const withFixture = fn => () => { const dir = fixture(); try { fn(dir) } finally { rmSync(dir, { recursive: true, force: true }) } }
const pagesOf = text => [...text.matchAll(new RegExp('^' + BEGIN + '(.+)$', 'gm'))].map(m => m[1])

test('the order: every page exactly as on disk, the general page first, the order untouched, the loader\'s words true', withFixture(dir => {
  W(dir, 'order.md', '# Work order\r\n\r\nDo the job.')
  const r = run(dir, ['--order', 'order.md', '--out', 'full.md', 'src/area/a.ts', 'docs/d.md'])
  assert.equal(r.status, 0, r.stderr)
  const text = readFileSync(join(dir, 'full.md'), 'utf8')
  assert.ok(text.startsWith('# Work order\r\n\r\nDo the job.\n'), 'the order kept byte for byte')
  assert.match(text, /No area page covers `docs\/d\.md`: the Claude chat searches the rulings for them by subject\./)
  assert.deepEqual(pagesOf(text), [GENERAL, D + 'area.md', D + 'design.md', X, U, '.claude/rules/extra.md'])
  for (const p of pagesOf(text)) {
    const start = text.indexOf(BEGIN + p + '\n') + (BEGIN + p + '\n').length
    const raw = readFileSync(join(dir, p), 'utf8')
    assert.equal(text.slice(start, start + raw.length), raw, `${p} carried byte for byte`)
    assert.ok(text.slice(start + raw.length).replace(/^\n/, '').startsWith(END + p + '\n'), `${p} closed at once`)
  }
  assert.match(text, /Not carried here, because AGENTS\.md has you read them at the start: `\.claude\/rules\/plain\.md`/)
  assert.match(text, /stop the affected work and report BLOCKED/)
  assert.match(text, /Before you change a file not in the list above, run/)
  assert.doesNotMatch(text, /searched the rulings/, 'never claims a search it cannot know was done')
}))

test('a stale or partial rules section is refused, and the order is never overwritten', withFixture(dir => {
  W(dir, 'order.md', 'x\n')
  assert.equal(run(dir, ['--order', 'order.md', '--out', 'full.md', 'src/area/a.ts']).status, 0)
  const full = readFileSync(join(dir, 'full.md'), 'utf8')
  const partials = { 'heading only': full.slice(0, full.indexOf(BEGIN)), 'an END line only': 'x\n' + END + 'a\n', 'all': full }
  for (const [name, text] of Object.entries(partials)) {
    W(dir, 'stale.md', text)
    const r = run(dir, ['--order', 'stale.md', '--out', 'again.md', 'src/area/a.ts'])
    assert.equal(r.status, 2, name); assert.match(r.stderr, /already carries/, name)
  }
  assert.ok(full.includes(HEADING))
  const same = run(dir, ['--order', 'order.md', '--out', 'ORDER.md', 'src/area/a.ts'])
  if (existsSync(join(dir, 'ORDER.MD'))) { assert.equal(same.status, 2); assert.match(same.stderr, /new file/) }
  assert.match(run(dir, ['--order', 'order.md', '--out', 'order.md', 'src/area/a.ts']).stderr, /new file/)
  assert.equal(readFileSync(join(dir, 'order.md'), 'utf8'), 'x\n')
}))

test('--screen adds the design rules and says why; a docs-only job without it gets the general page alone', withFixture(dir => {
  const plain = run(dir, ['docs/d.md'])
  assert.match(plain.stdout, /2 rules page/, 'the general page and the always-loaded page AGENTS.md is silent on')
  assert.doesNotMatch(plain.stdout, /design\.md/)
  assert.match(plain.stdout, /No area page covers: docs\/d\.md/)
  W(dir, 'order.md', 'x\n')
  assert.equal(run(dir, ['--screen', '--order', 'order.md', '--out', 'full.md', 'docs/d.md']).status, 0)
  const text = readFileSync(join(dir, 'full.md'), 'utf8')
  for (const d of DESIGN) assert.ok(pagesOf(text).includes(d), d)
  assert.match(text, /added because this is screen work/)
}))

test('--item: the section to the next item, the rows whose last cell opens "Look only: [ID]", once however often asked', withFixture(dir => {
  const it = itemText(dir, 'ALPHA')
  assert.equal(it.section, '### [ALPHA] The first\n\nAlpha text.')
  assert.deepEqual(it.rows.map(r => r.slice(2, 4)), ['D1', 'D3'], 'D2 only mentions it; D4 is another item; D5 none')
  assert.throws(() => itemText(dir, 'NOPE'), /no item/)
  W(dir, 'order.md', 'x\n')
  assert.equal(run(dir, ['--item', 'ALPHA', '--item', 'ALPHA', '--order', 'order.md', '--out', 'full.md', 'src/area/a.ts']).status, 0)
  assert.equal(readFileSync(join(dir, 'full.md'), 'utf8').split('### [ALPHA] The first').length, 2)
}))

test('folders: tracked and new files both counted; a folder with none keeps its own path', withFixture(dir => {
  W(dir, 'src/area/new.ts', 'n\n')
  assert.match(run(dir, ['src/area']).stdout, /src\/area\/new\.ts/)
  mkdirSync(join(dir, 'src', 'emptyone'))
  assert.match(run(dir, ['src/emptyone']).stdout, /1 file\(s\)/)
}))

test('--diff: both ends of a move, work not yet committed and new files — measured from where the branch left base', withFixture(dir => {
  gitIn(dir, 'branch', 'base')
  gitIn(dir, 'checkout', '-qb', 'job')
  gitIn(dir, 'mv', 'src/area/a.ts', 'scripts/a.ts'); gitIn(dir, 'commit', '-qm', 'move')
  gitIn(dir, 'checkout', '-q', 'base'); W(dir, 'src/OilThing.ts', 'later on base\n')
  gitIn(dir, 'commit', '-qam', 'base moves on'); gitIn(dir, 'checkout', '-q', 'job')
  W(dir, 'docs/d.md', 'changed, not committed\n'); W(dir, 'docs/brand-new.md', 'n\n')
  const r = run(dir, ['--diff', 'base'])
  assert.equal(r.status, 0, r.stderr)
  for (const f of ['src/area/a.ts', 'scripts/a.ts', 'docs/d.md', 'docs/brand-new.md']) assert.match(r.stdout, new RegExp(f.replace(/[./]/g, '\\$&')), f)
  assert.doesNotMatch(r.stdout, /OilThing/, 'a change made on base after the branch left is not the job\'s')
  assert.match(r.stdout, /\.claude\/rules\/decisions\/area\.md/, 'the moved file\'s old home brings its page')
  assert.match(run(dir, ['--diff', 'src']).stderr, /is not a commit/)
}))

test('paths: absolute, from a subfolder, outside the repo, letter case', withFixture(dir => {
  assert.match(run(dir, [join(dir, 'src', 'area', 'a.ts')]).stdout, /decisions\/area\.md/)
  assert.match(run(dir, ['area/a.ts'], join(dir, 'src')).stdout, /decisions\/area\.md/)
  const out = run(dir, [join(tmpdir(), 'elsewhere.ts')])
  assert.equal(out.status, 2); assert.match(out.stderr, /outside the repo/)
  if (existsSync(join(dir, 'SRC'))) assert.match(run(dir, ['src/oilthing.ts']).stdout, /decisions\/area\.md/, 'OilThing.ts found by its real spelling')
}))

test('it refuses to run with nothing to go on, or with an option missing its value', withFixture(dir => {
  assert.match(run(dir, []).stderr, /name the files/)
  assert.match(run(dir, ['--order', 'x.md', 'src/area/a.ts']).stderr, /go together/)
  assert.match(run(dir, ['--bogus']).stderr, /unknown option/)
  assert.match(run(dir, ['--order', 'x.md', '--out', '--screen', 'src/area/a.ts']).stderr, /--out needs a value/)
  assert.match(run(dir, ['src/area/a.ts', '--item']).stderr, /--item needs a value/)
}))

test('a rules file it cannot read stops the run, naming the file', withFixture(dir => {
  W(dir, D + 'broken.md', '---\npaths: [a]\n---\n')
  const r = run(dir, ['src/area/a.ts'])
  assert.equal(r.status, 2); assert.match(r.stderr, /broken\.md/)
}))
