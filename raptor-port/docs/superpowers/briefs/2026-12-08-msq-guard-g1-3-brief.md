# Section 1 (the guard rail), step G1-3 — "Discard what you typed?" at a page change within one squadron, at Logout, and at a bell line of the same squadron (drafted 8 Dec 26)

**Status: REVISION 3 at the foot (chat 323, 8 Dec 26 — G1-3b, the second build) wins over everything; then REVISION 2 — a fresh Fable's check FOLDED IN (his D3350), chat 321, 8 Dec 26.** The check:
`2026-12-08-msq-guard-g1-3-brief-fable-check.md` beside this file (F1–F13 and its answers to the eight questions).
**Read §"Revision 2" at the foot FIRST: where it and the sections above differ, it wins.** The names G1-2a's build
changed are corrected in place below (the check's F5). The presses not drawn wait for his look (D1625, D3080) — the
list "Waits for his answer" in Revision 2.

Draft 1 was drafted for chat 321 by a fresh Opus planner, read-only, from the committed code at `37a34bb05`. Every
file:line below was read at that commit (`git show HEAD:<path>`); G1-2a's two commits (764d92ec3, ee242be43) have since
moved lines in `state/store.ts`, `state/guard.ts`, `state/pick.ts`, `state/belltap.ts`, `state/doorwait.ts`,
`state/undo-wire.ts` and `ui/guard.ts` — find each by its name, the line a hint. Nothing of G1-3 is built.

**You are a fresh Opus builder.** Build **G1-3**, red first: every new test seen failing on the old code before the code
changes. **Start only once G1-2a and G1-2b are joined** on `claude/msq-s1-guard-6ae5e1` (his D3490: never G1-2, G1-3 and
G1-4 built at once — they share the guard's core and the doors); the coordinator names the commit. Commit only where the
coordinator says; push nothing; never `git stash`; never switch `main`. `raptor-port/node_modules` is a junction to the
main folder's: never delete through it, never `npm ci`. Report: `raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-3-report.md`,
and give it as your final reply.

## What to read first

- **G1-2's brief and its Fable check, whole** — `…/briefs/2026-12-08-msq-guard-g1-2-brief.md` (its Revision 2, then its
  Revision 3, win over its earlier sections — Revision 3 narrows G1-2b to the bell and the presses drawn for him on the
  night of 8 Dec) and `…-g1-2-brief-fable-check.md` (F1–F12). **Every trap it names recurs at this step's presses;
  this brief says where, but the check's own wording is the rule.** Then G1-2a's and G1-2b's reports
  (`…-g1-2a-report.md`, `…-g1-2b-report.md`): the helper `ui/discard.ts askDiscard({ forms, at })` (each form
  `{ name, open, el }`) and its card `ui/DiscardCard.tsx` (its `MENU_HOSTS`); the seam `state/guard.ts askDiscardAt(opts)`
  / `setDiscardAsk`, installed by `ui/guard.ts`; step 3a `state/doorwait.ts discardFirst`; the carried answer
  `GuardOpts.discard` (the row ids answered); the marks `GuardOpts.asks` — `'undrawn'`, `'G1-2b'`, `'G1-4'` (`state/guard.ts
  DiscardMark`); the caret listener `ui/lastcaret.ts`; the control `ui/lastpress.ts lastPressed()` / `lastPressedOrOpener()`;
  look A (`AskCard look="panel"`, class `ac-panel`); the names table `ui/discard-names.ts DISCARD_NAMES`; the choke point
  (`closeOpen(skip, pass)` telling `EntryChecker.closing`); what answers a standing card.
- The plan `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` — §5 (the door order), §14 risk 7,
  §16 whole: §16.1 (both rounds' answers; **read "Keep typing" as "Keep editing" everywhere**, his D3413 143 A), §16.2
  (step 3a; "the page door, Q-J's tabs and G1-5's rows reach neither `closeOpen` nor an entry; they are held only by
  roll-call tests — the weaker guard, said so"), §16.3's G1-1 (the `form: { at, page }` column), G1-3 and G1-6
  paragraphs, and the merge boundary (F20).
- His rulings, full rows (`grep -h '^| D3413 |' .claude/decisions-full/*.md`, the same for D3349, D3613, D2825, D2594,
  D2592, D2627, D2821, D1626, D3225, D3286, D3614, D3350, D3490): the People & accounts page's guard-rail lines
  (`.claude/rules/decisions/people-accounts.md` l.185–196 — "A form with two or more boxes…", "…also asks at … Logout…",
  "Within one squadron nothing on Admin → Users is refused…", "Logout is never refused…"); the design page's question-card
  lines (`.claude/rules/decisions/design.md` l.55–58).
- The drawings: round two `raptor-port/docs/mock/2026-12-07-g1-round2/` (README §Facts — F1, F2, F5; SUMMARY; picture
  **02**, the card at Logout on the phone inside the ☰ menu and on the desktop's top bar — **the only press of this step
  that was drawn**); the cards' page text (`…/page/index.html`, cards 138, 139, 141 and the "how it works" fold); G1-0's
  `raptor-port/docs/mock/2026-12-05-g1-discard-card/README.md` (the card's placing and layer rule).
- The cards' Fable read's "could not check" list (`…/briefs/2026-12-07-msq-guard-g1-round2-cards-fable.md` §"What it
  could not check") — carried below.
- Before touching Admin → Users' bell landing: the People & accounts page whole (D390), and the Users panel's landing
  (`ui/UsersPanel.tsx` l.1493–1510 `useRingLanding`, l.1648–1676 `useOpenWorkJudged`). The bell chat owns `AdminPage.tsx`,
  `guardnote.ts`, `topbits.tsx`, `ui/DisplayPanel.tsx`: read only (below).

## What he ruled — what G1-3 builds

- **A page change within one squadron** is one of D3349's ways of leaving a form: with two or more boxes filled or
  changed that the change would lose, one question first, **"Discard what you typed?"** — **Discard** (the page changes,
  the form's typing dropped) or **Keep editing** (nothing changes, he stays where he was, the form as it stood: D3413
  143 A). Fewer boxes: the page changes quietly, as today. **Nothing is refused:** "Not saved" (D2594) stops only the
  squadron doors, so it never stops a page change; Logout apart (below).
- **Logout** asks (D3413 138 A): Keep editing keeps him signed in; the Tracker's own question about unsaved chart edits
  comes after it — D2592's order, "one at a time and never one over the other". D2592 (24 Nov 26) also says Logout asks
  **the open window's own question first** — the Input window's "This input has unsaved changes. Close it and lose them?"
  (D1622) — and D3413 narrowed it only for "a form with no question of its own" (D2592's row). **Not built today:**
  `ui/logout.ts` l.28–50 asks only the Tracker's question (round two's F2: Logout with "Add a person" typed signs out at
  once, the typing gone). D2594's own Logout question for "Not saved" ("This change isn't saved. Log out and lose it?") is
  a draft not built — first of all once it is; nothing of it here.
- **A bell line of the same squadron** asks where its opening would close or replace a form of two or more boxes
  changed: D3349 narrowed D2821 (27 Nov 26) for "a bell line about another man of the same squadron"; D3413 139 A
  narrowed it again for another row and another Give access (G1-5's).
- **The Inputs page's own tabs and month ask nothing** — told on the round-two page and not contradicted (D3413's row:
  "an Inputs tab or month asks nothing, losing no two boxes (Q-J)") — **a reading of his, never his rule**; G1-3 holds it
  by tests, builds no question for it.
- The card: the app's card at the control pressed, on a phone as on a desktop (D3613 122 B; D1626); his question, the
  form's name on its lighter second line (Q-D B); look A for this card (D3614; G1-2's Revision 2 item 5). A press off the
  card is Keep editing and presses nothing (D3225, D3286).

## The presses — the roll-call (every caller of the store's `setPage`, and the rest)

The page door is `state/store.ts setPage` l.285–293. Its same-squadron branch (l.286–290: `p === view.CURPAGE ||
pageOffered(p)` → `view.setPage(p)`) is where G1-3 asks; its other branch (`ownFirst`, l.292) is G1-2b's page door.
`view.setPage` (`state/view.ts` l.619) closes both settings windows on any real page change (`resetViewState('page')`
l.645 → `ui/pops.ts` l.263 `SETTINGS_NAV`); Inputs, Quals, Logic, Help and Admin mount only while shown
(`ui/Shell.tsx` l.721–748). G1-1's table marks exactly those forms `form.page: true` (`ui/guard.ts` l.138, l.190–191,
l.235, l.243–251): the two settings windows, Quals' new qualification, Admin → Users' row, archived row, Give access and
"Add a person", Admin → Squadrons' three. A form that survives a page change (the Input window, the Calendar and its
forms, a Leave War sheet, a Tracker window) is `page: false` — never counted, never closed here.

| # | Press | Where | Has it / must not, because… |
|---|---|---|---|
| 1 | The top bar's page tabs, a click or Enter/Space | `ui/Shell.tsx` l.334 `nav`, l.346 `navKey`, the tabs l.404–430 | **has it** — asks; the card hangs from the tab pressed. *Not drawn — waits for his look at its drawing (D1625, D3080).* |
| 2 | The ☰ menu's page links | `ui/Drawer.tsx` l.117 `go` (`setPage(p); setDrawer(false); notify()`) | **has it** — asks; **the menu is not closed before the answer** (F1): `go` closes it only on 'went'. The card inside `#drawer .drawer-panel`, above 440 (`08-windows-tools.css` l.411). *Not drawn — waits for his look.* |
| 3 | Logout, the top bar | `ui/Shell.tsx` l.524 → `ui/logout.ts` l.28 | **has it** — asks for every counted form (a sign-out loses all), before the Tracker's question. *Drawn: round two 02 (desktop).* |
| 4 | Logout, the ☰ menu | `ui/Drawer.tsx` l.146–147 (`setDrawer(false); void logOut()`) | **has it** — the menu kept open, the card hanging from its Logout under ACCOUNT (F1; the cards' Fable read: "the ☰ menu closes itself before Logout runs … needs that changed"). *Drawn: round two 02 (phone).* |
| 5 | A bell line of the same squadron that changes page — a SANS reminder (`ui/topstate.ts` l.258–268), a Leave War line (`leavewar/sync.ts openWarAt` l.1799), a posting or Plan line (`ui/adminopen.ts openAdminUsers` l.16), an input line and the bell's OIL tap (`openInputOnPage` l.298), an access request (`state/belltap.ts openBellRequest` → `openAdminUsers`) | through `setPage` with `then` (KR-4's pattern — what the line marks runs only once the page is there) | **has it** — the page door asks; the card hangs from the line pressed, inside `.bell-list` (F1: a portal into it, above 500 — `02-shell.css` l.220 — so `topbits.tsx` is not edited; the host G1-2b adds to `DiscardCard.tsx MENU_HOSTS`). Keep editing: the line stays unread, its list as it was (the planner's reading, G1-2's). *Not drawn — waits for his look.* |
| 6 | A bell line of the same squadron that lands a ring on Admin → Users **already shown** — a posting or Plan line about another man | `openNotice` l.190 → `openAdminUsers({ person })` → `setPage('admin')` returns 'went' at once (l.286–289) → `AdminPage.tsx useAdminIntent` → `UsersPanel.tsx useRingLanding` l.1498 (`closedNow = !!open && open !== ring.pid`) → `useOpenWorkJudged` l.1676 (the row dropped, silently) | **MISSING today, has it after G1-3** — the page does not change, so the page door never asks; `openNotice` asks first for the open row (`userrow` or `archrow`) when its man is not the line's man (D3349's narrowing of D2821). "Add a person" and Give access are not closed by a ring (the judge's own comment, l.1654–1662) — not asked. *Not drawn.* |
| 7 | The bell's bug-report tap | `ui/topstate.ts` l.61–65 (`HOOKS.toast(...)` **then** `setPage('help')`) | **has it** — the toast moves into the door's `then`, so Keep editing says nothing. *Not drawn — waits for his look.* |
| 8 | The welcome card's "Check my quals" | `ui/WelcomeBack.tsx` l.32–39 (`markBackSeen()` and `focusQualsRow(id)` **before** `setPage('quals')`) | **has it** — asks first, marks only after Discard (the "press run again" pattern). *Not drawn.* |
| 9 | The Calendar's "Add a leave period for …" | `ui/HolidaysPanel.tsx` l.212, l.435 → `leavewar/sync.ts openNewPeriod` l.5073 | **has it** — the Calendar floats across pages (round two F1d: open over Admin with "Add a person"; over Inputs with its settings window), so the page change can lose a page-bound form; the holiday form itself is `page: false` — **§12's owed test joins here**: the holiday form alone → no card, the Calendar still open. *Not drawn.* |
| 10 | Quals' "+ Add person" | `ui/QualsPage.tsx` l.1236 → `openAdminUsers({ newPerson })` | **has it** (through the door) — in practice never asks: Quals' new qualification is one box (G1-1). *Not drawn — waits for his look, should it ever ask.* |
| 11 | The Leave War's links into Inputs | `leavewar/sync.ts` l.5043 `openInputWindow`, l.5063 `openInputsPage` | **must not ask, because** they are pressed on the Leave War page, where no `page: true` form can be open (its settings windows close as Inputs is left; Admin, Quals are unmounted). A roll-call test pins it. |
| 12 | Edit Schedule's "create the period" | `ui/interactions.ts` l.1919–1925 (writes the period, **then** `setPage('leavewar')`) | **must not ask, because** no `page: true` form can be open on Edit Schedule; a test pins it — if one ever can, this caller writes before it asks and must be reordered first. |
| 13 | A sign-in reopening its page | `ui/Login.tsx` l.56 | **must not ask, because** a fresh session holds no form. |
| 14 | The Tracker brought forward for its question at Logout | `ui/logout.ts` l.32 (`setPage('tracker')` inside `trackerMayLogOut`; `tracker/app/core.js` l.86–98 calls `show()`) | **must not ask again** — it carries Logout's answer (F3's trap: a re-run that rebuilds its opts asks twice). See Open item 3 for what Stay then does. |
| 15 | "Edit on 142 →" | `ui/UsersPanel.tsx` l.971, l.996 | **must not, because** it is a pick — G1-2b's once he says yes to its drawing (G1-2's Revision 3); until then it carries `asks: 'undrawn'` (`state/pick.ts pickPress`). |
| 16 | The Undo's own page landing | `state/store.ts stepPage` l.318–326 | **must not, because** a card there would stop the page but not the step (plan §16.3 G1-3; G1-2 check F4) — G1-4 asks for it in the Undo's hook. |
| 17 | The Inputs page's tabs, List/Calendar, the month | `ui/InputsPage.tsx` l.259–265 `chooseTab`, l.640–641; `ui/InputsCal.tsx` l.566, l.573, l.579, l.595; `ui/SansCal.tsx` l.188 | **must not ask, because** (his told reading, Q-J) none loses two boxes: the Input window stays open across a tab or a month (round two F5), a day window is no form (`inputsday`, `ui/guard.ts` l.180), its note's words are written as it closes and only the people picker's ticks go — one box. **Prove the settings windows are not closed by `chooseTab`** (the code sets no `INPSET`/`SANSSET` there); if a test shows any counted form lost by a tab or a month, STOP and report — the told reading would then be wrong, and it goes back to him. |
| 18 | `probe-bridge.ts` l.154 | test aid | must not — not a press. |

