// @vitest-environment jsdom
/* GUARD RAILS ON THE PERSONAL-INPUTS SURFACES (owner, 12 Aug 26).

   Three editors write one list — the Inputs page, the week's cells and the
   board's — and all three funnel through commitInputEdit/setInpField, so every
   guard below is tested at that shared choke point and holds on all three.

   The line, as everywhere else: refuse MALFORMED data (a value that is not a
   time, or a span that cannot mean anything), warn about DECISIONS. An
   overnight absence, a clash, a late submission all still go straight in. */
import { beforeEach, afterEach, describe, expect, it } from 'vitest'
import { INPUTS, dateOrd, inputCoversDate, mintInpIds } from '../engine/inputs'
import { resyncSchedBaseline } from '../state/sched-commit'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { commitInputEdit, setInpField, draftOf, removeInput, commitNewInput } from './inputedit'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { SCHED } from '../engine/publish'
import { stashClear, stashPut } from '../engine/weekstash'
import { weekBundle } from '../engine/weeks-data'
import { settleWorld } from '../test-support/world'

const ISNAP = JSON.stringify(INPUTS)
let said: string[] = []
let kinds: any[] = []
const realToast = HOOKS.toast
/* the read-only week's words to the letter (engine/lockednote.test.ts): an older version's week (D837's reason in D1667's
   "Blocked:" form) and a week whose saved copy will not read (D1785, 8 Nov 26) — both in the grey note */
const OLDER_WORDS = 'Blocked: this week was published by an older version of the app, so it can’t be edited. Nothing was saved.'
const UNREADABLE_WORDS = 'Blocked: this week’s saved copy could not be read, so it can’t be edited. Nothing was saved. Report it with “Report a problem” on the Help page.'

beforeEach(() => {
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
  said = []
  kinds = []
  HOOKS.toast = ((m: any, k?: any) => { said.push(String(m)); kinds.push(k) }) as any
  /* the reset above changed memory outside every command: settle the saved baselines, as the app's boot does, so the
     next command saves only its own change (test-support/world.ts — the second fix read) */
  settleWorld()
})
afterEach(() => { HOOKS.toast = realToast })

/* a timed input on the demo Monday, whatever the seed happens to hold */
const timed = () => {
  const r: any = INPUTS.find((i: any) => !i.allday && i.s != null) || INPUTS[0]
  r.allday = false; r.s = 540; r.e = 660; r.date = 'Jul 13'; delete r.endDate
  return r
}

