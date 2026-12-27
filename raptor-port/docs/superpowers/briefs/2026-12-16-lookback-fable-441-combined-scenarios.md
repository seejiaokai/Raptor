# Chat 441 — the combined walk scenarios (host, 16 Dec 26), from two blind designs

Sources, each saved whole: Fable `fable-expected-report.md` (its section 4, scenarios **F1–F36**; its tables 1a–1k and
section 3 hold the EXPECTED for every door) and Astra `astra-scen-report.md` (**A1–A40**). Frozen build: `4a3c1370c9`.
Each walker reads its group's scenarios in both files, whole, and walks them as written, with the host's settlements below.

## The host's settlements (checked against the rulings before any brief leaves — order §4)

1. **Who gives Plan:** the squadron's own admins or a master admin, never a Plan holder (D2626 replaces D2199). Both agree.
2. **A Plan holder making 149's admins:** never, at every door, nor bringing one back by Undo (D2806, D2807, D2816).
   Restoring or enabling an existing 149 admin is a different act (Astra A7, Fable U7: allowed for a Plan holder, D2903).
3. **A View holder on 149:** only View-only Sched and Help (D2381). Logic not offered (D2381 replaces D2252).
4. **Member view on another squadron:** View-only Sched and Help — this half of D2381 is the agent's reading, not his
   rule: a result either way is recorded as "open reading", never PASS or FAIL (lesson 32).
5. **Change history and Insights for a View holder (Fable S3, S11; Astra's second question):** open readings — record
   exactly what shows, never PASS/FAIL.
6. **Admin → Data with another squadron in view (F36, A31):** open reading (Fable G3) — record what is cleared and what
   the screen says; a clear that removes another squadron's records is reported as a fault candidate for the host.
7. **The squadron move cases (F32–F34, A15–A19) are NOT walked:** no screen moves a man in this build (the host checked
   4a3c1370c9: `setHome` is called by no screen, only tests — Fable G10, D2249's row; Astra: "do not manufacture a move").
   Carried by tests, listed under "not walked". Moving oneself and moving a master admin (F35) has no screen either —
   not walked.
8. **Three squadrons (Astra's D2630 point):** walker G1 makes 150 through Admin → Squadrons → + New squadron as Saber, so a
   Plan of 149 + View of 150 holder is walked. Others stay on two.
9. **Two people at once (A12, A13, F23):** one browser, two people in turn (walk-scripts §3). Across two live tabs or
   devices is the database step's (D4182): marked "not exercised", never a FAIL.
10. **Named, not chased:** the Logout's two presses with a Leave War window open (D4183), "Refresh and sign in again"
    (D2591), the password box, anything only in stored demo data (D56), developer-tools routes (D2955).

## The groups — each walker its own world, port and folder

| Group | Walker | Seat in | Scenarios | Sizes |
|---|---|---|---|---|
| G1 | Sonnet A | A Plan holder on 149 (Hunter), the grants on Admin → Users, a third squadron | F1, F5, F16, F19, F20, F21, F24, F30, F31, F36; A5, A6, A7, A8, A10, A12, A21, A24, A31, A32, A33 | desktop; phone for F31, A33 and one pass of 149's menus |
| G2 | Sonnet B | View holders (an admin, a member), a plain admin, member view, a master admin's and one's own row, suspend / archive / delete | F2, F3, F9, F10, F11, F22, F23, F26, F27, F28; A3, A4, A9, A11, A13, A14, A28, A29, A30 | both for F2, F3, F10, F11, F22, F28, A4, A14 |
| G3 | Sonnet C | A member, a person waiting for access, a request to 149 | F4, F6, F7, F12, F13, F14, F15, F17, F18, F25, F29; A1, A2, A22, A25, A26, A27, A34–A40 | both for F6, F12, F14, F15, F25, A1, A34, A37 |
| G4 | Astra | The saved record — after reload, sign-out and in, Undo and Redo — of the riskiest permitted and refused changes: a Plan holder's publish and sign-off of 149 (F1, F8, A20, A21), the holiday and OIL (F5, A23, A24), a demotion and its refused Undo (A8, F24), a refused member change (F14, F15) | desktop; phone for the menus once |

## Lessons of §7.11 — which apply, and to whom (checklist step 10)

- Apply to all four: **1** (a table of kind × page × what shows — the roll-call rows), **3** (after every press, what tells
  him it happened, pictured), **16** (after a refusal: tap away, tap afresh, try again), **22** (what is meant to be seen
  is checked by what is drawn), **25** (every set-up through the app's own controls), **32** (a case on each side of
  every open reading, marked, never a pass), **33** (every refusal's words read as its reader: does it tell him who can).
- Phone groups also: **28** (what a press opens proved before pressing in it), **30** (each tap pictured within ~100 ms
  of the lift beside the settled picture), **19** (every window closed by each of its ways, WebKit and desktop).
- G1, G3 also: **12** (every page a window or bell line opens from), **23** (what a tap on a bell line opens, side by
  side with what the rulings say it opens).
- Cannot apply, with the reason: 2, 7, 13, 20, 21, 26 (no gesture or drag is built or judged); 5, 9, 11, 15, 17, 23b, 24,
  27, 31 (no layout or measure is changed or judged — the walk judges rights, not geometry); 6 (nothing handed to the
  phone); 8 (no approved drawing for this review); 10 (no hidden-page state judged); 14 (no keyboard walk); 18 (no print);
  29 (the only "reads today" cases are the move-day ones, not walkable — item 7).
