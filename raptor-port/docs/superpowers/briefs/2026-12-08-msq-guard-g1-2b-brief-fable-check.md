# G1-2b brief (Revision 4) — a fresh Fable's check before the build (chat 323, 8 Dec 26; his D3350)

Read only. Checked: the brief `2026-12-08-msq-guard-g1-2-brief.md` whole (Revision 4 over 3 over 2 over the body), G1-2's
earlier Fable check, G1-2a's and G1-3b's reports, G1-3b's Fable check, the G1-4 brief's Revision 3, the placements README,
round three's page (card 154), round four's draw report, the full rows of D3442, D3436, D3413, D3349, D3613, D3490, D1625,
the People & accounts page's guard-rail lines, `DECISIONS.md` "A reading", and the code at `ae10c7cf8` plus what is on
disk. **No test was run** — every statement below is read from the code, with its place; none is pressed.

**Verdict: not ready to hand to the builder as written. Revision 4 names the right work, but six places where the code
as it stands would make a builder following it lose the carried answer, ask twice, raise a card on the Undo's road, or
drop Help's form unasked (F1–F6); two recipes are too thin to build right (F7, F8); one line of Revision 3 that Revision
4 leaves standing now contradicts his D3442 (F5). Fold F1–F12 in, then build. Nothing needs his word first; two things
are to be told to him (at the foot). Size: about 8–10 h, not 6–8.**

## The seven questions, short

1. **His rulings.** Every press of items 1 and 3 is his rule as drawn on card 154 part 1 (the ☰ row 01, the ☰ switch 02,
   the badge 03, a bell line 04a, the lit bell 04b, "Edit on 142 →" 06) or settled by D3442 (item 6 = reading 1; the
   caret = reading 3). Item 4 is D3349 (the switch asks) with D3413 141 A (one change). Three places are looser than the
   brief says — none stops the build: (a) "Waits 3 … as drawn and **told**": the bell's OIL tap, his SANS reminder and
   a holiday's line are named nowhere on card 154 (the page has no such words); they are covered only as instances of its
   two lines "a bell line about another squadron" and "the lit bell tapped when a tap goes straight to something on
   another squadron". Say "covered by", not "told". (b) Card 154 drew a 149 line pressed on 142. The other direction —
   **a line or the bell of his own squadron pressed while a squadron he only views is in view** (the page door,
   `ownFirst`) — is the same press but was not drawn, and card 154 part 3 lists "a bell line of his own squadron that
   changes page" as still to draw. A reading: name it in the report and tell him (foot, 1). (c) Revision 3's item 6
   ("Keep editing … leaves the bell's list open") is now against D3442 reading 2 — F5.
2. **Item 6 without editing `ui/AdminPage.tsx`: yes** — F8 gives the exact way.
3. **Item 4.** The switch's count leaves the Input window out today only because the switch never asks: `switchFrom`
   (`state/store.ts` l.951–962) has no step 3a and `closeThenSwitch` (l.972–974) stamps `asks: 'undrawn'`, for which
   `askDiscardAt` answers null (`state/guard.ts` l.143). Nothing in the count needs changing: both rows carry
   `form: { at: 1, page: false }`, `counts: 'window'` (`ui/guard.ts` l.187, l.219), the window reports under the shape
   drawn (`ui/InputWindow.tsx` l.581–583), and `'all'` takes every row a door closes (`ui/guard.ts` l.676–680). Step 3a in
   `switchFrom` and `afterSwitchAsk` plus the mark dropped is the whole change. Traps — F9.
4. **Items 1–3.** F1 (the answer lost at three `again` calls and one `{}`), F2 (the page door's re-run, its `then`, its
   landing's pass), F3 (the Undo's `'G1-4'` mark stripped), F4 (Help's form), F5 (the bell's list), F6 and F7 (the ☰ menu).
5. **Items 7 and 8 — both real.** Item 7: not at a pick (Help is offered on every squadron — `state/perms.ts` l.423,
   l.428 — so a pick leaves it shown), but at a bell tap: F2 point 2 and F4. Item 8: on G1-2b's road — F2 point 4.
6. **Tests** — F10, F11.
7. **Anything else** — F12 (stale lines), the size, and the two lines for him.

## Findings

