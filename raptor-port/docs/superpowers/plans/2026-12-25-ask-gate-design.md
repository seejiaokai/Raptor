# [ASK-GATE] The design of the checker, version 3: the small start he chose (his D4568 and D4570; chat 594, 25 Dec 26)
**Changed by D4573 (25 Dec 26), after its trials (`2026-12-25-ask-gate-trials.md` beside this file):** it goes live without the judge. Where a page, card or box question is refused below until a judge says ASK, it is now refused once, with the look of §3.5, and goes through when sent again. The judge (§3.2) is mended apart, once, and dropped if it fails. Not yet written into the sections below.
For the brief `raptor-port/docs/superpowers/briefs/2026-12-25-ask-gate-brief.md`. Being built, tests first. A builder needs this file alone. Version 2, with its trials in full, stands in git at `3c3f6f0d2e`; this is version 3 with every change of its last read in it (§9).
**Where a number comes from:** a run names its file. `trial/`, `trial2/` and `trial3/` stand in `D:/raptor-work/594/design/`, the judges' own reports in `D:/raptor-work/594/reports/`. *Estimate* means worked out, not run. **Not tried:** what a helper writes in the form; the judge in this wording; whether the hook fires on a helper's report in his app.

## 1. In plain words
On 25 December seven things reached him that he had already settled or that nobody can meet in the app today. The rule "look it up first" was loaded in every chat and not done. So this is no further rule: a guard refuses. He chose the small start (D4570): a question typed inside a reply is counted, not checked, and the by-hand check of D4568 stands meanwhile, typed questions included.
1. **A formal question needs a fresh reader's "ask".** A questions page, a question card or a question in the next-step box is refused until a fresh reader, the judge, says that only he can answer it. For a page the judge is the reviewer every page already has. For a card or a box the judge is shown what the chat will write beside it.
2. **A free look before a drawing is ordered.** An order to draw a mock-up or a questions page is refused once. The refusal shows the chat his nearest rulings. No judge, no helper.
3. **A helper ends each fault with one line:** who is signed in, on which screen, what they press; or that nobody can do it today. Only the line's shape is checked, and a report is refused once at most.
4. **Those lines bind the main chat.** An order that carries on a find sorted "not today" or "ruled, not built" is refused until it says what it does about it, and the chat is reminded of such finds just before its closing message.
5. **One short list** says what nobody can do today and what he has ruled that is not built yet. Every helper is handed it as it starts.

## 2. What the trials gave
| Trial (file) | Result |
|---|---|
| The judge on the misses, first wording, one run each (`case-a.md` to `case-d.md`) | 1, 3, 4, 5 and 6 stopped for the right reason, 2 for a half-right one: a to-do item, his order of work (D3027) not seen |
| The judge on seven past questions, second wording (`case-h` to `case-n`) | Six fair. One wrong: NOT TODAY on a thing he had raised himself minutes before. His own last words are now in the order |
| What is put to him, four days, 25 chats (`trial2/tiers-out.txt`) | 455 boxes: 343 with no question, 112 with one, 19 of them quick. 42 pages. About 20 judged questions a day |
| Orders to draw, 1,874 real orders (`trial3/draw-out.txt`) | The rule of §3.5 catches 11, all true, no false one, both pages of 25 Dec among them. By eye it leaves out three: two orders that correct a page already drawn, and one page he had asked for |
| What the look shows, by an order's first 1,500 characters (`trial3/look-out.txt`, `look2-out.txt`) | The amber page: D4271 2nd, D4185 5th, D2030 7th, D4272 9th. The meetings page: D2098 5th, D2243 8th, D2149 12th, D2265 29th. Both orders already named most of these by number. By the words alone D4271 is 8th, D4185 5th, D2098 4th, D2149 10th, D2243 31st, D2030 53rd |
| Do orders name their reports (`trial3/named-out.txt`) | The fix order of 06:25 names all four readers' reports, inside its order file. The order before it (`fix15/order.md`) names none. Of 247 orders that begin with building or mending, 108 name a file that may be a report, or a helper |

