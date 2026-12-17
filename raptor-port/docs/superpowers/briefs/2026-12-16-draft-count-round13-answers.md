# Draft count — his round-13 answers, word for word (D4172)

His questions page round 13: https://claude.ai/artifact/36s4vkkn48jycj9CDnokG1 (version 1797431453-5133), chat 451,
16 Dec 26. Saved the moment each is said; the rules are written by Astra at the round's end. Nothing here is a ruling
until he has chosen.

## S10 — an amendment withdrawn and left withdrawn

1. He asked: *"So s10 is no changes and published AL1 from original then retracted?"* — told the sequence (ORIG out;
   Hex issues AL1 with SODB's new start; Saber marks it seen; Hex withdraws AL1 and does nothing else; "1 pending";
   the question is only whether the withdrawal itself is "1 new").
2. He asked: *"astra what do u think for S10. do u think it makes sense?"* — Astra asked for its own view (order
   `D:/raptor-work/451/s10-ask.md`).
3. He said, before Astra answered: *"Imagine if u are a user and u saw AL1. then suddenly u see a previous version.
   wouldnt u questions?"* — a leaning towards B (count the withdrawal), not yet a choice.
4. Astra's view (`D:/raptor-work/451/s10-report.md`), put to him: B, kept narrow — still withdrawn when Saber returns →
   "1 new" for the withdrawal; withdrawn and put out again unchanged before she returns → nothing new; withdrawn, one
   time changed and put out again → "1 new" for the time (his earlier example). Its reason: the crew on View-only Sched
   now see the original again, while Saber's working copy still looks like what she checked.
5. He asked: *"what does the dot mean"* — told: the gold dot beside "N pending" means something on the day was changed
   by someone else and not yet marked seen; one number per heading (pending first, else new); A = no dot, B = the dot,
   "AL1 withdrawn" under "New to you".
6. **His answer: *"B kept narrow"*** — Astra's narrow B as in point 4 (the replaced D4076 had given "1 new" for a
   withdrawal left in place; D4196's "even if it stays withdrawn" to be restated at the round's end).

## A new idea of his, mid-round (not yet a choice — answered under D1613 before the round goes on)

7. *"actually i was thinking a read button beside the history button would be useful? but not sure if theres enough
   space in some situations. cus most ppl thought that once i scroll and see means i saw whats new. but just asking is
   there such a feature thats possible in our database in code apps?"* — today's rule: "Mark all as seen" is inside the
   changes window, and opening or reading marks nothing (the scheduler page, No hand-over button line).
8. Told: possible on the platform (it saves only the bookmark "Mark all as seen" already saves); the risk is clearing
   "new" unseen; the host's recommendation — the ✓ beside the count, its first tap a small bubble listing the day's new
   changes with "Mark seen" inside. Asked whether to draw it: *"Yes, draw it"* — Astra draws it (D4071, D1625).
9. He asked: *"how many rounds are there more"* — told: this round is the last planned; then two drawings to look at,
   the database test's speed result, the blind reads (only their finds come to him), the build; no promise of zero.
10. *"actually do we need to track inputs calendar history? what else u think that is outside the scope that we dont
    need to track in history? astra could u help me find out."* — a question, not yet a choice; Astra asked
    (`D:/raptor-work/451/hist-ask.md`).
11. He asked: *"also does history help with the undo button functioning? like it relies on it"* — told (host checked
    the code: the undo timeline, `state/history.ts` and `state/undo-wire.ts`, keeps its own record and never reads the
    change history, `engine/editlog.ts`; it only writes an undo line into it): no — Undo does not rely on it; what does
    rely on the history is the "new" count's fallback and the "who did what" lines.
12. Astra's answer to 10 (`D:/raptor-work/451/hist-report.md`), put to him: simplify the Inputs calendar notes' history
    (keep who changed what and when; earlier lines stay on the day they happened, the move recorded — changes D4193's
    "history still follows them"); drop the calendar's day titles and pure reorders of notes and of people in them
    (D4135, D4199 parts); keep everything else (schedule, notes, versions, sign-offs, inputs, documents, Quals, hidden
    warnings, OIL, people, Leave War, Undo lines); simplify Logic and account changes (admins and IT only) and the
    Tracker (inside the Tracker). Saves build and test work, no noticeable speed. Its side note — the history prints a
    person's current name, not the name at the time — is already filed for the database step ([DB-ONE-MASTER-FIXES],
    "history names", D1589); the host checked `engine/editlog.ts elogWho`.
