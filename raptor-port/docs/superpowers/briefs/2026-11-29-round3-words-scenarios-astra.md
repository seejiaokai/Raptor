<!-- Astra (gpt-6-astra, high), blind, read-only, on an exported copy of ff06c01e0 (HANDOFF.md and the 29 Nov briefs withheld), the change as CHANGE.diff; run 29 Nov 26, chat 213; its final message, saved as returned. -->
Read-only scenario report for the supplied export of `ff06c01e0`, using `CHANGE.diff` as the change against main. I did not read the withheld handoff, evidence sheets, or 29 November briefs. No files changed; no app walk or tests run. These are scenarios and source-confirmed wording gaps, not runtime passes.

OIL means time off banked, never pay.

Use newly created records throughout. Suggested dates: Monday 7 December 2026 for ordinary inputs and Saturday 12 December for OIL, within a Leave War period. “Ace” is the subject, “Ranger” the member filer, “Hex” an uninvolved member, and “Saber” an admin. Use their actual callsigns where different.

For each walk, capture the visible result immediately after the action and after it settles. **Both** means phone and desktop; hover observations are desktop-only. Direct calls to refused operations below are explicitly **break tests**, never substitutes for using real controls.

1. **Closed-day hand award: the separate member card — Both.**  
   **Setup:** Saber grants Ace half a day of OIL on a date closed for bidding, with no other entry in Ace’s cell. Sign in as Ace.  
   **Steps:** Open Leave War and tap that award. Close it; open bidding for the date and repeat through the ordinary day window.  
   **EXPECTED — D2940/D2941:** Both doors show “Awarded by hand by an admin.” The member can read the award but cannot change it.  
   **Disproof:** The closed-day card retains “Given by an admin — only an admin can change it.” This separate wording remains in the source.

2. **Keyboard Delete has its own refusal — Desktop.**  
   **Setup:** Members may file for others. Ranger files a one-man Meeting for Ace on Monday. Sign in as Hex.  
   **Steps:** Open Monday from the Inputs calendar, focus the Meeting card, and press Delete; repeat with Backspace. Then open its window and compare the foot.  
   **EXPECTED — F3/D2944:** The refusal names Ace, Ranger “(who filed it)”, and an admin; nothing is deleted.  
   **Disproof:** The keyboard refusal names only Ace and an admin while the window correctly includes Ranger. The keyboard path retains that omission.

3. **ALL AVAIL alone reaches the wrong move-refusal branch — Both; break test.**  
   **Setup:** Ranger files a one-day Meeting containing only ALL AVAIL. Use Hex, then Ranger with the members’ switch off. Repeat with ALL.  
   **Steps:** First try dragging its calendar bar normally: an unauthorised drag should not lift. Separately exercise the refused move operation with that actual input.  
   **EXPECTED — D2944 and the brief’s unchanged shared-input rule:** The refusal uses the shared sentence, including the switch-off explanation where applicable.  
   **Disproof:** It calls ALL AVAIL or ALL the owner allowed to change the input. The move refusal currently chooses by number of people alone.

4. **OIL placeholder hint and puck hover contradict each other — Both; hover on desktop.**  
   **Setup:** Ranger files an ALL AVAIL Meeting on a working date. Declare it a public holiday; Saber answers No from the day’s OIL list.  
   **Steps:** Open Scheduler Board → OIL Earn → the placeholder’s count. Read the hint and hover an unlit man. Repeat with a shared input naming several men.  
   **EXPECTED — F1/D2802:** Neither explanation attributes the answer to a person.  
   **Disproof:** The corrected hint names nobody, but the puck says “whoever filed … answered No”. This is a known backlog sibling, still present.

5. **An admin answers No for a one-man input — Both; hover on desktop.**  
   **Setup:** Ace files a Meeting before its date becomes a holiday. Saber supplies No through the holiday’s OIL list.  
   **Steps:** Open OIL Earn and inspect Ace’s unlit puck on the input’s row. Repeat with a Meeting Ranger filed for Ace.  
   **EXPECTED — D2802:** The words report the input’s answer without claiming Ace supplied it.  
   **Disproof:** “Ace answered No …” appears. Also record the unanswered state: “Ace has not answered …” assigns responsibility that the neutral window wording avoids.