**Not G1-3's:** the pick, the view switch, a bell line or button bringing another squadron (G1-2a, G1-2b); an Undo or a
Redo, its page landing included (G1-4); another row or form opened in its place on Admin → Users and Squadrons (G1-5); a
form's own ✕, Escape and a tap outside (G1-6). G1-3's roll-call test fails a new caller of the store's `setPage` that
is not in the table above ("say what this press loses at a page change").

## How it works — on G1-2's helper

- **One helper, G1-2a's `ui/discard.ts askDiscard({ forms, at })`** — it counts nothing, closes nothing and knows no door
  (check F12); each form handed is `{ name, open, el }`. A door in `state/` reaches it only through G1-2a's seam,
  `state/guard.ts askDiscardAt(opts)`, whose asker `ui/guard.ts` installs (`setDiscardAsk((skip, answered) => …)`: it counts
  `formsAtRisk(skip)` less the rows already answered, names each from `ui/discard-names.ts`, reads the control and calls
  `askDiscard`). **Which forms** G1-3 asks about: at a page change `formsAtRisk([], row => !!row.form?.page)` (`ui/guard.ts`
  l.526 now — its `which` argument was built for exactly this, its comment says "G1-3's page door: those a page change
  loses"); at Logout every counted form, less the Input window's two rows when its own question is asked; at a
  same-squadron bell line's ring the one open Users row — **the seam takes no "which" today: G1-3 widens it (Revision 2,
  F5)**. The control: `ui/lastpress.ts lastPressed()` (or `lastPressedOrOpener()` where the row went with its menu), read
  as the card is raised. One card at a time; a second call answers the first Keep editing, as G1-2a built (F17).
