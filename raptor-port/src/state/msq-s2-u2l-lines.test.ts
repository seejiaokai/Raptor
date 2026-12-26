// @vitest-environment jsdom
/* ADMIN → USERS ACROSS SQUADRONS — STEP U2L: D2808'S FOUR BELL LINES (the brief
   docs/superpowers/briefs/2026-11-28-msq-s2-d2826-u2l-brief.md, BRIEF 2 §6, with the orchestrator's decisions 1–7 at its
   head; card 15, drawn q15-*-ended*, q15-*-master*).
   His ruling D2808: when a man's Plan of 149 ends without anyone at 149 pressing anything — he is archived, his overseas
   posting runs, he is deleted, or he is made a master admin — 149's admins get one bell line each: "Plan of 149 ended:
   archived · Hunter", "… posted out overseas", "… deleted · Hunter", "… made a master admin · Saber". A line carries no
   name where the app did it by itself on a posting's date; one run at once by "Post out" carries that person's name.
   Each stands under the man's name.
   The orchestrator's decisions (each the agent's reading, READING D2808): 1 — "Undo post out" leaves the overseas line (his Plan stays
   ended, D2311); 2 — a READ squadron line an Undo takes back is answered as his own account's lines are (the opposite
   line, acctlines.ts acctFollowUps' shape), an unread one simply goes; 4, 7 — a Post out made today signs with the
   presser's name, a pass raised inside any other command waits and runs as the app's own, unsigned; 5 — Saber gets both
   the posting's line and the squadron's line about one overseas run; 6 — every line carries today.
   The cast (three squadrons — withThird, his D2630): Hunter — 142's admin, Plan of 149, View of 150; Kestrel — 149's own
   admin; Saber — master admin, home 142; Mako — 150's own admin, given Plan of 149 by Kestrel in this file's set-up, so
   149 has a second reader; Ranger — 142's member, View of 149 and 150; Osprey — 149's member, never a reader. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, ACCT, SIGN, third, on, pastMidnight, mem, type Who } from '../test-support/msq-world'
import { NOTICESEEN_PFX, noticeSeenLoad } from './noticeseen'
import { NOTICES, noticeWords, type Notice } from './notices'
import { saveAccess, updateAccount, setMaster, accountsLoad, levelIn, accountById, signIn, sessionFor } from './accounts'
import { setSession, setMe, SESSION } from './auth'
import { unitsLoad, unitRows, todayIso } from './units'
import { commitSettingsIntent } from './people-settings-commit'
import { commitProjection } from '../command'
import { invariants } from '../command/harness'
import { HOOKS, store } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { globalUndo, globalRedo } from '../undo/timeline'
import { archivePerson, postOut, undoPostOut, restoreArchivedPerson } from '../leavewar/sync'
import { setPostOut } from '../leavewar/state/store'
import { deletePerson } from './person-delete'
import { acctFollowUps, planFollowUps, linesMoved } from './acctlines'

withThird()
beforeEach(() => {
  /* (Mako, 150's own admin, given Plan of 149 by Kestrel — a second reader of 149's lines; the bell then emptied, so each
     test reads only its own lines) */
  on(15, 8)
  signInAs('kestrel')
  const bad = saveAccess(ACCT.mako, { grants: { u149: 'plan' } })
  if (bad) throw new Error(`set-up: Kestrel could not give Mako Plan of 149 — ${bad}`)
  signOut()
  NOTICES.length = 0
  on(15, 9)
})

const cs = (pid: string): string => String((PEOPLE as any)[pid]?.cs ?? pid)
const reload = () => { unitsLoad(); accountsLoad() }
const isSq = (n: Notice): boolean => ((n.what || [])[0] as any)?.k === 'sqplan'
/* every squadron Plan line stored, as "<reader> ← <the man> · <what> · <who>", sorted */
const sq = (): string[] => NOTICES.filter(isSq).map(n => {
  const w = noticeWords(n)
  return `${cs(n.to)} ← ${w.name} · ${w.what}${w.who ? ` · ${w.who}` : ''}`
}).sort()
/* his own account's lines, as "<what>" and as stored */
const own = (pid: string): string[] => NOTICES.filter(n => String(n.to) === pid && !isSq(n) && ((n.what || [])[0] as any)?.k === 'acct').map(n => noticeWords(n).what)
const ownLine = (pid: string, what: string): Notice | undefined => NOTICES.find(n => String(n.to) === pid && !isSq(n) && noticeWords(n).what === what)
/* a reader who has read everything on his bell (his own read record, as his tap writes it — seeded as msq-acct-lines does) */
const hasReadAll = (pid: string): void => { mem[`sqn142_${NOTICESEEN_PFX}${pid}`] = JSON.stringify({ upto: Date.now(), ids: [] }); noticeSeenLoad() }
const D16 = '2026-07-16'

describe('1 — archived: Saber archives Hunter (person.archive)', () => {
  it('Kestrel and Mako each told "Plan of 149 ended: archived · Saber"; Saber (the presser) and Hunter none; his own line unchanged and unsigned', () => {
    signInAs('saber')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'the premise: his Plan ended').toBeNull()
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: archived · Saber', 'Mako ← Hunter · Plan of 149 ended: archived · Saber'])
    expect(NOTICES.filter(isSq).every(n => n.u === 'u149' && n.iid === '' && n.by === PID.saber && n.day === todayIso())).toBe(true)
    /* his own account's line — as U2 left it, the app's words with no one's name (D2319) */
    const mine = ownLine(PID.hunter, 'Plan of 149 ended: archived')
    expect(mine, 'his own line').toBeTruthy()
    expect(mine!.by).toBeNull()
  })
})

describe('2 — posted out overseas, run at once by Post out', () => {
  it('Saber posts Hunter out from today: "… posted out overseas · Saber" to Kestrel and Mako, once each (the inner pass and the outer door tell once)', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'overseas')).toBe(true)
    reload()
    expect((PEOPLE as any)[PID.hunter].archived, 'the premise: the posting ran').toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: posted out overseas · Saber', 'Mako ← Hunter · Plan of 149 ended: posted out overseas · Saber'])
  })
  it('decision 5: Saber, a reader of 149\'s lines as a master admin, gets both lines about one run when another presses — the posting\'s and the squadron\'s', () => {
    /* (Kestrel's Plan holder posted out by Hunter's own squadron's other admin: Ranger made 142's admin first) */
    signInAs('saber')
    expect(updateAccount(ACCT.ranger, { role: 'admin' })).toBeNull()
    signInAs('ranger')
    on(15, 9, 10)
    NOTICES.length = 0
    expect(postOut(PID.hunter, todayIso(), 'overseas')).toBe(true)
    const saber = NOTICES.filter(n => String(n.to) === PID.saber).map(n => noticeWords(n).what).sort()
    expect(saber).toEqual(['Plan of 149 ended: posted out overseas', 'Posted out · archived, account suspended'])
  })
})

