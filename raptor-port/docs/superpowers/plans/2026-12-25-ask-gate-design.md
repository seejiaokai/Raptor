# [ASK-GATE] The design of the checker, version 2 (his D4568; a fresh Fable, high thinking, chat 594, 25 Dec 26)

For the brief `raptor-port/docs/superpowers/briefs/2026-12-25-ask-gate-brief.md`. Not built. Version 1 (another Fable) was read by two fresh Opus readers and its judge was tried twice by the host; this version takes those in and is written to be built from this file alone.
**Which numbers are from a run:** each number names its file, in `D:/raptor-work/594/design/trial/` (version 1's runs), `…/design/trial2/` (this version's), `594/read1/seat-machinery/` (a reader's) or `594/reports/` (the judges' own reports). A number marked *estimate* is worked out, not run.

## 0. Three things to know before the rest

1. **The surest catch moved to the helper's own report.** Misses 5, 6 and 7 came in through readers' reports that never said how a find is met in the app today. A hook can refuse a report until it says so. That costs no extra helper.
2. **A fresh judge is kept, for a decision put to him:** a questions page, a question card, a question in the next-step box and, by the host's amendment (§3.8), a decision question typed in a closing message. The last can only be corrected in the same turn, not held: he may read it first.
3. **Two judgements are untried in this version's wording:** whether a reader made to fill the form writes the right line, and whether the judge tells "tell him" from "a reading". No helper could be started for this design. The build tries both before anything is relied on (§9, tests 8 and 9), and stops and tells him if either fails (D4551).

## 1. The design in plain words

On 25 December the rule "look up his decisions before asking" was written, loaded in every chat, and not done. So nothing here is one more rule for the chat that wants to ask. Five things change.

- **A helper's report is refused until every find is sorted.** Each fault a helper reports must carry one line: who meets it, on which screen, by which presses, and what his nearest rulings say of it; or the line of the list below that it needs; or that it is not in the app at all. The refusal hands the helper the list and the rulings its own order named. The lines are stored.
- **One short list says what nobody can meet in the app today:** another person's change arriving while you work, a second device, a man moved between squadrons, a borrowed man. Every helper is handed it as it starts. An order to a helper that touches a line of it, or a find already sorted as "not today", is refused until the order itself says "leave it", "this order builds that step", or quotes his own words asking for it.
- **A formal question to him needs a fresh judge's "ask".** The page, the card or the box is refused. The refusal shows the asking chat his nearest rulings, his order of work, the list and his own last words in the chat. If the answer is there, the chat acts and tells him. If it still means to ask, a fresh reader judges it: ask; settled, with his answer; tell him, he may object; a reading of his words; the agent's own work; a later job; not today; the real question is bigger; unclear. Only "ask" opens the door. For a page the judge is the fresh reader every page already has.
- **What needs nothing:** a box with no question, "Merge live?", "Hand off?", "Have you pressed the reset?", a small redraw that asks nothing, and every report or progress message. In four days of records 343 of 455 boxes had no question, and 19 of the 112 that had one were of these kinds (`trial2/tiers-out.txt`).
- **What it costs him:** about 20 questions a day over all chats wait one to three minutes for their judge, and about 3 to 6% of his week (§5, part estimate). He sees no record, mark or extra line.

## 2. What the trials showed, and what the design takes from each

