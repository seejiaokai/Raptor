# G1-5 — the builder's report (chat 325, 9 Dec 26)

Brief: `2026-12-08-msq-guard-g1-5-brief.md` (Revision 2 over Revision 1 over the draft) and its Fable check beside it.
Copy `D:/raptor-work/325/g15`, branch `claude/msq-s1-guard-g15-325`, cut from the guard branch at `0cf451e32` (after
G1-6c). Nothing pushed. Raw outputs: `D:/raptor-work/325/g15-out/`.

## Status

Built, parts (a)–(g), each committed on its own and seen failing first; the browser file green at both sizes. Not done
by this step: the walk, the code reads (Astra, a fresh blind Opus, a fresh Fable, the security read), GitHub's full run.

| Part | Commit | What |
|---|---|---|
| (a) | `dce54f8cb` | another row or form opened in a half-typed one's place on Users and Squadrons asks; roll-call R12 |
| (b) | `97989e6e0` | round four's rows 5, 6, 8, 10: the same-squadron presses ask, row 6 built, the answers carried |
| (d) | `0513e4018` | no second note after Discard at the top bar's Undo or Redo |
| (e) | `50cd3f222` | the doors test's ☰-list check asserted before Discard |
| — | `2ec7a7333` | two stale `READING D3101` marks cite his D3167, D3168 |
| (g) | `1fcaf5764` | round five (his D3492): Escape at the form's corner, a row's own name pressed again, Keep editing under a search |
| (f) | `9687e62e5` | the edit-rights readers' list counts G1-4's two `isAdmin` readers |
| report, browser file | (this commit) | `e2e/msq-guard-discard-rows.spec.ts`, `playwright.config.ts`, this report |

## What it does now, in plain words

- **Admin → Users.** With two or more boxes changed on a man's row (whole or archived), pressing another man's row puts
  up "Discard what you typed?" under the row pressed, the open man's callsign on the grey line. Keep editing — nothing
  opens, his typing kept, the keys back in his box. Discard — the pressed row opens, the first one's typing dropped, no
  "changed while it was open" note. The same for another request's "Give access" over a half-filled one. One box: opens
  quietly, as before.
- **Admin → Squadrons.** The same for another squadron's or place's row, or "+ New squadron", over the one open form.
- **If things change while the card stands** (another admin archives the man pressed, refuses the request pressed, the
  open row closes by another road): Discard opens nothing and the open form stays as typed, or the card is dropped.
- **The bell, his own squadron.** An input's line, a Leave War line, a posting or Plan line, his SANS reminder, the
  bell's OIL tap and its access request now ask when the page change would lose a form of two boxes (Help's "Report a
  problem" included). From Admin → Users already shown, a posting or Plan line about another man over his open changed
  row asks (row 6) — the card under the line, inside the bell's list. An answer already given at the other squadron's
  entry is carried, so he is never asked twice. The bell's list is closed before the OIL tap and the access request ask.
- **"Check my quals"** asks the same way; Keep editing leaves his welcome card and his "back" mark untouched.
- **Quals' "+ Add person"** carries no mark; nothing on Quals can hold two boxes, so it never asks in practice.
- **Undo and Redo.** After Discard, the form the step closes goes quietly — no second note beside "Undid: …".
- **Round five (his D3492).** Escape on a changed Users row, "Add a person", a squadron's or a place's row asks, the card
  at the form's own top right corner, inside it (8px in, 48px down — measured in the browser). The open row's own name
  pressed again asks, the card under the name (Users and Squadrons). Keep editing at any card naming a row his search or a
  Filter tick hides lets go of them, shows the row and puts the keys back in its box. One box: all close quietly.

## Changes

`src/ui/UsersPanel.tsx`, `src/ui/SquadronsPanel.tsx`, `src/ui/topstate.ts`, `src/state/belltap.ts` (one signature),
`src/ui/WelcomeBack.tsx`, `src/ui/QualsPage.tsx` (the literal and its comment), `src/ui/useraccess-model.ts` (one comment);
new tests `src/ui/msq-guard-discard-rows.test.tsx`, `src/ui/msq-guard-discard-samesqn.test.tsx`,
`e2e/msq-guard-discard-rows.spec.ts`; changed tests `msq-guard-rollcall`, `msq-guard-discard-bell`,
`msq-guard-discard-undo-inplace`, `msq-guard-discard-undo-users`, `msq-guard-doors`, `msq-guard-g`, `msq-guard-open`,
`msq-s2-d2826`, `msq-s2-rejudge5`, `state/edit-rights-readers`; `playwright.config.ts` (one alternative and its comment);
`docs/file-map.md`, `docs/data-schema.md` (the role row). No off-limits file changed.

