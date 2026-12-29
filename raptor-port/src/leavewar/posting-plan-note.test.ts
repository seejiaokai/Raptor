// @vitest-environment jsdom
/* THE POSTING SHEET'S LINE BEFORE POST OUT (D4720, 28 Dec 26 — his ruling — ask him before changing): where a posting would
   leave a squadron that nobody but a master admin can plan, the amber line above "Post out" says so with the day it begins —
   "From Mon 20 Jul, only a master admin can plan 150. Ask one to make an admin of 150." The posting is not refused. Every
   case is read off the app's own sheets on the app's own grid: the one-day form, a saved posting's sheet, the drag window.
   The last block is the one that matters most: what the sheets foretell against what the app's own posting pass then does,
   the clock taken past every date.

   150 is made here by "+ New squadron"'s door and Hunter (142's admin) gets Plan of it, so it has no admin of its own;
   Ranger is made an admin of 142 where a case needs a second one. Today is Wed 15 Jul 26. */
import { createElement } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setConflictChecker } from '../command'
import { PEOPLE } from '../engine/people'
import { stashDrop, stashPut } from '../engine/weekstash'
import { ACCOUNTS_LIST, accountByName, accountsLoad, addPersonAndAccount, saveAccess, updateAccount } from '../state/accounts'
import { notify } from '../state/store'
import { addUnit, plannersIn, todayIso, unitById, unitRows, unitsLoad } from '../state/units'
import { ACCT, at, pastMidnight, PID, signInAs, useMsqWorld, type Who } from '../test-support/msq-world'
import { pickDate } from '../ui/datecal-testkit'
import type { PostOutcome } from './engine'
import { getState, setPostingBlockLookup, setPostingPlanLookup, worldUnit } from './state/store'
import { postingPlanNote, postOut } from './sync'
import { Matrix } from './ui/Matrix'
import { more } from './ui/more-testkit'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); document.elementFromPoint = pointed })

let u150 = ''
/* every right given by the master admin, through Admin → Users' one Save */
const access = (acct: string, want: Parameters<typeof saveAccess>[1]) => { signInAs('saber'); expect(saveAccess(acct, want)).toBeNull(); unitsLoad() }
const makeUnit = (num: string, planner: string): string => {
  signInAs('saber')
  const u = addUnit(num, 'p1', planner)
  expect(u).toMatchObject({ ok: true })
  unitsLoad()
  return String(u.id)
}
beforeEach(() => { u150 = makeUnit('150', ACCT.hunter) })
/* Ranger an admin of 142, holding Plan of the squadrons named */
const rangerPlans = (...units: string[]) => access(ACCT.ranger, { role: 'admin', grants: Object.fromEntries(units.map(u => [u, 'plan'])) })
const ospreyAdmin = (...units: string[]) => access(ACCT.osprey, { role: 'admin', grants: Object.fromEntries(units.map(u => [u, 'plan'])) })

const D = (day: number) => `2026-07-${String(day).padStart(2, '0')}`
const has = (id: string) => screen.queryByTestId(id)
const words = (id: string) => has(id)?.textContent ?? null
const click = (id: string) => fireEvent.click(screen.getByTestId(id))
let view: ReturnType<typeof render>
const draw = () => { cleanup(); view = render(createElement(Matrix)) }
const redraw = () => view.rerender(createElement(Matrix))
const saved = (pid: string) => { const r = getState().postOuts[pid]; return r ? [r.to, r.poOutcome, r.poDone] : null }
/* saved by an admin of his squadron, its war the one on the page */
const post = (who: Who, pid: string, day: number, outcome: PostOutcome = 'overseas') => { signInAs(who); expect(postOut(pid, D(day), outcome)).toBe(true) }

/* the one-day form: ⋯ → Post out on a day of his, the choice, and another date where given */
function form(pid: string, day: number, outcome: PostOutcome = 'overseas') {
  draw()
  fireEvent.click(screen.getByTestId(`cell-${pid}-${D(day)}`))
  fireEvent.click(more('bid-postout'))
  if (outcome !== 'overseas') click(`po-${outcome}`)
}
const formLine = (pid: string, day: number, outcome?: PostOutcome) => { form(pid, day, outcome); return words('po-blocked') }
/* a saved posting's own sheet: a day after it, pressed */
function sheet(pid: string, day = 28) {
  draw()
  fireEvent.click(screen.getByTestId(`cell-${pid}-${D(day)}`))
  expect(has('postout-sheet'), `${pid}'s own posting sheet`).toBeTruthy()
}
const sheetLine = (pid: string, day?: number) => { sheet(pid, day); return words('postout-blocked') }

