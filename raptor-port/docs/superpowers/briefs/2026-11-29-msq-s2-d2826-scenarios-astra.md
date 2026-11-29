Astra’s independent scenario report, based only on this exported copy. No files changed; no browser walk performed.

**The main coverage limit:** this copy has no on-screen way to transfer a person between squadrons. “Transfer to Sqn” is deliberately absent until the Transfer step, under D2659. Creating a squadron and naming its first admin gives that admin Plan; it does not move his home.

Therefore S01–S13 below are **reserved midnight-move cases, currently NOT WALKABLE through the permitted controls**. They specify the required checks without prescribing forbidden data changes. The older drawing’s direct-storage setup must not be reused under D2955. This is a limit on the walk, not a defect finding.

**Common setup and evidence**

- Use a fresh browser with normal saving. Set the browser clock to **15 July 2026, 23:40, Singapore time**, and leave it running. Advance elapsed time through midnight with the browser’s clock facility, allowing timers to run; do not call the app’s midnight routines.
- Use one tab, signing out and in when changing people. Two live tabs do not provide shared, updating data in this build.
- Seeded sign-ins: Saber (master admin), `ad` / `a`; Hunter (142’s admin), `ad2` / `a2`; Kestrel (149’s admin), `ad9` / `a9`; Ranger (142’s member), `us` / `us`.
- Through Saber (master admin), create 150 under Admin → Squadrons, choosing Kestrel (149’s admin) as its first admin. Give Hunter (142’s admin) Plan of 149 and View of 150 through Users. Where needed, add Mako (150’s admin) through 150’s Users page. Verify every setup save before continuing.
- Create waiting requests through **Request access**, using distinct new sign-ins, before returning to the admin. Confirm that Bandit, the proposed new person, is not already on any roster.
- **P** below means: picture the starting state, the result, and the relevant close-up. On phones, also picture **every tap within about 100ms of finger lift**, leaving the pointer there, followed by the settled picture. Do not scroll an opened control into view before first proving that it opened visibly.
- For midnight cases, record across the boundary. A single settled picture cannot prove that a note appeared once, that it never appeared, or that the wrong squadron never flashed underneath.
- Run both widths in Chromium; repeat phone opening, closing, hidden-page and date cases in WebKit. Native keyboard motion and Safari’s bounce still need an actual iPhone look.
- Expectations attributed to **Brief 1** are the orchestrator’s specified readings, not additional owner rulings. In particular, its decisions override its older text about hidden forms and no-callsign wording.

**Numbered scenarios**

1. **S01 — Own move, named person; both; core; reserved.**  
   Required setup: Kestrel (made a master admin by Saber) moves Saber (master admin) from 142 to 150 from 16 July. This setup has no permitted control yet. Saber opens 142’s add form, types Bandit, initials BD, Pilot and CAT C, leaving Post in untouched. Cross midnight without pressing Add.  
   **EXPECTED:** 150’s Users remains available; the form closes; “+ Add a person” returns; exactly one note: **“You are 150’s from today, so Bandit was not added to 142.”** Nothing creates Bandit. D2826.  
   **Pictures:** P, midnight frames, all three rosters. **Lessons:** 1, 3, 8, 22, 29, 30.

2. **S02 — Own move removes Admin; both; core; reserved.**  
   Required setup: Saber (master admin) moves Hunter (142’s admin) to 150 from 16 July. Hunter types the same unfinished person on 142. Cross midnight.  
   **EXPECTED:** Hunter becomes a member of 150 and lands on **View-only Sched**; Admin disappears; the complete S01 note survives the page change once. No add occurs. D2826. Being a member at home does not mean only View-only Sched and Help are available.  
   **Pictures:** P, full landing screen including badge and squadron, note close-up. **Lessons:** 1, 3, 8, 22, 29, 30.

3. **S03 — Master admin working 149 when his home moves; both; core; reserved.**  
   Use S01’s move, but Saber (master admin) picks 149 before opening the form there. Type Bandit and cross midnight.  
   **EXPECTED:** the note says **“…Bandit was not added to 149.”** Its first number remains 150. The form closes even if the master admin can continue working 149. No person appears on either roster. D2826; Brief 1 decision (e).  
   **Pictures:** P with both the squadron in view and complete note. **Lessons:** 1, 3, 22, 29.

