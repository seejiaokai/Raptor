// @vitest-environment jsdom
/* G1-FIX2 ITEM 7 — A WAR SWITCH OVER "SELECTED DAYS" WITH TWO BOXES TYPED (chat 325's second fix round — the second reads'
   Opus F2). The panel for a block of picked days ("Selected days", ruled D3442, card 154's reading 15) leaves the grid and
   the page's bar working (D641, D642), and three presses switch the war under it — the panel then went with its boxes,
   nothing asked:
   - a bell line about the other war of his own squadron (leavewar/sync.ts openWarAt): his D3349 names a bell line — it asks;
   - the Period picker, and a clash line of the other war (leavewar/ui/Chrome.tsx): presses on the page that close the
     panel, built to ask too as a press that closes a sheet does (D3613 121 A) — THE COORDINATOR'S READING, put to him.
   Two boxes: "Discard what you typed?" first; Keep editing — the panel as typed, the war unchanged, a bell line left unread;
   Discard — the war switched. One box: switched quietly, as today.
   NOT THIS ROUND — A NEW DRAG ACROSS OTHER DAYS (the second reads' Fable F2): his D642 says a new drag replaces what the
   panel acts on, and whether that asks is his to decide (READING D642). Today's behaviour is pinned at the foot, marked as the open question.

   Through the real Leave War page (the app, Hunter — 142's admin, whose 142 holds two wars: JAN – DEC 26, y2026, on screen,
   and JAN – DEC 27, y2027), never a hand-made grid. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { askNewWar } from '../leavewar/ui/warask'
import { toastCount as shownNotes } from './toast'
import { routeClick } from './interactions'
import { act, fireEvent, render } from '@testing-library/react'
import { DayListSheet } from '../leavewar/ui/DayList'
import { leaveFiguresOf } from '../leavewar/state/store'
import { CounterForm } from '../leavewar/ui/CounterForm'
import { EventSheet } from '../leavewar/ui/EventSheet'
import { ManningSheet } from '../leavewar/ui/ManningSheet'
import { OpenDatesSheet } from '../leavewar/ui/OpenDatesSheet'
import { ReqNameForm } from '../leavewar/ui/ReqNameForm'
import { _asking, _timelineEntries, globalUndo, globalRedo } from '../undo/timeline'
import { rowDocIds } from '../state/docs'
import type { UndoEntry } from '../undo/types'
import { _snapView } from '../state/undo-wire'
import { commitSetDayApproved } from '../state/sched-commit'
import { dayApproved, signOf } from '../engine/publish'
import { withThird, signInAs, PID, ACCT, SIGN } from '../test-support/msq-world'
import { apprMode, apprStepAsked, askLw, setApprMode, subscribeLwNav } from '../leavewar/ui/lwnav'
import { updateAccount, signIn, sessionFor } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { notify } from '../state/store'
import { roleOf } from '../state/perms'
import { PEOPLE } from '../engine/people'
import { homeOn, todayIso } from '../state/units'
import { setWarSheetsProbe, UNSAID, warSheetCounts } from '../state/guard'
import { tapClock } from '../leavewar/ui/secondtap'
import { activeEnvelope, setConflictChecker } from '../command'
import { getState as lwState, createWar, loadWars, rawState, grantOil, grantTo, awardsOnDay, setBidState, setBidStates, setCell, setTypedBalance, holidayAdd, selectWar } from '../leavewar/state/store'
import { dayFacts, holidaysIn } from '../leavewar/sync'
import { makeWar } from '../leavewar/engine'
import { elevenCounters } from '../leavewar/testkit'
import { isUnread } from '../state/noticeseen'
import type { Notice } from '../state/notices'
import { discardStanding } from './discard'
import { $, tid, app, press, settle, note, guardTeardown, goLeaveWar, openAddForm, typeIn, doing } from '../test-support/msq-guard-testkit'
import { CURPAGE, setPage, setInpView, setInpMode } from '../state/view'
import { inputsLookahead } from './InputsPage'
import { line, tapLine, toastCount, toastsSince } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* the clash list the bar reads, handed in where a test says so (leavewar/clashperiod.test.tsx's way: a real clash in another
   period needs a published weekend in another year's schedule) — the real one otherwise */
const fake = vi.hoisted(() => ({ list: null as any[] | null, elsewhere: null as any[] | null }))
vi.mock('../leavewar/sync', async orig => {
  const real = await orig<typeof import('../leavewar/sync')>()
  return { ...real, getClashes: () => fake.list ?? real.getClashes() }
})
/* (Approvals' "+N pending in …" for the other war, handed in where item 4's test says so — the real count otherwise) */
vi.mock('../leavewar/approvals', async orig => {
  const real = await orig<typeof import('../leavewar/approvals')>()
  return { ...real, pendingElsewhere: () => fake.elsewhere ?? real.pendingElsewhere() }
})
/* (G1-fix4 item 4: the role the Leave War read at each draw of the slim "Back to Approvals" bar — the real bar otherwise) */
const slim = vi.hoisted(() => ({ roles: [] as string[] }))
vi.mock('../leavewar/ui/ApprovalsPage', async orig => {
  const real = await orig<typeof import('../leavewar/ui/ApprovalsPage')>()
  const { getState } = await import('../leavewar/state/store')
  return { ...real, SlimBar: () => { slim.roles.push(String(getState().role)); return real.SlimBar() } }
})

withThird()
beforeEach(() => { fake.list = null })
afterEach(async () => { fake.list = null; await guardTeardown() })

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const panel = () => tid('select-sheet')
const war = () => lwState().period.id
// Switching years redraws the grid even under Approvals. Keep the two
// real periods and the picker, but only draw dates these tests can use.
const nextJanuaryDay = () => makeWar('y2027', 'January', '2027-01-11', '2027-01-11')
const julyPeriods = () => [makeWar('y2026', 'July', '2026-07-15', '2026-07-24'), nextJanuaryDay()]
function earlier(w: ReturnType<typeof makeWar>, date: string) {
  w.recs.splice = { [date]: [{ kind: 'request', id: 'first', state: 'pending', code: 'LL' }] }
  return w
}

// A restored line is a new element. Observe which line scrolls, independently of which one wears the ring.
function watchLanding(top = 920) {
  const bounds = HTMLElement.prototype.getBoundingClientRect
  const scroll = vi.fn()
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, writable: true, value: scroll })
  const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return this.matches('.appr-line') ? new DOMRect(0, top, window.innerWidth, 60) : bounds.call(this)
  })
  return (row: HTMLElement) => {
    rect.mockRestore()
    if (original) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', original)
    else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView')
    expect(row).not.toBe(document.querySelector('.appr-line'))
    expect([...document.querySelectorAll('.appr-line.lw-ring')]).toEqual([row])
    expect(scroll.mock.contexts.filter(el => el instanceof HTMLElement && el.matches('.appr-line'))).toEqual([row])
    expect(scroll).toHaveBeenCalledWith({ block: 'center', inline: 'nearest' })
  }
}

function dayWindow(date: string, state: 'approved' | 'refused', press?: 'approve' | 'refuse', personId: string = PID.ranger) {
  const st = lwState()
  const sheet = render(<DayListSheet personId={personId} callsign={PEOPLE[personId]!.cs} date={date}
    view={st.views[personId]![date]!} role="admin" viewer={PID.hunter} period={st.period} onClose={() => {}} />)
  try {
    const ap = sheet.container.querySelector<HTMLButtonElement>('.dl-line .approve')!
    const rf = sheet.container.querySelector<HTMLButtonElement>('.dl-line .refuse')!
    expect([ap.textContent, rf.textContent, ap.disabled, rf.disabled]).toEqual([
      state === 'approved' ? 'Approved' : 'Approve', state === 'refused' ? 'Refused' : 'Refuse', false, false,
    ])
    if (press) fireEvent.click(press === 'approve' ? ap : rf)
  } finally { sheet.unmount() }
}
type Periods = ReturnType<typeof makeWar>[]
async function openGrid(periods?: Periods) {
  await app('hunter')
  if (periods) await doing(() => {
    // Loading alone leaves the dates unsaved. Select 2026 to save them
    // before the first edit, so its Undo cannot also undo the test setup.
    expect(loadWars(periods, 'y2027')).toBe(true)
    selectWar('y2026')
  })
  await goLeaveWar()
}
/** a man of 142's other than Hunter and Ranger, on the grid */
const man = (): string => Object.keys(PEOPLE).find(id => { const p = (PEOPLE as any)[id]; return !p.special && !p.archived && id !== PID.hunter && id !== PID.ranger && homeOn(id, todayIso()) === 'u142' && !!tid(`cell-${id}-2026-07-20`) })!
/** his days `a`–`b` picked by a drag on the grid (the panel opens) */
async function pickDays(pid: string, a = '2026-07-20', b = '2026-07-21') {
  const from = tid(`cell-${pid}-${a}`)!, to = tid(`cell-${pid}-${b}`)!
  ;(document as any).elementFromPoint = () => to
  await act(async () => {
    from.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }))
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 }))
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 }))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
  ;(document as any).elementFromPoint = () => null
  expect(panel(), 'the premise: the panel for the picked days').not.toBeNull()
}
const remarks = () => panel()?.querySelector<HTMLTextAreaElement | HTMLInputElement>('[data-testid="sel-remarks"] textarea, [data-testid="sel-remarks"] input, textarea[data-testid="sel-remarks"], input[data-testid="sel-remarks"]') ?? null
/** two boxes: AM, and remarks typed (his days empty, so the words have nowhere to go — they count) */
async function twoBoxes(both = true) {
  if (both) await press(tid('sel-portion-am'), 'AM')
  expect(remarks(), 'the premise: the remarks box').not.toBeNull()
  await act(async () => { fireEvent.change(remarks()!, { target: { value: 'Family trip' } }) })
  await settle()
  if (both) expect(warSheetCounts().some(c => c.boxes >= 2), 'the premise: two boxes').toBe(true)
}
/** Hunter on 142's Leave War, 2026 on screen, "Selected days" open over a man's two days with `both` boxes typed */
async function typedPanel(both = true, periods?: Periods) {
  await openGrid(periods)
  expect(war(), 'the premise: JAN – DEC 26 on screen').toBe('y2026')
  await pickDays(man())
  await twoBoxes(both)
}
/** a bell line about his own leave in JAN – DEC 27, the other war of his own squadron */
const otherWarLine = (): Notice => line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2027-01-11', b: '2027-01-11', d: 'approved' }, { name: 'Your leave', day: '2027-01-11' })
async function pickPeriod(id: string) {
  const sel = tid('war-picker') as HTMLSelectElement
  await act(async () => { sel.focus(); fireEvent.change(sel, { target: { value: id } }) })
  await settle()
}
function asked(at: Element | null) {
  expect(card(), 'it asks').not.toBeNull()
  expect(cardSub()).toBe('Selected days')
  expect(discardStanding()?.at, 'the card at the control pressed').toBe(at)
  expect(war(), 'the war unchanged while it stands').toBe('y2026')
  expect(remarks()?.value, 'the panel as typed').toBe('Family trip')
}

