<!-- Chat 486: Astra's report of its first build run, 20 Dec 26, as handed back -->

**Chat 486 — BLOCKED on two checks.** All nine authorised implementation tasks are built. The file map is updated. Task 6b remains untouched.

The focused tests passed after the fixes. Across 60 test files, **1,433 tests passed and one failed**.

## Task results

Paths below are relative to `raptor-port/src/`.

| Task | Before the fix | After the fix | Files changed |
|---|---|---|---|
| 1 — Filing squadron | `ui/msq-oil-list-filed-sqn.test.tsx` failed on the missing squadron and the list guessing its squadron | 3/3 passed. `leavewar/msq-holidays-own-sqn.test.tsx` passed 11/11 | Both tests, `leavewar/sync.ts`, `ui/OilDayList.tsx`, `ui/topstate.ts` |
| 3 — OIL permissions | `ui/msq-bell-oil-own-sqn.test.ts` failed on withdrawn rights, shared duties and holiday notices | 8/8 passed at this step | `state/perms.ts`, `state/inputsqn.ts`, `state/notices.ts`, `leavewar/sync.ts`, `ui/OilDayList.tsx`, `ui/oilday.ts`, `ui/oilsign.ts`, `ui/oilputback.ts`, test |
| 2 — Bell routing | Four failures in `ui/msq-bell-oil-own-sqn.test.ts` and one in its `.tsx` companion | 12/12 and 1/1 passed. The separate roll-call check remains blocked | Both tests, `state/notices.ts`, `ui/topstate.ts`, `ui/msq-guard-rollcall.test.ts` |
| 9 — People covered by the OIL question | Four failures in the same `.ts` test and one in `.tsx` | 17/17 and 2/2 passed | Both tests, `ui/inputedit.tsx`, `ui/InputWindow.tsx`, `ui/reqdoor.ts` |
| 7 — Posting by squadron | `leavewar/with-us-one-posting.test.ts` had four failures across the two squadrons | 14/14 passed | Test, `engine/people.ts`, `leavewar/sync.ts` |
| 4 — Shared posting check | Ten direct checks failed before extraction | 14/14 passed in `leavewar/with-us-one-posting.test.ts` | Test, `leavewar/sync.ts` |
| 5 — Crew reader | The missing connection failed first, then the installed reader still included an ineligible person | 16/16 passed in `leavewar/with-us-one-posting.test.ts` | Test, `engine/roster.ts`, `leavewar/sync.ts` |
| 6 — Crew, availability and CUR CK | `ui/crew-with-us.test.ts` failed on all three held-posting checks. Eight of ten broader cases failed | 10/10 passed | Test, `engine/faceattrs.ts`, `engine/publish.ts`, `ui/palette-html.ts` |
| 10 — Held signature | Both Save and Later incorrectly signed after departure | 12/12 passed in `ui/crew-with-us.test.ts` | Test, `ui/oilsign.ts` |
| 8 — File map | Documentation only | Updated | `docs/file-map.md` |

The six host test copies were incorporated into their permanent homes and `src/lookback/` was removed.

## Outstanding failures

**1. Task 2’s roll-call assertion.** `ui/msq-guard-rollcall.test.ts` passed 81 of 82 checks. The plan requires two additional `msq-bell-*` test files, taking the expected file count from nine to eleven. Decision 12 authorises only the two retry-call edits. I preserved the existing assertion.

The host needs to authorise updating that exact count and its description to eleven.

**2. Document check.** `npm run docsize` failed during concurrent changes to the host’s rulings records. It reported six problems, including three replaced rulings, their map, a citation and the People & accounts page exceeding its hard limit by 475 bytes. The three rulings have since moved to the archive. The page remains over its limit. Those records are outside this order.

## Other checks

All commands ran from `raptor-port/`.

| Check | Result |
|---|---|
| `npx vitest run <file>` — requested bell, OIL and crowd tests, plus focused regressions and four additional SANS files | 1,433 passed, 1 failed |
| `npx tsc -b` | Passed after correcting the holiday-span type |
| `node reference/tfin.js` | 728 passed, 0 failed |
| `git diff --check` on my source and file-map changes | Passed |
| `npm run docsize` | Failed as described above |

The checks lock refused to create its directory, so I ran the files individually. Three early attempts to select the `.ts` bell test also picked up its `.tsx` companion because Vitest matches filenames by substring. I subsequently ran each separately and confirmed both passed.

## Plan differences and implementation choices

- I reused the existing input construction and permission checks to preserve saved people order and match what Save accepts.
- I exposed the shared posting check for direct testing and retained the existing loaded-war behaviour for questions without a date.
- The application refuses creating a posting without an outcome under D3164. The regression test therefore uses an existing stored practice posting for that case and separately checks the refusal.
- The planned changes to `engine/avail.ts` and `engine/validate.ts` proved unnecessary because their existing readers already follow the corrected crew list.
- Task 6b remains excluded despite the subsequently recorded sign-off decision. `SIGN_MORE` is unchanged.
- The known restored-person case (m), SANS cards and counts, typed names and cross-day drops remain outside this build.

No new screen wording was added. I did not change the protected Leave War lines, commit, push, write a handoff or change any rulings records.

**Reads still owed:** the host’s reviews of Tasks 3, 7 and 4–5 together, followed by the independent high-risk reads by two fresh Astras, Fable and Opus. The full running-app walk, browser checks and whole unit suite were outside this order.

**Readings:** No new product rule assumed.

**Rulings:** None recorded by me.
