# [DRAFT-COUNT-HANDOVER] Astra's design for "N new", and the host's check of it (chat 606, 26 Dec 26)

**The plan for "new", by his yes of 27 Dec 26 (D4588).** No build without his word.

His ask, to chat 606: "astra could u help to think of a solution of this new function?" One Astra run, high thinking, in a private copy at 9540e93caa. **A design and a trial held in memory. Not built, not a ruling, no app file changed.** D4585 stands: "new" comes back only on his word.

## The design in short
One shared record of every change: which box, what it became, who, in what order. Each person has only a bookmark: where they last pressed "Mark as seen". For a reader, the app takes the day as it stood at her bookmark, lays her own later changes on it, and compares that with the day now. It also remembers what she worked on, so she is told if someone else takes it away. Meetings carry their record with them when they move; each plan has its own. It keeps D4161 (one shared record, no personal copies) and D4586 (new until marked). Astra's own report, word for word, is below.

## The host's check
- **Its tests, run again:** 43 of 45 worked cases, 12 of 12 harder ones. The wants in its copy of the 45 are unchanged.
- **The two it disputes: Astra is right, the host's wants were wrong.** Case 17: a Thu to Fri meeting made to start on Wednesday is new on Wednesday only (D4199). Case 36: someone taking back an issue you published yourself is 1 new (D4292). So it reads all 45 as the rulings have them. **This corrects `chat-606-when-you-leave.md`:** its "comparison's own gap" is no gap, and all four ways there hide the withdrawal. Each way's total of hidden cases stays the same.
- **New random sessions** (seeds Astra did not use, 155 sessions, 32,100 readings, 10,260 with news), beside Astra's separate reference: 3 hidden, 2 false, each in one session.
- **A second reference, by the host** (`zz-check-model.ts`; schedule, publishing and meetings, 20,756 of those readings; plans and withdrawals left out): 10 hidden in one session, 0 false.
- **The three odd sessions** are rare and arguable: a publish taken back, put back by Undo, and taken back again; a plan picked and the pick undone; a meeting someone changed, undid their change to, and someone else then deleted.
- **A real hole, in the wiring and not the method:** the trial lists by hand the details it watches, and leaves out traffic lines, a jet's stores (tk2, tpod, nav, bombs) and a sim's extra names. A change there reads nothing. Request rows' remarks also read nothing on the row; they are the meeting's own remark, watched there. A build must take its list from the "pending" comparison, with a test that fails for any detail left out (`zz-check-blind.test.tsx` does this).

## Before any build
1. **The database test** (D4161, D4162): saving the record together with the change, two people saving at once, how fast a week opens, how the record grows. About 70 to 110 bytes a change at the middle, up to 931 seen, before the database's own overhead.
2. **In-time lines need a lasting identity.** Today they are plain text, so an edited line looks like one removed and one added.
3. **Exact numbers.** The random runs check that there is news, not how many. The 45 and the 12 check exact numbers.
4. Leave, OIL, Quals, moves across weeks, a real browser and two real devices: not tried.

## Astra's report, word for word

