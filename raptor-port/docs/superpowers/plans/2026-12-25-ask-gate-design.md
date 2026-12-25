# [ASK-GATE] The design of the checker, version 4: the good parts, without a judge (his D4568 and D4573; chat 597, 25 Dec 26)
For the brief `raptor-port/docs/superpowers/briefs/2026-12-25-ask-gate-brief.md`. A builder needs this file alone. Version 3, with the judge and its trials' set-up, stands in git at `6a2fd85464`; what the trials and the three code reads gave: `2026-12-25-ask-gate-trials.md` beside this file. **Where a number comes from:** a run names its file; *estimate* means worked out, not run.

## 1. In plain words
On 25 December seven things reached him that he had already settled or that nobody can meet in the app today. The rule "look it up first" was loaded in every chat and not done. So this is no further rule: a guard stops the main chat once and puts the answer in front of it. It cannot make the chat read it (§7).
1. **Before a question.** A questions page, a question card or a question in the next-step box is refused once. The refusal shows the chat his nearest rulings, his order of work, what nobody can do today, and his own last words. Sent again, it goes through. No judge, no helper.
2. **Before a drawing is ordered** the same look, once.
3. **A helper ends each fault with one line:** who is signed in, on which screen, what they press; or that nobody can do it today. Only the line's shape is checked, and a report is refused once at most.
4. **Those lines bind the main chat.** An order that carries on a find sorted "not today" or "ruled, not built" is refused until it says what it does about it, and the chat is reminded of such finds just before its closing message.
5. **One short list** says what nobody can do today and what he has ruled that is not built yet. Every helper is handed it as it starts.

A question typed in a reply is counted, not stopped. The by-hand check of D4568 stands whole until he agrees that the checker replaces it (D4235).

## 2. What it is made of
| Piece | Files |
|---|---|
| The guard | `.claude/hooks/ask-gate.mjs`, its tests beside it, two entries in `.claude/settings.json` |
| The rules, no disk; the disk; the commands | `raptor-port/scripts/ask-gate-lib.mjs`, `ask-gate-store.mjs`, `ask-gate.mjs`; `ask-gate.test.mjs`, `ask-gate-fixtures/` |
| The list | `raptor-port/docs/cannot-happen-today.md`, checked by `docsize.mjs`; its tests `src/state/cannot-happen-today.test.ts` |
| The start words | the guard's `SubagentStart` part; `astra-rules.mjs` for Astra |

### 2.1 The guard
One Node file with no packages, reading the hook's JSON on its input; the rules are imported by its own place. A tool it does not know by its exact name passes. **The main chat only** (D4573): with an `agent_id` in the input only `SubagentHandback` is read.

**Any error, missing file or time-out lets the call through** and logs `open`. A refusal is `permissionDecision: "deny"` with its reason, never a `systemMessage`, which he would see. A look is noted as shown only when its words are ready, last of all: a call cut off before that is looked at again. A look that cannot be noted lets the call through, or it would refuse for ever.

It runs as a hook only when it is the very file that was started (whole paths compared, links followed, letter case set aside on Windows), so `check`, which imports it, is a true dry run.

**The two entries,** added at the end of the `PreToolUse` and `SubagentStart` lists, nothing else changed but one sentence of the file's `description`. The app keeps that file for him to change: he runs one line (`D:/raptor-work/597/switch-on.mjs`), the chat commits what it wrote.
```json
"PreToolUse": [ {
  "matcher": "mcp__ccd_turn__wrap_up|AskUserQuestion|SendUserFile|mcp__claude-artifacts__(publish_files|publish_version|edit_version)|Agent|SendMessage|SubagentHandback",
  "hooks": [ { "type": "command", "shell": "bash", "async": false, "timeout": 20,
    "command": "if [ -f \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\" ] && command -v node >/dev/null 2>&1; then node \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\"; else exit 0; fi" } ] } ],
"SubagentStart": [ { "hooks": [ { "type": "command", "shell": "bash", "async": false, "timeout": 5,
    "command": "if [ -f \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\" ] && command -v node >/dev/null 2>&1; then node \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\"; else exit 0; fi" } ] } ]
```

