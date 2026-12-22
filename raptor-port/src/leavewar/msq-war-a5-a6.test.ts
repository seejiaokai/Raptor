// @vitest-environment jsdom
/* A5 AND A6 — THE POSTING PASS OVER EVERY SQUADRON, AND THE HELD NOTE OF ANOTHER SQUADRON'S MAN (the reshape plan,
   docs/superpowers/plans/2026-11-20-multi-sqn-b1-reshape.md §6.2; D306, D1546, D1547, D2202).

   The proofs are copied from docs/superpowers/briefs/2026-11-20-multi-sqn-b1-repro/a-a05-other-sqn-posting-waits.test.ts.txt
   and a-a06-held-note-other-sqn.test.ts.txt, their harness changed to test-support/msq-world.ts (the `signInAs` adapter
   below takes the proofs' sign-in names; the world's clock starts on Wed 15 Jul 26, 09:00, as theirs did). */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PEOPLE } from '../engine/people'
import { ACCOUNTS_LIST, updateAccount } from '../state/accounts'
import { worldUnit, setCell, inOneWarCommand } from './state/store'
import { postOut, postingWouldRun, runPoOutcomes, postingHeldNote, runForeignPostings } from './sync'
import { unitsLoad, setGrant, setHome } from '../state/units'
import { useMsqWorld, signInAs as msqSignIn, worlds } from '../test-support/msq-world'
import { onCommit, setConflictChecker } from '../command'
import { NOTICES } from '../state/notices'
import { HOOKS } from '../engine/hooks'
import { notify as raptorNotify } from '../state/store'

useMsqWorld()

const signInAs = (name: string, pass = 'x') => { msqSignIn(name, pass) }
const acct = (id: string) => ACCOUNTS_LIST.find(a => a.id === id)

describe('A5 — 149’s posting runs on its date whoever opens the app', () => {
  const setPosting = () => {
    signInAs('ad9', 'a9')
    expect(worldUnit()).toBe('u149')
    expect(postOut('osp9', '2026-07-16', 'overseas')).toBe(true)
    signInAs('ad', 'a')                                   // sign-out reloads: the boot's world (142's) is the one loaded
    expect(worldUnit()).toBe('u142')
  }
  it('only Saber (142) uses the app on 16 Jul: Osprey is archived and his account suspended', () => {
    setPosting()
    vi.setSystemTime(new Date(2026, 6, 16, 9, 0, 0)); unitsLoad()
    signInAs('ad', 'a')
    runPoOutcomes()
    expect((PEOPLE as any).osp9.archived, 'posted out on his date').toBe(true)
    expect(acct('acus9')?.on, 'his account suspended').toBe(false)
  })
  it('(control) Kestrel (149) opens the app on 16 Jul: the posting runs', () => {
    setPosting()
    vi.setSystemTime(new Date(2026, 6, 16, 9, 0, 0)); unitsLoad()
    signInAs('ad9', 'a9')
    runPoOutcomes()
    expect((PEOPLE as any).osp9.archived).toBe(true)
  })
})

/* ---- the plan's §6.4 cases for A5 (helper "war") ---- */
const envs: Array<{ type: string; colls: string[] }> = []
const watch = () => { envs.length = 0; return onCommit(env => { envs.push({ type: env.type, colls: env.changes.map(c => c.collection) }) }) }
/* (the bell's lines live for the module's life: each test counts only the lines written since it began) */
let BEFORE = new Set<string>()
beforeEach(() => { BEFORE = new Set(NOTICES.map(n => n.id)) })
const lines = (to: string, who: string) => NOTICES.filter(n => !BEFORE.has(n.id) && n.to === to && (n.what || []).some((p: any) => p.k === 'po' && p.who === who))
const day16 = () => { vi.setSystemTime(new Date(2026, 6, 16, 9, 0, 0)); unitsLoad() }
const post149 = (pid: string, outcome: 'overseas' | 'delete' | 'sans') => {
  signInAs('ad9', 'a9')
  expect(postOut(pid, '2026-07-16', outcome)).toBe(true)
  signInAs('ad', 'a')
  expect(worldUnit()).toBe('u142')
}
const stored149 = (pid: string): any => { try { return JSON.parse(worlds.u149!.read(`profile:${pid}`) ?? 'null') } catch { return null } }

