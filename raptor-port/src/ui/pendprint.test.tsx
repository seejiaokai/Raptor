// @vitest-environment jsdom
/* WHAT A PUBLISHED DAY PRINTS, COUNTED CHANGE BY CHANGE ([DRAFT-COUNT-HANDOVER] step 2b, 26 Dec 26; his D4205, whose nine cases
   are here by number, D4208, D4293 T7). A person's printed marks, the brief setting and each warning kept with the issue were
   one lump, "What this day shows"; with the switch on (engine/unitswitch.ts) each is a change and a line of its own, worded as
   drawn on DR5 (D4295). Through the app's own doors: the Quals page's edit, Admin's archive and delete, the Logic page's save,
   publishing. The matching of warnings, case by case: engine/faceparts.test.ts.
   SAFEGUARD: passed before the change too. RED FIRST: failed before it. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { signInAs, on as clock, useMsqWorld } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { alCount, currentBind, dayCurVer, dayDelta, dayPendingItems, daySigned, daySnapOf, itemCounts, SCHED, setSign, unpublishDay, warnCallsigns } from '../engine/publish'
import { VCONF, rulesLoad, rulesResetMem, rulesSave } from '../engine/rules'
import { renameCallsign } from '../engine/slots'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { officialSliceNow, validate } from '../engine/validate'
import { CURWEEK, makeStandalone } from '../engine/waves'
import { archivePerson } from '../leavewar/sync'
import { globalRedo, globalUndo } from '../undo'
import { deletePerson } from '../state/person-delete'
import { updatePersonField } from '../state/quals-write'
import { commitPublishALDay, commitSetDayApproved } from '../state/sched-commit'
import { notify, weekStashSnap } from '../state/store'
import { setPage } from '../state/view'
import { joinWeek, splitWeek } from '../state/weekrows'
import { source } from '../testing/pendworld'
import { boardSignHTML } from './board'
import { dayHTML, dayInfoHTML } from './html'
import { pendListHTML } from './pendlist'

useMsqWorld()
const WED = 2, THU = 3, FRI = 4
const roster = PEOPLE as any, day = (di = THU): any => DAYS[di]
const items = (di = THU) => dayPendingItems(di) as any[]
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const drawn = (di = THU) => [...el(pendListHTML(di)).querySelectorAll('.pl-item')]
/* a line as a person reads it: its heading, each row under it, then who and when */
const lines = (di = THU) => drawn(di).map(l => [l.querySelector('.pl-where')!.textContent, ...[...l.querySelectorAll('.pl-chg')].map(c => c.textContent!.replace(/ +/g, ' '))])
const by = (di = THU) => drawn(di).map(l => l.querySelector('.pl-who')!.innerHTML.replace('<br>', ' '))
const said = (di = THU) => [items(di).length, lines(di)]
/* every place that says the number */
const everywhere = (di = THU) => {
  setPage('editsched')
  const n = (t?: string | null) => +(/\d+/.exec(t || '')?.[0] ?? 0), chip = '.dpend:not(.dnew):not(.dchg)'
  return [items(di).length, n(el(dayHTML(di, true, true)).querySelector(chip)?.textContent), n(el(boardSignHTML(di)).querySelector(chip)?.textContent),
    n(el(dayInfoHTML(di)).querySelector('.dip-pend')?.textContent), drawn(di).length]
}
const warnsOf = (di = THU) => (daySnapOf(di, dayCurVer(di)) as any).w.byDay.warns as any[]

const jet = (rid: string, p = '', w = '') => ({ rid, p, w, rmks: '', area: null, atime: null, opts: {} })
const line = (rid: string, cs: string, msn: string, to: string, aircraft: any[], br = '') => ({ rid, cs, msn, to, ld: to.replace(/^(\d\d)/, h => String(+h + 1).padStart(2, '0')), br, rl: '', aircraft })
/* seven bare days, three of them alike: Ranger on VL, Nomad on RU, three VIPERs, all five with no brief typed; EAGLE's is typed.
   (Ranger and Nomad are CAT C here; nobody shares a jet, so no pairing of theirs raises a warning.) */