| Tool | Words taken | Rule |
|---|---|---|
| `mcp__ccd_turn__wrap_up` | `ask` with the buttons' labels: one part | §2.2; the context line of §2.5 when it passes |
| `AskUserQuestion` | each question with its choices: a part each | §2.2 |
| `publish_files`, `publish_version`; `SendUserFile` | every `.html`, `.htm` and `.md` file named, or `content`; pictures held inside as data are dropped first; a `caption` that asks. A page that cannot be read passes, logged `open` | §2.2, when the page asks |
| `edit_version` | each `new_text`, tags always out; a file that is no page or `.md` is not read | §2.2, when it holds a question |
| `Agent`, `SendMessage` | the prompt, its `description`, and the `.md` and `.txt` files it names | §2.5 and §2.3, read together: one refusal says both |
| `SubagentHandback` | `tool_input.message` | §2.4 |

### 2.2 The look before a question
**A call passes** when each of its parts passes, in this order:
1. **Pointer:** an ask of at most 14 words that names answers (`1A`, `2B`) and holds nothing else but linking words (take, all, as recommended, questions, 1 to 3, and the like), each number a question of a page that went up in this chat in the last 24 hours. The answers may stand on the buttons instead.
2. **Quick:** what only he can tell or is his go. Every sentence that ends in "?" is, whole and in at most 20 words, one of: merging or putting something live; closing, archiving or handing off a chat; "have you", "did you", "are you done with" and a thing he does or sees; "Low or Medium?". None may hold a second question (or, which, want, should, keep, build, how, what), no other sentence of the ask may offer a choice (choose, pick, decide, which, or, should), and at most one button may do something: two ("Merge with A", "Merge with B") are a choice. A button that only declines ("Not now", "Keep it open") does nothing.
3. **Looked:** the same question, by the rule below, was shown the look in this chat in the last 24 hours.
4. Otherwise **refused once** with R1, which covers all its new parts together.

**"The same question"** goes by its content words (stop words out, endings off; numbers, "not", "no" and "never" kept). The very same words always go through, and so do words that share nine in ten: a long page with a word mended. Otherwise **one look lets one mended sending through,** one that keeps six in ten of the words that were shown and adds 25 at most: the look itself asks for a ruling to be named beside the question. It is spent within the call too, so four questions on one card never go through on one look. The next one like it gets a look of its own, for "see 149's leave" and "change 149's leave" have other rulings near them. A question of fewer than five content words ("Build it as drawn?") is known by the box's summary too, and by its own words alone for an hour, so that a summary written anew does not have it stopped again. The same rule serves drawings.

**A page asks** when it has a line that begins "Question <n>", "Q<n>" or "Question A:", or a sentence ending "?" together with one of decide, decision, recommend, suggest, reply, pick, choose, choice, which, option (any ending). A part starts at each "Question <n>"; with none, at each heading that is numbered or ends in "?" and each numbered line that ends in "?" ("B7", "S1" and a number in a badge of its own count); with none of these each line that ends a question is a part, with the line before and the line after.

**What is searched:** a box by its ask with its buttons, and by those with its summary; a page's question by its own line, and by its first 1,000 letters. On the two pages of 25 December that ranked best of nine ways tried (D4185 first and D4271 fifth; the whole text showed neither: `597/probe/page-words.mjs`); two pages are a thin sample.

**R1** says the question, his nearest rulings (12, or 3 a search up to 36, each cut at 200 characters), up to four lines of his order of work (only lines that open with once, after, until, not before or waits for), **that the ruling that settles it may not be among them** (§3), how old the list is when over ten minutes, **the list's lines whole** (its bare names tell a chat nothing, and D2593 ranks 312th by the words of the box of 05:06), the helpers' lines and his last three, how to open a row and search again, then what to do, **in the order to be tried:**
> 1. It needs something nobody can do today, or his order of work makes it wait: file it at that step, stop work on it, do not ask. If he raised it himself just now, tell him so. 2. A ruling answers it, or a rule he gave for such cases: do not ask; do it and tell him in a line by which decision. The same thing in another place (another line, note, button or window) is no new case: his rule covers it. 3. It is yours to decide: decide it and tell him. 4. A ruling would have to be stretched to something his words do not name, and a person would see the difference: ask that, with what he ruled in plain words and both ways; low-harm ones together in one list (D2610). 5. It is his alone to decide: say beside it, in plain words, the nearest thing he ruled and why it does not settle it, and send it again. In 2 and 3, something new on screen is still drawn and shown before it is built (D1625).

