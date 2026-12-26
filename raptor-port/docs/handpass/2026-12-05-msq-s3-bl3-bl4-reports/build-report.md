# A283 builder's closing report — BL4 and BL3 (5 Dec 26)

Branch `claude/msq-s3-bell-next`, worktree `msq-s3-bell-next-cfd085`. Nothing pushed, no branch switched, nothing merged.

## Status

READY FOR INDEPENDENT REVIEW — both steps built, red first, each its own commit:

- BL4 — commit `ba9535430` "A283: BL4 - bug reports saved, for master admins only"
- BL3 — commit `2002a7f94` "A283: BL3 - the badge where he only views, and another squadron's name in the sign-off boxes and the Signed line"

Nothing is BLOCKED. Two readings of his words were met in BL3 and built one way; both are marked open on their rulings' rows and listed under Readings for the host to put to him. One word question is open (BL4, Help's line).

## Changes

### BL4 — bug reports saved, for master admins only (D3329, D3338, D2731 Q5/Q6, D2623)

- New `src/state/reports-model.ts` (prefixes `bugreport:` / `bugseen:`, the commands `bug.file` / `bug.seen`, categories, text limit 1000).
- `src/state/reports.ts` rewritten: a report is the saved row `settings/bugreport:<id>` = `{ id, t, pid, cat, text, u }` (the squadron in view, the filer's person, no name); "seen" is one row a report a master admin, `settings/bugseen:<pid>:<id>`; written through the command layer; the in-memory list is gone.
- `src/state/perms.ts`: `mayReadAllReports`; table rows `BugReport`, `BugReportSeen`; `bug.file`, `bug.seen` (the second a master admin's only); the gate `bugRowViolation` (no delete, no change, own person only, filed now, known category, text within limit, squadron the filer can view or plan; seen record only by a master admin, only his own, only of a real report).
- Registered as no Undo step and as everyone's rows: `src/undo/timeline.ts`, `src/state/people-settings-commit.ts`, `src/state/people-settings-wire.ts`, `src/storage/keyowner.ts`, `src/storage/tables.ts`.
- `src/ui/HelpPage.tsx`, `src/ui/scheduler/15-admin-help.css`: the list of every report for a master admin only, each row its squadron's grey number first (shown when the app has more than one squadron); everyone else sees "Your reports" (his own).
- Tests: new `src/ui/msq-s3-reports.test.tsx` (23 tests, V23–V26). Changed to the rule, each naming it: `src/ui/help.test.tsx`, `src/ui/msq-s3-asis-later.test.tsx` (four bug-report pins replaced by name), `src/ui/topbits.wire.test.tsx`, `src/ui/accounts-newperson.test.tsx`, `src/state/edit-rights-readers.test.ts` (the inventory of who asks "is he an admin").
- Records: `docs/data-model.md` (§11 rows; §BugReport, BugReportSeen), `docs/data-schema.md`, `docs/ui-contracts.md` §The Help page, `docs/notifications-register.md` (B16), `docs/file-map.md`.

### BL3 — the badge, the sign-off boxes, the Signed line (D2628 C7/C8, D2655 D10/D12, D2646, D2638, D3337)

- `src/state/perms.ts`: new `maySwitchViewHere()` — the one question the badge, the ☰ menu and the switch door ask.
- `src/ui/Shell.tsx`, `src/ui/scheduler/02-shell.css`: on a squadron he may only read the badge reads "Hunter · View only"; where his account gives only View it is plain words (no box, not a button).
- `src/ui/Drawer.tsx`: the ☰ menu line "Signed in as Hunter · View only"; no switch line where his account gives only View ("Back to the admin view" drops there too — step-0 F12).
- `src/state/store.ts`: the switch door refuses on the same question (not on the plan's file list; touched so the door and the screen agree).
- `src/engine/publish.ts`: `signWords(id, di)` and `setSignNum`; `signNames` freezes those words at a publish — the behaviour change only, verbatim style kept; `signPeople` untouched.
- `src/state/sign-more.ts`: hands the engine a squadron's number.
- `src/ui/html.ts`: the sign-off boxes' list and closed box print `signWords` ("Hunter · 142"), the browser's own list, no colour. The Signed line's builder is unchanged: it prints what the version froze.
- Tests: new `src/ui/msq-s3-badge-sign.test.tsx` (12 tests, V27 and V28 with the step-0 F9 additions). Changed to the rule: `src/ui/msq-s3-asis-later.test.tsx` (three BL3 pins replaced by name), `src/ui/msq-guard-rollcall.test.ts` (the pinned text of the badge's caller line — the same door, its words now read from `roleWord`).
- Records: `docs/ui-contracts.md` (the role badge; the Signed line), `docs/engine-rules.md`, `docs/data-schema.md` (`als[].sign`), `docs/data-model.md` (`IssuedSignoff`), `docs/file-map.md`; `.claude/decisions-full/people-accounts.md` (the two READING, OPEN marks, on D2655 and D3337).

### Red first

- BL4: 19 of 22 new tests failed on the old code (the 3 that passed were already true: lit with 149 switched off, a master admin in the member view, the waiting-person pin).
- BL3: 7 of 12 new tests failed on the old code, each for its own rule (badge words, no switch line, "· 142" in the box, the frozen words, the amendment).

## Checks (all from `raptor-port/`)

| Command | Result |
|---|---|
| `npx vitest run src/ui/msq-s3-reports.test.tsx` | PASS (23) |
| `npx vitest run src/ui/help.test.tsx` | PASS (10) |
| `npx vitest run src/ui/msq-s3-badge-sign.test.tsx src/ui/msq-s3-asis-later.test.tsx src/state/perms.test.ts src/engine/publish.test.ts` (after the last change) | PASS (4 files, 173 tests) |
| BL4 area by path filter (perms, edit-rights, settings, undo, storage, help, topbits, accounts) | PASS |
| BL3 area, 56 test files that name the badge, the switch, the sign-off boxes or the Signed line | 55 PASS, 1 FAIL (2 tests of `msq-guard-rollcall.test.ts`: a text pin of the badge's caller line) — fixed, then `npx vitest run src/ui/msq-guard-rollcall.test.ts` PASS (49). 1743 other tests passed, 7 todo |
| `npm run build` (types) | PASS (exit 0, run again after the last change) |
| `node reference/tfin.js` | PASS (728 passed, 0 failed) |
| `npm run docsize` | PASS ("every record accounted for"; HANDOFF and OUTSTANDING over their size, deferred — a code change never trims, D29). It first FAILED on two untagged readings in code comments; fixed by marking them properly (see Readings) |
| `npm run lint:changed` — BL4 | PASS (no new finding) |
| `npm run lint:changed` — BL3 | PASS (no new finding) |
| Full unit suite (`npm test`) | NOT RUN — the brief forbids it on this PC |
| Any Playwright file, `npm run test:e2e`, the Tracker smoke | NOT RUN — the brief forbids them |
| A walk of the running app, the drawing check | NOT RUN — the host's |

## Open items

1. **A word question (D2441) — BL4.** Help's form still says "The schedulers see every report." That is no longer true: only master admins see them. I left it unchanged because no replacement words were given. It needs drafted and reviewed words.
2. **Drawings (D1424) — nothing I found that cannot match, but two things for the host's eye:**
   - The ☰ menu line on a view-only squadron is built to drawing `e8-p-menu-r-crop.png`: the whole line plain grey, the name not bold. Everywhere else that line keeps the name bold. If the grey name was only how the drawing was made, it is a one-line change.
   - The desktop badge on a view-only squadron is drawn in capitals ("HUNTER · VIEW ONLY", `e8-d-badge-r-crop.png`); the build shows the same capitals (the chip's own letter style), in the quieter grey, with no box, border or shadow. I did not measure it against the drawing — the drawing check is the host's.
3. **The Amendments panel** prints the same frozen names, so it now shows "Hunter · 142" too. The change history's line "Signed · PLANNED BY · Hunter" is unchanged. Not drawn either way.
4. **A day published before this build** keeps the plain callsign it froze; only a new publish or amendment carries the number.
5. **`docs/data-model.md`** proposes a column `signedUnitNum` on the issued sign-off row for the database step — my suggestion for the IT side's table, not something ruled.
6. **The guard rail's roll-call document** (§4.1's table of the doors' callers) may quote the badge's old line of code; the test pin is updated, the plan document is not.
7. **Not done, the host's:** `HANDOFF.md` and `OUTSTANDING.md`, marking D3338 spent, the walk, Playwright and the full suite on GitHub, the drawing check, the code reads, the Fable review of words.
8. Temporary files of mine are in the shared scratchpad (`a283-*`, `asis*.mjs`, `bl3*.mjs`, `docs4.mjs`, `area3b.txt`, `rollcall.txt`, `t.txt`, `readme.txt`); none in the repo.

## Readings

Open, built one way, each marked `READING, OPEN (5 Dec 26, not asked)` on its ruling's full row and tagged in the code:

- **READING D2655 (D10, the badge).** "A squadron he only views" is read by his **account** for the switch. Hunter on 150 (his account gives View): plain words, no switch line, the door refuses. But an admin of the squadron in view (its own admin, a Plan holder, a master admin) who has switched to the member view reads "Hunter · View only" and **keeps** the badge as a button and the menu's "Back to the admin view". Reason: the plan's literal wording (no switch wherever he can only look) would remove the way back that three built rulings rest on — the held window's band, the Input window's "Back to the admin view" chip, the Tracker's question (D2389, D2400, D2627 A9, A20). The other way: no switch anywhere he can only look. One line to change in `maySwitchViewHere` if he rules so.
- **READING D3337 (the Signed line's number).** "His squadron on the day he signed" is read as his home squadron on the **schedule day's own date**, taken at the publish — the same date that decides whether his name wears a number in the box, so the Signed line always prints the words of the box he signed in. The other way: the real date he pressed the box. They differ only when a move was already saved to take effect between the two dates.

Smaller readings, not marked on a row (BL4), for the host to weigh:

- A non-master admin sees his own reports under "Your reports", as a member does ("a filer sees his own").
- The squadron's number shows on each report whenever the app has more than one squadron (the plan's reading).
- A master admin's own report rings his own bell until he opens Help, as before; a newly made master admin finds every old report unseen.
- V24's "last schedule change" was tested with the filer's own leave input.

Rulings: none recorded by me (the builder records no new ruling; two READING, OPEN marks added to D2655 and D3337 in `.claude/decisions-full/people-accounts.md`).