function plain() {
  INPUTS.length = 0
  for (const id of ['bane', 'pike']) roster[id].q = 'C'
  roster.bane.sxo = false; roster.bane.quals.sxo = false
  for (const [di, d] of (DAYS as any[]).entries()) {
    Object.assign(d, { waves: [], dutywaves: [], ground: [], allhands: [], sims: { amt: [], oft: [] }, notes: [], simnotes: '', prognotes: '', dutynotes: '', grndnotes: '' })
    for (const k of ['npub', 'gwas', 'oild', 'oilev']) delete d[k]
    if (di < WED || di > FRI) continue
    const id = (s: string) => s + di
    d.waves.push({ rid: id('w'), label: 'WAVE 1', night: false, intimes: [], traffic: [], formations: [line(id('f1'), 'VL', 'BFM', '09:00', [jet(id('j1'), 'bane')]), line(id('f2'), 'RU', '', '10:00', [jet(id('j2'), 'pike')]),
      line(id('f3'), 'VIPER 1', '', '11:00', [jet(id('j3'), 'stiff')]), line(id('f4'), 'VIPER 2', '', '12:00', [jet(id('j4'), 'nact')]), line(id('f5'), 'VIPER 3', '', '13:00', [jet(id('j5'), 'pump')]),
      line(id('f6'), 'EAGLE', '', '14:00', [jet(id('j6'), 'slash')], '12:00')] })
  }
}
const FOUR: [string, string][] = [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]
const sign = (di: number) => FOUR.forEach(([role, who]) => setSign(di, role, who))
function published(before: () => void = () => {}, days = [THU]) {
  signInAs('saber')
  plain(); before()
  validate(); notify()
  for (const di of days) { sign(di); expect((commitSetDayApproved(di, true) as any).ok, 'published').not.toBe(false) }
  validate()
  for (const di of days) expect(dayDelta(di), 'as it went out').toEqual([])
  signInAs('hunter'); clock(15, 9, 12)
  setUnitsV2ForTest(true)
}
const cat = (id: string, q: string) => expect(updatePersonField(id, { cat: q })).toBeNull()
const tick = (id: string, k: string) => expect(updatePersonField(id, { tick: k })).toBeNull()
const lead = (min: number) => { VCONF.briefLead = min; rulesSave(); validate(); notify() }
const postOut = (id: string) => { expect(archivePerson(id).bad).toBeNull(); validate() }
/* a flying pair whose CATs need the CO's approval: Torch in front, Otter behind, a line of their own */
const pair = (di = THU) => () => day(di).waves[0].formations.push(line('f7', 'COBRA', '', '15:00', [jet('j7', 'ignite', 'wrangler')], '13:00'))
/* what the published version kept, as if it had gone out otherwise: the warnings of today's judgement stand as they are */
const kept = (act: (warns: any[]) => void, di = THU) => { const snap = daySnapOf(di, dayCurVer(di)) as any; act(snap.w.byDay.warns); snap.w = { ...structuredClone(snap.w), cs: warnCallsigns(snap.w) } }
const madeUp = (n: number, over: any = {}) => ({ sev: 'adv', code: 'MADE_UP', who: ['bane'], day: 'Thu', di: THU, msg: `Made up ${n}`, key: `${THU}.0.0.0.p`, ...over })

const named = (id: string, cs: string) => { expect(renameCallsign(id, cs), cs).toBe(true); validate() }

