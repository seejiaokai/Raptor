// @vitest-environment jsdom
/* WHO LAST CHANGED THE BRIEF SETTING AND EACH OIL SETTING, AND WHEN ([DRAFT-COUNT-HANDOVER] step 6a part 1 — the plan
   docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/build-plan.md; design.md §6; his D4191 "remember who last
   changed each OIL setting and when", D4293 T7 the brief setting).

   The squadron's one `rules` record gains `by`: for the brief lead and each value OIL reads, the person and the time of
   the save that last moved it — `{ t, who, pid }`, the change history's own three (the name as it was then, the person's
   id under it, D1589). It is written by the `settings.rules` command itself (state/people-settings-commit.ts), from what
   the save changed, so every writer of the record keeps it. One thing on screen reads it: the brief setting's line of "To go
   out", which says who and when (D4293 T7, with the count of D4205; engine/unitswitch.ts).

   A test marked "safeguard" passed before the change too: it holds what must not move. */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { useMsqWorld, signInAs, signOut, on, mem, PID } from '../test-support/msq-world'
import { RULE_SPEC, RULE_STD, RULE_WHO_KEYS, SHIFT_HARD, VCONF, rulesLoad, rulesReset, rulesResetMem, rulesSave } from '../engine/rules'
import { oilRuleValsNow } from '../engine/oil'
import { HOOKS, store, storeBackend, unitSetting, unitSettingKey } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { DAYS } from '../engine/data'
import { ELOG, weekDates } from '../engine/editlog'
import { UNIT } from '../engine/unitview'
import { validate } from '../engine/validate'
import { dayPendingItems, setSign } from '../engine/publish'
import { globalRedo, globalUndo, undoState } from '../undo'
import { linesFor } from '../ui/changesmodel'
import { dayStatHTML } from '../ui/html'
import { pendListHTML } from '../ui/pendlist'
import { saveCut } from './cutoff'
import { reloadUnitSettings } from './people-settings-commit'
import { commitSetDayApproved, schedWrite, SCHED_TYPES } from './sched-commit'
import { initStore, notify, switchUnit } from './store'
import * as view from './view'
import { bootStorage } from '../storage/boot'
import { settingsAdapter } from '../storage/adapters'
import { MemoryBackend } from '../storage/memory'
import { SCHEMA_VERSION } from '../storage/reset'

useMsqWorld()
/* the rule values in memory are the engine's own objects: the standard again around each test */
beforeEach(() => { rulesResetMem() })
afterEach(() => { rulesResetMem() })

const T = (h: number, m: number) => new Date(2026, 6, 15, h, m, 0).getTime()
const rec = (unit = 'u142'): any => unitSetting(unit, 'rules', null)
const by = (unit = 'u142'): any => (rec(unit) || {}).by
const csOf = (pid: string) => (PEOPLE as any)[pid].cs
const mark = (who: keyof typeof PID, t: number) => ({ t, who: csOf(PID[who]), pid: PID[who] })
/* the Logic page's save (ui/LogicPage.tsx ruleApply): the values set, the record written, the checks run again */
const save = (vals: Record<string, any>) => { Object.assign(VCONF, vals); rulesSave(); validate(); notify() }

