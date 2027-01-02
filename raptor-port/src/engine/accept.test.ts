/* The accept workflow and the per-section scheduler notes (owner request,
   Aug 26). A personal input is what aircrew SUBMITTED; it only becomes part of
   the issued programme when a scheduler accepts it. */
import { beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { INPUTS, isPersonal, isUnavail, inpLabel, inpId } from './inputs'
import { collectEvents } from './events'
import { isSpecial } from './people'
import { acceptInput, unacceptInput, inpKey, slotVal, txtGet, txtSet } from './slots'
import { keyDay } from './keys'
import { dayKeys } from './restore'
import { SCHED, signOf, setDayApproved, publishALDay, protectedWeek, dayHasChanges, dayDiscardCount, dayPendingItems, dayFilingFingerprint } from './publish'
import { makeStandalone } from './waves'
import { validate } from './validate'
import { HOOKS } from './hooks'
import { ridKey } from './rowids'


const rk = (k: string) => ridKey(k, DAYS)
const DSNAP = JSON.stringify(DAYS)
const ISNAP = JSON.stringify(INPUTS)

beforeEach(() => {
  const d = JSON.parse(DSNAP); DAYS.length = 0; d.forEach((x: any) => DAYS.push(x))
  const i = JSON.parse(ISNAP); INPUTS.length = 0; i.forEach((x: any) => INPUTS.push(x))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.al = 0
  validate()
})

const findInp = (t: string) => INPUTS.find((x: any) => x.type === t && x.date === 'Jul 13')
/* the row an accepted input landed on: it stands at its time, not at the foot (D4882) */
const landedAt = (inp: any) => DAYS[0].ground.findIndex((g: any) => g.src === inp.iid)
const landed = (inp: any) => DAYS[0].ground[landedAt(inp)]
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }

describe('an unsupported (protected) week refuses input landings/removals (P2-IMPL-03)', () => {
  it('acceptInput and unacceptInput refuse while the loaded book is unsupported — the frozen day is not mutated', () => {
    /* land a row while the book is CURRENT, then flip the book to a PRE-Phase-2
       (unsupported → read-only) shape and confirm the schedule cannot be mutated
       through the input paths despite the quarantine. */
    const inp = findInp('Meeting')!
    expect(acceptInput(0, inp, 'g')).toBe(true)
    const n = DAYS[0].ground.length
    SCHED.amV = undefined
    SCHED.cur = { 0: 'orig' }
    try {
      expect(protectedWeek()).toBe(true)
      // an already-landed row cannot be unaccepted (would splice the frozen day)
      expect(unacceptInput(0, inp), 'no removal from a quarantined week').toBe(false)
      expect(DAYS[0].ground.length, 'the ground row stays put').toBe(n)
      // and a fresh landing is refused too — no new ground row pushed
      const other = INPUTS.find((x: any) => isPersonal(x.type) && !x.acc && x.date === 'Jul 13')
      if (other) {
        expect(acceptInput(0, other, 'g'), 'no new landing onto a quarantined week').toBe(false)
        expect(DAYS[0].ground.length).toBe(n)
        expect(other.acc).toBeUndefined()
      }
    } finally { SCHED.amV = 1; SCHED.cur = {} }
  })
})

/* TURNED 1 Jan 27 (his "Yes" to Question 8, changing D98): from 25 Sep 26 a load put back what the version had filed too, so a filing
   was an edit it replaced and "Discard N edits" counted it. A load leaves every filed input as it is now, so it counts none. */
describe('recovery discard count never counts a filing: a load leaves it', () => {
  it('a filing-only change is publishable, and is no edit the load replaces', () => {
    const inp = findInp('Meeting')!                 // covers Jul 13 (day 0)
    expect(acceptInput(0, inp, 'u')).toBe(true)      // file the person unavailable
    sign(0); setDayApproved(0, true)                 // freezes the filing fingerprint with 'u'
    expect(dayHasChanges(0)).toBe(false)
    expect(unacceptInput(0, inp)).toBe(true)         // unfile → acc 'r': a filing-only change
    expect(inp.acc).toBe('r')
    expect(dayHasChanges(0), 'still publishable — the filing IS a real divergence').toBe(true)
    expect(dayDiscardCount(0), 'the load leaves the filing').toBe(0)
  })
})