const ASK = (nums = '150', when = 'Mon 20 Jul') => `From ${when}, only a master admin can plan ${nums}. Ask one to make an admin of ${nums}.`
const MAKE = (nums = '150', when = 'Mon 20 Jul') => `From ${when}, only a master admin can plan ${nums}. Make an admin of ${nums} on its Admin → Users.`

describe('the one-day form (D4720 — his ruling — ask him before changing)', () => {
  it('Hunter, the only one who holds Plan of 150: the day it begins, how a master admin makes one, and Post out still works', () => {
    form(PID.hunter, 20)
    expect(words('po-blocked')).toBe(MAKE())
    const line = screen.getByTestId('po-line'), amber = screen.getByTestId('po-blocked'), go = screen.getByTestId('po-confirm') as HTMLButtonElement
    expect(line.compareDocumentPosition(amber) & Node.DOCUMENT_POSITION_FOLLOWING, 'under what happens on the date').toBeTruthy()
    expect(amber.compareDocumentPosition(go) & Node.DOCUMENT_POSITION_FOLLOWING, 'above the button').toBeTruthy()
    expect(go.disabled, 'a warning, never a refusal').toBe(false)
    fireEvent.click(go)
    expect(saved(PID.hunter)).toEqual([D(19), 'overseas', undefined])
  })
  it('it follows the date in the box, and today or earlier reads "From today"', () => {
    form(PID.hunter, 20)
    pickDate(screen.getByTestId('po-date'), D(24))
    expect(words('po-blocked')).toBe(MAKE('150', 'Fri 24 Jul'))
    for (const day of [15, 10]) {
      pickDate(screen.getByTestId('po-date'), D(day))
      expect(words('po-blocked'), D(day)).toBe('From today, only a master admin can plan 150. Make an admin of 150 on its Admin → Users.')
    }
  })
  it('a Delete says it, a SANS posting does not: he stays an admin', () => {
    expect(formLine(PID.hunter, 20, 'delete')).toBe(MAKE())
    expect(formLine(PID.hunter, 20, 'sans')).toBeNull()
  })
  it('read by one who cannot make an admin of 150: whom to ask', () => {
    rangerPlans()
    signInAs('ranger')
    expect(formLine(PID.hunter, 20)).toBe(ASK())
  })
  it('nobody loses a squadron: no line — a man who plans none, and a second one who stays', () => {
    expect(formLine(PID.ranger, 20)).toBeNull()
    rangerPlans(u150)
    expect(formLine(PID.hunter, 20)).toBeNull()
  })
  it('a second holder whose sign-in is off does not count', () => {
    rangerPlans(u150)
    expect(formLine(PID.hunter, 20), '(control) Ranger can sign in').toBeNull()
    signInAs('saber')
    expect(updateAccount(ACCT.ranger, { on: false })).toBeNull()
    expect(formLine(PID.hunter, 20)).toBe(MAKE())
  })
  it('his own Delete, which the app refuses: nothing is foretold; his own Overseas Sqn is', () => {
    rangerPlans()
    signInAs('hunter')
    expect(formLine(PID.hunter, 20, 'delete')).toBeNull()
    expect(formLine(PID.hunter, 20)).toBe(ASK())
  })
  it('his own Delete that will wait on a week that cannot be read is not foretold: the sheet says why it waits', () => {
    signInAs('saber')
    expect(postingPlanNote(PID.hunter, 'delete', D(20)), '(control)').toBe(MAKE())
    stashPut('20/07/2026', '{"unreadable":true}')
    try {
      expect(postingPlanNote(PID.hunter, 'delete', D(20))).toBeNull()
      expect(postingPlanNote(PID.hunter, 'overseas', D(20)), 'Overseas Sqn reads no week').toBe(MAKE())
    } finally { stashDrop('20/07/2026') }
  })
  it('two squadrons on one day are one sentence, on two days one each, with one ending', () => {
    const u151 = makeUnit('151', ACCT.hunter)
    expect(formLine(PID.hunter, 20)).toBe('From Mon 20 Jul, only a master admin can plan 150 and 151. Make an admin of each on its own Admin → Users.')
    rangerPlans(u151)
    post('saber', PID.ranger, 22)
    expect(formLine(PID.hunter, 20)).toBe('From Mon 20 Jul, only a master admin can plan 150. From Wed 22 Jul, only a master admin can plan 151. Make an admin of each on its own Admin → Users.')
    signInAs('ranger')
    expect(formLine(PID.hunter, 20)).toBe('From Mon 20 Jul, only a master admin can plan 150. From Wed 22 Jul, only a master admin can plan 151. Ask one to make an admin of each.')
  })
  it('the last admin’s line is as it was, and stands alone where both would speak', () => {
    access(ACCT.kestrel, { grants: { [u150]: 'plan' } })
    access(ACCT.hunter, { grants: { [u150]: 'none' } })
    signInAs('kestrel')
    expect(worldUnit()).toBe('u149')
    form(PID.kestrel, 20)
    expect(words('po-blocked')).toBe("Kestrel is 149's last admin. The posting waits until 149 has another admin.")
  })
})