13. On R1 (before choosing A or B): *"fable do u have a better design for R1 that is more intuitive? Is there a way for
    the app to register when the person scrolls and it registers that whatever they are seeing on their screen is seen?
    Another question is, how do I make it intuitive to the person to know that I have to click this button to clear the
    to new? We can use symbols, words, up to you."* — a fresh Fable designer asked; his "scroll marks it seen" question
    reopens the standing rule that opening or reading marks nothing (D172 and the No hand-over button line) — not yet a
    choice. The history question (12) is still unanswered.
14. Fable's answer (`2026-12-17-draft-count-r1-read-button-fable.md`), put to him: scrolling should not mark seen; the
    button "● Mark seen" opening "New on Tuesday" with "Mark 2 as seen"; Astra draws it as R1, with R2 (where the gold
    dot sits on "N pending") and R3 (scroll counts as seen?).
15. He asked: *"person's current name rather than the name they had at the time what do u mean"* — told, with a
    picture: a renamed callsign shows its new name on old history lines today; his 3 Nov ruling keeps the name at the
    time; filed for the database step.
16. *"astra what if u want to focus on what affects the schedule only because u are mainly planning the schedule
    right? to see the history. what do u think can be segregated?"* — a question, not yet a choice; Astra asked
    (`D:/raptor-work/451/seg-ask.md`).
17. Astra's answer (`D:/raptor-work/451/seg-report.md`), put to him: a test — does the change alter what the schedule
    says or publishes, who is available or qualified, a warning, or which version is out / signed; three groups
    (the schedule itself; changes that affect it — leave, medical, meetings, courses, postings, Quals and Logic changes
    that change a day; everything else — Leave War bids, grades, balances, manual OIL awards, Tracker, accounts,
    calendar notes, documents, LATE marks, spare-plan housekeeping); keep the window's three tabs and add "Schedule
    only / Everything" to "All changes", Schedule only by default on Edit Schedule, Everything by default on View-only
    Sched; later the per-page History buttons ([HIST-PER-PAGE]); nothing is lost; the hard part is knowing which days a
    Quals or Logic change touches (more recording needed).
18. Asked whether both history questions go on the page with pictures: *"Yes, on the page"* — H1 (the Inputs calendar
    notes' history) and H2 (a "Schedule only / Everything" choice in "All changes") added by Astra after R1–R3.
19. He asked: *"confirm the everything else is accurate that what its currently tracking?"* — the host checked the
    code (`state/changelines.ts`, `engine/editlog.ts` callers): recorded today — Leave War decisions, leave balances,
    grades and the grades list, OIL awards given by hand, Inputs calendar notes, documents on inputs, the LATE mark,
    Quals ticks, a plan created, a day template applied; NOT recorded today — a member's own bid (D263), Tracker results
    (its own stamps), account changes, calendar day titles, calendar note reordering, Logic page settings. Astra's
    "everything else" list mixed both; H2's order corrected.
20. He asked: *"so With this, what goes to the schedule and which one stays out?"* — told the H2 A sort (Astra's
    proposal, sorted by the host onto what is recorded today): Schedule only — the schedule itself, inputs that change
    who is away or busy, Leave War approvals and approvals taken back, Quals ticks only where a day's print changes, a
    day template applied, undo lines with what they reversed; Everything only — leave balances, grades, OIL awards given
    by hand, refusals of bids never approved, Inputs calendar notes, documents, the LATE mark, other Quals ticks, a plan
    created.
21. *"fable what do u think of this categorisation. do u think leave war should also have a history button that
    categorise only things related to leave war?"* — a fresh Fable asked (the sort in 20; the Leave War button is the
    filed idea [HIST-PER-PAGE], D349); not yet a choice.
22. Fable's answer to 21 (`2026-12-17-draft-count-history-sort-fable.md`): the sort is right with changes — label
    "Affects schedule · Everything"; Quals shown on the day made (host: CAT, seat and the warnings' qualifications, AAR
    and SC, in — `engine/validate.ts` reads `.aar`, `.sc`, `.seat`); an OIL day off is an input and already in (host:
    `engine/inputs.ts` type 'OIL', group leave); a Leave War History as a view of the one record, beside its Undo and
    Redo, members read only; the cost is recording members' own bids (today only decisions, D263). Put on the page as
    H2's changes and a new card H3.