const lead0 = VCONF.briefLead
/* nothing published, and the week as the demo has it, around each test */
const week0 = JSON.stringify(DAYS)
const bare = () => {
  Object.assign(SCHED, { al: 0, pending: {}, changes: {}, added: {}, als: [], dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  DAYS.length = 0; for (const d of JSON.parse(week0)) DAYS.push(d)
}
beforeEach(() => { rulesResetMem(); bare() })
afterEach(() => { setUnitsV2ForTest(null); rulesResetMem(); VCONF.briefLead = lead0; bare() })

/* ---- the days of the build plan's golden test: what is stored of each, and what a signature binds to, written down on the
   code before this change (26 Dec 26) ---- */
const DAYS_KEPT: [name: string, before: () => void, act: () => void, stored: string][] = [
  ['one person\'s CAT', () => {}, () => cat('bane', 'B'), '179tzvc avljbd'],
  ['two people\'s CATs', () => {}, () => { cat('bane', 'B'); cat('pike', 'B') }, '179tzvc zei7us'],
  ['a CAT and SXO of one person', () => {}, () => { cat('bane', 'B'); tick('bane', 'sxo') }, '179tzvc lybdb4'],
  ['a named person posted out', () => {}, () => postOut('bane'), '179tzvc 1vp7x1x'],
  ['the brief setting', () => {}, () => lead(105), '179tzvc 1to9q0l'],
  ['a kept warning new', pair(), () => kept(w => w.splice(w.findIndex(x => x.code === 'CO_APPROVAL'), 1)), '1iymfgf 11sn7hb'],
  ['a kept warning cleared', () => {}, () => kept(w => w.push(madeUp(1))), '1fi5t30 179tzvc'],
  ['a kept warning reworded', pair(), () => kept(w => { w.find(x => x.code === 'CO_APPROVAL').msg = 'CO approval needed, once' }), 'g9qt6p 11sn7hb'],
  ['several at once', pair(), () => { cat('bane', 'B'); cat('ignite', 'D'); lead(105); kept(w => w.push(madeUp(1), madeUp(2))) }, '1m9xm3y jjlynj'],
]
describe('what is stored and signed over does not move, with the switch on or off', () => {
  it.each(DAYS_KEPT)('SAFEGUARD: %s: one stored entry, its address and fingerprints, and what a signature binds to', (_name, before, act, stored) => {
    published(before); act()
    for (const on of [false, true]) {
      setUnitsV2ForTest(on)
      const [entry, ...more] = dayDelta(THU) as any[]
      expect(more).toEqual([])
      expect([entry.addr, entry.kind]).toEqual([`warn:${THU}`, 'warn'])
      expect(`${entry.from} ${entry.to}`).toBe(stored)
      expect((currentBind(THU) as any).pd).toBe(`warn:3␟warn␟${entry.from}␟${entry.to}`)
    }
  })
  it('SAFEGUARD: the four sign-offs of a day signed before the change fall by it, and stand again when it is put back', () => {
    published()
    sign(THU); expect(daySigned(THU)).toBe(true)
    cat('bane', 'B')
    for (const on of [false, true]) { setUnitsV2ForTest(on); expect(daySigned(THU)).toBe(false) }
    cat('bane', 'C')
    for (const on of [false, true]) { setUnitsV2ForTest(on); expect([daySigned(THU), items()]).toEqual([true, []]) }
  })
  it.each(DAYS_KEPT)('SAFEGUARD: switch off, %s: 1 pending, under its older words', (_name, before, act) => {
    published(before); act()
    setUnitsV2ForTest(false)
    expect(everywhere()).toEqual([1, 1, 1, 1, 1])
    expect(el(pendListHTML(THU)).textContent).toMatch(/What this day shows|suggested lead| · (CAT|posted out)|(new|cleared|changed)$/)
  })
})

describe('his nine cases (D4205), the number and the lines', () => {
  it('SAFEGUARD: 1. Ranger\'s CAT: 1, as it read before', () => {
    published(); cat('bane', 'B')
    expect(said()).toEqual([1, [['Ranger · CAT', 'C → B']]])
    expect(by()).toEqual(['Hunter 15/7 09:12'])
    expect(everywhere()).toEqual([1, 1, 1, 1, 1])
  })
  it('RED FIRST: 2. his CAT and his SXO: 1, both on his line', () => {
    published(); cat('bane', 'B'); clock(15, 9, 30); tick('bane', 'sxo')
    expect(said()).toEqual([1, [['Ranger', 'CAT · C → B', 'SXO · no → yes']]])
    expect(by(), 'the later of the two').toEqual(['Hunter 15/7 09:30'])
  })
  it('RED FIRST: 2. all his marks go together, the seat and the ground-crew flag among them: 1', () => {
    published(); Object.assign(roster.bane, { q: 'IW', seat: 'RCP', pers: true, sxo: true }); validate()
    expect(lines()[0]).toEqual(['Ranger', 'CAT · C → IW', 'Seat · FCP → RCP', 'Ground crew · no → yes', 'SXO · no → yes'])
    expect(items().filter(x => x.unit.aspect === 'print')).toHaveLength(1)
  })
  it('RED FIRST: 3. Ranger\'s and Nomad\'s CATs: 2, a line each, the latest first', () => {
    published(); cat('bane', 'B'); clock(15, 9, 15); cat('pike', 'A')
    expect(said()).toEqual([2, [['Nomad · CAT', 'C → A'], ['Ranger · CAT', 'C → B']]])
    expect(by()).toEqual(['Hunter 15/7 09:15', 'Hunter 15/7 09:12'])
    expect(everywhere()).toEqual([2, 2, 2, 2, 2])
  })
  it('RED FIRST: 4. Ranger named on the day and posted out: 1; still 1 with his CAT', () => {
    published(); postOut('bane')
    expect(said()).toEqual([1, [['Ranger', 'Posted out']]])
    roster.bane.q = 'B'; validate()
    expect(said()).toEqual([1, [['Ranger', 'Posted out', 'CAT · C → B']]])
  })
  it('RED FIRST: 5. the brief setting: 1 for the day, naming the five flights with no brief typed, who and when', () => {
    published(); lead(105)
    expect(said()).toEqual([1, [['Suggested briefs changed', 'Brief before take-off · 2h20 → 1h45', 'VL BFM, RU, VIPER 1, VIPER 2, VIPER 3']]])
    expect(by()).toEqual(['Hunter 15/7 09:12'])
    expect(everywhere()).toEqual([1, 1, 1, 1, 1])
  })
  it('RED FIRST: 6. a kept warning new: 1', () => {
    published(pair()); DAYS_KEPT[5]![2]()
    expect(said()).toEqual([1, [['Torch, Otter', 'CO approval needed: CAT C pilot Torch & CAT D WSO Otter on COBRA (T/O 15:00) · appeared']]])
    expect(by(), 'nobody made it: nobody is named').toEqual([''])
  })
  it('RED FIRST: 7. a kept warning cleared: 1, under today\'s callsign', () => {
    published(); kept(w => w.push(madeUp(1, { msg: 'Conflict for Ranger' })))
    expect(said()).toEqual([1, [['Ranger', 'Conflict for Ranger · cleared']]])
    named('bane', 'Jupiter')
    expect(said(), 'a rename changes no count (his D4205)').toEqual([1, [['Jupiter', 'Conflict for Jupiter · cleared']]])
  })
  it('a warning that names nobody and is a full sentence: headed "Warning", its full stop left out before what became of it', () => {
    published(); kept(w => w.push(madeUp(1, { who: [], msg: 'No times yet, so no OIL can be worked out.' })))
    expect(said()).toEqual([1, [['Warning', 'No times yet, so no OIL can be worked out · cleared']]])
  })
  it('RED FIRST: 7. two who have taken each other\'s callsign since stay themselves in a cleared warning\'s words', () => {
    published(); kept(w => w.push(madeUp(1, { who: ['bane', 'pike'], msg: 'Ranger in front of Nomad' })))
    named('bane', 'Jupiter'); named('pike', 'Ranger'); named('bane', 'Nomad')
    expect(said()).toEqual([1, [['Nomad, Ranger', 'Nomad in front of Ranger · cleared']]])
  })
  it('RED FIRST: 8. a kept warning reworded: 1, never 2, in today\'s words', () => {
    published(pair()); DAYS_KEPT[7]![2]()
    expect(said()).toEqual([1, [['Torch, Otter', 'CO approval needed: CAT C pilot Torch & CAT D WSO Otter on COBRA (T/O 15:00) · changed']]])
  })
  it.each([[2], [3]])('RED FIRST: 8. a kept warning on %i trainees that loses one of them, by his CAT: 2 for the day, his CAT and the one warning', n => {
    const two = ['bapster', 'haowen', 'casper'].slice(0, n), was = JSON.stringify(two.map(id => roster[id]))
    try {
      published(() => { two.forEach(id => { roster[id].q = 'OCU'; roster[id].seat = 'FCP' }); day().waves[0].formations.push(line('f9', 'COBRA', '', '15:00', two.map((id, i) => jet('k' + i, id)), '13:00')) })
      expect(warnsOf().filter(w => w.code === 'OCU_NO_IP').map(w => w.who)).toEqual([two])
      cat('haowen', 'D')
      const left = two.filter(id => id !== 'haowen').map(id => roster[id].cs)
      expect(said()).toEqual([2, [['Talisman · CAT', 'OCU → D'], [left.join(', '), 'OCU with no IP: COBRA (T/O 15:00) · changed']]])
      expect(everywhere()).toEqual([2, 2, 2, 2, 2])
    } finally { JSON.parse(was).forEach((p: any, i: number) => Object.assign(roster[two[i]!], p)) }
  })
  it('RED FIRST: 9. Ranger\'s and Nomad\'s CATs on three published days: 2 on each of them', () => {
    published(() => {}, [WED, THU, FRI]); cat('bane', 'B'); cat('pike', 'B')
    for (const di of [WED, THU, FRI]) expect(everywhere(di), String(di)).toEqual([2, 2, 2, 2, 2])
    sign(THU); commitPublishALDay(THU); validate()
    expect([WED, THU, FRI].map(di => items(di).length), 'each issue takes in its own day').toEqual([2, 0, 2])
  })
})

describe('added together (D4205, D4208)', () => {
  it('RED FIRST: a CAT that also raises a kept warning: 2; that rewords one: 2', () => {
    published(pair()); cat('ignite', 'D')
    expect(said()).toEqual([2, [['Torch · CAT', 'C → D'], ['Torch, Otter', 'CO approval needed: CAT D pilot Torch & CAT D WSO Otter on COBRA (T/O 15:00) · changed']]])
    cat('ignite', 'B')
    expect(lines()).toEqual([['Torch · CAT', 'C → B'], ['Torch, Otter', 'CO approval needed: CAT C pilot Torch & CAT D WSO Otter on COBRA (T/O 15:00) · cleared']])
  })
  it('RED FIRST: an edit worth one beside three kept warnings: 4', () => {
    published(); kept(w => w.push(madeUp(1), madeUp(2, { code: 'OTHER' }), madeUp(3, { who: ['pike'] })))
    day().waves[0].formations[0].to = '09:30'; validate()
    expect(items().map(x => x.unit.aspect).sort()).toEqual(['kept', 'kept', 'kept', 'when'])
  })
  it('RED FIRST: two people, the setting and a kept warning at once: 4, the rings and flags of the warning adding nothing', () => {
    published(pair()); cat('bane', 'B'); cat('ignite', 'D'); lead(120)
    expect(items().map(x => x.unit.aspect).sort()).toEqual(['brief', 'kept', 'print', 'print'])
    expect(everywhere()).toEqual([4, 4, 4, 4, 4])
    expect(itemCounts(items())).toMatchObject({ total: 4, warn: 4, chg: 0 })
  })
  it('SAFEGUARD: a live warning is neither kept nor counted: a WSO\'s category in the front seat counts for the CAT alone', () => {
    published(); roster.bane.q = 'IW'; validate()
    expect((officialSliceNow(THU) as any).byDay.warns.some((w: any) => w.code === 'QUAL')).toBe(false)
    expect(items()).toHaveLength(1)
  })
  it('RED FIRST: two SANS crew on one sim, one of them no longer SANS: 2, his line and his warning cleared', () => {
    published(() => {
      for (const id of ['bane', 'pike']) { roster[id].san = true; roster[id].quals.san = true }
      day().sims.oft = [{ rid: 's1', label: 'EP-9', str: '16:00', end: '17:00', rmks: '', p: 'bane', w: '', more: ['pike'] }]
      day().waves[0].formations = []
    })
    expect(warnsOf().map(w => [w.code, w.who, w.msg])).toEqual(['bane', 'pike'].map(id => ['SANS_AVAIL', [id], 'SANS: no availability filed for today. Planned on OFT EP-9 16:00–17:00']))
    tick('pike', 'san')
    expect(said()).toEqual([2, [['Nomad · SANS', 'yes → no'], ['Nomad', 'SANS: no availability filed for today. Planned on OFT EP-9 16:00–17:00 · cleared']]])
  })
})

describe('what is kept out, as before', () => {
  it('SAFEGUARD: a deleted person is not compared: his CAT and his posting say nothing; the seat he left is the change', () => {
    published(); cat('bane', 'B')
    expect(items()).toHaveLength(1)
    expect(deletePerson('bane')).toBeNull(); validate()
    expect(items().map(x => x.unit.aspect)).toEqual(['who'])
  })
  it('RED FIRST: one only in the ALL AVAIL crowd has no "posted out"; his CAT counts, for he is drawn there', () => {
    const SAT = 5, crowd = HOOKS.oilSentinel
    HOOKS.oilSentinel = () => ['dj', 'slipway']
    try {
      published(() => { day(SAT).ground.push({ rid: 'g1', prog: 'BRIEF', str: '08:00', end: '09:00', rmks: '', who: 'allavail', more: [] }) }, [SAT])
      const { dj } = (daySnapOf(SAT, dayCurVer(SAT)) as any).pa
      expect([dj.q, 'archived' in dj], 'premise: kept as one of the crowd').toEqual(['A', false])
      roster.dj.archived = true; validate()
      expect(items(SAT)).toEqual([])
      cat('dj', 'B'); cat('slipway', 'B')
      expect(lines(SAT)).toEqual([['Ace · CAT', 'A → B'], ['Drifter · CAT', 'A → B']])
    } finally { HOOKS.oilSentinel = crowd }
  })
  it('SAFEGUARD: SANS is read on the day\'s own date: a tick from Friday says nothing on Thursday and counts on Friday', () => {
    published(() => {}, [THU, FRI]); clock(17, 9, 0); tick('bane', 'san')
    expect([items(THU).length, items(FRI).some(x => x.unit.aspect === 'print')]).toEqual([0, true])
  })
  it('a callsign renamed beside another printed change adds nothing, though a kept warning names him', () => {
    published(pair()); cat('bane', 'B'); named('ignite', 'Jupiter')
    expect(said()).toEqual([1, [['Ranger · CAT', 'C → B']]])
  })
  it('one no longer posted out, and one gone from the roster outright, each in his own words; a warning on him keeps the name it went out with', () => {
    published(); const snap = daySnapOf(THU, dayCurVer(THU)) as any
    snap.pa.bane.archived = true
    expect(said()).toEqual([1, [['Ranger', 'No longer posted out']]])
    snap.pa.bane.archived = false; snap.pa.ghost = { ...snap.pa.bane }
    kept(w => w.push(madeUp(1, { who: ['ghost'], msg: 'Gone' }))); snap.w.cs = { ...snap.w.cs, ghost: 'Phantom' }
    expect(lines().map(l => l.at(-1))).toEqual(['No longer on the roster', 'Gone · cleared'])
    expect(lines()[1]![0]).toBe('Phantom')
  })
  it('SAFEGUARD: a callsign renamed is no change', () => {
    published(pair()); named('ignite', 'Jupiter')
    expect([items(), dayDelta(THU)]).toEqual([[], []])
  })
  it('SAFEGUARD: one who is on the day only through SANS availability, his SANS date moved: said once, by the availability', () => {
    published(() => {
      roster.dj.san = true
      INPUTS.push({ iid: 'sa', person: 'dj', people: [{ p: 'dj' }], type: 'SANS Availability', date: 'Jul 16', yr: 2026, allday: true, s: null, e: null, remarks: '', acc: '', by: 'dj', at: 1, sans: { f: true, o: true, a: true } } as any)
    })
    const snap = daySnapOf(THU, dayCurVer(THU)) as any
    if (!snap.pa.dj) throw new Error('premise: he is on the day')
    roster.dj.sanFrom = '2026-07-18'; validate()
    expect(items().filter(x => x.unit.aspect === 'print')).toEqual([])
    delete roster.dj.sanFrom; roster.dj.san = false
  })
  it('SAFEGUARD: a stored difference that nothing names still counts 1, in its older words: never 0 beside a day that can be published', () => {
    published(); (daySnapOf(THU, dayCurVer(THU)) as any).w = { ...(daySnapOf(THU, dayCurVer(THU)) as any).w, sev: { bane: 'adv' } }
    expect(dayDelta(THU)).toHaveLength(1)
    expect(said()).toEqual([1, [['What this day shows', 'changed']]])
  })
  it('RED FIRST: rings that differ beside a person\'s CAT add nothing', () => {
    published(); cat('bane', 'B'); cat('pike', 'B'); (daySnapOf(THU, dayCurVer(THU)) as any).w = { ...(daySnapOf(THU, dayCurVer(THU)) as any).w, sev: { bane: 'adv' } }
    expect(items()).toHaveLength(2)
  })
})

describe('the brief setting\'s line (DR5: brief-by, brief-anon, brief-long)', () => {
  it('SAFEGUARD: a setting last changed before the record was kept, or by nobody signed in: no name and no time, never "earlier"', () => {
    published(); VCONF.briefLead = 105; validate()
    expect(by()).toEqual([''])
  })
  it('RED FIRST: who changed it LAST, and when; another setting changed since does not take the name', () => {
    published(); lead(105); clock(15, 10, 5); lead(120); signInAs('saber'); clock(15, 11, 0); VCONF.crewRest = 600; rulesSave(); validate()
    expect(lines()[0]!.slice(0, 2)).toEqual(['Suggested briefs changed', 'Brief before take-off · 2h20 → 2h'])
    expect(by()).toEqual(['Hunter 15/7 10:05'])
  })
  it('SAFEGUARD: put back, it is nothing waiting', () => {
    published(); lead(105); lead(lead0)
    expect([items(), dayDelta(THU)]).toEqual([[], []])
  })
  const many = (n: number) => () => { day().waves[0].formations = Array.from({ length: n }, (_, i) => line('m' + i, `VIPER ${i + 1}`, '', '09:00', [jet('n' + i)])) }
  it('RED FIRST: five flights are all named; six or more: three, how many more, and the line opens to every one', () => {
    published(many(5)); lead(105)
    expect([lines()[0]![2], drawn()[0]!.querySelector('details, summary, .pl-more')]).toEqual(['VIPER 1, VIPER 2, VIPER 3, VIPER 4, VIPER 5', null])
    bare(); rulesResetMem()
    published(many(6)); lead(105)
    expect([lines()[0]![2], drawn()[0]!.tagName], 'exactly six').toEqual(['VIPER 1, VIPER 2, VIPER 3 and 3 more', 'DETAILS'])
    bare(); rulesResetMem()
    published(many(12)); lead(105)
    expect(lines()[0]).toEqual(['Suggested briefs changed', 'Brief before take-off · 2h20 → 1h45', 'VIPER 1, VIPER 2, VIPER 3 and 9 more'])
    const it = drawn()[0] as HTMLDetailsElement
    expect([it.tagName, it.open, it.firstElementChild!.tagName]).toEqual(['DETAILS', false, 'SUMMARY'])
    expect([...it.querySelector('.pl-all')!.children].map(c => c.textContent)).toEqual(['Flights', Array.from({ length: 12 }, (_, i) => `VIPER ${i + 1}`).join(' · ')])
    expect(items()).toHaveLength(1)
  })
  it('RED FIRST: a flight that prints no suggested brief is not named: one with a brief typed, one with no take-off, a standby line', () => {
    published(() => {
      const sc: any = makeStandalone('sc'); sc.rid = 'sc'; sc.formations.forEach((f: any, i: number) => { f.rid = 'scf' + i; f.br = ''; f.to = '08:00' })
      day().waves.push(sc)
    })
    lead(105)
    expect(lines()[0]![2]).toBe('VL BFM, RU, VIPER 1, VIPER 2, VIPER 3')
    day().waves[0].formations[1].to = ''; validate()
    expect(lines().find(l => l[0] === 'Suggested briefs changed')![2], 'its take-off gone since').toBe('VL BFM, VIPER 1, VIPER 2, VIPER 3')
  })
  it('RED FIRST: a flight given a typed brief since, or taken off, is a change of its own and named no more under the setting', () => {
    published(); lead(105); day().waves[0].formations[0].br = '06:40'; day().waves[0].formations.splice(1, 1); validate()
    expect(items().map(x => x.unit.aspect).sort()).toEqual(['brief', 'remove', 'when'])
    expect(lines().find(l => l[0] === 'Suggested briefs changed')![2]).toBe('VIPER 1, VIPER 2, VIPER 3')
    for (const f of day().waves[0].formations) f.br ||= '08:00'
    validate()
    expect(items().some(x => x.unit.aspect === 'brief'), 'the setting then changes no time this day prints').toBe(false)
    expect(items()).toHaveLength(5)
  })
  it('SAFEGUARD: a setting that moves no printed time, and nothing else waiting: 1, never 0 beside what is stored', () => {
    published(); lead(105)
    /* (a version kept from before the rows had ids: its flights cannot be matched to today's, so none can be named) */
    for (const d of [day(), (daySnapOf(THU, dayCurVer(THU)) as any).d]) for (const f of d.waves[0].formations) delete f.rid
    validate()
    expect(dayDelta(THU)).toHaveLength(1)
    expect(items()).toHaveLength(1)
  })
  it('no flight has a take-off: no brief is printed, so the setting is no change of the day at all (R2-9, 28 Dec 26; D98, D4205)', () => {
    /* (an empty line may stand on a day that goes out. Until 28 Dec 26 this read 1) */
    published(); lead(105)
    for (const d of [day(), (daySnapOf(THU, dayCurVer(THU)) as any).d]) for (const f of d.waves[0].formations) f.to = ''
    validate()
    expect([dayDelta(THU), items()]).toEqual([[], []])
  })
  it('a setting that moves no printed time, beside a warning hidden since: the hide alone', () => {
    published(); lead(105)
    for (const f of day().waves[0].formations) f.br ||= '08:00'
    validate()
    const alone = items().map(x => x.unit.aspect)
    expect(alone).not.toContain('brief')
    for (const d of [day(), (daySnapOf(THU, dayCurVer(THU)) as any).d]) for (const f of d.waves[0].formations) { f.br = ''; delete f.rid }
    validate()
    expect(items().map(x => x.unit.aspect)).toEqual(['brief'])
    const hides = HOOKS.hideNow
    try {
      HOOKS.hideNow = () => [{ k: 'k1', on: true, code: 'MADE_UP', who: ['bane'], msg: 'Made up', sev: 'adv' }]
      expect(items().map(x => x.axis)).toEqual(['hide'])
    } finally { HOOKS.hideNow = hides }
  })
  it('RED FIRST: a flight renamed since is called what it is called now', () => {
    published(); lead(105); day().waves[0].formations[0].cs = 'TALON'; validate()
    expect(lines().find(l => l[0] === 'Suggested briefs changed')![2]).toBe('TALON BFM, RU, VIPER 1, VIPER 2, VIPER 3')
  })
})

describe('the amendment, a reload, a second amendment, an Undo', () => {
  it('RED FIRST: the amendment stores what "To go out" showed at the press, his seat taken off since; the same after a reload and after AL2', () => {
    published(pair()); cat('bane', 'B'); cat('pike', 'B'); cat('ignite', 'D')
    day().waves[0].formations[0].aircraft[0].p = ''; validate()
    const n = items().length, split = itemCounts(items())
    expect(n, 'two CATs, his seat, a third CAT and the warning it reworded').toBe(5)
    sign(THU); commitPublishALDay(THU); validate()
    const al = () => (SCHED.als as any[]).find(a => a.di === THU && a.seq === 1)
    expect([alCount(al()), al().ukinds, al().uv, items()]).toEqual([5, split, 2, []])
    const b = JSON.parse(weekStashSnap()), again = joinWeek(splitWeek(b, String(CURWEEK)), String(CURWEEK)) as any
    expect([alCount(again.a[0]), again.a[0].ukinds]).toEqual([5, split])
    cat('pike', 'A'); cat('ignite', 'C')
    expect(items()).toHaveLength(3)
    sign(THU); commitPublishALDay(THU); validate()
    expect([alCount(al()), (SCHED.als as any[]).map(a => a.units), items()]).toEqual([5, [5, 3], []])
    setUnitsV2ForTest(false)
    expect(alCount(al()), 'read by a build with the switch off').toBe(5)
  })
  it('RED FIRST: Undo of a CAT takes its line away and Redo brings it back; the other person\'s stays', () => {
    published(); cat('bane', 'B'); cat('pike', 'B')
    expect(globalUndo().ok).toBe(true); validate()
    expect(lines()).toEqual([['Ranger · CAT', 'C → B']])
    expect(globalRedo().ok).toBe(true); validate()
    expect(items()).toHaveLength(2)
  })
  it('RED FIRST: taken back to draft and published again, the day prints today\'s marks and nothing waits', () => {
    published(); cat('bane', 'B'); cat('pike', 'B'); expect(items()).toHaveLength(2)
    unpublishDay(THU); validate(); expect(items()).toEqual([])
    sign(THU); commitSetDayApproved(THU, true); validate(); expect(items()).toEqual([])
  })
  it('RED FIRST: the setting is kept by the save: after a reload of the Logic record the line and its name are the same', () => {
    published(); lead(105); const was = [lines(), by()]
    rulesResetMem(); rulesLoad(); validate()
    expect([lines(), by()]).toEqual(was)
    expect(by()).toEqual(['Hunter 15/7 09:12'])
  })
})

it('RED FIRST: what a person typed is escaped wherever these lines draw it', () => {
  const BAD = '<img src=x>'
  published(() => { day().waves[0].formations = Array.from({ length: 7 }, (_, i) => line('m' + i, BAD, BAD, '09:00', [jet('n' + i, i ? '' : 'bane')])) })
  named('bane', BAD)
  cat('bane', 'B'); lead(105); kept(w => w.push(madeUp(1, { msg: BAD })))
  expect(items()).toHaveLength(3)
  expect(el(pendListHTML(THU)).querySelector('img')).toBeNull()
  expect(el(pendListHTML(THU)).textContent).toContain(BAD)
})

/* the count written apart from the code, from the rulings: the version's own record of who and what it printed beside the roster,
   the setting and the judgement of today. A warning's words are taken as they stand: nobody is renamed on these days. */
function apart(di: number): number {
  const snap = daySnapOf(di, dayCurVer(di)) as any, now = (officialSliceNow(di) as any).byDay?.warns || []
  const marks = (p: any) => [p.q ?? null, p.seat ?? null, !!p.pers, !!p.san, !!p.sxo].join()
  const people = Object.keys(snap.pa).filter(id => marks(snap.pa[id]) !== marks(roster[id]) || (('archived' in snap.pa[id]) && !!snap.pa[id].archived !== !!roster[id].archived)).length
  const briefs = snap.rv.briefLead !== VCONF.briefLead && snap.d.waves.some((w: any) => !w.standalone && w.formations.some((f: any) => !f.br && f.to)) ? 1 : 0
  const text = (w: any) => JSON.stringify([w.sev, w.code, w.who, w.msg, w.key ?? null, w.items ?? null]), left = now.map(text) as string[], tally = new Map<string, [number, number]>()
  const add = (w: any, side: 0 | 1) => { const k = JSON.stringify([w.code, [...w.who].sort(), [...(w.items || [])].sort()]), t = tally.get(k) ?? [0, 0]; t[side]++; tally.set(k, t) }
  const gone = snap.w.byDay.warns.filter((w: any) => { const i = left.indexOf(text(w)); if (i < 0) return true; left.splice(i, 1); return false })
  gone.forEach((w: any) => add(w, 0)); left.forEach(t => { const [, code, who, , , its] = JSON.parse(t); add({ code, who, items: its }, 1) })
  return people + briefs + [...tally.values()].reduce((n, [a, b]) => n + Math.max(a, b), 0)
}
it('RED FIRST: on made-up days the number is the one a count written apart gives, a line each, and never 0 beside what is stored', () => {
  published(() => { pair()(); day().waves[0].formations.push(line('f8', 'HAWK', '', '15:00', [jet('j8', 'casper', 'badger')], '13:00')) })
  const snap = daySnapOf(THU, dayCurVer(THU)) as any, clean = structuredClone(snap.w), at = JSON.stringify(PEOPLE), numbers = new Map<number, number>()
  const ids = Object.keys(snap.pa)
  for (let seed = 0; seed < 250; seed++) {
    const { rnd, pick } = source(seed)
    for (const id of ids) Object.assign(roster[id], JSON.parse(at)[id])
    snap.w = structuredClone(clean); VCONF.briefLead = rnd(3) ? lead0 : 60 + 15 * rnd(6)
    for (let n = rnd(5); n > 0; n--) {
      const p = roster[pick(ids)]
      switch (rnd(5)) {
        case 0: p.q = pick(['D', 'C', 'B', 'A', 'OCU']); break
        case 1: p.sxo = !p.sxo; break
        case 2: p.archived = !p.archived; break
        case 3: p.san = !p.san; break
        default: p.q = pick(['C', 'D'])
      }
    }
    const w = snap.w.byDay.warns as any[]
    for (let n = rnd(4); n > 0; n--) switch (rnd(4)) {
      case 0: if (w.length) w.splice(rnd(w.length), 1); break
      case 1: if (w.length) pick(w).msg += ', once'; break
      case 2: w.push(madeUp(rnd(2), rnd(2) ? { items: [pick(['a', 'b']), 'c'] } : {})); break
      default: if (w.length) w.push(structuredClone(pick(w)))
    }
    validate()
    const want = apart(THU), list = items(), stored = dayDelta(THU)
    numbers.set(want, (numbers.get(want) ?? 0) + 1)
    if (want) expect(list, `seed ${seed}: ${JSON.stringify(list.map(x => [x.unit.item, x.unit.aspect]))}`).toHaveLength(want)
    expect(list.length === 0, `seed ${seed}`).toBe(stored.length === 0)
    expect(drawn(), `seed ${seed}`).toHaveLength(list.length)
    expect(new Set(list.map(x => x.unit.item)).size, `seed ${seed}: each its own`).toBe(list.length)
    setUnitsV2ForTest(false); expect(items().length, `seed ${seed}, off`).toBe(stored.length); setUnitsV2ForTest(true)
  }
  Object.assign(PEOPLE, JSON.parse(at))
  expect(Math.max(...numbers.keys())).toBeGreaterThan(5)
  expect(numbers.size).toBeGreaterThan(6)
}, 60000)
