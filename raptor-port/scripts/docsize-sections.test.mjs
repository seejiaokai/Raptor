/* THE WHEN-NEEDED SORT'S TESTS — [RULES-SECTION-SORT] (chat 347, 11 Dec 26). The check (docsize-rulings.mjs
 * sortProblems, run by docsize.mjs) fails a ruling new on the general rulings page that belongs to a section of
 * raptor-port/docs/how-we-work-when-needed.md and is not stated there, naming the section; every run prints the room
 * left on each rulings page (roomLine). Pure functions, so these take a second or less.
 *
 * Run alone: node --test raptor-port/scripts/docsize-sections.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as RL from './docsize-rulings.mjs'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const real = f => readFileSync(join(REPO, f), 'utf8').replace(/\r\n/g, '\n')

/* a small guide in the real one's shape: a head, then one ## section per moment */
const GUIDE = ['# How we work — the rulings read when needed', '', 'Moved whole from the page.', '',
  '## Overnight runs', '- He selects each night\'s jobs; a run he leaves goes on [D10, D11].', '',
  '## Compaction', '- Every chat compacts at about 600,000 tokens, a guard holding it [D20, D21, D22].', '',
  '## Secrets and the repo', '- The repo stays public, its secrets scan required [D30, D31].', ''].join('\n')
/* the page: a general line, a pointer line for each section, a follow-on line */
const PAGE = ['# How we work', '', '<!-- shape: page -->', '', '## Records',
  '- Records state the decision, not the transcript [D1, D2].', '',
  '## Long runs',
  '- Before an `/overnight` run, open `raptor-port/docs/how-we-work-when-needed.md` §Overnight runs: he selects each night\'s jobs [D10, D11].',
  '- Every chat compacts at about 600,000 tokens; before changing the set-up, open `raptor-port/docs/how-we-work-when-needed.md` §Compaction [D20, D21, D22].',
  '- Of that section: the guard is off when he is away [D22].',
  '- The repo stays public until he says otherwise; open `raptor-port/docs/how-we-work-when-needed.md` §Secrets and the repo [D30, D31].', ''].join('\n')
const row = (d, meaning, home = '`.claude/rules/decisions/how-we-work.md`') => RL.cellsOf(`| ${d} | 11 Dec 26 | his words | **The rule of ${d}.** ${meaning} | ${home} |`)
const run = (pageNow, { guide = GUIDE, pageBase = PAGE, rows = new Map(), allowed = new Set() } = {}) =>
  RL.sortProblems({ pageNow, pageBase, guideNow: guide, rows, allowed })
const add = (line, after = '## Long runs') => PAGE.replace(after, after + '\n' + line)
const sectionsOf = probs => probs.map(p => `${p.d}:${p.sections.map(s => s.name).join('+')}`)

test('nothing new on the page: no problem', () => {
  assert.deepEqual(run(PAGE), [])
})

test('a new ruling cited on a section\'s pointer line, not stated in the guide, is failed naming that section', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]')
  assert.deepEqual(sectionsOf(run(now)), ['D90:Compaction'])
  assert.match(run(now)[0].sections[0].why, /points to §Compaction/)
})

test('the same ruling, once stated in that section of the guide, passes', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]')
  const guide = GUIDE.replace('[D20, D21, D22].', '[D20, D21, D22]. A new rule of it [D90].')
  assert.deepEqual(run(now, { guide }), [])
})

test('a follow-on line ("Of that section:") belongs to the pointer line above it', () => {
  const now = PAGE.replace('when he is away [D22].', 'when he is away [D22]; and a new point [D91].')
  assert.deepEqual(sectionsOf(run(now)), ['D91:Compaction'])
})

test('a new bullet citing mostly one section\'s own rulings is failed naming it', () => {
  const now = add('- A new rule about the guard and the saved state, as before [D92, D20, D21].')
  assert.deepEqual(sectionsOf(run(now)), ['D92:Compaction'])
  assert.match(run(now)[0].sections[0].why, /2 of the 2 other rulings it cites/)
})

test('a new bullet citing only one of a section\'s rulings among others is not failed for it', () => {
  const now = add('- A general rule that happens to name one, beside its own [D93, D20, D1, D2].')
  assert.deepEqual(run(now), [])
})