describe('the save names who moved each setting, and when', () => {
  it('one setting moved: "Full day of OIL" 6h 01m to 4h names Hunter and the time, for that setting only', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 })
    expect(by()).toEqual({ oilFullMin: mark('hunter', T(9, 12)) })
    expect(rec().v, 'the value saved beside it').toEqual({ oilFullMin: 240 })
  })

  it('a save that moves two names both', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ briefLead: 105, reportLead: 150 })
    expect(by()).toEqual({ briefLead: mark('hunter', T(9, 12)), reportLead: mark('hunter', T(9, 12)) })
  })

  it('each of the brief lead and the values OIL reads is remembered', () => {
    expect([...RULE_WHO_KEYS].sort()).toEqual(['briefLead', ...Object.keys(oilRuleValsNow())].sort())
    signInAs('hunter')
    for (const k of RULE_WHO_KEYS) save({ [k]: RULE_STD.v[k] + 10 })
    expect(Object.keys(by()).sort()).toEqual([...RULE_WHO_KEYS].sort())
  })

  it('a second person moving one setting takes that one over and leaves the other\'s name', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ briefLead: 105, oilFullMin: 240 })
    signInAs('saber'); on(15, 10, 30)
    save({ oilFullMin: 300 })
    expect(by()).toEqual({ briefLead: mark('hunter', T(9, 12)), oilFullMin: mark('saber', T(10, 30)) })
  })

  it('a save that moves neither — another rule, a hard or soft switch, or nothing at all — leaves the names as they were', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 })
    signInAs('saber'); on(15, 10, 30)
    save({ crewRest: 600 })
    expect(by(), 'after crew rest').toEqual({ oilFullMin: mark('hunter', T(9, 12)) })
    SHIFT_HARD.ground = true; rulesSave()
    expect(rec().s, 'the switch saved').toEqual({ ground: true })
    expect(by(), 'after a switch').toEqual({ oilFullMin: mark('hunter', T(9, 12)) })
    const was = JSON.stringify(rec()), step = undoState().undoLabel, depth = JSON.stringify(undoState())
    save({})
    expect(JSON.stringify(rec()), 'a save of nothing').toBe(was)
    expect(undoState().undoLabel).toBe(step)
    expect(JSON.stringify(undoState()), 'and no Undo step of its own').toBe(depth)
  })

  it('a setting never changed since the build reads blank, beside one that has been', () => {
    signInAs('hunter')
    save({ crewRest: 600 })
    expect('by' in rec(), 'no name for a rule outside the list').toBe(false)
    save({ briefLead: 105 })
    expect(by().briefLead.pid).toBe(PID.hunter)
    for (const k of RULE_WHO_KEYS) if (k !== 'briefLead') expect(by()[k], k).toBeUndefined()
  })
})

describe('Undo and Redo carry the name and time with the value', () => {
  it('Undo puts the earlier name and time back, Redo the later', () => {
    signInAs('saber'); on(15, 8, 0)
    save({ oilFullMin: 300 })
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 })
    on(15, 9, 40)
    expect(globalUndo().ok).toBe(true)
    expect(rec()).toEqual({ v: { oilFullMin: 300 }, s: {}, by: { oilFullMin: mark('saber', T(8, 0)) } })
    expect(VCONF.oilFullMin).toBe(300)
    expect(globalRedo().ok).toBe(true)
    expect(rec()).toEqual({ v: { oilFullMin: 240 }, s: {}, by: { oilFullMin: mark('hunter', T(9, 12)) } })
    expect(VCONF.oilFullMin).toBe(240)
  })

  it('Undo of the first change ever leaves it blank again, and the record gone as before it', () => {
    signInAs('hunter')
    save({ briefLead: 105 })
    expect(by().briefLead.pid).toBe(PID.hunter)
    expect(globalUndo().ok).toBe(true)
    expect(rec()).toBeNull()
    expect(globalRedo().ok).toBe(true)
    expect(by().briefLead.pid).toBe(PID.hunter)
  })
})

describe('the record is kept while it holds a name', () => {
  it('every value typed back to the standard: the value leaves, who put it back stays', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 })
    signInAs('saber'); on(15, 9, 40)
    save({ oilFullMin: RULE_STD.v.oilFullMin })
    expect(rec()).toEqual({ v: {}, s: {}, by: { oilFullMin: mark('saber', T(9, 40)) } })
  })

  it('another rule back at the standard does not drop the names either', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 }); save({ oilFullMin: RULE_STD.v.oilFullMin })
    save({ crewRest: 600 }); save({ crewRest: RULE_STD.v.crewRest })
    expect(rec()).toEqual({ v: {}, s: {}, by: { oilFullMin: mark('hunter', T(9, 12)) } })
  })
})

