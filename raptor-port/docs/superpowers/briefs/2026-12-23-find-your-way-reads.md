# The two blind reads of "Find your way", 23 Dec 26 ([FIND-YOUR-WAY], D4372) — each whole, as handed back

Read: commit 410bc90d9 (34 routes). Answered in the commit that adds this file; what was taken and what was not: the HANDOFF block and the commit.

## Astra (GPT-6.3 Astra, high)

### Blind review — changes needed

I read the exported 23 December copy. Its current handoff blocks were withheld. I saw no other review. The original revision and preparation time were not supplied.

First line: `# Find your way — where to click, by area`

Last line: `` **Shows:** Your report in the list — `#bugMine` ``

#### Must fix

**1. The publishing advice could lead someone to issue a day with a serious warning.**  
`routes.mjs:160`, `find-your-way.md:166`. It says a hard conflict prevents publication. D509 explicitly allows publication with warnings. `sched-commit.ts:810–812` and `publish.ts:502–523` show the actual checks. Replace the warning with “Review the warnings yourself. Missing required times prevent signing and publishing. All four signatures are required.” Test publication with a red warning present.

**2. A perfectly working Inputs list can fail the check because of today's date.**  
`routes.mjs:221–228`, `find-your-way.spec.ts:43,58–62`. The test requires an empty list before pressing **All dates**. On 10 July 2026, Ranger's 16 July appointment already appears. Only Leave War's clock is fixed. Furthermore, members initially see their own inputs, and **All dates** leaves that filter intact (`InputsPage.tsx:217,463–466,712`).

Add **Clear filters** when present. Check that the date restriction disappears and a known input outside the original range appears. Set a controlled date before opening the app. Include a populated fortnight and a fortnight crossing New Year.

**3. The day-details check can pass with the advertised button broken.**  
`routes.mjs:172–174`, `html.ts:2001,2091–2096,2890–2904`. The first matching control is the weekday. The window always contains the versions heading, even without amendments. It does not show the promised signatories. Press `button.dinfobtn[data-dayinfo="0"]` specifically. Explain that signatures appear beneath a published day's heading and check the names there.

**4. Filing an input is incompletely described and inadequately checked.**  
`routes.mjs:197–245`. The test silently chooses CSE. Leave can require **Upload** or **No document** after **Add** (`InputWindow.tsx:713–723`). Some members can choose other people for permitted commitments under D655 and D658.

Name the tested example, explain the document choice and correct the member restriction. Verify a newly created record with the chosen person, type and dates. An existing Blade record can currently produce a false failure. Calendar, Medical and SANS merely check that a window opens. Verify its selected date and type, then finish filing or rename those tasks “Start…”.

#### Should fix

**5. Leave War's examples conceal their date assumptions.**  
`routes.mjs:250–290`, `find-your-way.spec.ts:42–43`. The test holds today at 5 January 2026. A reader in 2027 can land in another period, and December 2026 is then unavailable for bidding (`opendates.ts:213–227`). State the example period, select it explicitly and choose an enabled, closed month for bidding. Wait for the February jump to settle using `app.ts:165` before pressing the day. Allow Tracker its existing 20-second loading wait (`app.ts:407`) instead of eight seconds.

**6. Refusing leave could pass the approval check.**  
`routes.mjs:260–266`. Either decision reduces the count. Check the chosen line's actual decision (`ApprovalsPage.tsx:593–596`) and compare the count before and after. Exercise Refuse separately. Remove the fixed “10 pending”.

**7. Several checks accept the wrong outcome.**  
`routes.mjs:68–69,109–117,169,350–352`. Check both restricted pages disappear on both sizes. Verify Wednesday 15 on desktop and Thursday 16 on phone while the board remains open. Check the week returns after Done. Require Plan B explicitly. Exercise both phone arrows and Duty templates separately.

**8. Tracker can mark the wrong student.**  
`routes.mjs:295–301`, `core.js:4907–4930`, `tracker.css:820`. Phones hide the CREW caption. Another student's segment changes the selection. Say to choose the student in the first box, press the centre and check the name before DCO. Verify the window closes and that student's segment turns black. Any nonwhite grade currently passes.