describe('3 — posted out overseas by the app on its date', () => {
  it('Saber posts Hunter out for 16 Jul; past midnight with Saber signed in: unsigned "… posted out overseas" to Kestrel, Mako AND Saber, once each; a second wake writes nothing', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, D16, 'overseas')).toBe(true)
    expect(sq(), 'nothing before its date').toEqual([])
    expect(pastMidnight()).toBe(D16)
    expect(sq()).toEqual([
      'Kestrel ← Hunter · Plan of 149 ended: posted out overseas',
      'Mako ← Hunter · Plan of 149 ended: posted out overseas',
      'Saber ← Hunter · Plan of 149 ended: posted out overseas',
    ])
    expect(NOTICES.filter(isSq).every(n => n.by == null && n.day === D16)).toBe(true)
    window.dispatchEvent(new Event('focus'))
    expect(NOTICES.filter(isSq).length).toBe(3)
  })
  it('…the same through another squadron\'s war (runForeignPosting): a 149 man with Plan of 150, posted from 149\'s stored war, run with Saber signed in on 142', () => {
    signInAs('kestrel')
    expect(updateAccount(ACCT.osprey, { role: 'admin' }), 'setup: Osprey made 149\'s admin').toBeNull()
    signInAs('mako')
    expect(saveAccess(ACCT.osprey, { grants: { [third.u150]: 'plan' } }), 'setup: Mako gives Osprey Plan of 150').toBeNull()
    signInAs('kestrel')
    expect(postOut(PID.osprey, D16, 'overseas'), 'setup: Kestrel posts Osprey out for 16 Jul, on 149\'s war').toBe(true)
    signInAs('saber')
    NOTICES.length = 0
    expect(pastMidnight()).toBe(D16)
    expect((PEOPLE as any)[PID.osprey].archived, 'the premise: the posting ran on 149\'s stored war').toBe(true)
    expect(sq()).toEqual(['Mako ← Osprey · Plan of 150 ended: posted out overseas', 'Saber ← Osprey · Plan of 150 ended: posted out overseas'])
    expect(NOTICES.filter(isSq).every(n => n.by == null && n.u === third.u150)).toBe(true)
  })
  it('…and Kestrel, posting Osprey out from today on 149\'s war (his own, loaded at his sign-in): signed "· Kestrel"', () => {
    signInAs('kestrel')
    expect(updateAccount(ACCT.osprey, { role: 'admin' })).toBeNull()
    signInAs('mako')
    expect(saveAccess(ACCT.osprey, { grants: { [third.u150]: 'plan' } })).toBeNull()
    signInAs('kestrel')
    NOTICES.length = 0
    on(15, 9, 10)
    expect(postOut(PID.osprey, todayIso(), 'overseas')).toBe(true)
    expect(sq()).toEqual(['Mako ← Osprey · Plan of 150 ended: posted out overseas · Kestrel', 'Saber ← Osprey · Plan of 150 ended: posted out overseas · Kestrel'])
  })
})

describe('4, 5 — deleted', () => {
  it('by hand: Saber deletes Hunter from his row — "… deleted · Saber" to Kestrel and Mako', () => {
    signInAs('saber')
    expect(deletePerson(PID.hunter)).toBeNull()
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: deleted · Saber', 'Mako ← Hunter · Plan of 149 ended: deleted · Saber'])
    expect(NOTICES.filter(isSq).every(n => n.u === 'u149' && n.by === PID.saber && n.day === todayIso())).toBe(true)
  })
  it('a Delete posting on its date: unsigned "… deleted" to Kestrel, Mako and Saber', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, D16, 'delete')).toBe(true)
    expect(pastMidnight()).toBe(D16)
    expect((PEOPLE as any)[PID.hunter].deleted, 'the premise: the posting ran').toBe(true)
    expect(sq()).toEqual([
      'Kestrel ← Hunter · Plan of 149 ended: deleted',
      'Mako ← Hunter · Plan of 149 ended: deleted',
      'Saber ← Hunter · Plan of 149 ended: deleted',
    ])
  })
  it('a Delete posting run at once: "… deleted · Saber" to Kestrel and Mako', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'delete')).toBe(true)
    expect((PEOPLE as any)[PID.hunter].deleted, 'the premise: the posting ran').toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: deleted · Saber', 'Mako ← Hunter · Plan of 149 ended: deleted · Saber'])
  })
})

describe('6 — made a master admin', () => {
  it('Saber\'s setMaster(Hunter): "… made a master admin · Saber" to Kestrel and Mako; his own line unchanged', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber', 'Mako ← Hunter · Plan of 149 ended: made a master admin · Saber'])
    expect(own(PID.hunter)).toContain('Plan of 149 ended: master admin covers every squadron')
  })
  it('…and through Admin → Users\' one Save (saveAccess, master)', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { master: true })).toBeNull()
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber', 'Mako ← Hunter · Plan of 149 ended: made a master admin · Saber'])
    expect(own(PID.hunter)).toContain('Plan of 149 ended: master admin covers every squadron')
  })
})

