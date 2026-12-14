# Code read of chat A282's two jobs — fresh, blind Fable reader

**What I read:** an exported copy at `D:/rr/a282-fable`, one commit, `32c7c63426800d4e04f6b988c6a92b3dc223c73a`
("copy"). **Model:** Claude Fable 5.2 (`claude-fable-5-2`), a fresh helper. I opened no other checkout, no other
reader's report, no walk report, no handoff block and not `SCENARIO-BRIEF.md`. No handoff block was pasted into this
chat. No source file of the copy was changed; my only additions are new files under `raptor-port/src/zz-proofs/`
(copied to `…/scratchpad/reads/fable-proofs/`).

**How:** `READ-DIFF.patch` whole; then the live `state/acctlines.ts` whole, `state/belltap.ts`, `state/bellsqn.ts`,
`state/sqncolour.ts`, `ui/topbits.tsx`, `storage/boot.ts`, `storage/postman.ts`, `main.tsx`, `ui/Login.tsx`, `src/boot.ts`
whole; of `state/perms.ts` (5,330 lines), `state/accounts.ts`, `state/units.ts`, `state/units-model.ts`,
`state/notices.ts`, `leavewar/sync.ts` the parts the change reaches (the account-line gate, the squadron-row gate, the
two worlds, every door that tells an access change, the list builder, the worked-out lines). Rulings opened in full:
D2952, D2251, D2319, D1666, D2205, D2731, D2624, D2638, D2639, D2640, D2652, D2654, D2655, D2628, D2730, D2202, D2198,
D2321, D2266; the two approved pages' sources (`scripts/handpass/n191/page/body-s3.html`,
`scripts/handpass/n188/page/body-e.html`, `body-n.html`); the step-0 read.

**Tests:** I could run single files. Every finding below is a test I ran and saw fail; its failure line is pasted.

## Count

| Severity | Count | Which |
|---|---|---|
| High | 0 | |
| Medium | 2 | B2, B1 |
| Low | 2 | A1, A2 |

---

## Findings

### B2 (medium) — on a one-squadron bell the man named on a Plan line wears no home number, against his D2654 E6