4. **S04 — Plan holder working 149 when his home moves; both; core; reserved.**  
   Use S02’s move. Hunter (142’s admin with Plan of 149) picks 149, opens its add form and types Bandit. Cross midnight.  
   **EXPECTED:** **“You are 150’s from today, so Bandit was not added to 149.”** Hunter loses his former Plan and cannot continue adding to 149. No person is added anywhere. D2826; the move’s ending of outside rights.  
   **Pictures:** P, landing navigation, note, rosters checked later by a master admin. **Lessons:** 1, 3, 22, 29.

5. **S05 — Completely untouched form; both; core; reserved.**  
   Repeat S01 and S02 without changing any box. Run once with Users visible and once after opening another Admin section; on phone also leave Users by “Back to categories”.  
   **EXPECTED:** the form closes silently at the move. Reopening, where permitted, gives a fresh form. No “no one was added” note merely because today changed. Brief 1 decision (c), interpreting D2826’s “half typed”.  
   **Pictures:** P and continuous midnight capture proving silence. **Lessons:** 1, 10, 22, 29, 30.

6. **S06 — No callsign, something else entered; both; core; reserved.**  
   Repeat both actors’ move setups. In separate runs change only initials; only seat; seat and CAT; only sign-in; or sign-in and Role. Leave callsign empty.  
   **EXPECTED:** exactly **“You are 150’s from today, so no one was added to 142.”** No blank name, guessed identity or older “new person” wording. D2902.  
   **Pictures:** P showing the changed box before midnight and complete note afterwards. **Lessons:** 1, 3, 22, 29.

7. **S07 — A date selection alone counts; both; core; reserved.**  
   Repeat both actors’ moves with every text box empty. Open Post in and deliberately select **15 July, already displayed**. Repeat with 18 July, and with 18 July followed by 15 July.  
   **EXPECTED:** all three produce D2902’s “no one was added” note. Choosing the displayed date is still choosing a date. D2902; Brief 1 date rule and the plan’s date-selection rule.  
   **Pictures:** P, selected date, midnight note. **Lessons:** 1, 16, 19, 28, 29, 30.

8. **S08 — Typed form hidden when the move lands; both; core; reserved.**  
   Repeat S01 and S02 with a callsign, then without a callsign but with another box changed. Open Data or Squadron config; on phone separately leave Users at the category list. Cross midnight, wait beyond two seconds, then return wherever permitted.  
   **EXPECTED:** the move note appears despite Users being hidden; returning does not resurrect the form or repeat the note. D2826/D2902; Brief 1 decision (g), which overrides its old silent-hidden-form pin.  
   **Pictures:** P, current section at midnight, first frame of return. **Lessons:** 1, 3, 10, 12, 22, 29.

9. **S09 — “Looks empty” and unusual names; both; edge; reserved.**  
   Repeat the move with separate variants: callsign typed then erased; every non-date choice restored to its opening value; spaces only in callsign; sign-in entered, Admin chosen, then sign-in cleared; a padded mixed-case callsign; a 14-character callsign; punctuation such as `A&B<One>`.  
   **EXPECTED:** restored opening values are silent; spaces or a retained hidden Role change count as changed but use “no one”; a nonblank callsign is trimmed, otherwise preserved and displayed as text. D2826/D2902; Brief 1’s changed-form rule.  
   **Pictures:** P including hidden Role preparation and literal note text. **Lessons:** 1, 16, 22, 29.

10. **S10 — Three unfinished pieces, one note; both; core; reserved.**  
    Before either actor’s move, open Ranger’s row, change his sign-in without saving; open a waiting request for Newface and change its details; open the add form and type Bandit. Repeat with Users hidden before midnight.  
    **EXPECTED:** when Users is shown, one note contains the row sentence, then Give access’s sentence, then the add sentence, each once. When Users is hidden, apply the row/Give access visibility rules separately; the add sentence is still owed under decision (g). D2730 Q13, D2826; Brief 1 batching rule.  
    **Pictures:** P, every prepared piece, complete wrapped note. **Lessons:** 1, 3, 10, 22, 29.

11. **S11 — A different press meets midnight; both; core; reserved.**  
    Prepare S10, plus another waiting request. In independent runs press the row’s **Save**, the open request’s final **Give access**, the other request’s **Refuse**, or **Add person**, at the midnight boundary. Use genuine timed presses; never suppress drawing or call an internal trigger.  
    **EXPECTED:** no stale add reaches another squadron; every owed sentence survives alongside the press’s own receipt/refusal in one batch. D2826, D2730 Q13; Brief 1 decisions (f), (i).  
    **Pictures:** P and boundary recording. **Lessons:** 3, 16, 22, 29, 30. If no pre-redraw press is reached, report that branch **NOT EXERCISED**.

