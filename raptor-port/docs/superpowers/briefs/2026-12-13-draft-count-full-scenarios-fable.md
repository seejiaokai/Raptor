# Scenario design — a fresh, blind Fable 5.2 (chat 378, 13 Dec 26), on the reading copy of commit b13ce9734 (D:/raptor-work/378/copy-scen, the branch's handoff block taken out); 36 tool uses, about 7 minutes; saved word for word from its hand-back

SCENARIO DESIGN — [DRAFT-COUNT-HANDOVER] FULL check. Designer: Fable 5.2 (claude-fable-5-2), fresh and blind. I read only D:/raptor-work/378/copy-scen (the brief whole, brief/rulings-full-rows.md, the count's design brief, the item's "Chat 372" line, and the code: ui/changesmodel.ts 415–872, ui/html.ts dayStatParts / dayHTMLBody / dayInfoHTML, ui/board.ts boardSignHTML + cancel + logRow, ui/ChangesWindow.tsx, ui/changesopen.ts, ui/Shell.tsx clock, ui/SchedBoard.tsx #sbHist, engine/editlog.ts, state/changes.ts, state/changelines.ts inputLines + logReversed + elogStepNow, the two stylesheets, test titles). Nothing was run, nothing written. No compaction happened; no handoff block was pasted.

Sizes: P = 402 wide WebKit; D = 1536 at 125% Chromium. People: Saber (ad), Hex (hex, made admin), Ranger (us, member).
BASELINE B0 for every scenario unless said: fresh world; Hex made admin; pick a week with Mon published as the Original (four sign-offs, Publish day) and Tue–Fri not published; then EACH of the three signs in, opens the changes window, picks "Week", "New to you", presses "Mark all as seen"; confirm no heading shows "N new" and the admin clock shows no number.

====================================================================
1. ENUMERATION (★ = not on the host's list)
====================================================================
Readers of the one number (changesmodel.ts freshMemo → chgDayNew / dayFresh / weekNew / og):
- Day heading chip, html.ts dayStatParts: "N pending"(+dot) → "N new" (data-chgtab=new) → History clock (data-chgtab=all) → nothing. Drawn by Edit Schedule (.dh-ed), View-only (.day-head), Board (#sbSignBar .sb-pub).
- ★ View-only PC's SECOND copy of "N pending" on the line of amendments (viewKey / .dp-key in changedInHTML) — one hidden by CSS per width; only for pending, never for "N new"/History. Tablet widths 621–820 use the phone rule.
- Day details panel, dayInfoHTML: "N unpublished edits" else "N new" else nothing. A span, not a door (★ no gesture there — confirm that is intended).
- Changes window: tab numbers (lines), day picker dots (dayFresh), NEW tags (line by line), "Mark all as seen" (marks only the lines listed for the picked day/Week), ★ the phone's slim bar "History on · N entries" / "Changes · N entries".
- Admin top-bar clock number (Shell.tsx weekNew, Edit Schedule only) — opens Week / New to you, toggles.
- ★ The Board's own bar button #sbHist ("History") — a door for the admin on the board, opens the board's day on "New to you", toggles; no number.
- OG corner tag (HOOKS.newToMe → publish.ts alAttr): week and board, unpublished days only, never in a version look.
- ★ Surfaces that must show NO count and NO History button: Edit Schedule/Board under a look at a version or a saved plan (PV && !PVQ — "N pending" stays as a plain span there); View-only with another plan picked on a draft day (viewDraftSelHTML → a 'd:' look); the next-week peek (ui/peek.ts has its own renderer, reads no count); a quarantined week (dayUnsupportedHTML).
- ★ View-only issued face: History clock only if the day has any line (chgDayHasLines); count never (dayNewToYou(…, PV) = 0).
Writers of history lines and whether they carry a place:
- Cells: logEdit (key) — placed. Person values compared by LIVE callsign.
- board.ts logRow (21 sites) — `row:`; cancel/restore — `cx:`; changelines 802 hidden warning — `hide:`; inputLines — `inp:<id>`, `inp:<id>:<detail>`, `inp:<id>:p:<pid>`; sign lines, publish/withdraw lines, mission-role — derived.
- UNPLACED (each its own place until its step is undone): board.ts 881 "Every section … sorted"; 985/1529/1601 OIL switches (day, person, item); ★ AvailWindow.tsx 309 (OIL person switch from the ALL AVAIL window); 1864 day template applied; 1922 plan switched; 2006 plan created; ★ interactions.ts 1851 "Load onto working copy" (a version loaded); ★ inputedit.tsx 2575 "Cleared N items of old clutter" (dated TODAY); Leave War bid/ledger/posting lines; Quals and roster lines (dated the day made); ★ state/history.ts 148–149 bare "Undo"/"Redo" lines (no day).
- ★ Undo/Redo lines (changelines.ts logReversed): ONE LINE PER RUN OF NEIGHBOURING DAYS, each carrying the same steps — see suspect A.
- Seen: state/changes.ts markSeen, one writer, own row; SEEN_VER in the memo key.
Roles: admin on all three pages; admin on View-only (no clock); member on View-only only; nobody signed in as a person → nothing.

====================================================================
2. RANKED SCENARIOS (most specialised / most likely to fail first)
====================================================================
S01 · SUSPECT A — an Undo that spans two non-neighbouring days, marked seen from the "wrong" day · Saber + Hex, Edit Schedule, D then P, Tue and Thu not published.
Setup: B0. Hex makes ONE step that changes both Tue and Thu: first try dragging a puck (Bane) from a Tue seat to a Thu seat; if the app refuses cross-day drags, edit an input with a row on the programme, moving its date Tue → Thu. Saber: Week → Mark all as seen. Hex presses Undo.
Action: Saber reads Tue's and Thu's headings; presses Thu's "1 new"; reads the New to you list; presses "Mark all as seen"; reads both headings again. Repeat fresh, marking from Tue first.
EXPECTED: D3466 — both days "1 new" after the Undo; after "Mark all as seen" on a day that day reads no count (D170). RECORD exactly what each heading, each tab number and the Week picker's dots say at each step.
Disproves: Thu still "1 new" with an empty New to you list and a greyed button (a count that cannot be cleared from its own door); or marking Tue silently clears Thu while Thu's Undo line still reads NEW; or (input variant) Thu shows only the clock although the input left Thu.

S02 · View-only issued face: History button for a member (D3959, D3962) · Ranger, View-only, P and D, Mon published, nothing waiting, Mon has history.
Action: read Mon's heading; measure its height; press the clock; read the tab; press a line.
EXPECTED: clock alone, no number, no word; P: left of the heading's second row; D: before the version tag; height 73 (P) / 42 (D) — D3962; window opens on Mon, "All changes" — D3962; no "pending"/"new" on that face — D338 (10); a tap on a change turns the day to its Working draft and says so — D338 (10).
Disproves: a count on the issued face; a taller heading; the window on another tab/day; no button.

S03 · Same face on a published day that has NO line at all · Ranger, View-only, P/D. Setup: a published day in a week whose history holds nothing for it (e.g. after Admin → Data "Clear edit history…", or a seed-published day).
EXPECTED: "the clock alone … as on every other day" (D3959) read with D3501 (b) "not on a day never touched": RECORD whether a clock shows — the reading's case, shown to him (a member then has no door at all on that day).
Disproves nothing by itself; it is the reading.

S04 · D3957 both sides of reading (a) · Saber + Hex. Hex signs four boxes on Tue and publishes it; nothing else.
Action (side 1): Saber opens Edit Schedule, scrolls to Tue, opens its ⓘ, opens the changes window on Tue and closes it WITHOUT marking. Reads Tue. (side 2) presses Mark all as seen.
EXPECTED: "1 new" on Tue until marked (D3957; reading (a): opening marks nothing) — the reading's case, shown to him. After marking: clock only. The four sign-offs must not add to it (design §4). Clock number 1.
Disproves: 5 new (boxes counted); 0 before marking; a count left after marking.

S05 · D3957 for a member · Ranger, View-only P. Same setup as S04.
EXPECTED: Tue opens on its issued face → no count there (D338 (10)); on "Working draft — not issued" → "1 new" (D3957, D3466 members). RECORD — the reading's case, shown to him: a member only learns the day went out by switching the selector (the window's picker does wear a gold dot on Tue).

S06 · Publish boundary: Saber publishes a day holding Hex's unseen changes · Hex moves Bane MET → SODB on Tue (unseen). Saber signs four and publishes Tue himself.
EXPECTED: design §3 "no publish cut for new" (the agent's reading under D3957): Tue (published, nothing waiting) still reads "1 new"; OG tag gone (published day wears none). RECORD — shown to him.
Disproves: count changes merely by publishing in a way neither reading explains (e.g. 2).

S07 · Unpublish and re-publish under the same label · Hex publishes Tue (Saber marks seen). Hex presses Unpublish, changes nothing, signs, publishes again (reissues "Original"). Then variant: with one seat changed in between.
EXPECTED: RECORD. By the code the version place returns to its known value → no "1 new" for the re-publish; the seat change alone counts 1. Shown to him as a reading of D3957's "published".
Also: Hex publishes and presses Undo, unseen → nothing (design §4); seen publish then Hex's Undo → "1 new".

S08 · D3466 by Undo and by hand, same result (R4) · D and P. Hex moves Bane MET → SODB on Tue. Saber marks seen. (i) Hex presses Undo. (ii) fresh run: Hex drags him back by hand.
EXPECTED: "1 new" both ways (D3466), tab New to you lists the Undo / the drag-back; OG tag on Bane at MET; after marking: clock only, height unchanged (D3493, D3498).
Disproves: 0 or 2 in either; the two differing.

S09 · D3462 never seen · Hex moves and Undoes; then moves and drags back; Saber never marks.
EXPECTED: no "N new", no gold dot in picker, no clock number; the History clock shows; "All changes" lists both lines; New to you tab may still list them (D3958, D3462's reading). P: heading height equals an untouched day's (D3493: 97).

S10 · Redo of a change seen undone · Hex changes, Saber marks; Hex Undo, Saber marks; Hex Redo. Then: change seen, Undo + Redo both unseen.
EXPECTED: "1 new"; then nothing (D3466 card note, design §4).

S11 · D3954 and its reading · Saber puts Blade on Tue MASS BRIEF. (i) Hex takes him off. (ii) fresh: Hex replaces him with Tally (changes further, not back).
EXPECTED: (i) "1 new" — D3954. (ii) "1 new", OG tag on Tally — the agent's reading under D3954, shown to him.

S12 · D3955 · Hex moves Tally SODB → MASS BRIEF (unseen); Saber, before marking, puts Viper on MASS BRIEF.
EXPECTED: MASS BRIEF not new, no OG tag on Viper; SODB still "1 new" (D3955). Then Saber puts Tally back on SODB himself → nothing new.
Disproves: 2 new; a tag on Viper; 0 new while SODB still differs.

S13 · A → B → C and a swap · Hex moves Bane MET → SODB → MASS BRIEF (unseen): "1 new". Hex swaps two men between two seats: "2 new" (D109 swap = two). Three changes one undone: "2 new".

S14 · D3956 his own example · Ranger (member) moves his Tue dentist appointment, which has a row on the programme, 09:00 → 10:00 and rewrites the remark in one save.
EXPECTED: Saber "1 new" (D3956); Hex "1 new"; Ranger nothing new (own change). Same on a published day: "1 pending" with gold dot, and the window's To go out lists 1 (parity).
Disproves: 2 or 3.

S15 · Reading (b), both sides · Hex files a new meeting for four people on Tue (unseen): expect "1 new" with its people (D736). Saber marks. Hex takes one man out and adds another and changes the time: by the build "3 new" (one each in/out, one for its other changes). RECORD both — shown to him. Then Hex deletes the input unseen from filing: nothing.

S16 · Reading (c), both sides · Hex takes Bane off a Tue seat and adds him to an existing Tue input (same day): build says "1 new" (one move). Variant: seat Tue, input Wed: 1 on each day (D109). RECORD — shown to him.

S17 · Reading (d) · Hex adds a ground item on Tue and types a title, times and one man on it (unseen). RECORD the number (row 1 + each cell); then the same on published Mon: RECORD "N pending" beside it. Then Hex deletes the row: nothing new (a removed row takes its changes with it).

S18 · Reading (e) · Published Mon, Hex takes a man off (unseen). Saber opens ⓘ on Edit Schedule, the Board and View-only's Working draft.
EXPECTED: heading "1 pending" with gold dot (D338 (2)); the panel "1 unpublished edit", no dot, no "new" — RECORD, shown to him. Then Hex puts him back: heading "1 new"? — design §4 says nothing pending and, never seen, nothing new; if Saber HAD marked in between: "1 new" in heading and panel alike (D3960).

S19 · Reading (f) rename · Hex signs CUR CK on Tue; Saber marks seen; an admin renames Hex's callsign on Admin → Users. RECORD Tue's heading for Saber ("1 new" by the build) and what the New to you list offers to mark (the rename's line is dated today, not Tue — check that "Mark all as seen" on Tue can clear it; if the list is empty and the count stays, that is a second stuck count).

S20 · Sign-offs · (i) Hex signs CUR CK, Saber marks, Hex clears it: "1 new" (D3466). (ii) signs and clears unseen: nothing. (iii) Hex signs all four, unseen: RECORD (build: 4). (iv) all four seen, Hex presses the clear-all control once: RECORD (build: 4 for one press) — shown to him. (v) seen sign-off voided by Hex's content change: only the content counts (design Q4).

S21 · Cancel / restore and Undo · Hex cancels a Tue line with a reason, unseen, then (i) Restores, (ii) fresh: presses Undo instead. Also on a row that came from an input (goes through the input's door).
EXPECTED: nothing new both ways (D3462; design R7). Then cancel seen → Restore or Undo: "1 new".
Disproves: Undo and Restore differing (the cancel's line is written after its command — it relies on the same-turn step, changelines.ts elogStepNow).

S22 · Unplaced writers, both sides, shown to him · Hex, unseen: (i) Board day switch "No OIL earned" on then off → build "2 new"; (ii) one person's OIL switch from the ALL AVAIL window on/off; (iii) day template applied then Undo → nothing; applied then un-done by hand → RECORD; (iv) plan switched A → B → A; (v) "Every section sorted"; (vi) "Load onto working copy" of an older version; (vii) Hex ticks then unticks a qual on Quals today → RECORD today's heading on the schedule ("2 new" on today although the schedule is unchanged) and whether today's day gains a History clock from it.

S23 · Mark all as seen scope · Hex changes Tue and Wed. Saber opens Tue's "1 new", marks. EXPECTED: Tue clears, Wed keeps "1 new", clock 1 (D170: the lines the window listed). Then a leave Tue–Wed approved by Hex: marking on Tue clears both (D338 (5)).

S24 · Each person their own; two tabs · Saber and Ranger in two tabs/browsers, Hex in a third. Hex moves a man on Tue. Saber marks. EXPECTED: Ranger's View-only Tue still "1 new" (D3466 members, D170). Ranger marks → Saber unaffected. Check the second tab's heading updates without a reload — RECORD how long / whether a reload is needed.

S25 · Reload, sign-out and back, week change · after S08 (i), S14, S17 and S21 states: reload; sign out and in; go to next week and back.
EXPECTED: identical numbers on every heading, panel, picker dot and clock (D338 (1); data-schema §Edit log: pl, pv kept). Disproves: any number changing (a place lost on load).

S26 · Clock number against the days · Admin, Edit Schedule D/P, a week with: Tue 1 new, Wed 2 new, a Tue–Wed input new, published Mon with "1 pending •".
EXPECTED: clock = what is new across the week, a place once (D171) — the two-day input once; Mon's dotted pending included. RECORD; press it: Week, New to you; press again: closes. On View-only as admin: no clock (D338 (9)).

S27 · D3964 colours · Edit Schedule, View-only (working), Board; P and D. EXPECTED: "N new" words #F2D699, fill rgba(229,194,74,.12), edge rgba(229,194,74,.4), identical to "N pending" beside it on Mon; NEW tags in the window solid; clock number and gold dot unchanged. Also the ⓘ panel's "N new": RECORD its look (not ruled).

S28 · Fixed places and heights (D3498, D3496, D3497, D3493) · each page, P and D, the same day driven through: untouched → History clock → "1 new" → published nothing waiting → "1 pending" To sign → all four signed, To publish.
EXPECTED: Edit Schedule 97 (P) / 70 (D) in every state; View-only 73 / 42; Publish, selector, ⓘ at one x/y; the tag on the line of amendments straight after "ALn waiting"; "· Today" a word; Board order: tag/selector/ⓘ/Unpublish/what waits/Publish, Signed, amendments, boxes. Tab order follows.
Disproves: any part moving by more than ~2px between states.

S29 · A look at a version / a saved plan · Edit Schedule and Board: pick an older version (eye look) on Mon with "1 new" waiting; pick Plan B on Tue. View-only: member picks another plan on a draft day.
EXPECTED: no "N new", no History clock, no OG tags under the look ("a preview reads a document"); "N pending" as a plain word only; heading height unchanged (D3498 — "not checked: a look back"). RECORD heights. Back to live: counts return unchanged.

S30 · Board doors · Board on Tue, P and D: the heading chip ("1 new" → New to you; clock → All changes); #sbHist toggles the window on the board's day; phone: Hide → slim bar "History on · N entries" → Show; Escape closes. D3961: no "Working draft" chip on View-only. D3502: no word "History" on the heading button (the board's BAR button does say " History" — RECORD, a different control).

S31 · Account made later · create a new member account after Hex's changes exist. EXPECTED: nothing new (D338 (6)); then Hex Undoes one of those old changes → RECORD (by the build the place reads new only if it now differs from the first value kept).

S32 · Next-week peek and week edge · D: with Fri "1 new", look at the peeked next Monday. EXPECTED: no count, no clock on the peek (as on main). A step touching Fri and next Mon, undone: repeat S01 across the week edge.

S33 · Plans and sign boxes (low) · Hex signs CUR CK on Plan A (Saber marks), Hex switches to Plan B, Saber signs CUR CK there, Hex switches back to A (box shows Hex). RECORD: by the code the box is not new (Saber's line is the last known) though it now shows another name; the switch lines count 2.

====================================================================
3. EXPLICIT NEGATIVES
====================================================================
- A scheduler who is not an admin: not designed (D785).
- Data already stored (lines kept before 12 Dec with no place): excluded (D56) — the writers now give places.
- Row ids clashing across days: checked engine/rowids.ts ensureRowIds — unique across the loaded week; nothing to design.
- A cancel's line written after its command: has a step through the same-turn rule (changelines.ts elogStepNow); covered by S21 rather than assumed.
- The next-week peek: own renderer, reads no count — only S32's look.
- Older issued versions on View-only: the selector offers only "as issued" and "Working draft" — no older-version face to test there.
- ▲/▼ reorder: writes no line, keys are row-anchored — no count, OG tag follows the row (existing test); nothing new to design beyond a glance in S28.
- Guest / nobody signed in as a person: openChanges and the chip return nothing — as on main.
- Shared inputs: one record holding several people (idsOf), so a filing is one place — S15 confirms rather than a separate design.
- The window's tab numbers not matching the heading: ruled (D3958) — not a finding.

====================================================================
4. SUSPECTED MISSING CALL SITES / DEFECTS
====================================================================
A (strongest) — changesmodel.ts newPlaces, the `if (r.rv)` block, with changelines.ts logReversed (`flush` once per run of neighbouring days). An Undo touching two non-neighbouring days writes two lines with the same steps; the first line plays every step for BOTH days and its seen-state alone decides "known"; the second is skipped. So a dated place on the later day is cleared only by marking the earlier day's line, and an input's place counts only on the first run's days. Steps: S01.
B — memo key (changesmodel.ts memoKey: `ELOG.next | rows.length | …`). After elogLoad at the 2,000-line cap both numbers are the same before and after a re-read, so if another tab's lines arrive by a re-read the counts could stay stale. I could not confirm when elogLoad re-runs outside boot/unit switch; S24 shows it only with a full history — better a unit test: fill to the cap, load, add one line from "another page", load again, read chgDayNew.
C — one press, four counts: "Sign-offs cleared" and a fully signed day each count per box (S20 iii–iv) — a reading, not his words (D3466 says "a seen sign-off cleared … 1 new").
D — unplaced writers that can be put back by hand and then read 2: AvailWindow.tsx 309 and board.ts 985/1529/1601 (OIL switches), board.ts 881 (sorted), 1922 (plan switch), interactions.ts 1851 (version loaded), Quals lines on today's day (S22). Listed by the build as designed; AvailWindow's and "Load onto working copy" are not in the host's list.
E — the Day details panel's "N new" is not a door (a span); the panel on a published day with pending drops the gold dot (reading (e)).
F — a renamed signer (S19): besides "1 new", check the count can be cleared from that day's own list.

READINGS `npm run readings` flags:
- D3964 "the gold dot staying is the agent's reading": built so (dot #E5C24A unchanged); "every heading" read as the three pages — follows.
- D3960 "the panel's hidden kept room goes (agent's reading)": built so; plus reading (e) above, not ruled.
- D3957 "changes made before the publish still counting across it (agent's reading)": built so (no publish cut) — S06; "not looked at since" = until marked — S04; a re-publish under the same label reads nothing — S07, unlisted.
- D3494 "one layout across the pages, phone and desktop; the heading = the rows from the day's name to Publish (agent's reading)": answered by D3498, built so in one stylesheet — S28.
Other ruled words the build read one way: "put back by hand" = the place's value equal by live callsign; D3501 (b) "any line in its history" includes Quals, roster, clutter and Undo lines dated that day; D3959 "as on every other day" = only where the day has a line (S03); D3466 "a seen sign-off cleared" counted per box; D109 "another day" = one on each day; a member's D3957 only on the Working draft (S05).