Where a helper's `HIS TO DECIDE` line stands above, it adds: one that is bigger than the question is asked instead.

### 2.3 The look before a drawing
**On `Agent` and `SendMessage`.** An order to draw or build a mock-up or a questions page for him is refused once with R6 (the same look, and "if one answers it and nothing new is seen on screen, draw nothing"). Sent again, by the rule of §2.2, it passes; an order rewritten into another drawing is a new one, and lines added to it are not.

**How it is told apart:** `drawing()`, from the first 700 characters of the prompt and of the first file it names that is no guide, and from the order's title: draw, mock-up, pictures for a question, or draft, make, add or correct a question or his page. On 1,182 real orders of six days the words caught 11 and the title 11 more, all true (`597/probe/titles.mjs`); the title rule was made from those same orders, so new ones may slip by. A wider one (any title with "page" or "design") was tried and dropped: 65 more, most of them design notes he never sees. A reader's, reviewer's or walker's order is never one. **What is searched:** the first 1,500 characters of that file, or of the prompt itself when that says what to draw and the file is only a how-to. Nothing passes at once: D4573 names no exception.

### 2.4 The form on a helper's report
On `SubagentHandback`, for every helper. The report ends with `FINDS: none`, or with one line for each fault, gap or wrong behaviour it found or confirmed and did not cure:
```
FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>
FIND <n> | NOT TODAY <a name from the list's first part>
FIND <n> | NO PRESSES KNOWN | <a hand-made command, or what was tried>
FIND <n> or <n>-<m> | NOT THE APP | <the test, script or document it is in>
HIS TO DECIDE: <one line>        (optional: something that is his to decide and that nobody has asked him)
```
A `FIND` line may end with one field more, for each ruling it names, or for several together: `| D<n>: breaks it`, `| D<n>, D<m>: ruled, not built`, `| D<n>: means it so`. The colon may be left out and the two halves may stand the other way round. **A field beyond a shape's own that names a ruling, or holds "not built", and cannot be read is a wrong line, never dropped in silence.** The lines may stand anywhere, at a line's start; list marks, bold and backticks are ignored. A sentence that only begins with "FIND 1" is no wrong line when a right line has that number.

**Only the shape is checked,** and a report is **refused once at most** (R4, with the shapes, the list, and what TODAY and "ruled, not built" mean). The next send goes through whatever it holds: right lines are stored as sorted, the rest as `UNSORTED`; a clean report is stored as `NONE`. The count then starts again. With no helper id the report passes, logged `open`. Stored: `finds/<chat>.jsonl`, a line each `{ at, agent, n, state, name, rulings, line }`.

**At a helper's start** `SubagentStart` returns the list's two parts, the shapes and those meanings. `astra-rules.mjs` writes the same block into every order it makes.

### 2.5 What binds the main chat to those lines
**The order rule,** on `Agent` and `SendMessage`. A stored find is **marked** when it is NOT TODAY or carries "ruled, not built". An order names a marked find:
- **by the report's own lines,** pasted into the prompt or in a file: of the `.md` and `.txt` files the prompt names (12 at most) and those the first three of them name in turn (12 more at most), one that holds, as lines of its own, FIND lines stored in the last 14 days in any chat of this PC. Every report of a helper counts here, not only its last. Files over 200 KB, guides, rulings, `HANDOFF.md` and `OUTSTANDING.md` are not read;
- **by the helper's id,** eight characters or more: the finds of its last report, none if that was clean;
- **by a find's number with either** ("F1", "FIND 1 to 3", "findings 4, 2, and 1"): then only those. A number before a thing ("finds 4 faults") is no find's number, and with none that can be read all marked finds count. A `SendMessage` to the helper itself names a find only by its number.

For each list name or ruling so marked the prompt itself carries one line: `LEAVE <it>` (no work on it, not reported as a fault), `BUILDS <it>` (this order designs, tries, builds, reads or walks that step or ruling) or `HIS WORD <it>: "<three or more of his own words>"` (looked for in what he typed in this chat, and in the quoted words of the rulings that line names or the find rests on, never of any row: "All as recommended" stands in a hundred). A colon, a full stop, quotes, brackets or a heading mark round the name change nothing. If this chat's log cannot be read, his words are taken as said and that is logged. **R5** names each find, says which `HIS WORD` was not found, and quotes a line that begins like an answer but names nothing.

