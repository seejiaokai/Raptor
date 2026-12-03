# [SEL-JUMP] plan — red-team findings, round 1 (3 Dec 26, chat 239)

Two readers, each blind to the other, the same brief (`2026-12-03-sel-jump-plan-redteam-brief.md`), on the exported copy of commit 5d5266e7e: Astra (gpt-6-astra, high) and a fresh Opus. Both reports below, whole.

## The host's checks (chat 239), before any finding is passed to the planner
- Opus 1 (Traffic reads the live day) — CONFIRMED in the code: `pops.ts setAirKey` and `Modals.tsx airGo` read `DAYS[di]` whatever version is on screen. A fault on `main` today on the issued face (a member can read unpublished traffic), not only in the plan.
- Opus 2 / Astra 2 (OIL and the ALL AVAIL window on a look back) — CONFIRMED: `html.ts` draws the OIL bar under a version preview on purpose (the comment above `oilSeatDeco`).
- Opus 7 (no write-path refusal on a version load) — CONFIRMED: `engine/drafts.ts loadVersionToWorkingCopy` checks only the quarantine; the one role check is the click handler's in `ui/interactions.ts`.
- Astra 1 (warning picked across versions) — CONFIRMED as a plan gap: `state/view.ts setDayPreview` clears `WFOCUS` for its day on a version change; the plan's new setter does not say to.
- The readers disagree on R2's underline (Opus 13: settled by D2970/D2971, under the version looked at; Astra 6: settled by D3133/STANDARD, under the newest issued). STANDARD's final set draws the working draft, not a look back, so neither settles it: it stays a question to him, both texts cited. "Back to ALn" is kept (STANDARD rule 4) — not asked.

## Astra

This is Astra’s read-only review of the exported Raptor reading copy at commit `5d5266e7e`, branch `claude/sel-jump-239`.

The plan needs revision before building. I found seven issues below, ranked by consequence. These are findings from the plan, code, rulings and supplied pictures; I did not run tests or a browser, change files, or read another reviewer’s report.

1. **High — changing versions can leave a warning selected from the previous version.**  
   **Area 2: the published record.**

   A member selects Monday’s first warning, then opens an older amendment with a different first warning. The new list can show that different warning as selected. Pressing it clears the old selection instead of focusing the newly displayed warning. Where the same warning code and key survives with different crew, the highlights can still name the previous version’s crew.

   **Cause:** step 2 specifies changing `VLOOK`, `VWORK` and the displayed warning bundle, but does not invalidate the existing warning selection. In [view.ts](/D:/rt239/raptor-port/src/state/view.ts:817), `focusWarn` toggles by day and list index; the highlight calculation retains the selected crew IDs. [html.ts](/D:/rt239/raptor-port/src/ui/html.ts:1326) also marks the selected row by index. The existing `setDayPreview` explicitly clears this selection when changing versions; the proposed setter needs the equivalent protection.

   **Fix:** make invalidating the affected day’s warning selection part of `setViewVer`, including a saved selection that could subsequently restore it. Apply the same rule when pruning changes the displayed version. Add tests that select a warning **before** switching, using versions with different warnings at the same index and the same warning key with different crew. Check the selected row, highlighted crew and first subsequent press. Preserve an unrelated day’s selection.

2. **Medium — the new historical view’s availability window and OIL figures are missing from the checks.**  
   **Areas 2, 3 and 5: record consistency, roll-call and FULL check.**

   A member opens an older amendment and presses an ALL AVAIL count. The count, people, warning reasons and OIL marks must belong to that amendment. The plan checks the day body and its `?` panel, but does not explicitly check this separate window. Its statement that “no OIL figure is read” is incorrect.

   **Cause:** [html.ts](/D:/rt239/raptor-port/src/ui/html.ts:748) puts the displayed version and warning context on the count’s opening control. `openAvailWinFrom` in `ui/availopen.ts` carries those into `AvailWindow`, which reads the people, warnings and OIL figures through `withChipWorld`. This is another consumer of the newly introduced historical face. A Board OIL walk does not exercise the member’s new route.

   **Fix:** add the count and its window to §2 and the scenario brief. Publish two versions with different availability, warnings and earned-leave results; open the window from each through the real count. Check agreement with the originating version, read-only behaviour, and what happens when that version disappears. Include an admin with OIL Earn already enabled. Change the first tier answer to YES: D25 expressly includes earned leave in that question.

   This is a missing proof, not a claim that the existing window is already broken.

