/* ROUND 3 OF THE BID WINDOWS AND THE DAY'S LIST ([LW-ROUND3-BUILD] — his D1311 direction, approved whole by D1332 and
   D1334, with D1302, D1307, D1308, D1313–D1315, D1326–D1331, D1333; drawn by scripts/handpass/lw-declutter-look.mjs,
   lw-declutter-mock.mjs, lw-twoday-look.mjs and lw-q6-half-am.mjs). Written before the build, red first.
   The one-day window: the row labels go; Approve · Refuse · Move · Delete on one row, Note gone; the dark Remarks box beside
   Document, shown on an approved leave too and saved onto the leave on the Inputs page; "Just this day" gone, "Pick a range"
   ending the Duration row; the day's own leave lit, and its half; no "now" in the title; the switch, remembered; the ⋯ in
   the fourth place of the row under the leaves. The drag window: Decide only over a bid, its dates short. The day's list:
   each entry led by its box, only its half and state beside it, one row of actions, Remarks and Document per entry. */
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { INPUTS } from '../../engine/inputs'
import { docAdd, docBoot, docGet, rowDocIds, type DocRec } from '../../state/docs'
import { freshPageSeam, logOut, setReloadSeam } from '../../ui/logout'
import { DOCVIEW, setDocView } from '../../ui/pops'
import { discardStanding } from '../../ui/discard'
import { awardsOnDay, getState, initStore, lwHistInit, lwUndo, rawState, setBidStates, setCell, setCellRange, setDayAward, setRole, setViewer } from '../state/store'
import { setMemberTodayForTests } from '../engine'
import { memoryBackend } from '../state/storage'
import { fileAbsence } from '../testkit'
import { Matrix } from './Matrix'
import { SelectSheet } from './SelectSheet'
import { compactSpan, readApprove } from './bidhelpers'

const ISNAP = JSON.stringify(INPUTS)
const P = 'dusk'
const D = '2026-02-11'
const cell = () => screen.getByTestId(`cell-${P}-${D}`)
const sheet = () => screen.getByTestId('bid-picker')
const rowOf = (el: Element) => el.closest('.bidsheet-row')!

beforeEach(() => {
  try { localStorage.clear() } catch { /* none */ }
  initStore(memoryBackend()); setRole('admin')
})
afterEach(() => { INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i)) })