describe('the day the last Plan ends, not always the day picked (D4720 — his ruling — ask him before changing)', () => {
  beforeEach(() => rangerPlans(u150))
  it('Hunter’s posting saved for Mon 20 Jul, Ranger’s set for the Fri before: Mon 20 Jul; set for the Wed after: that Wed', () => {
    post('saber', PID.hunter, 20)
    form(PID.ranger, 17)
    expect(words('po-blocked')).toBe(MAKE())
    pickDate(screen.getByTestId('po-date'), D(22))
    expect(words('po-blocked')).toBe(MAKE('150', 'Wed 22 Jul'))
    pickDate(screen.getByTestId('po-date'), D(20))
    expect(words('po-blocked'), 'both on one day').toBe(MAKE())
  })
  it('the other way about: the earlier one saved first', () => {
    post('saber', PID.ranger, 17)
    expect(formLine(PID.hunter, 20)).toBe(MAKE())
  })
  it('a second holder posted out as SANS stays an admin: no line', () => {
    post('saber', PID.ranger, 17, 'sans')
    expect(formLine(PID.hunter, 20)).toBeNull()
  })
  it('a second holder whose Delete waits on a week that cannot be read stays, and still plans', () => {
    post('saber', PID.ranger, 17, 'delete')
    expect(formLine(PID.hunter, 20), '(control) nothing holds it').toBe(MAKE())
    stashPut('20/07/2026', '{"unreadable":true}')
    try { expect(formLine(PID.hunter, 20)).toBeNull() } finally { stashDrop('20/07/2026') }
  })
  it('a second holder whose posting the app has given up stays, and still plans', () => {
    post('saber', PID.ranger, 17)
    expect(formLine(PID.hunter, 20), '(control) it is to come').toBe(MAKE())
    cleanup()
    setConflictChecker(ch => (ch.some(c => c.collection === 'people' && String(c.id) === PID.ranger) ? 'refused for the test' : null))
    at(D(16), 23, 54)
    act(() => { expect(pastMidnight()).toBe(D(17)) })
    act(() => { notify() })
    setConflictChecker(null)
    expect((PEOPLE as any)[PID.ranger].archived, 'it did not run').toBeFalsy()
    expect(formLine(PID.hunter, 20)).toBeNull()
  })
})

