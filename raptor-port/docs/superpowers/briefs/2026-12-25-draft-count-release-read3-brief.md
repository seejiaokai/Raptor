# [DRAFT-COUNT-HANDOVER]: the read of the last fixes, one fresh, blind Opus (chat 595)

Read only `git diff ce5d65f562..<the commit named to you> -- raptor-port/src raptor-port/e2e`, and as much round it as you need. You did not write it; read no walk report, no other reader's report, no design, no `HANDOFF.md`, no evidence sheet in `raptor-port/docs/handpass/`. Edit nothing in the checkout; single unit test files only; throwaway tests in a copy under `D:/raptor-work/595/reader3/`, a `node_modules` link there removed again as a link, never by a recursive delete.

**Rulings:** D4571, D4572, D4569, D3954, D3466, D4133, D4296, D99, D107, D169 (`grep -h '^| D4571 |' .claude/decisions-full/*.md`, the shell). The rule the count now follows: a change that stands undone is as if never written, its Undo and Redo lines with it. Kept on purpose: on an item you know, someone's unseen change you overwrote and then undid is new again. The exact count's switch (`UNITS_V2`) is off and its behaviour unchanged.

**Your main job, two halves.**
1. **A change hidden, or a number with no line.** Someone else's change that still stands, unmarked by you, must count, be NEW and be listed; one that does not stand must not. Try to break the undone rule: an Undo of a step that changed several places, some seen; Undo and Redo by different people; an Undo after a mark; a step undone when a later change stands on the same place; a day replaced by a template, a plan or a withdrawal; an input over several days, moved, filed for another week; delete and Undo of a thing holding other things. A random run against a small model of your own, Undo and Redo in it, is worth more than reading.
2. **Security: what one person sees of another.** The press on View-only Sched draws the day a second time with addresses, off screen (`ui/viewland.ts`, `html.ts viewDayAddressed`). Can anything a member may not see reach the page, the copy, a message or the History card; can anything on View-only Sched become editable, draggable or armed by it; does a failure half-way leave the addresses on for the next draw; the cost of one press in a big week.

Leave out demo data already stored (D56) and what `origin/main` does the same, unless made worse; name that in one line.

**Report, at most 500 words:** each claim with the presses, what shows, what should, the ruling, the place, ORDINARY or RARE, and a failing test for it. Then what you checked and found right, in one paragraph.