describe('A5 — the pass over every squadron, as the plan §6.4 lists it', () => {
  it('its command is the loaded pass’s own type, one posting per command; the done mark is written in 149’s stored war', () => {
    post149('osp9', 'overseas')
    post149('mer9', 'sans')
    day16()
    const off = watch()
    signInAs('ad', 'a')
    off()
    const runs = envs.filter(e => e.colls.includes('lwx.profile'))
    expect(runs.length, 'two postings, two commands').toBe(2)
    expect(runs.every(e => e.type === 'lw.postoutRun')).toBe(true)
    expect((PEOPLE as any).osp9.archived).toBe(true)
    expect((PEOPLE as any).mer9.san, 'the SANS posting ran too').toBe(true)
    expect(stored149('osp9')?.post?.poDone, 'done, in 149’s own stored war').toBe('2026-07-16')
  })
  it('run once: 149’s war loading later finds it done — one bell line, never two', () => {
    post149('osp9', 'overseas')
    day16()
    signInAs('ad', 'a')
    expect((PEOPLE as any).osp9.archived).toBe(true)
    expect(lines('kes9', 'osp9').length, 'Kestrel told once').toBe(1)
    signInAs('ad9', 'a9')
    expect(worldUnit()).toBe('u149')
    runPoOutcomes()
    expect(lines('kes9', 'osp9').length, 'not run again when 149’s war loads').toBe(1)
  })
  /* REWRITTEN TO §7 ITEM 2 (batch 1's second half — R-O2; D2198): it asserted "the master at home in 142, not" told. The
     one audience now holds every master admin who can sign in; whether he SEES the 149 line is his bell's switch, off by
     default (D2198) — the switch's own tests. 142's plain admin is still never told. */
  it('the audience: 149’s admin of today and the master admin at home in 142 told; 142’s plain admin not', () => {
    post149('osp9', 'overseas')
    day16()
    signInAs('ad', 'a')
    expect(lines('kes9', 'osp9').length).toBe(1)
    expect(lines('stiff', 'osp9').length, 'Saber (master, 142) told (§7 item 2)').toBe(1)
    expect(lines('prowler', 'osp9').length, 'Hunter (142) not told').toBe(0)
  })
  it('PC1 through a real line: an admin holding Plan of 149 is told, and the gate takes the line', () => {
    signInAs('ad', 'a')
    expect(setGrant('acad2', 'u149', 'admin', 'prowler').ok, 'Saber gives Hunter Plan of 149').toBe(true)
    post149('osp9', 'overseas')
    day16()
    signInAs('ad', 'a')
    expect((PEOPLE as any).osp9.archived, 'the run was not refused').toBe(true)
    expect(lines('prowler', 'osp9').length, 'Hunter, Plan of 149, told').toBe(1)
  })
  it('a foreign Delete: both halves — the man marked deleted, his account gone, his 149 war records from his date gone', () => {
    signInAs('ad9', 'a9')
    expect(setCell('osp9', '2026-07-20', 'LL'), 'a bid of his on 149’s war after his date').toBe(true)
    expect(setCell('osp9', '2026-07-13', 'LL'), 'and one before it').toBe(true)
    post149('osp9', 'delete')
    day16()
    signInAs('ad', 'a')
    expect((PEOPLE as any).osp9.deleted, 'marked deleted').toBe(true)
    expect(acct('acus9'), 'his account gone').toBeUndefined()
    const recs = worlds.u149!.keys().filter(k => k.startsWith('rec:')).map(k => JSON.parse(worlds.u149!.read(k)!)).filter((r: any) => r.pid === 'osp9')
    expect(recs.map((r: any) => r.date).sort(), 'his record before the date kept, the one after gone').toEqual(['2026-07-13'])
  })
  it('a moved man’s posting is skipped by both passes, unsaid, and never tried on every command', () => {
    post149('osp9', 'overseas')
    signInAs('ad', 'a')
    expect(setHome('osp9', 'u142').ok, 'Osprey moved to 142 from 16 Jul').toBe(true)
    day16()
    const off = watch()
    signInAs('ad', 'a')
    runPoOutcomes()
    off()
    expect((PEOPLE as any).osp9.archived, 'not run').toBeFalsy()
    expect(envs.filter(e => e.type === 'lw.postoutRun').length, 'no pass command at all').toBe(0)
    expect(HOOKS.toast).not.toHaveBeenCalled()
  })
  it('a held 149 posting says nothing to a 142 member; it runs by itself once 149 has another admin, 149’s war never loaded', () => {
    post149('kes9', 'overseas')
    day16()
    signInAs('us', 'us')                                    // Ranger, 142's member
    expect((PEOPLE as any).kes9.archived, 'held: Kestrel is 149’s last admin').toBeFalsy()
    expect(HOOKS.toast, 'no passing note about 149’s last admin').not.toHaveBeenCalled()
    signInAs('ad', 'a')
    expect(postingHeldNote('kes9'), 'the master’s Admin → Users says why').toMatch(/last admin/)
    expect(updateAccount('acus9', { role: 'admin' }), 'Saber makes Osprey an admin').toBeNull()
    raptorNotify()
    expect(worldUnit(), '142 still loaded').toBe('u142')
    expect((PEOPLE as any).kes9.archived, 'ran by itself, no posting touched').toBe(true)
    expect(HOOKS.toast).not.toHaveBeenCalled()
  })
  it('raised inside another command it is owed — never run inside it — and runs after it, in a command of its own', () => {
    post149('osp9', 'overseas')
    day16()                                                 // (no sign-in, no notify: nothing has woken it yet)
    const off = watch()
    let inside: unknown = 'not reached'
    inOneWarCommand('lw.reqmeta', () => { runForeignPostings(); inside = (PEOPLE as any).osp9.archived })
    expect(inside, 'not run inside the other command').toBeFalsy()
    raptorNotify()
    off()
    expect((PEOPLE as any).osp9.archived, 'the owed run, once that command is done').toBe(true)
    const run = envs.find(e => e.colls.includes('lwx.profile'))
    expect(run?.type, 'its own command, the posting run’s type').toBe('lw.postoutRun')
    expect(envs.filter(e => e.type === 'lw.reqmeta').every(e => !e.colls.includes('lwx.profile') && !e.colls.includes('people'))).toBe(true)
  })
})

