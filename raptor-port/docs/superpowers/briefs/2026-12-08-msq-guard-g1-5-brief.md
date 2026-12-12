# Section 1 (the guard rail), step G1-5 — "Discard what you typed?" when another row or form opens in a half-typed one's place on Admin → Users and Admin → Squadrons, and round four's rows 5, 6, 8 and 10 (drafted 9 Dec 26 for chat 325)

**Status: DRAFT 1 — for a fresh Fable's check before any builder starts (his D3350).** Written by a fresh Opus helper,
read-only, from the guard branch `claude/msq-s1-guard-6ae5e1` at **35c7d6f88** (the committed code; `git -C
D:/raptor-work/chats/guard-323 show HEAD:<path>`). Every `l.` below was read there. The working copy of that folder holds
G1-6c's unfinished work (`DaysWindow.tsx`, `HolidaysPanel.tsx`, `InputWindow.tsx`, its tests, and one change to
`msq-guard-rollcall.test.ts` — row 9's lines); none of the files G1-5 changes is touched there except that test file.

**You are a fresh Opus 5.5 builder.** Build red first: every new test seen failing on the old code before the code
changes; tests that already pass on the old code are **pins**, listed apart. Where this brief and the code or his rulings
disagree, **stop at that point and report it** — never guess. Report: `raptor-port/docs/superpowers/briefs/
2026-12-08-msq-guard-g1-5-report.md`, committed with your last part and given as your final reply.

---

## 0. In one paragraph — what G1-5 builds

Three things, all "a form of two or more boxes is never lost without the question" (his D3349):
- **(a) Another row opened in the place of a half-typed one** — on Admin → Users: another man's row (or the same man's
  row in his other place on the page), and another request's "Give access"; on Admin → Squadrons: another squadron's row,
  a place's row, or "+ New squadron", each over the one open. Two or more boxes changed → the card "Discard what you
  typed?" right under what was pressed, its grey line naming the open form (a man's row by his callsign); one box → opens
  quietly, as today; Keep editing → the open one stays as typed, nothing else opens; Discard → the pressed one opens.
- **(b) Round four's rows 5, 6, 8 and 10 (his D3446, card 156 part 1)** — the same-squadron presses G1-3b left quiet with
  the mark `asks: 'undrawn'`: their marks come off (row 5's bell lines, the bell's OIL tap and access request; row 8's
  "Check my quals"; row 10's Quals "+ Add person"), and **row 6 — a bell line about another man while his row is open and
  changed on Admin → Users already shown — is built** (it is MISSING today). Row 9 is G1-6c's. Row 22 (the OIL list's
  card) keeps its mark: no round drew it.
