**Chat 389 · R3 — All four eligible findings reproduced.** Each test failed for the reason claimed.

All files are in `raptor-port/src/lookback/`.

### 1. Former Plan holder can open another squadron’s duty

**`R3-1.test.ts` — FAILED**

> 149 duty opened on 142 after losing Plan in 2 of 2 cases

**Yes.** Both withdrawal and reduction to View left the bell lit and opened the duty. The moved member could still answer his own question, as required.

### 4. Restoring a Tracker course brings back a deleted person

**`R3-4.test.ts` — FAILED**

> Unfinished student present after restore = true, after restart = false

**Yes.** Restoration brought back the unfinished student until restart. The finished student and his marks were retained correctly.

### 5. A 149 holiday hides a 142 earned-leave question

**`R3-5.test.ts` — FAILED**

> 149 notice only, bell list open = true, 142 question open = false

**Yes.** The unrelated holiday diverted the bell. A matching 142 holiday notice correctly opened the list.

### 6. A brand-new admin receives no notification

**`R3-6.test.ts` — FAILED**

> Admin notices at sign-in (added 0, approved 0) and after reload (added 0, approved 0)

**Yes.** Both creation routes omitted the required notification. The existing-person and new-member checks behaved correctly.

### Findings not tested

| Finding | Reason |
|---|---|
| 2 | Already recognised and filed for the database work. |
| 3 | Deferred under D2636. |
| 7 | Already filed as outstanding bell work. |

Both unnumbered leads were outside the requested scope.

**Checks:** Four individual Vitest runs, four expected failures.  
**Walk:** None, as requested. No browser or server started.  
**Changes:** Only the four new R3 test files. No app changes, commit or push.  
**Rulings:** None.