3. **Medium — step 4 changes the Board even when R1 says it stays unchanged.**  
   **Areas 1 and 3: agreed scope and shared surfaces.**

   If the owner leaves the Board as built, a scheduler opening it after step 4 would nevertheless receive the new AL buttons and lose “Changed in”. The plan has not specified the Board’s button behaviour under that answer.

   **Cause:** step 4 unconditionally replaces `changedInHTML` and its shared styles. [board.ts](/D:/rt239/raptor-port/src/ui/board.ts:466), `boardSignBody`, calls that same function on both its live and historical strips. §1.6, the roll-call and R1 promise that the Board stays unchanged until agreed otherwise; step 0 also pins that promise.

   **Fix:** make step 4 explicitly conditional on R1. If the Board stays unchanged, give the shared renderer a surface-specific mode and scope the new styles accordingly, retaining the existing Board output. If its AL line changes, specify its routing and states and replace only the corresponding unchanged tests. Test both the live Board strip and its historical strip. Do not resolve the conflict by weakening the step-0 pin.

4. **Medium — the unpublish test contradicts the proposed pruning rule.**  
   **Area 4: implementation and test agreement.**

   Monday is issued at AL5 while a member looks at AL2. Another tab withdraws AL5. AL2 still exists and is not the new current version, AL4. Step 2 therefore keeps the member looking at AL2, but S3-6 requires the pick to disappear and AL4 to appear.

   **Cause:** step 2 deletes a pick only when its version disappears or becomes current. S3-6 instead deletes it whenever the newest amendment is withdrawn. §3 describes the former rule, not the latter.

   **Fix:** make S3-6 follow the stated lifecycle rule, with separate cases:

   - An unrelated newer amendment is withdrawn: retain the valid historical pick; update the current-version tag and “Replaced by” destination.
   - The selected version becomes current: remove the explicit pick and show it as issued.
   - The selected version disappears: remove the pick and show the appropriate remaining face.

   Exercise these through unpublish and undo, including the second-tab route. This gives the builder one consistent contract instead of a choice between contradictory instructions.

5. **Medium — the FULL check leaves mandatory work to an unspecified later read.**  
   **Area 5: bug-check completeness.**

   A builder could complete every numbered item in §5 with the standard Monday fixture and wide desktop pictures, yet never demonstrate that a broken connection is caught or that the head works just above the phone breakpoint.

   **Cause:** §5 has no explicit break-test task, no task establishing the required everything-day fixture, and no narrow-desktop or intermediate-width case. §10 tells the builder to read the omitted sections later, but does not allocate these required checks. The checklist requires them; the relevant full text is §7.0, §7.1, §8 and §9 of the bug-check order.

   **Fix:** add explicit work before declaring the walk complete:

   - Establish the required everything-day fixture through production controls, including the published weekend and mixed warning cases.
   - Add the narrowest desktop width above the phone breakpoint and an intermediate width; operate the controls and check sideways scrolling.
   - Write lists for the existing unit and browser break-test runners, covering every wired surface. Record the named assertion that fails for each deliberate break.
   - Create the evidence sheet before walking, with SHOW, USABLE and PAINTED results and unresolved cells visible throughout.

   Passing ordinary tests and matching the approved pictures cannot substitute for these checks.

6. **Medium — R2 reopens parts of the approved design.**  
   **Areas 1 and 6: rulings and readings.**

   The owner is asked again whether “Back to ALn” should exist and which AL button receives the solid underline. The recommendation could produce a different key from the approved standard.

   **Cause:** D3133 adopts `STANDARD.md`’s standard and final set. Rule 4 already retains the way back. The final set explicitly separates the cyan selected button from the underline: solid under the newest issued amendment, dotted under the waiting one. R2 instead recommends underlining the version being viewed, drawing its reasoning from D2970’s treatment of changes **inside the schedule**.

   **Fix:** remove the already answered questions from R2. Carry the return control and the final set’s key meaning into the historical drawing. Keep D2970’s historical content marks separately: the viewed version’s own changes remain lined within the schedule. Ask only about genuinely undrawn details, such as dimming later buttons. The historical drawing is still required before those visual steps are built.