6. **ALL AVAIL’s four overlap reasons — Both.**  
   **Setup:** On separate days, place an ALL AVAIL ground item inside a man’s flight brief, flight debrief, sim brief, and sim debrief. Keep it outside his actual flight/sim busy interval so he remains in the crowd.  
   **Steps:** Tap each placeholder count and read the reason beside that man.  
   **EXPECTED — D2424/D2427:** The item comes first, both time ranges appear, and the sentence says “overlaps”, not that he misses the brief.  
   **Disproof:** Any “Misses …” sentence. All four shared sentence builders retain it; this is already filed under the ALL AVAIL wording work.

7. **Read the warning body, not only its renamed heading — Both.**  
   **Setup:** Create the same four overlaps for named men, without another warning masking their B/D chips.  
   **Steps:** Read each through Edit Schedule’s issues list, Scheduler Board’s warnings, and the day-details window. Select the warning and inspect the indicated puck.  
   **EXPECTED — F4, D2615, D2855, D2427:** Headings and puck labels say “Overlap …”; bodies describe overlap. B and D remain the chips.  
   **Disproof:** A new “Overlap …” heading stands immediately above an old “Misses …” sentence, or one secondary window differs.

8. **Logic’s explanation and key disagree — Both.**  
   **Setup:** Open Logic as an admin, then a member.  
   **Steps:** Read all four brief/debrief checks, their key, and “Several problems on one puck”. Open Edit Schedule’s Legend for comparison.  
   **EXPECTED — F4/D2855:** The four names and key use “Overlap …”. **RECORD** the complete neighbouring puck explanation for the owner’s look.  
   **Disproof:** Any old check name; separately record the surviving “…or a missed brief” sentence. That sentence is a known outstanding sibling, not a new omission.

9. **Same pair, changed times — the reading’s case, shown to him — Both.**  
   **Setup:** Ace occupies two overlapping schedule items on Monday.  
   **Steps:** Read the hide hover; hide the conflict. Change both items’ times while preserving overlap. Rename and reorder the rows, then remove and restore Ace on the same rows.  
   **EXPECTED — D2001:** The warning remains hidden. The post-hide note is F5’s exact sentence. **RECORD** whether D2946’s “on 2 items” communicates that result clearly.  
   **Disproof:** A timing or row-order change alone restores the flag.

10. **A different pair — the alternative reading’s case, shown to him — Both.**  
    **Setup:** Begin with scenario 9’s hidden conflict.  
    **Steps:** Replace one item with a newly created item bearing identical words and times. Separately replace Ace with another man on both original items.  
    **EXPECTED — D2001:** Each new conflict is visible. **RECORD** the result alongside D2946’s exact hover.  
    **Disproof:** The old hide covers the replacement. “Any two items” is contradicted by D2001 and the implementation; whether the hover sufficiently distinguishes the readings remains the owner’s decision.

11. **Two seats on one line are counted as “two items” — Both.**  
    **Setup:** Put Ace into two seats of the same flying line, producing the warning about two seats at once.  
    **Steps:** Read the warning, hover its hide control, hide it, then alter the line’s time.  
    **EXPECTED — RECORD exactly what it shows.** The source supplies the same line twice to the two-item test, so the new “same two items” sentence is selected.  
    **Disproof to investigate:** The explanation describes two distinct items when the warning names one line. This is an unlisted meaning of “items”; do not settle it by changing hide behaviour without a ruling.

12. **Standby plus an unaccepted Meeting input — Both.**  
    **Setup:** Ace stands SC MAIN 07:00–13:00 and has a Meeting input 09:00–10:00, still under Personal Inputs.  
    **Steps:** Hide “Overlaps standby”; change the Meeting’s time. Then accept it onto the programme and repeat.  
    **EXPECTED — D2943:** Both “Overlaps standby” forms use the persistent-hide note. **RECORD** whether accepting the same input preserves its hide.  
    **Disproof:** The raw-input form receives the generic note merely because one item is not yet a programme row.