describe('every writer of the record keeps it', () => {
  it('a master admin saving 149\'s request cut-off leaves 149\'s "Kestrel · 09:12" on the brief setting', () => {
    signInAs('kestrel'); expect(UNIT).toBe('u149'); on(15, 9, 12)
    save({ briefLead: 105 })
    signInAs('saber'); expect(UNIT).toBe('u142'); on(15, 10, 30)
    expect(saveCut('inputs', { mode: 0, lead: 21, wd: 0, weeks: 1 }, 'u149')).toEqual({ ok: true, changed: true })
    expect(rec('u149')).toEqual({ v: { briefLead: 105, inputLead: 21 }, s: {}, by: { briefLead: mark('kestrel', T(9, 12)) } })
  })

  it('…also when that save puts the last value 149 had changed back to the standard', () => {
    signInAs('kestrel'); on(15, 9, 12)
    save({ briefLead: 105 }); save({ briefLead: RULE_STD.v.briefLead })
    signInAs('saber')
    expect(saveCut('inputs', { mode: 0, lead: 21, wd: 0, weeks: 1 }, 'u149').ok).toBe(true)
    expect(saveCut('inputs', { mode: 0, lead: RULE_STD.v.inputLead, wd: 0, weeks: 1 }, 'u149')).toEqual({ ok: true, changed: true })
    expect(rec('u149')).toEqual({ v: {}, s: {}, by: { briefLead: mark('kestrel', T(9, 12)) } })
  })

  it('the squadron on screen\'s own cut-off save keeps it too', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ briefLead: 105 })
    signInAs('saber'); on(15, 10, 30)
    expect(saveCut('sans', { mode: 0, lead: 10, wd: 0, weeks: 1 }).ok).toBe(true)
    expect(by()).toEqual({ briefLead: mark('hunter', T(9, 12)) })
  })

  it('"Reset to standard" names its presser on each value it moves; a value it does not move keeps its earlier name', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ briefLead: 105 }); save({ briefLead: RULE_STD.v.briefLead })      // back at the standard already
    save({ oilFullMin: 240, crewRest: 600 })
    signInAs('saber'); on(15, 10, 30)
    rulesReset(); rulesSave(); validate(); notify()                          // the button's own two (ui/LogicPage.tsx lgReset)
    expect(rec()).toEqual({ v: {}, s: {}, by: { briefLead: mark('hunter', T(9, 12)), oilFullMin: mark('saber', T(10, 30)) } })
    /* one press, one Undo step: the save after the reset changes nothing */
    expect(globalUndo().ok).toBe(true)
    expect(rec()).toEqual({ v: { crewRest: 600, oilFullMin: 240 }, s: {}, by: { briefLead: mark('hunter', T(9, 12)), oilFullMin: mark('hunter', T(9, 12)) } })
  })

  it('(safeguard) "Reset to standard" where no such setting was ever changed still stores nothing at all', () => {
    signInAs('hunter')
    save({ crewRest: 600 })
    rulesReset(); rulesSave()
    expect(rec()).toBeNull()
  })

  it('outside a running command a name handed in with the record is never believed: the save works it out from the values', () => {
    signInAs('hunter'); on(15, 9, 12)
    store.set('rules', { v: { oilFullMin: 240 }, s: {}, by: { oilFullMin: { t: 1, who: 'Ranger', pid: 'bane' }, briefLead: { t: 1, who: 'Ranger', pid: 'bane' } } })
    expect(by()).toEqual({ oilFullMin: mark('hunter', T(9, 12)) })
  })

  it('…also on a save that moves none of the five: the name handed in is dropped, and nothing is named', () => {
    signInAs('hunter'); on(15, 9, 12)
    store.set('rules', { v: { crewRest: 600 }, s: {}, by: { oilFullMin: { t: 1, who: 'Ranger', pid: 'bane' } } })
    expect(rec()).toEqual({ v: { crewRest: 600 }, s: {} })
  })
})

