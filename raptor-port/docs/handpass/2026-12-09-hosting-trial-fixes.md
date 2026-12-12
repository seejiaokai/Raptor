# Evidence sheet — the hosting trial's two fixes (chat 329, the night of 9 Dec 26)

Branch `claude/m365-hosting-trial-264`, pull request 922. Fix A: a person's document that may not survive a reload is
never silent (`src/state/docs.ts`, `src/storage/boot.ts`, `src/storage/savewait.ts`, `src/state/store.ts`). Fix B: the
Power Apps build's refusal count also counts what was refused before start-up, keeping no address
(`src/powerapps/refusals.ts`, `vite-plugin.ts`, `scripts/powerapps-build-check.mjs`). Both claims came from the walk's
scenario design (Astra's and Fable's, `docs/superpowers/briefs/2026-12-09-hosting-trial-walk-combined.md`).

## The eight answers and the tier
1 money NO (no OIL, pay or count of who is present) · 2 the published record NO · **3 saved data YES** (whether an
attached document is kept, and whether its loss is told) · 4 a shared drawer YES (the one document store, read by the
Inputs and the Leave War doors) · 5 a new gesture or mode NO · 6 a new surface NO (the existing grey note; the browser's
own "Leave site?" the app already raises for unsaved text) · 7 roles NO · 8 the warning list NO. **Tier: FULL** (3).

