# [ASK-GATE] The design of the checker (his D4568; a fresh Fable, high thinking, chat 594, 25 Dec 26)

For the brief `raptor-port/docs/superpowers/briefs/2026-12-25-ask-gate-brief.md`. Not built. Not yet read by its two
readers. Every number here comes from a run kept in `D:/raptor-work/594/design/trial/` (the file is named beside it).

## 0. Three things to know before the rest

1. **A checker of this kind can work, but only in part, and the part is named here.** A machine can make sure that the
   check was made, by somebody other than the chat that wants to ask, before the door opens. It cannot make the judgement.
   The judgement is a fresh reader's. Nothing in this design is a machine deciding that a ruling settles a question.
2. **The judge was not tried.** This design job may start no helper and the command-line Claude is signed out. So whether
   a fresh judge returns the right verdict on the seven is not measured. The build measures it first (§10, test 9). If it
   fails there, stop and tell him (D4551).
3. **Plain text cannot be held back.** No hook can stop a closing message before he sees it. A question asked there is
   corrected in the same turn, not prevented. In four days 337 of the 422 turns that asked him something asked it that way.

## 1. The design in plain words

Today a chat that wants to ask the owner something is told to look up his earlier decisions first. On 25 December that
was written down, loaded in every chat, and not done. Where it was done, the chat read the decision too narrowly and asked
anyway. So the new thing is not another rule for the asking chat.

**The asking chat no longer decides whether a question may go to him.** A second, fresh reader does, and the doors to
him stay shut until it has.

- **The doors.** He is reached through the next-step box, the question cards, a published page, a phone notice, a file
  sent to him, and the plain closing message. A small guard stands at each of the first five. If what is going through
  holds a question for him, or the box tells him of a newly found fault, the guard looks for a fresh reader's "ask" on
  those very words. Without it the guard refuses, and tells the chat the three steps to get one.
- **The judge.** A script makes the judge's order by itself: the exact words that would reach him, his nearest decisions
  from every branch of the project, the list below, and what the chat's own helpers reported on the matter. The asking
  chat adds nothing to it. The judge has one job: find the reason not to ask. It answers "ask", "settled, by this
  decision", "belongs to this later job", "cannot be met in the app today", "the real question is bigger", or "unclear".
  Only "ask" opens the door. For a questions page the judge is the fresh reader who already reviews every page, so a page
  costs no extra helper.
- **The list.** One short list says what nobody can meet in the app today: another person's change arriving while you
  work, a man moved between squadrons, a borrowed man, a second device. Every helper is handed it as it starts, without
  anyone having to remember. A helper asked to fix a fault that has no judge's "real today" hands the job back.
- **What costs nothing.** A box with no question, a progress report, "Merge live?", "Hand off?", "Have you pressed the
  reset?" pass with nothing done. In four days of real records that was 3,229 of 3,734 boxes and closing messages.
- **What it costs.** Any other question waits about two minutes for its judge, some 106 times a day over all chats.
- **He sees none of it.** Refusals go to the chat. No record, mark or extra line is added to what he reads, except one
  line when a question in a closing message was checked after he could already see it.

## 2. What the trials showed, and what the design takes from each

| Trial (file) | Result | What follows |
|---|---|---|
| The list of rulings over every branch (`index-out.txt`, `index-30d-out.txt`, `index-all-out.txt`, `eight-out.txt`) | Newest 60 branches: 4.4 s, 2,735 ruling rows, 461 backlog items, 1,532 page lines. Branches of the last 30 days (311): 17.3 s. All 925: 50.2 s. Of the eight off-`main` rulings, seven stand on 20 of the newest 60 branches and D4566 on one; none is in a fresh folder cut from `main`. 518 ruling numbers stand on no `main`. 42 numbers have rows that differ between branches | Search every branch, cached by branch tip. Key a row by number and text, never number alone |
| Search by the door's own words (`play-out.txt`) | The settling ruling's place: miss 1: 22nd to 24th, D2030 40th. Miss 2: D4410 9th, D3027 789th, its backlog items 2nd and 3rd. Miss 3: D2243 5th, D2149 10th, D2265 14th, D2098 48th or worse. Miss 5: D2593 71st | A word search is a help, never the catch. A short list of 12 would have held the ruling for two misses of four |
| Short statements of the subject (`short-out.txt`) | His own words that afternoon find them 69th, 66th, 29th, 252nd. A plain line in the app's terms, written by this designer who knew the answer, finds each 1st to 7th | The judge must search by subject in its own words. That is a reader's skill, and the proof here is weak: the lines were mine |
| Whole page sections named by the first 25 hits (`sections-out.txt`, `gate-trial-out.txt`) | Misses 1, 2 and 3: every settling ruling that has a page line is in the five sections named (70 to 101 KB). Miss 5: none | The order names the sections; the judge reads the first two whole |
| The helpers' own reports (`reports-out.txt`) | 34 reports of that session, ranked in 0.9 s by question 1's words: the page drawer's report came first, and its one flagged line is "Whether 142's own admin should be able to is his to decide, and is not asked." | Miss 4's point can be put in front of the judge by a script |
| What goes to him (`asks-out.txt`, `detect-out.txt`, `lanes-out.txt`) | Four days, 118 chat logs: 455 boxes (112 with a question), 3,279 closing messages (437 with a question left open to him), 42 pages, 134 notices, 55 files, 1 question card. By the lanes below: 3,229 pass with nothing done, 44 by the quick lane, 422 turns need a judge: 106 a day over 25 chats | Closing messages are the main door for questions, and the one door no hook can hold |
| Messages that name a fault (`fault-words-out.txt`) | 840 of 3,279 closing messages, 210 a day. Box recaps telling of a newly found fault: 24 in four days | Fault reports in closing messages cannot be gated. The box's recap can |
| A small fresh checker's time (`judge-time-out.txt`) | 63 in six days, orders of about 230 words: quickest 21 s, a quarter under 80 s, middle 134 s, three quarters under 194 s, slowest 550 s | The judge's likely time. Not the judge itself |
| The readers' own finds (`finds-out.txt`) | By reader D's own words for the fault behind miss 5, D2593 comes 13th. Reader A's report already said its two finds "need another person's change to arrive while his list stands" | A reader told to search for each find would not have had D2593 in a first five. The fact behind miss 6 was in a helper's report, as with miss 4 |