### F1 — The carried Discard is lost inside `enterForLine`, and once in `openBellRequest`
**State:** Saber on 142, "Add a person" two boxes, the Tracker holding unsaved chart edits, a bell line about 149 pressed.
**What goes wrong:** card → Discard → the tap runs again carrying the answer → the Tracker's question → Save or Discard
→ `again()` is called with nothing (`state/belltap.ts` l.81: `ask.then(go => { if (go && again) again() })`) → the caller
builds fresh opts → the card a second time. The same at both save waits (`waitThenAgain`, l.79, l.85, l.90–92). And at
the lit bell for a request of his own squadron while he views another: `openBellRequest` hands the page door a bare `{}`
(l.106), which becomes the kept door of that turn (`store.ts pressDoor`, l.266–271) — the page door then asks again.
**Fix — exact:**
1. `enterForLine(u, again, door, opts, loses)` — `again?: (carried?: readonly string[]) => void`; a fifth argument
   `loses: DiscardWhich = 'all'` (F4). After the save wait (l.79), before `trackerAtDoor` (l.80):
   `const d = askDiscardAt(opts, loses); if (d) { void d.go.then(go => { if (go && again) again([...(opts.discard ?? []), ...d.named]) }); return 'asked' }`.
2. Every other `again` call in the function hands back what the press already carries: `again(opts.discard)` at l.81 and
   inside `waitThenAgain` (give it the list).
3. l.84: `closeOpen(opts.skip ?? [], passOf(opts))` — no mark.
4. Each caller's `again` defaults to its own run's answer, so a bare `again()` from `ownPageRefused` / `ownSquadronRefused`
   keeps it: `openNotice(n, carried?)` — `const o = { line: n.id, ...(carried ? { discard: carried } : {}) }` (it must be in
   `o`: `o` is what `pressDoor` keeps) and `const again = (c = carried) => { if (stillHis(n)) openNotice(n, c); else notify() }`
   (`ui/topstate.ts` l.197–199); `bellTap(from, carried?)` — l.95 `c => bellTap(from, c ?? carried)`, its `enterForLine`
   given `{ discard: carried }`; `openBellRequest(open, toast, carried?)` — its `again`, its `enterForLine` opts, **and
   l.106's `{}` → `carried ? { discard: carried } : {}`**; `ui/OilDayList.tsx openInput(r, carried?)` (l.148–151).
   `ui/topbits.tsx` needs no edit: its two calls pass one argument (l.135, l.233).
5. Tests, at each of the four taps: Discard → exactly one card; **Discard, then the Tracker's Save → no second card**;
   Discard, then a save the closing started lands → no second card; the lit bell for his own squadron's request from a
   squadron he only views → one card.