12. **S12 — Fresh entry after Quals or a successful add; both; core; reserved.**  
    Run both move setups through Quals’ **“+ Add person”**. Separately, add one person successfully before midnight, then leave the emptied form untouched; repeat after typing a second person into it. Also revisit Quals and press its opener again while the form holds typing.  
    **EXPECTED:** Quals uses the same form; a repeated opener preserves current typing. The emptied form closes silently at the move; a second unfinished person gets his own note, never the previous person’s name. D2826; Brief 1 decisions (j) and fresh-entry rule.  
    **Pictures:** P, successful receipt, reset form, midnight outcome. **Lessons:** 1, 3, 12, 22, 29.

13. **S13 — Note placement, lifetime and recovery; both, phone emphasis; edge; reserved.**  
    Use S01/S02, then open Squadron config → **Duty templates…** over the hidden typed form. Cross midnight. Also run without a window, scrolled to the page’s foot. Capture the note, close the window by its available controls, return to Users and provoke an ordinary redraw. Finally sign out and sign in as another person.  
    **EXPECTED:** one passing note; phone top placement while a shell window remains up, foot placement otherwise. No repetition on returning, no old typing on reopening, no note carried into another person’s session. D2826; Brief 1 decisions (b), (g), security scope.  
    **Pictures:** P, top/foot, window and page underneath, next sign-in. **Lessons:** 3, 4, 5, 10, 12, 19, 22, 24, 30.

14. **S14 — Ordinary midnight, untouched; both; core.**  
    Sign in separately as Saber (master admin) and Hunter (142’s admin). Nobody moves. Open an untouched form before midnight and leave it visible.  
    **EXPECTED:** it remains open, Post in becomes **16 July**, and no move note appears. Close and reopen: still 16 July, all other boxes fresh. Brief 1 date rule; plan §1.3.  
    **Pictures:** P, date immediately before/after midnight and after reopening. **Lessons:** 1, 3, 22, 29, 30.

15. **S15 — Ordinary midnight, typed and date untouched; both; core.**  
    Both actors, separate runs, no move. Enter a complete valid person before midnight without touching Post in. After midnight has redrawn the date to 16 July, press Add. Repeat on 149 as Saber (master admin) and Hunter (Plan holder).  
    **EXPECTED:** the person joins the displayed squadron with Post in **16 July**, not 15 July; the form empties and stays open. Check the Leave War’s arrival date as well as Users and Quals. D308; Brief 1 date rule.  
    **Pictures:** P, receipt, roster, Quals, post-in reading. **Lessons:** 1, 3, 25, 29.

16. **S16 — Picked dates stay picked; both; core.**  
    Both actors, no move. Use separate fresh forms: select displayed 15 July; select 18 July; select 18 July then return to 15 July; select tomorrow, 16 July. Cross midnight and add a valid new person.  
    **EXPECTED:** each displayed and saved date remains exactly the selected day. Tomorrow becoming today does not erase the choice. D308; Brief 1 date rule.  
    **Pictures:** P, calendar choice, post-midnight box, saved post-in reading. **Lessons:** 1, 16, 19, 28, 29.

17. **S17 — Month and year boundaries; both; edge.**  
    Saber (master admin), no move. Start separate running-clock worlds on 31 July and 31 December shortly before midnight. In each, compare an untouched date with an explicitly selected date.  
    **EXPECTED:** untouched dates advance to the correct month/year; selected dates stay fixed; reopening shows the current day. All displayed dates remain readable. Brief 1 date rule.  
    **Pictures:** P, before/after date boxes and reopened calendar headings. **Lessons:** 1, 22, 27, 29.

18. **S18 — Press while yesterday is still painted; both; edge.**  
    Saber (master admin), no move. Prepare a complete valid person with untouched date. Time an ordinary tap around midnight and record the displayed date and result. Repeat with an explicitly chosen date.  
    **EXPECTED:** if the untouched box still shows yesterday at the post-midnight press, **“Bandit’s row changed while it was open, so nothing was saved. Open it again.”** No person is added. If already redrawn, S15 applies; a picked date follows S16. D2730 Q13; Brief 1 decision (f).  
    **Pictures:** P and boundary frames. **Lessons:** 3, 16, 22, 29, 30. An unreached timing branch is not a pass.

19. **S19 — Quals opens and reopens the same work; both; core.**  
    Saber (master admin), then Hunter (142’s admin), no move. From Quals press “+ Add person”; fill every box, including a chosen date. Return to Quals and press the same opener again. Cancel, revisit Quals, and press it once more.  
    **EXPECTED:** the second visit preserves the open form exactly; after Cancel, a new visit opens an empty form. No duplicate form or stale automatic reopening. D310/D322; Brief 1 decision (j).  
    **Pictures:** P before any scripted scroll, every field on both visits. **Lessons:** 1, 5, 10, 12, 28, 30.

