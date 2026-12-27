# G1-3b brief — a fresh Fable's check of Revision 3 (his D3350), 8 Dec 26

Read only, at `2bd08f04b` on `claude/msq-s1-guard-6ae5e1`. Checked: the brief's Revision 3 against his rulings' full rows
(D3436, D3413, D3349, D3613, D2592, D2594, D1622, D754, D1625), the People & accounts page's guard-rail lines, `DECISIONS.md`
"A reading", round three's page (cards 148, 152, 154) and its README, and the code as it stands. No test was run; every
line number below was read at this commit. Paths are under `raptor-port/src/` unless said.

**Verdict: buildable after the fixes below.** Revision 3 reads D3436 right and rows 1, 2 and 7 are his rule, drawn. Four
things would go wrong as written: the page would not be redrawn after Discard (F1), the ☰ menu's closing cannot be built as
the brief words it (F2), one undrawn press is missed and would start asking (F3), and the card's two names come out in the
reverse order of the picture he chose (F5). Twelve findings, five items for him.

## The six questions, in short

1. **His rulings.** D3436 is read right: one card at Logout, the Input window named with anything else half typed, never
   its own question first, its ✕ keeping its own question, Keep editing keeps him signed in, the Tracker's question last
   (D3436's row; the page's line, `.claude/rules/decisions/people-accounts.md` l.196). Rows 1 and 2 are D3349's "a page
   change within one squadron" and row 7 is a page change too; all three were drawn on card 154 section 1 (pictures 01,
   02, 04), which meets D1625 ("drawn and shown before it is built"), and he read card 154 (his question about its
   picked-days picture, commit 14ec7691b). Help's bug report is rightly held back. **Three points are readings, not his
   rule** — see F10 and "For him" 1: Keep editing closing the ☰ menu at a page link; a window that stays open across pages
   not named and not closed (first exercised by this build); and one sentence of the brief that misstates the pick (F11).
   The closing of a *changed* Input window on Discard is his rule, but the brief cites the wrong source (F10).
2. **The fail-safe change is sound**, with F1, F3, F4, F6, F7. The full caller table is below.
3. **Logout with the Input window.** The quiet close is safe: `setInpEdit(null)` writes nothing, and the window's own
   question, its swap question and its question sheets are cleared by the window itself when its record goes
   (`ui/InputWindow.tsx` l.392–393); the ✕'s question is reached only through `askClose` (l.588–591) and Escape (l.559),
   neither of which the row's close calls (`ui/guard.ts` l.179). The window is counted at one change at Logout as built:
   both rows carry `form: { at: 1, page: false }` (`ui/guard.ts` l.187, l.219), the count is reported under the shape
   drawn (`ui/InputWindow.tsx` l.581–583), `countAsks` is `boxes >= at` (`ui/guard.ts` l.522), and 'all' takes every form
   row (l.670–671) — only `logout.ts` l.58's skip keeps it out today. Traps: F5 (order of the names), F8 (what else
   Discard leaves open).
4. **Rows 1, 2, 7** — F1, F2, F9.
5. **Tests** — F12.
6. **Anything else** — F4, F6, F7, and the size: with the helper threading, two censuses to re-point and four browser
   cases, allow **6–7 h**, not 4–5.

## Every caller of the page door and its helpers