describe('a man the app would hold as his own squadron’s last admin never goes (D4720 — his ruling — ask him before changing)', () => {
  /* 149 — Kestrel its admin; Osprey made the second; Hunter's Plan of 150 taken, so only 149's men plan it */
  const only149 = (...of: Array<'kestrel' | 'osprey'>) => {
    ospreyAdmin(...(of.includes('osprey') ? [u150] : []))
    if (of.includes('kestrel')) access(ACCT.kestrel, { grants: { [u150]: 'plan' } })
    access(ACCT.hunter, { grants: { [u150]: 'none' } })
  }
  for (const [first, second] of [['kestrel', 'osprey'], ['osprey', 'kestrel']] as const) {
    it(`both hold Plan of 150, ${first} saved first for the 17th, ${second} for the 20th: the later is held, so 150 is never lost`, () => {
      only149('kestrel', 'osprey')
      post('kestrel', PID[first], 17)
      expect(formLine(PID[second], 20)).toBeNull()
      expect(sheetLine(PID[first])).toBeNull()
    })
    it(`…and with ${second}'s, the later, entered first`, () => {
      only149('kestrel', 'osprey')
      post('kestrel', PID[second], 20)
      expect(formLine(PID[first], 17)).toBeNull()
      expect(sheetLine(PID[second])).toBeNull()
    })
  }
  it('an earlier leaver who holds no Plan is why the holder is held: no line, where without him there is one', () => {
    only149('kestrel')
    signInAs('kestrel')
    expect(formLine(PID.kestrel, 20), '(control) Osprey stays').toBe(ASK())
    post('kestrel', PID.osprey, 17)
    expect(formLine(PID.kestrel, 20)).toBeNull()
  })
})

describe('every squadron’s saved postings are read (D4720 — his ruling — ask him before changing)', () => {
  it('Hunter’s in 142’s war and Osprey’s in 149’s, both holding Plan of 150: each sheet names the later day', () => {
    ospreyAdmin(u150)
    post('saber', PID.hunter, 20)
    expect(sheetLine(PID.hunter), 'Osprey stays').toBeNull()
    signInAs('kestrel')
    expect(worldUnit(), '149’s war on the page').toBe('u149')
    expect(formLine(PID.osprey, 22)).toBe(ASK('150', 'Wed 22 Jul'))
    post('kestrel', PID.osprey, 22)
    expect(sheetLine(PID.osprey)).toBe(ASK('150', 'Wed 22 Jul'))
    signInAs('saber')
    expect(worldUnit(), '142’s war on the page').toBe('u142')
    expect(sheetLine(PID.hunter)).toBe(MAKE('150', 'Wed 22 Jul'))
  })
})