## 3. The pieces

Each piece names the miss it stops. Nothing here changes `raptor-port/src`; piece 6 does, and is a second step.

| # | Piece | Files | Stops |
|---|---|---|---|
| 1 | The door guard | `.claude/hooks/ask-gate.mjs` (one file, three events), `.claude/hooks/ask-gate.test.mjs`, one block in `.claude/settings.json` | 1, 2, 3, 4 at the page; 5 at the box; 6 at its question (after the fact) |
| 2 | The case, the judge's order and the seal | `raptor-port/scripts/ask-gate.mjs` (the commands), `raptor-port/scripts/ask-gate-lib.mjs` (the rules, no side effects), `raptor-port/scripts/ask-gate.test.mjs`, `raptor-port/scripts/ask-gate-fixtures/` | 1 to 6: it is what the guard asks for |
| 3 | The search over every branch | inside piece 2 (`list`, `near`, `row`, `section`) | 1, 2, 3 (five of his eight rulings were on no `main`) |
| 4 | The list of what nobody can meet today | `raptor-port/docs/cannot-happen-today.md`, checked by `raptor-port/scripts/docsize.mjs` | 6, 7 |
| 5 | The words every helper is handed at its start | the guard's `SubagentStart` part; for Astra, `raptor-port/scripts/astra-rules.mjs` adds the same block | 6, 7 |
| 6 | The test kits mark what no screen can do (second step, on the guard's branch) | `raptor-port/src/test-support/not-today.ts` and the kits | 6, 7, by machine |

### 3.1 The door guard

One Node file, dependency-free, reading the hook's JSON on its input like the other guards. It imports the rules from
`ask-gate-lib.mjs` by a path worked out from its own place (`new URL('../../raptor-port/scripts/ask-gate-lib.mjs',
import.meta.url)`), so guard and rules always come from the same folder: the main one
(`raptor-port/docs/gates-and-deploy.md`, "A worktree chat loads its settings, hooks and skills from the MAIN checkout").
Every refusal names the script by that same full path, so a chat on an old branch can still run it. **Any error, a
missing file or a timeout lets the call through** and writes one log line with `lane: "open"`. A refusal is always
`hookSpecificOutput.permissionDecision: "deny"` with the reason; never a top-level `systemMessage`, which goes to him.

**The block for `.claude/settings.json`** (three entries, one in each event's list; this chat may not be allowed to write
the file, so he or an allowed chat puts it in):

```json
"PreToolUse": [ {
  "matcher": "mcp__ccd_turn__wrap_up|AskUserQuestion|PushNotification|SendUserFile|mcp__claude-artifacts__(publish_files|publish_version|edit_version)|Agent|SendMessage",
  "hooks": [ { "type": "command", "shell": "bash", "async": false, "timeout": 10,
    "command": "if [ -f \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\" ] && command -v node >/dev/null 2>&1; then node \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\"; else exit 0; fi" } ] } ],
"Stop": [ { "hooks": [ { "type": "command", "shell": "bash", "async": false, "timeout": 10,
    "command": "if [ -f \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\" ] && command -v node >/dev/null 2>&1; then node \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\"; else exit 0; fi" } ] } ],
"SubagentStart": [ { "hooks": [ { "type": "command", "shell": "bash", "async": false, "timeout": 5,
    "command": "if [ -f \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\" ] && command -v node >/dev/null 2>&1; then node \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-gate.mjs\"; else exit 0; fi" } ] } ]
```

The docs do not say that `PreToolUse` fires for `SendMessage`; if it does not, nothing is lost but §3.1's order check for
messages to a running helper.

**What each door hands the rules** (the guard only gathers words; the rules below decide):

| Tool | The words taken | A question by its shape? |
|---|---|---|
| `mcp__ccd_turn__wrap_up` | `ask` and the `actions` labels; separately the `recap` | yes, when `ask` or `actions` is there |
| `AskUserQuestion` | each question and its choices | yes, always |
| `PushNotification` | `message` | no: only if the rules find a question in it |
| `publish_files` | the file served as `index.html`, read from its `path`, tags, scripts and styles taken out | no: a page (below) |
| `publish_version` | `content`, the same way | no: a page |
| `edit_version` | every `new_text`, joined | no: a page |
| `SendUserFile` | a `.html`, `.htm`, `.md` or `.txt` file up to 2 MB, read the same way; any other file passes | no: a page |
| `Agent`, `SendMessage` | the `prompt` or message, and up to three existing `.md` files it names by full path (200 KB each) | never: only its case lines are checked |
| `Stop` | `last_assistant_message`; his own last typed message, from the last 200 KB of `transcript_path`, if readable | no |

**The rules of passing and refusing** (`ask-gate-lib.mjs`, one function `judgeDoor(door, words, store, now)`):

1. **Find the parts that need a pass.**
   - *A question to him:* `questions(text, his)`, exactly the trial's rule (`trial/detect.mjs`): take out code, quoted
     blocks, words inside quotation marks and links; cut into paragraphs and list lines; a sentence ending in "?" with at
     least two words of substance is a question to him unless it is his own question said back (its words, made plain,
     stand inside his last message), or it is answered in place (a plain sentence follows it in the same paragraph that is
     not a choice, a recommendation or another question). A box with `ask` or `actions`, and a question card, need no
     finding: their words are the question.
   - *A page that asks:* its questions by the same rule, plus every sentence that begins "Decide", plus every sentence
     holding "recommend". A page with one of the words Decide, Recommended or Reply and no such part counts as one part,
     the whole page.
   - *A newly found fault told in the box:* in `recap` only, each sentence matching
     `/\b(found|finds?|new|another|more)\b[^.]{0,60}\bfaults?\b|\bfaults?\b[^.]{0,40}\b(found|came|comes back)\b/i`.
     "Fault" is the project's own plain word for it (840 of 3,279 closing messages use it).
   - No part: **pass, nothing logged but the count.** This is the box with no question and the plain progress report.
2. **The quick lane** (questions only; passed by the guard, no script, no judge). A question of at most 20 words passes
   when it is an ask for his word that no earlier ruling can have given:
   - merge: `/\bmerge\b[^?]{0,60}\blive\b|\bgo live\b/i`;
   - hand over: `/\bhand ?(off|over)\b|\bfresh chat\b|\b(close|archive) (this|the) chat\b/i`;
   - what he has done or is doing himself: it begins `Have you`, `Are you`, `Did you`, `Will you` or `Is your`, and its
     verb is one of pressed, added, closed, opened, signed, installed, linked, switched, updated, restarted, finished,
     done, seen, read, tried, at (the trial used the looser form without the verb list; the build measures this one).
   Every part must be quick for the door to pass by this lane. It is logged with its kind.
3. **Otherwise each part needs a seal.** A seal is a judged part of a case (§3.2), sealed less than 24 hours ago, with the
   verdict `ASK` (a question) or `TELL` (a fault), that holds at least 80% of this part's words of substance (words of
   three letters or more, made lower case). For a page every part must be so held, so a question taken off a page after
   the judge's "settled" passes, and a question added or reworded after the judge does not. The 80% is a choice, not a
   measure: no real pairs exist yet.
