I read an exported copy of **88560268d, blind**.

**Changes requested: four gaps remain against the G1 promise.** These are source findings, not executed reproductions. I changed no files, ran no tests, and consulted no other reader’s report. Code comments referring to earlier reports were present; I did not follow those references.

1. **High — an OIL-list input card still loses another form without asking.**

   Exact place: [OilDayList.tsx:159](D:/raptor-work/325/rc8/raptor-port/src/ui/OilDayList.tsx:159).

   Open the OIL list, leave it open over Admin → Users, and type `Bandit` and `BK` into “Add a person”. Press an input’s card in that list. The page changes to Inputs and the add form disappears without the discard question.

   The card supplies `asks: 'undrawn'`, bypassing the page’s question. Excluding the OIL list’s **own picks** from counting does not exempt the separate form behind it. This is an existing, explicitly unfinished route, rather than a regression introduced by this patch; it prevents calling G1 complete.

   **Fix:** First complete the required drawing approval for the question at this card. Then remove the bypass, retaining the list’s `skip`, the input validity check and the carried Discard answer. Update the roll-call and replace the older test that deliberately expects this silent loss. Keep editing must preserve the add form; Discard must open the input while leaving the OIL list open and writing no OIL answer.

2. **Medium — “Edit on 142 →” checks its destination after the other form has already been discarded.**

   Exact places: [UsersPanel.tsx:1101](D:/raptor-work/325/rc8/raptor-port/src/ui/UsersPanel.tsx:1101), [pick.ts:117](D:/raptor-work/325/rc8/raptor-port/src/state/pick.ts:117), [pick.ts:148](D:/raptor-work/325/rc8/raptor-port/src/state/pick.ts:148).

   Hunter is on 149’s Admin → Users, with “Add a person” holding `Bandit` and `BK`. Open Ranger’s short row and press “Edit on 142 →”. While the discard question stands, Ranger’s scheduled move to 150 takes effect. Discard closes the add form and picks 142; the subsequent destination check then declines to open Ranger’s row.

   The pick checks whether Hunter may read 142, but not whether the requested edit still exists there. The final `mayEditOn` check is too late. The new roll-call considers only the subsequent page opening and overlooks this earlier squadron change.

   **Fix:** Capture the person and intended home in the original press. Pass its validity check into `pickSquadron`; compose it with the pick’s rights check. Evaluate it after every wait and before closing anything, and pass the composed check into the Tracker question. Keep the final landing check as a safeguard. An invalid edit must leave the other form and current squadron intact.

3. **Medium — the access-request bell can apply Discard to a different request.**

   Exact places: [belltap.ts:97](D:/raptor-work/325/rc8/raptor-port/src/state/belltap.ts:97), [belltap.ts:134](D:/raptor-work/325/rc8/raptor-port/src/state/belltap.ts:134).

   Hunter is on 142’s Help page with a category and report typed. There are two unseen access requests: an older one for 142 and the newest for 149. Press the lit bell. While the discard question stands, another admin answers the 149 request. Press Discard.

   The entry’s continuation does not evaluate the captured request’s `waiting` check. It calls `openBellRequest` again, which selects the remaining 142 request and carries the previous Discard answer into its page change. Help and the report disappear, despite the original request having gone.

   The new tests remove all requests on the own-squadron/page-landing routes. They miss both the earlier cross-squadron question and another request remaining.

   **Fix:** Bind the continuation to the original request ID and squadron. Check that request after the discard/save wait before carrying the answer onward. If it no longer qualifies, stop quietly. Do not select another request under that answer. Apply the same rule to the bell’s OIL continuation, which also restarts the whole bell tap.