describe('an unsupported (protected) week is read-only from the input surfaces (P2-IMPL-03)', () => {
  it('commitInputEdit, setInpField and removeInput all refuse while the loaded book is unsupported', () => {
    const r = timed()                                   // date Jul 13 (in DATES), s=540
    const amV = SCHED.amV, cur = SCHED.cur
    SCHED.amV = undefined; SCHED.cur = { 0: 'orig' }    // pre-Phase-2 shape → protectedWeek()
    try {
      const d: any = draftOf(r); d.allday = false; d.sTime = '10:00'
      expect(commitInputEdit(r, d), 'edit refused on a locked week').toBe(false)
      expect(r.s, 'the input never moved').toBe(540)
      expect(setInpField(r, 'str', '10:00'), 'in-place cell edit refused too').toBe(false)
      expect(removeInput(r), 'removal refused too').toBe(false)
      expect(INPUTS.includes(r), 'the input was not removed').toBe(true)
      expect(said.join(' ')).toContain(OLDER_WORDS)
      expect(kinds, 'in the grey note').toContain('blocked')
    } finally { SCHED.amV = amV; SCHED.cur = cur }
  })

  it('CREATING an input on a protected week is refused — the check reads the NORMALIZED draft, not raw draft.date (P2-REREVIEW-01)', () => {
    const amV = SCHED.amV, cur = SCHED.cur
    SCHED.amV = undefined; SCHED.cur = { 0: 'orig' }        // loaded week protected
    const before = INPUTS.length
    try {
      // an EDITOR draft: it carries `start`, not the model's `date` field
      const drafted: any = { person: 'dj', type: 'Meeting', allday: true, start: '2026-07-13' }
      expect(commitNewInput(drafted), 'create refused on a locked week').toBe(false)
      expect(INPUTS.length, 'no input was added').toBe(before)
      expect(said.join(' ')).toContain(OLDER_WORDS)
      expect(kinds, 'in the grey note').toContain('blocked')
    } finally { SCHED.amV = amV; SCHED.cur = cur }
  })

  /* D1785, 8 Nov 26: the LOADED week's saved copy will not read (state/persist.ts keeps a damaged row as a record with no
     days, and the week loads read-only on it): a filing on its dates is refused in its own words, grey, nothing saved */
  it('a filing on a loaded week whose saved copy will not read is refused, saying so, in the grey note (D1785)', async () => {
    const { loadWeek } = await import('../state/store')
    const waves = await import('../engine/waves')   // read through the module: the loaded week is a live binding
    const { protectedWeek } = await import('../engine/publish')
    stashClear()
    stashPut('20/07/2026', '{"unreadable":true}')
    loadWeek('20/07/2026')
    const before = JSON.stringify(INPUTS)
    try {
      expect(protectedWeek(), 'the loaded week is read-only').toBe(true)
      said = []; kinds = []
      expect(commitNewInput({ person: 'dj', type: 'Meeting', allday: true, start: '2026-07-21' } as any), 'refused').toBe(false)
      expect(JSON.stringify(INPUTS), 'nothing was saved').toBe(before)
      expect(said).toEqual([UNREADABLE_WORDS])
      expect(kinds).toEqual(['blocked'])
    } finally {
      if (waves.CURWEEK !== waves.BOOT_WEEK) loadWeek(waves.BOOT_WEEK)
      stashClear()
    }
  })

  it('an input belonging to a STASHED protected week is refused even while a SUPPORTED week is loaded (P2-REREVIEW-02)', () => {
    // loaded week (Jul 13) stays supported; week B (Jul 20) is a stashed unsupported book
    /* D1785, 8 Nov 26: each says why. The older book carries its days (it reads as a week, in a form this app will not
       edit); the same record without its days does not read as a week at all, so it says its saved copy could not be read */
    const cases: [string, string, string][] = [
      ['an older version’s book', JSON.stringify({ d: weekBundle('20/07/2026').days, o: { 0: { d: {}, c: {} } }, cv: { 0: 'orig' } }), OLDER_WORDS],
      ['a record with no days', JSON.stringify({ o: { 0: { d: {}, c: {} } }, cv: { 0: 'orig' } }), UNREADABLE_WORDS],
    ]
    for (const [what, blob, words] of cases) {
      stashClear(); said = []; kinds = []
      stashPut('20/07/2026', blob)
      const r: any = INPUTS[0]; r.date = 'Jul 20'; delete r.endDate; r.allday = true; r.yr = 2026
      try {
        const d: any = draftOf(r); d.allday = true
        expect(commitInputEdit(r, d), `refused: the input is on a stashed protected week — ${what}`).toBe(false)
        expect(removeInput(r), 'delete refused too').toBe(false)
        expect(said, what).toEqual([words, words])
        expect(kinds, what).toEqual(['blocked', 'blocked'])
      } finally { stashClear() }
    }
  })
})

/* THE ACCEPT BUTTONS SAY IT THE SAME WAY (D1785 — the final code read of 8 Nov 26: Sol 6.1 S3, the fresh Opus reader F3,
   Astra's reading (d)). A request on a healthy loaded week that runs into a stashed week whose saved copy will not read:
   Accept, Reject and → Unavail are refused by the engine before anything is written (engine/slots.ts acceptInput,
   unacceptInput), so the store's backstop never sees a write to refuse, and the door said its own amber "can't be changed
   here right now". Pressed as the screens press them (the buttons' own markup, ui/html.ts accCtl, through the click
   router): one grey note in D1785's words, the input and the day unchanged, no step for Undo. */
