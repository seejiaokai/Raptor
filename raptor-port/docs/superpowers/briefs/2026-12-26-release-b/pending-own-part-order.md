# For a fresh Opus on extra thinking: one person's own hours on a shared leave, deleted and filed again (chat 600, 26 Dec 26)

[DRAFT-COUNT-HANDOVER]. The better "N pending" (switched off today) is to go live in this release (the owner, 26 Dec 26). One known fault is left in its piece `engine/ownparts.ts`. A Fable redesigned that piece and a fault of the same kind came back, so by his D4551 you find the cause and redesign it. You built and read none of it.

Your copy: `D:/raptor-work/600/seat1/raptor-port` (clean, installed, at 9540e93caa, the same app code as the branch). Work there; no push. Rulings and documents, read only: `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3`.

**The fault, reproduced on 25 Dec with the switch on:** a published all-day LL to 16 Jul for Blade, Rebel and Torch. One is given 08:00 to 12:00 of his own. The leave is deleted and filed again for all three, a day shorter, or unchanged plus Bolt. Where the one with his own hours is the leave's FIRST person: 3 ("deleted", "filed", "his own now"). Second or third: 2, as asked (D4540, reading 3). Filed again for the other two only: 2 everywhere.

**Read:** `raptor-port/docs/superpowers/briefs/2026-12-25-draft-count-last-build-read-opus.md` whole (find 1, the host's results, part 2's tried mend, the tests to add); `…/2026-12-24-draft-count-step2-redesign.md`; the full rows `grep -hE '^\| (D4540|D4165|D4166|D4167|D4207|D736|D109|D114) \|' .claude/decisions-full/*.md`; `engine/ownparts.ts`, `penditems.ts`, `units.ts`, `count.ts`, `testing/pendcount.ts`, `pendworld.ts`.

**Do:**
1. Failing tests first: the fault wherever he stands in the list, each way of filing again, and the tests the read says to add. `anyPartDay` in `pendworld.ts` leaves this case out: bring it in.
2. The cause in two or three sentences; the smallest design that cannot depend on who stands first; build it.
3. Try hard to break it: two people with parts of their own, the first among them; the leave's kind changed when filed again; filed again on two leaves; the reader's one-person leave with two copies (its find 2, may stay if no door makes it); the order of the inputs' list; the days of a week. `testing/pendcount.ts` repeats the code's own choices: make its judgement of this case independent.
4. With the switch OFF nothing may move: the golden and side-by-side tests as they stand. `frozenInputMatch`, `CASES`, `randomDay` and `pendbefore.ts` are never written again.

One unit test file a command (`npx vitest run <file>`); type-check with `npx tsc -b`; `npm run lint:changed`. No browser. Waits of 4 minutes at most. Files by the file tools. Stop only what you started.

Leave the change uncommitted in your copy, and nothing else there. Report in your final message, at most 600 words: the cause, the design, the files changed, each test and what it read before and after, what you tried to break, any number that changed and the ruling it follows, what you did not check, and a `FIND <n> | TODAY | …` line for any other fault met.
