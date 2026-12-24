## Decision

**Take the part form out. The one part that has its own line becomes a section of its own in the guide.** After that the check reads only two fixed things: the mark `→ §`, and the longest guide heading that fits after it. It never reads the words that follow a name.

I built this on a copy and ran it. The 60 tests pass, every ordinary edit the two readers tried passes both the check and the tests, and every edit that drops a section's line fails both. Nothing in the worktree was touched; it is still clean at `102f0c54c5`. I ran one `git fetch origin main` to compare with `main`.

## The cause

Yes, reading free wording is the wrong idea, and it is the whole cause.

- **Section names work** because they are matched against a closed set, the guide's `## ` headings. A name is either one of them or it is not.
- **The part form did not have that.** `, only its part "Y"` sits in the place where the page is free to say anything ("its first part", "under the heading that fits", "only when he is away"). Telling a part from a sentence there means guessing intent from English. Each fix moved the guess: the first missed loose forms, the second failed ordinary sentences and still missed others. A third pattern would do the same.
- **The same fault, twice more.** The live-page tests had their own second reading of the list (`realList`, `opensOf`), which disagreed with the check's. The "When-needed guide:" lines were read through a list of joiner words (comma, semicolon, "and").

## The three options

| | What it does | Page (limit 38,500, now 38,386) | Guide | What it leaves |
|---|---|---|---|---|
| A. No parts, documents untouched | Both diet bullets open the whole section | 0 | 0 | The "recording a rule" line could be deleted unseen, and the part name the page quotes is checked by nothing |
| **B. The part becomes a section** | `## Recording or changing a ruling`; its bullet points to it | +5 bytes, to 38,391 | 8 lines moved whole, −1 byte | Nothing of this kind |
| C. A fixed mark for parts | Keeps parts, read by a symbol | about 0 | 0 | Keeps the part code and its tests; a part written in words still opens the whole section silently, which is the first fault again |

**Why B over A:** A is smaller but gives up the one thing the part form was for. B keeps it with the mechanism that already works, and adds no new grammar.

**Other open branches:** the list, the guide's `### ` headings and the part form exist only on this branch. `main`'s page has no list and `main`'s guide has eight sections and no `### `. So no other branch can hold a part-form line. If one ever arrives, the check fails it plainly ("§Recording or changing a ruling … has no line"); I probed that.

**One small cost of B:** D4349, D3244 and D3441 are now cited in two sections, so the sort's "most of its other rulings are §X's own" clue is a little weaker for lines citing them. It can miss, never wrongly fail.

## Build order for Opus

The exact text of every piece is in `D:/raptor-work/how-we-work-move/redesign/` (`new-block.txt`, `t-a.txt` to `t-e.txt`), and the five finished files are in its `after/` folder. Copy from the files; do not retype. I suggest thinking level high, as a repeated fault.

