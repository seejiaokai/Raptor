I read an exported copy of **d6b415164, blind**.

**Return for fixes: two remaining ways to lose typed work after the bell’s destination disappears.** These are source-confirmed omissions, not executed test results. I changed no files and read no other reviewer’s report.

**1. High — own-squadron Plan and posting lines still discard Help for a missing person**

Locations: [topstate.ts:242](D:/raptor-work/325/rc7/raptor-port/src/ui/topstate.ts:242), posting at [303](D:/raptor-work/325/rc7/raptor-port/src/ui/topstate.ts:303), Plan at [316](D:/raptor-work/325/rc7/raptor-port/src/ui/topstate.ts:316); the unchecked continuation is [store.ts:333](D:/raptor-work/325/rc7/raptor-port/src/state/store.ts:333).

Concrete failure:

1. Hunter is on 142’s Help. Change the category and type a report.
2. Press 142’s Plan line about Outlaw. “Discard what you typed?” stands.
3. An incoming change archives Outlaw, leaving no eligible Users row.
4. Press Discard.

The continuation changes to Admin and loses the report, although there is no person to open. A posting line has the same failure when its person is deleted.

**Cause:** the shared notice options contain neither `still` nor `gone`. The validity check passed separately to squadron entry does not protect this road: [belltap.ts:92](D:/raptor-work/325/rc7/raptor-port/src/state/belltap.ts:92) returns immediately for his own squadron. The new page check therefore has nothing to check. Only the input branch supplies the missing information.

This breaks the conditional-discard promise in D3349 and the own-squadron bell requirement in D3446. It is an incomplete fix, rather than a newly introduced regression.

**Exact fix instructions:**

1. Capture the reader and define one pending-notice check combining the original reader, `stillHis(n)` and `!lineOpensNothing(n)`.
2. Put that check and the existing guarded rerun into the shared notice options as `still` and `gone`.
3. Carry those options through Plan, posting, SANS, Leave War and holiday navigation. Preserve the existing terminal handling: a missing Plan/posting target is only read; a missing input is read and says “That input is gone” once.
4. Carry the check through the earlier Leave War question too. At [sync.ts:1847](D:/raptor-work/325/rc7/raptor-port/src/leavewar/sync.ts:1847), `askWarSwitch` receives `pass` but no `still`. Its helper reads its separate `still` option before closing sheets; adding only `pass.still` would leave that earlier closing unprotected.
5. Add disappearing-target tests beside the existing valid-target and Keep editing controls.

The SANS and Leave War branches also omit the check. Fixed dates in a SANS notice do not prove that the notice remains live: `noticeLive` can withdraw a `sansback` line, and a newer bidding notice replaces an older overlapping Leave War notice. These need the same protection, with the host tests below.

**2. High — an access request answered elsewhere still discards Help**

Location: [belltap.ts:137](D:/raptor-work/325/rc7/raptor-port/src/state/belltap.ts:137), passed to Admin through [topstate.ts:89](D:/raptor-work/325/rc7/raptor-port/src/ui/topstate.ts:89).

Concrete failure:

1. Hunter has a two-field Help report and one unseen request for access to 142.
2. Press the lit bell. The discard question stands.
3. Another admin handles that request.
4. Press Discard.

The page continuation still opens Admin, drops the report and can say **“0 waiting for access to 142.”**

**Cause:** request validity is supplied only to squadron entry. The options handed to the page contain the carried discard answer but no request check. Own-squadron entry bypasses that earlier check.

**Exact fix instructions:**

1. Capture the original reader and request ID.
2. Define a check that the reader is unchanged and that exact request remains among `bellRequests()`.
3. Pass it in the options used by both squadron entry and the eventual Admin page change.
4. If it fails after waiting, stop without closing Help, showing the waiting-count message or substituting another request.
5. Test request removal, request still waiting, Keep editing, and another request arriving while the original is pending.

**Exact proof input for the host**

No scratch folder was available, so I ran nothing. In a writable host copy, append this block to the existing same-squadron test file; it uses that file’s existing helpers:

