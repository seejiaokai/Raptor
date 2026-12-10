Exported-copy review by **GPT-6 Astra**. The export’s commit is `6308a048bdb90ebfb6fadb4ff21386782b6cf6d2` (`copy`); its originating repository commit is not identified.

**Two source-supported findings, with host reproductions below.** This sandbox is read-only and cannot run tests. I changed no files and ran no tests, build or browser checks. I did not open `SCENARIO-BRIEF.md` or another reader’s report.

**Coverage limitation:** I traced the changed production paths and relevant contracts, but did not complete the requested whole-file reading of every large file: several reads were truncated, including the large permission and contract documents. This is a findings report, not a completed review sign-off. The required backlog read also exposed implementation summaries; the designated handoff block was redacted.

**1. Read new-admin notices disappear on Undo without the required answering notice — medium priority.**

Kestrel gives already-rostered Merlin an admin sign-in. Merlin reads “Made an admin of 149 · Kestrel”. Kestrel presses Undo. The account and original notice disappear, and Merlin receives no answering notice.

D1693 requires an answering notice when the original was read. D2437 explicitly preserves that requirement for every line while changing its wording. Neither gives an exception for removing a sign-in.

The cause is [acctlines.ts:353](/D:/rr/a282-astra/raptor-port/src/state/acctlines.ts:353): follow-up generation visits only accounts surviving the restore. Merlin’s account is absent. Moreover, [accessParts at line 68](/D:/rr/a282-astra/raptor-port/src/state/acctlines.ts:68) returns nothing when either account state is absent. The gate likewise skips an absent after-account at [perms.ts:4594](/D:/rr/a282-astra/raptor-port/src/state/perms.ts:4594).

The new test deliberately expects this silence at [msq-signin-admin-told.test.ts:227](/D:/rr/a282-astra/raptor-port/src/state/msq-signin-admin-told.test.ts:227). That expectation contradicts the standing answering-notice rule; passing it would not establish correctness.

**Exact host proof:** create `raptor-port/src/zz-proofs/a282-read-signin-undo.test.ts`:

```ts
// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest'
import { withThird, signInAs, mem, PID } from '../test-support/msq-world'
import {
  addAccount, approveRequest, requestAccess, ACCESS_REQS,
  accountsLoad, accountOfPid,
} from '../state/accounts'
import { unitsLoad } from '../state/units'
import { NOTICES } from '../state/notices'
import {
  NOTICESEEN_PFX, noticeSeenLoad, hasRead, isUnread,
} from '../state/noticeseen'
import { globalUndo } from '../undo/timeline'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const reload = () => { unitsLoad(); accountsLoad() }

it.each(['add', 'approve'] as const)(
  '%s: Undo answers a new-admin notice Merlin already read',
  door => {
    let requestId = ''
    if (door === 'approve') {
      signInAs('nova@mail')
      expect(requestAccess(
        { cs: 'Nova', ini: 'NV', seat: 'FCP', cat: 'C' } as any,
        'u149',
      )).toBeNull()
      requestId = ACCESS_REQS.find(r => r.cs === 'Nova')!.id
      NOTICES.length = 0
    }

    signInAs('kestrel')
    reload()
    expect(accountOfPid('mer9')).toBeUndefined()
    expect(door === 'add'
      ? addAccount('merlin@mail', 'mer9', 'admin')
      : approveRequest(requestId, 'mer9', 'admin')
    ).toBeNull()
    reload()

    const original = NOTICES.find(n =>
      String(n.to) === 'mer9' && n.what[0]?.k === 'acct'
    )!
    expect(original).toBeTruthy()

    mem[`sqn142_${NOTICESEEN_PFX}mer9`] =
      JSON.stringify({ upto: 0, ids: [original.id] })
    noticeSeenLoad()
    expect(hasRead('mer9', original)).toBe(true)

    expect(globalUndo().ok).toBe(true)
    reload()
    expect(accountOfPid('mer9')).toBeUndefined()

    const answers = NOTICES.filter(n =>
      String(n.to) === 'mer9' && n.ref === original.id
    )
    expect(answers).toHaveLength(1)
    expect(answers[0]!.id).not.toBe(original.id)
    expect(answers[0]!.by).toBe(PID.kestrel)
    expect(isUnread(answers[0]!, 'mer9')).toBe(true)
  },
)
```

