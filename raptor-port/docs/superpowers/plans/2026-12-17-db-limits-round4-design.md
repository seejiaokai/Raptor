> Part B below is revised: `2026-12-20-db-limits-round4-partB-revision.md` replaces its `visit`, its outcome rules and tests M3 and M4 (chat 492, after two blind challenges, `../briefs/2026-12-20-db-limits-round4-challenge-astra.md` and `-opus.md`). Part A and the guard edits stand.

# Round 4 rethink — fresh Fable (Fable 5.2, extra), chat 462, 17 Dec 26. Saved by script from its hand-back.

I ran on Fable 5.2 (claude-fable-5-2), thinking level extra. I changed nothing in the project or in any reader's copy (`git status` in Raptor-trial329 is clean). All work is in `D:/raptor-work/462/rethink/`. No browser was opened; I ran one text-only or stand-in test file at a time, packages through a plain `hook.mjs`. No real host name, no encoded loader.

# Round 4 rethink: one design for Astra's work order

## My choice
Two parts. The first freezes, the second opens.

**Part A. The static check covers both files that hold the browser.**
- The two tables move to a data file of their own, `limits-approved.mjs`. `limits-guard.mjs` gets a table too.
- `createGuard` is approved part by part: its header, each of its 37 inner declarations, and its end (39 parts).
- Nothing that runs at the sitting changes, except one added import line.

**Part B. Every window answers for itself, first-hand.**
- The guard records, once, the code it closed its own window with (`failed()`).
- The handle also says whether its window is still there (`open()`).
- `visit` asks those two at every prompt's return and on every way out. `inWindow`, its two wrapped calls and the read of `reason()` go.