describe('accepting a personal input', () => {
  it('promotes it into the ground programme as a real row', () => {
    const inp = findInp('Meeting')!
    expect(inp).toBeTruthy()
    const before = DAYS[0].ground.length
    expect(acceptInput(0, inp, 'g')).toBe(true)
    expect(DAYS[0].ground.length).toBe(before + 1)
    const row = landed(inp)
    /* who is the stable person ID since ARCH-STACK 1C, like every other person
       write — the renderers resolve id→cs (whoId). Title is the bare type; the
       submitter's remarks travel to the row's own rmks cell. */
    expect(row.who).toBe('vinci')
    expect(row.prog).toBe('MEETING')
    expect(row.rmks, "the remark as printed: the typed words, then its date (D948)").toBe(`${inp.remarks}`)   // a one-day duty or commitment prints no date (owner D951, D953)
    expect(row.str).toBe('09:00')            // 540 minutes from midnight
    expect(row.end).toBe('17:00')
    expect(inp.acc).toBe('g')
  })

  /* owner audit, 15 Aug 26 — every OTHER new ground row gets the ~6s blue box
     (markStructuralAdd fires HOOKS.flashAdded); an accepted input used to
     call trackStructuralAdd directly and never fired it. The key has to be
     the row's first FIELD (gr:di.ri.prog), the same one board.ts's own
     "+ Item" flashes — that is what the row's <input> wears as data-bfld;
     the bare g:di.ri row address matches no element for paintFreshAdds to
     find. */
  it('fires the same flash every board add fires, on the row\'s first field', () => {
    const flashed: any[] = []
    const orig = HOOKS.flashAdded
    HOOKS.flashAdded = (k: any) => flashed.push(k)
    try {
      const inp = findInp('Meeting')!
      expect(acceptInput(0, inp, 'g')).toBe(true)
      const ri = landedAt(inp)
      expect(flashed).toEqual([rk(`gr:0.${ri}.prog`)])   // by the row's own id, so that a row that moves keeps its ring
      expect(SCHED.added[rk(`gr:0.${ri}.prog`)]).toBe(1)
    } finally { HOOKS.flashAdded = orig }
  })

  /* ARCH-STACK 1C: the landed row stores the stable ID (`inp.person`), even when
     the id and callsign diverge ('haowen' → cs 'Talisman'). The renderers resolve
     id→cs, and slotVal reads the id back — a rename now moves nothing. */
  it('stores the id even when it differs from the callsign', () => {
    INPUTS.push({ person: 'haowen', date: 'Jul 13', allday: false, s: 600, e: 660, type: 'Appointment', remarks: 'x' })
    const inp = INPUTS[INPUTS.length - 1]
    expect(acceptInput(0, inp, 'g')).toBe(true)
    const ri = landedAt(inp)
    expect(DAYS[0].ground[ri].who).toBe('haowen')
    expect(slotVal(`g:0.${ri}`)).toBe('haowen')
  })

  /* a write that skipped the funnel would be invisible to the amendment
     machinery — not pending, absent from the next AL, never re-validated.
     The key moved from the bare g:di.ri row address to gr:di.ri.prog (15
     Aug 26, alongside the flashAdded fix above) — the same field key
     board.ts's own "+ Item" marks pending on, which is also what lets the
     AL-amended tint (alAttr) reach the row's own prog field now. */
  it('marks the new row pending so it reaches the next AL (AM21b)', () => {
    const inp = findInp('Meeting')!
    acceptInput(0, inp, 'g')
    const ri = landedAt(inp)
    expect(SCHED.pending[rk(`gr:0.${ri}.prog`)]).toBe(1)
  })

  it('an all-day input becomes an all-day row, not 00:00–00:00', () => {
    const inp = findInp('Attach')!
    expect(inp.allday).toBe(true)
    acceptInput(0, inp, 'g')
    const row = landed(inp)
    expect(row.str).toBe('')
    expect(row.end).toBe('')
  })

  it('filing under Unavailable creates no ground row', () => {
    const inp = findInp('Meeting')!
    const before = DAYS[0].ground.length
    expect(acceptInput(0, inp, 'u')).toBe(true)
    expect(DAYS[0].ground.length).toBe(before)
    expect(inp.acc).toBe('u')
  })

  it('accepting twice is a no-op — undo first', () => {
    const inp = findInp('Meeting')!
    acceptInput(0, inp, 'g')
    const n = DAYS[0].ground.length
    expect(acceptInput(0, inp, 'g')).toBe(false)
    expect(DAYS[0].ground.length).toBe(n)
  })

  it('nor one whose line stands though its filing says nothing: never a second row', () => {
    const inp = findInp('Meeting')!
    acceptInput(0, inp, 'g')
    const n = DAYS[0].ground.length
    inp.came = { t: '1', over: [], under: [] }; DAYS[0].ground.find((r: any) => r.src === inpId(inp)).arr = '1'; delete inp.acc
    expect(acceptInput(0, inp, 'g')).toBe(false)
    expect(DAYS[0].ground.length).toBe(n)
  })

  /* the link back is a content key, not an index: a row deleted ABOVE the one
     accept created would leave an index pointing at the wrong item */
  it('undo removes the row it created, even after the rows above it move', () => {
    const inp = findInp('Meeting')!
    acceptInput(0, inp, 'g')
    const n = DAYS[0].ground.length
    DAYS[0].ground.splice(0, 1)                      // something else deleted meanwhile
    expect(unacceptInput(0, inp)).toBe(true)
    expect(DAYS[0].ground.length).toBe(n - 2)
    expect(DAYS[0].ground.some((r: any) => r.src === inpId(inp))).toBe(false)
    /* 'r', not undefined, since 26 Aug 26 (owner): a removal parks the input
       DORMANT rather than resetting it to fresh — see inputDormant */
    expect(inp.acc).toBe('r')
  })

  it('undo on an un-accepted input does nothing', () => {
    expect(unacceptInput(0, findInp('Meeting')!)).toBe(false)
  })

  it('undo on a removed (dormant) input does nothing — there is no second undo', () => {
    const inp = findInp('Meeting')!
    acceptInput(0, inp, 'g')
    expect(unacceptInput(0, inp)).toBe(true)
    expect(inp.acc).toBe('r')
    expect(unacceptInput(0, inp)).toBe(false)
    expect(inp.acc).toBe('r')
  })

  it('removing an accepted Ground row from a published day leaves an inert pending removal', () => {
    const inp = findInp('Meeting')!
    acceptInput(0, inp, 'g')
    sign(0); setDayApproved(0, 1)             // the accepted row is now issued
    expect(Object.keys(SCHED.pending)).toEqual([])
    expect(unacceptInput(0, inp)).toBe(true)
    const keys = Object.keys(SCHED.pending)
    expect(keys.length).toBe(1)
    expect(keys[0]).toMatch(/^del:0\.\d+\.ground$/)
    expect(keys[0].startsWith('g:')).toBe(false) // never tint the shifted row
  })

  it('does not claim a removal when a Ground filing is added and undone before its AL', () => {
    const inp = findInp('Meeting')!
    sign(0); setDayApproved(0, 1)
    expect(acceptInput(0, inp, 'g')).toBe(true)
    expect(unacceptInput(0, inp)).toBe(true)
    expect(SCHED.pending).toEqual({})
  })

  /* [DB-READINESS] group A, phase 6 (b): the filing is counted from the filing itself (publish.ts filingDelta against the
     issued version's `fil`), never written as an `inp:` mark into the days it covers — the requirement these two pinned
     (a filing after publish is an amendment; its undo is the next one; every covered day reads it) is unchanged. */
  it('filing under Unavailable after publish becomes an amendment, and undoing it becomes the next one', () => {
    const inp = findInp('Meeting')!
    sign(0); setDayApproved(0, 1)
    expect(acceptInput(0, inp, 'u')).toBe(true)
    expect(dayPendingItems(0).filter((e: any) => e.kind === 'input').length, 'the filing is one change').toBe(1)
    expect(Object.keys(SCHED.pending).filter(k => k.startsWith('inp:')), 'and no mark is written for it').toEqual([])
    sign(0); publishALDay(0)
    expect(dayPendingItems(0).length, 'issued').toBe(0)
    expect(unacceptInput(0, inp)).toBe(true)
    expect(dayPendingItems(0).filter((e: any) => e.kind === 'input').length, 'its undo is the next change').toBe(1)
  })

  it('filing and unfiling a spanning input: every loaded day it covers reads it, none is marked', () => {
    const inp = { person: 'waldo', date: 'Jul 13', endDate: 'Jul 15', allday: true, type: 'Meeting', remarks: '' }
    INPUTS.push(inp)
    expect(acceptInput(0, inp, 'u')).toBe(true)
    expect([0, 1, 2].map(di => dayFilingFingerprint(di)[inpId(inp)]), 'filed on each day it covers').toEqual(['u', 'u', 'u'])
    expect(Object.keys(SCHED.pending).filter(k => k.startsWith('inp:'))).toEqual([])
    expect(unacceptInput(0, inp)).toBe(true)
    expect([0, 1, 2].map(di => dayFilingFingerprint(di)[inpId(inp)]), 'taken off on each').toEqual(['r', 'r', 'r'])
    expect(Object.keys(SCHED.pending).filter(k => k.startsWith('inp:'))).toEqual([])
  })

  it('keeps one amendment address when editable input details change before unfiling', () => {
    const inp = findInp('Meeting')!
    expect(acceptInput(0, inp, 'u')).toBe(true)
    const filed = Object.keys(SCHED.pending)
    inp.type = 'Training'
    inp.s = (inp.s || 0) + 30
    expect(unacceptInput(0, inp)).toBe(true)
    expect(Object.keys(SCHED.pending)).toEqual(filed)
  })
})

