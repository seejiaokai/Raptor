# Verdict

Revise part B as below: one rule for the line that never replaces what the command found, and one check directly before each save. Cases 1–4, 7–12, 14 and 15 are closed on stand-in windows; 5 and 6 stay named limits; 13 is a correct stop with a note for him. Nothing was run in a browser.

I ran on Fable 5.2 (claude-fable-5-2); I cannot read my thinking level from inside. I changed nothing in the project (`git status` in Raptor-trial329 is clean) or in any reader's copy. All work is in `D:/raptor-work/492/partB/`. The guard's six edits, `keepProfile`'s three lines and the table are untouched.

## 1. The rule, and the code

**I take your "never replaces" rule, with two narrowings.**

- **Three first-hand things make the line, and none replaces another:** each guard's own failure mark, the stop the command itself met, and whether each window is open.
- **Order:** every tripped guard first (`FAILED`, its own code and letter), then the command's own stop under its own code, then every window closed without a trip (`INTERRUPTED`). The first is the headline; the rest go in `later`, each once.
- **Why the command's stop goes before the closed window:** the other order invites a plain rerun, and case 7 cannot survive one.
- **Narrowing 1:** an error with no code of its own (raw, or `INTERNAL`) is not printed once a window has spoken; it rides as `cause`. With every window sound it passes on untouched, the same object.
- **Narrowing 2:** once the check at a prompt has stopped the command, whatever comes out is that stop, perhaps renamed on its way, so its code is not used (case 10).
- **When it asks:** at each prompt's return (as designed); directly before each save, where a tripped guard stops the save (new); on every error out; once more on a finished command.