13. **Same rows, but standby becomes flying — Both.**  
    **Setup:** Hide an amber “Overlaps standby” warning between Ace’s standby line and a Meeting.  
    **Steps:** Activate that same standby line using its real Flies control, or its B/R entry, retaining Ace and the overlapping rows.  
    **EXPECTED — RECORD exactly what it shows.** The warning changes category, and the hide key includes that category.  
    **Disproof to investigate:** The flag returns while the preceding note appeared to promise persistence for the same man and items. Whether activation should end the hide is an unlisted reading for the owner, not an assumed failure of the flight checks.

14. **An ordinary input conflict keeps the generic explanation — Both.**  
    **Setup:** Ace has an Appointment overlapping a flight, with the Appointment still a personal input. Also create a long-day warning.  
    **Steps:** Read each hide hover, hide each warning, then change the Appointment time and the long-day span enough to change their warning sentences.  
    **EXPECTED — D2018, D2855 E10:** These keep the generic hover and “It returns if the warning changes.” A changed warning returns.  
    **Disproof:** Every warning mentioning two real-world activities receives the persistent-pair wording, although it is not kept that way.

15. **Published hide: both orders across publication — Both.**  
    **Setup:** Create and publish a fresh day with a visible conflict.  
    **Steps:** Hide it on the working copy; inspect View-only Sched before and after publishing an amendment. On another day, hide first and then publish.  
    **EXPECTED — D471/D475:** Before amendment, the issued face retains its original flag. Afterwards it shows the hidden line struck out, without hide/reset controls. Hiding before first publication goes out hidden.  
    **Disproof:** The working-copy toast is treated as evidence that the issued flag disappeared immediately.

16. **Hidden counts, another warning, Undo, and another reader — Both.**  
    **Setup:** Give Ace a conflict and a separate advisory.  
    **Steps:** Hide only the conflict; inspect the remaining puck flag and count. Hide all issues, reopen the quiet issues bar, flag one again, then Undo/Redo. Reload and sign in as another admin and as a member.  
    **EXPECTED — D469/D475:** Only the hidden warnings stop contributing; the list remains reachable. The hide persists for everyone. Members cannot hide or restore warnings.  
    **Disproof:** Another warning disappears, the list becomes unreachable, or a hide lasts only for its author.

17. **Freshly published older versions — Both.**  
    **Setup:** Publish version 1 with a visible conflict; publish version 2 after hiding it. Both versions must be created by this build.  
    **Steps:** Open each version through the version controls, including its Board/placeholder window where offered. Inspect the available print view too.  
    **EXPECTED — D471 and the version-reading contract:** Each version retains its own warning state; no historical view offers a working-copy hide gesture. **RECORD** which explanatory surfaces each version actually exposes.  
    **Disproof:** Reading version 1 changes version 2’s hide, or an old-version control edits the current day. This is not an old-demo-data compatibility case.

18. **One-man permissions across every normal opener — Both.**  
    **Setup:** Ranger files Ace’s Meeting with the switch on.  
    **Steps:** As Hex, open it from the month bar, opened day, desktop List/phone card, and schedule input door where offered. Repeat as Ace, Ranger, and Saber.  
    **EXPECTED — F3/D2944, D655:** Hex reads the full Ace/Ranger/admin sentence and cannot save/delete. Ace, Ranger, and Saber can change it.  
    **Disproof:** One opener omits Ranger, or the sentence’s named people disagree with who can actually act.

19. **The members’ switch changes after filing — Both.**  
    **Setup:** Use scenario 18’s input.  
    **Steps:** Switch members’ filing off, reopen as Hex and Ranger, then switch it back on. Include a break test where authority changes between opening an editable form and attempting Save, Delete, or a calendar move.  
    **EXPECTED — F3/D2944:** Off: the one-man refusal names Ace and an admin only. On: Ranger returns. Each refused operation changes nothing.  
    **Disproof:** A cached sentence names Ranger after his right has ended, or a stale form still saves.

