<!-- [DB-LIMITS-TEST], fix round 5: the fix after round 4's blind reads. A fresh Fable's design (chat 497, 20 Dec 26), saved whole. The host ran the 24 browser window tests (W1-W18) on its prototype: all pass. The reads: briefs/2026-12-20-db-limits-round4-reads.md -->
# Verdict

**One fix, in `limits-live.mjs` only (+47 −17 lines), closes findings 1, 2 and 3 with one rule; finding 4 rides on two separable lines; finding 5 is three test-only edits. The safety stop, the guard files, the approved table, every save, press, navigation and look are untouched. I think round 4's design is right; its one exception was wrong, and the rule stopped at `visit`'s door.**

I run on Fable 5.2 (claude-fable-5-2); I cannot read my thinking level from inside. I changed nothing in `Raptor-trial329` (`git status` clean) or in any reader's copy. All work is in `D:/raptor-work/497/design/`.

**One thing I got wrong, told plainly:** one of my batches included `fable-fix2-436.test.mjs`, which I had wrongly listed as a no-browser file. Its five tests V1–V5 started a hidden test browser against the made-up local server (127.0.0.1 only; the fixture blocks every other address). They passed. Nothing else I ran opens a browser.

## 1. The cause, and the rule

**Cause.** The outcome is put together in three places, each by its own habit:
- `visit` · `line` treats a stop with no code of its own as "nothing found" once any window has spoken, and it cannot hear a window that failed to open, because that window has no handle (findings 2, 3).
- `command` · `finally` prints what closing found straight away, outside the line, so the stop's own line still carries its instruction to retry (finding 1).
- The printer prints every further line as FAILED, whatever status it was given (finding 4).

**The rule.** A command's outcome is one ordered list of first-hand facts, printed in one place:
1. every tripped guard, FAILED, by its own code (those found while closing first);
2. the command's own stop under its own code;
3. what that stop carried;
4. a stop with no code of its own as `INTERNAL` under its window's letter — **never dropped**, except the browser's own two sentences for a closed window (`Target page, context or browser has been closed`, `maybe frame was detached?`), and never for a window that failed to open;
5. each window closed without a trip, `INTERRUPTED`.

Each line is printed under its own status, and **an instruction to retry is printed only on a line that stands alone**.

So the exception is cut to the two sentences. Any other wording, or none, leads to `STOPPED INTERNAL` first: stop and tell.