## Checks, with real counts (each run watched)

| Check | Result |
|---|---|
| `msq-guard-discard-rows.test.tsx` | 30 pass |
| `msq-guard-discard-samesqn.test.tsx` | 33 pass |
| `msq-guard-rollcall.test.ts` | 69 pass |
| Undo files (`msq-guard-discard-undo*`, `-doors-undo`, `oilundo`, `msq-fix3`, `topbits`, `msq-bell`, `bellnotices`, `src/undo`) | 294 pass |
| Users and Squadrons families after (g) (`msq-guard-`, `msq-s2`, `accounts`, `useraccess`, `users`, `squadrons`, `state/accounts`, `perms-scan`, `edit-rights`, `msq-admin`, `msq-fix`) | 2904 pass, 5 red → 4 Escape pins re-pointed (281 pass), `edit-rights-readers` fixed in (f) (6 pass) |
| The bell families after (b) (`msq-guard-`, `msq-bell`, `bellnotices`, `topbits`, `msq-s3`, `welcomeback`, `onedoor`, `accounts`, `quals`, `msq-inputscal-own-calendar`, `state/belltap`, `state/msq-trk-cover`, `tracker/msq-bell`, `tracker/msq-trk`, `leavewar/postout`, `leavewar/sans-unfiled`, `leavewar/msq-posting`, `leavewar/ui/eventslist`, `msq-s2`, `perms-scan`) | 3401 pass; 2 timed out under that load (`msq-guard-drops`, `msq-guard-input-sqn`) — 140 pass run alone |
| `npm run build` (the type check), under the lock | built, exit 0 |
| Browser: `msq-guard-discard-rows.spec.ts` (13), `onedoor.spec.ts:35` (both sizes), `geometry.spec.ts:5889` — under the lock, port 4292 | 16 pass |
| `scripts/readings.mjs` on every touched source file | no unrecorded reading; the two open ones (D2730, D2961) are older and not G1-5's |
| `npm run docsize` (the Docs guard), last run before the last commit | exit 0, "every record accounted for" (its size line over, deferred by D29 as a source change) |
| The four G1-5 test files rerun after the comment rewording (`rows`, `samesqn`, `rollcall`, `doors`) | 257 pass |

## Failing first — per file (red on the code before the part; pins apart)

- **rows (part (a))**: 18 cases — 13 red ("the card stands: expected null"), 5 pins (one box, nothing typed, U6, U3's
  short row, a place's one box). **Part (g)** added 12 — 9 red before (g) (no card; the search not let go), 3 pins (one
  box at Escape, one box at the name, Discard keeps the search).
- **samesqn (part (b))**: 33 cases — 20 red on the old code (no card; the list not closed — F4), among them U15's first
  version, which then proved unreachable and was rewritten as a pin (below); the 7 "one card only" guards green on the old
  code (the mark hid a second card) and **red on the half-built code** (marks off, answers not carried —
  `g15-out/halfbuilt.cjs`): all 7; pins 7.
- **roll-call**: on the old code 5 red (R5's census, its planted check, R11 (a) and (a2), R12's row-6 order); R12's
  first version 2 of 4 red.
- **Undo (part (d))**: 4 red (the input's window at Undo and at Redo, Hex's row at Undo and at Redo — the second note
  said); the squadron row's no-note check passes either way (its row never said one).
- **doors (part (e))**: the tightened check failed with the ☰ list's ask taken out (its pick given the `'undrawn'` mark,
  `g15-out/drawer-patch.cjs`), then passed restored (125).
- **edit-rights-readers (part (f))**: red on the branch before (three `isAdmin` where one was listed), green after.

## The roll-call — what holds each row

- R12 (new, `msq-guard-rollcall.test.ts`): every `openWork(`, `closeRow(`, `shutAdd(`, `setOpen(`, `useEscRow(` and
  `escCloses(` call on Users and Squadrons is listed once with asks / must not; the judge's two in-draw openings listed;
  the ask stands before the write in `toggle`, `openGive`, `swapTo`, both `closeAsking`s and `escAdd`; row 6's ask in
  `openNotice` after the "no row" returns and before both `openAdminUsers` calls; `topstate.ts` imports nothing from
  `ui/guard.ts`. Planted openers fail. No MISSING entries are left in R12.