**1. Tests first, seen failing** — `raptor-port/scripts/docsize-sections.test.mjs`
- Replace `LIST`, `realList`, `opensOf` and the first real-page test with `t-a.txt` (`realOpens`, `without`, the real-page test, and a new test of the list's lay-out).
- Replace the test "a line that opens only a part of a section…" with `t-b.txt`.
- Replace the test "a new ruling on any line of the real page's list…" with `t-c.txt`.
- Delete the tests "a line meant to open one part but written another way fails…" and "a part's line gone: the failure names both ways out". Replace `const TWO = {…}` with `t-d.txt` (`const WHOLE = …`), and `TWO.whole` with `WHOLE` in the comma-name test.
- Replace the test "the names on a "When-needed guide:" line are checked…" with `t-e.txt`.
- Drop the third argument from every `RL.pointerProblems(…)` call that is left.

**2. The check** — `raptor-port/scripts/docsize-rulings.mjs`
- Replace everything from the comment `/* the names on a line that only says which section…` down to just before `/* which section each statement of the page points to` with `new-block.txt`. In short:
  - **Go:** `partName`, `placed`, `openedBy`, the `part` and `unread` fields, the `pageBase` parameter, and the three part messages ("outside …", "opens only a part…", "names the part…", "The part … has no line").
  - **`openings(page, secs)`:** now exported, returns `{ name, line, text }`.
  - **`unopenedLines`:** the guide's head, and any section with no line.
  - **`pointerProblems(pageNow, guideNow)`:** two arguments; one message per section with no line, worded as today.
  - **`namesOnGuideLine`:** one line. Every `§` on a "When-needed guide:" line is checked, except one straight after another file's name in backticks. The head may be bold.
- `unknownName`: `/\s+and\s*$/` becomes `/\s+(?:and|or)\s*$/`.
- `SECTION_WORDS`, after the diet's row, add:
  `'Recording or changing a ruling': /\b(?:rulings? (?:that )?(?:clash|conflict)|new ruling that changes|a ruling's rule)\b/i,`
- In the comment near line 449, `(openedBy)` becomes `(openings)`.

**3. The caller** — `raptor-port/scripts/docsize.mjs`, near line 1666
- Delete the comment line above it ("beside `main`'s page while `main` is being brought in…").
- The call becomes `const pointerFails = sortPage ? RL.pointerProblems(sortPage, sortGuide) : []`

**4. The guide** — `raptor-port/docs/how-we-work-when-needed.md`
- Cut the block `### Recording or changing a ruling`, its blank line, its five bullets and the blank line after them.
- Paste it directly above `## The rules diet — how the rules are kept, loaded and shortened`.
- Change its heading to `## Recording or changing a ruling`. The five bullets stay word for word.

**5. The page** — `.claude/rules/decisions/how-we-work.md`, two pointers, no rule word changed
- Line 26: `→ §The rules diet, only its part "Recording or changing a ruling".` becomes `→ §Recording or changing a ruling.`
- Line 36: `When-needed guide: §The rules diet.` becomes `When-needed guide: §The rules diet and §Recording or changing a ruling.`
- Line 27 (`→ §The rules diet, under the heading that fits.`) stays as it is and is still true.

**6. The map row** — `raptor-port/CLAUDE.md`, the row "The general rulings read when needed"
- `— the rules diet, the platform and the database,` becomes `— recording or changing a ruling, the rules diet, the platform and the database,`

**7. Run** `node --test raptor-port/scripts/docsize-sections.test.mjs` (expect 60 of 60), then the full document check. Steps 2, 4 and 5 must land together: the tests tie the word list to the guide's sections and the page's list to the guide.

**For the host:** no limit raise is needed. The guide move is text moved whole, so it takes the usual fresh read. The job still needs his "merge live".

## The tests

- **Go (3):** the part test, the "written another way" test, the "both ways out" test. They test code that no longer exists.
- **Stay, unchanged (55).**
- **Rewritten (3):**
  - The real page, a section's lines gone: now reads the list through `RL.openings`. Proves every real section, the new one included, fails when its lines go.
  - The real page, a new ruling on a list line: the sentence goes in at the bullet's start, so wrapping cannot break it. Proves each bullet ties a new ruling to its section.
  - The "When-needed guide:" test: adds the six joiner cases, a bold head, and another file's `§`.
- **Added (2):**
  - "The words after a section's name are never read": sixteen endings, among them the six sentences the last fix failed and five loose part forms. All pass, and the rule under a `### ` heading counts as opened.
  - "The list is read one way": two bullets, two arrows on one bullet, a wrapped line, `→§name`, small letters, a `### ` heading, a bullet with no arrow.

I broke the new check eight ways on the copy (no failure raised, first arrow only, a bare arrow opens, the list read anywhere, and so on). The tests caught all eight.

## The reader's four findings

1. **Any "only" fails an ordinary sentence — impossible now.** The check reads nothing after a name.
2. **Loose part forms open the whole section silently — impossible now.** There is no part form. What needed its own line is a section, held by the section check. Deleting its bullet fails the check and the live-page tests, which the reader noted the old tests had stopped doing.
3. **Live-page tests fail on edits the check accepts — impossible now for this cause.** The tests have no reading of their own. All four of the reader's edits and the five earlier ones pass.
4. **A wrong name hidden by a joiner — fixed.** All six of the reader's lines and the bold head are caught.

**Knowingly left:**
- A bare `§` of another document on a "When-needed guide:" line (`§2a of the order`) still fails, as before. Written after that file's name in backticks, it passes.
- The check holds one line per section, not the moments on it. Words that narrow inside a section ("its first part", "under the heading that fits") are for the reading chat and are checked by nothing, as they never were.
- The sort's follow-on lines ("Of that section:", "Also of it:") are still told by their opening words. A miss there reads a new ruling as general; it never fails a line. Nobody has reported it, so I left it.
- A line of 20,000 names takes about 4 seconds. This is as before, and the page's size limit keeps real lines far below it.

## Not checked

- The full document check on the real repo, `docsize-stale.test.mjs` and the self-test. They need the git repo; I read their code and found nothing that uses parts or the third argument.
- The new section's words replayed over the page's history. On today's page they match only the section's own bullet.
- Whether any branch is stacked on this one.

## The exact text

**`new-block.txt`** (step 2):

```js
/* A line that only says which sections a heading's further rules are in: "When-needed guide: §X and §Y." Every § on it is
   the guide's, whatever joins the names; only one straight after another file's name in backticks ("`doc-structure.md`
   §What a chat reads") is that file's. The words between the names are never read: a list of joiners (a comma, "and") had
   let a wrong name through after "or", "&", a full stop or a bracket (the third fresh read, 24 Dec 26). */
const GUIDE_LINE = /^[*_]*When-needed guide[*_]*:/i
const namesOnGuideLine = (st, secs) => GUIDE_LINE.test(st.text) ? namesAt(st.text, /(?<!`[,\s]*)§\s*/g, secs) : []
/* WHAT OPENS A SECTION (D4500): a rule may stand in the guide alone only while the list at the top of the page names its
   section AND when to open it. So only a bullet under OPEN_FIRST counts, with words before its "→ §X". Any "§X" on the page
   once did: with a bare "More: §X" under a heading, the whole list could be deleted unseen (the fresh Opus read, 24 Dec
   26).
   THE CHECK READS MARKS AND NAMES, NEVER THE WORDS AROUND THEM (the fresh Fable's redesign, 24 Dec 26): the mark "→ §", then
   the longest heading of the guide that fits. What follows the name is the page's own to word — "its first part", "under
   the heading that fits", "only when he is away" — and always opens the whole section. A line could once open one part
   of a section (`, only its part "Y"`): told from an ordinary sentence by its words, it first opened the whole section
   when written loosely, then failed every sentence with "only" in it and still missed others. So there are no parts:
   rules that need a line of their own in the list are a "## " section of their own in the guide. The "### " headings
   there are for its readers; this check does not read them.
   [{ name, line, text }] — exported so the tests on the real page read its list as the check does, never by a second
   reading of their own (the same read: theirs had failed four edits the check accepts) */
