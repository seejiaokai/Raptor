**Chat 389 · R4 — 1 REAL, 4 NOT A FINDING.** All five tests reviewed against the exported copy. All dates are in 2026.

| Test file | Verdict | Rulings and dates | Why |
|---|---|---|---|
| `R4-1.test.ts` | NOT A FINDING | D148 (24 Sep), D2593 (24 Nov), D2636 (25 Nov), D2654 (26 Nov) | The expected Undo and Redo behaviour is correct, but `[MSQ-PICK-GUARD]` explicitly defers Undo by squadron to Group B. |
| `R4-2.test.ts` | NOT A FINDING | D453 (29 Sep), D473 (1 Oct), D2247 (21 Nov) | The last home admin must remain, but the failure requires two tabs holding outdated accounts. `[DB-READINESS]` Group B, item 6, defers this until the database connection. |
| `R4-3.test.ts` | NOT A FINDING | D453 (29 Sep), D473 (1 Oct), D3101 (2 Dec), D3167–D3168 (3 Dec) | Both failures require outdated tabs. `[DB-READINESS]` Group B covers the first, and `[ACCOUNTS-SEED-FIRST-WRITE]` records the second exactly. |
| `R4-4.test.ts` | NOT A FINDING | D204, D214 (26 Sep), D453 (29 Sep), D473 (1 Oct), D2239 (20 Nov), D2324 (22 Nov) | Both approvers are authorised. The duplicate approval requires an outdated second tab, already deferred under `[DB-READINESS]` Group B, item 6. |
| `R4-6.test.ts` | **REAL** | D2251 (21 Nov), D2952 (29 Nov), D3327–D3328 (5 Dec) | D3328 explicitly extends the admin notification to brand-new people. `[SIGNIN-ADMIN-TOLD]` records that decision, but both creation routes still omit the notification. No ruling defers it. |

### Harm

- **R4-6 — Low.** A new admin receives the correct access but misses the bell message confirming who granted it.

The four exclusions are based on explicit deferrals. Neither D56 nor D785 excludes these tests.

**Rulings:** none this session. Read-only review completed without changing files or rerunning tests.