describe('each squadron has its own', () => {
  it('142\'s and 149\'s names never meet', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 })
    signInAs('kestrel'); on(15, 9, 40)
    expect(rec('u149'), '149 has none yet').toBeNull()
    save({ oilFullMin: 300 })
    expect(by('u142')).toEqual({ oilFullMin: mark('hunter', T(9, 12)) })
    expect(by('u149')).toEqual({ oilFullMin: mark('kestrel', T(9, 40)) })
  })

  it('a master admin changing 149\'s settings with 149 on screen is named in 149\'s record', () => {
    signInAs('saber'); on(15, 9, 12)
    switchUnit('u149')
    save({ debrief: 90 })
    expect(by('u149')).toEqual({ debrief: mark('saber', T(9, 12)) })
    expect(rec('u142')).toBeNull()
  })
})

describe('what the record needs besides', () => {
  it('it stands after a reload, and the next save keeps it', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 })
    rulesResetMem(); initStore(); signInAs('saber'); on(15, 10, 30)
    expect(VCONF.oilFullMin, 'the value reloaded').toBe(240)
    expect(by()).toEqual({ oilFullMin: mark('hunter', T(9, 12)) })
    save({ crewRest: 600 })
    expect(by()).toEqual({ oilFullMin: mark('hunter', T(9, 12)) })
  })

  it('…and through the app\'s own storage, opened afresh: a record of names alone is saved and read back', async () => {
    const be = new MemoryBackend(); be.seed({ settings: { schema: JSON.stringify(SCHEMA_VERSION) } })
    const open = async () => { const r = await bootStorage(be); storeBackend.impl = settingsAdapter(r.wb) as any; rulesResetMem(); rulesLoad(); return r.postman }
    signInAs('hunter'); on(15, 9, 12)
    const post = await open()
    save({ oilFullMin: 240 }); save({ oilFullMin: RULE_STD.v.oilFullMin })
    await post.flush()
    await open()
    expect(rec()).toEqual({ v: {}, s: {}, by: { oilFullMin: mark('hunter', T(9, 12)) } })
    expect(VCONF.oilFullMin).toBe(RULE_STD.v.oilFullMin)
  })

  it('an old record with no names loads as before, and only what is moved next is named', () => {
    signInAs('hunter'); on(15, 9, 12)
    mem['sqn142_' + unitSettingKey('u142', 'rules')] = JSON.stringify({ v: { oilFullMin: 240, briefLead: 105 }, s: { ground: true } })
    rulesLoad()
    expect([VCONF.oilFullMin, VCONF.briefLead, SHIFT_HARD.ground]).toEqual([240, 105, true])
    save({ briefLead: 90 })
    expect(rec()).toEqual({ v: { briefLead: 90, oilFullMin: 240 }, s: { ground: true }, by: { briefLead: mark('hunter', T(9, 12)) } })
  })

  it('a damaged name in storage is dropped, never kept or thrown on', () => {
    signInAs('hunter'); on(15, 9, 12)
    mem['sqn142_' + unitSettingKey('u142', 'rules')] = JSON.stringify({ v: { oilFullMin: 240 }, s: {}, by: { oilFullMin: 'Ranger', debrief: { t: 'noon', who: 'Ranger' }, crewRest: { t: 1, who: 'Ranger', pid: 'bane' }, fltLen: { t: 5, who: 'Ranger', pid: 7 } } })
    rulesLoad()
    save({ briefLead: 105 })
    expect(by()).toEqual({ briefLead: mark('hunter', T(9, 12)), fltLen: { t: 5, who: 'Ranger', pid: null } })
  })

  it('a stored value outside its range reads as the standard, so the next save, moving another rule, is not named for it', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 }); save({ oilFullMin: RULE_STD.v.oilFullMin })
    mem['sqn142_' + unitSettingKey('u142', 'rules')] = JSON.stringify({ ...rec(), v: { oilFullMin: 99999, debrief: -1 } })
    rulesLoad()
    expect([VCONF.oilFullMin, VCONF.debrief], 'premise: the app reads the standard').toEqual([RULE_STD.v.oilFullMin, RULE_STD.v.debrief])
    signInAs('saber'); on(15, 10, 30)
    save({ crewRest: 600 })
    expect(rec()).toEqual({ v: { crewRest: 600 }, s: {}, by: { oilFullMin: mark('hunter', T(9, 12)) } })
  })

  it('a rename moves nothing: the name as it was then, his id under it (D1589)', () => {
    signInAs('hunter'); on(15, 9, 12)
    const was = csOf(PID.hunter)
    save({ oilFullMin: 240 })
    ;(PEOPLE as any)[PID.hunter].cs = 'Renamed'
    on(15, 10, 30)
    save({ briefLead: 105 })
    expect(by().oilFullMin).toEqual({ t: T(9, 12), who: was, pid: PID.hunter })
    expect(by().briefLead).toEqual({ t: T(10, 30), who: 'Renamed', pid: PID.hunter })
  })

  it('a refused save leaves the record alone: a member of the squadron, and an admin of another', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240 })
    const was = JSON.stringify(rec())
    signInAs('ranger')
    VCONF.oilFullMin = 300; rulesSave()
    expect(JSON.stringify(rec()), 'a member').toBe(was)
    expect(by().oilFullMin.pid).toBe(PID.hunter)
    signInAs('kestrel')
    store.set(unitSettingKey('u142', 'rules'), { v: {}, s: {} })
    expect(JSON.stringify(rec()), '149\'s admin').toBe(was)
  })

  it('a save with nobody signed in leaves the setting blank, never the earlier person\'s name', () => {
    signInAs('hunter'); on(15, 9, 12)
    save({ oilFullMin: 240, briefLead: 105 })
    signOut()
    save({ oilFullMin: 300 })
    expect(rec().v.oilFullMin, 'premise: the app itself saved it').toBe(300)
    expect(by()).toEqual({ briefLead: mark('hunter', T(9, 12)) })
  })
})

