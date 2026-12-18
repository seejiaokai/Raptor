# Astra — second review: the folded high-risk plan (v3) of [DB-LIMITS-TEST] (chat 402, 15 Dec 26)

Read-only: change no file. Return your review in your final message.

## Why you, and what changed since your last read

The owner ruled (D4040): a fresh Fable helper plans the high-risk parts of the database limits test, Astra reviews that
plan and then builds the whole test. On 14 Dec you reviewed the Fable plan and its two amendments: "build after fixes",
15 findings (`raptor-port/docs/superpowers/briefs/2026-12-14-db-limits-high-risk-plan-review-astra.md`). A fresh Fable
helper has now written one plan that folds your findings in — v3. You will build from it, so judge it as its builder.

## Read, whole, in this order (repo root = your working folder)
1. `raptor-port/docs/codex-guide.md` (how you review here).
2. Your own review of 14 Dec, named above.
3. **Under review:** `raptor-port/docs/superpowers/plans/2026-12-15-db-limits-high-risk-plan-v3.md` (public) and
   `D:/raptor-work/402/high-risk-plan-v3-private.md` (private: it names parts of the IT side's kit — quote nothing of it
   beyond the few words a finding needs). Its findings table at the top says what it did with each of yours.
4. For reference, as needed: the plan v2 `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-test-plan.md`, the
   tries `…/2026-12-14-db-limits-test-tries.md`, the existing checking script `raptor-port/scripts/pa-publish-lib.mjs`,
   `pa-publish.mjs`, `pa-publish.test.mjs`.
5. The rulings, full rows: `grep -h -E '^\| D(4027|4033|4034|4040|4041|4042|4043|4044|4045|4050|4051|3402|3366|1749|1530|3373|1411) \|' .claude/decisions-full/*.md`
   — new since your last read: **D4050** (Newtonsoft.Json from nuget.org counts within D4043's "only Microsoft's
   downloads"; any other non-Microsoft library is put to him first) and **D4051** (his PC is joined to his workplace's
   organisation, Intune-managed; his Windows log-in is personal; his work account shows in Windows' sign-in box; the kit
   is still used — the agent names the account to pick before the box opens; anything but "this app only" and he
   stops).

**Do not open:** `raptor-port/.env.powerapps.local`, `raptor-port/power.config.json`, anything under
`D:/raptor-work/400/itkit/` or `D:/raptor-work/400/kit/`, `D:/raptor-work/400/kit-card.md`.

## What to answer
1. For each of your A1–A15 and your §6 corrections: is it closed by v3 — yes / partly (what is left) / no. Where v3
   "took it differently" or "did not take it", is its reason sound?
2. Anything v3 newly gets wrong, unsafe or unbuildable — a finding only with a concrete failure, its cause and its exact
   fix (D489). Rank them.
3. Its open questions for the Opus chat: which truly need the owner, which you can settle as builder.
4. **Can you build from it?** One verdict: *build* / *build after the named fixes* / *not buildable*. If you build,
   propose how to split the build into two or three work orders of a size one run can finish, each ending with its
   tests that must fail first shown failing then passing.

This is the second round; design red-team rounds are capped at about three (D70), so name only what matters.

End with: **Checks:** what you read and ran · **Walk:** not performed (plan review) · **Changes:** none ·
**Rulings:** none.
