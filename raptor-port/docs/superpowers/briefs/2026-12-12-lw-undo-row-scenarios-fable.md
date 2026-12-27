# Scenarios — an Undo on the Leave War brings the man's row into view (a fresh, blind Fable, chat 370, 12 Dec 26)

The brief: `2026-12-12-lw-undo-row-scenario-brief.md`. Saved whole from the designer's hand-back; designed blind to Astra's list.

Scenario list — an Undo / Redo on the Leave War brings the man's row into view too (designed blind, from the brief and a read of the app's code; nothing written, nothing under D:\raptor-work\370\ opened).

What I learned from the code, used below: the Undo's landing asks the war for a DAY only, softly (move only if the column is out of view); it is skipped entirely while Approvals or Balances stands in the grid's place when pressed on the war itself; pressed on another page it first puts the Grid in front. A Required figure's Undo also lands on the war on its date (no man). An input filed on the Inputs page that shows on the war does NOT make the war the landing if he is already on the war.

Sign in as an admin (Saber) unless a scenario says otherwise. "Far-down man" = someone in the last group on the page (e.g. Personnel, or the SANS group with "+ SANS" on); "top man" = first pilot row. Each scenario wants a picture before the press and after it.

A. The fault as found — from another page

1. Desktop. Grid at its top. Place an LL on a far-down man (scroll down, tap, place), scroll the grid back to the top, go to Inputs, press Undo.
   EXPECTED: the Leave War comes forward on the Grid, the day's column in view AND that man's row wholly visible between the pinned date row and the window's foot; the LL gone from his cell. Press Redo there: nothing moves (row and column already in view), the LL back.

2. Desktop. Same as 1 but the far-down man's change is on a day in a far month (e.g. November while the war lands on today's month).
   EXPECTED: both moves happen in one go — the column in view and his row in view; the cell itself visible, not hidden under the pinned names, the pinned dates, or the Manning rows if they are open and pinned.

3. Phone. Same as 1 from the Inputs page.
   EXPECTED: his row and the day both in view, his cell not under the pinned date row, the month buttons or the top bar, and not behind the manning bubble at the foot.

4. Desktop. Change on the TOP man; go to Edit Schedule; press Undo.
   EXPECTED: war comes forward at its top; no up/down movement; column rule as today.

5. Desktop. Leave the war from Balances (so it would reopen on Balances), having earlier placed leave on a far-down man. Press Undo on Inputs.
   EXPECTED (D3610): the Grid comes forward, not Balances, at the day undone, and his row in view.

B. On the war itself — row out of view

6. Desktop. Place LL on a far-down man; scroll up to the top; press Undo.
   EXPECTED: the grid moves down just enough to show his row; it does not move sideways (column was in view).

7. Desktop. Place LL on the top man; scroll to the very foot of the page; press Undo.
   EXPECTED: page moves up; his row is shown wholly BELOW the pinned date row (and below pinned Manning rows if open), not tucked under it.