**What it does not close**
- A window whose guard trips while it opens still reads `INTERNAL`, not its guard's code. With every other window sound it still reads `STOPPED INTERNAL A` under the command's letter (round 4's case 6, the same object passed through).
- A trip found while a refused command closes still prints its FAILED line **above** the stop (Fable's F1). I kept that order: it is `visit`'s own order and `6a13` pins it. The notes change instead.
- **Part two:** no, my change does not close "an acting command prints DONE over an earlier, unnoticed trip". It needs the closing check to list every tripped guard and the printer to drop repeats, about three more lines, and it changes `round`'s lines. Left out as told.
- `round`, `send` and `kit` print some result lines themselves; the retry rule is not applied inside those.

## 2. The exact code (`limits-live.mjs`; no other source file)

Prototype: `D:/raptor-work/497/design/raptor-port/scripts/limits/limits-live.mjs` (base beside it as `limits-live.base.txt`; `tools/apply.mjs` makes one from the other by exact anchors).

**`visit`, whole** (`visiting` is unchanged):
```js
export async function visit(io,profiles,op,letter,open,wait,flags=[]) {
  const handles=new Map()
  // A window that fails to open leaves no handle to answer for it. Remember whose opening it was.
  let opening
  const watched=async(a,options)=>{
    opening=a
    const handle=await open(a,options)
    opening=undefined
    return handle
  }
  // Ask each window once per check. Keep opening order within each group.
  function windows() {
    const trips=[],shut=[]
    for(const handle of handles.values()) {
      const code=handle.failed()
      if(code) trips.push(Object.assign(new Refusal(code,handle.letter),{status:'FAILED'}))
      else if(!handle.open()) shut.push(new Refusal('INTERRUPTED',handle.letter))
    }
    return {trips,shut}
  }
  let promptStopped=false
  const prompt=wait&&(async a=>{
    await wait(a)
    const {trips,shut}=windows()
    const [stop]=[...trips,...shut]
    if(stop) {
      promptStopped=true
      throw stop
    }
  })
  // The browser's own two sentences for a window that closed, also inside a failure that wrapped one.
  function closedWording(error) {
    for(let depth=0;depth<9&&error instanceof Refusal&&error.code==='INTERNAL';depth++) error=error.cause
    return !(error instanceof Refusal)&&typeof error?.message==='string'&&
      /Target page, context or browser has been closed|maybe frame was detached\?/.test(error.message)
  }
  function line({trips,shut},error,met=true) {
    // An account check can rename a prompt stop. Only an independent refusal adds a reason.
    const refusal=error instanceof Refusal
    const coded=refusal&&error.code!=='INTERNAL'
    const found=coded&&!promptStopped?[error]:[]
    const carried=refusal?error.later??[]:[]
    // A stop with no code of its own stays on the line as INTERNAL. Only the browser's own sentences
    // for a closed window are left to the windows, and never for a window that failed to open.
    const unknown=!met||coded||promptStopped||!opening&&closedWording(error)?[]:
      [new Refusal('INTERNAL',opening??(refusal&&error.letter||letter))]
    const seen=new Set()
    const [first,...later]=[...trips,...found,...carried,...unknown,...shut].filter(x=>{
      const key=x.code+' '+x.letter
      if(seen.has(key)) return false
      seen.add(key)
      return true
    })
    const stop=withLater(first,[])
    stop.later=later
    stop.cause=error
    return stop
  }
  let result
  try {result=await visiting(io,handles,op,letter,watched,prompt,flags)}
  catch(error) {
    const state=windows()
    if(!state.trips.length&&!state.shut.length) throw error
    throw line(state,error)
  }
  // A trip can follow the last save, while its lock is being released.
  const state=windows()
  if(state.trips.length) throw line(state,undefined,false)
  return result
}
```
- `unknown` sits after `carried` so a FAILED `INTERNAL` the stop carried is never lost to the plain one of the same letter (V6's last row).
- `closedWording` follows `cause` because `followedBy` and `withLater` wrap the browser's sentence in `INTERNAL` (W14 and W15's real path).

**`command`, three edits**
```js
  let completed,refused=false,stop          // was: let completed,refused=false
```
```js
  } catch(error) {
    refused=true
    stop=error                              // added
    if(op==='round') {
```
```js
      if(typeof refused==='object') refused.later.push(...closeFailures)
      else if(refused&&stop&&typeof stop==='object') {
        // The stop stays the caller's exception. The printer puts these lines before it.
        command.completions??=new WeakMap()
        command.completions.set(stop,{closeFailures})
      } else if(refused) {
        for(const error of closeFailures) log(outcome('FAILED',error.code,error.letter,0,true))
      } else {
```
`close` is untouched. The `else if(refused)` branch is today's text, kept only for a thrown value that is not an object.

**The printer's `catch`, whole**
```js
  Promise.resolve().then(()=>command(process.argv.slice(2))).then(print).catch(e=>{
    // One list, printed here only. What closing found leads a stop and follows a finished command.
    const completion=command.completions?.get(e),done=completion?.completed
    const later=e instanceof Refusal&&e.later||[]
    const code=e instanceof Refusal?e.code:'INTERNAL'
    // Only a line that stands alone may carry an instruction to retry.
    const alone=!completion&&!later.length
    if(done) print(done)
    for(const error of completion?.closeFailures??[]) log(outcome('FAILED',error.code,error.letter,done?.count,true))
    if(!done) {
      if(process.argv.at(2)==='remove'&&e.code==='NO_BINDING') log('STOPPED NO_BINDING. Use abandon-local for the test profiles only.')
      else if(e instanceof Refusal&&e.code==='ROUTE_CLOSED'&&e.line) log('STOPPED '+e.line)
      else log(outcome(e.status==='FAILED'?'FAILED':'STOPPED',code,e.letter??account,undefined,!alone&&code==='DATA_SIGNIN_NEEDED'))
    }
    if(e instanceof Refusal){
      if(e.connectionUnconfirmed) log('The connection could not be confirmed. Stop and tell the owner.')
      // In the commands that only read, each further line keeps its own status.
      const reads=visits.includes(process.argv.at(2))
      for(const error of later) log(outcome(reads&&error.status!=='FAILED'?'STOPPED':'FAILED',error.code,error.letter,0,true))
    }
    process.exitCode=1
  })
```
- `outcome` in `limits-privacy.mjs` is not changed. Its fifth argument is used only for a `DATA_SIGNIN_NEEDED` headline that has company, where it changes nothing but the tail.
- **Finding 4 is the `reads` line and its use in the loop.** To leave it out, keep today's `log(outcome('FAILED',error.code,error.letter,0,true))`; nothing else depends on it.

## 3. Each finding

| # | Result | What he sees |
|---|---|---|
| 1 | **Closed.** What closing found is handed to the printer, which prints it first and then the stop with no instruction. Holds for a trip, an ordinary close error, and any further line. | `FAILED UNROUTED A 0 results/` then `STOPPED DATA_SIGNIN_NEEDED A 0 results/` |
| 2 | **Closed.** An opening that fails is the command's own stop under the opening window's letter, whatever the wording. | `STOPPED INTERNAL C 0 results/` then `STOPPED INTERRUPTED A 0 results/` |
| 3 | **Closed by the same lines as 2.** | `STOPPED INTERNAL A 0 results/` then `STOPPED INTERRUPTED A 0 results/`; nothing saved |
| 4 | **Closed if the two `reads` lines are taken** (recommended, separable). First look's commands only. | `STOPPED INTERRUPTED A` then `STOPPED INTERRUPTED B` |
| 5 | **Closed, test-only.** P3's control asks the lists alone; X2 cuts LF text and gains a control. | nothing |

Fable's F1 (order) is left: closed by note 4 below.

## 4. What is printed

Every line ends ` 0 results/` unless shown. "same" means letter for letter.

**The commands that only read** (`signin`, `signin-data`, `first-look`, `before-record`, `bind`, `observe`)

| Ending | Before | After |
|---|---|---|
| Clean | `DONE OK A` | same |
| Clean, a trip while closing (Case 5) | `DONE OK A` / `FAILED UNROUTED A`, exit 1 | same |
| Refused, plain | `STOPPED LOOK_BOX A` | same |
| Refused with the retry line, alone | `STOPPED DATA_SIGNIN_NEEDED A — run the same command with --signin.` | same |
| Retry line + a trip while closing | `FAILED UNROUTED A` / the retry line | `FAILED UNROUTED A` / `STOPPED DATA_SIGNIN_NEEDED A` |
| Retry line + a window's close error | `FAILED INTERNAL A` / the retry line | `FAILED INTERNAL A` / `STOPPED DATA_SIGNIN_NEEDED A` |
| Retry line + another window he closed | the retry line / `FAILED INTERRUPTED B` | `STOPPED DATA_SIGNIN_NEEDED A` / `STOPPED INTERRUPTED B` |
| Plain refusal + a trip while closing | `FAILED UNROUTED A` / `STOPPED LOOK_BOX A` | same |
| His own close, one window | `STOPPED INTERRUPTED A` | same |
| His own close, two windows | `STOPPED INTERRUPTED A` / `FAILED INTERRUPTED B` | `STOPPED INTERRUPTED A` / `STOPPED INTERRUPTED B` |
| His close + the command's own stop | `STOPPED UNEXPLAINED_DIFFERENCE A` / `FAILED INTERRUPTED A` | … / `STOPPED INTERRUPTED A` |
| A trip before a save | `FAILED UNROUTED A` | same |
| A trip + the command's own stop | `FAILED UNROUTED A` / `FAILED UNEXPLAINED_DIFFERENCE A` | `FAILED UNROUTED A` / `STOPPED UNEXPLAINED_DIFFERENCE A` |
| A trip + another window closed | `FAILED UNROUTED A` / `FAILED INTERRUPTED B` | `FAILED UNROUTED A` / `STOPPED INTERRUPTED B` |
| A trip just after the last save | `FAILED UNROUTED A`, work saved | same |
| Raw error, every window sound | `STOPPED INTERNAL A` | same |
| Raw error in the browser's two sentences + a closed window | `STOPPED INTERRUPTED A` | same |
| Any other raw error + a closed window | `STOPPED INTERRUPTED A` | `STOPPED INTERNAL A` / `STOPPED INTERRUPTED A` |
| Any other raw error + a trip | `FAILED UNROUTED A` | `FAILED UNROUTED A` / `STOPPED INTERNAL A` |
| An opening fails, every window sound | `STOPPED INTERNAL A` | same |
| C's opening fails, A closed | `STOPPED INTERRUPTED A` | `STOPPED INTERNAL C` / `STOPPED INTERRUPTED A` |
| C's opening fails, A tripped | `FAILED UNROUTED A` | `FAILED UNROUTED A` / `STOPPED INTERNAL C` |

Rows 10, 11, 13 and 14 change only with finding 4's two lines.

**The commands that act** (`round`, `send`, `kit`, `remove`, `readings`)

| Ending | Before | After |
|---|---|---|
| Clean; refused; refused with further lines; a trip while closing a finished command | as today, every further line FAILED | same |
| `DATA_SIGNIN_NEEDED` alone | the retry line | same |
| `DATA_SIGNIN_NEEDED` beside any other line | the retry line beside FAILED lines | `STOPPED DATA_SIGNIN_NEEDED A 0 results/` beside them |

That last row is the one change to the acting commands. It is finding 1's fault there too, and gating it would cost a line.

## 5. Tests

**Written and run:** `D:/raptor-work/497/design/raptor-port/scripts/limits/limits-outcome.test.mjs` (base beside it as `limits-outcome.base.txt`). On today's code 18 of 26 pass; on the fix 26 of 26. Each failure is on its own assertion.

| Test | Today | After |
|---|---|---|
| V12 (finding 3) the disk refuses the save, window closed too | `INTERRUPTED A` alone | `INTERNAL A` + `INTERRUPTED A`; control with the window open: the very same error |
| V13 (finding 2) B's opening fails, three wordings, A closed or tripped | `INTERRUPTED A` alone; `UNROUTED A` alone | `INTERNAL B` + `INTERRUPTED A`; `UNROUTED A FAILED` + `INTERNAL B`; control with A sound: same object |
| V5b any other wording, a thrown string, nothing, a bare `INTERNAL` | `INTERRUPTED A` alone | `INTERNAL A` + `INTERRUPTED A`; with a trip, `UNROUTED A FAILED` + `INTERNAL A` |
| P1 (finding 1) six rows through the real `command` and printer | retry line beside `FAILED UNROUTED A`, `FAILED INTERNAL A`, `FAILED INTERRUPTED B` | no retry beside any; alone, it is printed |
| P2 (finding 4) | `FAILED INTERRUPTED B` | `STOPPED INTERRUPTED B`; FAILED lines stay FAILED; finding 2's two lines as he reads them |
| P3 acting commands | retry beside a FAILED line | further lines still all FAILED; only the retry tail goes |

**Existing tests that change**

| Test | Change | Why |
|---|---|---|
| `limits-outcome` V2, middle row | `INTERRUPTED A` → `INTERNAL A` + `INTERRUPTED A` | a prompt's own failure with a window closed is finding 3's shape |
| `limits-outcome` V5 | keeps the two sentences and gains them wrapped in `INTERNAL`; `Error('other')` and the bare `INTERNAL` move to V5b | V5 pinned the exception |
| `limits-outcome` V6 | the stand-in `INTERNAL` is now built by the real `followedBy`, so it carries the browser's sentence as `cause`; a row with another wording expects `INTERNAL A` after | the rule reads the cause; the old stand-in had none |
| `fable-fix3-456` P3 control | `structure(guardFile,direct.text,null)` | S1; the security seat's proof now passes |
| `security-fix3-456` X2 | `.replaceAll('\r\n','\n')` on the source, one import, and a control: the same table with `sessions` and `profile` exchanged accepts the swap | Astra 1's proof now passes; on CRLF text without the LF step the new control fails, as it should (probed) |

**Must not change, and why they hold**
- `astra1-fix9read-412`, `astra1-fix8read-412`, `astra-fix6read-412`, `astra-fix7read-412`, `limits-live.test` 6a10, 6a12, 6a13, 6a15, and `limits-outcome` Case 5 ×3.
- `visit`'s new names are its own locals, and nothing new is reached until a window has spoken.
- `command` uses no new outside name (no `withLater`).
- The printer reads `visits`, which every cut that includes the printer already carries.
- All pass untouched.

**The readers' proofs, if they come into the tree**
- Astra 2's two and Astra 1's two pass as written.
- Fable's F2 passes as written.
- Fable's F1 needs the design's order: `['FAILED UNROUTED A 0 results/','STOPPED LOOK_BOX A 0 results/']`.
- Security's S2 needs `['INTERNAL A','INTERRUPTED A']`.

**Browser tests for the host** (none changes its expected text)
- `limits-window` W1–W18, all 24, as written. Watch W11, W14, W15 and W7: an extra `INTERNAL` in `later` would mean the browser used a third sentence. Report its wording before touching the regex.
- `fable-fix3-456` whole file; `security-fix3-456` X1; `fable-fix2-436` V1–V5; `limits-guard` 6a9; `limits-retry`; the seven `*-436` files that drive `visit` through the fixture.
- Optional new W19, **not run by me**. In the `windows492` hook change the insert to `await optionsForRun.opened?.(a,g,c);`, then:
```js
test('W19 A closed while B opens, in the browser’s own words',{timeout:60000},async t=>{
  const {open,options,stopped,run}=await setupWindows(t,'B')
  let wording
  options.opened=async(a,g,c)=>{
    if(a!=='B') return
    await open.admin().context.close()
    await c.close()
    await c.newPage().catch(error=>{wording=error.message;throw error})
  }
  await stopped(()=>run('observe','B'),'INTERNAL','B',undefined,[['INTERRUPTED','A',undefined]])
  assert.match(wording,/has been closed/)
})
```
  Today it should read `INTERRUPTED A` alone.

## 6. The sitting notes, corrected

1. Read every line a command prints, not only the first. A command can finish its work and still report a failure while closing its windows.
2. One line that ends "run the same command with --signin": do that. This instruction is only printed when nothing else was found.
3. One line, `STOPPED INTERRUPTED A` (or B, C), and you closed that window: repeat the command. If you did not close it, stop and tell me.
4. Two or more lines, or any line that begins `FAILED` (it can stand first or last): stop and tell me all the lines before trying again, even if you recognise one of them.
5. Close windows only while the command waits for Enter. Closing during loading can trip the safety stop or add a `STOPPED INTERNAL` line. Tell me if you just closed one.
6. A failure can happen immediately before or after a save. I will check what was saved before we repeat anything.
7. A used approval stays used. If another approval is needed, we will make a fresh one.
8. `STOPPED INTERNAL`, alone or with another line, above all while a window opens: stop and tell me. With a second line, its letter is the window it happened in; alone, it is the command's.

## 7. What I ran, and my doubts

**Runs** (each through the PC lock)

| Run | Result |
|---|---|
| `limits-outcome`, today's code and today's tests | 20 of 20 |
| `limits-outcome`, the fix and today's tests | 17 of 20 (V2, V5, V6, as designed) |
| `limits-outcome`, new tests, today's code | 18 of 26 |
| `limits-outcome`, new tests, the fix | 26 of 26 |
| `limits-saves`, `limits-live.test`, `limits-approved`, `astra-fix6read`, `astra-fix7read`, the four readers' proofs, `opus-492`, on the fix | 269 of 271; the two are F1 and S2, on order only |
| The three "observe C" sandbox tests, by name | 3 of 3 |
| P3 ×5 and X2 after their edits, by name | 6 of 6 |
| The lists over `limits-live.mjs` | pass; a planted line is caught |
| An earlier batch of seven files (38 tests) | 38 of 38; this is the one that started the hidden browser |

- **Not run:** W1–W18 and every other browser file, `limits-guard.test`, the harness and hosting suites.
- **Lock:** that seven-file batch held it about a minute. One probe waited about 17 minutes behind another chat; I did not go round it.

**Doubts**
1. **No browser run of the fix.** W11, W14 and W15 rest on the browser using one of the two sentences. If it uses a third, he sees an extra `STOPPED INTERNAL` and is told to stop: an unnecessary stop, never a hidden failure.
2. **Wording matching is back, in a narrow role.** That is the brief's own option, and an unknown wording goes to the safe side. It is the one thing I would put to him.
3. **Finding 4's lines change more than his own second window:** the command's own stop after a trip now reads `STOPPED`, not `FAILED`. The narrower token (`INTERRUPTED` only) is the alternative. I chose one rule; note 4 makes either safe.
4. **`opening` rests on nothing inside `visiting` catching a failed opening and going on.** Nothing does today.
5. **Two lines now always mean "stop and tell"**, including "sign-in needed and he closed another window", where a plain rerun would have been fine. It costs one round trip in a rare case.
6. **The order differs by command:** what closing found leads a refused first-look command and follows a refused `round`, as before.

**Files** in `D:/raptor-work/497/design/`
- `tools/apply.mjs`
- `tools/state.mjs`
- `tools/lists.mjs`
- `tools/probe-x2.mjs`
- `raptor-port/scripts/limits/limits-live.mjs` (left in the fixed state)
- `raptor-port/scripts/limits/limits-outcome.test.mjs`
- `raptor-port/scripts/limits/fable-fix3-456.test.mjs`
- `raptor-port/scripts/limits/security-fix3-456.test.mjs`
- `out/`

**Walk:** not performed (design) · **Changes:** none in the project · **Rulings:** none