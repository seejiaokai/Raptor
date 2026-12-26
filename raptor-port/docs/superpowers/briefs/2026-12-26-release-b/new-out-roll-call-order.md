# Roll-call and removal list: "new" comes out whole (chat 600, 26 Dec 26)

Read only. The owner said, 26 Dec 26, to "Shall I take "new" out completely, including the "3 new" people see in the live app today?": "We can take out new. But because we worked on new, we fixed some issues regarding the count of pending correct? Those counts can still stay". You list what must go, what must stay and what would break; the host builds it.

Code: `D:/raptor-work/600/fable1/raptor-port` (clean, at 9540e93caa, the same app code as the branch). Change nothing there. The rulings and documents: `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3` (read, never write).

**Open first:** the scheduler page `.claude/rules/decisions/scheduler.md`, History and undo (from about line 505 to 575); the full rows by `grep -hE '^\| (D4580|D4583|D4567|D4207|D4297|D4290|D4295|D170|D172|D3465|D3501|D3502|D3959|D3960|D3964|D4204|D4561|D4292|D4296) \|' .claude/decisions-full/*.md`; `raptor-port/docs/find-your-way.md` and `docs/feature-impact.md`, the parts on changes and history; `docs/data-schema.md`, what a history line and a person's "seen" mark save.

**What it is to look like:** way A, `D:/raptor-work/600/draw/pics/A-desktop.png` and `A-phone.png`; a throwaway patch that drew it, `raptor-port/docs/mock/2026-12-26-number-out/way-A.patch` there (a drawing: judge it, find what it left).

**Give:**
1. **Every place a person can see or meet "new":** headings (Edit Schedule, Board, View-only; draft, published, issued face, an older version, next-week preview), the top clock, the week tabs, the ⓘ panel, the changes window (tabs, day dots, NEW, Mark, its empty words, which tab opens, the gold dot's key line), OG tags, the pucks, the History bubble and its dots, "To go out", hovers and hints, the Logic and Help pages, the guide's routes, the bell, print. For each: file and line, *goes / stays, because / changes to*. Say where taking it out leaves a gap, an odd space, a lone tab or a sentence that no longer makes sense.
2. **What must NOT go:** "N pending" and its switched-off better count (`engine/units.ts`, `listmatch.ts`, `count.ts`, `penditems.ts`, `ownparts.ts`, `lineup.ts`, `unitswitch.ts`, their tests); "All changes", "Affects schedule · Everything"; the landing of a pressed change; who last changed a setting; the gold dots that show who changed each detail while the list is open. Name each function shared by "new" and one of these.
3. **Saved data:** what "new" alone saves (each person's seen marks, `pl`, `pv`, others on a history line), what else reads it, and whether to stop writing it or keep writing it so that a later "new" (a saved copy of what each person last saw, D4163) can use it. One recommendation each, with its reason and size.
4. **Tests:** which files go whole, which cases change, and for each reversed expectation what it said before and says after, naming the ruling it followed. Name `src/ui/new-to-you.kinds.test.tsx` and `putback-marks.test.tsx` (GitHub's red check: the second times out beside the first).
5. **Rulings and documents** that state "new" as live, by file and line.
6. **An order of work** in small steps, each leaving the app working, with the failing test to write first for each; and the three likeliest ways this removal would go wrong unseen.

Do not open `HANDOFF.md`. Mark what you ran and what you only read. No push, no build, no browser. Waits of 4 minutes at most. Say nothing about whether "new" should go: that is settled.

Report in your final message, tables where they help, at most 1,200 words, plus a `FIND <n> | TODAY | …` line for any fault met.
