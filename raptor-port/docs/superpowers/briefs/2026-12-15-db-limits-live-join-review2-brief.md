# Astra — focused second review of the live-join plan (v3.1 §13) of [DB-LIMITS-TEST] (chat 402, 15 Dec 26)

Read-only: change no file. Return your review in your final message. Round 2 of about 3 (D70): judge only the
corrections, not the whole plan again.

Your round-1 review: `C:/Users/User/projects/Raptor-trial329/raptor-port/docs/superpowers/briefs/2026-12-15-db-limits-live-join-review-astra.md`
(build after fixes: B1–B4, H1–H5, M1–M2). A fresh Fable helper folded every one in: the third findings table under
§0 of `raptor-port/docs/superpowers/plans/2026-12-15-db-limits-high-risk-plan-v3.md` says where each now lives
(§2.1–2.4, §3 item 6, §5.2, §6, §7, §8, §10, §11, §12, §13.1–13.8); private part `D:/raptor-work/402/high-risk-plan-v3-private.md`
§13. B4: route (a) clicking stays the default; route (b), the database's documented interface, is planned closed
behind a gate until the owner answers Question R (put to him today). Since round 1 the reads' findings were fixed in
`raptor-port/scripts/limits/` (order 5, committed).

**Do not open:** `raptor-port/.env.powerapps.local`, `raptor-port/power.config.json`, `D:/raptor-work/400/itkit/`,
`D:/raptor-work/400/kit/`, `D:/raptor-work/400/kit-card.md`, `D:/raptor-work/398-db-limits/private/`.

## Answer
1. Each of B1–B4, H1–H5, M1–M2: closed / partly (what is left) / not.
2. Anything the corrections newly get wrong — concrete failure, cause, exact fix (D489), ranked.
3. The planner's points for the chat: documented READS in the signed-in admin browser kept outside the route gate
   (§13.8) — sound?; the per-privilege function name `RetrieveUserPrivilegeByPrivilegeId` — check it against
   Microsoft's pages; the publishing tool's sign-in left as found (it is the hosting trial's) — sound?
4. **Can you build 6a from it?** *build* / *build after the named fixes* / *not buildable*; if build, the size and any
   split of 6a into two work orders.

End with **Checks** · **Walk:** not performed · **Changes:** none · **Rulings:** none.