**An order that names no report, helper or find passes;** the guard does not guess from the words. **A find sorted wrongly** is put right by a report: `BUILDS <name>` to a helper that tries the presses, and the fix order names its report.

**The box's context.** When a next-step box passes, the guard returns `additionalContext`, which reaches the chat straight before its closing message and refuses nothing: the marked finds of each helper's last report of the last 12 hours, those TODAY lines that hold a give-away word of the list, and "A question you type in your reply is not checked here: hold it against his rulings by hand first (D4568)."

### 2.6 The list: `raptor-port/docs/cannot-happen-today.md`
As built; its head says how it is read and kept. Part 1, what nobody can do today: `others-change`, `second-device`, `man-moved`, `borrowed-man`, `shared-entry`. Part 2, what he has ruled that is not built: `undo-inputs`. A name has a hyphen, or no answer could name it. Every line names a test that fails when the thing becomes possible or is built, and the open item it ends with. It is read from the working folder first, from `origin/main` only where the folder has none: the branch that builds a step must not be told the step is impossible. `docsize.mjs` fails a line with no test, a test gone or skipped, an "Ends when" that is no open item, a name that stands twice, a row outside its three tables, a row with a cell too few or too many, and a list with no row in the project guide's map.

**Where part 2 meets the Undo guide:** `undo-contract.md` §4 is put right on `claude/msq-guard-496`. When that branch brings `main` in, it takes the "(on …)" mark off and points §4 to the list.

### 2.7 The search and the store
**The list of rulings** reads `.claude/decisions-full/*.md`, `OUTSTANDING.md` and `.claude/rules/decisions/*.md` from this folder's own files, uncommitted rows too, and from `origin/main` and every branch on `origin` that `main` does not hold already: 194 of 934, 2 to 3 s and 560 MB against 6 s and 950 MB; what only the full list held was 96 rows, all archived since, and 427 page lines in older wordings (`D:/raptor-work/597/probe/`). It is read anew in the background: by a look when it is over 10 minutes old, by any other call the guard sees, a helper's start too, when over 30. The guard never waits for it, a look says its age when over 10 minutes, and with none it searches this folder only and says so. A reading that fails (a broken folder, no `origin/main`) leaves the list as it was. **It never fetches.** All chats on this PC share one copy of the branches, so each chat's push and fetch brings it up to date; a cloud chat's ruling is seen after the next fetch anybody makes. That takes away the fault of a cut-off `git fetch`, which could stop every chat's.

**An archived number** hides only the ruling that was archived: one number has stood for two rulings on two branches (11 today, D4445 among them), so a live row is dropped only when one row's quoted words contain the first 40 characters of the other's (the archive cuts them short or puts a title before them), or when one quotes nothing. `row` prints the live ones first, then the archived. Ranking is plain BM25, by words only: a help, never the catch.

**His typed lines.** An entry of the chat's log is his when its `type` is `user`, its `origin.kind` is `human`, and it has none of `isMeta`, `isSidechain`, `isCompactSummary`. What he types while the chat works is an `attachment` of type `queued_command` whose origin is `human`: a fifth of his lines (226 of 1,054 in five days). The log is read in pieces, whatever its size.

**The store,** `~/.claude/ask-gate/`, on his PC only: `looked/<chat>.jsonl` (what was shown, as words; the numbers of a page that went up), `finds/<chat>.jsonl`, `handback/<helper>.json`, `list-<repo>.json`, `log-<month>.jsonl` (a line a call: door, lane, rule). What several calls may write at once is only ever added to, never rewritten. A file that must be replaced is renamed into place, tried again for a second while another chat reads it, and its temporary copy removed if that fails. A line added after half a line (a full disk) starts on a line of its own. Files over 30 days old, old lists and locks too, logs over 60 and temporary files over a day go when the list is read anew. Nothing is written into the project; his typed words are never stored.

