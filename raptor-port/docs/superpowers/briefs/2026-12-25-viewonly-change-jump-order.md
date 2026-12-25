# [VIEWONLY-CHANGE-JUMP], built inside [DRAFT-COUNT-HANDOVER] (chat 595, 25 Dec 26)

For a fresh Opus, high thinking, in D:/raptor-work/chats/Raptor/hungry-blackwell-1f3d7f (branch claude/draft-count-handover-360). Tests first. No commit, no push.

**The fault.** On View-only Sched, a press on a change in the changes window says "That detail is not shown on this page" though it is drawn in plain sight. Edit Schedule and the Board go there. Met with an In-time line, a formation's MSN box, a day note, a programme item's and a ground item's remarks, and a cancelled line, jet, duty, sim, ground and programme item; a member and an admin, desktop and phone. An input's line lands. By D99, D107 and D4572 a press takes the view to the change. Backlog: `grep -n -A2 '^### \[VIEWONLY-CHANGE-JUMP\]' OUTSTANDING.md`. Pictures: D:/raptor-work/595/walks/2026-12-25-fixes-cloud-5/pics/desk/y5-*, y6-*.

**Where.** `raptor-port/src/ui/interactions.ts jumpToChange` finds the cell through `histbubble.ts findHistCell`, by the address an editable box carries; the read-only drawing (`ui/html.ts`) prints none.

**Do.**
1. List every kind of change the window can name (the slot-key grammar in `raptor-port/CLAUDE.md`), and for each say if a press lands on View-only today: its working copy, its issued face, a look at an older version. A test over that list, seen failing.
2. Mend it at the one place that serves all kinds, not kind by kind. A press lands on the box, or on its row where View-only draws no box of its own, and flashes as Edit Schedule's does.
3. What truly is not drawn there still says so: a row deleted, a scheduler-only note for a member, a version that does not hold the change. Nothing hidden from a member is printed into the page, not even as an address that tells of it (D169 keeps the history's own words as they are).
4. Nothing on View-only becomes editable, wears an edit look, or opens a History bubble it did not open before. A box's place, size and words do not change. The page's text grows little: say by how much for the demo week; `npm run perf` ceilings hold.

**Leave alone:** `ui/changesmodel.ts`, being redesigned by another, and its tests; the exact count's files; chat 592's browsers and ports 3580 and 3581.

**Checks:** the touched test files one at a time, `npm run build`, `npm run lint:changed`, one browser test for a desktop and a phone press; on the built app, one picture each of a cancelled jet and a remark landed, as Ranger. One wait a step, at most 4 minutes. A test that must now expect the opposite is named with its ruling; if there is none, stop and tell the chat.

**Report, at most 300 words:** the list of kinds with before and after, what changed and where, tests with counts, the text's growth, what is still not reached.