**Who does what, what goes wrong.** Saber gives Hunter (142's admin) Plan of 149. Kestrel, 149's own admin, opens his
bell: "Hunter / Given Plan of 149 · Saber" — nothing says Hunter is 142's. Kestrel is the line's first reader; every
admin who looks after one squadron reads it this way.

**His words.** D2654 E6, "as recommended" (the page's source, `scripts/handpass/n188/page/body-e.html`, E6). The open
point put to him: *"with three squadrons, a 149 admin reading "Hunter" may not know where Hunter is from."* Approved:
*"Hunter's name wears his home squadron's grey number, as his name does on 149's Admin → Users. And the line goes to
everyone who already gets 149's admin lines on his bell: 149's own admins, anyone holding Plan of 149 (Mako), and a
master admin with 149 switched on (Saber)."* Its pictures *"were made on Kestrel's own bell"* — a one-squadron bell —
and a separate sentence says *"On a bell that shows several squadrons this line carries two numbers"*: one number (the
home number) on a one-squadron bell, two on a several-squadron bell. Nothing in E9 or in D2731 takes it back.
The build rests on the section-3 page's "Not drawn" line — "The bell with one squadron shown: no numbers at all. It is
today's bell." — read to cover the home number too. That line is about the squadron number first on a line (D2624's
subject), and "today's bell" had no Plan line then. Where a later ruling does not clearly cover the case, the clash is
named and put to him (D201); the step-0 read and the build's own test ("Kestrel … no '149' and no '142'") name the page
and never E6.

**Cause.** `raptor-port/src/state/belltap.ts:119-120` — `lineHome` returns null unless `numbersShow(…)` (more than one
squadron switched on).

**Fix, step by step.**
1. `state/belltap.ts lineHome`: remove `|| !numbersShow(pid, iso, shown)` from its first line (keep the
   `isAcctNotice(n)` test). The rest is unchanged: a `sqplan` line's subject whose home on the line's day is another
   squadron than the line's.
2. `ui/topbits.tsx AfterName`: colour the home number only where numbers show — replace
   `if (m.home) return <SqnBox m={m.home} pid={pid} />` with
   `if (m.home) return marks.coloured ? <SqnBox m={m.home} pid={pid} /> : <span className="bl-sqn">{m.home.num}</span>`
   (E6 says "grey number"; a bell with one squadron shown has no colours).
3. Tests to change, each naming D2654 E6: `ui/msq-s3-bell.test.tsx` — "Kestrel, 149's own admin with no Show row"
   expects `home: '142'` (grey, no `.sqc`), still no column; V22's "Saber … one squadron switched on" expects the Plan
   line's `home: '142'` and drops the "no `.bl-sqn` anywhere" count for that list;
   `ui/msq-s3-colours.test.tsx` "one squadron shown: no number and no colour anywhere" keeps "no colour" and allows
   the grey home number.
4. `docs/ui-contracts.md`, the BL1 bullet: "One squadron switched on: no number, no column, no home number" → "no
   number first on the line and no column; a named man's home number stays, grey (D2654 E6)"; the comment block over
   `lineSqn` in `belltap.ts` the same.
5. If the host holds instead that the section-3 page overrides E6: that is a reading — record it as one and put it to
   him with Kestrel's bell drawn both ways.

**Proof.** `raptor-port/src/zz-proofs/bell-planline-home-one-sqn.test.tsx` — 1 failed, 1 passed.
```ts
it('Kestrel, 149\'s own admin (one squadron on his bell), told "Hunter · Given Plan of 149 · Saber": Hunter\'s name wears "142"', () => {
  const plan = planGiven(PID.kestrel, 'u149', '149', PID.hunter, PID.saber)   // a sqplan line, u: 'u149', day 15 Jul
  signInAs('kestrel')
  setBellList(true); render(<BellList />)
  expect(document.querySelector('[data-testid="bell-show"]'), 'premise: no Show row — one squadron').toBeNull()
  expect(document.querySelector(`[data-testid="bell-line-${plan.id}"] .bl-name`)!.textContent).toBe('Hunter')
  expect(after(plan), 'where Hunter is from').toBe('142')                     // the .bl-sqn straight after .bl-name
})
```
```
FAIL … > Kestrel, 149's own admin (one squadron on his bell), told "Hunter · Given Plan of 149 · Saber": Hunter's name wears "142"
AssertionError: where Hunter is from: expected null to be '142' // Object.is equality
```

---

### B1 (medium) — a line about himself from a squadron he switched off has lost its squadron mark

**Who does what, what goes wrong.** Saber (master admin, home 142) has 149 switched off under Show, as it starts
(D2198). Kestrel files a 149 input that names Saber. The line is on Saber's bell (a line about him stays whatever Show
says — `notices.ts noticeLive`, line 923), and it now reads exactly like a 142 line: no "149" anywhere. The same for
Hunter (Plan of 149) once he switches 149 off. A tap on it still enters 149, with nothing on the line having said so.
Before step BL1 that line wore the grey "149" after its name (the old `lineSqnMark`: any line whose squadron is not his
home). Ranger, who has no Show row, still gets the grey "149" on the identical line — two men read one line two ways.