**`limits-live.mjs` · `visit`** (whole; `visiting` stays the design's body plus the lines below):
```js
// Each window answers for itself, first-hand: failed() is the code its own guard closed it with,
// open() whether its first page is still there. The outcome line never replaces what the command
// found with a conclusion about a window: it adds what each window says of itself.
export async function visit(io,profiles,op,letter,open,wait,flags=[]) {
  const handles=new Map()
  const word=(code,handle,status)=>Object.assign(new Refusal(code,handle.letter),{status})
  // In the order opened: each tripped guard by its own code, then each window closed with no trip.
  const tripped=()=>[...handles.values()].filter(h=>h.failed()).map(h=>word(h.failed(),h,'FAILED'))
  const shut=()=>[...handles.values()].filter(h=>!h.failed()&&!h.open()).map(h=>word('INTERRUPTED',h))
  let asked=false
  // The whole line. Tripped guards lead. Then the command's own stop, unless it has no code of its
  // own or the check at a prompt made it (what comes out then is that stop, perhaps renamed on its
  // way). Then what that stop carried, then the closed windows. Nothing is listed twice.
  const line=error=>{
    const refusal=error instanceof Refusal
    const seen=new Set()
    const [first,...later]=[...tripped(),...(refusal&&!asked&&error.code!=='INTERNAL'?[error]:[]),
      ...(refusal&&error.later||[]),...shut()].filter(x=>!seen.has(x.code+' '+x.letter)&&seen.add(x.code+' '+x.letter))
    const stop=withLater(first,[])
    stop.later=later
    stop.cause=error
    return stop
  }
  // When a prompt returns, nothing touches a window until every one opened so far has answered.
  const prompt=wait&&(async a=>{
    await wait(a)
    const [first]=[...tripped(),...shut()]
    if(first) {
      asked=true
      throw first
    }
  })
  let result
  try {result=await visiting(io,handles,op,letter,open,prompt,flags)}
  catch(error) {throw tripped().length||shut().length?line(error):error}
  // A guard that tripped after the last save.
  if(tripped().length) throw line()
  return result
}
```
The local is named `refusal` because the lists reserve `own` in this file; my first draft was refused for that.

**The one check, beside `accountIndex`:**
```js
// Asked directly before each save of a success: a window whose guard has tripped stops the save,
// by that guard's own code. It reads this run's handles only and asks the browser nothing.
function unfailed(io) {
  for(const a of users) {
    const code=profileAt(io,a)?.failed()
    if(code) throw Object.assign(new Refusal(code,a),{status:'FAILED'})
  }
}
```
It is synchronous and sits on the line before each put, so nothing can run between. A closed window does not stop a save.

**The save points** (each `+` is one added line):

| Function | Line added before | Why this function |
|---|---|---|
| `liveReads` · `session` | `store.put('lookAddress',addressKey(io))` → `unfailed(io)` | the address confirmation is saved here |
| `liveReads` · `beforeRecord` | `store.put('cBefore',…)` → `unfailed(io)` | the one-time record |
| `liveIO` · `dataStamp` | `stamps[letter]={maker,data:held.get(p)}` → `unfailed(disk)` | the held database stamp goes back here after a renewal |
| `visiting` · `sign` | the second `visitStore.put('signins',prior)` → `unfailed(io)` | the earned stamp |
| `visiting` (observe) | `visitStore.put('observations',observations)` → `unfailed(io)` | the observation |
| `visiting` (bind) | `{approve:io.approveBindings}` becomes `{approve:io.approveBindings,before:()=>unfailed(io)}` | hands the check to the save's own lock |

**`limits-lib.mjs`** (the accounts are saved and the approval spent inside this lock, and this file cannot reach the handles, so the caller passes its check):
```js
async function approveSet(io,binding,approve,replace,before) {
  …
    if(io.liveReads) need(approve===io.approveBindings,'NOT_APPROVED')
    // The caller's own check of its windows: once before the approval is spent, once before the save.
    before?.()
    need(typeof approve === 'function' && await approve(structuredClone(proposed)) === true,'NOT_APPROVED')
  …
    before?.()
    if (!previous || replace) io.store.put('pins',proposed)
  …
export const bindAccounts = (io,binding,{ approve,before } = {}) => approveSet(io,binding,approve,false,before)
```

Size against the design's end state: `limits-live.mjs` +40 −24, `limits-lib.mjs` +5 −2. No new host, read row, vocabulary word, outcome code or store key. No press, navigation or look.

## 2. The fifteen cases

| # | Now says | On disk | Rerun, or the recovery |
|---|---|---|---|
| 1 | `FAILED UNROUTED B` | accounts not saved; approval spent (unspent if the trip came before it was used) | plain rerun says `NOT_APPROVED` and writes a new proposal. Recovery: a fresh approval by hand, then bind (shown: DONE) |
| 2 | `FAILED UNROUTED A` | no one-time record | rerun writes it (shown) |
| 3 | `FAILED UNROUTED A` | stamp not earned | rerun the sign-in |
| 4 | `FAILED` with the guard's code | no observation | rerun observe |
| 5 | limit: `DONE OK A`, exit 0 | all saved | nothing to recover |
| 6 | limit: `STOPPED INTERNAL` | nothing new | rerun works; tell the agent first |
| 7 | `STOPPED UNEXPLAINED_DIFFERENCE A`, then `FAILED INTERRUPTED A` | nothing | no rerun; tell the agent |
| 8 | `FAILED UNROUTED A`, then `FAILED UNEXPLAINED_DIFFERENCE A` | nothing | as 7 |
| 9 | `STOPPED BINDING_MISMATCH B`, then `FAILED INTERRUPTED B` | nothing | rerun shows the mismatch again |
| 10 | `STOPPED INTERRUPTED A` | B's database stamp retired | rerun with `--signin` |
| 11 | `STOPPED INTERRUPTED A`, then `FAILED INTERRUPTED B` | nothing | rerun |
| 12 | `FAILED` first cause, then a `FAILED` line for each other failure | nothing | tell the agent |
| 13 | `FAILED UNROUTED A` (unchanged, correct) | nothing | tell the agent he closed it |
| 14 | `STOPPED INTERRUPTED A`, whatever the wording | nothing | rerun |
| 15 | one `FAILED REQUEST_UNCERTAIN B` | nothing | tell the agent he closed it |

"Nothing" means the command's own result; a sign-in stamp earned earlier in the same command stays.

## 3. Tests for Astra to write first

References: `D:/raptor-work/492/partB/raptor-port/scripts/limits/r4b-outcome.test.mjs` and `r4b-saves.test.mjs`. Today is f5d400f789. None of these needs a browser. On today's code each fails with the wrong line or the wrong disk state, not a missing member.

**`limits-outcome.test.mjs`:** keep the design's M1 ×4 and M2; V0–V11 replace its M3 ×7 and M4.

| Test | Today | After |
|---|---|---|
| V0 all windows sound | passes (control) | the same object comes out |
| V1 at a prompt | command finishes, stamp earned | `INTERRUPTED A` / `UNROUTED A FAILED`; drain and look never run |
| V2 prompt's own error | raw error, window open or gone | open: same object; gone: `INTERRUPTED A` with the error as `cause` |
| V3 cases 7, 8 | `UNEXPLAINED_DIFFERENCE A` alone | plus `INTERRUPTED A`; tripped: `UNROUTED A FAILED` then the difference |
| V4 case 10 | no check at the prompt | `INTERRUPTED A`; control `ACCOUNT B` |
| V5 case 14 | raw error | `INTERRUPTED A` for three wordings |
| V6 case 15 | `INTERNAL A`, `REQUEST_UNCERTAIN A` | one `REQUEST_UNCERTAIN A FAILED` |
| V7 case 12 | `REQUEST_UNCERTAIN A`, no `UNROUTED` | `UNROUTED A FAILED`, then `REQUEST_UNCERTAIN A`, `INTERNAL A` |
| V8 case 3 | finishes, stamp earned | `UNROUTED A FAILED`, stamp not earned |
| V9 after the save | finishes | trip: `FAILED`, stamp saved; closed only: finishes |
| V10 two windows at a prompt | no check | six rows, e.g. `UNROUTED A FAILED` + `INTERRUPTED B` |
| V11 cases 9, 11 | `BINDING_MISMATCH B` alone | plus `INTERRUPTED B`; raw with both gone: `INTERRUPTED A` + `INTERRUPTED B` |

**`limits-saves.test.mjs`** (new; real guard, records read back from a second disk store):

| Test | Today | After |
|---|---|---|
| S1 case 1 | DONE, accounts saved, nothing said | `FAILED UNROUTED B`; no accounts, approval spent; rerun `NOT_APPROVED`; fresh approval → DONE |
| S2 trip before the approval is used | DONE | `FAILED UNROUTED B`, approval unspent; rerun DONE |
| S3 case 2 | DONE, record written | `FAILED UNROUTED A`, no record; rerun DONE |
| S4 first look | address confirmed | `FAILED`, address not confirmed |
| S5 renewal | stamp put back | `FAILED UNROUTED C`, stamp stays retired |
| S6 each save has the check on the line before it | fails | passes |

**Browser tests for the host:**
- W1–W8 unchanged text.
- W9 quiet and W9 with a load in flight: `UNROUTED A FAILED` at once, no stamp.
- W10: `UNROUTED A FAILED` with `INTERRUPTED B` in `later`.
- W11: `UNROUTED A FAILED` first.
- W12 a, b, and c (case 10, for B and for C): `INTERRUPTED` for the closed window.
- W13: now `UNROUTED A FAILED` with the stamp **not** saved.
- W14, W15: unchanged.
- New W16 (case 4): trip during observe's last drain → `FAILED`, no observation.
- New W17 (case 7) with its open-window control.
- New W18 (case 14): quiet close mid-command, both wordings → `INTERRUPTED`.
- A page that sends a request as it closes, closed by him and by the command: record what prints.

**Existing text that changes:**
- `limits-live.test.mjs` 6a5: the stand-in guard gains `failed(){}` and the window one stable page; assertion unchanged.
- `limits-guard.test.mjs` 6a9: as the design.
- `fable-fix3-456` C1: I expect it to pass as round 3 wrote it, since the look's code leads again. I could not see that file.

## 4. Table entries and files

**Renewed entries, still exactly six:** `createGuard / failure` (new), `/ fail`, `/ readStates`, `/ requestStates`, `/ (end)`, and the live file's `keepProfile`. `limits-approved` passes 37 of 37 on the revision.

**Astra may change:**
- `limits-guard.mjs`, `limits-guard-live.mjs`, `limits-approved.mjs`: as the design, nothing more.
- `limits-live.mjs`: `visit`, `visiting` (three places), new `unfailed`, one line each in `liveReads` · `session`, `liveReads` · `beforeRecord`, `liveIO` · `dataStamp`. Not `command`, the printer, `renew` or `once`.
- `limits-lib.mjs`: `approveSet`, `bindAccounts`.
- Tests as in section 3, `index.js`, the file map.

One constraint: `astra1-fix9read-412` runs `visit` in a bare sandbox with no `withLater` and no `unfailed`. It passes because neither is reached until a window has spoken or a save is due. Keep that.

## 5. Lines for the sitting notes (draft)

1. Read every line a command prints. The first is the result. Any line after it begins FAILED and names one more thing that was also true.
2. `INTERRUPTED A` (or B, C) alone: that window was closed and its stop had not tripped. If you closed it, run the same command again. If you did not, stop and tell the agent.
3. Any line that begins FAILED: stop and tell the agent before running anything. `FAILED UNROUTED` or `FAILED REQUEST_UNCERTAIN` means the stop in that window tripped and shut the window itself.
4. If you had just closed that window yourself, say so. While a page is loading, the stop cannot tell your close from a request it never checked. Close a window only while a command waits for Enter.
5. Another code first, then `FAILED INTERRUPTED B`: the command stopped for the first line's reason and window B was also closed. Tell the agent both lines; do not rerun on your own.
6. A command whose first line is FAILED did not save its result. On `bind`, a used approval stays used: the next `bind` says `NOT_APPROVED` and needs a new approval.
7. Rarely the stop trips just after the save. Then a rerun says `NOT_APPROVED` or `C_BEFORE_RECORD`. Tell the agent; a new approval and one more `bind` settles it either way.
8. `STOPPED INTERNAL`, above all as a window opens: stop and tell the agent.

## 6. What it does not close

1. **Case 5.** `visit` has returned before the windows close. Closing it takes four lines in `command`'s `finally`, using the close-failure path: it then prints `DONE OK A` and `FAILED UNROUTED A`, exit 1 (shown on the reader's probe). Written strictly it breaks 11 existing tests in three files whose stand-in handles have no `failed`; with `handle.failed?.()` none change. It is outside this brief's limits, so it is your call. The lines are in `tools/apply.mjs --command`.
2. **Case 6.** No handle exists and nothing outside `openProfile` can ask that guard. Closing it needs two lines in `openProfile`'s catch and a seventh table entry, which D4245 does not cover. I do not think it is needed: `INTERNAL` already means stop and tell.
3. **Case 13.** The line is the stop's own answer; note 4 covers it.
4. **A trip between a save and the command's end** still reads FAILED with the work saved (the lock's release, a few milliseconds). Note 7.
5. **The design's limits that stay:** a close with a database read in flight reads `FAILED REQUEST_UNCERTAIN`; only the database tab closed; the acting commands.
6. The look and evidence records the policy writes as it goes are not checked; that file is frozen.

