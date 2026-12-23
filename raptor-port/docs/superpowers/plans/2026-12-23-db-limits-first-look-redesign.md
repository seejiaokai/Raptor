# The first look's safety stop: the cause and the redesign — [DB-LIMITS-TEST] (23 Dec 26)

**The host's decisions (chat 528), which win over the text below.** It corrects `2026-12-22-db-limits-first-look-fix-design.md`. His yeses: D4352 (findings 1 to 7, and 9 with 2), D4380 (finding 8), D4381 (tonight, within its limits). A fresh Opus builds it, tests first; all four readers read it (D4310).

1. **Accepted as written:** sections 2, 3, 4, 6 and 9. Checked against D4351, D4352 and D4380: no new server, no new question to the database, no longer wait. Of the four alarms it makes looser, each is one he approved: `UNROUTED` and `NO_REPLY` (a request the browser cancelled unsent, D4380), `REQUEST_UNCERTAIN` (an answered request, D4351, D4352), `FORM` (a replaced try, D4352).
2. **Section 5.3 is not accepted as it stands.** D4380: "A request the stop never checked that went out ... still sets off the alarm". The designer was asked for one addendum, a stricter alarm: in the first look's window the stop trips when the browser says that it handed a request to its own network. If that alarm is ever heard in a good run, part C goes back to him. The addendum joins this page.
3. **`csp` is covered by his yes** (section 10, item 3): D4380's row names Microsoft's page "starting something and then blocking it itself".
4. **The marks** (section 6; section 10, item 8): the real records are not made yet, so `write-first-look.mjs` writes them with their moment from the start. The host changes that script after the build: a moment in all three marks, each file written whole, a way to renew that never repeats a moment.
5. **B11's turned expectation (D4303, in plain words for the report):** the test used to expect that a page the browser cancelled ends the run "no reply"; it now expects that this ends nothing. The decision that allows it: D4380.
6. **For the sitting notes:** if nothing happens after a press, press again (section 10, item 6).
7. **The addendum (23 Dec 26; section 12, at the end of this page): its alarm is accepted and built, and wins over sections 4, 5.2 to 5.4 and 9 where it says so. Its five moves wait for him.**
   - **CORRECTED after the four reads (23 Dec 26): the alarm does not hear every request.** It hears one the browser announced and then sent. One the browser never announces (a beacon, `fetchLater`, a file asked for as the page is left) is heard by nothing: only the closed window stops it. So D4380 holds because nothing can leave this window, not by the browser's report. Section 12, 2.3, 5 and 6 claim too much in the same way. The findings: `raptor-port/docs/superpowers/briefs/2026-12-23-db-limits-first-look-redesign-reads.md`.
   - **The alarm (its section 2), as first written:** D4380 now holds. He was told "torn up inside the building: ignore it; actually went out unchecked: sound the alarm". A request the browser sends itself now trips the stop, by the browser's own report. One cancelled in the closed window was never sent: nothing left. That "went out" means "the browser began to send it" is the agent's reading, told to him in the morning.
   - **The five moves (its section 3):** a try that was replaced uses up none of the next one's, at any depth. That is finding 5 and D4352 (told to him as "pressing sign-in twice using up one of the five page moves"). The stop cannot tell his press from a page's own script, so a page that keeps starting loads would be ended by the 15 minutes, not by the five. He was told of his own second press only, so this makes the `FORM` alarm looser than he approved: **not built; it waits for his answer (D4381).** Until then 3.7 stands as built: finding 5 is half held, on the strict side (a good sign-in can end `STOPPED FORM` when he presses again after a further page has asked). What is built gives a move back when the browser cancelled a page before it asked; a page's script can, rarely, cause that too, and he is told so with the question.
   - **The first tab closed during the three reads** (its 2.3 and 8, item 6): as built before, left.
8. **From the builder's first step:** section 9's `NO_REPLY` row does not cover the very first page load, which the command opens itself: strict side, left. Section 4's fourth row holds for requests asked outside the sign-in step.
9. **From the builder's second step (11.2, open point 3): a page that cancels a small request of its own at once can still end a good sign-in, `FAILED UNROUTED`.** Fault 8 by a third door: section 5.4 lets the browser's cancel word count for a page load only. Nothing was sent in any case seen. With the new alarm a request that was sent is heard by itself, so that word could now count for the tab's own files too. **Not built: it makes an alarm looser than the design he was told of, so it waits for his answer (D4381).** Until then X4's second page fails by chance; the test is not changed. How often follows the PC's load: the builder counted 9 of 160, the host 22 of 80 with three other test files beside it (13 of 40 on the committed code, 9 of 40 with the alarm), every one by the old rule, none sent.
10. **Left as they are:** section 10, items 4, 5, 7, 9 to 13. Item 7, a count and a word in the note, is worth having after the first real run; it is not one of his eight.

---

# The first look's safety stop: why the fault keeps coming back, and the redesign

Fable 5.2 (`claude-fable-5-2`), the fresh designer of chat 528, 23 Dec 26. For the host and the builder. Parts A and B: D4352. Part C: D4380.

I read the brief and everything it names. I wrote no project file. The design was tried in my own copy, `D:/raptor-work/528/design/copy`. No commit, push, install, real sign-in, barred file or helper. Part C's approval reached me through the host; I took the host's word for it.

## 1. The answer first

### 1.1 Why this kind of fault keeps coming back

One cause.

Each rule he approved is about one event. A request was answered. An approval was given again. A request never left the browser. The run stopped for a reason. The code keeps no single record of any of these events. It keeps several marks for each, written at different moments by different hands: the stop's own route, the browser's later report, a page-open that fails, the day inside a mark. Each alarm then works the event out for itself from the marks it happens to read.

Every correction so far mended the one formula its failing test stood on. The other formulas went on reading the old marks, so the next read found the same fault at the next door. The tests held the last read's scenario, not the rule.

| Finding | The event | Where it happens | What the alarm read instead |
|---|---|---|---|
| 1 | The stop holds the answer | `route`, at `event.reply=true` | `settled`, written only in `route`'s `finally`, after the browser has taken the answer |
| 6 | The browser says a refused request finished | the browser's report, `end` in `attach` | `open:false, failed:true`, which the stop's `finally` had already written into the browser's half |
| 2 | His approval was given again while a check ran | the marks' file | `proofHosts` kept the marks of its own read, but judged the list by later reads |
| 9 | The same, on the same day | the mark's `date` | a day, so two approvals of one list in one day are one mark |
| 5 | He replaced a try | the policy (`stale`) | the count of moves, taken before the route asked the policy |
| 8 | The browser gave a request up before it asked the stop | the browser's report | `end` took "not judged" for "got out"; the route took a failed page-open for "never started" |
| 3, 4 | The run stopped for a reason; one window failed to close | `visit`; the one closing | the printer led with what closing found; the two closers each wrote the one failure down |
| 7 | (a test) | | its control leaked by chance |

My own first draft fell into the same hole, which is the best evidence I have. I took the words of a failed page-open (`net::ERR_ABORTED`) to mean "he replaced that page". In a real browser the same words end most pages of an ordinary chain of redirects, and six redirects in a row then passed (B12 went red). The fact is not in those words. It is the policy's: has the page it opened asked the stop yet? The design below asks the policy.

### 1.2 Every place that decides whether a request is over, was sent, was refused or was never seen

Line numbers are of the code as built.

`limits-guard.mjs`, `createGuard`:

| Place | Decides |
|---|---|
| `attach`, the `request` listener (775) | The request exists: `{open:true}`, into `pending`; into `attempts` only if it was announced outside a personal step |
| `attach`, `end` and the two listeners (782 to 784) | It is over, and whether it failed (the browser's half). Never judged by the stop: the stop trips, `UNROUTED` |
| `route`, its head (805, 818) | A second call for one request; a request that is already over when the stop is asked: `UNROUTED` |
| `route`, the policy branch (892 to 894) | Approved; sent (`fetched`); answered (`reply`); for a sign-in server, not waited for (`settled`) |
| `route`, the redirect part (908 to 913) | One more move of the five; the page the stop opens again; whether that page "never started" (`policy.lost`) |
| `route`, `catch` (1000 to 1013) | Refused unsent (`aborted`), and whether the browser took the refusal; sent and unanswered (`policy.refused`) |
| `route`, `finally` (1014) | Settled; and, wrongly, the browser's half of a refused request |
| `protect`, `checked` (711) | Whether a send is one the stop itself approved |
| `readStates`, `waiting` (1294) | Still to be waited for; after 10 seconds, `REQUEST_UNCERTAIN` |
| `requestStates` (1308), the second branch of `readStates` (1306), `compareInventory` (1312) | Each reads the list of requests through `states` |

`limits-guard-live.mjs`:

| Place | Decides |
|---|---|
| `states` (157), `difference` (167) | For each listed request: confirmed, refused or uncertain |
| `readPolicy`: `proveCheck` (383) | Which page request is the newest; which tries he has left; that the opened page has asked (`awaiting` cleared) |
| `proveReply` (442), `stale` (374) | An answer that no longer counts |
| `refused` (606) | Whether a lost or refused request ends the step: `NO_REPLY`, `HOST`, `FORM` |
| `reopened`, `lost` (624, 627) | "The page the route opened never started": `NO_REPLY` |
| `database` (701) | A read seen, answered, unanswered |
| `signPage`, the `prove` branch (1057) | The first page-open that fails (`lost`); the wait for the step's end |

`limits-live.mjs`: `visit` (`windows`, `line`, 796 and 822) asks each window whether its stop tripped or it is shut. `command`'s `close` (1017) asks again after closing.

### 1.3 Every place that reads his approvals

| Place | Reads |
|---|---|
| `approvedList` (`limits-guard-live.mjs` 24) | The marks' file, the list, the vocabulary's mark. It reads the file afresh at every call |
| `hostKind` (67) | Through `approvedList`, for every address it judges: every request, and every redirect's target |
| `proofHosts` (110) | The marks' file itself, then `approvedList` once and `hostKind` twice: four separate reads of the file as built |
| `readPolicy` (352, 353) | `proofHosts` once, kept as `approvals`; the list's servers once, kept as `servers` |
| `unchanged` (375) | `proofHosts` again: twice for every request in `proveCheck`, once in `refused` |
| `policy.database` (701) | `approvedList`, for the list of reads |
| `proveFirst` (`limits-live.mjs` 876) | `proofHosts` before any window, and once more after the last read |

## 2. The redesign in five rules

1. **One writer.** In a first look the stop's last word on a request is one word, written once, at the moment it happens, by one function (`settle`). Every wait reads that word.
2. **Each side writes its own half.** The stop never writes what the browser said. Both halves are read in one place, `states`, which every check of the requests already calls.
3. **"Never judged" trips, with two exact exceptions.** Only in the sign-in step, only for the tab's own page, only for the browser's own two reports that it gave the request up. And the policy, which alone knows whether a page it opened has asked the stop, says so when asked (`awaited`).
4. **One approval is judged whole.** A check reads the three marks first and proves at its end that they are still those marks. A mark carries the moment it was given.
5. **One event, one line.** One failed closing is printed once. A first look's reason leads.

Nothing wider: no new server, no new question to the database, no longer wait, no change to the 15 minutes, to any other window or to the five parked commands. The cause is removed inside those limits, with one place where I could not close a door by the browser's report alone (5.3).

## 3. The changes

The builder can take the text below, or the three files in my copy (`raptor-port/scripts/limits/` there). The same diffs are in `round/out/diff/`.

### 3.1 `limits-guard.mjs`, `createGuard`

```diff
@@ after `const routed=new WeakSet(),pending=new Set(),pages=new WeakSet()`
+  // D4352. In a first look the stop says once, at the moment it happens, that it is done with a request, and why:
+  // 'refused' unsent with the refusal taken, 'signin' sent to a listed sign-in server, 'answered' with the answer
+  // in hand. Every wait reads this one word. Nothing else writes it, and it is never written for another window.
+  function settle(event,why) {
+    if(policy?.prove&&event) event.settled??=why
+  }
@@ attach
-    const end=r=>{ if(!routed.has(r)) fail(); if(events.has(r)) events.get(r).open=false; pending.delete(r) }
-    c.on('requestfinished',end)
-    c.on('requestfailed',r=>{if(events.has(r)) events.get(r).failed=true;end(r)})
+    // D4380. In the first look's sign-in step the browser itself may give a request of the tab's own page up before
+    // it has asked the stop: a page load he replaced by pressing again (net::ERR_ABORTED), or a file the page's own
+    // content rules forbid (csp). Nothing of it was sent. Only these two reports count, word for word. A request
+    // the stop never judged that finished, or failed with any other word, at any other time or from any other
+    // frame, trips as before. The browser has one word for cancelled unsent and cancelled after sending: what keeps
+    // the second out is that this window can send nothing itself (openProfile's launch rules), never the word.
+    const tab=c.pages()[0]
+    const gaveUp=r=>{
+      if(!policy?.prove||personal!=='prove'||routed.has(r)) return false
+      let word,own=false,page=false
+      try {
+        word=r.failure()?.errorText
+        own=r.frame()===tab?.mainFrame()
+        page=own&&r.isNavigationRequest()
+      } catch { /* a request with no frame: not one of these */ }
+      return own&&(word==='csp'||page&&word==='net::ERR_ABORTED')
+    }
+    const end=(r,gone)=>{ if(!routed.has(r)&&!gone) fail(); if(events.has(r)) events.get(r).open=false; pending.delete(r) }
+    c.on('requestfinished',r=>end(r))
+    c.on('requestfailed',r=>{if(events.has(r)) events.get(r).failed=true;end(r,gaveUp(r))})
@@ route, the policy branch
-        if(policy.prove&&info.signin&&!info.root) event.settled=true
+        if(info.signin&&!info.root) settle(event,'signin')
         const response=await fetchChecked()
         event.reply=true
+        // D4352. The stop holds the answer from this moment, whatever the browser then does with it or however long it
+        // takes it. In the step it waits no longer. A read, asked outside the step, is still waited for until the
+        // browser itself reports its end.
+        if(!attempts.includes(event)) settle(event,'answered')
         if(await policy.reply(info,response)) {
@@ route, the redirect part
           need(count<5&&response.headers().location,'HOPS')
           const next=new URL(response.headers().location,raw).href
           address(next)
-          navigations.set(page,count+1)
+          if(!policy.prove) navigations.set(page,count+1)
           await handler.abort()
           // He may have replaced this try while it was let go. The page he is on now stays.
           if(policy.stale?.(info)) return
+          // D4352. A first look counts a move when it opens the page, so a try he has replaced uses up none of the five.
+          if(policy.prove) navigations.set(page,(navigations.get(page)??0)+1)
           const token=policy.reopened?.(page)
-          void page.goto(next).catch(()=>{policy.lost?.(page,token)})
+          void page.goto(next).catch(error=>{
+            // D4380. In a first look a page the browser itself cancelled (net::ERR_ABORTED) is not a page that never
+            // started. If it had yet to ask the stop, he pressed again before it could: it ends nothing, and its move
+            // is given back. The same words end every page that did ask and was sent on by a further redirect, so
+            // the words give nothing back by themselves: only the policy knows whether the page had asked.
+            if(policy.prove&&String(error?.message).includes('net::ERR_ABORTED')) {
+              const moves=navigations.get(page)
+              if(policy.awaited?.(page,token)&&moves) navigations.set(page,moves-1)
+              return
+            }
+            policy.lost?.(page,token)
+          })
           return
@@ route, the end of `catch`; the whole `finally` goes
       if(event&&!event.fetched) event.aborted=true
       if(await after(()=>handler.abort(),letter,later)&&event) event.aborted=false
-    } finally {
-      // D4351. In a first look the stop has the last word on a request it refused unsent, and in its step on one it
-      // holds the answer to. The page may be gone before the browser says that the request ended.
-      if(policy?.prove&&event) {
-        const refused=event.aborted&&!event.fetched
-        if(refused) Object.assign(event,{open:false,failed:true})
-        if(refused||event.reply&&!attempts.includes(event)) event.settled=true
-      }
+      // D4351. In a first look the stop has the last word on a request it refused unsent, once the browser has taken
+      // the refusal. The page may be gone before the browser says that the request ended.
+      if(event?.aborted&&!event.fetched) settle(event,'refused')
     }
   }
```

`readStates`, `requestStates` and `compareInventory` do not change.

### 3.2 `limits-guard-live.mjs`

```diff
@@ proofHosts
 // D4323. Before any window: the file's address is the approved one, and the one extra sign-in
 // server carries his own mark for its exact name. The answer stands for all that was approved.
+// D4352. One approval is judged whole. The three marks are read first, and once more after every check that reads
+// them again. They must be the same marks: each carries the moment it was given, so an approval given again in
+// between shows, the same list on the same day included. A mark with no moment could not show it, and is refused.
 export function proofHosts(io) {
-  const v=firstSettings(io),list=approvedList(io),marks=io.store.get('lists')
+  const three=marks=>[marks?.firstLook,marks?.vocabulary,marks?.relay]
+  const read=io.store.get('lists'),[first,words,mark]=three(read)
+  const v=firstSettings(io),list=approvedList(io)
   const database=list.hosts.find(x=>x.kind==='data').origin
   need(database===v.LT_ORG_URL,'ADDRESS')
   const named=(origin,kind,personal,code)=>{
     try {need(hostKind(io,origin+'/',false,true,personal)===kind,code)}
     catch(e) {throw e.code==='HOSTS_CHANGED'?e:translated(e,code)}
   }
   named(database,'data',false,'ADDRESS')
-  const relays=list.hosts.filter(x=>x.kind==='relay'),mark=marks.relay
-  need(relays.length===1&&mark?.by==='owner'&&Boolean(mark.date)&&mark.digest===fingerprint(relays[0].origin),'NOT_APPROVED')
+  const relays=list.hosts.filter(x=>x.kind==='relay')
+  need(relays.length===1&&mark?.by==='owner'&&mark.digest===fingerprint(relays[0].origin),'NOT_APPROVED')
   named(relays[0].origin,'relay','prove','NOT_APPROVED')
-  return fingerprint([list,marks.firstLook,marks.vocabulary,mark,addressKey(io)])
+  const moment=x=>typeof x?.date==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x.date)&&Number.isFinite(Date.parse(x.date))
+  need([first,words,mark].every(moment),'NOT_APPROVED')
+  need(equal(three(io.store.get('lists')),[first,words,mark]),'FIRST_LOOK_CHANGED')
+  return fingerprint([list,first,words,mark,addressKey(io)])
 }
@@ states
+// D4352. A request's end has two halves, and each side writes only its own. The stop's: in a first look it refused
+// the request unsent and the browser took the refusal (settled 'refused'). The browser's: open, and failed. Both are
+// read here, where every check of the requests reads them. Such a request counts as refused while the browser has
+// said nothing of it, or says that it failed. If the browser says that it finished, the refusal did not hold.
 export function states(attempts,letter) {
-  const result=attempts.map(x=>x.open?'uncertain':x.reply&&x.fetched?'confirmed':x.aborted&&x.failed&&!x.fetched?'refused':'uncertain')
+  const result=attempts.map(x=>x.settled==='refused'&&(x.open||x.failed)?'refused':
+    x.open?'uncertain':x.reply&&x.fetched?'confirmed':x.aborted&&x.failed&&!x.fetched?'refused':'uncertain')
@@ readPolicy, the returned policy
-    timeUp() {if(stage!=='done') stuck??='SIGNIN_NEEDED'},
@@
     lost(page,token) {
       if(prove&&token&&page===tab&&token===awaiting&&!shut(tab)&&!ended()) stuck='NO_REPLY'
     },
+    // D4380. Whether the page the route opened has yet to ask the stop. Asking changes nothing.
+    awaited:(page,token)=>Boolean(prove&&token&&page===tab&&token===awaiting),
```

`timeUp` goes because nothing in the product calls it (the reads page lists it), and `readPolicy`'s entry is renewed anyway. Its tests pass the limit by the clock instead (3.6).

### 3.3 `limits-live.mjs` (not in the approved table)

Only the last printer changes. `command`'s `finally` stays as built: an older proof (`astra1-fix6read-412`) runs that block's text by itself, and went red when I named `op` in it.

```diff
@@ the last printer
     // One list, printed here only. What closing found leads a stop and follows a finished command.
+    // D4352. A first look's stop is led by the reason its step ended for, the one its note holds. What closing found
+    // follows, and one failed closing is one line there, whoever tried it: the stop when it tripped, or the command
+    // at its end.
     const completion=command.completions?.get(e),done=completion?.completed
     const later=e instanceof Refusal&&e.later||[]
     const code=e instanceof Refusal?e.code:'INTERNAL'
     // Only a line that stands alone may carry an instruction to retry.
     const alone=!completion&&!later.length
+    const first=process.argv.at(2)==='first-look',reasonLeads=first&&!done
+    const closing=()=>{
+      const told=new Set()
+      for(const error of completion?.closeFailures??[]) {
+        if(first&&error.cause&&told.has(error.cause)) continue
+        told.add(error.cause)
+        log(outcome('FAILED',error.code,error.letter,done?.count,true))
+      }
+    }
     if(done) print(done)
-    for(const error of completion?.closeFailures??[]) log(outcome('FAILED',error.code,error.letter,done?.count,true))
+    if(!reasonLeads) closing()
     if(!done) {
       ...
     }
     if(e instanceof Refusal){
       ...
     }
+    if(reasonLeads) closing()
     process.exitCode=1
```

### 3.4 `limits-approved.mjs`: six entries, no other

| File | Entry | As built | With the text above |
|---|---|---|---|
| `limits-guard-live.mjs` | `proofHosts` | `3d1072b70759ba91` | `0f089cfdbaea8bf6` |
| `limits-guard-live.mjs` | `states` | `4d6d03c826cb2a68` | `2577031414a9d18d` |
| `limits-guard-live.mjs` | `readPolicy` | `9f1f63e78bc56332` | `079061bb95b6a1ab` |
| `limits-guard.mjs` | `createGuard.settle` | new, after `'routed,pending,pages'` | `9090f1ffbb7ab36e` |
| `limits-guard.mjs` | `createGuard.attach` | `4b453735b40a567e` | `bfc05f468447ad6f` |
| `limits-guard.mjs` | `createGuard.route` | `77a1afde5042a07a` | `7eb60cda7fcfe129` |

The new figures hold only for my copy's exact text. If the builder's text differs by one character, renew by the table's own rule; `round/renew-approved.mjs` does it and lists what it renews. `structure()` gives `[]` for all three files, on the lists alone and with the renewed table.

### 3.5 Each change: its test first, its control, what it could break

New tests are in `limits-first-look-fix.test.mjs` (H0 to H9) and `limits-first-look-fix-window.test.mjs` (W14). "Red as built" means it failed on the code as built in my copy's second folder and passes on the draft.

| # | Change, finding | Red as built | Control (green on both, unless said) | Entries | What it could break |
|---|---|---|---|---|---|
| 1 | `settle`, written at the answer (1) | Astra 1 "held handoff"; Astra 2 "last answer held"; H1 ×4 (the kept answer, the second GET, the extra server's page, an answer the policy then refuses) | "H1 control": a read asked outside the step still waits for the browser's own report. F3's four "still fails the run" tests. H0: only `settle` writes the word | `settle`, `route` | A step request that was answered and that the browser never takes is no longer waited for. That is the rule he approved. Nothing is sent by it: the stop fetched the answer itself. With the `finally` gone, a path that misses all three calls leaves the request waited for 10 seconds and then `REQUEST_UNCERTAIN`: the strict side |
| 2 | `states` reads both halves (6) | Security S1 ×2; Fable "2 … FINISHED, still fails the run"; H6 ×2 | Security's control; Fable's two "2 control"; F3 "refused unsent just after the step" | `states` | `states` is shared by every window. No other window ever has the word `settled`, so its answers there are unchanged (H6's control rows; `limits-guard` 140 of 140) |
| 3 | The move counted at the opening, given back if the page never asked (5) | Astra 2 "one replaced redirect"; H5 "let go"; H5 "opened" | H5 "none"; H5 "chain"; B12 in a real browser (five pass, the sixth is `FORM`) | `route`, `readPolicy` | See 3.7 |
| 4 | The browser's two reports (8) | Fable "1 …" ×2; Opus "a press he replaced"; H8 first test; in a real browser X4's forbidden picture and three presses at 0 ms | H8 "every other report" (50 cases); H8 "outside the step, and in every other window" (6); H8 "comes to the stop after all"; Fable's three "1 control"; W14 | `attach` | Section 5 |
| 5 | A page the stop opened that the browser cancelled is not "never started" (8) | H8 "the page the stop opened fails with `net::ERR_ABORTED`…" ×4 | H8 controls ×4 (cut in on by another page, a time-out, `net::ERR_FAILED`, an invalid address: still `NO_REPLY`); B11; H7 | `route`, `readPolicy` | If the browser cancels that page and he does not press again, the run no longer ends `NO_REPLY` at once. It waits for him, to the limit, then `SIGNIN_NEEDED` |
| 6 | One approval judged whole; a mark carries its moment (2, 9) | Astra 2 "approval renewal inside the last check"; Opus test 4; H2 ×3; H2 "while a request is being judged"; H9 | F2 ×4; Opus "another day"; W2; R7 | `proofHosts` | Every stored mark needs a moment. The ones on his PC have a day only, so the first look stops `NOT_APPROVED` before any window until the host's writer renews them (section 6). The vocabulary's mark is also read by other commands; they ask only that a date is there, so a moment passes |
| 7 | One line for one failed closing; the reason leads (3, 4) | Astra 1 "reason before close", "one failed close reported once" | `limits-outcome` 26 of 26, `limits-live` 123 of 123, `astra1-fix6read-412` 3 of 3: every other command prints as before. Fable X1: closing prints nothing after `DONE` | none | Two different failures that carry the very same error object would print once. That is the duplicate, and I know no other case. Both parts are for the first look only. The same two closers serve every command, so another command whose stop trips and whose window then fails to close still prints that failure twice, as built: outside my limits, one condition to drop if he wants it |

### 3.6 Tests mended, and what each used to expect (D4303)

| Test | Change | Why |
|---|---|---|
| W11 | Its control (`escaped>0` over up to 12 pairs) is gone. The closed side stays, three runs | Finding 7: the control leaked by chance. What gets out without the rules is now shown by ways out that get out every time: W12, W13 and the new W14 |
| B11 | The made-up failure of the opened page is a time-out, no longer `net::ERR_ABORTED`. It still expects `STOPPED NO_REPLY` | **An expectation turned round.** It used to hold that a page-open failing with the browser's cancel word ends the run `NO_REPLY`. H8 now holds the opposite for that word: it ends nothing. The decision that allows it is D4380 |
| W3 ×2 | The page posts on only after a second request, which the made-up server answers once the page's own request has arrived | Fable's read: 4 of 14 failed in their own set-up under load. Not re-tried under load by me |
| W8 | Title only: "names the closing, with or without the stop's own line" | It already allowed `FAILED UNROUTED` beside it |
| R11 (two rows), R11a | The limit is passed by the clock. Same expectations | `timeUp` is gone |
| Opus tests 3, 4 | Its "noticed, or refused" is now "noticed, and refused" | Stricter |
| Every made-up mark | `date` is a moment: `limits-live-standin.mjs` `mark`, and the marks typed into nine test files | Change 6 |

Three guards that no test held now have one: `!attempts.includes(event)` ("H1 control"), `ended()` in `refused` and `!ended()` in `lost` (H7). I took each guard out in a folder of its own, and its test failed each time: `REQUEST_UNCERTAIN` for the first, `NO_REPLY` where `SIGNIN_NEEDED` was due for the other two.

The readers' eight proof files become standing tests as they are in my copy, each under its own name: `astra1-first-look-fix-523` (4), `astra2-first-look-fix-523` (3), `security-first-look-fix-523` (3), `fable-first-look-fix-523` (8), `opus-first-look-fix-528` (4), and in a browser `fable-first-look-fix-523-window` (8), `fable-stress-523-window` (3) and `security-w11-control-523-window` (W13). All eight loaded from `scripts/limits/` as they were; I mended no import path. I changed only their made-up marks and Opus's tests 3 and 4. Astra 2's first test fires at the 8th and the 3rd reading of the marks, counts that move if a check reads them more or fewer times; H2 holds the same rule at every reading and is the one to trust.

For the builder to take from `raptor-port/scripts/limits/` in my copy: the three product files and `limits-approved.mjs`; `limits-live-standin.mjs`; the four first-look test files (`limits-first-look`, `-window`, `-fix`, `-fix-window`); the eight proof files.

Not for the builder: `zz-probe-c-528-window`, `zz-probe-b12-window`, `zz-probe-click-528-window`, `zz-opus-probe5-window` (probes), and the folders `scripts/limits-base` and `scripts/limits-m1` to `-m3` in my copy.

### 3.7 The five moves, exactly

- A first look counts a move when the stop opens the page, after it has asked the policy whether the try was replaced. Other windows count as before.
- If the opened page fails with the browser's cancel word and the policy says it had not asked yet, the move is given back. The policy clears that mark only when a page request of the tab reaches it, so a late report cannot give a move back to a later chain.
- An ordinary chain is untouched: five pass, the sixth is `FORM` (B12 in a real browser, H5 "chain").
- What it could break. The five bound a chain of redirects that servers send. They never bounded page loads a page's own script starts, each of which a listed sign-in server must answer and which the 15 minutes end. A script can, rarely, make the browser cancel a page the stop opened (Opus's count: 1 or 2 in 34 scripted double presses). Each such cancel now gives one move back. I see no way to a request the stop would not judge.

## 4. Every alarm the design changes

| Alarm | Direction | Exactly |
|---|---|---|
| `FAILED UNROUTED`, a request the stop never judged | **Looser** (D4380) | No longer for two reports, word for word, and only in the first look's sign-in step, only for a request of the tab's own main frame: `csp` (any request), `net::ERR_ABORTED` (a page load). Everything else trips as before: finished; any other word; a file with `net::ERR_ABORTED`; another frame or tab; before or after the step; every other window; a request given up that reaches the stop after all |
| `STOPPED NO_REPLY`, a page the stop opened never started | **Looser** | Not when the browser itself cancelled that page (`net::ERR_ABORTED` in the page-open's own words) before it had asked the stop. If it had asked, nothing changes: `lost` did nothing then, as built. Every other failure as before |
| `FAILED REQUEST_UNCERTAIN`, the 10-second wait | **Looser, as he approved in D4351** | A step request the stop holds the answer to is not waited for from the moment the answer is in. As built it was waited for until the browser had taken it |
| `FAILED REQUEST_UNCERTAIN`, a refusal that did not hold | **Stricter** than as built | A request the stop refused that the browser reports as finished fails the run again, as it did before D4351 and does in every other window |
| `STOPPED FIRST_LOOK_CHANGED` | **Stricter** | Also when a mark is written between the first and the last reading inside one check |
| `STOPPED NOT_APPROVED` | **Stricter** | Also for a mark with no moment (`2026-12-23T01:02:03.456Z`, that form only) |
| `STOPPED FORM`, the sixth redirect in a row | **Looser, for replaced tries only** | A try he replaced uses up none of the five (3.7) |
| The printed lines | Neither | A first look's reason leads; one failed closing is one line. Every other command prints as before |

No other alarm changes. `timeUp` was no alarm: nothing called it.

## 5. Part C: telling "cancelled unsent" from "sent, then cancelled"

### 5.1 By the browser's report they cannot be told apart

- Playwright 1.62.1 hands on one text for a failed request: `event.errorText || event.blockedReason || ""` (`coreBundle.js` 36190). The browser's `canceled` flag goes only to its own frame code (36191), never to us.
- A real run in my copy (`zz-probe-c-528-window`, in both the small and the full browser): a page load cancelled before it was handed to the stop (12 of 12 rounds), and one let through on purpose, received by a server and then cancelled, both say `net::ERR_ABORTED`. The only difference the browser itself shows is that the second was handed to its network. Playwright does not pass that on.

So the design does not tell them apart by the word, and says so in its comment.

### 5.2 What keeps the second one out

1. **The exception is narrow.** Never judged by the stop, the first look's sign-in step, the tab's own main frame, a page load, and that one word.
2. **In this window a page load cannot be sent unjudged.** At the stop's order the browser holds every request of the tab before it sends it, and asks the stop. The request the browser reports and fails without asking the stop is one it gave up before that hold (`_onLoadingFailed`, 36167 to 36192, reports it with no route). One that finished without asking is not reported at all (`_onLoadingFinished`, 36152 to 36166), so no listener of the stop could ever see it: what stops that one is the window, as built.
3. **And if one did get past, the window lets it reach nothing.** The first look's own launch rules give it no name service, a dead way out and no other path (D4351). **Its own control, W14**, a real run in the window as the command opens it: a page load let past the stop on purpose reaches nothing, left alone or cancelled at once. Left alone it fails with a word of the network (after 12 to 14 ms in my probe), and that word trips the stop. With the rules taken away the same page load gets out, every time.

### 5.3 What is left, said plainly

A page load that got past the stop and was cancelled inside those few milliseconds would say `net::ERR_ABORTED` and would not trip. It would have reached nothing. I know no way for a request to get past, and W14 shows where it would end.

If his rule must hold by the browser's report alone, it cannot: that goes back to him. One stricter thing would do it, and I did not design it because it is a new alarm: the stop already has its own line to the browser, and could trip on any sign that the browser handed a request to its own network, which in this window should never happen at all.

### 5.4 An unchecked request that really got out

| It would look like | The stop |
|---|---|
| Announced, never judged, reported as finished | Trips, `UNROUTED` (H8 control) |
| Announced, never judged, failed with any other word | Trips (H8 control: 21 other words, each for a page load and for a file; W14 shows the network's word in the real window) |
| A file, never judged, cancelled | Trips (H8 control) |
| From another frame or tab, or outside the sign-in step | Trips (H8 controls) |
| A page load of the tab, in the step, sent and cancelled | Does not trip: 5.3 |
| Never held by the stop, and finished | By the source it is not reported to any listener at all, so no alarm of the stop could ever see it. That was so before this design and is why D4351 closed the window. Unchanged |

## 6. The writer of the real marks

`D:/raptor-work/513/write-first-look.mjs` is the host's. I read it and never ran it.

1. **Every mark it writes carries the moment of writing:** `date:new Date().toISOString()`, for all three marks, his own included. Today it writes the day (its `today`), and his mark has a fixed day typed in.
2. **It needs a way to renew.** Today it writes only where nothing is there. The records on his PC hold day-only marks, so after the build the first look stops `STOPPED NOT_APPROVED` before any window until they are written again.
3. **It writes each file whole:** to a new file beside it, then renamed over. The stop reads the marks from disk at every reading.
4. **It never writes the moment that is already there.** Two approvals in one millisecond would be one mark. By hand that cannot happen; a script can check.

**A mark with no time.** Before a window: `STOPPED NOT_APPROVED`, nothing opened, nothing written, no note. If a mark loses its time while a run is on: `STOPPED FIRST_LOOK_CHANGED`, like any change to his approvals, and the note holds that code and the stage.

## 7. For him, in plain words (for the host to use)

1. If you press the sign-in button twice, or Microsoft's page blocks one of its own pictures, the test no longer ends with a failure. Nothing was sent in either case.
2. If the browser drops a press, the page just stays. Press again. The 15 minutes still end it.
3. Approving a list again, even the same one on the same day, now always stops a running test. Each approval is stamped with its exact time.
4. Before the next sitting the approvals on your PC must be stamped once more by the host's script. Until then the test stops before it opens a window.
5. The first line printed is now always the reason the note holds.

## 8. What I ran

All through `gatelock.mjs exec`, at most four side by side, each hold about a minute or less. `--import file:///D:/raptor-work/528/design/copy/round/hook.mjs`, from `raptor-port` in my copy. Scripts: `round/unit.sh`, `window.sh`, `wider.sh`, `bite.sh`, `click.sh`, `others.sh`, through `round/held.sh`; their results are under `round/out/`.

**On the code as built** (my copy's second folder, `scripts/limits-base`: the three files and the table as built, the tests as they now stand):

| Files | Result |
|---|---|
| The five no-browser proof files | Fail: Astra 1, 3 of 4. Astra 2, 3 of 3. Security, 2 of 3. Fable, 3 of 8. Opus, 2 of 4. The ones that pass are their controls |
| `limits-first-look-fix`, 61 tests | 20 fail, every one a new test. 41 pass: the 31 old ones and the 10 new controls |
| `limits-first-look` 114, `limits-approved` 112 | All pass |
| The browser proofs | Not run again by me. The host's own runs as built: three presses at 0 ms, 6 of 6 `FAILED UNROUTED`; X4's forbidden picture, `FAILED UNROUTED`; Opus's double presses, 1 of 34 and 2 of 34 `FAILED UNROUTED` |

**On the draft, in its final text:**

| Files | Result |
|---|---|
| The five no-browser proof files | 4, 3, 3, 8 and 4: all pass |
| `limits-first-look-fix` | 61 of 61 |
| `limits-first-look` | 114 of 114 |
| `limits-approved`, with the renewed table | 112 of 112 |
| `limits-guard` 140, `limits-outcome` 26, `limits-live` 123, `limits-look` 25 | All pass, with the counts of the host's full run as built |
| Four older proofs: `astra-fix3read-410` 3, `astra-fix4-492` 2, `astra1-fix6read-412` 3, `astra1-look-436` 6 | All pass |
| Ten older files that run a first look or read its approvals: `fable-fix3-456` 13, `astra1-fix2-436` 6, `fable-fix2-436` 10, `opus-read-408` 9, `astra1-fix1-436` 2, `fable-fix1-436` 6, `astra-fix2-436` 1, `security-fix3-456` 2, `opus-fix3read-410` 9, `limits-retry` 10 | All pass, with the counts of the host's full run as built |
| The three one-guard-removed folders | Each test fails, as it should (3.6) |
| `structure()` on the three files | `[]`, on the lists alone and with the table |
| Two real presses, 0 to 68 ms apart, 36 rounds, in a browser (`zz-probe-click-528-window`) | `DONE` 36 of 36, and the same on the code as built: section 10, item 5 |

**In a browser, on the draft with the stop's two files in their final text.** The printer in `limits-live.mjs` was reshaped after these runs; no browser file runs the printer, and the files that do are in the table above.

| Files | Result |
|---|---|
| `limits-first-look-window` | 38 of 38 |
| `limits-first-look-fix-window` | 24 of 24: the 23, and W14 |
| `fable-first-look-fix-523-window` | 8 of 8. X4's three pages all end `DONE` |
| `fable-stress-523-window`, 6 rounds each | `DONE` 18 of 18, the presses 0 ms apart included |
| `security-w11-control-523-window` (W13) | 1 of 1 |

**In a browser, one line earlier** (before `timeUp` went, which nothing calls):

| Files | Result |
|---|---|
| Opus's double presses on the real stop (`zz-opus-probe5-window`) | 34 of 34 and 34 of 34 end as the probe expects. No `FAILED UNROUTED` |
| W11, W12, W14 once more | 3 of 3 |

Two of my own drafts went red on the way, and both are corrected in the figures above. B12 in a real browser: six redirects in a row passed (1.1 says why). `astra1-fix6read-412`: 2 of 3, when I named `op` in `command`'s `finally` (3.3).

**Not run on the draft:** `limits-window` (25 browser tests of the other windows; my last try found the PC taken), `fable-fixread-408` (about two minutes alone), and the other 66 limits test files. The host's `all.sh` runs the whole set in about four minutes, and the pull request's own run is the full check. Nothing was run under load.

Six of my holds were given up after five minutes with nothing started, behind other chats' walks and checks; the lock's status said so each time. One early hold waited 21 minutes behind a hung browser until the host stopped it. Nothing of those ran.

## 9. Every way the run can end

His one step stays the same: anything other than a single `DONE` line, he tells the agent every line. Lines are printed as `… A 0 results/`.

**The note** exists only once the window has opened. It holds fixed words: the stage the exchange stood at, the code of the line printed first, for `ACCOUNT` one word of detail, which read was refused, the three kept answers' codes and the count of refused requests. Never an address, a name or an id. **Changed by this design** is in bold.

| What happened | Line printed | The note | May he run it again? |
|---|---|---|---|
| Extra words, or `--signin` | `STOPPED ARGUMENTS` | none | Yes, with the plain line |
| A value in his private file is missing or malformed; a hosting value changed; the store or the folder's record is not as left | `STOPPED PRIVATE_INCOMPLETE`, `BASE_CHANGED`, `PRIVATE`, `NOT_MADE_HERE` | none | After the agent has looked |
| Another test command is running | `STOPPED LOCKED` | none | Yes, after it ends |
| Accounts are already bound | `STOPPED NO_BINDING` | none; nothing written | No: the first look is over once accounts are bound |
| The file's address is not the approved one | `STOPPED ADDRESS`, no window | none | After the list is renewed for the corrected address |
| The list does not match its mark, or **a mark was written while it was being checked** | `STOPPED FIRST_LOOK_CHANGED`, `HOSTS_CHANGED`, no window | none | Yes, once the approvals stand still |
| A mark is missing or not for this list, or **a mark has no moment** | `STOPPED NOT_APPROVED`, no window | none | After the host's script has renewed the marks |
| The database answered, but not by sending the window to sign-in | `STOPPED ADDRESS` | `ADDRESS`, the stage | After the address is checked with him |
| The sign-in would use a server not on the list | `STOPPED HOST` | `HOST`, the stage | No: a new server needs his yes |
| A step got no answer; a page the stop opened never started; a read was not answered. Not a try he replaced. **Not a page the browser itself cancelled** | `STOPPED NO_REPLY` | `NO_REPLY`, the stage | Yes, after the folder is cleared. Twice: the agent looks |
| 15 minutes passed. **Also: the browser dropped a press or cancelled a page and he did not press again** | `STOPPED SIGNIN_NEEDED` | `SIGNIN_NEEDED`, the stage | Yes, after the folder is cleared |
| He closed the window | `STOPPED INTERRUPTED` | `INTERRUPTED`, the stage | Yes, after the folder is cleared |
| An answer came in an order or form the stop does not know; the extra server did not answer 200; six redirects in a row (**a try he replaced uses up none**); the reads were malformed or took over two minutes | `STOPPED FORM` | `FORM`, the stage | No: a design stop, the agent reads the note |
| His approvals or his private file changed during the run, **the same list approved again on the same day and inside one check included**; also found after the last read, so never `DONE` | `STOPPED FIRST_LOOK_CHANGED` or `BINDING_MISMATCH` | that code, the stage | Yes, once they stand still and the folder is cleared |
| The database did not accept the sign-in, or the signed-in user is not the test admin's one enabled user | `STOPPED ACCOUNT` | `ACCOUNT`, the detail word, the read | After the agent has read the note |
| The database belongs to another Microsoft account or environment, or its two answers disagree | `STOPPED BINDING_MISMATCH`, `ENVIRONMENT`, `ORGANISATION` | that code | After he has copied the address again; `ORGANISATION`: the agent looks |
| A request sent to the database or the extra server got no answer in 10 seconds; the browser did not take a refusal; **a refused request that the browser reports as finished**. **Not an answered request the browser is slow to take** | `FAILED REQUEST_UNCERTAIN`, then the reason if there is one | `REQUEST_UNCERTAIN` | No: he tells every line, the agent looks first |
| The stop tripped: a request it never judged ended, a worker started, the browser followed a redirect. **Not the browser's two own reports in the sign-in step** | `FAILED UNROUTED`, then `STOPPED INTERRUPTED` if the window is gone | `UNROUTED` | No: he tells every line, the agent looks first |
| It stopped for a reason and he also closed the window | The reason, then `STOPPED INTERRUPTED` | the reason | As the reason |
| **Any stop, and the window then failed to close** | **The reason first, then one `FAILED` line for each failed closing** | the reason | No: the agent looks first |
| The test itself failed, or the note could not be written | `STOPPED INTERNAL`, with `FAILED INTERNAL` if it was the note | `INTERNAL`, or none | No: the agent looks before any repeat |
| All matched | `DONE` | `OK`, stage `done` | Nothing to repeat. If a `FAILED` line follows, closing failed: he tells every line |

The rows that this design does not touch are taken from the first design's section 4, not tested again by me.

## 10. What I could not settle

1. **Part C by the report alone (5.3).** A page load that got past the stop and was cancelled within those few milliseconds (12 to 14 in my probe) would not trip. It would reach nothing. If his rule must hold by the browser's report alone, it cannot, and that goes back to him. The stricter alarm named in 5.3 would be a new design.
2. **"As now" in D4380.** A request the stop never held that finished is not reported to any listener, by the source, before and after this design. The closed window is what stops it. If his ruling's words should say so, the host words it.
3. **Whether his yes covers `csp`.** The browser refuses that request under the page's own rules; it does not cancel it. It was the serious half of finding 8 as put to him, never sent, never asked of the stop. I read his yes as covering it. The host should check D4380's words.
4. **Whether Microsoft's real page does either thing.** Every page here is made up.
5. **A real press.** I pressed the button twice with a real mouse, 0 to 68 ms apart, 36 rounds, on the real stop (`zz-probe-click-528-window`). The draft ended `DONE` 36 of 36. So did the code as built, which would have tripped otherwise: each page the browser cancelled must already have asked the stop. So this probe did not meet the fault, and shows only that the draft does no harm there. The fault is shown by scripted presses (as built: 6 of 6 at 0 ms; 3 of 68 double presses). Whether a real press can land in the gap I could not show either way.
6. **A page the browser cancels with nothing after it** now ends at the limit, `SIGNIN_NEEDED`, not `NO_REPLY` at once. The sitting notes could say: if nothing happens after a press, press again.
7. **No trace either way.** An exempted request leaves no line and nothing in the note. And when the stop does trip on a request it never judged, nothing keeps the browser's word for it, so nobody can tell afterwards which case it was. The browser has other words for a request it blocks before sending (mixed content is one); those still trip, on purpose. A count and a word in the note would settle it at the first real run. That changes the note's shape; I did not design it.
8. **His own mark.** Writing his existing approval again with a moment changes its form, not what he approved. Whether the host's script may do that without a new yes is the host's call, or his.
9. **A page-open cut in on by another page** ("is interrupted by another navigation") happens on ordinary redirects: 12 of 12 in my probe. As built it calls `lost`, which does nothing only because the page's own request had reached the stop first, each time. If that order ever turned, the run would end `NO_REPLY` wrongly. I saw no such turn and left it as built.
10. **The exception ends with the step.** A report of a given-up request that lands after the last answer trips as before. I know no page that would do it then.
11. **Finding 4 in a real run.** Playwright's second closing of one window returns without a word, so the doubled line came from stand-ins that share one failed closing. The change is harmless in a real run. A failure of the stop's own closing that arrives after the command has printed is still lost; that is not one of the seven.
12. **Not run** (section 8): `limits-window`, `fable-fixread-408`, 66 other limits test files, and nothing under load. W3's mend is untried under load, where it used to fail.
13. **Known and unchanged:** the 15 minutes follow the PC's clock.

---

## 11. As built (23 Dec 26, the builder, before the readers)

### 11.1 The first step (committed as cf12a1dc04)

**Built as section 3 says, with no difference.** The 104 changed lines of the three product files are the 104 signed lines of section 3, checked by script both ways. The six figures of 3.4 came out the same when the table was renewed by its own rule from the table as built; no other entry changed. Section 5.3's extra alarm is not in it: that is the second step (11.2).

**Red, then green.** New and mended tests first, on the code as it stood; then with the product code.

| File | As it stood | As built now |
|---|---|---|
| `astra1-first-look-fix-523` | 3 of 4 failed | 4 pass |
| `astra2-first-look-fix-523` | 3 of 3 failed | 3 pass |
| `security-first-look-fix-523` | 2 of 3 failed | 3 pass |
| `fable-first-look-fix-523` | 3 of 8 failed | 8 pass |
| `opus-first-look-fix-528` | 2 of 4 failed | 4 pass |
| `limits-first-look-fix` | 20 of 61 failed, all new tests | 61 pass |
| `limits-first-look`, `limits-approved` | 114 and 112 pass | the same |
| `limits-guard`, `limits-outcome`, `limits-live` | not run before | 140, 26 and 123 pass |
| `limits-first-look-window`, `limits-first-look-fix-window` | not run before | 38 and 24 pass |
| `fable-first-look-fix-523-window`, `fable-stress-523-window` (8 rounds each), `security-w11-control-523-window` | not run before | 8, 3 and 1 pass |

Every red was red for the reason the design gives, and every control was green. The six files with a red test were run twice as the code stood, the second time after another chat's hung runs had been stopped: the same tests failed. No test of the project is gone; one title is reworded beside W8's (R11a). The whole set, once: 99 files, 2,071 pass, none fail.

**Each guard taken out or loosened, one at a time (23 ways).** For 21 a test fails. For two none does, both in the last printer of `limits-live.mjs`:
1. That a *finished* first look still prints what closing found after `DONE`, by the condition `!done`. Without it the printed order comes out the same in the cases I can think of, so this may be no gap.
2. That another command still prints one failed closing twice, as it always did, by the condition `first`. No test said so then. P4 does now (11.2).

**Changed or removed expectations.** Only those of 3.6. None other was found in the test files' differences. After the full run I changed five comments that named a model; no code line changed. The two files that open no browser and the one long proof file ran again, and the two browser files were only checked to load.

**Open after both steps.**
1. **Finding 5 is only half held. It waits for the owner (the host's decision 7).** Section 4 and section 9 say that a try he replaced uses up none of the five moves. Section 3.7 gives a move back only while the page the stop opened has not yet asked the stop. If it has asked, and he presses again before its answer is in, the old try's moves still count: with one page behind him the new try is stopped (`FORM`) at its fifth move, three pages into a chain at its third. It is the strict side, a good sign-in stopped, and the same as before this build. Two failing tests for it ("asked" and "deep") are in `D:/raptor-work/528/build/draft/limits/limits-first-look-fix.test.mjs`, not in the project. The designer's answer is section 12, part 3. None of it is built.
2. The very first page load, the one the command itself opens, is not covered by the change to `NO_REPLY`: if the browser cancelled it before it asked the stop, the run still ends `NO_REPLY`. Section 9's row reads as if every page were covered. Nobody can press anything at that moment, so I left it.
3. Inside the sign-in step a refused request that the browser reports as finished fails nothing: the step's own requests are not on the list the checks read. That is as before and as in every other window. Section 4's fourth row holds for requests asked outside the step.
4. The comment in `command`'s closing block still says that the printer puts closing's lines before the stop. For a first look that is no longer so. The design keeps that block word for word (3.3), so I left it.

### 11.2 The second step: the alarm alone

**Built as section 12, 2.2 says, with no difference:** only `createGuard.attach` changed, and its figure is the addendum's, `dc89e50eb123862f`. `readPolicy` and `createGuard.route`, and their figures, are as committed in cf12a1dc04. Nothing of section 12, part 3, is in the code or the tests: not `moves`, not H5 "asked", "deep", "many" or "cut in", not W18.

| File | On the committed code | With the alarm |
|---|---|---|
| `limits-first-look-fix` (61, and H10's 8) | 7 of H10's 8 failed; its control and the 61 passed | 69 pass |
| `limits-first-look-fix-window` (24, and W15 ×2, W16 ×3, W17 ×3) | W16 ×2 and W17 ×3 failed; W15 ×2 and W16's control passed | 32 pass |
| `limits-first-look-window` | not run again | 38 pass |
| `limits-outcome` (26, and P4) | 27 pass: P4 is a control | 27 pass |
| The five no-browser proof files, `limits-first-look`, `limits-approved`, `limits-guard`, `limits-live` | as in 11.1 | the same counts |

**W16 is mended, and only so is it red for the design's reason.** As the draft had it, W16 on the committed code ran out of time after a minute in each of my three runs, and so it did in the designer's own runs; section 12, 2.4 says `DONE`. The test's own press waited for the held page load to end, so the press never came and nothing was cancelled. Now the page posts its form itself once that load has arrived. On the committed code both browsers then end `DONE`, with the request received and the browser's own `net::ERR_ABORTED` for it: the case D4380 names. With the alarm, `FAILED UNROUTED`, 5 of 5 in each browser.

Three of H10's reds (the page load said to be sent after all, and the two for a lost line) fail because the made-up line has no listener to call: the committed stop never listens. That is the design's reason, in a blunt form.

**The whole set, once:** 99 files, 2,087 pass, 1 fails: X4's second page in `fable-first-look-fix-523-window`, "cancels a request of its own at once". It is not the alarm. It is open point 3 below. It fails only now and then, so one clean run of the whole set, the first step's included, does not show it gone.

**P4, a test of the builder's own** (`limits-outcome`): one failed closing that both the stop and the command wrote down is one line in a first look, after its reason, and still two lines, before the stop's own, in every other command. To make it, that file's made-up command hands its own list of failed closings to the closing step, and knows the word `first-look`.

**Each guard of the alarm taken out or loosened (10 ways), and the printer's conditions (4):** a test that opens no browser fails for all but one, the `!done` of 11.1.

**Closing a good run does not trip the alarm.** A window that is closing also loses the stop's line, and the stop then asks for a new one: had the browser ever given it, a good run would end `FAILED`. Closed 48 times after a good sign-in, in the small and the full browser, by the command's own closing, by closing the window, and by closing the tab first: `DONE`, the new line refused, no trip, each time.

**A loaded PC.** Between 05:46 and 06:06 another chat's search used the whole processor. In a window run of those minutes W7 ended `STOPPED NO_REPLY` after half a minute and the file ran out of time. After it was over W7 passed 5 of 5 without the alarm and 5 of 5 with it, in turn, and the whole file passed. Under such a load a page load can miss the browser's own 30 seconds, so a good sign-in can end `NO_REPLY`: the strict side, as before.

**Changed or removed expectations:** none. H10, W15 to W17 and P4 are new.

**Open, for the alarm:**
1. The stop listens only where the window can give it a line. A real browser always can. A made-up window without one, as most tests use, opens a first look with no alarm and says nothing of it.
2. A trip by the alarm and a trip by the old rule leave the same line and the same note (`UNROUTED`), as section 12, 8, item 4 says.
3. **A page that cancels a request of its own at once can still end a good sign-in, `FAILED UNROUTED`.** When the browser drops such a request before it has asked the stop, it reports a file never judged, with `net::ERR_ABORTED`. Part C lets that word count only for a page load, so this trips, as section 5.4 says it should. Counted afterwards, in turn: 4 of 80 tries on the committed code, 5 of 80 with the alarm, every one by that old rule and none by the alarm. All nine came in the second half of the count, so it may come and go with the PC's load, which I did not measure then. In each the request had not reached the server. Whether Microsoft's real page does this is not known. To let it pass would make an alarm looser: not built, for the host and the owner. Until then X4's second page fails by chance.

---

# 12. Addendum to the first look's redesign: the stricter alarm of 5.3, and the five moves by try

Fable 5.2 (`claude-fable-5-2`), chat 528's designer, 23 Dec 26. On top of the design as accepted (`round/design.md`). Two items and nothing else: the host's (D4380) and the builder's find (finding 5, D4352). Same working rules. Nothing written outside my copy.

## 1. In short

1. **The alarm is designed, and it is silent in every good sign-in I ran.** In a first look the stop listens, on the line it already has, for the browser saying that it sends a request of the tab's page itself. Said once, the stop trips, `FAILED UNROUTED`.
2. **The test the host asked for cannot go green in the first look's own window, and that goes back to the host.** A page load let past the stop there and cancelled at once does not trip. The browser says nothing, because it sends nothing: the window's only way out does not exist. Where the request really is sent, it trips, cancelled at once or not. That is the failing test I give (W16), with the closed window as its control.
3. **So D4380 now holds by the browser's own report, with one meaning to settle:** "went out" is "the browser began to send the request". What comes before that, opening a connection, the browser does not report on this line. In this window there is no connection to open.
4. **The five moves are a try's.** The count was kept by the page. Each page request now carries its try's count. A try that was replaced, however far it had got, uses up none of the next one's. One try still gets five, and the sixth is `FORM`.
5. **Three approved entries are renewed again:** `readPolicy`, `createGuard.attach`, `createGuard.route`.

## 2. The alarm

### 2.1 What the browser says, by real runs

A second line to the tab, beside a route that lets one made-up server's requests through on purpose (`zz-probe-d-528-window`). Small and full browser gave the same.

| A page load that was | In the first look's own window | In an open window |
|---|---|---|
| answered by the route | announced, answered. Not "sent" | the same |
| refused by the route | announced, failed `net::ERR_FAILED`. Not "sent" | the same |
| replaced before any route was asked (3 of 3 in each window) | announced, failed `net::ERR_ABORTED`. Not "sent" | the same |
| let past and left alone | announced, failed `net::ERR_PROXY_CONNECTION_FAILED`. **Not "sent"**, and it reached nothing | announced, **"sent"**, answered. It reached the server |
| let past and replaced at once (6 tries) | announced, failed `net::ERR_ABORTED` (once the proxy's word). **Not "sent"** | announced, failed `net::ERR_ABORTED`. Not "sent": none reached the server, they were cancelled before a connection stood |
| let past, received by the server, then cancelled (W16) | cannot happen: nothing is received | announced, **"sent"**, then cancelled |

"Sent" is the browser's event `Network.requestWillBeSentExtraInfo`: the request's own lines as they go out on a connection. In every run of mine it came when the browser sent, and never otherwise.

### 2.2 The text, on top of the accepted text

`limits-guard.mjs`, `createGuard.attach`:

```diff
     c.pages().forEach(watch)
     // A two-process rehearsal also has a disk store, but no browser.
     // Any actual browser over a disk store must have the live policy.
+    const tab=c.pages()[0]
+    let deaf=false
     if(newSession) {
       need(!io.store.disk||policy,'NO_SHAPE')
-      const session=await newSession(c.pages()[0])
+      const session=await newSession(tab)
       const target=({targetInfo})=>{if(targetInfo.type==='shared_worker') fail()}
       session.on('Target.targetCreated',target)
       session.on('Target.targetInfoChanged',target)
       await session.send('Target.setDiscoverTargets',{discover:true})
+      // D4380. The first look's window sends nothing itself: the stop answers or refuses every request. So on this
+      // line the browser must never say that it is sending a request of the tab's own page on a connection of its
+      // own. Said once, from here to the window's close, a request got out past the stop, and the stop trips. A line
+      // lost while the tab is still there trips too: the stop would be deaf. Lost with the tab, there is nothing
+      // left for it to hear, and the browser gives no new line to a tab that is gone.
+      if(policy?.prove) {
+        session.on('Network.requestWillBeSentExtraInfo',fail)
+        session.on('close',()=>{deaf=true;void newSession(tab).then(fail,()=>{})})
+        await session.send('Network.enable')
+      }
     }
@@ the comment above `gaveUp`, its last sentence, and `gaveUp`
-    // frame, trips as before. The browser has one word for cancelled unsent and cancelled after sending: what keeps
-    // the second out is that this window can send nothing itself (openProfile's launch rules), never the word.
-    const tab=c.pages()[0]
+    // frame, trips as before. The browser has one word for cancelled unsent and cancelled after sending. The word
+    // does not tell them apart: the stop's own line does, where a request the browser sends is heard and trips.
+    // With that line lost, neither report counts.
     const gaveUp=r=>{
-      if(!policy?.prove||personal!=='prove'||routed.has(r)) return false
+      if(deaf||!policy?.prove||personal!=='prove'||routed.has(r)) return false
```

Nothing else changes for the alarm. `fail` is the stop's own trip, as built: the window is closed, the code is `UNROUTED`.

### 2.3 What it hears, what it cannot, and a lost line

**It hears** every request of the tab's own page that the browser sends itself, from before the first page load to the window's close: the line is on before the stop's route is, and both before the stop opens a page. By the same event it also hears the one case no listener of the stop could see before: a request the browser never held for the stop, that went out and finished (5.4's last row). That one I could not try: I cannot make the browser skip its own hold. W16 gets past the stop, not past the browser's hold.

**It cannot hear:**

| What | Why | What covers it |
|---|---|---|
| What comes before a request: a name looked up, a connection opened, for a load cancelled before the request itself went | The browser reports the sending, not the dialling | The window's own rules: no name resolves, and its only way out does not exist (W14, W16 control) |
| A worker | A target of its own, not the tab's | As built: workers are switched off in the page, and one that starts trips the stop |
| A pop-up, another tab, the stop's own read tab | Each is a target of its own | Nothing was loosened for them: part C's exception is for the tab's own main frame only |
| A frame of another site inside the tab | A target of its own (by the browser's design; not tried by me) | The same: no exception applies to a frame |
| A request before the line is attached | There is none of the tab: the window opens on an empty page, and the stop attaches the line before anything is loaded | The order in `attach` and `openProfile` |
| A socket | The browser reports it with another event | As built: in a first look the stop closes every socket it is asked about |
| The browser's own background traffic | Never on a tab's line | The window's rules, as built |

**The line itself.**

| What happens | The stop |
|---|---|
| The browser gives no line, or will not turn the listening on | `attach` fails, `openProfile` closes the window. No page was loaded. `STOPPED INTERNAL`, no note (H10) |
| The line is lost while the tab is still there | The stop asks the browser for a new line to the tab. It gets one only if the tab is alive, and then trips: `FAILED UNROUTED` (H10, W17 in a real browser) |
| The line is lost because the tab is gone (he closed it, or the window, or the run is over) | No trip: the browser gives no line to a tab that is gone, and that tab has nothing left to send. The run ends as it did before for a closed tab or window (W17 ×2, W15, B14) |
| After the line is lost, either way | Neither of the browser's two reports of part C is taken on trust any more: a never-judged request that ends trips, as before D4380 (H10) |
| He closes the first tab after the sign-in is through, while the three reads run in their own tab | As built, that run can still end `DONE` (W9 shows the reads go on). The line went with its tab, and the read tab never had one. Unchanged. **This is the one way a run can pass with the line gone**; 8, item 6 |

### 2.4 The tests

In `limits-first-look-fix.test.mjs` (no browser; `routed` and `stepping` can now be given a made-up line) and `limits-first-look-fix-window.test.mjs` (real browser, the window opened as the command opens it, a second line beside the stop's that only writes down what the browser says).

| Test | Red on the accepted text | What it holds |
|---|---|---|
| **W16** ×2 (small, full): a page load that got past the stop and that the browser itself sent trips the stop, though the browser then cancels it | **Yes: `DONE`, with the request received by the made-up server and the stop never asked** | The failing test. The window's own rules are taken away, the only way a request can be sent at all |
| W16 control: the same page load in the first look's own window, cancelled after 0, 1, 3 ms, or left alone (40 ms) | No (control) | It reaches nothing and the browser never says "sent". Cancelled at once it ends nothing: `DONE` in 5 of 6 such cancels over two runs. In the sixth, and left alone, the proxy's word came first and tripped the stop, as before |
| **W15** ×2 (small, full): one good sign-in, twice on one kept folder, with refused files, a picture the page's own rules forbid, a form posted twice in one instant, pages opened again, the three reads | No (control) | From the window's opening to its close the browser never says "sent", while the second line hears the tab's requests announced. Closing the window trips nothing |
| **W17**: the stop's own line detached while the tab is there | Yes | Trips |
| W17 ×2: he closes the tab, or the whole window | Yes (the accepted text never asks for a new line) | The stop asks for a new line, the browser gives none, nothing trips: `STOPPED INTERRUPTED` alone, as before |
| H10 ×3: "sent" heard at the start, in the sign-in step, after the step | Yes | Trips whenever it is said |
| H10: a page load the browser gave up, then says it had sent | Yes | By the word alone it ends nothing; said to be sent, it trips |
| H10 control: no other window asks for it or listens | No (control) | First look only |
| H10: the browser will not turn the listening on | Yes | No first look opens |
| H10 ×2: the line lost with the tab alive, and with the tab gone | Yes | Trips; does not trip, and trusts neither report after |

How the tests get past the real stop (for the builder): a rule of the tab's own, set before the stop is attached, is asked before the stop's, so the stop never sees those requests. The stop's line is held by wrapping the window's own way to open a line with one kept from before any stop was attached; the stop locks every other.

### 2.5 What goes back to the host

- **The test as worded.** "Let past on purpose, received by nobody, cancelled at once, trips": in the first look's own window it does not trip (5 of 6; the sixth by the proxy's word, not by the line), and cannot. Nothing was sent, so the browser has nothing to say. Listening cannot make that case trip. Only a guard that is not listening could: a second holder of every request behind the stop's, or a listening way out in place of the dead one. Both are new designs, and the second is a new server.
- **What D4380's "went out" means.** With this alarm: the browser began to send the request. If it must also mean "the browser began to open a connection for it", no report of the browser says that, and the answer is the owner's.
- **A visible window.** Every run here had no visible window (the full browser without one, and the small one). His sitting has one. I know nothing that would differ, and did not open windows on his screen.

## 3. The five moves

### 3.1 Whose is the count, and what starts a new one

The same cause as the rest: the fact belongs to a try, and it was kept by the page. My accepted text gave one move back at one door, and left the others.

- **A try** is one page load of the tab that the stop did not open, and each page the stop then opens for it, one redirect after another.
- **The count is the try's, and rides on its page requests.** The policy notes with each page request how many pages the stop had opened for its try. The route reads that number when a redirect comes, and hands one more on with the page it opens. In a first look nothing is counted by the page any more.
- **What goes on with a try:** the page the stop opened, asking. The policy takes for it a plain GET page load of the tab that arrives while the stop waits for a page it opened.
- **What starts a new one, at none:** every other page load of the tab. He pressed, or the page shown posted a form or went elsewhere, or it is the first load.
- **One case stays on the strict side.** A plain GET page load that cuts in before the opened page has asked cannot be told from that page, and is counted as it. I did not compare addresses to tell them apart: one address read differently by the browser and by the stop would lose the bound for a whole chain.
- **Nothing is given back any more.** A try that was replaced takes its count with it. The page-open's `net::ERR_ABORTED` still ends nothing (D4380), and now does only that. `awaited` goes.

### 3.2 The text, on top of the accepted text

`limits-guard-live.mjs`, `readPolicy`:

```diff
   // A page request of the tab that a newer one replaced, and the page request behind each sign-in answer.
   const left=new WeakSet(),asked=new WeakMap()
+  // D4352. The five moves belong to a try: one page load of the tab that the route did not open, and each page the
+  // route then opens for it. Every page request carries its try's count, so a try that was replaced takes its count
+  // with it, however far it had got, and the next try starts at none.
+  const moves=new WeakMap()
   let tab,stage='idle',stuck,told,until,newest,awaiting,proving,reading,readUntil,asking,denied,userPages=0
@@ proveCheck
       if(nav) {
+        // The page the route opened, asking: a plain GET while the route waits for that page. Its try goes on.
+        // Every other page load of the tab starts a try of its own. A plain GET that cuts in before the opened page
+        // has asked cannot be told from it, and is counted as it.
+        moves.set(req,awaiting&&plain?awaiting.moves:0)
         awaiting=undefined
         if(newest) left.add(newest)
         newest=req
@@ proveStart
       until=Date.now()+(io.store.disk?900000:io.proveLimit??900000)
-      return awaiting={}
+      return awaiting={moves:0}
     },
@@ the returned policy
+    // D4352. How many pages the route has opened for the try this page request belongs to. None for a request the
+    // policy never passed, and the route refuses that.
+    moves:req=>moves.get(req),
     // Each page the route opens again has its own token. The one it replaces also fails, and must not count.
-    reopened(page) {
-      if(prove&&page===tab) return awaiting={}
+    // The token carries the try's count on to the page it opens: one more than the request that was redirected.
+    reopened(page,req) {
+      if(prove&&page===tab) return awaiting={moves:moves.get(req)+1}
     },
     lost(page,token) {
       if(prove&&token&&page===tab&&token===awaiting&&!shut(tab)&&!ended()) stuck='NO_REPLY'
     },
-    // D4380. Whether the page the route opened has yet to ask the stop. Asking changes nothing.
-    awaited:(page,token)=>Boolean(prove&&token&&page===tab&&token===awaiting),
```

`limits-guard.mjs`, `createGuard.route`, the redirect part:

```diff
           const page=req.frame().page()
-          const count=navigations.get(page)??0
+          // D4352. In a first look the five are a try's, not the page's: the policy keeps the count with each page
+          // request, so a try that was replaced uses up none of the next one's. Every other window counts by page.
+          const count=policy.prove?policy.moves(req):navigations.get(page)??0
           need(count<5&&response.headers().location,'HOPS')
           const next=new URL(response.headers().location,raw).href
           address(next)
           if(!policy.prove) navigations.set(page,count+1)
           await handler.abort()
           // He may have replaced this try while it was let go. The page he is on now stays.
           if(policy.stale?.(info)) return
-          // D4352. A first look counts a move when it opens the page, so a try he has replaced uses up none of the five.
-          if(policy.prove) navigations.set(page,(navigations.get(page)??0)+1)
-          const token=policy.reopened?.(page)
+          const token=policy.reopened?.(page,req)
           void page.goto(next).catch(error=>{
             // D4380. In a first look a page the browser itself cancelled (net::ERR_ABORTED) is not a page that never
-            // started. If it had yet to ask the stop, he pressed again before it could: it ends nothing, and its move
-            // is given back. The same words end every page that did ask and was sent on by a further redirect, so
-            // the words give nothing back by themselves: only the policy knows whether the page had asked.
-            if(policy.prove&&String(error?.message).includes('net::ERR_ABORTED')) {
-              const moves=navigations.get(page)
-              if(policy.awaited?.(page,token)&&moves) navigations.set(page,moves-1)
-              return
-            }
+            // started: it ends nothing. The same words end every page that asked and was sent on by a further
+            // redirect.
+            if(policy.prove&&String(error?.message).includes('net::ERR_ABORTED')) return
             policy.lost?.(page,token)
           })
           return
```

A request with no count is refused, not passed: `undefined<5` is false, so the route stops with `HOPS`. Every page request the policy passes has a count.

### 3.3 What a page's own script can do now, and what bounds it

- **One try is bound as before.** However many redirects servers send for one page load, five pages are opened and the sixth is `FORM`. A server cannot start a new count: only a page load the stop did not open does.
- **A page's own script can start a fresh five by itself.** The page shown can post its form or go elsewhere, and the stop cannot tell that from his press: both are page loads of the tab. Each is a new try with five moves.
- **It could before, in all but one case.** As built the count began again whenever a page was shown, so a page that loads another page from its script always had a fresh five. What the five also stopped, by counting per page, was a page starting load after load whose answers are all redirects, with no page shown between. That is no longer stopped by the five.
- **What still bounds it:** the 15 minutes end the step, `SIGNIN_NEEDED`. Every one of those page loads is still judged, goes only to a listed server, and is sent by the stop.
- **So the alarm is looser than my row said.** Not "a try he replaced", but "a try that was replaced, by him or by the page shown, however far it had got".

### 3.4 The tests

| Test | Red on the accepted text | What it holds |
|---|---|---|
| H5 "asked" (the builder's): replaced after its opened page had asked | Yes: `FORM` at the new try's fifth move | The new try gets five |
| H5 "deep" (the builder's): replaced three pages in | Yes: at its third | The same |
| H5 "many": six tries replaced one after another, each a page in | Yes: the sixth press is refused | Replaced tries add up to nothing |
| **W18** ×2, in a real browser: a try left three pages in, its third page having asked, by loading another page; then 5 redirects, and 6 | 5: yes, `STOPPED FORM`. 6: no (control) | Five pass, `DONE`. The sixth is `STOPPED FORM`, and the try he left goes no further |
| H5 "none", "chain" (controls, as accepted); B12 in a real browser | No | One try: five pass, the sixth is `FORM` |
| H5 "cut in" (control) | No | A plain GET that cuts in before the opened page asked is counted as that page, whatever its address |
| H5 "let go", "opened" (as accepted) | No, green before and after | The two doors the accepted text already closed |

In "asked" and "deep" the first figure of the row is `HIS_CLICK`, not nothing: the try he left answers late, that answer is refused as it always was, and it is the stop's last refusal until the sixth move. The builder's own two rows expect nothing there and will want that one word.

That the 15 minutes end tries that replace each other is held by the tests of the limit that the design already has (R11, F1).

## 4. The entries renewed, on top of the accepted table

| File | Entry | Accepted | With the addendum |
|---|---|---|---|
| `limits-guard-live.mjs` | `readPolicy` | `079061bb95b6a1ab` | `a515daa2b5504f8d` |
| `limits-guard.mjs` | `createGuard.attach` | `bfc05f468447ad6f` | `dc89e50eb123862f` |
| `limits-guard.mjs` | `createGuard.route` | `7eb60cda7fcfe129` | `4a6ecee36e7f0a5e` |

No other entry. `limits-live.mjs` does not change. `structure()` gives `[]` for all three files, on the lists alone and with the table. The figures hold for my copy's exact text; `round/renew-approved.mjs` renews by the table's own rule.

## 5. Every alarm the addendum changes

| Alarm | Direction | Exactly |
|---|---|---|
| `FAILED UNROUTED`: the browser says it sends a request of the tab's page itself | **Stricter** (new) | First look only, from before the first page load to the window's close. By the same event it also catches a request the browser never held for the stop that went out and finished, which nothing could see before (not tried: 2.3) |
| `FAILED UNROUTED`: the stop's line lost while the tab is there | **Stricter** (new) | First look only |
| `FAILED UNROUTED`: part C's two reports | **Stricter** | With the line lost they are no longer taken on trust |
| A window that cannot be listened to | **Stricter** (new) | No first look opens: `STOPPED INTERNAL` before any page load |
| `STOPPED FORM`, the sixth redirect in a row | **Looser than the accepted row** | A try that was replaced uses up none, at any depth, whoever replaced it: him or the page shown (3.3). One try is bound as before |
| The same, a plain GET that cuts in before the opened page asked | Neither | Counted as the opened page, as it was |

The alarm of section 2 loosens nothing. No other alarm changes.

## 6. What changes in the accepted design's own words

- **3.7** is replaced by 3.1 and 3.3 here.
- **4**, the `FORM` row: as in 5 here. `STOPPED NO_REPLY`'s row stands: a cancelled page-open still ends nothing.
- **5.2, 5.3 and 10 item 1:** a page load of the tab that got past the stop and was sent now trips, by the browser's own report. What is left is 2.5 here.
- **5.4**, the last two rows: "sent and cancelled" trips; "never held by the stop, and finished" trips.
- **9**, the table of endings: `FAILED UNROUTED` also for "the browser said it sent a request itself" and "the stop's line was lost while the tab was there". `STOPPED FORM`: "a try that was replaced uses up none". `STOPPED INTERNAL` also for "the browser gave the stop no line". What he does is unchanged in each row.
- **10 item 9** stands. **10 item 6** stands, and goes into the sitting notes as the host said.

## 7. What I ran

All through `gatelock.mjs exec`, at most four side by side. Scripts: `round/add1.sh`, `add2.sh`, `add3.sh`, `pd.sh`, `window.sh`, `wider.sh`, `others.sh`; results under `round/out/` (`a1` to `a5`, `w4`, `w5`, `x3`). The product text did not change after the first of these runs.

**On the draft with the addendum:**

| Files | Result |
|---|---|
| `limits-first-look-fix` (61, and 4 new H5 rows, and 8 H10) | 73 of 73 |
| The five no-browser proof files | 4, 3, 3, 8, 4: all pass |
| `limits-first-look` 114, `limits-approved` 112 with the renewed table | All pass |
| `limits-guard` 140, `limits-outcome` 26, `limits-live` 123, `limits-look` 25, the four older proofs, the ten older first-look files | All pass, the counts as before |
| `structure()` on the three files | `[]`, on the lists alone and with the table |
| In a browser: W15 to W18, the new tests | 10 of 10 |
| In a browser: `limits-first-look-window` | 38 of 38, B12 (five pass, the sixth is `FORM`) and B14 (a closed tab or window: `STOPPED INTERRUPTED` alone) among them |
| In a browser: `limits-first-look-fix-window`, whole | 32 of 32, before the two last W17 tests were added; those ran in the 10 above. The file now has 34 |
| In a browser: `fable-first-look-fix-523-window` 8, W13 1, `fable-stress-523-window` | All pass. Three presses: `DONE` 18 of 18. X4's three pages: `DONE` |
| In a browser: Opus's double presses on the real stop, W11, W12, W14 once more | 34 of 34 and 34 of 34 end as the probe expects, no `FAILED UNROUTED`. 3 of 3 |
| In a browser: `limits-window`, the other windows' 25 tests (not run for the design itself) | 25 of 25 |
| The probe of the browser's line (`zz-probe-d-528-window`) | Section 2.1 |

**On the design as accepted** (my copy's third folder, `scripts/limits-design`: the accepted product files, the tests as they now stand):

| Files | Result |
|---|---|
| `limits-first-look-fix` | 63 pass. 10 fail, each a new test: H5 "asked", "deep", "many"; 7 of the 8 H10 |
| W15 to W18 | 4 pass: W15 ×2, W16's control, W18's six. 6 fail: W16 ×2 (`DONE`, the request received), W17 ×3, W18's five (`STOPPED FORM`) |

**The host's note on the loaded minutes** (03:59 to 04:20, 04:28 to 04:35): no test of mine failed on time, then or later. One run overlapped them, the ten older files of the design (03:59 to 04:00), and passed; it has passed again here. My other holds in those minutes started nothing.

Four holds were given up after five minutes with nothing started, behind other chats' runs; the lock's status said so each time, and each was queued again. Not run: a visible window; `fable-fixread-408`; the limits test files that none of the above names; nothing under load.

**For the builder.** Take from `raptor-port/scripts/limits/` in my copy: `limits-guard.mjs`, `limits-guard-live.mjs`, `limits-approved.mjs`, `limits-first-look-fix.test.mjs` (73 tests), `limits-first-look-fix-window.test.mjs` (34). The same changes as diffs against the accepted text: `round/out/diff-addendum/`. No test that existed changes what it expects. Two helpers changed: `routed` and `stepping` can be given a made-up line, and the window file also borrows the first look's test browser, to keep the browser's own way to open a line from before any stop is attached. Not for the builder: `zz-probe-d-528-window.test.mjs` and the folder `scripts/limits-design`.

## 8. Not settled

1. The two points of 2.5: the host's test as worded, and what "went out" means.
2. A visible window was not run (2.5).
3. A frame of another site, a worker and a pop-up are named from the browser's design, not from a run of mine (2.3).
4. Whether Microsoft's real page ever makes the browser send anything: in this window it cannot. If the alarm is ever heard at a sitting, the window's own rules failed, and the note holds `UNROUTED` with nothing to tell this alarm from the old one. The accepted design's 10 item 7 (a word in the note) would tell them apart; still not designed.
5. The plain GET that cuts in (3.1) is counted against the rule's letter, on the strict side. If he wants it free, it needs the address compared, with the risk named there.
6. "A lost line never passes" holds but for one case, as built: the first tab closed during the reads (2.3). To close it to the letter, such a run would have to stop where it ends `DONE` today. Not designed: it changes what closing that tab does, and the line never covered the read tab.
