# Round 14 — a fresh Fable's review of every recommendation, at his ask (20 Dec 26, chat 493; Fable 5.2, high)

Model: Fable 5.2 (checked first). Thinking level: high. Read only; nothing changed.

## 1. Verdicts

| # | Verdict | Reason |
|---|---|---|
| O1 | Agree (A) | My own answer was A. Extra reason the page omits: a day whose only pending is a brief setting or kept warning can never be new (D4208), so B always lands on an empty list there. |
| O2 | Agree with a change | A is right: one fact, read once. The design needs a reach rule (below). |
| O3 | Agree (A) | His S10 reason applies whichever button took AL1 back. The page discloses the one line of D4200 it changes. |
| T1 | Agree with a change | It does not say which tab the board's History button opens (below). |
| T2 | Agree | Follows D4205 "each issued day stands alone". Worth adding: with O2 A, one press takes the clock from 3 to 0. |
| T3 | Agree | Matches "Sort all" counting each list (D4167); disclosed. |
| T4 | Agree, but he must know one consequence | Below. |
| T5, T6 | Agree | Your own issue is known to you; the drawing shows "AL2 → ORIG" opening to both. |
| T7–T12, T14 | Agree | Each consistent with D4201–D4204; T14's raw date is today's fault (note-wed-now). |
| T13 | Agree | CHECKED `ui/board.ts:1911`. |
| DR1 | Agree with a change | One wrong number, two small inconsistencies (below). |
| DR2, DR3, DR5, DR7 | Agree | Counts, names and lists match their captions and rulings. |
| DR4 | Agree with a change | Tab number and list disagree in two pictures (below). |
| DR6 | Agree with a change | The short form drops names the app already shows (below). |

## 2. The ones that are not a plain agree

**O2 — what one press may clear. Fix in the design, no need to ask him.**
- Situation: Hex makes Ranger CAT B and also starts his SANS posting on Thursday. Tuesday's line reads "CAT C → B"; Thursday's reads CAT plus SANS.
- Under A as worded, Tuesday's press clears Thursday's dot, though the SANS change was never listed to her.
- Fix: clear another day only where that day's line for the person shows nothing the marked line did not. Keep D4209's time limit (a later save that never reached her screen stays new).
- Place: design §4.3 and build-plan step 4b. That SANS is read per day is ASSUMED from the design; `sansOnP` is unchecked there too.

**T1 / O1 — the other doors still open an empty list. He should hear this with O1.**
- Situation: nothing is new. Saber taps Edit Schedule's top clock (no number) or the board's History button. Both open "New to you": "Nothing new to you…".
- CHECKED: `ui/Shell.tsx:457` and `ui/SchedBoard.tsx:789` both open tab `new`; design §8 keeps them "as today".
- The same happens on a week past its two weeks, where nothing can ever be new (P8). `old-402` is drawn on that empty tab, though design §14 says that door opens "All changes".
- `hist-board` draws the board on "All changes", so T1 and DR2 can be read two ways.
- Fix: one rule for every door. Something new opens "New to you". Nothing new: "N pending" opens "To go out", and a clock without a number opens "All changes".

**T4 — the case his S10 words described can still pass silently. He must know before "fine for all".**
- Situation: Saber marks Hex's three edits. AL1 goes out. She looks, sees the AL1 tag, and has nothing to press (T10). Hex withdraws it.
- She sees ORIG, "3 pending", no dot — "u saw AL1, then suddenly a previous version".
- It follows D4200 and D4202 (only a press is evidence), and the heading itself does change, so I do not disagree.
- If he dislikes it, the alternative is: an issue that went out with nothing in it new to you counts as seen by you, so its withdrawal is "1 new".

**DR1 — fix the drawings.**
- `meet-other` (phone and PC): Wednesday is published, "1 pending ●", "To go out · AL1 1". The meeting extended onto a published Wednesday is itself waiting to go out (D4165; design §2.2a rule 1). It should read "2 pending ●", "To go out 2", "New to you 1" — or keep Wednesday a draft, as in the two pictures before it. ASSUMED: the meeting prints on Wednesday.
- `scroll`: the caption says "both day dots remain" and shows Tue and Wed; the picture before it has only Tue.
- `old`: see T1 above.

**DR4 — fix the drawings.**
- `same` shows "All changes 17" and `undo-b` "All changes 12", each over two listed lines and blank space. T8 says the number counts the lines in view.
- `undo-b` heads the entry "AL1 withdrawn"; `unseen-history` heads the same kind of entry "The day".

**DR6 — he should know before approving, or fix first.**
- `short-out` and `short-pub`: the short form's "To go out" line has no names.
- Today's "To go out" already lists "Ranger half day → full day" and Pike's (`oil-now`, "In the app today"; design §6: "this entry already exists").
- P6 only allowed leaving names off the added notice. As drawn, the short form removes what is built.
- Fix: the short form keeps today's "To go out" rows.
- Smaller: `oil-draft` says "All changes 7"; `oil-history`, the same example, lists 5.

## 3. Missing from the page

1. The door rule above, as one sentence added to O1.
2. T4's consequence in plain words.
3. T2 should say that under O2 A one press takes the week's 3 to 0.
4. T4 and T5 have no picture ("3 pending" with and without a dot after a withdrawal). Words only is acceptable, but T4 is the one he may want to see.

No recommendation contradicts a ruling without the page saying so. I found no third option better than A and B on O1–O3.

## 4. Checked, and not opened

**Checked in code**
- `ui/interactions.ts:1113`: "N pending" opens "To go out" today (O1's claim).
- `engine/publish.ts:1545`, `undo/describe.ts:53`, `state/changelines.ts:629`: Undo of a publish runs the same retract; the words "publishing an amendment" and "AL1 withdrawn" (O3's claim).
- `engine/validate.ts:116`: "CO approval needed" is a kept warning, so `both-402` is right.
- `ui/ChangesWindow.tsx:327`: the button sits in the foot today.

**Not opened or not checked**
- PC pictures: I opened 6 (`own-a`, `cat-before`, `undo-a`, `meet-other`, `oil-draft`, `week`). The rest are unchecked for phone/PC differences. Every phone picture on the O and DR cards was opened.
- Design: only the sections named in the brief. `build-plan.md` headings and O1/O2 mentions only. `drawings-list.md` not read; `oil-line-mockup-spec.md` searched, not read.
- Rulings: D4200–D4210, D4047, D99, D100, D113 read as full rows. D4161–D4167 and D4189–D4199 as rule cells cut at 2,600 characters. The scheduler page's own lines and the `answered/*.html` cards not opened.
- The app was not run, so "In the app today" pictures are taken as real. O2's "three days, no dots today" is ASSUMED from `cat-now`.
- Not checked: whether Undo of a publish restores the four signatures; whether one save can reword and move a note (T11).

**Files**
- Page text: `C:/Users/User/AppData/Local/Temp/claude/s/195163085623/scratchpad/index.txt`
- Drawings: `D:/raptor-work/459/page/img/r14/`
- Design: `D:/raptor-work/chats/Raptor/docs-guard-light-download-482-64c7b6/raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v5/`
- One scratch crop I made: `C:/Users/User/AppData/Local/Temp/claude/s/195163085623/scratchpad/crop-cat.png` (safe to delete).