describe('A6 — the held posting’s amber line shows whichever war is loaded', () => {
  const setPosting = () => {
    signInAs('ad9', 'a9')
    expect(worldUnit()).toBe('u149')
    expect(postOut('kes9', '2026-07-16', 'overseas')).toBe(true)
  }
  it('(control) Kestrel’s own 149 war loaded on 16 Jul: his row says why the posting waits', () => {
    setPosting()
    vi.setSystemTime(new Date(2026, 6, 16, 9, 0, 0)); unitsLoad()
    signInAs('ad9', 'a9')
    expect(postingHeldNote('kes9')).toMatch(/last admin/)
  })
  it('Saber (master, 142’s war loaded) on 16 Jul: Kestrel’s row says the same', () => {
    setPosting()
    vi.setSystemTime(new Date(2026, 6, 16, 9, 0, 0)); unitsLoad()
    signInAs('ad', 'a')
    expect(worldUnit()).toBe('u142')
    expect(postingHeldNote('kes9') ?? '(no line)', 'the amber line on the 149 man’s row').toMatch(/last admin/)
  })
})

/* batch 1's second half, plan §7 item 7 (§15 D10, §16 D10′ — his D2214): a 149 posting that could not run, with 142's war
   loaded — its save refused (the commit layer's test switch), tried once more on the next run, then given up: 149's
   admins are told once, the line stamped 149; 142's plain admin is not; the amber line on his row; a later load, none */
describe('§7 item 7 — another squadron’s posting that could not run', () => {
  it('149’s admins told once, stamped 149, with 142 loaded; 142’s plain admin not; three loads, still once', () => {
    post149('osp9', 'overseas')
    setConflictChecker(ch => ch.some(c => c.collection === 'people' && String(c.id) === 'osp9') ? 'refused for the test' : null)
    try {
      day16()
      signInAs('ad', 'a')
      runForeignPostings()
      expect((PEOPLE as any).osp9.archived, 'it did not run').toBeFalsy()
      const fail = (to: string) => NOTICES.filter(n => !BEFORE.has(n.id) && n.to === to && (n.what || []).some((p: any) => p.k === 'pofail' && p.who === 'osp9'))
      expect(fail('kes9').map(n => n.u), 'Kestrel, 149’s').toEqual(['u149'])
      expect(fail('stiff').length, 'Saber, a master admin — the one audience').toBe(1)
      expect(fail('prowler').length, 'Hunter, 142’s plain admin').toBe(0)
      expect(postingHeldNote('osp9') ?? '', 'the amber line on his row').toMatch(/^This posting could not run\./)
      signInAs('ad', 'a'); runForeignPostings(); runForeignPostings()
      signInAs('ad9', 'a9'); runPoOutcomes()
      expect(fail('kes9').length, 'still once').toBe(1)
    } finally {
      setConflictChecker(null)
    }
  })
  /* D4278's dead press, looked for here: what is given up with 142 loaded is marked apart, and Post out writes only the war
     loaded. So 142's page cannot press it, and on 149's own page the mark stops nothing */
  it('given up with 142 loaded: Post out there takes nothing; on 149’s own page it is tried again, and a press runs it', () => {
    const stop = () => setConflictChecker(ch => ch.some(c => c.collection === 'people' && String(c.id) === 'osp9') ? 'refused for the test' : null)
    const ran = () => !!(PEOPLE as any).osp9.archived
    post149('osp9', 'overseas')
    stop()
    try {
      day16()
      signInAs('ad', 'a')
      runForeignPostings()
      expect(postingHeldNote('osp9') ?? '', 'given up').toMatch(/^This posting could not run\./)
      expect(postOut('osp9', '2026-07-16', 'overseas'), 'he is not on 142’s war').toBe(false)
      expect(ran()).toBe(false)
      signInAs('ad9', 'a9')
      expect(worldUnit()).toBe('u149')
      runPoOutcomes()
      expect(ran(), 'tried on his own page, refused again').toBe(false)
      expect(postingWouldRun('osp9'), 'so the button is lit').toBe(true)
      expect(postOut('osp9', '2026-07-16', 'overseas'), 'the cause still there').toBe(false)
      setConflictChecker(null)
      expect(postOut('osp9', '2026-07-16', 'overseas')).toBe(true)
      expect(ran()).toBe(true)
      expect(postingHeldNote('osp9')).toBeNull()
    } finally {
      setConflictChecker(null)
    }
  })
})
