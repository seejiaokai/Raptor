Astra 1, read an exported copy of 4a3c1370c9 (chat 441's blind copy).

**Model — Codex, GPT-6.** I cannot independently verify the requested GPT-6.3 Astra designation.

**Verdict — four confirmed saved-record discrepancies.** Thirteen scratch tests failed on these discrepancies. Ten control tests passed.

This is a partial read. I checked ordinary application behaviour, saved records, notifications, history and Undo. I did not conduct vulnerability discovery or develop permission-bypass tests.

All failing tests below are in `raptor-port/src/zz-scratch-astra1/record.test.ts`.

## 1. A brand-new admin receives no appointment notification

**Rulings:** D2251, D2309, D2952, D3327, D3328.

**Who and where:** A squadron admin, Admin → Users.

**Steps:**

1. Open **+ Add a person**.
2. Enter a new person and sign-in, choose Admin, then press **Add person and sign-in**.
3. Alternatively, open a waiting request, choose **New person**, select Admin and press **Add person and give access**.

**What happens:** Both routes successfully create the admin in 149. Neither saves the new admin's bell line. Giving an admin sign-in to someone already on the roster saves the correct line.

D3328 expressly extends that notification to brand-new people.

**Cause:** `src/state/accounts.ts` — `addPersonAndAccount` and `approveRequestNew` use the combined person-and-account save without the notification work used by `commitIntent`. In `src/state/acctlines.ts`, `newSignInWas` also excludes a person who did not exist before the change.

**Fix:** Include the notification in both combined saves. Extend the shared new-sign-in comparison to recognise a person created in that same save. Update the corresponding expectation in `src/state/perms.ts`, `madeHere` and `acctLineViolation`, so the saved account and its notification agree.

**Failing tests:**

- `D3328 first admin bell via add`
- `D3328 first admin bell via approve`

The existing `state/msq-signin-admin-told.test.ts` explicitly expects no notification on both routes. That expectation predates D3328.

## 2. Undo and Redo conceal changes included in one Save

**Rulings:** D2326, D2402.

**Who and where:** A master admin, Admin → Users.

**Steps:** Open a squadron admin's row, change the role to Member, change the sign-in name and save. Repeat with someone holding Plan of another squadron. Inspect Undo, press it, inspect Redo and press it.

**What happens:** The saved role, sign-in name and Plan changes reverse and return correctly in my seven cases. The descriptions omit what happened.

| Change | Actual description | Required description |
|---|---|---|
| Admin becomes member | Hunter’s role | Made a member · Hunter |
| Role, Plan and sign-in name | Hunter’s role | Made a member, Plan of 149 ended, sign-in name changed · Hunter |
| Member becomes admin | Ranger’s role | Made an admin of 142 · Ranger |
| Master admin becomes member | Master admin taken off · Hunter | Master admin taken off, made a member · Hunter |
| Sign-in name alone | Hunter’s sign-in name | Sign-in name changed · Hunter |

The other two combinations also fail.

**Cause:** `src/undo/describe.ts` — `accessLabel` returns immediately for an ordinary role change, before collecting the accompanying changes. `accountLabel` retains the old sign-in wording. A master-admin change suppresses the accompanying change to Member.

**Fix:** Build the description from every actual change in the saved step, in D2402's order. Use the same description for Undo, Redo and their messages.

**Failing tests:**

- `D2402 member`
- `D2402 member and name`
- `D2402 member and Plan`
- `D2402 member and Plan and name`
- `D2402 promote`
- `D2402 master to member`
- `D2402 name`

The existing `state/save-access.test.ts` still pins the earlier wording. D2402 is already recorded as work awaiting implementation.

## 3. Quals saves three kinds of edit without their history lines

**Rulings:** D149, D338(1), D338(7).

**Who and where:** A member editing their own Quals row, or an admin editing a Personnel row.

**Steps:**

1. Choose **Edit** on Quals.
2. Change initials or flight on the member's own row. For the admin case, change a Personnel row's remarks.
3. Check the change history, press Undo and Redo, then reload the history.

**What happens:** Each new value is saved. Undo restores the previous value and Redo restores the new one. The original edit is missing from history.

The resulting history contains Undo and Redo without the change they refer to. A CAT change used as a control records all three correctly.

**Cause:** `src/state/changelines.ts` — `PERSON_FIELDS` and `personLines` omit initials, flight and remarks. `logReversed` nevertheless records the reversal of a person change. The original writes come from `src/state/quals-write.ts`, `updatePersonField`.

**Fix:** Include all three fields in the original history writer, recording the person, field, previous value, new value and date. Keep the existing handling of unchanged values.

**Failing tests:**

- `D338 Quals history initials`
- `D338 Quals history flight`
- `D338 Quals history remarks`

## 4. A six-character squadron number saves the squadron and its first admin

**Rulings:** D2308, D3330.

**Who and where:** A master admin, Admin → Squadrons.

**Steps:** Press **+ New squadron**, enter `SQ1234`, choose the existing place and first admin, then Save.

**What happens:** The saved records contain:

- The new squadron.
- Its first admin's Plan assignment.
- The first admin's saved Plan notification.
- One Undo step.

D3330 limits the number to five letters or digits. This submission should stop at the field without saving anything.

The five-character control saved, undid and redid correctly. A number containing a hyphen was refused cleanly.

**Cause:** `src/ui/SquadronsPanel.tsx`, `NewSquadron`, accepts twelve characters. `src/state/units-model.ts`, `validUnitNum`, also allows twelve. `src/state/units.ts`, `addUnit`, uses that limit.

**Fix:** Apply the five-character rule to new submissions at both the field and save boundary. Keep reading existing records separately where necessary.

**Failing test:** `D3330 new squadron SQ1234`

Already filed as `[NEW-SQN-NUMBER-TEXT]`.

## Checks that passed

**228 existing test files, run individually.**

| Result | Count |
|---|---:|
| Passed | 4,180 |
| Failed | 0 |
| Already skipped or unfinished | 3 |

The three outstanding cases concern an OIL answer, a hidden Users edit across a squadron switch, and the wording of a refused Undo behind a View-only squadron.

My additional passing controls confirmed:

- A duplicate sign-in name alongside a Plan change leaves the saved records, bell, history and Undo list unchanged.
- Suspending and enabling an admin preserves Plan.
- Archiving ends Plan, and restoring the person does not reinstate it.
- Deletion removes the account and Plan, with the expected squadron notification.
- A declined waiting request returns through Undo and leaves again through Redo.
- A member's own meeting survives saving, Undo and Redo.
- An existing roster member given an admin sign-in receives the appointment notification.

## Not proved

- I did not establish a separate history-recording fault for account-setting changes. The current history writer deliberately excludes settings records. The seven D2402 failures prove the incorrect Undo and Redo descriptions.
- I did not establish a saved-data defect in any of the ten passing controls.
- No reported finding depends on moving someone between squadrons through code. That move has no screen yet.
- I cannot certify every permission boundary or every combination of actor and squadron.

## What I did not read or run

I did not complete a whole-file read of every named screen, command module, Leave War component or area ruling. The additional existing tests were selected for the saved-record paths. I cannot certify exhaustive coverage of every affected test file.

The reload checks used the application's saved rows and its reload functions. I did not perform a complete browser restart or database round trip.

The web-only exceptions under D4182 and D4183 were left alone, including the two-press Logout, same-browser rights updates and sign-in card behaviour.

**Walk:** Not run, as instructed. No browser tests, build, full-suite invocation or Git commands.

**Changes:** Scratch folder only. No application, ruling or existing test files changed.

**Rulings:** None this session.

**Lessons added:** None. Read-only assignment.