7. **Low — the registry test is not the claimed red-first test.**  
   **Area 4: test-first evidence.**

   A builder runs the existing registry test before step 2 and gets green, despite the new historical-view state and its reset behaviour not existing.

   **Cause:** S2-2 says `view-reset.test.ts` supplies the red until `VLOOK` is registered. Its registry test only enumerates exports that already exist. Before `VLOOK` is added, there is nothing for it to reject. Its existing reset assertions also do not populate or inspect `VLOOK`.

   **Fix:** retain the registry guard, but stop presenting it as the pre-change failure. Add explicit behavioural tests that establish a historical pick, perform session and week resets, and assert that it is gone. Add the page-reset case once R4 is resolved. Demonstrate that removing each required reset makes its corresponding assertion fail.

All six requested areas have findings, as identified above. I found no separate demonstrated permission bypass: the plan already requires checking and enforcing refusal at the write boundary. That requirement remains unverified until the build’s checks run. D2239 also supports excluding people waiting for access; “everyone” does not restore the removed guest view.

Rulings: none made or recorded; this was a read-only review.

**The first change I would make is to add warning-selection invalidation and its cross-version tests to step 2, before building the new historical face.**



## Fresh Opus

Fresh Opus red-team read of the exported copy D:/rt239

[SEL-JUMP] build plan (`raptor-port/docs/superpowers/plans/2026-12-03-sel-jump-plan.md`), one round, blind. Read: the plan
whole; the full rows of D3077, D3078, D3079, D3120, D3122, D3124, D3125, D3129–D3134, D3139; the mock README and
`fable/STANDARD.md`; all 16 `final2-*` pictures and both `signoff-swap-short-*`; `draw-signoff-swap.mjs`; the scheduler,
people-accounts and how-we-work pages; the bug-check checklist and the order's §5, §11, §12; and the code the plan names
(`ui/html.ts`, `state/view.ts`, `ui/board.ts`, `ui/interactions.ts`, `ui/Modals.tsx`, `ui/pops.ts`, `ui/histbubble.ts`,
`ui/sheetfocus.ts`, `engine/drafts.ts`, `engine/validate.ts`, `engine/publish.ts`, the CSS files, `html.test.ts`,
`al-baseline.test.tsx`). Nothing was run.

Findings: 15 — area 1: 5 · area 2: 3 · area 3: 1 · area 4: 4 · area 5: 1 · area 6: 1. Ranked most serious first.

---

## 1. (Area 2, high) A look back's Traffic button opens TODAY's working copy, and can open another wave

**Failure.** Monday is at AL3; since AL1 the scheduler inserted a wave before wave 1 and is typing new traffic into the
working copy for AL4. Ranger (member, iPhone) picks "AL1 — replaced" on View-only Sched and taps "Traffic" on AL1's
wave 1. The window shows the LIVE day's wave at index 1 — a different wave, with unpublished traffic. Even with no
wave inserted, the list he reads is the working copy's, not AL1's, under an AL1 face. That is a mix of two versions on
the published record, shown to members, which the plan's three "mirrors" (§0.1, §6 risk 1) do not include.

**Cause.** `html.ts dayHTMLBody` draws `<button class="airbtn" data-air="di|gi">` on every non-standalone wave whatever
`PV` is (line ~2142), so it is drawn on the issued face, on Edit Schedule's look, and will be on the new V-back face.
`interactions.ts` (~2008) → `pops.ts setAirKey` takes the wave id from `DAYS[di].waves[gi]` (the live day), and
`Modals.tsx airGo` reads `DAYS[di]` — never the version on screen. The Scheduler Board already got this right for its
look: `board.ts` ~193 draws the marked word "Traffic", not a button, in a look back (his D3014). Same fault today on
V-iss (members read unpublished traffic from the issued face — against the 15 Aug 26 rule that in-progress edits stay
invisible until the next AL, and AM5/AM24), and on E-back, where an admin's window is even editable (`airEditable` =
admin on Edit Schedule) while a frozen version is on screen. Code wrong going forward, so not D56.

