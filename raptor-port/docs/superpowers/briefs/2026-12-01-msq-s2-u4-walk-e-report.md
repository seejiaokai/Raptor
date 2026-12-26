Model: Opus 5.5 (claude-opus-5-5)

# Walker E: U4's walk, desktop 1536×864 in a Chromium started at 125% (port 4748)
Build: `D:/wt/a225-u4/raptor-port/dist`, bundle index-C6syM5J8.js. Every run checked it was serving that bundle. I stopped my server by its port when I finished.
Worlds were made by presses on my own port from chat 224's kit (my copies; the originals are unchanged). I never used `?fresh=1`, never wrote the browser's storage by hand, never used developer tools and never changed the clock. Each scenario ran in a fresh browser context started from a saved world, so no run's writes reached another run.
- `world.json`: the base world.
- `wait.json`: Nova and Blaze each asked for 149.
- `both.json`: those two requests plus Merlin archived.
- `u26.json`: as `both.json`, plus walkreq@mail asking for 142, so Hunter and Saber have a bell line about 142.

Console errors, page errors and failed requests (4xx): none in any run (the "errs" line was empty every time).

## Results

**PU-D: PASS**, all 11 steps plus "throughout".
- Step 1, the page top to bottom: the top row (search, Filter, "+ Add a person"); "Waiting for access" with "Nobody is waiting for access."; a rule; "People · 10" with 11 rows A to Z; a rule; "▸ 142 · 61 people"; "▸ 150 · 1 person"; no Archived line.
- Step 2: "People · 10" is a plain heading. Pressed at its left edge and its middle, nothing changed. It is not a button, has no tab stop and has the plain cursor.
- Step 3: 142 opens to 61 rows and closes; 150 opens to 1 row and closes.
- Step 4: Filter closes with its own button, with a press outside and with Escape. After the button and after Escape the keys are back on Filter. After the outside press the keys are on the page body.
- Step 5: Pilots gives "Filter · 1" lit and "Showing 6 of 11 · Clear", and the panel stays open. The line's Clear removes both.
- Step 6: "Osprey" leaves only the top row, "People · 10", the column heads and Osprey.
- Step 7: deleting the letters brings the whole page back.
- Step 8: Osprey's row opens and Cancel closes it. Kestrel's own row has the "you" tag, its button is disabled, a press opens nothing, and its hint reads "Your own account — another admin can change it". The hover tooltip itself is not painted in a headless picture; I read the hint from the button.
- Step 9: Add opens and its opener leaves the top row. Cancel closes it and the keys go back to "+ Add a person".
- Step 10: archiving Merlin gives "People · 9" and "▸ Archived · 1" straight after the list, with one rule after it and no rule between People and Archived. The fold opens, the row opens and closes, and the fold closes.
- Step 11: Post in set to Thu 3 Dec 26, then Restore: the Archived line goes, "People · 10", and the note "Merlin restored — he'll be asked to check his quals and CAT".
- Throughout: no sideways scroll. The top bar is opaque at scroll positions 300 to 3482 (painted by its own gradient).
- Pictures: PU-1-page, PU-2-people-pressed, PU-3-142-open, PU-3-150-open, PU-4-filter-open, PU-4-filter-closed-esc, PU-5-pilots, PU-5-cleared, PU-6-osprey, PU-7-cleared, PU-8-osprey-open, PU-8-own-row-hover, PU-9-add-open, PU-10-merlin-archived, PU-10-merlin-archived-open, PU-11-restored, PU-12-scrolled-topbar.

**U26: RECORD** (KR is not built). Its two firm lines PASS.
- Coverage: Hunter, five kinds of unfinished work × in view or hidden by "zzqq" × five presses (squadron pick, member-view switch, another page, the bell, Undo), plus "Edit on 142 →". Saber, the five kinds hidden × pick, page and bell, plus "Edit on" (57 runs).
- The five kinds:
  - Osprey's whole row with walk9@mail typed;
  - Ranger's short row with None picked;
  - Merlin's archived row with "Walkmerlin" typed;
  - the Add form with Walkadd / WA;
  - Nova's Give access with initials NX.