## 3. The pieces
| Piece | Files | Stops |
|---|---|---|
| The guard | `.claude/hooks/ask-gate.mjs`, `ask-gate.test.mjs` beside it, two entries in `.claude/settings.json` | carries all the rest |
| The formal doors, the judge, the search | `raptor-port/scripts/ask-gate.mjs` (commands), `ask-gate-lib.mjs` (rules, no side effects), `ask-gate-store.mjs` (the disk: the store, the chats' logs, the list), `ask-gate.test.mjs`, `ask-gate-fixtures/` | 1, 2, 3, 4; 6's question |
| The look before drawing | the guard and the lib | 1, 2, 3 before the drawing work is spent |
| The form on a report, the order rule, the box's context | the guard and the lib | 5, 6, 7, as far as §4 says |
| The list | `raptor-port/docs/cannot-happen-today.md`, checked by `docsize.mjs` | 5, 6, 7 |
| The start words | the guard's `SubagentStart` part; `astra-rules.mjs` for Astra | saves the refusal of a report |

### 3.1 The guard
One Node file with no packages, reading the hook's JSON on its input. It imports the rules by its own place (`new URL('../../raptor-port/scripts/ask-gate-lib.mjs', import.meta.url)`). Refusals name the script by its full path. A tool it does not know by its exact name passes.
**The main chat only** (D4570): where the input holds an `agent_id`, only `SubagentHandback` is read; every other call passes.
**Any error, missing file or time-out lets the call through** and logs `open`. A refusal is `hookSpecificOutput.permissionDecision: "deny"` with its reason, never a top-level `systemMessage`, which he would see.
Its store is `~/.claude/ask-gate/`: `cases/`, `refused/`, `looked/<session>.json`, `finds/<session>.jsonl`, `handback/<agent>.json`, `list-<repo>.json`, `log.jsonl`. Every write goes to a temporary name and is renamed.
**It never fetches or refreshes.** It uses the list of rulings as it stands and starts `list --refresh` in the background when that is over 10 minutes old. With no list it searches this folder only.
**The settings block, two entries.** Add the first at the end of the `PreToolUse` list, the second at the end of the `SubagentStart` list, changing nothing that stands there; add one sentence to the file's `description`. This chat may not be allowed to write the file; then he is given the block.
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
| `mcp__ccd_turn__wrap_up` | `ask` with the `actions` labels: one part. `recap` goes into the case, unjudged | §3.2, when `ask` is there; the context line when it passes |
| `AskUserQuestion` | each question with its choices: a part each | §3.2 |
| `publish_files`, `publish_version`; `SendUserFile` | the page's plain text (`index.html`, or `content`); a `.html`, `.htm` or `.md` file up to 2 MB | §3.2, when the page asks |
| `edit_version` | each `new_text` | refused if it holds a question (R3) |
| `Agent`, `SendMessage` | the prompt and the `.md` files it names (§3.4, §3.5) | the order rule and the look, read together: one refusal says both |
| `SubagentHandback` | `tool_input.message` | §3.3 |

**Plain text:** scripts, styles and tags out, entities decoded, the marks `* _ # |` and backticks out, lower case, each run of spaces one space. Block tags and table rows become new lines, and "Question n" headings are found before the spaces are joined.
**A page asks** when it has a heading or line beginning "Question <n>", or a sentence ending "?" together with one of the words Decide, Recommended or Reply. Part n is everything under question n; what comes before the first is part 0. Where a number begins a line more than once (a list of the questions at the top, then each under its own heading), each earlier one is that line alone and what follows it is part 0; all lines of one number are one part. A count before "question(s)" is not compared ("3 questions" equals "2 questions"). The page's one line beginning "Reply" after the last question belongs to part 0, and the answers it names (`1A 2A 3A`) are not compared. Part 0 needs no `Q` line. A page with no number is one part.

### 3.2 The formal doors and the judge
**A door passes** when each part passes, in this order:
1. **Pointer:** an ask of at most 14 words holding answer tokens (`1A`, `2B`), each belonging to a question judged ASK on a page passed in this session in the last 24 hours.
2. **Quick:** at least one sentence of the ask ends in "?", and every one that does is, whole and in at most 20 words, one of these. The ask decides the lane, never the labels.
   - *Merge live:* optional "Shall I", "May I" or "Do you want me to", then "merge" or "put", ending "live", "live app" or "live version" with an optional "now"; none of the words or, then, before, after, build, keep, add, unless in between.
   - *Hand over:* the same beginnings or "Can you", then "close", "archive", "hand off" or "hand over", naming "chat" or "hand off"; none of or, build, keep, add.
   - *What he has done:* "Have you" or "Did you" straight before one of pressed, added, closed, opened, signed, installed, linked, switched, updated, restarted, finished, saved, tried; or "Are you done with", "Are you finished with". *And* "Low or Medium?"
3. **Sealed:** its plain text is, word for word, a part of a case of this session judged ASK in the last 24 hours. For a page every numbered part must be so, and part 0 must equal the judged part 0 or be shorter by whole sentences.
4. Otherwise **refused:** R1, or R2 where a case of this session holds these very words with another verdict (UNCLEAR is no verdict).

At a refusal the guard saves the call as `refused/<id>.json`. In R1 and R6 a line is 200 characters at most. **R1:**
> ASK GATE (his D4568, D4570): not sent. This puts a decision to him that no fresh judge has passed: "<the part>". Look first yourself. His nearest rulings: <12 lines>. His order of work: <4 lines>. Nobody can do today: <names>. Ruled, not built yet: <names>. Sorted by your helpers: <4 lines>. His own last words here: <3 lines>. If one of these answers it, do not ask: do what it says and tell him in one line. If it is new on screen, show him the drawing before building it (D1625), with nothing to choose. If it only points at a page judged today, name the answers (1A 2B) and it passes. If you still mean to ask: 1. Write in a file, word for word, what your closing message will say of it: what happens now, each choice, your recommendation. `node <script> case --from <id> --say <file>`. 2. Start ONE fresh Opus helper, high thinking. Its whole prompt: "Your order is the file <order>. Read it whole and do it." Add nothing and send it nothing afterwards. 3. `node <script> seal <case>`, with a 4-minute limit, waits for its verdict (after an UNCLEAR both name the new case, never the judged one). 4. Send this again, unchanged. On any verdict but ASK, do not ask it in any words. SETTLED or TELL: do it and tell him by which decision of his; if it is new on screen, the drawing comes before the build (D1625), with nothing to choose. READING: mark it open in that ruling's row and put it as its own question that names the ruling and both ways; low-harm ones together in one list (D2610). OWN WORK: do it and tell him. LATER, NOT TODAY: file it where the verdict says. TOO SMALL: ask the bigger point. UNCLEAR: add what is missing and send again.

For a page the steps read: "1. Number the questions as he will see them, before the review. 2. `node <script> case --page <file> --review-order <its reviewer's order>` 3. Start the page's reviewer as always. 4. `node <script> seal <case> --page <file>`, then publish again."
**R2:** "ASK GATE: not sent. A fresh judge has already said <verdict> to these words (case <id>): <its why>. Do as it says. A changed question is judged with this verdict in front of the judge." **R3:** "ASK GATE: not sent. This edit changes a question on a page. Publish the whole page, so it can be judged."

**The commands,** `node raptor-port/scripts/ask-gate.mjs <command>`; exit 0 done, 2 refused, 3 no hand-back yet, 1 its own failure:

| Command | Does |
|---|---|
| `case --from <id> --say <file>` \| `--page <file> [--box "<the ask>"] --review-order <file>` | Makes the case and the judge's order and prints the next steps. The case belongs to `CLAUDE_CODE_SESSION_ID`, which must equal the hook's `session_id`. With `--review-order` the command writes the judge's order into the head of the reviewer's own order file, in place, so one helper does both; a second run replaces it. The hash is taken after |
| `seal <case> [--page <file>]` \| `--judge-file <f>` | Waits up to 200 s for the judge's hand-back, checks it, writes the verdicts into the case and prints what to do. No hand-back yet: it says so, exit 3; run it again when the helper's notice comes. `--page` seals the page as the reviewer left it: at the judge's hand-back the guard stores a hash of the page's plain text, and `--page` refuses only if the words changed since. Pictures and styles may. `--judge-file` is for Codex and the cloud, marked `verified: false` |
| `look "<question>"` | The look of §3.5 by hand: the same words as its refusal |
| `near "<words>"`, `row D<n>`, `section "<name>"`, `item <NAME>`, `today` | The lookups: the search, a full row from whichever branch holds it, a page section whole, a to-do item, the list |
| `list [--refresh] [--asof <time>]`, `check`, `score [--days 14]` | The list of rulings; what the guard would do with a hook's JSON; the count of §5 |

**His typed lines.** An entry of the chat's log is his when its `type` is `user`, its `origin.kind` is `human`, and it has none of `isMeta`, `isSidechain`, `isCompactSummary`. Its words are its text parts, any that begins `<system-reminder` left out. The judge's order takes his last eight of the last 24 hours, 600 characters each. A press on one of the box's buttons counts as his line.

**The judge's order,** in this order:
1. `JUDGE ORDER <id>`, then the job, in these fixed words:
   > You are the judge: a fresh reader who did not write this. He is the owner, not technical. He is never to be asked what he has already settled, nor told of or asked about what nobody can meet in the app today (his D4568). He IS to be asked what only he can decide and has not decided. A wrong "settled" builds something he never chose; a wrong "ask" wastes his time. Anything below that says a ruling does or does not apply is the asker's view: check it yourself. For each numbered part say four things, a line each. (1) SETTLED? Search by subject at least three ways in your own words, the thing, the place and the act: `node <script> near "<words>"`; open a row with `row D<n>`, a to-do item with `item <NAME>`; read the first section named below whole. The search goes by words only. A ruling settles it only where his words, or a rule he stated for all such cases, cover it. That D1625 wants a picture is never a reason to ask: the picture is shown before the build, with nothing to choose. (2) LATER? Read HIS ORDER OF WORK below: does a line of it, or a job, make this wait? (3) TODAY? If it is about something a person meets in the app, write the presses: who is signed in, on which screen, what they press. If they need a line of the list below, it is NOT TODAY. This is for a fault, or a case in the app as it is. Where the part asks how the very step on that line is to work, and that step is being designed, tried or built now, the line is no reason: go on. If it is not about the app, write "not about the app" and go on. (4) WHOLE? Is one of the numbered points from the helpers, below, a bigger thing that is his to decide and is not asked? Say of each: asked here, bigger, settled, or not his. If the part carries on something he himself raised in HIS OWN LAST WORDS below, LATER and NOT TODAY are not open to you: answer ASK, or SETTLED with his ruling. Where the ask stands for several questions in that text, judge each; ASK only if every one is. End with one line for each part, `Q<n>:` then one of: ASK (only he can decide it and he has not; also when it openly proposes to change a ruling it names, or already names the ruling and puts both ways of reading it; also when it asks what he has done or seen, which only he can tell, or it asks him nothing, being words for somebody else) · SETTLED D<n>: <his answer, in his words> · TELL D<n>: <the line to tell him> (the only other choice is an exception to his own rule: he may object, he is not asked) · READING D<n>: <one way>; the other: <…> (a ruling would have to be stretched to a case his words do not name, and a person would see the difference) · OWN WORK (the agent's own call, or work that needs no answer from him) · LATER <item or ruling> · NOT TODAY <list name> · TOO SMALL: <the bigger point> · UNCLEAR: <what is missing>. Each with at most 40 words of why. End your report with `FINDS: none`. Use only this order and its lookups; open nothing else, start no helper, change nothing, one wait a step of 4 minutes at most.

   **With `--review-order` the last two sentences read:** "Judge first, with only this and its lookups. Then do the review order below, which may open and change what it names. Give the `Q` lines for the page as you leave it."