describe('a saved posting’s own sheet (D4720 — his ruling — ask him before changing)', () => {
  it('opened untouched it names its day; moved, the new day', () => {
    post('saber', PID.hunter, 20)
    sheet(PID.hunter)
    expect(words('postout-blocked')).toBe(MAKE())
    pickDate(screen.getByTestId('postout-date'), D(24))
    expect(saved(PID.hunter)![0]).toBe(D(23))
    expect(words('postout-blocked')).toBe(MAKE('150', 'Fri 24 Jul'))
    rangerPlans(u150); redraw()
    expect(words('postout-blocked'), 'a posting still to run keeps no old line: Ranger plans it now').toBeNull()
    access(ACCT.ranger, { grants: { [u150]: 'none' } }); redraw()
    expect(words('postout-blocked')).toBe(MAKE('150', 'Fri 24 Jul'))
    click('postout-sans')
    expect(words('postout-blocked'), 'changed to SANS').toBeNull()
  })
  it('moved to today it runs at the pick: the sheet stays, and so does the line, until the next edit there', () => {
    post('saber', PID.hunter, 20)
    sheet(PID.hunter)
    pickDate(screen.getByTestId('postout-date'), D(15))
    expect((PEOPLE as any)[PID.hunter].archived, 'it ran').toBe(true)
    expect(has('postout-sheet'), 'the sheet stays open').toBeTruthy()
    const line = 'From today, only a master admin can plan 150. Make an admin of 150 on its Admin → Users.'
    expect(words('postout-blocked')).toBe(line)
    redraw()
    expect(words('postout-blocked'), 'still there after a redraw').toBe(line)
    act(() => { click('postout-sans') })
    expect(words('postout-blocked'), 'the next edit there').toBeNull()
  })
  it('…a Delete asked for is that next edit too; Cancel does not bring it back', () => {
    post('saber', PID.hunter, 20)
    sheet(PID.hunter)
    pickDate(screen.getByTestId('postout-date'), D(15))
    expect(words('postout-blocked')).toMatch(/^From today/)
    click('postout-delete')
    expect(words('postout-blocked')).toBeNull()
    click('postout-delete-cancel')
    expect(words('postout-blocked')).toBeNull()
  })
  it('…and it is never on another man’s sheet', () => {
    rangerPlans()
    post('saber', PID.ranger, 20)
    post('saber', PID.hunter, 20)
    sheet(PID.hunter)
    pickDate(screen.getByTestId('postout-date'), D(15))
    expect(words('postout-blocked')).toMatch(/^From today/)
    fireEvent.click(screen.getByTestId(`cell-${PID.ranger}-${D(28)}`))
    expect(screen.getByTestId('postout-sheet').textContent).toContain('Ranger')
    expect(words('postout-blocked')).toBeNull()
  })
  it('…or the sheet closes', () => {
    post('saber', PID.hunter, 20)
    sheet(PID.hunter)
    pickDate(screen.getByTestId('postout-date'), D(15))
    expect(words('postout-blocked')).toMatch(/^From today/)
    click('postout-cancel')
    fireEvent.click(screen.getByTestId(`cell-${PID.hunter}-${D(28)}`))
    expect(has('postout-sheet')).toBeTruthy()
    expect(words('postout-blocked')).toBeNull()
  })
  it('a SANS posting already run, changed to Overseas Sqn, runs at the tap: the line the same', () => {
    post('saber', PID.hunter, 15, 'sans')
    expect(saved(PID.hunter), 'it ran as it was saved').toEqual([D(14), 'sans', D(15)])
    sheet(PID.hunter)
    expect(words('postout-blocked')).toBeNull()
    act(() => { click('postout-overseas') })
    expect((PEOPLE as any)[PID.hunter].archived, 'it ran').toBe(true)
    expect(has('postout-sheet')).toBeTruthy()
    expect(words('postout-blocked')).toBe('From today, only a master admin can plan 150. Make an admin of 150 on its Admin → Users.')
  })
  it('a change that ends nobody’s Plan leaves no line behind', () => {
    rangerPlans(u150)
    post('saber', PID.hunter, 20)
    sheet(PID.hunter)
    pickDate(screen.getByTestId('postout-date'), D(15))
    expect((PEOPLE as any)[PID.hunter].archived).toBe(true)
    expect(words('postout-blocked')).toBeNull()
  })
  it('a Delete asked for says it before it is pressed: the chip’s question, and a date moved to today', () => {
    post('saber', PID.hunter, 20, 'sans')
    sheet(PID.hunter)
    expect(words('postout-blocked'), 'SANS as saved').toBeNull()
    click('postout-delete')
    expect(words('postout-blocked'), '"Delete Hunter?"').toBe(MAKE())
    click('postout-delete-go')
    expect(saved(PID.hunter)).toEqual([D(19), 'delete', undefined])
    pickDate(screen.getByTestId('postout-date'), D(15))
    expect(has('postout-delete-ask'), '"Delete Hunter now?"').toBeTruthy()
    expect(words('postout-blocked')).toMatch(/^From today, only a master admin can plan 150\./)
    expect(saved(PID.hunter)![0], 'nothing saved yet').toBe(D(19))
  })
})

/* the drag window's posting form over two of his days, as a mouse drags them */
function dragForm(pid: string) {
  draw()
  const from = screen.getByTestId(`cell-${pid}-${D(20)}`), to = screen.getByTestId(`cell-${pid}-${D(21)}`)
  document.elementFromPoint = () => to
  const p = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }
  act(() => { from.dispatchEvent(new PointerEvent('pointerdown', { ...p, bubbles: true })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...p, clientX: 40 })) })
  fireEvent.click(to)
  fireEvent.click(more('sel-postout'))
}
/* THE DELETE QUESTION CARRIES THE LINE (his D4723, 28 Dec 26: "1A"): it opens over the sheet's amber line, so the same words
   stand in it, under its grey line, wherever the sheet has them; a sheet with none adds nothing to it */