Run from `raptor-port`:

```text
npx vitest run src/zz-proofs/a282-read-signin-undo.test.ts
```

**Predicted failure, not an observed run:** `expect(answers).toHaveLength(1)` receives an empty array for both doors.

**Fix instructions:**

1. Add an explicit account-notice part for a removed sign-in. Its words must describe removal truthfully; “Made a member” would be wrong. Put the draft wording through the required wording review.
2. Derive follow-up recipients from the affected accounts and original notices, including accounts absent after Undo. Keep the existing checks that the restore actually removed the original notice and that its recipient read it.
3. Write one fresh unread answer, referring to the original notice and signed by the person pressing Undo. An unread original still disappears without an answer.
4. Extend the gate’s owed-part calculation and completeness check for this **verified restore**. Refuse a missing answer, an unearned removal answer, a wrong recipient or signer, and a fabricated `restore` command.
5. Handle Redo’s absent-before-account explicitly: after Merlin reads the removal answer, Redo must produce the required fresh admin answer. Preserve ordinary unread Undo/Redo behaviour.
6. Replace the silence assertion in the existing test. Add both doors’ read/unread cases, read-answer → Redo, and repeated Undo/Redo checks.

The inability to sign in while the account is absent does not itself satisfy the notice rule. The notice writer can retain a notice addressed to an existing person without requiring a current account.

**2. Different valid starting slots can produce identical colours — low priority.**

The slot gate prevents two squadrons holding the same slot, but that does not guarantee different displayed colours.

At [sqncolour.ts:75](/D:/rr/a282-astra/raptor-port/src/state/sqncolour.ts:75), the generator selects distinct hue steps. At [line 57](/D:/rr/a282-astra/raptor-port/src/state/sqncolour.ts:57), it rounds their RGB components. At [line 88](/D:/rr/a282-astra/raptor-port/src/state/sqncolour.ts:88), it accepts the resulting colour without checking whether another slot already produces it.

For example, raw steps 610 and 1220 yield hues 149.88° and 149.76°. Both are accepted by the hue exclusion and contrast checks; both round to **`#3BE38E`**. Their accepted slots lie within the first 1,224 slots, inside the allowed range of 1–9,999.

Consequently, newly created squadrons can have distinct valid slots yet identical starting colours. This violates the approved “no two alike” requirement. The existing uniqueness test covers only 60 slots.

**Exact host proof:** create `raptor-port/src/zz-proofs/a282-start-colours.test.ts`:

```ts
// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { startColour } from '../state/sqncolour'

withThird()

it('every admitted starting slot has its own final RGB colour', () => {
  const seen = new Map<string, number>()
  for (let slot = 1; slot <= 1224; slot++) {
    const colour = startColour(slot)
    expect(
      seen.has(colour),
      `slots ${seen.get(colour)} and ${slot} both produce ${colour}`,
    ).toBe(false)
    seen.set(colour, slot)
  }
})
```

Run:

```text
npx vitest run src/zz-proofs/a282-start-colours.test.ts
```

**Predicted failure, not an observed run:** the uniqueness assertion receives `true`. The host’s output will identify the first colliding slot pair.

**Fix instructions:**

1. Preserve the first eight colours already pinned for the drawings.
2. Generate a deterministic palette of **final RGB values**, reserving those eight values in a used-colour set.
3. Supply enough distinct candidates for all 9,999 slots. One concrete implementation is a fixed permutation of the 24-bit RGB space, filtering candidates through the existing hue exclusion and contrast rules and skipping reserved colours. A hue-only sequence at fixed saturation is insufficient.
4. Build/cache palette entries in slot order, including earlier entries when a later slot is requested first. Assignment must not depend on request order, the signed-in person, or which squadrons are currently loaded.
5. Keep existing saved slots and slot validation unchanged.
6. Extend the host test through `MAX_SLOT`; assert uniqueness, unchanged first eight values, contrast for generated colours, and identical results when slots are requested in reverse order.

This affects the larger permitted slot range; the three demonstration colours remain distinct.

**The nine interpretation targets**

These verdicts concern the ruling text. The last column specifies the corresponding executable behaviour check; it does not turn a policy interpretation into a test result.