| Caller (file:line) | Reaches | Class after G1-3b |
|---|---|---|
| `ui/Shell.tsx` 334 `nav`, 346 `navKey` | `setPage(p)` | **drawn — asks** (row 1). No change needed in Shell; see F1 |
| `ui/Drawer.tsx` 117 `go` | `setPage(p)` | **drawn — asks** (row 2). F2 |
| `ui/topstate.ts` 64 `bellTap`, bug report | `setPage('help')` | **drawn — asks** (row 7). F9 |
| `ui/topstate.ts` 60 `bellTap` → `openBellRequest` (`state/belltap.ts` 100) → `openAdminUsers({}, then)` | `adminopen.ts` 18 | **undrawn — mark** (row 5). The mark goes in topstate's lambda, never in `state/belltap.ts` |
| `ui/topstate.ts` 90 `bellTap`, OIL tap → `openInputOnPage(…, { door: 'bell' })` | `topstate.ts` 300 | **undrawn — mark** (row 5) |
| `ui/topstate.ts` 243, 253 `openNotice` → `openAdminUsers({ person }, …)` | `adminopen.ts` 18 | **undrawn — mark** (row 5; row 6 stays MISSING) |
| `ui/topstate.ts` 260 `openNotice`, SANS reminder | `setPage('inputs', { door: 'line', ...o }, …)` | **undrawn — mark** (row 5) |
| `ui/topstate.ts` 274 `openNotice` → `openWarAt` | `leavewar/sync.ts` 1824 | **undrawn — mark** (row 5) |
| `ui/topstate.ts` 280 `openNotice` → `openInputOnPage(…, { door: 'line', ...o })` | `topstate.ts` 300 | **undrawn — mark** (row 5) |
| **`ui/OilDayList.tsx` 153** → `openInputOnPage(…, { door: 'card', ...o })` | `topstate.ts` 300 | **MISSED by Revision 3 — undrawn, must carry the mark.** F3 |
| `ui/topstate.ts` 225 `ownSquadronFirst` (a holiday's line) | no page | no page change — unchanged |
| `ui/WelcomeBack.tsx` 39 "Check my quals" | `setPage('quals')` | **undrawn — mark** (row 8) |
| `ui/HolidaysPanel.tsx` 212, 435 → `openNewPeriod` | `leavewar/sync.ts` 5078 | **undrawn — mark** (row 9) |
| `ui/QualsPage.tsx` 1236 → `openAdminUsers({ newPerson: true })` | `adminopen.ts` 18 | **undrawn — mark** (row 10) |
| **`ui/UsersPanel.tsx` 1000** `landed` ("Edit on 142 →") → `openAdminUsers({ person, open: true })` | `adminopen.ts` 18 | **must not** — Admin is the page shown (`p === CURPAGE`), and the pick has just closed every form. The file is off limits, so it **cannot** carry a mark: it must be in the roll-call as "carries nothing". F7 |
| `leavewar/ui/Chrome.tsx` 319, 323 → `openInputWindow` (`sync.ts` 5048); `leavewar/ui/ClosedNoteSheet.tsx` 114 → `openInputsPage` (`sync.ts` 5064) | `setPage('inputs' …)` | **must not** (row 11) — pressed on the Leave War. Holds: the two settings windows are `where: 'any'` (`ui/guard.ts` l.73–74, opened from the gear or Logic's row) but any real page change closes them, so they are open only on Inputs or Logic |
| `ui/interactions.ts` 1925 "create the period" | `setPage('leavewar')` | **must not** (row 12) — a schedule page |
| `ui/Login.tsx` 56 | `setPage(back)` | **must not** (row 13) — after `resetSession` |
| `ui/logout.ts` 69 | `setPage('tracker', { discard })` | **carries an answer** (row 14). With nothing asked it hands `{}` and the door now asks — safe, since Logout's 'all' is a superset of 'page' |
| `ui/Shell.tsx` 524, `ui/Drawer.tsx` 150 → `logOut` | — | **drawn — asks** (rows 3, 4, built) |
| `ui/AccessScreen.tsx` 151 → `logOut` | — | **must not** (row 19) |
| `probe-bridge.ts` 154 `w.setPage` | `setPage(p)` | **must not, carries nothing** (row 18) — it will now raise the card where a walk or browser test calls it over a typed page form. Leave it so (fail-safe); see F12 |
| `state/undo-wire.ts` 296 → `stepPage` (`store.ts` 337–347) | `view.setPage` direct | G1-4's (row 16) — unchanged |
| **`state/store.ts` 341**, the Undo's page after a save it waited for | `setPage(p)` — **nothing carried** | row 21. **Not "unchanged"**: with the default tag gone it can ask. F6 |
| `state/store.ts` 311, the door's own re-run | `setPage(p, o, then)` | carries what it was given (row 20) |

No helper serves both a drawn and an undrawn press at the **page** door: every caller of `openAdminUsers`, `openWarAt`,
`openNewPeriod` and `openInputOnPage` is undrawn or a "must not". The brief's "(`openAdminUsers`)" example is wrong, but
its rule (the mark at the caller, never in the helper) is still right — it is what makes a new caller ask.

## Findings

**F1 — after Discard at a page tab the page is not redrawn.** State: "Add a person" two boxes typed, the Inputs tab
clicked, Discard. `Shell.tsx` l.334 is `setPage(p); notify()` — the `notify()` runs while the card is still up. The card's
answer notifies **before** it resolves (`ui/discard.ts`: `STANDING = null; notify(); resolve(go)`), and the store's
same-squadron branch notifies only when there is a `then` (`state/store.ts` l.307). So the re-run sets the page and nobody
tells the screen: the card goes, Admin stays drawn, until some later change. A test that reads only `CURPAGE` passes.
Fix, in `state/store.ts setPage`'s same-squadron branch:
1. `const pass = passOf(o)`.
2. `if (p !== view.CURPAGE) { const asked = askDiscardAt(o, 'page'); if (asked) { … return 'asked' } }` — call it
   always; it already answers null for a mark (`state/guard.ts` l.144) and leaves out the rows already answered (l.145;
   `ui/guard.ts` l.673–674), so no separate "carries an answer" test is needed.
3. Inside: `void asked.go.then(go => { if (!go) return; setPage(p, { ...o, discard: [...(o.discard ?? []), ...asked.named] }, then ? () => then(true) : undefined); notify() })` —
   the re-run **always followed by `notify()`**, and `then` wrapped so `waited` is true (F1 of the Revision-2 check).
4. Otherwise `view.setPage(p, pass)`, then today's `if (then) { notify(); then(false) }`, `return 'went'`.
5. Tests for rows 1 and 2 assert **what is drawn** after Discard (the tab's `.on`, the page's own element), not `CURPAGE`.

**F2 — the ☰ page link: the door has nothing that runs on Keep editing, and 'asked' means three things.** The brief says
`go` "becomes the door's `then` / the menu callback, as the ☰ Logout's `menu` is". `setPage` has no such callback: `then`
never runs on Keep editing, so a menu closed only in `then` stays open for good after Keep editing. And `setPage` answers
'asked' also for a save still going and for the Tracker's question on the other squadron's road (`store.ts` l.351, l.367),
where today the menu closes at once (`Drawer.tsx` l.117); a builder who keeps the menu open on any 'asked' leaves it over
the Tracker's question. Fix, in `ui/Drawer.tsx` only (no new field on the door):
1. Import `discardStanding` from `./discard`.
2. `const go = () => { const r = setPage(p); const card = r === 'asked' ? discardStanding() : null; if (card) { void card.done.then(() => { setDrawer(false); notify() }); notify(); return } setDrawer(false); notify() }`.
   The card is raised inside `setPage`, in the same turn, so it is there to read; `card.done` is the very promise the
   store waits on, and the store's wait was attached first, so on Discard the page changes and then the menu closes, in
   one turn; on Keep editing the caret is placed in the press's own handler and the menu closes after — as the ☰ Logout.
3. Tests: a save still going at a ☰ link on a squadron he only views → the menu closes at once, as today (a pin).
4. Both censuses pin this line's text (`ui/msq-guard-rollcall.test.ts` l.1074 and R5 (c)'s list): re-point both.

**F3 — the OIL list's card is a third caller of `openInputOnPage`, not named, and would start asking.** State: the OIL
list opened from a holiday's bell line over Admin (`topstate.ts` l.225 — no page change), "Add a person" two boxes typed,
a card of the list tapped: `OilDayList.tsx` l.153 → `setPage('inputs', { door: 'card', skip: ['oilday'] }, …)`. Today
quiet; with the default tag gone it raises a card at a press he has not seen drawn. Fix: at `OilDayList.tsx` l.153 hand
`{ door: 'card', ...o, asks: 'undrawn' }` — in that literal only, never in `o` (l.149), which `enterForLine` shares; add it
to the roll-call as its own row; add the pin (no card, the page changes, the form gone as today).

**F4 — the `'undrawn'` mark put on a press leaks into the other squadron's road and will silence G1-2b there.** The mark
is one field for both branches. Where the page is not offered (a bell line's input tapped on a squadron he only views,
`enterForLine` answering 'no'), `setPage('inputs', { door: 'line', line, asks: 'undrawn' })` goes to `ownFirst`, whose
landing carries `k.opts.asks ?? 'G1-2b'` (`store.ts` l.213, l.360) — now 'undrawn'. Nothing changes in the app today, but
G1-2b's ask on that road goes through `askDiscardAt`, which answers null for any mark: a press he has seen drawn (a bell
line about another squadron) would close the form unasked, and the checker would pass it. Fix:
1. In `setPage`, before `doorOf(o)` on the other squadron's road: `const { asks: _samePage, ...other } = o` and use
   `doorOf(other)`; the re-run keeps `o`. That road's mark stays 'G1-2b' exactly as today.