- **Squadron pick, member-view switch and the bell are refused** for every kind, in view and hidden. No dialog appears; a note says why:
  - a row: "Blocked: save or cancel the open row, then pick 142." (or "…then switch to the member view." or "…then press the bell again.");
  - the Add form: "Blocked: add or cancel the new person, then …";
  - Give access: "Blocked: finish or cancel giving access, then …".
  - Each time the squadron (149), the page and the search ("zzqq" or empty) stay as they were and the work stays. Hidden work comes back when the search is cleared.
- **"Edit on 142 →" with Ranger's changed short row is also refused**, but its note reads "Blocked: save or cancel the open row, then pick 142." It names a pick, not the link that was pressed.
- **Another page (Quals in the top bar) is never refused.** There is no note, and every kind of work is dropped without a word: back on Users the row is closed, the Add form shut and emptied, Give access shut, and the search is cleared.
- **Undo** (after Hunter's earlier saved change, Osprey given View of 142):
  - Osprey's own row open in view: the note is "Osprey's row changed while it was open, so nothing was saved. Open it again." The row closes and the typing is dropped. Redo lit up, so the Undo did happen.
  - The same row hidden by "zzqq": the note is "Undid: View of 142 given · Osprey". The hidden typing is then dropped with no word; clearing the search shows no row.
  - Every other kind: the Undo is done and the work stays.
- Firm lines: PASS. Opening Condor over Osprey's changed row opens it with no question, and Osprey reopens as us9. Opening Blaze's Give access over Nova's changed one opens Blaze's only, and Nova's reopens as NV.
- Clearing without navigating brings hidden work back (U22–U24 hold), as above.
- An opened but unchanged row: a pick is not blocked, there is no note, and the row is gone on return. Hidden by "zzqq", the search "zzqq" is kept across picking 142 and back to 149.
- Pictures: U26-<user>-<kind>-<view|hidden>-<press>-{1-after-press,2-back-on-149,3-cleared}.png (171), plus U26-firm-1-another-row-opened, U26-firm-2-other-request-opened, U26-unchanged-row-in-view-pick, U26-unchanged-row-hidden-pick.

**U27: PASS**
- Both doors open the same form, with the same six labels. The form is on screen at scrollY 0 with the keys in Callsign/Name, before any scroll or typing. Quals' "+ Add person" lands on 149's Users.
- Walkpa (Pilot, CAT C, walkpa@mail, Member, Post in 4 Dec) added with "Walkpa" typed: the note reads "Walkpa added — walkpa@mail can sign in now"; "People · 11"; his row shows "posting in 4 Dec".
- Walkwb (WSO, CAT B, no sign-in) added with "zzqq" typed: the button reads "Add person" and there is no Role box. The note reads "Walkwb added to the roster — set flight and quals on the Quals page", and "Nobody matches." stays alone.
- Walkgc (Personnel; CAT greyed, reading "None — personnel"): "People · 13". Cancel adds nobody.
- Quals: initials WP, WW and WG. The Pilots, WSOs and Personnel tabs list each man under his own seat. CAT reads C and B.
- Walkpa signs in as "Walkpa · Member" on 149.
- Saber adds Walk150 on 150: "People · 2". On 149's page, "Walk150" finds him under "▾ 150" only.
- **C1, the form after each add: it stays open and emptied** (callsign, initials, seat, CAT and sign-in blank; Post in back to today). Its opener stays out of the top row. This matches what the page's code intends (A's expectation).
- RECORD, the row with no sign-in: "no sign-in · WSO · CAT B", a grey Sign-in dot (title "No sign-in") and a green Roster dot.
- RECORD, Leave War: Walkpa's row is hatched up to his post-in date. Walkrb in U29, posted in one day earlier, has exactly one hatched cell fewer, so the Leave War counts from the chosen Post in.
- Clean-up: all four deleted.
- Pictures: U27-1-users-door, 2-quals-door, 3-walkpa-added-search, 4-walkwb-added-zzqq, 5-walkgc-added, 6-cancelled, 7-walkwb-row, 8-quals-walkpa, 9-leavewar-walkpa, 10-walkpa-signed-in, 11-saber-150-added.