export const OPEN_FIRST = '## Open its section first'
export function openings(page, secs) {
  const out = []
  let on = false
  for (const st of statementsOf(page)) {
    if (isTitle(st) || isSection(st)) { on = st.text === OPEN_FIRST; continue }
    if (!on || st.kind !== 'bullet' || (st.text.split('→')[0].match(/[\p{L}\p{N}]+/gu) || []).length < 2) continue
    for (const { sec } of namesAt(st.text, ARROW, secs)) if (sec) out.push({ name: sec.name, line: st.line, text: st.text })
  }
  return out
}
/* the first line of every statement of the guide a chat is never told when to open: its head, and any section with no
   line in the list */
function unopenedLines(page, guide) {
  const open = new Set(openings(page, guideSections(guide)).map(o => o.name))
  let sec = null
  return new Set(statementsOf(guide).filter(st => { if (isTitle(st)) sec = null; else if (isSection(st)) sec = guideName(st.text); return !open.has(sec) }).map(st => st.line))
}
/* the page's pointers and the guide's sections must meet: a § the page names that the guide lacks (a section renamed)
   would switch the layout clues off without a sound (Fable's review 4); and each section needs its line in the list (above). */
export function pointerProblems(pageNow, guideNow) {
  const secs = guideSections(guideNow), sts = statementsOf(pageNow).filter(s => s.kind !== 'heading'), out = []
  if (!sts.length) return out
  /* a guide gone or emptied would switch the whole sort off (Astra 3, 11 Dec 26) */
  if (!secs.length) return [`${WHEN_NEEDED} is missing or has no "## " sections — the general rulings page points to its sections (D2460, D3475): restore it from the base`]
  for (const st of sts) {
    for (const { sec, said } of [...saidOn(st, secs), ...namesOnGuideLine(st, secs)]) { if (!sec) out.push(`${stem(GENERAL_PAGE)} line ${st.line} points to §${said}, which is no section of ${WHEN_NEEDED} — a section renamed or gone: point the line at the section's name as the guide's heading has it`) }
  }
  const open = new Set(openings(pageNow, secs).map(o => o.name))
  for (const s of secs) if (!open.has(s.name)) out.push(`§${s.name} of ${WHEN_NEEDED} has no line on ${stem(GENERAL_PAGE)} pointing to it under "${OPEN_FIRST}" — a chat is told there when to open it, or never reads its rules (D4500): add a bullet, the moment first, then "→ §" and the section's name as the guide's heading has it`)
  return out
}
```

**`t-a.txt`** (step 1, the helpers and two tests):

```js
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
```

**`t-b.txt`**:

```js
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
```

**`t-c.txt`**:

```js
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
```

**`t-d.txt`**:

```js
const WHOLE = '- A compaction, held by a guard, or a change to its set-up → §Compaction'
```

**`t-e.txt`**:

```js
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
```

## Files

Everything is in `D:/raptor-work/how-we-work-move/redesign/`:
- `new-block.txt`, `t-a.txt` to `t-e.txt` — the pieces above, byte for byte
- `after/` — the five finished files (`docsize-rulings.mjs`, `docsize-sections.test.mjs`, `docsize.mjs`, `how-we-work-when-needed.md`, `how-we-work.md`), to compare against once built
- `probe.mjs`, `mutate.mjs`, `time.mjs` — my probes; their paths point at my scratch copy, so they need repointing to rerun