test('a ruling the page cites both on a pointer line and on a general line is not a section\'s own', () => {
  const page = PAGE.replace('not the transcript [D1, D2].', 'not the transcript [D1, D2, D20, D21].')
  const now = page.replace('## Long runs', '## Long runs\n- Another general rule [D94, D20, D21].')
  assert.deepEqual(run(now, { pageBase: page }), [])
})

test('a new bullet speaking of a section\'s subject (its words) is only noted, never failed, naming it', () => {
  const now = add('- An unattended run never stops for a question [D95].')
  const [p] = run(now)
  assert.deepEqual(sectionsOf([p]), ['D95:Overnight runs'])
  assert.equal(p.strong, false)
  assert.match(p.sections[0].why, /speaks of "unattended"/)
  assert.match(RL.sortMessage(p), /^D95 is new on the general rulings page \(line \d+\) and may belong to §Overnight runs/)
  assert.doesNotMatch(RL.sortMessage(p), /Docs-guard-allow/)
})

test('words and a layout clue together fail, naming the layout clue', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction, the overnight one too [D20, D21, D22, D90]')
  const [p] = run(now)
  assert.equal(p.strong, true)
  assert.match(RL.sortMessage(p), /belongs to §Compaction of /)
  assert.doesNotMatch(RL.sortMessage(p), /§Overnight runs/)
})

test('a ruling cited in the guide\'s opening paragraph counts as stated there', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]')
  assert.deepEqual(run(now, { guide: GUIDE.replace('Moved whole from the page.', 'Moved whole from the page (D90).') }), [])
})

test('a new general bullet with no clue passes', () => {
  assert.deepEqual(run(add('- A question he sends is answered at the turn\'s end [D96].')), [])
})

test('a new ruling whose full row narrows a section\'s own ruling is failed naming it', () => {
  const now = add('- A rule in plain words [D97].')
  const rows = new Map([['D97', row('D97', 'It narrows D21 for the night.')]])
  assert.deepEqual(sectionsOf(run(now, { rows })), ['D97:Compaction'])
  assert.match(run(now, { rows })[0].sections[0].why, /changes D21/)
})

test('an older row of a section marked as changed by the new one counts the same', () => {
  const now = add('- A rule in plain words [D98].')
  const rows = new Map([['D98', row('D98', 'Plain.')], ['D30', RL.cellsOf('| D30 | 1 Dec 26 | w | **NARROWED 11 Dec 26 BY D98.** **The old rule.** x | y |')]])
  assert.deepEqual(sectionsOf(run(now, { rows })), ['D98:Secrets and the repo'])
})

test('a new ruling whose full row says it lives in a section of the guide is failed naming it', () => {
  const now = add('- A rule in plain words [D99].')
  const rows = new Map([['D99', row('D99', 'Plain.', '`raptor-port/docs/how-we-work-when-needed.md` §Compaction')]])
  assert.deepEqual(sectionsOf(run(now, { rows })), ['D99:Compaction'])
  assert.match(run(now, { rows })[0].sections[0].why, /its full row names §Compaction/)
})

test('a ruling declared as binding every chat (Docs-guard-allow: every-chat:D<n>) passes', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]')
  assert.deepEqual(run(now, { allowed: new Set(['D90']) }), [])
  assert.deepEqual([...RL.everyChatAllowed(new Set(['every-chat:D90', 'D91', 'homes']))], ['D90'])
})

test('a ruling already on the page at the base is never this check\'s (a line moved or reworded)', () => {
  const now = PAGE.replace('- Records state the decision, not the transcript [D1, D2].', '').replace('## Long runs', '## Long runs\n- Records state the decision, not the transcript [D1, D2].')
  assert.deepEqual(run(now), [])
})

test('a range is read as every ruling in it', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D100–D102]')
  assert.deepEqual(sectionsOf(run(now)), ['D100:Compaction', 'D101:Compaction', 'D102:Compaction'])
})

test('the message names the section, the guide and the way out', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]')
  const msg = RL.sortMessage(run(now)[0])
  assert.match(msg, /D90 is new on the general rulings page/)
  assert.match(msg, /§Compaction of raptor-port\/docs\/how-we-work-when-needed\.md/)
  assert.match(msg, /Docs-guard-allow: every-chat:D90/)
})

test('every section of the real guide has its words, and no words name a section the guide lacks', () => {
  const names = RL.guideSections(real(RL.WHEN_NEEDED)).map(s => s.name).sort()
  assert.deepEqual(Object.keys(RL.SECTION_WORDS).sort(), names)
})

