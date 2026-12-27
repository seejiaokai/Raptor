# The words of the five drawings, for the builder (26 Dec 26, chat 599)

The drawings: `raptor-port/docs/mock/2026-12-26-five-drawings/`, APPROVED by him 26 Dec 26, all five as drawn, *"A yes"* (D4611). Drafted by one Opus, reviewed by two others, then read by a fresh Fable on his *"yes, have fable review the wording"* (one read only). The host checked its three main points in the code and took them all.

**The words as drawn now**
- 1a: "Can't undo that, because you've changed access on 149 since. Ranger still has View of 149. Change it back on Admin → Users. Press Undo again for your older change: a day note."
- 1b: "Already undone. Hunter no longer has Plan of 149. Press Undo again for your older change: a day note."
- 1c, the grey arrow: "Already undone. Hunter no longer has Plan of 149." No "Pick 149 to undo your last change there." after it: that Undo gives the Plan back. The same after 1a's grey form.
- 2a: "You're posted out from Wed 14 Oct." / "You can't sign in from that day. Before then, save screenshots of any data you need, such as your leave and Tracker progress."
- 2b, which takes the place of 2a on his bell: "You're posted out from tomorrow, Wed 14 Oct." / "You can't sign in from that day. Today, save screenshots of any data you need, such as your leave and Tracker progress."
- (2a and 2b reworded after his *"2 i think perhaps ask the person to archive data they need?"*, one fresh Opus reading the new line. "Screenshots" because no button saves a copy; not "archive", which in the app is what an admin does to a man.)
- 3: "RECON · archived", "RECON · deleted"; "arch" and "del" in the closed box that picks the student.
- 4a: "It was made on Mon 3 Aug."
- 4b: "Not brought in, deleted since the backup was made: RECON (26ABSG)."
- 5a: "On the Tracker he leaves 26ABSG (1 event to do). To keep him on it, archive him instead." Drawn in the amber look of D4416 (place 6 of [ASK-TWICE-AMBER], not built): the two are built together, or this line first goes under today's grey note.
- 5b: "On the Tracker he leaves 26ABSG (1 event to do) unless he finishes it by then. To keep him on it, pick Overseas Sqn instead. It archives him."
- (5a and 5b no longer name the courses he stays on: said once, in fewer words, D300. One fresh Opus read them.)

**Cases the drawn words do not fit: never use them fixed**
- 1a and 1b, the middle sentence says what stands now. A right that was ended: "Ranger still has no View of 149." or "Hunter has Plan of 149 again."; changed to something else since: "Hunter has View of 149 now." Roles, sign-ins, callsigns, places and an added squadron have no words yet: written and read before the build; "access" in 1a is untrue for a callsign or a place. (Since 27 Dec 26, D4614: worded in 2026-12-27-undo-notes-words.md, which wins; "now", never "again".)
- 1a for an added squadron leaves out "Change it back on Admin → Users." (the app cannot remove one).
- The tail: the app's other refused Undos say "Press Undo again for: <change>." (`undo/timeline.ts`, `tell`). One wording everywhere: "Press Undo again for your older change: <change>." The test in `timeline-cr.test.ts` turns with it.
- 2a and 2b: "and Tracker progress" only for a man on a course.
- 4a: a file from another year gives it, "It was made on 3 Aug 25."; a file with no date leaves the sentence out.
- 5a on an archived man's row (Admin → Users uses one note for both rows, `DELETE_GOES`): "To keep him on it, leave him archived."
- 5a and 5b: several courses, "he leaves 26ABSG (1 event to do) and 27ABSG (no events yet)", "on them", in 5b "unless he finishes them by then"; no course he would leave, no line at all.
