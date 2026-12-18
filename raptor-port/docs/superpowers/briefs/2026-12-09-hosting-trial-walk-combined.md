# The hosting trial's walk — the two scenario lists combined, and the walk sized (chat 327, 9 Dec 26)

Designed blind, each on an exported copy of b347c9171 with this branch's handoff block and the earlier readers'
reports taken out (D2443): **Astra** (gpt-6-astra, 36 scenarios — `…-walk-scenarios-astra.md`) and **a fresh Fable**
(Fable 5.2, 37 — `…-walk-scenarios-fable.md`); the brief: `…-walk-scenarios-brief.md`. Fable took about 6 minutes;
Astra about 25. Ids below: A = Astra's, F = Fable's.

Tier **FULL** (the plan §2: sign-in, saved data). This is a walk inside Microsoft's player, a kind of work no earlier
walk has done — sizing figures are estimates, not from the ledger.

## Claims of a defect — each to be written as a failing test before it is believed (bug-check order §4)
1. **A — new documents can be lost with no warning** (`src/state/docs.ts`): when the browser's document store fails to
   open, a later upload is shown from memory, never written, and no warning fires; it is gone after a reload. New data,
   so not excluded by D56. Whether the player causes that failure is W2's question. Astra's fix steps: its report.
2. **F — the refusal count misses early refusals and cannot be read from outside the frame** (`src/powerapps/refusals.ts`,
   `vite-plugin.ts`): refusals before the app's start are never counted; only the first of each kind writes a console
   line. Fable's fix steps: its report.
3. **F — the plan's forced Retry cannot fail on a desktop as written:** the Leave War downloads by itself about 2 s
   after the first idle moment, so "open the Leave War for the first time" after a push opens a page already loaded.
   A walk-method fault, not app code: force it with the Tracker (W13); A's S10 asks the same.

## Tonight — Saber, his PC, the built-in browser (he signs in once; the agent never types a password)
In this order. Each: what both lists asked, the source of its EXPECTED, RECORD where there is none.
- **W0 — can the tools reach the app inside the frame** (both lists' first step): the page's text, a click on a puck,
  the frame's console. If not: pictures and positions only; every measurement below becomes "not tested".
- **W1 — saving works at all** (A S01, F S12, plan §2's first check): no "Not kept" band; one edit kept after a reload
  of the player page and after leaving the page and coming back. A full close of the browser is his (W-him).
- **W2 — a photo and a PDF on an input** (A S01–S03, S23–S24, F S05–S06): attached, shown, kept after a reload, opened
  from each document door the roll-call lists; the PDF RECORD (T3 d). Depends on the built-in browser offering a file
  chooser the tools can fill — if not, "not tested", his.
- **W3 — the Tracker's Export and Import** (A S04–S06, F S24; D464, T3 c): a file arrives and holds the charts; Import
  through both doors, a cancel, a bad file. Depends on where the built-in browser saves downloads — RECORD.
- **W4 — CSV exports** (A S08, F S25): schedule, Quals, Holidays — RECORD, contents read if the file can be found.
- **W5 — print** (A S07, F S10): RECORD.
- **W6 — the three settings forms that save on submit** (F S14): saved as on Vercel today.
- **W7 — every reload, the sign-in after each** (F S21, A S12): reload, reload during the claw, with a window open, a
  duplicated tab; claw → Saber each time, no password card, no flash of either gate page (T2 c, d; D3381).
- **W8 — Microsoft's header and the frame** (A S28, F S27–S28): what the header offers Saber; nothing hidden under it;
  `?hideNavBar=true` RECORD.
- **W9 — drag past the frame's edge** (A S27, F S23): RECORD against Vercel today.
- **W10 — parameters and deep links** (A S22, S29, F S29): `?savefail`, `?nostore`, `?fresh`, `#…` on the play link —
  RECORD whether any reaches the app; if none, the failed-save band and its Retry are listed as not walked.
- **W11 — the refusal count on every page** (A S30, F S26): read if W0 reaches the frame; with defect 2 in mind.
- **W12 — keys before and after a click inside the app** (F S30).
- **W13 — a real Retry** (A S09–S11, F S03–S04, S35): a version whose Tracker file really changed, published while the
  app is open with the Tracker unopened; open the Tracker; RECORD whether the old file still comes; if the card shows,
  Retry → Saber, the Tracker reopened (D1635, T2 f, T3 a). The changed version is a local commit only, published,
  then undone and the branch's own version published again.
- **W14 — the session overnight** (A S31, F S22): an input left half-typed at the end of the night; his morning look.

## Waits for him
- **Ranger** (one Microsoft sign-in per browser pane): A S15–S18, S20; F S18–S20 — the doors, suspended, renamed,
  two worlds apart.
- **A third Microsoft account** (A S19, F S17) — "not on the list" for real; his call whether to make one.
- **A private window and blocked third-party cookies** (F S11) — does every save become "Not kept".
- **A slow or absent answer from Microsoft** (A S13–S14, F S15–S16) — needs network control the built-in browser may
  not give; F S16 (the frame's own address opened alone) can be tried tonight if W0 shows the address.
- **His iPhone, both link forms, apart** (A S32–S36; F S01–S02, S07–S09, S31–S33) — storage after a full close, zoom on
  tap, the keyboard, downloads, print, gestures, overnight.
- **A full close of his PC's browser** (W1, W2), and the start-up failure pages (A S12, F S34) where they need request
  blocking.

## Platform questions (D1551) — answered by the scenarios named in each list's own section
Merged: storage and documents after close (desktop, iPhone); PDFs; downloads, file choosers, print, form submits,
"Leave site?"; frame-only Retry after a push and after a night; which parameters reach the app; zoom and keyboard on
the iPhone; whether one profile's storage is shared by every account and every app of the environment; Microsoft's
session expiry; Microsoft's own wall for an account the app is not shared with.
