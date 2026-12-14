Model: Fable 5.2 (claude-fable-5-2)

# U4 code read — the fresh, blind Fable seat (copy D:/cx/u4r-fable, commit cce35111a)

Blind read: I opened no other reader's report, no walk and no handoff block. No file of the repo was changed; the only files added are my two proof tests in this copy. Two findings, both confirmed by a failing test run alone. Neither loses or saves anything wrongly; both leave unsaved open work out of sight in a way the brief's rule says must not happen.

---

## Finding 1 — LOW: a bell landing can still leave every group hidden (R9), behind a search he never typed

**Scenario (app's own controls only).** Kestrel on 149's page opens Osprey's row and types a sign-in. He ticks Filter → Personnel, which hides Osprey; the row is held. He taps a bell line about Osprey.
- **Expected (R9):** the landing clears the search, so no group is hidden. People, its "Showing n of m · Clear" line and both folds stay; Osprey stays hidden by the tick, as before.
- **Actual:** the search box now reads "Osprey", and the whole page under the top row is "Nobody matches." alone. People, the Showing line with its Clear, and both folds are gone, over a row still held open and counted.

**Proof:** `raptor-port/src/ui/zz-fable-proof-1.test.tsx`, run alone (1 failed, 1 passed — the control with no tick passes).
Failing test: "Kestrel has Osprey's row open with a sign-in typed and ticks Personnel (the tick hides him, the row held); a bell line about Osprey lands — the search is not filled for him and no group is hidden: People, its Showing line and both folds still drawn".

Core of the test:
```ts
await p.press(p.$(`[data-testid="acc-groups"] .acc-row[data-person="${PID.osprey}"] .acc-tap`))
await p.typeIn('#accEdName', 'typed@mail')
await p.tick('seat:Personnel')
// premise passes: { search:'', people:true, showing:true, folds:2, alone:false, counted:true }
await p.ring({ seq: 1, pid: PID.osprey, on: true })
expect({ ...p.at(), counted: workOn('userrow') })
  .toEqual({ search: '', people: true, showing: true, folds: 2, alone: false, counted: true })
```
Output:
```
AssertionError: expected { search: 'Osprey', …(5) } to deeply equal { search: '', people: true, …(4) }
-   "alone": false,      +   "alone": true,
-   "folds": 2,          +   "folds": 0,
-   "people": true,      +   "people": false,
-   "search": "",        +   "search": "Osprey",
-   "showing": true,     +   "showing": false,
```

**Cause.** `UsersPanel.tsx` l.1363–1364, `landingSearch`: `open !== pid || listed(pid) ? '' : found(pid) ? null : cs(pid)`.
- Since U3's folds, every live man is listed with no search, so `listed` is false only when a tick hides him.
- A search only narrows the lists (`userslist-model.ts` `listOf`), so `found` is then false too and the callsign search cannot find him either.
- The landing writes his callsign into the box (`landWrites` l.1378), and U4's `shows` (`usersfilter-model.ts` l.131) then hides every group.
- Writing the callsign is older than U4; I reason from the diff, not a run, that the page used to keep People and the folds drawn there. U4's hide is what turns it into a collapsed page.
- Side effect: `setFind` here bypasses the box's `onChange`, so his presses on headings during the old search (`folds.q`) carry into a search he did not type (l.1386 clears them only when `u` is set).

**Fix (not run).**
1. `landingSearch`: clear the search wherever the callsign cannot bring him into view — `open !== pid || listed(pid) || !found(pid) ? '' : null`. The `cs(pid)` branch is dead for its old purpose (rejudge8 §46's cases now go through `listed`, the fold).
2. `landWrites`: let go of the press layer whenever the landing changes the search — `q: u || to !== null ? {} : q`.
3. Add the proof as a test; correct §46's header comment in `msq-s2-rejudge8.test.tsx` and the comment above `useRingLanding` ("else → the search reads his callsign").

---

## Finding 2 — LOW to MEDIUM: the Archived fold is folded over his open row when the search is cleared

This is unchanged from before U4, but it goes against the rule as the brief states it, and U4 is the step that put the Archived fold into the folds' two layers.

**Scenario.** Merlin is archived on 149. Kestrel types "merlin"; the Archived fold shows, open on him (D3093). He opens Merlin's row, types a new callsign, then clears the search.
- **Expected** ("a group holding his open row is never folded by the search… back on clearing"; a squadron's fold does this — my control passes): the fold stays open on his row, his typing in it.
- **Actual:** "▸ Archived · 1" shut, no editor on the page, the row still held and counted. He has unsaved work he cannot see, and before KR the guard will refuse a leave over a row not on screen.

**Proof:** `raptor-port/src/ui/zz-fable-proof-2.test.tsx`, run alone (1 failed, 1 passed — the squadron-fold control passes).
Failing test: "the Archived fold: Kestrel finds Merlin (archived), opens his row in the fold the search opened and types a callsign; he clears the search — the fold still open on his row, his typing in it".
```ts
await p.find('merlin')
await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
await p.typeIn('#accArCs', 'Wizard')
await p.find('')
expect({ open: …'#accArchToggle' aria-expanded, typed: …'#accArCs' value, counted: workOn('archrow') })
  .toEqual({ open: 'true', typed: 'Wizard', counted: true })
```
Output:
```
AssertionError: expected { open: 'false', typed: null, …(1) } to deeply equal { open: 'true', typed: 'Wizard', …(1) }
    "counted": true,
-   "open": "true",      +   "open": "false",
-   "typed": "Wizard",   +   "typed": null,
```

**Cause.** `usersfilter-model.ts` l.122–123, `foldIsOpen`, keeps a fold open only where `at === held`. The page's `held` (`UsersPanel.tsx` l.2146, `heldPlace`) is People's place or a squadron's id; an archived man's place is none (`openPlace` returns null for him), so the Archived fold is never held. With no tap of his, clearing the search drops it to `!!fo.tap['archived']`, which is false.

**Fix (not run; one choice in it is the host's).** The simplest one that keeps today's pins (his own press on "▾ Archived" still folds it over the row, held and counted — `msq-s2-page` R3a third test, rejudge3 l.471, rejudge5 l.542):
1. In `toggle` (`UsersPanel.tsx` l.2197–2209), when the row opened is an archived man's and the fold is open only by the search (`q && !folds.tap[ARCHIVED]`), make the fold his: `setFolds(fo => ({ ...fo, tap: { ...fo.tap, [ARCHIVED]: true } }))`. Clearing then leaves it open on the row; his later presses still fold it.
2. Its cost, to be named: after he closes that row and clears the search, the fold stays open rather than shut as before the search.
3. The other road — pass `held: ARCHIVED` to the model and make `pressArch` close the row first, as `pressFold` does — contradicts the pinned "held, still counted" behaviour, so I do not recommend it.
4. Add the proof as a test. If the host reads "a group" as squadron folds only, this becomes a note; then the brief's line and the comment at `usersfilter-model.ts` l.110–115 should say so.

---

## Looked at and found sound

Probed on the page in jsdom unless marked "model/code read".

**What the page draws**
- **Order and the two rules:** no search; a search matching People and a fold; a fold only; Archived only; Archived and a fold; nobody. With a request waiting and the Add form open: form, its own rule, Waiting, rule A, then the groups. Never two rules in a row, never a rule first or alone.
- **"Nobody matches.":** never drawn twice. The page-level line needs a search and People with no rows, which is exactly when People is not drawn. People's in-list line remains with a tick and no search.
- **Has-a-match is the drawn list:** `shows`, `nobody` and rule B all read the same row arrays the page maps over (`view.groups[0].rows`, `view.archived`, `f.rows`). No second matcher.

**Sign-ins and the one matcher**
- Folds and Plan holders are matched by callsign only; the page's own men, archived included, by sign-in too.
- Hunter (Plan of 149) on 149's page: "ad2" gives "Nobody matches."; "us" finds Osprey only, never Ranger.
- Saber on 142: "ad9" gives "Nobody matches."; the 149 fold never appears on a sign-in.

**Waiting and the Add form**
- Waiting is drawn from the same source as the model's count (`waitingHere`); it is hidden only with a search typed and nobody waiting.
- The Add form is untouched by a search.

**Visibility checks (model/code read)**
- `rowInView`, `listedNow`, `stillListed`, `foundNow`, `listedWithoutSearch` and the page agree: a group hides only when its rows are empty, so no row counts as "in view" inside a hidden group.
- `stillListed` reads the Archived fold through the same `foldIsOpen` with the folds as they stood.

**The Archived fold's two layers**
- Opened by hand → a non-matching search hides it → cleared, open again with the open row's typing back, no note.
- A press during a search holds until the search changes.
- A landing on an archived man opens it and keeps it open, also in strict mode; a landing on another man closes the open archived row silently.

**Landings with a search typed**
- For a man in a fold, an archived man, and a People man after a fold press: search cleared, every group back, his group opened.

**Open rows**
- A Plan holder open on People, found by the search in both places: folding his home's heading does not close the People row.
- Archive pressed on a row found by the search: he moves to the Archived fold, open, alone, no crash.

**Existing tests, each run alone, all green:** `msq-s2-page`, `msq-s2-u4-model`, `msq-s2-u3-page`, `onedoor-users`, `msq-s2-rejudge3` / `4` / `5` / `10`, `postout-landing`, `msq-users-filter`, `msq-s2-lists`.

**Tidiness note, not a fault:** `UsersFold.matched` is no longer read by any app code since `foldIsOpen` moved to the model.

## Could not check
- Anything measured: the 6px Waiting gap (`postout.css` `.od-top + #accWaitHead`), the gap above whatever stands first when Waiting is hidden, the phone layout, the drawings. jsdom only, no real browser.
- "Edit on 142 →" end to end, and Give access approved while a search is typed: read in code only, not driven.
- KR is not on this branch. As a note only: under KR a pick would silently drop the hidden rows of both findings (D2825).
- Whether Finding 1's page looked different before U4: no history in this copy, reasoned from the patch.
- Neither fix was applied or run (the brief: change no file).

Proof files: `D:/cx/u4r-fable/raptor-port/src/ui/zz-fable-proof-1.test.tsx` and `D:/cx/u4r-fable/raptor-port/src/ui/zz-fable-proof-2.test.tsx`. Their kept outputs are `proof1.out` and `proof2.out` in `C:\Users\User\AppData\Local\Temp\claude\2ddc9149a0da92fe\377ed7bf-8c93-4c85-aaf8-fcb044985ab7\scratchpad\`.