20. **S20 — Cancel, Escape and the topmost popup; both; core.**  
    Saber (master admin), no move. Fill all boxes; Cancel and reopen. Repeat using Escape. Then open the Post in calendar over the form and press Escape; separately open Filter over it and press Escape. Finally open both a row and the add form in each order and close the most recent work.  
    **EXPECTED:** Cancel clears the add form silently; Escape closes the topmost eligible surface first, without also discarding the form underneath. Focus returns sensibly; an unrelated open piece is not accidentally cleared. D2598’s Cancel rule; Brief 1 closing rule; design guide’s keyboard rule.  
    **Pictures:** P, visible focus and underlying values. **Lessons:** 4, 14, 19, 28, 30.

21. **S21 — Repeated successful additions; both; core.**  
    Saber (master admin), no move. Add a Pilot without a sign-in, a WSO with a member sign-in, and personnel without CAT, using fresh unique names. Then create an admin with a sign-in. Leave initials blank in one run.  
    **EXPECTED:** each person appears once with the selected details. The button changes between **“Add person”** and **“Add person and sign-in”** appropriately. After each success the form remains open and empty, ready for the next person; no role/date leaks forward. D214, D225, D308, D322; Brief 1 reset rule.  
    **Pictures:** P, receipts, dots and Quals rows. **Lessons:** 1, 3, 9, 25, 27, 30.

22. **S22 — Refusals and recovery without changing the warned value; both; core.**  
    Both admins, no move. Try empty callsign, missing seat, missing CAT, taken callsign, 15-character callsign, then 14 characters. After each refusal, tap away, return and retype the same value before correcting it. Try a duplicate sign-in too.  
    **EXPECTED:** a visible reason, no partial person/account, form retained for correction. Examples: **“Type the callsign or name”**, **“Pick pilot, WSO or personnel”**, **“Pick the CAT”**; overlong names are explained, never truncated. The corrected add succeeds once. D226/D322; existing add validation.  
    **Pictures:** P, warning and corrected result. **Lessons:** 1, 3, 14, 16, 22, 30.

23. **S23 — Ordinary midnight while Users is hidden; both; core.**  
    Both admins, no move. Repeat untouched, callsign-only, other-box-only and picked-date forms. Hide Users behind another Admin section, behind the phone’s category list, and by visiting Quals. Stay away across midnight and beyond two seconds. Return directly; also return through Quals’ opener.  
    **EXPECTED:** the form’s existing values survive; untouched date reads 16 July, selected date stays selected; no move note. Check the first returning frame without scrolling. Brief 1 date rule and decision (j).  
    **Pictures:** P, departure, hidden page, first return. **Lessons:** 1, 10, 12, 22, 29, 30.

24. **S24 — Search, filters and folds beside unfinished work; both; core.**  
    Saber (master admin), no move. Keep a typed add form open while searching for a matching and nonmatching callsign, setting Seat/CAT/Role filters, using both clearing controls, and opening/closing Archived. Repeat with a row and Give access open.  
    **EXPECTED:** the list reflects search/filter choices; those controls do not save or silently rewrite the new person. The form remains usable; all side-by-side boxes align. Record unavailable later-stage group/jump controls separately, not as failed presses. D322/D2730; existing list contract.  
    **Pictures:** P and measured neighbouring controls. **Lessons:** 3, 4, 9, 17, 23b, 27, 28, 30.

25. **S25 — Each neighbouring action leaves the add independent; both; core.**  
    Saber (master admin), no move. Prepare a changed existing row, a changed Give access form, and a typed add form. In separate runs: save the row; complete Give access; refuse a different request; add the new person; cancel each piece. Also replace one open row/request with another.  
    **EXPECTED:** only the requested action saves; every receipt remains visible. Other valid work is not accidentally reset. Replacing a row or request drops that replaced piece silently and never saves it. D2821; Brief 1 decision (i) and separate-work rule.  
    **Pictures:** P before/after every action, including retained boxes. **Lessons:** 1, 3, 4, 22, 30.