## 7. Doubts

1. **No browser run.** Cases 11 and 14 rest on `open()` already being false when the browser's error surfaces.
2. **His own close outside a prompt now leads with the symptom** (a look code, `ACCOUNT`) and shows the close on line two. I chose by the case that cannot be recovered.
3. **Every further line prints FAILED** (the printer), so his own close reads `FAILED INTERRUPTED B` there. One token in the printer would fix it; it is on the must-not-change list.
4. **A codeless error is hidden when a window has spoken.** A real fault that coincides with a closed window shows only on the rerun.
5. **`asked` rests on my reading** that nothing on the prompt's way out swallows its stop. `inspect` renames it; `check`'s restart cannot match because of that rename.
6. **The check before a renewed stamp goes back can itself be renamed `ACCOUNT`** inside a full check. The line still leads with the tripped guard, with `FAILED ACCOUNT B` after it.
7. **`before?.()` is optional** so the offline callers stay as they are; S6 pins that `visiting` passes it.
8. **The check before the approval is spent (S2) is one line beyond the cases.** Drop it for the smallest diff.

## 8. What I ran (stand-ins only, through the PC lock)

- **My tests:** `r4b-outcome` passes 1 of 12 on today's code, 3 of 12 on the design, 12 of 12 on the revision. `r4b-saves` passes 0 of 6, 0 of 6, 6 of 6.
- **The lists over every module:** pass, each planted line caught, after the rename.
- **`limits-live.test`:** 123 of 123 with 6a5 changed. **`limits-approved`:** 37 of 37.
- **The design's own `limits-outcome`:** 13 of 13 on the design; 9 of 13 on the revision (the four M3 tests this replaces).
- **30 existing no-browser files, 452 tests:** all pass on the revision.
- **The readers' probes** (`attach`, `bind`, `bindDisk`, `extra`, `renew`, `renewDisk`, `obs`) and the host's objections file: outcomes as in section 2.
- **The optional `command` change:** my tests 18 of 18; `limits-live.test` 115 of 123, `astra-fix6read-412` 2 of 4, `astra-fix7read-412` 2 of 3.
- **Not run:** anything with a browser; 13 older no-browser files that touch none of this code; the harness and hosting suites.
- **Two things to know:** one batch held the PC lock about two and a half minutes, over your one-minute mark. The readers' three disk probes left small folders in the OS temp folder, which I did not delete.

**Files** in `D:/raptor-work/492/partB/`:
- `tools/visit.new.txt`
- `tools/apply.mjs`
- `tools/lists.mjs`
- `raptor-port/scripts/limits/limits-live.mjs` and `limits-lib.mjs` (left in the revised state)
- `raptor-port/scripts/limits/r4b-outcome.test.mjs`
- `raptor-port/scripts/limits/r4b-saves.test.mjs`
- `raptor-port/scripts/limits/limits-live.test.mjs` (6a5)
- `out/` (results by state: `base-`, `design-`, `revised-`, `command-`)

**Walk:** not performed (design) · **Changes:** none in the project · **Rulings:** none