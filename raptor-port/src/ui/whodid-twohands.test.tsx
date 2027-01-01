// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES WHERE TWO PEOPLE'S WORK MEETS ([ASTRA-LOOK-BACK-FAULTS], D4597; D99): what the two readers of the redesign's plan
   found, 28 Dec 26, each pressed by its own control. One takes a person off and another deletes the empty row; two swaps among lines that
   read alike; a choice hidden while its note is empty; a version that brings back a hidden warning; a person deleted. */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { pastMidnight, signOut, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { arrow, as, day, di, freshDay, orderBy, out, press, route, signAll, waits } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { dayApproved, dayCurVer } from '../engine/publish'
import { validate, workingWarn } from '../engine/validate'
import { hideDetail } from '../engine/warnhide'
import { postOut } from '../leavewar/sync'
import { setPostIn } from '../leavewar/state/store'
import { commitPublishALDay, commitSetDayApproved, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { deletePerson } from '../state/person-delete'
import { loadWeek, writeSlot, writeText } from '../state/store'
import { restArmed, toggleWarnOff, warnMuteKey } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { AirPop } from './Modals'
import { writeSign } from './oilsign'
import { setAirKey } from './pops'

useMsqWorld()
beforeEach(freshDay)
const tick = async () => { settleWorld(); await Promise.resolve(); await Promise.resolve() }
const who = () => waits().map(l => l[2])

describe('a person moved by one, the empty row then taken away by another', () => {
  it.each([['a duty row', 'd:0.0.0', { drdel: '0.0.0' }], ['a duty block', 'd:0.0.0', { dwdel: '0.0' }], ['a jet', '0.0.0.0.p', { ldel: '0.0.0.0' }]])('%s: the move stays theirs who made it, through Undo, Redo and a reload', async (_w, from, del) => {
    const to = '0.1.0.0.p', move = () => waits().filter(l => /Hex/.test(l.join(' ')) && /→/.test(l.join(' '))).map(l => l[2])
    as('saber', 8); writeSlot(from, 'rocky'); writeSlot(to, ''); await tick(); out()
    as('saber', 9); writeSlot(from, ''); writeSlot(to, 'rocky'); await tick(); expect(move()).toEqual(['Saber'])
    signOut(); as('hunter', 10); press(del as unknown as Record<string, string>); await tick(); expect(move()).toEqual(['Saber']); expect(who()).toContain('Hunter')
    expect(globalUndo().ok).toBe(true); await tick(); expect(move()).toEqual(['Saber'])
    expect(globalRedo().ok).toBe(true); await tick(); elogLoad(); expect(move()).toEqual(['Saber'])
  })
  it('a person taken off with their row, and put elsewhere by another: the newest half of the move', async () => {
    as('saber', 8); writeSlot('d:0.0.0', 'rocky'); writeSlot('0.1.0.0.p', ''); await tick(); out()
    as('hunter', 9); press({ drdel: '0.0.0' }); await tick(); as('saber', 10); writeSlot('0.1.0.0.p', 'rocky'); await tick()
    expect(waits().filter(l => /Hex/.test(l.join(' '))).map(l => l[2])).toEqual(['Saber'])
  })
})

describe('two swaps among lines that read alike', () => {
  it.each([['notes', 'ABAB'], ['notes', 'ABBA'], ['In-time lines', 'ABAB'], ['In-time lines', 'ABBA']])('%s, %s: both, the newest last (D4780, D4882)', async (kind, first) => {
    const words = [...first].map(x => x === 'A' ? 'Alpha' : 'Bravo'), key = (i: number) => kind === 'notes' ? `mv:n.0.${i}` : `mv:it.0.0.${i}`
    as('saber', 8); if (kind === 'notes') day().notes = words.map((t, i) => ({ rid: 'n' + i, t })); else day().waves[0].intimes = words
    out(); as('saber', 9); arrow(key(0), key(1)); await tick(); expect(orderBy()).toEqual(['Saber'])
    as('hunter', 10); arrow(key(2), key(3)); await tick(); expect(orderBy()).toEqual(['Saber, Hunter'])
  })
})

describe('a note made public', () => {
  it.each(['pn', 'sn', 'gn', 'dtn'])('%s cleared and typed again by another: the choice is theirs who made it', async p => {
    as('saber', 8); writeText(p + ':0', 'Meet by the desk'); await tick(); out()
    as('saber', 9); route({ notepub: p + ':0' }); await tick(); expect(who()).toEqual(['Saber']); const line = waits()[0]!.slice(0, 2)
    as('hunter', 10); writeText(p + ':0', ''); await tick(); expect(day().npub).toContain(p)
    writeText(p + ':0', 'Meet by the desk'); await tick(); expect(waits().map(l => l.slice(0, 2))).toEqual([line]); expect(who()).toEqual(['Saber'])
  })
})

describe('a warning hidden, and a version loaded over it', () => {
  const load = async (ver: string) => { route({ restore: '0', rver: ver }); if (restArmed(0, ver)) route({ restore: '0', rver: ver }); await tick() }
  const turn = async (hide: boolean) => {
    const w = workingWarn().byDay[0].warns.find((x: any) => !!x.off !== hide); expect(w).toBeTruthy()
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(warnMuteKey(w)), { key: hideDetail(hide, 0, w.msg) }); HOOKS.histPush(); await tick()
  }
  it('whoever loaded it, never one whose change was thrown away', async () => {
    as('saber', 8); validate(); out(); const orig = String(dayCurVer(di))
    as('saber', 9); await turn(true); expect(who()).toEqual(['Saber']); signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); await tick()
    const al = String(dayCurVer(di)); as('saber', 10); await turn(false); expect(who()).toEqual(['Saber'])
    as('hunter', 11); await load(al); expect(waits()).toEqual([])
    as('hunter', 12); await load(orig); expect(who()).toEqual(['Hunter']); elogLoad(); expect(who()).toEqual(['Hunter'])
  })
})