```tsx
for (const [label, make, flag] of [
  ['Plan', planLine, 'archived'],
  ['posting', postLine, 'deleted'],
] as const) {
  it(`RC7 ${label}: missing target preserves Help`, async () => {
    await app('hunter')
    await helpTyped()
    const n = make(OUTLAW)
    const { lineOpens } = await import('./topstate')
    expect(lineOpens(n, 'here')).toBe('admin')

    await tapLine(n)
    cardInList('Report a problem')

    const p = (PEOPLE as any)[OUTLAW]
    const was = p[flag]
    try {
      await doing(() => { p[flag] = true })
      expect(discardStanding()).not.toBeNull()
      expect(lineOpens(n, 'here')).toBeNull()

      await press(tid('discard-go'), 'Discard')
      expect([
        CURPAGE,
        ($('#bugCat') as HTMLSelectElement | null)?.value,
        ($('#bugText') as HTMLTextAreaElement | null)?.value,
      ]).toEqual(['help', BUG_CATS[1], 'The bell rang twice'])
      expect(isUnread(n)).toBe(false)
      expect(ringed(OUTLAW)).toBe(false)
    } finally {
      await doing(() => { p[flag] = was })
    }
  })
}

it('RC7 answered access request preserves Help', async () => {
  await app('hunter')
  askAccess('u142')
  signInAs('hunter')
  await doing(() => {})
  await helpTyped()

  const accounts = await import('../state/accounts')
  const rq = unseenRequests().find(r => r.unit === 'u142')
  expect(rq).toBeTruthy()
  const said = toasts()

  await press($('#notifyBell'), 'the lit bell')
  expect(cardSub()).toBe('Report a problem')

  const at = accounts.ACCESS_REQS.findIndex(r => r.id === rq!.id)
  expect(at).toBeGreaterThanOrEqual(0)
  try {
    // An incoming answer removes the original request.
    await doing(() => { accounts.ACCESS_REQS.splice(at, 1) })
    expect(discardStanding()).not.toBeNull()

    await press(tid('discard-go'), 'Discard')
    expect([
      CURPAGE,
      ($('#bugCat') as HTMLSelectElement | null)?.value,
      ($('#bugText') as HTMLTextAreaElement | null)?.value,
    ]).toEqual(['help', BUG_CATS[1], 'The bell rang twice'])
    expect(said.filter(s => /waiting for access/.test(s))).toEqual([])
  } finally {
    await doing(() => {
      if (!accounts.ACCESS_REQS.some(r => r.id === rq!.id))
        accounts.ACCESS_REQS.splice(at, 0, rq!)
    })
  }
})
```

From that copy’s `raptor-port` directory:

```powershell
npx vitest run src/ui/msq-guard-discard-samesqn.test.tsx --maxWorkers=2 -t RC7
```

The source predicts the Help-preservation assertions fail. **That prediction has not been run.**

**Ranked remaining scenarios**

| Priority | Setup and action | Required result; observation that disproves it |
|---|---|---|
| 1 | The exact Plan, posting and access inputs above | Help and both values remain. Any page change or lost value disproves correctness. |
| 2 | Open another war’s bidding notice over two changed Leave War fields; while the question stands, receive a newer notice for the same stretch; Discard | The obsolete press closes nothing. A closed sheet or changed war disproves correctness. Assert the old notice became non-live before answering. |
| 3 | Press a live `sansback` notice from typed Help; receive its replacement while the question stands; Discard | Help remains. Opening the old calendar destination disproves correctness. Assert `noticeLive(oldNotice) === false` first. |
| 4 | Existing day-list setup: 3 Jan 2026, award plus approved LL; edit Reason and Given by; delete leave, then award. In the replacement window type Remarks `RC7 KEEP THESE WORDS` and till 5 Jan. Receive one LL entry | The list does not return and both values survive. Repeat with the award saved before deletion, and through the window’s own placing action. |
| 5 | Keep the award editor at one remaining entry; change another person’s day and notify twice | The same editor and values remain. Any release on an ordinary redraw disproves correctness. |
| 6 | Tracker draft on 142; Plan notice for 149; target archived **or otherwise removed from 149’s Users list** while asked; exercise Save and Discard separately | Stay on 142 with the actual chart edit intact, no save, no destination, line read. Checking only the dirty flag is insufficient. |
| 7 | Same-squadron input line from Help; delete input during question; Discard | Both fields remain, no Input window, line read, exactly one “That input is gone.” |
| 8 | Valid targets, Keep editing, failed save, save still running, replacement question, and a second press after cancellation | Valid presses complete once; cancelled or invalid presses close nothing; “Not saved” retains its refusal. No repeat question or loop. |