- R11: the undrawn rows are **22 alone** (the OIL list's card); rows that ask gained 5 and 8; the planted "mark lost"
  check now strips `OilDayList.tsx`.
- Behaviour: the two unit files, the browser file.

## Saved data — what this build could write, and the proof it does not

Keep editing and Discard at every new card write nothing: the rows file checks the man's account (name, role), the
place's name, the squadrons list and the waiting requests after each answer; samesqn checks Hex's account and that Bandit
was never added; row 8's Keep editing leaves `back` set (`markBackSeen` now runs on the door's `then`).

## Re-pointed tests, each naming its ruling (never weakened — the assertion kept, the answer added)

`msq-s2-rejudge5` (§ archived rows, D3413 139 A), `msq-guard-discard-bell` l.516 (D3446), `msq-guard-g`,
`msq-guard-open`, `msq-s2-d2826` ×2 (Escape over two boxes, D3492), `msq-guard-doors` (part (e)). The three D2821 one-box
pins of §9.3 still pass untouched.

## Open items

1. **Join**: `docs/file-map.md` (G1-6a and G1-6d append too) and `playwright.config.ts` l.72 (one long line G1-6a may
   also change) will clash. The roll-call's undrawn set does not (cut after G1-6c).
2. **Off-limits stale comments, for the coordinator**: `state/guard.ts` l.24–32 (`GuardOpts.asks` still lists the bell
   lines, the OIL tap, "Check my quals", Quals' "+ Add person" as undrawn — only the OIL list's card is now);
   `ui/adminopen.ts` l.16–18 (the brief names it; not read here).
3. **F4's other road, not tested**: by reading the code, the other squadron's road for the same two taps asks at the
   entry (`enterForLine`) before the list is closed, so its card can stand under the open bell's list.
4. **For him** (§11): row 22, the OIL list's card (still marked, not drawn); the new names on the card ("New squadron",
   "149's place", "Place: Home base", "Give access: …") at his look with the walk's pictures.
5. **F3's 5b — a Leave War line on the Leave War page over "Selected days"**: MISSING by his D3349; not pressed or pinned
   here (the Leave War is off limits; staging the picked days needs its files) — for the walk. **5c** (an input's line
   over a changed Input window on Inputs: the line read before he answers) — for the walk.
6. **A heading folded over the open row** (his E9h, standing after D3349): held only by R12's source entry — no row of two
   boxes stands under a heading in the demo (round five's README says the same), so no behavioural pin.
7. **Not tested by a real step**: Give access at an Undo removing its request (no admin's Undo removes a request), and
   a place's row at an Undo (only the squadron's row is checked for no second note).
8. **The readings in code comments**: the Docs guard refuses a `READING D34xx` tag in source whose row is not marked as
   a reading (D3413, D3446, D3492 are his rulings, not readings), so the comments that carried the builder's readings
   now say "named for his look in the G1-5 report as R<n>" — the readings live in this report's list below, not in a
   tag. If the coordinator wants them tagged, the rows' readings must be recorded first (`DECISIONS.md`, "A reading").

## Readings — each the agent's, never his rule

R1–R14 as the brief and its Fable check name them (R3 and R8 overtaken: R3 cannot arise — a Plan holder's row on another
squadron's page is a short row of one box, pinned; R8 by his D3492). New:
- **R15** — card 159 A's place is reached by a mark of no size inside the open form (8px in from its right, 39px down,
  44px wide), the card hanging 9px under it: the place `AskCard` gives a window with no ✕ (right −8, top +48, pointer 22px
  from the card's right), reached without the card's own file. Measured in the browser: within 1.5px at both sizes.
- **R16** — card 161's Keep editing lets go of the search, and of all the ticks where they still hide the row (the bell's
  own landing's rule, D3005, D3007), and brings Users back where another section shows; it runs just after the card's
  answer, not inside the press's handler (the search case is desk work, D820).
- **R17** — U15 (the lit bell's access request pressed on Admin → Users) is unreachable: Users on his screen marks every
  request seen at once and the bell goes out (D216, D227). Pinned as a press that asks nothing and keeps the form.
- **R18** — the top bar's Undo and Redo get the quiet closer through a seam `UsersPanel.tsx` installs as it loads (it
  loads with the app's shell), so `topstate.ts` never imports `ui/guard.ts` (F2).

## Stopped on

Nothing. No off-limits file needed a change.