**9. A guide-only edit escapes its own check.**  
`find-your-way.spec.ts:26–29`, `deploy.yml:96–108`. GitHub skips the browser checks for documentation-only changes. Move the page comparison into `docs-guard.yml:118` so an incorrect hand edit cannot pass unnoticed.

#### Optional

**10. Give publishing an amendment its own route.**  
`routes.mjs:150–163`, `html.ts:1960–1979`. Once issued, a day requires **Publish AL1** after changes and fresh signatures. This deserves the space currently given to closing the board. Fold closing into opening.

**Rulings:** None added.

**Not checked:** Browser behaviour, GitHub timing and the live test-guard trial count. The read-only page comparison passed for all 34 routes. No files changed.

## A fresh Opus 5.6 (high)

**Blind read of "Find your way" (copy fyw-o)**

First line: `# Find your way — where to click, by area`
Last line: ``**Shows:** Your report in the list — `#bugMine` ``

I read the page, both scripts, the spec and the app code. `page.mjs --check` passes (34 routes). I started no browser, so the timing points come from reading only. Unless named otherwise, line fixes go in `routes.mjs`.

#### Must fix

**1. The publish trap is false.** It says "a day with a hard conflict cannot go out".
- Nothing in the publish path asks about conflicts. `signMissing` and `setDayApproved` (`src/engine/publish.ts`) check only the four names, and whether they still stand.
- What does block is an item missing a time: `refuseForTime` in `commitSetDayApproved` (`src/state/sched-commit.ts`) and in `src/ui/oilsign.ts` (D2612, D2855).
- An agent would hunt for conflicts while the sign-off boxes refuse names for another reason.
- Fix: "**Publish day** stays locked until all four are signed. No name is taken while an item is missing a time; the sign-off line counts them. An unanswered OIL question opens its list first." Re-check the "Friday is the one weekday" sentence against missing times.

**2. "List every input, whatever its date" is wrong for a member.**
- A member's list opens filtered to himself (`InputsPage.tsx`, `memberPerson`). **All dates** then shows only his own inputs, and the check passes on those.
- Fix: make the route `who: 'admin'`. Add to the trap: "A member's list opens on his own inputs; choose **Everyone** in the Person filter."

**3. "A member has no Person box: his inputs are his own" contradicts D655 and D658.**
- Members may file duties and commitments for others, and that switch is on unless turned off (`perms.ts` `membersFileOn`). The box appears once such a type is chosen (`PeoplePick.tsx:83`).
- Fix: "A member gets the Person box only for duties and commitments, never leave or medical."

**4. The Leave War routes stop matching the app on 1 January 2027, and the check stays green.**
- The spec fixes the Leave War's "today" at 5 Jan 2026. The page never says so.
- Without that, `landingOf` (`opendates.ts:213`) opens the 2027 period from 1 January. `cell-ammo-2026-02-11` and `od-month-2026-12` are then not on screen, and December 2026 is past and greyed even after switching back. The pending count differs too.
- Fix: say in "Before any route" that a script calls `lwSetMemberToday('2026-01-05')` before signing in. By hand, choose JAN – DEC 26 in **VIEW**, and use a month not yet over for bidding.

#### Should fix

**5. "Report a problem" gives the wrong proof for an admin.** `#bugMine` is drawn only for non-admins (`HelpPage.tsx:94`); an admin's list is `#bugList`. `routes.mjs` says everyone may do a "member" route. Add this to the trap.

**6. The bell often does not open the list.** An access request, bug report or OIL question takes the press elsewhere (`topstate.ts` `bellTap`, D769). Filing the report in route `report` sets this off for the admin. Add it to the trap.

**7. The commonest task is missing: putting a pilot or WSO in a flying seat.** "Put a person on a line" covers only a Common Programme item (`a:4.0.+`, `board-html.ts:271`). A flying seat is a **+ FCP** or **+ RCP** box (`board-html.ts:986`). Rename the present route. Add one: open board, **+ Wave**, **Flying wave**, **+ FCP**, person.

**8. "Add a note" never types a note.** It adds an empty line and undoes it. Add the typing step, and make Undo its own route.