**Why this is a fault and not reading (h).** D2624: "with one squadron shown, no numbers, **as today**"; the section's
page: "The bell with one squadron shown: no numbers at all. **It is today's bell.**" Today's bell — the code before
this step — marked this line. D2202 (amended by D2624, not replaced): "each line shows which squadron it is from". The
builder kept the mark for the no-Show-row man for exactly this reason ("neither drawn nor ruled away, so it stays
exactly as built" — `belltap.ts`, the comment on `lineOtherSqn`) and took it away from the Show-row man in the next
sentence. The build's own test pins the loss and labels it "(D2624)" (`ui/msq-s3-bell.test.tsx`, "…while a man WITH a
Show row and one squadron switched on reads no number at all, a line about himself from the other squadron included");
D2624 does not say that.

**Cause.** `raptor-port/src/state/belltap.ts:136-139` — `lineOtherSqn` returns null whenever the Show row has more than
one squadron (`(row ?? bellSquadrons(pid, iso)).length > 1`), and `lineSqn` (`:114-117`) returns null with one
switched on. Nothing is left to mark a line of a squadron that is not the one shown.

**Fix, step by step.**
1. `state/belltap.ts lineOtherSqn`: make its fourth argument "the squadrons switched on" (as `lineSqn` takes it) and
   its body:
   - `if (isAcctNotice(n)) return null`
   - `const on = shown ?? bellShown(pid, iso)`; `if (on.length > 1) return null` (that bell is `lineSqn`'s);
   - `const u = lineUnit(n)`; `const mine = on.length === 1 ? (on[0] as { id: string }).id : homeOn(pid, iso)`;
   - `return !u || u === mine ? null : markOf(u)`.
   So: the one squadron shown stays bare ("one squadron shown, no numbers"), and a line of any OTHER squadron that
   still reaches him says whose it is, grey, after the name. A man with no Show row has exactly his home in
   `bellShown`, so his bell is unchanged; with every button off the rule falls back to "other than his home".
2. `ui/topbits.tsx bellMarks` (the line building `of`): pass `shown`, not `sqns`, as `lineOtherSqn`'s fourth argument.
3. `lineSqnMark` needs no change.
4. Rewrite the pin in `ui/msq-s3-bell.test.tsx` named above to expect the grey "149" after the name (no column, no
   colour). V22's other assertions hold unchanged under step 1 (with only 149 on, a 149 line stays bare).
5. `docs/ui-contracts.md`, the BL1 bullet: add "a line of a squadron other than the one shown keeps the grey number
   after its name (D2202), with or without a Show row".

**Proof.** `raptor-port/src/zz-proofs/bell-one-on-other-sqn.test.tsx` — 2 failed, 1 passed (the control, Ranger).
```ts
it('Saber, master admin, 149 off as it starts: named in a 149 input — the line is listed and says it is 149\'s', () => {
  const l = inputLine(PID.saber, 'u149', PID.kestrel, 'Duty')     // { k: 'in' }, iid set, u: 'u149'
  const own = inputLine(PID.saber, 'u142', PID.hunter, 'Brief')
  signInAs('saber')
  setBellList(true); render(<BellList />)
  expect(chips()).toEqual(['142 on', '149', '150'])
  expect(noticesFor(PID.saber).map(n => n.id)).toContain(l.id)
  expect(after(own), 'his own squadron\'s line: none').toBeNull()
  expect(after(l), 'the 149 line still says which squadron it is from').toBe('149')
})
it('Hunter, Plan of 149, switches 149 off: the 149 line about him stays listed and still says it is 149\'s', () => {
  const l = inputLine(PID.hunter, 'u149', PID.kestrel, 'Duty')
  signInAs('hunter'); setBellList(true); render(<BellList />)
  press('149')
  expect(chips()).toEqual(['142 on', '149'])
  expect(after(l)).toBe('149')
})
```
```
FAIL … > Saber, master admin, 149 off as it starts: named in a 149 input — the line is listed and says it is 149's
AssertionError: the 149 line still says which squadron it is from: expected null to be '149' // Object.is equality
FAIL … > Hunter, Plan of 149, switches 149 off: the 149 line about him stays listed and still says it is 149's
AssertionError: expected null to be '149' // Object.is equality
```

---

### A1 (low) — a new sign-in written with the master mark tells "Made an admin" and never "Made a master admin"

**Who does what, what goes wrong.** Only by a hand-made command (no screen writes a new sign-in with the mark). Saber,
a master admin, commits `account.master` (or `account.access`) that writes a NEW sign-in row for Merlin — a 149 man
with no sign-in — as `{ role: 'admin', master: true }`, with exactly the lines the doors' own writer writes
(`accessWas()` … `tellAccess()`). It is saved; Merlin is a master admin of every squadron; his bell says only "Made an
admin of 149 · Saber". D2251: a person is told "…made or unmade a master admin". The same mark put by hand on an
EXISTING sign-in with no line is refused ("no line to tell him") — so a new sign-in is the one road by which a man
becomes a master admin untold. Before this build the gate owed a new sign-in nothing at all; D2952's build closed the
admin half and left the mark half open, while its comment says the new sign-in is read "against the same sign-in as a
member's" — and a member never holds the mark (D2260).

**Cause.** `raptor-port/src/state/acctlines.ts:112-115` `newSignInWas` returns `{ ...f, role: 'main' }` — the "before"
keeps `master: true`, so `accessParts` (`:71`, `!b.master && a.master`) sees no mark made. The writer (`tellAccess`,
`:268`) and the gate (`perms.ts:4651-4652` `madeHere`) both read this one body, so neither writes nor owes the line.

**Fix, step by step.**
1. `acctlines.ts newSignInWas`: where it returns the member's reading, drop the mark and what rides with it —
   `const { master: _m, masterFrom: _f, masterAt: _a, kept: _k, ...rest } = f; return { ...rest, role: 'main' }` — and
   make its last condition `(f.role === 'admin' || f.master === true)`.
2. Nothing else changes: `accessParts` then owes `{ c: 'master' }` and `{ c: 'admin', u, num }`; the writer writes
   both and the gate owes both.
3. Add to `state/msq-signin-admin-told.test.ts`, the gate block: Saber's hand-made `account.master` writing a new
   sign-in with the mark and (a) no line → refused "no line to tell him"; (b) the "Made an admin" line alone →
   refused; (c) written through `accessWas`/`tellAccess` → saved, Merlin reads "Made a master admin…" and "Made an
   admin of 149 · Saber".

**Proof.** `raptor-port/src/zz-proofs/signin-master-forged.test.ts` — 2 failed, 1 passed (the control).
```ts
for (const type of ['account.master', 'account.access'] as const) it(`Saber's hand-made ${type} gives Merlin a NEW sign-in carrying the master mark, …`, () => {
  signInAs('saber'); reload()
  const r: any = commitSettingsIntent(type, null, txn => {
    const was = accessWas()
    store.set(ACCOUNT_PFX + 'acforgem', masterRow('acforgem'))   // role admin, master: true, masterFrom today
    tellAccess(txn, was)
  })
  reload()
  const a: any = accountOfPid(MERLIN)
  const saved = okOf(r) && !!a
  const lines = own(MERLIN)
  expect({ saved, master: !!a?.master, told: lines.some(l => /Made a master admin/.test(l)), lines, said: said(r) })
    .toSatisfy((x: any) => !x.saved || x.told, 'saved, a master admin, and never told so')
})
```
```
FAIL … > Saber's hand-made account.master gives Merlin a NEW sign-in carrying the master mark, writing only what the door's writer writes: he must be told "Made a master admin" too — or the command refused
Error: expect(received).toSatisfy()  —  Expected value to satisfy: saved, a master admin, and never told so
FAIL … > Saber's hand-made account.access gives Merlin a NEW sign-in carrying the master mark, … (the same)
```
State seen when asserted exactly: `{ saved: true, master: true, told: false, lines: ["Made an admin of 149 · Saber"], said: "" }`.
(Under `account.add` the same row is refused by another rule: "the master mark changes only by its own command".)

---

### A2 (low — fails closed) — the doors' writer and the gate disagree about a new sign-in that is not an admin's

**Who does what, what goes wrong.** No screen does it today ("Give sign-in" sends the name and role only); it bites the
next door that gives a sign-in and a right in one Save, and any hand-made command. Saber gives Merlin (149, no
sign-in) a new MEMBER sign-in and View of 142 in one command, its lines written by the doors' own writer. Refused
whole: "a change of his access with no line to tell him (mer9: view of u142)". The identical command with an ADMIN
sign-in is saved and tells him both lines. What the writer writes depends on the role; the gate owes the right either
way. The comment on `newSignInWas` — "ONE body for the doors' writer and the commit gate, so the two cannot disagree
about what a new sign-in owes" — is not true.

**Cause.** `raptor-port/src/state/acctlines.ts:268-269`: `const b = newSignInWas(a, manWas(pid)); if (b === a) continue`
— the writer drops every new sign-in `newSignInWas` hands back unchanged (a member's; a brand-new man's). The gate does
not: `perms.ts:4651-4652` `madeHere` returns that same row as the "before", and `acctLineViolation` (`:4597`) compares
it over the rows BEFORE against the rows AFTER (U2 fix round 7, R6-4), so a right given with it is owed.

**Fix, step by step.**
1. `acctlines.ts tellAccess`, the `else` branch: delete `if (b === a) continue`. The next line —
   `parts = accessParts(accessIn(b, world.rows, today), accessIn(a, rows, today))` — is already the gate's own
   comparison; a member's bare new sign-in gives no parts and falls out at `if (!parts.length) continue`.
2. Re-run `state/msq-signin-admin-told.test.ts` ("as a MEMBER tells nothing" and the two brand-new-man pins must still
   pass: no right is given with those) and `state/msq-s2-u2fix9-gate.test.ts`.
3. Add the proof below to the gate block of `msq-signin-admin-told.test.ts`.

**Proof.** `raptor-port/src/zz-proofs/signin-member-with-right.test.ts` — 1 failed, 1 passed (the admin control).
```ts
const give = (id: string, role: string): any => commitSettingsIntent('account.access', null, txn => {
  const was = accessWas()
  store.set(ACCOUNT_PFX + id, row(id, role))                                   // Merlin's new sign-in
  store.set(GRANT_PFX + 'gzz' + id, { id: 'gzz' + id, account: id, unit: 'u142', level: 'view', from: todayIso() })
  unitsLoad()
  tellAccess(txn, was)
})
it('as a MEMBER: the writer writes what the gate owes — saved, and he reads "Given View of 142 · Saber"', () => {
  signInAs('saber'); reload()
  const r = give('aczzmem', 'main')
  reload()
  expect({ saved: okOf(r) && !!accountOfPid(MERLIN), said: said(r), lines: own(MERLIN) })
    .toEqual({ saved: true, said: '', lines: ['Given View of 142 · Saber'] })
})
```
```
FAIL … > as a MEMBER: the writer writes what the gate owes — saved, and he reads "Given View of 142 · Saber"
AssertionError: expected { saved: false, …(2) } to deeply equal { saved: true, said: '', …(1) }
+   "said": "member-writes-own: a change of his access with no line to tell him (mer9: view of u142)",
+   "saved": false,
```

---

## The readings (a)–(i) — ruled

| | The reading | Ruling |
|---|---|---|
| (a) | "a new sign-in" does not cover a sign-in re-linked to another man | **His to decide — and already open with him.** D2952 names only a newly made sign-in; D2251 ("told whenever … made an admin") would cover the man who receives an admin's sign-in. The row for "a re-link owes neither man a line" stands as "READING, OPEN (30 Nov 26, asked)". No screen re-links (D2266), so nothing rides on it today. |
| (b) | "already on the roster" leaves a brand-new man added as an admin untold | **Supported by his words** (D2952 says "already on the roster"; D2251 speaks of a status that *changes*, and a new man's has none before). Whether a new man should read a line at his first sign-in is his to decide; the pins say so honestly. |
| (c) | the line reads "Made an admin of 149 · Kestrel", D2952 quotes "Made an admin · <who>" | **Supported.** D2952: "as a Role change tells him"; D2319 gives the Role change's ruled words, "Made an admin of 142 … · Saber". The built line is that line, part for part (the build's test compares the parts). |
| (d) | a line he has READ is not answered when the sign-in is undone | **His to decide; low stakes.** D1693 / D2437 answer a read line taken back, but after this Undo he has no sign-in to read a bell on, and "Made a member" would be untrue. The one thing left unsaid: given a member's sign-in later, his bell never says the admin sign-in was taken back. |
| (e) | "every save is refused" means a person's saves, never the app's own first write | **Supported by his purpose** — D1666's own readings: "the app opens as usual", the switch is to see the band, Retry and the pass. Read to the letter, "every save" is narrowed; the narrowing is what makes the switch usable on a browser that never opened the app. See the unlisted readings, 9 and 10. |
| (f) | each squadron keeps a saved starting slot, written when it is made | **Supported.** N2 b on the round-6 page: "A new squadron 151 arrives already a colour none of the others has … no two alike"; D2731 Q3c: "the same on every screen". A colour worked from the number cannot keep either. It is new saved data on the squadron's row; the table list and the schema are updated in the same change (D473). A technical call, not one to put to him. |
| (g) | an OFF Show button keeps today's grey | **His to decide.** No drawing shows an off button; D2638 says the number wears "the same colour as that squadron's Show button", which an off button now breaks in one case (unlisted reading 6). Shown in the look, as the step-0 read planned. |
| (h) | with one squadron shown under Show: no number, no column, no home number anywhere | **Three parts.** No number first on the line and no column: **supported** (D2624, the page). No home number: **contradicted by D2654 E6** — finding B2. No mark on a line of another squadron that still reaches him: **contradicted by "as today" and D2202** — finding B1. |
| (i) | a subject man's home is read on the line's own day | **His to decide.** No word of his fixes the day. It keeps an old line true after he moves (good). Its one odd result is the move's own line: "Hunter **150** · Plan of 149 ended: he moved to 150" — the home number says where he went, twice, and no longer where he was from, which is what E6 asked the number to say. Recommended when put to him: on a move's line, the squadron he left (the day before). |

## Readings nobody listed — what the code makes his words cover

1. **D2952 "as an admin"** — only where the new sign-in truly counts as an admin of his own squadron that day
   (`accessIn(…).admin`). A row stored with the admin role that does not count (a moved man's, written by hand with no
   record of where it was given) owes nothing.
2. **D2952 "a man already on the roster"** — his person as SAVED before the command, not deleted, not a placeholder;
   an **archived** man counts (no door gives him a sign-in, but a hand-made command owes him the line).
3. **D2952** — a new admin sign-in written **suspended** still tells "Made an admin of 149" and never "Suspended".
4. **D2952 / D2251** — the master mark on a new sign-in is not told (finding A1).
5. **D2624 "every line of a squadron"** — only his own ACCOUNT's lines keep the place empty. His other personal lines —
   his own leave approved, his own posting, an input he is named in — wear the squadron's number; and a line stored
   with no squadron reads as his home's today.
6. **D2638 "the same colour as that squadron's Show button"** — not always: with two squadrons on and a third off, a
   line about him from the third wears that squadron's colour while its button is grey; and a home number can be of a
   squadron that has no button on his row at all (Kestrel holding Plan of 142 reads "149 · Mako **150**": blue, and
   Display will never list 150 for him, so he can never change it).
7. **D2652 N1 a "a man's home number"** — today only on a Plan line (`sqplan`). A posting's line about a man of another
   squadron carries none.
8. **D2730 Q1 "home squadron first"** — his home today; the Show row re-orders at his move's midnight.
9. **D1666** — besides the boot's own writes, an unfinished group left by an EARLIER visit to this browser also lands
   before the refusing starts (the saver's first, failed group is flushed with the rest). Harmless — it is that
   person's real change — but it is a person's save landing under the switch.
10. **D1666** — whatever the app writes by itself AFTER it has started is still refused: the midnight pass, a move
    told on its day, the Tracker's first-mount bookkeeping, a newly made squadron's first Leave War world. Any of them
    raises the band with nobody having changed anything, and then holds the next sign-in on that page for good ("The
    last change has not saved yet…"). On the demo I could not make one happen (see the negatives); not proved.
11. **The slot** — the gate lets a hand-made new squadron take any slot nobody reads (not only the lowest), and lets a
    squadron's row be written with no slot at all (it then reads the lowest free one, moving nobody).
12. **"no two alike"** — holds for the STARTING colours only, as hex values; once Display exists, a new squadron's
    start can equal a colour an admin picked for another (BL2's to think about).

## Explicit negatives — what I checked and found nothing

- **Every door that makes or changes a sign-in.** Writers of a sign-in row: `addAccount`, `approveRequest` (told);
  `addPersonAndAccount`, `approveRequestNew` (a new man — reading b); `updateAccount`, `saveAccess`, `setMaster`,
  suspend / enable for a posting, an archive, a Restore, `dropAccountOfPid`, the boot's first admin. None of the
  others makes a new sign-in for an existing man. The screens call exactly these (`ui/UsersPanel.tsx` lines 317, 1228,
  1998). The other doors that call `tellAccess` (units' save, the posting pass, archive, restore, post out, delete)
  never leave an account the snapshot did not hold, so the new branch does not fire there.
- **The first account write of a store** (the demo's sign-ins still the seeded list in memory): Kestrel gives Merlin an
  admin sign-in — saved, one line, Merlin alone; given, undone, given again — one line each time
  (`zz-proofs/signin-first-write.test.ts`, passes). The writer's "before" (the seeded list) and the gate's are the same.
- **Undo and Redo of the telling doors:** the builder's tests cover unread, read, and Approve; I re-read
  `acctFollowUps` — with the sign-in gone no answer is written and none is owed (reading d). Nothing found.
- **The gate's two directions:** owed and missing — refused for `account.add`, `access.approve`, suspended, and (my
  A1, A2) not for the mark and wrongly for a member's right; present and not owed — a line beside a member's new
  sign-in, a line signed by another or by no one: refused (the builder's tests, re-run green). The Plan-line gate
  (`planLineViolation`) reads the same "before" and is unaffected: the member's reading adds no `member` part.
- **A squadron's starting slot:** two on one slot, a slot changed by hand, two swapped, an invalid slot (the builder's
  tests, re-run green); and mine (`zz-proofs/slots-negatives.test.ts`, passes): "+ New squadron" → Undo → Redo keeps
  slot 4 and its colour and moves nobody; a SEEDED squadron (no stored row) written by hand onto another slot, or the
  two seeds swapped — refused; a seeded row written with no slot still reads 1. Squadron made by a seed: the seeds
  carry 1 and 2, a shared store's first boot writes 1. Another device: nothing syncs yet. Older saved squadrons with no
  slot: stored data only (D56) — not reported. One note for the database step, **not proved and not reachable on one
  browser**: A makes 151 (slot 4), undoes it, B makes 152 (takes slot 4), A's Redo is refused for good — the comment
  says so on purpose; the Undo list clears at sign-out, so two masters cannot interleave today.
- **Every place a bell line is drawn or counted:** one renderer (`ui/topbits.tsx BellList`, mounted once in
  `Shell.tsx`); `noticesFor`, the unread count, "↓ N more" (`.bl-line` still the counted element), Mark all read and
  the tap are untouched code; the worked-out lines (bidding ended, "off the manpower", SANS unfiled) all carry their
  squadron. The guard's note still finds a line by its unchanged test id.
- **The Show row for a man whose home is not the lowest number:** `squadronOrder` — home first, then by number
  (Kestrel "149 · 142", Mako "150 · 142 · 149": the builder's tests, re-run green).
- **The test switch OFF:** `armSaveFail(postman)` sets the same flag it always set and sends nothing early; the flag
  is read only by the refusing store, which exists only with the switch. `?nostore` and `?fresh=1` still win before it.
  Nothing changed.
- **The test switch ON, the whole app** (`zz-proofs/savefail-app.test.tsx`, passes): the real boot on an empty
  browser store, the WHOLE app mounted (not the sign-in card alone), Saber signs in, then every page opened and nothing
  changed — the saver reads "saved" throughout: nothing of the app's own is refused on the demo. The arming waits for
  the saver's flush either way (landed or truly failed). Retry and the held second sign-in after a refused change:
  as the builder pinned them.
- **The job's own tests and their neighbours**, run file by file, all green here: the nine new or changed files of the
  two jobs, and ten older files that read a squadron's row or the bell (`units.test.ts`, `lastadmin.test.ts`,
  `msq-s2-u2fix-home`, `piece-b-tables`, `reshape-piece-c-doors`, `msq-guard-doors-undo`, `msq-squadrons-panel`,
  `storage/boot.test.ts`, `msq-s2-asis`, `msq-bell-show`).

**Not checked:** anything in a real browser (the column's width, the colours on screen, the off button's look, the
phone) — no browser was allowed; the full suite — not allowed; the access pass under the switch ("Not sent yet") —
unchanged code, not run; `ui/msq-traffic-viewonly.test.tsx` beyond seeing it pass; the Tracker's first-mount writes
under the switch in a real browser (in jsdom its page reported "saved").

## Tidiness — of the changed lines only (filed, not fixed)

- **Written twice.** `acctlines.ts tellAccess`: the "person as saved" lookup is typed twice (the `manWas` arrow at
  `:254` and the inline arrow inside `tellSquadrons`' audience at `:244`), and `WAS_ROWS.get(was)` is fetched in both
  places. `ui/topbits.tsx`: which squadrons are switched on is worked out three times a draw (`bellMarks`' `shown`,
  `BellShowRow`'s `bellShows` per button, and `bellsqn.ts bellShown` for any caller without the list).
- **A misleading name.** `lineOtherSqn`'s last argument is `row` (the Show row) where its twins take `shown` (those
  switched on) — the mix-up is finding B1's cause. `lineSqnMark` is kept "for a reader that needs no squadron id" and
  has no caller left in the app.
- **Comments untrue.** `acctlines.ts newSignInWas`: "the two cannot disagree about what a new sign-in owes" (A2), and
  "read against the same sign-in as a member's" (A1 — the mark is kept). `ui/msq-s3-bell.test.tsx`: the pin "…a line
  about himself from the other squadron included (D2624)" credits D2624 with something it does not say (B1).
  `belltap.ts`, over `lineSqn`: "One switched on: no number of either kind" states as his rule what E6 contradicts (B2).
- **A test that can never fail.** `perms.ts:3149` and `:3380`: `id.startsWith(UNIT_PFX) && !id.startsWith(UNITPLACE_PFX)`
  — "unitplace:" never starts with "unit:", so the second half is always true (copied from an older line).
- **An unused argument on purpose:** `sqncolour.ts colourOf(pid, …)` voids `pid` until BL2 — said in its comment; fine.
