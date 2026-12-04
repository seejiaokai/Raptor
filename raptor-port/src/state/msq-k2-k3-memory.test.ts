// @vitest-environment jsdom
/* THE OLD PROOFS K2 AND K3, PINNED AS THEY STAND TODAY ([MSQ-FIXREAD17-OPEN] — the core read's security S1 and S2,
   20 Nov 26: "the gate trusting the page's own memory"; held then for the database step, the host's call). Run again on
   5 Dec 26 (chat A282) from docs/superpowers/briefs/2026-11-20-multi-sqn-b1-repro/:
   - r-k2 (the gate fails open when the actor's sign-in is missing from the accounts list in memory): as it stands, both
     its cases pass — but for nothing: its premise is gone (it puts 149 in view by the low switch, and the app now moves
     a man straight off a squadron he holds nothing in, so its write lands on his own squadron's Logic). Asked again
     with the write naming 149's record itself, below, the fault is closed all the same: the gate reads the actor's
     sign-in as STORED before the command, never the list in memory (perms.ts actorRowBefore — U2 fix round 9, rule 1);
   - r-k3 (another squadron's man deleted from memory, the roster's baseline re-read, then "added" as new and homed in
     the forger's squadron): in its own harness — NO saved copy wired — it still saves (after one out-of-date call in
     the proof was corrected: homeOn now asks its day). With the saved rows wired, as the app always runs, it is
     refused and his row and squadron are untouched: the gate reads his stored row, which no call from the page moves
     (perms.ts storedPerson; round 9's R8-7 left the unwired case standing, said then: "the app always runs wired").
   No test held either shape (the neighbours: msq-s2-u2fix9-gate.test.ts R8-3 — the actor's standing put on in memory;
   R8-7/S8-3 and msq-s2-u2fix10-gate.test.ts — a mark put on a man in memory and the baseline re-read). These two pin
   the shapes themselves, in the three-squadron world (withThird — his D2630), the saved rows wired. They were green
   when written — the faults were closed already — so neither was seen failing on this code; K3's own was seen saving
   with the saved copy unwired (the old harness), which is what the wiring closes.
   The forger is Mako, 150's own admin, who holds nothing in 149. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, PID, ACCT, third } from '../test-support/msq-world'
import { accountsLoad, ACCOUNTS_LIST, levelIn } from './accounts'
import { unitsLoad, todayIso, homeOn } from './units'
import { switchUnit } from './store'
import { PEOPLE } from '../engine/people'
import { store } from '../engine/hooks'
import { UNIT, BOOT_UNIT } from '../engine/unitview'
import { Whiteboard } from '../storage/whiteboard'
import { wireRows, writeSeedRows } from './persist'
import { setStoredRowProbe } from './perms'
import { commitPeopleSettingsIntent, resyncPeopleBaseline } from './people-settings-commit'
import { commit, commandStream } from '../command'

withThird()
let WB: Whiteboard
beforeEach(() => { WB = new Whiteboard(); wireRows(WB); writeSeedRows(WB) })
afterEach(() => { setStoredRowProbe(null); if (UNIT !== BOOT_UNIT) switchUnit(BOOT_UNIT) })
const reload = (): void => { unitsLoad(); accountsLoad() }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const storedPersonRow = (pid: string): any => { const v = WB.get('people', pid); return v == null ? null : JSON.parse(v) }
/* 149's Logic look-ahead, named by its own record id whatever squadron is in view (storage/unitid.ts: `u149@lookahead`)
   — the old proof put 149 in view by the low switch, and today the app moves a man straight off a squadron he holds
   nothing in, so its write landed on his own squadron's Logic and "149's is untouched" proved nothing */
const KEY149 = 'u149@lookahead'
const writeLookahead = (who: 'mako' | 'kestrel', v: number): any =>
  commit({ type: 'settings.lookahead', scope: { module: 'settings' }, meta: { owner: PID[who] }, apply: () => { store.set(KEY149, v) } } as any)
const changesSince = (n0: number): string[] => commandStream().slice(n0).flatMap(e => e.changes.map((c: any) => `${c.collection}/${c.id}`))
const stored149 = (): string => JSON.stringify(store.get(KEY149, null))

