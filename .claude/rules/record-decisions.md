# Write his rulings down — at the moment he says them

Unscoped, so it loads before any project file. The record is one file per area under `.claude/rules/decisions/`, with
`DECISIONS.md` at the repo root as the front door and map (D137), and `.claude/hooks/record-decisions.sh` fires this
check on every message he sends.

## The lapse this exists to stop

A ruling stated mid-task can feel handled once the work is done. The lapse is mistaking the work for the record
(D13, D137). In a round of questions save his exact words at once and write the rules together at the round's end
(D4172, D4349). The examples are in `raptor-port/docs/guide-full.md` §Write his rulings down at the moment.

## The rule

- **Except during a round of questions, the moment he states something that outlives the current task, add it to its
  area’s rulings file before doing the work it implies** — not after the work, not at the end of the session, not "once I
  see where it lands" (D13, D137, D4172). Save his exact words at once; Opus writes the rule line and a fresh Opus
  checks it before it is recorded (D4349). During a round of questions, save his exact words in the project at once after
  each answer. At the round’s end Opus writes all the rules together and a fresh Opus checks them (D4349). Finish recording them before handing over to a
  new chat, before saving the chat to free room (about 80% full) and before using any answer. After a sudden stop, the
  next chat finishes the rules first (D4172).
  The three steps — and, for an area converted to a page, its own steps — are at the head of `DECISIONS.md`.
- Ask it of every message he sends: the hook asks it each time, and without hooks (Codex) you ask it yourself.
- What counts - a ruling, a product decision, a correction to how you work, a preference, a "leave it", a lasting "no",
  a change to an earlier ruling or an answer that passes the test below.
- What does not - ordinary task instructions and his own questions. Answer his questions in full. Ask before treating
  a hint as a preference.
- The test for an answer (D4229) - Will anything stay different after the job closes, including the app, a record, who
  may do what, a fault he accepts or how agents work? Does it change or set aside a ruling or loaded rule, even once?
  Either yes or any doubt means a ruling. Mark a one-off permission spent and archive it once used. Judge a "yes" or
  "no" by the question it answers.
- Two noes mean a choice within the rules for this job, with no ruling number. File work deferred in the backlog. If
  only the order or route to the same result changes, record his choice and the date in the plan.