## Roll-call — where the app draws the thing (an attached document and its warning)
| Surface | Shows the warning? | Gesture usable? | What else is painted there |
|---|---|---|---|
| Inputs → an input's own window, Document field (`DocField`) | YES — walked S2, S3, R-S2, R-S4, R-LEAVE | YES — attach, save | the input window; the note sits at the foot (S2-1) |
| Leave War → a leave's window, Document field (the same `DocField`) | YES by the same code — NOT walked (same component; Fable's and Astra's reads confirm the one door) | YES | filed below |
| The document viewer | NO — must not: it only shows a file already attached | YES — opened S1, S2 | — |
| Start-up (the demo seed's certificates) | NO — must not: nobody attached anything (Opus read F2) | — | held by a test (`docs-failed-drawer.test.ts`, the seed case) |
| Leaving the page (desktop) | the browser's "Leave site?" while a write is unconfirmed and unwarned — walked R-LEAVE B | YES | — |
| Sign-out and the failed-page Retry | the reload waits for such a write — held by tests (`savewait.test.ts`, `logout.test.ts`) | — | — |

## The five sizing lines (§7.0)
Type: a storage-failure path behind one existing control. Size: one walker, one control, the store forced to fail three
ways (at once, never answering, a write that never lands) plus a healthy control run. Why: the failure cannot happen on
demand in Microsoft's player (and the tools cannot reach inside its frame), so the local build with the store broken on
purpose is the only place it can be seen. The everything-day: not this change's — no schedule row is touched. Cost: two
walker runs, about 13 minutes.

## Orders walked (what the screen said)
| Run | Store | Steps | Saw | Result |
|---|---|---|---|---|
| S1 / R-S1 | healthy | attach PNG, save, reload | no note; file kept | PASS |
| S2 / R-S2 | fails at once | attach PNG, save, reload | note within 23 ms, its exact words; file gone after reload | PASS |
| S3 | fails at once | the same with a PDF | note; file gone after reload | PASS |
| S4 (before the fix) | never answers | attach PNG, save, reload | NO note; file gone | FAIL → fixed (ccf50bdf2, eb900dfcb) |
| R-S4 | never answers | attach PNG, save, reload | note within 34 ms; file gone after reload | PASS |
| S5 | fails at once | a second file on a second input | note shown again | PASS |
| R-LEAVE A | write never lands | attach | no note at 1 s; note at 3.03 s | PASS |
| R-LEAVE B | write never lands | attach, reload before 3 s | the browser's leave prompt; dismissed stays, accepted reloads | PASS |
| R-LEAVE C | write never lands | after the note, reload | no prompt | PASS |
| R-SIGNOUT | write never lands | attach, sign out within 3 s | session ended at once (the sign-in card) — by design: sign-out ends the session at once and only the page reload is held while a save waits (`ui/logout.ts`); the brief's "waits before signing out" was wrong | PASS on the design; the held reload is proved by `logout.test.ts` / `savewait.test.ts`, not seen |
Start-up with a store that never answers: about 10.6–11.7 s to the sign-in card — unchanged by this work (start-up's own 10 s wait on a slow store, `storage/docstore.ts` OPEN_LIMIT_MS).

## Cases carried by a test
`src/state/docs-failed-drawer.test.ts` — every store state above, two boots, timers, the count, the seed's quiet adds;
`src/storage/boot.test.ts` — the leave prompt while a write waits; `src/storage/savewait.test.ts` — sign-out and Retry
wait; `src/powerapps/refusals.test.ts` — the early count runs as built, agrees with the app's kinds, keeps no address,
gets its console line; `src/powerapps/vite-plugin.test.ts` — first script, plain ASCII, named by its words;
`scripts/powerapps-build-check.mjs` — the built Power Apps page loads it first, the normal build does not carry it.

## Pictures
In `D:\raptor-work\329\walks\2026-12-09-doc-warning\` (63 files); kept: `docs/handpass/kept/2026-12-09-hosting-trial-fixes/`
— S2-1 (the note), S4-1 (before the fix: no note), R-S4-300ms (after: the note at once), R-LEAVE-1000ms / -4000ms.

## Errors seen
None in any run (console and page).

## NOT walked, and why
The Leave War's document door (the same component as the Inputs one). The player itself (no way to break its store; the
tools cannot reach inside its frame). An iPhone (no "Leave site?" there — covered by the warning at once and the 3 s wait).

## The reads
Astra ×4 (7414dc251, adcde352e, 8cb57dbda, and the last round c324a20d4), a fresh blind Opus (adcde352e), a fresh blind
Fable (8cb57dbda); Fable also built Fix A (high risk), six rounds. Reports, briefs and the builder's rounds:
`docs/superpowers/briefs/2026-12-09-hosting-trial-fixreads/`. Astra's last re-read (c324a20d4) found: sign-out waiting
on a document write reloaded before the warning was said — FIXED in round 6 (warning first, then release), red first;
and a test that did not prove its claim — corrected and shown to bite. Every finding was reproduced by a test that
failed first, except Opus F4 (fixed with its test written alongside).

## What the walk and reads found, and each disposition
- A store that never answers lost a file untold — FIXED (warning at once).
- Reload within the wait — FIXED (warning at once while opening; 3 s for a write on an open store; the leave prompt; sign-out and Retry wait).
- Two boots / old timers / old late results — FIXED (a boot number).
- The demo seed's false warning — FIXED (quiet adds).
- Early refusals kept addresses; named and encoded weakly; no console line — FIXED.
- **Two files picked at once, the store failed, one refused: the refusal's note replaces the document warning — PUT TO HIM (a new joined line on screen, D1625).**
- **The warning's words "your browser storage may be full" are not the cause in the new cases — PUT TO HIM (words, D2441).**
- **On sign-out the warning is said, then the page reloads at once, so it may not be read — keeping it across the reload is new on screen: PUT TO HIM.**
- Remaining by design: an iPhone reload within 3 s of attaching, behind a write that was going to fail, is untold.

## Astra's owed T2 read (his Q2) and its fixes
The read of T2, the sign-in in the Power Apps build, was owed since 7 Dec. It ran tonight on its unchanged brief. It found no way in for an unlisted account: one medium and three low findings, each tried by a test first.

A fresh Fable fixed them over four rounds, each read blind by Astra and a fresh Opus; round 1 also had a fresh Fable security read. What changed:
- a second caller waits for the same outcome;
- Retry is never possible under a signed-in person;
- the library is fetched once, through the sign-in, its failure caught;
- a failed library download's Retry reloads the page, never over a waiting save;
- a fault anywhere in the outcome (the console's included) ends on the Retry page with the session cleared and start-up released, the reopen note kept;
- a press that cannot reload shows the button's existing busy look for one claw round;
- a guard test, run on GitHub, that nothing outside the Power Apps folder reaches the sign-in by any import route;
- the build check's own tests, run on GitHub.

The host reproduced every round's failing tests on the code before it: 2, 5, 2, 4 and 6 tests. The `src/powerapps` tests stand at 94/94. The normal build was byte-identical to a baseline made before round 1, in every round.

Not walked: the sign-in runs only inside Microsoft's player, which the tools cannot reach, so it is for his look.

Round 4's re-read left small gaps, filed under [M365-HOSTING-TRIAL], not fixed. Reports: `docs/superpowers/briefs/2026-12-09-hosting-trial-fixreads/t2/`.

## W14 — an unsaved input left open overnight in the player (his own hand, 9–11 Dec 26)

In his own Chrome private window, in the Power Apps player, signed in as Ranger (member): a new OL input on 2 Dec, remark "test", not added, left open from about 12:20 on 9 Dec until 11 Dec. Done by him, reported to chat 341 with two pictures:
1. **Looked first:** still RANGER · MEMBER; the "New input · Dec 2" panel still open, OL, "test". Over it, Microsoft's own player box "Sign in required — Please select sign in to continue" (the player's sign-in had run out overnight; not the app's).
2. **Signed in again himself** (Microsoft's box): the page did NOT reload; still Ranger · Member, the panel and "test" untouched.
3. **Add:** "Ranger · OL" on Wed 2 Dec — yes.
4. **F5:** the OL still on 2 Dec, still Ranger · Member — yes.

**Result: passes.** The player's expired sign-in, and signing in again, cost nothing: the unsaved input survived, saved, and outlived a reload under the same person. Pictures: his, in the chat (not kept in the project).

## Gates
Touched tests (after round 6): 2127 passed, 1 expected fail; `npm run build` 0; `npm run check:powerapps-build` OK; `npm run lint:changed` no new finding; GitHub's run on the pushed commit: see the closing report. After T2's four rounds: `src/powerapps` 94/94, the two source scans 9/9, the build check's tests 2/2, `npm run build` 0, `check:powerapps-build --baseline` OK (normal build identical), `lint:changed` and `docsize` clean; GitHub's runs on rounds 1–3 green (round 4: the closing report).

Walk: `raptor-port/docs/handpass/2026-12-09-hosting-trial-fixes.md` · 63 pictures · 3 surfaces (an input's Document field, leaving the page, sign-out) · 12 orders · MISSING: the Leave War's document door (the same component, not walked), the player and his iPhone (the tools cannot reach them), T2's sign-in (only inside the player) — his look.
