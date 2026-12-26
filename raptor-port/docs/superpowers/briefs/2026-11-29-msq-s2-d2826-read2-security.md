Security reader: D2826's two fix rounds (READ-D2826-FIX12.patch), chat 219

NOTE: the tool refused to write report.md to C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/d4c8bb77-b03f-40f6-83f3-67877523bfb3/scratchpad/read219/security/ ("subagents should return findings as text"). I made the folder, but the report is not in it. It is only here, whole.

Copy: D:/rr/s2-219read-security. Read first: the brief whole; BRIEF 1 of the plan (decisions (a)–(j), §3, §4, §9); the full rows D2960, D2961, D2962, D2955, D2956; for D2956, how-we-work-when-needed.md §The platform and the database, data-model.md §11 with its 8 Nov 26 note, and handover-dataverse.md §1–§2. So every judgement below is about the app's own roles inside the app, since the database refuses nobody. Every road I tried uses the app's own controls (D2955).

**Headline: no hole found in who may add whom to which squadron, or in a lapsed session acting.** No road puts a man on a squadron other than the one the form was opened on. No road adds after the admin's right there is gone. No road lets a session that no longer stands write. No road lets one person's work or words reach another person signed in on the same browser.

I found two low findings, both about the words of the note, never about an add. Each was proved with a test that fails today. Proof file: D:/rr/s2-219read-security/raptor-port/src/ui/zz-security-1.test.tsx (the harness of msq-s2-d2826.test.tsx, lines 1–146, copied, then three tests). I changed no app code.

---

## Finding S1 (low): D2962's "press Add person again" is said to an admin whose right there went at the same moment, and the form then closes

