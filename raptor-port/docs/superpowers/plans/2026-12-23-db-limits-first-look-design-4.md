# The first look's fourth design: one table and one tab — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

**For building, on his yes of 23 Dec 26 (D4383).** BUILT on 23 Dec 26 ("As built" at the end); its reads are open. The host's page first; the designer's own text, word for word, under it.

## The host's decisions

1. **Checked against D4383 by the real difference of the four product files.** Parts A, B, C1, C2, C3, C5 and C6 only make the stop stricter. No new server, no new question to the database, no longer wait, no other window changed, no browser wall taken down.
2. **C4 is NOT built.** At a trip just as the note is written, the run today prints `FAILED UNROUTED` alone; with C4 it would print `DONE`, then `FAILED UNROUTED`. That prints a `DONE` where none stands now. The designer calls it "neither"; the host reads D4383's "stricter only" strictly. So the last lines of `visit` stay as they are, and the note then says `OK` beside a `FAILED` line: a smaller fault left, and he is shown it. The lines count, not the note.
3. **What C4 held in the tests:** the list's check that the note holds the first line's code gets one named exception, mended on the builder's proof: a trip at the stop's last look before the note is saved, or straight after the save, gives exactly one line, `FAILED` with the stop's own code, beside one note `OK`. No other moment, line or note may differ. `standin1-design3-541`'s fourth test stands as "to do" with that reason.
4. **Part B's price, looked up again.** The recorder of 21 Dec listened to every frame that takes any address, an empty one's `about:blank` included (the builder's probe shows that the browser says so), and counted none in both sign-ins; and no second tab. So his real page held no frame of any sort that day.
5. **The builder is a fresh Opus,** from the copy `D:/raptor-work/541/design4/copy`: tests first, red on the code as it stands, then the text part by part.
6. **Turned expectations (D4303)** are told to him as section 8 has them, by D4383.
7. **Runs:** the six older window files that the designer did not run again on the last text, and the whole folder, once each on the final build.
8. **The readers:** a fresh security Opus and another fresh Fable, before he signs in. Astra's read of it is skipped, on his word (D4384).
9. **If the same kind comes back a third time,** the host puts to him that it is accepted in writing instead of fixed: the sealed window is what holds his sign-in (section 4).

---

## The designer's text

### The first look's safety stop, fourth design: why faults 2 and 4 keep coming back (chat 541, 23 Dec 26)

A fresh Fable, extra thinking, on his yes of 23 Dec 26 (D4383). Everything is in `D:/raptor-work/541/design4/copy`: product text and tests under `raptor-port/scripts/limits/`, differences in `round/out/diff/`, runs in `round/out/`. Nothing is written outside it. **The builder takes** the four product files (`limits-approved.mjs` among them), the eleven changed test files and the twelve new ones.

**Nothing in it is LOOSER.** Two readers' `--disable-site-isolation-trials` is not used: it takes down a browser wall.

### 1. The cause

1. Only the stop hands the browser an answer or a refusal, and only the sealed window keeps everything in. Both faults come from the stop asking the browser where it should ask itself.
2. Fault 2: at a report of the browser the stop asked "did I once allow this request to be sent?". The right question is "does what the browser says follow from what I last did with this request?".
3. Fault 4: the stop asked "did I hear anything leave on my line?". Its line reaches the sign-in tab's own page and nothing else, so the silence of a frame, a second tab or the browser's own network part was read as "nothing left".
4. Both questions give a list of bad cases. Each fix added the one case a reader had shown, and its test held that case at that door. Such a list is never whole, so the next reader found the neighbour.
5. The design turns both lists round: one table of the few things the browser may say after each thing the stop did, and one rule of what may be in the window. Everything else stops the run, and the tests are made from the table, cell by cell.

### 2. Fault 2 as a kind

**What the stop last did with a request** is one word, written by one function (`did`) straight before the stop does it. Until then the request is `held`.

| Deed | The states it covers (each is a row of the test) |
|---|---|
| `unjudged` | announced and never brought to the stop; reported and never announced |
| `held` | sent by the stop to a sign-in server, or to the extra server, with no answer yet |
| `refused` | refused unsent; a refusal the browser would not take; a send that failed; an answer kept back (a try he replaced); a redirect let go; a hand-over that failed; refused and brought again |
| `handed` | the server's answer handed over, or being handed; the stop's own blank page; handed and brought again |

**What the browser then says, and what the stop says to it.** First look only. `browserMay` in `limits-guard.mjs` is the table; `said` in `attach` is its one reader.

| The browser says | `unjudged` | `held` | `refused` | `handed` |
|---|---|---|---|---|
| answered | `UNROUTED` | `REQUEST_UNCERTAIN` | `REQUEST_UNCERTAIN` | nothing |
| finished | `UNROUTED` | `REQUEST_UNCERTAIN` | `REQUEST_UNCERTAIN` | nothing |
| failed, the cancel word (`net::ERR_ABORTED`) | nothing inside D4382's four fences, else `UNROUTED` | nothing | nothing | nothing |
| failed, the page's own rules (`csp`) | the same | nothing | nothing | nothing |
| failed, the word of the stop's own refusal (`net::ERR_FAILED`) | `UNROUTED` | `REQUEST_UNCERTAIN` | nothing | nothing |
| failed, any other word, or none | `UNROUTED` | `REQUEST_UNCERTAIN` | `REQUEST_UNCERTAIN` | nothing |
| redirected inside the browser | `UNROUTED` | `UNROUTED` | `UNROUTED` | `UNROUTED` |
| never anything | the wait waits | sign-in server: no wait; extra server: waits | taken: no wait; not taken: waits | no wait |

A cell that is not in the table trips. The last two rows are as built; the test now holds them for every state. The `handed` column is open on purpose: the browser can refuse an answer for many reasons of its own, and a request that is really sent is heard on the line.

**The readers' fix against the table.** "Did the stop hand this answer over" is right for answered and finished: it is the `handed` column. It leaves open a request never judged that is answered and never finishes, and a held or refused request that fails with a word of the internet: the browser dialled for it. A flag has no place for the next case. A table has a cell for it, or it trips.

### 3. Fault 4 as a kind

| What can have a line or a process of its own | Before | The design |
|---|---|---|
| The tab's own page | announced: the stop judges it; never announced: refused on the line; sent: heard, trips | the same |
| A plain frame | on the tab's line; the browser library lets a request of a frame that is already gone go on, asking nobody | may not be there: trips as it appears |
| A sandboxed frame; a frame from another site | its own line: no hold, no alarm, the start-up scripts often too late | the same rule |
| A second tab, a pop-up | its own line; its announced requests refused | the same rule |
| The reads' own tab | opened by the stop after the step; shows the database's answers, runs only the stop's own request; no line | the one further tab allowed, once the step has ended on its last answer; a frame in it trips |
| A background script | removed from the page; trips when it starts | the same |
| A prerendered page | trips by the report of its request | the same; not tried |
| The browser's own network part | on no tab's line | the three headers that order its reports are not handed on; else the sealed window only |

**What the stricter way costs.** A good sign-in whose page holds a frame or opens a tab ends `FAILED UNROUTED`, nothing sent, every time. Before, the frame's page was refused and the sign-in went on, or stopped by chance when the frame was dropped at once. His real page of 21 Dec held none of these: no cost unless Microsoft's page changes. Then he is asked.

### 4. What the stop's hearing can never promise

- **That nothing left.** It hears one line. The browser's own network part (reports, connections opened ahead, name look-ups, housekeeping) is on none.
- **That a trip came in time.** A trip is an alarm after the fact: a frame runs for some milliseconds before the window closes. With the lock taken away the stop tripped on a sandboxed frame in every run and nothing arrived, but it cannot promise that.
- **The sealed window alone holds** all of that. The stop's own promise is narrower and now exact: no `DONE` with anything in the window but the one tab, its one frame and the reads' tab, and none after a report the table does not allow.
- **Not added, as not worth a part:** a line for the reads' tab; a second way to hear of frames. **No guard is taken away.**

### 5. The text, in parts that come out alone

Character for character: `round/out/diff/*.diff`. `round/mutate.mjs` names the text that takes each part out.

**Part A, the table** (`limits-guard.mjs`). New `browserMay` before `createGuard`: the table above as a frozen value behind a function. New `createGuard.did` after `settle`:

```js
function did(event,deed) {
  if(policy?.prove&&event) event.deed=deed
}
```

`route`: `did(event,'handed')` straight before each of the policy branch's two `handler.fulfill`; `did(event,'refused')` before its `handler.abort()` of a redirect and before the `catch` block's `handler.abort()`. `attach`: `gaveUp`, `end` and the two listeners become `fenced` (the line alive, the step, the tab's own main frame), `wordOf` (the four sorts of word) and

```js
const said=(r,report)=>{
  const event=events.get(r)
  if(policy?.prove) {
    const cell=browserMay(routed.has(r)?event?.deed??'held':'unjudged',report==='failed'?wordOf(r):report)
    const code=cell==='fenced'?fenced(r)||'UNROUTED':cell
    if(code==='UNROUTED') fail()
    else if(code!==true) {failure??='REQUEST_UNCERTAIN';fail();reason='REQUEST_UNCERTAIN'}
  } else if(!routed.has(r)) fail()
  if(report==='answered') return
  if(event) {if(report==='failed') event.failed=true;event.open=false}
  pending.delete(r)
}
if(policy?.prove) c.on('response',x=>said(x.request(),'answered'))
c.on('requestfinished',r=>said(r,'finished'))
c.on('requestfailed',r=>said(r,'failed'))
```

Every other window reads a report as before.

**Part B, one tab, one frame** (`limits-guard.mjs`). `watch`: `if(policy?.prove) page.on('frameattached',fail)`. `attach`:

```js
let reads=0
c.on('page',p=>{
  if(policy?.prove&&(personal||!policy.settled()||reads++)) fail()
  interrupt()
  watch(p)
})
```

**Part C, the smaller ones,** each alone:

| | Where | Text |
|---|---|---|
| C1 reports | `route`, the last `fulfill` of the policy branch | in a first look `handler.fulfill({response,headers})`, the answer's own headers without `reporting-endpoints`, `report-to`, `nel` |
| C2 `fetchLater` | `attach`, the first look's start-up script | `delete globalThis.fetchLater`, then the old line only `if('fetchLater' in globalThis)` |
| C3 five values | `limits-guard-live.mjs`, `proofHosts` | `const address=fingerprint(firstSettings(io))` |
| C4 the note | `limits-live.mjs`, `visit`, last lines | `if(state.trips.length&&op!=='prove') throw …` |
| C5 a late trip | `limits-live.mjs`, `command`, `close` | `const told=handle=>refused&&[stop,...(stop?.later??[])].some(x=>x?.status==='FAILED'&&x.letter===handle.letter&&x.code===handle.failed())`; the filter asks `!told(handle)` where it asked `!refused` |
| C6 the opening | `openProfile` | a first look's browser starts inside the same `io.store.lock` that records its folder; every other window as before |

**Entries renewed, all parts in** (`round/renew-approved.mjs --write` renews by the table's own rule; `structure()` gives `[]`):

| File | Entry | As built | Design |
|---|---|---|---|
| `limits-guard-live.mjs` | `proofHosts` | `b27e5a4bdac0cbfb` | `925df477a42bcb49` |
| `limits-guard.mjs` | `openProfile` | `98fdcb2aeab9be6e` | `9a45d74cbaf73627` |
| `limits-guard.mjs` | `browserMay` | new, after `profileCheck` | `cc874dbfa1f1385a` |
| `limits-guard.mjs` | `createGuard.did` | new, after `settle` | `14707ad825084e5f` |
| `limits-guard.mjs` | `createGuard.watch` | `d7cbb13a69d0ffd1` | `f0b5f60b3b561b8a` |
| `limits-guard.mjs` | `createGuard.attach` | `c76cc987aebd2c8c` | `171acc03bdb8bc60` |
| `limits-guard.mjs` | `createGuard.route` | `7eb60cda7fcfe129` | `ae32c05ec402ad92` |

### 6. Every alarm it changes

| Alarm | Direction | Exactly |
|---|---|---|
| `FAILED REQUEST_UNCERTAIN`, a report that does not follow from the stop's deed | Stricter | Also "answered" with no end; also a request the stop holds, kept back or let go; also a held or refused request that failed with a word the table does not allow |
| `FAILED UNROUTED`, a request never judged | Stricter | Also at "answered" |
| `FAILED UNROUTED`, a frame in a first look's tab | Stricter, new | Whatever it holds |
| `FAILED UNROUTED`, a further tab or pop-up | Stricter, new | All but the stop's own reads' tab |
| Reports the browser sends by itself | Stricter | Not ordered any more; nothing printed |
| `STOPPED FIRST_LOOK_CHANGED` | Stricter | The last check compares every private value a first look reads |
| A trip after a stopped run's last look | Stricter | Printed after the reason |
| A trip just as the note is written | Neither | `DONE`, then `FAILED …`, ends 1; `FAILED …` stood alone beside a note `OK` |
| `STOPPED LOCKED`, a command typed while the window opens | Stricter | That instant only |

C2 changes no alarm.

### 7. The tests

| Test | As it stood | Design | Its control |
|---|---|---|---|
| `limits-first-look-kinds` (new, no browser). K2: 15 states, each with 26 reports, the redirect and the silence; the stop's table is the test's, cell by cell; one writer, one reader. K4: frame, tab, reads' tab, headers, `fetchLater` | 218 pass, 219 fail | 437 pass | each state "brought there, not tripped"; other windows as before |
| `limits-first-look-kinds-window` (new, real browser, both browsers): five sorts of frame and a pop-up; the lock taken away; a page asking `"fetchLater" in window`; the real lock round a real browser start; KW4 | 3 pass, 15 fail, of 18 | 24 pass | the page with no frame: `DONE` |
| `limits-first-look-list`, 47 rows in 10 parts (section 9) | 30 rows and the every-value check fail | all pass | each part's own |
| Readers' proofs, now standing: `fable-`, `standin1-`, `standin2-`, `security-design3-541`, `standin2-design3-541-window` (8, 9, 5, 8, 3) | 5, 5, 3, 3, 2 fail (the last two by the readers' runs) | all pass, three expectations turned (section 8) | theirs |

**Each new guard taken out once** (`round/m.sh`):

| Without | Red |
|---|---|
| the listener for "answered" | 11 cells, `fable` 2 |
| the words | 147 cells |
| the deed read (the old question back) | 140 cells, `fable` 1, `standin2` 3, `security` 1 |
| `did` before the hand-over; before the refusal; before the let-go | 100 cells; 28; 1 |
| the frame rule | K4 ×4; real browser: KW1 ×11, `standin2` window ×2 |
| the tab rule; its "step ended" half | K4 ×4, KW1 ×2; K4 ×1 |
| C1; C2 | K4 ×1, `security` 1 (real browser); K4 ×1, `fable` 2, KW2 ×2 |
| C3; C4; C5; C6 | `standin1` 2, row 37, every-value; `standin1` 1, rows 6, 16, 26, 27 (two parts run); `standin1` 1, rows 46, 47; `standin1` 1 |

### 8. Expectations that turn (D4303, by D4383)

1. `limits-first-look-window` B13 expected that another tab, a pop-up and a frame reach nothing and the sign-in ends `DONE`. It now expects, in three tests, that each trips the stop, `FAILED UNROUTED`, and reaches nothing.
2. `security-design3-541`, the control of its first proof, expected `DONE` for a page with a sandboxed frame in the first look's own window. Now: `FAILED UNROUTED`, nothing arrived.
3. `standin2-design3-541-window`: the second test expected that with the lock away nothing of a sandboxed frame arrives; now, that the run never ends `DONE`. The third expected `DONE` in the first look's own window; now `FAILED UNROUTED`, nothing arrived.
4. The list's own check expected 5 parts and 32 rows; now 10 and 47.

No other expectation changed. Helpers that changed: made-up requests carry the browser's failure word (`limits-first-look-fix`, `standin2-walk-528`, `standin2-redesign-528`), because the stop now reads it; H8's "no report of why" says so itself; `standin1-design3-541` borrows the list's harness as it is; `limits-guard` 6a9 names the new export.

### 9. The list test

It gains nine rows for kind 2 (each deed that can be contradicted, with answered, finished and failed on the internet); three for kind 4; one of the five private values, and a check that changes every value a first look reads; two rows in a run that ends `STOPPED ACCOUNT`. Every firing of every row now also checks that a trip before the window is shut has its own line, and that the one note holds the code of the first line. Ten parts, about 40 seconds each, four side by side.

### 10. The smaller ones

| | |
|---|---|
| `abandon-local` typed as the window opens | Fixed (C6) |
| A second first look, or `abandon-local`, beside a running one | Left. The running one is not changed. The second ends `STOPPED INTERNAL`; `abandon-local` removes part of the folder, so it is cleared again afterwards. He types one command at a time. The older table's `STOPPED LOCKED` row is to be reworded |
| The five private values; a stopped run's late trip; the note | Fixed (C3, C5, C4) |
| `fetchLater` as a name; `Reporting-Endpoints` | Fixed (C2, C1) |
| The hold and "a frame dropped at once" | Falls away: a frame trips by rule, every time |

### 11. Tried, and not tried

All through the PC's lock.

- **No browser, on the final text:** kinds 437, fix 75, verdict 17, approved 112, guard 140, `limits-first-look` 114, live 123, look 25, outcome 27, the list 3 and its ten parts (57 with the controls), the three no-browser proofs of chat 541 (8, 9, 5), 13 older readers' files (their eight "to do" rows as before): all pass.
- **Real browser, on the final text:** kinds-window 24, `limits-first-look-fix-window` 36 (a busy good sign-in in both browsers among them), `limits-first-look-window` 40, `security-design3-541` 8, `standin2-design3-541-window` 3, `limits-window` 25 (the other windows), `security-w11-control-523-window` 1: all pass.
- **Passed before the table became a function, not run again** (the same cells): six older window files, 31 tests.
- **The word rule against a false stop** (KW4, both browsers): a request the stop still holds that the page gives up by its own time limit or cancel is reported with the cancel word, and the sign-in ends `DONE`. A control; not run on the code as it stood.
- **Not tried:** a visible window; Microsoft's real page; a loaded PC; the whole folder; a prerendered page under the new rule; a frame of a sort the browser library does not announce; two real commands side by side.
- **Left, named:** a tripped stop can print the line's loss as a second line (`readStates`); the note has no word for which alarm rang; a window that gives no line at all still opens.

### 12. For him, in plain words

1. Why they came back: the safety stop judged the browser's reports by a list of bad cases. Each fix added one case, and the next reader found the one beside it.
2. What changes: the stop keeps the short list of what is allowed, and stops on anything else. Its tests are made from that list by themselves.
3. The sign-in window may hold one page and nothing inside or beside it. If Microsoft's page ever opens a frame or a second tab, the run stops, nothing sent, and he is asked. His page of 21 Dec had neither.
4. Honestly: the stop cannot hear everything; the sealed window is what keeps everything in. The stop now makes sure a run never says `DONE` with something in the window that it cannot hear.
5. Nothing is looser. No new server, no new question to the database, no longer wait, no other window changed.
6. Six smaller faults are fixed with it. One stays: he types one command at a time while a first look runs.

---

## As built (chat 541, 23 Dec 26)

**What differs from the design:**

- C4 is not built. The last lines of `visit` are as they were.
- `standin1-design3-541`'s fourth test stands as "to do" with that reason.
- The list's check of the note has decision 3's one exception. It holds at two readings, the stop's last look before the note and the save itself, and only for a stop that has tripped by then: one line, `FAILED` with the stop's own code, beside one note `OK`. Two new checks in `limits-first-look-list` hold it narrow.
- Two comments mended: the opening line of `fable-design3-541`, and a pointer in the list to a check that stands in the list itself.
- Nothing else. `limits-guard.mjs`, `limits-guard-live.mjs` and `limits-approved.mjs` are the design's, character for character. The seven entries of section 5, made anew by the table's own rule, are the design's figures. `structure()` gives `[]` for the guard, the live guard and the command.

**Red first, then green.** "As it stood" is `675dae2839`.

| File | As it stood | Built |
|---|---|---|
| `limits-first-look-kinds` | 218 pass, 219 fail | 437 pass |
| `fable-design3-541` | 3 pass, 5 fail | 8 pass |
| `standin1-design3-541` | 4 pass, 5 fail | 8 pass, 1 to do |
| `standin2-design3-541` | 2 pass, 3 fail | 5 pass |
| `limits-first-look-list` (three checks, now five) | 2 pass, 1 fail of the three | 5 pass |
| `limits-first-look-list-1` to `-10` (the control in each, 47 rows) | 27 pass, 30 fail | 57 pass |
| Real browser: `limits-first-look-kinds-window` | 10 pass, 14 fail | 24 pass |
| Real browser: `security-design3-541` | 4 pass, 4 fail | 8 pass |
| Real browser: `standin2-design3-541-window` | 1 pass, 2 fail | 3 pass |

Fifteen of the list's 30 red rows (1 to 6 and 8 to 16) were red only for the note, so for C4. With C4 out they are controls. `security-design3-541` has four red, not three: its turned control is the fourth. `limits-first-look-kinds-window` has 14 red, not 15 of 18: a sandboxed frame in the full browser tripped by chance.

**Also run once on the built text, all pass:** `limits-first-look-fix` 75, `limits-first-look-verdict` 17, `limits-approved` 112, `limits-guard` 140, `limits-first-look` 114, `limits-live` 123, `limits-look` 25, `limits-outcome` 27, the thirteen older readers' files (eight "to do" rows as before), `astra-look-436` 75, `security-look-436` 4; in a real browser `limits-first-look-fix-window` 36, `limits-first-look-window` 40, `limits-window` 25, `security-w11-control-523-window` 1, `security-redesign-528-window` 6, `standin1-redesign-528-window` 8, `fable-redesign-528` 4, `fable-first-look-fix-523-window` 8, `fable-stress-523-window` 3. `astra1-look-436` failed one test beside three other files and passed 6 of 6 alone.

**One older file does not pass every time:** `standin2-alarm-528-window`, its second test. It failed beside two others and again alone. Its own control asks that, with the lock taken away and the stop's line silenced, a file gets out in at least one of six runs. That is chance. In 24 rounds on each text, with the line silenced a file got out in 0 of 24 on the text as it stood and in 11 of 24 on the built text, all in one stretch. With the stop as built it got out in none, on both texts. So it is not this change. The test stays as it is, and the whole-folder run can meet it.

**The exception is narrow.** With a trip of each code: one reading before the gap the note holds the code of the `FAILED` line; at the two readings it says `OK` beside that line alone; one reading after, the run prints `DONE OK`, then the `FAILED` line, as the rule asks. Another moment, a second line, `DONE` before it, another code, another note, two notes, no note, or a run that ends other than `DONE` is refused.

**Each guard taken out, in a copy:**

| Without | Red |
|---|---|
| The listener for "answered" | 11 cells, `fable` 2 |
| `did` before the hand-over; before the blank page | 100 cells, `fable` 2, `standin2` 2; 24 cells |
| `did` before the refusal; before the let-go | 28 cells, `standin2` 1; 1 cell |
| The words; the deed read; the fences | 147 cells; 140 cells, `fable` 1, `standin2` 3; K2 x2 |
| The frame rule | K4 x4; real browser: KW1 x11, `standin2` window x2 |
| The tab rule | K4 x4; real browser: KW1 x2 |
| Its three conditions: the step ended, the step itself, one tab only | K4 x1 each |
| `visit`'s last look (it stood before this design; the exception's own proof) | the exception's two checks, and all seven rows with the gap that were run (5, 6, 15, 16, 25, 26, 27) |
| C1; C2 | K4 x1, `security` 1; K4 x1, `fable` 2, KW2 x2 |
| C3; C5; C6 | `standin1` 2, row 37, every value; `standin1` 1, rows 46 and 47; `standin1` 1 |

**The probe of decision 4,** in the full browser: `framenavigated` fires for an empty frame (`about:blank`), for one added by script (`about:blank`) and for `srcdoc` (`about:srcdoc`), also for one dropped at once. None of the four sends a request. The host read the recorder of 21 Dec: it listened to that event for every frame but the main one, dropped no address, and counted none in both sign-ins. So not even an empty frame was there.

**Open:**

1. A visible window; everything section 11 names as not tried.
2. C6: if the lock cannot be let go once the browser has started, the opening fails and nobody closes that window. It is sealed, empty and has no stop. No way to it is known. Left, by the host.

**The whole folder (the host, 23 Dec, on a busy PC):** 128 files, 2,735 pass, 1 fail, 9 to do. In the one run of all, `limits-acting` was cut off by the run's own 400 seconds a file; again beside one other file, 124 of 124 pass. The one failure is B25 (`fable-fixread-408`, borrowed by `astra-look-436`), an older command's window that waits ten seconds. Its timing weakness is old and known: by itself, in turn on both texts, it failed 1 of 4 on `6f6c3ebf96` and 1 of 4 on this one.