26. **S26 — Unrelated Undo/Redo with the form open; both; edge.**  
    Saber (master admin), no move. Save an ordinary editable account change, then type a new person. Press the top bar’s Undo and Redo for the saved change. Separately complete an add and inspect Undo.  
    **EXPECTED:** Undo/Redo affects the saved account change, not the unfinished person; it does not manufacture a move note. Adding a person is not undone by the top bar; its disabled state explains why. D148/D350; the plan’s unrelated-Undo pin.  
    **Pictures:** P, account result, retained add values, Undo’s reason. **Lessons:** 1, 3, 22, 30.

27. **S27 — Deliberate squadron/view switch; both; core integration check.**  
    Saber (master admin), then Hunter (Plan holder), no scheduled move. Type an add on 142; deliberately pick 149. In separate runs switch to member view, and use a bell action that brings another squadron into view.  
    **EXPECTED under D2825:** the deliberate switch closes unfinished work silently; no D2826 midnight sentence. Returning opens no old draft. **This removal of blocks belongs to the separate guard-rail step, which Brief 1 says is not yet built:** report the dependency distinctly from this change.  
    **Pictures:** P, destination and return. **Lessons:** 1, 3, 10, 12, 23, 30.

28. **S28 — Sign-out and the next person; both; core.**  
    Saber (master admin), no move. Leave all three pieces changed. Logout, answering any real question shown; sign in as Hunter (142’s admin), then Ranger (142’s member), then back as Saber. Repeat immediately after a validation note.  
    **EXPECTED:** no draft values or previous person’s passing note cross the sign-in boundary; the member has no Admin add route; no abandoned person is saved. Brief 1 security scope; D166/D322.  
    **Pictures:** P, each new session and reopened form. **Lessons:** 1, 3, 10, 22, 30.

29. **S29 — Rights lost at midnight without a transfer; both; core.**  
    Through Saber (master admin), use the Leave War: Hunter’s day → more actions → Post out → **Overseas Sqn**, dated 16 July. Keep Saber active so Hunter is not the last admin. Sign in as Hunter, type an add, and cross midnight.  
    **EXPECTED:** the posting archives/suspends Hunter and ends access; the add is not saved. No **“You are 150’s…”** sentence: his home did not move to 150. Closure on redraw is silent for the add under Brief 1 decision (d); posting/session messages remain legitimate. D290/D306; Brief 1 (d).  
    **Pictures:** P, saved posting date, midnight session outcome, absent proposed person. **Lessons:** 1, 3, 22, 29, 30.

30. **S30 — The three kinds of admin; both; core plain-user check.**  
    No move. Compare Saber (master admin), Kestrel (149’s own admin), and Hunter (142’s admin with Plan of 149) on 149’s Users. Open Add, a member’s row, and an admin’s row; expand **“What each role allows”**.  
    **EXPECTED:** Hunter can add a member, but cannot make a 149 admin or pass on Plan. The protected sign-in says **“Only 149’s own admins or a master admin can change a 149 admin’s sign-in.”** Saber and Kestrel have their ruled rights. D2730 Q8, D2626, D2907.  
    **Pictures:** P, choices, explanatory lines and roles fold. **Lessons:** 1, 3, 12, 17, 22.

31. **S31 — Waiting for access, end to end; both; core plain-user check.**  
    Create requests through Request access: one new person, one person already on the roster without a sign-in, and one to refuse. Sign in as Saber (master admin). Open Give access, switch **New person / On the roster**, inspect preserved entries, Cancel and reopen; then complete each decision.  
    **EXPECTED:** only the chosen request is answered; the correct person receives the sign-in; New person asks Post in; Refuse creates nobody. Receipts name the acted-on sign-in. D204/D214/D322.  
    **Pictures:** P, waiting rows, both modes, receipts, successful sign-in. **Lessons:** 1, 3, 12, 16, 17, 23, 25.

32. **S32 — Archive, rename and Restore; both; core plain-user check.**  
    Saber (master admin), no move. Add a disposable person, archive him, open Archived, rename with Save name, and Restore with a chosen date. In a fresh variant, reuse an archived callsign for a new person, then attempt Restore of the old one and use a different name.  
    **EXPECTED:** archive/restore dots and membership match; a taken callsign is refused; Restore as keeps the chosen date; saved rename does not erase it. D286/D295/D308/D322.  
    **Pictures:** P, conflict line, dates, both resulting people, Quals. **Lessons:** 1, 3, 16, 17, 23, 25, 29.