**U28: PASS**
- Step 1: "Give sign-in" with walkdx@mail and Member gives "Walkdx can sign in now", and he signs in.
- Step 2: Hunter changes the sign-in to walkdy@mail and the 142 line to View together; Save gives "Saved", and both show on reopening. Cancel and Escape each save nothing; after Escape the keys land on the row's button.
- Step 3: "What each role allows" opens, closes and reopens; the table has 9 rows (Member, Admin, View, Plan, Master admin), and the typed sign-in is kept.
- Step 4: Suspend gives "Walkdx suspended". RECORD of the dots: Sign-in red ("Sign-in suspended"), Roster green. He is still found by the search.
- Step 5: signing in while suspended shows "Your access is suspended … Ask an admin to enable it when you're back." Enable gives "Walkdx can sign in again", and he signs in with no extra note.
- Step 6: Hunter on Kestrel's row: the sign-in box is read-only, greyed (opacity 0.42), with "Only 149's own admins or a master admin can change a 149 admin's sign-in."
- Step 7: Hunter on Osprey: Admin is greyed, with "Only 149's own admins or a master admin can make an admin of 149."
  - RECORD: on Kestrel's row Hunter's Role box is **not** greyed; Member can be picked.
  - I followed it one press further in a throwaway world: Save is refused with "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another."
  - Whether Hunter could demote a 149 admin who is not the last one is untested: a lead for the host.
- Step 8: own rows tagged "you" and not openable: Hunter on 149 and on 142, Saber on 142, Kestrel on 149.
- Pictures: U28-1-give-signin, U28-1-walkdx-signed-in, U28-2-hunter-two-changes, U28-2-reopened, U28-2-after-cancel-and-escape, U28-3-roles-table, U28-4-suspended-searched, U28-5-refused, U28-5-enabled-signed-in, U28-6-hunter-on-kestrel, U28-7-hunter-on-osprey, U28-8-hunter-own-row, U28-8-saber-own-row, U28b-hunter-picks-member-for-kestrel, U28b-after-save.

**U29: PASS**
- Step 1: Archive gives "Walkra archived — his sign-in is suspended". "People · 10" (was 11), "▸ Archived · 1", and he is refused at sign-in.
- Step 2: his callsign typed shows only "▾ Archived · 1", open on him.
- Step 3: the archived row has Callsign/Name, Post in, Restore, Delete and Cancel, and no Enable.
- Step 4: "Save name" gives "Renamed Walkrb", and the search finds him by the new name. The old "Walkra" still finds him through his own sign-in walkra@mail. The row stays open after Save name.
- Step 5: Post in Thu 3 Dec, then Restore: "Walkrb restored — he can sign in, and he'll be asked to check his quals and CAT", "People · 11", Archived gone. Leave War: see U27.
- Step 6: he sees "Welcome back, Walkrb — check your quals and CAT." "Check my quals" goes to Quals. A second archive and restore, then "Later": the note goes.
- Step 7: "Walkrb is taken on the roster — give him another callsign."; the box offers "Walkrb 2".
- Step 8: "Restore as Walkrc" gives two people. Walkrb is the new man with no sign-in; Walkrc holds walkra@mail and signs in as Walkrc.
- Pictures: U29-1-archived, U29-1-his-signin-refused, U29-2-search-walkra, U29-3-archived-row-open, U29-4-renamed-search, U29-5-restored, U29-5-leavewar-walkrb, U29-6-welcome-back, U29-6-check-my-quals, U29-6-later, U29-7-taken, U29-8-restored-as.