20. **“A kind he may file for others” means the actual permitted kinds — Both.**  
    **Setup:** Ranger files an allowed commitment for Ace. Saber subsequently changes its kind through normal controls.  
    **Steps:** Compare an allowed Meeting/Duty/Other with leave, medical, upchit, and SANS availability where that change is supported. Exercise the refused operations as Hex and Ranger.  
    **EXPECTED — F3, D655/D658:** Ranger is named only for a kind he may file for others. The man’s own rights remain distinct.  
    **Disproof:** The name is included solely because Ranger originally filed it, regardless of its present kind.

21. **An input changes from shared to one-man — Both.**  
    **Setup:** Ranger files for Ace and another man. In a second case, Saber adds someone to Ranger’s filing.  
    **Steps:** Remove people through the real controls until one remains. Compare the resulting window and refusals with a fresh one-man filing. Also test one named person plus ALL AVAIL.  
    **EXPECTED — D755/D763, F3/D2944:** The sentence follows the current input and current authority. One named person plus a placeholder still uses the shared rule.  
    **Disproof:** “One named man” is mistaken for “one-man input”, or Ranger is named after a scheduler’s people change has removed his authority.

22. **Changing dates is different from changing where an input goes — Both.**  
    **Setup:** Saber moves Ranger’s Other input for Ace under Unavailable.  
    **Steps:** As Ranger, change its ordinary details and dates; inspect Goes to. Try the prohibited placement change through its guarded operation.  
    **EXPECTED — D1388/D1398:** The filer can retain ordinary editing rights while only an admin changes where it goes.  
    **Disproof:** F3’s “can change this” is implemented as permission to override the scheduler’s placement, or the placement lock wrongly removes every editing right.

23. **A named filer who can no longer use the app — Both; reading case.**  
    **Setup:** Ranger files for Ace. Then suspend Ranger, or move him to another squadron through the supported account/posting controls.  
    **Steps:** As Hex, reopen the input and read its footer. Compare with Ranger’s actual access. Include an admin filer using member view.  
    **EXPECTED — RECORD exactly what it shows.** “May change it” can mean the filing-rule entitlement or the ability to sign in and act now; the helper does not establish all those conditions.  
    **Disproof to investigate:** The sentence directs someone to a filer who cannot perform the change. The cross-squadron case must be judged against the dated rights, not an invented scheduler-without-admin role.

24. **OIL hint: No, unanswered, Yes, and mixed overrides — Both.**  
    **Setup:** A holiday ALL AVAIL input has measurable times and eligible people behind it.  
    **Steps:** Inspect it unanswered, then No, then Yes. Under No, credit one man in OIL Earn, leave another unlit, and reopen the window. Repeat with a custom title.  
    **EXPECTED — F1/D2802:** Unanswered and No remain distinct. No says “by default nobody … earns”, even when an override credits someone. Names/titles remain correct.  
    **Disproof:** The hint says nobody earns despite a lit puck, attributes the answer, or shows the preceding input’s title.

25. **All three OIL sources through their writers — Both.**  
    **Setup:** Create three clean dates: published schedule work only; an OIL-eligible input only; a hand award only. Make hand awards once from the grid and once from the OIL tracker.  
    **Steps:** Open each resulting Leave War cell as Saber and its member.  
    **EXPECTED — D2941:** Respectively, the exact published-schedule, accepted-duty-input, and hand-award sentences. The source does not depend on which door created or opened it.  
    **Disproof:** A hand award lacks the row, an input credit is called a hand award, or a member’s card differs from the admin’s.

26. **“Accepted duty input” without pressing Accept — Both; reading case.**  
    **Setup:** A Saturday Duty has an OIL Yes answer but has not been accepted onto the Ground Programme. In a second case, answer No and credit one man through OIL Earn.  
    **Steps:** Publish the day and inspect the resulting OIL card, if credit is produced. Then compare a Meeting or Course using the same route.  
    **EXPECTED — RECORD exactly what it shows.** D2941 fixes the sentence, but “accepted” might mean accepted onto the programme or accepted for OIL; “duty” might mean the whole duties-and-commitments family.  
    **Disproof to investigate:** The source sentence appears to assert an Accept action nobody performed. Both meanings need to be shown, not silently chosen.