**Fix to the plan.**
1. §2 roll-call: add a row "Traffic button and its window" for V-iss, V-work, V-back, E-live, E-back, Board, with the
   cells: V-iss/V-back/E-back MISSING (opens the live wave).
2. Step 3 (and 7c for E-back): on any `PV` face carry the version on the button (`data-airver="<PVV>"`, the way
   `oilSeatDeco` carries `data-oilver`), have `setAirKey` take the wave's id from `daySnapOf(di, ver).d.waves[gi]`, and
   have `airGo` read that snapshot's wave by id, read only (`airEditable()` false whenever a version is carried).
   The alternative — the marked word, not a button, as D3014 gives the board's look — removes a member's way to read
   an issued wave's traffic, so it is his call; if chosen, put it to him as R9 with a picture.
3. Tests in `seljump-viewlook.test.tsx`: S3-9 a member on V-back taps Traffic on a wave whose traffic changed in AL2 →
   the window lists AL1's lines; S3-10 a wave inserted before it in the working copy → the window still names AL1's
   wave; the same two on V-iss (working copy differs) and on E-back (no typing boxes, no Add row).
4. Add "Traffic" to the walker A brief and to the security reader's list ("what one person sees that the record does
   not say").

## 2. (Area 2, high) The look back newly shows members a replaced version's OIL; the plan answers "money NO"

**Failure.** Saturday's AL1 crewed Ranger on a sortie; AL3 took him off. OIL is the latest published version's
(memory note "OIL truth = latest published version"). Ranger opens "AL1 — replaced" and his puck wears the green bar
"· earns a full day of OIL", and the ALL AVAIL count reads "All 9 earn". Nothing in the plan's roll-call, scenarios or
walk covers it, and the plan's §5 answers the money question "NO (no OIL figure is read or written)".

**Cause.** `html.ts lSeat` → `oilSeatDeco` is "deliberately NOT suppressed under a version preview" (comment ~714) and
draws from the snapshot inside `oilReadPass`; the V-back face is drawn through the same `dayHTML(di,false)`. So step 3
reuses the scheduler look's choice for members without saying so. The bug-check order §5 question 1 is "does it touch
what a man is owed … Earned leave counts"; showing an OIL figure is reading it. (The tier stays FULL either way.)

**Fix to the plan.**
1. §5: money YES — "V-back shows a replaced version's OIL bars and OIL counts to members".
2. §2: a row "OIL bar, OIL count chip and the ALL AVAIL window opened from it" for V-iss, V-back, E-back, with the
   window's world (`data-oilver`, `data-oilofw`, `withChipWorld`) checked on V-back.