describe('7 — the Undo and Redo of made-master (decision 2: a read line answered, an unread one simply goes)', () => {
  it('nobody has read: Saber\'s Undo takes both lines away and his Plan comes back; Redo puts the same lines back to the same readers', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(sq().length, 'the premise: his two lines').toBe(2)
    const made = JSON.stringify(NOTICES.filter(isSq))
    on(15, 9, 30)
    expect(globalUndo().ok).toBe(true)
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'his Plan of 149 back').toBe('admin')
    expect(sq()).toEqual([])
    expect(globalRedo().ok).toBe(true)
    expect(JSON.stringify(NOTICES.filter(isSq)), 'the same lines put back').toBe(made)
  })
  it('Kestrel had read, Mako had not: the Undo tells Kestrel "Given Plan of 149 · Saber", Mako\'s simply goes; Kestrel reads it, the Redo: the lines back and a fresh one to Kestrel', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    on(15, 10); hasReadAll(PID.kestrel)
    on(15, 10, 30)
    expect(globalUndo().ok).toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Given Plan of 149 · Saber'])
    const answer = NOTICES.find(isSq)!
    expect((answer as any).ref, 'it names the line it answers').toBeTruthy()
    on(15, 11); hasReadAll(PID.kestrel)
    on(15, 11, 30)
    expect(globalRedo().ok).toBe(true)
    expect(sq()).toEqual([
      'Kestrel ← Hunter · Given Plan of 149 · Saber',
      'Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber',
      'Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber',
      'Mako ← Hunter · Plan of 149 ended: made a master admin · Saber',
    ])
  })
  it('one of U2\'s lines the same: Saber ends Hunter\'s Plan of 149; Kestrel had read — the Undo tells him "Given Plan of 149 · Saber", Mako\'s simply goes; the Redo: back, and fresh to Kestrel', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended · Saber', 'Mako ← Hunter · Plan of 149 ended · Saber'])
    on(15, 10); hasReadAll(PID.kestrel)
    on(15, 10, 30)
    expect(globalUndo().ok).toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Given Plan of 149 · Saber'])
    on(15, 11); hasReadAll(PID.kestrel)
    on(15, 11, 30)
    expect(globalRedo().ok).toBe(true)
    expect(sq()).toEqual([
      'Kestrel ← Hunter · Given Plan of 149 · Saber',
      'Kestrel ← Hunter · Plan of 149 ended · Saber',
      'Kestrel ← Hunter · Plan of 149 ended · Saber',
      'Mako ← Hunter · Plan of 149 ended · Saber',
    ])
  })
})

describe('8 — two squadrons', () => {
  it('Hunter given Plan of 150 by Mako as well, then archived: one line on 149\'s audience and one on 150\'s', () => {
    signInAs('mako')
    expect(saveAccess(ACCT.hunter, { grants: { [third.u150]: 'plan' } })).toBeNull()
    NOTICES.length = 0
    on(15, 9, 10)
    signInAs('saber')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    expect(sq()).toEqual([
      'Kestrel ← Hunter · Plan of 149 ended: archived · Saber',
      'Mako ← Hunter · Plan of 149 ended: archived · Saber',
      'Mako ← Hunter · Plan of 150 ended: archived · Saber',
    ])
    expect(NOTICES.filter(isSq).map(n => `${cs(n.to)}:${n.u}`).sort()).toEqual(['Kestrel:u149', 'Mako:u149', `Mako:${third.u150}`])
  })
})

describe('9 — the bell\'s words for each (noticeWords): name, day, what, who', () => {
  it('archived, overseas at once, deleted, made a master admin — and the app\'s own unsigned', () => {
    const words = (n: Notice) => { const w = noticeWords(n); return [w.name, w.day, w.what, w.who] }
    const day = (): string => noticeWords({ id: 'x', to: '', by: null, at: 0, iid: '', name: '', day: todayIso(), what: [] } as any).day
    signInAs('saber')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    expect(words(NOTICES.find(n => isSq(n) && n.to === PID.kestrel)!)).toEqual(['Hunter', day(), 'Plan of 149 ended: archived', 'Saber'])
    NOTICES.length = 0
    expect(restoreArchivedPerson(PID.hunter, todayIso())).toBe(true)
    expect(sq(), 'pin: Restore writes no squadron line (his Plan does not come back, D2311)').toEqual([])
  })
  it('the four words in order, one change each', () => {
    const w = (c: string) => noticeWords({ id: 'w', to: PID.kestrel, by: PID.saber, at: Date.now(), iid: '', name: 'Hunter', day: todayIso(), u: 'u149', what: [{ k: 'sqplan', who: PID.hunter, c, num: '149' }] } as any)
    expect(w('archived').what).toBe('Plan of 149 ended: archived')
    expect(w('overseas').what).toBe('Plan of 149 ended: posted out overseas')
    expect(w('deleted').what).toBe('Plan of 149 ended: deleted')
    expect(w('master').what).toBe('Plan of 149 ended: made a master admin')
    expect(w('master').who).toBe('Saber')
    expect(w('master').name).toBe('Hunter')
  })
})

/* ---- the gate: "a squadron's Plan line…" (§3.5) ---- */
let seq = 0
function sqLine(to: string, by: string | null, who: string, c: string, extra: Record<string, unknown> = {}): Notice {
  return { id: 'sql' + (++seq), to, by, at: Date.now(), iid: '', name: cs(who), day: todayIso(), what: [{ k: 'sqplan', who, c, num: '149' } as any], u: 'u149', ...extra } as Notice
}
const PL = /a squadron's Plan line/
/* a hand-built admin command: the rows written, then the lines */
function forge(type: string, rows: Array<[string, unknown]>, lines: Notice[], people: Array<[string, (p: any) => void]> = []): string | null {
  const r = commitSettingsIntent(type, null, (txn: any) => {
    for (const [k, v] of rows) store.set(k, v)
    HOOKS.bellEnlist(txn)
    for (const n of lines) NOTICES.push(n)
    HOOKS.bellEnd()
  })
  void people
  return (r as any).ok === false ? String((r as any).message ?? (r as any).reason) : null
}