> ASTRA-606-NEW-DESIGN, 9540e93caa
>
> ## 1. For the owner
>
> **I think a sound answer exists. I would keep “new” out of the app until the database trial.**
>
> Keep one shared record of exactly what changed, who changed it and what each box contained. Remember where each scheduler last pressed “Mark as seen”.
>
> Suppose Hunter adds a Thursday meeting. You add a remark to it. His meeting still counts as one new thing. If he deletes it, you get one new thing because he has taken away something you worked on. Had you never touched it, its creation and deletion would cancel out.
>
> The important distinction is that working on something tells the app you would miss it. It does not mean you have accepted everything Hunter did to it.
>
> The trial found no hidden or false alerts in 12,208 random readings against the independent model. Two of the 45 original examples disagree with your earlier decisions. I have kept those disagreements visible.
>
> ## 2. The design
>
> **Shared versions, personal bookmarks.** Store an initial version and subsequent changes to individual boxes, identified by stable item and plan identities. Each save records its author, sequence, operation identity and actual changed values, including additions and removals.
>
> For each reader, reconstruct what they marked, then apply their own subsequent assignments to those boxes alone. Remember separately which items and meeting days they worked on. Compare that result with what stands now. Group differences only afterwards, covering an addition and its contents together and matching a person's departure and arrival as one move.
>
> Two states alone cannot answer the question. I tested identical starting and finishing times with different authorship between them. The correct answers were zero and one. The recorded assignments distinguished them.
>
> - **Mark** advances bookmarks only through the versions displayed. Opening and leaving do nothing.
> - **Undo** retracts the reader's unmarked assignment, uncovering an earlier unseen change. Redo reapplies it. Undo after marking is a new assignment.
> - **Meetings** have one identity across dates. Their details travel with them. Coverage changes determine arrivals and departures. Marking either affected day clears the meeting everywhere.
> - **Plans** inherit their source's history when duplicated. Each keeps its own bookmark. Selecting a plan changes the comparison point without acknowledging its contents.
> - **Two devices** share bookmarks. A delayed Mark cannot move one backwards or acknowledge a later save.
>
> ## 3. Results
>
> **Original 45 cases — 43 right, 1 hidden, 1 false against the supplied expectations.**
>
> | Case | Expected | Trial | Why I disagree |
> |---|---:|---:|---|
> | 17. Meeting extended backwards to Wednesday, reading Friday | 1 | 0 | Friday still prints the same. D4199 and D4298 count the gained day. |
> | 36. He withdraws the original she issued | 0 | 1 | D4292 explicitly counts withdrawal of her own issue. |
>
> Neither expectation was changed.
>
> **Final random trial — 60 sessions, 24 steps each.**
>
> | Area | Readings | With news | Hidden | False |
> |---|---:|---:|---:|---:|
> | Schedule | 2,080 | 479 | 0 | 0 |
> | Meetings | 3,832 | 1,772 | 0 | 0 |
> | Plans | 2,088 | 416 | 0 | 0 |
> | Publishing | 2,124 | 347 | 0 | 0 |
> | Mixed | 2,084 | 1,073 | 0 | 0 |
> | **Total** | **12,208** | **4,087** | **0** | **0** |
>
> Individual meeting checks also found zero missing or extra meetings.
>
> The unchanged earlier model gave 54 apparent hidden and 193 apparent false readings. It remembers meetings separately by day. I reproduced it losing Hunter's remark when she moves his meeting herself.
>
> **All 12 additional challenges passed after two repairs.** They exposed a missed departure from a meeting she edited, double counting after switching plans, and a plan selection wrongly acknowledging a temporary addition.
>
> Random checks establish whether news exists, not every exact numerical grouping.
>
> ## 4. Cost
>
> One shared change record per effective save. Across 635 records, the measured payload was 79 bytes median, 198 bytes at the 95th percentile and 417 bytes maximum, excluding database overhead, indexes and initial versions.
>
> Mark writes bookmark positions. Navigation writes nothing. Opening needs the relevant shared versions, bookmarks and subsequent changes. Keep shared checkpoints and indexes so long histories need not be replayed in full.
>
> Save the change record and schedule together under a version check. Concurrent writers must re-read conflicting versions and reconcile before retrying. Never silently overwrite another person's save.
>
> Dataverse must prove atomic saving, contention handling, storage growth and opening speed.
>
> ## 5. Rulings
>
> No ruling needs changing for the proposed design. It preserves D4161. D4162 remains unproven. D4585 still requires the owner's word before reinstatement.
>
> ## 6. Strongest remaining risk
>
> A missing or unstable item identity can silently attribute a change to the wrong box. In-time lines still lack permanent identities in this trial. I would require those before trusting unrestricted text editing.
>
> **Not checked:** real database saves, simultaneous devices, browser performance, cross-week moves, leave, OIL, qualifications, complete field coverage or exact random counts.
>
> Five isolated `zz-astra-*` trial files remain in the requested folder. No app or earlier trial file changed.
>
> END-ASTRA-606
