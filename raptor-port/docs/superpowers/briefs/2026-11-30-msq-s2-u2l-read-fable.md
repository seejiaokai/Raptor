# Blind code read — U2L (D2808's four bell lines) — reader: fable

Three findings survive, each with a failing test that I ran one file at a time in my copy. No finding touches the security docs (D2956): all three are roads by the app's own controls.

Proof files left in place, in `D:/rr/s2-222u2l-fable/raptor-port/src/state/`:
- `zz-fable-4.test.ts` — finding 1 (2 fail, 4 pass)
- `zz-fable-1.test.ts` — finding 2 (2 fail, 1 control passes)
- `zz-fable-3.test.ts` — finding 3 (1 fails)
- `zz-fable-5.test.ts` — negatives (5 pass)

Three things to know about my working:
- I once redirected one test's output to a file in the system temp folder (outside my folder) and deleted it straight away.
- To read finding 1's refusal message I added one probe line to `leavewar/sync.ts` in my copy, ran once, and restored the file from a backup taken just before. The copy's source is as delivered.
- An exploration file, `zz-fable-2.test.ts`, was deleted after use; its results are in the negatives.

---

## Finding 1 (high) — an honest Post out is refused: a posting that already ran as SANS, changed to Overseas Sqn or Delete on the same date

**The failure.** Saber (master admin, home 142). Hunter is 142's admin and holds Plan of 149.
1. Saber posts Hunter out from today with outcome SANS. It runs; Hunter's Plan of 149 stays (a SANS posting ends nothing).
2. Saber opens the Post out sheet again and changes the outcome to Overseas Sqn (or Delete), same date, and saves.