describe('10 — the gate, by name ("a squadron\'s Plan line…")', () => {
  it('(controls) each honest line saves — the four doors above, through the gate', () => {
    signInAs('saber')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    expect(sq().length).toBe(2)
  })
  it('refused: "archived" in a command that archives nobody', () => {
    signInAs('saber')
    expect(forge('grant.set', [], [sqLine(PID.kestrel, PID.saber, PID.hunter, 'archived')])).toMatch(PL)
    expect(sq()).toEqual([])
  })
  it('refused: "overseas", "deleted" or "master" where nothing of the kind happened; and unsigned in an admin\'s command', () => {
    signInAs('saber')
    expect(forge('person.archive', [], [sqLine(PID.kestrel, PID.saber, PID.hunter, 'overseas')])).toMatch(PL)
    expect(forge('person.delete', [], [sqLine(PID.kestrel, PID.saber, PID.hunter, 'deleted')])).toMatch(PL)
    expect(forge('account.master', [], [sqLine(PID.kestrel, PID.saber, PID.hunter, 'master')])).toMatch(PL)
    expect(forge('person.archive', [], [sqLine(PID.kestrel, null, PID.hunter, 'archived')])).toMatch(PL)
    expect(sq()).toEqual([])
  })
  it('refused: an `account.told` carrying "archived"', () => {
    const r = commitProjection({ type: 'account.told', scope: { module: 'inputs' }, apply: (txn: any) => {
      HOOKS.bellEnlist(txn)
      NOTICES.push(sqLine(PID.kestrel, null, PID.hunter, 'archived'))
      HOOKS.bellEnd()
    } })
    expect((r as any).ok).toBe(false)
    expect(String((r as any).message)).toMatch(PL)
    expect(sq()).toEqual([])
  })
  it('refused: a `lw.postoutRun` forged through the app\'s projection door with a "deleted" line (no posting ran)', () => {
    const r = commitProjection({ type: 'lw.postoutRun', scope: { module: 'people' }, apply: (txn: any) => {
      HOOKS.bellEnlist(txn)
      NOTICES.push(sqLine(PID.kestrel, null, PID.hunter, 'deleted'))
      HOOKS.bellEnd()
    } })
    expect((r as any).ok).toBe(false)
    expect(String((r as any).message)).toMatch(PL)
    expect(sq()).toEqual([])
  })
})

/* A FORGED LINE RIDING A REAL COMMAND: pushed beside the door's own lines as its bell is closed (the writer's own
   HOOKS.bellEnd, which tellAccess calls once it has written), so the command is the real one — its rows, its actor, its
   honest lines — with one line more */
function riding<T>(make: () => Notice[], run: () => T): T {
  const orig = HOOKS.bellEnd
  HOOKS.bellEnd = () => { for (const n of make()) NOTICES.push(n); orig() }
  try { return run() } finally { HOOKS.bellEnd = orig }
}
/* the gate's own reasons, as it gives them, while `fn` runs (the 'member-writes-own' invariant, read as it refuses — as
   msq-s2-u2-replay reads them): a door says its refusals in the app's words */
function gateSays(fn: () => void): string[] {
  const inv: any = invariants().find(i => i.id === 'member-writes-own')
  const orig = inv.check
  const seen: string[] = []
  inv.check = (env: any) => { const r = orig(env); if (r) seen.push(String(r)); return r }
  try { fn() } finally { inv.check = orig }
  return seen
}
describe('10 — the gate, inside the real commands', () => {
  it('refused: Osprey (149\'s member) as reader; the man himself; the presser himself; two lines to one reader; another squadron\'s stamp; unsigned in the admin\'s archive', () => {
    signInAs('saber')
    const tries: Array<() => Notice[]> = [
      () => [sqLine(PID.osprey, PID.saber, PID.hunter, 'archived')],
      () => [sqLine(PID.hunter, PID.saber, PID.hunter, 'archived')],
      () => [sqLine(PID.saber, PID.saber, PID.hunter, 'archived')],
      () => [sqLine(PID.kestrel, PID.saber, PID.hunter, 'archived')],
      () => [sqLine(PID.ranger, PID.saber, PID.hunter, 'archived', { u: 'u142', what: [{ k: 'sqplan', who: PID.hunter, c: 'archived', num: '142' }] })],
      () => [sqLine(PID.kestrel, null, PID.hunter, 'archived')],
    ]
    for (const t of tries) {
      let r: { bad: string | null } = { bad: null }
      const said = gateSays(() => { r = riding(t, () => archivePerson(PID.hunter)) })
      expect(r.bad, 'refused').toBeTruthy()
      expect(said.join(' | '), JSON.stringify(t()[0])).toMatch(PL)
      expect((PEOPLE as any)[PID.hunter].archived, 'nothing of the archive saved').toBeFalsy()
      expect(sq()).toEqual([])
    }
  })
  it('refused: a line signed in the app\'s pass — the posting does not run', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, D16, 'overseas')).toBe(true)
    const said = gateSays(() => riding(() => [sqLine(PID.kestrel, PID.saber, PID.hunter, 'overseas', { day: D16 })], () => pastMidnight()))
    expect(said.join(' | ')).toMatch(PL)
    expect((PEOPLE as any)[PID.hunter].archived, 'the pass refused, its retry too').toBeFalsy()
    expect(sq()).toEqual([])
  })
  it('refused: a pass line about a man whose posting did not run in it (Ranger)', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, D16, 'overseas')).toBe(true)
    const said = gateSays(() => riding(() => [sqLine(PID.kestrel, null, PID.ranger, 'overseas', { day: D16 })], () => pastMidnight()))
    expect(said.join(' | ')).toMatch(PL)
    expect((PEOPLE as any)[PID.hunter].archived, 'the pass refused').toBeFalsy()
    expect(sq()).toEqual([])
  })
  it('…and about a man posted SANS in the very pass', () => {
    signInAs('saber')
    /* (Hunter posted SANS and Ranger overseas, both for the 16th: one pass, Ranger's View ending writes his own lines) */
    expect(postOut(PID.hunter, D16, 'sans')).toBe(true)
    expect(postOut(PID.ranger, D16, 'overseas')).toBe(true)
    const said = gateSays(() => riding(() => [sqLine(PID.kestrel, null, PID.hunter, 'overseas', { day: D16 })], () => pastMidnight()))
    expect(said.join(' | ')).toMatch(PL)
    expect((PEOPLE as any)[PID.ranger].archived, 'the pass refused').toBeFalsy()
    expect(sq()).toEqual([])
  })
  it('decision 7: a pass raised inside another admin\'s command waits and runs as the app\'s own — unsigned, and the command is not refused', () => {
    /* Hunter's Overseas posting for today is held by nothing but runs only when the war next wakes: set it, then let
       Saber press something else that writes the loaded war (an archive of Ranger) — the pass is raised inside it */
    signInAs('saber')
    expect(postOut(PID.hunter, D16, 'overseas')).toBe(true)
    on(16, 9)
    expect(archivePerson(PID.ranger).bad, 'Saber\'s own command is not refused').toBeNull()
    expect((PEOPLE as any)[PID.hunter].archived, 'the posting ran, straight after').toBe(true)
    expect(sq()).toEqual([
      'Kestrel ← Hunter · Plan of 149 ended: posted out overseas',
      'Mako ← Hunter · Plan of 149 ended: posted out overseas',
      'Saber ← Hunter · Plan of 149 ended: posted out overseas',
    ])
  })
})