**U30: PASS**
- Step 1: one press shows "Tap again to delete Walkdl" and "Goes: his account, his Quals row, every day still to come. Days he flew keep his puck. Can't be undone."
- Step 2: Cancel, closing and reopening, or opening another row each disarm it.
- Step 3: armed, hidden by "zzqq", then cleared: no longer armed. The row is open again, showing Delete.
- Step 4: the same holds on the archived row.
- Steps 5–6: two presses give "Walkdl deleted". With his callsign still typed, exactly one "Nobody matches."
- Step 7: "People · 10", and the emptied Archived line goes.
- Step 8: Undo is greyed with "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting sheet's own Undo. A delete is final."
- He leaves Quals and the request's "On the roster" picker, which listed him before.
- Pictures: U30-1-armed-live, 2-disarmed, 3-after-hide-and-clear, 4-armed-archived, 4-archived-after-hide-and-clear, 5-deleted-callsign-typed, 7-cleared-counts, 8-undo-after-delete.

**U31: PASS**
- Step 1: Ranger's short row shows only the page squadron's line, Save and Cancel, for Saber on 149 and 150, Kestrel and Hunter on 149, and Mako on 150. "Edit on 142 →" shows for Saber and Hunter only.
- Step 2: None then Cancel keeps View. None then Save gives "Saved", and Ranger's squadron pick then offers only 142 and 150. View back gives "Saved", and 149 is offered again.
- Step 3: Kestrel gives the foreign admin Walkfa Plan of 149, and Walkfa reaches 149's Users.
- Step 4: Hunter on Walkfa's line: None, View and Plan are all greyed, with "Only 149's own admins or a master admin can give or end Plan of 149."
- Step 5: an unsaved None survives "zzqq" and a clear; Cancel leaves View.
- Step 6: the foreign short rows of member Ranger, admins Walkfa and Hunter, master Saber and no-sign-in Ace show no mail, no dots, no posting details, no boxes and no whole-row actions.
- Step 7, RECORD: Ace's sentence reads "No sign-in. Ask 142's admin to give him one first."; Cancel is the only button.
- Lead (RECORD): Saber's short row on 149 reads "149 Full access" and still offers a Save that has nothing to save (U31-6-master-Saber).
- Pictures: U31-1-{saber-149,saber-150,kestrel-149,hunter-149,mako-150}-ranger, U31-2-ranger-none-saved, U31-2-ranger-signed-in-no-149, U31-3-walkfa-on-149-users, U31-4-hunter-on-walkfa-plan, U31-5-unsaved-none-after-clear, U31-6-{member-Ranger,admin-Walkfa,master-Saber,admin-Hunter,no-sign-in-Ace}.

**U32: PASS on every expected line; one FAIL against the 23b rule (finding 1 below)**
- Keyboard: Tab reaches every box in Add, in Give access in both modes, on a whole row, a short row and an archived row. Hunter's read-only sign-in box on Kestrel's row is reached too.
- Calendar: a Post in calendar over Add, Give access and Archived closes by a picked date, by a press on the veil and by Escape. The form is intact each time and the keys go back to the date box.
- Filter over an edited row: the first Escape closes Filter (keys to Filter, typing kept); the second closes the row unsaved, and Osprey reopens as us9.
- A press outside Filter, on "+ Add a person" or on Condor's row: Filter closes and the pressed control acts once.
- Refusals, each showing a note while nothing is added and the other fields are kept:
  - "A callsign or name is at most 14 letters — use a short form" (also shown under the box);
  - "Osprey is already taken — callsigns must be unique";
  - "us9 already has an account";
  - "Pick pilot, WSO or personnel".
- After putting each right, the add succeeds ("Walkrf added — walkrf@mail can sign in now") with no stale warning.
- RECORD (the gap already filed): the keys land on the page body after Cancel and after Save.
- Pictures: U32-A-hunter-greyed-signin-focused, U32-B-{add,give,archived}-calendar-open, U32-C-filter-over-edited-row, U32-D-outside-press-add, U32-D-outside-press-row, U32-E-refused-{overlong-callsign,callsign-used,signin-used,missing-seat}, U32-E-put-right-added, U32-F-focus-after-cancel, U32-F-focus-after-save, U32b-add-normal, U32b-add-overlong, U32b-give-overlong.