test('today\'s page, measured against itself, raises nothing', () => {
  const page = real(RL.GENERAL_PAGE)
  assert.deepEqual(RL.sortProblems({ pageNow: page, pageBase: page, guideNow: real(RL.WHEN_NEEDED), rows: new Map(), allowed: new Set() }), [])
})

/* The case met on 11 Dec 26 (chat 342, bringing main into the multi-squadron batch): lines written on the page before
   the 10 Dec layout, which had to be sorted into the guide by hand. Each, added to today's page, must be failed with the
   section it was sorted into then. Their numbers are made new here (D9001…), as they were new against main then. */
test('the 11 Dec 26 bring-in: each line that had to be sorted by hand is named with its section', () => {
  const page = real(RL.GENERAL_PAGE), guide = real(RL.WHEN_NEEDED)
  /* the 30-minute rule went onto the overnight line itself, as that day's branch wrote it */
  const night = page.replace(/he selects each night's jobs/, "he selects each night's jobs — with no reply in 30 minutes it starts on those recommended [D9001] —")
  assert.notEqual(night, page, 'the overnight line is no longer on the page in these words: update this test')
  const got0 = RL.sortProblems({ pageNow: night, pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
  assert.deepEqual(got0.map(p => `${p.d}:${p.sections.map(s => s.name)}:${p.strong}`), ['D9001:Overnight runs:true'])
  /* and security and access went onto the database line itself */
  const db = page.replace('Before any work on, plan for or answer about the database step', 'Before any work on, plan for or answer about security, access [D9006], the database step')
  assert.notEqual(db, page, 'the database line is no longer on the page in these words: update this test')
  const got1 = RL.sortProblems({ pageNow: db, pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
  assert.deepEqual(got1.map(p => `${p.d}:${p.sections.filter(s => s.strong).map(s => s.name)}`), ['D9006:The platform and the database'])
  /* written as new bullets of their own, these are named by their words only: a note, not a failure */
  const lines = [
    ['- The multi-squadron build is split into focused chats building at once on their own files, under a coordinator holding the plan, order, overlaps and merges into the batch [D9002, D9003].', 'Multi-squadron reads and one-offs'],
    ['- While only one multi-squadron chat builds, no coordinator runs: each section chat merges its own work into the batch after a clean read of four [D9004].', 'Multi-squadron reads and one-offs'],
    ['- Read this section and the data model\'s permissions table before any work touching security, access or how the database step is built [D9005].', 'The platform and the database'],
  ]
  for (const [line, want] of lines) {
    const now = page.replace('## Records\n', '## Records\n' + line + '\n')
    const got = RL.sortProblems({ pageNow: now, pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
    assert.ok(got.length > 0, `not caught: ${line.slice(0, 60)}`)
    for (const p of got) assert.ok(p.sections.some(s => s.name === want), `${p.d} named ${p.sections.map(s => s.name)} — wanted ${want}`)
  }
})

test('the lines kept on the page that day are not failed', () => {
  const page = real(RL.GENERAL_PAGE), guide = real(RL.WHEN_NEEDED)
  for (const line of [
    '- A simple read or check goes to one helper, never split across several loading the same context [D9101].',
    '- Every person named to him carries his role in brackets straight after the name, on every mention [D9102].',
    '- Before fixing a fault, and always when one feature keeps breeding faults, ask whether a guard rail would remove them [D9103].',
    '- A long run — GitHub\'s, a build, a suite — is read once near its measured end, never polled [D9104].',
  ]) {
    const now = page.replace('## Records\n', '## Records\n' + line + '\n')
    assert.deepEqual(RL.sortProblems({ pageNow: now, pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() }), [], line)
  }
})

test('the room left on a page is said in bytes, and a page that cannot take one more full line says so', () => {
  assert.equal(RL.roomLine('.claude/rules/decisions/how-we-work.md', 41914, 41950), '  how-we-work.md: 41914 of 41950 bytes — 36 left; a new line of up to 600 characters may not fit: state a when-needed section\'s ruling in raptor-port/docs/how-we-work-when-needed.md, or ask him for a raise (D1932)')
  assert.equal(RL.roomLine('.claude/rules/decisions/oil.md', 17000, 18200), '  oil.md: 17000 of 18200 bytes — 1200 left')
  assert.equal(RL.roomLine('.claude/rules/decisions/oil.md', 18300, 18200), '  oil.md: 18300 of 18200 bytes — 100 OVER')
})
