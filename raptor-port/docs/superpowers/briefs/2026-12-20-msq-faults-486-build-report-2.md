<!-- Chat 487: Astra's second build run, 20 Dec 26, as handed back -->

**Chat 487 — Ready for independent review.** All four corrections are complete on the requested branch. Nothing committed or pushed.

### Changes and checks

| Correction | Before the fix | After the fix |
|---|---|---|
| File count | 81 passed, 1 failed | 82/82 passed. All filename checks remain strict. |
| Filing across a move | The Saturday OIL question and its window were missing | 4/4 passed |
| Ruling references | D4247 and D2245 remained in the affected comments and titles | Updated to D4280 and D4281 |
| Task 6b | 8 failed, 13 passed | 21/21 passed, including existing signatures, SANS, held postings and Save/Later |

**All 183 tests across eight files passed.** This includes every executable test file naming `signPeople` or `SIGN_MORE`.

- `npx tsc -b` — passed.
- `node reference/tfin.js` — 728 passed, 0 failed.
- `git diff --check` — passed for the source changes.

### Files changed

- `engine/publish.ts`
- `engine/roster.ts`
- `leavewar/sync.ts`
- `state/sign-more.ts` — comments only
- `ui/crew-with-us.test.ts`
- `ui/msq-guard-rollcall.test.ts`
- `ui/msq-oil-list-filed-sqn.test.tsx`

### Departures and implementation choices

- I corrected the unreported narrowing from my first build. The single question now considers every open day, while the list considers only answerable filings in its squadron.
- The cross-move regression uses the shared Leave War because separate wars already split filings at the move.
- I added a small roster helper for checking extra signers and tested the fallback without an installed posting reader.
- The held-signature tests switch to 142 to save the posting, then return to 149 and verify that the original held choice remains open.
- Independent test files ran concurrently, up to four at once, as authorised.

No other departures. The protected Leave War lines and the host’s documents were untouched.

**Not checked:** the whole unit suite, running app, browser tests or document check. No document was changed by me.

**Reads owed:** the host’s review of this correction, the FULL walk and the four independent high-risk code reads.

**Rulings:** D4280 and D4281 applied. None newly recorded.
