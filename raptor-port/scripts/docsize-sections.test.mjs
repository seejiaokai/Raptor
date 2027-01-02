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
/* the page in the real one's shape since 24 Dec 26 (D4500): the list at its top, a bullet a section saying when to open it,
   then "→ §Name"; a follow-on line; the bare "More: §…" its headings carry; a general line */
const PAGE = ['# How we work', '', '<!-- shape: page -->', '', '## Open its section first', '',
  '- An `/overnight` run, or any run he leaves unattended → §Overnight runs. He selects each night\'s jobs [D10, D11].',
  '- A compaction, held by a guard, or a change to its set-up → §Compaction [D20, D21, D22].',
  '- Of that section: the guard is off when he is away [D22].',
  '- The repo\'s visibility, secrets or links → §Secrets and the repo. It stays public until he says otherwise [D30, D31].', '',
  '## Records',
  '- Records state the decision, not the transcript [D1, D2].', '',
  '## Long runs', '', 'More: §Compaction and §Overnight runs.', ''].join('\n')
const row = (d, meaning, home = '`.claude/rules/decisions/how-we-work.md`') => RL.cellsOf(`| ${d} | 11 Dec 26 | his words | **The rule of ${d}.** ${meaning} | ${home} |`)
const run = (pageNow, { guide = GUIDE, guideBase = guide, pageBase = PAGE, rows = new Map(), allowed = new Set(), oldRulings = new Set() } = {}) =>
  RL.sortProblems({ pageNow, pageBase, guideNow: guide, guideBase, rows, allowed, oldRulings })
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

test('a new bullet OPENING with a section\'s words fails, as "a section, likely §X" (Fable\'s review 1)', () => {
  const now = add('- An unattended run never stops for a question [D95].')
  const [p] = run(now)
  assert.deepEqual(sectionsOf([p]), ['D95:Overnight runs'])
  assert.equal(p.strong, true)
  assert.match(RL.sortMessage(p), /belongs to a section of raptor-port\/docs\/how-we-work-when-needed\.md, likely §Overnight runs — pick it by the rule's subject \(a new line opening with "unattended"\)/)
})

test('an old line gaining a ruling is not "new", so its words stay a note', () => {
  const page = PAGE.replace('not the transcript [D1, D2].', 'not the transcript, even on an unattended run [D1, D2].')
  const [p] = run(page.replace('[D1, D2].', '[D1, D2, D95].'), { pageBase: page })
  assert.equal(p.strong, false)
})

test('a section\'s words far into a new bullet are only noted, never failed, naming it', () => {
  const now = add('- A question he sends while work is running is answered at the end of the turn, in full and plainly; on an unattended run a line is added [D95].')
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

test('a ruling that had a row at the base is never new, however the page cites it (Fable\'s review 3: main archived D569)', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]')
  assert.deepEqual(run(now, { oldRulings: new Set(['D90']) }), [])
})

test('a pointer written with a comma before §, and a follow-on with words before its colon, still point (Fable\'s review 7)', () => {
  const page = PAGE.replace('→ §Compaction', '; open `raptor-port/docs/how-we-work-when-needed.md`, §Compaction')
    .replace('- Of that section: the guard', '- Also of it, for the guard: the guard')
  assert.deepEqual(sectionsOf(run(page.replace('[D20, D21, D22].', '[D20, D21, D22, D90].'), { pageBase: page })), ['D90:Compaction'])
  assert.deepEqual(sectionsOf(run(page.replace('away [D22].', 'away [D22, D91].'), { pageBase: page })), ['D91:Compaction'])
})

test('the page and the guide must meet: a § the guide lacks, or a section no line points to, fails (Fable\'s review 4)', () => {
  assert.deepEqual(RL.pointerProblems(PAGE, GUIDE), [])
  const renamed = RL.pointerProblems(PAGE, GUIDE.replace('## Compaction', '## Saving the chat'))
  assert.equal(renamed.length, 2)
  assert.match(renamed[0], /points to §Compaction, which is no section of/)
  assert.match(renamed[1], /§Saving the chat of .* has no line on how-we-work\.md pointing to it under "## Open its section first"/)
  assert.deepEqual(RL.pointerProblems(real(RL.GENERAL_PAGE), real(RL.WHEN_NEEDED)), [])
})

/* Astra's read of 8667f29e5 (11 Dec 26) */
test('a line whose words stand and only its rulings change is not a new line (Astra 2)', () => {
  const page = PAGE.replace('Records state the decision, not the transcript', 'Answer his questions in full, even on an unattended run')
  assert.equal(run(page.replace('[D1, D2]', '[D95]'), { pageBase: page }).some(p => p.strong), false)
})

test('a ruling that replaces an archived one of a section is tied to that section, by the base guide (Astra 1)', () => {
  /* the old D31 is archived and gone from today's guide; the new D99 replaces it, written on a general line */
  const now = add('- Run the scan once a week and record its result [D99].')
  const guideNow = GUIDE.replace('[D30, D31].', '[D30].')
  const rows = new Map([['D99', row('D99', 'Plain.')], ['D31', RL.cellsOf('| D31 | 1 Dec 26 | w | **REPLACED BY D99 (11 Dec 26).** **The old rule.** x | y |')]])
  const got = run(now, { guide: guideNow, guideBase: GUIDE, rows })
  assert.deepEqual(got.map(p => `${p.d}:${p.sections.filter(s => s.strong).map(s => s.name)}`), ['D99:Secrets and the repo'])
})

test('an empty guide is an error, never a pass (Astra 3)', () => {
  assert.ok(RL.pointerProblems(PAGE, '').length)
})

test('a ruling named only in a hidden comment of the guide is not stated there (Astra 3)', () => {
  const now = PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]')
  assert.ok(run(now, { guide: GUIDE + '\n<!-- D90 -->\n' }).some(p => p.strong))
})