**9. "Gone" proofs can pass on a broken app.**
- `board-next-day` passes if the arrow closes the board. `close-board`, `add-note` and desktop `member-view` pass if the page goes blank. The spec does not listen for page errors.
- Fix: fail on `pageerror`. Give `board-next-day` a positive proof, such as `[data-beak="2"]` on desktop and `[data-beak="3"]` on phone (confirm on the running app). Require the week to be visible after `close-board`.

**10. Some "Shows" words are never checked.** `medical` says "on a medical type" and `input-from-date` says "that date picked", but both only check that a window opened. Assert the chosen type and the marked date. Also say these routes and `sans` stop at the open window, and point to the filing route for the rest.

**11. It can go red with nothing wrong on GitHub.**
- `place-leave` presses the cell straight after the month jump. The suite's own `gridAtRest` (`e2e/app.ts:165`) exists because the grid keeps correcting itself after a jump. Call it before pressing a cell.
- `setDefaultTimeout(8000)` also shortens the first page load, and does not change `expect`, which stays at 5 seconds. Sign-in and the first Leave War opening both wait on those 5 seconds. Give those two steps longer.
- The spec bypasses `login()`, so `E2E_CPU_THROTTLE`, the slow-machine rehearsal, silently does nothing here. Export and call `slowMachine`.
- I found no month-end or midnight fault in the Inputs, SANS or Medical routes. The July dates are safe because that calendar opens on the demo month.

**12. A hand edit of the page can go live unchecked.** `page.mjs:8` says the comparison runs "on every GitHub run". `deploy.yml` skips its checks when only `.md` files change, and `docs-guard.yml` does not run the comparison. Fix: add `node raptor-port/scripts/find-your-way/page.mjs --check` to `docs-guard.yml`.

**13. The `Guide:` line is only in the checklist.** `bug-check-order.md` §9, which the checklist calls the authority, does not list it. The checklist's LOOK summary (gates, picture, two-line sheet) never reaches step 20, though D4372 covers any change people see. Add it to §9 and to the LOOK line.

**14. The walker's brief undoes its own exception.** `walk-scripts.md` §2 puts the guide in the brief and also says never for the plain-user round. One walker doing both has already read it. Add: "One walker doing both does the plain-user round first and opens the guide only after; or use two walkers."

#### Optional

**15.** `mockups-on-the-real-app.md`: "What a later ruling requires still goes in" drops D1478's "named and shown beside it". Add "and is named".

**16.** `.ib-day:not(.is-out)`: Inputs calendar days never carry `is-out`, so that part does nothing. Drop it.

The other working-guide edits match his words. I found no other contradiction, dropped safeguard or bulk worth cutting.

# Round 3 — the fixes read, 23 Dec 26, each reader blind to the other

Read: commit 63d9126cc against 410bc90d9, exported copies, HANDOFF's job blocks withheld. The host checked each finding in
the code or on the running app before changing anything.

**Taken:** both readers' dates of a filed input, the 2027 bidding advice, the bell for a member (and a holiday's questions);
Opus's 90-second limit a test, the `Guide:` line where only words changed, the medical, calendar and sign-off wordings;
Astra's named person on Approve and Refuse with nobody else's line lit, Upload going back to the form, the SANS no-fly day,
the OIL answer that leaves the names, All dates proved by the button and a July input, the sign-in's longer wait.
**Not taken:** the phone's **›** on the board (Astra 7, first half): both readers' round 1 fault was the wrong day
accepted, which is fixed; Opus calls what is left little harm. The count falling by one (Astra 1): the named line lit and
no other lit says the same, without a fixed number.

## Astra (GPT-6.3 Astra, high), round 3

I read an exported copy of `63d9126cc` with HANDOFF’s job blocks withheld. I saw no other round 3 report. Preparation time was not supplied.

First changed line in `ROUND3.diff`:
`-- Leave everything else as it was. What a later ruling requires still goes in.`

Last changed line:
`+    trap: 'An admin sees everyone\'s reports, in a list further down, not this one.',`

**Verdict — changes still needed.**

#### Must fix

1. **The wrong leave request can be approved or refused and the check still passes.** `routes.mjs:307–318` accepts the right decision on *any* line. Capture the chosen person and dates before pressing, check that same line afterwards and require the pending count to fall by one. `ApprovalsPage.tsx:457–460,557,593–610` provides all three.