- **What happens:** the whole Post out is refused. `postOut` returns false and the sheet says "That posting date was not taken." (`leavewar/ui/Matrix.tsx:89`). Hunter is not archived or deleted, and 149 is told nothing.
- **The gate's message (read with the probe):** `member-writes-own: a squadron's Plan line no change of its Plan owes (notices/…)`.
- **What should happen (D2808):** the posting runs at once, and Kestrel and Mako get "Plan of 149 ended: posted out overseas · Saber" (or "… deleted · Saber").
- **It is the Plan line that refuses it:** the same two presses for a man with no Plan of another squadron save (two controls in the file pass). It is permanent: every retry is refused while he holds the Plan.
- **Also hit:** a SANS posting that ran on its date days ago, then changed to Overseas Sqn or Delete with the same date.
- **Not hit:** a posting with no outcome changed to Overseas Sqn (the file's last case passes — its record carried no done mark).

**Cause.**
- `state/perms.ts:1400–1409`, `postingRanIn`: a posting "ran in this command" only if its done mark changed — line 1406, `… && f.poDone === isoAddDay(f.to) && b?.poDone !== f.poDone`.
- When a posting that already ran is saved with another outcome on the same date, the store clears the done mark (`leavewar/state/store.ts:2107–2113`) and the pass, run inside the same Post out command, sets it again to the same date. The command's net change has the same `poDone` before and after, so `postingRanIn` answers "nothing ran".
- `planLineViolation` then ties the two endings to `ranHere` (`perms.ts:4829–4830`), owes no line, and refuses the line the writer honestly wrote (`acctlines.ts` `tellAccess`, from the pass at `sync.ts:3382`).
- The pass's own rule is unaffected: `postingPassViolation` refuses a changed outcome or date before it ever asks `postingRanIn`.

**Fix, step by step.**
1. In `perms.ts` `postingRanIn`, count the posting as run when its done mark stands on a posting whose outcome or date this command changed. Replace `b?.poDone !== f.poDone` on line 1406 with `(b?.poDone !== f.poDone || !b || b.to !== f.to || passOutcomeOf(b) !== passOutcomeOf(f))`.
2. If the host prefers not to widen the shared helper, give it a flag (say `rerun`) passed only from `planLineViolation`'s `ran` loop at `perms.ts:4795`; the pass's rule keeps the strict form.
3. The line stays tied to a real ending either way: `planEndHow` still needs the man newly archived by his posting, or newly deleted, in this command's own rows.
4. Add the two failing cases below to `msq-s2-u2l-lines.test.ts`, section 2 / 5.
5. Add a gate case: a `lw.postout` that changes only the outcome, with no archive, still owes no "overseas" line.

**The failing test — `src/state/zz-fable-4.test.ts`. Ran: 2 failed, 4 passed.** Printed: `AssertionError: the change to Overseas Sqn is not refused: expected false to be true` and `AssertionError: the change to Delete is not refused: expected false to be true`.

```ts
// @vitest-environment jsdom
/* FABLE 4 — an honest Post out refused: a posting that has already RUN with an outcome that keeps the man's Plan (SANS,
   or no outcome), then changed on the Post out sheet to Overseas Sqn (or Delete) on the same date. The posting runs again
   at once inside the Post out command; its record's done mark (`poDone`) is the same before and after the command, so
   the gate's "which posting ran here" (perms.ts postingRanIn) says none ran, owes no "posted out overseas" / "deleted"
   line, and refuses the line the writer wrote — the whole Post out is refused. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, ACCT, on } from '../test-support/msq-world'
import { NOTICES, noticeWords, type Notice } from './notices'
import { saveAccess, accountsLoad, levelIn } from './accounts'
import { unitsLoad, todayIso } from './units'
import { PEOPLE } from '../engine/people'
import { postOut } from '../leavewar/sync'

withThird()
beforeEach(() => {
  on(15, 8)
  signInAs('kestrel')
  const bad = saveAccess(ACCT.mako, { grants: { u149: 'plan' } })
  if (bad) throw new Error(`set-up: ${bad}`)
  signOut()
  NOTICES.length = 0
  on(15, 9)
})
const cs = (pid: string): string => String((PEOPLE as any)[pid]?.cs ?? pid)
const reload = () => { unitsLoad(); accountsLoad() }
const isSq = (n: Notice): boolean => ((n.what || [])[0] as any)?.k === 'sqplan'
const sq = (): string[] => NOTICES.filter(isSq).map(n => {
  const w = noticeWords(n)
  return `${cs(n.to)} ← ${w.name} · ${w.what}${w.who ? ` · ${w.who}` : ''}`
}).sort()

describe('fable 4 — a posting that ran SANS, changed to Overseas Sqn / Delete on the same date', () => {
  it('(control) Overseas at once with no earlier posting: saved, the lines signed', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'overseas')).toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: posted out overseas · Saber', 'Mako ← Hunter · Plan of 149 ended: posted out overseas · Saber'])
  })
  it('(control) the same two presses for a man who holds NO Plan of another squadron (Hunter, his Plan of 149 ended first): SANS, then Overseas Sqn — saved', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
    NOTICES.length = 0
    expect(postOut(PID.hunter, todayIso(), 'sans')).toBe(true)
    on(15, 9, 30)
    expect(postOut(PID.hunter, todayIso(), 'overseas'), 'with no Plan to end, the change to Overseas Sqn saves').toBe(true)
    expect((PEOPLE as any)[PID.hunter].archived).toBe(true)
    expect(sq()).toEqual([])
  })
  it('(control) …and changed to Delete, with no Plan to end — saved', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
    NOTICES.length = 0
    expect(postOut(PID.hunter, todayIso(), 'sans')).toBe(true)
    on(15, 9, 30)
    expect(postOut(PID.hunter, todayIso(), 'delete')).toBe(true)
    expect((PEOPLE as any)[PID.hunter].deleted).toBe(true)
  })
  it('SANS today (it runs; his Plan stays), then the sheet changed to Overseas Sqn: saved, he is archived, 149 told "… posted out overseas · Saber"', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'sans'), 'the SANS posting saved').toBe(true)
    reload()
    expect((PEOPLE as any)[PID.hunter].san, 'the premise: the SANS posting ran').toBeTruthy()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'the premise: his Plan of 149 stays').toBe('admin')
    expect(sq(), 'a SANS posting: no line').toEqual([])
    on(15, 9, 30)
    expect(postOut(PID.hunter, todayIso(), 'overseas'), 'the change to Overseas Sqn is not refused').toBe(true)
    reload()
    expect((PEOPLE as any)[PID.hunter].archived, 'the posting ran').toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: posted out overseas · Saber', 'Mako ← Hunter · Plan of 149 ended: posted out overseas · Saber'])
  })
  it('…and changed to Delete: saved, he is deleted, 149 told "… deleted · Saber"', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'sans')).toBe(true)
    on(15, 9, 30)
    expect(postOut(PID.hunter, todayIso(), 'delete'), 'the change to Delete is not refused').toBe(true)
    expect((PEOPLE as any)[PID.hunter].deleted, 'the posting ran').toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: deleted · Saber', 'Mako ← Hunter · Plan of 149 ended: deleted · Saber'])
  })
  it('a posting with no outcome whose date has come, then changed to Overseas Sqn: saved, 149 told', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'none')).toBe(true)
    on(15, 9, 30)
    expect(postOut(PID.hunter, todayIso(), 'overseas'), 'the change to Overseas Sqn is not refused').toBe(true)
    expect((PEOPLE as any)[PID.hunter].archived, 'the posting ran').toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: posted out overseas · Saber', 'Mako ← Hunter · Plan of 149 ended: posted out overseas · Saber'])
  })
})
```

---

## Finding 2 (medium) — decision 2's answer jams the Undo when the reader has since left that squadron's audience

**The failure.** Saber makes Hunter a master admin. Kestrel and Mako (Plan holder of 149) each get "Plan of 149 ended: made a master admin · Saber".
1. Mako reads it.
2. Kestrel, on his own browser, ends Mako's Plan of 149 (an ordinary change, nothing to do with Hunter).
3. Saber presses Undo.

- **What happens:** the Undo is refused — "That couldn't be completed just now." — and stays refused on every retry. Because Undo steps back in order, every earlier step of Saber's is stuck behind it.
- **The same for one of U2's lines:** Saber ends Hunter's Plan, Mako reads, Kestrel ends Mako's Plan, Saber's Undo is refused. Before U2L this Undo worked, so it is a regression for U2's lines.
- **Control (passes):** the same presses with Mako not having read the line — the Undo works.
- **What should happen:** the Undo goes through. Mako is no longer a reader of 149's lines, so his line simply goes. The brief's own rule: never to someone who was not a reader before the command; D148 — an Undo is refused only where someone changed the very same thing.
- **Reach:** it needs two people on one shared store. That is the same world decision 2 itself assumes (a reader reads, then the presser undoes), and the world the database step brings. Kestrel's change arrives in the test as a remote envelope, the pattern of `msq-fix4-undo-plan-master.test.ts`.
- A Redo in the same position is not refused (explored; in the negatives).

**Cause.** The writer and the gate read different audiences.
- `state/acctlines.ts:307–340`, `planFollowUps`: answers every reader of a taken-back read line (`owed`, line 313; `out.push`, line 337), whoever he is now.
- `leavewar/sync.ts:2071` writes it (`noticePlanLine` skips only a man no longer here, and the presser).
- `state/perms.ts:4872–4875`: the gate accepts an answer only if `owed` holds that reader, and `owed` is filled only for the squadron's audience as it stood before the restore (`perms.ts:4838–4843`). Mako is not in it, so `!o` refuses the whole restore.

**Fix, step by step** (writer side — it keeps the gate's path narrow).
1. In `planFollowUps`, after `acctB` is built (about line 325), build the audience the gate will read:
   - `const found = [...acctB.values()].filter(Boolean) as Account[]`
   - `const aud = new Map<string, Set<string>>()`
2. In the loop, before `done.add(k)` (line 336): work out `adminLineAudience(u, today, rowsB, found, id => { const s = storedPerson(id); return s !== undefined ? s : (PEOPLE as any)[id] })` once per squadron, and `continue` when it does not hold `to`.
3. Here `rowsB` and `acctB` are the rows and accounts as the restore found them — the same world `planLineViolation` reads as `w.rowsB` / `w.acctB`.
4. Add the two failing cases to `msq-s2-u2l-lines.test.ts` section 7, with the reader getting no answer.
5. If instead he wants a reader who has left still answered, the change is in the gate: accept an answer to the taken-back line's own reader. That widens who a restore may write to — his call, not a technical one.

**The failing test — `src/state/zz-fable-1.test.ts`. Ran: 2 failed, 1 passed (the control).** Printed, for both: `{"ok":false,"reason":"That couldn’t be completed just now."}` and `AssertionError: Saber's Undo … is not refused: expected { ok: false, …(1) } to match object { ok: true }`.

```ts
// @vitest-environment jsdom
/* FABLE 1 — an honest Undo refused: the answer to a READ squadron line (decision 2, acctlines.ts planFollowUps) is
   written to a reader who has since left that squadron's audience, and the gate (perms.ts planLineViolation, which owes
   lines only to the audience as it stood before the restore) refuses the whole Undo.
   Kestrel's change arrives as another browser's would (a remote envelope — the pattern of msq-fix4-undo-plan-master). */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, ACCT, on, mem } from '../test-support/msq-world'