test('while main is being brought in, the room "once main comes in" is not projected (Astra 5)', () => {
  assert.equal(RL.mainGrowth({ mainBytes: 18000, baseBytes: 17000, merging: true }), 0)
  assert.equal(RL.mainGrowth({ mainBytes: 18000, baseBytes: 17000, merging: false }), 1000)
})

/* the fresh Opus read of 8667f29e5 (11 Dec 26) */
test('an old line that grows a sentence with a new ruling, most of its rulings old, is not a new line (replay: D3076)', () => {
  const page = PAGE.replace('not the transcript [D1, D2].', 'not the transcript; the graph waits [D1, D2].')
  const now = page.replace('the graph waits [D1, D2].', 'the graph waits [D1, D2]. The M365 hosting trial starts now on his word, beside the building [D9706, D1].')
  assert.deepEqual(run(now, { pageBase: page }).filter(p => p.strong), [])
})

test('a new line citing two older general rulings beside its new one is still a new line (round-two read: S1, S1c)', () => {
  const page = real(RL.GENERAL_PAGE), guide = real(RL.WHEN_NEEDED)
  for (const line of ['- Unattended runs now send his phone a Teams note at every finished job [D9990, D5, D7].',
    '- Compaction is now held whenever a walk is running in another chat [D9991, D68, D69].']) {
    const got = RL.sortProblems({ pageNow: page.replace('## Records\n', '## Records\n' + line + '\n'), pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
    assert.ok(got.some(p => p.strong), `not failed: ${line}`)
  }
})

test('a new line citing one older ruling beside its new one is still a new line (Opus F2)', () => {
  const now = add('- The compaction guard stays off on weekend runs as well [D9700, D20].')
  const got = run(now)
  assert.equal(got.length, 1)
  assert.equal(got[0].strong, true)
})

test('a bare §Name at the end of a general line counts for the pointer check, but does not make the line a pointer (Opus F3, then the fix read\'s 2)', () => {
  const page = PAGE.replace('not the transcript [D1, D2].', 'not the transcript; account rota: §Compaction [D1, D2]. See also §7.0 of the order.')
  assert.deepEqual(RL.pointerProblems(page, GUIDE.replace('## Compaction', '## Compaction')), [])
  /* a general rule added to that general line is not failed as §Compaction's */
  assert.deepEqual(run(page.replace('[D1, D2]', '[D1, D2, D9704]'), { pageBase: page }).filter(p => p.strong), [])
})

/* the fresh Opus read of the fix commit 50a77f6f3 (11 Dec 26) */
test('a general line reworded with a new ruling is not a new line; a brand-new one opening the same words still fails (fix read 1)', () => {
  const page = real(RL.GENERAL_PAGE), guide = real(RL.WHEN_NEEDED)
  const old = page.split('\n').find(l => l.startsWith('- After any compaction the agent re-reads the saved state'))
  assert.ok(old, 'the compaction line is no longer on the page in these words: update this test')
  const reworded = old.replace('the files in hand', 'every file in hand').replace(/\[D868(?=[,\]])/, '[D868, D9998')
  assert.notEqual(reworded, old)
  assert.ok(reworded.includes('D9998'))
  /* (a fair line for it: brand-new on the page, the same words would fail) */
  assert.ok(RL.sortProblems({ pageNow: page.replace(old, reworded), pageBase: page.replace(old + '\n', ''), guideNow: guide, rows: new Map(), allowed: new Set() }).some(p => p.strong))
  const got = RL.sortProblems({ pageNow: page.replace(old, reworded), pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
  assert.deepEqual(got.filter(p => p.strong), [])
  const fresh = page.replace('## Records\n', '## Records\n- At the database step the bell sends a Teams message for every new line [D9997].\n')
  assert.ok(RL.sortProblems({ pageNow: fresh, pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() }).some(p => p.strong))
})

test('a section name that only begins another word is not that section (Opus tidiness)', () => {
  const page = PAGE.replace('not the transcript [D1, D2].', 'not the transcript; see §Compactions of another file [D1, D2].')
  assert.deepEqual(run(page.replace('[D1, D2]', '[D1, D2, D9705]'), { pageBase: page }), [])
})

test('on main itself, or once main is in, the room is not projected again; a shrink is said as one (Opus F6)', () => {
  assert.equal(RL.mainGrowth({ mainBytes: 18000, baseBytes: 17000, merging: false, hasMain: true }), 0)
  assert.equal(RL.roomLine('.claude/rules/decisions/oil.md', 17000, 18200, -300), '  oil.md: 17000 of 18200 bytes — 1200 left; once main comes in (it took out 300 since this branch left it), 1500 left')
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
  /* and security and access went onto the database line itself — on `main` the line still reads without them; on the
     multi-squadron batch, where that day's words landed (chat 353's bring-in of `main`, 11 Dec 26), it already holds
     "security, access", so there the new ruling is added at the same place */
  const db = page.includes('plan for or answer about security, access, the database step')
    ? page.replace('plan for or answer about security, access, the database step', 'plan for or answer about security, access [D9006], the database step')
    : page.replace('Before any work on, plan for or answer about the database step', 'Before any work on, plan for or answer about security, access [D9006], the database step')
  assert.notEqual(db, page, 'the database line is no longer on the page in these words: update this test')
  const got1 = RL.sortProblems({ pageNow: db, pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
  assert.deepEqual(got1.map(p => `${p.d}:${p.sections.filter(s => s.strong).map(s => s.name)}`), ['D9006:The platform and the database'])
  /* the three new multi-squadron bullets: each fails, as "likely" a section (that day they went to §Order of work) */
  for (const line of [
    '- The multi-squadron build is split into focused chats building at once on their own files, under a coordinator holding the plan, order, overlaps and merges into the batch [D9002, D9003].',
    '- While only one multi-squadron chat builds, no coordinator runs: each section chat merges its own work into the batch after a clean read of four [D9004].',
    '- Each multi-squadron section chat starts with a fresh Fable read of its own part of the plan against his answers on its page [D9007].',
  ]) {
    const got = RL.sortProblems({ pageNow: page.replace('## Records\n', '## Records\n' + line + '\n'), pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
    assert.ok(got.length > 0 && got.every(p => p.strong), `not failed: ${line.slice(0, 60)}`)
    for (const p of got) assert.match(RL.sortMessage(p), /likely §Multi-squadron reads and one-offs/)
  }
  /* and the paraphrases below are named, failed or noted */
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
  assert.match(RL.roomLine('.claude/rules/decisions/oil.md', 41914, 41950), /^  oil\.md: 41914 of 41950 bytes — 36 left; a new line of up to 600 characters may not fit: tighten the page's wording, no rule dropped, or raise the limit/)
  assert.equal(RL.roomLine('.claude/rules/decisions/oil.md', 17000, 18200), '  oil.md: 17000 of 18200 bytes — 1200 left')
  assert.equal(RL.roomLine('.claude/rules/decisions/oil.md', 18300, 18200), '  oil.md: 18300 of 18200 bytes — 100 OVER')
  /* with main's growth since the fork: the overflow seen before the bring-in (Fable's review 6) */
  assert.equal(RL.roomLine('.claude/rules/decisions/oil.md', 17000, 18200, 1500), '  oil.md: 17000 of 18200 bytes — 1200 left; once main comes in (it added 1500 since this branch left it), 300 OVER')
})

/* A RULE STATED IN THE GUIDE COUNTS (his D4500, 23 Dec 26): about 80 rules
   moved word for word from the general page to the guide, each opened by section when its moment comes. Read through
   debtSources and pageDebts, as the gate and the recorder both read them. */
const full = (d, mark = '') => `| ${d} | 11 Dec 26 | w | ${mark}**The rule of ${d}.** x | y |`
const liveOf = (rows, area = 'how-we-work.md') => new Map(rows.map(l => [RL.idOf(l), { line: l, area }]))
const LIVE = liveOf(['D1', 'D2', 'D10', 'D11', 'D20', 'D21', 'D22', 'D30', 'D31'].map(d => full(d)))
const withRow = (...rows) => new Map([...LIVE, ...liveOf(rows)])
const owed = ({ page = PAGE, guide = GUIDE, live = LIVE, archived = new Map(), bases = [{ guide: GUIDE, live: LIVE, archived: new Map() }], pages = [], rules = [] } = {}) =>
  RL.pageDebts(RL.debtSources({ pages: [{ f: RL.GENERAL_PAGE, text: page }, ...pages], rules, guide, bases }), live, archived)
    .map(x => `${x.kind}:${x.d}${x.missing ? '>' + x.missing.join('+') : ''}${x.by ? '>' + x.by : ''}${x.why ? ':' + x.why : ''}`)
/* the compaction section with one more line in it */
const guideLine = (line, guide = GUIDE) => guide.replace('- Every chat compacts', line + '\n- Every chat compacts')

test('a general ruling stated in a section the page points to is stated: the page owes no line for it (D4500)', () => {
  assert.deepEqual(owed({ live: withRow(full('D50')) }), ['unstated:D50'])
  assert.deepEqual(owed({ live: withRow(full('D50')), guide: guideLine('- A rule moved here word for word, read at its moment [D50].') }), [])
})

test('…stated only in the guide\'s head, in a section no page line points to, in a comment, or by a bare list, it is not (D4500)', () => {
  const live = withRow(full('D50')), says = 'A rule moved here word for word, read at its moment [D50].'
  assert.deepEqual(owed({ live, guide: GUIDE.replace('Moved whole from the page.', says) }), ['unstated:D50:unopened'])
  assert.deepEqual(owed({ live, guide: GUIDE + `\n## Lost section\n- ${says}\n` }), ['unstated:D50:unopened'])
  assert.deepEqual(owed({ live, guide: guideLine(`<!-- ${says} -->`) }), ['unstated:D50'])
  assert.deepEqual(owed({ live, guide: guideLine('- See also [D50, D20].') }), ['unstated:D50:short'])
  /* the pointer itself must be on the page, not in a comment of it */
  const guide = guideLine(`- ${says}`), hidden = PAGE.split('\n').map(l => l.includes('§Compaction') ? `<!-- ${l} -->` : l).join('\n')
  assert.ok(owed({ live, guide, page: hidden }).includes('unstated:D50:unopened'))
})

test('…and another area\'s ruling is never stated by the guide, which holds the general area\'s only', () => {
  const oil = { f: '.claude/rules/decisions/oil.md', text: '---\npaths:\n  - a/**\n---\n\n<!-- shape: page -->\n\n# OIL — how it works now\n' }
  const live = new Map([...LIVE, ...liveOf([full('D60')], 'oil.md')])
  assert.deepEqual(owed({ live, pages: [oil], guide: guideLine('- A rule of the leave area, spoken of here in passing [D60].') }), ['unstated:D60:elsewhere'])
})

test('a new line of the guide is checked as a page line is: a change left off, a replaced ruling, a number that is none', () => {
  const live = withRow(full('D51', '**— NARROWED 12 Dec 26 BY D52: less.** '), full('D52'))
  const archived = new Map([['D9', RL.cellsOf('| D9 | 1 Dec 26 | **REPLACED BY D10 (11 Dec 26).** w | **The rule of D9.** x | y |')]])
  const both = '- The rule and its later change are stated here in full words [D51, D52].'
  assert.deepEqual(owed({ live, archived, guide: guideLine(both) }), [])
  assert.deepEqual(owed({ live, archived, guide: guideLine(both + '\n- The older rule stands here as it was first said [D51].') }), ['mark:D51>D52'])
  assert.deepEqual(owed({ live, archived, guide: guideLine(both + '\n- A rule that was replaced is still said here [D9].') }), ['stale:D9>D10'])
  assert.deepEqual(owed({ live, archived, guide: guideLine(both + '\n- A rule with a mistyped number is said here [D400].') }), ['none:D400'])
})

test('…a debt the guide already had at the base is let be, its line moved or reworded too; one more of it, or a new change, is caught', () => {
  const live = withRow(full('D51', '**— NARROWED 12 Dec 26 BY D52: less.** '), full('D52')), both = '- The rule and its later change are stated here in full words [D51, D52].'
  const line = '- The older rule stands here as it was first said [D51].'
  const guide = guideLine(both + '\n' + line), bases = [{ guide, live, archived: new Map() }]
  assert.deepEqual(owed({ live, guide, bases }), [])
  assert.deepEqual(owed({ live, bases, guide: guideLine(both) + '\n' + line + '\n' }), [])
  assert.deepEqual(owed({ live, bases, guide: guide.replace('as it was first said', 'as he first said it') }), [])
  assert.deepEqual(owed({ live, bases, guide: guideLine('- And the older rule is said a second time here [D51].', guide) }), ['mark:D51>D52'])
  /* a later ruling changes it too: the old debt stays quiet, the new one is named alone */
  const later = new Map([...live, ...liveOf([full('D51', '**— NARROWED 12 Dec 26 BY D52: less.** **— NARROWED 13 Dec 26 BY D53: less.** '), full('D53')])])
  assert.deepEqual(owed({ live: later, bases, guide: guide + '\n## Overnight runs\n- The latest change of all is stated here [D53].\n' }).filter(x => x.startsWith('mark:')), ['mark:D51>D53', 'mark:D51>D53'])
})

test('…while main is being brought in, a debt main\'s own guide has is not this branch\'s; with no base at all nothing of the guide is judged', () => {
  const live = withRow(full('D51', '**— NARROWED 12 Dec 26 BY D52: less.** '), full('D52'))
  const guide = guideLine('- The rule and its later change are stated here in full words [D51, D52].\n- The older rule stands here as it was first said [D51].')
  const fork = { guide: GUIDE, live: LIVE, archived: new Map() }, main = { guide, live, archived: new Map() }
  assert.deepEqual(owed({ live, guide, bases: [fork] }), ['mark:D51>D52'])
  assert.deepEqual(owed({ live, guide, bases: [fork, main] }), [])
  assert.deepEqual(owed({ live, guide, bases: null }), [])
})

/* THE PAGE AND ITS GUIDE KEEP THEMSELVES SHORT (his D4502, 24 Dec 26): the figures stand in a notes file, read here */
const roomFile = (rows, tidied = '24 Dec 26 — the first figures') => ['# Room', '', '| What | Bytes |', '|---|---|', ...rows.map(([k, n]) => `| ${k} | ${n} |`), '', `**Last tidied:** ${tidied}`, ''].join('\n')
const ROOM_ROWS = [['The page', '1,500'], ['Held: job one (`claude/one`)', '300'], ['Held: job two', '200'], ['Any other section', '400'], ['§Compaction', '700']]
const swap = (k, n) => ROOM_ROWS.map(r => r[0] === k ? [k, n] : r), drop = k => ROOM_ROWS.filter(r => r[0] !== k)
const fill = (head, bytes) => head + 'x'.repeat(bytes - Buffer.byteLength(head) - 1) + '\n'
const pageOf = n => fill('# How we work\n\n- ', n), guideOf = (night, save) => '# Guide\n\n' + fill('## Overnight runs\n\n- ', night) + fill('## Compaction\n\n- ', save)
const roomSays = (o = {}) => RL.roomProblems({ room: RL.roomOf(o.now ?? roomFile(ROOM_ROWS)), was: o.was === null ? null : RL.roomOf(o.was ?? roomFile(ROOM_ROWS)), page: o.page ?? pageOf(900), guide: o.guide ?? guideOf(300, 600) })

test('the page is too full at its limit less the room held for named jobs; each section at its own figure (D4502)', () => {
  assert.deepEqual(roomSays().fails, [])
  assert.deepEqual(roomSays({ page: pageOf(1000), guide: guideOf(400, 700) }).fails, [])      // to the byte
  const over = roomSays({ page: pageOf(1001) }).fails
  assert.equal(over.length, 1); assert.match(over[0], /how-we-work\.md is 1 byte over the 1,000 it may fill now \(1,500, less 500 held for job one \(`claude\/one`\), job two; /)
  const night = roomSays({ guide: guideOf(450, 700) }).fails
  assert.equal(night.length, 1); assert.match(night[0], /§Overnight runs of raptor-port\/docs\/how-we-work-when-needed\.md is 50 bytes over its 400/)
  assert.match(roomSays({ guide: guideOf(400, 701) }).fails.join(), /§Compaction .* is 1 byte over its 700/)
  /* what to do is said each time, in his order: make the room, a fresh read, only then the figure, and never ask him */
  for (const f of [over[0], night[0]]) {
    const at = [/make room first, before this change goes live, in a commit of its own/, /No rule is dropped or changed/, /a fresh Opus/, /Only if it still does not fit/, /raise its figure in raptor-port\/docs\/how-we-work-room\.md/, /without asking him/].map(r => f.search(r))
    assert.ok(at.every((x, i) => x > (at[i - 1] ?? -1)), f)
  }
  /* Windows line ends count once, and letters by their bytes */
  assert.deepEqual(roomSays({ page: pageOf(1000).replace(/\n/g, '\r\n'), guide: guideOf(400, 700).replace(/\n/g, '\r\n') }).fails, [])
  assert.equal(roomSays({ page: pageOf(1000).replace('xx', '—') }).fails.length, 1)
})

test('a figure goes up only in a change that says what was tidied; down, is free; taking held room is a raise like any other (D4502)', () => {
  const ups = [[swap('The page', '1,600'), /what the page may fill from 1,000 to 1,100/], [swap('§Compaction', '800'), /§Compaction from 700 to 800/], [swap('Any other section', '500'), /any other section from 400 to 500/],
    [[...ROOM_ROWS, ['§Overnight runs', '450']], /§Overnight runs from 400 to 450/]]
  for (const [rows, what] of ups) {
    const bare = roomSays({ now: roomFile(rows) })
    assert.equal(bare.fails.length, 1); assert.match(bare.fails[0], what); assert.match(bare.fails[0], /"Last tidied" line is the one it had/)
    const told = roomSays({ now: roomFile(rows, '25 Dec 26 — two repeats joined; compared by a fresh Opus') })
    assert.deepEqual(told.fails, []); assert.match(told.notes.join(), what); assert.match(told.notes.join(), /closing report/)
  }
  for (const rows of [swap('The page', '1,400'), swap('§Compaction', '650'), swap('Any other section', '350')]) assert.deepEqual(roomSays({ now: roomFile(rows) }), { fails: [], notes: [] })
  /* a section's own row taken out: it falls to the common figure, which is lower here */
  assert.deepEqual(roomSays({ now: roomFile(drop('§Compaction')), guide: guideOf(300, 390) }), { fails: [], notes: [] })
  /* held room taken, by the job it is for or by another, needs the line too: it once passed with only a note, and a row
     taken out, lowered or no longer read as a row lifted the page's room for anyone (the fresh Opus read, 24 Dec 26) */
  const taken = [drop('Held: job one (`claude/one`)'), swap('Held: job two', '50')]
  for (const rows of taken) assert.match(roomSays({ now: roomFile(rows) }).fails.join(), /what the page may fill from 1,000 to 1,\d+, but its "Last tidied" line is the one it had/)
  const took = roomSays({ now: roomFile(taken[0], '25 Dec 26 — job one\'s lines brought in, its room taken'), page: pageOf(1300) })
  assert.deepEqual(took.fails, []); assert.match(took.notes.join(), /what the page may fill from 1,000 to 1,300/)
  /* a held row reworded, its figure the same: nothing to say */
  assert.deepEqual(roomSays({ now: roomFile(ROOM_ROWS.map(r => r[0] === 'Held: job two' ? ['Held: the second job', '200'] : r)) }), { fails: [], notes: [] })
  /* the file's first change has nothing to be measured from */
  assert.deepEqual(roomSays({ was: null }).fails, [])
})

test('the whole guide is measured: its head, text under a second title, and a section written twice (the fresh Opus read, 24 Dec 26)', () => {
  const g = guideOf(300, 600), big = '- ' + 'y'.repeat(600) + '\n'
  assert.match(roomSays({ guide: g.replace('# Guide\n', () => '# Guide\n\n' + big) }).fails.join(), /The text above the first section of .* over its 400/)
  assert.match(roomSays({ guide: g + '# More\n\n' + big }).fails.join(), /§Compaction .* over its 700/)
  assert.match(roomSays({ guide: g + fill('## Compaction\n\n- ', 200) }).fails.join(), /§Compaction .* is 100 bytes over its 700/)
  assert.deepEqual(RL.sectionSizes(g + fill('## Compaction\n\n- ', 200)).filter(([n]) => n === 'Compaction'), [['Compaction', 800]])
})

test('a job whose room is held is told to take its own row out before it shortens anything; the room line counts what is held', () => {
  const f = roomSays({ page: pageOf(1200) }).fails[0]
  assert.ok(f.search(/if this change brings in the lines of one of these jobs, take its row out first/) > 0 && f.search(/take its row out first/) < f.search(/make room first/), f)
  assert.match(f, /How a tidy is done stands in raptor-port\/docs\/how-we-work-room\.md: read it first/); assert.match(f, /rewrite its "Last tidied" line/); assert.match(f, /and no more/)
  const line = RL.roomTable(RL.roomOf(roomFile(ROOM_ROWS)), pageOf(900), guideOf(300, 650))
  assert.match(line, /how-we-work\.md 900 of 1,000 bytes — 100 left/); assert.match(line, /§Overnight runs 100, §Compaction 50/)
})

test('figures that cannot be read fail, never pass as "no limit"; a section named wrongly too (D4502)', () => {
  for (const bad of ['', '# Room\n', roomFile(drop('The page')), roomFile(drop('Any other section')), roomFile(swap('The page', 'about 1,500')), roomFile(swap('§Compaction', '')), roomFile([...ROOM_ROWS, ['Compaction', '700']]),
    roomFile([...ROOM_ROWS, ['The page', '9,000']]), roomFile([...ROOM_ROWS, ['Held: job two', '200']]), roomFile(ROOM_ROWS).replace('| §Compaction | 700 |', ' | §Compaction | about 700 |'), roomFile(ROOM_ROWS).replace(/\*\*Last tidied.*\n/, ''), roomFile(ROOM_ROWS, ' ')]) {
    assert.equal(RL.roomOf(bad), null, bad); assert.match(roomSays({ now: bad }).fails.join(), /how-we-work-room\.md could not be read/)
  }
  assert.match(roomSays({ now: roomFile([...ROOM_ROWS, ['§Compactions', '700']]) }).fails.join(), /names §Compactions, which is no section/)
})

test('today\'s figures are read, and today\'s page and guide fit them (D4502)', () => {
  const room = RL.roomOf(real(RL.ROOM_FILE)); assert.ok(room)
  assert.deepEqual(RL.roomProblems({ room, was: room, page: real(RL.GENERAL_PAGE), guide: real(RL.WHEN_NEEDED) }).fails, [])
})

test('a new line opening with the new sections\' words is sent to them; a general line that only brushes them is not (D4500)', () => {
  const page = real(RL.GENERAL_PAGE), names = ['Readers and checks', 'Walks and his PC', 'Mock-ups and question pages']
  const guide = real(RL.WHEN_NEEDED) + names.filter(n => !RL.guideSections(real(RL.WHEN_NEEDED)).some(s => s.name === n)).map(n => `\n## ${n}\n- Its rules are read here at their moment.\n`).join('')
  const strong = line => RL.sortProblems({ pageNow: page.replace('## Records\n', '## Records\n' + line + '\n'), pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })
    .filter(p => p.strong).flatMap(p => p.sections.filter(s => s.strong).map(s => s.name))
  for (const [line, want] of [
    ['- Each code read of a large change now opens with the oldest file first [D9201].', names[0]],
    ['- Fresh, blind readers get the list of files in one message [D9202].', names[0]],
    ['- A live walk that loses its browser starts again from its last picture [D9203].', names[1]],
    ['- The booked places are shown to him in the morning note [D9204].', names[1]],
    ['- Every mock-up carries the date it was drawn in its corner [D9205].', names[2]],
    ['- A questions page never holds more than five questions [D9206].', names[2]],
  ]) assert.deepEqual(strong(line), [want], line)
  for (const line of [
    '- Read the whole message before answering him, and check each number in it [D9211].',
    '- His PC is never restarted by a chat without his word [D9212].',
    '- A question he has answered is never asked again in other words [D9213].',
    '- Check the date of a rule before relying on it, and say which one was followed [D9214].',
    '- A picture he sends is opened at full size before it is spoken of [D9215].',
  ]) assert.deepEqual(strong(line), [], line)
})

/* the fresh Opus read of e0ca4023ad (24 Dec 26), findings 1, 2, 3, 6, 8 and the advice */
/* The real page's list AS THE CHECK READS IT (RL.openings): one { name, line, text } for each "→ §Name" of a bullet that
   opens a section. The two tests on the real page below run on every pull request, so they must hold for every edit the
   check accepts. A reading of their own had twice failed such edits (the second and third fresh reads, 24 Dec 26: a
   second bullet, a wrapped one, a bullet that opens nothing, "→§Name", a "### " heading in the list) — so they have none. */
const realOpens = (page, guide) => { const got = RL.openings(page, RL.guideSections(guide)); assert.ok(got.length, 'the page has no list: update this test'); return got }
/* the page without the statements that start on these lines, each cut from its first line to the last before the next statement */
const without = (page, lines) => {
  const ls = page.split('\n'), sts = RL.statementsOf(page), cut = new Set()
  sts.forEach((s, k) => { if (lines.has(s.line)) for (let n = s.line; n < (sts[k + 1]?.line ?? ls.length + 1); n++) if (ls[n - 1].trim()) cut.add(n) })
  return ls.filter((l, i) => !cut.has(i + 1)).join('\n')
}

test('the real page: a section whose every line in the list is gone is a failure, and so is the whole list (finding 1)', () => {
  const page = real(RL.GENERAL_PAGE), guide = real(RL.WHEN_NEEDED), opens = realOpens(page, guide), names = RL.guideSections(guide).map(s => s.name)
  assert.deepEqual(RL.pointerProblems(page, guide), [])
  for (const name of names) {
    const own = new Set(opens.filter(o => o.name === name).map(o => o.line))
    assert.ok(own.size, name)
    assert.ok(RL.pointerProblems(without(page, own), guide).some(p => p.startsWith(`§${name} of `) && /has no line on how-we-work\.md pointing to it/.test(p)), name)
  }
  assert.ok(RL.pointerProblems(without(page, new Set(opens.map(o => o.line))), guide).length >= names.length)
})

test('the list is read one way, whatever its lay-out: two bullets or two arrows, a wrapped line, no space, small letters, a "### " heading', () => {
  const secs = RL.guideSections(GUIDE), got = page => RL.openings(page, secs).map(o => o.name), line = PAGE.split('\n').find(l => l.includes('→ §Compaction'))
  const all = ['Overnight runs', 'Compaction', 'Secrets and the repo']
  assert.deepEqual(got(PAGE), all)
  assert.deepEqual(got(PAGE.replace('→ §Compaction', '→§compaction')), all)
  assert.deepEqual(got(PAGE.replace('set-up → §Compaction', 'set-up\n  → §Compaction')), all)
  assert.deepEqual(got(PAGE.replace('→ §Secrets and the repo', '→ §Secrets and\n  the repo')), all)
  assert.deepEqual(got(PAGE.replace(line, () => '### Runs and saving\n\n' + line)), all)
  assert.deepEqual(got(PAGE.replace(line, () => line + '\n- No moment here fits: search the guide by its words.')), all)
  /* a second bullet, and a second arrow on one bullet: each is read, in the page's order */
  assert.deepEqual(got(PAGE.replace(line, () => line + '\n- The guard is off while he sleeps → §Compaction. Look there first.')), ['Overnight runs', 'Compaction', 'Compaction', 'Secrets and the repo'])
  assert.deepEqual(got(PAGE.replace(line, () => line.replace(' [D20', ' When it runs at night too → §Overnight runs [D20'))), ['Overnight runs', 'Compaction', 'Overnight runs', 'Secrets and the repo'])
  /* with the first arrow gone, the second still keeps its section's line */
  assert.deepEqual(RL.pointerProblems(PAGE.split('\n').filter(l => !l.includes('→ §Overnight runs. He selects')).join('\n').replace(line, () => line.replace(' [D20', ' When it runs at night too → §Overnight runs [D20')), GUIDE), [])
})

test('only a line of the list saying when opens a section: not a mention, a bare name, or a line under another heading (finding 1)', () => {
  const live = withRow(full('D50')), guide = guideLine('- A rule moved here word for word, read at its moment [D50].'), line = PAGE.split('\n').find(l => l.includes('→ §Compaction'))
  for (const other of ['- Never open §Compaction for this.', '- §Compaction was retired, do not use it.', '- See `shipping.md` §Compaction.', '- → §Compaction.', '- Compaction → §Compaction.', '\nA compaction, or a change to its set-up → §Compaction.\n']) {
    const page = PAGE.replace(line, () => other)
    assert.match(RL.pointerProblems(page, GUIDE).join(), /§Compaction of .* has no line on how-we-work\.md pointing to it/, other)
    assert.ok(owed({ live, guide, page }).includes('unstated:D50:unopened'), other)
  }
  const elsewhere = PAGE.replace(line + '\n', '').replace('## Records\n', '## Records\n' + line + '\n')
  assert.equal(RL.pointerProblems(elsewhere, GUIDE).length, 1)
})

test('the words after a section\'s name are never read: every line opens its whole section, and there are no parts', () => {
  const whole = '- A compaction, held by a guard, or a change to its set-up → §Compaction'
  const guide = GUIDE.replace('## Secrets and the repo', '### The two accounts\n- They take turns, one from Monday and one from Thursday [D50].\n\n## Secrets and the repo'), live = withRow(full('D50'))
  for (const after of [
    /* ordinary sentences, which a reading of "only" had failed (the third fresh read, 24 Dec 26, finding 1) */
    ', only when he is away', ', only if the guard refuses', ' (only once a chat)', ' only after his word', '; only he may switch it off', ' — only-once jobs aside',
    /* words about a part, in every form met: for the chat reading the page, never for the check (its finding 2) */
    ', only its part "The two accounts"', '. Only its part "The two accounts"', ', its part "The two accounts" only', ', under "The two accounts" only', ', **only** its part "The two accounts"', ', only its part "No such part"',
    ', under the heading that fits', ', its first part', '. Only he may say so', ', whose only rule binds here']) {
    const page = PAGE.replace(whole, () => `${whole}${after}. Read it first.`)
    assert.deepEqual(RL.pointerProblems(page, guide), [], after)
    /* the rule under the "### " heading is opened with the rest of its section */
    assert.deepEqual(owed({ live, guide, page }), [], after)
  }
  /* a section loses its line only when no "→ §Name" of the list names it */
  const gone = PAGE.replace(whole, () => '- A compaction, held by a guard, or a change to its set-up: see "The two accounts"')
  assert.match(RL.pointerProblems(gone, guide).join(), /§Compaction of .* has no line on how-we-work\.md pointing to it/)
  assert.deepEqual(owed({ live, guide, page: gone }), ['unstated:D50:unopened'])
})

test('a new ruling on any line of the real page\'s list fails as that section\'s, and one changing a ruling cited there too (finding 3)', () => {
  const page = real(RL.GENERAL_PAGE), guide = real(RL.WHEN_NEEDED), ls = page.split('\n'), first = new Map()
  const strong = ps => ps.filter(p => p.strong).flatMap(p => p.sections.filter(s => s.strong).map(s => s.name))
  /* each bullet that opens a section, with the first it names: the new sentence goes in at the bullet's start, which no wrapping moves */
  for (const o of realOpens(page, guide)) if (!first.has(o.line)) first.set(o.line, o.name)
  for (const [line, name] of first) {
    const pageNow = ls.map((l, i) => i === line - 1 ? l.replace(/^(\s*(?:[-*+]|\d+[.)])\s+)/, m => m + 'The kettle is filled twice before each start [D99301]. ') : l).join('\n')
    assert.notEqual(pageNow, page, name)
    assert.ok(strong(RL.sortProblems({ pageNow, pageBase: page, guideNow: guide, rows: new Map(), allowed: new Set() })).includes(name), name)
  }
  /* on the made-up page, whose rulings no one replaces */
  assert.deepEqual(strong(run(add('- The kettle is filled twice before each start [D9302].', '## Records'), { rows: new Map([['D9302', row('D9302', 'It narrows D20: less.')]]) })), ['Compaction'])
})

test('a rule taken off the page, the guide only naming its number in words it already had, is noted for a reader (finding 2)', () => {
  const page = PAGE.replace('## Records\n', '## Records\n- What a chat makes goes in its own folder, and is cleared once live [D50].\n')
  const guide = guideLine('- The kit is unpacked only into a chat\'s own folder, never the project [D20, D50].'), live = withRow(full('D50'))
  const bases = [{ page, guide, live, archived: new Map() }], left = (o = {}) => RL.leftToGuide(RL.debtSources({ pages: [{ f: RL.GENERAL_PAGE, text: PAGE }], rules: [], guide, bases, ...o }), live)
  assert.deepEqual(left(), [{ d: 'D50', lines: [9] }])
  assert.match(RL.leftNote(left()), /^1 ruling left how-we-work\.md .*line 9: D50$/)
  /* its number added to a line the guide had is no carrying over; its words are */
  const was = guideLine('- The kit is unpacked only into a chat\'s own folder, never the project [D20].')
  assert.equal(left({ bases: [{ ...bases[0], guide: was }] }).length, 1)
  assert.deepEqual(left({ guide: guideLine('- What a chat makes goes in its own folder, and is cleared once live [D50].', guide) }), [])
  /* still on the page, stated in a file every chat loads, taken off by main, or nothing to measure from: nothing to say */
  assert.deepEqual(left({ pages: [{ f: RL.GENERAL_PAGE, text: page }] }), [])
  assert.deepEqual(left({ rules: [{ f: '.claude/rules/x.md', text: '# X\n\n- What a chat makes goes in its own folder [D50].\n' }] }), [])
  assert.deepEqual(left({ bases: [bases[0], { ...bases[0], page: PAGE }] }), [])
  assert.deepEqual(left({ bases: null }), [])
  /* several, by the guide's line, counted */
  assert.match(RL.leftNote([{ d: 'D50', lines: [10] }, { d: 'D7', lines: [4, 9] }, { d: 'D51', lines: [10] }]), /^3 rulings left .*line 4, 9: D7 · line 10: D50, D51$/)
})

test('while main is brought in, an old debt both sides hold is let be once, not twice (finding 6)', () => {
  const live = withRow(full('D51', '**— NARROWED 12 Dec 26 BY D52: less.** '), full('D52')), old = guideLine('- The rule and its later change are stated here in full words [D51, D52].\n- The older rule stands here as it was first said [D51].')
  const side = { guide: old, live, archived: new Map() }, guide = guideLine('- And the older rule is said a second time here [D51].', old)
  assert.deepEqual(owed({ live, guide, bases: [side] }), ['mark:D51>D52'])
  assert.deepEqual(owed({ live, guide, bases: [side, side] }), ['mark:D51>D52'])
})

test('a single "# " title ends a section: what stands under it is stated nowhere (finding 8)', () => {
  const guide = GUIDE.replace('## Secrets and the repo', '# Retired, no longer in force\n\n- A rule moved here word for word, read at its moment [D50].\n\n## Secrets and the repo')
  assert.deepEqual(owed({ live: withRow(full('D50')), guide }), ['unstated:D50:unopened'])
  assert.deepEqual(RL.guideSections(guide).map(s => [...s.cites]).flat().filter(d => d === 'D50'), [])
})

test('the sort\'s advice says when a rule goes on the page (D4500)', () => {
  const msg = RL.sortMessage(run(PAGE.replace('§Compaction [D20, D21, D22]', '§Compaction [D20, D21, D22, D90]'))[0])
  assert.match(msg, /state it in full there, its number beside it, not on the page/)
  assert.match(msg, /It goes on the page if most jobs need it, if a chat that sees only the page would do harm without it, or if in doubt \(D4500/)
})

/* the second fresh read, of 30f2953f94 (24 Dec 26), findings 2 to 5 */
const WHOLE = '- A compaction, held by a guard, or a change to its set-up → §Compaction'
test('every § on a "When-needed guide:" line is checked, whatever joins the names; another file\'s, and any other sentence\'s, is not (finding 4)', () => {
  const at = line => PAGE.replace('More: §Compaction and §Overnight runs.', () => line), wrong = line => RL.pointerProblems(at(line), GUIDE).map(p => /points to §(.*), which is no section of/.exec(p)?.[1])
  assert.deepEqual(wrong('When-needed guide: §Compaction and §Overnight runs.'), [])
  assert.deepEqual(wrong('When-needed guide: §Compactions.'), ['Compactions'])
  assert.deepEqual(wrong('When-needed guide: §Compactions or §Overnight runs.'), ['Compactions'])
  assert.deepEqual(wrong('When-needed guide: §Compaction and §Night runs.'), ['Night runs'])
  assert.deepEqual(wrong('When-needed guide: §Saving the chat and §Night runs.'), ['Saving the chat', 'Night runs'])
  assert.deepEqual(wrong('When-needed guide: §Saving the chat, §Overnight runs, and §Night runs.'), ['Saving the chat', 'Night runs'])
  /* the words between the names are not read, so no joiner hides a wrong name (the third fresh read, 24 Dec 26, finding 4) */
  for (const line of ['When-needed guide: §Compaction or §Night runs.', 'When-needed guide: §Compaction. §Night runs.', 'When-needed guide: §Compaction (its set-up) and §Night runs.', 'When-needed guide: §Compaction & §Night runs.',
    'When-needed guide: §Compaction, also §Night runs.', '**When-needed guide:** §Night runs.', '**When-needed guide**: §Compaction; see too §Night runs.']) assert.deepEqual(wrong(line), ['Night runs'], line)
  assert.deepEqual(wrong('When-needed guide: §Compaction or §Overnight runs (the night\'s list).'), [])
  for (const other of ['When-needed guide: §Compaction. For what to read first, see `doc-structure.md` §What a chat reads.', 'When-needed guide: §Compaction, and `bug-check-order.md`, §2a.', 'See `record-decisions.md` §The rule.', 'The when-needed guide: §Night runs was its name once.', '- The checklist sends a walk to §2a of the order [D1, D2].']) assert.deepEqual(wrong(other), [], other)
})

test('a section\'s name may hold a comma, a full stop or a colon: the longest real name at that place is the one meant (finding 5)', () => {
  const name = 'Power cuts, storms: heat etc. (all of it)', more = `${GUIDE}\n## Power cuts\n- A power cut is told to him at once by the chat [D40].\n\n## ${name} — what to do\n- When the power fails the chat saves first, then waits [D50].\n`
  const page = PAGE.replace(WHOLE, () => `- The lights going out on his PC → §Power cuts.\n- A power cut on his PC, or a storm → §${name}. Save first.\n${WHOLE}`), live = withRow(full('D40'), full('D50'))
  assert.deepEqual(RL.pointerProblems(page, more), [])
  assert.deepEqual(owed({ live, page, guide: more }), [])
  /* the longer name's line does not open the shorter section */
  assert.deepEqual(RL.pointerProblems(page.replace('→ §Power cuts.', '→ the dark.'), more).map(p => p.split(' of ')[0]), ['§Power cuts'])
  /* the older pointer and the bare line read it too, and a new ruling on such a line is tied to it */
  assert.deepEqual(RL.pointerProblems(page.replace('More: §Compaction and', () => `When-needed guide: §${name} and §Compaction, §Power cuts and`), more), [])
  const old = page + `- Before a storm, open \`raptor-port/docs/how-we-work-when-needed.md\` §${name} [D50].\n`
  assert.deepEqual(RL.pointerProblems(old, more), [])
  assert.deepEqual(sectionsOf(run(old.replace('(all of it) [D50]', '(all of it) [D50, D90]'), { pageBase: old, guide: more })), ['D90:' + name])
})