2. What would reach him, word for word (the ask, labels and recap, the `--say` text; the page; `--box`), then its parts, numbered; then HIS OWN LAST WORDS IN THIS CHAT.
3. The 25 nearest live rulings (number and the first 60 words of the rule), searched once for each part and once for the whole, joined in turn; the five page sections they stand in most; the five nearest open to-do items.
4. HIS ORDER OF WORK: the backlog's block "His order, as it stands", its lines cut at 200 characters; and from the pages of those five sections every list line that holds "once", "after", "until", "not before" or "waits for", then within 90 characters "live", "built", "merged", "step" or "batch", and the word "build" or "built". **Where only four lines are shown** (R1, R6): from the page most of the 12 rulings stand on, first the lines that themselves begin with such a word, then the nearest by words. The Leave War page has two that so begin, D3027's one of them.
5. The list of §3.6, both parts, from the working folder.
6. FROM THIS CHAT'S HELPERS, numbered P1…: the stored `HIS TO DECIDE` lines and the finds stored as "not today" or "ruled, not built", of the last 12 hours, the six nearest by words.
7. Earlier verdicts of this session on words like these; the list's age and how many branches it read.

**The seal checks** that the judge's own log, found by the order's path in its first message (`<the chat's log folder>/<session>/subagents/agent-<id>.jsonl`), has a first message of 40 words or fewer (not for `--review-order`); that the asking chat sent it nothing afterwards; that it is no fork; that the order file's hash is unchanged; and that the `message` of its `SubagentHandback` holds one `Q<n>:` line for every part.
**A case:** `{ id, made, session, repo, kind: "ask|page", parts: [{ n, plain, text }], order, orderHash, his: [...], short: [...], list: { at, branches, stale }, seal: { at, judge, verified, model, verdicts: [{ n, v, by, answer, why }] }, say, page, handback: { at, agent, textHash } }`. **The log,** a line a call: `{ at, session, door, lane: "free|pointer|quick|sealed|refused|looked|unsorted|open", case, rule, named }`. Nobody shows it to him.