- Where two noes leave a choice of how much to check, record at once (the agent's reading) the question, the risk he
  was told about, his choice, quoting him where the exact words matter, and the date on the job's evidence sheet under
  "what was not walked and why". Until the sheet exists, keep the note in the job's backlog item. Name the choice in the
  closing report.
- **Every entry names the file that will now carry it — and then you make that file carry it, with its D-number beside
  the ruling there.** The gate fails a new row whose Markdown home never mentions its number ([RULING-HOMES-AUDIT]).
- The rulings list is an index, never the only home: a ruling recorded only there is still lost, because nobody reads
  an index while building. The home is the document the next session will actually open — the behaviour register,
  `engine-rules.md`, `ui-contracts.md`, the standing order, the area file, or `raptor-port/CLAUDE.md` if every task
  needs it (`doc-structure.md`).
- **Never `OUTSTANDING.md` alone:** the backlog is where finished work leaves from, so a ruling homed only there is one
  archive pass from lost (D29 rule 2, D137, D4502) — a look-only design choice aside, next.
- **A look-only design choice stays off the pages** (D3241, D3243, D4065). Record how one screen looks for one job —
  a size, a place, a word, a count — with its number in the backlog item and any plan. Start the full row's last cell
  with `Look only: [ITEM-ID]`.
  The document check still fails a ruling written nowhere a builder will read, and counts the job's item and plan as such a place (D3243). Keep existing unbuilt lines, standing rules, who may do what, what is
  saved or recorded, how every screen behaves, what a fresh model would get wrong untold and doubtful cases on the page.
  A build is finished only when a test holds each choice and names its ruling (`DECISIONS.md`). A ruling only on how one built thing behaves
  moves from its page to the register of rules held by tests once a test holds it whole (D3380, D3393 — `DECISIONS.md`).
- **Put it where it belongs, not where you happen to be working.**

## Two catches, because the moment will sometimes be missed

1. **The checkpoint sweep (D4058).** Before the first closing commit, done report or handoff, re-read all he said this
   session, then at each later checkpoint only his messages since the last check. List each ruling. Check its area's
   rulings file **and** its real home for it. Check that rulings it replaced or restated in full (D971, D3244) and one-off
   permissions it spent are marked and archived (`DECISIONS.md` step 2, no fresh reader for a spent one-off, D3398).
2. **The report line.** Every closing report carries, beside Status / Changes / Checks / Walk / `Not checked:` (D4301):
   `Rulings: <n> recorded → <area file(s)> (D<x>–D<y>)` — or `Rulings: none this session`. A field that cannot be
   filled without doing the thing makes a miss visible to him, not just to you — the same shape as the `Walk:` line. The program's print of its jobs stands in it too, unchanged; what has no proof reads NOT CHECKED (`raptor-port/docs/bug-check-order.md` §9, D4643, D4647; shorter, and only where the report says a job is ready or live, once built: D4861).

## When a ruling overwrites another — fix what it leaves behind (D201)

**A new ruling that changes an old one states the whole rule as it now stands, so the old one leaves for the archive and
the pages cite only the newest — a fresh reader checks each pair, that nothing the old one still required is lost;
nothing is deleted (D3244; what still keeps an old one live: `DECISIONS.md` step 2).** When a new ruling overwrites or narrows an older one, the later wins (D90, D201) — but the older one lives on in every file that still states it, in the app that still
does it, and by its absence from the lists that should carry the new one. So, in the same change that records the
ruling:
1. **The documents.** Search for the rule's subject (the thing it governs — "own row", "change history", "OIL award"),
   not only its D-number, across `raptor-port/docs/` (the reference docs, `data-model.md` and its §11 permissions
   table, `handover-dataverse.md`, specs, look cards), code comments and test names. Correct each, or mark it with a
   pointer.
2. **The app.** If the app does not yet do what the new ruling says, file the build in `OUTSTANDING.md` with its place.
3. **The lists.** Add the ruling to every list it belongs in that does not carry it (the permissions table, a register).

The new row's "Where it lives now" names what was fixed and what was filed. A change inside `raptor-port/src` still never
trims a document, How we work and its guide aside (D29, D137, D4502) — a correction is not a trim.

## If you notice a ruling you never recorded

Say so plainly and record it, however old. Never fold it in quietly: he cannot tell a ruling that was captured from one
that merely got done.

## Read it before you ask him anything

Writing a ruling down is half the rule. Read the record before asking him, so a settled decision is never put
to him again as an open question (D53, D137).

### The check

- **Before you tell him something is undecided, before you put any choice to him, and before you call anything missing
  or unbuilt: search the rulings and the backlog** — `.claude/rules/decisions/` (every area, not only the ones loaded:
  an area loads only when one of its files is read, so a notes-only or design session has none of them), the full rows
  in `.claude/decisions-full/` (a short line — or a page's line once its area converts — is the rule; his words, its
  conditions and its readings are only there — D390, D1735), `DECISIONS-ARCHIVE.md` and `OUTSTANDING.md` (D53, D137).
- **Before changing or checking a screen, open its job item and plan and search the full rows for the screen** — its look-only choices load nowhere (D3241, D3243).
- Not the code. Not the specs folder. Those, by keyword, every time — with the shell's grep: the Grep tool prints
  "[Omitted long matching line]" for a full row, and a search that returned no text is not a read. It costs one search.
- A named entry is a pointer, not a scope; the backlog is read every time; search for a claim's subject, never its
  phrasing; a code comment is never evidence about today — the rulings win, and the comment is fixed in the same change.
  For the worked examples, see `raptor-port/docs/guide-full.md` §Write his rulings down at the moment.
- If what you put to him takes a word of his to mean one thing, that meaning is a reading: `DECISIONS.md`, "A reading".

## Keeping the list whole, and read by relevance (D136, D137, D390) — see `raptor-port/docs/doc-budget.md` §5

## The old wording of this file, its stories and worked examples with it — moved whole to `raptor-port/docs/archive/rule-files-2026-11-08.md` (D138, D1735)