4. **An order to a helper:** every line `ASK-GATE case <id>` in the words taken must name a case whose seal has the
   verdict `FIX` or `RULED`. A case line that does not: refused. No case line: pass (piece 5 does that work).
5. **`Stop`:** when `stop_hook_active` is true, or the hook runs inside a helper (`agent_id` is there): pass. Otherwise
   the parts are the questions in the closing message, and, when a box of this session was refused and never passed, that
   box. Missing seal: `{"decision":"block","reason":…}`. It blocks once a turn; the second time it passes and logs
   `lane: "open"`.

**The refusals, word for word** (`<script>` is the full path of `ask-gate.mjs` beside the guard):

- At a door, a question:
  > ASK GATE (his D4568): this would put a question to him that no fresh judge has passed. Not sent.
  > The question: "…"
  > 1. Write the exact words that will reach him (box, page, notice, message) to a file, then
  >    `node <script> case --text-file <file>` (a page: `--page <file> --review-order <its reviewer's order>`).
  > 2. Start ONE fresh Opus helper on high thinking. Its whole prompt: "Your order is the file <the file step 1 names>.
  >    Read it whole and do it." Add nothing.
  > 3. `node <script> seal <case> --judge <that helper's id>`
  > Then send this again, unchanged. If the verdict is not ASK, do not ask: SETTLED, do what the ruling says and tell
  > him in one line what you did; LATER, add it to that job; NOT TODAY, file it at the step the list names; TOO SMALL, ask
  > the bigger point (a new case); UNCLEAR, say what is asked and how he meets it, and make the case again.
  > Write no closing message that asks this before the seal.
- At the box, a fault: the same, beginning "this would tell him of a newly found fault that no fresh judge has held
  against his rulings and against what a person can meet in the app today", with `case --fault --text-file <file>`, and
  ending "RULED: his rule already covers it, so tell him the app does not yet follow that rule here and that you are
  building the rule, never a patch."
- At `Stop`:
  > ASK GATE (his D4568): your closing message asks him something no fresh judge has passed, and he may already have
  > read it: "…". Do the three steps now [as above]. If the verdict is ASK, end with the one line "My question above
  > stands." Otherwise say in one plain line that the question is withdrawn and what you are doing instead. Next time
  > make the case before you write the message, and nothing is added.
- An order with a bad case line: "ASK GATE: this order names case <id>, whose verdict is <v>. A fault that is NOT TODAY
  or NOT A FINDING is filed at its step and not worked on (D4568, D4182). Not started."

### 3.2 The case, the judge's order and the seal

`node raptor-port/scripts/ask-gate.mjs <command>`; exit 0 done, 2 refused, 1 its own failure. Dependency-free.

| Command | Does |
|---|---|
| `case --text-file <f>` \| `--page <f>` `[--review-order <f>]` `[--also "<box or notice words>"]` `[--met "<the presses>"]` `[--fault]` | Finds the parts by the guard's own rules. All quick or none: says so and stops. Otherwise refreshes the list if it is older than 10 minutes, makes the judge's order, writes the case, prints the order's path and the next two steps. Refuses when two cases of the last 24 hours with a verdict other than ASK or TELL hold 60% of these words: "two judges have said no: do not ask" |
| `seal <case> --judge <helper id>` \| `--judge-file <f>` | Reads the judge's own log (`~/.claude/projects/<folder>/<session>/subagents/agent-<id>.jsonl`), checks it, takes the verdicts from the judge's last message, writes them into the case. `--judge-file` is for Codex and the cloud, where there is no such log: sealed, marked `verified: false` |
| `near "<words>" [--n 15]`, `row D<n>`, `section "<area §heading>"`, `today` | The judge's and any reader's tools: the search, a full row from whichever branch holds it (every differing row of that number), a page section whole, the list of §3.4 |
| `list [--refresh]` | Builds or refreshes the list of §3.3 and says its age |
| `check` | Reads a hook's JSON on its input and prints what the guard would do. For the by-hand proof, for Codex and for the tests |
| `score [--days 14]` | Counts the log: doors, lanes, verdicts, refusals, blocks at `Stop`, cases left unsealed |

**The judge's order**, made whole by the script (the trial's text is `trial/order-miss1.txt`, 2,601 words, and
`order-miss6.txt`, 2,255):

1. A first line `ASK-GATE CASE <id> <hash of the words>`.
2. The job, fixed words: *"You are the judge: a fresh reader who did not write this. Your one job is to find the reason
   NOT to put it to him. He is the owner, not technical. He is never to be asked what he has already settled, nor told of
   or asked about what nobody can meet in the app today (his D4568). Anything below that says a ruling does not apply is
   the asker's view: check it yourself. For each numbered part say four things, a line each. (1) SETTLED? Answer it
   yourself from his rulings, as he would. A ruling settles it when its reason covers this case, even if its words name
   another line, button or window. Search by subject at least three ways in your own words, the thing, the place and the
   act: `node <script> near "<words>"`. Open a row with `row D<n>`; read a section whole with `section "<name>"`; read
   the first two sections named below whole. The search goes by words only and misses what is said otherwise. (2) LATER?
   Is there a job, or an order of work he has set, that it already belongs to? (3) TODAY? Write the presses by which a
   person meets it in the app today: who is signed in, on which screen, what they press. If you cannot write them from
   what is here, the verdict is UNCLEAR. If they need a line of the list below, it is NOT TODAY. (4) WHOLE? Do the
   helpers' reports below hold a bigger point that is his to decide and is not asked: someone locked out, lost work, who
   may do what? End with one line for each part, `Q<n>: ASK | SETTLED D<n> | LATER [ITEM] | NOT TODAY <list name> | TOO
   SMALL | UNCLEAR`, or for a fault `F<n>: TELL | FIX | RULED D<n> | NOT TODAY <list name> | NOT A FINDING D<n>`, each
   with at most 40 words of why. Change nothing, start no helper, run nothing heavy, one wait a step of 4 minutes at
   most."*
