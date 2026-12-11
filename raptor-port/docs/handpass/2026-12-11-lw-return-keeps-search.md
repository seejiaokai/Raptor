# [LW-RETURN-KEEPS-SEARCH] — the bug check's sheet (opened by chat 353, 11 Dec 26; the walk is the next chat's)

**The change:** his D3605 and D3606 — left from Balances, the Leave War comes back on Balances as he left it (its view,
the words in "Find a person", its own scroll); left from Grid or Approvals, the Grid as before; a change of squadron
still empties the box and keeps the page and its view (D3318). Branch `claude/lw-return-search-353` (on top of the guard
rail branch `claude/msq-s1-guard-340`, itself level with the batch), not pushed to a pull request: it joins the batch
(pull request 826) once checked. Code: `src/leavewar/LeaveWarPage.tsx` (the cleanup no longer puts Balances down; a
return onto Balances keeps the grid off screen and the window at its top), `src/leavewar/ui/lwnav.ts` (comment).

**Tier: WALK** (chat 353's answers to the order §5's eight): 1 money/OIL — NO, view state only, nothing counted; 2 the
published record — NO; 3 saved data — NO by design (view state, not saved), BUT the figure boxes save as they leave the
screen or lose the keyboard (`BalancesPage.tsx FigBox`): before, leaving unmounted them and saved a half-typed figure
on the way out; now they stay mounted, hidden, and save when the keyboard leaves them (the click on another page's
control), still refused after a squadron change (the box's `unit` check) — the walk proves it (Fable's S16, Astra's 25);
4 a shared drawer — YES (the page-in-the-grid-card's-place state, `lwnav.ts`, read by the tab row, the grid, the bell's
`openWarAt` and the page); 5 a new gesture or mode — NO; 6 a new surface — NO; 7 roles — NO (Balances is everyone's;
the member view is checked, Fable S13, Astra 8–9); 8 the warning list — NO.

**Unit tests (red first, then green on this PC, 11 Dec 26):** `src/leavewar/ui/balances.test.tsx` — "coming back to the
Leave War keeps Balances as he left it" (two tests) and the M5a test's leave line turned to D3606;
`src/ui/msq-switch-clears-pages.test.tsx` — the squadron changed on another page. With them: `leavewarpage.test.tsx`,
`clashwayout.test.tsx`, `m5a-gate.test.ts`, `m5a-readers.test.ts`, `personwindow.test.tsx`, `phonehead.test.tsx` —
258 tests green. `npm run lint:changed`: no new finding. Typecheck by `npm run build`: NOT RUN yet (the walk's build).

**The scenarios (his D2443 — each designer blind to the other, neither the builder):**
`docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios-astra.md` (25) and
`docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios-fable.md` (25). The brief:
`docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios.md`. **Combining them is the next chat's first
step** — the two agree on the core: the ruled case on a desktop and both iPhone widths (Fable S1–S2, Astra 1–4); left
from Grid and from Approvals, the slim bar too (Fable S3–S5, Astra 13–15, 19); the grid's first showing after a return
on Balances, at 125% and in WebKit (Fable S6); nothing of the war left over another page, its speed (Fable S7); the
squadron changed on the page, while away, and there-and-back while away (Fable S8–S10, Astra 5–7); the bell's lines
(Fable S11–S12, Astra 10–12); the member view (Fable S13, Astra 8–9); sign-out, another person, a reload (Fable S14–S15,
Astra 24); half-done things left on Balances — a half-typed figure, an open grade list, Grades…, a red tag (Fable S16,
Astra 25); the place, the sideways slide and the pinch (Fable S17, Astra 22); the OIL tracker from Balances and left up
(Fable S18, Astra 16); Settings, Rearrange, an event's Move (Fable S19, Astra 17–18); the period and Days taken (Fable
S21, Astra 20); midnight (Fable S23, Astra 23); figures changed while hidden (Fable S24, Astra 21); the plain-user round
(Fable S25, D1557).

**Questions the designers found the rulings do not settle — to be checked against the full rows first, then put to him
in one small round (his card shape), each with its picture and a recommendation:** (a) after a return from another page,
is Balances' place in the list, sideways slide and pinch also kept (D1503 keeps them for the OIL tracker's return; the
build keeps them)? (b) a figure half-typed when he leaves: saved as he clicks away (as the build does, and as the old
leave did on the way out), or dropped? (c) the OIL tracker left up when he leaves: back on the tracker, or on Balances?
(d) Balances put down WITHIN the visit (Grid, Approvals, Rearrange, a bell line, My leave), then pressed again: fresh, as
today, or as he left it? (e) to another squadron and back while away from the war: empty box (D3317) or kept (D3318's
"a page that did not itself change squadron")? (f) the member-view switch, at home and where he holds Plan only: are the
words kept? (g) after sign-out or a reload: fresh (the build: fresh — module state is lost)? (h) Approvals at a squadron
pick, and Days taken across squadrons with unlike periods (Astra's last two). (i) D3606's own row carries the agent's
reading "leaving from Grid still reopens on Grid, as today" — the build follows it; put it to him with the rest, not as a
pass (`DECISIONS.md`, "A reading"; his D2611 until [READINGS-LAPSE-FIX] is live).

**Still to do, in order (the checklist's steps):** combine the lists; the roll-call (§6) with §2a's rows; size the walk
(§7.0, the walk ledger, every §7.11 lesson against the combined list); `npm run build` and the walk on the real build,
phone and desktop, by Sonnet walkers in their own worlds, the host opening every deciding picture; the plain-user round;
Astra's code read (a low-risk change, D3471); fix and re-walk; join into the batch through the guard rail branch; the
sheet closed with its `Walk:` line; the questions above to him.

**Walk:** NOT DONE — handed to the next chat at chat 353's 72% (11 Dec 26).