describe('Undo of a weekend publish on Edit Schedule with another Leave War period selected (D672, D4005)', () => {
  const credit = () => rawState().wars.find(w => w.period.id === 'y2026')!.recs.plasma?.['2026-07-18']?.some(r => r.kind === 'credit') ?? false
  beforeEach(() => {
    signInAs('saber')
    selectWar('y2027')
    setPage('editsched')
    // Saturday's duty earns OIL. Its credit belongs to the same Undo step as the publish.
    Object.assign(signOf(5), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
    expect(commitSetDayApproved(5, true)).toMatchObject({ ok: true })
    expect([war(), dayApproved(5), credit()]).toEqual(['y2027', true, true])
  })
  it.each([0, 2])('leaves a war window with %i typed boxes open without asking to discard', boxes => {
    let open = true
    const close = vi.fn(() => { open = false })
    const was = setWarSheetsProbe(() => open ? [{ showOnly: false, close, count: () => ({ boxes }) }] : [])
    try {
      expect(globalUndo()).toMatchObject({ ok: true })
      expect(CURPAGE).toBe('editsched')
      expect(close).not.toHaveBeenCalled()
      expect(discardStanding()).toBeNull()
    } finally { setWarSheetsProbe(was) }
  })
  it('withdraws and restores the credit without moving the period behind Edit Schedule', () => {
    expect(globalUndo()).toMatchObject({ ok: true })
    expect([CURPAGE, war(), dayApproved(5), credit()]).toEqual(['editsched', 'y2027', false, false])
    expect(globalRedo()).toMatchObject({ ok: true })
    expect([CURPAGE, war(), dayApproved(5), credit()]).toEqual(['editsched', 'y2027', true, true])
  })
  it('still undoes the publish when a war window cannot close', () => {
    const was = setWarSheetsProbe(() => [{ showOnly: false, close: () => {}, count: () => ({ boxes: 0 }) }])
    try {
      expect(globalUndo()).toMatchObject({ ok: true })
      expect([dayApproved(5), credit()]).toEqual([false, false])
    } finally { setWarSheetsProbe(was) }
  })
})

/* (the kit's press, by its own name: one group below gives its presses a clock) */
const pressAtOnce = press
describe('Approvals shows the decision brought back by Undo or Redo (D4006, D1421)', () => {
  /* THE DAY'S CLOCK STANDS STILL IN THIS WORLD, and on Approvals a line decides only once it has stood where it stands for its split second (D4036, D4796;
     leavewar/ui/apprstood.test.tsx): the list just opened, and the line an Undo or a Redo brought back, would never decide here. So each press in this group
     comes 2 s after whatever went before it, as a person's does. What a press made sooner does is that file's to ask */
  const press: typeof pressAtOnce = async (el, what) => { vi.setSystemTime(Date.now() + 2000); await pressAtOnce(el, what) }
  const day = '2026-02-12'
  const lines = (code: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="appr-line-${PID.ranger}"]`)]
    .filter(l => l.querySelector('[data-testid="appr-box"]')?.textContent === code)
  const button = (l: HTMLElement, which: 'approve' | 'refuse') => l.querySelector<HTMLButtonElement>(`[data-testid="appr-${which}"]`)!
  const seen = (l: HTMLElement) => {
    const a = button(l, 'approve'), r = button(l, 'refuse')
    return [a.textContent, r.textContent, a.disabled, r.disabled, l.querySelector('[data-testid="appr-why"]')?.textContent ?? '']
  }
  const figures = (l: HTMLElement) => ['days', 'bal', 'avail'].map(k => l.querySelector(`.appr-${k}`)!.textContent!.trim())
  const recs = () => (rawState().wars.find(w => w.period.id === 'y2026')!.recs[PID.ranger]?.[day] ?? [])
    .flatMap(r => r.kind === 'request' ? [`${r.code}:${r.state}`] : []).sort()
  const februaryPeriods = () => [earlier(makeWar('y2026', 'February', '2026-02-10', day), '2026-02-10'), nextJanuaryDay()]
  async function start(typed = false, periods?: Periods) {
    await openGrid(periods)
    expect(war()).toBe('y2026')
    await doing(() => {
      if (typed) expect(setTypedBalance(PID.ranger, 'LVE', 20, 0)).toBe(true)
      expect(setCell(PID.ranger, day, 'LL')).toBe(true)
    })
    await press(tid('lw-tab-approvals'))
    expect(lines('LL')).toHaveLength(1)
  }
  async function fromNextYear(action: 'undo' | 'redo') {
    await pickPeriod('y2027')
    expect(war()).toBe('y2027')
    await press($('#' + action + 'Btn'))
    expect(war()).toBe('y2026')
  }

  const tap = (code: string, choice: 'approve' | 'refuse') =>
    press(button(lines(code)[0]!, choice))

  const addOL = () => doing(() => {
    expect(setCell(PID.ranger, '2026-02-11', 'OL')).toBe(true)
  })

  const bothDays = ['2026-02-11', '2026-02-12'].map(date => ({
    personId: PID.ranger, date,
  }))

  it('D4006 D4036 — Redo removes only the second distinct line restored by Undo', async () => {
    await start(false, februaryPeriods())
    await addOL()
    await tap('LL', 'approve')
    await tap('OL', 'approve')
    await fromNextYear('undo')
    await press($('#undoBtn'))

    expect(lines('LL').map(seen)).toEqual([
      ['Approve', 'Refuse', false, false, ''],
    ])

    await press($('#redoBtn'))
    expect(lines('LL')).toHaveLength(0)
    expect(lines('OL')).toHaveLength(1)
    dayWindow(day, 'approved', 'approve')
    expect(recs()).toEqual(['LL:pending'])
  })

  it('D4006, D1421 — Undo splits adjacent grid requests restored in different states',
    async () => {
      await start()
      await doing(() => {
        expect(setCell(PID.ranger, '2026-02-11', 'LL')).toBe(true)
        setBidState(PID.ranger, '2026-02-11', 'refused')
        expect(setBidStates(bothDays, 'approved').decided).toBe(2)
      })

      await fromNextYear('undo')
      const restored = lines('LL').map(seen)
      expect(restored).toHaveLength(1)
      dayWindow('2026-02-11', 'refused')
      expect(restored).toContainEqual(
        ['Approve', 'Refuse', false, false, ''],
      )
    })

  it.each(['appr-m-2026-03', 'appr-new'])(
    'D672 — Undo reveals a request hidden by %s', async chip => {
      await start()
      await tap('LL', 'approve')
      await press(tid(chip))
      expect(lines('LL')).toHaveLength(0)

      await press($('#undoBtn'))
      expect(recs()).toEqual(['LL:pending'])
      expect(lines('LL')).toHaveLength(1)
      expect(lines('LL')[0]!.classList.contains('lw-ring')).toBe(true)
      await press(tid(chip))
      await press($('#redoBtn'))
      expect(lines('LL')).toHaveLength(0)
      expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
      dayWindow(day, 'approved')
    },
  )

  it.each(['desktop', 'phone'])('D4013 — %s Undo drops Ranger and reveals Blade pending, Redo reveals a usable refusal', async size => {
    const phone = size === 'phone'
    const width = phone ? 402 : 1536
    vi.spyOn(document.documentElement, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, width, 874))
    vi.stubGlobal('innerWidth', width)
    vi.stubGlobal('innerHeight', 874)
    vi.stubGlobal('matchMedia', (media: string) => ({
      media, matches: phone && media === '(max-width: 700px)',
      addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
    }))
    try {
      await start(false, februaryPeriods())
      await doing(() => { expect(setCell('slash', day, 'LL')).toBe(true) })
      const blade = () => tid('appr-line-slash') as HTMLElement
      await tap('LL', 'approve')
      expect(blade().classList.contains('ph')).toBe(phone)
      await press(button(blade(), 'refuse'))
      expect(lines('LL')).toHaveLength(0)
      expect(blade()).toBeFalsy()
      dayWindow(day, 'approved')
      const landed = watchLanding()
      if (!phone) vi.spyOn(tid('appr-scroll')!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 120, width, 700))
      await press($('#undoBtn'))
      expect(lines('LL')).toHaveLength(0)
      expect(seen(blade())).toEqual(['Approve', 'Refuse', false, false, ''])
      landed(blade())
      await press($('#redoBtn'))
      expect(lines('LL')).toHaveLength(0)
      expect(blade()).toBeFalsy()
      expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
      dayWindow(day, 'refused', 'approve', 'slash')
      dayWindow(day, 'approved', 'refuse', 'slash')
      dayWindow(day, 'refused', undefined, 'slash')
    } finally {
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    }
  })

  it('D4013 — Undo of an award clears earlier decisions without marking a request', async () => {
    await start()
    await tap('LL', 'approve')
    await doing(() => { expect(grantOil([PID.hunter], 1, day, 'Exercise')).toBeNull() })
    await press($('#undoBtn'))
    expect(lines('LL').length).toBe(0)
    expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
  })

  const warBalance = () => String(leaveFiguresOf(PID.ranger).kinds.LVE.war)

  it('D4013 — a changed decision shows the current balance on both sides', async () => {
    await start(true, februaryPeriods())
    await addOL()
    const balance = warBalance

    expect(balance()).toBe('18')
    await tap('LL', 'refuse')
    await tap('OL', 'refuse')
    expect.soft(balance()).toBe('20')

    expect(lines('LL')).toHaveLength(0)
    dayWindow(day, 'refused', 'approve')
    expect.soft(balance()).toBe('19')
    await fromNextYear('undo')
    dayWindow(day, 'refused')
    expect(balance()).toBe('20')
    await fromNextYear('redo')
    dayWindow(day, 'approved')
    expect(lines('LL')).toHaveLength(0)
    expect(balance()).toBe('19')
  })

  it('D4013 — Redo of two grid refusals frees both days',
    async () => {
      await start(true, februaryPeriods())
      await addOL()
      const balances = () => ['LL', 'OL'].map(
        code => figures(lines(code)[0]!)[1],
      )
      expect(balances()).toEqual(['18', '18'])

      await doing(() => {
        expect(setBidStates(bothDays, 'refused').decided).toBe(2)
      })
      await fromNextYear('undo')
      expect(balances()).toEqual(['18', '18'])
      await fromNextYear('redo')
      expect([...lines('LL'), ...lines('OL')]).toHaveLength(0)
      for (const { date } of bothDays) dayWindow(date, 'refused')
      expect(warBalance()).toBe('20')
    })

  it('D672 — a placed afternoon bid never rings the unchanged morning bid',
    async () => {
      await openGrid(februaryPeriods())
      await doing(() => {
        expect(setCell(PID.ranger, day, '*LL')).toBe(true)
        vi.setSystemTime(new Date(Date.now() + 60000))
        expect(setCell(PID.ranger, day, 'OL*')).toBe(true)
      })
      await press(tid('lw-tab-approvals'))

      await fromNextYear('undo')
      expect(lines('OL')).toHaveLength(0)
      expect.soft(lines('LL')[0]!.classList.contains('lw-ring'))
        .toBe(false)

      const landed = watchLanding()
      await fromNextYear('redo')
      landed(lines('OL')[0]!)
      expect(lines('LL')[0]!.classList.contains('lw-ring')).toBe(false)
    })

  it('D672 — a phone approval cut by one physical pixel is brought clear',
    async () => {
      vi.spyOn(document.documentElement, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 402, 874))
      vi.stubGlobal('devicePixelRatio', 3)
      vi.stubGlobal('innerWidth', 402)
      vi.stubGlobal('innerHeight', 874)
      vi.stubGlobal('matchMedia', (q: string) => ({
        matches: q === '(max-width: 700px)',
        media: q,
        addEventListener() {}, removeEventListener() {},
        addListener() {}, removeListener() {},
      }))
      try {
        await start(false, februaryPeriods())
        await tap('LL', 'approve')
        expect(lines('LL')).toHaveLength(0)
        const landed = watchLanding(814 + 1 / 3)
        await press($('#undoBtn'))
        const row = lines('LL')[0]!
        expect(row.classList.contains('ph')).toBe(true)
        landed(row)
      } finally {
        vi.unstubAllGlobals()
        vi.restoreAllMocks()
      }
    })

  it('D4006 D4069 — grid path, the OL alone after Undo and Redo', async () => {
    await openGrid(februaryPeriods())
    await doing(() => { expect(setCell(PID.ranger, day, 'LL')).toBe(true) })
    await doing(() => setBidState(PID.ranger, day, 'refused'))
    await doing(() => { expect(setCell(PID.ranger, day, 'OL')).toBe(true) })
    expect(recs()).toEqual(['OL:pending'])
    await doing(() => setBidState(PID.ranger, day, 'refused'))
    expect(recs()).toEqual(['OL:refused'])
    await press(tid('lw-tab-approvals'))
    const landed = watchLanding()
    await fromNextYear('undo')
    expect(recs()).toEqual(['OL:pending'])
    expect.soft(lines('LL').map(seen)).toEqual([])
    expect.soft(lines('OL').map(seen)).toEqual([['Approve', 'Refuse', false, false, '']])
    landed(lines('OL')[0]!)
    await fromNextYear('redo')
    expect.soft(lines('LL').map(seen)).toEqual([])
    expect(lines('OL')).toHaveLength(0)
    dayWindow(day, 'refused')
  })

  it('a grid approval brought back by Redo keeps the pending figures (D1189, D1192)', async () => {
    await openGrid(februaryPeriods())
    await doing(() => { setTypedBalance(PID.ranger, 'LVE', 20, 0); expect(setCell(PID.ranger, day, 'LL')).toBe(true) })
    await press(tid('lw-tab-approvals'))
    const pending = figures(lines('LL')[0]!)
    expect(pending[1]).toBe('19')
    const available = dayFacts(day).availP
    await doing(() => setBidState(PID.ranger, day, 'approved'))
    await fromNextYear('undo')
    expect(lines('LL').map(figures)).toEqual([pending])
    await fromNextYear('redo')
    expect(lines('LL')).toHaveLength(0)
    dayWindow(day, 'approved')
    expect(warBalance()).toBe(pending[1])
    expect(dayFacts(day).availP).toBe(available)
  })

  it('D4069 Undo and Redo ring the OL alone after placing it displaced a refused LL on the same day', async () => {
    await start(false, februaryPeriods())
    await press(button(lines('LL')[0]!, 'refuse'))
    expect(recs()).toEqual(['LL:refused'])
    await doing(() => { expect(setCell(PID.ranger, day, 'OL')).toBe(true) })
    expect(recs()).toEqual(['OL:pending'])
    expect(lines('OL')).toHaveLength(1)
    await press(button(lines('OL')[0]!, 'refuse'))
    expect(recs()).toEqual(['OL:refused'])

    const landed = watchLanding()
    await fromNextYear('undo')
    expect(recs()).toEqual(['OL:pending'])
    expect.soft(lines('LL').map(seen)).toEqual([])
    expect.soft(lines('OL').map(seen)).toEqual([['Approve', 'Refuse', false, false, '']])
    landed(lines('OL')[0]!)

    await fromNextYear('redo')
    expect(recs()).toEqual(['OL:refused'])
    expect.soft(lines('LL').map(seen)).toEqual([])
    expect(lines('OL')).toHaveLength(0)
    expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
    dayWindow(day, 'refused')
  })

  it('Approve, Refuse, Approve then two Undos restore the first approval with both buttons working (D1428)', async () => {
    await start(false, februaryPeriods())
    await tap('LL', 'approve')
    dayWindow(day, 'approved', 'refuse')
    dayWindow(day, 'refused', 'approve')
    dayWindow(day, 'approved')
    expect(lines('LL')).toHaveLength(0)
    await fromNextYear('undo')
    dayWindow(day, 'refused')
    await press($('#undoBtn'))
    expect(war()).toBe('y2026')
    dayWindow(day, 'approved')
    expect(lines('LL')).toHaveLength(0)
    const landed = watchLanding()
    await press($('#undoBtn'))
    expect(lines('LL').map(seen)).toEqual([['Approve', 'Refuse', false, false, '']])
    landed(lines('LL')[0]!)
    for (const state of ['approved', 'refused', 'approved'] as const) {
      await press($('#redoBtn'))
      expect(lines('LL')).toHaveLength(0)
      expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
      dayWindow(day, state)
    }
    dayWindow(day, 'approved', 'approve')
    expect(recs()).toEqual(['LL:pending'])
  })

  it('D4013 — a grid refusal brought back to Approvals frees the day', async () => {
    await start(true, februaryPeriods())
    const pending = figures(lines('LL')[0]!)
    expect(pending[1]).toBe('19')
    const available = dayFacts(day).availP!
    await doing(() => setBidState(PID.ranger, day, 'refused'))
    expect(recs()).toEqual(['LL:refused'])
    await fromNextYear('undo')
    expect(lines('LL').map(figures)).toEqual([pending])
    await fromNextYear('redo')
    expect(lines('LL')).toHaveLength(0)
    dayWindow(day, 'refused')
    expect(warBalance()).toBe('20')
    expect(dayFacts(day).availP).toBe(available + 1)
  })

  it.each(['approve', 'refuse'] as const)('D4013 — %s shows current Days, LVE Bal and Lowest Avail here and after a return from 2027', async which => {
    await start(true, februaryPeriods())
    const pending = figures(lines('LL')[0]!)
    expect(pending[0]).toBe('1 day')
    expect(pending[1]).toBe('19')
    expect(pending[2]).not.toBe('')
    const available = dayFacts(day).availP!
    await press(button(lines('LL')[0]!, which))
    const check = () => {
      expect(lines('LL')).toHaveLength(0)
      dayWindow(day, which === 'approve' ? 'approved' : 'refused')
      expect(warBalance()).toBe(which === 'approve' ? '19' : '20')
      expect(dayFacts(day).availP).toBe(available + (which === 'approve' ? 0 : 1))
    }
    check()
    await fromNextYear('undo')
    expect(lines('LL').map(figures)).toEqual([pending])
    await fromNextYear('redo')
    check()
  })

  const dates = (l: HTMLElement) => l.querySelector('[data-testid="appr-dates"]')!.textContent
  const requestsOn = (d: string) => (rawState().wars.find(w => w.period.id === 'y2026')!.recs[PID.ranger]?.[d] ?? [])
    .flatMap(r => r.kind === 'request' ? [`${r.code}:${r.state}`] : [])
  const pair = [{ personId: PID.ranger, date: '2026-02-12' }, { personId: PID.ranger, date: '2026-02-13' }]

  async function split() {
    await start(true)
    await doing(() => { expect(setCell(PID.ranger, '2026-02-13', 'LL')).toBe(true) })
    expect(lines('LL').map(dates), 'the premise: one line, 12-13 Feb').toEqual(['Thu 12 – Fri 13 Feb ›'])
    await doing(() => { expect(setBidStates([pair[0]!], 'refused').decided).toBe(1) })
    await doing(() => { expect(setBidStates(pair, 'approved').decided).toBe(2) })
    await press($('#undoBtn'))
    expect([requestsOn('2026-02-12'), requestsOn('2026-02-13')], 'the premise: the 12th refused, the 13th pending').toEqual([['LL:refused'], ['LL:pending']])
    expect(lines('LL').map(dates)).toEqual(['Fri 13 Feb ›'])
    dayWindow(day, 'refused')
  }

  it('D4013 — Undo shows the refused 12th with only the 13th pending', async () => {
    await split()
    expect(figures(lines('LL')[0]!).slice(0, 2)).toEqual(['1 day', '19'])
  })
  it('Approve pressed on the 13th changes the 13th line only (round 12, D4006, D1421)', async () => {
    await split()
    await tap('LL', 'approve')
    expect([requestsOn('2026-02-12'), requestsOn('2026-02-13')], 'the record: the 13th approved').toEqual([['LL:refused'], []])
    expect(lines('LL')).toHaveLength(0)
    dayWindow(day, 'refused')
    dayWindow('2026-02-13', 'approved')
  })
  it('a tap on the 12th line never decides the 13th (round 12, D4006, D1421)', async () => {
    await split()
    await tap('LL', 'approve')
    dayWindow(day, 'refused', 'approve')
    dayWindow('2026-02-13', 'approved')
    expect(requestsOn('2026-02-13'), 'the 13th stays approved').toEqual([])
  })

  it('Redo splitting a joined bid keeps each date independent (round 12, D4006, D1421)', async () => {
    await app('hunter')
    await goLeaveWar()
    await doing(() => {
      setCell(PID.ranger, '2026-02-11', 'LL')
      setCell(PID.ranger, day, 'LL')
      setBidState(PID.ranger, '2026-02-11', 'approved')
    })
    await press(tid('lw-tab-approvals'))
    await press($('#undoBtn'))
    await press($('#redoBtn'))

    expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
    expect(lines('LL').map(dates)).toEqual(['Thu 12 Feb ›'])
    await tap('LL', 'refuse')
    expect(lines('LL')).toHaveLength(0)
    dayWindow(day, 'refused')
    dayWindow('2026-02-11', 'approved', 'approve')
    expect(recs()).toEqual(['LL:refused'])
  })

  it('Auto-approve of existing bids restores a usable approval (round 12, D4006, D1421)', async () => {
    await openGrid(februaryPeriods())
    await doing(() => {
      setCell(PID.ranger, '2026-02-11', 'LL')
      setCell(PID.ranger, day, 'LL')
    })
    await pickDays(PID.ranger, '2026-02-11', day)
    if (tid('sel-approve-tick')!.getAttribute('aria-checked') !== 'true')
      await press(tid('sel-approve-tick'))
    await press(tid('sel-LL'))
    await press(tid('lw-tab-approvals'))

    await fromNextYear('undo')
    await press($('#redoBtn'))
    expect(lines('LL')).toHaveLength(0)
    for (const { date } of bothDays) dayWindow(date, 'approved')
    await press($('#undoBtn'))
    await fromNextYear('redo')
    expect(lines('LL')).toHaveLength(0)
    for (const { date } of bothDays) dayWindow(date, 'approved')
  })

  it('D4013 — Undo shows the first grid refusal with both days free', async () => {
    await app('hunter')
    await goLeaveWar()
    await doing(() => {
      setTypedBalance(PID.ranger, 'LVE', 20, 0)
      setCell(PID.ranger, day, 'LL')
      setCell(PID.ranger, '2026-02-11', 'OL')
      setBidState(PID.ranger, day, 'refused')
      setBidState(PID.ranger, '2026-02-11', 'refused')
      setBidState(PID.ranger, day, 'approved')
    })
    await press(tid('lw-tab-approvals'))
    await fromNextYear('undo')
    expect(lines('LL')).toHaveLength(0)
    for (const { date } of bothDays) dayWindow(date, 'refused')
    expect(warBalance()).toBe('20')
  })

  it('Approve all reveals changed requests outside the first month (round 12, D4006, D1421)', async () => {
    await start()
    await doing(() => {
      setCell(PID.ranger, '2026-03-12', 'OL')
    })
    await press(tid('appr-approve-all'))
    vi.setSystemTime(Date.now() + 5000)
    await press(tid('appr-approve-all'))
    await press(tid('appr-m-2026-01'))

    await press($('#undoBtn'))
    expect.soft(tid('appr-all')?.getAttribute('aria-pressed')).toBe('true')
    expect.soft(lines('LL')).toHaveLength(1)
    expect.soft(lines('OL')).toHaveLength(1)
    const ringed = () => [...document.querySelectorAll('.appr-line.lw-ring')]
    expect(ringed()).toEqual([document.querySelector('.appr-line')])

    await press($('#redoBtn'))
    expect(tid('appr-all')?.getAttribute('aria-pressed')).toBe('true')
    expect(ringed()).toEqual([])
    expect([...lines('LL'), ...lines('OL')]).toHaveLength(0)
    for (const date of [day, '2026-03-12']) dayWindow(date, 'approved')
  })

})

describe('Approvals follows only changes to requests (D4006)', () => {
  beforeEach(() => {
    signInAs('saber')
    setPage('leavewar')
    selectWar('y2027')
    setApprMode('page')
  })
  afterEach(() => setApprMode('off'))
  const bid = { kind: 'request', id: 'bid', code: '*LL', state: 'pending' }
  const credit = { kind: 'credit', id: 'oil', code: 'HO', oil: 'auto' }
  // Exercise the landing alone. A credit or notice can share an address with an unchanged bid.
  it.each([
    { kind: 'credit', before: [], after: [credit] },
    { kind: 'notice beside a bid', before: [bid, { kind: 'notice', id: 'notice' }], after: [bid] },
  ])('a changed $kind leaves Approvals on its current period', ({ before, after }) => {
    const entry = {
      scope: { module: 'lw', warId: 'y2026' },
      forward: [{ op: 'put', collection: 'lw.cell', id: 'y2026:bane:2026-07-18', before, after }],
    } as UndoEntry
    for (const dir of ['undo', 'redo'] as const) {
      _snapView(entry, dir)
      expect([apprMode(), war()]).toEqual(['page', 'y2027'])
    }
  })
  it('lands on the changed request even when a credit comes first in the step', () => {
    const entry = {
      scope: { module: 'lw', warId: 'y2026' },
      forward: [
        { op: 'put', collection: 'lw.cell', id: 'y2026:plasma:2026-07-18', before: [], after: [credit] },
        { op: 'put', collection: 'lw.cell', id: 'y2026:bane:2026-07-20', before: [bid], after: [{ ...bid, state: 'refused' }] },
      ],
    } as UndoEntry
    _snapView(entry, 'undo')
    expect(apprStepAsked()).toMatchObject({ warId: 'y2026', personId: 'bane', date: '2026-07-20' })
  })
})

/* CHAT 376 (D3413, D3442): the step is an award, kept in the ledger, so it can be made for next
   January without leaving July or closing a form. Pick the year already in front again. Only
   Undo's landing can now change it. The panels are reached through the bar. For a window which
   covers the bar exercise the same step directly, with the real form and its own count. */
async function nextJanuary() {
  await doing(() => { expect(grantOil([PID.hunter], 1, '2027-01-11', 'Recovery')).toBeNull() })
  await pickPeriod('y2026')
  expect(war()).toBe('y2026')
  expect(card()).toBeNull()
}
const hasAward = (date = '2027-01-11', reason = 'Recovery') => awardsOnDay(PID.hunter, date).some(a => a.reason === reason)
describe('Undo landing in another period with a form open (D3413)', () => {
  it('Selected days asks before Undo closes it, and only Discard lets the period change', async () => {
    await typedPanel()
    await nextJanuary()
    await press($('#undoBtn'))
    asked($('#undoBtn'))
    expect(hasAward()).toBe(true)
    await press(tid('discard-go'))
    expect([panel(), hasAward(), war()]).toEqual([null, false, 'y2027'])
  })

  it('D4005 Selected days asks before the restore closes it without writing draft remarks into an existing bid', async () => {
    await app('hunter')
    await goLeaveWar()
    const pid = man()
    await doing(() => { expect(setCell(pid, '2026-07-20', 'LL')).toBe(true) })
    await nextJanuary()
    await pickDays(pid)
    await twoBoxes(false)
    await press(tid('sel-portion-am'))
    // D4005. Its own close keeps the remark. Undo would lose it as well as Duration.
    expect(warSheetCounts().map(c => c.boxes)).toEqual([1])
    const n = _timelineEntries().length
    await press($('#undoBtn'))
    asked($('#undoBtn'))
    await press(tid('discard-stay'))
    expect([war(), hasAward(), remarks()?.value]).toEqual(['y2026', true, 'Family trip'])
    await press($('#undoBtn'))
    await press(tid('discard-go'))
    expect(_timelineEntries()).toHaveLength(n)
    expect([card(), panel(), war(), hasAward()]).toEqual([null, null, 'y2027', false])
    const bid = rawState().wars.find(w => w.period.id === 'y2026')!.recs[pid]?.['2026-07-20']?.find(r => r.kind === 'request')
    expect(bid?.kind).toBe('request')
    expect(bid?.remarks ?? '').toBe('')
  })

  const sheets = [
    ['New leave war', 'war-name', 'Next year'],
    ['Required name', 'reqname-name', 'Pilots needed'],
    ['Manning', 'thresh-amber', '17'],
    ['Counter', 'cform-name', 'Pilots away'],
    ['Event', 'event-text', 'Visit'],
    ['Event presets', 'evtype-add-name', 'Stand-down'],
    ['Open for bidding', '', ''],
    ['Bid', 'bid-remarks', 'Family trip'],
    ['Day list', 'oil-edit-why-', 'Revised reason'],
    ['Award', 'oil-edit-reason', 'Revised reason'],
    ['Correction', 'oil-edit-reason', 'Changed correction'],
    ['Credit bar', 'oil-reason', 'Training']
  ] as const
  it.each(sheets)('%s keeps edits in this period and uses the View count on a switch (D4005)', async (name, box, value) => {
    await openGrid(julyPeriods())
    let field: string = box
    let sheet: ReturnType<typeof render>
    const close = () => sheet.rerender(<></>)
    switch (name) {
      case 'New leave war': await doing(() => askNewWar({ from: '2028-01-01', to: '2028-12-31' })); break
      case 'Required name': sheet = render(<ReqNameForm seat="p" onClose={close} />); break
      case 'Manning':
        await doing(elevenCounters)
        sheet = render(<ManningSheet ruleId="sets" onClose={close} onEdit={close} />)
        break
      case 'Counter': sheet = render(<CounterForm ruleId={null} onClose={close} />); break
      case 'Event':
      case 'Event presets': sheet = render(<EventSheet line={0} date="2026-07-20" presets={name === 'Event presets'} onClose={close} />); break
      case 'Open for bidding':
        sheet = render(<OpenDatesSheet onClose={close} />)
        await press(tid('od-more'))
        await press($('[data-testid^="od-new-day-"]:not(:disabled)'))
        break
      case 'Bid': fireEvent.click(tid(`cell-${man()}-2026-07-20`)!); break
      case 'Day list': {
        const pid = man()
        await doing(() => {
          for (const reason of ['Duty', 'Visit']) expect(grantOil([pid], 1, '2026-07-20', reason)).toBeNull()
        })
        const id = lwState().ledger.at(-1)!.id
        fireEvent.click(tid(`cell-${pid}-2026-07-20`)!)
        await press(tid(`dl-oil-edit-${id}`))
        field += id
        break
      }
      case 'Credit bar':
      case 'Award':
      case 'Correction': {
        const pid = man()
        await doing(() => {
          expect(grantTo([pid], 'oil', name === 'Correction' ? -1 : 1, '2026-07-20', 'Exercise', '')).toBeNull()
          askLw({ kind: 'oil' })
        })
        await press(tid('oil-range-first'))
        await press(tid(name === 'Credit bar' ? `oil-name-${pid}` : `oil-entry-${lwState().ledger.at(-1)!.id}`))
        break
      }
    }
    if (field) fireEvent.change(tid(field)!, { target: { value } })
    const counts = () => warSheetCounts().map(c => c.boxes)
    const before = counts()
    /* the credit bar: a person picked and a reason typed; the event window: one change (his D4992), a yes or no and no count */
    const event = name === 'Event', asks = name === 'Credit bar' || event
    expect([Math.max(...before), warSheetCounts().some(c => c.always)]).toEqual([event ? 0 : asks ? 2 : 1, event])
    await doing(() => { expect(grantOil([PID.hunter], 1, '2026-07-16', 'Local')).toBeNull() })
    for (const step of [globalUndo, globalRedo]) {
      await doing(() => { expect(step().ok).toBe(true) })
      expect(hasAward('2026-07-16', 'Local')).toBe(step === globalRedo)
      if (field) expect((tid(field) as HTMLInputElement | null)?.value).toBe(value)
      expect(counts()).toEqual(before)
      expect(war()).toBe('y2026')
    }
    await nextJanuary()
    await doing(() => { expect(globalUndo().ok).toBe(!asks) })
    if (asks) {
      expect(card()).not.toBeNull()
      expect([war(), hasAward()]).toEqual(['y2026', true])
      await press(tid('discard-go'))
    }
    expect([card(), war(), hasAward(), counts().some(n => n > 0)]).toEqual([null, 'y2027', false, false])
    await pickPeriod('y2026')
    await doing(() => { expect(globalRedo().ok).toBe(true) })
    expect([card(), war(), hasAward()]).toEqual([null, 'y2027', true])
  })
})

describe('G1-fix2 item 7 — a bell line about the other war of his own squadron (his D3349: a bell line asks)', () => {
  it('two boxes typed: the card under the line, "Selected days"; still JAN – DEC 26, the panel as typed', async () => {
    await typedPanel()
    const n = otherWarLine()
    await tapLine(n)
    asked(tid(`bell-line-${n.id}`))
    expect(isUnread(n), 'unread while it stands').toBe(true)
  })
  it('Keep editing: the panel as typed, still JAN – DEC 26, the line unread', async () => {
    await typedPanel()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect([war(), remarks()?.value, isUnread(n)]).toEqual(['y2026', 'Family trip', true])
  })
  it('Discard: the panel gone, JAN – DEC 27 on screen, the line read', async () => {
    await typedPanel()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-go'), 'Discard')
    expect([card(), panel(), war(), isUnread(n)]).toEqual([null, null, 'y2027', false])
  })
  it('PIN — one box: no card, JAN – DEC 27 on screen as today', async () => {
    await typedPanel(false)
    const n = otherWarLine()
    await tapLine(n)
    expect([card(), war()]).toEqual([null, 'y2027'])
  })
  it('PIN — a line in the war already on screen: no war switch, nothing asked (the panel stays as typed)', async () => {
    await typedPanel()
    const n = line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2026-08-03', b: '2026-08-03', d: 'approved' }, { name: 'Your leave', day: '2026-08-03' })
    await tapLine(n)
    expect([card(), war()]).toEqual([null, 'y2026'])
  })
})

describe('D4240 Selected days keeps the words before leaving the period', () => {
  it('N18 D4276 a replacement drag gives one passing note and no stale draft', async () => {
    await openGrid()
    const pid = man()
    await doing(() => { expect(setCell(pid, '2026-07-20', 'LL', { remarks: 'Old' })).toBe(true) })
    await pickDays(pid)
    await twoBoxes(false)
    const notes = toastCount(), n = _timelineEntries().length
    setConflictChecker(() => activeEnvelope()?.type === 'lw.reqmeta' ? 'conflict' : null)
    try { await pickDays(pid, '2026-07-22', '2026-07-23') } finally { setConflictChecker(null) }
    expect(toastsSince(notes)).toEqual([expect.stringMatching(/^Blocked: .*Your remark wasn’t saved\.$/)])
    expect(remarks()?.value).toBe('')
    expect(tid('sel-blocked')).toBeNull()
    expect(_timelineEntries()).toHaveLength(n)
    expect(rawState().wars.find(w => w.period.id === 'y2026')!.recs[pid]?.['2026-07-20']?.find(r => r.kind === 'request')?.remarks).toBe('Old')
  })

  it('D4276 a bell link cannot spend a View refusal, even after Discard', async () => {
    await openGrid()
    const pid = man()
    await doing(() => { expect(setCell(pid, '2026-07-20', 'LL', { remarks: 'Old' })).toBe(true) })
    await pickDays(pid)
    await twoBoxes(false)
    await press(panel()!.querySelector('.bp-grant'))
    await typeIn('[data-testid="sel-oil-why"]', 'Extra shift')
    await typeIn('[data-testid="sel-oil-given-by"]', 'Duty lead')
    const clock = vi.spyOn(tapClock, 'now').mockReturnValue(0)
    const notice = otherWarLine()
    const n = _timelineEntries().length
    let attempts = 0
    setConflictChecker(() => {
      if (activeEnvelope()?.type !== 'lw.reqmeta') return null
      attempts++
      return 'conflict'
    })
    try {
      await pickPeriod('y2027')
      await press(tid('discard-go'))
      expect(war()).toBe('y2026')
      expect(tid('sel-blocked')?.textContent).toContain('Choose that period again')
      clock.mockReturnValue(5000)
      await tapLine(notice)
      await press(tid('discard-go'))
      expect([war(), remarks()?.value, isUnread(notice)]).toEqual(['y2026', 'Family trip', true])
      expect(tid('sel-blocked')?.textContent).toContain('Tap it again to go there without saving it.')
      clock.mockReturnValue(10000)
      await tapLine(notice)
      await press(tid('discard-go'))
      expect([war(), panel(), isUnread(notice)]).toEqual(['y2027', null, false])
      expect(attempts).toBe(2)
      expect(_timelineEntries()).toHaveLength(n)
    } finally { clock.mockRestore(); setConflictChecker(null) }
  })

  it.each([
    ['T-B8 View', false, false, false],
    ['T-B9 Create', true, false, false],
    ['D4276 View when the final save refuses', false, true, false],
    ['D4276 Create when the final save refuses', true, true, false],
    ['D4276 Create after Discard when the final save refuses', true, true, true],
  ] as const)('%s', async (_, create, refuse, ask) => {
    await openGrid()
    const pid = man()
    const day = '2026-07-20'
    await doing(() => { expect(setCell(pid, day, 'LL', { remarks: 'Old' })).toBe(true) })
    await pickDays(pid)
    await twoBoxes(false)
    await press(tid('sel-till'))
    expect(warSheetCounts().map(c => c.boxes)).toEqual([0])
    if (ask) {
      await press(panel()!.querySelector('.bp-grant'))
      await typeIn('[data-testid="sel-oil-why"]', 'Extra shift')
      await typeIn('[data-testid="sel-oil-given-by"]', 'Duty lead')
    }
    if (create) {
      await act(async () => { askNewWar({ from: '2028-01-01', to: '2028-12-31' }) })
      await settle()
    }
    const n = _timelineEntries().length
    const notes = toastCount()
    let refused = 0
    if (refuse) setConflictChecker(() => {
      if (activeEnvelope()?.type !== 'lw.reqmeta') return null
      refused++
      return 'Words changed elsewhere'
    })
    const clock = vi.spyOn(tapClock, 'now').mockReturnValue(0)
    const leave = async () => {
      if (create) await press(tid('war-create'))
      else await pickPeriod('y2027')
      if (ask) await press(tid('discard-go'))
    }
    try {
      await leave()
      if (refuse) {
        expect([war(), remarks()?.value, !!tid('war-sheet')]).toEqual(['y2026', 'Family trip', create])
        expect(tid('sel-till')).toHaveProperty('checked', false)
        expect(_timelineEntries()).toHaveLength(n)
        expect(rawState().wars.some(w => w.period.start === '2028-01-01')).toBe(false)
        const note = tid('sel-blocked')!.textContent!
        expect(note).toContain(create ? 'Press Create again to create the period' : 'Choose that period again to leave')
        expect(toastsSince(notes)).toEqual(create ? [note] : [])
        clock.mockReturnValue(5000)
        await leave()
      }
    } finally { clock.mockRestore(); setConflictChecker(null) }
    expect([card(), panel(), tid('war-sheet')]).toEqual([null, null, null])
    expect(lwState().period.start).toBe(create ? '2028-01-01' : '2027-01-01')
    const bid = rawState().wars.find(w => w.period.id === 'y2026')!.recs[pid]?.[day]?.find(r => r.kind === 'request')!
    expect([bid.remarks, bid.till, rowDocIds(bid)]).toEqual(refuse ? ['Old', undefined, []] : ['Family trip', false, []])
    expect(refused).toBe(Number(refuse))
    expect(_timelineEntries().slice(n).map(e => e.type)).toEqual([
      ...refuse ? [] : ['lw.reqmeta'],
      ...create ? ['lw.edit'] : [],
    ])
    if (refuse) {
      expect(tid('sel-note')).toBeNull()
      expect(toastsSince(notes)).toEqual(create ? [expect.stringContaining('Press Create again')] : [])
    }
  })
})

describe('G1-fix2 item 7 — the Period picker (the coordinator\'s reading: a press on the page that closes the panel asks, D3613 121 A)', () => {
  it('two boxes typed, JAN – DEC 27 picked: the card at the picker; still JAN – DEC 26, the picker showing it, the panel as typed', async () => {
    await typedPanel()
    await pickPeriod('y2027')
    asked(tid('war-picker'))
    expect((tid('war-picker') as HTMLSelectElement).value, 'the picker still shows the war on screen').toBe('y2026')
  })
  it('Keep editing: still JAN – DEC 26, the panel as typed', async () => {
    await typedPanel()
    await pickPeriod('y2027')
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), war(), remarks()?.value, (tid('war-picker') as HTMLSelectElement).value]).toEqual([null, 'y2026', 'Family trip', 'y2026'])
  })
  it('Discard: JAN – DEC 27 on screen, the panel gone', async () => {
    await typedPanel()
    await pickPeriod('y2027')
    await press(tid('discard-go'), 'Discard')
    expect([card(), panel(), war()]).toEqual([null, null, 'y2027'])
  })
  it('PIN — one box: JAN – DEC 27 picked quietly', async () => {
    await typedPanel(false)
    await pickPeriod('y2027')
    expect([card(), war()]).toEqual([null, 'y2027'])
  })
})

/* G1-FIX4 ITEM 8 — THE REQUIRED PANEL AT A WAR SWITCH (added by the coordinator during the round, from the earlier Opus read:
   fix round 2's item 7 names "Selected days" and the Required panel, and only "Selected days" was tested at a war switch).
   The Required panel — a drag along a Required row — also leaves the grid working (his D641), and a war put on screen drops
   it with what was typed. Two boxes (a number and "From … on"): the card at the picker, named by the panel's own title; Keep
   editing — still JAN – DEC 26, the panel as typed; Discard — JAN – DEC 27, the panel gone. One box: switched quietly. */
describe('G1-fix4 item 8 — the Required panel at the Period picker (fix round 2 item 7\'s other panel)', () => {
  const req = () => tid('req-panel')
  const num = () => tid('req-panel-num') as HTMLInputElement | null
  async function typedReq(both: boolean | 'untouched' = true, pre?: () => Promise<void>, periods?: Periods) {
    await openGrid(periods)
    if (pre) await pre()
    expect(war(), 'the premise: JAN – DEC 26 on screen').toBe('y2026')
    await pickRequired('2026-07-20', '2026-07-21')
    if (both === 'untouched') return
    await act(async () => { num()!.focus(); fireEvent.change(num()!, { target: { value: '4' } }) })
    await settle()
    if (both) await press(tid('req-panel-run'), '"From … on"')
    expect(warSheetCounts().some(c => c.boxes >= 2), 'the premise: two boxes, or one').toBe(both)
  }
  async function pickRequired(first: string, last: string) {
    const from = tid('req-p-' + first), to = tid('req-p-' + last)
    expect(from && to, 'the premise: the Required row P drawn').toBeTruthy()
    ;(document as any).elementFromPoint = () => to
    await act(async () => {
      from!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }))
      window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 }))
      window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 }))
      await new Promise(r => setTimeout(r, 2))
    })
    await settle()
    ;(document as any).elementFromPoint = () => null
    expect(req(), 'the premise: the Required panel open').not.toBeNull()
  }
  const hasBid = () => rawState().wars.find(w => w.period.id === 'y2027')!.recs[PID.ranger]?.['2027-01-11']?.some(r => r.kind === 'request' && r.code === 'LL') ?? false
  const hasHoliday = () => holidaysIn(2027).some(h => h.from === '2027-01-11' && h.name === 'January holiday')
  async function bidInJanuary() {
    await pickPeriod('y2027')
    expect(war()).toBe('y2027')
    await doing(() => { expect(setCell(PID.ranger, '2027-01-11', 'LL'), 'the bid written').toBe(true) })
    await pickPeriod('y2026')
    expect(hasBid()).toBe(true)
  }
  it('D4006 — Required P leaves Approvals in its period on Undo and Redo', async () => {
    await app('hunter')
    await goLeaveWar()
    await pickPeriod('y2027')
    await press(tid('month-MAR'))
    await pickRequired('2027-03-09', '2027-03-11')
    await typeIn('#req-panel-num', '24')
    await press(tid('req-panel-apply'))
    await pickPeriod('y2026')
    await press(tid('lw-tab-approvals'))
    expect([war(), apprMode()]).toEqual(['y2026', 'page'])
    for (const action of ['undo', 'redo']) {
      await press($('#' + action + 'Btn'))
      expect.soft([war(), apprMode()]).toEqual(['y2026', 'page'])
      expect(note()).toContain(action === 'undo' ? 'Undid: the required pilots and WSOs for 9–11 Mar' : 'Redid: the required pilots and WSOs for 9–11 Mar')
    }
  })

  it('D2158 — View can return directly from a new two-month period to the current year', async () => {
    await app('hunter')
    await goLeaveWar()
    await pickPeriod((tid('war-new') as HTMLOptionElement).value)
    for (const date of ['2028-01-03', '2028-02-10']) {
      const month = date.slice(0, 7)
      for (let n = 0; n < 48; n++) {
        const at = tid('war')!.getAttribute('data-month')!
        if (at === month) break
        fireEvent.click(tid(at < month ? 'war-next' : 'war-prev')!)
      }
      await press(tid('war-day-' + date))
    }
    await press(tid('war-create'))
    expect(lwState().period.name).toBe('JAN - FEB 28')
    // jsdom has no layout. Exercise the desktop's window of drawn months.
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const date = this.dataset.d
      return new DOMRect(date ? (Date.parse(date) - Date.UTC(2026, 0, 1)) / 86400000 * 40 : 0, 0, date ? 40 : 1229, 30)
    })
    try { await pickPeriod('y2026') } finally { rect.mockRestore() }
    expect((tid('war-picker') as HTMLSelectElement)?.value).toBe('y2026')
    expect(tid('month-DEC')).toBeTruthy()
  })

  it('D672 — Undo from January shows the May holiday saved in Edit event and names it', async () => {
    await openGrid([
      makeWar('y2026', 'Jan – Feb', '2026-01-31', '2026-02-01'),
      makeWar('y2027', 'Apr – May', '2027-04-30', '2027-05-05'),
    ])
    await pickPeriod('y2027')
    await press(tid('month-MAY'))
    const day = '2027-05-05'
    await press(tid('event-0-' + day))
    await press(tid('event-other'))
    await press(tid('event-tag-off'))
    await typeIn('[data-testid="event-text"]', 'Test holiday')
    await press(tid('event-apply'))
    const has = () => holidaysIn(2027).some(h => h.from === day && h.name === 'Test holiday')
    expect(has()).toBe(true)
    await pickPeriod('y2026')
    await press(tid('month-JAN'))
    await press($('#undoBtn'))
    expect([has(), war()]).toEqual([false, 'y2027'])
    expect(note()).toContain('Test holiday')
    expect(lwState().focusDate).toBe(day)
    expect(tid('head-' + day)?.classList.contains('focus')).toBe(true)
  })

  it('D4005 — Discard in the OIL tracker over Approvals runs the held Undo', async () => {
    const rect = vi.spyOn(document.documentElement, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 402, 874))
    vi.stubGlobal('innerWidth', 402)
    vi.stubGlobal('matchMedia', (media: string) => ({
      media, matches: media === '(max-width: 700px)' || media === '(max-width: 430px)', addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
    }))
    try {
      await app('hunter')
      // Two periods are needed, but only these two days. Keep the real
      // picker, tracker and discard path without drawing two full years.
      await doing(() => {
        expect(loadWars([
          makeWar('y2026', 'July', '2026-07-20', '2026-07-20'),
          makeWar('y2027', 'January', '2027-01-11', '2027-01-11'),
        ], 'y2026')).toBe(true)
        expect(grantTo([PID.ranger], 'oil', 1, '2026-07-20', 'Exercise', '')).toBeNull()
      })
      const id = lwState().ledger.at(-1)!.id
      await goLeaveWar()
      await bidInJanuary()
      await press(tid('lw-tab-approvals'))
      await press(tid('my-leave'))
      await press(tid('pw-oil'))
      await press(tid('oil-range-first'))
      await press(tid('oil-entry-' + id))
      await typeIn('[data-testid="oil-edit-reason"]', 'Revised reason')
      await typeIn('[data-testid="oil-edit-amt"]', '2')
      await press($('#undoBtn'))
      expect(cardSub()).toBe('OIL tracker')
      expect(discardStanding()?.at === $('#undoBtn')).toBe(true)
      await press(tid('discard-stay'))
      expect((tid('oil-edit-reason') as HTMLInputElement).value).toBe('Revised reason')
      expect((tid('oil-edit-amt') as HTMLInputElement).value).toBe('2')
      expect([hasBid(), war()]).toEqual([true, 'y2026'])
      await press($('#undoBtn'))
      const before = shownNotes()
      await press(tid('discard-go'))
      expect([hasBid(), war(), apprMode(), !!tid('oil-edit-award'), !!tid('oil-sheet')]).toEqual([false, 'y2027', 'page', false, false])
      // A phone redraw can outlast the note's three seconds in jsdom.
      expect(shownNotes()).toBeGreaterThan(before)
      expect($('#toastEl')?.textContent).toContain('Undid')
    } finally { rect.mockRestore(); vi.unstubAllGlobals() }
  })

  async function holidayInJanuary() {
    await pickPeriod('y2027')
    expect(war()).toBe('y2027')
    await doing(() => { expect(holidayAdd({ kind: 'ph', name: 'January holiday', from: '2027-01-11', to: '2027-01-11' }).ok).toBe(true) })
    await pickPeriod('y2026')
    expect(hasHoliday()).toBe(true)
  }
  it.each([
    ['LL bid', bidInJanuary, hasBid],
    ['holiday', holidayInJanuary, hasHoliday],
    ['award', nextJanuary, hasAward],
  ] as const)('D4005 asks before Undo of a January %s closes July’s Required panel', async (_, prepare, present) => {
    await typedReq(true, prepare, julyPeriods())
    await press($('#undoBtn'))
    expect(card()).not.toBeNull()
    expect([present(), war(), num()?.value, warSheetCounts()[0]?.boxes]).toEqual([true, 'y2026', '4', 2])
    await press(tid('discard-go'))
    expect([present(), war(), req()]).toEqual([false, 'y2027', null])
    await pickPeriod('y2026')
    await press($('#redoBtn'))
    expect([present(), war(), card()]).toEqual([true, 'y2027', null])
  })
  it('D4006 Undo and Redo of a holiday leave Approvals and typed work alone', async () => {
    await typedReq(true, holidayInJanuary, julyPeriods())
    await press(tid('lw-tab-approvals'))
    for (const action of ['undo', 'redo']) {
      await press($('#' + action + 'Btn'))
      expect([card(), war(), num()?.value, hasHoliday()]).toEqual([null, 'y2026', '4', action === 'redo'])
      expect(apprMode()).toBe('page')
    }
  })
  it('Undo of New period asks nothing and keeps the panel on the period in view', async () => {
    await typedReq(true, async () => {
      await doing(() => { expect(createWar('Next', '2031-01-01', '2031-12-31')).toBe('created') })
    })
    await press($('#undoBtn'))
    expect([card(), war(), num()?.value]).toEqual([null, 'y2026', '4'])
    expect(lwState().wars.some(w => w.period.name === 'Next')).toBe(false)
  })
  it.each(['inputs', 'editsched'])('D4005 Undo pressed on %s asks before switching under the Required panel', async page => {
    await typedReq(true, bidInJanuary, julyPeriods())
    await act(async () => { setPage(page) })
    await settle()
    expect([CURPAGE, num()?.value]).toEqual([page, '4'])
    await press($('#undoBtn'))
    expect(card()).not.toBeNull()
    expect([hasBid(), war(), num()?.value]).toEqual([true, 'y2026', '4'])
    await press(tid('discard-stay'))
    expect([CURPAGE, hasBid(), war(), num()?.value]).toEqual([page, true, 'y2026', '4'])
    await press($('#undoBtn'))
    await press(tid('discard-go'))
    expect([CURPAGE, hasBid(), war(), req()]).toEqual(['leavewar', false, 'y2027', null])
  })
  it('D4005 two boxes in Selected days ask before Undo of a bid in another period', async () => {
    await openGrid(julyPeriods())
    await bidInJanuary()
    await pickDays(man())
    await twoBoxes()
    await press($('#undoBtn'))
    asked($('#undoBtn'))
    await press(tid('discard-stay'))
    expect([hasBid(), war(), remarks()?.value]).toEqual([true, 'y2026', 'Family trip'])
    await press($('#undoBtn'))
    await press(tid('discard-go'))
    expect([hasBid(), war(), panel()]).toEqual([false, 'y2027', null])
  })
  it('a period switch closes even an untouched Required panel', async () => {
    await typedReq('untouched', bidInJanuary)
    await press($('#undoBtn'))
    expect([card(), war(), hasBid(), req() === null]).toEqual([null, 'y2027', false, true])
  })
  it('a window that stays open refuses the switch and step quietly', async () => {
    await app('hunter')
    await goLeaveWar()
    await bidInJanuary()
    const stuck = { showOnly: true, close: vi.fn() }
    const was = setWarSheetsProbe(() => [stuck])
    try {
      await doing(() => { expect(globalUndo()).toMatchObject({ ok: false, reason: UNSAID }) })
      expect(stuck.close).toHaveBeenCalledOnce()
      expect([card(), war(), hasBid()]).toEqual([null, 'y2026', true])
    } finally { setWarSheetsProbe(was) }
  })
  /* (late: the save gate, asked before anything moves, had let it through; so the checker waits for the restore itself) */
  it.each([false, true])('a late refusal keeps Required work and its period (two boxes %s)', async both => {
    await typedReq(both, bidInJanuary)
    const conflict = vi.fn((changes: { collection: string }[]) =>
      !_asking() && changes.some(c => c.collection === 'lw.cell') ? 'refuse restore' : null)
    setConflictChecker(conflict)
    try {
      await press($('#undoBtn'))
      if (both) await press(tid('discard-go'))
      expect(conflict).toHaveReturnedWith('refuse restore')
      expect([hasBid(), num()?.value, war()]).toEqual([true, '4', 'y2026'])
    } finally { setConflictChecker(null) }
  })
  it('D4005 — a late refusal in the same period keeps Required work', async () => {
    await typedReq(true, async () => {
      await doing(() => { expect(setCell(PID.ranger, '2026-02-12', 'LL')).toBe(true) })
    })
    const conflict = vi.fn((changes: { collection: string }[]) =>
      !_asking() && changes.some(c => c.collection === 'lw.cell') ? 'refuse restore' : null)
    setConflictChecker(conflict)
    try {
      await press($('#undoBtn'))
      expect(conflict).toHaveReturnedWith('refuse restore')
      expect([card(), num()?.value, war()]).toEqual([null, '4', 'y2026'])
    } finally { setConflictChecker(null) }
  })
  it('a late refusal leaves Selected days open with both edits', async () => {
    await app('hunter')
    await goLeaveWar()
    await bidInJanuary()
    await pickDays(man())
    await twoBoxes()
    setConflictChecker(changes => !_asking() && changes.some(c => c.collection === 'lw.cell') ? 'refuse restore' : null)
    try {
      await press($('#undoBtn'))
      await press(tid('discard-go'))
      expect([hasBid(), war(), remarks()?.value, warSheetCounts()[0]?.boxes]).toEqual([true, 'y2026', 'Family trip', 2])
    } finally { setConflictChecker(null) }
  })
  it.each(['balances'])('Undo and Redo of a January bid keep %s on its own period without a form open', async tab => {
    await app('hunter')
    await goLeaveWar()
    await bidInJanuary()
    await press(tid('lw-tab-' + tab))
    expect(warSheetCounts()).toEqual([])
    expect(war()).toBe('y2026')
    for (const action of ['undo', 'redo']) {
      await press($('#' + action + 'Btn'))
      expect(hasBid()).toBe(action === 'redo')
      expect(tid('lw-tab-' + tab)?.getAttribute('aria-selected')).toBe('true')
      expect(war()).toBe('y2026')
    }
  })
  it('D4005 Keep editing keeps both figures and the same Undo available', async () => {
    await typedReq(true, bidInJanuary, julyPeriods())
    await press($('#undoBtn'))
    expect(card()).not.toBeNull()
    await press(tid('discard-stay'))
    expect([card(), hasBid(), war(), num()?.value, warSheetCounts()[0]?.boxes]).toEqual([null, true, 'y2026', '4', 2])
    await press($('#undoBtn'))
    expect(card()).not.toBeNull()
    await press(tid('discard-go'))
    expect([hasBid(), war(), req()]).toEqual([false, 'y2027', null])
  })
  it('D4005 Redo asks too and Keep editing leaves Redo available', async () => {
    await typedReq(true, async () => {
      await bidInJanuary()
      await press($('#undoBtn'))
      await pickPeriod('y2026')
    }, julyPeriods())
    await press($('#redoBtn'))
    expect(card()).not.toBeNull()
    await press(tid('discard-stay'))
    expect([hasBid(), war(), num()?.value, warSheetCounts()[0]?.boxes]).toEqual([false, 'y2026', '4', 2])
    await press($('#redoBtn'))
    await press(tid('discard-go'))
    expect([hasBid(), war(), req()]).toEqual([true, 'y2027', null])
  })
  it('D4005 one changed Required box closes quietly on Undo across periods', async () => {
    await typedReq(false, bidInJanuary, julyPeriods())
    await press($('#undoBtn'))
    expect([card(), war(), hasBid(), req()]).toEqual([null, 'y2027', false, null])
  })
  it('D4006 asks before a period switch over typed Required work on Approvals', async () => {
    await typedReq(true, bidInJanuary, julyPeriods())
    await press(tid('lw-tab-approvals'))
    expect(num()?.value).toBe('4')
    await press($('#undoBtn'))
    expect(card()).not.toBeNull()
    await press(tid('discard-stay'))
    expect([war(), hasBid(), num()?.value]).toEqual(['y2026', true, '4'])
    await press($('#undoBtn'))
    await press(tid('discard-go'))
    expect([war(), hasBid(), req()]).toEqual(['y2027', false, null])
    expect(tid('lw-tab-approvals')?.getAttribute('aria-selected')).toBe('true')
  })
  it('D4006 a January bid switches the period and keeps Approvals in front', async () => {
    await openGrid(julyPeriods())
    await bidInJanuary()
    await press(tid('lw-tab-approvals'))
    for (const action of ['undo', 'redo']) {
      await pickPeriod('y2026')
      await press($('#' + action + 'Btn'))
      expect([card(), war(), hasBid()]).toEqual([null, 'y2027', action === 'redo'])
      expect(tid('lw-tab-approvals')?.getAttribute('aria-selected')).toBe('true')
    }
  })
  it('D4006 a decision returns to its request on Approvals, pending on Undo and approved on Redo', async () => {
    const periods = julyPeriods()
    earlier(periods[0]!, '2026-07-15')
    await openGrid(periods)
    await doing(() => { expect(setCell(PID.ranger, '2026-07-20', 'LL')).toBe(true) })
    await press(tid('lw-tab-approvals'))
    const button = () => tid('appr-line-' + PID.ranger)?.querySelector<HTMLElement>('[data-testid="appr-approve"]')
    vi.setSystemTime(Date.now() + 2000)   // (the page just opened: its lines have stood their split second before the first press, D4796 as read; leavewar/ui/apprstood.test.tsx)
    await press(button()!)
    expect(button()).toBeFalsy()
    const landed = watchLanding()
    for (const action of ['undo', 'redo']) {
      await pickPeriod('y2027')
      expect(button()).toBeFalsy()
      await press($('#' + action + 'Btn'))
      expect([card(), war()]).toEqual([null, 'y2026'])
      expect(tid('lw-tab-approvals')?.getAttribute('aria-selected')).toBe('true')
      if (action === 'undo') {
        expect(button()?.textContent).toBe('Approve')
        landed(button()!.closest<HTMLElement>('.appr-line')!)
      } else {
        expect(button()).toBeFalsy()
        expect(document.querySelector('.appr-line.lw-ring')).toBeNull()
        dayWindow('2026-07-20', 'approved')
      }
    }
  })
  it('D4006 Approve all rings the first pending line on Undo and removes every line on Redo (D1449)', async () => {
    await openGrid(julyPeriods())
    await doing(() => {
      expect(setCell(PID.ranger, '2026-07-20', 'LL')).toBe(true)
      expect(setCell(PID.ranger, '2026-07-21', 'LL')).toBe(true)
      expect(setCell(PID.hunter, '2026-07-22', 'LL')).toBe(true)
      expect(setCell(PID.ranger, '2026-07-24', 'LL')).toBe(true)
    })
    await press(tid('lw-tab-approvals'))
    const pending = () => [...document.querySelectorAll('.appr-line')]
    const lines = pending().map(l => l.getAttribute('data-testid'))
    expect(lines.length).toBeGreaterThanOrEqual(3)
    await press(tid('appr-approve-all'))
    vi.setSystemTime(Date.now() + 5000)
    await press(tid('appr-approve-all'))
    expect(pending()).toHaveLength(0)
    await press($('#undoBtn'))
    expect(pending().map(l => l.getAttribute('data-testid'))).toEqual(lines)
    expect(pending().filter(l => l.classList.contains('lw-ring'))).toEqual([pending()[0]])
    await pickPeriod('y2027')
    await press($('#redoBtn'))
    expect(war()).toBe('y2026')
    expect(pending()).toHaveLength(0)
    for (const d of [20, 21, 24]) dayWindow('2026-07-' + d, 'approved')
    dayWindow('2026-07-22', 'approved', undefined, PID.hunter)
  })
  it('two boxes, JAN – DEC 27 picked: the card at the picker, named by the panel\'s title; still JAN – DEC 26, the panel as typed', async () => {
    await typedReq()
    const title = String(tid('req-panel-title')?.textContent ?? '')
    expect(title, 'the premise: the panel\'s own title').not.toBe('')
    await pickPeriod('y2027')
    expect(card(), 'it asks').not.toBeNull()
    expect(cardSub()).toBe(title)
    expect(discardStanding()?.at, 'the card at the picker').toBe(tid('war-picker'))
    expect([war(), num()?.value]).toEqual(['y2026', '4'])
  })
  it('Keep editing: still JAN – DEC 26, the panel as typed', async () => {
    await typedReq()
    await pickPeriod('y2027')
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), war(), !!req(), num()?.value]).toEqual([null, 'y2026', true, '4'])
  })
  it('Discard: JAN – DEC 27 on screen, the panel gone', async () => {
    await typedReq()
    await pickPeriod('y2027')
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([card(), req(), war()]).toEqual([null, null, 'y2027'])
  })
  it('PIN — one box: JAN – DEC 27 picked quietly', async () => {
    await typedReq(false)
    await pickPeriod('y2027')
    expect([card(), war()]).toEqual([null, 'y2027'])
  })

  async function selected2028() {
    await app('hunter')
    await goLeaveWar()
    await doing(() => {
      expect(createWar('JAN - FEB 28',
        '2028-01-03', '2028-02-10')).toBe('created')
    })
    const id = lwState().wars.find(
      w => w.period.start === '2028-01-03'
    )!.period.id
    await pickPeriod(id)
  }

  it('Undo of the selected period leaves the survivor writable (round 12, D4005)', async () => {
    await selected2028()
    await press($('#undoBtn'))
    expect.soft(rawState().currentId).toBe(war())
    expect.soft(lwState().focusDate).toMatch(/^2026-/)

    await press(tid('month-FEB'))
    await press(tid('event-0-2026-02-12'))
    await press(tid('event-other'))
    await press(tid('event-tag-off'))
    await typeIn('[data-testid="event-text"]', 'Test holiday')
    await press(tid('event-apply'))
    expect(lwState().period.days.find(
      d => d.date === '2026-02-12'
    )!.events[0]).toBe('Test holiday')
    await press(tid('lw-tab-approvals'))
    expect([...document.querySelectorAll('.appr-elsewhere')].some(el => el.textContent?.includes('DEC 26'))).toBe(false)
  })

  it('Undo of the selected period protects Required work (round 12, D4005)', async () => {
    await selected2028()
    await pickRequired('2028-01-10', '2028-01-11')
    await typeIn('#req-panel-num', '4')
    await press(tid('req-panel-run'))
    await press($('#undoBtn'))

    expect(card()).not.toBeNull()
    await press(tid('discard-stay'))
    expect(lwState().period.start).toBe('2028-01-03')
    expect(num()?.value).toBe('4')

    await press($('#undoBtn'))
    await press(tid('discard-go'))
    expect(req()).toBeNull()
    expect(rawState().currentId).toBe(war())
  })

})

describe('G1-fix2 item 7 — a clash line of the other war (the coordinator\'s reading, as the Period picker)', () => {
  async function clashPanel(both = true) {
    fake.list = [{ person: PID.hunter, date: '2027-01-11', inputCode: 'FO', bidCode: 'LL', kind: 'duty', wayOut: 'war', war: 'y2027' }]
    await typedPanel(both)
    const go = tid('clash-go-0') ?? tid('clash-row-0')
    expect(go, 'the premise: the clash line drawn').not.toBeNull()
    return go!
  }
  it('two boxes typed, the clash pressed: the card at the clash line; still JAN – DEC 26; Discard — JAN – DEC 27', async () => {
    const go = await clashPanel()
    await press(go, 'the clash line')
    asked(go)
    await press(tid('discard-go'), 'Discard')
    expect([card(), war()]).toEqual([null, 'y2027'])
  })
  it('Keep editing: still JAN – DEC 26, the panel as typed', async () => {
    const go = await clashPanel()
    await press(go, 'the clash line')
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), war(), remarks()?.value]).toEqual([null, 'y2026', 'Family trip'])
  })
})

/* G1-FIX3 ITEM 3 — ONE PRESS, ONE QUESTION AT A WAR SWITCH FROM ANOTHER PAGE (the third reads' Fable F1, Opus F2; his D3436
   "one press, one question", D3413 144 A, D3349): "Selected days" is kept across a page change (D3442 reading 8), so a bell
   line about the other war, tapped from Admin with "Add a person" typed (or from Inputs with "Default window" changed), asked
   twice — the war switch's card for the panel, then the page door's for the page's form — and the first Discard had closed the
   panel before the second card was answered Keep editing. Now one card names both; Keep editing keeps both, the line unread;
   Discard closes both, the other war on screen. Proofs: reads3/fable-scratch/fable-proof-twocards.test.tsx and
   reads3/opus-scratch/proof-warswitch-twocards.test.tsx, taken in. */
describe('G1-fix3 item 3 — a bell line about the other war, tapped from another page: one card for the panel and the page\'s form', () => {
  /** the panel typed on the Leave War, then Admin with "Add a person" at two boxes (no card on the way: reading 8) */
  async function panelAndAddForm() {
    await typedPanel(true, [makeWar('y2026', 'Jul – Aug', '2026-07-20', '2026-08-03'), nextJanuaryDay()])
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    expect(card(), 'the premise: going to Admin asked nothing (reading 8)').toBeNull()
    expect(CURPAGE, 'the premise: on Admin').toBe('admin')
    expect(remarks()?.value, 'the premise: the panel kept across the page change').toBe('Family trip')
  }
  const addCs = () => ($('#accAddCs') as HTMLInputElement | null)?.value ?? null
  it('from Admin: one card, naming "Selected days" and "Add a person"; nothing closed while it stands', async () => {
    await panelAndAddForm()
    const n = otherWarLine()
    await tapLine(n)
    expect(card(), 'it asks').not.toBeNull()
    expect(cardSub(), 'both forms on the one card, in the order every card names them (ui/guard.ts GUARD_ORDER)').toBe('Selected days · Add a person')
    expect([CURPAGE, war(), remarks()?.value, addCs(), isUnread(n)]).toEqual(['admin', 'y2026', 'Family trip', 'Bandit', true])
  })
  it('from Admin, Keep editing: no second card; still Admin and JAN – DEC 26, both forms as typed, the line unread', async () => {
    await panelAndAddForm()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect(card(), 'one press, one question').toBeNull()
    expect([CURPAGE, war(), remarks()?.value, addCs(), isUnread(n)]).toEqual(['admin', 'y2026', 'Family trip', 'Bandit', true])
  })
  it('from Admin, Discard: no second card; the Leave War on JAN – DEC 27, both forms gone, the line read', async () => {
    await panelAndAddForm()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(card(), 'one press, one question').toBeNull()
    expect([CURPAGE, war(), panel(), isUnread(n)]).toEqual(['leavewar', 'y2027', null, false])
    expect(addCs(), '"Add a person" closed').toBeNull()
  })
  it('from Inputs with "Default window" changed: one card naming both; Keep editing keeps both, the line unread', async () => {
    await typedPanel()
    await doing(() => { setPage('inputs'); setInpView('table'); setInpMode('member') })
    expect(CURPAGE).toBe('inputs')
    await press($('#inRangeBtn'), 'the dates button')
    await press($('#inRangeEdit'), '"Default window"')
    const la = inputsLookahead()
    await act(async () => { fireEvent.change($('#inLookWeeks')!, { target: { value: String(la.weeks + 3) } }) })
    await act(async () => { fireEvent.click($('#inLookSun')!) })
    await settle()
    const n = otherWarLine()
    await tapLine(n)
    expect(cardSub(), 'both forms on the one card').toMatch(/Default window/)
    expect(cardSub()).toMatch(/Selected days/)
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect(card(), 'one press, one question').toBeNull()
    expect([CURPAGE, war(), remarks()?.value, !!$('#inLookWeeks'), isUnread(n)]).toEqual(['inputs', 'y2026', 'Family trip', true, true])
  })
  it('D4240 Discard for the page alone keeps the hidden bid edits before the bell changes period', async () => {
    await openGrid(julyPeriods())
    const pid = man()
    const day = '2026-07-20'
    await doing(() => { expect(setCell(pid, day, 'LL', { remarks: 'Old' })).toBe(true) })
    await pickDays(pid)
    await twoBoxes(false)
    await press(tid('sel-till'))
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    const n = _timelineEntries().length
    const notice = otherWarLine()
    await tapLine(notice)
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-stay'))
    expect([war(), remarks()?.value, addCs()]).toEqual(['y2026', 'Family trip', 'Bandit'])
    expect(_timelineEntries()).toHaveLength(n)
    await tapLine(notice)
    await press(tid('discard-go'))
    await settle()
    expect([card(), CURPAGE, war(), panel(), addCs()]).toEqual([null, 'leavewar', 'y2027', null, null])
    const bid = rawState().wars.find(w => w.period.id === 'y2026')!.recs[pid]?.[day]?.find(r => r.kind === 'request')!
    expect([bid.remarks, bid.till, rowDocIds(bid)]).toEqual(['Family trip', false, []])
    expect(_timelineEntries().slice(n).map(e => e.type)).toEqual(['lw.reqmeta'])
  })

  it('PIN — only the page\'s form at two boxes (the panel at one): one card naming "Add a person"; Discard — JAN – DEC 27, the panel gone as one box always went', async () => {
    await typedPanel(false, julyPeriods())
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    const n = otherWarLine()
    await tapLine(n)
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([card(), CURPAGE, war(), panel(), addCs()]).toEqual([null, 'leavewar', 'y2027', null, null])
  })
  it('PIN — a line in the war already on screen, from Admin: the page door asks alone, "Add a person"; Keep editing keeps both', async () => {
    await panelAndAddForm()
    const n = line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2026-08-03', b: '2026-08-03', d: 'approved' }, { name: 'Your leave', day: '2026-08-03' })
    await tapLine(n)
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect([card(), CURPAGE, war(), remarks()?.value, addCs()]).toEqual([null, 'admin', 'y2026', 'Family trip', 'Bandit'])
  })
})

/* G1-FIX3 ITEM 4 — A NEW PERIOD CREATED OVER "SELECTED DAYS" WITH TWO BOXES (the third reads' Fable F2 = Opus F1 = Astra's
   claim; his D3349): Create puts the new period on screen (his rule of 2 Sep 26), and the panel went with its boxes, nothing
   asked. Built Opus's way: before anything is created, where another Leave War window would lose two boxes (the new-period
   window's own count left out — Create is its Save), "Discard what you typed?" at Create; Keep editing — nothing created, the
   panel and the new-period window as typed; Discard — the other windows closed as a door closes them, then created and
   switched. The schedule's "Create the period" the same, one card with the page's forms (item 3). Proofs:
   reads3/opus-scratch/proof-warswitch-roads.test.tsx, reads3/fable-scratch/fable-proof-newwar.test.tsx, taken in. */
describe('G1-fix3 item 4 — a new period created over two typed boxes of "Selected days"', () => {
  const wars = () => lwState().wars.map(w => w.period.id).join(',')
  async function newWarSheetOver(both = true) {
    await typedPanel(both)
    await act(async () => { askNewWar({ from: '2028-01-01', to: '2028-12-31' }) })
    await settle()
    expect(tid('war-sheet'), 'the premise: the new-period window').not.toBeNull()
    expect(panel(), 'the premise: "Selected days" still open under it').not.toBeNull()
  }
  it('Create: the card at Create, naming "Selected days"; nothing created while it stands, the panel as typed', async () => {
    await newWarSheetOver()
    const before = wars()
    await press(tid('war-create'), 'Create')
    expect(card(), 'it asks').not.toBeNull()
    expect(cardSub()).toBe('Selected days')
    expect(discardStanding()?.at, 'the card at Create').toBe(tid('war-create'))
    expect([wars(), war(), remarks()?.value]).toEqual([before, 'y2026', 'Family trip'])
  })
  it('Keep editing: nothing created; JAN – DEC 26, the panel and the new-period window as typed', async () => {
    await newWarSheetOver()
    const before = wars()
    await press(tid('war-create'), 'Create')
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), wars(), war(), remarks()?.value, !!tid('war-sheet')]).toEqual([null, before, 'y2026', 'Family trip', true])
  })
  it('Discard: the panel closed, the new period made and on screen, the new-period window gone', async () => {
    await newWarSheetOver()
    await press(tid('war-create'), 'Create')
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([card(), panel(), tid('war-sheet')]).toEqual([null, null, null])
    expect(lwState().period.start, 'the new period on screen').toBe('2028-01-01')
  })
  it('PIN — one box: Create makes it and switches at once, nothing asked, as before', async () => {
    await newWarSheetOver(false)
    await press(tid('war-create'), 'Create')
    expect(card()).toBeNull()
    expect(lwState().period.start).toBe('2028-01-01')
  })
  /* (the same window, its dates still to pick — Create stays greyed until they are; its Create is the one pressed above) */
  it('the Period list\'s own "+ New period" line opens the same window over the panel, asking nothing as it opens', async () => {
    await typedPanel()
    const sel = tid('war-picker') as HTMLSelectElement
    const newLine = tid('war-new') as HTMLOptionElement
    await act(async () => { sel.focus(); fireEvent.change(sel, { target: { value: newLine.value } }) })
    await settle()
    expect(tid('war-sheet'), 'the premise: the new-period window').not.toBeNull()
    expect(card(), 'opening it asks nothing').toBeNull()
    expect([war(), remarks()?.value], 'the panel as typed under it').toEqual(['y2026', 'Family trip'])
  })
})

describe('G1-fix3 item 4 — the schedule\'s "Create the period" over "Selected days" kept across the page change', () => {
  /** the schedule's own offer for a year with no period (ui/html.ts, ui/board.ts draw it; routed by ui/interactions.ts) */
  function offer(yr = '2028'): HTMLButtonElement {
    const b = document.createElement('button')
    b.dataset.mkperiod = yr
    b.setAttribute('data-test-offer', '')
    b.addEventListener('click', e => routeClick(e))
    document.body.appendChild(b)
    return b
  }
  afterEach(() => { document.querySelectorAll('[data-test-offer]').forEach(n => n.remove()) })
  async function onScheduleWithPanel(both = true) {
    await typedPanel(both, julyPeriods())
    await doing(() => { setPage('editsched') })
    expect(CURPAGE, 'the premise: on the schedule').toBe('editsched')
    expect(remarks()?.value, 'the premise: the panel kept across the page change').toBe('Family trip')
  }
  const wars = () => lwState().wars.map(w => w.period.id).join(',')
  it('two boxes: the card at the offer, "Selected days"; Keep editing — nothing created, still the schedule, the panel as typed', async () => {
    await onScheduleWithPanel()
    const before = wars()
    const b = offer()
    await press(b, 'Create the 2028 period')
    expect(cardSub()).toBe('Selected days')
    expect(discardStanding()?.at).toBe(b)
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), wars(), CURPAGE, war(), remarks()?.value]).toEqual([null, before, 'editsched', 'y2026', 'Family trip'])
  })
  it('two boxes, Discard: one card only; the period made, the Leave War on it, the panel gone', async () => {
    await onScheduleWithPanel()
    await press(offer(), 'Create the 2028 period')
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(card(), 'one press, one question').toBeNull()
    expect([CURPAGE, lwState().period.start, panel()]).toEqual(['leavewar', '2028-01-01', null])
  })
  it('PIN — one box: made and taken there at once, nothing asked, as before', async () => {
    await onScheduleWithPanel(false)
    await press(offer(), 'Create the 2028 period')
    expect([card(), CURPAGE, lwState().period.start]).toEqual([null, 'leavewar', '2028-01-01'])
  })
})

/* G1-FIX3 ITEM 4 — APPROVALS' "+N PENDING IN …" (the third reads' Fable F2, Opus F1 step 4: check first whether "Selected
   days" can still be up while the Approvals page is shown) */
describe('G1-fix3 item 4 — Approvals\' "+N pending in …" over "Selected days" (still up under the Approvals page)', () => {
  afterEach(() => { fake.elsewhere = null; setApprMode('off') })
  async function onApprovals(both = true) {
    fake.elsewhere = [{ warId: 'y2027', name: 'JAN – DEC 27', n: 2 }]
    await typedPanel(both, julyPeriods())
    await press(tid('lw-tab-approvals'), 'Approvals')
    await settle()
    expect(panel(), 'the fact: "Selected days" stays up under the Approvals page').not.toBeNull()
    expect(card(), 'the Approvals tab asks nothing').toBeNull()
    const go = tid('appr-elsewhere')
    expect(go, 'the premise: "+2 pending in JAN – DEC 27"').not.toBeNull()
    return go!
  }
  it('two boxes: the card at it, "Selected days"; Keep editing — still JAN – DEC 26, the panel as typed; Discard — JAN – DEC 27', async () => {
    const go = await onApprovals()
    await press(go, '+2 pending in JAN – DEC 27')
    expect(cardSub()).toBe('Selected days')
    expect(discardStanding()?.at).toBe(go)
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), war(), remarks()?.value]).toEqual([null, 'y2026', 'Family trip'])
    await press(tid('appr-elsewhere'), '+2 pending in JAN – DEC 27')
    await press(tid('discard-go'), 'Discard')
    expect([card(), war(), panel()]).toEqual([null, 'y2027', null])
  })
  it('PIN — one box: JAN – DEC 27 at once, nothing asked', async () => {
    const go = await onApprovals(false)
    await press(go, '+2 pending in JAN – DEC 27')
    expect([card(), war()]).toEqual([null, 'y2027'])
  })
})

/* G1-FIX3 ITEM 4 — THE ROLL-CALL OF EVERY WAR SWITCH (the third reads' Opus F1 step 5): a war put on screen drops "Selected
   days" and the Required panel (Matrix.tsx, keyed on the period), so every call of `selectWar(` outside the tests is listed
   here with its cell — HAS IT (the ask it goes through, checked to stand in its file) or MUST NOT (why it needs none). A new
   call, or one moved, fails this until it is given its cell — so a war switch cannot be missed again (F1 and F2 were). */
describe('G1-fix3 item 4 — the roll-call: every war switch asks first, or says why it need not', () => {
  const SRC = join(__dirname, '..')
  type Cell = { file: string; n: number; cell: 'has it' | 'must not'; because: string; holds?: RegExp }
  const ROLL: Cell[] = [
    { file: 'leavewar/ui/Chrome.tsx', n: 3, cell: 'has it', because: 'the Period picker and a clash line (goClash → goClashWar) — askWarSwitch before each, the picker closing old windows even on a quiet switch (D4005)', holds: /askWarSwitch\(\{ differs: to !== period\.id,[^\n]*\}, \(\) => \{\s*\/\/[^\n]*\s*if \(to !== getState\(\)\.period\.id && closeWarWork\(\)\) selectWar\(to\)\s*\}\)[\s\S]*askWarSwitch\(\{ differs: !!c\.war && c\.war !== period\.id,[^\n]*\}, \(\) => goClashWar\(c\)\)/ },
    { file: 'leavewar/sync.ts', n: 2, cell: 'has it', because: 'openWarAt\'s go — askWarSwitch in openWarAt (item 7, one card with the page\'s forms: G1-fix3 item 3); showPeriodOf — its one caller, the schedule\'s "Create the period", asks first (G1-fix3 item 4)', holds: /askWarSwitch\(\{ differs: !!to && to\.period\.id !== rawState\(\)\.currentId,[^\n]*\}, enter\)/ },
    { file: 'leavewar/ui/ApprovalsPage.tsx', n: 1, cell: 'has it', because: '"+N pending in …" — askWarSwitch at the button (G1-fix3 item 4)', holds: /askWarSwitch\(\{ differs: e\.warId !== getState\(\)\.period\.id,[^\n]*\}, \(\) => \{ came\(\); selectWar\(e\.warId\) \}\)/ },
    { file: 'leavewar/ui/WarSheet.tsx', n: 1, cell: 'has it', because: 'Create — askOtherSheets before anything is made (G1-fix3 item 4)', holds: /askOtherSheets\(\{ own: btn\.closest\('\.bidsheet'\)/ },
    { file: 'state/undo-wire.ts', n: 1, cell: 'has it', because: 'D4005: the step asks before a switch, closing windows at restore acceptance. Only requests move Approvals (D4006).', holds: /const target = warDestination\(entry, land, from, dir\)[\s\S]*if \(target\?\.switchTo\) selectWar\(target.switchTo\)[\s\S]*target\?\.switchTo \? \{ accept: \(\) => closeWarWork\(\) \? null : UNSAID, land: landOnWar \}[\s\S]*const warSwitch = !takesUnit && !awayToLand && !!warDestination\(entry, land, CURPAGE, dir\)\?\.switchTo[\s\S]*warSwitch \}[\s\S]*askFirst\(entry, dir, which\)/ },
  ]
  const calls = (body: string) => body.split('\n').filter(l => /\bselectWar\(/.test(l) && !/export function selectWar\(/.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l)).length
  function walk(dir: string, out: string[] = []): string[] {
    for (const n of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, n.name)
      if (n.isDirectory()) { if (!['test-support', 'testing', '__proof__'].includes(n.name)) walk(p, out) }
      else if (/\.(ts|tsx)$/.test(n.name) && !/\.test\.tsx?$/.test(n.name)) out.push(p)
    }
    return out
  }
  it('every file calling selectWar( is on the roll, with as many calls as its cell names', () => {
    const found = walk(SRC).map(p => ({ file: p.slice(SRC.length + 1).split('\\').join('/'), n: calls(readFileSync(p, 'utf8')) })).filter(x => x.n > 0)
    expect(found.sort((a, b) => a.file.localeCompare(b.file))).toEqual(ROLL.map(r => ({ file: r.file, n: r.n })).sort((a, b) => a.file.localeCompare(b.file)))
  })
  it('each "has it" cell: the ask it goes through still stands in its file', () => {
    for (const r of ROLL.filter(x => x.cell === 'has it')) expect(readFileSync(join(SRC, r.file), 'utf8'), `${r.file} — ${r.because}`).toMatch(r.holds!)
  })
  /* G1-FIX5 ITEM 6 (the fifth reads' Fable F4): fix round 4 re-pointed these patterns at the options object and let them
     take ANY object, so a `differs: false` written by mistake — the card never asked — passed. Each pins its call's own
     `differs` test again; a mistaken one fails, here planted in every askWarSwitch cell's file */
  it('G1-fix5 item 6 — each askWarSwitch cell pins its own `differs`: a `differs: false` planted in its file fails it', () => {
    for (const r of ROLL.filter(x => x.cell === 'has it' && /askWarSwitch/.test(String(x.holds)))) {
      const body = readFileSync(join(SRC, r.file), 'utf8')
      const planted = body.replace(/askWarSwitch\(\{ differs: [^,]+,/g, 'askWarSwitch({ differs: false,')
      expect(planted, `${r.file}: the plant took`).not.toBe(body)
      expect(r.holds!.test(planted), `${r.file} — a mistaken differs fails its cell`).toBe(false)
    }
  })
  it('showPeriodOf (a war switch by itself) has one caller, the schedule\'s "Create the period", inside its ask', () => {
    const users = walk(SRC).filter(p => /\bshowPeriodOf\(/.test(readFileSync(p, 'utf8'))).map(p => p.slice(SRC.length + 1).split('\\').join('/')).sort()
    expect(users).toEqual(['leavewar/sync.ts', 'ui/interactions.ts'])
    expect(readFileSync(join(SRC, 'ui/interactions.ts'), 'utf8')).toMatch(/askWarSwitch\(\{ differs: true,[^\n]*\}, pass => \{[\s\S]{0,400}showPeriodOf\(/)
  })
})

/* G1-FIX3 ITEM 2 — A CLASH LINE ANSWERED DISCARD AFTER HE LOST ADMIN (the third reads' security S2): the clash strip is drawn
   for an admin only, but its press now waits on the card, and what ran after Discard checked nothing — an admin made a member
   while the card stood (another admin's change; the same man, the same squadron, so the card is not stale) was put on
   Approvals, a standing guard switching it off one render later. The press is judged again after the wait (Chrome.tsx
   goClashWar), and the Approvals page is drawn for an admin only (LeaveWarPage.tsx). Proof:
   D:/raptor-work/325/reads3/security-scratch/sec-clash-demoted.test.tsx, taken in. */
describe('G1-fix3 item 2 — a clash line answered Discard after he lost admin puts no member on Approvals', () => {
  afterEach(() => { setApprMode('off') })
  function asSaber<T>(body: () => T): T {
    const s0 = SESSION, m0 = ME
    const s = sessionFor(signIn(SIGN.saber[0], SIGN.saber[1]))
    setSession(s); setMe(s.pid)
    try { return body() } finally { setSession(s0); setMe(m0) }
  }
  it('Hunter made a member while the card stands, Discard: Approvals never up, never drawn', async () => {
    fake.list = [{ person: PID.osprey, date: '2027-01-11', inputCode: 'FO', bidCode: 'LL', kind: 'leave', wayOut: 'bid', war: 'y2027' }]
    await typedPanel()
    const go = tid('clash-go-0') ?? tid('clash-row-0')
    expect(go, 'the premise: the clash line drawn').not.toBeNull()
    await press(go, 'the clash line')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    expect(asSaber(() => updateAccount(ACCT.hunter, { role: 'main' })), 'Saber makes Hunter a member').toBeNull()
    await act(async () => { notify() })
    await settle()
    expect(roleOf(), 'the premise: Hunter is now a member').toBe('member')
    expect(lwState().role, 'the premise: the war reads him as a member').toBe('member')
    expect(card(), 'the premise: the card still stands').not.toBeNull()
    const drawn: string[] = []
    const mo = new MutationObserver(() => { if ($('[data-testid="approvals-page"]')) drawn.push('approvals') })
    mo.observe(document.body, { childList: true, subtree: true })
    const modes: string[] = []
    const unsub = subscribeLwNav(() => { modes.push(apprMode()) })
    try {
      await press(tid('discard-go'), 'Discard')
      await settle()
    } finally { unsub(); mo.disconnect() }
    expect(modes, 'Approvals never put up for a member').not.toContain('page')
    expect(drawn, 'Approvals never drawn for a member').toEqual([])
    expect(card()).toBeNull()
  })
  it('(control) still an admin: Discard puts the clash\'s bid up on Approvals, JAN – DEC 27, as before', async () => {
    fake.list = [{ person: PID.osprey, date: '2027-01-11', inputCode: 'FO', bidCode: 'LL', kind: 'leave', wayOut: 'bid', war: 'y2027' }]
    await typedPanel()
    const go = tid('clash-go-0') ?? tid('clash-row-0')
    await press(go, 'the clash line')
    await press(tid('discard-go'), 'Discard')
    expect([card(), war(), apprMode()]).toEqual([null, 'y2027', 'page'])
  })
})

/* G1-FIX4 ITEM 1 — A PRESS THAT WILL NOT GO THROUGH CLOSES NOTHING (the fourth reads' security S2 and its aside A, Fable F1,
   Opus F1; his D3349 "Discard closes the form … and the press goes through"). Three rounds of reads found doors whose rights
   or validity check ran only after the card's Discard had already closed "Selected days", so the typing went for a step that
   then never happened. Now the door helpers (leavewar/ui/sheetask.ts askWarSwitch, askOtherSheets) take the caller's `still`
   — is the press still one that would go through — judged before anything is asked and again right after his answer, before
   anything closes; false: nothing closed, nothing done, no note. And a Create that would be refused (the dates over a period
   already there) is refused at once, its own sentence or note said, nothing asked (leavewar/state/store.ts
   createWarProblem — the same tests createWar makes, writing nothing). Proofs taken in: D:/raptor-work/325/reads4/
   security-scratch/sec-rights-after-discard.test.tsx (its four), fable-scratch/fable4-create-refused.test.tsx,
   opus-scratch/proof-create-overlap.test.tsx and proof-offer-overlap.test.tsx. */
describe('G1-fix4 item 1 — a press that will not go through closes nothing', () => {
  afterEach(() => { setApprMode('off'); document.querySelectorAll('[data-test-offer]').forEach(n => n.remove()) })
  const wars = () => lwState().wars.map(w => w.period.id).join(',')
  function asSaber<T>(body: () => T): T {
    const s0 = SESSION, m0 = ME
    const s = sessionFor(signIn(SIGN.saber[0], SIGN.saber[1]))
    setSession(s); setMe(s.pid)
    try { return body() } finally { setSession(s0); setMe(m0) }
  }
  /* another admin's change while the card stands: the same man, the same squadron, so the card is not stale */
  async function demoteHunter() {
    expect(asSaber(() => updateAccount(ACCT.hunter, { role: 'main' })), 'Saber makes Hunter a member').toBeNull()
    await act(async () => { notify() })
    await settle()
    expect(roleOf(), 'the premise: Hunter is now a member').toBe('member')
    expect(card(), 'the premise: the card still stands').not.toBeNull()
  }
  function offer(yr = '2028'): HTMLButtonElement {
    const b = document.createElement('button')
    b.dataset.mkperiod = yr
    b.setAttribute('data-test-offer', '')
    b.addEventListener('click', e => routeClick(e))
    document.body.appendChild(b)
    return b
  }
  async function newWarSheet(from: string, to: string) {
    await act(async () => { askNewWar({ from, to }) })
    await settle()
    expect(tid('war-sheet'), 'the premise: the new-period window').not.toBeNull()
    expect(panel(), 'the premise: "Selected days" still open under it').not.toBeNull()
  }
  const kept = () => {
    expect(card(), 'the card answered').toBeNull()
    expect(panel(), 'the panel kept: the press never went through').not.toBeNull()
    expect(remarks()?.value, 'the panel as typed').toBe('Family trip')
  }

  it('the clash line: made a member while the card stands, Discard — nothing moved, the panel kept as typed', async () => {
    fake.list = [{ person: PID.osprey, date: '2027-01-11', inputCode: 'FO', bidCode: 'LL', kind: 'leave', wayOut: 'bid', war: 'y2027' }]
    await typedPanel()
    await press(tid('clash-go-0') ?? tid('clash-row-0'), 'the clash line')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    await demoteHunter()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([war(), apprMode()], 'nothing moved').toEqual(['y2026', 'off'])
    kept()
  })
  it('the schedule\'s "Create the period": made a member while the card stands, Discard — nothing made, still the schedule, the panel kept', async () => {
    await typedPanel()
    await doing(() => { setPage('editsched') })
    const before = wars()
    await press(offer(), 'Create the 2028 period')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    await demoteHunter()
    await press(tid('discard-go'), 'Discard')
    await settle()
    /* (a member is not offered Edit Schedule: the app's own standing check moves him to the View-only schedule — not the
       press, which takes him nowhere) */
    expect([wars(), CURPAGE !== 'leavewar'], 'nothing made, not taken to the Leave War').toEqual([before, true])
    kept()
  })
  it('the new-period window\'s Create: made a member while the card stands, Discard — nothing made, the panel kept', async () => {
    await typedPanel()
    await newWarSheet('2028-01-01', '2028-12-31')
    const before = wars()
    await press(tid('war-create'), 'Create')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    await demoteHunter()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([wars(), war()], 'nothing made, the war on screen unchanged').toEqual([before, 'y2026'])
    kept()
  })
  it('the new-period window\'s Create over a period already there (1 Mar – 30 Apr 27): nothing asked — the sentence at once, nothing made, the panel kept', async () => {
    await typedPanel()
    await newWarSheet('2027-03-01', '2027-04-30')
    const before = wars()
    await press(tid('war-create'), 'Create')
    expect(card(), 'nothing asked for a Create that will be refused').toBeNull()
    expect(tid('war-problem')?.textContent ?? '', 'the refusal said at once, naming the period it hits').toMatch(/already covered by JAN - DEC 27/)
    expect([wars(), war(), !!tid('war-sheet')]).toEqual([before, 'y2026', true])
    kept()
  })
  it('the same over a period reaching into the next (1 Jun 27 – 31 May 28): nothing asked, nothing made, the panel kept', async () => {
    await typedPanel()
    await newWarSheet('2027-06-01', '2028-05-31')
    const before = wars()
    await press(tid('war-create'), 'Create')
    expect(card()).toBeNull()
    expect(tid('war-problem')?.textContent ?? '').toMatch(/already covered/)
    expect(wars()).toBe(before)
    kept()
  })
  it('the schedule\'s "Create the 2028 period" where a period covers part of 2028: nothing asked — its note at once, nothing made, still the schedule, the panel kept', async () => {
    await typedPanel()
    expect(createWar('MAR 28', '2028-03-01', '2028-03-31'), 'the premise: a one-month period in 2028').toBe('created')
    await settle()
    await doing(() => { setPage('editsched') })
    expect(remarks()?.value, 'the premise: the panel kept across the page change').toBe('Family trip')
    const before = wars(), t0 = toastCount()
    await press(offer(), 'Create the 2028 period')
    expect(card(), 'nothing asked for a period that will not be made').toBeNull()
    expect(toastsSince(t0), 'its own note, at once').toEqual(['A leave war already covers part of 2028. Open the Leave War and extend it instead.'])
    expect([wars(), CURPAGE]).toEqual([before, 'editsched'])
    kept()
  })
  it('a period made over the same dates while the card stands (another admin\'s Create landing): Discard — nothing made twice, the panel kept', async () => {
    await typedPanel()
    await newWarSheet('2028-01-01', '2028-12-31')
    await press(tid('war-create'), 'Create')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    expect(createWar('2028', '2028-01-01', '2028-12-31'), 'the premise: the same dates made meanwhile').toBe('created')
    await act(async () => { notify() })
    await settle()
    const between = wars()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([wars(), war()], 'nothing made twice, the war on screen unchanged').toEqual([between, 'y2026'])
    kept()
  })
  /* G1-FIX5 ITEM 4 — A CREATE REFUSED AFTER DISCARD SAYS WHY (the fifth reads' Opus F4): the period made meanwhile was
     refused in silence after his Discard — the button read as broken, where the same Create pressed a moment later says
     "… is already covered by …" (the window's own rule: "A refusal has to SAY why"). Now its sentence, or the schedule's
     note, is said then too; nothing made, the panel kept, as before */
  it('G1-fix5 item 4 — the new-period window: the same dates made while the card stands, Discard — its refusal sentence said', async () => {
    await typedPanel()
    await newWarSheet('2028-01-01', '2028-12-31')
    await press(tid('war-create'), 'Create')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    expect(tid('war-problem'), 'the premise: no sentence yet').toBeNull()
    expect(createWar('2028', '2028-01-01', '2028-12-31'), 'the premise: the same dates made meanwhile').toBe('created')
    await act(async () => { notify() })
    await settle()
    const between = wars()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(tid('war-problem')?.textContent ?? '', 'the refusal said').toMatch(/already covered by/)
    expect([wars(), war()], 'nothing made twice').toEqual([between, 'y2026'])
    kept()
  })
  it('G1-fix5 item 4 — the schedule\'s "Create the 2028 period": a 2028 period made while the card stands, Discard — its note said', async () => {
    await typedPanel()
    await doing(() => { setPage('editsched') })
    await press(offer(), 'Create the 2028 period')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    expect(createWar('MAR 28', '2028-03-01', '2028-03-31'), 'the premise: a 2028 period made meanwhile').toBe('created')
    await act(async () => { notify() })
    await settle()
    const between = wars(), t0 = toastCount()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(toastsSince(t0), 'its own note').toEqual(['A leave war already covers part of 2028. Open the Leave War and extend it instead.'])
    expect([wars(), CURPAGE], 'nothing made, still the schedule').toEqual([between, 'editsched'])
    kept()
  })
  it('G1-fix5 item 4 PIN — Keep editing after a period made meanwhile on the schedule: nothing said, nothing made', async () => {
    await typedPanel()
    await doing(() => { setPage('editsched') })
    await press(offer(), 'Create the 2028 period')
    expect(createWar('MAR 28', '2028-03-01', '2028-03-31'), 'the premise: a 2028 period made meanwhile').toBe('created')
    await act(async () => { notify() })
    await settle()
    const t0 = toastCount()
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect(toastsSince(t0), 'nothing said: he chose to stay').toEqual([])
    kept()
  })
})

/* G1-FIX4 ITEM 4 — THE SLIM "BACK TO APPROVALS" BAR IS AN ADMIN'S (the fourth reads' security B): the Approvals page is drawn
   for an admin only (G1-fix3 item 2), but the slim bar beside it was not, so an admin made a member while it stood saw its
   "N pending" for one more draw, until Chrome's effect switched the mode off. No harm (he saw that figure a moment before);
   drawn for an admin only now, as the page is (leavewar/LeaveWarPage.tsx). */
describe('G1-fix4 item 4 — the slim "Back to Approvals" bar is never drawn for a member', () => {
  afterEach(() => { setApprMode('off') })
  function asSaber<T>(body: () => T): T {
    const s0 = SESSION, m0 = ME
    const s = sessionFor(signIn(SIGN.saber[0], SIGN.saber[1]))
    setSession(s); setMe(s.pid)
    try { return body() } finally { setSession(s0); setMe(m0) }
  }
  it('Hunter on the slim bar, made a member: the bar never drawn for him as a member, and gone', async () => {
    await app('hunter')
    await goLeaveWar()
    await doing(() => { setApprMode('bar') })
    expect(tid('appr-slim'), 'the premise: the slim bar up').not.toBeNull()
    slim.roles.length = 0
    expect(asSaber(() => updateAccount(ACCT.hunter, { role: 'main' })), 'Saber makes Hunter a member').toBeNull()
    await act(async () => { notify() })
    await settle()
    expect(lwState().role, 'the premise: the war reads him as a member').toBe('member')
    expect(slim.roles, 'never drawn while the war reads him a member').not.toContain('member')
    expect([tid('appr-slim'), apprMode()]).toEqual([null, 'off'])
  })
  it('(control) an admin: the slim bar drawn, as before', async () => {
    await app('hunter')
    await goLeaveWar()
    await doing(() => { setApprMode('bar') })
    expect(tid('appr-slim')).not.toBeNull()
  })
})

/* THE OPEN QUESTION, PINNED AS TODAY (NOT THIS ROUND — Fable F2; his D642: "a new drag replaces what the panel is acting on").
   What a drag across other days does today to "Selected days" with two boxes typed: no card; the panel is rebuilt for the new
   block, the half-day pick and the remarks gone. Whether this should ask is his to decide (READING D642); when he rules, this pin turns. */
describe('G1-fix2 item 7 — OPEN QUESTION, pinned as today: a new drag across other days over two typed boxes', () => {
  it('today: no card; the panel now for the new days, AM and the remarks gone', async () => {
    await typedPanel()
    const pid = man()
    await pickDays(pid, '2026-07-27', '2026-07-28')
    expect(card(), 'today: nothing asked').toBeNull()
    expect(panel(), 'the panel, for the new block').not.toBeNull()
    expect(remarks()?.value ?? '', 'today: the remarks gone').toBe('')
    expect(tid('sel-portion-am')?.classList.contains('on'), 'today: AM no longer picked').toBe(false)
    expect(war()).toBe('y2026')
  })
})

/* G1-FIX5 ITEM 5 — THE PERIOD PICKER AND APPROVALS' "+N PENDING IN …": THE WAR PICKED STILL THERE (the fifth reads' Opus F5):
   no period is ever deleted, but an Undo of a Create (the admin who made it, while his card stood) takes it away; Discard
   then closed "Selected days" for a switch that did nothing (selectWar ignores an id it does not know). Now each passes a
   `still` — the war picked is still one of the squadron's — judged after his answer before anything closes: gone — the
   panel kept as typed, the war on screen unchanged */
describe('G1-fix5 item 5 — the war picked taken away while the card stands (an Undo of its Create): Discard closes nothing', () => {
  afterEach(() => { fake.elsewhere = null; setApprMode('off') })
  /* a period made, then taken away while the card stands — another admin's Undo of his own Create landing (no period is
     deleted any other way). Landed as data, as another person's change arrives (the store's live swap, loadWars), never
     this browser's own step back: his own Undo would be a door of its own, and its restore drops the grid's gestures */
  async function madeThenGone(): Promise<string> {
    expect(createWar('2028', '2028-01-01', '2028-12-31'), 'the premise: a 2028 period').toBe('created')
    await act(async () => { notify() })
    await settle()
    return lwState().wars.find(w => w.period.start === '2028-01-01')!.period.id
  }
  async function undoneMeanwhile(id: string) {
    expect(card(), 'the premise: the card stands').not.toBeNull()
    await act(async () => { expect(loadWars(structuredClone(rawState().wars.filter(w => w.period.id !== id)), rawState().currentId), 'the premise: landed').toBe(true); notify() })
    await settle()
    expect(lwState().wars.some(w => w.period.id === id), 'the premise: the period gone').toBe(false)
    expect(card(), 'the premise: the card still stands').not.toBeNull()
    expect(remarks()?.value, 'the premise: the panel still as typed').toBe('Family trip')
  }
  const keptOnScreen = () => {
    expect(card(), 'the card answered').toBeNull()
    expect([war(), !!panel(), remarks()?.value], 'the war on screen unchanged, the panel as typed').toEqual(['y2026', true, 'Family trip'])
  }
  it('the Period picker: the 2028 period picked, undone while the card stands, Discard — the panel kept, still JAN – DEC 26', async () => {
    await typedPanel()
    const id = await madeThenGone()
    await pickPeriod(id)
    await undoneMeanwhile(id)
    await press(tid('discard-go'), 'Discard')
    await settle()
    keptOnScreen()
  })
  it('Approvals\' "+N pending in 2028": undone while the card stands, Discard — the panel kept, still JAN – DEC 26', async () => {
    await typedPanel()
    const id = await madeThenGone()
    fake.elsewhere = [{ warId: id, name: '2028', n: 1 }]
    await press(tid('lw-tab-approvals'), 'Approvals')
    await settle()
    await press(tid('appr-elsewhere'), '+1 pending in 2028')
    await undoneMeanwhile(id)
    await press(tid('discard-go'), 'Discard')
    await settle()
    keptOnScreen()
  })
})