**Why this and not another patch**
- *Place 1, the check covers one file of two.* Presses need a page, and only two files can hold one (the lists refuse the browser library's import everywhere else, and no export hands out a page). Exact text for both closes it by construction.
- *Place 2, the outcome says more than happened.* Round 3 named the outcome from a symptom: a later call that happened to fail, plus the last refusal code. Each round a reader finds another symptom path. The fix is to stop inferring.
- **It cannot be done without opening the guard.** The handle offers `letter`, `hisClick`, `readStates`, `compareInventory`, `reason`, `close`. None says "I failed" or "I am closed". `reason()` is overwritten after `fail()` by `route`'s catch (P1) and by the socket handler (X1).
- **Seat 3's interim is not acceptable.** With `readStates()` first in the catch, his own close with a load in flight reads FAILED after 10 seconds. On the real portal a load is likely to be in flight most of the time (my inference, not measured).
- **By reading, not run: three more cases of finding 2 exist today.**
  - The guard fails during its *own* window's prompt with nothing in flight: `createGuard` · `leave` answers `INTERRUPTED` once closed, so the stop reads `STOPPED INTERRUPTED A`.
  - The guard fails mid-command outside a prompt: the stop reads `INTERRUPTED` or a look code.
  - The guard fails after the command's last touch: the command prints `DONE`.
  - A prompt-only fix would leave these for round 5. The "every way out" rule closes them.

## The run-time guard: open it. Freeze first, then open.

**The exact change in `limits-guard.mjs` · `createGuard`** (four lines added, two lines lengthened by 46 characters, no existing character removed):
```
   let context,checked,active,reason,message,personal=false,hops=0,epoch=0,closed=false
+  // The code this guard closed its window with. Set once, with the close, never by a refusal.
+  let failure
 fail():          closed=true
+                 failure??='UNROUTED'
 readStates():
+      failure??='REQUEST_UNCERTAIN'
       fail()
 requestStates(): catch(e) {failure??=e?.code;fail();reason=e.code;throw e}     (was: catch(e) {fail();…)
 return {…,checkedHops:()=>hops,failed:()=>failure}
```
- `fail` takes no parameter on purpose: it is also a listener (`page.on('worker',fail)`), so a parameter would receive the worker object.
- `e?.code` cannot throw before `fail()` runs.
- `route`, `attach`, `protect`, `watch`, `inspect`, `leave` and `operate` are untouched. `reason` stays "the last refusal code"; nothing reads it for an outcome any more.

**In `limits-guard-live.mjs` · `keepProfile`** (three lines; today's lists pass it, and refuse `maker.isClosed()`):
```
    // The window's own word for the outcome line: the code its guard closed it with, and
    // whether its first page is still there. Neither asks the browser anything.
    failed:guard.failed,open:()=>context.pages().includes(maker),
```

**Why freeze first.** With part A's table in force, the opening must renew exactly six entries: `createGuard / failure` (new), `/ fail`, `/ readStates`, `/ requestStates`, `/ (end)`, and the live file's `keepProfile`. My prototype's data-file diff shows exactly those six. The other 35 parts of `createGuard` keep their fingerprints, which is a machine proof that the code deciding a request did not change. Opening first would lose that proof for the riskiest edit.

**What it risks, and what holds it**
- Any edit here could weaken the stop if it went wrong.
- Held by: the nested table (T1/G1 fail unless only the named parts renew); the host's compare of the data file's diff with the order's list; M1 (the mark, on a stand-in context, no browser); the W tests; four readers.

**For him, in plain words (a draft; Astra rewords it, D4038).**
- The part of the test that stops anything unchecked reaching Microsoft has not been edited since round 1.
- Three faults still open are the same kind: the last line of a command can say the wrong thing. If the stop trips and shuts a browser window itself, the line can read as if you closed it. If you close a window yourself, the line can read as if the stop tripped, or as if the Session details look failed.
- Nothing is harmed either way, but that line is the only thing you read at the sitting.
- It cannot be fixed from outside, because today the stop keeps no note that it tripped. The test can only guess from what went wrong afterwards, and those guesses are what keep failing.
- I recommend opening it for one small thing: the stop writes down, once, that it tripped and why, and each window can be asked "are you still open?". That is four added lines and two lengthened lines in the stop, and three lines beside it.
- No line that decides whether a request may pass is touched. Every part of the stop is fingerprinted first, so a check proves only five parts were touched and the other 35 are the same to the letter. Four readers and the real-browser tests follow as usual.
- If you say no: nothing in the stop changes and the three faults stay as known limits. The sitting notes gain two lines: "INTERRUPTED when you did not close a window: stop and tell me", and "if you did close a window, ignore the code and run the command again".

Part A edits the guard's *file* (the table leaves, the checker's splitter is rewritten, one import is added) but no part of the stop. Against f5d400f789, 87 entries are identical, all 39 parts of `createGuard` among them (`tools/compare-base.mjs`).

## `visit` (the whole new wrapper; the old body becomes `visiting`)
```js
// Each window answers for itself, first-hand: failed() is the code its own guard closed it with,
// open() whether its first page is still there. No outcome is read from a later symptom.
export async function visit(io,profiles,op,letter,open,wait,flags=[]) {
  const handles=new Map()
  const all=()=>[...handles.values()]
  const failed=()=>all().find(handle=>handle.failed())
  const shut=()=>all().find(handle=>!handle.open())
  const stopOf=(handle,error)=>{
    const code=handle.failed()
    const stop=new Refusal(code??'INTERRUPTED',handle.letter)
    if(code) stop.status='FAILED'
    if(error instanceof Refusal&&error.later) stop.later=error.later
    return stop
  }
  // When a prompt returns, nothing touches a window until every one opened so far has answered.
  // A failed guard is reported before a closed window.
  const prompt=wait&&(async a=>{
    await wait(a)
    const gone=failed()??shut()
    if(gone) throw stopOf(gone)
  })
  let result
  try {result=await visiting(io,handles,op,letter,open,prompt,flags)}
  catch(error) {
    if(error instanceof Refusal&&error.status==='FAILED') throw error
    const gone=failed()??(error instanceof Refusal?all().find(handle=>handle.letter===error.letter&&!handle.open()):
      typeof error?.message==='string'&&error.message.includes('Target page, context or browser has been closed')&&shut())
    throw gone?stopOf(gone,error):error
  }
  const gone=failed()
  if(gone) throw stopOf(gone)
  return result
}
async function visiting(io,handles,op,letter,open,wait,flags) {   // the old body, minus `const handles`, minus inWindow
```
- In the body, `sign` returns to its pre-round-3 lines: `await signPage(io,a,database,wait)`, and `await once('A')` then `await openWork(io,'A',false)`.
- `wait` inside the body is now the checked prompt. So `io.signinOption` hands the renewal the same check, with `liveIO` · `renew` untouched.
- The rules, in order:
  1. At a prompt's return: a failed guard, then a closed window, stops before the drain or the look runs.
  2. On an error out: a stop already FAILED stays whole.
  3. Otherwise a failed guard outranks it.
  4. Otherwise a stop naming a window that is gone becomes that window's `INTERRUPTED`.
  5. Otherwise the browser's own closed-window error with a window gone becomes `INTERRUPTED`.
  6. A finished command with a failed guard is FAILED.
- A narrower variant, if you want the smallest diff: keep `inWindow` with `stopOf`, add only the prompt check, and drop the try/catch and the last check. It closes the findings as reported and leaves the three by-reading cases above. I do not recommend it.

## What it costs
- **Part A:** `limits-guard.mjs` +44 −91 lines (1,971 → 1,924). `limits-approved.mjs` new, 169 lines (60 + 51 entries, `createGuard` in 39 parts). `limits-approved.test.mjs` 120 → 272 lines, 21 → 37 tests. Four `null`s.
- **Part B:** guard +6 −2 lines; live file +3; `limits-live.mjs` +39 −20; six table entries; a new stand-in test file (13 tests, 238 lines, no browser); about six new W tests; one token in 6a5's stand-in; two names in 6a9's pin.
- **Each later edit:** one entry per declaration touched, a comment included. Inside `createGuard` it is one part. The largest parts are `operate` (228 lines), `route` (203), `attach` (59), `approveConnection` (57), `protect` (53). Outside it: `structure` (443; any list change renews it), `removeMade` (119), `serve` (95). The live file is as in round 3.

## What it does NOT close
1. An entry still says "approved", never "safe". After a renewal only the lists and the readers judge the text.
2. Nothing at the sitting ties the files on disk to the table.
   - Zero-code answer: make `node --test limits-approved.test.mjs` on the sitting's tree the sitting's first step (2 seconds, no browser), beside the clean-tree check.
   - A code check in `limits-local.mjs` beside `loadTries` (`SOURCE_CHANGED`) would be a new stop at the sitting. Filed, not designed.
3. What the imports do.
   - The look's words (`lookStep`, `checkLook` in `limits-shapes.mjs`) are held by their own tests (`limits-look.test.mjs` pins the step) and by the approved list on D, not by the static check.
   - A short "named declarations only" table could pin them later (about 12 lines). Not built. Name it as a known limit.
4. `data.mjs`, the third file the lists leave unrestricted, holds no browser object. By my reading its text is tied by the reviewed digest when sent (S11); not run.
5. Closed-window labels that stay:
   - A window closed outside a prompt with a load in flight reads `FAILED REQUEST_UNCERTAIN` after 10 seconds. The guard cannot tell a closed window from a lost request and errs on the alarming side.
   - Only the database tab closed (not the window) reads as today.
   - The acting commands (round, send, readings, remove, kit) and their renewal prompt do not ask the windows. Filed for part two.
6. The browser library's sentence is still matched, now in one place. A reworded library brings `INTERNAL` back for closes outside prompts.
7. A guard that fails after the work is saved prints FAILED with the stamp already saved.
8. His X on a visible window is not shown offline.

## Findings 1–10
1. **P3: closed in part A.** Table for `limits-guard.mjs` in `limits-approved.mjs`, with `approvedParts` extended. Seat 3's five plants in `leave` and the three eval forms pass the lists and are refused by the table, naming only `leave`'s 12 lines.
2. **P1 + X1: closed in part B** by the failure mark and rules 1, 3 and 6. The socket handler needs no `if(!closed)`.
3. **P2 a, b: closed in part B** by rule 1. The check runs before `finishSign`'s look and before `readStates`.
4. **P4 = X2: closed.** T8 (top level, inside `createGuard`, the two repeated imports) and the security seat's X2 as written. With the order rule mutated, T8 fails.
5. **T4/T5 on CRLF: closed.** The test's copy is normalised and T1/G1 keep the raw text. 37/37 on LF and on a CRLF checkout. Astra 1's proof passes as written.
6. **Four controls: closed.** `null` in the four calls. Each line is still refused by the lists alone (`tools/probe-controls.mjs`).
7. **Comment: closed.** It goes with `inWindow`.
8. **Shape gaps:**
   - (a) the sitting tie: left, see limit 2.
   - (b) the imports: left, see limit 3.
   - (c) a renewal riding along unread: narrowed. The tables sit alone in one file, so its diff is the list of renewals. The rule is written at its head. D1 holds that the file contains nothing else. A second pin of the table would add nothing, since the same hand renews both.
9. **Renewal: closed for the visit commands** (observe, bind, before-record with `--signin`). Left for the acting commands, filed. One job with P1 and P2, as seat 3 asked.
10. **Tidiness:**
    - The tables leave the guard's file.
    - `approvedParts` and `structure` stay there. Moving them needs a third class in the lists (6a6 runs the restricted lists on every new module) or 28 test imports. Filed.
    - The third hand-built FAILED refusal goes with `inWindow`. `stopOf` is the one place in `visit`. A shared helper would open `states` and `readStates`. Filed.
    - The `keyOf` comment is added.

## Build steps for Astra
References are in `D:/raptor-work/462/rethink/`: `out/*.diff`, `out/limits-approved.test.mjs`, `out/limits-outcome.test.mjs`, `out/partA-limits-approved.mjs`, `tools/approved-parts.new.txt`, `tools/visit.new.txt`, and `copy/` (the part B state). Astra writes the build.

**Part A**
1. Tests first, shown failing: the rewritten `limits-approved.test.mjs` (16 of 37 fail on f5d400f789's code) and `astra1-fix3-456.test.mjs` as written.
2. `limits-approved.mjs`: `export const approvedTexts`, frozen, `__proto__:null` at both levels. The live table's 60 values are moved unchanged. The head comment carries the rule: renew only what the order names; the host compares this file's diff with that list; each reader reads every renewed declaration whole. The wording is Astra's (D4037).
3. `limits-guard.mjs`: remove `approvedTexts` with its comment; add `import {approvedTexts} from './limits-approved.mjs'` after the last import; rewrite `approvedParts` by the rules below. Nothing else.
4. The guard's table: 51 entries, `createGuard` a table of 39 parts, made from the file after step 3.
5. `null` in `security-fix2-436` line 51, `fable-fix2-436` lines 65 and 196, `astra1-fix2-436` line 80.
6. File-map row for the data file. **STOP.** The host runs `tools/table.mjs <file> createGuard` (my independent count) and `tools/compare-base.mjs`.

**`approvedParts` rules**
- Keys: `import <source>`; a function's or plain-name variable declaration's name(s), exported or not; `export a,b` for a bare export list; anything else has no key and is refused.
- A repeated key is counted (`… #2`).
- A part runs from the end of the cut before it to its own end. CRLF is read as LF. 16 characters.
- The order rule is as in round 3.
- A function whose entry is a table is cut into `(head)` (to just after its opening brace), each declaration inside it, and `(end)`.
  - A statement that is not a declaration belongs to the next part.
  - The same order, repeat and missing rules apply inside.
  - A missing inner entry points at the function's first line.
  - One level only.
- Missing top-level entry is line 1; text after the last declaration is refused; a parse failure returns `[1]`.

**Part B (on his yes)**
1. Tests first, shown failing:
   - `limits-outcome.test.mjs` (M1–M4; 12 of 13 fail on f5d400f789's code).
   - W9–W13 below.
   - The seats' proofs, with three named changes:
     - `fable-fix3-456`: C1 now expects `INTERRUPTED B` (it was a control pinning `LOOK_BOX`); P4's anchor becomes `'if(index<=lastIndex) report(from,end)'` and its count 37.
     - `security-fix3-456`: X1's fourth element `after` becomes the control `'OBSERVE_ONLY'`, because `reason` is no longer what the outcome reads. X2 is as written.
     - Astra seat 2's proof is not added: same finding as Astra 1's, and its path works only in its scratch folder.
2. The six edits in `createGuard`, as above.
3. `keepProfile`, as above.
4. `visit`, as above.
5. The data file: exactly the six entries.
6. `limits-guard.test.mjs` 6a9: `methods` gains `failed`, `open`. `limits-live.test.mjs` 6a5: the stand-in guard becomes `{hisClick(){},failed(){}}`; its assertion is unchanged.
7. `index.js`, file map, every limits file one at a time, harness, hosting, `git diff --check`.

## Must not change
- **`limits-guard.mjs`:** in part A, everything from line 25 to the end of `removeMade`. In part B, only the five named parts, by the six edits. `route`, `attach`, `protect`, `watch`, `inspect`, `leave`, `operate`, `structure`'s lists. No new export.
- **`limits-guard-live.mjs`:** only `keepProfile`'s three lines; the other 59 entries.
- **`limits-live.mjs`:** only `visit` and `visiting`. `once`; the order of stops in `visit`, `sign`, `ready`; `liveIO` · `renew`; `command`; the printer. A window is never reopened.
- **Rounds 1–3's lists and table rules, whole.** No new host, read row, vocabulary word, outcome code or store key. `INTERRUPTED`, `UNROUTED`, `REQUEST_UNCERTAIN` and FAILED all exist.
- **One new export, argued:** `approvedTexts` from the new data file, because a file cannot hold its own fingerprint.
- **The look:** the two words, the two Escapes and their 10 s bounds, `readSession`, `checkLook`, `lookStep`, the look's lifetime. No press, navigation or look is added (D4160). The prompt check only removes the drain and the look on a stop.
- **Tests:** none deleted or weakened. Existing test text changes only as listed: four `null`s, 6a5's stand-in, 6a9's pin, `limits-approved.test.mjs`.
- No script writes the records on D.

## What each reader should look at
- **Astra, seat 1 (the saved record):**
  - After every new stop (W1–W13, the proofs): `signins`, `observations`, `pins`, `lookAddress`, the evidence journal, and the renewal's held stamp when the checked prompt throws inside `renew`.
  - What is on disk when a finished command reads FAILED.
  - A rerun restores.
  - The guard now imports the data file at run time, and only data loads.
  - Both tables against an independent count, on both line endings.
- **Astra, seat 2 (every route):**
  - Every route to a prompt reaches the checked prompt: `signin`, `signin-data`, `ready` from observe, bind and before-record, the renewal.
  - Every way out of `visit`.
  - Each refusal keeps its code, letter and status when all windows are open and no guard failed.
  - Variants: C for B; two windows gone; one gone and another's guard failed; a guard failing in its own prompt, mid-command, and after the last touch; a close between a prompt and the next touch.
  - The tests that cut `visit`'s text out of the file.
  - For the checker: a plant on a part's first and last line, between parts, in `(head)` and `(end)`, in an import; and each rule switched off in turn.
- **Fable (the design):**
  - Is "the window's own word, at every prompt's return and every way out" the right shape?
  - FAILED on a finished command.
  - Does turning a named stop into `INTERRUPTED` when that window is gone ever hide a real stop?
  - The limits above.
  - The cut of `createGuard`.
  - `structure` staying in the guard's file.
  - Whether a renewal can still ride along unread.
  - D4160 and D4128.
- **Security Opus:**
  - `failure` is written at three sites and read only by `failed()`; no decision reads it; the diff is insertions only.
  - Can a page set, clear or forge the mark, or make `open()` false (a page closing its own tab)?
  - The handle leaks no browser object.
  - Changing what `limits-guard.mjs` does with no entry renewed: text between parts; a second `fail` declared later, which hoisting would let replace the first (refused in my probe); an assignment to `fail` from another part; a byte-order mark; U+2028.
  - The data file can run nothing (D1).
  - The rules can only turn a stop into another stop, or DONE into FAILED.
  - No test weakened, the three proof changes included.

## Browser runs for the host, once the PC is free
1. **On f5d400f789 first, to confirm my by-reading cases:**
   - **W9:** `signin A` on a fresh chain, the guard tripped at its own prompt (`context.browser`). I predict `INTERRUPTED A` today; after: `UNROUTED A FAILED`, no stamp.
   - **W11:** A's guard tripped during the admin identity read after B's prompt (`holdWho`). I predict a stop that is not FAILED today.
   - **W13:** the guard tripped right after `leave` returns. I predict DONE today.
2. **After part A:** every file that calls `structure` (32), one at a time. `limits-approved` 37/37. `limits-acting` 6a6 with the new module.
3. **After part B:**
   - `limits-window` W1–W8, unchanged text; all must pass (W7 by its letter).
   - **W10:** at B's prompt, A's guard fails and B is closed → `UNROUTED A FAILED`.
   - **W12 a/b:** the renewal prompt (the round-3 window probe's P9/P10 as tests) → `INTERRUPTED A` / `INTERRUPTED B`, with B's data stamp still retired.
   - `astra-fix2-436`; `limits-guard.test` 6a9.
   - `fable-fix3-456`: P1, P2a ×2, P2b, C1 changed, C2, P3 ×5, P4.
   - `security-fix3-456`: X1, X2.
   - Then all limits files one at a time, harness, hosting, GitHub.
4. **If he agrees, one check by hand:** stand-in only, a visible window closed by its X at a prompt → `STOPPED INTERRUPTED`.

## What I ran (no browser)
- `limits-approved.test.mjs`: 37/37 on the part A state and on the part B state, and on a CRLF checkout.
- Nine rules of `approvedParts` switched off in turn: all noticed.
- `limits-outcome` (stand-in windows): 13/13.
- 14 rules of the guard's mark and `visit` switched off in turn: 13 noticed. The one not noticed alone is the order inside the prompt check, because the exit rule decides again. M4 pins the behaviour, and W10 holds it in a browser.
- `limits-live.test.mjs`: 123/123.
- `security-fix2-436` 12/12, `security-look-436` 4/4, `security-fix1-436` 3/3.
- Astra 1's proof as written: 1/1.
- Seat 3's P3 ×5 as written, P4 with its two literals, and X2 as written: 7/7.
- The older test that runs `visit`'s text in a bare sandbox, replayed without its harness imports: as expected.
- The lists pass all four changed files.
- **Not run:** anything with a browser. W1–W13, 6a9 and the seats' window proofs are by reading. Also not run: the harness and hosting suites, and the folder as one process.

## My doubts
1. **No browser run.** The stand-in tests show the logic. That `context.pages()` drops the page on his X, and that W1–W8 pass unchanged, are for the host's runs.
2. **Round 3's shape is replaced, not patched,** in `visit`. If W1–W8 show a difference, the narrower variant is the fallback.
3. **Rule 4 drops the symptom code** when the named window is gone. I could not build a case where that hides a real stop while the window is open. A browser crash would also read `INTERRUPTED`.
4. **A plain close on the real portal might itself trip the guard** (round 3's doubt 4). The line would then read `FAILED UNROUTED`, the guard's own word. Only the sitting shows it.
5. **`open` on the handle and `visit`'s `open` parameter share a name.** Cosmetic; rename if Astra prefers.
6. **The data file's rule comment is a working rule.** It also belongs in the test's plan, and wording it is yours and Astra's.
7. **`structure` is one 443-line entry.** A list change renews it whole.
8. **Three reader proofs change by design** (C1, X1's fourth element, P4's anchor). Say so in the readers' briefs.

**Files** in `D:/raptor-work/462/rethink/`:
- hook.mjs
- analyse.mjs
- tools/approved-parts.new.txt
- tools/visit.new.txt
- tools/table.mjs
- tools/build-a.mjs
- tools/build-b.mjs
- tools/compare-base.mjs
- tools/probe-a.mjs
- tools/probe-b.mjs
- tools/probe-controls.mjs
- tools/probe-vm.mjs
- tools/mutate.mjs
- tools/run-mutations.sh
- tools/crlf.mjs
- out/partA-limits-guard.diff
- out/partA-limits-approved.mjs
- out/partB-limits-guard.diff
- out/partB-limits-guard-live.diff
- out/partB-limits-live.diff
- out/partB-limits-live.mjs
- out/partB-limits-approved.diff
- out/tests-limits-approved.diff
- out/tests-limits-live-6a5.diff
- out/limits-approved.test.mjs
- out/limits-outcome.test.mjs
- partA/ (the part A state of the two files)
- copy/ (the part B state, with `r4-outcome.test.mjs`, `r4-fable-p3p4.test.mjs`, `astra1-fix3-456.test.mjs`)

**Walk:** not performed (design) · **Changes:** none in the project · **Rulings:** none