describe('the day blocks split cleanly', () => {
  it('every seeded input lands in exactly one of the two blocks', () => {
    for (const inp of INPUTS)
      expect(isPersonal(inp.type) !== isUnavail(inp.type), inp.type).toBe(true)
  })
})

describe('per-section scheduler notes', () => {
  const KEYS: [string, string][] = [['pn', 'prognotes'], ['dtn', 'dutynotes'],
    ['sn', 'simnotes'], ['gn', 'grndnotes']]

  it('each key round-trips through the mutation funnel', () => {
    for (const [k, field] of KEYS) {
      expect(txtSet(`${k}:2`, 'hand-over text')).toBe(true)
      expect(txtGet(`${k}:2`)).toBe('hand-over text')
      expect(DAYS[2][field]).toBe('hand-over text')
      expect(SCHED.pending[`${k}:2`]).toBe(1)      // pending, so it reaches the AL
    }
  })

  it('the day index resolves, so amendment colouring works on them', () => {
    for (const [k] of KEYS) expect(keyDay(`${k}:3`)).toBe(3)
  })

  it('they ride the version snapshots', () => {
    for (const [k] of KEYS) {
      txtSet(`${k}:0`, 'v1')
      expect(dayKeys(DAYS[0], 0).get(`${k}:0`)).toBe('v1')
    }
  })

  it('writing the same text twice is not a change', () => {
    txtSet('pn:1', 'same')
    expect(txtSet('pn:1', 'same')).toBe(false)
  })
})