2. Never add the mark to an object shared with `enterForLine` or `ownPageRefused` (`topstate.ts` l.191 `o`,
   `OilDayList.tsx` l.149 `o`): only in the literal handed to `setPage` / `openInputOnPage` / the helper.
3. A test: a marked press on the other squadron's road closes with 'G1-2b', never 'undrawn'.
4. Update the `DiscardMark` comment (`state/guard.ts` l.24–28) to say what 'undrawn' at the page door covers.

**F5 — the card's two names come out in the reverse order of picture 03.** He chose 148 A on the picture reading "Add a
holiday · New input, Dec 15" (the README: "the window on top first"). As built the names follow `GUARD_ORDER`, where
`inputedit`, `inputdlg` come before `holiday` (`ui/guard.ts` l.322–323), and the asker does not sort (l.674–676): the card
will read "New input, Dec 15 · Add a holiday". The brief leaves it open ("say which"). Fix: in the asker (`ui/guard.ts`
l.672–678), after `risk` is built, take the entries whose row is a floating window now up (`winUp(id)`,
`ui/winorder.ts` l.38), sort those by their place in the stack, front first (`winAbove`, l.42), and put them back into the
slots they held — the other entries unmoved, so G1-2a's cards keep their order (its test at
`msq-guard-discard.test.tsx` l.153 names a form of the Calendar and "Add a person": check it stays green). Test: the
holiday form opened after the window → "Add a holiday · New input, Dec 15"; the window brought forward after → the other
way. If the coordinator would rather keep `GUARD_ORDER`, the difference is named to him with the picture (D1424).

