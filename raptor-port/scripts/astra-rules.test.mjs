// Tests for astra-rules.mjs, the rules loader (his D3942, 12 Dec 26, [ASTRA-RULES-LOADER]). Run:
//   node --test raptor-port/scripts/astra-rules.test.mjs        (the Docs guard runs it on every pull request)
// Two halves. The LIVE tests read the real rules files: each named job's page list is stated in full, so a page whose
// `paths:` stop covering its area — or start covering another — fails here, not silently in Astra's next order. The
// FIXTURE tests build a small throwaway repo, so the loader's own behaviour is held whatever the live files hold; they
// check the finished order itself, not the loader's parts.
// The glob table was cross-checked against picomatch 4 (dot: true) on 12 Dec 26, as were all 260 live patterns over
// every file in the repo (no difference); the Docs guard installs no packages, so the table stands in for picomatch.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LIST_FILE, readList, startWords } from './ask-gate-lib.mjs'
import { globToRegExp, frontPaths, readRules, pagesFor, itemText, startupReads, repoPath, GENERAL, DESIGN, DESIGN_GUIDE, HEADING, BEGIN, END } from './astra-rules.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = execFileSync('git', ['-C', HERE, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
const SCRIPT = join(HERE, 'astra-rules.mjs')
const RULES = readRules(ROOT)
const STARTUP = startupReads(readFileSync(join(ROOT, 'AGENTS.md'), 'utf8'))
const live = (files, opts = {}) => pagesFor(files, RULES, { startup: STARTUP, ...opts })
const WINDOWS = process.platform === 'win32'

/* ---------- the matcher and the front matter ---------- */