8. Desktop and phone. Row in view, column out of view (slide sideways three months after placing). Undo.
   EXPECTED: sideways move only; the page does not shift up or down by even a pixel (compare the row's place in the two pictures).

9. Desktop and phone. Both in view. Undo, Redo, Undo.
   EXPECTED: nothing moves at all, three times (D670).

10. Desktop. His row is HALF cut by the window's foot (scroll so only its top half shows). Undo.
    EXPECTED — a reading: "in view" for a row means wholly visible, as D670's reading (1) has "wholly" for a column; so the page nudges to show the whole row. Same with the row half under the pinned date row. If the build leaves a half-shown row alone, report it as a question, not a pass.

11. Desktop. Row sits just above the foot but hidden by something standing over the foot — the manning bubble, the slim "Back to Approvals" bar, the day panel opened from a date heading.
    EXPECTED — a reading: a row covered by a panel standing at the foot is not "in view"; say what the build does, with a picture, for his call.

C. Each kind of step (one desktop pass, row out of view each time; a phone pass for the ones marked P)

12. A bid placed by a member (sign in as Ranger, bid on own row when Ranger's row is far down or scrolled away), Undo. P
13. Approve from the bid window; Undo (leave back to pending). Then Refuse; Undo.
14. Move: pick up a leave on a far-down man, land it two weeks later, scroll to top, Undo; then Redo.
    EXPECTED: his row in view both times; column rule on the day the step names. Note which day the build lands on (the old or the new) — picture both.
15. Delete an approved leave; Undo.
16. Grant OIL (FO) on a far-down man; Undo. And an OIL award's own Move (day window card); Undo.
17. A drag across five days on one man (one leave, one remark); Undo.
    EXPECTED: his row in view; the column of the step's day by the unchanged rule.
18. CSE or OD filed from the war's bid window on a far-down man; Undo.
19. An Other / Attach from the ⋯; Undo.
20. A change of kind (LL to OL, second tap) or of half (Whole day to AM); Undo.
21. Remarks typed on an approved leave from the war; Undo.
    EXPECTED: wherever this Undo lands today, if it lands on the war his row is brought into view; if it lands elsewhere, unchanged from `main`. Report which.
22. A drag block over SEVERAL men (three rows, two of them far apart — use Rearrange or a group fold first so they are far apart, or pick rows around a fold), Delete, scroll away, Undo.
    EXPECTED — a reading of "the first of them": the first man of the step is brought into view; the page does not bounce between men. If that first man is already in view and the others are not, nothing moves up or down.
23. "Approve all" on Approvals with requests for a top man and a far-down man; go to the Grid; scroll so neither... then Undo from the Grid.
    EXPECTED: one move, to the first man's row; no flicker.
24. A group leave or course filed for several people on the Inputs page (three men, the first of them far down); from Edit Schedule or Admin press Undo.
    EXPECTED: wherever this Undo lands today is unchanged; if the war comes forward, the first man's row is in view.

D. No man — nothing moves up or down

25. Desktop and phone. Scroll halfway down the grid. In another tab of work earlier: add a public holiday / an event on an Event row. With the Event rows out of view (scrolled down), press Undo.
    EXPECTED: no up/down movement; sideways only if the day's column is out of view.
26. Type a Required figure (Manning block), scroll far down, Undo. And from the Inputs page, Undo of a Required figure.
    EXPECTED: war on the day; page not moved up or down (from another page: opens where the war stands / at its top).
27. A counter deleted by its cross in Rearrange; Undo. A period's open-bidding dates changed; Undo. A balance or grade changed on Balances; Undo pressed on the Grid.
    EXPECTED: nothing moves up or down; no error; no stale ring.
28. Straight after scenario 6 (a man step), do a no-man step (holiday), scroll away, Undo the holiday.
    EXPECTED: the page does NOT go to the previous step's man — no leftover "which man" from the earlier Undo.

E. The row is not drawn

29. Desktop and phone. Place leave on a man in OPS W; FOLD his group; press Undo (from the war, and again from Inputs).
    EXPECTED: no crash, no jump to some other row or to the top/foot; the column rule still applies; the fold stays folded (a reading: the Undo does not unfold a group — if the build unfolds it, show him). Unfold afterwards: the leave is gone.
30. "+ SANS" on; place leave on a SANS man; take the SANS group off in Settings; Undo.
    EXPECTED: as 29 — nothing wild; column rule only.
31. Place leave on a man, then post him out as Delete / archive on a date so his row leaves the war (or switch the View to another period where he has no row); Undo of the leave.
    EXPECTED: no error, no wrong row brought into view. Note: the posting itself is no Undo step.
32. Rearrange mode on (wider name column, grips), row out of view, Undo.
    EXPECTED: his row brought in; Rearrange stays on; no row is picked up.
33. Phone, CAT sub-headings: the man is the first row under a group heading or CAT sub-heading at the top edge.
    EXPECTED: his row lands clear of the pinned dates; the heading above him need not show.

F. Windows and other pages standing over the grid

34. On Approvals (grid's place taken), Undo an approval of a far-down man.
    EXPECTED: Approvals does not move and stays up (as today); then tap Grid: the grid is where he left it — it did not silently jump while hidden. (Reading: the row ask is dropped with the day ask.)
35. On Balances, same.
36. On the OIL tab / an open OIL tracker, Undo an OIL award made on a far-down man.
    EXPECTED: the tracker he is reading does not move; on closing it, report where the grid stands.
37. Desktop. A bid window or the person window open on man A (in view); Undo takes back an earlier change on far-down man B.
    EXPECTED: report what happens to the open window (closes or stays, as on `main`); the page movement must not leave the open window's cyan-marked day pointing at the wrong place, and no window opens for B.
38. Phone. The day panel open from the foot, or the bid window open over the grid; Undo a change whose row is hidden behind that window.
    EXPECTED: as 11's reading — picture and report; the phone's own "scroll the tapped day above the window" must not fight the Undo's move (no double jump).
39. Phone. The Events list or "Open for bidding" open as a full page; Undo a man's leave.
    EXPECTED: the full page stays; on closing, grid not left half-scrolled or blank.

G. Phone zoom and pinned parts

40. Phone, pinched out to about 0.4 (whole month across). Change on a far-down man, scroll to top, Undo.
    EXPECTED: his row in view at that zoom; zoom unchanged; pinned dates and names still over their own columns and rows; nothing blank.
41. Phone, pinched in to 1.4. Row above the pinned dates. Undo.
    EXPECTED: row lands below the pinned dates at their zoomed height (not hidden under the taller zoomed date row); the month buttons and top bar keep their size.
42. Phone, Manning rows open (several counters, tall) and, separately, folded. Row just under them. Undo.
    EXPECTED: no false "in view" for a row that is behind pinned rows; no move when it is truly visible.
43. Phone and desktop. Check the pinned dates and top bar after the up/down move: one settled picture and one straight after the press.
    EXPECTED: no blank dates, no top bar coming loose, no see-through pinned cell (D1281's picture-after-each-tap).

H. The ring, repeats and odd timings

44. After any Undo that moved to a row (desktop and phone): what marks the place?
    EXPECTED — D1449 as the brief cites it: if a ring is drawn on the day brought into view it is the Leave War's cyan, on the right man's cell (not on the date only, not the app's darker blue). If `main` draws no ring on an Undo, none is expected — compare with `main` and report either way.
45. Press Undo five times fast over changes on five men far apart (top, foot, middle, top, foot), then Redo five times.
    EXPECTED: ends on the last step's man, his row in view, grid not stuck mid-scroll, no blank months (the grid draws months lazily), Undo/Redo buttons still right.
46. Undo while the page is still scrolling by momentum (phone flick, then press Undo at once; desktop wheel).
    EXPECTED: ends with the row in view; the flick does not carry it away again.
47. Desktop at 1536 wide at 125%, then a short window (drag the browser to about 500 high) so only a few rows fit under Manning.
    EXPECTED: row still brought wholly into view; if the pinned parts leave less than one row of room, nothing loops or jitters.
48. Desktop: Ctrl+scroll the grid out and in, repeat 6 and 7.
    EXPECTED: same as at normal size.
49. Undo from another page when the change's day is in a DIFFERENT period from the one in View (e.g. leave placed in the 2027 period, View back on 2026).
    EXPECTED: unchanged from `main` for which period shows; if the period switches, his row is in view there; if it does not, nothing moves to a wrong row.
50. Member (Ranger) on the war: his own bid placed, scrolled away from his own row, Undo.
    EXPECTED: his own row brought in; its "this is you" ring and the selection look intact.
51. Two squadrons, if the build has them: Undo pressed while a squadron he only views is picked, for a change on his own squadron's far-down man.
    EXPECTED: whatever the page door does today (goes or refuses) is unchanged; if it goes, the right squadron's man's row is in view; if refused, nothing scrolls.
52. Reload the page after a change (Undo list is session-only): Undo greyed — no scroll on load from a stale ask. And: sign out and in as another person — the war opens at its normal landing, not on the last Undo's row.
53. The day turning at midnight / a return to the war tab later (leave the war, come back without pressing Undo).
    EXPECTED: the war reopens where he was (D3610); the last Undo's row is not re-asked on return — the move happens once.

I. A question for the host, not a walker step

54. An input filed on the Inputs page that shows on the war (a leave, an Other under Unavailable) and is undone WHILE he stands on the war: by my read of the code the war is only an "also" page for it, so no day and no row is brought into view. Reading: D672's "moving to the change only when it is out of view" would have it move; the brief's change does not claim it. Walk it once on desktop (leave filed on Inputs for a far-down man, go to the war at its top, Undo) and put the picture to him only if the change undone is not shown.

Readings these rest on, each marked above: a row is "in view" only when wholly visible (10); a row covered by a foot panel or window is not in view (11, 38); a folded or hidden group is not unfolded by an Undo (29, 30); "the first of them" for several men means one move, to the first (22–24); the row ask is dropped with the day ask while Approvals or Balances stands in the grid's place (34, 35).