describe('the last Traffic line', () => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  const inWindow = async (f: (host: HTMLElement) => Promise<void>) => {
    setAirKey('0|0'); const host = document.createElement('div'); document.body.append(host); const root = createRoot(host)
    try { await act(async () => { root.render(createElement(AirPop)) }); await f(host) } finally { await act(async () => { root.unmount() }); host.remove(); setAirKey(null) }
    await tick()
  }
  const type = (v: string) => inWindow(async h => {
    const b = h.querySelector<HTMLInputElement>('[data-airi="0"]')!
    await act(async () => { b.focus(); b.value = v; b.dispatchEvent(new Event('input', { bubbles: true })) }); await act(async () => { b.blur() })
  })
  const cross = () => inWindow(async h => { await act(async () => { h.querySelector<HTMLButtonElement>('[data-airdel="0"]')!.click() }) })
  it('emptied by one, its blank line taken off by another: the removal has its history line, and is that one\'s', async () => {
    as('saber', 8); day().waves[0].traffic = ['TANKER']; out(); as('saber', 9); await type(''); expect(who()).toEqual(['Saber'])
    as('hunter', 10); await cross(); expect(day().waves[0].traffic).toEqual([]); expect(who()).toEqual(['Hunter'])
    expect(ELOG.rows.at(-1)).toMatchObject({ lbl: 'WAVE 1 · traffic', from: '(blank)', to: '—', who: 'Hunter' })
  })
  it('a blank line that went out, taken off', async () => {
    as('saber', 8); day().waves[0].traffic = ['']; out(); as('hunter', 10); await cross(); expect(who()).toEqual(['Hunter'])
  })
  it('a dash typed alone is an empty line', async () => {
    as('saber', 8); day().waves[0].traffic = ['TANKER']; out(); as('hunter', 10); await type('—'); expect(day().waves[0].traffic).toEqual(['']); expect(who()).toEqual(['Hunter'])
  })
})

describe('a person deleted', () => {
  const THU = 3, off = () => waits(THU).filter(l => /taken off/.test(l[1])).map(l => l[2])
  const start = async (two = false, before = () => {}) => {
    as('saber', 8); writeSlot('3.0.0.0.p', 'rocky'); if (two) writeSlot('3.0.0.0.w', 'pike'); await tick(); before(); await tick()
    for (const [k, p] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']] as const) writeSign(THU, k, p)
    commitSetDayApproved(THU, true); expect(dayApproved(THU)).toBe(true); await tick()
  }
  it('with another week open: whoever deleted them', async () => {
    await start(); as('hunter', 10); loadWeek('20/07/2026'); expect(deletePerson('rocky')).toBe(null); await tick(); loadWeek('13/07/2026'); await tick()
    expect(DAYS[THU].waves[0].formations[0].aircraft[0].p).toBeFalsy(); expect(new Set(off())).toEqual(new Set(['Hunter']))
  })
  it('two postings out that run by themselves as the day turns: whoever set them, never whoever is signed in, whose name is on no line', async () => {
    await start(true); expect(postOut('rocky', '2026-07-16', 'delete')).toBe(true); expect(postOut('pike', '2026-07-16', 'delete')).toBe(true); await tick()
    signOut(); as('hunter', 21); const n = ELOG.rows.length; pastMidnight(); await tick()
    expect(DAYS[THU].waves[0].formations[0].aircraft[0].w).toBeFalsy(); expect(off().length).toBeGreaterThan(1); expect(new Set(off())).toEqual(new Set(['Saber']))
    const lines = ELOG.rows.slice(n); expect(lines.length).toBeGreaterThan(1); expect(lines.map(r => [r.who, r.pid])).toEqual(lines.map(() => ['', null]))
  })
  it('a posting out set before the day went out: still whoever set it', async () => {
    await start(false, () => { expect(postOut('rocky', '2026-07-16', 'delete')).toBe(true) })
    signOut(); as('hunter', 21); pastMidnight(); await tick(); expect(off().length).toBeGreaterThan(0); expect(new Set(off())).toEqual(new Set(['Saber']))
  })
  it('the day they came changed by another since: still whoever set the posting out', async () => {
    await start(); expect(postOut('rocky', '2026-07-16', 'delete')).toBe(true); await tick()
    as('hunter', 10); expect(setPostIn('rocky', '2026-07-01')).toBe(true); await tick(); expect(ELOG.rows.at(-1)).toMatchObject({ who: 'Hunter', sub: 'rocky', fld: 'posting' })
    pastMidnight(); await tick(); expect(off().length).toBeGreaterThan(0); expect(new Set(off())).toEqual(new Set(['Saber']))
  })
  it('taken off by hand before they were deleted: theirs who took them off', async () => {
    await start(); as('saber', 9); writeSlot('3.0.0.0.p', ''); await tick(); as('hunter', 10); expect(deletePerson('rocky')).toBe(null); await tick()
    expect(waits(THU).filter(l => /FCP/.test(l[0]) && /taken off/.test(l[1])).map(l => l[2])).toContain('Saber')
  })
})