describe('pins (seen passing)', () => {
  it('a View of 149 ended by an archive: no squadron line (Ranger, View of 149, archived)', () => {
    signInAs('saber')
    expect(archivePerson(PID.ranger).bad).toBeNull()
    expect(sq()).toEqual([])
  })
  it('a suspend by hand: no line (his Plan stays, D2311)', () => {
    signInAs('saber')
    expect(updateAccount(ACCT.hunter, { on: false })).toBeNull()
    expect(sq()).toEqual([])
  })
  it('Restore after archive: no line', () => {
    signInAs('saber')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    NOTICES.length = 0
    on(15, 9, 30)
    expect(restoreArchivedPerson(PID.hunter, todayIso())).toBe(true)
    expect(sq()).toEqual([])
  })
  it('decision 1: "Undo post out" after an overseas run — the line stays (his Plan stays ended, D2311)', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'overseas')).toBe(true)
    const lines = sq()
    expect(lines.length).toBe(2)
    on(15, 9, 30)
    expect(undoPostOut(PID.hunter)).toBe(true)
    reload()
    expect((PEOPLE as any)[PID.hunter].archived, 'the premise: taken back').toBeFalsy()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'his Plan of 149 stays ended').toBeNull()
    expect(sq()).toEqual(lines)
  })
  it('a hand delete of a man already archived: no line (his Plan ended at the archive)', () => {
    signInAs('saber')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    NOTICES.length = 0
    on(15, 9, 30)
    expect(deletePerson(PID.hunter)).toBeNull()
    expect(sq()).toEqual([])
  })
  it('a SANS posting: no line', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'sans')).toBe(true)
    expect(sq()).toEqual([])
  })
})

/* ---- FIX ROUND 1 (the read of four, 30 Nov 26 — docs/superpowers/briefs/2026-11-30-msq-s2-u2l-fix1-brief.md) ---- */

/* FAULT 1 (Fable's 1, proof zz-fable-4): a posting that has already RUN with an outcome that keeps his Plan (SANS, or no
   outcome), changed on the Post out sheet to Overseas Sqn or Delete on the same date. The store clears its done mark at
   the save and the pass, inside the same Post out, sets it again to the same date: the command's net change shows the
   same done mark before and after. The gate read that as "no posting ran here", owed no line, and refused the honest
   one — the whole Post out refused ("That posting date was not taken."), for good while he holds the Plan. */
describe('fix round 1, fault 1 — a posting that ran, changed to Overseas Sqn or Delete on the same date', () => {
  it('(control) Overseas Sqn at once with no earlier posting: saved, the lines signed', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'overseas')).toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: posted out overseas · Saber', 'Mako ← Hunter · Plan of 149 ended: posted out overseas · Saber'])
  })
  it('(control) the same two presses for a man who holds no Plan of another squadron: SANS, then Overseas Sqn — saved, no line', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
    NOTICES.length = 0
    expect(postOut(PID.hunter, todayIso(), 'sans')).toBe(true)
    on(15, 9, 30)
    expect(postOut(PID.hunter, todayIso(), 'overseas')).toBe(true)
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
  it('SANS today (it runs, his Plan stays), then the sheet changed to Overseas Sqn: saved, he is archived, 149 told "… posted out overseas · Saber"', () => {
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
  /* (since his D3164 no door makes a posting with no outcome: it is written with the war's store, a posting stored with
     no choice — practice data, D56 — and the change to Overseas Sqn still goes through the door) */
  it('a posting stored with no outcome (practice data) whose date has come, then changed to Overseas Sqn: saved, 149 told', () => {
    signInAs('saber')
    expect(setPostOut(PID.hunter, todayIso(), 'none'), 'stored with no choice (practice data)').toBe(true)
    on(15, 9, 30)
    expect(postOut(PID.hunter, todayIso(), 'overseas'), 'the change to Overseas Sqn is not refused').toBe(true)
    expect((PEOPLE as any)[PID.hunter].archived, 'the posting ran').toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: posted out overseas · Saber', 'Mako ← Hunter · Plan of 149 ended: posted out overseas · Saber'])
  })
  it('a SANS posting that ran on its date days ago, changed on the 17th to Overseas Sqn with the same date: saved, 149 told "… posted out overseas · Saber", dated the 17th', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, D16, 'sans')).toBe(true)
    expect(pastMidnight()).toBe(D16)
    expect((PEOPLE as any)[PID.hunter].san, 'the premise: the SANS posting ran on the 16th').toBeTruthy()
    expect(sq()).toEqual([])
    on(17, 9)
    expect(postOut(PID.hunter, D16, 'overseas'), 'the change to Overseas Sqn is not refused').toBe(true)
    expect((PEOPLE as any)[PID.hunter].archived, 'the posting ran').toBe(true)
    expect(sq()).toEqual(['Kestrel ← Hunter · Plan of 149 ended: posted out overseas · Saber', 'Mako ← Hunter · Plan of 149 ended: posted out overseas · Saber'])
    expect(NOTICES.filter(isSq).every(n => n.day === '2026-07-17' && n.by === PID.saber)).toBe(true)
  })
  it('the gate: a Post out that changes only the outcome of a posting that ran (SANS → Overseas Sqn, its done mark standing), archiving nobody, owes no "posted out overseas" line — refused by name; archiving him by his posting, it is owed', () => {
    signInAs('saber')
    /* (the commit gate asked directly of a command built by hand — the rule's own unit: the Post out's posting record, its
       outcome changed and its done mark the same before and after, and one squadron line) */
    const to = '2026-07-14', done = todayIso()
    const rec = (o: string) => ({ id: PID.hunter, from: null, to, poArchive: o === 'overseas', poOutcome: o, poDone: done })
    const lines = [sqLine(PID.kestrel, PID.saber, PID.hunter, 'overseas'), sqLine(PID.mako, PID.saber, PID.hunter, 'overseas')]
    const hunter = (PEOPLE as any)[PID.hunter]
    const env = (people: any[]): any => ({
      seq: 0, at: '', origin: 'local', scope: { module: 'people' }, type: 'lw.postout',
      actor: { id: ACCT.saber, role: 'admin', personId: PID.saber, session: null },
      changes: [
        { collection: 'lw.postouts', id: PID.hunter, op: 'put', before: rec('sans'), after: rec('overseas') },
        ...people,
        ...lines.map(n => ({ collection: 'notices', id: n.id, op: 'put', before: null, after: n })),
      ],
    })
    const inv: any = invariants().find(i => i.id === 'member-writes-own')
    expect(String(inv.check(env([]))), 'no archive: no line owed').toMatch(/a squadron's Plan line no change of its Plan owes/)
    /* (control: the same command archiving him by his posting, his Plan of 149 ending with it as the pass ends it —
       accounts.ts endRightsOfArchived — owes Kestrel the line: the Plan-line rule lets it by) */
    const archived = { ...hunter, archived: true, archivedBy: 'po', archivedOn: to }
    const g = unitRows().grants.find(x => x.account === ACCT.hunter && x.unit === 'u149')
    expect(g, 'the premise: Hunter holds Plan of 149').toBeTruthy()
    const gk = 'grant:' + g!.id
    expect(String(inv.check(env([
      { collection: 'people', id: PID.hunter, op: 'put', before: hunter, after: archived },
      { collection: 'settings', id: gk, op: 'delete', before: store.get(gk, null), after: null },
    ]))), 'archived by his posting: owed').not.toMatch(PL)
  })
})