describe('the accept buttons on an input that runs into a damaged week refuse in the grey note, in D1785’s words', () => {
  const MON = 0
  const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
  const press = async (di: number, r: any, dest: 'x' | 'g' | 'u') => {
    const { accCtl } = await import('./html')
    const { routeClick } = await import('./interactions')
    const b = el(accCtl(di, r)).querySelector(`[data-acc="${dest}"]`) as HTMLElement
    expect(b, `the "${dest}" button`).toBeTruthy()
    document.body.appendChild(b)
    try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
  }
  for (const [dest, label] of [['g', 'Accept'], ['u', '→ Unavail'], ['x', 'Reject']] as const) {
    it(`${label} on Monday's card of a Sun 12 – Mon 13 Jul meeting, the week of 6 Jul unreadable`, async () => {
      const { initStore } = await import('../state/store')
      const { setSession: setS } = await import('../state/auth')
      const { acceptInput } = await import('../engine/slots')
      const { setPage } = await import('../state/view')
      const { _timelineEntries } = await import('../undo/timeline')
      initStore(); setS({ user: 'ad', role: 'admin' } as any); setPage('editsched')
      stashClear()
      const row: any = { iid: 'span-dmg', person: 'bane', type: 'Meeting', date: 'Jul 12', endDate: 'Jul 13', yr: 2026, allday: true, remarks: 'spans', mod: '', acc: 'r' }
      INPUTS.unshift(row)
      if (dest === 'x') expect(acceptInput(MON, row, 'g'), 'on Monday’s programme to start').toBeTruthy()
      stashPut('06/07/2026', '{"unreadable":true}')
      const before = JSON.stringify(INPUTS), days = JSON.stringify(DAYS), steps = _timelineEntries().length
      try {
        said = []; kinds = []
        await press(MON, INPUTS.find((x: any) => x.iid === 'span-dmg'), dest)
        expect(said, 'one note, in D1785’s words').toEqual([UNREADABLE_WORDS])
        expect(kinds, 'the grey note').toEqual(['blocked'])
        expect(JSON.stringify(INPUTS), 'the input unchanged').toBe(before)
        expect(JSON.stringify(DAYS), 'the day unchanged').toBe(days)
        expect(_timelineEntries().length, 'no step for Undo').toBe(steps)
      } finally { stashClear() }
    })
  }
})

describe('an input time has to be a time', () => {
  it('refuses an out-of-range clock in the in-place cells', () => {
    const r = timed()
    expect(setInpField(r, 'str', '2570'), 'refused').toBe(false)
    expect(r.s, 'the model never moved').toBe(540)
    /* round 4 (his D2521, Q4a): the schedule's own words — it names what was typed */
    expect(said).toContain('2570 is not a time. Try 0900 or 09:00.')
  })

  it('refuses a minute overflow rather than rolling it an hour on', () => {
    const r = timed()
    expect(setInpField(r, 'str', '0990')).toBe(false)
    expect(r.s).toBe(540)
  })

  it('refuses it through the DIALOG too, and says the right thing', () => {
    const r = timed()
    const d: any = draftOf(r); d.allday = false; d.sTime = '2570'
    expect(commitInputEdit(r, d)).toBe(false)
    expect(r.s).toBe(540)
    /* it used to complain that no time had been given, when one had */
    expect(said).toContain('2570 is not a time. Try 0900 or 09:00.')
    expect(said.join(' ')).not.toMatch(/tick All day/i)
  })

  it('round 4 (Q4a): both boxes bad — the first is named', () => {
    const r = timed()
    const d: any = draftOf(r); d.allday = false; d.sTime = '2570'; d.eTime = '9999'
    expect(commitInputEdit(r, d)).toBe(false)
    expect(said).toContain('2570 is not a time. Try 0900 or 09:00.')
    said.length = 0
    const d2: any = draftOf(r); d2.allday = false; d2.sTime = '09:00'; d2.eTime = '9999'
    expect(commitInputEdit(r, d2)).toBe(false)
    expect(said, 'only the end bad: the end is named').toContain('9999 is not a time. Try 0900 or 09:00.')
  })

  it('still takes a real time, and still lets a cell be cleared to all-day', () => {
    const r = timed()
    expect(setInpField(r, 'str', '0730')).toBe(true)
    expect(r.s).toBe(450)
    expect(setInpField(r, 'str', '')).toBe(true)
    expect(r.allday).toBe(true)
  })

  /* the damage the guard prevents: an absence whose window is off the end of
     the day overlaps nothing on its own day, so the man keeps his leave and
     loses every warning that goes with it */
  it('keeps a leave overlapping the day it is on', () => {
    const r = timed()
    setInpField(r, 'str', '2570')
    expect(r.s).toBeLessThan(1440)
    expect(r.e).toBeLessThan(1441)
  })
})