**U44: PASS**
- Step 1: "Merlin" typed, then archived: "▾ Archived · 1" opens on him. Undo is greyed with the same words as in U30 step 8. Pressing it changes nothing, and the search keeps "Merlin".
- Step 2: with "zzqq" typed, Undo is the same. Restore gives "People · 10" with Merlin.
- Step 3: with "Ranger" typed, his short row None, then Save gives "Saved". Undo ("Undo — View of 149 ended · Ranger") gives "Undid: View of 149 ended · Ranger". The search stays "Ranger", the page shows "▾ 142" on Ranger alone, and his row reads "also views 149" again with View pressed.
- Pictures: U44-1-undo-after-archive, U44-1-page-after-archive, U44-2-undo-with-zzqq, U44-2-restored, U44-3-undone-search-kept.

## Findings (FAIL), for the host to reproduce
1. **Lesson 23b: the Callsign/Name and Initials boxes leave one line when the "at most 14 letters" warning shows.**
   - Presses: Kestrel on 149, "+ Add a person", type "Walkverylongname" in Callsign/Name. The same happens in Give access's New person (Nova, Callsign "Novaverylongname").
   - What showed: the warning wraps to two lines at 125%. The Initials box drops 34px below the Callsign box (tops 221.8 and 255.9 in Add; 345.2 and 379.3 in Give access).
   - Without the warning both tops are 221.8.
   - Likely cause: `.adm-2col` aligns its fields to the bottom (`align-items:flex-end`).
   - Probably older than U4; the host should check the base.
   - Pictures: U32b-add-normal, U32b-add-overlong, U32b-give-overlong, U32-E-refused-overlong-callsign.

## Leads (RECORD, not judged)
- U26: "Edit on 142 →" refused with the words "then pick 142", which name a different control.
- U26: another page (Quals) drops every kind of unfinished work and the search, with no note.
- U26: Undo silently drops a hidden draft of the very man it changes.
- U28: Hunter's Role box on a 149 admin is not greyed. Only the last-admin guard refused the Save.
- U31: Saber's short row offers a Save with nothing to save.

## Clashes on my run
- C1 (U27, and U32's put-right add): the form **stays open and emptied** after each add, Post in back to today, and its opener stays out of the top row (U27-3, U27-4, U27-5). This is A's expectation and the code's intent.
- C2, C3 and C4 are not on my run.

## Corrections to my own scripts (none is an app fault; each was re-run whole, and the counts above are the final runs)
- The PU top-bar read now counts a gradient background.
- Whole-section pictures are taken at the page top, because a full-page picture of a scrolled page draws the sticky bar in its middle.
- U27: Quals seat read from its tabs (the table groups by squadron role); the 150 man is correctly found under "▾ 150" on 149's page.
- U28: the refusal read from the suspended screen's own words.
- U29: the archive note's full words; the old callsign still finds him through his sign-in.
- U30: the curly apostrophe; the live man has no sign-in so the roster picker can offer him.

Walk: 305 pictures · 9 scenarios walked (PU-D, U26, U27, U28, U29, U30, U31, U32, U44), none NOT WALKED · 1 open finding (U32 lesson 23b) and 5 leads.

## Scripts
All in `D:/wt/a225-u4/raptor-port/scripts/handpass/n226/e/`:
- the library and worlds: e-lib.mjs, e-world.mjs, e-stage.mjs, e-stage2.mjs, e-stage3.mjs;
- the scenarios: e-pu.mjs, e-u26.mjs, e-u26b.mjs, e-u27.mjs, e-u28.mjs, e-u28b.mjs, e-u29.mjs, e-u30.mjs, e-u31.mjs, e-u32.mjs, e-u32b.mjs, e-u44.mjs;
- read-only probes: e-probe-cal.mjs, e-probe-bell.mjs.

Pictures are in `D:/wt/a225-u4/raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/e/`. Logs and results files are in `D:/wt/a225-u4/raptor-port/.tmp/n226-e/`: log.txt, u26.json.out.json and the per-scenario results files. Nothing committed, nothing pushed, no app or test file touched.