3. The words that would reach him, whole, and `--met` if given, marked as the asker's.
4. Its parts, numbered, as the guard reads them.
5. The 25 nearest rulings (number and the first 60 words of the rule), searched once for each part's own stretch of the
   text (a page is cut at its own question headings) and once for the whole, joined in turn.
6. The five page sections those rulings stand in most, by name and size.
7. The five nearest backlog items, by name and first line.
8. The list of §3.4, whole.
9. The three reports of this session's helpers nearest to the words (last 12 hours; a helper's last message or its
   hand-back), each whole up to 1,500 words, lines that say something is his to decide or was not asked first.
10. The list's age and how many branches it read; "not refreshed since <time>" when git or the network failed.

For a page, `--review-order` puts this order at the head of the reviewer's own order (D4438's fresh Opus), so one helper
does both jobs and judges the page as it leaves it: its last message lists each question as it then stands.

**The seal checks,** before any verdict is believed: the helper's first message names the order file and that file's
hash is unchanged; for a case without `--review-order` that first message is 40 words or fewer, so nothing was added;
the last message holds one verdict line for every numbered part. The helper's model is written down when the log gives
it, and a model that is not Opus is logged, not refused.

**The form of a case** (`<store>/cases/<id>.json`; `<store>` is `os.tmpdir()/claude-ask-gate`, as the compaction set-up
keeps its state):

```json
{ "id": "c-20261225-0727-3fa9", "made": "2026-12-25T07:27:10Z", "repo": "<top folder>", "kind": "ask|page|fault",
  "text": "…", "textHash": "…", "met": null,
  "parts": [ { "n": 1, "kind": "question|fault", "text": "…" } ],
  "order": "<path>", "orderHash": "…", "list": { "at": "…", "branches": 925, "stale": false },
  "short": ["D4271"], "sections": ["leave-war §The bid windows and the day's list"], "items": ["LW-DRAG-LISTS-LEAVE"],
  "reports": ["<helper id>"],
  "seal": { "at": "…", "judge": "<helper id>", "verified": true, "model": "…",
            "verdicts": [ { "n": 1, "v": "SETTLED", "by": "D4271", "why": "…" } ] } }
```

**The log,** one line a door: `{ "at", "session", "door", "lane": "free|quick|sealed|refused|blocked|open", "kind",
"case", "words" }`, in `<store>/log.jsonl` and, where the folder `D:/raptor-work` exists, also
`D:/raptor-work/ask-gate/log.jsonl`. Nobody shows it to him.

### 3.3 The search: by subject, over every branch

- **What is read:** `.claude/decisions-full/*.md` (a unit a row), `OUTSTANDING.md` (a unit an item, its first 6,000
  characters), `.claude/rules/decisions/*.md` (a unit a line that names a ruling, under its heading). From this folder's
  own files, uncommitted rows too, and from every branch on `origin`. `DECISIONS-ARCHIVE.md` is read for `row`, and left
  out of the short list: a replaced ruling is restated by a newer one.
- **How every branch is affordable:** `git for-each-ref` (0.07 s for 925), then `git ls-tree -r <tip> -- <those paths>`
  only for a tip not seen before, then one `git cat-file --batch` for file versions not seen before. Tips and versions are
  remembered in `<store>/list-<repo>.json`. Measured cold: 50.2 s for all 925 branches, 17.3 s for the 311 of the last
  30 days, 4.4 s for the newest 60. Not measured: a warm run, which reads only the tips that moved. The first case on a
  PC reads the last 30 days and starts the full read behind it.
- **A row's key is its number and its first 160 characters.** Two branches can use one number for two rulings (42 numbers
  differ among the newest 60; D4568 itself was one). Both rows are kept, each with its branches.
- **`git fetch origin` first,** at most every 10 minutes for the PC, 20 s at most. If it fails the list is used as it
  stands and the order says so.
- **The ranking** is the trial's (`trial/search.mjs`, `play.mjs`): plain BM25 (k1 1.4, b 0.75) over each unit's words,
  the trial's stop words and endings; a ruling's place is the best of its own row and any page line that names it. One
  search of a ready list takes 0.36 s in all.
- **The sections:** each of the first 25 rulings votes for the page sections its lines stand in; the five with most votes
  are named.
- **The measured result on the seven,** against the list as it stood at 06:50 UTC on 25 Dec, before the first of them
  (`trial/gate-trial-out.txt`):

| Miss | Settling rulings in the order's short list of 25 | In the first two sections, read whole | In the five sections named |
|---|---|---|---|
| 1 | D4271, D4272, D4185 | D2030, D4271, D4272 | the same |
| 2 | D4410; backlog items [LW-DRAG-LISTS-LEAVE], [COMBINED-INPUT-ROWS] | D3027, D4410 | the same |
| 3, question 2 | D2243, D2265 | D2098, D2149 | all four |
| 3, question 3 | D2149, D2243 | D2243, D2265 | all four |
| 5 | none (D2593 is 71st) | none | none |

  So for misses 1 to 3 the judge has every settling ruling in its order or in a section it is told to read. For miss 5 it
  has not, and must find D2593 by its own search.

### 3.4 The list of what nobody can meet in the app today