33. **S33 — Suspend, Enable and two-tap Delete; both; core plain-user check.**  
    Saber (master admin), no move. Suspend and enable a disposable account. Repeat Enable and Restore of a 149 admin as Hunter (Plan holder), with another own admin retained. Test Delete’s first tap followed by Cancel, another row, reopening, and finally its confirming second tap.  
    **EXPECTED:** Enable/Restore returns the existing role; it is not treated as making an admin. First Delete tap alone deletes nothing; backing out disarms it; confirmed deletion removes only its named person/account. D2903/D287/D322.  
    **Pictures:** P, role, confirmation and final lists. **Lessons:** 1, 3, 16, 19, 23, 30.

34. **S34 — Bell destinations and no phantom notification; both; core.**  
    Create an actual access request and an actual scheduled posting through controls. As the appropriate admin, open their bell entries; compare with opening the same request/row directly. Repeat with unrelated add typing present.  
    **EXPECTED:** each entry opens its ruled destination; cancelled/refused adds produce no “person added” bell event. A personal account-status line opens nothing; a “Given Plan” admin line follows its separately ruled destination. D216/D2730 Q4/D2251. For future transfer runs, check D2808/D2908’s legitimate Plan-ended line separately from the passing note.  
    **Pictures:** P, entry before tap, first landing and target. **Lessons:** 3, 10, 12, 22, 23, 28, 30.

35. **S35 — What actually survives a reload; both; core.**  
    Both admins, no move. Complete one add, cancel another, and provoke a refused third. Wait for saving, reload through the browser and sign in again. Search Users and Quals in every relevant squadron; sign in using the newly created account.  
    **EXPECTED:** only the completed add survives, with correct squadron, role and post-in date. Cancelled/refused attempts leave no person or usable sign-in. No old form or transient note reappears. D166/D308/D322; Brief 1 security scope.  
    **Pictures:** P, saved-before/reopened-after pairs and sign-in result. **Lessons:** 1, 3, 10, 22, 25.

36. **S36 — Phone reach, longest content and desktop scaling; both; edge.**  
    Saber (master admin), no move. Exercise the form with a 14-character name, long sign-in, displayed Role, long date and validation message. Tap every editable box; open/close calendar and Filter; scroll to the page’s foot and back, slowly and with ordinary flicks. Repeat desktop in real windows started at 125%, at neighbouring heights.  
    **EXPECTED:** fields, Add and Cancel remain readable and reachable; the opener and submit button are not both shown; no pinned content becomes transparent; no popup first opens off-screen; neighbouring buttons retain their intended positions. D2726; design guide and lessons below.  
    **Pictures:** P, keyboard-open views, top/foot, measured pairs and first frames. **Lessons:** 2, 5, 6, 9, 14, 15, 17, 20, 21, 23b, 24, 27, 28, 30, 31.

**State table**

In each cell, **before → after** identifies the checks on both sides of midnight. “Hidden” includes another Admin section and the phone’s category list. It is different from merely scrolling the still-visible Users section out of the viewport.

All entries in this first table require the unavailable transfer setup.

| Add form’s state | Saber, visible | Saber, hidden | Hunter, visible | Hunter, hidden |
|---|---|---|---|---|
| Nothing changed; date untouched | S05 → S05 | S05 → S05 | S05 → S05 | S05 → S05 |
| Callsign changed; date untouched | S01 → S01 | S08 → S08 | S02 → S02 | S08 → S08 |
| Only other boxes changed; date untouched | S06 → S06 | S08 → S08 | S06 → S06 | S08 → S08 |
| Date selected; every other box empty | S07 → S07 | S07/S08 → S07/S08 | S07 → S07 | S07/S08 → S07/S08 |
| Callsign changed and date selected | S01/S07 → S01/S07 | S08 → S08 | S02/S07 → S02/S07 | S08 → S08 |
| Other boxes changed and date selected | S06/S07 → S06/S07 | S08 → S08 | S06/S07 → S06/S07 | S08 → S08 |
| Non-date values returned to opening values | S09 → S09 | S09/S08 → S09/S08 | S09 → S09 | S09/S08 → S09/S08 |
| Successful add has emptied the form | S12 → S12 | S12/S08 → S12/S08 | S12 → S12 | S12/S08 → S12/S08 |

A “nothing changed, but date selected” state is not a separate empty state: it is the **date-selected** row, even when the chosen day equals the displayed day.

The ordinary-midnight comparison is executable:

| State | Visible before → after, both actors | Hidden before → after, both actors |
|---|---|---|
| Untouched form and date | S14 → S14 | S23 → S23 |
| Callsign, untouched date | S15 → S15 | S23 → S23/S15 |
| Other boxes only, untouched date | S23 → S23 | S23 → S23 |
| Date selected, no callsign | S16 → S16 | S23 → S23 |
| Callsign and selected date | S16 → S16 | S23 → S23/S16 |
| Other boxes and selected date | S16/S23 → S16/S23 | S23 → S23 |