- **Where it is asked:** inside the store's `setPage`, in the same-squadron branch, **before `view.setPage`**: `p ===
  view.CURPAGE` asks nothing (§16.3: "the page asked for is the page shown"). The store is in `state/`; the card is a
  screen thing — reach it through **G1-2a's seam** (`askDiscardAt`), never an import from `state/` into `ui/` (G1-2's
  "One helper").
  `setPage` returns a new answer while the card stands — `'asked'` (the type exists, `PageGo` l.238) — so a caller that
  acts on `'went'` (row 2's `go`, row 7) does nothing more.
- **Discard is carried with the press, in its opts** (G1-2a's shape — `GuardOpts.discard`, the row ids answered;
  `PageOpts` are `GuardOpts` plus the door, `store.ts` l.242 now),
  **never a module flag of one turn.** The press is run again with the answer: `setPage`'s own re-run already exists
  (`() => { setPage(p, o, then) }`, l.292) — model it, with the answer added to `o`. **F3's trap, at this step:** every
  caller that builds its own opts loses the answer. `openAdminUsers` (`adminopen.ts` l.18), `openWarAt` (`sync.ts`
  l.1824), `openNewPeriod` (l.5078), `openInputWindow` (l.5048) and `logout.ts` l.32 each call `setPage(p, {}, …)`;
  `openNotice`'s `again` (`topstate.ts` l.191) takes no argument. Each that can raise the card gains the carried answer
  as a parameter and hands it on; a test at each: Discard → **exactly one card**.
- **What closes the form:** the page change itself, exactly as today — the page unmounts (its forms' own unmount is
  their leave: `useGuardOpen`'s cleanup, `ui/guard.ts` l.471–475), `view.setPage` closes the settings windows. Nothing
  else is closed; nothing is saved. **There is no `closeOpen` here** (§16.2) — so the focused box is not blurred by the
  door: on a desktop the tab or link took the focus at the click (it is focusable: `tabIndex={0}`, Shell l.404–430), so a
  box that saves on leave has saved **before** the card; on Safari a tap does not move focus, so the box is still focused
  when the card takes the keys — **F9's trap, at this step**: the card taking the keys leaves the box outside any
  closing. State and test, Safari's way: a box that saves on leave (Logic's rule box is no form, but the settings
  windows' number boxes and Admin's boxes are the cases — read which save on blur) is saved once, at the card, not again
  at Discard; a box that refuses its value says nothing while the card stands and holds what he typed after Keep editing.
  If both cannot be had without changing that box's own file, STOP and report.
- **Keep editing** → nothing closed, nothing said, the page not changed, the menu or bell list as the planner's readings
  G1-2a and G1-2b build leave it (the bar's menu and the ☰ menu closed, the bell's list open, the line unread); the caret back in **the last box he typed or picked in** (G1-2a's `ui/lastcaret.ts`, F2), focused inside the Keep
  editing press's own handler, never after a timer (his iPhone's keyboard, D3413 142 A); a form out of view scrolled into
  view first, **scrolling only** — never another page or Admin section (check F6; G1-2's Revision 2 item 3). A form that
  only scrolling cannot reach (a Users row while Admin → Squadrons shows, `usersOutOfSight` l.445): left as it is, the
  card's second line naming it (the coordinator's decision for G1-2, carried).
- **The guard:** the page door reaches neither `closeOpen` nor an entry, so G1-2's choke point does not hold it (§16.2,
  "the weaker guard, said so"). Two holds instead: (1) **the roll-call test** above, read from the source as the KR
  roll-calls are (every caller of the store's `setPage`, every `view.setPage` in `store.ts` an app's own move — §4.1 row
  20 — and every caller of the Inputs tab and month setters); (2) **a check in the test set-ups**, beside the entry
  checker (`state/guard.ts EntryChecker`, which since G1-2a has a third check, `closing`, told by `closeOpen`): told at each `setPage` by a press that changes the
  page, it throws where a `page: true` form asks and no answer is carried — no test-only branch in app code. Say in the
  report which presses each hold catches.
- **Logout's order** (D2592; D3413 138 A; one at a time, never one over the other): (a) the Input window, if it holds a
  change, asks **its own** question — "This input has unsaved changes. Close it and lose them?", "Discard and close" ·
  "Keep editing" (`ui/InputWindow.tsx` l.1527–1529, the words as built) — hanging from the Logout pressed, never doubled
  by G1's (F6); (b) then G1's card for every other counted form (the Input window left out — `skip: ['inputedit',
  'inputdlg']`); (c) then the Tracker's question (`trackerMayLogOut`, `logout.ts` l.32). Keep editing at (a) or (b): he
  stays signed in, nothing changed. **The Input window's own question at Logout is not drawn there** (only at its ✕) —
  waits for his look. Where the D2594 Logout question is built later, it comes first of all.
- **The same-squadron bell line's ring** (row 6): asked in `openNotice` **before anything is marked or entered**, with
  the open row's own name on the second line (his callsign — a reading, below); Discard → the line opens as today (the
  ring closes the row silently, `useOpenWorkJudged` l.1676 — no grey note: `closedNow` is the silent road); Keep editing →
  the line unread, the list open, the row as typed. Where Admin is not the page shown, the page door asks instead (row 5)
  — one card, never two for one tap. **G1-3 reads `UsersPanel.tsx` for which row is open and whose; it changes nothing
  there** (G1-5 touches Users next; a seam already exists — the row's report and its count's `record: { coll: 'people', id:
  pid }`, l.1171, names the man).
- **An input line opening another input over a changed Input window** is that window's own "Open … and lose them?"
  (`InputWindow.tsx` l.1512 — R2-6, F6): G1 never doubles it. Where the same tap also changes page and loses another
  form, the page door's card comes first, then the window's own question — **the planner's reading**, named.
- **The words:** his question; the second line names each form at risk, "·" between two — the names table is G1-2a's
  `ui/discard-names.ts DISCARD_NAMES` (drafted from the code, only "Add a person" seen on the running app; a fresh Fable
  reviews and adjusts them before he sees them, D2441). G1-3 adds no word but, at Logout, the
  Input window's own question as built.

## Readings to name in your report (none is his rule — each says so; `DECISIONS.md`, "A reading")

- Which forms a page change loses is G1-1's `form.page` column — the builder's reading of "drawn inside the page being
  left … and the windows `setPage` closes" (plan §16.3); a form that survives is never asked about.
- The Inputs tabs and month ask nothing (Q-J — **told, not contradicted**, D3413's row).
- A person's row is named by his callsign on the second line ("Ace") — told, not contradicted (D3413's row).
- Keep editing at the ☰ menu closes the menu; at the bell's list it leaves the list open and the line unread (G1-2's
  planner's readings, carried).
- At Logout the Input window's own question comes before G1's card — the planner's reading of D2592 ("the open window's
  own question first") with D3413's narrowing; two questions in one press, one at a time.
- At a tap that both changes page and opens another input over a changed Input window: G1's card first, then the
  window's own question.
- The bug-report toast is said only once Help is the page shown.

## Carried from the cards' Fable read's "could not check" list

- **The ☰ menu closes itself before Logout runs** (`Drawer.tsx` l.147) — row 4 changes it; test that the card is inside
  the open menu and the point at the middle of Keep editing is that button (a browser file, as G1-2's F1 asks).
- **A possible fault, F1b** (the Input window follows a page change and comes back over Admin as a full-screen window
  covering the page names) — filed in `OUTSTANDING.md` (l.~866). G1-3 does not count the Input window at a page change
  (it is not lost); say in the report whether any G1-3 test meets F1b, and touch nothing of it.
- **"Opening one form over another outside Users and Squadrons keeps today"** (the holiday form to its Every-Monday form)
  sits oddly beside 139 A — not a page change; G1-5's or G1-6's to press. Name it in "Open for the check".

## Tests first — each seen failing on the old code

At **each press of rows 1–10**: a `page: true` form with two boxes typed → the card at the control pressed; Keep editing
→ the page unchanged, the form as typed, the caret in its box, nothing stored, nothing marked; Discard → the page
changed, the form gone, nothing stored; one box → no card, the page changes quietly (today kept); a `page: false` form
(the Input window at one change, the Calendar's holiday form, a Leave War sheet, a Tracker window) → no card, still open
after the change. Also:
- the page asked for is the page shown → nothing asked (row 1, a tab pressed twice);
- the two settings windows each with two changes → the card at a page change, **one card naming both** ("Inputs calendar
  settings · SANS calendar settings" — the names table's lines) and Discard closes both;
- the Calendar's "Add a leave period for …" with "Add a person" typed on Admin → the card; with only the holiday form →
  no card, the Calendar still open (§12's owed test);
- Logout: "Add a person" typed → the card from Logout; Keep editing → signed in, nothing changed; Discard → signed out
  (the reload seam called, `logout.ts` l.24–26); the Input window with one change → its own question first; with both
  and unsaved chart edits → three questions, one at a time, in that order; Discard then the Tracker's Stay → as Open item
  3 settles;
- the ☰ Logout and the ☰ page link: the menu stays open under the card; the card above it (a browser file at 402 × 874
  and a desktop — the point at Keep editing's middle is Keep editing);
- a same-squadron posting line about Anvil, Ace's row open with two boxes changed, Admin shown → the card naming "Ace";
  Keep editing → the line unread, the list open, Ace's row as typed; Discard → Anvil ringed, Ace's row gone, **no grey
  note**; the line about Ace himself → no card;
- each caller that builds its own opts: Discard → exactly one card (F3);
- the Inputs tabs, List/Calendar and the month with the Input window and both settings windows at two changes → nothing
  asked, all three still open, the typing kept;
- the set-ups' check throws on a raw page change by a press that carries no answer over a counted `page: true` form; the
  roll-call fails a new `setPage` caller;
- the welcome card's "Check my quals" → asks before marking; Keep editing → the card still there, nothing marked.
Every existing guard and page test stays green — none weakened; a test whose premise G1-3 changes is re-pointed with the
ruling named.

## Off limits — stop and report if one seems to need a change

`undo/timeline.ts`; `src/engine/`; the bell chat's files (`ui/AdminPage.tsx`, `ui/guardnote.ts`, `ui/topbits.tsx`,
`ui/DisplayPanel.tsx`) — the bell list's card is a portal into `.bell-list`, its Escape stopped on the card itself, so
`topbits.tsx` l.74–84 needs no edit; `ui/UsersPanel.tsx` (read only — G1-5's next); the Leave War's sheet files; G1-2a's
helper's behaviour (use it; a change it needs goes back to the coordinator); KR-5 Part B's kept items (use them, remove
none). No word on screen but the card's and the Input window's own question as built.

## Open for the check (Fable, answer each)

1. **Logout and the Input window** — D2592 (24 Nov 26) says the open window's own question comes first at Logout; D3413
   (7 Dec 26) narrowed D2592 only for "a form with no question of its own", and 141 A says the Input window asks at one
   change "at ✕ and a pick alike". Is "its own question at Logout, then G1's card for the rest" the right reading, or
   should Logout show one G1 card naming every form, the Input window included, as G1-2 does at a pick? If two rulings
   pull apart here, it goes to him (D90).
2. **The undrawn presses** — the top bar's tabs, the ☰ page links, a bell line (both kinds), the welcome card, the
   Calendar's leave-period button, and the Input window's own question hanging from Logout. Recommended as G1-2's
   Revision 2 item 2: until he says yes, build only Logout (drawn, 02); a helper draws the rest for his look.
3. **Discard at Logout, then the Tracker's Stay.** Today `logout.ts` l.32 brings the Tracker forward (`setPage('tracker')`)
   before its question, which unmounts Admin: after Discard and Stay he is signed in on the Tracker with the form gone.
   G1-2's rule at the squadron doors is "Discard then the Tracker's Stay → the form whole" (the form closes at step 6).
   Should the Tracker's Logout question then be asked over the page he is on (core.js can — l.94–95; role.js l.71–72 for
   the pick), so Stay leaves the form whole? Or is the loss acceptable after he answered Discard? The planner leans to
   asking over the page he is on, **a reading**, with its cost (a change to the Tracker's Logout road, D129's "over the
   Tracker tab").
4. Is row 6 (a same-squadron line ringing another man while Admin is shown) the whole of "a bell line of the same
   squadron"? Any other line kind that closes or replaces a counted form in place without changing page?
5. Is the set-ups' page-change check (rather than roll-call tests alone) worth its cost, and is `EntryChecker` the right
   place for it?
6. Does any caller in the table set something before the page that the brief has missed (F2 of KR-4's check: what a
   caller sets on the way goes in `then`)?
7. "Opening one form over another outside Users and Squadrons keeps today" (§16.1's told line; the holiday form to its
   Every-Monday form) beside 139 A — whose step presses it, G1-5's or G1-6's?
8. Is anything above a reading of his words stated as his rule?

## Size

The plan's ~6–8 h. With the roll-call of eighteen presses, the carried answer threaded through five callers that build
their own opts, Logout's three-question order, the same-squadron ring and two browser files: **~8–10 h** for the whole;
**~5–6 h** if only Logout is built until he has seen the other drawings (Open item 2). One builder, after G1-2b; never
beside G1-4 (D3490).

## Report

Status / Changes / Checks / Open items / Readings (the raptor-executor footer); the failing-first evidence per test; the
roll-call table filled (has it / must not, because… / MISSING — no blank cell); every reading met, named as the builder's.

## Revision 2 — the Fable check folded in (chat 321, 8 Dec 26) — this section wins

Each fix below is the check's own wording, taken whole: open `2026-12-08-msq-guard-g1-3-brief-fable-check.md` and apply
its "Fix" block for each finding named, **exactly as written**. Where a fix and an item below differ, the item below
wins (each says so). What the coordinator decided on top:

1. **Every fix applies, F1–F13** — where each lands:
   - **F1** — "Discard is carried": its second half replaced by the check's "One re-run road, the store's own" (the answer
     `discard` in the re-run's opts; `then` with `waited` true after a card; `PageOpts.still` and `stillHis`; `openNotice`
     and `logOut` the two callers that carry the answer themselves). Its tests: exactly one card and `then` exactly once.
   - **F2** — rows 2 and 4 reworded as the check gives (the ☰ menu's closing is the door's `then`; at the ☰ Logout,
     Discard closes the menu first; the Tracker's question never under it).
   - **F3** — "Logout's order" gains the check's two paragraphs (the Input window out of the way before the Tracker's
     question; D2592's phone road not built, said so) — **narrowed by item 4 below**.
   - **F4** — the two questions at one Logout press move to "Waits for his answer" (below): until then only (b) is built.
   - **F5** — the seam is G1-3's to widen (`state/guard.ts askDiscardAt` and the asker `ui/guard.ts` installs take which
     rows the press loses: `'page'`, the rows named for row 6, all for Logout); G1-2's calls keep their meaning, its tests
     stay green. The names G1-2a's build changed are corrected above, in place (item 2).
   - **F6** — rows 19, 20 and 21 added to the roll-call as the check words them; to rows 3–4: the ask sits inside
     `logOut()`.
   - **F7** — the Help page's bug report: MISSING, put to him; G1-3 builds nothing for it; the builder lists every other
     box on Inputs, Quals, Logic, Help or Admin held only by its page, not saved as it is left, with no row.
   - **F8** — the first Reading gains the check's sentence: a form that survives a page change stays open after Discard,
     a narrowing of his 144 A — the plan's reading, told to him.
   - **F9** — the ring asked after the "opens nothing" and no-row tests, only where `enterForLine` answered 'here' and
     Admin is shown, before anything is marked; row 17 gains `ui/topstate.ts` l.262–264 (the SANS reminder on Inputs);
     the two presses to report (an input's line over a changed Input window; a Leave War line on the Leave War).
   - **F10** — hold (2) is a new call on `EntryChecker`, told **from `state/view.ts setPage`**, never the store's; the
     app's own moves pass a mark (`stepPage`: `'G1-4'` — already carried in `STEP` since G1-2a); drop it past about an
     hour, keep the roll-call, say so.
   - **F11** — five readings move to "Readings to name", marked (D2594's Logout question "first of all"; "Not saved"
     never stops a page change; Discard then the Tracker's Stay; an unchanged Input window closed with no question at
     Logout; a form that survives a page change not closed). Add the test: "Not saved" up, Logout's card asks all the same.
   - **F12** — the browser file: on a phone the ☰ Logout and a ☰ page link; on a desktop the top bar's Logout and a page
     tab — the point at the middle of Keep editing is that button, the card wholly on screen, 9px from the control.
   - **F13** — the three test lines rewritten as the check gives (Discard then Stay; tests press as a person does; one
     box at Logout → signed out as today).
2. **The names G1-2a's build changed** (F5's last sentence), corrected in place above: the helper `ui/discard.ts
   askDiscard({ forms, at })`, each form `{ name, open, el }` — never a guard row and a count; the seam
   `state/guard.ts askDiscardAt(opts)` / `setDiscardAsk((skip, answered) => …)`; step 3a `state/doorwait.ts discardFirst`;
   the answer `GuardOpts.discard` (row ids); the marks `GuardOpts.asks`: `'undrawn'`, `'G1-2b'`, `'G1-4'`; look A
   `AskCard look="panel"` (`ac-panel`); the control `lastPressed()` / `lastPressedOrOpener()`; the names table
   `ui/discard-names.ts`; `EntryChecker.closing`. **G1-2b's report does not exist yet: before G1-3 starts, the coordinator
   re-reads this brief against it** (the check's F5) — the bell's hosts in `DiscardCard.tsx MENU_HOSTS`, and the bell's
   own carried answer (`again` taking it, the G1-2 check's F3), are G1-2b's names.
3. **What is built now, and what waits** (the check's question 2; G1-2's Revision 2 item 2): **only Logout** — rows 3,
   4, 14, 19, 20 and 21, the seam's widening (F5), G1's card at Logout on both bars (drawn: round two 02), the roll-call
   test, the set-ups' check (F10), F3's closing of an unchanged Input window, the browser file's two Logout presses (F12),
   and F9's two presses (reported, nothing fixed). The card in the ☰ menu needs the ☰ menu as a host in
   `DiscardCard.tsx MENU_HOSTS` (today `.sqm-wrap` only) and a layer above 440 — **a host added, the helper's behaviour
   unchanged** (if G1-2b has already added `.drawer-sqn`, Logout's place in the same panel uses it). **Not built until
   he says yes to their drawings:** rows 1, 2, 5, 6, 7, 8, 9, 10. Meanwhile the store's same-squadron branch tags the
   press `asks: 'undrawn'` in one place, as `state/pick.ts pickPress` does for the pick (**the planner's fold, never a
   second device**), so F10's check sees a mark and today's quiet page change is kept; on his yes the tag goes and the
   ask is built with F1, F2 and F9.
4. **Logout's order until he answers** (F3 and F4 together; the check left them apart): step (a) — the Input window's
   own question at Logout — waits whole (its place at Logout is undrawn, and the two-question case is his: below). So:
   a changed Input window at Logout is left exactly as today, left out of G1's card (`skip: ['inputedit', 'inputdlg']`),
   and today's fault (the window over the Tracker's question, D2592) is named in the report as still open; **an
   unchanged** window is closed with no question before `trackerMayLogOut` (F3 — the builder's reading, named). Then
   (b) G1's card, then (c) the Tracker's question.
5. **Discard at Logout, then the Tracker's Stay** (the check's question 3): today's road kept — signed in, the Tracker
   shown, the form gone, nothing stored; where the Tracker cannot come forward, the page unchanged and the form still
   open. Both pinned. **A reading, told to him** (below). The Tracker's Logout road is not changed.
6. **Off limits, changed:** the seam in `state/guard.ts` and the asker in `ui/guard.ts` are G1-3's to widen (F5 — G1-3
   alone in the core once G1-2 is joined, D3490); `DiscardCard.tsx` gains a host only. Everything else in "Off limits"
   stands. `OUTSTANDING.md` l.~869 (D2592's question "G1-2's") is corrected by the coordinator to name G1-3, the phone
   road as open (F3).

**The check's answers to "Open for the check"** (taken as the answers):
1. Logout and the Input window — the brief's reading is right for the window alone; the window **and** another form in
   one press is not ruled ("One press asks once" was told him) — to him (below).
2. The undrawn presses — only what is drawn is built: Logout; the Input window's own question at Logout is undrawn too.
   The undrawn presses use G1-2a's `'undrawn'` mark, never a second device.
3. Discard at Logout, then Stay — today's road kept; a reading, told.
4. Row 6 is, by reading, the only line that closes a counted form in place; one road to press — a Leave War line on the
   Leave War (F9).
5. The set-ups' check — worth it only told from `state/view.ts setPage`; `EntryChecker` is its home (F10).
6. A caller setting something before the page — the ☰ page link's menu closing (F2); rows 7, 8, 12 right.
7. The holiday form to its Every-Monday form — not G1-3's, not G1-5's: G1-6's (G1-6b's since that split) — a test that
   pins today and a fact for him.
8. Readings stated as his rule — five (F11), moved.

**Readings to name, added by this revision** (none is his rule): the ☰ menu's host for Logout's card (a host, not a
behaviour); the store's one `'undrawn'` tag until his yes; an unchanged Input window closed at Logout before the
Tracker's question; the changed window left as today until he answers.

### Waits for his answer

Each with the pieces that wait and the recommendation put to him (the check's "For him", 1–5):

1. **Logout with the Input window changed and another form half filled** — two questions one after the other, or one card
   naming both? He was told "One press asks once". *Waits:* step (a) at Logout whole — the Input window's own question
   hanging from Logout (undrawn), and the two-form case. *Recommended:* one card naming every form, the Input window
   included, as at a pick (the same everywhere, D754); the window's own question only where it is the one form —
   drawn for him first. **Also his:** how Logout is reached on a phone with a window open (D2592, not built) —
   *recommended:* drawn as its own item, outside G1-3.
2. **The Help page's bug report** (what it is about, and its words) — does it count as a form, so a page change and
   Logout ask first? *Waits:* a guard row and count for it, and its asks (none built in G1-3). *Recommended:* yes.
3. **Discard at Logout, then Stay to the Tracker's question** — he is on the Tracker and the form is gone. *Waits:*
   nothing; built as today. *Recommended:* told, kept unless he objects.
4. **A form that survives a page change stays open after Discard** (the Calendar's holiday form), a narrowing of his 144
   A. *Waits:* nothing; built so. *Recommended:* told, kept unless he objects.
5. **The undrawn presses** — the top bar's page tabs, the ☰ page links, a bell line that changes page, the same-squadron
   ring on Admin → Users, the bell's bug-report tap, the welcome card's "Check my quals", the Calendar's "Add a leave
   period for …", Quals' "+ Add person". *Waits:* rows 1, 2, 5, 6, 7, 8, 9, 10. *Recommended:* a helper draws them for
   his look; built after his yes.

## Size, Revision 2

The check's figure: **about 10–12 h** for the whole; **about 3–4 h** for what can be built before his look (item 3).
One builder, after G1-2b is joined; never beside G1-4 (D3490). This brief is now about 42 KB (Draft 1 was 29 KB).


## Revision 3 — the second build, G1-3b (chat 323, 8 Dec 26) — this section wins over every section above

**Why:** his round three is answered (D3436, 8 Dec 26 — card 148 A) and round three's card 154 showed him, as his own
rule already ("1. Already your rule — nothing to do"), the card at three more presses of this step, with pictures; he
raised no objection. So three things move out of "Waits for his answer" and are built now. Everything else there still
waits. The Logout part built in G1-3 (report `2026-12-08-msq-guard-g1-3-report.md`) is the base: read that report
whole first — its roll-call table, its built shape and its Coordinator's correction.

Read before you build, besides what the brief names: **D3436's full row** (`grep -h '^| D3436 |'
.claude/decisions-full/*.md`) and D3413's (its six `READING, OPEN` marks); round three's page text
(`raptor-port/docs/mock/2026-12-08-g1-round3/page/index.html` — cards 148 and 154) and the pictures named below.

### What G1-3b builds

1. **Logout with the Input window changed — ONE card (D3436, card 148 A; picture `03-logout-two-forms-desktop-crop.png`:
   "Add a holiday · New input, Dec 15").** Logout asks the one "Discard what you typed?" question, **the Input window
   named on its grey line with anything else half typed, never the window's own question first**; Keep editing keeps
   him signed in, nothing changed, the window as typed; the Tracker's question comes last (D2592's order). This replaces
   Revision 2 item 4's step (a) and the readings tied to it:
   - `ui/logout.ts`: the skip of `'inputedit', 'inputdlg'` goes. The Input window counts at **one** change (its rows'
     `form: { at: 1 }`, D3413 141 A) — so the window alone with one change raises the card at Logout too.
   - **On Discard** the Input window is closed, changed or not, **before** the Tracker's question, so it never stands over
     it (F3's reason, now for both shapes and both states) — by its row's own quiet close (`ui/guard.ts
     closeInputWindow`, `setInpEdit(null)` — never its ✕, which asks). Where nothing is asked (no counted form, or the
     window unchanged), the unchanged window is closed as G1-3 built. Keep editing closes nothing.
   - Its own question "This input has unsaved changes. Close it and lose them?" stays at its ✕ (and at a pick, and at
     another input opened over it — F6, R2-6, unchanged). G1 never doubles it: at Logout it is never asked.
   - The name on the grey line is the names table's (`ui/discard-names.ts`: the window's own title, "New input, Dec 15"
     / "Ranger, Mon 9 Mar"). No new word.
   - **Still not built, and not G1-3b's:** D2592's phone road (how Logout is reached on a phone while a window covers the
     ☰ button). Name it in the report as still open; touch nothing of it.
   - The code comments: `logout.ts`'s header and the `READING D3413` on the changed-window fold are rewritten to cite
     **D3436** (`ruled D3436`); the reading about an unchanged window closed before the Tracker's question keeps its
     `READING D3413` (still open — told on card 154, not answered).
2. **Row 1 — the top bar's page tabs** (card 154, picture `01-page-tab-desktop-crop.png`: Inputs pressed with "Add a
   person" showing "Bandit" and "BK"; the question right under "Inputs"). Click, Enter and Space alike.
3. **Row 2 — the ☰ menu's page links** (card 154, picture `02-menu-page-link-phone-crop.png`: the question inside the
   menu, right under the page name tapped, covering the names below it until he answers). The menu stays open under the
   card (it is already a host, `DiscardCard.tsx MENU_HOSTS`'s `#drawer .drawer-panel`); **Keep editing closes the menu**
   (the told reading, card 154 section 2 — `READING D3413`, as Logout's); Discard closes it and the page changes.
   `Drawer.tsx go` today calls `setPage(p); setDrawer(false)` at once — it becomes the door's `then` / the menu callback,
   as the ☰ Logout's `menu` is; the menu is never closed before the answer.
4. **Row 7 — the bell's bug-report tap** (card 154, pictures `04-bell-bug-report-desktop-crop.png` and
   `04-bell-bug-report-phone-crop.png`: the question right under the bell). `ui/topstate.ts bellTap`'s bug-report branch
   says its toast only once Help is the page shown — the door's `then` — so Keep editing says nothing and marks nothing;
   on Help already, nothing is asked and the toast is said at once (today). `ui/topbits.tsx` (the bell chat's file) is
   **not** edited: the bell button is the control pressed (`lastPressed()`); no host is needed (the card portals beside
   it) — if it is, STOP and report.

### How — the door asks by default; the presses not yet drawn carry the mark

- **The store's same-squadron branch (`state/store.ts setPage`, the `p === view.CURPAGE || pageOffered(p)` branch) now
  ASKS** — through the seam, `askDiscardAt(opts, 'page')` (G1-3's `DiscardWhich`), before `view.setPage`, where the press
  carries neither an answer (`discard`) nor a mark (`asks`), and `p !== view.CURPAGE`. While the card stands it returns
  `'asked'`; on Discard the press is run again on the store's one re-run road with the answer in its opts (F1 — `then`
  once, with `waited` true after a card); on Keep editing nothing happens and `then` never runs.
- **Fail-safe, not fail-open (D754, the coordinator's decision):** the one `'undrawn'` default in that branch goes.
  Instead **each press still undrawn carries `asks: 'undrawn'` at its own call site** — rows 5, 8, 9, 10 (every bell line
  of the same squadron that changes page: the SANS reminder, `openWarAt`, `openAdminUsers` from a line and from Quals'
  "+ Add person", `openInputOnPage` and the bell's OIL tap, `openBellRequest`; the welcome card's "Check my quals"; the
  Calendar's "Add a leave period for …"), and any other caller the roll-call finds that is neither drawn nor a "must
  not". So a NEW caller of the page door asks by default, and today's quiet roads are kept exactly where they are
  named. Where one helper serves both a drawn and an undrawn press (`openAdminUsers`), the mark is passed by the undrawn
  caller, never baked into the helper. The roll-call (R11) changes from "one 'undrawn' tag" to **the list of callers
  carrying it**, each with its row — a caller added or dropped fails it. Rows 11, 12, 13 (no counted page form can be
  open there) carry nothing and ask nothing — pinned as today. Row 14 carries Logout's answer, unchanged. Rows 15, 16,
  21 unchanged (G1-2b's and G1-4's).
- **Row 6 (the same-squadron ring on Admin → Users already shown) stays MISSING** — undrawn; nothing built.
- Everything Revision 2 and the body say about the carried answer (F1, F3's trap: a caller that builds its own opts —
  here Shell's `nav`, Drawer's `go`, `bellTap`), Keep editing (the caret back in the last box, scrolling only, his
  iPhone's keyboard — inside the press's own handler), Safari's focus (F9's trap: a box that saves on leave is saved once,
  never again at Discard), "Not saved" never stopping a page change, and "a form that survives a page change is never
  named nor closed" (`READING D3413`) holds for rows 1, 2 and 7.

### Still waiting — not built in G1-3b

- **Rows 5, 6, 8, 9, 10** and the Input window's "Back to the admin view" chip — card 154 section 3: "Still to draw, each
  shown to you before it is built". They keep today's quiet road, each by its own `'undrawn'` mark.
- **Help's bug report as a form** — card 154 section 2 put it as a reading ("Help's bug report counts … Not built yet");
  he has not answered it. **Not built** (DECISIONS.md, "A reading": never built on until he answers). The report names it.
- The holiday form → Every Monday (card 154 section 3, a question for the next round).

### Tests first — each seen failing on the old code

In a new file or in `msq-guard-logout.test.tsx` / a new `msq-guard-pagedoor.test.tsx` (the builder's choice, said in the
report); the Logout tests whose premise D3436 changes are re-pointed with **D3436** named, never weakened:
- **Logout:** the Input window changed (one change) and "Add a holiday" half typed → ONE card naming both (the
  picture's order is the names' order as `formsAtRisk` gives it — say which); the window's own question never shown;
  Keep editing → signed in, the window and the holiday form as typed; Discard → the window closed **before** the
  Tracker's question (with unsaved chart edits: never over it), signed out; the Input window alone with one change → the
  card names it; Discard then the Tracker's Stay → signed in on the Tracker, the window gone, nothing stored (today's
  road, `READING D3413`); the ☰ Logout the same, the menu closed before the Tracker's question.
- **Row 1:** "Add a person" two boxes typed on Admin → Users, the Inputs tab clicked → the card at the tab; Keep editing →
  still Admin, the form as typed, the caret back, nothing stored; Discard → Inputs shown, the form gone, nothing stored;
  Enter and Space the same; one box → no card, the page changes; the tab of the page shown → nothing; the two settings
  windows each two changes, a tab pressed → one card naming both, Discard closes both; a `page: false` form (the Input
  window at one change, the Calendar's holiday form, a Leave War sheet, a Tracker window) → no card, still open after.
- **Row 2:** the same at a ☰ page link, the card inside `#drawer .drawer-panel`, the menu open under it; Keep editing → the
  menu closed, the page unchanged; Discard → the menu closed, the page changed; nothing typed → the menu closes and the
  page changes at once, as today.
- **Row 7:** a bug report unseen, "Add a person" typed, the lit bell tapped → the card under the bell, no toast yet;
  Keep editing → no toast, still Admin, the report still unseen; Discard → Help shown, then the toast; on Help already →
  no card, the toast at once.
- **Each caller that builds its own opts:** Discard → exactly one card, `then` exactly once (F1).
- **The roll-call:** a new caller of the page door with no mark → the door asks (a planted test); the `'undrawn'` list
  exact; a press of each undrawn row with "Add a person" typed → no card, the page changes quietly, as today (pins).
- **The browser file** (`e2e/msq-guard-discard.spec.ts`, under the checks lock, its port checked free first): on his
  iPhone (402 × 874) a ☰ page link, on a desktop (1536 × 864) a top-bar tab and the lit bell, and Logout with the Input
  window and "Add a holiday" — the point at the middle of Keep editing is that button, the card wholly on screen, 9px
  from the control.

### Off limits (unchanged, plus)

As the body's "Off limits"; plus `ui/topbits.tsx` (the bell chat's — read only), `ui/HelpPage.tsx` (nothing built there
until he answers). The seam and the asker (`state/guard.ts`, `ui/guard.ts`) may change only as rows 1, 2, 7 need; G1-2a's
helper's behaviour stays. **No word on screen changes** — the card and its names are G1-2a's.

### Size and order

About **4–5 h**. One builder (his D3490 — never beside G1-2b, G1-4 or G1-6). After it: G1-2b, G1-4, G1-6, then G1-5,
G1's FULL check and the join. Report: `2026-12-08-msq-guard-g1-3b-report.md`, its roll-call table refilled (no blank
cell), failing-first evidence per test, every reading met named.


### Revision 3a — the Fable check folded in, and his D3442 (chat 323, 8 Dec 26) — wins over Revision 3 where they differ

The check: `2026-12-08-msq-guard-g1-3b-brief-fable-check.md` beside this file (F1–F12, its caller table, "For him"
1–5). **Apply every fix F1–F12 exactly as its "Fix" block words it**, with these coordinator's decisions on top:

1. **F5 — the names' order follows picture 03, the window in front first** ("Add a holiday · New input, Dec 15" where the
   holiday form is in front): sort as the check says (only floating windows now up, front first, in the slots they
   held); `msq-guard-discard.test.tsx`'s order test stays green. Never `GUARD_ORDER` alone.
2. **F8 — taken.** Discard at Logout closes every form the card named (D3413 144 A; his D3442 reading 11: "what he
   discarded is gone"), each by its row's own quiet close, then the unchanged Input window, then the Tracker's question.
   The G1-3 pin "the Tracker cannot come forward → the form still open" is re-pointed, D3413 144 A and D3442 named.
3. **F10 — the marks.** His D3442 (8 Dec 26, "All 17 as written") answered every reading card 154 part 2 put to him;
   D3413's and D3613's open readings are marked answered. So every `READING D3413` / `READING D3613` the build touches
   or adds becomes **`ruled D3442`** (with the reading's number on card 154 where it helps); closing a changed Input
   window at Discard cites "his D3413 144 A" and "his D3436" in plain words — **never `ruled D<n>` for a ruling that
   answered no recorded reading** (the gate refuses it; `ruled` names only D3442 here). `npm run readings` must list
   none of G1-3b's.
4. **Help's bug report is now his rule (D3442 reading 6) — built in G1-3b, red first.** A guard row for the Help
   page's "Report a problem" form (`ui/HelpPage.tsx` `#bugFile`: the Category pick and the "What happened" words), `form:
   { at: 2, page: true }`, counted by G1-1's seam (`useGuardCount`) — a box counts only if changed from how it opened
   (the Category off its first choice; any words typed); after Send report the form is empty again (count 0). Its name
   on the card's grey line is its own heading, **"Report a problem"** (the names table, `ui/discard-names.ts` — no new
   word). Tests: Category picked and words typed on Help, a page tab pressed → the card names "Report a problem"; Keep
   editing → still Help, both kept; Discard → the page changes, the form empty when Help is opened again; Logout the
   same; words alone or Category alone → no card; the roll-call's table gains its row. `ui/HelpPage.tsx` comes off the
   "Off limits" list for this only (it is no other chat's file — checked: the bell branch does not touch it).
5. **"For him" 2 and 3 are not G1-3b's:** the Inputs page's "Default window" and Admin → Data's two clear forms (to the
   next round, beside the holiday → Every Monday question); the lit bell for an access request or an OIL question of his
   own squadron stays with the undrawn bell lines (row 5). **"For him" 5** (D2592's phone road) stays open, named.
6. **F4 and F7 are taken whole** — the mark never leaks onto the other squadron's road (G1-2b's), and the roll-call sees
   marks passed through the helpers. The check's caller table is the roll-call's starting list; `ui/UsersPanel.tsx`
   l.1000 stays unedited ("carries nothing, because…").

**Size:** the check's **6–7 h**, plus about 1 h for Help's form — **7–8 h**. Report as Revision 3 says; also each F
fix named with the test that holds it.