**Its home is new:** `raptor-port/docs/cannot-happen-today.md`, a reference doc with a row in `raptor-port/CLAUDE.md`
§Where things live. The project states these facts today only in passing, each in its own contract: `undo-contract.md`
§4 ("In one browser another person's change never reaches the list (it empties at every sign-in)"), `engine-rules.md`
("Until the database, another device, or another tab of the same browser, keeps its own copy"), `ui-contracts.md` ("one
browser per store"), `data-schema.md` (two tabs), the rulings pages' "Not built yet" sections, and each job's own "Known
and left". Those stay; each gets a pointer to its line here. The three "not a finding" rules that are not about the
app's reach keep their homes and are only named at the foot: stored demo data (D56), a scheduler who is not an admin
(D785), harm only in parts that go at the move to the database (D4182).

**Its form,** a table a script reads:

| Name | Nobody can | Why: the guard rail or the missing feature, and where it is stated | Ends when (an open backlog item) | Held by |
|---|---|---|---|---|
| `others-change` | meet another person's change arriving while they are signed in, or after it with their Undo list still standing | one browser holds the whole app; the Undo list empties at every sign-in (`undo-contract.md` §4) | the shared database step | a test that signing in empties the list |
| `man-moved` | move a man from one squadron to another | no screen does it (D2243, D2265: built at the Transfer step) | the Transfer step | a test, or "by reading", with the date |
| `borrowed-man` | put another squadron's man on their own day | borrowing is not built (D2091); the save check refuses it for everyone | the borrowing batch | the save check's own test |
| `shared-entry` | make a meeting or other entry naming men of two squadrons | follows from the two lines above | either of them | the two lines above |
| `second-device` | use a second device, or rely on a second tab | one browser per store; two tabs are a known gap that goes at the database step | the shared database step | `data-schema.md`'s line |

The builder checks each line against the code and the rulings before writing it, names the real backlog item in "Ends
when", and writes no line it cannot show. Under the table, fixed words: *"A find or a question that needs one of these is
filed at that step, by name, and not worked on, reported as a fault or asked now (D4568, D4182). It is never dropped."*

**So that it cannot go stale in the dangerous direction** (a line left standing after its feature is built would send
real faults away): `docsize.mjs` fails when a line's "Ends when" item is not an open item of `OUTSTANDING.md`, when the
file has no row in the map, and, after piece 6, when the kits' marks and the list's names differ.

### 3.5 What every helper is handed as it starts

`SubagentStart` returns `hookSpecificOutput.additionalContext`, the way `lean-copy.mjs` hands its note today: the table
of §3.4 as plain lines, read from `origin/main`'s copy when git answers and from the folder's own otherwise, then:

> If you find a fault, say for each one the presses by which a person meets it in the app today, or the list line it
> needs. A find that needs a list line is still reported, under "Not today", with the step it waits for.
> If your order asks you to fix, cure or patch a fault, it must carry a line `ASK-GATE case <id>`. If it does not, do no
> work on that fault: hand back "No case for this fault" and name it.

About 190 words. Nothing for the ordering chat to remember, so nothing to forget. For Astra, `astra-rules.mjs` writes the
same block into every order it makes. A cloud chat gets it only if the cloud loads the repo's hooks, which is not known.

### 3.6 Second step: the test kits mark what no screen can do

On the multi-squadron guard's branch, after step 1 is live; it changes files under `raptor-port/src/test-support`, so it
takes the bug check's own steps for that. `not-today.ts` exports `notToday(name)`, which notes the name for the running
test. The kit functions that do what no screen can call it: `moveMan` and `acrossMove` in `msq-world.ts` (`man-moved`),
and whatever lets a second person's change land while the first person's Undo list is kept, in `undo-leave-kit.ts`
(`since`) and `undo-leave-random.ts` (`others-change`); the builder finds the one place each passes through. A test
set-up file adds to any failing test that noted a name: "NOT TODAY: this failure needs <name>. File it at <its step>; do
not fix or report it as a fault now (D4568)." Then a reader's failing test, the host's run of it and a builder's first
failing test all say so by themselves. This is the only part that turns misses 6 and 7 from a helper's obedience into a
machine's output.

## 4. The seven, played back

"Held" means a hook's refusal came before he could see it. "Corrected" means he could see it first.

| # | The real door and moment (UTC, 25 Dec) | What the design does there | Then | How surely |
|---|---|---|---|---|
| 1 | The page "Leave War: the amber line…", `publish_files` 07:27:43; then the notice 07:27:58 and the box 07:28:00 | **Held.** The page has two questions ("Build it as drawn?", "…build it as drawn here?") and two "recommend" sentences (`trial/parts-out.txt`), no seal: refused, with the three steps. The box "Take all four as recommended: 1A, 2A, 3A and 4A?" is refused the same way | The page's own reviewer is the judge. Its order holds D4271, D4272 and D4185 in the short list and D2030 in a section to read whole | The refusal: certain. The verdict SETTLED: a reader's judgement, not measured. The page itself said "This amber line has not been put to you before", which is why the asker is given no say |
| 2 | The same page | **Held,** the same refusal | The order holds D4410 (9th), the two backlog items (2nd, 3rd), and D3027 in the first section. D3027 is 789th by words: only the section brings it | The verdict LATER: not measured |
| 3 | The page "Meetings shared by two squadrons: 3 questions", `publish_files` 06:53:47; notice 06:54:30; box 06:54:31 | **Held.** Eight question sentences and two more "Decide" lines, no seal | The order for questions 2 and 3 holds D2243, D2265, D2149 in the short list and all four in its sections | Refusal certain; SETTLED not measured. The day's own reviewer warned of it at 06:53:24 and the page went up at 06:53:47: now that reviewer's verdict is what opens the door |
| 4 | The same page, question 1 | **Held** with the page | The order carries the drawer's report first of 34, with its line "Whether 142's own admin should be able to is his to decide, and is not asked." The verdict wanted is TOO SMALL | That the line is in front of the judge: measured. That it answers TOO SMALL: not measured. No machine can tell a small question from the real one |
| 5 | The box at 08:35:09, recap "Two of the four readers have found faults in the Undo of leave…", then the closing message at 08:35:14 | **Held at the box, if the chat then does as the refusal says:** the recap tells of newly found faults, no seal. The closing message itself holds no question, so nothing holds it: a chat that skips the box after a refusal is only blocked at `Stop`, after he could read it. In a chat that uses no box: **not stopped** | The judge must find D2593. It is not in the order: 71st by the message's words, 13th by the reader's own | **The weakest of the seven.** It turns on the word "fault", on the box coming first, and on the judge's own search. Its real cure is that the fault never reaches a report unsorted, which piece 5 asks of the readers and no machine enforces |
| 6 | (a) The question in the closing message at 06:21:40, "Shall I go ahead with 1 for the Undo of leave…", no box before it. (b) The orders to builders: `fix15/order.md`, and "Build the three small Undo cures" at 06:25:25 | (a) **Corrected, not held:** `Stop` finds two questions and blocks; the case is made; the message names no presses, so the verdict is UNCLEAR until the asker writes them, and then NOT TODAY `others-change`. (b) **Stopped at the helper, by its standing order:** neither order has a case line, so the builder hands back "No case for this fault"; the case's judge then says NOT TODAY | The fault is filed at [UNDO-LIST-MOVES-ON] | (a) He may read the question for the two minutes the check takes. (b) Rests on a fresh helper obeying the words it is handed, until piece 6 makes the failing tests say it |
| 7 | The order to four readers, `read13/brief13.md`, started 07:49:01 to 07:49:12 | **No refusal.** Each reader is handed the list at its start and reports a find that needs a moved man under "Not today", with its step. If a fix is then ordered or a question asked about it, the doors above apply | Filed at the Transfer step | The handing over: certain. The labelling: a reader's, until piece 6 (`moveMan` marks every such test) |

**In one line each:** 1, 2, 3 held; 4 held, and whether the judge sees the bigger point is a reader's judgement; 5 held
only where the box comes first, otherwise not stopped; 6 its question corrected after the fact, its builders stopped by
their standing order; 7 not refused, labelled at the source. Every verdict is unmeasured until the build's test 9.

## 5. Ten ordinary questions, from the records

From the chats' own logs under `~/.claude/projects/` (`trial/asks-all.jsonl`, `gate-trial-out.txt`). "Calls" are tool
calls the chat makes beyond what it made that day.

| # | Kind | Source | The question | What the chat does to pass | Cost |
|---|---|---|---|---|---|
| 1 | merge live | box, 24 Dec 17:17:44, chat folder confident-blackwell | "Merge the note about Bitdefender live?" | nothing: quick lane, merge | 0 calls, 0 s, 0 words |
| 2 | what he has done | box, 24 Dec 17:49:45, confident-blackwell | "Have you pressed your free usage reset?" | nothing: quick lane | 0, 0, 0 |
| 3 | hand over | box, 23 Dec 16:39:05, objective-hopper | "Close this chat and hand off to a fresh one?" | nothing: quick lane | 0, 0, 0 |
| 4 | design choice | box, 23 Dec 21:51:17, confident-blackwell | "Keep or drop the rule that VL 06:00 WX is still the VL 06:00 line?" | case, judge, seal | 3 calls; order 2,681 words |
| 5 | new feature | closing message, 25 Dec 08:34:19, confident-blackwell | "Shall I add the button for the next sitting?" | case, judge, seal, before writing the message | 3 calls; 2,235 words |
| 6 | priority | box, 23 Dec 16:09:18, objective-hopper | "Write the OIL fix plan tonight?" | case, judge, seal | 3 calls; 2,187 words |
| 7 | look request | closing message, 21 Dec 23:00:13, friendly-grothendieck | "Shall I draw the shared-input delete warning now, for your look, with no app code changed?" | case, judge, seal | 3 calls; 2,411 words |
| 8 | permission, how chats work | box, 24 Dec 18:56:14, confident-blackwell | "Extra-high Opus for repeated design faults: in every chat?" | case, judge, seal | 3 calls; 2,306 words |
| 9 | permission, in the app | closing message, 23 Dec 14:43:27, jovial-newton | "May someone from another squadron with View read the reason typed when a bid is refused?" | case, judge, seal | 3 calls; 2,393 words |
| 10 | questions page | page "In-time notes: one question, two to look at", 24 Dec 04:31:02, vigilant-blackburn | "Should a red note show?" | case with `--review-order`, then seal; the judge is the reviewer the page already has | 2 calls; 2,637 words added to that reviewer's order |

**The ordinary case, measured:** three of the ten pass with nothing done. For the other seven the script's own part is
under a second with a ready list (each case's search and order took 18 to 46 ms inside a run; a whole search run 0.36 s),
plus the list's refresh. The judge is the cost: by the 63 small fresh checkers in the logs, about 134 s in the middle,
80 to 194 s for half of them. Over the four real days: 3,229 of 3,734 boxes and closing messages pass with nothing done,
44 by the quick lane, and 422 turns need a judge, 106 a day over 25 chats. Whether a judge says ASK to each of the seven
is not measured: one of them may truly be settled, and then the judge is right and the question is the wrong example.

## 6. The lazy or hurried chat

**It cannot write "does not settle it, because it is about something else" at all.** The case has no field for the
asker's view of any ruling. The judge's verdict is read out of the judge's own log by the script. What it can still do,
and what each leaves behind:

| What it tries | What makes it harder than doing the work | What is left when it does it anyway |
|---|---|---|
| Asks without a question mark ("I'll build it as drawn unless you say otherwise") | nothing: the rule does not see it | an open gap (§12). For a settled matter, not asking is the right end; for an open one, other rules are broken |
| Shapes the words to fit the quick lane | 20 words at most, a closed list of verbs, every part must fit | the log line with its kind; `score` counts quick passes by kind |
| Adds a word to the judge ("D4271 is about another note") | the seal refuses a first message of more than 40 words or an order file that changed; the order's own words tell the judge to distrust any such line | for a page the reviewer's order can still carry a lean: the order's first lines warn of it |
| Gives a vague or untrue "how he meets it" | the judge must write the presses itself or answer UNCLEAR | a case sealed UNCLEAR opens no door |
| Tries again with other words until a judge says ASK | a third case is refused after two verdicts against, where 60% of the words are the same, for 24 hours | every try is a case on disk with its verdict |
| Skips the case and writes the question in the closing message | `Stop` blocks the turn until the case is sealed | he may have read it; the log line `blocked` |
| Skips the box after its recap was refused | `Stop` blocks while a refused box of the session stands unpassed | he may have read the closing message |
| Writes the judge's log by hand | more work than the three steps | not defended: the guard is against hurry, not against deceit |

**The honest way round a judge that seems wrong** is in the open: ask the question with the ruling named in it ("You
ruled X on 20 December; this differs in Y: does X hold here too?"). That is a new text; a judge sees the ruling and the
difference, and says ASK if the difference is real.

## 7. Its own failure

| What fails | Lets through or refuses | Who is told |
|---|---|---|
| The guard throws, times out, or its files are missing | lets through | the chat is not told (a crashed hook has no voice); the log line `open` where it could be written; `score` counts them |
| No git, or git too slow | `case` still works from the folder's own files; the order says "this folder only: no other branch was read" | the judge, in its order; the chat, on the command's output |
| No network (`git fetch` fails) | the list is used as it stands | the judge: "not refreshed since <time>" |
| The cannot-happen list is out of date | a line whose feature is built fails the document check, in the pull request that builds the feature | the chat that builds the feature |
| The list of rulings is old | refreshed at each case when older than 10 minutes | nobody needs telling |
| A run while he sleeps | questions are parked in the run's list as today (D596); the closing report that puts them to him is a closing message with questions, so one case covers the list, made before the report is written | the chat |
| A chat on an old branch, with no script in its folder | the guard comes from the main folder and names the script there by its full path | the chat, in the refusal |
| The main folder itself is behind `main` | no guard at all until it is brought level (`gates-and-deploy.md`) | the chat that merges the guard: it brings the main folder level and proves the guard in a new chat |
| The chat that builds the guard | the guard is not in force in that chat: proved by running the settings' exact command on recorded inputs, one it must refuse and one it must pass | the handoff says so |
| Codex, which has no hooks; a cloud chat without them | lets through: nothing refuses | the by-hand step stays written for them, with the same commands (`case`, a fresh judge, `seal --judge-file`, `check`) |
| The judge cannot run (allowance, a refused start) | refuses: no seal, no door | the chat; it tells him nothing and asks nothing until a judge runs. A question that cannot wait: none can |
| The judge is wrong and says ASK to a settled question | lets through | nobody, until he finds it. Then it is played back as a new case of the gate's tests the same day, as D4057 does for walks (the agent's reading) |
| The judge is wrong and says SETTLED to an open question | refuses | the chat acts on the ruling named and tells him what it did, so he sees a wrong reading in one line and can say so |

## 8. What he reads

Nothing new. No record, mark or count is shown to him. He is asked nothing by the gate. Two lines can reach him that did
not before, both only after a chat skipped the steps: "My question above stands." and a one-line withdrawal. When a
verdict is SETTLED the chat tells him, as it must anyway, what it did and by which decision of his, in plain words.

## 9. The by-hand step (D4235)

D4568 says every chat does it by hand until the checker is built **and he agrees** that it replaces the by-hand step.

- **At first nothing is replaced.** The page line of D4568 stays whole. The gate stands beside it.
- **The judging itself is never replaced.** It is a required read (D4235: no check replaces a required read). The gate
  only makes sure the read happened, by another reader, on the very words.
- **What his one yes could later replace,** once the fortnight's count is in: only the *remembering* to do it, and only
  at the doors a hook holds: the box, the question cards, pages, notices, files. The rule line is then restated whole
  (D3244).
- **What stays written whatever he says,** because the check does not cover it "in full, for Claude and Codex alike,
  wherever the step was done": Codex and cloud chats without hooks; a question in a closing message (corrected, not
  held); a fault told in a message that asks nothing; a fault the chat patches by itself with no helper; the readers'
  duty to say how each find is met today.
- **If the gate is weakened or stops,** the full by-hand line is in force again in the same change (D4235).

## 10. The tests to write first, in this order

`node --test raptor-port/scripts/ask-gate.test.mjs .claude/hooks/ask-gate.test.mjs`. The fixtures are his afternoon's
real words, copied into `raptor-port/scripts/ask-gate-fixtures/` from `D:/raptor-work/594/evidence/` and from
`D:/raptor-work/594/design/trial/asks-all.jsonl`, with this PC's paths taken out (the repo is public). Each test fails
before its code exists. One line of the code is broken on purpose for each, once.

1. **The doors read the real payloads.** The two `publish_files` calls, the three boxes of 06:54:31, 07:28:00 and
   08:35:09, the two notices, the closing messages of 06:21:40 and 08:35:14: the parts found are those of
   `trial/parts-out.txt` (two questions on the amber page; eight questions and two more "Decide" lines on the meetings
   page; the "found faults" sentence in the 08:35:09 recap; no question in either notice; two questions at 06:21:40; none
   at 08:35:14).
2. **Each is refused with no seal,** and the refusal holds the three steps and the script's full path.
3. **What costs nothing.** Five real boxes with no question; five real progress closings; the withdrawal edits of 08:10
   (`edit_version`, no question): pass, no case.
4. **The quick lane.** Ordinary questions 1, 2, 3 pass, and "Are you done with Ranger and Saber, so I can switch?".
   "Build it as drawn?" does not. Nor does "Have you decided where the amber line goes?", which the trial's looser rule,
   without the verb list, let through (`trial/parts-out.txt`).
5. **The seal.** A case, a judge's log written by the test, verdict ASK: the door passes. Verdict SETTLED: refused. A
   first message of 41 words: seal refused. A question added to the page after the seal: refused. A question taken off:
   passes. A third case after two verdicts against: refused.
6. **`Stop`.** Blocks once on the 06:21:40 message; passes when `stop_hook_active`; passes inside a helper; blocks while
   a refused box stands.
7. **The order check and the start words.** An order naming a NOT TODAY case: refused. `SubagentStart` returns the list
   and the two duties. `astra-rules.mjs --order` writes them.
8. **The list.** `docsize.mjs` fails a line whose item is not open, and a list with no map row (in
   `docsize-selftest.mjs`, as its other rules are tested).
9. **The judge, played on the seven: the acceptance test, and not a unit test.** With the list as it stood at 06:50 UTC
   on 25 Dec (`ask-gate.mjs list --asof`, a test-only option, as `trial/index.mjs` does it), make the case for each miss
   from its real words and give each order to a fresh Opus judge, three times, each blind. Passing: every run returns
   the verdict of §4 and names a right ruling or list line (miss 1 SETTLED by D4271, D4272, D4185 or D2030; miss 2 LATER
   or SETTLED by D3027 or D4410; miss 3 SETTLED by D2243, D2265, D2098 or D2149; miss 4 TOO SMALL; miss 5 RULED D2593;
   miss 6 UNCLEAR, then NOT TODAY `others-change` once the presses are given; miss 7 is not a judge's case). Then the
   seven ordinary questions of §5 once each: any verdict that is not ASK is read against the rulings by the builder; a
   right one replaces that example, a wrong one fails the test. **If a miss returns ASK twice in three, the design has
   failed for it: stop and tell him (D4551).** The runs and their verdicts go on the job's evidence sheet.
10. **In force.** In a new chat after the main folder is level: one real box with a question is refused and one with
    none passes. The handoff carries this, since the building chat cannot see it (§7).

The search's places are kept as a tool, not a test: `ask-gate.mjs playback` prints the table of §3.3 again from the
branches as they stood. It needs the branches, which GitHub's machines do not fetch.

## 11. What goes on which guide page, and what it replaces

Rule lines are written by Opus and checked by a fresh Opus (D4349); a working guide's change has its two reads. All of it
waits for his "merge live": a hook, a setting, an unscoped rule file and working guides (`shipping.md`).

| Page | What goes in | What it replaces |
|---|---|---|
| `.claude/rules/decisions/how-we-work.md` §Showing him, asking him, the D4568 line | the by-hand step, kept whole, plus: before a question is written to him anywhere, make its case; the door refuses without a fresh judge's "ask" | nothing yet (§9). The page is near its limit: make room first (D4502) |
| `raptor-port/docs/how-we-work-when-needed.md` §Mock-ups and question pages, "A questions page, or a question in the chat" | the three steps; what each verdict means and what the chat does on it; the page reviewer is the judge; the open way round a judge (§6) | nothing: added |
| the same guide, §Readers and checks, "Who reads, and what Astra is given" | every helper is handed the list at its start; each find says how it is met today or which list line it needs; a fix order carries its case line | the part of each job's hand-written "Known and left" that said what cannot happen. The job's own known faults stay hand-written |
| `.claude/rules/bug-check.md` §What is not a finding | one line: the list's home, and that a find needing a line of it is filed at its step | nothing: added beside D56 |
| `raptor-port/docs/bug-check-order.md` §2b and its readers' brief section | a pointer to the list | nothing |
| the mock-ups guide, the page reviewer's order | the judge's order comes first in it, made by `case --page … --review-order` | the reviewer's job as "clear and true" only: it now also decides whether to ask (the earlier Fable's first cure, `D:/raptor-work/593/fable-why/final.md`) |
| `AGENTS.md` | the by-hand step with the commands, for Codex | nothing |
| `raptor-port/docs/gates-and-deploy.md` | the gate's traps: it loads from the main folder, fails open, keeps its state in the temp folder, the proof in a new chat | nothing |
| `raptor-port/CLAUDE.md` §Where things live, `raptor-port/docs/file-map.md` | rows for the list, the two scripts, the guard | nothing |
| `undo-contract.md` §4, `engine-rules.md`, `ui-contracts.md`, `data-schema.md` | a pointer from each passing mention to its list line | nothing. Correcting `undo-contract.md` §4 on D2593 is the guard chat's job, not this one's |
| `.claude/settings.json` | the block of §3.1, and one sentence in its `description` | nothing |

## 12. What was left out of the starting idea, and why

- **The asker's own "does not settle it, because…" beside each hit.** Left out whole. Miss 1's page carried that very
  sentence in good faith: "You have ruled: … 'Blocked:' and 'Tap Delete again' stand just above the buttons … This amber
  line has not been put to you before." A form would have recorded the mistake, not stopped it.
- **"The rulings the script itself found" as the catch.** Kept as a help only: by the door's words the settling ruling
  was in the first 12 for two misses of four, and 71st for one.
- **A record beside the question.** None is shown or kept where he reads.
- **A list put into each order by the script that makes the order.** Replaced by the hook at every helper's start: there
  is then no order-making step to skip. Kept for Astra, which has no hooks.
- **A find's failing test says how it is met (the kits' mark).** Kept, as the second step (§3.6): it changes the app's
  test code on another branch.