/* FAULT 2 (security 1 = Opus 1 = Fable 2; proofs zz-security-1, zz-opus-1, zz-fable-1): an Undo's answer to a READ
   squadron line went to a reader who has since left that squadron's readers; the gate, rightly owing answers only to
   the squadron's audience on the restore's own world, refused the whole Undo, every retry. The writer now answers only
   readers still in that audience; one who has left is told nothing more — his old line simply goes, as an unread one does. */
/* (another person's change, on his own device: Saber's session — and his Undo list — kept; msq-s2-u2-replay's pattern) */
function elsewhere(who: Who, fn: () => void): void {
  const mine = SESSION
  const [name, pw] = SIGN[who]
  setSession(sessionFor(signIn(name, pw))); setMe((PID as any)[who])
  try { fn() } finally { setSession(mine); setMe(PID.saber); reload() }
}
const kestrelEndsMakosPlan = (): void => elsewhere('kestrel', () => {
  expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } }), 'Kestrel ends Mako\'s Plan of 149').toBeNull()
})
const aboutHunter = (to: string): string[] => sq().filter(l => l.startsWith(`${cs(to)} ← Hunter`))
describe('fix round 1, fault 2 — an Undo\'s answer only to a reader still in the squadron\'s audience', () => {
  it('(control) made a master admin, Mako had NOT read; Kestrel ends Mako\'s Plan on his own device; Saber\'s Undo works', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(sq().length, 'the premise: two lines').toBe(2)
    on(15, 10, 10)
    kestrelEndsMakosPlan()
    expect(levelIn(ACCT.mako, 'u149', todayIso()), 'the premise: Mako no longer plans 149').toBeNull()
    on(15, 10, 30)
    expect(gateSays(() => expect(globalUndo().ok).toBe(true))).toEqual([])
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe('admin')
    expect([...aboutHunter(PID.kestrel), ...aboutHunter(PID.mako)], 'both lines simply went').toEqual([])
  })
  it('made a master admin: Mako READ it; Kestrel then ends Mako\'s Plan of 149; Saber\'s Undo still works and Mako is told nothing more', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 10)
    kestrelEndsMakosPlan()
    on(15, 10, 30)
    let ok = false
    expect(gateSays(() => { ok = globalUndo().ok }), 'the commit gate\'s refusals').toEqual([])
    expect(ok, 'Saber\'s Undo of "made a master admin" is not refused').toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.master, 'the mark off').toBeFalsy()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'his Plan of 149 back').toBe('admin')
    expect(aboutHunter(PID.mako), 'no answer to a man no longer 149\'s reader').toEqual([])
    expect(aboutHunter(PID.kestrel), 'Kestrel had not read: his line simply went').toEqual([])
  })
  it('one of U2\'s lines: Saber ends Hunter\'s Plan; Mako READ it; Kestrel ends Mako\'s Plan; Saber\'s Undo still works, Mako told nothing more', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
    expect(sq().length, 'the premise: two lines').toBe(2)
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 10)
    kestrelEndsMakosPlan()
    on(15, 10, 30)
    let ok = false
    expect(gateSays(() => { ok = globalUndo().ok })).toEqual([])
    expect(ok, 'Saber\'s Undo is not refused').toBe(true)
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'Hunter\'s Plan of 149 back').toBe('admin')
    expect(aboutHunter(PID.mako)).toEqual([])
  })
  it('a reader switched off in between: Kestrel READ "made a master admin"; Osprey (149\'s admin) switches Kestrel\'s sign-in off on his own device; Saber\'s Undo works, Kestrel told nothing more', () => {
    signInAs('kestrel')
    expect(updateAccount(ACCT.osprey, { role: 'admin' }), 'setup: Kestrel makes Osprey 149\'s admin').toBeNull()
    signInAs('saber')
    NOTICES.length = 0
    on(15, 9, 5)
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(sq(), 'the premise: three readers').toEqual([
      'Kestrel ← Hunter · Plan of 149 ended: made a master admin · Saber',
      'Mako ← Hunter · Plan of 149 ended: made a master admin · Saber',
      'Osprey ← Hunter · Plan of 149 ended: made a master admin · Saber',
    ])
    on(15, 10); hasReadAll(PID.kestrel)
    on(15, 10, 10)
    elsewhere('osprey', () => { expect(updateAccount(ACCT.kestrel, { on: false }), 'Osprey switches Kestrel off').toBeNull() })
    expect(accountById(ACCT.kestrel)!.on, 'the premise: Kestrel switched off').toBe(false)
    on(15, 10, 30)
    let ok = false
    expect(gateSays(() => { ok = globalUndo().ok })).toEqual([])
    expect(ok, 'Saber\'s Undo is not refused').toBe(true)
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe('admin')
    expect(aboutHunter(PID.kestrel), 'no answer to a reader switched off').toEqual([])
  })
  it('(pin) the Redo direction: Mako read the Undo\'s answer, then Kestrel ends Mako\'s Plan; Saber\'s Redo is not refused, and Mako is sent no fresh copy', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 20)
    expect(globalUndo().ok).toBe(true)
    expect(aboutHunter(PID.mako), 'the premise: Mako answered').toEqual(['Mako ← Hunter · Given Plan of 149 · Saber'])
    on(15, 10, 40); hasReadAll(PID.mako)
    on(15, 10, 50)
    kestrelEndsMakosPlan()
    on(15, 11)
    let ok = false
    expect(gateSays(() => { ok = globalRedo().ok })).toEqual([])
    expect(ok, 'Saber\'s Redo is not refused').toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.master, 'a master admin again').toBe(true)
    expect(aboutHunter(PID.mako).filter(l => l.endsWith('made a master admin · Saber')), 'no fresh copy to a man no longer 149\'s reader').toEqual([])
  })
})