| Target | Verdict | Reason and exact host check |
|---|---|---|
| **a. Relinking is excluded** | **His to decide** | D2626 expressly leaves relinking’s notices open. In `src/state/msq-signin-admin-told.test.ts`, relink an existing admin account to another rostered man; assert the currently implemented absence of account notices. Keep that assertion labelled an unresolved reading. |
| **b. Brand-new person plus account is excluded** | **Supported for D2952’s scope** | “Already on the roster” excludes a person created in that same operation. In the same file, exercise `addPersonAndAccount` and `approveRequestNew` with admin role; assert no D2952 account notice. This does not decide a separate welcome-notice policy. |
| **c. “Made an admin of 149 · Kestrel”** | **Supported** | D2952 says “as a Role change”; D2319 supplies that role-change wording. The Add and Approve cases in the same file must assert exactly that sentence, once, addressed only to Merlin. |
| **d. Read notice disappears unanswered** | **Contradicted** | D1693 and D2437 preserve the answering requirement. Run proof 1. |
| **e. “Every save” excludes boot’s first writes** | **His to decide as a general interpretation** | The brief expressly asks for the first-write repair, so I found no defect merely because boot is allowed through. D1666 does not itself define a blanket exemption for automatic writes. `src/storage/savefail-arm.test.ts`: boot flush lands; the next write rejects. Also test an automatic write after arming: it must reject too. |
| **f. Persist a starting slot** | **Supported as an implementation choice** | It implements stable assignment; the ruling does not require that particular representation. `src/state/msq-s3-slots.test.ts`: create a lower-numbered fourth squadron, reload and switch accounts; existing slots must remain unchanged. Colour uniqueness additionally needs proof 2. |
| **g. OFF Show stays grey** | **His to decide** | The authorised step-0 specification identifies this as an undrawn reading, retained meanwhile. `src/ui/msq-s3-colours.test.tsx`: with three ON, switch one OFF; assert that button loses its squadron-colour class while the other two retain theirs. |
| **h. One Show ON means no numbers or column** | **Supported within a Show row** | D2624, the approved page and E9i support it. `src/ui/msq-s3-bell.test.tsx` V22: leave only 149 ON, including a foreign personal line; assert no number column or home-number box. The no-Show-row exception below is a separate reading. |
| **i. Subject’s home on the notice’s day** | **His to decide** | The step-0 specification explicitly calls this the builder’s choice. In `src/ui/msq-s3-bell.test.tsx`, move Hunter after an earlier notice; assert that earlier notice retains 142, while a move-day notice uses his destination home. |

**Additional readings the target list does not fully describe**

- **“Shown” counts eligible Show buttons switched ON**, not the squadrons represented by the currently listed notices. With two buttons ON and only 142 notices present, 142 still gets numbers and colour. Host addition: `src/zz-proofs/a282-bell-edges.test.tsx`; use Saber, enable 142/149, create only a 142 notice, and assert a coloured 142 box.
- **No Show row is treated differently from one button ON.** Ranger’s personal 149 input notice keeps a grey 149 after its name; Hunter with only 142 ON sees the equivalent personal foreign notice without a number. The existing adjacent cases at `src/ui/msq-s3-bell.test.tsx:234` and `:245` pin this distinction. It needs an explicit owner reading of D2202 against D2624.
- **The final ON button also loses its squadron colour.** This is pinned at `src/ui/msq-s3-colours.test.tsx:124`. Step-0’s V38 says “one shown — no colour”, but its question 4 example says 142 “stays orange” after 149 is switched OFF. That specification inconsistency needs resolution.
- **Only a carried subject gets a home number.** Today that is `sqplan.who`, not every actor or name occurring in notice wording. Host addition in `a282-bell-edges.test.tsx`: compare a Plan notice about Hunter with an input notice signed by Hunter; assert a home box only on the former.
- **Zero ON preserves personal notices.** Host addition in that file: switch all Saber’s squadrons OFF; assert administrative squadron notices disappear, personal/account notices remain, and no coloured number column appears.
- **“Saved slot” means stable effective slot.** The gate permits omission of the field when fallback resolution preserves the same slot; Undo releases a slot for reuse. Existing slot tests cover both. This is not an immutable lifetime allocation sequence.
- **The save exception is timing-based.** Everything flushed before arming can land, including boot work on a returning browser; automatic writes after arming fail. Host addition to `savefail-arm.test.ts`: start with existing storage, queue a boot update, arm, then queue another system update; assert only the boot update persists.