- **(c) The roll-call** that holds the in-place openers (the plan §16.2: "G1-5's rows reach neither `closeOpen` nor an
  entry; they are held only by roll-call tests — the row openers of Users and Squadrons — the weaker guard, said so").

**Not built here, and why:** row E — Escape on Users' rows and "Add a person" and on Squadrons' rows — was moved to G1-5
by G1-6's Revision 2 item 2, but where its card stands is drawn nowhere (those forms have no ✕); see "Open for the check"
item 1. Recommended: drawn first, then built as its own small step (G1-5b).

---

## 1. Where it works, from where, and what it commits

- **Its own copy:** `D:/raptor-work/325/g15`, branch **`claude/msq-s1-guard-g15-325`**, cut from the guard branch at the
  commit the coordinator names (35c7d6f88 at the time of writing, or the tip once G1-6c's parts are committed — the
  coordinator says which). **Never write, stage, switch or stash anything in `D:/raptor-work/chats/guard-323`** — another
  builder (G1-6c) works there; G1-6a works in `D:/raptor-work/325/g16a`.
- `raptor-port/node_modules` in the copy may be a junction into the main folder: never delete through it, never `npm ci`
  (check its link type first if an install seems needed — stop and ask instead).
- Commit in your branch only, in parts (below), each once its tests are green and were seen failing first. Message starts
  `Chat 325 / G1-5:` and ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Commit and any other command
  in **separate** calls (the push-and-lock guard refuses a whole command). **Push nothing**; the coordinator joins.
- Walk pictures, logs and raw outputs go to `D:/raptor-work/325/g15-out/`, never into the project.

## 2. What to read first

1. His rulings: `.claude/rules/decisions/people-accounts.md` — **open it with the Read tool** (it loads the area), above
   all its l.185–197 (the guard rail's "Discard what you typed?" lines). The full rows (the shell, never the Grep tool):
   `grep -h '^| D3349 |' .claude/decisions-full/*.md`, and the same for **D3613, D3413, D2821, D3442, D3446, D3491, D785,
   D3436, D1626, D2396, D2654**. Also `.claude/rules/decisions/scheduler.md` (the bell's lines) and
   `.claude/rules/decisions/design.md` (screen work).
2. The plan `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §16.2 (the last sentence — the
   weaker guard) and §16.3's G1-5 line.
3. The G1-3 brief's roll-call rows 5, 6, 8, 10 (`…/briefs/2026-12-08-msq-guard-g1-3-brief.md` l.95–100, its row-6 design
   l.171–177) and its Fable check's **F9** (`…-g1-3-brief-fable-check.md` l.76–79 — where row 6's ask sits in
   `openNotice`); the G1-3 and G1-3b reports (R11, the `'undrawn'` mark); the G1-2b report (the bell, `carried`, the ☰
   and bell-list hosts, Keep editing's Admin section); the G1-4 report's part (e) (the Users rows at Undo/Redo — not
   doubled here); G1-6c's swap in `ui/DaysWindow.tsx` (working copy of the guard folder, its `swap()` — the same shape
   as this step's swaps, card 157 A).
4. The drawings: round two `raptor-port/docs/mock/2026-12-07-g1-round2/` — **picture 03** (Ace's row, two boxes; the card
   hangs from Anvil's row, right edges together, 9px, grey line "Ace") and its page's **card 139** (the words name Give
   access and "+ New squadron" half filled, then 149's row); round four `…/2026-12-08-g1-round4/` — **01** (an input line,
   both sizes), **02** (a Leave War line), **03** (the Plan line "Kestrel · Given Plan of 142 · Hunter" over Ace's open
   row — the card under the line, inside the bell's list, grey line "Ace"), **04** ("Check my quals"), and its README's
   "Not drawn, and why" and "Facts read off the app".
5. The scenario lists already designed for this step (use them for your tests; the walk is later):
   `…/briefs/2026-12-08-msq-guard-g1-scenarios-astra.md` rows 3–11, 56–58; `…-g1-scenarios-fable.md` §E, E6 and E7.
6. The code below, at HEAD.

---

## 3. What he ruled — each with its ruling

- **Never lost silently.** A form with two or more boxes filled or changed asks "Discard what you typed?" first — Discard
  or Keep editing; fewer close quietly; nothing is refused (D3349; the page l.187).
- **Another row in its place asks (D3413, card 139 A):** "opening another person's row, another request's Give access,
  or another squadron's row with '+ New squadron' half filled asks first, narrowing D2821 for rows with two boxes changed
  only". The page, l.188: "…at another row opened on Users or Squadrons…"; l.192: within one squadron nothing on Admin →
  Users is refused — "another row, another 'Give access' or a bell line about another of its men opens, the first one's
  typing dropped without a note, as before; **over two or more boxes changed each asks first**" (D2821 narrowed by
  D3349 and D3413).
- **A bell line about another man of the same squadron asks over two boxes** (D3349's own narrowing of D2821), drawn in
  round four's 03 and approved with card 156 part 1 (D3446: "a bell line about another man over his open changed row").
- **Round four's other presses (D3446, card 156 part 1, "as recommended"):** an own-squadron bell line opening another
  page asks (pictures 01, 02); the welcome card's "Check my quals" asks (04). Its part 3 (not drawn, and why): his SANS
  reminder "would ask the same way"; a posting or Plan line and the access request **from Admin → Users** lose nothing,
  so ask nothing; Quals' "+ Add person" never asks (Quals has no two-box form). He objected to none.
- **The card:** at the control pressed, phone and desktop (D3613 122 B, D1626); his words, "Discard" and **"Keep
  editing"** (D3413 143 A); the form named on the lighter second line, **a row by its callsign ("Bandit")** (D3442
  reading 16; D3613 Q-D B); one box is one control (D3613 Q-B); forms counted one by one (D3413 144 A).
- **Keep editing** closes the menu or bell list it came from (D3442 reading 2), brings the form back into view, on
  another part of Admin too (reading 1, D3413 142 A), the caret in his last box or the first box of the first form
  named (reading 3); where the row pressed is gone by then, the card hangs from the nearest control still on screen
  (reading 4).
- **Cancel never asks** (D3413 140 A: "it already means 'throw it away'"); ✕ and Escape ask (140 A — card 140's own
  example names Escape on "Add a person" and a Users row: row E, below).
- **A scheduler is always an admin** (D785): every case here is an admin's (Saber, Hunter, Kestrel); no scenario sets up
  a scheduler who is not one.
- **Who works how (D3491):** G1-5's brief now, Fable-checked, then its own builder, beside G1-6a and G1-6c, each in its
  own copy; the code reads (Astra, a fresh blind Opus, a fresh Fable, the security read) begin on finished steps.

---

## 4. What is already built — so nothing is doubled

- **The counts (G1-1):** every form here already reports how many boxes differ from how it opened, and the record it
  edits: a man's row and an archived man's (`ui/UsersPanel.tsx` l.1217–1225 `rowBoxes`; l.1240–1250 `useRowReports` →
  rows `userrow` / `archrow`, `record: { coll: 'people', id: pid }`); a short row (another squadron's man) at most one
  box, so it **never** asks; Give access (l.2712–2714, `giveBoxes`, record `settings/accessreq:<id>`); "Add a person"
  (l.2539); Squadrons' three (`ui/SquadronsPanel.tsx` l.83–84 `sqnmove`, l.110–111 `newsqn`, l.157–158 `placeedit`).
  The rows' `form: { at: 2, page: true }` (`ui/guard.ts` l.252–260).
- **The names (G1-2a, Fable-reviewed, D2441):** `ui/discard-names.ts` l.84–92 — `userrow`/`archrow` → his callsign;
  `giveaccess` → "Give access: Maverick"; `addperson` → "Add a person"; `newsqn` → "New squadron"; `sqnmove` →
  "149's place"; `placeedit` → "Place: Home base".
- **The one ask (G1-2a, widened by G1-3 and G1-4):** `state/guard.ts` l.165–168 `askDiscardAt(opts, which, at?)` — `which`
  may be **the rows named** (l.158; its comment already names "a bell line's ring on Admin → Users already shown: the one
  open row it replaces"); the installed asker `ui/guard.ts` l.764–774 counts (`formsAtRisk`), names, puts the window in
  front first, and hangs the card from `at` or the control pressed last (`ui/lastpress.ts lastPressedOrOpener`). It
  answers `null` (nothing at risk — go on at once) or `{ named, go }` (`go` resolves true for Discard). It never asks
  about a form the press already answered (`opts.discard`) or on a road with a mark (`opts.asks`).
- **The card (G1-2a, G1-2b):** `ui/DiscardCard.tsx` — inside the bell's list when pressed there (`MENU_HOSTS` l.43); Keep
  editing closes that list (l.117) and shows Users or Squadrons again where another Admin section shows (l.108–110).
- **The bell (G1-2b):** a line, the lit bell, the OIL tap, the SANS reminder and the access request **that bring another
  squadron** already ask at the entry (`state/belltap.ts enterForLine`), handing the answer back through `again(c)` as
  `carried`. G1-5 touches only the same-squadron part.
- **Undo and Redo over a Users row and Give access (G1-4 part (e)):** built — `useGuardClosesAt` l.1248–1249, l.2714. Not
  this step's.
- **The page door (G1-3b):** `state/store.ts` l.302–334 — within one squadron, a page change asks for the forms it loses
  (`'page'`), unless the press carries a mark; a press with no mark asks (fail-safe). The other squadron's road drops a
  same-squadron `'undrawn'` (l.300 `otherRoad`).
- **Calendar forms swapped in place (G1-6c, card 157 A):** being built now in the guard folder — not G1-5's; its shape is
  this step's model.

---

## 5. The roll-call — every press in scope (no blank cells)

**has it** — asks after G1-5 (or asks already); **must not, because …** — never asks, the reason; **MISSING** — should ask
by his rule and does not after G1-5 (said why). Each line names where it is.

### 5.1 Admin → Users — another row or form in its place (part a)

| # | Press | Where | After G1-5 |
|---|---|---|---|
| U1 | A man's row pressed while another man's row is open with ≥2 boxes changed (whole row: sign-in, role, an access line) | `toggle` l.2721–2741 → `openWork('row', …)` l.2426–2432 replaces the `row` slot | **has it** — card under the row pressed, grey line the open man's callsign (round two 03; 139 A) |
| U2 | The same, the open row an **archived** man's (callsign + post-in date) | same `toggle` (`archrow`) | **has it** — named by his callsign |
| U3 | The same man's row pressed **in his other place on the page** (a Plan holder on People and under his home's heading — "one opened row a page", l.2718–2720) while his row is open and changed | `toggle` — opens afresh there, the first closes, typing reset (`typedFrom`) | **has it** — named by his callsign (reading R3) |
| U4 | Another squadron's man's **short row** open with its one pick changed, another row pressed | `toggle` | **must not, because** a short row holds one control — one box (G1-1, l.1219): it never reaches two |
| U5 | Another request's **"Give access"** pressed while one Give access holds ≥2 boxes | `Waiting` l.304 → `openGive` l.2780 → `openWork('give', …)` replaces the `give` slot | **has it** — card under the "Give access" pressed, grey line "Give access: <his callsign>" (139 A, in words) |
| U6 | A row pressed while **Give access** or **"Add a person"** is open (or Give access while a row is open) | `openWork` — three separate slots (`OpenWork` l.1717) | **must not, because** nothing is lost: each piece of work keeps its own slot; the open one stays as typed |
| U7 | "+ Add a person" / Quals' "+ Add person" while "Add a person" is open | `openWork('add', …)` keeps an open form (`w.add ? w :`, l.2430); the opener is not on the page while the form is open (D2726, l.2925) | **must not, because** "Add a person" is never replaced — an open, typed form is kept (l.2423–2424, his D2826) |
| U8 | The open row's **own head** pressed again (it closes the row) | `toggle` l.2723 → `closeRow()` | **must not (today kept), because** no answer of his names it — the row's own close, like its Cancel (the comment l.2718–2719: "his row pressed where it is open closes it"). **For him** (§11, item 2); a pin, not built |
| U9 | A **group heading** folded over the open row (People's groups, a squadron's fold, Outgoing / Incoming, the block) | `pressFold` l.2762–2771, `pressPart` l.2774–2778 → `closeRow()` | **must not (today kept), because** his D2654 E9h: the fold closes the row "as its Cancel does", and Cancel never asks (140 A). **For him** (§11, item 2) — a reading; a pin |
| U10 | Cancel; Save (and every press that writes) on a row, Give access, "Add a person" | each form's own buttons; `pressPaths` l.1959ff. | **must not, because** Cancel never asks (140 A); Save writes and closes |
| U11 | **Escape** on an open row / on "Add a person" | `useEscRow(…, closeRow, …)` l.2789; `escCloses(…, shutAdd, …)` l.2543 | **MISSING — row E**, not built here: his 140 A says Escape asks; where the card stands is not drawn (§13, item 1). Give access has no Escape today |
| U12 | A bell line (posting or Plan) about **another man** while his row is open and changed, Admin already shown — **row 6** | `topstate.ts openNotice` l.259 / l.269 → `openAdminUsers({ person })` → page door goes at once (l.303, the page shown) → `AdminPage.tsx useAdminIntent` → `UsersPanel useRingLanding` l.1575 `closedNow = !!open && open !== ring.pid` → closed silently in `useOpenWorkJudged` | **has it** — asked in `openNotice`; card under the line inside the bell's list, grey line his callsign (round four 03) |
| U13 | The same line about **the man whose row is open** | `useRingLanding` leaves that row open (the comment l.1498–1508) | **must not, because** nothing is lost: his row stays open and is ringed |
| U14 | The same line with **"Add a person"** or **Give access** open and changed | the landing leaves both (l.1511 "Give access is left as it is"; round four "Not drawn": a ring does not close "Add a person") | **must not, because** nothing is lost |
| U15 | The lit bell's **access request** while Admin is shown | `openBellRequest` → `openAdminUsers({})` — no ring (`AdminPage.tsx` l.263 `setRing(null)`) | **must not, because** nothing is lost (round four "Not drawn"; G1-3 brief's Fable check, question 4) |
| U16 | "Edit on 142 →" (a short row) | `UsersPanel` l.1069 `editOnPress` → a pick | **has it already** (G1-2b row 3) — not G1-5's |
| U17 | The "Edit on 142 →" landing's own opening of his row (`openFor`), the Quals request's opening of the add form (`openAdd`) | `useOpenWorkJudged` — `openFor` only `if (… !next.row …)`; `openAdd` only where none is open | **must not, because** neither ever replaces an open form |

### 5.2 Admin → Squadrons — one `open` slot for the whole panel (part a)

`SquadronsPanel.tsx` l.183–206: `type Open = { kind: 'unit' | 'place'; id } | { kind: 'new' } | null`; one form open at
a time; `toggle` l.205, `close` l.206.

| # | Press | Where | After G1-5 |
|---|---|---|---|
| S1 | A squadron's row pressed while "+ New squadron" holds ≥2 boxes (number, place pick, its new place's name and zone, first admin) | `toggle('unit', id)` l.223 | **has it** — card under the row pressed, grey line "New squadron" (139 A's own example) |
| S2 | A squadron's row or a place's row pressed while **another** squadron's row (its place pick; with "+ New place…" its name and zone) or a place's row (name, time zone) holds ≥2 | `toggle` l.223, l.245 | **has it** — "149's place" / "Place: Home base" (reading R7 — these names were never shown to him) |
| S3 | **"+ New squadron"** pressed while a squadron's or a place's row holds ≥2 | `#sqNew` l.236 → `setOpen({ kind: 'new' })` | **has it** — card under "+ New squadron" (reading R6) |
| S4 | "+ New squadron" while "+ New squadron" is open | the button is not drawn while it is open (`!making`, l.235) | **must not, because** it cannot be pressed |
| S5 | The open row's own head pressed again | `toggle` → `null` | **must not (today kept)** — as U8; **for him**; a pin |
| S6 | Cancel; Save; the made squadron's `onMade` | l.96, l.143, l.177; l.233 | **must not, because** Cancel never asks; Save and `onMade` follow a write |
| S7 | **Escape** on a squadron's or a place's row | `useEscRow(rowKey, …, close)` l.207–213 ("+ New squadron" has none, l.208) | **MISSING — row E**, as U11 |
| S8 | A greyed squadron row (not his to change) | `disabled={!may}` l.223 | **must not, because** it cannot be pressed |

### 5.3 Round four's rows (part b) — the same-squadron presses with `asks: 'undrawn'` at HEAD

| Row | Press | Where (HEAD) | After G1-5 |
|---|---|---|---|
| 5 | an **input line** (opens Inputs) | `topstate.ts` l.296 `openInputOnPage(n.iid, …, { door: 'line', ...o, asks: 'undrawn' })` | **has it** — mark off; picture 01 (both sizes) |
| 5 | a **Leave War line** | l.290–291 `openWarAt(…, { asks: 'undrawn' })` | **has it** — mark off, `{ door: 'line', ...o }`; picture 02 |
| 5 | **his SANS reminder** | l.276 `setPage('inputs', { door: 'line', ...o, asks: 'undrawn' }, …)` | **has it** — mark off; not drawn (could not be staged), card 156 part 3: "would ask the same way" (reading R2) |
| 5 | a **posting** or **Plan line** of his own squadron | l.259, l.269 `openAdminUsers({ person }, …, { asks: 'undrawn' })` | **has it** — mark off, `{ door: 'line', ...o }`: from another page the page door asks for that page's forms (Help's report, the settings windows); from Admin it changes no page and row 6 asks (reading R1) |
| 5 | the bell's **OIL tap** | l.100 `openInputOnPage(oilHit.iid, …, { door: 'bell', asks: 'undrawn' })` | **has it** — mark off, carrying `carried`; the card hangs from the bell, as card 154's 04 (reading R1) |
| 5 | the lit bell's **access request** | l.64 `openBellRequest(then => openAdminUsers({}, then, { asks: 'undrawn' }), …)` | **has it** — mark off, carrying the entry's answer (needs `openBellRequest` to hand its `o` on — §6.3); from Admin it asks nothing (U15) |
| 6 | a bell line about another man over his open changed row on Users | — | **has it** — U12 |
| 8 | the welcome card's **"Check my quals"** | `WelcomeBack.tsx` l.117 `seen(() => { focusQualsRow(id); setPage('quals', { asks: 'undrawn' }) })` | **has it** — mark off; the mark of his quals seen and the focus moved onto the door's `then` (§6.4); picture 04 |
| 9 | the Calendar's leave-period buttons | `HolidaysPanel.tsx` | **not G1-5's** — G1-6c (D3446, picture 05) |
| 10 | Quals' **"+ Add person"** | `QualsPage.tsx` l.1237 `openAdminUsers({ newPerson: true }, undefined, { asks: 'undrawn' })` | **the mark goes** (§6.5) — the door then asks by itself; on Quals no counted form can ever hold two boxes, so in practice it never asks (round four "Not drawn"). Must not ask today, because nothing of two boxes can be open there |
| 22 | the **OIL list's card** | `OilDayList.tsx` l.158 `{ door: 'card', ...o, asks: 'undrawn' }` | **MISSING, kept marked** — no round drew it and no answer names it (searched: round one to four READMEs and pages, the placements round, D3349, D3613, D3413, D3436, D3442, D3446 rows; card 156 does not list it). File untouched; **for him** (§11, item 1) |

---

## 6. How it works

### 6.1 The in-place swaps (U1–U3, U5, S1–S3) — one shape, on the existing ask

At the press, before anything changes: **which open form would this press replace?** If one, ask about it alone:

```ts
const asked = askDiscardAt({}, [<the open form's row id>])   // state/guard.ts — the rows named
if (asked) { void asked.go.then(go => { if (go) <the press, run again from the latest render, not asking> }); return }
<the press as today>
```

- **Users, a row (U1–U3):** in `toggle` (l.2721), after the "same row, same place → close" line, when a row is open
  (`editing`) — ask about `['userrow', 'archrow']` (only the open one counts; a short row never reaches two). The card
  hangs from the row pressed (the control pressed last — its `.acc-tap`), as picture 03. **Discard → the press runs again
  through the latest render's `toggle`** (a ref written after each commit — the pattern of `FloatWindow.tsx` `closeRef`
  l.206–207), with a flag that it was answered, so it does not ask again and every value it sets (`seen`, `openAt`,
  `archOver`, `slideFor`) is read from the page as it now stands — never the closure of the press (the card may have
  stood a while).
- **Users, Give access (U5):** in `openGive` (l.2780), when `work.give` is open for **another** request — ask about
  `['giveaccess']`; Discard → `openWork('give', …)` for the request pressed, from the latest render (the judge drops it
  at once if that request has gone meanwhile, as today).
- **Squadrons (S1–S3):** in `toggle` (l.205) where the press opens something else (not the same row), and on "+ New
  squadron" (l.236) — ask about the open form's row: `'unit'` → `'sqnmove'`, `'place'` → `'placeedit'`, `'new'` →
  `'newsqn'`. Discard → `setOpen(cur => <still the form asked about> ? next : cur)` (a functional write: if the open form
  changed meanwhile, nothing).
- **Nothing else:** no door, no `closeOpen`, no page; Keep editing changes nothing (the card's own Keep editing puts the
  caret back and shows Users or Squadrons again where another section shows). Discard writes nothing: the open form's
  typing is dropped exactly as the press drops it today — no "changed while it was open" note (the replace is his own
  act).
- **The card stands; nothing else moves.** A press off the card is Keep editing (AskCard, D3225) — so a second row pressed
  while it stands opens nothing. If the open form goes by another road (another admin's change, his midnight move), the
  card is dropped as stale (`ui/discard.ts discardStale`) — nothing opens.
- **Rewrite the stale comments in the same change (D201):** `UsersPanel.tsx` l.2421–2425 ("Today it replaces what the slot
  holds without a word — refusing … is his question, not built (C)") and l.2718–2720 ("…as opening another man's row
  replaces an open one — D2821"), citing his D3413 139 A; `SquadronsPanel.tsx` l.8–9 ("one at a time, as a person's row
  does on Users") gains the ask.

### 6.2 Row 6 — the bell's ring over an open, changed row (U12), in `openNotice`

As the G1-3 brief designed it and its Fable check's F9 placed it: **asked after** the "opens nothing" tests
(`topstate.ts` l.211, l.216) and the "no row" tests (l.255–256 for a posting line; l.267 `if (!page)` for a Plan line),
**only where `enterForLine` answered `'here'` and Admin is the page shown** (`CURPAGE === 'admin'`, imported from
`state/view`), and **before anything is marked read or the list closed**:

- the rows lost: of `userrow` and `archrow`, the one whose count is open and whose record is **not** the line's man
  (`formCount(id)?.record?.id !== <pid>` — `ui/guard.ts formCount` l.520, read-only import; the posting line's man
  `po.who`, the Plan line's `String(what[0].who)`);
- `askDiscardAt(o, lost)` — `o` carries the line (`line: n.id`) and any answer already given (`discard`); the card hangs
  from the line pressed, inside the bell's list (round four 03);
- Discard → `again([...(carried ?? []), ...asked.named])` — `openNotice`'s own run-again (l.204), which re-checks the line
  is still his (`stillHis`); the ring then closes the row silently, as today; the line is read and the list closed on the
  page door's `then`;
- Keep editing → nothing marked, the line unread; the bell's list closed (D3442 reading 2 — the card's own Keep editing);
  the row as typed; if Squadrons was showing, Users shown again (reading 1).
- One small helper in `topstate.ts`, called in both branches just before `openAdminUsers`. **Not** in `adminopen.ts`
  (reading R5's alternative, §13 item 2).

### 6.3 Row 5 — the marks off, and the answer always carried

Taking a mark off is not enough: each of these presses can run **after** the other squadron's entry asked and he
answered Discard (G1-2b) — with the mark gone, its own page change must carry that answer, or a form the entry already
named (Help's "Report a problem", which no door closes) is asked about a second time. So each literal becomes:

- input line (l.296): `{ door: 'line', ...o }`; Leave War line (l.291): `{ door: 'line', ...o }`; SANS reminder (l.276):
  `{ door: 'line', ...o }`; posting and Plan lines (l.259, l.269): `{ door: 'line', ...o }`;
- the bell's OIL tap (l.100): `{ door: 'bell', ...(carried ? { discard: [...carried] } : {}) }` (the re-run is
  `bellTap(from, c)`, l.97, so `carried` is the answer);
- the access request (l.64): **`state/belltap.ts openBellRequest` hands its `o` to `open`** — `open(then, o)`, l.124 —
  because its run-again (l.119) re-calls the same `open` closure, which never sees the new `carried`; then in `topstate`
  `openBellRequest((then, o) => openAdminUsers({}, then, { door: 'bell', ...o }), …)`. A one-line signature change in
  `belltap.ts` (§8 — G1-2b's file, finished; nobody else holds it).
- Rewrite the comments that say "not drawn yet" (`topstate.ts` l.62–63, l.257–258) citing his D3446 (card 156 part 1).
- The bell's list: every line's ask hangs inside `.bell-list` already (G1-2b); the lit bell's taps hang from the bell.

### 6.4 Row 8 — "Check my quals"

Today `seen()` writes first (`markBackSeen`, a saved change — `state/accounts.ts` l.1214–1219) and only then changes page.
With the ask, Keep editing must write nothing. The KR-4 rule (`state/store.ts` l.246–251: "what it sets on the way, it
hands to the door as `then`"): the press becomes

```ts
onClick={() => { setPage('quals', {}, () => seen(() => focusQualsRow(id))) }}
```

- two boxes typed (e.g. "Add a person" on Admin, Help's report) → the card under "Check my quals"; Keep editing → nothing
  written, the welcome card still showing; Discard → Quals, his row outlined (Quals' focus effect runs on every draw,
  `QualsPage.tsx` l.357–362), the welcome card gone;
- on Quals already, or one box → no card, as today.
- **One change of order, named (reading R4):** a mark the app refuses (`markBackSeen`'s warning — a session about to
  end) now shows its warning on Quals rather than on the page he was on.

### 6.5 Row 10 — Quals' "+ Add person"

`openAdminUsers({ newPerson: true })` — the mark simply goes. The door then asks by itself if Quals ever holds a counted
form of two boxes; today none can (its new qualification is one box, `boxes: 1`; Edit saves each change as made; the two
settings windows a page change closes open only from Inputs and Logic — `InputsPage.tsx` l.691, `LogicPage.tsx` l.378,
`SansCal.tsx` l.319 — and close at the change into Quals). Why not keep it: the mark means "will ask once drawn", and
there is nothing to draw; with the mark gone a new form on Quals would be asked about without anyone remembering this
line (fail-safe, the G1-3b Revision 3's rule).

### 6.6 The roll-call (`src/ui/msq-guard-rollcall.test.ts`) — shared with G1-6c

**Change only your own rows' lines; append your new block at the file's end.** At HEAD:

- R5 census l.721 (WelcomeBack: `kind: 'last'` → `'then'`, its `at` the new call) and l.729 (the SANS reminder: `at`
  without the mark); the census count (17 calls) is unchanged.
- R11 `PAGE_ROLL` l.1098 (row 8 → `now: 'asks'`) and l.1102 (row 5's SANS reminder → `'asks'`).
- R11 `HELPER_ROLL` l.1122–1127 (row 5's six topstate calls → `now: 'nothing'`, each `why` naming D3446 card 156 part 1
  and that it carries the press's answer) and l.1129 (row 10 → `'nothing'`, why: "the door asks by itself; nothing of two
  boxes can be open on Quals"); row 22 (l.1128) stays `'mark'`.
- The expected sets: the undrawn rows (HEAD l.1288 `['5','6','8','9','10','22']`) — **remove 5, 6, 8 and 10 only**; G1-6c
  has already removed 9 in its working copy, so **this one line will conflict at the join** — name it in your report; the
  joined value is `['22']`. The rows that ask (l.1291) gain `'5'` and `'8'`.
- The scan's own check l.1304–1305 plants "a mark lost" by stripping **Quals'** mark — re-point it to **`OilDayList.tsx`**
  (row 22, still marked).
- The R11 header comment (l.1076–1078) and the `GuardOpts.asks` comment in `state/guard.ts` l.24–32 list the undrawn
  presses: rewrite the test file's; **`state/guard.ts` is off limits — name its stale comment in your report** for the
  coordinator.
- **New block R12 — "G1-5: every opener of a form in another's place on Users and Squadrons says what it loses"** (the
  plan §16.2's weaker guard): it reads `UsersPanel.tsx`'s calls of `openWork(` and `SquadronsPanel.tsx`'s calls of
  `setOpen(` (and the two Escape listeners), each listed once with **asks** (the ask before the write, checked by source
  order in the function's body, as R5 checks `openNotice`) or **must not, because …**; a planted new opener fails; the
  row-6 helper sits before both `openAdminUsers` calls in `openNotice` and after their "no row" returns; Escape's two
  lines (`useEscRow` l.2789 and SquadronsPanel l.210, `escCloses(…shutAdd…)` l.2543) listed **MISSING — row E**.

---

## 7. Readings — each the agent's, never his rule (name each in your report; never write one into a code comment as his)

- **R1** — A posting or Plan line, the access request and the bell's OIL tap pressed **from another page** ask as "a bell
  line of his own squadron that opens another page" (card 156 part 1, pictures 01–02) and the lit bell (card 154's 04);
  round four's "Not drawn" looked only from Admin. No new drawing.
- **R2** — His SANS reminder asks like the other lines (card 156 part 3: "would ask the same way"; never drawn — it could
  not be staged).
- **R3** — The same man's row pressed in his other place (U3) loses what he typed, so it asks, named by his callsign
  (139 A names "another person's row").
- **R4** — Row 8's mark moves onto the door's `then`; a refused mark now warns on Quals (§6.4).
- **R5** — Row 6's ask sits in `openNotice` (the G1-3 brief and its F9), not in `openAdminUsers`, so the landing driven
  directly in older tests is unchanged and the line's own run-again re-checks the line.
- **R6** — "+ New squadron" pressed over an open squadron's or place's row asks (139 A named only the other direction;
  the page l.188's "another row opened on … Squadrons" read as covering it).
- **R7** — The card's names on Squadrons and Give access ("New squadron", "149's place", "Place: Home base", "Give access:
  Maverick") are the names table's, Fable-reviewed (D2441), **never shown to him in a picture** — they reach his look with
  the walk's pictures.
- **R8** — The open row's own head pressed again, and a heading folded over it (U8, U9, S5), keep today's quiet close
  until he answers (§11 item 2).
- **R9** — Row 10's mark goes although nothing is drawn: nothing on Quals can ask.

## 8. Files — owned, and off limits

**Owned:** `ui/UsersPanel.tsx` (the swaps; the comments named); `ui/SquadronsPanel.tsx`; `ui/topstate.ts` (the literals,
the row-6 helper, its comments); `state/belltap.ts` (only `openBellRequest`'s `open(then, o)` — one line and its comment);
`ui/WelcomeBack.tsx` (l.116–117); `ui/QualsPage.tsx` (l.1237's literal only); `ui/msq-guard-rollcall.test.ts` (your rows
only, §6.6); the re-pointed tests (§9.3); your new test files; `e2e/msq-guard-discard-rows.spec.ts` (new) and **one
alternative added** to the `raptor` project's list in `playwright.config.ts` (l.72: `msq-guard-discard-rows`) — the
existing `e2e/msq-guard-discard.spec.ts` is being changed by G1-6c, so G1-5's cases go in their own file;
`docs/file-map.md` (one line per new file); the report.

**Off limits — stop and report if one seems to need a change:** `ui/guard.ts`, `state/guard.ts`, `ui/discard.ts`,
`ui/AskCard.tsx`, `ui/DiscardCard.tsx`, `ui/discard-names.ts` (G1-6a holds a grant there), `ui/scheduler/27-ask-card.css`
and every card stylesheet, `ui/FloatWindow.tsx`, every Leave War file (`leavewar/**` — `openWarAt` already hands on what
its caller passes), every Tracker file, `src/engine/`, `undo/timeline.ts`, `state/store.ts`, `ui/adminopen.ts`,
`ui/OilDayList.tsx` (row 22 stays), and G1-6c's files: `ui/InputWindow.tsx`, `ui/HolidaysPanel.tsx`,
`ui/EveryWeekday.tsx`, `ui/DaysWindow.tsx`, `ui/InputsPage.tsx`, `ui/AdminPage.tsx`, `e2e/msq-guard-discard.spec.ts`.
**`ui/AdminPage.tsx` is not needed:** Keep editing's "show Users again" is the card's own (`DiscardCard.tsx` l.108–110),
the ring's intent is read as it is, and no swap passes through it.

---

## 9. Tests first — each new test seen failing on the old code

Two new unit files (suggested names): **`src/ui/msq-guard-discard-rows.test.tsx`** (Users, Squadrons, row 6) and
**`src/ui/msq-guard-discard-samesqn.test.tsx`** (rows 5, 8, 10). Each calls `withThird()` (R9 of the roll-call). Every
"Discard" and "Keep editing" case also checks **nothing was written** (the man's account and person record, the request,
the unit and place rows, the change stream — as G1-4's part (e) checks).

### 9.1 New — must fail on the old code (old code: the swap happens with no card, or the press is quiet)

Users (U1–U3, U5):
1. Saber on 142's Users: Ace's row, sign-in "ace" and role Admin (two boxes); Anvil's row pressed → the card, grey line
   "Ace", standing (`discardStanding()`), hanging from Anvil's `.acc-tap`; Ace's row still open and as typed; Anvil's not
   open.
2. Keep editing → Ace's row as typed, the caret back in its last box, Anvil's closed, nothing written.
3. Discard → Anvil's row open (fresh); Ace's typing gone and nothing stored on his account; no "changed while it was open"
   note.
4. The archived row (callsign and post-in date) → another row: the card names the archived man; both answers.
5. A Plan holder standing on People and under his home's heading: his row open and changed, his other copy pressed → the
   card names him; Discard → the other copy open, typing gone (R3).
6. Two waiting requests; Give access on the first, two boxes (role and post-in) → the other's "Give access" → card "Give
   access: <cs>"; Keep editing → the first as typed, the second's buttons still there; Discard → the second open; neither
   request answered.
7. Discard re-runs from the latest render: the page re-drawn while the card stood (another admin's unrelated change,
   then `notify()`) → Discard opens the row pressed, judged afresh (no stale copy).
8. The open row closed under the card by another road (another admin changes Ace's role) → the card dropped; nothing
   opens.

Squadrons (S1–S3):
9. "+ New squadron": 249 typed and a first admin picked → 149's row pressed → card "New squadron" under 149's row; Keep
   editing → the form as typed; Discard → 149's row open, no squadron made.
10. 149's row: "+ New place…" with a name (place pick + name = two) → a place's row → card "149's place"; Discard → the
    place's row open, nothing moved.
11. A place's row, name and time zone changed → "+ New squadron" → card "Place: <name>" under "+ New squadron"; Discard →
    the new-squadron form, the place unchanged in the store.

Row 6 (U12):
12. Ace's row open, two boxes; the Plan line about Kestrel (same squadron) tapped from the bell's list → the card inside
    `.bell-list`, grey line "Ace"; the line still unread; no ring.
13. Keep editing → the bell's list closed, the line unread, Ace's row as typed, Kestrel not ringed.
14. Discard → Kestrel's row ringed, Ace's closed with no note, the line read, the list closed — **one card in all**.
15. The same with a posting line.
16. Squadrons showing, Ace's row open and changed out of sight, the line tapped → the card; Keep editing → Users shown
    again, the caret in Ace's box (D3442 reading 1).

Rows 5, 8 (marks off):
17. "Add a person" two boxes on Users; an **input line** of 142 tapped → the card under the line, "Add a person"; Keep
    editing → still Admin, the line unread, the list closed; Discard → Inputs, the input's window open, the line read.
    (Re-points the pin at `msq-guard-discard-bell.test.tsx` l.516 — "card 156 waits" — by his D3446.)
18. The same for a **Leave War line** (→ the Leave War), **his SANS reminder** (a planted reminder → the SANS calendar),
    the **bell's OIL tap** (the card from the bell → Inputs and the OIL question after Discard only).
19. Help's "Report a problem" typed (two boxes) on Help; a **posting line** of 142 tapped → the card "Report a problem";
    Discard → Admin, his row ringed. The **access request** from Help → the card from the bell; Keep editing → no toast,
    the request still unseen, the bell still lit; Discard → Admin, the "N waiting for access to 142" toast.
20. **One card only, after the entry's Discard** — Hunter on 149, Help typed, a 142 line of each kind tapped (input, Leave
    War, posting, Plan; the OIL tap; the access request): G1-2b's card naming "Report a problem" → Discard → 142 entered,
    the page changed, **no second card**. (Today the mark hides a second card; with the mark gone the carried answer must
    — the access request fails here until `openBellRequest` hands `o` on.)
21. Row 8: the welcome card showing (Restore sets his `back` mark), "Add a person" two boxes, "Check my quals" → the card
    under the button, "Add a person"; Keep editing → still Admin, **`back` still set**, the welcome card still shown,
    nothing in the change stream; Discard → Quals, his row outlined, `back` cleared.
22. The roll-call (§6.6): the re-pointed R5 and R11 lines, the new sets, and R12 — each run on the old code and seen red.

### 9.2 Pins — pass on the old code too; list them apart in the report

One box at each press (U1, U5, S1–S3, row 6, rows 5 and 8) → no card, opens as today; nothing typed → no card; the short
row's one pick → another row opens quietly (U4); a row pressed with Give access or "Add a person" open → both kept (U6);
the open row's own head pressed again, a heading folded over it, the same Squadrons row pressed again → closes quietly
(U8, U9, S5 — today's, for him); Cancel and Save on each form → no card; the line about the man whose row is open → his
row stays open, ringed (U13); "Add a person" or Give access open and changed, a line about another man → kept, no card
(U14); the access request from Admin with "Add a person" typed → no card, the toast (U15); "Check my quals" on Quals → no
card, `back` cleared; Quals' "+ Add person" → Admin, the add form open, no card (row 10, and its source carries no mark);
the OIL list's card keeps its mark (pagedoor's F3 pin stays).

### 9.3 Re-pointed, never weakened, each naming its ruling

- `msq-guard-discard-bell.test.tsx` l.516 (the card now asks — D3446).
- `msq-guard-rollcall.test.ts` — §6.6's lines.
- **The D2821 pins stay one-box pins, words only re-pointed:** `msq-s2-rejudge8.test.tsx` §48 (l.527–554: one change to
  Give access's role; one box in a row), `msq-s2-u2-row.test.tsx` l.332 (one box), `msq-s2-rejudge4.test.tsx` §22 (the
  landing driven directly, a short row's one pick). Each still passes; its comment gains "(one box — his D3413 139 A asks
  at two)". If any of them changes two boxes, stop and report rather than edit it.
- **Before building, find every other test whose premise changes:** the bell's (`src/ui/*bell*`, `src/tracker/msq-bell*`,
  `src/state/belltap*`, the posting-line and Plan-line tests — `grep -rln "openNotice\|bellTap\|openBellRequest" src
  --include=*.test.*`), the welcome card's (`welcomeback`, `onedoor`), Quals' "+ Add person" (`accounts-newperson`,
  `quals`), the Users and Squadrons tests (`msq-s2-*`, `accounts*`, `users*`, `squadrons*`), and G1-2b's
  `msq-guard-discard-bell.test.tsx` "exactly one card" cases — the regression net for §6.3. Run them before and after;
  re-point only with the ruling named.

### 9.4 Browser cases — `e2e/msq-guard-discard-rows.spec.ts`

At **his iPhone, 402 × 874, with touch** (`test.use({ viewport, hasTouch: true })`, `locator.tap()`) and **a desktop,
1536 × 864**, Chromium (the image ships no WebKit — `playwright.config.ts` l.65–67). Each case: the card wholly on screen,
hung about 9px from the control pressed (measured unrounded, as G1-4's); **the point at the middle of Keep editing is Keep
editing** and the point at the middle of Discard is Discard (`document.elementFromPoint` — the existing spec's `atMiddle`,
l.33–38); then the answer pressed by finger or pointer and its result read.
1. U1 at both sizes: Ace's row (sign-in and role) → Anvil's row — card under Anvil's row, "Ace"; Keep editing → Ace's row
   as typed, its box focused; again, Discard → Anvil's open.
2. S1 on a desktop: "+ New squadron" (number and first admin) → 149's row — card "New squadron"; Discard → 149's row.
3. Row 6 on a desktop (round four 03) and on his iPhone: the Plan line over Ace's open row — card inside the open bell's
   list; Keep editing closes the list.
4. Row 5 at both sizes (round four 01): an input line with "Add a person" typed.
5. Row 8 on a desktop (round four 04): "Check my quals" — the card stands on top over the Admin panels.
If the card stands under anything (the pinned top row on Users, the welcome card's own layer), **stop and report** — the
card's stylesheet is off limits.

---

## 10. Checks, and the lock

From `D:/raptor-work/325/g15/raptor-port`:
- Your test files and the families of §9.3 by path filters (`npx vitest run src/ui/msq-guard- src/ui/msq-s2- …`) — no
  lock needed for unit runs; `src/state/perms-scan.test.ts` with them (it once flagged a role compare in `UsersPanel.tsx`).
- **Take the checks lock before `npm run build` and before the browser file:** `node scripts/gatelock.mjs take
  "claude/msq-s1-guard-g15-325 — G1-5 build"` (and "— G1-5 browser"); held by another chat → wait, never start beside it;
  release the moment the run ends, pass or fail. Check the port is free before the browser run (`E2E_PORT=<free port>
  npx playwright test e2e/msq-guard-discard-rows.spec.ts --project=raptor`) — a reused port tests another chat's bundle.
- `npm run build` is the type check (`tsc --noEmit` is hollow here); `npm run lint:changed` (no new finding);
  `node scripts/readings.mjs` on the touched files (none of G1-5's open); `npm run docsize`.
- Not asked: the full unit suite, the whole browser run, the Tracker smoke — GitHub's run is the full check at the join.

## 11. For him — what this step leaves to put to him (the coordinator's, after the build)

1. **Row 22 — the OIL list's card** (a card of the OIL list, opened over a page with a form of two boxes, opens Inputs):
   no round drew it; it stays quiet with its mark. A card to draw: the card under the OIL list's card.
2. **The open row's own head pressed again, a group heading folded over the open row, and the same Squadrons row pressed
   again** (U8, U9, S5) close a changed form with no question today. Ask first, as his ✕ does (140 A), or stay quiet, as
   his Cancel does? (D2654 E9h made the fold "as its Cancel does", before D3349.) Pinned as today until he answers.
3. **Row E — Escape on Users' rows, "Add a person" and Squadrons' rows** — his rule asks (140 A); where the card stands
   (these forms have no ✕) needs a picture first (§13 item 1).
4. **The new names on the card** — "New squadron", "149's place", "Place: Home base", "Give access: Maverick" (R7) — shown
   with the walk's pictures at his look.

## 12. Size

About **6–7 h**, one builder, in three parts, each committed: **part 1** — the in-place swaps on Users and Squadrons, their
tests, R12 (~2.5–3 h); **part 2** — row 6, the row-5 marks off with the answers carried (`belltap.ts`'s one line), rows 8
and 10, the R5/R11 re-points and §9.3's re-points (~2.5 h); **part 3** — the browser file under the lock, the report
(~1–1.5 h). The plan's 2.5 h was for Users and Squadrons alone; rows 5, 6, 8 and 10 came with his D3446. Row E, if added
after its drawing: about 1–1.5 h more (G1-5b).

## 13. Open for the check (Fable, answer each)

1. **Row E** (Escape on Users' rows and "Add a person", Squadrons' rows) — G1-6's Revision 2 item 2 moved it here ("the
   coordinator adds it to G1-5's brief"); the coordinator's list for this brief does not name it. His rule asks (140 A);
   no picture shows where the card stands for a form with no ✕ that is not a window (D3436's 152 A ruled "a window with
   no ✕ … at its top right corner"; a row inside the Users list is not a window, and `AskCard.tsx` l.258–261's no-control
   place is the screen's corner when the card has no frame). Recommended: drawn first (the card under the open row's own
   head, or at the form's top right), then G1-5b. Or should G1-5 build it now on a stated placement? Note the trap if
   built: ask at the way out (the Escape listener), **never inside `shutAdd` or `closeRow`** — both are the doors' quiet
   closers too (the G1-6 check's F3).
2. **Row 6's place:** `openNotice` (as designed, F9) or `openAdminUsers` (which would also cover any future ring caller)?
   Is `where === 'here' && CURPAGE === 'admin'` the exact condition — can a line of another squadron reach
   `openAdminUsers` with an open row still counted (the entry's closing not yet drawn), and does `o.discard` then cover it?
3. **`openBellRequest(open(then, o))`** — the one change outside `ui/`; is there another road where a run-again reuses a
   closure that never sees `carried` (the OIL list's card? `openInputOnPage`'s `still`)?
4. **Row 8's order** (R4): is moving `markBackSeen` onto the door's `then` safe — does Quals' focus effect or the
   welcome card misbehave for the one draw between the page change and the mark?
5. **The re-run after Discard** from the latest render (a ref) — enough against a stale press? Is a flag "answered" the
   right way, or should the swap carry the named rows like a door's `discard`?
6. **A held row out of sight:** Ace's row open and changed, a search typed that hides it, Anvil's row pressed → the card
   names "Ace", whom he cannot see; Keep editing can bring Users back but not a row the search hides. Acceptable, or a
   case for him?
7. **Squadrons drawn?** Only Users' swap was drawn (round two 03); card 139 named Give access and Squadrons in words. Enough
   to build (R6, R7), or a picture first?
8. **The marks off from another page** (R1): the posting and Plan lines, the access request and the OIL tap pressed from a
   page other than Admin now ask for that page's forms. Covered by card 156 part 1 and card 154's 04, or a question?
9. **The shared roll-call line** (the undrawn set) will conflict with G1-6c's at the join — is there a way to write it so
   both steps' changes merge cleanly (for instance each step asserting only its own rows are out)?
10. **Anything missing from §5** — a press that opens one form in another's place on Users or Squadrons not listed
    (the jumps, the search, the Filter, Refuse, the archived row's Restore and Delete, a row pressed while the card
    stands).

## 14. Report

`raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-5-report.md`, in the shape of the G1-4 report: Status; What
it does now, in plain words; Changes; Checks with real counts; failing-first evidence per test file (red counts on the old
code, pins apart); each roll-call row and what holds it; saved data — what this build could write and the test proving
it does not; open items (the join's conflicting lines named; `state/guard.ts`'s stale comment; §11's list); readings
(§7, each as the agent's). Committed with part 3. Final reply to the coordinator: the commit ids, the counts, every
reading, anything you stopped on.


---

## Revision 1 — the Fable check folded in, and two reader findings added (chat 325, 9 Dec 26) — this section wins over everything above

The check: `2026-12-08-msq-guard-g1-5-brief-fable-check.md` beside this brief (in the project, `raptor-port/docs/superpowers/briefs/`). **Apply its part 1's line corrections, F1–F12 and its §13 answers exactly as it words them**; where this Revision says otherwise, this Revision wins.

1. **Where and from what.** Your own copy `D:/raptor-work/325/g15`, branch `claude/msq-s1-guard-g15-325`, cut from the guard branch **after G1-6c's report commit** (the coordinator cuts it and names the commit in your task line) — so the roll-call's still-quiet set is no clash: G1-6c has already taken row 9 out; you take 5, 6, 8, 10 out; the value you leave is `['22']`. Another builder (G1-6a) works at the same time in `D:/raptor-work/325/g16a` on the Leave War: never touch its files or folder. Packages: junction `raptor-port/node_modules` to the main folder's (PowerShell `New-Item -ItemType Junction -Path D:\raptor-work\325\g15\raptor-port\node_modules -Target C:\Users\User\projects\Raptor\raptor-port\node_modules`); never delete through it, never `npm ci`. Push nothing.
2. **Row E is NOT built in G1-5** (the check's part 4, the coordinator's call): Escape on an open Users row, "Add a person", Give access and Squadrons' rows still closes them quietly; it is drawn for him first and built after as G1-5b. **Pin today's behaviour** (Escape closes quietly) with a test titled as a pin "until his answer (G1-5b)", and leave U8/S5 as MISSING-for-him per F5. Do not write a placement for it.
3. **Part (d), added — his D3442 reading 10 and D3446 (card 158): no second note after Discard at an Undo or Redo.** Two blind code readers found it and the coordinator reproduced it (a test fails on `cba894330`: after Discard at the top bar's Undo over an Input window whose input the Undo removes, the note "That input was removed while its window was open, so the window has closed" is still said beside "Undid: …"). Cause: `ui/topstate.ts` (about l.377–378) calls `undoPress('undo', runUndo)` and `undoPress('redo', runRedo)` with no closer, so `state/undo-wire.ts`'s rerun never closes the forms in `after`. Fix, red first: import `closeNamedForm` from `./guard` (mind F2's trap — if importing `ui/guard.ts` into `topstate.ts` installs the guard in tests that load the bell without it, hand the closer through the same small seam F2 prescribes instead) and pass it as the third argument on both lines; replace the comment at about l.367–369 with one line citing D3442 reading 10 and D3446; turn the `it.todo` in `src/ui/msq-guard-discard-undo-inplace.test.tsx` (about l.95) into a real test through `#undoBtn`, add its Redo twin, and the same "no '…row changed while it was open…' note after Discard" assertion for a Users row, Give access, a squadron's row and a place's row in `msq-guard-discard-undo-users.test.tsx`; run `msq-guard-discard-undo-war.test.tsx` — the Leave War's picked-days panel must still never be handed the closer. `ui/topstate.ts` is already yours.
4. **Part (e), added — a test that checks nothing.** In `src/ui/msq-guard-doors.test.tsx`, `drawerPick` (about l.57–65) now presses Discard itself when a card stands, so `throughBy` (about l.100–116) asserts "no card" for the ☰ menu's list after the card is already gone — it passes either way; its comment "The ☰ menu's list asks nothing yet" is untrue since G1-2b. Fix: move the Discard press into a `drawerPickDiscard` for the other callers; in `throughBy` assert the card for both lists (`toBe(atRisk)`) BEFORE Discard, then press it; correct the comment. Show the tightened assertion failing once with the ☰ list's ask taken out (patch method), then restored.
5. **Two stale reading marks you own:** `ui/UsersPanel.tsx` (about l.512) and `ui/useraccess-model.ts` (about l.98) say `READING D3101`, but D3167 and D3168 answered both (3 Dec 26) — cite them as ruled (`ruled D3168`). `ui/useraccess-model.ts` is granted for that comment alone.
6. **Readings:** add R10–R14 of the check to §7, and name every one in your report. Never write a reading into a code comment as his rule — a reading in a comment carries `READING D<n>`.
7. **Size:** about 8–9 h with parts (d) and (e). Commit each part on its own (`Chat 325 / G1-5:`), the report `raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-5-report.md` with the last part. If your context is compacted mid-build, first write where you are to `D:/raptor-work/325/g1-5-state.md` and read it back after.
8. **Part (f), added — an older test G1-4 left red.** `src/state/edit-rights-readers.test.ts` now finds `isAdmin` three times in `ui/UsersPanel.tsx` where its list says one (G1-4 part (e) added the calls; G1-6c's builder found it failing on HEAD). Read each new call; if each is a reader the test's purpose allows, bring the list up to date with the reason named, or fix the call; your own UsersPanel changes may move the count again — settle it after your parts (a)–(e). Never loosen what the test guards.
9. **Another builder (G1-6d) works at the same time in `D:/raptor-work/chats/guard-323`** on `ui/guard.ts` (three new rows), `ui/discard-names.ts` (three names), `ui/InputsPage.tsx`, Admin → Data in `ui/AdminPage.tsx`, `ui/DaysWindow.tsx`, `state/pick.ts`, `src/ui/msq-kr-fullcheck.test.tsx`: never touch those files. If a roll-call entry for G1-6d's three new forms is needed, the coordinator will hand it to you.

---

## Revision 2 — his D3492 (9 Dec 26, "all as recommended" to round five) — wins over Revision 1 item 2 and everything above

Open D3492's full row (`grep -h '^| D3492 |' .claude/decisions-full/*.md` in your copy, once the coordinator's commit is in it — otherwise read it in `D:/raptor-work/chats/guard-323/.claude/decisions-full/people-accounts.md`) and round five's page and pictures (`raptor-port/docs/mock/2026-12-09-g1-round5/` in `D:/raptor-work/chats/guard-323`, read only). **G1-5b is now part of G1-5, as part (g), after parts (a)–(f):**
1. **Row E — card 159 A.** On an open Users row (whole or archived), "Add a person", a squadron's row and a place's row on Admin → Squadrons, Escape with two or more boxes changed asks "Discard what you typed?", the card at the open form's own top right corner, inside it (AskCard's no-control place with the form as the frame: right −8, top +48, as round five's drawing measured; D3436 152 A's place for a window with no ✕). One box: Escape closes quietly as today. Give access has no Escape today — leave it. Keep editing: nothing closes, the caret back in the box. Discard: the form closes as Escape did. This replaces Revision 1 item 2's "pin today": the pin becomes a red-first test. If placing the card at a row's corner needs a file off your list (the check said the card's placement code may), STOP and tell the coordinator which line — do not change it.
2. **Card 160 A.** The open row's own name pressed again (it folds the row) with two or more boxes changed asks first, the card under the name; one box folds quietly; a squadron's row on Admin → Squadrons pressed again the same. A section heading folded over the open row stays quiet (his reading under 160, E9h): pin that.
3. **Card 161 (a line he did not object to).** When the Users search box (or a Filter tick) hides the row he was typing in, Keep editing at any card naming that row clears the search and any Filter tick hiding it, so the row shows with the caret in its box (D3413 142 A, D3442 reading 1). Pressed as round five's picture 161 A shows.
Tests first for each, desktop and his iPhone in the browser file. Size: about +2–3 h.