**F6 — the Undo's page after a waited save can now raise the page card.** `store.ts` l.341 calls `setPage(p)` with
nothing; Revision 3 says row 21 is "unchanged", and the G1-3 report's own correction says no test pins it. If the page has
become one the squadron in view offers by the time the save lands, the same-squadron branch asks at an Undo — the case
row 16 says must never be. Fix: `setPage(p, { asks: 'G1-4' })` on that line (G1-4 then makes it exact, as its brief says);
a test that this road never raises the card; row 21 in the roll-call reads "carries 'G1-4'".

**F7 — the roll-call cannot see who carries the mark once it is passed through a helper.** R11 (a) scans direct calls of
the door only (`msq-guard-rollcall.test.ts` l.1148, l.1167); a mark handed to `openAdminUsers` by its caller is invisible
to it, so "the list of callers carrying it, each with its row" cannot be exact, and a new caller that copies the mark
passes unseen. Fix:
1. The helpers take the page door's opts as a last, optional argument and hand them on: `openAdminUsers(opts, first, pass?)`
   → `setPage('admin', pass ?? {}, …)`; the same for `openWarAt` and `openNewPeriod`; `openInputOnPage` already takes
   `opts`.
2. A new census in R11: every caller of `openAdminUsers`, `openWarAt`, `openNewPeriod`, `openInputOnPage`,
   `openInputWindow`, `openInputsPage` (the table above — fourteen lines), each with its row and "mark" / "carries
   nothing, because…"; a line that carries `asks: 'undrawn'` and is not in the list fails; `UsersPanel.tsx` l.1000 is in
   it as "carries nothing" (do not edit that file).
3. Replace R11's "one tag" test (l.1180–1184) with: no `'undrawn'` inside `setPage`'s body; and the undrawn rows are now
   5, 6, 8, 9, 10 (l.1192–1196).

**F8 — Discard at Logout closes the Input window only; "Add a holiday", named on the same card, stays open.** State:
picture 03's own (the Input window changed, "Add a holiday" half typed) with unsaved chart edits; Logout, Discard, then
the Tracker's Stay. The window is gone; the Calendar and "Add a holiday" still float over the Tracker with "Founders Day"
typed, because nothing closes them (`form: { page: false }`, `ui/guard.ts` l.202) and the page change does not. He was told
"what he discarded is gone" (card 154 section 2) and ruled that Discard closes every open form (D3413 144 A). The same
holds for a Tracker window ("ST-02 details") and, where the Tracker cannot come forward, for every form. Fix, in
`logOut` after `o.menu?.()` and the `!answer` return: for each id in `asked.named`, `const row = guardRow(id); if
(row?.open()) row.close?.()` — every form row has its own quiet close — then the unchanged-window close as built, then
`trackerMayLogOut`. This also is the Input window's closing, so no special case is needed for it. It changes one G1-3 pin
("where the Tracker cannot come forward … the form still open"): re-point it, D3413 144 A named. If the coordinator does
not take it, the report names the case and it goes to him ("For him" 4).

**F9 — the bell's bug-report tap: four details.**
1. `openBellRequest` runs first (`topstate.ts` l.60) and takes the tap whenever an access request lights the bell. Every
   row-7 test asserts its premise (`bellAccessAlert()` false), or "no card" passes for the wrong reason; add the pin: a
   request waiting as well → the request's road, quiet as today.
2. Read `unseenReports()` at the press and close over it; say the toast in `then`. Help marks the reports seen as it
   mounts (`ui/HelpPage.tsx` l.81), so a count read later can be 0.
3. Write it `setPage('help', {}, () => { HOOKS.toast(…) }); notify(); return` — the door notifies before `then` on the
   first pass; on the re-run F1's `notify()` covers it.