**Explicit negatives and remaining host checks**

The following are source-review conclusions, **not passing-test claims**. Listed test paths are under `raptor-port/`. Each additional proof should be run individually.

| Area and production surface | What I checked and found | Exact host setup and assertion |
|---|---|---|
| **Specialised Traffic window: View-only, forced Edit page, direct write** | Checked the Traffic overlay and write boundary for Mako/Ranger holding View of 149, with Kestrel/Hunter as permitted controls. No additional changed-code fault found. The forced-page test does not independently prove the modal’s own check if the containing page redirects first. | `src/ui/msq-traffic-viewonly.test.tsx`: View holders get no typing, delete or Add controls; direct write leaves traffic unchanged. Kestrel and Hunter can add a row. A separate modal-only test should hold the modal open with View-only permissions and assert the same absent controls. |
| **Missing or misleading in-memory account/person state** | Checked K2’s missing account and K3’s deleted-in-memory Merlin against stored-row enforcement. No additional fault found. | `src/state/msq-k2-k3-memory.test.ts`: remove Mako’s account from the memory list and attempt 149’s look-ahead write; refuse and preserve the value. Remove Merlin from memory, rebuild the baseline and forge an add; refuse and preserve his stored person/home. Keep Kestrel’s successful write control. |
| **Add sign-in / Give sign-in / Approve existing person** | Checked their common access snapshot and notice writer, admin/member distinction, master-admin action, moved person and suspended account. No additional forward-write fault found. | `src/state/msq-signin-admin-told.test.ts`: Add and Approve give Merlin exactly one correctly signed admin notice; member creation gives none; a master admin acting for another squadron still tells the correct person/home. |
| **Other account-changing doors** | Checked Role, enable/suspend, View/Plan/master changes, relink, new-person creation, archive/restore/posting paths and New squadron. New squadron retains its existing distinct notices. Relink remains an interpretation question. | Extend `src/zz-proofs/a282-account-doors.test.ts` using `withThird()`: execute each transition separately; assert the exact owed account parts once, correct recipient/signer, and no unrelated recipient. For New squadron assert the existing first-admin Plan line, with no duplicate D2952 line. |
| **Undo and Redo** | Found issue 1. Checked the existing unread Add/Approve restores and ordinary role-change answer path; found no further source defect there. | Proof 1, plus the existing unread Undo/Redo cases. After the fix, add read-answer → Redo and repeated cycles: one fresh owed answer per transition, correct reference, no duplicate answers. |
| **Notice gate: missing and unearned lines, handmade commands** | Checked both directions, including wrong signer and suspended new admin. No additional forward-gate fault found. Verified restores need the issue-1 extension. | `src/state/msq-signin-admin-told.test.ts`: handmade `account.add` and `access.approve` without notices fail and save nothing; correct notice succeeds; member plus admin notice fails; wrong/null signer fails. Also retain the relink-then-new-account case in `src/state/msq-s2-u2fix9-gate.test.ts`. |
| **Slot writer and gate** | Checked creation, malformed/duplicate slots, changed slots, swaps, lower-numbered additions and fallback slots. No additional slot-gate fault found. Colour collision remains issue 2. | `src/state/msq-s3-slots.test.ts`: duplicate/change/swap commands fail without changing rows; legal fourth creation succeeds; reload preserves slots; slotless fallback is stable. |
| **Slots through Redo, incoming changes and seeds** | Traced the common slot check before the relevant actor/origin shortcuts. No bypass found in that path; these are not established by the new slot tests alone. | Add `src/zz-proofs/a282-slot-origins.test.ts`: create fourth squadron, Undo, Redo, assert original slot restored. Through `commitAs`, separately submit otherwise-valid seed and distinct remote-actor changes: unused slot succeeds; duplicate or changed effective slot fails and leaves rows unchanged. Include a control for each origin. |
| **Bell rendering and all notice families** | Traced the shared list renderer and number helpers. Families checked: input changes; holiday/OIL; leave approval/open/take-back; posting/posting-back/failure; SANS due/back; own account; squadron Plan. No additional decoration fault found. Existing “each kind” test samples only some of these. | Add `src/zz-proofs/a282-bell-kinds.test.tsx`, extending the fixtures in `msq-s3-asis.test.tsx`: table every listed family with valid live context. With Saber’s three ON, each non-account line has its own number; own-account lines have an empty alignment space; words equal `noticeWords`; read state does not remove colour. |
| **Unread count, lit bell, Mark all read, “N more”** | Checked their shared eligibility reader and the separate below-viewport counter. No additional filtering defect found. | Existing `src/ui/msq-s3-asis.test.tsx`; add 35 eligible ordinary notices and an OFF-squadron notice. Assert 30 ordinary notices listed, unread count 35, Mark all reads all 35 but leaves the OFF notice unread. For “more”, mocked rectangles must yield 3 below, then 0 at the bottom. |
| **Bell taps and overlays** | Checked own-account read-only tap; input window; holiday/OIL; Leave War; SANS calendar; posting/Plan Users destination; absent/deleted subject; cross-squadron entry and rights recheck. No additional changed tap fault found. | Add `src/zz-proofs/a282-bell-taps.test.ts`: one live fixture per destination. Assert recipient read state, exact destination and squadron, and list-close behaviour. Own account stays on the current page with list open. Missing input gives its existing missing-item response; absent/ineligible Users subject must not open another person. |
| **One/two/three squadrons, roles and Show ordering** | Checked Saber, Hunter’s Plan versus View, Kestrel/Mako without extra Plan, members Osprey/Ranger, and moved Hunter. No additional ordering fault found. | `src/ui/msq-s3-bell.test.tsx` V21/V22/V21b and `msq-s3-colours.test.tsx` V38: Kestrel’s order is 149,142; Mako’s is 150,142,149. Changing the picked squadron must not change a notice’s identifying number. View alone must not add that squadron’s administrative bell lines. |
| **Shell/board entry points; phone/desktop layout** | Found the shared bell components behind the entry points. I did not verify rendered alignment, clipping, scrolling or hit targets. | The host’s browser check must open the production bell from both entry points at 375px and desktop width, with mixed account/numbered notices and a long list. Assert aligned name edges, readable numbers, reachable footer, correct tapped row and no background scrolling. DOM-only tests cannot establish these geometry claims. |
| **Save switch OFF** | Checked backend selection and arming. No additional changed storage path found: without the switch, arming does not call flush and the ordinary backend remains writable. | `src/storage/savefail-arm.test.ts`, no-switch case: flush spy untouched; write succeeds and persists its exact value. Add an application-level no-switch edit/sign-out/sign-in control to `src/savefail-signin.test.tsx`; the edit must persist and subsequent sign-in complete. |
| **Save switch ON: first and second sign-in** | Checked boot flush → arm ordering and the pending-save hold. No additional fault found. The second sign-in remaining held follows D2205; the switch makes that save unable to land. | `src/savefail-signin.test.tsx`: fresh browser’s boot persists, first sign-in completes, later write fails without storage change, sign-out followed by sign-in remains held with the pending-save explanation. |
| **Retry and access pass** | Traced the refusing backend; Retry remains subject to refusal. The new unit tests do not establish the complete visible pass/Retry interaction. | Add `src/zz-proofs/a282-savefail-pass.test.tsx`: fresh production-style browser backend with flag, finish boot, submit a new access request, await failure. Assert “Not sent yet” and failed-save band; press Retry, assert both remain and storage is unchanged. Repeat without flag: request persists and pending state clears. |

I found no BL0/BL1 reason to require Display, later bug-report behaviour or later sign-off changes in this patch. I have not reported the explicitly excluded old window/typing refusals, non-admin scheduler scenarios, or migration-only harms.

**Rulings:** none recorded; this was a read-only review. The interpretation questions above remain questions, not new rulings.

**Tidiness, changed lines only:** the hue comment’s “never lands twice” overstates the guarantee; more importantly, distinct hues do not guarantee distinct displayed colours. Also change “the next two bullets” at [ui-contracts.md:5386](/D:/rr/a282-astra/raptor-port/docs/ui-contracts.md:5386) to match the three following bullets. Filed here, not fixed.