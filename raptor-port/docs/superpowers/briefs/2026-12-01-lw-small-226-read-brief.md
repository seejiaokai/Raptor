# Code read brief — PR 875 (Raptor), two Leave War changes. The same brief for every code reader.

You are a fresh, blind code reader. You did not write this code; you have seen no walk report and no other reader's report. If a handoff block is pasted into you after a compaction, do not read it, and name it in your report. Read-only: change no file in the copy. Any proof test you write goes in your own scratch folder only, never under the app's source.

**The copy:** `C:/Users/User/AppData/Local/Temp/claude/da5bc75515a2caa3/ded0b251-a0c5-4ea3-9d0c-9fdd38ff6b5d/scratchpad/read-copy` — an exported copy of branch `claude/lw-small-226` at the commit named in its `READ-COPY.txt`, with its handoff block, evidence sheet and walk reports taken out. The base to compare with is `main`'s commit named there too; the changed code: `git -C <copy> diff <base> HEAD -- raptor-port/src raptor-port/e2e` (the copy is a repo with both commits).

**The two changes and their rulings** (open each full row: `grep -h '^| D2890 |\|^| D1244 |\|^| D3027 |\|^| D2968 |\|^| D3031 |' .claude/decisions-full/*.md` in the copy; the Leave War rulings page `.claude/rules/decisions/leave-war.md`):
1. "+ New period" — an admin's way to create a leave period — stands at the TOP of the Leave War's period list, not its last line, phone and desktop; who may create one is unchanged (D2890, narrowing D1244). `raptor-port/src/leavewar/ui/Chrome.tsx`.
2. A leave with set hours counts as a half day (0.5) at six hours or less and a whole day (1) above six hours; a half counts as the morning or the afternoon by the side of noon its middle falls on (D2968, D3031, his words "Q12 A"). BUILT for a leave whose hours cross noon only. Two open readings are marked on D3031 — treat each as a question to rule supported / contradicted / the owner's to decide, never as part of the promise: (a) a middle at exactly 12:00 counts as the morning, as a medical does; (b) a leave wholly inside one half keeps that half whatever its length (an owner-backed test of 20 Sep 26, `scenarios-bughunt.test.ts` "straddling noon: the leave keeps the hours the medical does not cover", pins the leftover after a medical's cut paying its own afternoon). Left as before, by design: two short set-hours leaves in one half are charged one half day in all (open, his to rule). Medical rows' rule unchanged. Clashes, the free half, the medical's cut and the two permission gates (`sync.ts` warLeaveAdds, `state/person-delete.ts` replaysApproval) read a leave's TYPED hours, as before.

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

Where to look hardest: every reader of a leave's portion or window — the grid cell and joined bars, the day's away count and manning/available rows, the balance charge (War bal / Official bal, LVE taken, Days taken, the Balances page, the run of whole days), the day panel's Away line and its words, the person window and My leave, the day's list, the bid window's lit Duration and held-day line, the free half offered, putting an approved leave back to a bid and refusing it, Move of an approved leave, an HO's default half, the clash note, Undo/Redo, Insights and exports if they read it; and every place the period list is drawn or chosen from (keyboard included). Is any reader still on the old rounding while others moved (one place saying 1 where another says 0.5)? Compare against `main` before calling anything newly introduced.

**Report:** each finding the moment you confirm it, as: title; severity; NEW (this change) or OLD (on `main` too — say how you checked); the concrete scenario (person, date, hours, what is pressed); expected vs what the code does, with the lines; and EXACT step-by-step fix instructions. Then explicit negatives: each area above you checked and found nothing in. Then each open reading: supported / contradicted / the owner's to decide, and why. Your final message is your report.