4. **Medium — the Calendar can discard a form for dates that no longer need a period.**

   Exact places: [HolidaysPanel.tsx:221](D:/raptor-work/325/rc8/raptor-port/src/ui/HolidaysPanel.tsx:221), [HolidaysPanel.tsx:445](D:/raptor-work/325/rc8/raptor-port/src/ui/HolidaysPanel.tsx:445), [sync.ts:5100](D:/raptor-work/325/rc8/raptor-port/src/leavewar/sync.ts:5100).

   With “Add a person” typed behind the Calendar, press “Add a period for…” for an uncovered date range. While the discard question stands, another admin creates the covering period. Discard still removes the add form and opens the new-period sheet with obsolete dates. Create subsequently refuses the overlap.

   Checking at Create protects the stored periods, but cannot recover the form already lost. Both Calendar callers supply no validity check. The new roll-call explicitly acknowledges this remaining loss; classifying the callers as “must not” need a check does not resolve it.

   **Fix:** Capture the requested range and its owning squadron. Before navigation, and after any wait, verify that the same request remains applicable and the person can create its period. Compose this with any supplied validity check. If coverage has changed, retain the underlying form and refresh the Calendar; do not silently substitute a different range under the old Discard answer. Cover both Calendar buttons.

The proof inputs I would run are below. **None was run here.** The host should add them in a writable review copy, asserting the stated premises before pressing the control.

| Proposed proof case | Exact input and order | Required result; observation that disproves it |
|---|---|---|
| `oil-card-keeps-add-person-until-discard` | Three-squadron fixture; Hunter on 142; pending Training input dated `2026-07-18`; its OIL list open. Admin → Users: callsign `Bandit`, initials `BK`. Press that input’s `[data-testid="odl-open"]`. | Question naming “Add a person”; still Admin with both values. An immediate Inputs page or missing form disproves correctness. Exercise Keep editing and Discard separately. |
| `edit-on-target-moves-during-question` | Three-squadron fixture dated `2026-07-15`; arrange Ranger’s move from 142 to 150 effective `2026-07-16`. Hunter picks 149, types `Bandit`/`BK`, opens Ranger’s short row and presses `#accEdEditOn`. Advance through midnight using the existing posting-clock helper. Assert Hunter remains on 149, Ranger now belongs to 150, and the question still stands; press Discard. | Remain on 149’s Admin with `Bandit`/`BK`; no edit landing. Picking 142 or losing the form disproves correctness. |
| `access-request-does-not-retarget-after-discard` | Create distinct unseen requests: `old142@mail`, `Old142`/`O1`, 142 at 09:00; `new149@mail`, `New149`/`N1`, 149 at 09:01, both FCP/C. Hunter on 142; both squadrons shown in his bell. Help: `BUG_CATS[1]`, `KEEP THIS REPORT`. Press bell; remove only the 149 request as an incoming update, without changing session; press Discard. | Remain on Help with both values, no access toast. Admin opening for the remaining request disproves correctness. |
| `calendar-gap-covered-during-question` | Hunter; create `Q1`, `2031-01-01`–`2031-03-31`. Admin add form `Bandit`/`BK`; Calendar at `2031-03-01`. Press `hol-new-period-2031-04-01`. While the question stands, create `Rest of 2031`, `2031-04-01`–`2031-12-31`; assert creation succeeded and question remains; press Discard. | Admin and both values retained; no new-period request or sheet. Repeat through `hol-wait-period` with a waiting `National Day` holiday on `2031-08-09`. |

For each asynchronous case, retain a control where the destination remains valid: Discard must complete the original action exactly once. Repeat with a pending save and with unsaved Tracker edits; a vanished destination must not save or discard the chart.

Suggested host command after creating those cases:

```powershell
Set-Location '<writable-review-copy>\raptor-port'
npx vitest run src/ui/msq-guard-rc8-proof.test.tsx --maxWorkers=2
```

The production roll-call I used starts with the specialised surfaces, rather than only the changed bell branches:

| Surface and qualifying objects | Visible control and expected protection |
|---|---|
| OIL list; separate forms behind it | Input-card body and keyboard opener. Count the underlying form being lost, not the list’s Yes/No picks. Finding 1. |
| Another squadron’s person | “Edit on…” in the short Users row. Question for another qualifying form; revalidate the person before the squadron change. Finding 2. |
| Calendar | Uncovered-range button and waiting-holiday button. Question names the underlying page form; Calendar and surviving holiday form remain open. Finding 4. |
| Bell request, bug alert and OIL alert | Top-bar/board bell. Preserve the original destination across questions and save waits. Finding 3 affects requests; restarting the bell is also relevant to OIL. |
| Bell lines | Input, posting, Plan, Leave War, SANS and holiday lines. Keep the same line and subject; account-only and already-empty lines must not navigate. |
| Ordinary navigation | Top-bar tabs, drawer links, squadron lists, member-view switch and Input-window switch chip. Ask only for forms that the actual step loses. |
| Other page helpers | Quals’ “+ Add person”, welcome card’s “Check my quals”, Leave War clash links and closed-note Inputs link, schedule’s create-period action. Judge the reachable source surface, not a hypothetical form on another page. |
| In-place replacement and closing | Users/Squadrons rows, Give access, Calendar form replacement, window ✕, Escape and applicable outside taps. Cancel, Save and Done retain their distinct behaviour. |
| Undo, Redo and logout | Top bar, board and Leave War events; top-bar/drawer sign-out. Ask before the operation; do not mistake a later page change for permission to perform the operation. |
| Session and automatic movement | Sign-in/reset, rights changes and midnight entry. These have no user navigation control; pending questions must not survive into another person’s session. |

The qualifying object census includes Users’ whole/short/archived rows, Give access, Add a person; new/moving squadron and place forms; Inputs/SANS settings; holiday, weekday and imported-sheet forms; the Input window’s one-change exception; Help’s report; Default window and the two clear-data forms; Leave War’s period, bidding, selection, counter, event/preset, requirement, manning and OIL editors; and Tracker’s details, event and flex forms. Counts belong to each form separately.

The readers and consumers traced were the form-count reporters, page-loss filter, discard card, carried answer, page/squadron entry, row/window intents, bell read marks and toasts, Tracker save/discard handling, session reset and Leave War/OIL storage paths. Relevant roles are home admin, Plan holder, View-only viewer, member/member view and master admin. Relevant overlays include the bell list, drawer, Calendar, floating windows, Leave War sheets, Tracker question and forms behind another panel.

Meaningful orders include zero/one/two changes; reverting a box; uploaded files; Keep editing; Discard; target disappearance or rights loss during a wait; another request arriving; a second navigation press; session change; and Discard followed by Tracker Stay/Save/Discard. Browser proof must exercise mouse, touch and keyboard activation on desktop and phone; source inspection does not establish positioning, hit testing or keyboard restoration.

Explicit negatives from this read:

- I checked the central bell-line predicate and its forwarding and found no additional omission among the posting, Plan, SANS, Leave War, holiday and input branches.
- I checked the archived-person distinction: a posting can still open an archived row; the Plan branch rejects a person without its applicable row.
- I checked the new landing `gone` handling and Calendar session-counter reset and found nothing wrong in those changes.
- I found no new direct write into another squadron, person or OIL record in this patch.
- I found no new count-threshold change or new question on Cancel, Save, Done, search or self-saving boxes.
- D2176’s click/slide reading, D3413’s deferred caret/keyboard reading and D642’s replacement-drag reading are not findings here.

The automatic checker is useful but narrower than the stated guarantee. It rejects missing `still` for an explicitly labelled `line`, `bell` or `card` press and retains failures for `afterEach`. However, the bug-report bell call at [topstate.ts:100](D:/raptor-work/325/rc8/raptor-port/src/ui/topstate.ts:100) has no bell label. A caller can also supply `() => true`; the new checker test expressly accepts that. The static roll-call checks selected source text, not destination validity.

The new behavioural tests contain useful standing-question premises and live-target controls. They do not establish the missing sequences above. The Tracker landing tests explicitly manufacture a state no ordinary press now reaches; they are defensive coverage, not an everyday navigation proof. The two older tests given `still: () => true` retain their original assertions, so I found no weakened assertion there, but they prove no real destination check. **Historical “failed first” claims cannot be verified from this exported final state.**

Tidiness questions, filed here and not fixed:

- Can one pending-action object carry the target, validity check and continuation throughout every wait?
- Can bell entry points supply their action label centrally, including the bug-report route?
- Can each roll-call exemption be backed by a behavioural proof of why no qualifying work can be lost?

**Walk:** NOT DONE — read-only code review; no runtime pass claimed.  
**Rulings:** none this session.