4. The bell's list open when the report arrives: the list is layer 500 (`ui/scheduler/02-shell.css` l.220), the card 415
   at most (`27-ask-card.css` l.12), both under the bell — the card would stand under the list, holding the keys. In the
   bug branch, before the door: `if (BELLLIST) setBellList(false)`. A test with the list open.
`topbits.tsx` needs no edit: the bell is the control pressed (`lastpress.ts`), outside both menu hosts, so the card
portals to the page.

**F10 — sources and marks in the comments.** (a) The closing of a *changed* Input window on Discard is cited to "F3's
reason"; it is his rule — D3413 144 A, "Discard closes every open form": comment it `ruled D3413`, never as a reading.
(b) New code that rests on a reading still open carries `READING D3413`: the ☰ menu closed after Keep editing at a page
link (`Drawer.tsx`), and "a form that survives a page change is neither named nor closed" where the page door first asks
(`store.ts`). (c) D3413's full row still marks these readings "not asked"; card 154 section 2 put them to him — the
coordinator rewrites the marks "asked" (`DECISIONS.md` l.79–87). Run `npm run readings` before the report.

**F11 — one sentence of Revision 3 is wrong.** "Its own question … stays at its ✕ (and at a pick, and at another input
opened over it …)". At a pick the Input window is named on G1's card, not asked by its own question: no door skips its
rows (`state/` has no skip of them), and D3436's own words are "the same as when he picks another squadron". Strike
"at a pick"; `logout.ts`'s rewritten header must not repeat it.

**F12 — tests.**
- **Cannot fail on the old code (pins — list them apart, as G1-3's report did):** one box → no card; the tab of the page
  shown; a `page: false` form; nothing typed at a ☰ link; on Help already; each undrawn row quiet. "Discard → Help shown,
  then the toast" passes on the old code unless it asserts **no toast while the card stands**.
- **Missing:** the page redrawn after Discard (F1); `then` once with `waited` true (a planted caller); the ☰ link with a
  save going (F2); the OIL list's card (F3); the other road's mark (F4); the names' order (F5); the Undo's waited page
  (F6); Discard then Stay with "Add a holiday" (F8); row 7 with a request waiting and with the list open (F9); "Not
  saved" up at a tab → the card asks and nothing is refused; Keep editing, then the same tab again → asks again (no
  answer kept); a second tab pressed while the card stands → the first answered Keep editing, pinned as AskCard does it;
  the card up and he is signed out or the squadron moves → Keep editing, the page unchanged, `then` never run; the Input
  window changed **and** "Add a person" typed, a tab pressed → the card names "Add a person" only and the window is
  still open after Discard (the open reading, pinned with `READING D3413`).
- **To re-point, D3436 or D3349 named:** `msq-guard-logout.test.tsx` l.241, l.250, l.320; R11 (b)'s pattern for the skip
  (l.1176); R11's rows 1, 2, 7 to 'asks'; R5 (c)'s lines for `Drawer.tsx` and `setPage('help')`; any "as is" pin that a
  tab drops a form silently.
- **The browser file:** add **the lit bell on his iPhone** (picture 04 has a phone twin; the right edge is where a card
  runs off). The Logout case is desktop only (on his iPhone the window covers ☰). The other browser files press tabs
  through `w.go` and `w.setPage`; none is run on his PC here, so a red one shows only on GitHub's run — read it before
  the report.

## For him — only he can answer

1. **Card 154's "My readings" that this build rests on are still unanswered.** Keep editing closes the ☰ menu (now at a
   page name too); a window that stays open across pages is not named and stays open after Discard (first seen in this
   build: the Input window changed, "Add a person" half typed, Inputs pressed — the question names only "Add a person");
   an unchanged Input window closes at Logout; Discard then Stay. *Recommended:* ask him for one "ok" to that section at
   his look of this build, each shown on the preview.
2. **Two more forms lose their typing at a page name with no question, and were never put to him:** the Inputs page's
   "Default window" (Weeks ahead and the Sunday tick, saved only by Save) and Admin → Data's two clear forms (the G1-3
   report's list). *Recommended:* put them beside Help's bug report next round; count "Default window".
3. **The lit bell asks for a bug report but not for an access request or an OIL question of his own squadron** — the same
   bell, the same place. *Recommended:* tell him the bell picture covers them and build them with the bell lines.
4. **If F8 is not taken:** after Discard at Logout and Stay, "Add a holiday" is still open with its typing, against the
   line he was told. *Recommended:* F8.
5. **Still open, his rule, not this build's:** on his iPhone Logout cannot be reached with the Input window open (D2592).