27. **Multiple records and changing OIL sources — Both.**  
    **Setup:** Give Ace automatic OIL and a hand award on the same Saturday; add leave only where permitted. On another date, combine input-derived and schedule-derived work.  
    **Steps:** Tap the multi-entry cell, inspect each list row, then open OIL through Balances and the person window. Remove one source on the working copy, publish, and repeat; test Undo and withdrawal of an amendment.  
    **EXPECTED — D2940/D2941, D82, D142:** Earned credit and hand awards remain distinguishable. Published credit follows the issued version. **RECORD** the combined-source wording and the multi-entry list’s shorter source lines.  
    **Disproof:** One sentence describes the other record, or an unpublished edit changes the credited source/amount.

28. **“Busy from the moment it is filed” — Both.**  
    **Setup:** Ace is otherwise free on Monday. File a Meeting 10:00–11:00 without pressing Accept.  
    **Steps:** Read Logic’s new paragraph; inspect the crew picker for a seat inside those hours and outside them, the Board crew list, free-crew display, and an overlapping ALL AVAIL crowd. Then accept the input and compare.  
    **EXPECTED — D2942:** On the working copy, it already makes Ace busy for its covered hours; acceptance is not the starting point.  
    **Disproof:** The sentence and the planning controls give different answers. Record each reader separately; a general day count is not automatically a count for this hour.

29. **Reject, CX, Info only, exceptions, and the issued boundary — Both.**  
    **Setup:** Use scenario 28, then repeat with a shared input. Separately prepare SANS availability and an upchit with their required legitimate context.  
    **Steps:** Reject the Meeting, restore it, cancel it, restore it, mark Info only, and restore it. Inspect all affected men. Repeat an input change after publishing and compare working copy with View-only before amendment.  
    **EXPECTED — D2942:** Reject/CX/Info only stop that input making its people busy; SANS availability and upchits do not themselves make anyone busy. The paragraph expressly concerns the working copy. **RECORD** ATT B’s flight-versus-ground distinction rather than interpreting “busy” as unavailable for every task.  
    **Disproof:** A removed contribution persists, an exception itself blocks work, or the issued face silently adopts an unpublished input change.

30. **Readable words, reachable controls, and the guest negative — Both.**  
    **Setup:** Repeat the long footer, hide note, OIL hint and source card with long callsigns/titles; phone widths 375 and 402, desktop at ordinary working width. Separately use a newly pending account.  
    **Steps:** Scroll each window, open/close its overlays, use keyboard navigation on desktop, and inspect the Legend beside the parked AIRCREW tab. Open the holiday OIL list from its bell entry and return. Try the pending account’s available navigation.  
    **EXPECTED — the design rules, D2082, D2802, D2239:** Complete text and controls remain readable/reachable; the bell route makes no claim about who answered OIL. A pending person has no schedule door.  
    **Disproof:** Clipped qualifications in a refusal, a toast hidden beneath the Board, inaccessible buttons, or a guest route into the schedule. A phone is not required to invent desktop hover behaviour.

**Missing call sites and surviving sibling wording**

These were confirmed by reading the source, not by running the app.