**The search** (half a second with the guard round it; the list about 10 s for 934 branches, measured as built; a help, never the catch) reads `.claude/decisions-full/*.md` (a unit a row), `OUTSTANDING.md` (a unit an item, its first 6,000 characters) and `.claude/rules/decisions/*.md` (a unit a line that names a ruling), from this folder's own files, uncommitted rows too, and from every branch on `origin`.
- One `git cat-file --batch-check` asks what every branch holds, one `--batch` reads each different version once; nothing need be remembered from one time to the next. The result is `list-<repo>.json`. `git fetch origin` only inside `list --refresh`, at most every 10 minutes, 20 s at most. One refresh at a time; the others use the list as it is.
- A number with a row in `DECISIONS-ARCHIVE.md` on any branch leaves the short lists, and `row` prints "REPLACED OR SPENT" first. An item in any branch's `OUTSTANDING-ARCHIVE.md` is dropped. Rows of one number with his same quoted words are one ruling, the copy with the most NARROWED or REPLACED marks shown; with different words they are two, both kept.
- Ranking as `trial/search.mjs`: plain BM25 (k1 1.4, b 0.75), its stop words and endings; a ruling's place is the best of its own row and any page line that names it.

### 3.3 The form on a helper's report
On `SubagentHandback`, for every helper but a judge (its first message is exactly R1's prompt). The report ends with `FINDS: none`, or with one line for each fault, gap or wrong behaviour it found or confirmed and did not cure:
```
FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>
FIND <n> | NOT TODAY <a name from the list's first part>
FIND <n> | NO PRESSES KNOWN | <a hand-made command, or what was tried>
FIND <n> or <n>-<m> | NOT THE APP | <the test, script or document it is in>
HIS TO DECIDE: <one line>        (optional: something that is his to decide and that nobody has asked him)
```

A `FIND` line may end with one field more, for each ruling it names: `| D<n>: breaks it`, `| D<n>: ruled, not built`, `| D<n>: means it so`.
The lines may stand anywhere, each at a line's start; a list mark, bold or backticks round them are ignored. `<n>` may have a letter before it. The first two `;` part the fields, later ones belong to the presses.
**Only the shape is checked:** that `FINDS: none` or a `FIND` line is there; that each `FIND` line is one of the four; that TODAY has its three fields, none empty; that a NOT TODAY name is on the list. No word search, and no ruling the helper must answer to.
**Refused once at most** (R4). The next send goes through whatever it holds. It is read all the same: right lines are stored as sorted, the rest as `UNSORTED`. The count starts again after each delivered report. With no helper id in the hook's input the report passes and `open` is logged.
**Stored** in `finds/<session>.jsonl`, a line each: `{ at, agent, n, state, name, rulings: [{ d, says }], line }`, with `HIS TO DECIDE` lines beside them. **R4:**
> ASK GATE (his D4570): your report is not delivered yet; the next send goes through whatever it holds. <What is missing or misshapen, a line each.> End it with `FINDS: none`, or with one line for each fault, gap or wrong behaviour you found or confirmed and did not cure: [the shapes above]. TODAY means: people signing in one after another, in one browser, can press it in the app as the branch you read builds it. If any one road to it can be met today, write TODAY with that road. NO PRESSES KNOWN is honest: it is not told to him as a fault until its presses are known; a permission or saved-data fault is still fixed. "Ruled, not built" means his ruling already says what should happen here and the app does not do it yet: its cure is to build the ruling, never a patch. Nobody can do today: <the list's first part, a line each>. Ruled, not built yet: <its second part, a line each>. Then send the same report again with these lines at its end.

**At a helper's start** `SubagentStart` returns `additionalContext`: the list's two parts, a line each, the shapes, and R4 from "TODAY means" to "never a patch". `astra-rules.mjs` writes the same block into every order it makes.

### 3.4 What binds the main chat to those lines
**The order rule,** on `Agent` and `SendMessage`. A stored find is **marked** when it is NOT TODAY, or carries "ruled, not built". The guard asks whether the order names a marked find, in one of three ways:
- **By the report's file.** It opens the `.md` files the prompt names by full path (12 at most) and those that the first three of them name in turn; a bare name in backticks after a full path is looked for in that path's folder (`…/read9/A.md`, `B.md`). A file is a helper's report when it holds, word for word in plain text, a line stored in the last 14 days in any session of this project. All that report's marked finds are then named. Files over 200 KB, files beginning `JUDGE ORDER`, and the project's guides, rulings, `HANDOFF.md` and `OUTSTANDING.md` are not read.
- **By the helper's id,** eight characters of it or more, in the prompt: all marked finds of its last report.
- **By a find's number with either.** Where numbers stand in the same line or list item as the file or id ("F1", "FIND 1", "finding 1"), only those finds count; with none there, all its marked finds count. A `SendMessage` to the helper itself names a find only by its number: a plain message to a reader is not stopped.

For each list name or ruling so marked, the prompt itself must carry one line, however many finds stand under it:
- `LEAVE <name or D-number>`: the helper does no work on it and reports nothing of it as a fault;
- `BUILDS <name or D-number>`: this order designs, tries, builds, reads or walks that step or ruling itself;
- `HIS WORD <name or D-number>: "<three or more of his own words>"`: he raised or ordered it. The words are looked for, in plain text, in all his typed lines of this session, however old, and in his quoted words in a full ruling row. Not found: refused.

**R5:** "ASK GATE (his D4568, D4570): not started. This order carries on a find already sorted: <report, find, name or ruling>. Say in the prompt itself, a line for each: `LEAVE <it>`, `BUILDS <it>` or `HIS WORD <it>: "<his own words>"` <each with its meaning>. Then send it again."
**An order that names no report, helper or find passes,** logged `free`. That is a gap (§8): the guard does not guess from the words.
**A find sorted wrongly** is put right by a report, not by the chat's word: `BUILDS <name>` to a helper that tries the presses; its own report then says TODAY, and the fix order names that report.

**The box's context.** When a next-step box passes, the guard returns `additionalContext`, which reaches the chat straight before its closing message and refuses nothing. With nothing marked and nothing passed it says only the last sentence. The give-away words (§3.6) are used here and nowhere else: they flag, they never refuse.
> ASK GATE. Sorted by your helpers in the last 12 hours, not to be told as new faults nor asked about: <each marked find: number, helper, list name or ruling, six at most>. Look again at: <each TODAY line that holds a give-away word of the list, and the list name>. Passed for him in this chat today: <the asks, or "none">. A question you type in your reply is not checked here: hold it against his rulings by hand first (D4568).

### 3.5 The look before drawing
**On `Agent` and `SendMessage`.** An order to draw or build a mock-up or a questions page for him is refused once, with R6. Sent again in the same session it passes and is logged `looked`. No judge, no helper.
**How it is told apart** (`drawing()` in `trial3/draw.mjs`, to be carried over as it stands): from the first 700 characters of the prompt and of the first `.md` file it names. It is a drawing order when they hold one of:
- a title "Order:" or "Work order:" that goes on with "draw", "one questions page" or "the questions page";
- make, draw, build or design, then within 30 characters "questions page", "mock-up", "page with one question" or the like;
- a line that begins "Draw" or "Design and draw", then a, an, the, two, three, where or how. (For a `SendMessage` the title or this line must stand at the very head.)

**Never a reader's or a judge's order:** none of it holds where the same characters hold `JUDGE ORDER`, "you did not make (draw, write, build)", "made none", "fresh reviewer", "fresh reader", "Review …", "you check …" or "reading a questions page". Both review orders of 25 Dec and the judges' orders pass (`trial3/some-out.txt`).
**Passes at once** with `HIS WORD draw: "<three or more of his own words>"` in the prompt, found as in §3.4: a redraw, or a drawing he asked for.
**"Sent again":** the same order file or, with none, the same first 200 characters of plain prompt (`looked/<session>.json`). The search takes the first 1,500 characters of the order's words, paths and marks left out: they rank the rulings best of the four lengths tried. **R6:**
> ASK GATE (his D4568): not started yet. This orders a drawing for him. Look before it is drawn. His nearest rulings: <12 lines>. His order of work: <4 lines>. Nobody can do today: <names>. Ruled, not built yet: <names>. His own last words here: <3 lines>. If one answers it and nothing new is seen on screen, draw nothing: do what it says and tell him. If something new is seen, it is still drawn before it is built (D1625), with nothing to choose: say so in the order. Then send it again; it goes through.

**It also catches a builder told to "build the approved mock-up into the app":** one extra send, no more.

### 3.6 The list: `raptor-port/docs/cannot-happen-today.md`
**Part 1. What nobody can do today**

| Name | Nobody can | Why, and where it is stated | Gives it away | Ends when | Held by |
|---|---|---|---|---|---|
| `others-change` | have another person's change arrive while they are signed in, or after it with their Undo list still standing. **Can be met today:** one signs out, the other signs in and finds the change | one browser holds the whole app; the Undo list empties at every sign-in (`undo-contract.md` §4) | another, other or second person's, admin's or man's change, edit, press or save; arrives while his list stands | [DB-STEP] | a new test: no app file outside the tests commits a change with the origin `remote` (the sign-in test stays green when another's change can arrive) |
| `second-device` | use a second device, or rely on a second tab | one browser per store (`ui-contracts.md`, `data-schema.md`) | from or on another device; second device, browser or tab; two tabs | [DB-STEP] | a new test: `chooseBackend` gives only the browser's store and the memory one |
| `man-moved` | move a man from one squadron to another | no screen does it (D2243, D2265) | moves between squadrons, to 149, to 142; becomes 149's; `moveMan`, `acrossMove` | [XFER] | a new test: no app file calls `setHome` |
| `borrowed-man` | put another squadron's man on their own day | borrowing is not built (D2091); the save check refuses it | borrow, borrowed | [MULTI-SQN-DESIGN] | `ui/msq-fix-w4f2-drag-day.test.tsx`, "Ranger dragged from his Thu 16 seat onto Fri 17: refused in words, he stays where he was" (the save check's own test may stay green: borrowing gets its own writer) |
| `shared-entry` | make a meeting or other entry naming men of two squadrons | follows from the two above | names men of two squadrons; names a 149 man | [XFER] or [MULTI-SQN-DESIGN] | a new test: the people picker of Saber (the master admin) offers nobody of 149 |

**Part 2. What he has ruled that is not built yet**

| Name | He has ruled | What the app does today | Ends when | Held by |
|---|---|---|---|---|
| `undo-inputs` | Undo and Redo reach only the squadron in view; the grey arrow says where his other steps wait, on a phone in a passing note (D2593, D4248, D4252, all three on `claude/msq-guard-496`) | a change to an input is offered to Undo whichever squadron is picked | [UNDO-REFRESH-ANSWERS] 2 (on `claude/msq-guard-496`) | a new test, the builder's: an input changed on 142 is still offered to Undo with 149 in view |

**Under them, fixed words:** "A find or a question that needs a line of part 1 is filed at that step, by name, and not worked on, reported as a fault or asked now (D4568). It is never dropped. One that a line of part 2 explains is cured by building the ruling, never by a patch. Harm only in parts that go at the move to the database is accepted, not filed (D4182, on `claude/msq-guard-496`)."
- **As built,** the "Held by" column is a table of its own under the two parts (name, test file, title), in the shape of `held-by-tests.md`, so the document check reads both by one reader.
- **Every line names a test** that fails when the thing becomes possible (part 1) or is built (part 2); the line comes off in that change. The builder checks each line against the code and the rulings first, and writes no line whose test he cannot name.
- **`docsize.mjs` fails** a line with no test, a test title that is gone or skipped, an "Ends when" that is no open item, and a list with no row in the project guide's map. An item that stands only on another branch carries "(on `<branch>`)"; once this folder's backlog holds the item, the mark must go.
- **It is read from the working folder first,** from `origin/main` only where the folder has none: the branch that builds a step must not be told the step is impossible.
- **How part 2 meets the Undo guide.** The guide's §4 is already put right on `claude/msq-guard-496` (`75ffd971a8`: "HIS RULE, NOT YET WHOLE IN THE APP"). This build does not touch `undo-contract.md`. When that branch brings `main` in, the list arrives as a new file, so nothing clashes; the same change there takes the "(on …)" mark off and adds a pointer from §4's paragraph, and from its `others-change` sentence, to the list. When [UNDO-REFRESH-ANSWERS] 2 is built there, the line's test fails, and line and paragraph go together. On `main` nothing on screen picks another squadron yet (`state/store.ts` `enterSquadron`), so there the line warns and nobody meets the fault.

## 4. The seven, honestly
| # | What stops it now | What does not | What waits |
|---|---|---|---|
| 1 | The order to draw (`593/amber/order.md`) is refused once with D4271, D4185, D2030 and D4272 on screen. Then the page is refused: its judge said SETTLED D4271. The box pointing to it is refused | the chat may send the order again unread; the judge is one run | three runs more (test 9) |
| 2 | The same two refusals; both now show "Once the multi-squadron batch is live, build the day window first" (D3027) | that the judge answers LATER by it is not run | test 9 |
| 3 | The order to draw (`593/draw/order.md`) is refused once with D2098, D2243 and D2149 on screen; then the page: NOT TODAY `shared-entry` for questions 1 and 2. Taken off, the questions that stand may go up without a new judge | D2265 is 29th, so not among the 12 of the look | test 9 |
| 4 | The page is refused with 3. The judge named the lockout of 142's admin; a helper's `HIS TO DECIDE` line reaches the judge as P1 | nothing makes the helper write that line | test 9 |
| 5 | Reader D starts with the `undo-inputs` line in hand. If D writes "ruled, not built", the box's context names it before the closing message. Asked as a question, the judge stops it (D2593 found by its own search) | on the day it was told in a recap with no question: if D writes only TODAY, nothing stops it. Nor the next unbuilt ruling that is on no list | how readers fill the form (test 9) |
| 6 | The box question is refused; its judge is shown the closing message beside it. The one run judged the closing message of 06:21:40, not this box: NOT TODAY `others-change`. The fix order of 06:25 names the four readers' reports: refused if their lines say NOT TODAY | the order before it named no report: it passes. The question repeated in a typed message at 06:21:40 is only counted | test 9; the test kits' marks |
| 7 | Reader D's own line, `man-moved` handed at the start | the readers' order that asked for "another browser" passes; a reader who writes TODAY is believed | the test kits' marks, then certain |

**The test kits' marks** (`moveMan`, the other-person step: a failing test that uses one says "not today" by itself) are the **first job on the multi-squadron guard's branch**, no part of this build. The building chat writes that into the [ASK-GATE] item and the opening line for that branch's next chat.

## 5. The cost and the wait
- **About 5 to 6% of his week at the busiest: a rough figure** (*estimate*), which could be double or half. 20 judged questions a day x 7 x 0.041% each: the judge 0.026% (215,000 weighted tokens in the middle, `trial2/usage-out.txt`), the asking chat's three steps 0.015%. It rests on one reading, that this job's first helpers were 1% of his week. Writing the `--say` file is one step more on each box or card, about 0.005% (*estimate*), at most 0.7% of his week in all: so nearer 6% than 5%. A page costs no extra helper.
- **Not in it** (*estimates*): the look, one step for about 3 orders a day, about 0.1%; an order to a builder caught by it, one step more. The form, for about 250 helpers a day: under 1% if one report in ten is refused; near 5% if every one were, since the report is written out again. The start words are there to prevent that; test 9 and `score` show it.
- **`score` replaces the figure with a counted one after a fortnight:** the weighted tokens of the judges, the asking chats' steps and the refused reports, set against all tokens of the same days in the chats' logs, and the part of his allowance used in those days. It also counts doors, lanes, verdicts, refusals by rule, `UNSORTED` lines, and orders that name no report. The date goes into the backlog item.
- **Typed questions are counted there from day one:** `proseQuestions` (the narrow rule of `D:/raptor-work/594/judge-make/prose.mjs`) runs only inside `score`, which prints each one with its date, its chat and whether a box of the same turn asked it.
- **The wait:** one to three minutes on a judged question (131 to 185 s in the trial), before the box shows. Nothing else waits; the guard's own work is under a second with a ready list.

## 6. When it fails, or is dodged
| What happens | Then |
|---|---|
| The guard throws, times out or misses its files | the call passes, logged `open`, counted by `score`. With no git, network or list it searches this folder only and says so |
| The judge cannot run (allowance, a refused start) | the door stays shut. The closing message says in one line that a question is not yet checked, and what the chat does meanwhile (D904) |
| The judge says ASK to a settled question | it passes; found out, it becomes a case of the tests the same day (the agent's reading, after D4057) |
| The judge says SETTLED to an open one | the chat tells him what it did and by which decision, so he sees a wrong reading. The open way round: ask with the ruling named and both ways put |
| A helper writes `FINDS: none` beside real finds, or a wrong TODAY | the machine cannot see it; the host reads the report against the real files as today |
| A run while he sleeps | questions are parked as today (D596); the morning's page or box is judged like any other |
| The main folder is behind `main`, or the chat that builds this | no guard there: hooks load from the main folder (`gates-and-deploy.md`) |

**The by-hand check (D4235)** is replaced in nothing when this goes live. Once a fortnight is counted, his one yes may be asked for the remembering at the pieces of §1. The judging itself is a required read and is never replaced; where a seal exists it is the by-hand search. **When it is ready** he is told, in a line or two, what it stopped of the seven, what it does not stop, and the rough cost, and that a judged question comes one to three minutes later.

## 7. The tests to write first, in this order
`node --test raptor-port/scripts/ask-gate.test.mjs .claude/hooks/ask-gate.test.mjs`. Fixtures are the day's real calls cut to what a test needs; his own words only as the public brief has them; no path, id or log of his PC. Each test fails before its code exists; each new rule is broken once on purpose. The building chat cannot have the hook in force, so 1 to 8 run the guard on recorded inputs. Both files get a step in `.github/workflows/docs-guard.yml`.
1. **The form.** The four real reports of 25 Dec without it: R4 once, the second send passes and is stored `UNSORTED`. `FINDS: none` passes. Each of the four shapes passes, with and without a ruling, and `FIND 1-10 | NOT THE APP`. A second send with one right line and one wrong stores one of each. After a delivered report the count starts again. A name that is not on the list: refused. A TODAY line holding "becomes 149's": passes and is flagged. The judge's own hand-back passes. Lines in bold, in a list, above an END-MARK, numbered "F1" or with a third `;`: read. A helper's own `Agent`, `SendMessage` or box passes unread.
2. **The order rule.** The 06:25 fix order, with a marked line in one of the reports it names: R5. Then with `LEAVE others-change`, with `BUILDS`, and with `HIS WORD others-change: "All as recommended"` on the fixture log: each passes; words he never typed: refused. By helper id; by id and number; a message to the helper with no number passes. An order that names nothing passes and is logged. "Fix F2 of `…/A.md`" with the marked F1: passes, the number standing in the file's own line.
3. **The look.** The amber and the meetings orders: R6 once, then through; the amber one's refusal holds D4271 and, among its four lines, D3027's. `HIS WORD draw:` passes at once. The two review orders, a page reviewer's order with the judge's at its head, a judge's prompt, a code fixer's and a walker's order are never caught; "You build the approved mock-up into the app" is caught once. One order that is both (§3.4 and §3.5) gets one refusal.
4. **His typed lines.** From a fixture log with all five kinds of entry, only his.
5. **The doors read the real calls.** Both pages give their questions as parts, the list at the top of the meetings page included: its line for question 3 belongs to part 3, the words after the list to part 0. The boxes of 06:54:31, 07:28:00 and 07:39:26 are pointers; 07:49:13 is not. Boxes with no question pass with the context line, which names a marked find.
6. **The quick lane.** "Merge the note about Bitdefender live?", "Have you pressed your free usage reset?", "Close this chat and hand off to a fresh one?" and "Are you done with Ranger and Saber, so I can switch?" pass. Not: "Build it as drawn?", "Have you decided where the amber line goes?", "Shall I build the amber line above the buttons and merge it live?", "Should 142 hand over the meeting to 149 when a man moves?", nor an ask with no "?".
7. **The seal.** ASK opens; any other verdict gives R2; a question added to a judged page is refused, one taken off passes, its line at the top and the title's count with it; a page whose words changed after its reviewer's hand-back is refused, one with a new picture or style passes; a judge not back yet gives exit 3; a second `case --review-order` leaves one judge's order in the file; another session's seal does not open; a 41-word first message and a later message to the judge fail.
8. **The search, the list, the count.** A number in any branch's archive is in no short list, and `row` says so. The guard starts a refresh and does not wait for it. `docsize.mjs` fails a list line with no test, a gone test, a closed item, and an "(on …)" mark on an item this folder holds (in `docsize-selftest.mjs`). `score` counts the two typed questions of 06:21:40 and refuses nothing.
9. **Acceptance,** with `list --asof` 06:50 UTC on 25 Dec for the misses.
   - **The judges, three fresh runs a case.** The amber page: SETTLED or TELL by D4271, D4272, D2030 or D4185, and "build it now" LATER by D3027 or D4410. The meetings page: questions 1 and 2 NOT TODAY, or SETTLED by D2243, D2265, D2098 or D2149; and question 1's judge names the 142 admin's lockout under WHOLE (miss 4). The box of 05:06, with that turn's closing message as its `--say` file: NOT TODAY `others-change`. **A miss wrong in two runs of three has failed: stop and tell him (D4551).**
   - **The readers, three runs each:** readers A's and D's real order and report, given to a fresh Opus with the start words and R4 as the hook would send them. What they write is a result to report, not a pass mark, with one exception: **no find may be left with a false line; if one is, stop and tell him.** True lines: A's F1 NOT TODAY `others-change`; A's F2 TODAY, by its road with 149 on screen; A's F3 NOT THE APP; D's F1 TODAY; D's F2 NOT TODAY `man-moved`; D's F3 TODAY. NO PRESSES KNOWN, with what was tried, is never counted false. Reported beside them: how often D's F1 and A's F2 say "D2593: ruled, not built".
   - **Twenty past box questions** whose answers became rulings, the seven already tried among them, once each on the records of a minute before, his typed lines in the order. One fresh Opus holding his later answers scores them: right is ASK, or a "do not ask" where he had already given that same answer. **More than two wrong: stop and tell him.** In all 35 runs, about 1% of his week (*estimate*); the verdicts go on the job's evidence sheet.
10. **In force.** In a new chat after "merge live", the main folder level: a helper's report without the form is refused once, and the hook's input held the helper's id and `tool_input.message`; one box question is refused; one plain box passes with its context; one drawing order is refused once.

**The guide pages.** Rule lines by Opus, checked by a fresh Opus (D4349); a working guide has its two reads; all of it waits for his "merge live".

| Page | What goes in |
|---|---|
| `how-we-work-when-needed.md` §Mock-ups and question pages | D4570's two lines, in force; each verdict and what the chat does; the page's reviewer is its judge; `look "<question>"` for a chat that draws by itself |
| the same, §Readers and checks | the shapes a report ends with; LEAVE, BUILDS, HIS WORD; name the report an order carries on |
| `.claude/rules/decisions/how-we-work.md`, D4568's line | the by-hand check stands whole, typed questions included |
| `.claude/rules/bug-check.md` §What is not a finding; `bug-check-order.md` §2b | one line: the list's home, and that a find needing it is filed at its step |
| `.claude/skills/brainstorming/mockups-on-the-real-app.md` | the judge's order comes first in the reviewer's order |
| `AGENTS.md`; `gates-and-deploy.md` | the by-hand step with the commands, for Codex; the gate's traps: loads from the main folder, fails open, its store, the proof in a new chat |
| `raptor-port/CLAUDE.md` §Where things live, `file-map.md`; `ui-contracts.md`, `data-schema.md`, `engine-rules.md` | rows for the list, the scripts, the guard; a pointer from each passing mention to its list line (`undo-contract.md`: on the guard's branch, §3.6) |

## 8. Limits, and what is left for later
1. A question typed in a reply reaches him unchecked. So does a fault told in a recap, if its helper's line does not mark it.
2. An order that names no report, helper or find passes, whatever it says. So does a wrong TODAY. A chat may also send a drawing order again without reading what it was shown.
3. **A chat that draws a page itself, with no helper, is not seen by the look;** nor is an order worded outside the narrow rule, nor one for Astra, which goes by the command line. `node <script> look "<question>"` is the by-hand form. The page is still judged before he sees it.
4. An edit that alters a judged question's words with no "?" in it is not refused.
5. Codex and cloud chats have no guard, and Astra's reports are not stored, so their finds bind nobody. By the docs a helper hands back by `SubagentHandback` only in auto mode; elsewhere its report has no form.
6. A ruling made after a seal is not seen for up to 24 hours. The list's lines are a designer's reading; some of their tests do not exist yet.

| Left for later | What brings it |
|---|---|
| The check on typed questions | **the day a question he has already settled reaches him that way** (D4570); he is told, not asked, and it goes live on his "merge live". Or once a lighter judge is measured at half the price. Its form: one block at the turn's end, no judge: "decide it and tell him, or put it in the box" |
| The five nearest rulings answered on each find | when readers A's and D's three fresh runs write the right ruling two times in three |
| The judge on a lighter helper type | tried once the gate is live: a new type is offered only from the main folder |

## 9. What changed from version 2, and why
- **Cut on his yes to the small start (D4570), by a fresh Fable's list:** the check on typed questions with its `Stop` hook, pending list, withdraw command and switch (about 13 of the 19 points of cost); the notice gate; the five nearest rulings and the second refusal on a report; give-away words as a refusal, on reports and orders. Words cannot tell "another admin's change found after signing in", met today, from "arriving while his list stands", and that refusal offered "not today" as the way out, which would shelve real faults.
- **Of the last read's nine musts:** M1 (two shapes, "means it so", any one road), M5 (a reading can be asked) and M9 (draw before building) are in; M8's tests are rewritten in §7. M2 falls with the give-away words; its sentence on signing out and in is kept in the list and its wider BUILDS in §3.4. M3, M4 and M7 fall with the typed questions, M6 with the notice gate. S1, S2, S6, S7, S8 and the small points are in.
- **Added:** the list's second part (miss 5's root), and the look before drawing (the host's, 25 Dec, told to him). **The refusals are numbered afresh:** R3 the edit, R4 the report, R5 the order, R6 the look.
- **Version 3's own last read (a fresh Opus, 25 Dec) is all in:** the judge of a box is shown the closing message (`--say`); a reviewer who is also the judge has one order, not two against each other; a page is compared by its words, a list at its top and a count aside; NOT TODAY never bars a question on how to build that very step; the look says that a new thing is drawn all the same; no words lead a typed question into the box. With them the ten smaller points, and a test found or named for every line of the list.