/* FIX ROUND 2 (the blind read of round 1 — Fable 1, proof zz-fable-1): fault 2 come back by another road. The writer
   asked only "is the step's line off the bell now, and had he read it", never whether THIS Undo took it away: a line
   already gone since an earlier Undo (the Redo between left it out — its reader had left 149's readers) was answered
   again once he was a reader again, and the gate, rightly owing no answer to a line the restore does not touch, refused
   the whole Undo for good. An Undo answers only a line that very Undo took away; a Redo only one it put back. */
const kestrelGivesMakoPlan = (): void => elsewhere('kestrel', () => {
  expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'Kestrel gives Mako Plan of 149 again').toBeNull()
})
describe('fix round 2 — an Undo\'s answer only to a line that very Undo took away', () => {
  it('Mako read; left 149\'s readers; Undo; Redo (his line left out); a reader again; the second Undo: not refused, and no answer to a line it did not take', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(aboutHunter(PID.mako)).toEqual(['Mako ← Hunter · Plan of 149 ended: made a master admin · Saber'])
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 10)
    kestrelEndsMakosPlan()
    on(15, 10, 20)
    expect(globalUndo().ok, 'the first Undo').toBe(true)
    reload()
    expect(aboutHunter(PID.mako), 'the first Undo: Mako\'s line simply went').toEqual([])
    on(15, 10, 30)
    expect(globalRedo().ok, 'the Redo').toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.master).toBe(true)
    expect(aboutHunter(PID.mako), 'the premise: the Redo put no line back on Mako\'s bell').toEqual([])
    on(15, 10, 40)
    kestrelGivesMakoPlan()
    expect(levelIn(ACCT.mako, 'u149', todayIso()), 'the premise: Mako plans 149 again').toBe('admin')
    on(15, 10, 50)
    let ok = false
    expect(gateSays(() => { ok = globalUndo().ok }), 'the commit gate\'s refusals').toEqual([])
    expect(ok, 'the second Undo is not refused').toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.master, 'the mark off').toBeFalsy()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'his Plan of 149 back').toBe('admin')
    expect(aboutHunter(PID.mako), 'no answer: this Undo took no line of Mako\'s').toEqual([])
  })
  it('…the same where the first Undo answered him (he was still a reader then): the second Undo is not refused, and he is not answered twice', () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    on(15, 10); hasReadAll(PID.mako)
    on(15, 10, 20)
    expect(globalUndo().ok, 'the first Undo').toBe(true)
    expect(aboutHunter(PID.mako), 'the first Undo answered Mako').toEqual(['Mako ← Hunter · Given Plan of 149 · Saber'])
    on(15, 10, 25)
    kestrelEndsMakosPlan()
    on(15, 10, 30)
    expect(globalRedo().ok, 'the Redo').toBe(true)
    reload()
    on(15, 10, 40)
    kestrelGivesMakoPlan()
    on(15, 10, 50)
    let ok = false
    expect(gateSays(() => { ok = globalUndo().ok }), 'the commit gate\'s refusals').toEqual([])
    expect(ok, 'the second Undo is not refused').toBe(true)
    reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'his Plan of 149 back').toBe('admin')
    expect(aboutHunter(PID.mako), 'only the first Undo\'s answer: the second took no line of his').toEqual(['Mako ← Hunter · Given Plan of 149 · Saber'])
  })
})

/* …AND THE REDO ARM, AND HIS OWN ACCOUNT'S LINES (fix round 2 — the two the reader reasoned to and did not prove; both
   proved here, by the app's own controls). The road: a line that STOOD ALL ALONG through an Undo, because that Undo left
   it out with the right it tells of. Ranger, a master admin then, makes Hunter a member (his Plan of 149 ends; 149's
   readers and Hunter told); Undo, Redo — each answered where read. Saber then takes Ranger's master mark off. Ranger's
   next Undo gives Hunter his role back but not the Plan (he may no longer give it — D2250, perms.ts restoreLeavesOut
   rule 4), so "Plan of 149 ended" stays on both bells, rightly. His Redo after it makes Hunter a member again and
   changes nothing of the Plan — yet the writers read the standing lines as put back by it: a fresh copy to Kestrel
   (planFollowUps), and "Plan of 149 ended" again to Hunter (acctFollowUps, whose access diff is over the STEP's world).
   The gate owed neither and refused the Redo for good. */