Every applicable cell must read more than the note:

| Reading to check | Cover |
|---|---|
| Form present/closed; correct opener and submit label | S01–S08, S14, S19–S21 |
| Callsign, initials, seat, CAT, sign-in and Role retained/reset correctly | S06, S09, S19–S25 |
| Role hidden when sign-in is blank, without mistaking hidden values for untouched work | S09, S21 |
| Post in displayed, deliberately chosen, and actually saved | S07, S14–S18, S23, S32, S35 |
| Squadron in view, current home, badge and available pages | S01–S04, S27–S30 |
| Exact note, number of appearances, sentence order and placement | S01–S13, S18 |
| Validation, recovery and keyboard position | S20, S22, S36 |
| Roster, Quals, account and Leave War agree | S15–S16, S21, S31–S35 |
| No abandoned-add bell entry or Undo step | S26, S28, S34–S35 |

**Every place to inspect**

| Place | Must show / must not show | Scenarios |
|---|---|---|
| Passing note at the foot | Correct complete sentence, once; no text clipped below the screen | S01–S12, S18 |
| Phone top while a shell window is up | Same note visibly above the window, without covering needed controls | S13 |
| Users add area | Form closes or stays as specified; only one add action shown | S01–S25 |
| Page under a popup/window | Correct squadron and section; no stale draft, wrong row or accidental saved change | S13, S20, S24, S36 |
| Users roster and search | Completed person exactly once; abandoned person absent in 142, 149 and 150 | S01–S04, S15, S21, S35 |
| Quals | Same saved identity, seat and CAT; no abandoned person; its opener reaches the shared form | S12, S19, S21, S35 |
| Leave War | Post-in date agrees with the chosen/displayed date; no stint for an abandoned add | S15–S16, S32, S35 |
| Sign-in | Works only where an account was successfully created; no accidental privileged account | S21, S28, S30–S35 |
| Bell | Legitimate request/posting/access notifications remain; transient discarded-add warning does not become a saved notification | S28, S34 |
| Top bar’s Undo/Redo | No unfinished-add step; completed add not undoable under D350; unrelated changes remain independent | S26 |
| Hunter’s landing page | 150’s View-only Sched, member badge, no Admin, move note still visible | S02, S04 |
| Next signed-in person | No prior draft or passing note | S13, S28, S35 |

**Plain-user round**

Run this after the change-specific checks, once at each width. Use disposable people and requests made through the app.

1. Enter Admin → Users directly, and through Quals → “+ Add person”. On phone use Back to categories and return. Check the page begins in the expected place.
2. Search, clear search, open Filter, set and remove each available kind of tick, use **Clear all** and the list’s **Clear**. Close Filter through its button, outside press and Escape.
3. Open Add; exercise every field and each seat; show/hide Role through the sign-in box. Open Post in through its available mouse/touch and keyboard routes; choose dates and dismiss the calendar. Cancel and Escape, then reopen.
4. Add people with and without sign-ins, including a future post-in. Follow through Users → Quals → Leave War → actual sign-in. Complete the next add without first closing the form.
5. Open an ordinary row, another row and the signed-in person’s own row. Check **“Your own row can’t be opened.”** Edit permitted values; expand/collapse “What each role allows”; Save, Cancel and Escape. Give a sign-in to someone without one.
6. Open Give access; switch both modes; choose a roster person; edit a new person; pick Post in; Cancel, reopen and complete. Open another request instead, and Refuse a separate request.
7. Suspend/Enable, Archive, open/close Archived, Save name, Restore and Restore as. Exercise the taken-callsign refusal and recovery. Follow the “check quals and CAT” return journey.
8. Arm Delete, back out through each available exit, reopen and confirm a disposable deletion. Verify that the first tap and abandoned confirmation changed nothing.
9. Open/close the bell; follow a real request and posting entry; compare each with its ordinary direct opener. Exercise Undo/Redo for an eligible saved change and inspect the explanation for an ineligible add.
10. Change Admin sections, revisit Quals, Logout and sign back in. Check saving through a reload. Record any ruled but unavailable future control as unavailable; do not invent its route.

**Lesson coverage**

