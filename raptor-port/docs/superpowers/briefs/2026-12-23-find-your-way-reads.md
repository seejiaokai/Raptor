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