### F2 — The page door (`ownFirst`): where 3a goes, how it runs again, and what its landing carries (items 1, 7, 8)
**State:** Hunter (142, View of 149), 149 in view, on Help with "Report a problem" two boxes typed; a bell line about his
142 input pressed. (This is the only form a press can hold on that road today: a squadron he only views offers View-only
Sched and Help alone — the placements README, fact 2 — and G1-3b made Help's form count.)
**What goes wrong as Revision 4 is written:** (a) step 3a asked with `'all'` leaves Help's form out (`ui/guard.ts` l.312,
l.676: a `'no'` row), so the card never comes, and the test set-ups' page check then throws at the first
`view.setPage` (`store.ts` l.379) once the `'G1-2b'` mark is gone — the builder is pushed to silence it. (b) with the
answer carried, `landThrough` still builds its own pass (l.213) — `discard` never reaches `closeOpen`, the choke point
throws on an answered press (item 8; the G1-4 brief's Revision 3, B item 8). (c) the landing's last `view.setPage(want)`
(l.218) carries nothing. (d) `ownFirst`'s `again` (l.328, l.336) is a closure over the first opts: run after Discard it
asks again, for ever. (e) the press's `then` is told `waited === false` after a card, so `openInputOnPage` skips its
"still his to open" test (`topstate.ts` l.302) — the window opens for a line that left his bell while the card stood.
**Fix — exact, in `ownFirst` (l.368), after its refusal and its save wait, before `kt`:**
```ts
const d = askDiscardAt(k.opts, p != null ? 'signout' : 'all')   // a page change loses Help's form too; no page (the holiday's line) loses only what the closing closes
if (d) {
  void d.go.then(go => {
    if (!go) return
    const k2: KeptDoor = { ...k, opts: { ...k.opts, discard: [...(k.opts.discard ?? []), ...d.named] } }
    const then2 = then ? () => then(true) : undefined          // it waited: the caller's own re-check runs
    const run = (): void => { ownFirst(p, k2, run, then2) }
    run(); notify()
  })
  return 'asked'
}
```
(the door and its line are kept, so a later "Not saved" still says the line's own ending). Then:
- l.379 → `view.setPage(p, passOf(k.opts))`;
- l.213 → `closeOpen(kept.opts.skip ?? [], passOf(kept.opts))` (the Undo's `STEP` still carries `'G1-4'` through `passOf`);
- l.218 → `if (want != null) view.setPage(want, kept ? passOf(kept.opts) : {})`.
Never in `landOwn` (the earlier check's F4 stands). **Tests:** the state above → the card under the line naming "Report a
problem"; Keep editing → 149, Help, both boxes as typed, the line unread; Discard → 142's Inputs, the window open, one
card; Discard then the Tracker's Stay → 149, Help's form whole; the line taken from his bell while the card stands,
Discard → no window; the holiday's line from Help → no card, Help's form still there on 142; the closing's pass told to
the checker **carries `discard`** (assert the pass, not only that nothing threw).

### F3 — Removing `'G1-2b'` gives the Undo's waited page a card: `setPage` strips `'G1-4'` too
**State:** an Undo whose landing is a page the squadron in view does not offer, a save still going, a form of two boxes
open. `stepPage` waits, then calls `setPage(p, { asks: 'G1-4' })` (`store.ts` l.360).
**What goes wrong:** the other squadron's branch drops **any** mark (l.326: `const { asks: _samePage, ...other } = o`).
Today the road then falls to `'G1-2b'`; with that default gone it reaches `ownFirst` with no mark and raises "Discard
what you typed?" from an Undo — G1-4's road, which the plan §16.3 says is never given the page door's card.
**Fix:** strip only the same-squadron mark: `const other = o.asks === 'undrawn' ? (({ asks: _a, ...r }) => r)(o) : o`.
Test: `setPage('inputs', { asks: 'G1-4' })` from a squadron he only views with a counted form open → no card, the closing
told `'G1-4'`; the same with `'undrawn'` → the card (item 2's test). G1-3b's pin `msq-guard-pagedoor.test.tsx` l.304
("the marks: G1-2b") is re-pointed to this pair.

### F4 — Help's form is dropped unasked at a bell tap that enters another squadron and then changes the page
**State:** Saber on 142's Help, "Report a problem" two boxes; a bell line about a 149 input (or the lit bell for 149's
request, or the bell's OIL tap for a 149 input).
**What goes wrong:** `enterForLine` asks with `'all'` — Help's form is no door's to close, so no card; 149 is entered; the
tap then changes the page through the same-squadron door wearing `'undrawn'` (`topstate.ts` l.62, l.97, l.250, l.260,
l.274, l.287) — Help unmounts, the report is gone, nothing asked. With "Add a person" in the same seat he is asked.
His rule: a bell line asks (D3349; card 154, 04a); Help's report counts (D3442, reading 6).
**Fix:** F1's fifth argument. Each caller says what its tap loses: `openNotice` —
`const pg = isAcctNotice(n) ? null : lineOpens(n, 'entered')`, `loses = pg && pg !== CURPAGE ? 'signout' : 'all'`;
`bellTap`'s OIL tap and `OilDayList` — `'inputs' !== CURPAGE ? 'signout' : 'all'`; `openBellRequest` — the same for
`'admin'`. The answer then names `helpbug` and rides in `o` to the page change. Tests: the three taps from Help → the card
naming "Report a problem"; a holiday's line (no page) and a bug-report line that opens Help itself → no card for it.
(If the coordinator would rather leave this with the same-squadron lines of card 156, it must be listed as a known gap
in the report — it is not "nothing lost".)

### F5 — Keep editing at a bell line must close the bell's list (D3442, reading 2); the brief still says it stays open
**Place:** Revision 3 item 6 ("leaves the bell's list open, the line unread") and the body ("its list as it was") —
Revision 4 does not overrule either. D3442 (2): "Keep editing closes the ☰ menu or the bell's list the question came from".
**What goes wrong:** built as Revision 3 says, the list stays open over the form he chose to keep.
**Fix:** in `ui/DiscardCard.tsx keepEditing` (l.95), before `s.answer(false)`:
`if (s.at?.closest('.bell-list')) closeBellList()` (`ui/topstate.ts` l.47 — not the bell chat's file). The line stays
unread. Test: Keep editing at a line → the list closed, the line unread, the caret in his box; Discard → as the tap does today.
Also add to item 1: `MENU_HOSTS` gains `.bell-list`, and `27-ask-card.css` gains `.bell-list > .askcard{z-index:501}`.

### F6 — The ☰ menu's squadron row: its press closes the list, and sometimes the whole menu, before the door
**Place:** `ui/Drawer.tsx` `DrawerSquadron.pick` (l.208–218): `setOpen(null)` first; and where the Tracker will ask,
`setDrawer(false)` first (`closesMenu`).
**What goes wrong:** (a) the row pressed is unmounted before the card is raised, so the card hangs from the list's button,
not "right under the row tapped … the menu still open beneath" (picture 01); (b) with unsaved chart edits as well, the
whole menu is closed first, the button is hidden (`.drawer{display:none}`, `08-windows-tools.css` l.411), and the card has
no control on screen at all. Revision 4 says only "the menu not closed and the keys not moved before the answer".
**Fix — exact:**
```ts
const pick = (u: string) => {
  if (pickRefused(u)) { setOpen(null); setDrawer(false); notify(); void pickSquadron(u, { from: 'drawer' }); return }  // as today
  const r = pickSquadron(u, { from: 'drawer' })
  const s = discardStanding()
  if (s && s.at && wrap.current?.contains(s.at)) {            // the card stands in this list: nothing tidied yet
    void s.done.then(go => {
      if (discardStanding()) return                            // a newer card keeps the list
      setOpen(null)
      if (!go || pickWillAsk(u)) { setDrawer(false); notify() } // Keep editing closes the ☰ menu (D3442 (2)); the Tracker's question never under the panel
      else btn.current?.focus()
    })
    return
  }
  /* no card: today's body from `setOpen(null)` on, `closesMenu` read before the door as now */
}
```
`pickPress` (`state/pick.ts` l.98) goes whole (it also frees "Edit on 142 →", with no edit to `ui/UsersPanel.tsx`: l.1001
passes no `from`, and its `landed` does nothing after Keep editing). `MENU_HOSTS` gains `.drawer-sqn` **listed so the
row finds it before the panel** (`closest` takes the nearest; the card must sit inside `.drawer-sqn` or that wrapper's
`onBlur`, l.224, closes the list as Keep editing takes the keys). CSS: `.drawer-sqn > .askcard{z-index:441}`.
Tests: the row → the list and the menu still open under the card; Keep editing → both closed; Discard → entered, the
menu open (D2384); **a form at risk and unsaved chart edits** → this card first, inside the open menu; Discard → the menu
closed before the Tracker's question stands.

### F7 — The ☰ menu's switch line: the same order, written out
**Place:** `ui/Drawer.tsx` l.150 closes the menu, then calls the door.
**Fix:** `onClick={() => { void switchRoleView({ from: 'drawer' }); const s = discardStanding(); if (s && s.at?.closest('#drawer')) { void s.done.then(() => { if (!discardStanding()) { setDrawer(false); notify() } }); notify(); return } setDrawer(false); notify() }}`
— closed once answered, either way (after Discard the switch's own notes and the Tracker's question need it gone, as the
comment above that line says: D2627 A16). A refusal's note is unchanged by the new order: a press from the ☰ menu goes
to the foot whatever the menu's state (`ui/guardnote.ts` l.15). In `switchFrom` and `afterSwitchAsk`, 3a sits after the
save wait and before the Tracker's question, as `pickFrom` and `afterAsk` have it (`state/pick.ts` l.108–109, l.119–120);
`closeThenSwitch` loses its `asks`. Test: the line → the menu open under the card, Logout covered (told, fact 6).

### F8 — Item 6, exactly: showing Users again without touching `AdminPage.tsx`
**How the section is shown:** Admin keeps its section in its own state (`cat`, `drilled` — `ui/AdminPage.tsx` l.273–276)
and takes one outside request: the intent in `state/view.ts` — `requestAdminUsers(false)` (l.537) for Users,
`requestAdminSquadrons()` (l.540) for Squadrons. `useAdminIntent` (AdminPage l.250–268) takes it while drawing:
`setCat(it.cat ?? 'users'); setDrilled(true)`, `setOpenNew(0)` and `setRing(null)` — neither folds or clears a form
(`UsersPanel.tsx useOpenRequest` l.1974–1984 asks only for a non-zero value; `useRingLanding` l.1493–1497 acts only on a
ring). Both lists stay mounted while another section shows (AdminPage l.367–379; `.adm-panel{display:none}`,
`15-admin-help.css` l.67), which is why the form keeps its words.
**What must change in `DiscardCard.tsx keepEditing` (l.95–102):** today it measures a box inside a hidden section (every
measure 0), scrolls the page by a wrong amount and focuses a box that cannot take the keys. New order, all inside the
press's own handler:
1. `const to = caretBox(s)` as now;
2. **if the form's section is out of sight, show it first, committed at once:**
   `const sec = to?.form.closest('#admUsers, #admSquadrons')` and
   `if (sec?.id === 'admUsers' && usersOutOfSight()) flushSync(() => { requestAdminUsers(false); notify() })`;
   `else if (sec?.id === 'admSquadrons' && squadronsOutOfSight()) flushSync(() => { requestAdminSquadrons(); notify() })`
   — `usersOutOfSight` / `squadronsOutOfSight` are the guard's own (`ui/guard.ts` l.459, l.461), reported by each list
   from the page's `shown`, so the **phone's "‹ back to the list of sections" case is caught too** (there the section
   keeps its `on` class and only `drilled` is false — a test of the class alone misses it);
3. then `bringIntoView` and `caretBack`, then the answer — unchanged. No timer, so his iPhone raises the keyboard.
Never another page: both tests are true only while Admin is mounted. D3442's "on another part of Admin too" covers the
mirror case ("+ New squadron" half typed, Users shown) — build both.
**Tests:** jsdom loads no stylesheet, so a hidden box takes the focus there and **"the caret is in his box" passes on the
old code** — the failing-first assertion is `#admUsers` wearing `on` (and `.adm-shell` wearing `drilled` at the phone's
width), with "Bandit" / "BK" still in the boxes; the mirror case; the phone's list-of-sections case. The browser file
proves the rest: the box focused and wholly in view under everything pinned, at 402 × 874 and a desktop.

### F9 — Item 4: three things the brief's one test does not hold
1. **Both ways.** In the member view he can open and change an input of his own; "Back to the admin view" closes it the
   same way. Test the badge in each direction, at one change.
2. **The card and the window stand in the same corner.** The floating window opens at `right:16px; top:96px`
   (`22-float-windows.css` l.10) — under the badge, where the card hangs. The card is drawn over it (`ac-over`, 415 over
   411), read from the stylesheet only: add a browser case — a changed Input window on Inputs at a desktop, the badge
   pressed, the point at the middle of Keep editing is that button.
3. **The window's own question never doubles.** Discard closes the window by its row's quiet close (`ui/guard.ts` l.179),
   never its ✕. Pin: the window's own "Close it and lose them?" standing, the badge pressed by the keys → one card, ours;
   Discard → the member view, no question left.
The chip's test (item 5) should assert the reason, not only the outcome: after the badge's Discard no window is up, so
`liftChip` (`ui/InputWindow.tsx` l.940) is never true.

### F10 — Tests that cannot fail on the old code, and cases missing
- **Cannot fail on the old code — list them apart as pins:** one box at each new door; "no press reaches the chip"; "no
  press reaches the OIL list's card on another squadron"; a pick from Help keeps Help's form; "the caret is back" in
  jsdom for item 6 (F8); `'G1-4'` passing through (F3).
- **Missing:** every test named in F1–F9; "Not saved" up at each new door → the Retry note, no card; a save going at
  each → no card until it lands; a second door by the keys while the card stands in the bell's list or the ☰ menu → the
  first answered Keep editing; the signed-in person or the squadron changed under a card hung in the bell's list → dropped;
  "Edit on 142 →" with the short row's one choice changed and nothing else → no card, lands on 142 with his row open; the
  SANS reminder and a holiday's line each bringing another squadron → the card under the line; **Saber's bell with 149
  switched off** stays the set-up trap Revision 3 names.
- **The browser file** (`e2e/msq-guard-discard.spec.ts`): Revision 4's list, plus F9's badge-over-the-window case, F8's
  two sizes, and the board's own bell with "Add a holiday" half typed (round three's picture 07 set-up) — the card on top
  of the Scheduler Board.

### F11 — "The guard rail's test files" misses about thirty files that press these doors
`msq-guard-*` is ten of them. Outside it, these press the switch, the bell, a bell line or the ☰ menu's rows and will meet
the choke point or a card where a counted form is open: `ui/` — `msq-bell-tap`, `bellnotices`, `bellnotices-scenarios`,
`topbits.wire`, `topbar-pair`, `memberview`, `msq-view-only-menu`, `msq-sqn-menu`, `msq-pick-windows`,
`msq-night-held-input`, `msq-s2-u6-page`, `msq-s2-rejudge3`, `msq-s3-badge-sign`, `msq-s3-asis-later`, `accounts-ui`,
`welcomeback`, `schedule-insights-menu`; `tracker/` — `msq-bell-input-ask`, `msq-bell-recheck-after-ask`,
`msq-trk-pick-ask`, `msq-trk-follows-pick`, `msq-night-memberview`; `state/` — `msq-s2-u2-doors`, `msq-s2-u2-gate`,
`msq-s2-u2fix-memberview`, `msq-trk-cover`, `msq-fix2-*` (three), `signin-kinds-*` (four), `perms`; `leavewar/` —
`holnotice`, `postout-notice`, `postout-takeback`, `msq-posting-failed`, `sans-unfiled`, `groupinput`. Run them by path
filter before the report; a red one is re-pointed with its ruling named, never weakened. The browser files that press the
badge or the bell (`msq-s3-badge`, `msq-job2`, `oilwait`, `insights`, `geometry`, `leavewar`) run only on GitHub — read
that run before reporting.

### F12 — Lines of Revision 3 and the body that Revision 4 must strike by name
A builder reads all four layers. State plainly that these no longer hold: Revision 3 item 6's "leaves the bell's list
open" (F5); the body's "A bell line answered Keep editing stays unread, its list as it was" (the list closes; unread
stays); Revision 2 item 3 and `DiscardCard.tsx`'s header ("a form scrolling cannot reach is left where it is" — item 6
replaces it; rewrite that comment, citing `ruled D3442`); Revision 3's `openInput(r, carried)` for the OIL list's card
still stands (F1) though no press reaches it. `DiscardMark` becomes `'undrawn' | 'G1-4'`; the comments at
`state/guard.ts` l.22–34, `state/belltap.ts` l.83, `store.ts` l.212, l.324–325, l.378, l.969–971,
`testing/entry-checker.ts` l.83 and `state/pick.ts` l.94–97 are rewritten with it. The same-squadron `'undrawn'` marks
in `topstate.ts`, `OilDayList.tsx`, `WelcomeBack`, `HolidaysPanel`, `QualsPage` **stay** — they wait for card 156.

## Checked and sound (no change asked)

- The bell's list as a host by a portal: a press on the card is inside `.bell-list`, so the list's own press-outside
  closer leaves it (`ui/topbits.tsx` l.76–79); the list's `overflow:hidden` does not cut a fixed card; `topbits.tsx` needs
  no edit.
- "Edit on 142 →" as Revision 3 corrects it; row 15 of G1-3b's roll-call still holds (Admin is the page shown after the pick).
- The chip is unreachable by a press, as round four found; nothing to build.
- The order of two waiting callbacks on one answer is relied on in F6 and F7 (the menu closed before the Tracker's
  question): it holds because the door's own callback is registered first and the pick goes on one step later — hold it
  with F6's last test rather than trust it.

## For the owner — to tell him, nothing to wait for

1. **A bell line, or the lit bell, about his own squadron pressed while he is looking at a squadron he only views.**
   Example: Hunter (142, may only look at 149) is on 149's Help with a problem report half typed and taps a line about
   his own leave. Card 154 showed the press the other way round (a 149 line pressed on 142). Recommended: the same
   question, under the line, as drawn — built so, named to him as a reading with the next round's page.
2. **Help's "Report a problem" half typed when a bell line takes him to another squadron and another page** (F4).
   Recommended: ask, the same card under the line naming "Report a problem" — his D3442 already counts the report at a
   change of page. Told with the same page.

```
Status: the brief needs F1–F12 folded in before the build
Changes: none (read only); this report written
Checks: none run — read from the code at ae10c7cf8 plus the working copy's documents
Open items: F1–F12; the two lines for him
Readings: 1 (b) and the foot's two — named, not settled
```