3. §7: a new reading R9 — "On a weekend, a member looks back at AL1, which gave him OIL that AL3 took away. Does the
   old version show its OIL bar, or no OIL marks at all on an older version?" Recommend his call with both pictures;
   until answered: as built (the bar shows, as on Edit Schedule's look).
4. Scenario designers (§5.2) told: "a weekend day where OIL differs between versions"; walker A pictures it.

## 3. (Area 4, high) Steps 1 and 4 change the board's strip; the plan's own byte pins go red with no instruction, and al-baseline is mis-described

**Failure.** Step 0 pins "the board's strip is byte for byte as today (until R1 says otherwise)". Step 1 changes
`signoffHTML`, which the board also calls (`board.ts` 497, `signoffHTML(di, true)`), adding `<i class="by">` to the
board's labels; step 4 gives `changedInHTML` a new contract, which the board also calls (`board.ts` 472). Both turn the
pin red, and the builder has no instruction except "R1 decides". Separately `al-baseline.test.tsx` stores, per seed day,
the edit week's day HTML AND the board's HTML: it breaks at step 1 (the sign-off label, on both week and board files)
and at step 7 (every edit head re-ordered), not only "if R3 puts a lone ORIG button" as step 7 says. And a step-0 board
pin on the seed week cannot see step 4 at all: the seed has no published day, so `changedInHTML` returns ''.

**Fix to the plan.**
1. Step 0: pin the board strip on a published day at AL3 with one change waiting (and at AL5), not the seed week.
2. Step 1: emit `<i class="by"> BY</i>` only when `!full` (the board passes `full=true`), so the board's strip and the
   `board-day*.html` baselines stay byte-identical until R6 is answered. Re-record only `week-day*.html` with
   `npx vitest run src/ui/al-baseline.test.tsx -u`, the commit saying why (the test's own header asks for that).
3. Step 4: keep the board's output by a parameter — `changedInHTML(di, ver, work, {key:true})` from `board.ts` returns
   today's markup ("Changed in", spans, `role="note"`) until R1; the week calls the new form. Say so in the step.
4. Step 7: replace the al-baseline sentence with "breaks here for every day (the head re-ordered); re-record the week
   files, board files must not change; name it in the closing report".

## 4. (Area 1, high) On the working draft, pressing the current version's button does nothing

**Failure.** `final2-view-working-al3-desk`: Ranger is on "Working draft — not issued"; the line reads ORIG, AL1, AL2,
AL3, [AL4 WAITING]. He taps "AL3" to go back to the issued schedule. Nothing happens.

**Cause.** Step 2: `setViewVer` "accepts a version id only if `dayVersions(di)` holds it and it is not the day's current
version", and S2-3 pins "the current version's id … refused". Step 4 gives every AL button `data-alver="<id>"` and routes
it straight to `setViewVer(di, v)`. So the current version's button (and ORIG on a day at the Original with a change
waiting) is dropped. The selector's row "AL3 — as issued" works, so the two controls disagree — against §1.2 "one state,
two controls".

**Fix to the plan.** Step 2: the setter normalises — the current version's id becomes `'issued'` (never refused);
S2-3 becomes "a plan id, a foreign day's id, a made-up id are refused; the current id lands on the issued face". Step 3:
the render-time check drops a VLOOK entry that does not resolve OR now equals the current version (defence beside the
prune). Step 4: S4-6 explicitly presses the current ALn on V-work and on V-back and asserts the issued face.

## 5. (Area 4, medium) Step 3 is built before the selector that names its state

**Failure.** Step 3 draws a look at AL1 on View-only while the selector is still today's `<select>` with two options
(step 5 builds the pill). Inside the look, `viewVerSelHTML` marks "AL3 — as issued" selected (VWORK empty) above AL1's
schedule — the mix of versions guard (a)–(c) exists to stop. Step 3's own "marks" ("the selector reads 'ALk —
replaced'") and S4-6 ("the selector's label follows") cannot pass until step 5.

**Fix to the plan.** Re-order: step 5 (the pill and its list, with the look rows) before steps 3 and 4 — the pill only
needs step 2's state. Or, if kept, step 3 adds "ALk — replaced" as a selected option of the old `<select>` while it
lasts, and S4-6 moves to step 5's tests.

## 6. (Area 1, medium) "Back to ALn" on View-only has no route

**Failure.** On V-back the AL line ends "Replaced by AL5 · Back to AL5". Ranger taps "Back to AL5"; nothing happens.

**Cause.** Step 3 gives it `data-viewver="issued"`; step 4 routes only `[data-alver]` in `routeClick`; step 5's
`data-viewver` rows are handled inside `popMenu`'s `onPick`, which listens on the list box only (`board.ts popMenu`).
A button on the day's AL line is outside the list.

**Fix to the plan.** Step 3: give it `data-alver="issued" data-alday="di"`, routed by step 4's one handler, and add S3-11
"Back to ALn returns to the issued face, the pill and the lit button follow, keys stay on the line".

## 7. (Area 2, medium) The Load's write-path gate is not where §3 says, and the fallback points at a file that does not hold it

**Failure risk.** §3 says the command a version load commits through "is not checked … if it does not [refuse a member],
fix in `src/state/perms.ts`". There is no command: `interactions.ts` (~1684) calls `engine/drafts.ts
loadVersionToWorkingCopy` directly, which checks only the quarantine, then `afterSchedMutate()`. The only role gate is
the click handler's `canEditSched() && (CURPAGE==='editsched' || SBDAY!=null)`. The plan adds new presses and a new
look on a page members use; one handler is the whole defence.

**Fix to the plan.** §3's table: state that fact. Step 3: add `if (!canEditSched()) return false` at the top of
`loadVersionToWorkingCopy` (a refusal at the write path, the same as `unpublish`'s in `state/sched-commit.ts` ~839),
with a test calling it as a member; keep S3-8 for the forged button, as a member AND as an admin on View-only. Brief
the security reader with this.

## 8. (Area 1, medium) States the plan builds and only pictures afterwards — D1625 says drawn first

**Failure.** §1.6 builds and then "pictures for his look": a day at the Original with a change waiting ("ORIG", "AL1
waiting" — STANDARD lists it as not drawn); Edit Schedule never published with a count after Templates; AL7 with AL8
waiting on a phone (a third row); the 375 head; and (R5) which button is lit with nothing waiting. Each is new to his
eyes. D1625: "Anything new a person will see … is drawn as a mock-up and shown before it is built, even when it … copies
a look the app already has" (how-we-work, §Showing him).

**Fix to the plan.** §1.6 and §4 "before step 1": Opus draws these five (D3125) with `fable/draw-recommended.mjs` in the
same round as R1–R8 and the R2 drawing; nothing in them is built before his answer. Keep the "until answered" defaults
for the code paths that must exist meanwhile.

## 9. (Area 3, medium) The roll-call misses surfaces and the order's "rows by kind"

Beside findings 1 and 2 (Traffic, OIL):
- **The pending list** opened from "N pending" in its new places (AL line on a PC, line 2 on a phone) — opened, its
  "go to each" pressed, the keys back on the right copy (see finding 10).
- **Every opener of a jump that must leave a look** — the plan names the changes window and a warning line; add the
  bell's lines and the ⓘ panel's warning items (`dayInfoHTML` `data-adv`), one row each (§6 "a navigating action (one
  row per opener)").
- §6's rows by kind, each with a line: **a removed or replaced control** (the `<select data-vwork>`); **a listener above
  its own component** (`Shell.tsx` 195–200's change listener goes); **a part drawn in several copies** (the count emitted
  twice, step 6); **a component's second home** (`changedInHTML`, `signoffHTML` on the board); **a second answer to a
  question the app already answers** (`PVWT` beside `dayHasChanges` and `nysMarkHTML` — lesson 32, a test that the three
  agree on a filing-only and an OIL-only change on every face).

**Fix:** add these rows to §2 with their cells filled.

## 10. (Area 4, medium) The count drawn twice breaks "keys back to the button"

**Failure.** Step 6 suggests emitting "N pending" in the head and on the AL line and hiding one by the 820 breakpoint.
A keyboard user opens the pending list from the visible copy and presses Escape: `sheetfocus.ts locate()` finds the
button again by its first `data-` attribute (`button[data-pendlist="0"]`) within the day — the first match, which on a
PC is the hidden head copy — so the keys land on an invisible button (D1646). Walk helpers and e2e that take the first
`.dpend` hit the hidden copy too.

**Fix to the plan.** Step 6: give the two copies different first attributes (e.g. `data-pendat="head"` /
`data-pendat="line"` placed first), or make `locate` skip an element with no layout box; add a test "Escape from the
pending list returns the keys to the visible count" at 1536 and 402; list the hidden copy in the e2e repairs.

## 11. (Area 4, medium) Moving Edit Schedule's selector out of `.dhtpl` strips its look; View-only's pill inherits the clamp

**Cause.** `03-week.css` 376–379 style the plans selector only as `.day-head .dhtpl .planselbtn` (and `.sb-pub`);
`09-week-responsive.css` 475–482 order the phone head by `.dhtpl`/`.dstat`. Step 7a moves the selector out of `.dhtpl`
to the end of line 1; step 7d does not re-scope these, so it loses its pill (padding, border, colour) and its phone
order. Step 5 gives View-only's pill the class `planselbtn`, so the global `.planselbtn .psl{max-width:150px}` (and the
button's `max-width:180px`) clamp it, though step 5 says "no 150px clamp".

**Fix to the plan.** Step 7d: re-scope to `.day-head .planselbtn` (keep `.sb-pub`), and rewrite the 820 block's order
rules for the three-line head; step 5: `.day-head .dver-btn{max-width:none}` and `.dver-btn .psl{max-width:none}`, with
a test that the label is never cut at 375 in WebKit.

## 12. (Area 5, medium) What a FULL check requires that §5 leaves out

- **The case seeded into the demo data** (order §5, FULL row): a published day at AL3 and one at AL5 with a change
  waiting, a weekend day whose OIL differs between versions, a wave whose Traffic changed, made through the app's own
  controls (§7.1, §7.7).
- **`npm run readings`** shows no reading "not asked" (§12): R1–R8 (and R9) recorded as readings and put to him.
- **The type check** `npx tsc -b` beside the touched tests before each push (§5).
- **A fix is new code** (§5): each fix round gets its own narrow fresh Opus read.
- **The evidence sheet laid down at the start** (checklist step 4), not only at the end.
- **Lessons** the "at least" list omits that clearly apply: 4 and 19 (the new list over the page — press the page
  behind it; close it every way on a touch screen in WebKit), 5 (the list at its resting place), 10 (R4 drops a pick on
  leaving the page — change while hidden, come back by every route, in WebKit), 11 (the AL buttons wrap by width —
  zoomed out at 1536 and 2560), 25 (a look made through the app's controls on every kind of day).

**Fix:** add these to §5's list, in that order.

## 13. (Area 6, low–medium) Readings partly settled, and one left out

- **R2's underline is mostly settled.** The scheduler page (amendment-look lines, D2970, D2618, D3134): "a look back at an
  older version lines that version's changes as the newest, members looking back too", and D2971: "newest" is the
  day's version on screen. The key's solid underline must then sit under the version looked at, or the key no longer
  keys the marks. STANDARD's "solid under the newest issued AL" was written for the drawn views. Narrow R2 to "later
  versions dimmed?" and "Back to ALn still wanted?", citing both texts.
- **R7 leans settled.** D3132 and the scheduler page's View-only line: "both selectors the app's own button and its
  darker list … never the device's". The drafts picker sits in the same place as the version selector. Recommend
  building it as the pill; at least cite D3132 in R7, and make "until answered" the pill, not the native list.
- **R5 covers Edit Schedule only.** The same question exists on View-only's working draft with nothing waiting (no
  waiting button to light). Add it to R5.

## 14. (Area 1, low) The plans selector's "one width" still changes between a long plan and a look

**Failure.** A live plan "Plan Bravo long name" (clamped 150) → the scheduler looks at AL1 → the label becomes the eye
and "AL1". Step 7d's hidden set is "'Live working copy' and its current label", so the width drops from 150 to "Live
working copy"'s; the button's left edge and its tap target move (rule 2, D3077).

**Fix.** Step 7d: the hidden set holds every label the day can show — "Live working copy", each plan name (clamped),
the eye with each version label; step 8 (2) adds a day with a long plan name entering and leaving a look.

## 15. (Area 1, low) The sign-off boxes' columns depart from the approved drawing

**Failure.** `signoff-swap-short-402/375` were drawn by moving the boxes in the page with today's basis
(`draw-signoff-swap.mjs`): content-width, so the right column is about 20px wider than the left. Step 1's
`flex:1 1 calc(50% - 3px)` makes equal halves — a departure the drawing check (§5.5) will flag red, not named to him
(D1424, D1426). Step 1 also sets the keys down the left column then the right while the eye reads row by row; that
choice is not named either.

**Fix.** Step 1: add only `order` (keep today's `flex:1 1 auto`), or name equal columns to him with the picture beside
the approved one; name the key order in the closing report.

---

## No finding

None of the six areas came back empty.

## The one change I would make first

Finding 1, with finding 2 beside it: add the Traffic window and the OIL marks to §2 and §3 as surfaces of the look
back, and make every window opened from a frozen face read the version on screen. They are the two places where a
member reading an old version would see another version's facts, which is the danger this plan exists to guard.