2. **A course filed on the wrong dates passes.** `routes.mjs:247–252` checks Blade and CSE but never 22–23 July. A broken second date press can leave a one-day course. Open the newly added record and check both dates, person and type. Also explain that **Upload** returns to the form. Attach the document and press **Add** again (`InputWindow.tsx:1316–1324`).

3. **The bidding instructions still strand a reader in 2027.** `page.mjs:39–41` directs them to JAN–DEC 26, where every month is then locked (`OpenDatesSheet.tsx:48–55,224`, D1268). Specify that period for the historical examples only. For bidding choose a current or future period and a closed, enabled month. Pressing an already open month closes it.

#### Should fix

4. **The SANS instructions can end in refusal.** `routes.mjs:289` says choose the person and press Add. A no-fly day opens with nothing selected (`sansadd.ts:64`), and saving refuses that (`inputedit.tsx:352`). Tell the reader to choose OFT or AMT there. Check the fixed type reads SANS Availability as well as checking the date.

5. **The amendment warning overstates when signatures disappear.** `routes.mjs:203` says every subsequent change requires signing again. D2868 and D2895 expressly preserve names signed while an OIL question was open, even through later changes to that answer. State that exception.

6. **The bell advice misses two cases.** `routes.mjs:85`, `topstate.ts:83–105`. A member’s own unanswered OIL question can also open directly. An admin’s holiday questions can instead be collected under a notification. Explain both.

7. **Two checks still accept incomplete results.** `routes.mjs:118–123,265–272` never presses the phone’s forward arrow, and any input appearing passes All dates. Exercise both arrows independently. Require the range button to read **All dates** and Ranger’s 16 July appointment to appear. Clear existing filters when present.

8. **Slow sign-in can still fail unnecessarily.** `find-your-way.spec.ts:59,73–78` gives ordinary sign-in 20 seconds, but the sign-in route itself only ten. Give its result the same 20 seconds.

#### Round 1 accounting

| Reader | Fixed | Still broken | Fixed but broke something else |
|---|---|---|---|
| Astra | 1, 2, 3, 8, 9, 10 | 4, 5, 6, 7 | — |
| Opus | 1–3, 5, 7–9, 12–16 | 4, 6, 11 | 10 |

The separate red-warning publication example and populated/New Year fortnight tests were **not taken**. That leaves coverage gaps, though the corrected warning and controlled date address the original faults.

The changed working-guide lines preserve D4372–D4374 and the earlier safeguards. The read-only page comparison passed for all 39 routes.

**Rulings:** None this session.  
**Not checked:** Browser behaviour, GitHub timing or the live test-guard tally. No files changed.

## A fresh Opus 5.6 (high), round 3

I read an exported copy of 63d9126cc with HANDOFF's job blocks withheld.
- First changed line: `- Leave everything else as it was. What a later ruling requires still goes in.` (removed; its replacement adds "named and shown beside it")
- Last changed line: `trap: 'An admin sees everyone\'s reports, in a list further down, not this one.',`

I ran `page.mjs --check`: 39 routes, level. I started no browser, so timing points are from reading only. `routes.mjs` and `page.mjs` are in `raptor-port/scripts/find-your-way/`.

#### Must fix
None.

#### Should fix

**1. The new bell trap is wrong for a member.**
- It says "For an admin the bell first goes to what waits on him", and lists the OIL question.
- `bellTap` (`src/ui/topstate.ts`, the `oilHit` branch) sends anyone with an unanswered OIL question to that input's window. D769 has no admin limit. Only access requests and reports are admin-only.
- Failure: a member walker with a weekend duty presses the bell, gets the OIL question instead of the list, and calls it a fault. This is the member route.
- Fix (`routes.mjs`, `bell`): "An unanswered OIL question of your own opens first, for a member too. For an admin, a request for access opens Admin → Users and a new report opens Help before that. The scheduler board…"

