# Astra — review the live-join plan (v3.1 §13, Orders 5–6) of [DB-LIMITS-TEST] (chat 402, 15 Dec 26)

Read-only: change no file. Return your review in your final message. (D4040: a fresh Fable plans the high-risk parts;
Astra reviews that plan, then builds it.)

**What changed since your last review:** you built orders 1–4b. A fresh Opus, a fresh Fable and the security reader
read the joined build blind; the Fable reader found that the live join — the code feeding every stop its real inputs
from Microsoft's tools and pages — is unwritten, and the request shapes are made up. A fresh Fable helper has now
planned it: §13 "The live join", Order 6 (6a, 6b, 6c) in §8, rows S18–T7/K28 in §10, §11 (the sitting in two parts),
§12's new first-run rows, the H1 row in §0. Another Astra run of yours is fixing the reads' findings (order 5) in
`raptor-port/scripts/limits/` while you read — the code may be mid-change; judge the plan.

## Read (repo `C:/Users/User/projects/Raptor-trial329`)
1. `raptor-port/docs/superpowers/plans/2026-12-15-db-limits-high-risk-plan-v3.md` — §13 whole, §8, §10's new rows,
   §11, §12; the rest as needed. Private part `D:/raptor-work/402/high-risk-plan-v3-private.md` §13 (quote nothing
   beyond the few words a finding needs).
2. The Fable reader's report `D:/raptor-work/402/read-fable.md` (H1).
3. Full rows: `grep -h -E '^\| D(4040|4041|4045|4051|4080|3366) \|' .claude/decisions-full/*.md`.

**Do not open:** `raptor-port/.env.powerapps.local`, `raptor-port/power.config.json`, `D:/raptor-work/400/itkit/`,
`D:/raptor-work/400/kit/`, `D:/raptor-work/400/kit-card.md`, `D:/raptor-work/398-db-limits/private/`.

## Answer
1. Is the observe-then-act sequence safe — can anything the observe pass does send a change, keep sign-in material,
   or reach a wrong destination? Is "refused unsent, a value-free shape record" achievable as planned?
2. The helper marked Microsoft's interface names (§13.3) and the private host table as **from memory**: check each
   against Microsoft's published pages; list any wrong.
3. Its reading that making roles through the database's documented interface from the test admin's signed-in browser
   is within D4041 ("as his test admin makes … roles … in Microsoft's pages") — sound, or does it need his word?
4. Findings, each with a concrete failure, cause and exact fix (D489), ranked.
5. **Can you build 6a from it?** *build* / *build after the named fixes* / *not buildable*.

This is plan review round one for §13; cap about three (D70). End with **Checks** · **Walk:** not performed ·
**Changes:** none · **Rulings:** none.