describe('round 3 — the one-day window', () => {
  it('carries no row labels; each row still has its name for a screen reader', () => {
    expect(setCell(P, D, 'LL')).toBe(true)
    render(<Matrix />)
    fireEvent.click(cell())
    const s = sheet()
    expect(s.querySelectorAll('.bidsheet-row > .lab')).toHaveLength(0)
    for (const w of ['Date', 'Decide', 'Selected', 'Which leave', 'Also']) expect(s.textContent).not.toContain(w)
    expect(rowOf(within(s).getByTestId('bid-LL')).getAttribute('aria-label')).toBe('Which leave')
    expect(rowOf(within(s).getByTestId('portion-full')).getAttribute('aria-label')).toBe('Duration')
    expect(rowOf(within(s).getByTestId('decide-approve')).getAttribute('aria-label')).toBe('Actions')
    expect(within(s).getByTestId('bid-remarks').getAttribute('aria-label')).toBe('Remarks')
  })

  it('puts Approve · Refuse · Move · Delete on one row, in that order, and has no Note', () => {
    setCell(P, D, 'LL')
    render(<Matrix />)
    fireEvent.click(cell())
    const row = within(sheet()).getByTestId('bid-actions')
    const ids = [...row.querySelectorAll('button')].map(b => b.getAttribute('data-testid'))
    expect(ids).toEqual(['decide-approve', 'decide-refuse', 'decide-shift', 'bid-clear'])
    expect(screen.queryByTestId('decide-note')).toBeNull()
  })

  it('on an empty day draws no row of actions', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    expect(within(sheet()).queryByTestId('bid-actions')).toBeNull()
  })

  it('orders its rows as drawn: the day line, the actions, Remarks and Document, Duration, the leave', () => {
    setCell(P, D, 'LL')
    render(<Matrix />)
    fireEvent.click(cell())
    const s = sheet()
    const order = [s.querySelector('[data-testid="bid-dayline"]'), within(s).getByTestId('bid-actions'), rowOf(within(s).getByTestId('bid-remarks')),
      rowOf(within(s).getByTestId('portion-full')), rowOf(within(s).getByTestId('bid-LL'))]
    for (let i = 1; i < order.length; i++) {
      expect(order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('has no "Just this day"; "Pick a range" ends the Duration row', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    const s = sheet()
    expect(within(s).queryByTestId('span-one')).toBeNull()
    expect(s.textContent).not.toContain('Just this day')
    const range = within(s).getByTestId('span-range')
    const dur = rowOf(within(s).getByTestId('portion-full'))
    expect(rowOf(range)).toBe(dur)
    expect(dur.lastElementChild).toBe(range)
  })

  it('a range picked back to the day tapped is the one day again', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('span-range'))
    expect(within(sheet()).getByTestId('span-range').getAttribute('aria-pressed')).toBe('false')
  })

  it('carries no "now" in the title: the name, the day, the switch and ✕', () => {
    setCell(P, D, 'LL')
    render(<Matrix />)
    fireEvent.click(cell())
    const hd = sheet().querySelector('.bidsheet-hd')!
    expect(hd.querySelector('.cur')).toBeNull()
    expect(hd.textContent!.toLowerCase()).not.toContain('now')
    expect([...hd.children].map(c => c.getAttribute('data-testid') || c.className)).toEqual(['who', 'dt when', 'bid-approve-tick', 'bid-cancel'])
  })

  it('lights the day\'s own leave; an empty day lights none', () => {
    setCell(P, D, 'OL')
    const r = render(<Matrix />)
    fireEvent.click(cell())
    expect(within(sheet()).getByTestId('bid-OL').className).toContain('lit')
    expect(within(sheet()).getByTestId('bid-LL').className).not.toContain('lit')
    r.unmount()
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-12`))
    expect(sheet().querySelectorAll('.tchip.lv.lit')).toHaveLength(0)
  })

  it('opens a half day with its half lit beside the lit leave (D1331); a whole day keeps Whole day', () => {
    setCell(P, D, '*LL')
    const r = render(<Matrix />)
    fireEvent.click(cell())
    expect(within(sheet()).getByTestId('portion-am').getAttribute('aria-pressed')).toBe('true')
    expect(within(sheet()).getByTestId('portion-full').getAttribute('aria-pressed')).toBe('false')
    expect(within(sheet()).getByTestId('bid-LL').className).toContain('lit')
    r.unmount()
    setCell(P, '2026-02-12', 'LL*')
    const r2 = render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-12`))
    expect(within(sheet()).getByTestId('portion-pm').getAttribute('aria-pressed')).toBe('true')
    r2.unmount()
    setCell(P, '2026-02-13', 'LL')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-13`))
    expect(within(sheet()).getByTestId('portion-full').getAttribute('aria-pressed')).toBe('true')
  })

  it('a leave changed from a half day\'s window keeps its half', () => {
    setCell(P, D, '*LL')
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('bid-approve-tick'))   // a pending bid, as before
    fireEvent.click(within(sheet()).getByTestId('bid-OL'))
    expect(getState().grid[P]?.[D]).toBe('*OL')
  })

  it('on a pending bid Approve is not lit; on an approved leave it is, and a second tap sends the leave back to waiting', () => {
    setCell(P, D, 'LL')
    const r = render(<Matrix />)
    fireEvent.click(cell())
    expect(within(sheet()).getByTestId('decide-approve').className).not.toContain('lit')
    r.unmount()
    INPUTS.length = 0
    const row = fileAbsence(P, 'LL', '2026-02-12', '2026-02-12', { lw: true })
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-12`))
    const ap = within(sheet()).getByTestId('decide-approve')
    expect(ap.className).toContain('lit')
    expect(ap.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(ap)
    expect(INPUTS.some((x: any) => x.iid === row.iid)).toBe(false)
    expect(rawState().wars[0]!.recs[P]!['2026-02-12']!.find(x => x.kind === 'request')).toMatchObject({ code: 'LL', state: 'pending' })
  })

  it('shows an approved leave\'s Remarks and Document at once, and saves a remark and the till tick onto the leave', () => {
    INPUTS.length = 0
    const row = fileAbsence(P, 'LL', D, D, { lw: true, remarks: 'Bali' })
    render(<Matrix />)
    fireEvent.click(cell())
    expect(screen.queryByTestId('decide-note')).toBeNull()
    const box = within(sheet()).getByTestId('bid-remarks') as HTMLTextAreaElement
    expect(box.value).toBe('Bali')
    expect(within(sheet()).getByTestId('bid-doc-row')).toBeTruthy()
    fireEvent.change(box, { target: { value: 'Phuket instead' } })
    fireEvent.blur(box)
    expect(INPUTS.find((x: any) => x.iid === row.iid).remarks).toBe('Phuket instead')
    fireEvent.click(within(sheet()).getByTestId('bid-till'))
    expect(INPUTS.find((x: any) => x.iid === row.iid).till).toBe(false)
  })

  it('draws the Remarks box as a box that wraps — one line tall to start — and Enter saves it without a new line', () => {
    setCell(P, D, 'LL')
    render(<Matrix />)
    fireEvent.click(cell())
    const box = within(sheet()).getByTestId('bid-remarks') as HTMLTextAreaElement
    expect(box.tagName).toBe('TEXTAREA')
    expect(box.rows).toBe(1)
    expect(box.closest('.bp-rmk')!.className).toContain('dark')
    fireEvent.change(box, { target: { value: 'A long remark that runs past one line of the box on a phone held upright' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(box.value).not.toContain('\n')
    const rec = rawState().wars[0]!.recs[P]![D]!.find(x => x.kind === 'request') as any
    expect(rec.remarks).toBe('A long remark that runs past one line of the box on a phone held upright')
  })
})

describe('round 3 — "Approve what I enter" as a switch, remembered (D1302)', () => {
  it('is the app\'s switch, on to start', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    const sw = within(sheet()).getByTestId('bid-approve-tick')
    expect(sw.getAttribute('role')).toBe('switch')
    expect(sw.getAttribute('aria-checked')).toBe('true')
  })

  it('left off, stays off in the next window he opens — the drag window too — until he turns it on', () => {
    setViewer('saber')
    const r = render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('bid-approve-tick'))
    fireEvent.click(within(sheet()).getByTestId('bid-cancel'))
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-12`))
    expect(within(sheet()).getByTestId('bid-approve-tick').getAttribute('aria-checked')).toBe('false')
    expect(within(sheet()).getByTestId('bid-LL').className).toContain('s-w')
    r.unmount()
    const s = render(<SelectSheet sel={{ people: [P], from: D, to: D, cells: [{ personId: P, date: D }] } as any} people={id => id}
      role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} />)
    expect(screen.getByTestId('sel-approve-tick').getAttribute('aria-checked')).toBe('false')
    fireEvent.click(screen.getByTestId('sel-approve-tick'))
    s.unmount()
    expect(readApprove()).toBe(true)
  })

  it('is one admin\'s own: another admin on the same device starts on', () => {
    setViewer('saber')
    const r = render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('bid-approve-tick'))
    r.unmount()
    act(() => { setViewer('dusk') })
    expect(readApprove()).toBe(true)
  })
})

describe('round 3 — the ⋯ in the row under the leaves (D1326)', () => {
  /* since D1349 / D1356 (25 Oct 26): Grant OIL stands in the row's third place; the ⋯ opens Attach (D1378), Other, Post out and Post in */
  it('stands in the fourth place of the row under the leaves and opens Attach, Other, Post out and Post in', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    const s = sheet()
    expect(s.querySelector('.bidsheet-hd [data-testid="bid-more"]')).toBeNull()
    const more = within(s).getByTestId('bid-more')
    const row = within(s).getByTestId('bid-extra-row')
    expect(row.contains(more)).toBe(true)
    expect(rowOf(within(s).getByTestId('bid-LL')).compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(more.closest('.bp-more-wrap')!.className).toContain('col4')
    expect(row.contains(within(s).getByTestId('bid-oil')), 'Grant OIL in the row itself').toBe(true)
    fireEvent.click(more)
    const menu = within(s).getByTestId('bid-more-menu')
    expect([...menu.querySelectorAll('button')].map(b => b.textContent)).toEqual(['Attach', 'Other', 'Post out', 'Post in'])
    expect(within(menu).queryByTestId('bid-oil')).toBeNull()
    fireEvent.click(within(menu).getByTestId('bid-postout'))
    expect(within(s).getByTestId('po-date')).toBeTruthy()
    expect(within(s).queryByTestId('bid-more-menu')).toBeNull()
  })

  it('Escape closes the menu first, then the window', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('bid-more'))
    fireEvent.keyDown(document.activeElement || document.body, { key: 'Escape' })
    expect(screen.queryByTestId('bid-more-menu')).toBeNull()
    expect(screen.getByTestId('bid-picker')).toBeTruthy()
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(screen.queryByTestId('bid-picker')).toBeNull()
  })

  it('a member has no switch, and his ⋯ holds Attach alone (D1379)', () => {
    setRole('member'); setViewer(P)
    render(<Matrix />)
    fireEvent.click(cell())
    const s = screen.queryByTestId('bid-picker')
    if (!s) return   // not open for him: the open dates' own tests cover it
    expect(within(s).queryByTestId('bid-approve-tick')).toBeNull()
    fireEvent.click(within(s).getByTestId('bid-more'))
    expect([...screen.getByTestId('bid-more-menu').querySelectorAll('button')].map(b => b.textContent)).toEqual(['Attach'])
  })
})

describe('round 3 — the drag window', () => {
  const two = { people: [P], from: D, to: '2026-02-12', cells: [{ personId: P, date: D }, { personId: P, date: '2026-02-12' }] }
  const mount = (sel: any = two) => render(<SelectSheet sel={sel} people={id => (id === P ? 'Dusk' : id)} role="admin" canDecide
    onDone={() => {}} onMove={() => {}} onClose={() => {}} onPostOut={() => undefined} />)

  it('draws Decide only where the days hold a bid', () => {
    const r = mount()
    expect(screen.queryByTestId('sel-approve')).toBeNull()
    r.unmount()
    setCell(P, D, 'LL')
    mount()
    expect(screen.getByTestId('sel-approve')).toBeTruthy()
    const ids = [...screen.getByTestId('sel-actions').querySelectorAll('button')].map(b => b.getAttribute('data-testid'))
    expect(ids).toEqual(['sel-approve', 'sel-refuse', 'sel-move', 'sel-delete'])
  })

  it('reads its dates short in the title', () => {
    mount()
    expect(screen.getByTestId('sel-span').textContent).toBe('11–12 Feb · 2 days')
    expect(compactSpan('2026-11-30', '2026-12-02')).toBe('30 Nov – 2 Dec')
    expect(compactSpan('2026-12-30', '2027-01-02')).toBe('30 Dec 26 – 2 Jan 27')
    expect(compactSpan('2026-11-09', '2026-11-09')).toBe('9 Nov')
  })

  it('keeps Post out behind its ⋯, and no row labels', () => {
    mount()
    const s = screen.getByTestId('select-sheet')
    expect(s.querySelectorAll('.bidsheet-row > .lab')).toHaveLength(0)
    expect(screen.queryByTestId('sel-postout')).toBeNull()
    fireEvent.click(screen.getByTestId('sel-more'))
    fireEvent.click(screen.getByTestId('sel-postout'))
    expect(screen.getByTestId('sel-po-date')).toBeTruthy()
  })
})

describe('round 3 — the day\'s list of a day with two entries (D1315, D1327–D1330)', () => {
  const twoDay = () => {
    INPUTS.length = 0
    const ll = fileAbsence(P, '*LL', D, D, { lw: true, remarks: 'Home' })
    const med = fileAbsence(P, 'ATTB*', D, D, { remarks: 'Clinic review' })
    return { ll, med }
  }

  it('leads each entry with its box as the grid draws it, and says only its half and state beside it', () => {
    const { ll, med } = twoDay()
    render(<Matrix />)
    fireEvent.click(cell())
    const a = screen.getByTestId(`dl-a-${ll.iid}`), b = screen.getByTestId(`dl-a-${med.iid}`)
    expect(a.querySelector('.leg-box .c')!.className).toMatch(/\bk-ll\b.*\bs-a\b.*\btop\b/)
    expect(b.querySelector('.leg-box .c')!.className).toMatch(/\bk-med\b.*\bbot\b.*\braptor\b/)
    expect(a.querySelector('.dl-main')!.textContent).toBe('AM · approved')   // D1525
    expect(b.querySelector('.dl-main')!.textContent).toBe('PM · change it on the Inputs page')
    expect(screen.getByTestId('daylist').textContent).not.toContain('local leave')
    expect(screen.getByTestId('daylist').textContent).not.toContain('no flying but may still work')
  })

  it('gives the approved leave one row: Approve lit · Refuse · Move · Delete — no "Back to bid", no Note', () => {
    const { ll } = twoDay()
    render(<Matrix />)
    fireEvent.click(cell())
    const acts = screen.getByTestId(`dl-a-${ll.iid}`).querySelector('.dl-acts')!
    expect([...acts.querySelectorAll('button')].map(x => x.getAttribute('data-testid'))).toEqual(
      [`dl-approve-${ll.iid}`, `dl-refuse-${ll.iid}`, `dl-move-${ll.iid}`, `dl-remove-${ll.iid}`])
    expect(screen.getByTestId(`dl-approve-${ll.iid}`).className).toContain('lit')
    expect(screen.queryByTestId(`dl-unapprove-${ll.iid}`)).toBeNull()
    expect(screen.queryByTestId(`dl-note-${ll.iid}`)).toBeNull()
    fireEvent.click(screen.getByTestId(`dl-approve-${ll.iid}`))
    expect(INPUTS.some((x: any) => x.iid === ll.iid)).toBe(false)
    expect(rawState().wars[0]!.recs[P]![D]!.find(x => x.kind === 'request')).toMatchObject({ code: '*LL', state: 'pending' })
  })

  it('gives the leave its Remarks and Document, saved onto the leave; the Inputs-page entry its remarks read only', () => {
    const { ll, med } = twoDay()
    render(<Matrix />)
    fireEvent.click(cell())
    const box = within(screen.getByTestId(`dl-a-${ll.iid}`)).getByRole('textbox') as HTMLTextAreaElement
    expect(box.value).toBe('Home')
    fireEvent.change(box, { target: { value: 'Away up north' } })
    fireEvent.blur(box)
    expect(INPUTS.find((x: any) => x.iid === ll.iid).remarks).toBe('Away up north')
    const ro = screen.getByTestId(`dl-ro-${med.iid}`)
    expect(ro.textContent).toContain('Clinic review')
    expect(within(screen.getByTestId(`dl-a-${med.iid}`)).queryByRole('textbox')).toBeNull()
  })

  it('a pending bid in the list carries its own Remarks, saved onto the bid', () => {
    INPUTS.length = 0
    expect(setCell(P, D, '*LL')).toBe(true)
    fileAbsence(P, 'ATTB*', D, D, { remarks: 'Clinic review' })
    render(<Matrix />)
    fireEvent.click(cell())
    const rec = rawState().wars[0]!.recs[P]![D]!.find(x => x.kind === 'request')!
    const line = screen.getByTestId(`dl-r-${rec.id}`)
    expect(line.querySelector('.dl-main')!.textContent).toBe('AM · pending')
    const box = within(line).getByRole('textbox') as HTMLTextAreaElement
    fireEvent.change(box, { target: { value: 'Waiting on the form' } })
    fireEvent.blur(box)
    expect((rawState().wars[0]!.recs[P]![D]!.find(x => x.id === rec.id) as any).remarks).toBe('Waiting on the form')
  })

  it('his own approved leave in the list: its Remarks to change, and no Approve or Refuse', () => {
    const { ll } = twoDay()
    setRole('member'); setViewer(P)
    render(<Matrix />)
    fireEvent.click(cell())
    const line = screen.getByTestId(`dl-a-${ll.iid}`)
    expect(within(line).queryByTestId(`dl-approve-${ll.iid}`)).toBeNull()
    expect(within(line).queryByTestId(`dl-refuse-${ll.iid}`)).toBeNull()
    const box = within(line).getByRole('textbox') as HTMLTextAreaElement
    fireEvent.change(box, { target: { value: 'Mine' } })
    fireEvent.blur(box)
    expect(INPUTS.find((x: any) => x.iid === ll.iid).remarks).toBe('Mine')
  })
})

/* ROUND 3's FULL CHECK (24 Oct 26 — the scenario designer's S15): words typed and the box NOT left, then an action pressed.
   An iPhone keeps the box focused when a button is tapped (a button takes no focus there), so no blur saves the words
   first — the tests press without one, as fireEvent does. Whatever the action, the words typed are never lost: they ride
   with the bid, onto the leave it becomes, or back onto the bid a leave becomes again. */
describe('round 3 — words typed, then an action, the box never left', () => {
  const reqAt = (d = D) => rawState().wars[0]!.recs[P]![d]!.find(x => x.kind === 'request') as any
  const leaveOf = () => INPUTS.find((x: any) => x.lw && ((x.people || []).some((p: any) => p.p === P) || x.person === P))
  const typeIn = (testid: string, text: string) => fireEvent.change(screen.getByTestId(testid), { target: { value: text } })
  const switchOff = () => { const t = within(sheet()).queryByTestId('bid-approve-tick'); if (t?.getAttribute('aria-checked') === 'true') fireEvent.click(t) }

  it('Approve: the words ride onto the approved leave', () => {
    setCell(P, D, 'LL')
    render(<Matrix />); fireEvent.click(cell())
    typeIn('bid-remarks', 'typed then approved')
    fireEvent.click(within(sheet()).getByTestId('decide-approve'))
    expect(leaveOf()?.remarks).toBe('typed then approved')
  })

  it('Refuse: the words stay on the refused bid', () => {
    setCell(P, D, 'LL')
    render(<Matrix />); fireEvent.click(cell())
    typeIn('bid-remarks', 'typed then refused')
    fireEvent.click(within(sheet()).getByTestId('decide-refuse'))
    expect(reqAt()).toMatchObject({ state: 'refused', remarks: 'typed then refused' })
  })

  it('another leave tapped (the bid re-typed): the words stay on the bid', () => {
    setCell(P, D, 'LL')
    render(<Matrix />); fireEvent.click(cell())
    switchOff()
    typeIn('bid-remarks', 'typed then re-typed')
    fireEvent.click(within(sheet()).getByTestId('bid-OL'))
    expect(reqAt()).toMatchObject({ code: 'OL', remarks: 'typed then re-typed' })
  })

  it('Move: the words are saved before the bid is picked up', () => {
    setCell(P, D, 'LL')
    render(<Matrix />); fireEvent.click(cell())
    typeIn('bid-remarks', 'typed then moved')
    fireEvent.click(within(sheet()).getByTestId('decide-shift'))
    expect(reqAt().remarks).toBe('typed then moved')
  })

  it('the lit Approve on an approved leave: the words typed go back with it onto the bid', () => {
    INPUTS.length = 0
    fileAbsence(P, 'LL', D, D, { lw: true, remarks: 'Bali' })
    render(<Matrix />); fireEvent.click(cell())
    typeIn('bid-remarks', 'Phuket instead')
    fireEvent.click(within(sheet()).getByTestId('decide-approve'))
    expect(reqAt()).toMatchObject({ state: 'pending', remarks: 'Phuket instead' })
  })

  it('the day\'s list: words typed on the approved leave, then its lit Approve — back on the bid with them', () => {
    INPUTS.length = 0
    const ll = fileAbsence(P, '*LL', D, D, { lw: true, remarks: 'Home' })
    fileAbsence(P, 'ATTB*', D, D, { remarks: 'Clinic review' })
    render(<Matrix />); fireEvent.click(cell())
    typeIn(`dl-${ll.iid}-remarks`, 'Away instead')
    fireEvent.click(screen.getByTestId(`dl-approve-${ll.iid}`))
    expect(reqAt()).toMatchObject({ state: 'pending', remarks: 'Away instead' })
  })

  it('the day\'s list: words typed on a pending bid, then its Approve — on the approved leave', () => {
    setCell(P, D, '*LL')
    setCell(P, D, 'OL*')
    render(<Matrix />); fireEvent.click(cell())
    const am = rawState().wars[0]!.recs[P]![D]!.filter(x => x.kind === 'request')[0]!
    typeIn(`dl-${am.id}-remarks`, 'morning words')
    fireEvent.click(screen.getByTestId(`dl-approve-${am.id}`))
    expect(leaveOf()?.remarks).toBe('morning words')
  })
})

/* ROUND 3's FULL CHECK (24 Oct 26) — three faults its walk found, each pinned here red first */
describe('round 3 — the walk’s finds', () => {
  it('the day’s list reads a waiting run’s "till" from the run’s last day, not the day opened (X6)', () => {
    setCellRange(P, '2026-02-10', '2026-02-12', 'LL')
    expect(setDayAward(P, '2026-02-11', 0.5, { note: 'half a day', givenBy: 'OC' })).toBeNull()
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    const req = rawState().wars[0]!.recs[P]!['2026-02-11']!.find(x => x.kind === 'request')!
    expect(screen.getByTestId(`dl-${req.id}-tilldate`).textContent).toMatch(/12 Feb/)
  })

  it('the day’s list keeps each entry in its place after an action — a quick second tap never lands on the other entry (X8)', () => {
    INPUTS.length = 0
    const am = fileAbsence(P, '*LL', D, D, { lw: true })
    fileAbsence(P, 'PL*', D, D, { lw: true })
    render(<Matrix />)
    fireEvent.click(cell())
    const order = () => [...screen.getByTestId('daylist').querySelectorAll(':scope > li .dl-main')].map(e => e.textContent ?? '')
    expect(order()[0]).toMatch(/^AM/)
    fireEvent.click(screen.getByTestId(`dl-approve-${am.iid}`))
    expect(order()[0]).toMatch(/^AM · pending/)
    expect(order()[1]).toMatch(/^PM · approved/)
  })

  it('a tap outside the open ⋯ menu only closes it — it never presses what it lands on (X9)', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('bid-more'))
    expect(screen.getByTestId('bid-more-menu')).toBeTruthy()
    const ll = within(sheet()).getByTestId('bid-LL')
    fireEvent.pointerDown(ll)
    fireEvent.click(ll)
    expect(screen.queryByTestId('bid-more-menu')).toBeNull()
    expect(screen.queryByTestId('bid-picker'), 'nothing placed: the window still open').toBeTruthy()
    expect(cell().textContent).toBe('')
    /* the next tap is a tap again: LL places (approved, the switch on — the window closes) */
    fireEvent.pointerDown(ll)
    fireEvent.click(ll)
    expect(screen.queryByTestId('bid-picker')).toBeNull()
    expect(cell().textContent).toContain('LL')
  })
})

/* ROUND 3's FULL CHECK — a door the removed "Just this day" took with it: it closed the calendar. "Pick a range" now opens
   it and, tapped again, closes it (the range picked kept), so the calendar is never left open with only ✕ to shut it */
describe('round 3 — the calendar opened by "Pick a range" closes by it too', () => {
  it('a second tap on "Pick a range" closes the calendar', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('span-range'))
    expect(within(sheet()).queryByTestId('span-picker')).toBeTruthy()
    expect(within(sheet()).getByTestId('span-range').getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(within(sheet()).getByTestId('span-range'))
    expect(within(sheet()).queryByTestId('span-picker')).toBeNull()
    expect(within(sheet()).getByTestId('span-range').getAttribute('aria-expanded')).toBe('false')
  })
})

/* ROUND 3's FULL CHECK — the scenario designer's S1, seen by the re-walk (X1) at both sizes: a member's own REFUSED bid opened
   with its leave lit, as if the day held his leave. The window lit the day's leave from its code, excluding a refused bid only
   by the admin's decide state — which a member's window is never given. */
describe('round 3 — a member’s own refused bid lights no leave', () => {
  afterEach(() => setMemberTodayForTests(null))
  it('his window on it: no leave lit, Whole day lit — as the admin’s window on it', () => {
    setMemberTodayForTests('2026-01-01')
    setCell(P, D, 'LL')
    setBidStates([{ personId: P, date: D }], 'refused')
    setRole('member'); setViewer(P)
    render(<Matrix />)
    fireEvent.click(cell())
    const s = sheet()
    expect(s.querySelector('.tchip.lv.lit'), 'no leave lit on a refused bid').toBeNull()
    expect(within(s).getByTestId('portion-full').getAttribute('aria-pressed')).toBe('true')
  })
})

/* ROUND 3's FULL CHECK — the fresh code read's finds (docs/handpass/parts/lw-r3/code-read.md), each red first */
describe('round 3 — the fresh read’s finds', () => {
  const offSwitch = () => { const t = within(sheet()).queryByTestId('bid-approve-tick'); if (t?.getAttribute('aria-checked') === 'true') fireEvent.click(t) }
  it('R1: the free half beside a leave filed on the Inputs page holds the NEW bid’s words, never the filed leave’s', () => {
    INPUTS.length = 0
    const row = fileAbsence(P, '*LL', D, D, { remarks: 'Clinic' })
    render(<Matrix />)
    fireEvent.click(cell())
    const box = within(sheet()).getByTestId('bid-remarks') as HTMLTextAreaElement
    expect(box.value, 'the box is the new bid’s, empty').toBe('')
    offSwitch()
    fireEvent.change(box, { target: { value: 'Afternoon trip' } })
    fireEvent.click(within(sheet()).getByTestId('bid-OL'))
    expect(INPUTS.find((x: any) => x.iid === row.iid).remarks).toBe('Clinic')
    expect(rawState().wars[0]!.recs[P]![D]!.find(x => x.kind === 'request')).toMatchObject({ remarks: 'Afternoon trip' })
  })
  it('R3: the list keeps its order when a leave beside a half-day award is refused — a quick second tap never lands on the award', () => {
    INPUTS.length = 0
    const ll = fileAbsence(P, 'LL', D, D, { lw: true })
    expect(setDayAward(P, D, 0.5, { note: 'Walk', givenBy: 'OC', half: 'am' })).toBeNull()
    render(<Matrix />)
    fireEvent.click(cell())
    const first = () => screen.getByTestId('daylist').querySelector(':scope > li .dl-main')!.textContent ?? ''
    expect(first()).toMatch(/approved/i)
    fireEvent.click(screen.getByTestId(`dl-refuse-${ll.iid}`))
    expect(first()).toMatch(/^Refused/)
  })
  it('R7: words typed on a waiting bid survive the window closing through the ⋯ — Grant OIL given', () => {
    setCell(P, D, 'LL')
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.change(within(sheet()).getByTestId('bid-remarks'), { target: { value: 'typed then an award' } })
    fireEvent.click(within(sheet()).getByTestId('bid-more'))
    fireEvent.click(within(sheet()).getByTestId('bid-oil'))
    fireEvent.click(within(sheet()).getByTestId('oil-give'))
    expect(screen.queryByTestId('bid-picker'), 'the award given closes the window').toBeNull()
    expect(rawState().wars[0]!.recs[P]![D]!.find(x => x.kind === 'request')).toMatchObject({ remarks: 'typed then an award' })
  })
  const pdf = (name: string) => new File([name], name, { type: 'application/pdf' })
  const tue = '2026-02-10'
  const run = ['2026-02-09', tue, D]
  const requests = (day: string) => rawState().wars[0]!.recs[P]![day]!.filter(x => x.kind === 'request')
  function refused(days = [tue]) {
    const file = pdf('wedding.pdf')
    const first = docAdd(file).id
    expect(docGet(first).blob).toBe(file)
    expect(setCellRange(P, days[0]!, days.at(-1)!, 'LL', { remarks: 'Wedding', docIds: [first] }).written).toBe(days.length)
    expect(setBidStates(days.map(date => ({ personId: P, date })), 'refused').decided).toBe(days.length)
    lwHistInit()
    const original = structuredClone(days.map(requests))
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-${tue}`))
    offSwitch()
    if (days.length > 1) fireEvent.click(within(sheet()).getByTestId('scope-day'))
    return { first, original }
  }
  const press = (id: string) => fireEvent.click(within(sheet()).getByTestId(id))
  function typeRemark(value: string) {
    const box = within(sheet()).getByTestId('bid-remarks')
    act(() => box.focus())
    fireEvent.change(box, { target: { value } })
    expect(document.activeElement).toBe(box)
    return box
  }
  function dentist() {
    const box = typeRemark('Dentist')
    act(() => sheet().querySelector<HTMLButtonElement>('.docbtn')!.focus())
    expect(document.activeElement).not.toBe(box)
    const file = pdf('dentist.pdf')
    fireEvent.change(sheet().querySelector('input[type=file]')!, { target: { files: [file] } })
    expect(within(sheet()).getByText(file.name)).toBeTruthy()
    return file
  }
  it('R2: tapping OL starts clean', () => {
    refused()
    press('bid-OL')
    expect(requests(tue)).toMatchObject([{ code: 'OL', state: 'pending' }])
    expect(requests(tue)[0]!.remarks).toBeFalsy()
    expect(requests(tue)[0]!.docIds ?? []).toEqual([])
  })
  it.each([false, true])('R2: Undo restores the original refusal and file (three days = %s)', three => {
    const days = three ? run : [tue]
    const { original } = refused(days)
    if (three) dentist()
    press('bid-OL')
    expect(requests(tue)[0]!.code).toBe('OL')
    act(() => lwUndo())
    expect(days.map(requests)).toEqual(original)
  })
  it('R2: a leave tap while still typing takes the typed remark only', () => {
    refused()
    typeRemark('Wedding, again')
    press('bid-OL')
    expect(requests(tue)).toMatchObject([{ code: 'OL', state: 'pending', remarks: 'Wedding, again' }])
    expect(requests(tue)[0]!.docIds ?? []).toEqual([])
  })
  /* (his D4115, 15 Dec 26 — round 15, step 5: the box is the NEW bid's; the refused bid's own remark is no longer changed
     from this window. Until then a Delete saved the typed words onto the refusal before removing it.) */
  it('R2, D4115: Enter does not write to a refusal, and Delete removes it as it stood', () => {
    const { original } = refused()
    fireEvent.keyDown(typeRemark('Dentist'), { key: 'Enter' })
    expect.soft([requests(tue)]).toEqual(original)
    press('bid-clear')
    act(() => lwUndo())
    expect([requests(tue)]).toEqual(original)
  })
  it('R2: closing after typing for a free afternoon never edits a refused morning', async () => {
    expect(setCell(P, tue, '*LL', { remarks: 'Wedding' })).toBe(true)
    expect(setBidStates([{ personId: P, date: tue }], 'refused').decided).toBe(1)
    const before = structuredClone(requests(tue))
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-${tue}`))
    press('portion-pm')
    typeRemark('Afternoon only')
    press('bid-cancel')
    await act(async () => { discardStanding()!.answer(true); await Promise.resolve() })
    expect(screen.queryByTestId('bid-picker')).toBeNull()
    expect(requests(tue)).toEqual(before)
  })
  it('R2: blur and a file leave the run alone, only Tuesday takes the new words and file', () => {
    const { original } = refused(run)
    const second = dentist()
    expect.soft(run.map(requests)).toEqual(original)
    press('bid-OL')
    expect(requests(tue)).toMatchObject([{ code: 'OL', state: 'pending', remarks: 'Dentist' }])
    const ids = requests(tue)[0]!.docIds!
    expect(ids).toHaveLength(1)
    expect(docGet(ids[0]).blob).toBe(second)
    expect([requests(run[0]!), requests(D)]).toEqual([original[0], original[2]])
  })
  /* (D4115: what he types or attaches is the new bid's — closed without a leave tapped it is asked about and dropped, as on
     any empty day; the refusal keeps its own remark and file. Until then the close saved both onto the refusal.) */
  it('R2 guard, D4115: closing without a leave tapped leaves the refusal as it stood', async () => {
    const { original } = refused(run)
    dentist()
    press('bid-cancel')
    expect(discardStanding(), 'a file picked for the new bid is asked about before it goes').toBeTruthy()
    await act(async () => { discardStanding()!.answer(true); await Promise.resolve() })
    expect(screen.queryByTestId('bid-picker')).toBeNull()
    expect(run.map(requests)).toEqual(original)
  })
  it.each([true, false])('R2: permanent storage follows the leave tap (file removed = %s)', async remove => {
    const saved: DocRec[] = []
    await docBoot({ load: async () => [], put: async r => { saved.push(r) } })
    try {
      refused()
      const file = dentist()
      fireEvent.click(within(sheet()).getByText(file.name))
      const preview = DOCVIEW.docId
      expect(docGet(preview).blob).toBe(file)
      setDocView(null)
      expect.soft(saved.map(r => r.name)).toEqual(['wedding.pdf'])
      if (remove) fireEvent.click(within(sheet()).getByText('dentist.pdf').parentElement!.querySelector('.docdel')!)
      press('bid-OL')
      expect(saved.map(r => r.name)).toEqual(remove ? ['wedding.pdf'] : ['wedding.pdf', 'dentist.pdf'])
      expect(requests(tue)[0]!.docIds ?? []).toEqual(saved.slice(1).map(r => r.id))
      expect(docGet(preview)?.blob).toBe(remove ? undefined : file)
    } finally { setDocView(null); await docBoot(null) }
  })
  describe('C1 — held remarks and files in the bid window', () => {
    const saved: DocRec[] = []
    beforeEach(async () => {
      INPUTS.length = 0
      saved.length = 0
      await docBoot({ load: async () => [], put: async r => { saved.push(r) } })
    })
    afterEach(async () => { await docBoot(null) })

    const target = [{ personId: P, date: tue }]
    function open(code = 'LL', pending = false) {
      expect(setCell(P, tue, code, { remarks: 'Wedding' })).toBe(true)
      lwHistInit()
      if (!pending) expect(setBidStates(target, 'refused').decided).toBe(1)
      render(<Matrix />)
      fireEvent.click(screen.getByTestId(`cell-${P}-${tue}`))
      offSwitch()
    }
    function range() {
      press('span-range')
      press('span-day-' + D)
    }
    function pick(name = 'dentist.pdf') {
      const file = pdf(name)
      fireEvent.change(sheet().querySelector('input[type=file]')!, { target: { files: [file] } })
      expect(within(sheet()).getByText(name)).toBeTruthy()
      return file
    }
    function stored(ids: readonly string[] | undefined, file: File) {
      expect(ids).toHaveLength(1)
      const id = ids?.[0]
      expect.soft(docGet(id)?.blob).toBe(file)
      expect(saved.map(r => [r.id, r.name])).toEqual([[id, file.name]])
      expect(saved[0]!.blob).toBe(file)
    }
    function clean(day: string, code: string) {
      const r = requests(day).find(b => b.code === code)
      expect(r?.state).toBe('pending')
      expect(r!.remarks).toBeFalsy()
      expect(r!.docIds ?? []).toEqual([])
    }

    it.each(['CSE', 'OD', 'OTH', 'ATCH', 'CSE range'])('F1 — %s keeps the draft file on the filed input', kind => {
      const span = kind === 'CSE range'
      open(span ? 'LL' : '*LL')
      if (span) range()
      else press('portion-pm')
      const file = pick()
      if (kind === 'OTH' || kind === 'ATCH') press('bid-more')
      press('bid-file-' + (span ? 'CSE' : kind))
      expect(screen.queryByTestId('bid-picker')).toBeNull()
      expect(INPUTS).toHaveLength(1)
      if (span) expect(INPUTS[0]).toMatchObject({ date: 'Feb 10', endDate: 'Feb 11' })
      stored(rowDocIds(INPUTS[0]), file)
    })

    it.each(['✕', 'Undo refusal then ✕', 'Enter', 'OL'])('F2 / F2-M — pending again, then %s keeps the file', action => {
      open()
      const file = dentist()
      expect(saved).toHaveLength(0)
      act(() => {
        if (action.startsWith('Undo')) lwUndo()
        else expect(setBidStates(target, 'pending').decided).toBe(1)
      })
      expect(requests(tue)[0]!.state).toBe('pending')
      if (action === 'Enter') {
        const box = within(sheet()).getByTestId('bid-remarks')
        act(() => box.focus())
        fireEvent.keyDown(box, { key: 'Enter' })
      } else press(action === 'OL' ? 'bid-OL' : 'bid-cancel')
      expect(requests(tue)).toMatchObject([{ code: action === 'OL' ? 'OL' : 'LL', remarks: 'Dentist' }])
      stored(requests(tue)[0]!.docIds, file)
    })

    /* (D4115: the box is the new bid's whatever Duration is lit — the words or the file given before PM is picked go with
       the OL placed on the free afternoon, and the refused morning keeps its own. Until then they were saved onto it.) */
    it.each(['words', 'file'])('F3, D4115 — the %s given go with the OL on the free PM; the refused AM keeps its own', what => {
      open('*LL')
      const file = what === 'file' ? pick() : null
      if (!file) {
        const box = typeRemark('Dentist')
        act(() => box.blur())
      }
      press('portion-pm')
      press('bid-OL')
      const afternoon = requests(tue).find(r => r.code === 'OL*')
      expect(afternoon).toMatchObject({ state: 'pending' })
      if (file) { expect(afternoon!.remarks).toBeFalsy(); stored(afternoon!.docIds, file) }
      else { expect(afternoon!.remarks).toBe('Dentist'); expect(afternoon!.docIds ?? []).toEqual([]) }
      const morning = requests(tue).find(r => r.code === '*LL')
      expect(morning).toMatchObject({ state: 'refused', remarks: 'Wedding' })
      expect(morning!.docIds ?? []).toEqual([])
    })

    it('F4 — a range draft stores on pick as usual, Delete keeps no further file', () => {
      open()
      range()
      const file = pick()
      expect.soft(saved.map(r => r.name)).toEqual([file.name])
      press('bid-clear')
      expect(screen.queryByTestId('bid-picker')).toBeNull()
      expect(rawState().wars[0]!.recs[P]?.[tue] ?? []).toEqual([])
      expect(saved.map(r => r.name)).toEqual([file.name])
    })

    it('an edit made for the old record never reaches its replacement', () => {
      open()
      const old = requests(tue)[0]!.id
      dentist()
      act(() => { expect(setCell(P, tue, 'OL', { remarks: 'Trip' })).toBe(true) })
      expect(requests(tue)[0]!.id).not.toBe(old)
      press('bid-cancel')
      expect(requests(tue)).toMatchObject([{ code: 'OL', remarks: 'Trip' }])
      expect(requests(tue)[0]!.docIds ?? []).toEqual([])
      expect(saved).toHaveLength(0)
    })

    /* (D4115: a new bid's words and file are asked about at sign-out, as on any day — "Discard what you typed?" — and the
       refusal is never written. Until then sign-out saved them onto it.) */
    it('F5, D4115 — sign-out asks about the new bid’s remark and file, and leaves the refusal as it stood', async () => {
      open()
      const before = structuredClone(requests(tue))
      dentist()
      typeRemark('Dentist tomorrow')
      let reloaded = false
      const restore = setReloadSeam(() => {
        reloaded = true
        expect(requests(tue)).toEqual(before)
      })
      try {
        await act(async () => {
          const out = logOut()
          await Promise.resolve()
          expect(discardStanding()).toBeTruthy()
          discardStanding()!.answer(true)
          expect(await out).toBe(true)
        })
        expect(reloaded).toBe(true)
        expect(screen.queryByTestId('bid-picker')).toBeNull()
        expect(saved).toHaveLength(0)
      } finally { setReloadSeam(restore); freshPageSeam() }
    })

    /* (D4115: one box, the new bid's — what he typed and attached before widening to a range goes with the range's bids,
       as on an empty day. Until then the range had a box of its own and the first words were the refusal's.) */
    it('guard, D4115 — words and a file given, then a range picked: both go with the range’s bids', () => {
      open()
      const file = dentist()
      range()
      expect((within(sheet()).getByTestId('bid-remarks') as HTMLTextAreaElement).value).toBe('Dentist')
      press('bid-OL')
      for (const day of [tue, D]) expect(requests(day)).toMatchObject([{ code: 'OL', state: 'pending', remarks: 'Dentist' }])
      stored(requests(tue)[0]!.docIds, file)
      expect(requests(D)[0]!.docIds).toEqual(requests(tue)[0]!.docIds)
    })
    /* (D4115: the words and the file are the new bids' — a range that misses the opened day carries them, and the refusal
       left behind keeps its own. Until then they were saved onto it.) */
    it('F3, D4115 — a range missing the opened day takes the words and the file; the refusal left behind keeps its own', () => {
      open()
      const before = structuredClone(requests(tue))
      const file = dentist()
      range()
      press('span-day-' + D)
      press('span-day-2026-02-12')
      press('bid-OL')
      for (const day of [D, '2026-02-12']) expect(requests(day)).toMatchObject([{ code: 'OL', state: 'pending', remarks: 'Dentist' }])
      stored(requests(D)[0]!.docIds, file)
      expect(requests(tue)).toEqual(before)
    })
    it('guard — pending at open, refused before OL, Undo restores only the earlier words and file', () => {
      open('LL', true)
      typeRemark('Earlier')
      const first = pick('before.pdf')
      act(() => { expect(setBidStates(target, 'refused').decided).toBe(1) })
      const second = dentist()
      press('bid-OL')
      expect(requests(tue)).toMatchObject([{ code: 'OL', remarks: 'Dentist', docIds: [saved[1]!.id] }])
      act(() => lwUndo())
      expect(requests(tue)).toMatchObject([{ code: 'LL', state: 'refused', remarks: 'Earlier', docIds: [saved[0]!.id] }])
      expect(saved).toHaveLength(2)
      expect(saved[0]!.blob).toBe(first)
      expect(saved[1]!.blob).toBe(second)
    })
    /* (D4115: what stands in the box is a new bid's — an action on the refused bid itself acts on it as it stood, its own
       remark kept, and nothing typed for a new bid is written onto it. Until then each of these saved the box onto it.) */
    it.each(['Approve', 'lit Refuse', 'Move', 'Grant OIL'])('guard, D4115 — %s acts on the refused bid as it stood: the new bid’s words never reach it', action => {
      open()
      dentist()
      if (action === 'Approve') {
        press('decide-approve')
        expect(INPUTS).toMatchObject([{ remarks: 'Wedding' }])
        expect(rowDocIds(INPUTS[0])).toEqual([])
        expect(saved).toHaveLength(0)
        return
      }
      if (action === 'lit Refuse') press('decide-refuse')
      if (action === 'Move') press('decide-shift')
      if (action === 'Grant OIL') {
        press('bid-oil')
        press('oil-give')
        expect(awardsOnDay(P, tue)).toHaveLength(1)
      }
      expect(requests(tue)).toMatchObject([{ state: action === 'lit Refuse' ? 'pending' : 'refused', remarks: 'Wedding' }])
      expect(requests(tue)[0]!.docIds ?? []).toEqual([])
      expect(saved).toHaveLength(0)
    })
    it('guard — pick, remove, ✕ stores nothing', () => {
      open()
      const file = pick()
      fireEvent.click(within(sheet()).getByText(file.name).parentElement!.querySelector('.docdel')!)
      press('bid-cancel')
      expect(saved).toHaveLength(0)
      expect(requests(tue)[0]!.docIds ?? []).toEqual([])
    })
    it('guard — ✕ asks before discarding a free-half draft and leaves the refusal alone', async () => {
      open('*LL')
      const before = structuredClone(requests(tue))
      press('portion-pm')
      pick()
      press('bid-cancel')
      expect(discardStanding()).toBeTruthy()
      await act(async () => { discardStanding()!.answer(true); await Promise.resolve() })
      expect(screen.queryByTestId('bid-picker')).toBeNull()
      expect(requests(tue)).toEqual(before)
    })
  })

  it('R6: the calendar closed over a one-day pick on another day goes back to the day tapped', () => {
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('span-range'))
    fireEvent.click(within(sheet()).getByTestId('span-day-2026-02-09'))
    fireEvent.click(within(sheet()).getByTestId('span-range'))
    expect(within(sheet()).getByTestId('span-range').textContent).toBe('Pick a range')
    expect(within(sheet()).getByTestId('span-range').getAttribute('aria-pressed')).toBe('false')
  })
  it('R9: a long press outside the open ⋯ menu still only closes it; a press that became a scroll eats no later tap', async () => {
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('bid-more'))
    const ll = within(sheet()).getByTestId('bid-LL')
    fireEvent.pointerDown(ll)
    await new Promise(r => setTimeout(r, 900))   // held longer than a moment
    fireEvent.click(ll)
    expect(screen.queryByTestId('bid-picker'), 'a long press placed nothing').toBeTruthy()
    /* the menu again; this press becomes a scroll (cancelled) — the next tap is a tap */
    fireEvent.click(within(sheet()).getByTestId('bid-more'))
    fireEvent.pointerDown(ll)
    fireEvent(ll, new Event('pointercancel', { bubbles: true }))
    fireEvent.pointerDown(ll)
    fireEvent.click(ll)
    expect(screen.queryByTestId('bid-picker'), 'the tap after a cancelled press places').toBeNull()
  })
  it('R8: the window’s "till" ends where the store’s own run of the bid ends — a day without its document is not in it', () => {
    setCellRange(P, '2026-02-10', '2026-02-11', 'LL', { docIds: ['d-walk'] })
    setCell(P, '2026-02-12', 'LL')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-10`))
    expect(within(sheet()).getByTestId('bid-tilldate').textContent).toMatch(/11 Feb/)
  })
  /* …since his D1361 (25 Oct 26) the second tap on that lit Refuse sends the bid back to waiting, as a lit Approve does */
  it('N3: a refused bid in the list keeps Refuse in its place, pressed — a second tap sends it back to waiting (D1330, D1361)', () => {
    INPUTS.length = 0
    const ll = fileAbsence(P, 'LL', D, D, { lw: true })
    expect(setDayAward(P, D, 0.5, { note: 'Walk', givenBy: 'OC', half: 'am' })).toBeNull()
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(screen.getByTestId(`dl-refuse-${ll.iid}`))
    const req = rawState().wars[0]!.recs[P]![D]!.find((x: any) => x.kind === 'request')!
    const btn = screen.getByTestId(`dl-refuse-${req.id}`)
    expect(btn.getAttribute('aria-pressed')).toBe('true')
    const row = btn.parentElement!
    expect([...row.children].indexOf(btn), 'Refuse in its place, second').toBe(1)
    fireEvent.click(btn)
    expect(rawState().wars[0]!.recs[P]![D]!.find((x: any) => x.kind === 'request')).toMatchObject({ state: 'pending' })
    expect(screen.getAllByTestId(/^dl-[a-z]-/).length, 'both entries still there').toBe(2)
  })
  it('N1: the calendar closed over another day’s armed Delete leaves nothing armed — this day’s Delete asks for its own award', () => {
    expect(setDayAward(P, '2026-02-09', 1, { note: 'Recall' })).toBeNull()
    expect(setDayAward(P, D, 0.5, { note: 'Walk', half: 'am' })).toBeNull()
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(within(sheet()).getByTestId('span-range'))
    fireEvent.click(within(sheet()).getByTestId('span-day-2026-02-09'))
    fireEvent.click(within(sheet()).getByTestId('bid-clear'))           // armed for 9 Feb's award
    expect(within(sheet()).getByTestId('span-note').textContent).toMatch(/OIL award \(1 day\)/)
    fireEvent.click(within(sheet()).getByTestId('span-range'))           // closed: the window is 11 Feb's again
    expect(within(sheet()).queryByTestId('span-note'), 'no note left from the other day').toBeNull()
    fireEvent.click(within(sheet()).getByTestId('bid-clear'))
    expect(within(sheet()).getByTestId('span-note').textContent, 'it asks for this day’s award').toMatch(/OIL award \(½ day|0\.5 day|half a day/)
    expect(awardsOnDay(P, D)).toHaveLength(1)
    fireEvent.click(within(sheet()).getByTestId('bid-clear'))
    expect(awardsOnDay(P, D), 'this day’s award gone').toHaveLength(0)
    expect(awardsOnDay(P, '2026-02-09'), 'the other day’s kept').toHaveLength(1)
  })
  it('N2: words typed, then an award given through the ⋯ — one Undo takes the award and leaves the words on the bid', () => {
    setCell(P, D, 'LL')
    lwHistInit()
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.change(within(sheet()).getByTestId('bid-remarks'), { target: { value: 'typed then an award' } })
    fireEvent.click(within(sheet()).getByTestId('bid-more'))
    fireEvent.click(within(sheet()).getByTestId('bid-oil'))
    fireEvent.click(within(sheet()).getByTestId('oil-give'))
    expect(awardsOnDay(P, D)).toHaveLength(1)
    act(() => lwUndo())
    expect(awardsOnDay(P, D), 'the award taken back first').toHaveLength(0)
    expect(rawState().wars[0]!.recs[P]![D]!.find(x => x.kind === 'request')).toMatchObject({ remarks: 'typed then an award' })
  })
})