describe('the Delete question carries the sheet’s amber line (D4723 — his ruling — ask him before changing)', () => {
  const inCard = (testid: string) => screen.getByTestId(testid).querySelector('.askcard-warn')?.textContent ?? null
  it('the one-day form; and nothing on it while another can still plan 150', () => {
    signInAs('saber')
    form(PID.hunter, 20, 'delete')
    click('po-confirm')
    expect(inCard('po-delete-ask')).toBe(MAKE())
    const part = screen.getByTestId('po-delete-ask').querySelector('.askcard-sub')!
    expect([part.firstChild!.nodeType === Node.TEXT_NODE, (part.lastChild as Element).className], 'under the grey words').toEqual([true, 'askcard-warn'])
    rangerPlans(u150)
    signInAs('saber')
    form(PID.hunter, 20, 'delete')
    click('po-confirm')
    expect(inCard('po-delete-ask')).toBeNull()
  })
  it('a saved posting’s sheet: "Delete Hunter?", and "Delete Hunter now?" with today’s words', () => {
    post('saber', PID.hunter, 20, 'sans')
    sheet(PID.hunter)
    click('postout-delete')
    expect(inCard('postout-delete-ask')).toBe(MAKE())
    click('postout-delete-go')
    pickDate(screen.getByTestId('postout-date'), D(15))
    expect(inCard('postout-delete-ask')).toMatch(/^From today, only a master admin can plan 150\./)
    expect(inCard('postout-delete-ask')).toBe(words('postout-blocked'))
  })
  it('the drag window', () => {
    signInAs('saber')
    dragForm(PID.hunter)
    click('sel-po-delete')
    click('sel-po-confirm')
    expect(inCard('sel-po-delete-ask')).toBe(MAKE())
  })
  it('the line that says why it would wait, where that is the sheet’s', () => {
    setPostingBlockLookup(() => 'It waits.')
    try {
      signInAs('saber')
      form(PID.hunter, 20, 'delete')
      click('po-confirm')
      expect(inCard('po-delete-ask')).toBe('It waits.')
    } finally { setPostingBlockLookup(null) }
  })
  it('149’s last admin, in the app’s own words: "Delete Kestrel?" says he is not deleted until 149 has another (his "6 yes", 29 Dec 26)', () => {
    signInAs('kestrel')
    form(PID.kestrel, 20, 'delete')
    click('po-confirm')
    expect(inCard('po-delete-ask')).toBe("Kestrel is 149's last admin. He is not deleted until 149 has another admin.")
  })
})
describe('why it would wait comes first, one amber line on each sheet (D4720 — his ruling — ask him before changing)', () => {
  it('both lookups answering: the three sheets show the first alone', () => {
    post('saber', PID.hunter, 20)
    setPostingBlockLookup(() => 'It waits.')
    setPostingPlanLookup(() => 'It ends a Plan.')
    expect(formLine(PID.ranger, 20)).toBe('It waits.')
    expect(sheetLine(PID.hunter)).toBe('It waits.')
    dragForm(PID.ranger)
    expect(words('sel-po-blocked')).toBe('It waits.')
  })
})

describe('the drag window (D4720 — his ruling — ask him before changing)', () => {
  it('the same line, following the date in its box', () => {
    signInAs('saber')
    dragForm(PID.hunter)
    expect(words('sel-po-blocked')).toBe(MAKE())
    expect((screen.getByTestId('sel-po-confirm') as HTMLButtonElement).disabled).toBe(false)
    pickDate(screen.getByTestId('sel-po-date'), D(24))
    expect(words('sel-po-blocked')).toBe(MAKE('150', 'Fri 24 Jul'))
    click('sel-po-sans')
    expect(words('sel-po-blocked')).toBeNull()
  })
  /* (Astra's read of 28 Dec 26) the window stays open while he works on another page (D641), and the grid behind it is not
     drawn again for a change of who may do what: the line is worked out again by itself, both ways */
  it('left open while Ranger’s Plan of 150 is ended, then given back, on Admin → Users: the line comes and goes', () => {
    rangerPlans(u150)
    signInAs('saber')
    dragForm(PID.hunter)
    expect(words('sel-po-blocked')).toBeNull()
    const plan = (want: string) => { act(() => { expect(saveAccess(ACCT.ranger, { grants: { [u150]: want } } as any)).toBeNull(); unitsLoad(); notify() }) }
    plan('none')
    expect(words('sel-po-blocked')).toBe(MAKE())
    plan('plan')
    expect(words('sel-po-blocked')).toBeNull()
  })
  it('the one-day form the same', () => {
    rangerPlans(u150)
    signInAs('saber')
    form(PID.hunter, 20)
    expect(words('po-blocked')).toBeNull()
    act(() => { expect(saveAccess(ACCT.ranger, { grants: { [u150]: 'none' } } as any)).toBeNull(); unitsLoad(); notify() })
    expect(words('po-blocked')).toBe(MAKE())
  })
  it('a saved posting’s own sheet the same', () => {
    rangerPlans(u150)
    post('saber', PID.hunter, 20)
    sheet(PID.hunter)
    expect(words('postout-blocked')).toBeNull()
    act(() => { expect(saveAccess(ACCT.ranger, { grants: { [u150]: 'none' } } as any)).toBeNull(); unitsLoad(); notify() })
    expect(words('postout-blocked')).toBe(MAKE())
  })
})