/* The validator gate, REVERSED on 10 Aug 26 (owner: "all will automatically go
   in"). A personal input used to be a request that blocked nothing until a
   scheduler actioned it. Now EVERY input counts the moment it is typed, and
   the scheduler's job is to edit or remove it, not to admit it.
   One carve-out survives, and it is about double-printing rather than
   admission: an input promoted to a ground row that can carry the clash defers
   to that row, so a scheduler reads it once. An ALL-DAY promotion makes a
   TIME-LESS row, which never becomes an event and so can carry nothing — that
   one stays visible on the input itself. Unavailable-typed inputs are still
   never promotable: leave does not belong on the Ground Programme.
   A second carve-out since 26 Aug 26 (owner): an input a scheduler REMOVED
   from the programme (unaccept → acc 'r') is DORMANT — engine-invisible until
   re-accepted. Removal is rejection; only fresh/never-landed inputs count. */
describe('the validator gate on personal inputs', () => {
  it('day.input keeps every type now, actioned or not', () => {
    const inp0 = collectEvents()[0].input
    expect(inp0.some((x: any) => x.type === 'OML')).toBe(true)        // divot, no acc
    expect(inp0.some((x: any) => isPersonal(x.type))).toBe(true)      // bruise / vinci / yeti count
  })

  it('an un-actioned personal input clashes at once; promoting it moves the voice to the row (AM43b)', () => {
    const id = ((collectEvents()[0].fly || []).find((e: any) => !isSpecial(e.id)) || {}).id
    expect(id).toBeTruthy()
    INPUTS.push({ person: id, date: DAYS[0].dt, allday: false, s: 300, e: 1380, type: 'Meeting', remarks: 'staff work', mod: '' })
    const inp = INPUTS[INPUTS.length - 1]
    const hits = (code: string) => validate().all
      .filter((x: any) => x.code === code && (x.who || []).indexOf(id) >= 0).length
    /* THE REVERSAL: this was 0 before 10 Aug 26 */
    expect(hits('INPUT_FLY')).toBeGreaterThan(0)
    const dbBase = hits('DOUBLE_BOOK')
    expect(acceptInput(0, inp, 'g')).toBe(true)
    expect(hits('DOUBLE_BOOK')).toBeGreaterThan(dbBase) // the row now carries it…
    expect(hits('INPUT_FLY')).toBe(0)                   // …and it is not said twice
    unacceptInput(0, inp)
    expect(hits('DOUBLE_BOOK')).toBe(dbBase)
    /* FLIPPED (owner, 26 Aug 26 — tested the preview, removed an accepted
       Training and it still flagged): a REMOVED input is DORMANT (acc 'r'),
       not "back to counting". It used to come back on the input here; now it
       says nothing until a scheduler accepts it again. */
    expect(inp.acc).toBe('r')
    expect(hits('INPUT_FLY')).toBe(0)                   // dormant — not back on the input
    /* and 'r' is re-actionable: filing it under Unavailable wakes it */
    expect(acceptInput(0, inp, 'u')).toBe(true)
    expect(hits('INPUT_FLY')).toBeGreaterThan(0)
  })

  /* regression (owner report, 4 Aug 26): an ALL-DAY Fly accepted to Ground made
     a time-less row, a time-less row never becomes an event, and the inputFlags
     gate hid the input itself — so a man flying with another squadron all day
     could sit planted in a sortie with nothing said about it. Still pinned: an
     all-day promotion keeps its voice on the input, and the time-less row adds
     nothing on top, so the clash prints exactly once either way. */
  it('an all-day Fly accepted to Ground still flags the planted sortie, exactly once', () => {
    const inp = findInp('Attach')!                        // bruise, all-day, flies Jul 13 in the seed
    const hits = () => validate().all
      .filter((x: any) => x.code === 'INPUT_FLY' && (x.who || []).indexOf('bruise') >= 0)
    expect(hits().length).toBeGreaterThan(0)           // counts from the moment it is typed
    expect(acceptInput(0, inp, 'g')).toBe(true)
    const after = hits()
    expect(after.length).toBeGreaterThan(0)
    expect(after[0].sev).toBe('hard')
    /* and the time-less row adds no DOUBLE_BOOK on top */
    expect(validate().all.filter((x: any) => x.code === 'DOUBLE_BOOK'
      && (x.who || []).indexOf('bruise') >= 0).length).toBe(0)
    unacceptInput(0, inp)
    /* FLIPPED (owner, 26 Aug 26): removal parks it dormant — the all-day
       voice goes quiet with the row, and only re-accepting brings it back */
    expect(hits().length).toBe(0)
    expect(acceptInput(0, inp, 'g')).toBe(true)
    expect(hits().length).toBeGreaterThan(0)
  })

  it('accept refuses unavailable types — leave does not go on the Ground Programme', () => {
    const inp = INPUTS.find((x: any) => x.type === 'OML' && x.date === 'Jul 13')!
    const before = DAYS[0].ground.length
    expect(acceptInput(0, inp, 'g')).toBe(false)
    expect(acceptInput(0, inp, 'u')).toBe(false)
    expect(DAYS[0].ground.length).toBe(before)
    expect(inp.acc).toBeUndefined()
  })
})