describe('a span has to run forwards', () => {
  /* THE NEW-YEAR CASE NOW WORKS (owner, 12 Aug 26 — "Ok do it"). A leave typed
     Dec 28 → Jan 3 keeps the year on the endpoint that leaves the loaded week,
     so it stores forwards, sorts forwards and covers every day between. It used
     to be refused because the yearless labels sorted 'Jan 3' behind 'Dec 28'. */
  it('takes a range that runs into the new year, keeping the year on the far end', () => {
    const r = timed()
    const d: any = draftOf(r)
    d.start = '2026-12-28'; d.end = '2027-01-03'
    expect(commitInputEdit(r, d), 'accepted, not refused').toBe(true)
    expect(r.date).toBe('Dec 28')
    expect(r.endDate, 'the far end carries its year so the span is unambiguous').toBe('Jan 3 2027')
  })

  it('and that stored shape sorts and covers correctly', () => {
    /* pinned so the year in the label is never dropped again — with it, the
       end sorts AFTER the start and the span covers the days across midnight */
    expect(dateOrd('Jan 3 2027')! > dateOrd('Dec 28')!).toBe(true)
    const span = { date: 'Dec 28', endDate: 'Jan 3 2027' }
    expect(inputCoversDate(span, 'Dec 30')).toBe(true)
    expect(inputCoversDate(span, 'Jan 1 2027')).toBe(true)
    expect(inputCoversDate(span, 'Jan 5 2027')).toBe(false)
  })

  it('still refuses a genuinely backwards range', () => {
    const r = timed()
    const d: any = draftOf(r)
    d.start = '2026-07-17'; d.end = '2026-07-13'
    expect(commitInputEdit(r, d), 'an end before its start in real time').toBe(false)
    expect(said.join(' ')).toMatch(/on or after the start/i)
  })

  it('takes an ordinary forward span, and a single day', () => {
    const r = timed()
    const d: any = draftOf(r)
    d.start = '2026-07-13'; d.end = '2026-07-16'
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.endDate).toBe('Jul 16')
    const d2: any = draftOf(r); d2.start = '2026-07-13'; d2.end = '2026-07-13'
    expect(commitInputEdit(r, d2)).toBe(true)
    expect(r.endDate, 'a one-day range keeps no end at all').toBeUndefined()
  })
})

describe('the AM/PM label is derived, never trusted', () => {
  it('typing hours that are not the morning drops a stale AM label', () => {
    const r: any = timed()
    r.type = 'LL'
    const d: any = draftOf(r)
    d.allday = false; d.half = 'am'; d.sTime = '08:00'; d.eTime = '12:00'
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.half, 'an 08:00–12:00 window is not "the morning"').toBeUndefined()
  })

  it('a real half keeps its label', () => {
    const r: any = timed()
    r.type = 'LL'
    const d: any = draftOf(r)
    d.allday = false; d.half = ''; d.sTime = '00:00'; d.eTime = '12:00'
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.half).toBe('am')
  })

  it('a type with no halves never carries one, whatever the hours say', () => {
    const r: any = timed()
    r.type = 'CSE'
    const d: any = draftOf(r)
    d.allday = false; d.half = 'am'; d.sTime = '00:00'; d.eTime = '12:00'
    expect(commitInputEdit(r, d)).toBe(true)
    expect(r.half, 'no control could ever clear it again').toBeUndefined()
  })
})

