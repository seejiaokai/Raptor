# The first look's correction after its four reads (22 Dec 26, D4323, D4326, D4310) — [DB-LIMITS-TEST]

A fresh Fable's redesign (chat 513), of the 11 findings in `raptor-port/docs/superpowers/briefs/2026-12-22-db-limits-first-look-reads.md`. It corrects
`2026-12-21-db-limits-first-look-design.md`, which otherwise stands. **Approved by his D4351 (22 Dec 26) and built by chat 523, tests first: "As built", next below the named changes.** Its four readers are in: three serious faults and five small, to be fixed on his D4352 and D4380. All four read the change (D4310).

**The host's notes, which rule where they differ:**
1. **Its unknown 1, checked in the recording of his two real sign-ins:** every request Microsoft's sign-in page made to a listed server was answered; none was left open as the page
   moved on. The pages do send small background requests of their own to the listed servers, so the second case of finding 3 (answered late) is a real one, not a stand-in's.
2. **Its unknown 2:** in both sign-ins the page took its files from the listed sign-in servers only.
3. The draft it names is scratch, on D. The build is made in the project from this text, and the draft is only compared with it.

## The corrections after its two reads (chat 513, Opus; they rule over everything below)

Read by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/513/design-read/out/`). **Both: not sound to put to him yet; neither calls the design wrong; both keep the wider form and
agree finding 4 is rightly refused.** The host's runs on the draft: every limits file, 94 files 1,962 passed 0 failed, and the 25 old window tests; the added tests on the code as built: 15 fail, 4
hold, as the text says (`D:/raptor-work/513/host/redesign-*.txt`, `w3.txt`).

1. **A closed-off browser (new; Opus S1, serious, in the code as built).** In a real Chromium an extra server's page that asked for a file every millisecond as it moved on got requests to an
   unlisted server past the stop, which never saw them: 6 runs of 6. The stop sends every approved request itself, from Node; the browser needs no way out. So a first look's window is
   opened with a launch rule under which no server name resolves (`--host-resolver-rules=MAP * ~NOTFOUND`), only when `policy.prove`: `openProfile` in `limits-guard.mjs`, one more
   renewed entry. Every other window opens as today. In his two recorded sign-ins the extra server's page asked for nothing but its one post. Red test: that page, nothing arrives.
   **Tried by the host (`D:/raptor-work/513/barrier/`, `leak2.txt`, `window3.txt`), six runs each:** with the way out open, 104 requests escaped on the code as built and 13 on the draft; with it
   shut, none on either, the draft `DONE` 6 of 6; the first look's browser tests on the draft 38 of 38 with it shut. The rule also stops an address given by number and a proxy. The
   control must escape: a first trial's did not (a cold connection is too slow), and proved nothing. Headless, on stand-ins.
2. **What the wait is for (finding 3; Astra's first serious point, Opus S3).** The sentence "it still fails the run for any request that was sent and has no answer" is false, today and
   in the draft: Chrome's own report of an end clears it. The rule, settled by the stop and not by Chrome: in a first look's step the stop stops waiting for a request once it refused it unsent, once
   it holds the answer, **or once it has sent it to a listed sign-in server.** Such a request cannot touch the result: `DONE` rests on the exchange, whose every step needs its own answer,
   and on the three reads. A request the stop has not dealt with still fails the run. This also closes W3's "never answered" case, which now ends `DONE`, always; that test is rewritten so.
3. **One route call for one request:** a second call for the same request is refused before anything is sent (both readers).
4. **Finding 1:** the limit is `>=`, and is read again after the approval check, straight before the send. **Finding 2:** the approval check runs again after the address check.
5. **Finding 7:** an old try's redirect is checked again after the wait for its abort, straight before the page is opened.
6. **Finding 6:** for a first look only, two result lines with one code and two statuses are both printed.
7. **Finding 5, defined:** the note holds why the step ended. A failure while the windows close afterwards is a printed line, not in the note. The sitting notes say so.
8. **"The browser took the refusal"** below means only that the stop asked (Opus S2). With point 1 nothing leaves either way.
9. **Finding 3's leftover** (a file refused just after the step ends, its page gone) is looked at in the build and closed if it can be without touching any other window.
10. **Part 3 below is not shown to him.** What he is shown is in the backlog item and his ruling's row.

### The named changes of the last two reads (he asked for them, 22 Dec 26); they rule over points 1 to 10

A fresh Fable and a fresh Astra read points 1 to 9, blind (`D:/raptor-work/513/final-read/`). **Both: sound with named changes; no new serious fault; both choose point 2's rule over failing the run.**

- **To point 1, a second lock (Fable, proved):** the launch rule does not stop a peer connection (WebRTC) to an address given by number; only the page script in `attach` does. The same launch also gets
  `--force-webrtc-ip-handling-policy=disable_non_proxied_udp` and a dead `--proxy-server` (with both, nothing left; not tried apart). **The switch's name is wrong for the full browser: "As built", 6.** "Also stops an address given by number" above is true of page requests only.
- **To point 1, its real proof:** one run in a visible window with a kept folder and `openProfile`'s exact options, on stand-ins, the control escaping. Look for Chrome's yellow bar about an
  unsupported option; if it shows, the sitting notes say so. Astra's own visible, kept-folder try blocked the direct request and the guard still fetched. An essential request the
  page makes by itself would now fail: it fails closed (`SIGNIN_NEEDED`).
- **To point 2, made exact:** the exemption is by host kind `signin`, never by `info.signin` (the database's own root carries it too); it is taken where `event.fetched` is set, in the step only. Chrome's
  report can still clear a sent, unanswered request to the database or the extra server: harmless, since their stage cannot then reach `done`; say so in the code. After `done` every late answer of
  the exchange is refused, never opened or handed on. The rewritten W3 pins the whole output to exactly `DONE`.
- **A late answer's cookies (both; Astra proved it):** an old try's answer, though thrown away, can overwrite a newer cookie, since the fetch shares the window's cookies. No wrong `DONE` follows; the reads would
  stop. A build test shows it; the folder is cleared after every try (D4326). Kept apart from the shared store only if that is small.
- **To point 3, a trap:** the second call is refused before the shared `try`, by its own mark (`routed.has` before `routed.add`), or its catch would abort the first call and name `NO_REPLY`.
- **To point 5:** the check comes before `policy.reopened(page)`, so an old try takes no token.
- **To point 9, not closed by the wait alone:** after `leave` the refused file is in `attempts` and `states()` calls it uncertain. In a `prove` window settle it at its refusal, or run `readStates` before `leave`.

### As built (chat 523, 22 Dec 26, Opus 5.6)

Tests first: `limits-first-look-fix.test.mjs` (31, no browser) and `limits-first-look-fix-window.test.mjs` (23, real Chromium). On the code before the change 25 and 19 of them failed, and W12 on the first build,
each for its own reason; the rest hold today and are marked so or are controls. B5 has its added case; no other existing test is edited. Where the text left room, the build does this:

1. **One mark, not a removal from the waiting list.** The guard's own check at the send needs the request to be on that list, so a request the stop has dealt with gets `settled`, and
   `readStates` does not wait for it. So **six** approved entries are renewed, not five: `proofHosts`, `readPolicy`, `signPage`, `openProfile`, `route` and `readStates`. Only a first look's window ever sets the mark.
2. **What is settled:** in the step, a request sent to a listed sign-in server (`info.signin` without `info.root`: a proving policy says so for host kind `signin` only), and one whose answer is held. In a first look's window at
   any time, a request refused unsent whose refusal the browser took: it counts as `refused`, so point 9 is closed too. A read, the database's root and the extra server are waited for as before.
3. **The limit and the approvals** are read at the start of each check and again, together, straight after the address check. Nothing waits between that and the send.
4. **A second route call for one request** returns at once: nothing sent, nothing let go, no reason set.
5. **A late answer** of the exchange is refused `HIS_CLICK` once the last answer is in or its try is replaced. The route asks again after the wait for an old redirect's abort, before `reopened`.
6. **The window's launch rules:** `--host-resolver-rules=MAP * ~NOTFOUND`, `--proxy-server=http://127.0.0.1:9` (nothing listens there), `--proxy-bypass-list=<-loopback>` so that this PC's own address is not let past
   the proxy, and `--webrtc-ip-handling-policy=disable_non_proxied_udp`. **Not the name in the named changes:** in a visible window with a kept folder five packets of a peer connection got out under
   `--force-webrtc-ip-handling-policy`, none under this one. The full browser holds only this name; the other is known to the smaller headless one that the proof had used. W11 and W12 now run in the full browser, unseen:
   W11 opens the window by `openProfile` itself, W12 tries the peer connection with no page rule to help, each beside a control without the rules that must get out.
   **The visible run** (point 1's real proof, 22 Dec 26; `D:/raptor-work/523/runs/w12/visible.tap`, `runs/locks/lock.tap`): visible windows, kept folders, `openProfile`'s own options: 8 of 8 let nothing out and ended `DONE`; the control
   leaked in 6 of 8. By name and by number, a page asked for in the closed window fails before it reaches this PC's own servers. No yellow bar: the space above the page is the same with the rules and without.
7. **The late answer's cookie** is left as it is, pinned by a test: it can change a cookie and nothing else. Keeping it apart from the window's own cookies would need a second store.
8. `timeUp` has no caller left in the code. Two existing tests call it, so it stays.

---

**The design of D4323 stands. One cause sits behind eight of the eleven findings, and one rule corrects it. Ten findings are closed by small changes, one (4) I refuse, and finding 3 is wider than reported: the reader's own fix leaves a certain failure in place.**

Model: Fable 5.2 (`claude-fable-5-2`); I cannot read my thinking level. No project file changed, no helper, no real server, no barred file opened. I stopped waiting for runs when the host asked; the unfinished ones are listed in part 6.

Everything is in `D:/raptor-work/513/redesign/`:
- **Draft of the change:** `draft.diff` (against the untouched export in `limits-original/`), applied in `copy/raptor-port/scripts/limits/`. `node apply.mjs drain` puts the final draft on; `node apply.mjs restore` takes it off.
- **Added tests:** `copy/raptor-port/scripts/limits/redesign-513.test.mjs` (no browser, 19); `body-window.mjs`, `body-window2.mjs`, `body-window3.mjs` (browser; `make-window.mjs` joins each to the window test's own set-up as `zz-redesign*-window.test.mjs`); `body-stress.mjs` with `stress.mjs`.
- The copy's `limits-approved.mjs` has the four entries renewed by `renew-approved.mjs`; the original is `limits-approved.before.mjs`.

## 1. The cause

The design fixed the order of the exchange but let each of its facts be settled twice: once where it happens, and again by whoever looks later. Where the two disagree, the later look wins.

| Fact | Settled where it happens | Looked at again by | Finding |
|---|---|---|---|
| The time limit | nowhere | the waiting loop, every 100 ms | 1 |
| What is approved | the full approval check | a narrower hand-picked fingerprint | 2 |
| A request's end | the stop refused or answered it | the browser's later report, which never comes once the page is gone | 3 |
| Which page he is on | the browser | the stage alone, so an old try counts as the current one | 7 |
| The reason | the policy, at the moment | a re-read of the closed window; the page's own clock; `proveFirst` before `visit` | 5, 6, 8, 9 |

10 and 11 are plain gaps. 4 is the design contradicting itself.

**The rule:** each fact is settled once, when it happens, by the part that owns it. The order, the servers and the reads do not change, and nothing new passes the stop.

## 2. The change

**Approved table: four entries change** — `proofHosts`, `readPolicy`, `signPage` (`limits-guard-live.mjs`) and `createGuard.route` (`limits-guard.mjs`). `structure()` on the lists alone is `[]` for all three files; with the old table it is red on exactly those four, and `[]` once they are renewed [run]. `limits-live.mjs` is not in the table. No new export.

### `proofHosts` (2)
```js
return fingerprint([list,marks.firstLook,marks.vocabulary,mark,addressKey(io)])
```

### `readPolicy`, proving state only (1, 7, 8, 9)
With `prove` false every path is unchanged; the policy object only gains `prove`.

State and the two helpers:
```js
let tab,stage='idle',stuck,told,until,newest,awaiting,proving,reading,readUntil,asking,denied,userPages=0
// A page request of the tab that a newer one replaced, and the request behind each sign-in answer.
const left=new WeakSet(),asked=new WeakMap()
// The first reason stays, and so does its first telling. Until it is first told, a closed window turns a lost answer into his closing.
function stop(code) {
  stuck??=code
  told??=stuck==='NO_REPLY'&&shut(tab)?'INTERRUPTED':stuck
  return new Refusal(told,letter)
}
// The limit is the policy's own: read before every request and every answer of the exchange, and by whoever waits.
function ended() {
  if(!stuck&&stage!=='done'&&Date.now()>until) stuck='SIGNIN_NEEDED'
  return stuck
}
```

`proveCheck`:
- `if(stuck) throw stop(stuck)` becomes `if(ended()) throw stop(stuck)`.
- `if(nav) awaiting=undefined` becomes `if(nav) {awaiting=undefined; if(newest) left.add(newest); newest=req}`.
- The sign-in branch returns `const info={signin:true}; if(nav) asked.set(info,req); return info`.

`proveReply`:
- The first line becomes `if(ended()) throw stop(stuck)`.
- `pending.answered=true` becomes `if(pending) pending.answered=true`.
- Directly before `if(!info.root) return`, add `need(!left.has(asked.get(info)),'HIS_CLICK')`. The answer to a try he has replaced is neither handed over nor opened again.

Policy object:
```js
first,mode,prove,check,record,…
proveStart(page) {… stage='start'; until=Date.now()+(io.store.disk?900000:io.proveLimit??900000); return awaiting={}},
settled:()=>Boolean(ended())||stage==='done',
stopped() {if(ended()) throw stop(stuck)},
timeUp() {if(stage!=='done') stuck??='SIGNIN_NEEDED'},      // kept: R11 and R11a call it
proved() {… if(ended()) throw stop(stuck) …},
refused(req,code,unanswered) {
  if(!prove||!tab||ended()||code==='UNROUTED') return
  if(stage==='done') {                                      // a read is judged by its own tab, first
    if(unanswered&&pending?.seen&&pending.url===req.url()&&!shut(reading)) pending.unanswered=true
    return
  }
  if(shut(tab)&&(unanswered||code==='REQUEST')) return
  let nav=false
  try {nav=req.isNavigationRequest()&&req.frame()===tab.mainFrame()} catch {}
  if(!nav||left.has(req)) return                            // only the page request the tab is on can end the step
  try {unchanged()} catch {return}
  stuck=unanswered?'NO_REPLY':['HOST','ENVIRONMENT','INTERRUPTED','HOSTS_CHANGED'].includes(code)?'HOST':'FORM'
},
lost(page,token) {if(prove&&token&&page===tab&&token===awaiting&&!shut(tab)&&!ended()) stuck='NO_REPLY'},
```
`refused` and `lost` set the reason without telling it. That keeps R11c ("the closing just after") and still closes finding 8.

`database`, the proving `catch` (Fable's line, taken as written):
```js
need(!pending.unanswered&&!(e?.name==='TimeoutError'&&pending.seen&&!pending.answered),'NO_REPLY')
```

### `signPage`, the `prove` branch (1)
Remove `const until=…`, the `&&Date.now()<until` in the loop, and `p.policy.timeUp()`. The end becomes:
```js
need(p.policy.settled(),'INTERRUPTED',letter)
return p.policy.stopped()
```

### `createGuard.route` (3) — needs his yes
The `try … catch` gains:
```js
} finally {
  // D4323. In a first look's own step the stop has the last word on a request once it refused it unsent and the
  // browser took the refusal, or once it holds the answer. One that was sent and has no answer still waits.
  if(policy?.prove&&event&&!attempts.includes(event)&&(event.aborted||event.reply)) pending.delete(req)
}
```
- **The smallest form** is the same line in the catch without `||event.reply` (the security reader's fix, limited to the first look). It is not enough; the numbers are in part 6.
- **An uncertain request cannot be taken for a refused one.** `aborted` is set only when the stop never handed the request to its sender and the browser accepted the abort. `fetched` is set before every send.
- **It cannot be closed without `createGuard`.** The waiting list is private to it, and once the wait fails the stop closes the window. The only outside route is not to drain in the first look, which drops the uncertain-request check for the reads too.
- **I recommend the form above.**

### `limits-live.mjs` (5, 6, 10)
`checked`: add `&&!array(result.value)` to the `WhoAmI` and `RetrieveCurrentOrganization` checks.

`proveFirst`: drop its `try/catch`, `unfailed(io)` and both `proveNote` calls. It ends at `need(now===approvals,'FIRST_LOOK_CHANGED','A')`.

`visit` becomes the note's one owner:
```js
let noted=false
function note(code,detail) {
  const failed=[]
  if(op!=='prove'||noted||!handles.has('A')) return failed
  noted=true
  after(()=>proveNote(io,'A',code,detail),'A',failed)
  return failed
}
let result
try {
  result=await visiting(io,handles,op,letter,watched,prompt,flags)
  if(op==='prove') {
    unfailed(io)
    const failed=note('OK')
    if(failed.length) throw withLater(new Refusal('INTERNAL','A'),failed,'A')
  }
} catch(error) {
  const state=windows()
  const stop=state.trips.length||state.shut.length?line(state,error):error
  const code=stop instanceof Refusal?stop.code:'INTERNAL'
  const failed=note(code,error instanceof Refusal&&error.code===code?error.detail:undefined)
  throw failed.length?withLater(stop,failed,'A'):stop
}
```
For every other command the catch does what it did.

### B5 (11)
The existing case is untouched. Its added case presses "Use another way", the stand-in serves `/other`, and it asserts `DONE` and the two different posts. The text is in `draft.diff`.

### Design text to correct (host)
- Correction 3 and As built 1: the limit is the policy's.
- Part 2 step 2: the fingerprint's five parts.
- Step 4, points 5 and 6: `visit` writes the note.
- B20: "every stop of a first look that has begun; one refused `ARGUMENTS` or `NO_BINDING` writes nothing".
- As built 4: decided when the reason is first told.
- Part 3: a row for the stop's waiting.
- Part 4, the `REQUEST_UNCERTAIN` row: also "a request of Microsoft's page was sent and never answered before the page moved on".

## 3. For him

1. One change to the safety stop, in the first look's sign-in step only. Nothing new can leave the browser by it.
2. Today, before the test asks the database anything, the stop waits until Chrome confirms that every request made during sign-in has ended. If one has not after 10 seconds, the run fails with `FAILED REQUEST_UNCERTAIN`.
3. Chrome does not always give that confirmation once a page has moved on. On the code as built, a correct sign-in then failed 6 times in 320 with the PC under load, and 9 times in 9 when the sign-in page still had a request to its own server under way as it moved on.
4. The change: the stop no longer waits for Chrome in two cases where it already knows the end itself — it blocked the request before anything was sent, or it sent the request and holds the server's answer.
5. It still waits, and still fails the run, for any request that was sent and has no answer. A blocked request can never be counted as one of those: the stop marks a request as sent before it sends it.
6. What could go wrong: if Chrome kept such a request alive after the stop had blocked or answered it, this wait would no longer show it. I found no way for that to let anything out, and the stop's other alarms are untouched.
7. The smaller choice is the first case only. It cures the 6-in-320 failure but not the 9-in-9 one (70 of 70 still failed with it), so I recommend both cases.
8. One way remains for a correct sign-in to end `FAILED REQUEST_UNCERTAIN`: Microsoft's page had a request that never got an answer. Tell the agent every line; it clears the folder and you run again.

## 4. The tests

**The readers' proofs, the first red tests: 16 of the 18 go green on the draft.**
- Astra 1: late final answer; one failed note write; renewed approval during the last reply; read closed; noncollection.
- Astra 2: all six.
- Fable: F1, F2.
- Security: S1 and both S2.

**Two ask for the wrong thing; both are Astra 1's.**
- `already bound` asks a refused command to wipe what bound accounts need (finding 4).
- Its B5 assertion hangs on the existing case's variable, so only editing the existing case could satisfy it. Astra 2's B5 proof is the one the added case turns green.

**Added, no browser (`redesign-513.test.mjs`).** Each must fail on the code as built unless marked "holds today".

| Test | Must show |
|---|---|
| D1 ×8, the limit at `start`, `root`, `signin`, `relay`, `relayed`, `post`, `again`, `last` | the next request or the owed answer is refused `SIGNIN_NEEDED`, the stage does not move, the note names that stage, and it stays final when the clock goes back |
| D1, done and waiting | after the last answer the limit does nothing; with no request at all, `settled()` still ends it |
| D2 ×3, the mark of `firstLook`, `vocabulary`, `relay` renewed in mid-air | `FIRST_LOOK_CHANGED` on the next request (`relay` holds today) |
| D3, a file refused unsent | the drain passes at once; the browser's later report trips nothing |
| D3, sent and answered | settled when the answer is handed back, also when handing back fails |
| D3, sent with no answer; a refusal the browser did not take | still `REQUEST_UNCERTAIN` (holds today) |
| D3, outside the step, and in an old sign-in window | still `REQUEST_UNCERTAIN` (holds today) |
| D7, a try replaced twice | neither old try ends the step, neither old answer is handed over, the newest goes on |
| D7, the page he is on; a request the policy never saw | still end it, `NO_REPLY` and `FORM` (holds today) |
| D8 | a lost answer once told stays `NO_REPLY` after he closes; untold, it is `INTERRUPTED`, and that stays too |

**Added, real Chromium (`body-window*.mjs`).**

| Test | Must show |
|---|---|
| W1 ×6, the clock passes the limit as each request of the exchange arrives | `STOPPED SIGNIN_NEEDED`, nothing sent after, the note's stage (the sign-in page case can pass on old code by timing) |
| W3, the page's own request answered after it moved on | `DONE` |
| W3, the same request never answered | `FAILED REQUEST_UNCERTAIN`, no read asked (holds today) |
| W4, a first look on a bound store | `NO_BINDING`, no window, nothing written, the confirmation as it was (holds today; mirrors R6) |
| W7, three presses; the two old tries answer late, one by a redirect, one not at all | `DONE`, one post to the extra server |
| W8, the whole window closed with an answer on its way, ×8 | only `INTERRUPTED` (holds today) |
| W9, a first read never answered | `FAILED REQUEST_UNCERTAIN`, `STOPPED NO_REPLY`; the note carries the first line's code |

## 5. The findings

| # | Result |
|---|---|
| 1 | **Closed.** The limit is the policy's, read before every request and answer. |
| 2 | **Closed.** The list's mark and the vocabulary's are in the one fingerprint, compared before every send and at the end. |
| 3 | **Closed on his yes**, one clause wider than the reader's fix. Left on purpose: a request sent and never answered still ends `FAILED REQUEST_UNCERTAIN`. |
| 4 | **Refused.** `lookAddress` is what bound accounts' renewals and every later visit check. Wiping it on a command that is refused and does nothing would strand them, with no first look able to run again. R6 already sets this rule for the old command. Astra 1's way out, a second record, is a new feature. He would see `STOPPED NO_BINDING` with nothing changed, and on his PC it cannot happen while `bind` is switched off. The design's B20 sentence is corrected; W4 pins it. |
| 5 | **Closed.** `visit` writes the note after it has settled the line, with the first printed code. |
| 6 | **Closed.** One write, ever. A failed `OK` note prints `STOPPED INTERNAL`, `FAILED INTERNAL`. |
| 7 | **Closed.** Security's shape taken. Fable's counter refused: it would still let an old redirect open over the newer page. |
| 8 | **Closed, changed.** Astra 2's "decide at the moment" cannot be taken whole, because existing R11c requires `INTERRUPTED` when the closing is noticed just after the loss. The reason is fixed at its first telling instead, at most 100 ms later in a real run. |
| 9 | **Closed, both.** A read is judged by its own tab first; the page's own time-out on a sent, unanswered read is `NO_REPLY`. |
| 10 | **Closed** in `checked`, for both single answers. |
| 11 | **Closed** by B5's added case. |

## 6. What I tried, and what stays unknown

**Counts.**

| Run | Code as built | Draft |
|---|---|---|
| `limits-first-look` | 114 of 114 | 114 of 114 |
| `limits-first-look-window` | 38 of 38 | 38 of 38, B5 with its added case |
| The 18 proofs | 0 pass | 16 pass |
| `redesign-513`, as 18 tests | 14 fail, 4 hold | 19 of 19 (one test added since) |
| W1, W7, W8, W9 (9 tests) | 7 fail | 9 of 9 |
| W3 (2 tests) | not run | 2 of 2 |
| Ordinary pages under load, 8 processes | 6 of 320 `FAILED` | 0 of 640, and 0 of 540 at 6 processes |
| Page's own request answered late | 9 of 9 `FAILED` | 0 of 120 |
| The same, with the smallest fix only | — | 70 of 70 `FAILED` |
| Page's own request never answered | — | 9 of 9 `FAILED`, kept on purpose (18 of 18 with the smallest fix) |

- Other existing tests on the draft, with the four entries renewed in the copy: 45 files, 1,076 tests, 0 fail. That includes `limits-approved` 112 of 112 and R6 run alone.

**The two overlap times.**
- 08:45:10 to 08:46:10: only the start of a wide run that I threw away whole and repeated later, because its approved table was not yet renewed.
- 09:09:10 to 09:09:50: only the repeat of `astra-fix1-436`, a clean pass.
- The stress counts ran from about 08:30 to 08:42 by my files' times, outside both, so none was repeated.

**A slip of mine.** At 09:11 I started a second copy of the wide runner by mistake and stopped it. Its one test ran to its end, the lock was released, and nothing of mine is running.

**Not finished — for the host.** From `D:/raptor-work/513/redesign/copy`, each as `node --import ./round/hook.mjs --test raptor-port/scripts/limits/<file>` through the lock.

| File | On | Should show |
|---|---|---|
| `redesign-513.test.mjs` | code as built (`node ../apply.mjs restore`, then `node ../apply.mjs drain` to put the draft back) | 15 fail, 4 pass |
| `zz-redesign2-window.test.mjs` | code as built | "answered after…" fails with `FAILED REQUEST_UNCERTAIN`; "never answered" passes |
| `zz-redesign3-window.test.mjs` (W4) | both; never run | passes on both |
| `limits-retry`, `limits-window`, `astra-look-436`, `fable-fixread-408`, whole | draft | green; the last two ran past two minutes here |
| The 39 files that name a barred path or loader (`limits-guard`, `limits-acting`, `limits-extra` among them) | draft | green; I did not run them |

**Unknown.**
1. Whether Microsoft's real sign-in pages leave a request of their own unanswered as they move on. If they do, a correct sign-in still ends `FAILED REQUEST_UNCERTAIN`. The visit's recording could show it today; I may not open it.
2. Fable's point stands for the host: a server listed as files-only is refused in this step.
3. If the browser names a lost answer more than about 100 ms before the closing that caused it, two true lines print, `NO_REPLY` then `INTERRUPTED`. It did not happen in W8's eight runs.
4. All browser runs were headless, on stand-ins.
