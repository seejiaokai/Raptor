SECURITY READER — D2826 fix round 3 (READ-D2826-FIX3.patch), finished code in D:/rr/s2-219r3-security

RESULT: no hole found. Nobody can add, change or see anything his role does not allow through fix round 3, using the app's own controls. One wording observation is below. It belongs to the words reader and is not a security finding.

WHAT I READ
- READ-BRIEF.md whole.
- BRIEF 1 of the plan (decisions (a)–(j), §3, §4, §9).
- The full rows of D2826, D2902, D2730, D2955, D2956, D2960, D2961, D2962, D2910 and D2911.
- The access-model sections the brief requires (how-we-work-when-needed §The platform and the database, data-model §11's note of 8 Nov 26, handover-dataverse §1–2). The app's own roles are the only lock.
- All three patches.
- In the copy: src/ui/UsersPanel.tsx (judgeAdd ~l.632, adminThere l.498, dayGone l.750, useOpenWorkJudged l.1435–1500, useNoteAsPageGoes, otherAtPress/closedAtPress/pressPaths l.1566–1696, useOpenRequest l.1713, pressAdd l.1758), the add door (state/accounts.ts addPersonAndAccount l.1402; state/roster-add.ts newHomeProblem, postInProblem, addRosterPerson, saidOf), and state/perms.ts (adminOfUnit l.449, may, roleOf, mayManageRoster, mayManageAccounts) and the session checks (state/accounts.ts sessionNow, sessionLapsed, levelAcct).

THE ONE CLAIM I PRESSED HARDEST, AND WHY IT DID NOT SURVIVE
Fix round 3 changes pressAdd. A press past midnight, with the Post in box never set and his right on the form's squadron gone, used to stop at his D2962 note. It now goes to the door, carrying yesterday's date (pressAdd l.1764: `dayGone(t, day) && adminThere(a.on.unit)`).

The screen's question and the door's question differ in one case:
- The screen's question (`adminThere`) reads the account as it is stored now.
- The door's own right check (perms.ts adminOfUnit l.449–452) reads the account with the role in force (`asAdminInForce` = levelAcct(acct, 'admin')). Its roster and account checks (`mayManageRoster`, `mayManageAccounts`) read the session's role.

So an admin made a member by another admin, with nothing redrawn, still passes the door's own checks while his session is stale. I proved it in the app instead of trusting the reading:
- Hunter (142's second admin) is on 142's Users page with Bandit typed.
- Saber (master admin) makes Hunter's sign-in a member's.
- In one case a plain midnight passes; in the other it does not. Nothing is redrawn in either.
- Hunter presses Add.

What happens: the door is called (for 142, with 15 Jul in the midnight case). The commit gate refuses it with "That did not save". Bandit is on no roster, and nothing is written, the day gone by included. The form then goes silently on the redraw.

So the road ends at the gate, the app's own lock. This is not a hole.

Proof file: D:/rr/s2-219r3-security/raptor-port/src/ui/zz-security-1.test.tsx. It is a pin of the negative: 2 tests, run alone, both passed ("Tests 2 passed (2)"). Before I changed the expected words to what the app said, it printed "That did not save" where "Only an admin can add a person" was expected, with nothing added. Its test text:

```
describe('security S1 — made a member, nothing redrawn, Add pressed', () => {
  it('S1a. past a plain midnight, the Post in box never set (fix round 3 now sends this press to the door): nothing added', async () => {
    signInAs('hunter')
    const p = panel()
    expect(pageUnit('own'), 'premise: 142 page, his home').toBe('u142')
    await typeBandit(p)
    realNotes()
    expect(asOther('saber', () => saveAccess(ACCT.hunter, { role: 'main' })), 'setup: Saber makes Hunter a member').toBeNull()
    on(16, 0, 1); reload()
    expect(boxDay('#accAddPostIn'), 'premise: nothing redrawn').toBe('2026-07-15')
    await p.press('#accAdd')
    await redraw()
    expect({ sent: adds().map(c => [c[4], c[5]]), bandit: isOnAnyRoster('Bandit'), said: said(), form: !!p.$('#accAddBlock') })
      .toEqual({ sent: [['2026-07-15', 'u142']], bandit: false, said: ['That did not save'], form: false })
  })
  it('S1b. no midnight (the path rounds 1–2 already sent to the door): nothing added', async () => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    realNotes()
    expect(asOther('saber', () => saveAccess(ACCT.hunter, { role: 'main' })), 'setup: Saber makes Hunter a member').toBeNull()
    reload()
    await p.press('#accAdd')
    await redraw()
    expect({ sent: adds().length, bandit: isOnAnyRoster('Bandit'), said: said(), form: !!p.$('#accAddBlock') })
      .toEqual({ sent: 1, bandit: false, said: ['That did not save'], form: false })
  })
})
```

The file's set-up is the change's own test file's header, lines 1–146, copied: the spy on the add door, asOther, realNotes and the rest.

OBSERVATION FOR THE WORDS READER (not a security finding; low)
The fix's comment at pressAdd (UsersPanel.tsx ~l.1749–1756) says the door's refusal "Only an admin can add a person" / "…someone" is said when his right was lost. That holds for a Plan lowered or ended, and for a master mark taken (the fix's own F1 and F2(a) tests). For "made a member by another admin, nothing redrawn", what he reads is the gate's "That did not save", and the form then goes silently.
- This was already so in rounds 1–2 for a press with no midnight (S1b).
- Round 3 now routes the past-midnight press there too (S1a).
- It fits decision (d) ("the door's own existing refusal is said"). But the comment overstates which words are said. If wanted, the fix is to correct the comment. A change of words would be his call (D1625, D2441). No code change is needed for security.

EXPLICIT NEGATIVES (each pressed, nothing found)
1. **Round 3's refresh of his home (useOpenWorkJudged l.1483–1494).** It runs only on a judged `ok`, and `ok` with his home changed is reachable only when his home now IS the form's squadron and he is still its admin. That is the D2960 keep: the other case is `moved` (l.637), and a member there is `joined` (l.638). Only `mine` is replaced. The squadron, who is looking and the typing are kept. It is folded into the one `next` and written once per draw, so under strict mode it is written once, and the same each time. A later move is judged a move, and a later loss of right is a silent close on a draw or the door's refusal at a press (the fix's F2 tests).
2. **Press path.** pressAdd judges before any door call. A move or a `joined` ends at addFound with no door call. A session no longer his ends at notify with no door call. Every door call names `a.on.unit` (the squadron the form was opened on), never the page's squadron read again. The door's newHomeProblem checks that squadron. putNewHome writes the man to the named squadron. No road leads to another squadron.
3. **Right gone at the same midnight (new in round 3).** A Plan lowered or ended, or a master mark taken, is refused by the door's own right check before the date check: adminOfUnit reads the grants and the master mark as stored. A role taken away is refused by the commit gate (proved above). Yesterday's date is handed to the door, but in none of these cases is it written.
4. **An honest press refused.** None found. The only cases where the screen says no but the door would say yes are a role taken away (refused at the gate, rightly) and a hand-made session with no account (needs developer-tools code: D2955). An honest D2962 press (right standing) still keeps the form, and a second press adds with today's date. An honest D2960 press, a master admin moved onto the form's squadron, still adds there; past midnight with nothing redrawn it takes D2962's path first, then adds.
5. **Quals' "+ Add person" in the one write.** It is taken only when no add form is held (`else if`, l.1495). A form closed on this draw is not opened again, and the request also needs adminThere of the page's squadron. Round 3 does not change this.
6. **The note.** Its words carry only squadron numbers and the typed callsign. It is said only to his own session: stillHim and actorNow are judged first, as `changed` (silent). The page-goes note needs isAdmin(), so after a sign-out nothing is said. Round 3 does not change this.
7. **shutAdd, closeRow and closeGive called bare.** They are unchanged by round 3 (silent, nothing written), and the existing pin covers them.
8. **No new write path.** Round 3 adds no door and changes neither the door nor the gate.

SUMMARY
- No hole found (fix round 3, security). Severity: none.
- Observation only (not a hole, low): for a man made a member with nothing redrawn, Add says the gate's "That did not save", where the fix's comment claims "Only an admin can add a person". Nothing is added. A matter of words or the comment, for the words reader.

Files left: D:/rr/s2-219r3-security/raptor-port/src/ui/zz-security-1.test.tsx (a passing pin of the negative). No other file was changed.