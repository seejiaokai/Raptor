**R6 — all seven findings are REAL**, with a qualification on the two transfer cases. All ruling dates below are in 2026.

| Test file | Verdict | Rulings and dates | Why |
|---|---|---|---|
| `R6-1.test.ts` | **REAL** | D299, D320, D323 (27 Sep), D2160 (17 Nov), D2243 (20 Nov), D2847 (27 Nov) | Archiving or deleting someone in 149 must preserve his earlier Leave War record and manning figures in 142. |
| `R6-2.test.ts` | **REAL** | D299 (27 Sep), D337 (28 Sep), D1105 (21 Oct), D2847 (27 Nov) | Immediate and scheduled deletion must remove future bids and manual OIL awards, recording each removal separately. Past records stay. |
| `R6-3.test.ts` | **REAL** | D306 (27 Sep), D2184 (17 Nov), D2247 (21 Nov) | A posting that would remove the last admin must wait in its entirety. Removing him from availability while keeping his account active breaks that rule. |
| `R6-4.test.ts` | **REAL** | D308 (27 Sep), D2243 (20 Nov), D2245 (21 Nov), D2328 (22 Nov) | Crew lists, availability and CUR CK must follow the actual joining date, including restored members and SANS. Already identified under `[FABLE-READ-FAULTS]` (r). |
| `R6-5.test.ts` | **REAL** | D44 (22 Sep), D2328 (22 Nov), D2381 (23 Nov), D2622 (25 Nov) | Someone viewing 149 from 142 must see 149’s actual ALL AVAIL attendees. The viewer’s own squadron must not change the answer. Already identified under `[FABLE-READ-FAULTS]` (n). |
| `R6-6.test.ts` | **REAL** | D320 (27 Sep), D1541 (31 Oct), D1555 (2 Nov) | D320 expressly forbids bids between postings. Later decisions about approving or moving existing approved leave do not permit fresh or moved pending bids in that gap. |
| `R6-7.test.ts` | **REAL** | D617, D637 (7 Oct), D2328 (22 Nov), D2622 (25 Nov) | The breakdown must show the squadron’s own SANS commitments. Another squadron’s commitments appear even before anyone moves. |

**Transfer qualification.** R6-1 and R6-2 create a squadron move directly. D3164 (3 Dec) leaves the actual transfer facility to `[XFER]`. The historical protection and deletion rules still stand. For R6-2, once transfers carry outstanding records correctly, the rulings require a history entry wherever each removal happens, without requiring duplicate entries in both squadrons.

### Harm to people

| Test | Harm | Effect |
|---|---|---|
| R6-1 | **Medium** | An admin checking earlier leave or manpower could see an incomplete historical record after a transfer. |
| R6-2 | **Medium** | Outstanding requests and future awards can remain against a deleted person, and admins may be unable to establish why others disappeared. |
| R6-3 | **Medium** | A scheduler loses an available pilot from the figures and ALL AVAIL while the posting is supposed to be on hold. |
| R6-4 | **High** | A scheduler could select someone for duty or a check before that person has joined. |
| R6-5 | **Medium** | Two people looking at the same draft briefing can disagree about who is attending. |
| R6-6 | **Medium** | A member could move a valid leave request into a period away and lose the request on the intended day. |
| R6-7 | **Low** | The number still needed is correct, but the misleading breakdown makes staffing harder to verify. |

I found no later ruling placing these specific defects on hold. Neither D56 nor D785 excludes them. This was a read-only ruling review using the supplied failing tests. I did not rerun them or change any files.

Rulings: None this session.