### 2.8 The commands
`node raptor-port/scripts/ask-gate.mjs <command>`; exit 0 done, 2 refused, 1 its own failure. `look "<question>"` (the look by hand, for a chat that draws by itself, Astra's orders, Codex and the cloud), `near "<words>"`, `row D<n>`, `section "<name>"`, `item <NAME>`, `today`, `list [--refresh]`, `check <file | ->` (what the guard would do with a hook's JSON; writes nothing), `score [--days 14] [--allowance <percent>]`: calls by lane, rule and door, finds by state, orders that name no report, questions typed in replies and in a box's own summary, and its share of all tokens (the steps that follow a refusal, and the start words carried by every helper).

## 3. The seven, honestly
| # | What stops it now | What does not |
|---|---|---|
| 1, 2, the amber line page | The order to draw is refused once with D4185, D4271, D2030 and D4272 and "Once the multi-squadron batch is live, build the day window first" on screen; then the page itself, once | the chat may read them and send it again all the same, as it had named most of them already in its own order. **They could still reach him** |
| 3, the shared meetings page | The same two looks, with D2243, D2098 or D2149, and `man-moved` and `shared-entry` among what nobody can do | the same |
| 4, 142's admin locked out | a helper's `HIS TO DECIDE` line stands in the look | nothing makes the helper write it, nor the chat ask it |
| 5, 6, 7, the faults | The form: 6 of 6 right in the trials, "D2593: ruled, not built" named in all six. An order naming those reports is refused until it answers; the box's context names them before the closing message | an order that names no report; a wrong TODAY; a fault told in a recap with no line behind it |
| 6, the box question | The look, once: no ruling on it comes near by words, but the list's lines stand whole, `others-change` and `undo-inputs` with D2593, and "stop work on it, do not ask" | the chat may send it again |

**How often the look shows the ruling that settles it:** of 13 past questions he had settled, 6 had one of their settling rulings among those shown, 7 with the list's lines (`597/code1/seat2/recall.mjs`). So the look is a prompt to go and search, not the search, and he is told "about half".

## 4. The cost
On two days of real logs (`597/cost/`): about 0.4% of all tokens, up to about 1.2% if each stop costs a chat a search of its own: one step more for each question and drawing stopped, one for each report refused, and the start words carried through each helper. He was told about 1 to 2% of his week. Replayed over 2,816 real calls of six days: 153 stopped (80 of 123 box questions, 36 pages, 14 files, 22 drawing orders, 1 card), each let through when sent again unchanged, none in error; the middle call took 0.07 s, the slowest 0.85 s. `score` replaces the figure after a fortnight; the date stands in the backlog item.

## 5. The finds of the three code reads, and where each went
Reports `aa79eb22` (1.x), `a6eb42ff` (2.x), `aef82470` (3.x) in `D:/raptor-work/594/reports/`.
| Find | Cure |
|---|---|
| 1.1, 3.2 orders slow once finds pile up | each stored line made plain once and looked up in the file's own FIND lines; the reports read once a call; both rings of files capped before they are read |
| 1.2, 3.5 a file another chat reads cannot be replaced; 1.8 parallel orders lose the mark | added to, never rewritten (§2.7); a rename tried again |
| 1.4, 3.6 the cut-off fetch | no fetch |
| 1.5 answers refused for a full stop | read by the names in the line; R5 quotes what it could not read |
| 1.7 a clean report clears nothing; 2.6 a second report unbinds the first | `NONE` stored; the last report by id and in the context, every report by file |
| 1.9, 2.12 what counts as sent again | one rule by words, for questions and drawings |
| 1.12, 2.2 edits | tags always out, only pages and `.md`, once |
| 1.13, 2.4 the quick lane and the pointer | wider openers; no second question, no choice in another sentence; linking words only |
| 2.3, 2.15 pages not seen as asking | the heads and words of §2.2; every page file; pictures dropped, so no size bars it |
| 2.5 a mark lost with two rulings | §2.4 |
| 2.7 numbers misread | §2.5 |
| 2.8 a report that quotes a tag | FIND lines are read as they stand, no tag taken out |
| 2.10, 2.13 parts of a page | the look goes by each part's words; nothing is sealed |
| 2.11 a live ruling hidden | §2.7 |
| 2.14 a question in the box's summary | counted by `score` |
| 3.1 GitHub red | mended in chat 594; green |
| 3.4 `check` ran the guard | whole paths compared |
| 3.7 nothing removed; 3.8 a log over 512 MB; 3.9 broken lists pass | §2.7, §2.7, §2.6 |
| 1.3, 1.6, 1.10, 1.11, 1.14, 2.1, 2.9, 2.16, 3.3, 3.10, 3.11, 3.12 | the judge's own machinery, taken out with it: `case`, `seal`, verdicts, his typed lines in an order file |