Run the visible sequences with desktop mouse, keyboard activation and phone touch. Escape and a press outside the discard card must behave as Keep editing. Those interaction and layout results remain unverified here.

**Coverage inventory**

The production sign is the named discard card at the pressed control, with Keep editing holding the keys. Counts belong to each form separately.

| Objects and renderers | Visible gestures and consumers |
|---|---|
| Day-list award editor; replacement day window; Selected days and other Leave War sheets | Grid/day-panel opening, Edit, Move, Delete, Close, outside press, Escape, war switch. Counts flow through the sheet registry; cell identity controls which editor survives. |
| Help report; Admin user/restoration/access/add-person rows; squadron/move/place rows; new qualification; default-window and data-cleaning forms | Page tabs, drawer links, bell, another row, row fold and sign-out. Page navigation must discard only forms that actually leave. |
| Input window, calendar settings, holiday/weekly/import forms | Floating and modal renderers, their close controls and navigation. Input changes use their one-change threshold; picked files use the unconditional count. |
| Tracker forms and unsaved chart | Form close/outside/Escape, squadron switch and sign-out; separate form-discard and chart Save/Discard/Stay questions. |
| All notice kinds | Input, Plan, posting, Leave War, SANS, holiday and account-only lines; lit-bell access/OIL/report routes. Destination validity, read marks, windows, rings, calendar requests and messages must follow the successful continuation. |
| Controls that should not ask | Save, Cancel, Done, searches, self-saving fields and unchanged or sub-threshold forms. Their own behaviour must remain independent of the new checks. |

Roles considered were admin, master admin, Plan holder, member, admin’s member view and a squadron held only for viewing. The two confirmed failures require no unusual role transition: ordinary own-squadron admin use suffices.

The changed code adds navigation checks and a local list-hold release. It does not add an OIL or person-record writer. The relevant downstream writers remain the existing award/leave actions; notice-read marks and navigation callbacks must not run prematurely.

**Explicit negatives and test assessment**

- I checked release-on-unmount versus redraw and found no defect in the changed hold logic. Its cell-key comparison prevents an old list’s cleanup from clearing another cell’s hold.
- I checked the revised Plan predicate reaching Tracker’s answer check and found no defect in that specific route: the predicate is evaluated before chart Save or Discard.
- I checked the input-line terminal rerun and found no loop in the inspected path. A deleted input reaches the terminal read/toast branch.
- I found no new threshold change or new ask at Save, Cancel, Done or search in this patch.
- I found no new wrong-squadron, wrong-person or OIL-writing path in the changed lines.
- The new day-list tests assert the list stays gone, but do not type and assert the replacement window’s Remarks and till values.
- The new Plan tests assert the question and dirty flag, but do not assert the actual retained chart contents or the line’s read state.
- The changed roll-call assertions are strengthened, not merely removed. Their explanation names D3368. However, they check that the shared page helper calls `goneSince`; they do not prove every caller supplies a predicate.
- I cannot verify the claimed failing-before/passing-after history from this exported snapshot.
- D2176, D3413’s open reading and D642’s open reading are not findings.

**Coverage limitation:** I inspected the complete patch and traced the affected routes and renderers, but did not complete the requested whole-file inspection of every large surrounding file. This is therefore not a complete review sign-off. No tests, build or browser walk ran.

Tidiness note, filed here only:

1. **New responsibility in an already busy file?** The added checks remain within navigation and list lifetime.
2. **Feature-only branch in a shared flow?** `goneSince` stays generic; caller coverage is the problem.
3. **Existing helper duplicated?** Notice validity already exists at squadron entry. Carry that same decision through later questions rather than adding separate definitions.

**Rulings:** none; read-only review.