| Place | File and line | What remains / correction needed |
|---|---|---|
| Member’s hand-award card on a closed day | [BidPicker.tsx:1397](/D:/rc213a/raptor-port/src/leavewar/ui/BidPicker.tsx:1397) | Old “Given by an admin…” source sentence. Route this third card through the same approved source wording as the other two. |
| Delete/Backspace in the Inputs calendar’s opened day | [InputsCal.tsx:982](/D:/rc213a/raptor-port/src/ui/InputsCal.tsx:982) | One-man refusal omits an eligible filer. Use the same one-man refusal used by the window and delete operation. |
| Refused calendar move of ALL/ALL AVAIL alone | [caldrag.ts:110](/D:/rc213a/raptor-port/src/ui/caldrag.ts:110) | Shared classification checks only the number of people. Include placeholder inputs before choosing the refusal. Normal unauthorised dragging is blocked earlier; this needs the labelled break test. |
| OIL Earn’s one-man puck hover | [oilmode.ts:795](/D:/rc213a/raptor-port/src/ui/oilmode.ts:795) | “Ace answered No…” can falsely credit Ace with an admin’s answer. Its unanswered sibling at line 793 also merits the neutral-answer check. |
| OIL Earn’s shared/placeholder puck hover | [oilmode.ts:805](/D:/rc213a/raptor-port/src/ui/oilmode.ts:805) | “Whoever filed … answered No…” remains. **Already listed in the backlog** for the owner’s look. |
| Four full warning sentences, also used by ALL AVAIL reasons | [validate.ts:218](/D:/rc213a/raptor-port/src/engine/validate.ts:218), [220](/D:/rc213a/raptor-port/src/engine/validate.ts:220), [225](/D:/rc213a/raptor-port/src/engine/validate.ts:225), [226](/D:/rc213a/raptor-port/src/engine/validate.ts:226) | All still say “Misses …”. They feed the warning lists, day details, placeholder reasons, and newly published warning records. **Known outstanding wording**, with D2427 prescribing the overlap form. |
| Logic → Several problems on one puck | [logic-html.ts:220](/D:/rc213a/raptor-port/src/ui/logic-html.ts:220) | “…or a missed brief.” **Already listed in the backlog**; inspect beside the corrected key. |

The multi-entry Leave War day list is another renderer: [DayList.tsx:306](/D:/rc213a/raptor-port/src/leavewar/ui/DayList.tsx:306) uses shorter source lines and no source subline for a hand award. I have not called those sentences untrue or assumed D2941 requires identical text there; scenario 27 records that scope question.

**Reading dispositions**

- **Same two items, rather than any two:** supported by D2001 and the implementation. Whether D2946’s wording conveys it remains the owner’s decision.
- **Which warnings carry two items:** ordinary schedule conflicts, standby overlaps—including the unaccepted Meeting path—and the same-line/two-seat conflict. The last contains two entries for one item.
- **Same pair is sufficient in every circumstance:** not supported by the implementation; day and warning category also participate. Activation is the concrete case to show.
- **Eligible filer means any historical filer:** contradicted. The switch, current kind and who added the remaining people matter.
- **“May change” includes current account access and dated squadron rights:** not fully answered by the wording helper; scenario 23 is a reading case.
- **“Accepted duty input” means someone pressed Accept:** not established. Scenario 26 separates that from an OIL answer/override.
- **“Busy” means unavailable for every kind of task:** do not assume it; ATT B and standby exceptions require their existing rules.

**Explicit negatives**

- I checked both hide-button renderers: the Board and week both call the new hover wording. I found no third old hide sentence in those renderers.
- I checked the central hide action: it selects the new or generic post-hide note from the warning, rather than applying the new sentence to everything.
- I checked the four short warning names, puck-label names, Legend entries and Logic key: their production strings use “Overlap”. The remaining “Misses” problem is in the full sentences and Logic’s neighbouring explanation.
- I checked the ordinary input-window footer and the central Save/Delete refusals: they use the new one-man wording. The separate keyboard refusal does not.
- I checked the admin OIL card and automatic-credit read-only card: both use the approved source helper. The separate closed-day hand-award card does not.
- I checked the OIL-list save and holiday bell wording: I found no new notice attributing the answer to a member. That does not clear the puck hovers.
- I found no remaining executable copy of the three exact replaced central refusal sentences, the old “Every input closes…” paragraph, or the two replaced “Earned off…” source sentences. Comments retaining those words are not user-facing findings.
- I did not count old demo records, migrations, or a scheduler without admin status as findings. All proposed published-version cases create fresh versions.
- I did not verify rendered layout, touch behaviour, persistence, or numerical results. Those remain the walker’s work.

Rulings: none this session.