describe('(safeguards) nothing else moves', () => {
  it('every Logic value saves and loads as before, and a rule outside the list stores exactly what it stored', () => {
    signInAs('hunter')
    for (const k of Object.keys(RULE_SPEC)) VCONF[k] = RULE_SPEC[k].kind === 'text' ? 'RALLY' : VCONF[k] === RULE_SPEC[k].hi ? RULE_SPEC[k].lo : RULE_SPEC[k].hi
    SHIFT_HARD.ground = true
    const want = { v: Object.fromEntries(Object.keys(RULE_SPEC).filter(k => VCONF[k] !== RULE_STD.v[k]).map(k => [k, VCONF[k]])), s: { ground: true } }
    rulesSave()
    expect({ v: rec().v, s: rec().s }).toEqual(want)
    rulesResetMem(); rulesLoad()
    expect(Object.fromEntries(Object.keys(want.v).map(k => [k, VCONF[k]]))).toEqual(want.v)
    rulesReset(); mem['sqn142_u142@rules'] = 'null'
    save({ crewRest: 600 })
    expect(mem['sqn142_u142@rules']).toBe('{"v":{"crewRest":600},"s":{}}')
  })

  it('no heading, count, list or history line differs for the name being there, but the brief setting\'s own line, which says it (D4293 T7) — a published Saturday, then an OIL setting lowered, put back and reset', () => {
    signInAs('saber')
    schedWrite(SCHED_TYPES.mutate, () => {
      const jet = (p: string) => ({ p, w: '', area: '', rmks: '', opts: {} })
      Object.assign(DAYS[5] as any, {
        waves: [{ label: 'WAVE 1', night: false, intimes: [], traffic: [], formations: [{ cs: 'VL', msn: 'BFM', to: '10:00', ld: '11:00', br: '', rl: '', aircraft: [jet('bane')] }] }],
        dutywaves: [], ground: [], allhands: [], sims: { amt: [], oft: [] },
      })
      view.afterSchedMutate()
    })
    setSign(5, 'cur', 'ignite'); setSign(5, 'sked', 'bane'); setSign(5, 'plan', 'stiff'); setSign(5, 'appr', 'pump')
    expect((commitSetDayApproved(5, true) as any).ok, 'published').not.toBe(false)
    signInAs('hunter')
    /* what a person can see: each day's heading, what waits on it and what "All changes" lists of it, and every line of the history */
    const list = (di: number) => { const d = document.createElement('div'); d.innerHTML = pendListHTML(di); return d }
    const briefWho = (d: HTMLElement) => [...d.querySelectorAll('.pl-item')].find(l => l.querySelector('.pl-where')!.textContent === 'Suggested briefs changed')?.querySelector('.pl-who')
    /* …the one place that says the name left blank, whoever is there: what it says is asked for by itself, below */
    const blanked = (di: number) => {
      const d = list(di); briefWho(d)?.replaceChildren()
      /* the lines in any order, their places in the list left out: a line with a time stands above one with none (D119) */
      const lines = [...d.querySelectorAll('.pl-item')].map(l => l.outerHTML.replace(/(data-pl(?:ix|target)=")\d+/g, '$1')).sort()
      d.querySelector('.pl-list')!.replaceChildren(); return [d.innerHTML, lines]
    }
    const said = () => { validate(); notify(); const d = list(5); return [briefWho(d)?.textContent, ...[...d.querySelectorAll('.pl-item > .pl-where')].map(w => w.textContent)] }
    const look = () => { validate(); notify(); return JSON.stringify({
      days: DAYS.map((_: any, di: number) => [dayStatHTML(di, true), dayPendingItems(di).length, blanked(di)]),
      listed: weekDates().map(day => linesFor([day]).map(l => [l.title, l.text, l.from, l.to, l.who, l.t])),
      lines: ELOG.rows.map(r => [r.lineId, r.who, r.pid, r.t, r.date, r.lbl, r.from, r.to, r.step, r.u]), undo: undoState(),
    }) }
    /* the same record with the names taken out — what was stored before this build */
    const without = <T,>(fn: () => T): T => {
      const k = 'sqn142_u142@rules', full = mem[k]
      if (full) { const r = JSON.parse(full); delete r.by; mem[k] = JSON.stringify(r) }
      reloadUnitSettings(); const out = fn()
      if (full) mem[k] = full
      reloadUnitSettings()
      return out
    }
    const lines = ELOG.rows.length
    expect(linesFor([weekDates()[5]!]).length, 'premise: Saturday has lines to list').toBeGreaterThan(0)
    on(15, 9, 12)
    save({ oilFullMin: 240, briefLead: 105 })
    expect(dayPendingItems(5).length, 'premise: Saturday has a change waiting').toBeGreaterThan(0)
    expect(without(look)).toBe(look())
    const brief = 'Suggested briefs changed', oil = 'OIL on this day · Logic values changed since it was published'
    expect(said(), 'its line names who and when, and stands by its time').toEqual([`${csOf(PID.hunter)}15/7 09:12`, brief, oil])
    expect(without(said), 'with no name kept, neither').toEqual(['', oil, brief])
    save({ oilFullMin: RULE_STD.v.oilFullMin, briefLead: RULE_STD.v.briefLead })
    expect(dayPendingItems(5).length, 'put back: nothing waits').toBe(0)
    expect(without(look)).toBe(look())
    save({ oilFullMin: 240 }); rulesReset(); rulesSave()
    expect(without(look)).toBe(look())
    expect(ELOG.rows.length, 'and no save wrote a history line').toBe(lines)
    expect(HOOKS.whoami()).toBe(csOf(PID.hunter))
  })
})