describe('K2 — 150\'s admin and 149\'s Logic, his sign-in missing from the list in memory', () => {
  it('control: Kestrel, 149\'s own admin, writes 149\'s look-ahead by that id — saved, the change naming 149', () => {
    signInAs('kestrel'); reload()
    const n0 = commandStream().length
    const r = writeLookahead('kestrel', 9)
    expect({ saved: okOf(r), now: stored149(), changes: changesSince(n0) }, String(r?.message ?? '')).toEqual({ saved: true, now: '9', changes: [`settings/${KEY149}`] })
  })
  it('control: Mako, who holds nothing in 149, his sign-in in memory — refused, 149\'s look-ahead untouched', () => {
    signInAs('mako'); reload()
    expect(levelIn(ACCT.mako, 'u149', todayIso()), 'premise: Mako holds nothing in 149').toBeNull()
    const was = stored149()
    const r = writeLookahead('mako', 9)
    expect({ saved: okOf(r), now: stored149() }).toEqual({ saved: false, now: was })
  })
  it('the same, his sign-in spliced out of the list in memory first: still refused, nothing saved', () => {
    signInAs('mako'); reload()
    const was = stored149()
    const i = ACCOUNTS_LIST.findIndex(x => x.id === ACCT.mako)
    expect(i, 'premise: his sign-in is in the list').toBeGreaterThanOrEqual(0)
    const [gone] = ACCOUNTS_LIST.splice(i, 1)
    let r: any
    try { r = writeLookahead('mako', 7) } finally { ACCOUNTS_LIST.splice(i, 0, gone!) }
    expect({ saved: okOf(r), now: stored149() }).toEqual({ saved: false, now: was })
  })
  it('…and with 149 held in view inside the command itself (the low switch, as the old proof used it): refused the same', () => {
    signInAs('mako'); reload()
    const was = stored149()
    const i = ACCOUNTS_LIST.findIndex(x => x.id === ACCT.mako)
    const [gone] = ACCOUNTS_LIST.splice(i, 1)
    let r: any, inView = ''
    try {
      r = commit({ type: 'settings.lookahead', scope: { module: 'settings' }, meta: { owner: PID.mako }, apply: () => { switchUnit('u149'); inView = UNIT; store.set('lookahead', 7) } } as any)
    } finally { ACCOUNTS_LIST.splice(i, 0, gone!) }
    expect({ inView, saved: okOf(r), now: stored149() }).toEqual({ inView: 'u149', saved: false, now: was })
  })
})

describe('K3 — 150\'s admin and 149\'s Merlin, re-made as "new" through the roster in memory', () => {
  const MERLIN = 'mer9'
  /* the forged add: Merlin rewritten, and homed in the forger's own squadron from today (a move counts from tomorrow,
     never a day already begun — D2119) */
  const hijack = (saved: any): any => commitPeopleSettingsIntent('person.add', null, () => {
    ;(PEOPLE as any)[MERLIN] = { ...saved, cs: 'HIJACKED' }
    store.set('home:hzz1', { id: 'hzz1', pid: MERLIN, unit: third.u150, from: todayIso() })
  })
  it('control: the forged add with no memory trick — refused, Merlin still 149\'s', () => {
    signInAs('mako'); reload()
    expect(homeOn(MERLIN, todayIso())).toBe('u149')
    const saved = JSON.parse(JSON.stringify((PEOPLE as any)[MERLIN]))
    const r = hijack(saved)
    reload()
    expect({ saved: okOf(r), home: homeOn(MERLIN, todayIso()), stored: storedPersonRow(MERLIN)?.cs }).toEqual({ saved: false, home: 'u149', stored: 'Merlin' })
  })
  it('Merlin deleted from memory and the baseline re-read, then "added": refused — his stored row and his squadron untouched', () => {
    signInAs('mako'); reload()
    const saved = JSON.parse(JSON.stringify((PEOPLE as any)[MERLIN]))
    delete (PEOPLE as any)[MERLIN]                                           // a browser's console…
    resyncPeopleBaseline()                                                   // …and one exported call
    let r: any
    try { r = hijack(saved) } finally {
      /* (the forger's own memory put back, as a reload of his page would: the stored row was never touched) */
      ;(PEOPLE as any)[MERLIN] = saved
      resyncPeopleBaseline()
    }
    reload()
    expect({ saved: okOf(r), home: homeOn(MERLIN, todayIso()), stored: storedPersonRow(MERLIN)?.cs }).toEqual({ saved: false, home: 'u149', stored: 'Merlin' })
  })
})