import { NOTICESEEN_PFX, noticeSeenLoad } from './noticeseen'
import { NOTICES, noticeWords, type Notice } from './notices'
import { saveAccess, setMaster, accountsLoad, levelIn } from './accounts'
import { unitsLoad, unitRows, todayIso } from './units'
import { settingsStore } from './people-settings-commit'
import { commitAs } from '../command/commit'
import { store } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { globalUndo } from '../undo/timeline'

withThird()
beforeEach(() => {
  on(15, 8)
  signInAs('kestrel')
  const bad = saveAccess(ACCT.mako, { grants: { u149: 'plan' } })
  if (bad) throw new Error(`set-up: ${bad}`)
  signOut()
  NOTICES.length = 0
  on(15, 9)
})
const cs = (pid: string): string => String((PEOPLE as any)[pid]?.cs ?? pid)
const reload = () => { unitsLoad(); accountsLoad() }
const isSq = (n: Notice): boolean => ((n.what || [])[0] as any)?.k === 'sqplan'
const sq = (): string[] => NOTICES.filter(isSq).map(n => {
  const w = noticeWords(n)
  return `${cs(n.to)} ← ${w.name} · ${w.what}${w.who ? ` · ${w.who}` : ''}`
}).sort()
const hasReadAll = (pid: string): void => { mem[`sqn142_${NOTICESEEN_PFX}${pid}`] = JSON.stringify({ upto: Date.now(), ids: [] }); noticeSeenLoad() }
/* Kestrel, 149's own admin, ends Mako's Plan of 149 on his own browser: it arrives here from the shared store */
function kestrelEndsMakosPlanElsewhere(): void {
  unitsLoad()
  const g = unitRows().grants.find(x => x.account === ACCT.mako && x.unit === 'u149')
  expect(g, 'the premise: Mako holds Plan of 149').toBeTruthy()
  const KESTREL = { id: ACCT.kestrel, role: 'admin', personId: PID.kestrel, session: null } as any
  const r = commitAs({ type: 'grant.remove', scope: { module: 'settings' }, meta: null, apply: (txn: any) => { txn.enlist(settingsStore); store.set('grant:' + g!.id, null) } } as any, { actor: KESTREL, origin: 'remote' })
  expect((r as any).ok, JSON.stringify(r)).not.toBe(false)
  reload()
  expect(levelIn(ACCT.mako, 'u149', todayIso()), 'Mako\'s Plan of 149 ended').toBeNull()
}