| Lesson | Coverage or reason it does not apply |
|---|---|
| 1 | Both state tables, including all displayed readings. |
| 2 | S36 slow scrolling and ordinary phone flicks. |
| 3 | P throughout; receipts, silence and downstream results explicitly checked. |
| 4 | S13, S20, S24: press reachable page controls behind open surfaces. |
| 5 | S19, S36: opened/lifted controls checked against keyboard, bars and notes. |
| 6 | S36; native pickers, keyboard, bounce and toolbar folding require the iPhone look. |
| 7 | No new mechanism steering phone motion is specified here; native motion remains unproved by emulation. |
| 8 | S01/S02 compared with question 25’s drawings, using D2826’s replacement wording and no draft labels. |
| 9 | S21/S24/S36 measure Pilot, WSO and personnel rows and paired fields. |
| 10 | S08, S13, S19, S23, S28; hidden state, idle wait and first returning frame. |
| 11 | No selection reading here is based on which month fills most of a viewport; date/year boundaries are S17. |
| 12 | S13, S19, S23 and the plain-user round cover direct and Quals routes. |
| 13 | No pinch belongs to Users’ add form. Quals’ existing pinch is outside this change; do not claim it tested. |
| 14 | S36 taps every actual text/date box, including the conditional Role route’s surrounding fields. |
| 15 | S36 checks top-bar coverage while scrolling and while controls are pressed. |
| 16 | S07, S16, S20, S22, S32 repeat the displayed value after leaving and re-entering. |
| 17 | S20/S24/S30/S36 exercise folds, conditional controls and filters both ways. |
| 18 | This change neither prints nor downloads; Quals Export is not part of its add-person route. |
| 19 | S07/S13/S20: calendar, Filter and shell window closed through their own available exits. |
| 20 | S36 includes ordinary/quick/short scroll gestures and a second action before settling. |
| 21 | P does not claim real-iPhone equivalence; native-only behaviour is named above. |
| 22 | Midnight recordings and first-frame pictures judge painted text and actual visibility. |
| 23 | S19/S31/S34 compare indirect openers with their ruled ordinary destinations. |
| 23b | S21/S24/S36 inspect the whole picture, especially Seat/CAT and Add/Cancel alignment. |
| 24 | S13/S36, page foot and back; real Safari bounce remains an iPhone check. |
| 25 | S15/S21/S30/S31 create people through both add routes, all seat types and permitted squadron roles. |
| 26 | No drag or pinch is introduced. S36 verifies actual scroll and hit positions, not merely changed figures. |
| 27 | S17/S21/S24/S36 measure neighbours as words, fields and form height change. |
| 28 | Every phone opener uses P before any automatic scrolling or subsequent press. |
| 29 | S01–S18/S23/S29; both staying open and reopening across midnight. |
| 30 | P applies to every phone tap, including setup and closing taps. |
| 31 | S36 uses real desktop windows at 125%; apply the inner-scroll checks wherever an opened surface fits itself to the screen. |
| 32, present in the full lesson list | Keep owner rulings separate from Brief 1’s readings; explicitly test empty/changed, visible/hidden and chosen/untouched date pairs. |

**Missing or understated in Brief 1 §7’s test list**

- A permitted on-screen transfer setup; its unit-test move helper cannot establish browser-walk coverage.
- The hidden-form expectation needs correction: decision (g) requires the add note; the old pin says silence.
- D2902’s final no-callsign sentence must replace the draft expectation and “awaiting wording” test description.
- Each non-callsign field needs coverage, including initials and a Role retained after its sign-in box disappears.
- Typing back to the opening values, spaces-only names, trimming, punctuation and maximum-length note text.
- Picked-today, picked-tomorrow-becoming-today, future date, and date moved away then back.
- Plain-midnight stale-date presses distinguished from own-move presses, without forcing an impossible browser interval.
- Both actors’ hidden-form cases, including the phone’s category screen and return after idle.
- Repeated Quals opening while the form is typed, and fresh opening after Cancel.
- A second person typed after a successful add, so the next note cannot reuse the first person’s name.
- Row Save, Give access and Refuse beside an invalidated add, including preservation of the press’s own message.
- Three-message wrapping and placement on a narrow phone, with and without a shell window.
- Repeated redraws and reopening after closure, checking both duplicate notes and resurrected typing.
- Cancel/Escape ordering with calendar, Filter and another open piece.
- A reachable non-transfer loss of access, such as a scheduled overseas posting.
- No phantom person, sign-in, stint, bell notification or Undo step after an abandoned add.
- Actual saved post-in dates checked after reload and on the Leave War.
- The full everyday Users round and first-frame phone evidence, beyond text assertions.
- Explicit separation of the still-pending D2825 guard-rail work from this change’s results.

**Walk: not run; scenario design only. S01–S13 remain unwalkable under the permitted setup rules. Rulings: none this session.**