**Who and set-up.** Hunter (142's admin, Plan of 149) is on 149's page by his Plan. He types Bandit, seat FCP, CAT B. He never sets Post in. Kestrel (149's admin) lowers Hunter's Plan of 149 to View. The clock passes an ordinary midnight, and nothing is redrawn.

**The press.** Hunter presses Add person.

**What happens.** Nothing is added, which is right. But the note says "It is a new day, so Post in now shows today. Check it, then press Add person again." The draw that follows then closes the form without a word. He is told to press a button that has gone, on a squadron where he can no longer add.

**What should happen.** D2962 covers "no move", a plain midnight, and nothing else changed. It keeps the form because a second press would add. Here his right went at the same moment. The orchestrator's decision (d) for a press is that "where his right to add was lost, Add goes to the door and the door's own existing refusal is said". The door would say "Only an admin can add a person". D2962's sentence is untrue for him, because a second press cannot add.

**Cause.** In raptor-port/src/ui/UsersPanel.tsx, pressAdd, line 1745:
`if (dayGone(t, day)) { p.addWrite(() => { notify(); sayChanged([newDayWords]) }); return }`
The check runs before the door, whatever judgeAdd said. Here judgeAdd returns `changed` (`!adminThere('u149')`, through startedOnChanged at line 640). The code ignores that and takes the D2962 path. The press's notify() redraws the page. The draw judges the add form `changed` and closes it silently (useOpenWorkJudged, lines 1476–1483).

**Fix, step by step.**
1. In pressAdd, change line 1745 to:
   `if (dayGone(t, day) && adminThere(a.on.unit)) { p.addWrite(() => { notify(); sayChanged([newDayWords]) }); return }`
2. Where his right there is gone and the day is gone, the press then falls through to the door, which refuses it. I checked the order of the door's checks: both addPersonAndAccount (state/accounts.ts line 1406) and addRosterPerson (state/roster-add.ts line 162) check newHomeProblem (roster-add.ts line 152) before postInProblem. So yesterday's date can never be written. The refusal is "Only an admin can add a person" or "Only an admin can add someone", as the existing (d) test pins.
3. Add a line to pressAdd's comment: "D2962's note only where a second press could add: his right there still stands — else the door's refusal, (d)."
4. Run S1 (it should pass), then msq-s2-d2826.test.tsx whole.

(What the fix leaves: `changed` for a reason other than a lost right — the page's squadron changed under the form with nothing redrawn — still gets D2962's note. No app control does that with nothing redrawn, so I left it alone.)

**The failing test (whole text):**
```tsx
  it('S1. Hunter on 149 by his Plan, Bandit typed, Post in never set; Kestrel lowers his Plan of 149 to View AND the clock passes an ordinary midnight, nothing redrawn; Add pressed: (d) the door\'s own refusal, never "press Add person again" for a form that then closes', async () => {
    signInAs('hunter')
    await act(async () => { await pickSquadron('u149') })
    const p = panel()
    expect(pageUnit('own'), 'premise: 149\'s page by his Plan').toBe('u149')
    await typeBandit(p)
    realNotes()
    expect(asOther('kestrel', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } })), 'setup: Kestrel lowers Hunter\'s Plan of 149').toBeNull()
    on(16, 0, 1); reload()
    expect(boxDay('#accAddPostIn'), 'premise: nothing redrawn').toBe('2026-07-15')
    await p.press('#accAdd')
    const after = { sent: adds().length, bandit: isOnAnyRoster('Bandit'), said: said(), form: !!p.$('#accAddBlock') }
    console.log('S1 after the press:', JSON.stringify(after))
    expect(after.bandit, 'nothing added anywhere').toBe(false)
    expect(after.said, 'no "press Add person again" to a man who may no longer add here').not.toContain(NEW_DAY)
  })
```
**What it printed** when run with `npx vitest run src/ui/zz-security-1.test.tsx`:
```
S1 after the press: {"sent":0,"bandit":false,"said":["It is a new day, so Post in now shows today. Check it, then press Add person again."],"form":false}
× S1 ...
AssertionError: no "press Add person again" to a man who may no longer add here: expected [ Array(1) ] to not include 'It is a new day, so Post in now shows…'
```

---

## Finding S2 (low): after D2960 kept the form, a later loss of right by another admin's act says D2961's "from today" note, which blames his move

**Who and set-up.** Saber (master admin, home 142) is working 150 by a pick. He types Bandit on 150's page. His move 142 → 150 lands at midnight. D2960 keeps the form as typed, nothing is said, and that part is correct. Later, Kestrel (made a master admin for the set-up) takes Saber's master mark. Saber is now a member of 150 and may no longer add there. Nothing is redrawn.

**The press.** Saber presses Add person (or simply waits for the next draw: the same judge runs).

**What happens.** Nothing is added, so the security half holds. But the note says "You are a member of 150 from today, so Bandit was not added." That is D2961's sentence, which his ruling gives for "his own midnight move makes him a member". His move had kept him an admin. What made him a member was another admin's act, later.

**What should happen.** By decision (d), another admin's act closes the form silently on a draw. At a press, the door's own refusal is said. D2961's words belong only to the move that made him a member.

**Cause.** In UsersPanel.tsx, judgeAdd, lines 632–642. `a.on.mine` stays the home of the day the form opened (142) for the whole life of the entry. So after D2960 keeps the form, every later judging still sees `home (150) !== mine (142)` and `home === a.on.unit`. The first time adminThere('150') turns false, for any reason, it returns `joined` (line 638). noteOwed (`why === 'joined'`) and sentenceOf (`home === w.on.unit`) then say D2961's words.

**Fix, step by step.**
1. In useOpenWorkJudged's add block (lines 1476–1483), add an `else` to `if (why !== 'ok')`. When the entry is kept and `mineNow() !== a.on.mine`, the move has landed and D2960 kept the form, so the move has been taken in. Take `mine` afresh in the same one write:
   `else if (mineNow() !== a.on.mine) next = { ...next, add: { ...a, on: { ...a.on, mine: mineNow() } } }`
2. From then on a loss of right is not a move. judgeAdd reaches startedOnChanged → `changed`, silent on a draw, and the door's refusal at a press, as (d) says.
3. pressPaths' dropWork compares `cur.add.on === addOn` by identity. The new `on` is written on a draw, so the closures of the next press hold it, and nothing else needs to change.
4. Keep D2961 as built: where the move and the loss land together (K3, Hunter moving to 149), the move itself makes him a member. That draw judges `joined` before any `mine` is taken afresh.
5. Run S3 (it should pass), then msq-s2-d2826.test.tsx whole (the D2960 and D2961 tests must stay green).

**The failing test (whole text):**
```tsx
  it('S3. D2960 kept form: Saber working 150 by a pick, moved 142 -> 150; then Kestrel (made master) takes his master mark with nothing redrawn; Add pressed: nothing added (holds), and no D2961 "from today" note for another admin\'s act (fails)', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    await act(async () => { await pickSquadron(third.u150) })
    const p = panel()
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect(p.$('#accAddBlock'), 'premise: D2960 kept the form').not.toBeNull()
    const r = asOther('kestrel', () => saveAccess(ACCT.saber, { master: false }))
    console.log('S3 setup, master mark taken:', JSON.stringify(r))
    reload()
    await p.press('#accAdd')
    console.log('S3 after the press:', JSON.stringify({ sent: adds().map(c => c[5]), said: said(), bandit: isOnAnyRoster('Bandit'), form: !!p.$('#accAddBlock') }))
    expect({ r, bandit: isOnAnyRoster('Bandit') }, 'the security half: nothing added once his right on 150 is gone').toEqual({ r: null, bandit: false })
    expect(said(), 'his move was kept by D2960 an hour ago; the close now is another admin\'s act ((d)), never D2961\'s "from today" words')
      .not.toContain('You are a member of 150 from today, so Bandit was not added.')
  })
```
**What it printed:**
```
S3 setup, master mark taken: null
S3 after the press: {"sent":[],"said":["You are a member of 150 from today, so Bandit was not added."],"bandit":false,"form":false}
× S3 ...
AssertionError: his move was kept by D2960 an hour ago; the close now is another admin's act ((d)), never D2961's "from today" words: expected [ Array(1) ] to not include 'You are a member of 150 from today, s…'
```
(The first expect passed: nothing was added. Only the words fail.)

---

## Explicit negatives: where I pressed and found nothing

1. **Where the add goes.** pressAdd always sends `a.on.unit`, the squadron the form was opened on (line 1748), and never reads the page's squadron again. The door then checks his right again from the account as stored: newHomeProblem → perms.ts adminOfUnit (levelOfAccount of the stored account, line 449), and makeAdminProblem(unit) for an admin role. No draw, press, Escape, Cancel or Quals route reaches another squadron.
2. **A session that no longer stands.**
   - judgeAdd returns `changed` on `!stillHim()` before any move check (line 634).
   - pressAdd stops at `!stillHim()` with notify() before both the D2962 path and the door (line 1742).
   - The proof file's middle test (the one named "S2 (negative)" there) adds a midnight to a suspension: nothing sent, nothing said, Bandit nowhere (passed).
   - stillHim matches the session rules (accounts.ts sessionNow, line 1219):
     - suspended, archived, deleted, or the account gone → "off", so not his;
     - the account put on another person → a different person, so not his;
     - only a role change for the same account and person counts as still his. Then adminThere is false (sessionLapsed), and the door refuses from the stored account (the existing (d) test, and S1 once fixed).
3. **D2960's keep.** The form stays only when `adminThere(a.on.unit)` is true. That check asks sessionLapsed first and then the stored account's level. A master admin's own move does not lapse his session (adminNow stays admin), so D2960 cannot wrongly fall to `joined`. S3 shows that losing the right after a keep adds nothing.
4. **Notes reach only the person who typed.**
   - `moved` and `joined` need the same actor and stillHim, so no D2826 or D2961 note can be built for anyone else.
   - The actor cannot change under a mounted page by the app's own controls: Logout renders the sign-in screen and the page unmounts (App.tsx); the session is held in memory for each tab, with no syncing between tabs.
   - As the page goes, takenAwayUnder asks isAdmin() first, so nothing is said after a sign-out.
   - A session reset runs clearToast (toast.ts lines 393–394).
   - On the D2961 route the session is only refreshed (refreshAccess, the same person), which keeps the note. That is right.
5. **closeFound's new notify() (round 1, F-S19).** It runs only the store's re-entry and landings (store.ts realNotify: maybeReenter, landOffEditSched, landOnOfferedPage). It writes no person, account or request. The session end stays in App's effect, after the batch. A lapsed session never says an add note, because judgeAdd returns `changed`, which needs no note.
6. **The D2962 second press** is judged afresh in full (judgeAdd, stillHim, the door). The kept entry keeps the facts it was started on, and the new day is sent only once the box shows it (the existing test).
7. **The Quals route.** It opens only on `adminThere(pageUnit('own'))` inside the one write of the draw. It never opens again a form closed in the same draw, and an open form is kept as it is ((j)).
8. **The bare closers.** shutAdd, closeRow() and closeGive() called bare are unchanged by these rounds: they let go their own slot only, write nothing, say nothing, and run no notify.
9. **No back or popstate road.** There is no history or back handler in the app, so a phone's back cannot reach the form.
10. **What the notes carry.** The new words carry only squadron numbers and the callsign as typed (memberNotAddedWords, newDayWords — useraccess-model.ts lines 463–468): no sign-in name and no other person's data.
11. **Escape and Cancel** go through shutAdd only, and are silent.

**One note, not a finding (older than this change, not in its lines):** clearToast fades the note (opacity 0) and clears the reader's copy (srSay). The note's own text stays, hidden, in the page until the next note replaces it. Nothing new reaches it in these rounds.

## Summary
- S1: D2962's "press Add person again" is said to an admin whose right there went at the same midnight, and the form then closes silently. No add. Words only. **Low.**
- S2: After D2960 keeps the form, a later loss of right by another admin's act says D2961's "member … from today" note, blaming his move. No add. Words only. **Low.**
- No security hole found: no add to another squadron, none after the right is gone, none by a session that no longer stands, and no note to another person.