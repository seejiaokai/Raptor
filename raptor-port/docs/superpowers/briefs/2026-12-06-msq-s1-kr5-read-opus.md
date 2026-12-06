# KR-5 code read — fresh, blind Opus (6 Dec 26)

Read: `git diff 0690431b1..9ce71c197 -- raptor-port/src` (six files), the KR-5 brief (closing F1–F9 section winning), plan §2/§4/§16.3, `ui/guardnote.ts`, `ui/toast.ts` placing, the people-accounts page lines for D2594/D2741/D2813/D2814/D2825. Builder's report and other readers' files not opened.

**Verdict: no finding.** Nothing a person sees or saves changes. Two coverage observations and a list of stale comments follow, filed, not fixed.

## Caution about the working copy
While I read, the working tree carried an uncommitted edit I did not make: 21 added lines in `raptor-port/src/ui/msq-guard-note.test.tsx`, two new tests headed "KR-5'S READ (a fresh Fable, F1 and F2…)". There is also an untracked `…/briefs/2026-12-06-msq-s1-kr5-read-fable.md`, which I did not open. My run of that file therefore ran 39 tests (the commit's own 37 plus those 2), all green. I left the edit as it is.

## Tests run (one file each, `--maxWorkers=2`, from `raptor-port/`)
- `msq-guard-note.test.tsx`: 39 passed, including the other reader's 2 uncommitted tests.
- `msq-guard-doors-switch.test.tsx`: 104 passed.
- `msq-guard-rollcall.test.ts`: 53 passed.
- `msq-guard-doors-undo.test.tsx`: 22 passed, 1 todo. The Undo's "Blocked: press Retry…, then press Undo again." pin (l.245) is still there.

## Q1 — can anything a person sees or does change? No.
- **Which press can still be refused:** the app installs only one refusal check, `guardAsk`, at `ui/guard.ts` l.529–533 (the test kit installs the same one). It refuses only for `{ reason: 'unsaved', id: 'unsaved' }`. So every refusal that reaches `guardSay` is the "Not saved" row.
- **The words:** before KR-5, `guardLead` for the `unsaved` row returned `k('retry')`: words `GUARD_LEADS.retry`, names `ROW_NAMES['unsaved']` (no such entry) and then `LEAD_NAMES.retry`, which is `'.savestat.failed button'`. Now it returns `{ key: 'retry', words: GUARD_LEADS.retry, names: LEAD_NAMES.retry }`, which is the same.
- **At Undo:** the old `guardUndoLead` passed the `retry` key through unchanged, so the Undo's words are also the same.
- **The note's place:** `guardSay` still calls `guardWords(r.reason, row, door, to)`; the new first argument is a `string`, so the call still fits. It still hands the place function `names: guardLead(row).names`. `ui/guardnote.ts` is untouched.
- **Kept clear of Retry:** `toastAt` → `placeAt` → `placeNote` still gets `named: drawnBoxes('.savestat.failed button')`, so at the foot on a phone the note rises 8px above Retry. On a desktop, under the bar, the `barFoot` rule for the "Not saved" band is unchanged.
- **Every door:** this is the same at every door — the pick, ☰ (the foot), a bell line, the lit bell, Undo and the view switch. `noteAtFor` is unchanged.
- **The new KR-5 pin tells the difference.** With empty names the foot note would sit at `bottom: 26` and overlap the made-up Retry. The test expects it risen to `retry.top − 48`, so it would fail if the names were lost.

## Q2 — removed names still read? None.
- **What I searched:** `src`, `e2e`, `probes` and `scripts`, for `GUARD_UNDO_LEADS`, `guardUndoLead`, `ROW_NAMES`, `GuardWordsAt`, every removed lead key, `underCal`, `usersOut`, `squadronsOut`, `trkBehindInfo`, and the old reason literals.
- **No code reader anywhere.** The only hits are:
  - comments (Q5);
  - unrelated names: Quals' local `newQual` state, and walk scripts' own word tables in `scripts/handpass/n191`, `n175` and `n198`, which import nothing from the app;
  - `scripts/handpass/n204/q-lib.mjs`, whose mention of `guardWords` is only a comment.
- **The narrowed refusal type:** no code builds a refusal with reason `'window'` or `'row'`. `whatIsOpen()` keeps its wider return type (F2), and its `reason` reaches only `guardWords`' first argument, which is now a plain `string`. The `reason: 'window'` hits in `leavewar/` are a different type.

## Q3 — tests deleted or loosened that pinned live behaviour?
The deleted tests asserted words that can no longer show. Where a deleted test also pinned a state, KR-5 kept that state's lines: `workSay`, `calendarOver` and the section reports. Nothing was loosened: in the remaining assertions only the lead words were taken out. Two incidental pins lost with the words tests have no other home I could find. Neither is something a person can see today, because nothing a person sees reads `whatIsOpen`'s order or its reach since D2825:

1. **The order in which `whatIsOpen` names open things (D2627 A10; D2729 Q4, his):** "a half-done holiday is named before changed settings", and "window, then row, then Retry". The deleted describe "two at once — named one at a time, in GUARD_ORDER" (old l.217–239) was the only test that opened two counted things and asserted which one `whatIsOpen` names first. The roll-call checks only that `GUARD_ORDER` holds each row once. F1 keeps `whatIsOpen` "answering exactly as today" for G1. If G1's card names the form (D3364), which form it names when two are open will rest on this order, unpinned. Worth a no-words re-pin when G1-1 re-reads Part B.
2. **The Leave War sheet still counted from another page:** the deleted "a Leave War window … behind the Inputs tab" test held `whatIsOpen` reaching `lwsheet` with Inputs shown. The Tracker's half is still held in `msq-guard-open.test.tsx` (l.930, `rowReachable(row('trk'))`). I did not find the Leave War's half held elsewhere; `msq-guard-open.test.tsx` l.468 may hold it, but I did not open its surroundings. Low.

The other reader's uncommitted pair re-pins two states — a Users row and "+ New squadron" still counted while out of sight, and the desktop `calendarOver` false. It covers neither (1) nor (2).

## Q4 — Part B or off-limits touched? No.
- **Part B items kept:** `rowRefuses`, `rowReachable`, `whatIsOpen` (body untouched), `dirty`/`holds`, `useGuardOpen`'s `counts`, `workSay`/`SAYS`, `useGuardSection` and its two calls, `usersOutOfSight`, `squadronsOutOfSight`, `calendarOver`, `trackerBehindInfo`, `winAbove`, `closeShown`, `setGuardClose`, and the Tracker bridge's `behind: 'info'` — each still present.
- **Off-limits files untouched:** `ui/guardnote.ts`, `src/tracker/`, `undo/timeline.ts` and `src/engine/` are not in the diff.

## Q5 — stale comments and documents (filed, not fixed)
- `ui/HolidaysPanel.tsx` l.311–312: "what the guard's note says of it (ui/guard.ts guardLead — K3)… ('cancel the new holiday, or create its leave period')". No note reads it now.
- `ui/EveryWeekday.tsx` l.53: "the window's own title, which the guard's note quotes ('save or cancel "Every Tuesday"')". False.
- `ui/UsersPanel.tsx` l.2408–2410 and `ui/SquadronsPanel.tsx` l.180–182: `useGuardSection`'s reason given as "the guard's note — '…on Users' / '…on Squadrons'". The note no longer says it. The "kept for G1-1" line was added only in `ui/guard.ts`, not at these two call sites.
- `ui/guard.ts` l.284: "THE ORDER THE ROWS ARE ASKED IN — the first open one names the note". No open row names the note now.
- `ui/guard.ts` l.306–307: "its page out of sight … it refuses and the note says where". False since KR-4 and its words are gone.
- `ui/guard.ts` l.313: `whatIsOpen` — "what refuses a door's press". False since KR-4 (older than KR-5).
- `ui/guard.ts` l.89: "the note's name for it is K3's". No note names a row now.
- `ui/guard.ts` l.22–25 (file header): "K3: what a refusal says — the two tables of words … No door asks yet". The tail is old; "two tables" is still true (the lead table, now one key, and the endings).
- `state/guard.ts` l.17–19 (`GuardRefusal`): "the note's words are made from these (K3)". The note now uses only `id`, to find its row; `reason` and `where` are unread by it.
- `ui/msq-guard-doors-undo.test.tsx` l.19: the header names `GUARD_UNDO_LEADS` among "the tables". It is gone.
- `ui/msq-guard-note.test.tsx` l.302: the placing sample string `'Blocked: close the open window, then pick 149.'` is a sentence that can no longer show. It is only a placing fixture.
- `ui/msq-guard-note.test.tsx` l.20 and `ui/guardnote.ts` header: "No door calls the seam yet (K4–K6)". Old before KR-5; `guardnote.ts` is off limits.
- **A rulings page:** `.claude/rules/decisions/people-accounts.md` l.105 still states:
  - that the note names the Calendar first over SANS settings (D2741);
  - that the note names where unfinished work out of sight is — "the Tracker's Info tab" (D2813), "Admin's Squadrons or Users section" (D2814);
  - that "Open for bidding"… "refuse for everyone" (D2740).

  None of these is true any longer. D2825 and l.185/l.192 of the same page say the opposite. Since KR-5 the code that did these is gone too. This is for the records owner: the D201 clean-up of D2740, D2741, D2813 and D2814 against D2825.

## Tidiness note (three questions of the changed lines — filed, not fixed)
- **Anything left half-removed?**
  - `guardLead(_row)` takes a row it never reads.
  - `guardWords(_reason, …)` takes a reason it never reads.
  - `GUARD_LEADS`, `LEAD_NAMES` and `GuardLeadKey` are a table, a map and a type of one entry each.
  - Each is harmless and kept on purpose, so the callers' shape survives until G1. They are candidates to fold into constants when KR-5 Part B is re-read.
- **Anything named for what it no longer does?** `guardLead` ("which lead a row takes") now picks nothing, and `GUARD_LEADS` is plural with one lead. The comments at the Part B helpers (`workSay`, `usersOutOfSight`, `calendarOver`, `trackerBehindInfo`, `winAbove`) were correctly rewritten to "kept for G1-1".
- **Any comment now false?** Yes — the Q5 list. The one KR-5 created directly is "the first open one names the note" (`ui/guard.ts` l.284). The others were left behind at the call sites of helpers whose only reader was the removed words (HolidaysPanel, EveryWeekday, UsersPanel, SquadronsPanel).