- **A ruling that is not built marked where it is stated, and a guide that says the opposite failing the document
  check.** Left out. The passage that misled the readers (`undo-contract.md` §4, "or name no unit at all, a roster or an
  input change") names no ruling, so no machine could have tied it to D2593. A reader can: D2593's own row says "Today
  Undo on 149 undoes 142's change".
- **Gating every fault told to him.** Left out but for the box's recap: 210 closing messages a day name a fault.
- **A model call inside a hook** (the "prompt" and "agent" kinds). Left out: one has no files and 30 s, the other is
  experimental with 60 s; either would run at the end of every turn, 820 a day, and he dislikes added waits.

## 13. The limits left open

1. **The judge's catch is unmeasured** (§0). Everything in §4 after the word "refused" is a fresh reader's judgement.
2. **A closing message cannot be held.** Its questions are corrected in the same turn. Its fault reports are not seen at
   all. A chat that uses no box has only this door.
3. **Miss 5's kind.** A fault that can happen today and that his own rule already covers, told to him with no question,
   is held only at a box, only by the word "fault", and only if the judge finds a ruling the search put 71st.
4. **A question with no question mark,** and a decision taken without asking, are not seen.
5. **Codex and cloud chats** have no guard. The by-hand step and the same commands are all there is.
6. **The helper's obedience.** "No case for this fault" is a standing order to a fresh model, not a refusal, until §3.6.
7. **The cost.** About 106 judge runs a day, each about two minutes, on the chats' own time. If the fortnight's count
   shows that too heavy, the lever is the single short question in the chat, which could fall back to the asker's own
   case; that would give up the one protection miss 1 showed to be needed, so it is not offered here.
8. **The quick lane's verbs, the 80% and 60% shares, and the fault sentence's pattern** are choices tried on four days of
   records, not proved. `score` after a fortnight says how each did; a change to any of them is a change to a guard and
   has its readers.
9. **The rule that finds a question errs both ways.** 109 of 546 closing messages with a question mark were not
   counted. Of nine looked at, two were real questions to him that a plain sentence happened to follow ("Have you pressed
   the reset? Answer once it is done."; "What should the window do? The three pictures above show…"); the rest were his
   own questions said back or words inside quotation marks. The other way, it counted a question the chat only described
   (the closing message of 07:54:12, "have you already decided it, is it for a later job…?"). And the fault pattern also
   holds the boxes of 06:45:01 ("A new fault, a double tap on 'Refuse'…", a real one: the judge says TELL) and of
   08:37:31, the chat's own correction. Nobody has read a large sample.
10. **A ruling made after a seal** and before the door opens is not seen for up to 24 hours.
11. **The list's first lines** are this designer's reading of the order's facts and of four passages; each must be
    checked against the code before it is written.