describe('fable 1 — a reader who read the line, then lost his Plan of 149, must not make the Undo refused', () => {
  it('(control) Mako had NOT read: Kestrel ends Mako\'s Plan elsewhere; Saber\'s Undo of "made a master admin" works', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(sq().length, 'the premise: two lines').toBe(2)
    on(15, 10, 10)
    kestrelEndsMakosPlanElsewhere()
    on(15, 10, 30)
    expect(globalUndo()).toMatchObject({ ok: true })
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe('admin')
  })
  it('made a master admin: Mako read it; Kestrel then ends Mako\'s Plan of 149; Saber\'s Undo still works', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(sq().length, 'the premise: two lines').toBe(2)
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 10)
    kestrelEndsMakosPlanElsewhere()
    on(15, 10, 30)
    const r = globalUndo()
    console.log('FABLE1a', JSON.stringify(r))
    expect(r, 'Saber\'s Undo of "made a master admin" is not refused').toMatchObject({ ok: true })
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'Hunter\'s Plan of 149 back').toBe('admin')
  })
  it('one of U2\'s lines: Saber ends Hunter\'s Plan; Mako read it; Kestrel ends Mako\'s Plan; Saber\'s Undo still works', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
    expect(sq().length, 'the premise: two lines').toBe(2)
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 10)
    kestrelEndsMakosPlanElsewhere()
    on(15, 10, 30)
    const r = globalUndo()
    console.log('FABLE1b', JSON.stringify(r))
    expect(r, 'Saber\'s Undo is not refused').toMatchObject({ ok: true })
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'Hunter\'s Plan of 149 back').toBe('admin')
  })
})
```

---

## Finding 3 (low; the words people read) — after Undo then Redo, the reader's bell ends on a sentence that is no longer true

**The failure.** Saber makes Hunter a master admin; Kestrel reads "Plan of 149 ended: made a master admin · Saber". Saber presses Undo; Kestrel is answered "Given Plan of 149 · Saber". Before Kestrel looks, Saber presses Redo.

- **What happens:** the original line comes back, already read and older. The unread answer "Given Plan of 149 · Saber" stays as the newest line on Kestrel's bell, though Hunter is a master admin again and holds no Plan of 149.
- **What should happen:** an answer its reader has not read simply goes when what it told is taken back (decision 2: "an unread one simply goes"; D2437, D1693). A Redo "tells again" only where the answer had been read.
- His own account's lines are built the same way (`acctFollowUps`, as built until [BELL-WORDS-CLEAR]). I did not run that side. If the host counts this as known under that item, it should at least be named at his look.

**Cause.** `acctlines.ts:313–316`: on a Redo, `planFollowUps` only looks for answers that were read (to send a fresh copy). Nothing takes away an unread answer, and the restore's replay puts back only the step's own lines.

**Fix, step by step.**
1. In `planFollowUps` for `dir === 'redo'`, also return the answers to this step's lines that their reader has not read: `NOTICES` with `ref` equal to one of the step's line ids, same reader, not read.
2. In `sync.ts acctNoticesReversed`, remove them inside the same `commitInputs('lw.notice', …)`.
3. In `perms.ts planLineViolation` (the `if (!n)` branch near line 4853), let a vouched restore remove a `sqplan` line that carries `ref`, where the line it names is put back by this restore's verified replay, to the same reader, man and squadron. Nothing else.
4. Add the test below to section 7.

**The failing test — `src/state/zz-fable-3.test.ts`. Ran: 1 failed.** Printed: `Expected: "Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber" / Received: "Kestrel ← Hunter · Given Plan of 149 · Saber"`; and on Kestrel's own bell list: `expected 'Given Plan of 149' to be 'Plan of 149 ended: made a master admin'`.

```ts
// @vitest-environment jsdom
/* FABLE 3 — after an Undo and a Redo, the Undo's answer the reader has NOT yet read is left on his bell as its newest,
   unread line: "Given Plan of 149 · Saber" — while the man's Plan of 149 is ended again (he is a master admin again).
   The last word on the reader's bell is false. Decision 2 / D2437, D1693: a line its reader has not read simply goes
   when what it told is taken back. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, ACCT, on, mem } from '../test-support/msq-world'
import { NOTICESEEN_PFX, noticeSeenLoad } from './noticeseen'
import { NOTICES, noticeWords, noticesFor, type Notice } from './notices'
import { saveAccess, setMaster, accountById, accountsLoad } from './accounts'
import { unitsLoad } from './units'
import { PEOPLE } from '../engine/people'
import { globalUndo, globalRedo } from '../undo/timeline'

withThird()
beforeEach(() => {
  on(15, 8)
  signInAs('kestrel')
  const bad = saveAccess(ACCT.mako, { grants: { u149: 'plan' } })
  if (bad) throw new Error(`set-up: ${bad}`)
  signOut()
  NOTICES.length = 0
  on(15, 9)
})
const cs = (pid: string): string => String((PEOPLE as any)[pid]?.cs ?? pid)
const reload = () => { unitsLoad(); accountsLoad() }
const isSq = (n: Notice): boolean => ((n.what || [])[0] as any)?.k === 'sqplan'
/* the squadron lines newest first, as the bell lists them */
const newestFirst = (to: string): string[] => NOTICES.filter(n => isSq(n) && String(n.to) === to).sort((a, b) => b.at - a.at).map(n => {
  const w = noticeWords(n)
  return `${cs(n.to)} ← ${w.name} · ${w.what}${w.who ? ` · ${w.who}` : ''}`
})
const hasReadAll = (pid: string): void => { mem[`sqn142_${NOTICESEEN_PFX}${pid}`] = JSON.stringify({ upto: Date.now(), ids: [] }); noticeSeenLoad() }