function rangerMasterMakesHunterMember(): void {
  signInAs('saber')
  expect(updateAccount(ACCT.ranger, { role: 'admin' }), 'setup: Ranger an admin of 142').toBeNull()
  expect(setMaster(ACCT.ranger, true).ok, 'setup: Ranger a master admin').toBe(true)
  signInAs('ranger')
  NOTICES.length = 0
  on(15, 9, 5)
  expect(updateAccount(ACCT.hunter, { role: 'main' }), 'Ranger makes Hunter a member').toBeNull()
  reload()
  expect(aboutHunter(PID.kestrel), 'the premise: Kestrel told').toEqual(['Kestrel ← Hunter · Plan of 149 ended: made a member · Ranger'])
  expect(own(PID.hunter), 'the premise: Hunter told').toEqual(['Made a member', 'Plan of 149 ended'])
}
/* (Saber, on his own device, takes Ranger's master mark off; Ranger's session — and his Undo list — kept) */
function saberUnmastersRanger(): void {
  const [n, p] = SIGN.saber
  setSession(sessionFor(signIn(n, p))); setMe(PID.saber)
  try { expect(setMaster(ACCT.ranger, false).ok, 'Saber takes Ranger\'s master mark off').toBe(true) }
  finally { const [n2, p2] = SIGN.ranger; setSession(sessionFor(signIn(n2, p2))); setMe(PID.ranger); reload() }
}
/* Undo and Redo while he may give Plan of 149, each read by `reader`; the mark off; the Undo that leaves the Plan out */
function cycleThenUndoWithoutThePlan(reader: string): void {
  on(15, 10); hasReadAll(reader)
  on(15, 10, 10)
  expect(globalUndo().ok, 'the first Undo (a master admin: the Plan comes back)').toBe(true)
  reload()
  expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe('admin')
  on(15, 10, 20); hasReadAll(reader)
  on(15, 10, 30)
  expect(globalRedo().ok, 'the first Redo').toBe(true)
  reload()
  on(15, 10, 40)
  saberUnmastersRanger()
  on(15, 10, 50)
  expect(gateSays(() => expect(globalUndo().ok, 'the second Undo (the role back, the Plan left out)').toBe(true))).toEqual([])
  reload()
  expect(accountById(ACCT.hunter)!.role, 'the premise: an admin of 142 again').toBe('admin')
  expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'the premise: no Plan of 149 — this Undo could not give it').toBeNull()
}
describe('fix round 2 — a Redo\'s fresh copy only of a line that very Redo put back', () => {
  it('the squadron\'s line (planFollowUps): Kestrel\'s "Plan of 149 ended: made a member" stood through the second Undo; the Redo after it is not refused, and sends him no fresh copy', () => {
    rangerMasterMakesHunterMember()
    cycleThenUndoWithoutThePlan(PID.kestrel)
    const stood = aboutHunter(PID.kestrel)
    expect(stood.filter(l => l.endsWith('Plan of 149 ended: made a member · Ranger')).length, 'the premise: the step\'s line and the first Redo\'s fresh copy stand').toBe(2)
    on(15, 11)
    let ok = false
    expect(gateSays(() => { ok = globalRedo().ok }), 'the commit gate\'s refusals').toEqual([])
    expect(ok, 'the second Redo is not refused').toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.role, 'a member again').toBe('main')
    expect(aboutHunter(PID.kestrel), 'nothing new for Kestrel: this Redo put no line of his back').toEqual(stood)
  })
  it('his own account\'s lines (acctFollowUps): Hunter\'s "Plan of 149 ended" stood through the second Undo; the Redo after it is not refused, tells him "Made a member" again and nothing of the Plan', () => {
    rangerMasterMakesHunterMember()
    cycleThenUndoWithoutThePlan(PID.hunter)
    const planEnded = (): number => own(PID.hunter).filter(w => w === 'Plan of 149 ended').length
    const had = planEnded()
    on(15, 11)
    let ok = false
    expect(gateSays(() => { ok = globalRedo().ok }), 'the commit gate\'s refusals').toEqual([])
    expect(ok, 'the second Redo is not refused').toBe(true)
    reload()
    expect(accountById(ACCT.hunter)!.role, 'a member again').toBe('main')
    expect(planEnded(), 'no "Plan of 149 ended" again: this Redo ended no Plan').toBe(had)
    /* (the step's own line put back, and one fresh copy for the answer he had read — as built) */
    expect(own(PID.hunter).filter(w => w === 'Made a member').length, '"Made a member": back, and told again').toBeGreaterThanOrEqual(2)
  })
})

/* THE WRITERS ALONE (pins): which lines a restore took away or put back, and that each writer answers only those. The
   Undo arm of his own account's lines has no road of its own by the app's controls that the builder found — his own
   line never leaves his bell but by its step's Undo (D2218: a line about himself stays with him), and a Redo leaves it
   out only with a right the next Undo then leaves out too — so it is held here, at the writer. */
describe('fix round 2 — the writers, by the lines the restore itself moved (pins)', () => {
  const line = (id: string, to: string, part: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
    ({ id, to, by: PID.saber, at: Date.now(), day: todayIso(), iid: '', name: 'x', what: [part], ...extra })
  const put = (n: any) => ({ collection: 'notices', id: String(n.id), op: 'put', before: null, after: n })
  const read = (): boolean => true
  it('linesMoved: a delete of a line that stood is taken; of one already gone, not; a put of a line not there is put back; of one that stood, not; another collection never', () => {
    const m = linesMoved([
      { collection: 'notices', id: 'a', op: 'delete' }, { collection: 'notices', id: 'b', op: 'delete' },
      { collection: 'notices', id: 'c', op: 'put', after: {} }, { collection: 'notices', id: 'd', op: 'put', after: {} },
      { collection: 'notices', id: 'e', op: 'put', after: null }, { collection: 'settings', id: 'f', op: 'delete' },
    ], new Set(['a', 'd', 'e', 'f']))
    expect([...m.took].sort()).toEqual(['a', 'e'])
    expect([...m.put].sort()).toEqual(['c'])
  })
  it('acctFollowUps, an Undo: a read line of his this Undo did not take is answered by nobody; taken, it is', () => {
    signInAs('saber')
    /* (the step as it was made: Hunter's View of 150 ended, and his line; the world now as an Undo leaves it — the View back) */
    const g = unitRows().grants.find(x => x.account === ACCT.hunter && x.unit === third.u150)!
    const L = line('zzL', PID.hunter, { k: 'acct', c: 'viewEnd', u: third.u150, num: '150' })
    const forward = [{ collection: 'settings', id: `grant:${g.id}`, op: 'delete', before: g, after: undefined }, put(L)]
    const none = { took: new Set<string>(), put: new Set<string>() }
    expect(acctFollowUps(forward, 'undo', read).map(f => f.part.c), 'the control: not told which lines moved, every line counts').toEqual(['view'])
    expect(acctFollowUps(forward, 'undo', read, none), 'this Undo took no line of his').toEqual([])
    expect(acctFollowUps(forward, 'undo', read, { took: new Set(['zzL']), put: new Set() }).map(f => `${f.part.c}|${f.ref}`)).toEqual(['view|zzL'])
  })
  it('planFollowUps, an Undo: the same for a squadron\'s line', () => {
    signInAs('saber')
    const g = unitRows().grants.find(x => x.account === ACCT.hunter && x.unit === 'u149')!
    const L = line('zzS', PID.kestrel, { k: 'sqplan', c: 'ended', who: PID.hunter, num: '149' }, { u: 'u149' })
    const forward = [{ collection: 'settings', id: `grant:${g.id}`, op: 'delete', before: g, after: undefined }, put(L)]
    expect(planFollowUps(forward, 'undo', read).length, 'the control').toBe(1)
    expect(planFollowUps(forward, 'undo', read, { took: new Set<string>(), put: new Set<string>() })).toEqual([])
    expect(planFollowUps(forward, 'undo', read, { took: new Set(['zzS']), put: new Set() }).map(f => f.ref)).toEqual(['zzS'])
  })
})