**2. The `Guide:` line contradicts the NONE tier, where it is needed most.**
- `bug-check-order.md` §9 now says "at any size of check". Its §5 table says NONE is "Nothing", and `bug-check-checklist.md` line 114 says "**NONE:** nothing."
- §5 also says "Words only → NONE". Most routes press by selector and never compare the quoted label with the screen.
- Failure: "Publish day" is renamed. The tier is NONE, no `Guide:` line is due, every route stays green, and the page quotes a button that no longer exists.
- Fix: in both places write "nothing, but the `Guide:` line when words people see changed (D4372)". Say in the head of `routes.mjs` that the check does not read labels.

**3. The longer waits cannot work.**
- `find-your-way.spec.ts` allows 20 s for sign-in, 20 s to open a page and 20 s for the Tracker's chart. `gridAtRest` allows 15 s more.
- `playwright.config.ts` sets no test limit, so Playwright's default 30 s for the whole test applies. The spec never raises it.
- Failure: on a slow machine a route, most likely `publish-al` (about 14 actions), dies at 30 s with nothing wrong.
- Fix: `test.setTimeout(90_000)` at the start of each route test, as other long specs do.

**4. The 1 January 2027 advice cannot be followed for bidding.**
- `page.mjs`, "The date", says to choose JAN - DEC 26 before a Leave War route "and open bidding on a month not yet over". From that day every month of 2026 is over and disabled (`OpenDatesSheet.tsx`, `isPast`).
- Fix: "…before a Leave War route, except **Open a month for bidding**: do that in JAN - DEC 27, on a month not yet over."

**5. `file-input` never proves the dates.**
- It checks Blade and CSE only. If the second date press did nothing, a one-day input would still pass.
- Fix: on desktop add `:has-text("22 Jul"):has-text("23 Jul")` to the `#intbl` row (Start and End print day first). Keep the `.icard` proof as the `phone` proof.

#### Optional

**6. "Then as in the first route" misleads in `medical`.** Followed literally "from the person on", the reader sets Type to CSE and it is no longer medical. Fix: "choose the person and the dates, leave the type or pick another medical one, then **Add**; it asks for the document."

**7. `input-from-date` skips the person.** An admin's window opens on himself (`newInputSeed`), so going "from the type on" files it for him. Fix: "an admin chooses the person first".

**8. Publish trap timing.** The OIL list opens when a name is chosen in a sign-off box (`oilsign.ts`, `signPick`), not at **Publish day**. Fix: "On a day with an unanswered OIL question, choosing a name opens its list first."

#### Round 1 findings

**Astra**

| # | Status |
|---|---|
| 1 Publish advice | Fixed; matches D509 and D2612 |
| 2 Inputs list and date | Fixed: admin route, date held |
| 3 Day details | Fixed |
| 4 Filing an input | Fixed, except the dates (item 5) |
| 5 Leave War dates, waits | Fixed but broke something else (items 3 and 4) |
| 6 Approve / refuse | Fixed |
| 7 Wrong outcomes accepted | Fixed; **›** is still not pressed, little harm |
| 8 Tracker student | Fixed |
| 9 Page check on notes | Fixed |
| 10 Amendment route | Fixed; closing the board stays its own route, no harm |

**Opus**

| # | Status |
|---|---|
| 1 Publish trap | Fixed (nicety: item 8) |
| 2 All inputs | Fixed |
| 3 Member's Person box | Fixed |
| 4 1 January 2027 | Fixed but broke something else (item 4) |
| 5 Admin's reports | Fixed |
| 6 Bell | Fixed but broke something else (item 1) |
| 7 Flying seat | Fixed |
| 8 Note / Undo | Fixed |
| 9 "Gone" proofs, page errors | Fixed |
| 10 Unchecked words | Fixed (niceties: items 6 and 7) |
| 11 Red with nothing wrong | Grid wait and slow-machine rehearsal fixed; time limits still broken (item 3) |
| 12 Hand edit unchecked | Fixed |
| 13 `Guide:` line | Fixed for LOOK and §9; NONE now contradicts (item 2) |
| 14 Walker doing both | Fixed |
| 15 D1478 wording | Fixed |
| 16 Dead selector | Fixed |

The amendment trap is right: publishing clears the four names, and a later content change empties them again. Apart from item 2, the changed guide lines match D4372 and D4374, and I found no safeguard dropped. No line in this diff touches D4373.

**Not checked:** anything on a running app, whether all 39 routes pass, and the time they add to GitHub's run.