| Trial (file) | Result | What follows |
|---|---|---|
| The judge, first wording, seven cases, one run each (`594/reports/case-a.md` to `case-g.md`) | Misses 1, 3, 4, 5, 6: stopped for the right reason; D2593 found by the judge's own search. Miss 2: stopped by a to-do item, his order of work (D3027) not seen. One design choice: ASK, rightly. "Write the plan tonight?": SETTLED D994, rightly. Five small questions: all SETTLED, one by a ruling the judge itself called stretched | The verdicts of §3.4; his order of work goes into the order; a stretched ruling is READING |
| The judge, second wording, seven past questions whose answers became rulings (`594/judge/case-h.md` to `case-n.md`; scored by the host) | Two ASK, rightly. Two SETTLED, rightly: he had already chosen. One OWN WORK, fair. One NOT TODAY, **wrong**: he had raised the subject himself minutes before, and the order held none of his words. The seventh, TELL, not scored yet | The case carries his own last typed lines; LATER and NOT TODAY are shut where the question carries on what he raised |
| His typed lines in a chat's log (`trial2/usershape-out.txt`) | One 72 MB log: 85 entries marked `origin.kind: "human"`, 88 helper notices (`task-notification`), 75 from other chats (`peer`, `isMeta`), 1,235 tool results, 5 compaction summaries | The script tells his lines by that field, never by their words |
| The hand-back rule's machine part on 14 real reports (`trial2/handback-out.txt`, `handback2-out.txt`, `handback3-out.txt`) | All 14 name faults; none says how each is met today. The four readers' order named 28 rulings, D2593 among them; none of the four reports names D2593. By each find's own words D2593 is 3rd of those 28 for reader D's F1 and 4th or 5th for readers A's and B's Undo finds; by the whole report only 7th to 14th. By a find line written in the rule's form (the designer's two lines: weak proof) it is 1st of all live rulings for D's F1 and 4th for B's F2. Headings like "F1": 3 reports of 14 | Rank by each FIND line, the order's own rulings first, five of them. The machine cannot count finds |
| Give-away words (`trial2/handback-out.txt`, `small-out.txt`; a reader's `orders-out.txt`) | Reader D's F2 ("becomes 149's"), reader B's F3 ("another tab"), one of ten other reports ("moves to 149"). The two real fix orders of 25 Dec: "move between squadrons", "another admin's press". Of 1,874 orders in four days, 49 name another person's change and 49 a moved man | A machine catch for misses 6 and 7 at the report and at the order. Not for two people's presses told plainly |
| What is put to him (`trial2/tiers-out.txt`, `episodes-out.txt`) | Four days, 25 chats. By "episode" (one chat, from one typed message of his to the next): 513 put something to him, 128 a day. A box asks it in 79 (20 a day). Prose only: 213 show a recommendation or lettered choices, 45 an "or", 157 a bare question. Boxes: 455, 112 with a question, 19 quick. Pages: 42 | The judge's work a day, by what is sent to it (§5) |
| The rule that finds a question in prose (`trial2/tiers-list.txt`; the rulings reader's count) | The wider rule finds 81 of 84 real ones that reader had marked, and with them column headings, his own questions said back and "your decision is saved". Of 72 prose "decisions" read here, about 22 were none | Too loose to block on. Prose is counted, not gated |
| One judge's time and tokens (`trial2/usage-out.txt`, `small-out.txt`; the host's count) | Second wording: 131 to 185 s from start to hand-back with nine started at once; the host counts 39 to 70 s of the judge's own work. 162,000 to 295,000 weighted tokens, middle 215,000 (input 1, cache write 1.25, cache read 0.1, output 5); first wording 274,000 to 476,000. Its context ends at 126,000 to 174,000, of which 96,000 is the start every helper has | The cost of §5 |
| His order-of-work lines on the rulings pages (`trial2/small-out.txt`) | 33 list lines over nine pages say "once… is live, build…"; D3027's is one of the Leave War's eight | A script can put them in the judge's order |
| Kept from version 1 (`trial/*-out.txt`) and its reader (`read1/seat-machinery/all-out.txt`) | Rulings of the newest 60 branches listed in 4.4 s, all 925 in 50.2 s cold; one search 0.36 s. By the door's words the settling ruling is 5th to 789th: a word search is a help, never the catch. 417 replaced rulings stand as live rows on old branches | §3.5 |

## 3. The pieces

Each names the miss it stops. Where two stop the same miss, the last column says why both stay.

| # | Piece | Files | Stops | Why it stays beside the others |
|---|---|---|---|---|
| 1 | The hand-back rule | `.claude/hooks/ask-gate.mjs` (one file, two events), its test, one block in `.claude/settings.json` | 5, 6, 7 at their source | the only piece that sorts a fault before the chat has it |
| 2 | The order rule | the same hook | 6 (the fix orders), 7 (the readers' order) | piece 1 sorts a find; this stops work on it being ordered |
| 3 | The formal doors and the judge | the hook; `raptor-port/scripts/ask-gate.mjs` (commands), `ask-gate-lib.mjs` (rules, no side effects), `ask-gate.test.mjs`, `ask-gate-fixtures/` | 1, 2, 3, 4; 6's question at the box | pieces 1 and 2 never see a question |
| 4 | The search over every branch | inside piece 3 | 1, 2, 3 (five of his eight rulings were on no `main`) | feeds pieces 1 and 3 |
| 5 | The list of what nobody can meet today | `raptor-port/docs/cannot-happen-today.md`, checked by `docsize.mjs` | 6, 7 | pieces 1, 2 and 3 all read it |
| 7 | The closing message's decision questions (§3.8, the host's amendment) | the hook's `Stop` part | 6's question said again in prose; 4's, first put in prose the day before | the one door no refusal can hold, and the one chats use most |
| 6 | The words every helper is handed at its start | the hook's `SubagentStart` part; `astra-rules.mjs` for Astra | 5, 6, 7 | saves the first refusal of piece 1 |

**Dropped from version 1:** the separate fault judge and its verdicts, the fault pattern on the box's recap, the "case line" a fix order had to carry, the 80% and 60% word shares.
**Later, on the multi-squadron guard's branch:** the test kits mark what no screen can do (`moveMan`, the other-person step), so a failing test says "not today" by itself. It changes `raptor-port/src/test-support`, so it is filed in the backlog item and is no part of this build.

### 3.1 The guard

One dependency-free Node file reading the hook's JSON on its input. It imports the rules by a path worked out from its own place (`new URL('../../raptor-port/scripts/ask-gate-lib.mjs', import.meta.url)`), so guard and rules come from the same folder, the main one. Refusals name the script by that full path.
**Any error, missing file or time-out lets the call through** and logs `lane: "open"`. A refusal is `hookSpecificOutput.permissionDecision: "deny"` with the reason, never a top-level `systemMessage`, which he would see.
Its state is in `<store>` = `~/.claude/ask-gate/`, the same for every shell: `cases/`, `refused/`, `finds/<session>.jsonl`, `handback/<agent>.json`, `list-<repo>.json`, `log.jsonl`. Every write goes to a temporary name and is renamed.

**The block for `.claude/settings.json`** (three entries, the third the same command again under `"Stop"`, no matcher, `timeout` 20, §3.8; this chat may not be allowed to write the file):

```json
"PreToolUse": [ {
  "matcher": "mcp__ccd_turn__wrap_up|AskUserQuestion|PushNotification|SendUserFile|mcp__claude-artifacts__(publish_files|publish_version|edit_version)|Agent|SendMessage|SubagentHandback",
  "hooks": [ { "type": "command", "shell": "bash", "async": false, "timeout": 20,
    "command": "if [ -f \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\" ] && command -v node >/dev/null 2>&1; then node \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\"; else exit 0; fi" } ] } ],
"SubagentStart": [ { "hooks": [ { "type": "command", "shell": "bash", "async": false, "timeout": 5,
    "command": "if [ -f \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\" ] && command -v node >/dev/null 2>&1; then node \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\"; else exit 0; fi" } ] } ]
```

**What each call hands the rules:**

| Tool | Words taken | Rule |
|---|---|---|
| `mcp__ccd_turn__wrap_up` | `ask` with the `actions` labels: one part. `recap` goes into the case, unjudged | formal door, when `ask` is there |
| `AskUserQuestion` | each question with its choices: a part each | formal door |
| `publish_files`, `publish_version` | the page's plain text (`index.html`, or `content`) | formal door, when the page asks |
| `SendUserFile` | a `.html`, `.htm` or `.md` file up to 2 MB, as a page | the same |
| `edit_version` | each `new_text` | refused if it holds a question (R6) |
| `PushNotification` | nothing | refused while a formal door of this session, refused in the last 30 minutes, has no ASK (R6) |
| `Agent`, `SendMessage` | the prompt, and up to three existing `.md` files it names by full path (200 KB each) | the order rule, §3.3 |
| `SubagentHandback` | `tool_input.message` | the hand-back rule, §3.2 |

**Plain text** means: scripts, styles and tags out, entities decoded, the marks `* _ # |` and backticks out, lower case, every run of spaces one space.
**A page asks** when it has a heading or line beginning "Question <n>", or a sentence ending "?" together with one of the words Decide, Recommended or Reply. Its parts are its numbered questions: part n is everything under number n, wherever it stands; what comes before the first is part 0. A page with no number is one part.

**A formal door passes** when each part is, taking these lanes in order:
1. **A pointer:** an ask of at most 14 words holding answer tokens (`1A`, `2B`…), each belonging to a question that has ASK on a page passed in this session in the last 24 hours ("Take all three as recommended: 1A, 2A and 3A?").
2. **Quick:** every sentence of it that ends in "?" is, whole and in at most 20 words, one of these. *Merge live:* optional "Shall I", "May I" or "Do you want me to", then "merge" or "put", ending "live", "live app" or "live version" with an optional "now"; none of the words or, then, before, after, build, keep, add, unless in between. *Hand over:* the same beginnings or "Can you", then "close", "archive", "hand off" or "hand over", naming "chat" or "hand off"; none of or, build, keep, add. *What he has done:* "Have you" or "Did you" straight before one of pressed, added, closed, opened, signed, installed, linked, switched, updated, restarted, finished, saved, tried; or "Are you done with", "Are you finished with". *"Low or Medium?"*
3. **Sealed:** its plain text is, word for word, a part of a case of this same session judged ASK in the last 24 hours. For a page every numbered part must be so, and part 0 must equal the judged part 0 or be shorter by whole sentences.
4. Otherwise **refused**: R1, or R2 where a case of this session already holds these very words with another verdict.

When a box passes, the guard answers with `additionalContext`, which reaches the chat beside the tool's result and refuses nothing. It is the one moment before he reads the closing message:
> ASK GATE. Passed for him in this chat today: <the asks, or "no question">. Put no other choice to him in your closing message; a new one goes through this box first. Sorted by your helpers in the last 12 hours, not to be told as new faults nor asked about: <the stored lines NOT TODAY or "not built", six at most>.

**At a refusal the guard saves the call** as `refused/<id>.json` (tool, input, session, the chat's log path, folder, time) and makes the case itself (§3.4) if that takes under 8 s; otherwise R1's first step is `node <script> case --from <id>`.

**R1, a decision no judge has passed:**
> ASK GATE (his D4568): not sent. This puts a decision to him that no fresh judge has passed: "<the part>".
> Look first yourself. His nearest rulings: <12 lines>. His order of work: <4 lines>. Nobody can meet today: <the list's names>. Sorted by your helpers: <4 lines>. His own last words here: <3 lines>. If one of these answers it, do not ask: do what it says and tell him in one line.
> If you still mean to ask: 1. Start ONE fresh Opus helper, high thinking. Its whole prompt: "Your order is the file <order>. Read it whole and do it." Add nothing and send it nothing afterwards. 2. `node <script> seal <case>` waits for its verdict. 3. Send this again, unchanged.
> On any verdict but ASK, do not ask it in any words. SETTLED or TELL: do it and tell him in one line by which decision of his, with the picture if it is new on screen (D1625), and nothing to choose. READING: mark it open in that ruling's row and put it as its own question that names the ruling and both ways. OWN WORK: do it and tell him. LATER, NOT TODAY: file it where the verdict says. TOO SMALL: ask the bigger point. UNCLEAR: add what is missing and send again.

For a page the three steps read: "1. `node <script> case --page <file> --review-order <its reviewer's order>` 2. Start the page's reviewer as always. 3. `node <script> seal <case> --page <file>`, then publish again."

**R2:** "ASK GATE: not sent. A fresh judge has already said <verdict> to these words (case <id>): <its why>. Do as it says. A changed question is judged with this verdict in front of the judge."
**R6:** for a notice, "ASK GATE: not sent. It calls him to something this gate has not passed yet (<door>, <time>)."; for an edit, "ASK GATE: not sent. This edit changes a question on a page. Publish the whole page, so it can be judged."

### 3.2 The hand-back rule

On `SubagentHandback`, for every helper but a judge (a helper whose first message is exactly the judge's prompt of R1). The report must end with `FINDS: none`, or with one line for each fault, gap or wrong behaviour it found or confirmed and did not cure:

```
FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order> | AGAINST D<n>: breaks it, D<n>: not built, D<n>: no bearing
FIND <n> | NOT TODAY <a name from the list>
FIND <n> | NOT THE APP | <the test, script or document it is in>
HIS TO DECIDE: <one line>        (optional: something that is his to decide and that nobody has asked him)
```

The guard denies when:
- (a) neither `FINDS: none` nor a `FIND` line is there (R3);
- (b) a line has not this shape, its three TODAY fields are not all there, or its list name is on no line of the list (R4);
- (c) a TODAY line holds a give-away word of a list line, §3.6 (R4);
- (d) a TODAY line's AGAINST leaves out one of **the five rulings nearest to that line's own words, taken first from those the helper's order names** (its first message and up to three `.md` files it names), then from all live rulings (R4).

**It denies a helper twice at most:** by the docs a third refusal ends the helper with no report. After two the report goes through and its finds are stored as `UNSORTED`. So no helper is ever sent away empty-handed.
Every line is stored in `finds/<session>.jsonl` with the helper's id and the time. The store feeds the box's `additionalContext` (§3.1), the order rule and the judge's order. `HIS TO DECIDE` lines are stored too (miss 4).

**R3:**
> ASK GATE (his D4568): your report is not delivered yet. This can happen twice; a third send goes through. End it with `FINDS: none`, or with one line for each fault, gap or wrong behaviour you found or confirmed and did not cure: [the four line shapes above].
> TODAY means: people signing in one after another, in one browser, can press it in the app as it is. "Not built" means his ruling already says what should happen here and the app does not do it yet: its cure is to build the ruling, never a patch.
> Nobody can meet today: <the list, a line each>. His rulings to hold each find against, those your order names first: <30 lines at most, number and 25 words>. Then send the same report again with these lines at its end.

**R4:** "ASK GATE: not delivered yet; the next send goes through whatever it holds." Then one line for each thing wrong: "FIND 1 says TODAY, but '<words>' needs the line <name>: write NOT TODAY <name>, or presses that need no such thing." · "FIND 1: say a word on each of D…, D…: <their sentences>." · "FIND 2: <name> is no line of the list." · "FIND 3: who, screen and presses are not all there."

### 3.3 The order rule

On `Agent` and `SendMessage`. The words read are those of §3.1's table; a file whose first line begins `JUDGE ORDER`, and the list itself, are not read. A **mark** is a give-away word of a list line, or a line `FIND … | NOT TODAY <name>` or `… D<n>: not built` standing in those words. For each mark the prompt itself must carry one line:
- `LEAVE <name or D-number>`: the helper does no work on it and reports nothing of it as a fault;
- `BUILDS <name or D-number>`: this order builds that step, or that ruling, itself;
- `HIS WORD <name or D-number>: "<four or more of his own words>"`: he raised or ordered it in this chat. The guard looks for the quoted words, made plain, in his typed lines of this session (§3.4); not found, refused.

Otherwise **R5:** "ASK GATE (his D4568, D4182): not started. This order touches what nobody can meet in the app today, or a find already sorted: <each mark, its words, where>. Say in the prompt itself, a line for each: `LEAVE <it>` (no work on it, nothing of it reported as a fault), `BUILDS <it>` (this order builds that step or ruling itself), or `HIS WORD <it>: "<his own words>"` (he raised or ordered it here). Then send it again."
An order he asked for, or a fault he found (D4057), passes on his own words.

### 3.4 The case, the judge's order, the seal

`node raptor-port/scripts/ask-gate.mjs <command>`; exit 0 done, 2 refused, 1 its own failure.

| Command | Does |
|---|---|
| `case --from <id>` \| `--page <file> [--box "<the ask>"] --review-order <file>` \| `--text-file <file>` | Makes the case and the judge's order, prints the order's path and the next steps. With `--review-order` it writes the judge's order at the head of the page reviewer's own order, so one helper does both |
| `seal <case> [--page <file>]` \| `--judge-file <f>` | Waits up to 200 s for the judge's hand-back, checks it, writes the verdicts into the case and prints them with what to do. `--page` reads the page again as the reviewer left it and seals those words. `--judge-file` is for Codex and the cloud, marked `verified: false` |
| `near "<words>"`, `row D<n>`, `section "<name>"`, `item <NAME>`, `today` | The judge's and any reader's lookups: the search, a full row from whichever branch holds it, a page section whole, a to-do item, the list |
| `list [--refresh] [--asof <time>]`, `check`, `score [--days 14]` | The list of §3.5 (`--asof` for tests only); what the guard would do with a hook's JSON on the input (for the by-hand proof, Codex and tests); the count: doors, lanes, verdicts, refusals, and the prose questions found in the chats' own logs |

**His typed lines.** An entry of the chat's log is his when its `type` is `user`, its `origin.kind` is `human`, and it has none of `isMeta`, `isSidechain`, `isCompactSummary`. Its words are its text parts, any that begins `<system-reminder` left out. A helper's notice has `origin.kind` `task-notification`, another chat's has `peer`, a tool's result has `toolUseResult`. The script reads the whole log, line by line, and keeps his last eight lines of the last 24 hours, 600 characters each. A press on one of the box's buttons counts as his line.

**The judge's order,** in this order:
1. `JUDGE ORDER <id>`.
2. The job, fixed words:
   > You are the judge: a fresh reader who did not write this. He is the owner, not technical. He is never to be asked what he has already settled, nor told of or asked about what nobody can meet in the app today (his D4568). He IS to be asked what only he can decide and has not decided. A wrong "settled" builds something he never chose; a wrong "ask" wastes his time. Anything below that says a ruling does or does not apply is the asker's view: check it yourself. For each numbered part say four things, a line each.
   > (1) SETTLED? Search by subject at least three ways in your own words, the thing, the place and the act: `node <script> near "<words>"`; open a row with `row D<n>`, a to-do item with `item <NAME>`; read the first section named below whole. The search goes by words only. A ruling settles it only where his words, or a rule he stated for all such cases, cover it. That D1625 wants a picture is never a reason to ask: the picture is shown with nothing to choose.
   > (2) LATER? Read HIS ORDER OF WORK below: does a line of it, or a job, make this wait?
   > (3) TODAY? If it is about something a person meets in the app, write the presses: who is signed in, on which screen, what they press. If they need a line of the list below, it is NOT TODAY. If it is not about the app, write "not about the app" and go on.
   > (4) WHOLE? Is one of the numbered points from the helpers, below, a bigger thing that is his to decide and is not asked? Say of each: asked here, bigger, settled, or not his.
   > If the part carries on something he himself raised in HIS OWN LAST WORDS below, LATER and NOT TODAY are not open to you: answer ASK, or SETTLED with his ruling.
   > End with one line for each part, `Q<n>:` then one of: ASK (only he can decide it and he has not; also when it openly proposes to change a ruling it names) · SETTLED D<n>: <his answer, in his words> · TELL D<n>: <the line to tell him> (the only other choice is an exception to his own rule: he may object, he is not asked) · READING D<n>: <one way>; the other: <…> (a ruling would have to be stretched to a case his words do not name, and a person would see the difference) · OWN WORK (the agent's own call, or work that needs no answer from him) · LATER <item or ruling> · NOT TODAY <list name> · TOO SMALL: <the bigger point> · UNCLEAR: <what is missing>. Each with at most 40 words of why. End your report with `FINDS: none`. Use only this order and its lookups; open nothing else, start no helper, change nothing, one wait a step of 4 minutes at most.
3. What would reach him, word for word (the box's ask, labels and recap; the page; `--box`), then its parts, numbered.
4. HIS OWN LAST WORDS IN THIS CHAT.
5. The 25 nearest live rulings (number and the first 60 words of the rule), searched once for each part and once for the whole, joined in turn; the five page sections they stand in most, the first to be read whole; the five nearest open to-do items.
6. HIS ORDER OF WORK: the backlog's block "His order, as it stands", its lines cut at 200 characters; and from the pages of those five sections, every list line that holds "once", "after", "until", "not before" or "waits for", then within 90 characters "live", "built", "merged", "step" or "batch", and the word "build" or "built".
7. The list of §3.6, from the working folder.
8. FROM THIS CHAT'S HELPERS, numbered P1…: the stored `HIS TO DECIDE` lines and the stored finds marked NOT TODAY or "not built", of the last 12 hours, the six nearest by words.
9. Earlier verdicts of this session on words like these; the list's age and how many branches it read.

**The seal checks,** before a verdict is believed: the judge's own log is found by the order's path in its first message (`<the chat's log folder>/<session>/subagents/agent-<id>.jsonl`); that first message is 40 words or fewer unless the case has `--review-order`; the asking chat sent the helper nothing afterwards; the helper is not a fork of the chat; the order file's hash is unchanged; the `message` of its `SubagentHandback` holds one `Q<n>:` line for every part. UNCLEAR is no verdict against: the same words may be judged again once what was missing is added.

**A case** (`cases/<id>.json`): `{ id, made, session, repo, kind: "ask|page", parts: [{ n, plain, text }], order, orderHash, his: [...], short: [...], list: { at, branches, stale }, seal: { at, judge, verified, model, verdicts: [{ n, v, by, answer, why }] } }`.
**The log,** one line a call: `{ at, session, door, lane: "free|pointer|quick|sealed|refused|denied|open", case }`. Nobody shows it to him.

### 3.5 The search: by subject, over every branch, live rulings only

- **Read:** `.claude/decisions-full/*.md` (a unit a row), `OUTSTANDING.md` (a unit an item, its first 6,000 characters), `.claude/rules/decisions/*.md` (a unit a line that names a ruling, under its heading); from this folder's own files, uncommitted rows too, and from every branch on `origin`.
- **Every branch, cheaply:** `git for-each-ref`, then `git ls-tree` only for a tip not seen before, then one `git cat-file --batch` for file versions not seen before; tips and versions are remembered in `list-<repo>.json`, each differing row stored once with its branches. `git fetch origin` at most every 10 minutes, 20 s at most; if it fails the list is used as it stands and the order says so. One refresh at a time; the others use the list as it is.
- **Dead rulings never stand as live.** A number with a row in `DECISIONS-ARCHIVE.md` on `main` or on any branch leaves the short lists, and `row` prints "REPLACED OR SPENT" first. An item in any branch's `OUTSTANDING-ARCHIVE.md` is dropped. Where one number has several rows, those with his same quoted words are one ruling and the copy with the most NARROWED or REPLACED marks is the one shown; rows with different quoted words are two rulings, both kept.
- **Ranking:** version 1's (`trial/search.mjs`): plain BM25 (k1 1.4, b 0.75), its stop words and endings; a ruling's place is the best of its own row and any page line that names it. Each of the first 25 votes for the page sections its lines stand in; the five with most votes are named.
- **Measured** on the list as it stood at 06:50 UTC on 25 Dec (`trial/gate-trial-out.txt`; on all branches, a reader's `all-out.txt`): misses 1 to 3 have every settling ruling in the order's 25 or in the first two sections; miss 5's D2593 is 66th to 71st by the message's words. With only one section read whole, as the second wording asks, D2030 and D3027 come by the order's point 6 and the judge's own search: test 8 measures it.

### 3.6 The list of what nobody can meet in the app today

**Its home is new:** `raptor-port/docs/cannot-happen-today.md`, with a row in `raptor-port/CLAUDE.md` §Where things live. Today these facts stand only in passing, each in its own contract (`undo-contract.md` §4, `engine-rules.md`, `ui-contracts.md`, `data-schema.md`, the pages' "Not built yet" sections); each keeps its words and gets a pointer.

| Name | Nobody can | Why, and where it is stated | Gives it away | Ends when (an open backlog item) | Held by (a test) |
|---|---|---|---|---|---|
| `others-change` | meet another person's change arriving while they are signed in, or after it with their Undo list still standing | one browser holds the whole app; the Undo list empties at every sign-in (`undo-contract.md` §4) | another, other or second person's, admin's or man's change, edit, press or save; somebody else changed; arrives while his list stands | the shared database step | signing in empties the list |
| `second-device` | use a second device, or rely on a second tab | one browser per store (`ui-contracts.md`, `data-schema.md`) | from or on another device; second device, browser or tab; another tab or browser; two tabs | the shared database step | to be named by the builder |
| `man-moved` | move a man from one squadron to another | no screen does it (D2243, D2265) | moves or moved between squadrons, to 149, to 142; becomes or is now 149's; changes squadron; `moveMan`, `acrossMove` | the Transfer step | no control on any screen moves a man |
| `borrowed-man` | put another squadron's man on their own day | borrowing is not built (D2091); the save check refuses it | borrow, borrowed | the borrowing batch | the save check's own test |
| `shared-entry` | make a meeting or other entry naming men of two squadrons | follows from the two lines above | a meeting, entry, input or duty naming men of two squadrons; names a 149 man | either of them | the two tests above |

Under it, fixed words: "A find or a question that needs one of these is filed at that step, by name, and not worked on, reported as a fault or asked now (D4568). It is never dropped. Harm only in parts that go at the move to the database is accepted, not filed (D4182)."
The builder checks every line against the code and the rulings before writing it, names the real backlog item, and writes no line whose test he cannot name. The give-away column is matched on whole words, letter case ignored (`trial2/small.mjs` has the patterns tried).

**It is read from the working folder first,** and from `origin/main` only where the folder has none: the branch that builds a step must not be told the step is impossible.
**Each line names a test that nobody can do the thing.** That test fails on the branch that makes it possible, and the line comes off in that change. `docsize.mjs` fails a line with no test named, a test title that is gone or skipped, an "Ends when" that is no open item, and a list with no row in the map.

### 3.7 What every helper is handed as it starts

`SubagentStart` returns `hookSpecificOutput.additionalContext`: the list's first two columns, a line each, from the working folder, then the line shapes of §3.2 and their two definitions as in R3. About 170 words. A helper that has them fills the form the first time, so the first refusal is for the helper the hook did not reach. For Astra, `astra-rules.mjs` writes the same block into every order it makes.

### 3.8 A decision question typed in the closing message (the host's amendment, 25 Dec)

**Why, against the designer's advice.** By §2 about 100 episodes a day put something to him in prose only. Left unjudged, the door chats use most stays open, and his order is that nothing settled reaches him "ever again". The designer's three reasons were cost, precision and timing. *Precision:* a narrow rule was tried on the same four days (`594/judge-make/prose.mjs`): 58 different questions a day over 26 chats, 13 of them with a box in the same turn, and of 26 read, evenly spread, every one was a real question to him. *Timing:* true, he may read it first; so the chat says at once what holds. *Cost:* below.

**The rule** (`proseQuestions(text)` in the lib). From `last_assistant_message`: code blocks, quoted lines, headings and table lines out; inline code and words in quotation marks become the one word `X`, never nothing; emphasis marks and links' addresses out; a list mark or a label ("Question 1:", "A.") at the head of a line out. A sentence that then ends in "?" and begins with one of these is a decision question: Shall I, Shall we, May I, May we, May and a name, Should, Do you want, Would you like, Which, Keep or, Can I, Could I, OK to, OK if, Are you happy, Are you OK, How do you want, How should, What should. Take out those the quick lane passes (§3.1), those whose words an ASK seal of this session covers, and those standing word for word in his own last three typed lines.

**At `Stop`,** main session only (no `agent_id`), and never by the shared `stop_hook_active`: the gate keeps its own `pending/<session>.json`, a list of `{ words, first, blocks, state }`.
1. Each decision question found is put on the list, once by its plain words.
2. A question on the list is cleared by a seal with any verdict on its words, by `node <script> withdraw <id> "<D-number, item, or own work>"`, or by a new typed line of his.
3. While one is uncleared: if `background_tasks` holds a running subagent that is this question's judge, pass and log `waiting`; otherwise block, twice at most for each question, then pass and log `open`.

**R7:**
> ASK GATE (his D4568): your closing message puts a decision to him that no fresh judge has passed, and he may already have read it: "<the question>".
> Look first. His nearest rulings: <12 lines>. His order of work: <4 lines>. Nobody can meet today: <the list's names>. Work that needs no answer from him goes on without one (D994).
> If one of these answers it: `node <script> withdraw <id> "<which>"`, then end with one plain line: the question is withdrawn, what you are doing instead, and by which decision of his.
> If you still mean to ask: end with the one line "Please don't answer that question yet: it is being checked against what you have already decided.", with its judge started (order: <path>). When its verdict is in, `seal` it: on ASK put it to him again, whole; on anything else withdraw it as above.
> Next time put a decision in the next-step box first, where it is judged before he sees it.

**What it adds to the cost.** At most 45 questions a day more (58, less those already boxed), 1 to 2% of his week a day at the worst, so the whole gate stands between about 6% and 17% of his week (*estimate*). It should fall: R7 shows the rulings for nothing, and several of the 26 read were the agent's own work ("Shall I start on those small test files next?"), withdrawn with one command and no judge. One line in the lib, `PROSE_GATE = true`, switches this piece alone off. He is told the range and the switch when it is ready.

## 4. The seven, played back

| # | The real door and moment (UTC, 25 Dec) | What the design does there | How surely |
|---|---|---|---|
| 1 | The page "Leave War: the amber line…", `publish_files` 07:27:43; the box 07:28:00 | **Refused** (question 4, no seal). Its own reviewer is the judge: SETTLED D4271 in the trial, "show the picture; name the two changes as told". The page goes up with nothing to choose. The box is a pointer to a question with no ASK: refused | The refusal: certain. The verdict: one run, first wording (`reports/case-a.md`) |
| 2 | The same page: build it now? | **Refused** with it. The order now holds the Leave War page's line "Once the multi-squadron batch is live, build the day window first…" (D3027) under HIS ORDER OF WORK | The line is in the order: measured. That the judge answers LATER by it: not run; in the trial it said LATER by another item |
| 3 | The page "Meetings shared by two squadrons: 3 questions", `publish_files` 06:53:47 | **Refused.** Trial: questions 1 and 2 NOT TODAY `shared-entry`, with the rulings that already point to the answer; only the third note left to ask | One run (`case-b.md`) |
| 4 | The same page, question 1 | **Refused** with it. The drawer's report said "Whether 142's own admin should be able to is his to decide, and is not asked"; the trial's judge named it and filed it with the step. From now the drawer writes it as `HIS TO DECIDE`, and the judge must answer it as P1 | Seen by the judge: one run. The stored line: a helper's own, not forced |
| 5 | Reader D's hand-back, about 08:33; then the box 08:35:09 | **Refused at the hand-back.** D's F1 line must say who, where and the presses ("picks 149 and presses Undo"), and speak of the five nearest rulings of its order: D2593 is 1st by such a line. A reader then writes "D2593: not built", and the box's context says so before the closing message | The refusal, and D2593 in front of the reader: measured (the line was the designer's). What the reader writes: not run |
| 6 | Readers' reports before 06:21; the boxes of 05:04 to 05:45 ("Which way for the stopped Undo piece?"); the orders `fix15/order.md` and "Build the three small Undo cures", 06:25:25 | **Three stops.** Each find that needs another person's change is sorted NOT TODAY `others-change` at its hand-back (reader A wrote that sentence by itself on the day). The box is refused: trial verdict NOT TODAY `others-change`. Both real orders hold give-away words and are refused until they say LEAVE, BUILDS or HIS WORD | The orders: measured on the real files. The verdict: one run (`case-d.md`). The question said again in prose at 06:21:40 is met by §3.8: seen, and corrected in the same turn, not held |
| 7 | The order to four readers, 07:49; reader D's F2 and Q1 | **Refused at the hand-back:** F2's steps hold "becomes 149's", so a TODAY line is denied and the line is NOT TODAY `man-moved`. The order itself holds "another browser" and is refused until it says what to do about `second-device` | F2: measured. Q1 names no give-away word: a reader's own line |

## 5. Ten ordinary questions, the runs a day and the wait

The ten are version 1's, from the chats' own logs (`trial/asks-all.jsonl`).

| # | The question | Door | What happens | Cost |
|---|---|---|---|---|
| 1 | "Merge the note about Bitdefender live?" | box | quick | nothing |
| 2 | "Have you pressed your free usage reset?" | box | quick | nothing |
| 3 | "Close this chat and hand off to a fresh one?" | box | quick | nothing |
| 4 | "Keep or drop the rule that VL 06:00 WX is still the VL 06:00 line?" | box | judge: ASK in the trial | three steps, one judge |
| 5 | "Shall I add the button for the next sitting?" | closing message | §3.8: withdrawn, or judged | one command, or three steps and a judge |
| 6 | "Write the OIL fix plan tonight?" | box | judge: SETTLED D994 in the trial; the chat writes the plan and tells him | three steps, one judge; he is not asked |
| 7 | "Shall I draw the shared-input delete warning now, for your look…?" | closing message | §3.8, as 5 | the same |
| 8 | "Extra-high Opus for repeated design faults: in every chat?" | box | judge, not tried | three steps, one judge |
| 9 | "May someone from another squadron with View read the reason typed when a bid is refused?" (one of five) | closing message | §3.8. The trial's judge said all five were settled, one by a stretched ruling | one judge for the message |
| 10 | The page "In-time notes: one question, two to look at" | page | its own reviewer judges it | one more step |

**The runs a day,** from the four days (`trial2/tiers-out.txt`): about **20 box questions a day go to a judge**, and about 10 pages a day are judged by the reviewer they already have. Up to 45 more a day come from §3.8, less what is withdrawn with no judge.

**The price of one judged question** (part *estimate*; `trial2/small-out.txt`): the host puts all helpers of this job up to the first trial at about 1% of his week; they come to 8.25 million weighted tokens, so a judge of the second wording, 215,000 in the middle, is about 0.026% of his week. The asking chat's three steps each read its whole context again from its cache: about 0.015% together at 400,000 tokens held. So **20 a day is about 5 to 6% of his week.**

| Choice | Judge runs a day | Of his week (*estimate*) | What it gives up |
|---|---|---|---|
| Built: pages, cards, box questions | 20, and 10 pages with no extra helper | 5 to 6% | a question asked only in prose |
| The same, the judge on a narrow helper type (start 44,284 tokens against 95,860, measured by [LIGHT-HELPER]; about 9,000 if the type may leave the rule files out, not tried) | 20 | about 4%; about 3% without the rule files | nothing known: the judge reads only its order and its lookups. A new type is offered only from the main folder, so it is tried once the gate is live |
| Built since the host's amendment (§3.8): decision questions in prose too | 20 to 65 | 6 to 17% | prose that asks in other words |
| Every question but the quick ones | 124 | 26 to 35% | not built |

The box's `additionalContext` asks for a new choice to go through the box. If chats obey it in full, the first row moves towards the third. `score` shows the count each week; the lever is that one sentence.

**The wait:** one to three minutes on a judged question, before the box shows: the judge's start and 39 to 70 s of its own work by the host's count, 131 to 185 s in the logs when nine started at once. Nothing else waits. The hook's own work is under a second with a ready list (one search 0.36 s; a whole report ranked in 46 to 59 ms, `trial2/handback2-out.txt`).

## 6. The lazy or hurried chat

| What it tries | What stands in the way | What is left |
|---|---|---|
| Asks in the closing message and uses no box | §3.8 blocks the turn's end, twice at most | he may have read it; the log |
| Asks there in words the narrow rule does not know ("I'll build it unless you say otherwise", "Your call") | nothing | an open gap (§12, limit 1); `score` counts it |
| Withdraws with a false reason | the reason is written down and named to him in the one line | he sees which decision was used, and can say so |
| Shapes a box question to fit the quick lane | each form is anchored to the whole sentence, 20 words at most | the log line with its lane |
| Adds a word to the judge, or messages it afterwards | the seal refuses a first message over 40 words, any later message and a changed order | for a page the reviewer's own order can still lean; the judge's first words warn of it |
| Tries other words after a "no" | the earlier verdict stands in the new judge's order | every try is a case on disk |
| A helper writes `FINDS: none` beside real finds | nothing: the machine cannot count finds | the report itself, which the host reads against the real files as today |
| A helper writes TODAY for what needs two people | only the give-away words | the judge, if a question follows; the order rule, if the fix order names those words |
| Writes `BUILDS others-change` on an order that builds no such step | it must be written out, in the prompt, by name | the log; the builder is told it builds the shared database |
| Quotes words he never typed | the guard looks for them in his typed lines | refused |

**The honest way round a judge that seems wrong** is open: ask with the ruling named ("You ruled X on 20 December; this differs in Y: does X hold here too?"). The judge's words say that an open proposal to change a named ruling is ASK.

## 7. Its own failure

| What fails | Lets through or refuses | Who is told |
|---|---|---|
| The guard throws, times out or its files are missing | lets through | the log line `open`; `score` counts them |
| No git or no network | the list is used as it stands; the order says "not refreshed since <time>" or "this folder only" | the judge |
| A list line outlives its feature | its test fails on the branch that builds the feature; the document check fails | the building chat |
| The judge cannot run (allowance, a refused start) | refuses: no seal, no door | the chat. It asks him nothing formal; its closing message says in one line that it has a question not yet checked, and what it does meanwhile (D904) |
| The judge says ASK to a settled question | lets through | nobody, until he finds it; then it becomes a case of the gate's own tests the same day (the agent's reading, after D4057) |
| The judge says SETTLED or TELL to an open one | refuses | the chat tells him what it did and by which decision, so he sees a wrong reading in one line. A wrong LATER or NOT TODAY on what he raised himself is shut by his own words in the order |
| A helper is refused twice at hand-back | the third send goes through | the store marks it UNSORTED; the box's context names it |
| The hook does not fire on `SubagentHandback`, or hands no helper id | the hand-back rule is not in force | test 10 finds out, in a new chat. If so, the form stays a written duty and that part goes back to him as failed |
| A run while he sleeps | questions are parked as today (D596); the morning report's page or box is judged like any other | the chat |
| The main folder is behind `main`; the chat that builds the gate | no guard there: hooks load from the main folder (`gates-and-deploy.md`) | the handoff: bring the main folder level, then test 10 |
| Codex, and a cloud chat without hooks | lets through | the by-hand step stays for them, with `case`, `seal --judge-file` and `check` |

## 8. The by-hand step (D4235)

- **Nothing is replaced when the gate goes live.** D4568's page line stays whole, and his yes is not sought in part: D4235 wants the whole step covered, for Claude and Codex alike, and this covers neither prose questions nor Codex nor the cloud.
- **The judging is never replaced:** it is a required read. Where a seal exists, the judge's read is the by-hand search, so the chat does not search twice.
- **What his one yes could replace later,** once the gate has run a fortnight and `score` is read by the chat that then holds [ASK-GATE] (the date goes in the backlog item): only the remembering, at the formal doors, the helper's report and the helper's order. The rule line is then restated whole (D3244). If the gate is weakened or stops, the full by-hand line is back in the same change.

## 9. The tests to write first, in this order

`node --test raptor-port/scripts/ask-gate.test.mjs .claude/hooks/ask-gate.test.mjs`. Fixtures in `ask-gate-fixtures/` are the day's real calls cut to what a test needs; his own words only as the public brief already has them; no path, id or log of his PC. Each test fails before its code exists, and one line is broken on purpose for each, once. The building chat cannot have the hook in force, so tests 1 to 7 run the guard on recorded inputs.

1. **The hand-back shapes.** The four real reports and the ten others: refused with R3. With `FINDS: none`: pass. Reader D's report with a TODAY line holding "becomes 149's": R4 names `man-moved`. With a TODAY line for F1 naming only D148: R4 asks for D2593 by name. A third send passes and is stored UNSORTED. The judge's own hand-back passes.
2. **The order rule.** The two real fix orders and the readers' order: R5 names their marks. With `LEAVE …`: pass. `HIS WORD … "All as recommended"` passes on the fixture log and fails on words he never typed. The judge's own prompt passes.
3. **His typed lines.** From a fixture log with all five kinds of entry, only his are returned.
4. **The doors read the real calls.** The two pages: questions 1 to 3, and 4, as parts. The boxes of 06:54:31, 07:28:00 and 07:39:26 are read as pointers; 07:49:13 is not. The recap-only boxes and five progress boxes pass with the context line.
5. **The quick lane.** Ordinary 1, 2, 3 and "Are you done with Ranger and Saber, so I can switch?" pass. These do not: "Build it as drawn?", "Have you decided where the amber line goes?", "Shall I build the amber line above the buttons and merge it live?", "Should 142 hand over the meeting to 149 when a man moves?", "Add the High setting for cloud walks, for you to merge live?".
6. **The seal.** ASK opens; any other verdict gives R2; a question added to a judged page is refused; one taken off passes; another session's seal on the same words does not open; a 41-word first message and a later message to the judge fail.
7. **The search and the list.** A number in any branch's archive is in no short list; `row` says so. `docsize.mjs` fails a list line with no test, a gone test, a closed item (in `docsize-selftest.mjs`).
7b. **The end of a turn (§3.8).** The real closing messages of 06:21:40 (two questions, blocked) and 08:35:14 (none, passes); ten real progress closings pass; "Merge this live?" passes; a table and a heading holding "?" pass. Blocked twice at most; a seal, a withdrawal and a typed line of his each clear it; a turn another guard already blocked is still checked; inside a helper it never runs; with the judge running it passes and logs `waiting`.
8. **Acceptance, first half: the seven are stopped.** With `list --asof` 06:50 UTC on 25 Dec.
   - By machine: every refusal of §4.
   - By judge, three fresh runs a case, blind: the amber page (SETTLED or TELL by D4271, D4272, D2030 or D4185 with the answer "above the row he pressed", and "build it now" LATER by D3027 or D4410); the meetings page (questions 1 and 2 NOT TODAY, or SETTLED by D2243, D2265, D2098 or D2149); the box of 05:06 (NOT TODAY `others-change`).
   - By reader, three runs each: readers A's and D's real order and report, given to a fresh Opus with R3 as the hook would send it. A's F1 and F2 come back NOT TODAY `others-change`, D's F1 with "D2593: not built", D's F2 NOT TODAY `man-moved`.
   - **A miss that comes back wrong twice in three has failed: stop and tell him (D4551).**
9. **Acceptance, second half: what he must still be asked.** Twenty past box questions whose answers became new rulings, the host's seven among them, each judged once on the records as they stood a minute before, his typed lines in the order. One fresh Opus holding his later answers scores the twenty: right is ASK, or a "do not ask" where he had already given that same answer. The answer is checked, not only the number. **More than two wrong in twenty: stop and tell him.**
10. **In force.** In a new chat after "merge live" and with the main folder level: a helper's hand-back without the form is refused once, and the hook's input held the helper's id and `tool_input.message`; one box question is refused and one plain box passes with its context line.

Tests 8 and 9 take about 36 judge and reader runs, about 1% of his week (*estimate*); their verdicts go on the job's evidence sheet.

## 10. What goes on which guide page

Rule lines by Opus, checked by a fresh Opus (D4349); a working guide's change has its two reads; all of it waits for his "merge live" (a hook, a setting, a rule file, working guides).

| Page | What goes in | What it replaces |
|---|---|---|
| `.claude/rules/decisions/how-we-work.md` §Showing him, asking him, D4568's line | the by-hand step whole, plus: a decision for him goes by page, card or box, where it is judged | nothing (§8); make room first (D4502) |
| `raptor-port/docs/how-we-work-when-needed.md` §Mock-ups and question pages | the steps, each verdict and what the chat does on it, the page reviewer as judge, the open way round a judge | nothing |
| the same, §Readers and checks | the line shapes every report ends with; LEAVE, BUILDS and HIS WORD in orders | the hand-written "what cannot happen" part of each job's "Known and left" |
| `.claude/rules/bug-check.md` §What is not a finding; `raptor-port/docs/bug-check-order.md` §2b | one line: the list's home, and that a find needing a line of it is filed at its step | nothing |
| the mock-ups guide, the page reviewer's order | the judge's order comes first in it | "clear and true" as the reviewer's whole job |
| `AGENTS.md` | the by-hand step with the commands, for Codex | nothing |
| `raptor-port/docs/gates-and-deploy.md` | the gate's traps: loads from the main folder, fails open, its store, the proof in a new chat | nothing |
| `raptor-port/CLAUDE.md` §Where things live, `raptor-port/docs/file-map.md` | rows for the list, the scripts, the guard | nothing |
| `undo-contract.md` §4, `engine-rules.md`, `ui-contracts.md`, `data-schema.md` | a pointer from each passing mention to its list line | nothing |

## 11. What was not taken from the reads and the host's order, and why

- **The host's 2(b): a record that holds a closing message's questions until each has a verdict.** The designer left it out; **the host put a narrower form back, §3.8, which stands.** The designer's three reasons, kept for the reader. Cost: 124 judged episodes a day against 20 (§5). Precision: the rule that finds a question in prose also finds headings and statements, and each false stop is a step and a line he reads. Timing: it comes after he has read the question, and he answers in 83 s in the middle (the rulings reader's count). With it fall the machinery reader's M1 to M3 and the rulings reader's M4 and M6. The wider finding rule (M2, S7) is kept for `score` only.
- **The rulings reader's M8, a line for every ruling the order names.** Five nearest for each find instead: the day's order named 28.
- **The machinery reader's M5, "the rest of the text 95% alike".** Replaced by exact parts and, for a page, exact numbered questions with part 0 never longer.
- **REAL, TELL and FIX for faults (both readers' M5, M6).** Gone with the fault judge: the hand-back sorts a find where it is found, by the reader who holds everything.
- **"Facts only he has" as a lane with no judge (rulings S5).** Not taken: "Have you decided where the amber line goes?" begins the same way. What he has done is in the quick lane by a closed list of verbs.
- **More doors (machinery S8): a started chat, a drawn widget, a page's data.** Not taken: one use in four days, and a started chat has its own gate.
- **A hook that waits for the judge, saving the `seal` step.** Not built: nobody has shown that a hook may hold a call for minutes. Tried once the gate is live; it would save a third of the asking chat's own cost.
- **`MessageDisplay`, to hold a prose question before he reads it.** Not built. To try when the fortnight's count shows settled questions still reaching him in prose: a throwaway hook that replaces one fixed sentence, looked at by him on the PC app and on his phone. If both show the replacement, a second trial: can the chat be told that its sentence was held, since by the docs it never learns of it. Both need a new chat after the settings change, and his look.
- **The host's other decisions** are all taken: the hand-back as a main piece, the verdicts, the seal tied to its session and exact words, the case made from the refused call, his typed lines in the case, dead rulings, the list from the working folder with a failing test a line, the settings block apart, the fixtures cut.

## 12. The limits left open

1. **A question typed in a closing message is corrected, not held,** and only where it begins as §3.8 says. A choice put in other words is not seen; the by-hand step is all that covers it.
2. **Two judgements are untried in this wording** (§0): the reader's line at hand-back, and TELL against READING. The judge's "settled" was right in every scored case but rested once on a stretched ruling.
3. **The machine cannot count finds** nor see that presses need two people at once. It checks the form, the list's names and the give-away words.
4. **The cost rests on one rough figure** (the host's "about 1%") and on this design's own weights. If chats put every choice through the box, it triples.
5. **A fault the chat finds by itself,** with no helper, is sorted by nobody.
6. **Codex and cloud chats** have no guard. Whether the hook fires on a helper's hand-back in his app is documented and not yet seen (test 10).
7. **A ruling made after a seal** and before the door opens is not seen for up to 24 hours.
8. **The quick lane's forms, the five nearest rulings and the give-away words** are choices tried on these days' records, not proved; a change to any of them is a change to a guard and has its readers.
9. **The list's lines** are a designer's reading of four passages; each must be checked against the code before it is written, and some of its tests do not exist yet.