/* "Unavailable" guards everything, not just the jets (owner, 4 Aug 26): a
   Detachment, or a personal input actioned to Unavailable, used to warn
   against a sortie but let a sim seat, a duty post or a ground row through
   silently. The one carve-out: ordinary personal types stay quiet against an
   SC shift, where the accepted row's soft SHIFT_SOFT advisory is the designed
   voice — leave, downchits and detachments still hard-flag a shift. */
describe('inputs clash with every kind of tasking', () => {
  /* a clash with a row that is not a flight: since [WARN-WORDS-STANDALONE] every input clash reads "Conflict: …", and
     only a flight is named by its T/O ("VL BFM (T/O 12:00)") — the old words said "but tasked" for these */
  const tasked = (id: string, code: string) => validate().all
    .filter((x: any) => x.code === code && /^Conflict: /.test(x.msg) && !/T\/O/.test(x.msg) && (x.who || []).indexOf(id) >= 0)

  it('a Detachment bars a duty post and a ground row, not only flying', () => {
    /* pike is on detachment Jul 15–17 and flies only on Monday */
    DAYS[2].dutywaves[0].rows.push({ role: 'TEST', id: 'pike', str: '1000', end: '1100' })
    DAYS[2].ground.push({ prog: 'ESCORT VISIT', str: '1300', end: '1400', who: 'pike' })
    const w = tasked('pike', 'INPUT_FLY')
    expect(w.length).toBe(2)
    expect(w.every((x: any) => x.sev === 'hard')).toBe(true)
    expect(w.map((x: any) => x.msg).join('|')).toMatch(/TEST duty/)
    expect(w.map((x: any) => x.msg).join('|')).toMatch(/ESCORT VISIT/)
  })

  it('a Meeting actioned to Unavailable bars a duty; abutting it does not', () => {
    const inp = findInp('Meeting')!                    // vinci, 09:00–17:00
    acceptInput(0, inp, 'u')
    DAYS[0].dutywaves[0].rows.push({ role: 'TEST', id: 'vinci', str: '1700', end: '1800' })
    expect(tasked('vinci', 'INPUT_FLY').length).toBe(0)   // half-open: abutting is clean
    DAYS[0].dutywaves[0].rows[DAYS[0].dutywaves[0].rows.length - 1].str = '1630'
    expect(tasked('vinci', 'INPUT_FLY').length).toBe(1)   // overlapping is not
  })

  it('an ordinary input stays quiet against an SC shift; overseas duty does not', () => {
    /* vinci's Meeting (09:00–17:00) actioned to Unavailable, vinci on SC AM
       07:00–13:00: the accepted row's SHIFT_SOFT is the designed voice there,
       the raw input must not shout over it */
    const sc0: any = makeStandalone('sc')!
    sc0.formations[0].aircraft[0].p = 'vinci'
    DAYS[0].waves.push(sc0)
    acceptInput(0, findInp('Meeting')!, 'u')
    expect(validate().all.filter((x: any) =>
      /^Conflict: SC AM \S+ & Meeting /.test(x.msg)).length).toBe(0)
    /* pike's overseas duty closes the day outright — an SC shift included */
    const sc2: any = makeStandalone('sc')!
    sc2.formations[0].aircraft[0].p = 'pike'
    DAYS[2].waves.push(sc2)
    expect(validate().all.filter((x: any) =>
      /^Conflict: SC AM \S+ & OD \(all day\)/.test(x.msg)).length).toBe(1)
  })

  /* ATT B is the one type that comes apart along this axis (owner, 10 Aug 26):
     grounded, but at his desk. The flying rule still catches him in a jet; a
     duty post, a sim seat and a ground row must all stay silent. Nothing else
     in the app distinguishes the two, so this is the pin for the whole axis. */
  it('ATT B bars the jet and nothing else', () => {
    const d = DAYS[0]
    const id = ((collectEvents()[0].fly || []).find((e: any) => !isSpecial(e.id)) || {}).id
    expect(id).toBeTruthy()
    INPUTS.push({ person: id, date: d.dt, allday: true, type: 'ATT B', remarks: 'grounded', mod: '' })
    const mine = (code: string) => validate().all
      .filter((x: any) => x.code === code && (x.who || []).indexOf(id) >= 0)
    /* in a jet: still a hard warning, and it names the reason */
    const fly = mine('DNIF_FLY')
    expect(fly.length).toBeGreaterThan(0)
    expect(fly.some((x: any) => /^Downchit \+ planned: .*\(T\/O /.test(x.msg))).toBe(true)
    /* at a desk: silent. Put him on a duty post, a ground row and a sim seat
       and none of the three may raise an input clash against him. */
    d.dutywaves[0].rows[0].id = id
    d.ground.push({ prog: 'ADMIN', who: id, str: '0900', end: '1000' })
    expect(mine('DNIF_FLY').filter((x: any) => /^Downchit \+ planned: /.test(x.msg) && !/T\/O/.test(x.msg)).length).toBe(0)
    expect(mine('LEAVE_FLY').length + mine('INPUT_FLY').length).toBe(0)
  })

  /* the same man on ATT C — medically down and NOT able to report — must bar
     all four, or the two codes would be indistinguishable */
  it('ATT C bars the desk as well as the jet', () => {
    const d = DAYS[0]
    const id = ((collectEvents()[0].fly || []).find((e: any) => !isSpecial(e.id)) || {}).id
    INPUTS.push({ person: id, date: d.dt, allday: true, type: 'ATT C', remarks: 'down', mod: '' })
    d.dutywaves[0].rows[0].id = id
    expect(validate().all.filter((x: any) => x.code === 'DNIF_FLY'
      && (x.who || []).indexOf(id) >= 0 && /^Downchit \+ planned: /.test(x.msg) && !/T\/O/.test(x.msg)).length).toBeGreaterThan(0)
  })
})

/* "Other" says nothing on its own, so it USED TO read by its remarks (owner, Aug 26). Since D716 (3), 9 Oct 26, it takes
   the Title box like every other commitment — the title is its name, in the lists and on the row accept creates — and
   its remarks are plain remarks again ([INPUT-OWN-TITLE]; the full pins: engine/inputtitle.test.ts). */
describe('an Other input reads by its TITLE, and its remarks are remarks', () => {
  it('labels by its title, and the accepted ground row takes that as its name; the remark lands in the remarks cell', () => {
    INPUTS.push({ person: 'vinci', date: 'Jul 13', allday: false, s: 600, e: 660, type: 'Other', title: 'Range clearance run', remarks: 'bring ear defenders' })
    const inp = INPUTS[INPUTS.length - 1]
    expect(inpLabel(inp)).toBe('Range clearance run')
    expect(acceptInput(0, inp, 'g')).toBe(true)
    const row = landed(inp)
    expect(row.prog).toBe('RANGE CLEARANCE RUN')
    expect(row.rmks).toBe('bring ear defenders')   // a one-day duty or commitment prints no date (owner D951, D953)
    expect(row.srcType).toBe('Other')
  })

  it('with no title it is named "Other" — its remark is no longer its name, and is not printed twice on its row', () => {
    INPUTS.push({ person: 'vinci', date: 'Jul 13', allday: false, s: 600, e: 660, type: 'Other', remarks: 'Range clearance run' })
    const inp = INPUTS[INPUTS.length - 1]
    expect(inpLabel(inp)).toBe('Other')
    expect(acceptInput(0, inp, 'g')).toBe(true)
    const row = landed(inp)
    expect(row.prog).toBe('OTHER')
    expect(row.rmks).toBe('Range clearance run')   // a one-day duty or commitment prints no date (owner D951, D953)
    expect(inpLabel({ type: 'Other', remarks: '' })).toBe('Other')
    expect(inpLabel({ type: 'Other' })).toBe('Other')
  })

  it('every other type still reads by its type, remarks or not', () => {
    expect(inpLabel({ type: 'Meeting', remarks: 'Desk / staff work' })).toBe('Meeting')
    expect(inpLabel({ type: 'LL', remarks: 'Local leave' })).toBe('LL')
  })
})

/* FILING ADDRESSES THE INPUT'S STABLE ID, NOT ITS CONTENT KEY (13 Sep 26,
   ARCH-STACK 1A). inpKey is person|date|type|start, so two inputs agreeing on
   all four share it. The ground row's `src` (and accept/unaccept resolution) is
   now the input's unique inpId, so two content-key twins file INDEPENDENTLY: the
   old code REFUSED the second accept to dodge an ambiguous link; now both land
   and each unaccepts on its own, and re-accepting the SAME input is idempotent. */
describe('two content-key twins file by their own stable id', () => {
  const twin = () => ({ person: 'pike', date: 'Jul 13', allday: false, s: 540, e: 600,
                        type: 'Appointment', remarks: '', mod: '' } as any)

  it('both accept and land two distinct rows', () => {
    const a = twin(), b = twin()
    b.e = 700                                  // a genuinely different input...
    INPUTS.push(a); INPUTS.push(b)
    expect(inpKey(a)).toBe(inpKey(b))          // ...that shares the content key
    expect(inpId(a)).not.toBe(inpId(b))        // but not the stable id
    expect(acceptInput(0, a, 'g')).toBe(true)
    expect(acceptInput(0, b, 'g')).toBe(true)  // no longer refused
    expect(b.acc).toBe('g')
    expect((DAYS[0].ground || []).filter((r: any) => r.src === inpId(a)).length).toBe(1)
    expect((DAYS[0].ground || []).filter((r: any) => r.src === inpId(b)).length).toBe(1)
  })

  it('unaccepting one twin leaves the other landed', () => {
    const a = twin(), b = twin(); b.e = 700
    INPUTS.push(a); INPUTS.push(b)
    acceptInput(0, a, 'g'); acceptInput(0, b, 'g')
    expect(unacceptInput(0, a)).toBe(true)
    expect((DAYS[0].ground || []).filter((r: any) => r.src === inpId(a)).length).toBe(0)
    expect((DAYS[0].ground || []).filter((r: any) => r.src === inpId(b)).length).toBe(1)  // twin B intact
    expect(b.acc).toBe('g')
  })

  it('re-accepting the SAME input is idempotent — no duplicate row', () => {
    const a = twin()
    INPUTS.push(a)
    expect(acceptInput(0, a, 'g')).toBe(true)
    expect(acceptInput(0, a, 'g')).toBe(false)   // already landed — the guard now means "this exact input"
    expect((DAYS[0].ground || []).filter((r: any) => r.src === inpId(a)).length).toBe(1)
  })
})