/* WHAT THE SHEETS FORETELL IS WHAT THE APP THEN DOES. Each case saves its postings, reads every posted man's own sheet, then
   takes the clock past each date by the app's own midnight wake, its own posting pass carrying them out, and notes the first
   day nobody but a master admin can plan each squadron. The two must agree, squadron by squadron and day by day. */
type Posted = readonly [who: 'hunter' | 'ranger' | 'kestrel' | 'osprey', day: number, outcome?: PostOutcome]
interface Case { name: string; plans: Partial<Record<Posted[0], readonly string[]>>; posts: readonly Posted[]; lost: Record<string, number> }
const CASES: Case[] = [
  { name: 'the only holder, Overseas Sqn', plans: { hunter: ['150'] }, posts: [['hunter', 20]], lost: { 150: 20 } },
  { name: 'the only holder, a Delete', plans: { hunter: ['150'] }, posts: [['hunter', 18, 'delete']], lost: { 150: 18 } },
  { name: 'the only holder, SANS', plans: { hunter: ['150'] }, posts: [['hunter', 18, 'sans']], lost: {} },
  { name: 'two of 142, on two days', plans: { hunter: ['150'], ranger: ['150'] }, posts: [['hunter', 20], ['ranger', 17]], lost: { 150: 20 } },
  { name: 'two of 142, on one day', plans: { hunter: ['150'], ranger: ['150'] }, posts: [['hunter', 18], ['ranger', 18, 'delete']], lost: { 150: 18 } },
  { name: 'one of two', plans: { hunter: ['150'], ranger: ['150'] }, posts: [['ranger', 17]], lost: {} },
  { name: 'one of 142 and one of 149, the 149 man free to go', plans: { hunter: ['150'], osprey: ['150'] }, posts: [['hunter', 17], ['osprey', 21]], lost: { 150: 21 } },
  { name: '149’s two admins, the later held as its last', plans: { hunter: [], kestrel: ['150'], osprey: ['150'] }, posts: [['kestrel', 17], ['osprey', 20]], lost: {} },
  { name: '149’s two admins, the holder held because the other went first', plans: { hunter: [], kestrel: ['150'], osprey: [] }, posts: [['osprey', 17], ['kestrel', 20]], lost: {} },
  { name: '149’s two admins, the holder first', plans: { hunter: [], kestrel: ['150'], osprey: [] }, posts: [['osprey', 20], ['kestrel', 17]], lost: { 150: 17 } },
  { name: 'two squadrons on two days', plans: { hunter: ['150', '151'], ranger: ['151'] }, posts: [['hunter', 17], ['ranger', 21]], lost: { 150: 17, 151: 21 } },
  { name: 'three of the two squadrons, 149’s holder held', plans: { hunter: ['150'], kestrel: ['150'], osprey: ['151'] }, posts: [['osprey', 17], ['hunter', 18], ['kestrel', 19]], lost: { 151: 17 } },
]
describe('the sheets against the app’s own posting pass, the clock past the dates (D4720 — his ruling — ask him before changing)', () => {
  it.each(CASES)('$name', ({ plans, posts, lost }) => {
    const unitOf: Record<string, string> = { 150: u150, 151: makeUnit('151', ACCT.hunter) }
    for (const who of ['ranger', 'osprey', 'kestrel'] as const) {
      if (plans[who]) access(ACCT[who], { role: 'admin', grants: Object.fromEntries(plans[who]!.map(n => [unitOf[n]!, 'plan'])) })
    }
    access(ACCT.hunter, { grants: Object.fromEntries(['150', '151'].map(n => [unitOf[n]!, plans.hunter?.includes(n) ? 'plan' : 'none'])) })
    const own = (who: Posted[0]): Who => (who === 'hunter' || who === 'ranger' ? 'saber' : 'kestrel')
    for (const [who, day, outcome] of posts) post(own(who), PID[who], day, outcome)

    /* what the sheets say */
    const foretold: Record<string, number> = {}
    for (const [who] of posts) {
      signInAs(own(who))
      const line = sheetLine(PID[who]) ?? ''
      for (const m of line.matchAll(/From \w{3} (\d+) Jul, only a master admin can plan ([\d, and]+)\./g)) {
        for (const num of m[2]!.match(/\d+/g)!) {
          expect(foretold[num] ?? +m[1]!, `one day for ${num}, whichever sheet is read`).toBe(+m[1]!)
          foretold[num] = +m[1]!
        }
      }
    }
    cleanup()

    /* what the app does, a night at a time */
    signInAs('saber')
    const nobody = (num: string) => {
      const p = plannersIn(unitRows(), ACCOUNTS_LIST, pid => (PEOPLE as any)[pid], unitOf[num]!, todayIso())
      return !p.own.length && !p.plan.length
    }
    const nums = Object.keys(unitOf).filter(n => !nobody(n))
    const happened: Record<string, number> = {}
    at(D(15), 23, 54)
    for (let day = 16; day <= 24; day++) {
      act(() => { expect(pastMidnight()).toBe(D(day)) })
      unitsLoad()
      for (const n of nums) if (!happened[n] && nobody(n)) happened[n] = day
    }
    expect(unitById(u150), '150 still stands').toBeTruthy()
    expect(happened, 'the app, on its own dates').toEqual(lost)
    expect(foretold, 'the sheets, beforehand').toEqual(happened)
  })
  /* (Astra's read of 28 Dec 26) nobody opens the app on either date: 149's two admins, the later leaver's posting saved
     first. The run takes them by their dates, as the sheets do: the holder goes, and the later is held as 149's last */
  for (const page of ['149’s war on the page', '142’s war on the page'] as const) {
    it(`asleep over both dates, the later posting saved first: the earlier goes first — ${page}`, () => {
      ospreyAdmin(u150)
      access(ACCT.hunter, { grants: { [u150]: 'none' } })
      post('kestrel', PID.kestrel, 20)
      post('kestrel', PID.osprey, 17)
      expect(sheetLine(PID.osprey)).toBe(ASK('150', 'Fri 17 Jul'))
      expect(sheetLine(PID.kestrel), 'he will be held, and holds no Plan').toBeNull()
      cleanup()
      if (page.startsWith('142')) signInAs('saber')
      expect(worldUnit()).toBe(page.startsWith('142') ? 'u142' : 'u149')
      at(D(19), 23, 55)
      act(() => { expect(pastMidnight()).toBe(D(20)) })
      const on = (acct: string) => ACCOUNTS_LIST.find(a => a.id === acct)!.on !== false
      expect({ osprey: on(ACCT.osprey), kestrel: on(ACCT.kestrel) }).toEqual({ osprey: false, kestrel: true })
    })
  }
  it('…and where the run waits behind another man’s Post out: still by their dates', () => {
    signInAs('saber')
    expect(addPersonAndAccount('rex', { cs: 'Rex', ini: 'RX', seat: 'FCP', cat: 'C' }, 'main', undefined, 'u149')).toBeNull()
    accountsLoad()
    const rex = accountByName('rex')!.pid
    ospreyAdmin(u150)
    access(ACCT.hunter, { grants: { [u150]: 'none' } })
    post('kestrel', PID.kestrel, 20)
    post('kestrel', PID.osprey, 17)
    signInAs('kestrel')
    /* the morning of the 20th, before the app's own wake: the first thing that runs is his press */
    at(D(20), 9)
    act(() => { expect(postOut(rex, D(20), 'overseas')).toBe(true) })
    const on = (acct: string) => ACCOUNTS_LIST.find(a => a.id === acct)!.on !== false
    expect({ osprey: on(ACCT.osprey), kestrel: on(ACCT.kestrel) }).toEqual({ osprey: false, kestrel: true })
  })
})
