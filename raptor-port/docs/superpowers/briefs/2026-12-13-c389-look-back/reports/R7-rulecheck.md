**Chat 389 · R7 — All five findings are REAL.** I found no later ruling or agreed deferral that permits these failures.

| Test file | Verdict | Rulings and dates | Why |
|---|---|---|---|
| `R7-1.test.ts` | **REAL** | D655 (7 Oct 26), D755, D763 (11 Oct 26) | Once a scheduler adds someone to an existing group, only a scheduler may change it for everyone. The filer may still withdraw himself. |
| `R7-2.test.ts` | **REAL** | D742 (10 Oct 26), D763 (11 Oct 26), D1586, D1620 (3 Nov 26) | Removing another person changes the shared meeting. The member's late edit must update its change date and restore LATE. A scheduler's edit keeps it hidden. |
| `R7-3.test.ts` | **REAL** | D2205 (18 Nov 26), D2322 (22 Nov 26), D3469 (11 Dec 26), D3953 (12 Dec 26) | After the document saves, the next person's name and “Saved. Press Sign in again.” must survive the reload. The later rulings concern document warnings only. |
| `R7-4.test.ts` | **REAL** | D166 (25 Sep 26), D223 (26 Sep 26) | Only the original two demo sign-ins check passwords. No later ruling extends that requirement to the three additional accounts. |
| `R7-5.test.ts` | **REAL** | D149 (24 Sep 26), D166 (25 Sep 26), D292 (27 Sep 26), D1651 (5 Nov 26) | SXO and Scheduler are separate appointments. The heading and removal warning wrongly describe automatic appointment and a discontinued View As filter. |

### Harm to a person

| Test | Severity | Consequence |
|---|---|---|
| R7-1 | **High** | A member can delete a shared meeting for everyone after a scheduler has changed its attendance. |
| R7-2 | **Medium** | A scheduler can miss a late attendance change because the warning mark stays hidden and the change date remains outdated. |
| R7-3 | **Low** | The next person must re-enter their name without being told that the save succeeded. No document is lost in this case. |
| R7-4 | **Low** | Someone trying the additional demo accounts can be unexpectedly refused entry. The discrepancy is confined to demo sign-in. |
| R7-5 | **Low** | An admin may misunderstand what ticking or removing SXO does. The actual Scheduler appointment remains unchanged. |

D56 and D785 exclude none of these cases. All five concern current behaviour, and none requires a scheduler who is not an admin.

Read-only review completed against the supplied copy. I did not rerun the tests or change any files.

Rulings: none this session.