test('globs match as picomatch does', () => {
  const table = [
    ['raptor-port/src/**', 'raptor-port/src/ui/a/b.tsx', true],
    ['raptor-port/src/**', 'raptor-port/srcx/a.ts', false],
    ['raptor-port/src/leavewar/**', 'raptor-port/src/leavewar/', true],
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
  for (const g of ['a/{b,c}.ts', 'a/[ab].ts', '!a/b.ts', 'a/@(b|c).ts', 'a/+(b).ts', 'a/(b).ts', 'a/\\u004f.ts']) assert.throws(() => globToRegExp(g), /unsupported glob/, g)
})

test('front matter: every list shape read; anything unreadable refused, never taken for "always loaded"', () => {
  assert.equal(frontPaths('# Title\n\ntext'), null)
  assert.equal(frontPaths('---\nname: x\n---\n'), null)
  assert.deepEqual(frontPaths('---\npaths:\n  - a/**\n  # a note\n  - "b/*.ts"\n  - c.md   # why\n---\nbody'), ['a/**', 'b/*.ts', 'c.md'])
  assert.deepEqual(frontPaths('---\npaths:\n- a/**\n- b/**\n---\n'), ['a/**', 'b/**'], 'a list at column 0')
  assert.deepEqual(frontPaths('---\r\npaths:\r\n  - a/**\r\nother: x\r\n---\r\n'), ['a/**'])
  assert.deepEqual(frontPaths("---\npaths:\n  - 'a #b/*.md'  # note\n---\n"), ['a #b/*.md'], 'a # inside quotes is the path')
  const refused = {
    'an inline list': ['---\npaths: [a, b]\n---\n', /block list/],
    'spaces before the colon': ['---\npaths :\n  - a/**\n---\n', /cannot read/],
    'an indented key': ['---\nx:\n  paths:\n    - a/**\n---\n', /at the line's start/],
    'a quoted key': ['---\n"paths":\n  - a/**\n---\n', /cannot read/],
    'an escaped quoted key': ['---\n"pa\\u0074hs":\n  - a/**\n---\n', /cannot read/],
    'a "? key" form': ['---\n? paths\n:\n  - a/**\n---\n', /cannot read/],
    'two paths keys': ['---\npaths:\n  - a/**\npaths:\n  - b/**\n---\n', /a second "paths:"/],
    'an item indented unlike the first': ['---\npaths:\n  - a/**\n    - b/**\n---\n', /indented unlike/],
    'a stray word at the margin inside the list': ['---\npaths:\n  - a/**\nb/**\n  - c/**\n---\n', /cannot read/],
    'a line not an item': ['---\npaths:\n  a/**\n---\n', /unreadable line/],
    'a dash with no space': ['---\npaths:\n-a/**\n---\n', /cannot read/],
    'no items': ['---\npaths:\n---\n', /no items/],
    'an empty item': ['---\npaths:\n  -\n  - a/**\n---\n', /empty item/],
    'a comment-only item': ['---\npaths:\n  - # gone\n  - a/**\n---\n', /only a comment/],
    'an escape in quotes': ['---\npaths:\n  - "src/\\u004filConfirm.tsx"\n---\n', /escape/],
    'never closed': ['---\npaths:\n  - a/**\n', /never closed/],
    'an unclosed quote': ['---\npaths:\n  - "a/**\n---\n', /unclosed quote/],
  }
  for (const [name, [text, rx]] of Object.entries(refused)) assert.throws(() => frontPaths(text), rx, name)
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

test('D4232: each added listing brings its rules to a file that needs them', () => {
  const inputs = D + 'inputs.md', oil = D + 'oil.md', people = D + 'people-accounts.md'
  const scheduler = D + 'scheduler.md', design = D + 'design.md'
  const tracker = [D + 'tracker.md', S + 'tracker.md']
  const leaveWar = [D + 'leave-war.md', S + 'leave-war.md', oil]
  // Each row names a file and the pages it must load. A shared file must meet every listed area.
  const cases = [
    ['src/engine/avail.ts', oil],
    ['src/engine/avail.test.ts', oil],
    ['src/engine/drafts.ts', oil],
    ['src/engine/inputs.ts', oil],
    ['src/engine/medical.ts', inputs],
    ['src/engine/oil.ts', oil],
    ['src/engine/oil.test.ts', oil],
    ['src/engine/oilev.ts', oil],
    ['src/engine/oilev.test.ts', oil],
    ['src/engine/publish.ts', oil, people],
    ['src/engine/publish.test.ts', oil],
    ['src/engine/validate.ts', oil],
    ['src/command/command-auth.test.ts', people],
    ['src/command/permissions.ts', people],
    ['src/leavewar/groupinput.test.ts', inputs],
    ['src/leavewar/sans-ahead.test.ts', inputs],
    ['src/leavewar/sans-before.test.tsx', inputs],
    ['src/leavewar/sans-shared-cut-guard.test.tsx', inputs],
    ['src/leavewar/groups-after-archive.test.ts', people],
    ['src/leavewar/ui/SelectSheet.tsx', people],
    ['src/leavewar/ui/outcomewords.ts', people],
    ['src/state/lastadmin.ts', people],
    ['src/state/notices.ts', people, ...leaveWar],
    ['src/state/people-settings-commit.ts', people],
    ['src/state/perms.ts', people, ...leaveWar, ...tracker],
    ['src/state/person-delete.test.ts', people],
    ['src/state/published-day-logic-neighbour.test.ts', oil],
    ['src/state/quals-write.test.ts', people],
    ['src/state/sign-more.ts', people],
    ['src/state/signin-kinds-gate.test.ts', people],
    ['src/state/units.ts', people],
    ['src/state/units-model.ts', people],
    ['src/state/view.ts', oil],
    ['src/tracker/peoplewire.ts', people],
    ['src/ui/AvailWindow.tsx', oil],
    ['src/ui/DateBox.tsx', inputs],
    ['src/ui/DateCal.tsx', inputs],
    ['src/ui/InputWindow.tsx', people],
    ['src/ui/MoveBand.tsx', people],
    ['src/ui/OilConfirm.tsx', oil],
    ['src/ui/UpchitConfirm.tsx', inputs],
    ['src/ui/adminopen.ts', people],
    ['src/ui/availopenrow.test.tsx', oil],
    ['src/ui/board.ts', oil],
    ['src/ui/inputedit.tsx', oil, people],
    ['src/ui/logout.ts', inputs, people],
    ['src/ui/oilconfirm.test.tsx', oil],
    ['src/ui/placeholderdoors.test.tsx', oil],
    ['src/ui/pops.ts', oil],
    ['src/ui/quals.test.tsx', people],
    ['src/ui/reqdoor.ts', oil],
    ['src/ui/unavailedit.test.tsx', oil],
    ['src/ui/upchitcuts.test.tsx', inputs],
    ['src/ui/upchitdelete.test.tsx', inputs],
    ['src/ui/welcomeback.test.tsx', people],
    ['src/ui/scheduler/05-quals.css', people],
    ['src/ui/scheduler/16-medical.css', inputs],
    ['src/ui/scheduler/26-date-calendar.css', inputs],
    ['scripts/drawcheck/specs/access-wait.mjs', design],
    ['scripts/drawcheck/specs/appr-scroll.mjs', ...leaveWar],
    ['scripts/drawcheck/specs/chat9-tracker.mjs', ...tracker],
    ['scripts/drawcheck/specs/inp-add-right.mjs', inputs],
    ['scripts/drawcheck/specs/lw-bal-b.mjs', ...leaveWar],
    ['scripts/drawcheck/specs/oil-earn-board.mjs', scheduler, oil],
    ['scripts/drawcheck/specs/postout-bell.mjs', people],
    ['scripts/drawcheck/specs/sans-before.mjs', inputs],
    ['scripts/drawcheck/specs/sans-col.mjs', scheduler],
    ['scripts/drawcheck/specs/sched-marks.mjs', scheduler],
    ['scripts/drawcheck/specs/taken-back-sans.mjs', people, ...leaveWar],
    ['e2e/boardside.spec.ts', inputs, people],
    ['e2e/consistency-heights.spec.ts', inputs, ...tracker],
    ['e2e/datecal.spec.ts', inputs, ...tracker],
    ['e2e/feedback-marks.spec.ts', inputs],
    ['e2e/geometry.spec.ts', inputs, people, oil, ...tracker],
    ['e2e/input-allavail.spec.ts', oil],
    ['e2e/leavewar.spec.ts', inputs, ...leaveWar],
    ['e2e/look-keys.spec.ts', inputs],
    ['e2e/lookbanner.spec.ts', oil],
    ['e2e/medical.spec.ts', inputs],
    ['e2e/msq-s4-posting-leavewar.spec.ts', people],
    ['e2e/oilwait.spec.ts', oil],
    ['e2e/oilworkstart.spec.ts', oil],
    ['e2e/oil-someday-cal.spec.ts', oil],
    ['e2e/oil-uncancel-load.spec.ts', oil],
    ['e2e/onedoor.spec.ts', people],
    ['e2e/pinchzoom.spec.ts', people],
    ['e2e/sans-unfiled-wrap.spec.ts', inputs],
    ['e2e/save-note.spec.ts', ...tracker],
    ['e2e/trk-scrollbars.spec.ts', ...tracker],
    ['e2e/trk-future.spec.ts', ...tracker],
  ]
  const problems = []
  for (const [file, ...required] of cases) {
    if (file !== 'e2e/trk-future.spec.ts') assert.ok(existsSync(join(ROOT, 'raptor-port', file)), file)
    const pages = live(['raptor-port/' + file]).pages.map(p => p.path)
    for (const page of required) if (!pages.includes(page)) problems.push(`${file} misses ${page}`)
    if (file.startsWith('e2e/trk-') && pages.includes(scheduler)) problems.push(`${file} loads Scheduler`)
  }
  assert.deepEqual(problems, [])
})

for (const file of ['app.ts', 'insights.spec.ts']) {
  test(`D4232: ${file} brings only Scheduler alongside design`, () => {
    const { pages } = live(['raptor-port/e2e/' + file])
    assert.deepEqual(pages.map(p => p.path), [GENERAL, D + 'design.md', D + 'scheduler.md', X], file)
  })
}

test('D4232: the save warning also tests the Tracker’s folded tools', () => {
  const { pages } = live(['raptor-port/e2e/save-note.spec.ts'])
  assert.deepEqual(pages.map(p => p.path), [GENERAL, D + 'design.md', D + 'scheduler.md', D + 'tracker.md', X, S + 'tracker.md'])
})

for (const [area, pattern] of [['Leave War', '*leavewar*'], ['Tracker', 'trk-*']]) {
  test(`D1973, D4232: no ${area} browser test loads Scheduler`, () => {
    const files = execFileSync('git', ['-C', ROOT, 'ls-files', 'raptor-port/e2e/' + pattern], { encoding: 'utf8' })
      .split('\n').filter(f => /\.[cm]?[jt]sx?$/.test(f))
    assert.ok(files.length > 0)
    assert.deepEqual(files.filter(f => live([f]).pages.some(p => p.path === D + 'scheduler.md')), [])
  })
}

test('a schedule-page job: exactly the general page, design, the scheduler page, the build policy', () => {
  const { pages, uncovered } = live(['raptor-port/src/ui/SchedBoard.tsx'])
  assert.deepEqual(pages.map(p => p.path), [GENERAL, D + 'design.md', D + 'scheduler.md', X, U])
  assert.deepEqual(uncovered, [])
})

test('an empty Leave War folder still brings the Leave War pages', () => {
  assert.deepEqual(live(['raptor-port/src/leavewar/']).pages.map(p => p.path), [GENERAL, D + 'design.md', D + 'leave-war.md', D + 'oil.md', X, S + 'leave-war.md', U])
})

test('a file only the build policy or the design rules match is named as covered by no area page', () => {
  assert.deepEqual(live(['raptor-port/scripts/docsize.mjs']).uncovered, ['raptor-port/scripts/docsize.mjs'])
  assert.deepEqual(live(['raptor-port/src/brandnew/bell.ts']).uncovered, ['raptor-port/src/brandnew/bell.ts'])
})

test('AGENTS.md\'s start-up list names every always-loaded live rules file, so none is carried twice or left unread', () => {
  assert.deepEqual([...STARTUP].sort(), ['.claude/rules/bug-check.md', '.claude/rules/decisions/how-we-work.md', '.claude/rules/doc-structure.md', '.claude/rules/plain-language.md', '.claude/rules/record-decisions.md', '.claude/rules/shipping.md'])
  const { pages, named } = live(['raptor-port/src/ui/SchedBoard.tsx'])
  assert.deepEqual(named.sort(), ['.claude/rules/bug-check.md', '.claude/rules/doc-structure.md', '.claude/rules/plain-language.md', '.claude/rules/record-decisions.md', '.claude/rules/shipping.md'])
  assert.ok(!pages.some(p => named.includes(p.path)))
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
  gitIn(dir, 'config', 'user.email', 't@example.invalid'); gitIn(dir, 'config', 'user.name', 't'); gitIn(dir, 'config', 'core.autocrlf', 'false')
  W(dir, GENERAL, '# General\r\nline with trailing spaces   \r\n\r\nno final break')
  W(dir, D + 'design.md', fm('src/**') + '# Design\n')
  W(dir, U, fm('src/**') + '# UI design\n')
  W(dir, X, fm('src/**', 'scripts/**') + '# Build policy\n')
  W(dir, D + 'area.md', fm('src/area/**', 'src/**/*Oil*', 'zone/**') + '# Area\n')
  W(dir, S + 'area.md', fm('src/shared.ts') + '# Area seams\n')
  W(dir, '.claude/rules/plain.md', '# Plain, always loaded\n')
  W(dir, '.claude/rules/extra.md', '# Extra, always loaded, the start-up list silent\n')
  W(dir, '.claude/rules/elsewhere.md', '# Named in AGENTS.md, but not in its start-up list\n')
  W(dir, 'AGENTS.md', '# Agents\n\nA decoy list first:\n1. one\n2. `.claude/rules/extra.md`\n3. three\n\n## Read first, every session\n\n1. `HANDOFF.md`.\n2. Every rule file:\n   `.claude/rules/plain.md` · `' + GENERAL + '`.\n3. The guide.\n4. Before a build: `.claude/rules/elsewhere.md`.\n\n## Next\n')
  W(dir, 'OUTSTANDING.md', '# Outstanding\n\n## Items\n\n### [ALPHA] The first\n\nAlpha text.\n\n```\n### [ALPHA-TWO] an example\n```\n\nAlpha after the example.\n\n### [ALPHA-TWO] The second\n\nTwo text.\n')
  W(dir, '.claude/decisions-full/x.md', [ROW('D1', 'Look only: [ALPHA]'), ROW('D2', 'filed; Look only: [ALPHA]'), ROW('D3', 'Look only:  [ALPHA], `plan.md`'), ROW('D4', 'Look only: [ALPHA-TWO]'), ROW('D5', 'the page'), '```', ROW('D6', 'Look only: [ALPHA]'), '```'].join('\n') + '\n')
  W(dir, 'src/area/a.ts', 'a\n'); W(dir, 'src/OilThing.ts', 'o\n'); W(dir, 'src/shared.ts', 's\n'); W(dir, 'scripts/s.mjs', 's\n'); W(dir, 'docs/d.md', 'd\n'); W(dir, 'docs/✕.md', 'x\n')
  gitIn(dir, 'add', '-A'); gitIn(dir, 'commit', '-qm', 'base')
  return dir
}
const run = (dir, args, cwd = dir) => spawnSync(process.execPath, [SCRIPT, '--root', dir, ...args], { cwd, encoding: 'utf8' })
const withFixture = fn => () => { const dir = fixture(); try { fn(dir) } finally { rmSync(dir, { recursive: true, force: true }) } }
const pagesOf = text => [...text.matchAll(new RegExp('^' + BEGIN + '(.+)$', 'gm'))].map(m => m[1])
const order = (dir, args, text = 'x\n') => { W(dir, 'order.md', text); const r = run(dir, ['--order', 'order.md', '--out', 'full.md', ...args]); assert.equal(r.status, 0, r.stderr); return readFileSync(join(dir, 'full.md'), 'utf8') }

test('the order hands Astra the list of what nobody can do today and the lines its report ends with, as a Claude helper gets them ([ASK-GATE], his D4568, D4570)', withFixture(dir => {
  assert.doesNotMatch(order(dir, ['src/area/a.ts']), /ASK GATE/, 'a repo with no list')
  const md = readFileSync(join(HERE, 'ask-gate-fixtures', 'list.md'), 'utf8')
  W(dir, LIST_FILE, md)
  const text = order(dir, ['src/area/a.ts']), words = startWords(readList(md))
  assert.equal(text.split(words).length, 2, 'once, word for word')
  assert.match(words, /man-moved: nobody can move a man[\s\S]*undo-inputs[\s\S]*FINDS: none/)
  assert.ok(text.trimEnd().split('\n').at(-1).startsWith('<!-- astra-rules record: '), 'the record is still the last line')
}))

test('the order: every page exactly as on disk, the general page first, the order untouched, the loader\'s words true', withFixture(dir => {
  const text = order(dir, ['src/area/a.ts', 'docs/d.md'], '# Work order\r\n\r\nDo the job.  \t')
  assert.ok(text.startsWith('# Work order\r\n\r\nDo the job.  \t\n'), 'the order kept byte for byte, trailing spaces too')
  assert.deepEqual(pagesOf(text), [GENERAL, D + 'area.md', D + 'design.md', X, U, '.claude/rules/elsewhere.md', '.claude/rules/extra.md'])
  for (const p of pagesOf(text)) {
    const start = text.indexOf(BEGIN + p + '\n') + (BEGIN + p + '\n').length
    const raw = readFileSync(join(dir, p), 'utf8')
    assert.equal(text.slice(start, start + raw.length), raw, `${p} carried byte for byte`)
    assert.ok(text.slice(start + raw.length).replace(/^\n/, '').startsWith(END + p + '\n'), `${p} closed at once`)
  }
  assert.match(text, /Below, whole, are 7 rules pages/, 'the count is of the pages carried')
  assert.match(text, /^The files this job will touch: `docs\/d\.md`, `src\/area\/a\.ts`\.$/m)
  assert.match(text, /Not carried here, because AGENTS\.md has you read them at the start: `\.claude\/rules\/plain\.md`\./)
  assert.match(text, /No area page covers `docs\/d\.md`: the Claude chat searches the rulings for them by subject\./)
  assert.match(text, /stop the affected work and report BLOCKED/)
  assert.match(text, /Before you change a file not in the list above, run/)
  assert.match(text, /read `raptor-port\/docs\/codex-guide\.md` §When you build: for a Model B trial build/)
  assert.ok(text.includes(`Screen work: also the design guide \`${DESIGN_GUIDE}\``))
  assert.doesNotMatch(text, /searched the rulings/, 'never claims a search it cannot know was done')
}))

test('a seams page counts as area cover; the build policy alone does not', withFixture(dir => {
  const r = run(dir, ['src/shared.ts', 'scripts/s.mjs'])
  assert.match(r.stdout, /seams\/area\.md/)
  assert.match(r.stdout, /No area page covers: scripts\/s\.mjs —/)
}))

test('a stale or partial rules section is refused, and the order is never overwritten', withFixture(dir => {
  const full = order(dir, ['src/area/a.ts'])
  const partials = {
    'the whole section': full,
    'the heading only': full.slice(0, full.indexOf(BEGIN)),
    'a shortened heading': 'x\n## The rules for this job\n',
    'a BEGIN line only': 'x\n' + BEGIN + 'a\n',
    'an END line only': 'x\n' + END + 'a\n',
  }
  for (const [name, text] of Object.entries(partials)) {
    W(dir, 'stale.md', text)
    const r = run(dir, ['--order', 'stale.md', '--out', 'again.md', 'src/area/a.ts'])
    assert.equal(r.status, 2, name); assert.match(r.stderr, /already carries/, name)
    assert.ok(!existsSync(join(dir, 'again.md')), `${name}: nothing written`)
  }
  assert.ok(full.includes(HEADING))
  assert.match(run(dir, ['--order', 'order.md', '--out', 'order.md', 'src/area/a.ts']).stderr, /new file/)
  if (existsSync(join(dir, 'ORDER.MD'))) assert.match(run(dir, ['--order', 'order.md', '--out', 'ORDER.md', 'src/area/a.ts']).stderr, /new file/)
  assert.equal(readFileSync(join(dir, 'order.md'), 'utf8'), 'x\n')
}))

test('an order that is not UTF-8 is refused, nothing written', withFixture(dir => {
  writeFileSync(join(dir, 'u16.md'), Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('hi\n', 'utf16le')]))
  const r = run(dir, ['--order', 'u16.md', '--out', 'full.md', 'src/area/a.ts'])
  assert.equal(r.status, 2); assert.match(r.stderr, /not UTF-8/)
  assert.ok(!existsSync(join(dir, 'full.md')))
}))

test('--screen adds both design rules and says why; a docs-only job without it gets no design page', withFixture(dir => {
  const plain = run(dir, ['docs/d.md'])
  assert.doesNotMatch(plain.stdout, /design\.md/)
  assert.match(plain.stdout, /No area page covers: docs\/d\.md/)
  const text = order(dir, ['--screen', 'docs/d.md'])
  for (const d of DESIGN) assert.ok(pagesOf(text).includes(d), d)
  assert.match(text, /added because this is screen work/)
  assert.ok(text.includes(`Screen work: also the design guide \`${DESIGN_GUIDE}\``))
}))

test('--screen carries a design page even when its paths list is gone', withFixture(dir => {
  W(dir, U, '# UI design, its paths lost\n')
  const text = order(dir, ['--screen', 'docs/d.md'])
  assert.ok(pagesOf(text).includes(U))
  assert.ok(text.includes(`\`${U}\` — added for screen work (--screen)`), 'carried as a design rule, not as some other page')
}))

test('--item: the section to the next real heading, its look-only rows in the order, once however often asked', withFixture(dir => {
  const it = itemText(dir, 'ALPHA')
  assert.equal(it.section, '### [ALPHA] The first\n\nAlpha text.\n\n```\n### [ALPHA-TWO] an example\n```\n\nAlpha after the example.')
  assert.deepEqual(it.rows.map(r => r.slice(2, 4)), ['D1', 'D3'], 'D2 only mentions it; D4 is another item; D5 none; D6 an example')
  assert.equal(itemText(dir, 'ALPHA-TWO').section, '### [ALPHA-TWO] The second\n\nTwo text.', 'an example heading is not the item')
  assert.throws(() => itemText(dir, 'NOPE'), /no item/)
  const text = order(dir, ['--item', 'ALPHA', '--item', 'ALPHA', 'src/area/a.ts'])
  assert.equal(text.split('### [ALPHA] The first').length, 2)
  assert.ok(text.includes(ROW('D1', 'Look only: [ALPHA]')) && text.includes(ROW('D3', 'Look only:  [ALPHA], `plan.md`')))
  assert.ok(!text.includes(ROW('D2', 'filed; Look only: [ALPHA]')))
}))

test('folders: tracked and new files both counted; an empty folder brings its pages; too big a folder refused', withFixture(dir => {
  W(dir, 'src/area/new.ts', 'n\n')
  assert.match(run(dir, ['src/area']).stdout, /src\/area\/new\.ts/)
  mkdirSync(join(dir, 'zone'))   // empty, and only "zone/**" names it
  assert.match(run(dir, ['zone']).stdout, /decisions\/area\.md/)
  for (let i = 0; i <= 2000; i++) W(dir, `big/f${i}.md`, '')
  const r = run(dir, ['big'])
  assert.equal(r.status, 2); assert.match(r.stderr, /holds 2001 files/)
  assert.match(run(dir, ['.']).stderr, /the repo root holds/)
}))

test('--diff: both ends of a move, staged, unstaged and new files, a name git would quote — from where the branch left base', withFixture(dir => {
  gitIn(dir, 'branch', 'base')
  gitIn(dir, 'checkout', '-qb', 'job')
  gitIn(dir, 'mv', 'src/area/a.ts', 'scripts/a.ts'); gitIn(dir, 'commit', '-qm', 'move')
  gitIn(dir, 'checkout', '-q', 'base'); W(dir, 'src/OilThing.ts', 'later on base\n')
  gitIn(dir, 'commit', '-qam', 'base moves on'); gitIn(dir, 'checkout', '-q', 'job')
  W(dir, 'docs/d.md', 'changed, not staged\n'); W(dir, 'docs/brand-new.md', 'n\n')
  W(dir, 'src/shared.ts', 'staged\n'); gitIn(dir, 'add', 'src/shared.ts')
  W(dir, 'docs/✕.md', 'changed\n')
  const r = run(dir, ['--diff', 'base'])
  assert.equal(r.status, 0, r.stderr)
  for (const f of ['src/area/a.ts', 'scripts/a.ts', 'docs/d.md', 'docs/brand-new.md', 'src/shared.ts', 'docs/✕.md']) assert.ok(r.stdout.includes(f), f)
  assert.doesNotMatch(r.stdout, /OilThing/, 'a change made on base after the branch left is not the job\'s')
  assert.match(r.stdout, /\.claude\/rules\/decisions\/area\.md/, 'the moved file\'s old home brings its page')
  assert.match(run(dir, ['--diff', 'src']).stderr, /is not a commit/)
}))

test('--against: names every changed file the order did not list, even one bringing no new page, and exits 3', withFixture(dir => {
  order(dir, ['src/area/a.ts'])
  rmSync(join(dir, 'order.md'))   // the guide keeps orders outside the working folder; the full order is left out itself
  const none = run(dir, ['--diff', 'HEAD', '--against', 'full.md'])
  assert.equal(none.status, 0, none.stderr + none.stdout); assert.match(none.stdout, /Nothing new/)
  W(dir, 'src/area/a.ts', 'changed\n')
  assert.equal(run(dir, ['--diff', 'HEAD', '--against', 'full.md']).status, 0, 'a listed file changing is nothing new')
  W(dir, 'src/area/b.ts', 'a fifth file under pages already carried\n')
  const same = run(dir, ['--diff', 'HEAD', '--against', 'full.md'])
  assert.equal(same.status, 3); assert.match(same.stdout, /src\/area\/b\.ts/); assert.doesNotMatch(same.stdout, /Pages they bring/)
  W(dir, 'docs/d.md', 'changed\n'); W(dir, 'src/shared.ts', 'changed\n')
  const more = run(dir, ['--diff', 'HEAD', '--against', 'full.md'])
  assert.equal(more.status, 3)
  assert.match(more.stdout, /Pages they bring that the order lacked \(1\)[^]*seams\/area\.md/)
  assert.match(more.stdout, /no area page covers: docs\/d\.md/)
  W(dir, 'plain-order.md', 'an order the loader never wrote\n')
  assert.match(run(dir, ['--against', 'plain-order.md']).stderr, /no single record/)
  const full = readFileSync(join(dir, 'full.md'), 'utf8')
  W(dir, 'twice.md', full + full.slice(full.lastIndexOf('<!-- astra-rules record:')))
  assert.match(run(dir, ['--against', 'twice.md']).stderr, /no single record/)
  W(dir, 'bent.md', full.replace(/<!-- astra-rules record: [A-Za-z0-9+/=]+ -->/, '<!-- astra-rules record: e30= -->'))
  assert.match(run(dir, ['--against', 'bent.md']).stderr, /not in its shape/)
}))

test('paths: absolute, from a subfolder, outside the repo, another drive, letter case', withFixture(dir => {
  assert.match(run(dir, [join(dir, 'src', 'area', 'a.ts')]).stdout, /decisions\/area\.md/)
  assert.match(run(dir, ['area/a.ts'], join(dir, 'src')).stdout, /decisions\/area\.md/)
  const out = run(dir, [join(tmpdir(), 'elsewhere.ts')])
  assert.equal(out.status, 2); assert.match(out.stderr, /outside the repo/)
  if (WINDOWS) {
    const drive = dir[0].toUpperCase() === 'Z' ? 'Y' : 'Z'
    assert.match(run(dir, [`${drive}:\\x.ts`]).stderr, /outside the repo/, 'another drive')
  }
  if (existsSync(join(dir, 'SRC'))) {
    assert.match(run(dir, ['src/oilthing.ts']).stdout, /decisions\/area\.md/, 'OilThing.ts found by its real spelling')
    assert.match(run(dir, ['SRC/AREA/new-one.ts']).stdout, /src\/area\/new-one\.ts/, 'a new file keeps its folders\' real spelling')
  }
}))

test('it refuses to run with nothing to go on, an option missing its value, or --help beside a real request', withFixture(dir => {
  assert.match(run(dir, []).stderr, /name the files/)
  assert.match(run(dir, ['--order', 'x.md', 'src/area/a.ts']).stderr, /go together/)
  assert.match(run(dir, ['--bogus']).stderr, /unknown option/)
  for (const args of [['--order', 'x.md', '--out', '--screen', 'src/area/a.ts'], ['--order', 'x.md', '--out', '-h', 'src/area/a.ts'], ['--diff', '', 'src/area/a.ts'], ['src/area/a.ts', '--item']]) {
    const r = run(dir, args)
    assert.equal(r.status, 2, args.join(' ')); assert.match(r.stderr, /needs a value/, args.join(' '))
  }
  W(dir, 'order.md', 'x\n')
  const h = run(dir, ['--order', 'order.md', '--out', 'full.md', '--help', 'src/area/a.ts'])
  assert.equal(h.status, 2); assert.ok(!existsSync(join(dir, 'full.md')))
}))

test('a rules file it cannot read stops the run, naming the file', withFixture(dir => {
  W(dir, D + 'broken.md', '---\npaths :\n  - src/**\n---\n')
  const r = run(dir, ['src/area/a.ts'])
  assert.equal(r.status, 2); assert.match(r.stderr, /broken\.md/)
}))

test('--against: a build that committed is still checked, from the commit the order was made at', withFixture(dir => {
  W(join(dir, '..'), `${dir.split(/[\\/]/).pop()}-orders/order.md`, 'x\n')
  const outside = join(dir + '-orders', 'full.md')
  try {
    assert.equal(run(dir, ['--order', join(dir + '-orders', 'order.md'), '--out', outside, 'src/area/a.ts']).status, 0)
    W(dir, 'src/area/a.ts', 'built\n'); W(dir, 'src/shared.ts', 'built\n')
    gitIn(dir, 'add', '-A'); gitIn(dir, 'commit', '-qm', 'the build, committed')
    const r = run(dir, ['--against', outside])
    assert.equal(r.status, 3, r.stdout + r.stderr)
    assert.match(r.stdout, /src\/shared\.ts/); assert.match(r.stdout, /seams\/area\.md/)
  } finally { rmSync(dir + '-orders', { recursive: true, force: true }) }
}))

test('--against reads the record, never the text: a backtick file name or a worked example cannot hide a change', withFixture(dir => {
  W(dir, 'OUTSTANDING.md', readFileSync(join(dir, 'OUTSTANDING.md'), 'utf8') + '\n### [BETA] Third\n\n```\n' + BEGIN + '.claude/rules/seams/area.md\n```\n')
  gitIn(dir, 'commit', '-qam', 'an item with a worked example')
  const order = join(dir + '-o', 'order.md'), full = join(dir + '-o', 'full.md')
  mkdirSync(dir + '-o'); writeFileSync(order, 'x\n')
  try {
    const tick = WINDOWS ? null : 'docs/a`x`src/shared.ts'
    if (tick) W(dir, tick, 't\n')
    assert.equal(run(dir, ['--order', order, '--out', full, '--item', 'BETA', 'src/area/a.ts', ...(tick ? [tick] : [])]).status, 0)
    W(dir, 'src/shared.ts', 'changed\n')
    const r = run(dir, ['--against', full])
    assert.equal(r.status, 3, r.stdout + r.stderr)
    assert.match(r.stdout, /src\/shared\.ts/)
    assert.match(r.stdout, /seams\/area\.md/, 'the page in the worked example was never carried')
  } finally { rmSync(dir + '-o', { recursive: true, force: true }) }
}))

test('--against: the order inside the working folder is left out before anything is matched', withFixture(dir => {
  order(dir, ['src/area/a.ts'])
  rmSync(join(dir, 'order.md'))
  mkdirSync(join(dir, 'src', 'area', 'orders'))
  const inside = join(dir, 'src', 'area', 'orders', 'full.md')
  writeFileSync(inside, readFileSync(join(dir, 'full.md')))
  rmSync(join(dir, 'full.md'))
  const r = run(dir, ['--against', inside])
  assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /Nothing new/)
}))

test('listing mode checks a backlog item too; --help alone prints the help', withFixture(dir => {
  const r = run(dir, ['--item', 'NO-SUCH-ITEM', 'src/area/a.ts'])
  assert.equal(r.status, 2); assert.match(r.stderr, /no item/)
  const h = spawnSync(process.execPath, [SCRIPT, '--help'], { cwd: dir, encoding: 'utf8' })
  assert.equal(h.status, 0); assert.match(h.stdout, /The rules loader/)
  assert.match(run(dir, ['--order', 'o.md', '--out', '-bad', 'src/area/a.ts']).stderr, /needs a value/)
}))

test('UTF-16 without its marker refused; a UTF-8 marker kept; an order past 1.5 MB refused with nothing written', withFixture(dir => {
  writeFileSync(join(dir, 'u16.md'), Buffer.from('hi there\n', 'utf16le'))
  assert.match(run(dir, ['--order', 'u16.md', '--out', 'full.md', 'src/area/a.ts']).stderr, /not UTF-8/)
  writeFileSync(join(dir, 'bom.md'), Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('x\n')]))
  assert.equal(run(dir, ['--order', 'bom.md', '--out', 'full.md', 'src/area/a.ts']).status, 0)
  assert.deepEqual([...readFileSync(join(dir, 'full.md')).subarray(0, 4)], [0xef, 0xbb, 0xbf, 0x78])
  writeFileSync(join(dir, 'big.md'), 'é'.repeat(800 * 1024))
  const r = run(dir, ['--order', 'big.md', '--out', 'big-full.md', 'src/area/a.ts'])
  assert.equal(r.status, 2); assert.match(r.stderr, /too big/); assert.ok(!existsSync(join(dir, 'big-full.md')))
}))

test('--screen carries the other design page too when its list is gone', withFixture(dir => {
  W(dir, D + 'design.md', '# Design, its paths lost\n')
  const text = order(dir, ['--screen', 'docs/d.md'])
  assert.ok(text.includes(`\`${D}design.md\` — added for screen work (--screen)`))
}))