23. **His answer:** *"seems like its abit too much of a job correct? for leave war? anyway i agree with fable 1-3
    points"* — Fable's points 1–3 on H2 agreed: the label "Affects schedule · Everything", Quals shown on the day made
    when the schedule prints or checks it (CAT, seat, AAR, SC — the host's correction told to him), an OIL day off in and
    an OIL award given by hand out. **Reading (the host's, to confirm):** this also chooses H2 A, the filter itself.
    The Leave War History (H3) he reads as too big a job — asked whether to keep it off this round, filed.
24. **His answer:** *"Yes, drop H3"* — the Leave War History leaves this round; it stays filed as [HIST-PER-PAGE], with
    Fable's design and its cost noted there.
25. On R1, with a crop of the drawn heading ("2 new ▾" beside "● Mark seen"): *"so if i click on 2 new and mark seen, i
    see the same thing?"* — told: nearly — "2 new" opens the full changes window (its "New to you" tab lists the same
    lines, "Mark all as seen" at its foot, plus "All changes" and "To go out"); "Mark seen" opens only the short list of
    those lines with "Mark 2 as seen"; the overlap is real; three ways out put to him.
26. **His answer: *"Ok 1 door"*** — R1 is C: no separate read button; tapping the day's count opens the changes window
    straight on "New to you", with "Mark N as seen" (the number named) at the TOP of that list instead of "Mark all as
    seen" at its foot. R2 falls away with it (no button, so the gold dot stays beside "N pending" as today). A drawing
    of C comes before any build (D1625), with the other drawings owed. R3 still open.
27. On P3 ("Two printed CATs change on Tuesday. Count one change for the day in both counts and name both people."):
    *"P3 should count the amount of changes yeah?"* — a leaning to count each person's changed CAT (2), not yet
    confirmed; told: it changes today's "pending" too (one entry per day for the printed people marks, frozen warnings
    and brief lead together — `engine/publish.ts warnDelta`), both counts would read 2, in line with his S2 answer (each
    line counted once); asked to confirm.
28. He asked: *"If I say count each person. Which means 2. What else would change"* — told the knock-ons (the bundle
    splits into each person, the brief time, the kept warnings; per person not per mark; a Quals clean-up of ten
    printed people reads "10 pending"; one line per person; "new" moves with it; signatures still clear).
29. He asked: *"Why is printed brief time bundled with 1?"* — told: how it was built (one check for "the printed day
    changed without a schedule edit": warnings first, then people marks and the brief time added to it), never put to
    him; split, the brief time would still be 1 per day, one cause.
30. *"Fable what do u recommend and what do u think each type should count?"* — a fresh Fable asked; P3 not yet chosen.
31. Fable's table (`2026-12-17-draft-count-printed-day-counts-fable.md`) put to him, with: what a kept warning is; what
    differs from today's "pending" (only several on one day: today 1 for the lot); "pending" changes too, at the joint
    switch with "new" (D4189).
32. **His answer: *"ok count each change as fable's table"*** — P3 changed: on a published day, each person whose printed
    marks changed counts 1 (all of one person's marks together 1; "pers" — the ground-crew flag — is one of them); a person
    posted out 1; the brief setting 1 for the day; each kept warning appearing, disappearing or reworded 1; each published
    day counts on its own; in "pending" and "new" alike, switched on with the new "new"; today's one bundled entry ends.
    Whether the warnings and the brief count as "new" at all is still S13.
33. **His answer: *"All as recommended"*** — to the rest of round 13, put to him as: R3 A (only a press marks seen;
    scrolling past never does); H1 A (Inputs calendar notes: who and when kept, earlier lines stay on the day they
    happened, the move recorded; day titles and pure reordering not recorded — P1's "stays in history" gives way to it);
    S11 A (deleting a meeting another changed before you looked: nothing new); S12 A (if the database test fails, the
    new "pending" switches on together with the grouped "new" from history — and alone if "new" is ever dropped); S13 A
    (the printed brief time and kept warnings: "pending" only, never "new"); S14 A ("Mark all as seen" on a day a meeting
    covers clears it on its other days too); P1, P2, P4–P8 as written. **The round is closed.** Answered in it: S10,
    R1 (R2 falls away), R3, H1, H2, P3, S11–S14, P1–P8; H3 dropped.
34. Astra's rule drafts (`D:/raptor-work/451/rules/2026-12-17-draft-count-round13-rules-draft.md`) left three points
    unsettled, put to him with recommendations: (1) S10 when Saber never saw AL1 issued — the withdrawal adds nothing
    (what is out is what she last saw; Hex's unseen edits still count); (2) H2 on the Scheduler Board's changes clock —
    opens on "Affects schedule", as Edit Schedule; (3) S11 and S14 when "new" falls back to counting from history — the
    same answers either way. **His answer: *"All as recommended"*.**

## Recorded (17 Dec 26, chat 451)

The rules, written by Astra (D4037, `2026-12-17-draft-count-round13-rules-draft.md`), recorded on the scheduler page, §History and undo: S10 (items 1–6, 34) D4200; R1 (items 25–26) D4201; R3 (item 33) D4202; H1 (items 10–12, 33) D4203; H2 (items 16–24, 34) D4204; P3 (items 27–32) D4205; S11 (items 33–34) D4206; S12 (item 33) D4207; S13 (item 33) D4208; S14 (items 33–34) D4209; P1, P2 and P4–P8 (item 33) D4210.