**The second read** (three fresh Opus, blind, of `26cc91c435`, the code without the judge; `D:/raptor-work/597/reports/`): 2 serious, 12 middling, 6 small, all cured, a failing test first for each.
| Find | Cure |
|---|---|
| 1.1 his words typed while a chat works not read | §2.7 |
| 2.1 a page numbered by badges read as one question | §2.2, a page's parts |
| 1.2, 2.6 a short question stopped again when its summary changes; what only he can tell stopped | §2.2 |
| 2.3 several questions through on one look; 2.8 numbers and "not" ignored | §2.2 |
| 2.2 a find pasted in the prompt, or a `.txt` report; 2.9 "f2.md" read as find 2 | §2.5 |
| 2.4 half the drawing orders missed; 2.10 captions; 3.3 a page that cannot be read | §2.3, §2.1 |
| 2.5 a right report refused for a sentence | §2.4 |
| 2.7 the settling ruling often not among those shown | said in R1, §3, §7 |
| 1.3, 3.2 an old list used in silence; 3.1 a failed reading wrote an empty one; 3.4 old lists kept | §2.7 |
| 1.4 a list name without a hyphen; 1.5 `score` counted a chat that only read a refusal; 1.6 half a line | §2.6, §2.8, §2.7 |

## 6. The tests, and the guide pages
Each find above has a test that failed first. The real calls of 25 December are the fixtures. Run: `node --test raptor-port/scripts/ask-gate.test.mjs .claude/hooks/ask-gate.test.mjs`; both have a step in `docs-guard.yml`.

**In force,** in a new chat after "merge live", the main folder level: a helper's report without the form is refused once, one box question is refused once and goes through sent again, one plain box passes with its context, one drawing order is refused once.

| Page | What goes in |
|---|---|
| `how-we-work-when-needed.md` §Mock-ups and question pages; §Readers and checks | the look and what the chat does after it; `look` by hand; the shapes, LEAVE, BUILDS, HIS WORD, name the report an order carries on |
| `.claude/rules/bug-check.md` §What is not a finding; `bug-check-order.md` §2b | the list's home; a find that needs it is filed at its step |
| `AGENTS.md`; `gates-and-deploy.md` | the by-hand step for Codex; the guard's traps: it loads from the main folder, fails open, its store |
| `raptor-port/CLAUDE.md` §Where things live, `file-map.md` | the rows, without the judge |

## 7. Limits
1. **It reminds, it does not decide.** A chat may send its question or drawing order again without reading what it was shown, and the ruling that settles it is among those shown only about half the time (§3).
2. A question typed in a reply reaches him unchecked, and so does a fault told in a recap. The check on typed questions is added the day one he has settled reaches him that way (D4573); he is told, not asked, and it goes live on his "merge live".
3. An order that names no report, helper or find passes, whatever it says. So does a wrong TODAY.
4. A page a helper publishes itself, one written through another tool than those of §2.1, and an order for Astra are not seen. A chat that draws a page by itself meets the look at the page, not before the drawing.
5. Codex and cloud chats have no guard, and Astra's reports are not stored. A helper hands back by `SubagentHandback` only in auto mode; elsewhere its report has no form.
6. The guard loads from the main folder: a chat meets it only once that folder is level with `main`.
7. A ruling another chat has recorded and not yet pushed is not seen. One just pushed is seen from the next reading, which a call starts and does not wait for: a look may use a list of up to half an hour in a busy chat, older after a pause, and says its age.
8. An edit that changes a judged choice with no "?" in it passes. `HIS WORD` rests on three words of his, whatever he said them of.

**The judge** gets one last try after this is live, apart from it (D4573): a fresh Opus on extra thinking rewords it, and before anything of it is built it must pass the seven, three runs each, and questions neither it nor the last trials used. If it passes, he is shown it with its results and its cost, and it goes live only on his "merge live". Dropped if it fails, and he is told.