describe('what is still allowed, because it is a decision and not a typo', () => {
  it('an overnight absence, end before start', () => {
    const r = timed()
    const d: any = draftOf(r)
    d.allday = false; d.sTime = '22:00'; d.eTime = '02:00'
    expect(commitInputEdit(r, d), 'a real absence, and every other row type rolls it').toBe(true)
    expect(r.s).toBe(1320); expect(r.e).toBe(120)
  })

  it('a date far outside the loaded week', () => {
    const r = timed()
    const d: any = draftOf(r)
    d.start = '2026-09-04'; d.end = ''
    expect(commitInputEdit(r, d), 'members file leave months ahead').toBe(true)
    expect(DAYS.some((x: any) => inputCoversDate(r, x.dt)), 'it simply covers no loaded day').toBe(false)
  })
})

// A member owns only their own paperwork (owner, 27 Aug 26 — "they cant edit
// other people's input, only can view"). The row's ✎/✕ are hidden on everyone
// else's input; these pin the write-path backstop behind that, so a hand-made
// call is refused too. A scheduler (admin) still works every row.
describe('a member edits and deletes only their own inputs', () => {
  let savedSession: any, savedMe: any
  /* the file reloads the demo inputs before every test; stamp their ids and re-baseline
     the scheduler's record before a MEMBER commits — since [ACCOUNTS] a member's command
     that changes anyone else's input (here: stamping their ids) is rolled back */
  beforeEach(() => { savedSession = SESSION; savedMe = ME; mintInpIds(); resyncSchedBaseline() })
  afterEach(() => { setSession(savedSession); setMe(savedMe) })

  const twoPeople = () => {
    const mine = INPUTS[0]
    const other = INPUTS.find((i: any) => i.person !== mine.person)
    return { mine, other }
  }

  it("refuses a member editing someone else's input", () => {
    const { mine, other } = twoPeople()
    setSession({ user: 'us', role: 'main' }); setMe(mine.person)
    const d: any = draftOf(other); d.remarks = 'not mine to touch'
    expect(commitInputEdit(other, d)).toBe(false)
    /* his D2944 (29 Nov 26): F3's line names who may, never "You can only edit your own inputs" */
    expect(said.join(' ')).toMatch(/^Only .+ or an admin can change this\.$/)
  })

  it("refuses a member deleting someone else's input", () => {
    const { mine, other } = twoPeople()
    setSession({ user: 'us', role: 'main' }); setMe(mine.person)
    const n = INPUTS.length
    expect(removeInput(other)).toBe(false)
    expect(INPUTS.length, 'nothing was removed').toBe(n)
    expect(said.join(' ')).toMatch(/^Only .+ or an admin can delete this input\.$/)   // D2944
  })

  it('lets a member edit their OWN input', () => {
    const { mine } = twoPeople()
    setSession({ user: 'us', role: 'main' }); setMe(mine.person)
    const d: any = draftOf(mine); d.remarks = 'mine to edit'
    expect(commitInputEdit(mine, d)).toBe(true)
    expect(mine.remarks).toBe('mine to edit')
  })

  it("lets a scheduler edit anyone's input", () => {
    const { other } = twoPeople()
    setSession({ user: 'ad', role: 'admin' }); setMe('bane')
    const d: any = draftOf(other); d.remarks = 'scheduler correction'
    expect(commitInputEdit(other, d)).toBe(true)
    expect(other.remarks).toBe('scheduler correction')
  })
})
