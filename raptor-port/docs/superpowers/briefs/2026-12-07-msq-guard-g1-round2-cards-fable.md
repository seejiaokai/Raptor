# Cards 137–144 (G1 round two) — a fresh Fable's read, 7 Dec 26 (D2441, D2393)

A fresh, blind Fable helper read the Opus draft (`2026-12-07-msq-guard-g1-round2-cards-draft.md`) against the facts
(`../../mock/2026-12-07-g1-round2/README.md`, `SUMMARY.md`), the rulings and the code. Read only. Its report came back in
its final message (a helper here cannot write a report file); the host copied its findings here, and its rewritten cards
went onto the page word for word (`../../mock/2026-12-07-g1-round2/page/index.html`), save one clause the host added to
142 A ("so on your iPhone the keyboard comes back up", the reader's own point (e)). The host checked the fold's three
cited rulings before taking its rewrite: D2730 Q13 (the Users row's "…changed while it was open…" note, `ui/UsersPanel.tsx`),
D2826 ("Add a person" at his move) and D2263 (the settings windows at his move) — each true.

## The five things that mattered most (the reader's words, condensed)
1. **The fold's first line was untrue.** "Midnight, or another admin's change, closes nothing" — false for a Users row
   (another admin's change, an Undo, his move: D2730 Q13), "Add a person" at his move (D2826) and the settings windows
   at his move (D2263). Only an ordinary midnight closes nothing. Rewritten.
2. **Three cards changed an earlier ruling without naming it:** 137 B takes Undo and Redo out of D3349; 139 A changes
   D2821 (27 Nov, "26 B") and should name Give access (D3349's reading 2); 143 A changes "Keep typing", his word of
   5 Dec. Each now names it.
3. **144 depended on 141 and 141 was muddled:** 144's pair swapped to "Add a holiday" + "Add a person"; 141's Today
   split from the future; a C added (two changes everywhere, ✕ too). D2592 (Logout asks the Input window's own
   question) supports 141 A — and is not built: `ui/logout.ts` asks only the Tracker's question.
4. **"The two Tracker questions never meet" was too strong:** true for Edit details (F7); the Calendar window floats, so
   a holiday half typed over the Tracker with unsaved chart edits would raise both at one pick. The order (this one
   first) is the planner's reading Q-I: in the fold, marked a reading. Not pressed.
5. **Two readings in the drawings not told:** the second line for a person's row is his bare callsign ("Bandit", "Ace")
   — told in the fold as a reading; the reader would prefer "Bandit's row" (the grey note's own words), a redraw.
   142 A brings the keyboard up on his iPhone — not drawn.

## What it could not check (to carry into G1-1 … G1-4's briefs)
- Not pressed: 144's one-box-each case, Give access in 139, Redo in 137, the Calendar window over the Tracker with
  unsaved chart edits, another admin's change to windows other than a Users row.
- 142 A's keyboard on his iPhone (K12's check).
- The plan §16.1 "told" line — opening one form over another outside Users and Squadrons (the holiday form to its
  Every-Monday form) keeps today — sits oddly beside 139 A: press it and widen 139's answer or tell it.
- Builder's points: whether the grey "row changed" note still shows after Discard at Undo; the ☰ menu closes itself
  before Logout runs (`ui/Drawer.tsx`), so 138's card inside the menu needs that changed.
- **A possible fault (F1b):** the Input window follows a page change and comes back over Admin as a full-screen window
  covering the page names — the host's to check before G1-1, not yet filed.
- `npm run readings` not run.