describe('fable 3 — an Undo\'s answer nobody has read does not outlive the Redo that makes it untrue', () => {
  it('made a master admin: Kestrel read the line; Saber\'s Undo answers him; Kestrel has not looked yet; Saber\'s Redo — Kestrel\'s bell must not end on "Given Plan of 149"', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    on(15, 10); hasReadAll(PID.kestrel)
    on(15, 10, 30)
    expect(globalUndo().ok).toBe(true)
    expect(newestFirst(PID.kestrel), 'the premise: the Undo answered him').toEqual(['Kestrel ← Hunter · Given Plan of 149 · Saber'])
    /* (Kestrel does not open his bell) */
    on(15, 10, 31)
    expect(globalRedo().ok).toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.master, 'the premise: Hunter is a master admin again — he holds no Plan of 149').toBe(true)
    /* what is true now: his Plan of 149 ended, he was made a master admin. The newest line on Kestrel's bell says so —
       not "Given Plan of 149" */
    expect.soft(newestFirst(PID.kestrel)[0]).toBe('Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber')
    expect.soft(newestFirst(PID.kestrel)).not.toContain('Kestrel ← Hunter · Given Plan of 149 · Saber')
    /* …and as Kestrel's own bell lists it once he signs in (notices.ts noticesFor — newest first) */
    signInAs('kestrel')
    const bell = noticesFor(PID.kestrel).filter(isSq).map(n => noticeWords(n).what)
    expect(bell[0], 'the first squadron line on Kestrel\'s bell').toBe('Plan of 149 ended: made a master admin')
  })
})
```

---

## The words people read (Fable seat, D2441)

Every sentence this change can show, against the plan's §4:
- **The four ruled lines** — "Plan of 149 ended: archived · Saber", "… posted out overseas" (unsigned, or "· Saber"), "… deleted" (the same), "… made a master admin · Saber". Each is written exactly as ruled, under the man's name, signed or unsigned as D2808 says. Seen in the file's own tests and in my runs. I reword none.
- **The Undo's answer, "Given Plan of 149 · Saber"** (existing ruled words, reused). After Saber undoes "made a master admin", Kestrel's read line disappears and this takes its place. It is true in effect, but it reads as if Saber gave Hunter Plan of 149 afresh, with nothing saying an earlier change was taken back. Not a fault under decision 2 ("existing ruled words only"). For his look with [BELL-WORDS-CLEAR], I would propose "Plan of 149 given back · Saber". No ruling gives those words, so it is a proposal only.
- **The Redo's second copy.** A reader who had read the answer then holds, newest first: "… made a master admin · Saber", "Given Plan of 149 · Saber", "… made a master admin · Saber". It reads as a true history. Acceptable; named so he is not surprised by the same sentence twice.
- **The misleading case is finding 3:** an unread "Given Plan of 149" left as the last word after a Redo.
- **Finding 1's refusal** shows "That posting date was not taken." for a save that has nothing wrong with its date. It goes away with the fix; no new words are needed.
- **One stale code comment**, not user-facing: `perms.ts` about lines 4727–4729 still says U2L's endings "owe no line today".

---

## Explicit negatives — pressed, nothing found

**Run and seen passing** (`zz-fable-5.test.ts` and the deleted exploration file):
- A due posting of another man, woken inside a hand Delete: the delete saves, signed "· Saber"; the posting runs straight after, unsigned, once.
- The same woken inside another man's Post out today: the presser's own posting signed, the other unsigned, once each.
- The same woken inside a Restore: the restore is not refused; the posting runs unsigned.
- The same woken inside an Undo of "made a master admin" the next day: the Undo is not refused; the posting runs unsigned.
- Two postings on one date in one pass (one Delete, one Overseas Sqn): each unsigned, one per reader, neither man told about the other.
- A Delete run at once for a man with Plan of 149 and 150: one line per squadron audience, signed.
- Made a master admin through Admin → Users' one Save: the squadron's lines right; his own three lines unchanged.
- Another squadron's man (Osprey of 149, Plan of 150):
  - archived by Saber with 142 loaded;
  - archived by Kestrel;
  - deleted by hand by each;
  - a Delete posting on 149's stored war on its date, unsigned.
  All right readers, right signer, once.
- Undo after midnight of made-master with the line read: the answer is written, not refused.
- Redo with a reader who has left the audience: not refused; his line is not put back and no fresh copy is sent.

**Read only, not run:**
- Every posting door goes through `postOut` (the bid sheet, the Post out sheet, the drag-selection), so `POSTOUT_SAVING` names the saved man on each.
- "Undo post out" and Restore save no posting, so a pass they wake waits and runs unsigned.
- I found no road to post out a man whose war is not loaded: `postOut` reads the loaded war and refuses another squadron's man. So decision 4's "war not loaded" case has no door.
- A pass under the app's own command still waits whole.
- A joined command that is refused drops its set-aside posting with it; the next wake or command runs it once.
- The mover's order (D2908) is unchanged: the move pass defers itself ahead of the posting in the same reducer.
- Never to the man or the presser, and one line a reader a command: the writer's skips, its once-a-command key, and the gate's owed map agree on all four endings.
- The readers are those of before the command on every door: the hand delete takes its snapshot before it changes anything.
- A hand delete of a man already archived, a View ended by an archive, a hand suspend, a SANS posting, a Restore: no line (the file's pins; the code agrees).
- A hand Archive on the day his own Overseas Sqn posting is due: one line ("archived · Saber"); the late pass finds no Plan and adds none.
- The gate's answer path: a line carrying `ref` passes only in a vouched restore, naming a line that same restore's verified replay takes or puts back, same reader, man and squadron, in the words the restore owes, one each. I found no app control that reaches it otherwise. Hand-made commands are out under D2955.
- The posting pass's new skip lets only account lines and squadron Plan lines through to their own rules; every other notice stays the pass rule's.

**Not pressed, beyond the file's own tests:** the tap test (`ui/msq-s2-u2l-tap.test.tsx`), the documents (data-model §11 against `person.delete`'s new notice right), and the master admin's bell switch (D2198).

---

## Summary

1. **High** — a posting that already ran as SANS, changed to Overseas Sqn or Delete on the same date, is refused whole whenever the man holds Plan of another squadron (the gate's "which posting ran here" reads only a changed done mark).
2. **Medium** — an Undo is refused for good when a reader who had read the squadron line has since left that squadron's audience (the writer answers him, the gate owes him nothing); this also breaks the Undo of U2's own lines.
3. **Low (words)** — after Undo then Redo, an unread "Given Plan of 149" stays as the newest line on the reader's bell though the Plan is ended again.