/* HIS ANSWERS OF 28 OCT 26 to questions 26 and 27 of the M4 page: the switch reads "Auto-approve" (D1463), and the title's
   date or dates in every window opened on a leave's day or dates wear the brighter look (D1462 — `.dt.when`, its colour
   pinned in the browser by e2e/leavewar.spec.ts). Written before the change, red first. */
describe('his answers 26 and 27 (D1462, D1463)', () => {
  it('the switch reads "Auto-approve" in the one-day window and the drag window', () => {
    const r = render(<Matrix />)
    fireEvent.click(cell())
    expect(within(sheet()).getByTestId('bid-approve-tick').textContent).toBe('Auto-approve')
    expect(sheet().textContent).not.toContain('Approve what I enter')
    r.unmount()
    render(<SelectSheet sel={{ people: [P], from: D, to: D, cells: [{ personId: P, date: D }] } as any} people={id => id}
      role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} />)
    expect(screen.getByTestId('sel-approve-tick').textContent).toBe('Auto-approve')
  })

  it('the title\'s day wears the brighter look in the one-day window, the drag window and the day\'s list', () => {
    const r = render(<Matrix />)
    fireEvent.click(cell())
    expect(sheet().querySelector('.bidsheet-hd .dt')!.classList.contains('when')).toBe(true)
    fireEvent.click(within(sheet()).getByTestId('bid-cancel'))
    r.unmount()
    const s = render(<SelectSheet sel={{ people: [P], from: D, to: D, cells: [{ personId: P, date: D }] } as any} people={id => id}
      role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} />)
    expect(screen.getByTestId('sel-span').classList.contains('when')).toBe(true)
    s.unmount()
    /* a day with two entries opens the day's list */
    expect(setCell(P, D, '*LL')).toBe(true)
    expect(setCell(P, D, 'OL*')).toBe(true)
    render(<Matrix />)
    fireEvent.click(cell())
    const dl = screen.queryByTestId('daylist-sheet')
    if (dl) expect(dl.querySelector('.bidsheet-hd .dt')!.classList.contains('when')).toBe(true)
    else expect(sheet().querySelector('.bidsheet-hd .dt')!.classList.contains('when')).toBe(true)
  })
})
