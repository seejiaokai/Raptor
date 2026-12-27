// The multi-record box and its tap list ([ARCH-STACK] step 4 — owner comp
// docs/img/step4-multi-record-box.png, design §25 OA10-001, answer C).
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { INPUTS } from '../../engine/inputs'
import { awardsOnDay, closeDates, getState, ingestDutyCredit, initStore, lwEditLists, rawState, setCell, setDayAward, setPostOut, setRole, setViewer } from '../state/store'
import { memoryBackend } from '../state/storage'
import { fileAbsence } from '../testkit'
import { syncAbsences } from '../sync'
import { Matrix } from './Matrix'
import { DayListSheet } from './DayList'

beforeEach(() => { initStore(memoryBackend()) })

const P = 'dusk'
const D = '2026-02-11'
const cell = () => screen.getByTestId(`cell-${P}-${D}`)

describe('the corner mark', () => {
  /* WAS "morning LL + afternoon OIL: the box reads <LL, with a grey +1". Look F (D1146, D1160, D1145): a day's two
     entries BOTH show — the morning's box in the top half, the afternoon's in the bottom, each its bare code (no arrow)
     — so the "+1" corner has nothing more to say and is dropped. */
  it('morning LL + afternoon OIL: two boxes, LL on top and OIL below, and no +1', () => {
    fileAbsence(P, '*LL', D, D, { lw: true })
    fileAbsence(P, 'OIL*', D, D, { lw: true })
    render(<Matrix />)
    const boxes = [...cell().querySelectorAll('.c')]
    expect(boxes.map(b => b.textContent)).toEqual(['LL', 'OIL'])
    expect(boxes[0]!.className).toBe('c k-ll s-a top')
    expect(boxes[1]!.className).toBe('c k-oilt s-a bot wide')   // an OIL taken, its own colour (D1291, D1323)
    expect(cell().className).toContain('hasc')
    expect(screen.queryByTestId(`mark-${P}-${D}`)).toBeNull()
  })

  /* …and three or more keep ONE box and the grey "+n" corner, which opens the day's list (D1146) */
  it('three entries keep one box and a grey +2', () => {
    fileAbsence(P, 'CSE', D)
    fileAbsence(P, 'OD', D)
    fileAbsence(P, 'LL', D)
    render(<Matrix />)
    expect(cell().querySelectorAll('.c')).toHaveLength(1)
    const mk = screen.getByTestId(`mark-${P}-${D}`)
    expect(mk.textContent).toBe('+2')
    expect(mk.className).toContain('more')
  })

  it('a day with one record has no mark', () => {
    fileAbsence(P, 'LL', D)
    render(<Matrix />)
    expect(screen.queryByTestId(`mark-${P}-${D}`)).toBeNull()
  })

  it('two leaves on the same time read amber !', () => {
    fileAbsence(P, 'LL', D)
    fileAbsence(P, 'OL', D)          // planted raw — the door would refuse it
    render(<Matrix />)
    const mk = screen.getByTestId(`mark-${P}-${D}`)
    expect(mk.textContent).toBe('!')
    expect(mk.className).toContain('warn')
  })
})

describe('the tap list', () => {
  it('lists every record on the day, each on its own line', () => {
    fileAbsence(P, '*LL', D, D, { lw: true })
    fileAbsence(P, 'OIL*', D, D, { lw: true })
    render(<Matrix />)
    fireEvent.click(cell())
    const list = screen.getByTestId('daylist')
    const lines = within(list).getAllByRole('listitem')
    expect(lines).toHaveLength(2)
    /* round 3 (D1327, D1328): each line led by its box, only its half and state beside it */
    expect(lines[0]!.querySelector('.dl-main')!.textContent).toBe('AM · approved')   // D1525
    expect(lines[0]!.querySelector('.dl-box .c')!.textContent).toBe('LL')
    expect(lines[1]!.querySelector('.dl-main')!.textContent).toBe('PM · approved')
    expect(lines[1]!.querySelector('.dl-box .c')!.textContent).toBe('OIL')
  })

  it('an admin can send one of two approved leaves back to a bid from its own line', () => {
    const am = fileAbsence(P, '*LL', D, D, { lw: true })
    fileAbsence(P, 'OIL*', D, D, { lw: true })
    setRole('admin')
    act(() => { closeDates('2026-01-01', '2026-12-31') })       // every date closed — the admin decides at any time (D1177)
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(screen.getByTestId(`dl-approve-${am.iid}`))   // the lit Approve's second tap (D1330 — "Back to bid" went)
    expect(INPUTS.some((r: any) => r.iid === am.iid)).toBe(false)
    const list = rawState().wars[0]!.recs[P]![D]!
    expect(list.find(r => r.kind === 'request')).toMatchObject({ code: '*LL', state: 'pending' })
  })

  /* WAS "an APPROVED leave on a PUBLISHED war offers the NOTE and nothing else" (owner, 21 Sep 26 — "if the input is
     approved and published … In order to edit it again, admin has to go back to open for bidding or bidding closed";
     Astra, 21 Sep 26: this list must obey the single-record window). The published stage went (D1177): nothing is
     frozen, the admin sends back, refuses, moves or deletes approved leave at any time — and this list still obeys the
     single-record window, which offers him the same. A MEMBER's own approved leave offers the Note and nothing else
     (D418 narrowed: "a member's approved leave offers only its remarks, any time"). */
  it('an APPROVED leave offers the admin every action at any time, and its owner the NOTE and nothing else', () => {
    const am = fileAbsence(P, '*LL', D, D, { lw: true })
    fileAbsence(P, 'OIL*', D, D, { lw: true })
    setRole('admin')
    act(() => { closeDates('2026-01-01', '2026-12-31') })     // nothing open at all
    const r = render(<Matrix />)
    fireEvent.click(cell())
    expect(screen.getByTestId(`dl-approve-${am.iid}`).className).toContain('lit')   // sends it back (D1330)
    expect(screen.getByTestId(`dl-refuse-${am.iid}`)).toBeTruthy()
    expect(screen.getByTestId(`dl-remove-${am.iid}`)).toBeTruthy()
    expect(screen.getByTestId(`dl-move-${am.iid}`)).toBeTruthy()
    expect(screen.getByTestId(`dl-${am.iid}-remarks`)).toBeTruthy()   // its Remarks at once — "Note" went (D1307)
    r.unmount()
    act(() => { setRole('member'); setViewer(P) })
    render(<Matrix />)
    fireEvent.click(cell())
    expect(screen.queryByTestId(`dl-approve-${am.iid}`)).toBeNull()
    expect(screen.queryByTestId(`dl-refuse-${am.iid}`)).toBeNull()
    expect(screen.queryByTestId(`dl-remove-${am.iid}`)).toBeNull()
    expect(screen.queryByTestId(`dl-move-${am.iid}`)).toBeNull()
    expect(screen.getByTestId(`dl-${am.iid}-remarks`)).toBeTruthy()   // his own leave's Remarks to change (D1307)
  })

  it('D850: the day list clears "could not be saved" once the same Remarks box is saved', () => {
    setRole('admin')
    const am = fileAbsence(P, '*LL', D, D, { lw: true })
    fileAbsence(P, 'OL*', D, D, { lw: true })
    render(<Matrix />)
    fireEvent.click(cell())
    const box = screen.getByTestId(`dl-${am.iid}-remarks`)
    /* Lose the leave for the first save only. Restore it before the list redraws so the same box stays open. */
    const at = INPUTS.findIndex(row => row.iid === am.iid)
    expect(at).toBeGreaterThanOrEqual(0)
    fireEvent.change(box, { target: { value: 'Wedding' } })
    act(() => {
      const [row] = INPUTS.splice(at, 1)
      fireEvent.blur(box)
      INPUTS.splice(at, 0, row!)
    })
    expect(screen.getByTestId('daylist-msg').textContent).toContain('could not be saved')
    expect(screen.getByTestId(`dl-${am.iid}-remarks`)).toBe(box)
    fireEvent.change(box, { target: { value: 'Wedding day' } })
    fireEvent.blur(box)
    expect(INPUTS.find(r => r.iid === am.iid)?.remarks).toBe('Wedding day')
    expect(screen.queryByTestId('daylist-msg')).toBeNull()
  })

  it('D850: saving leave remarks keeps the day list’s warning about the award', () => {
    setRole('admin')
    const leave = fileAbsence(P, 'LL', D, D, { lw: true })
    expect(setDayAward(P, D, 1, { note: 'Recovery', givenBy: 'CO' })).toBeNull()
    const award = awardsOnDay(P, D)[0]!
    render(<Matrix />)
    fireEvent.click(cell())
    fireEvent.click(screen.getByTestId(`dl-oil-edit-${award.id}`))
    fireEvent.change(screen.getByTestId(`oil-edit-days-${award.id}`), { target: { value: '' } })
    fireEvent.click(screen.getByTestId(`oil-edit-save-${award.id}`))
    expect(screen.getByTestId('daylist-msg').textContent).toBe('Type how many days')
    const box = screen.getByTestId(`dl-${leave.iid}-remarks`)
    fireEvent.change(box, { target: { value: 'Wedding' } })
    fireEvent.blur(box)
    expect(INPUTS.find(r => r.iid === leave.iid)?.remarks).toBe('Wedding')
    expect(screen.getByTestId('daylist-msg').textContent).toBe('Type how many days')
  })

  it('leave filed on the Inputs page says so and offers no war action', () => {
    const a = fileAbsence(P, '*LL', D)
    fileAbsence(P, 'CSE', D)
    setRole('admin')
    act(() => { closeDates('2026-01-01', '2026-12-31') })
    render(<Matrix />)
    fireEvent.click(cell())
    expect(screen.queryByTestId(`dl-approve-${a.iid}`)).toBeNull()
    expect(screen.getByTestId('daylist').textContent).toContain('change it on the Inputs page')   // its short words (D1328)
  })

  it('a replaced-bid notice: amber !, its line, and "OK, seen" clears it', () => {
    setRole('admin')
    expect(setCell(P, D, 'LL')).toBe(true)
    // what the inputs door leaves when someone else's filing replaced the bid
    const req = rawState().wars[0]!.recs[P]![D]![0]!
    act(() => {
      lwEditLists([{ personId: P, date: D, drop: [req.id], add: [{ id: 'n-test', kind: 'notice', code: 'LL', was: 'pending', byType: 'ATT C', byWho: 'an admin', seq: 7, at: '2026-02-01' } as any] }])
    })
    render(<Matrix />)
    expect(screen.getByTestId(`mark-${P}-${D}`).textContent).toBe('!')
    fireEvent.click(cell())
    expect(screen.getByTestId('daylist').textContent).toContain('bid was replaced by ATT C (an admin)')
    const seen = screen.getAllByText('OK, seen')[0]!
    fireEvent.click(seen)
    expect((rawState().wars[0]!.recs[P]?.[D] ?? []).some(r => r.kind === 'notice')).toBe(false)
  })

  /* his D1525: a replaced half-day bid names its half after its code — "LL (AM)", never "<LL" */
  it('a replaced MORNING bid’s notice reads "LL (AM) bid was replaced"', () => {
    setRole('admin')
    expect(setCell(P, D, '*LL')).toBe(true)
    const req = rawState().wars[0]!.recs[P]![D]![0]!
    act(() => {
      lwEditLists([{ personId: P, date: D, drop: [req.id], add: [{ id: 'n-am', kind: 'notice', code: '*LL', was: 'pending', byType: 'ATT C', byWho: 'an admin', seq: 8, at: '2026-02-01' } as any] }])
    })
    render(<Matrix />)
    fireEvent.click(cell())
    const t = screen.getByTestId('daylist').textContent || ''
    expect(t).toContain('LL (AM) bid was replaced by ATT C (an admin)')
    expect(t).not.toContain('<LL')
  })

  /* his D1525: his own live half-day bid, named in the clash line, reads "LL (AM)" — never "<LL (morning)" */
  it('his own clashing morning bid: "Your LL (AM) bid is still live"', () => {
    fileAbsence(P, '*OL', D)                 // planted raw: a morning leave filed on the Inputs page
    act(() => { lwEditLists([{ personId: P, date: D, drop: [], add: [{ id: 'q-am', kind: 'request', code: '*LL', state: 'pending' } as any] }]) })
    act(() => { setRole('member'); setViewer(P) })
    syncAbsences()
    const st = getState()
    const view = st.views[P]![D]!
    expect(view.conflicts.length, 'the two mornings clash').toBeGreaterThan(0)
    render(<DayListSheet personId={P} callsign="Dusk" date={D} view={view} role="member" viewer={P} period={st.period} onClose={() => {}} />)
    const line = screen.getByTestId('daylist-clash').textContent || ''
    expect(line).toContain('Your LL (AM) bid is still live')
    expect(line).not.toContain('morning')
  })
})

describe('leave outside the time in the squadron (owner answer C)', () => {
  it('leave after a posting-out shows the leave code, striped, with no PO tag (D1728)', () => {
    setRole('admin')
    expect(setPostOut(P, '2026-02-10')).toBe(true)
    fileAbsence(P, 'LL', D)
    setViewer(P)
    render(<Matrix />)
    expect(cell().textContent).toContain('LL')
    expect(screen.queryByTestId(`potag-${P}-${D}`)).toBeNull()   // the stripes on its box say it (his D1728)
    expect(cell().className).toContain('bx-gone')
    expect(cell().className).toContain('gone')        // still off the manning
  })
  /* his D1720 (6 Nov 26, [LW-PO-DAYS-DRAWING]): an OD over a posted-out man's gone days was filed whole but drew a bare
     "PO" — it reads as two days skipped. Whatever is filed there shows as leave does, and a tap opens the day's list. */
  it('an overseas duty after a posting-out shows its OD box, striped, still off the manning', () => {
    setRole('admin')
    expect(setPostOut(P, '2026-02-10')).toBe(true)
    fileAbsence(P, 'OD', D)
    render(<Matrix />)
    expect(cell().textContent).toContain('OD')
    expect(cell().textContent).not.toMatch(/^PO$/)
    expect(screen.queryByTestId(`potag-${P}-${D}`)).toBeNull()
    expect(cell().className).toContain('bx-gone')
    expect(cell().className).toContain('gone')
  })
  it('a gone day with nothing filed keeps its bare PO', () => {
    setRole('admin')
    expect(setPostOut(P, '2026-02-10')).toBe(true)
    render(<Matrix />)
    expect(cell().textContent).toBe('PO')
    expect(screen.queryByTestId(`potag-${P}-${D}`)).toBeNull()
  })
  /* his D1722 (his iPhone look, 6 Nov 26): the tap opens the window the same OD opens on any other day, not the day's list */
  it("an admin's tap on that OD opens its usual window, its line on top — not the day's list or the posted-out sheet", () => {
    setRole('admin')
    expect(setPostOut(P, '2026-02-10')).toBe(true)
    fileAbsence(P, 'OD', D)
    render(<Matrix />)
    fireEvent.click(cell())
    expect(within(screen.getByTestId('bid-picker')).getAllByTestId('bid-heldday')[0]!.textContent).toContain('OD')
    expect(screen.queryByTestId('daylist-sheet')).toBeNull()
    expect(screen.queryByTestId('postout-sheet')).toBeNull()
  })
  it('an admin’s tap on leave there opens its usual window too (D1725), and a bare gone day the posted-out sheet', () => {
    setRole('admin')
    expect(setPostOut(P, '2026-02-10')).toBe(true)
    fileAbsence(P, 'LL', D)
    render(<Matrix />)
    fireEvent.click(cell())
    expect(screen.getByTestId('bid-picker')).toBeTruthy()
    expect(screen.queryByTestId('daylist-sheet')).toBeNull()
    fireEvent.click(screen.getByTestId('bid-cancel'))
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-16`))
    expect(screen.getByTestId('postout-sheet')).toBeTruthy()
  })
})


/* ====================================================================== */
/*  An award is editable ON THE DAY, even on a day he also worked         */
/* ====================================================================== */

describe('the OIL detail blocks on a day holding both (N16, 21 Sep 26)', () => {
  const SAT = '2026-01-03'
  const WORKED: Array<[number, number]> = [[480, 1080]]
  const both = () => {
    setRole('admin')
    setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' })
    ingestDutyCredit(P, SAT, 'FO', 'Duty', WORKED)
    const recs = rawState().wars.find(w => w.period.start <= SAT && SAT <= w.period.end)!
      .recs[P]![SAT]!.filter(r => r.kind === 'credit') as any[]
    /* the award is a ledger entry drawn on the day ([OIL-AWARD-IS-A-GRANT]); the schedule's credit the war's own record */
    return { award: awardsOnDay(P, SAT)[0]!, earned: recs.find(r => r.oil === 'auto')! }
  }
  const open = () => { render(<Matrix />); fireEvent.click(screen.getByTestId(`cell-${P}-${SAT}`)) }

  it('names the two kinds APART — an award is not "OIL earned"', () => {
    /* Every credit line read "OIL earned", which of an award is simply untrue
       (N13). On a day carrying both, the sheet said the same four words twice
       and the reader had no way to tell which was which. */
    const { award, earned } = both()
    open()
    expect(screen.getByTestId(`dl-c-${award.id}`).textContent).toContain('OIL award')
    expect(screen.getByTestId(`dl-c-${earned.id}`).textContent).toContain('OIL earned')
  })

  it('reads each one back on its own — reason, giver and worth', () => {
    const { award, earned } = both()
    open()
    expect(screen.getByTestId(`oil-detail-why-${award.id}`).textContent).toBe('Exercise recovery')
    expect(screen.getByTestId(`oil-detail-given-${award.id}`).textContent).toBe('OC Ops')
    expect(screen.getByTestId(`oil-detail-days-${award.id}`).textContent).toContain('3 days')
    // the schedule's own day names the SCHEDULE, never the admin
    expect(screen.getByTestId(`oil-detail-given-${earned.id}`).textContent).toBe('Weekend/PH')
  })

  it('lets an admin CHANGE the award from the day itself (owner, [LW-OIL-DETAIL])', () => {
    /* His ruling is that an award's reason, giver and days are editable in
       every sheet it opens in. On a day holding both, this sheet is the only
       thing a tap opens — the single-record window never shows — so without
       an editor here the ruling quietly stopped being true on exactly the
       days N16 creates. */
    const { award, earned } = both()
    open()
    fireEvent.click(screen.getByTestId(`dl-oil-edit-${award.id}`))
    fireEvent.change(screen.getByTestId(`oil-edit-why-${award.id}`), { target: { value: 'Recovery' } })
    fireEvent.change(screen.getByTestId(`oil-edit-given-${award.id}`), { target: { value: 'CO' } })
    fireEvent.change(screen.getByTestId(`oil-edit-days-${award.id}`), { target: { value: '2' } })
    fireEvent.click(screen.getByTestId(`oil-edit-save-${award.id}`))

    expect(awardsOnDay(P, SAT)[0]).toMatchObject({ id: award.id, reason: 'Recovery', givenBy: 'CO', amount: 2 })
    // and the schedule's own credit is untouched by it
    const still = rawState().wars.find(w => w.period.start <= SAT && SAT <= w.period.end)!
      .recs[P]![SAT]!.find((r: any) => r.id === earned.id) as any
    expect(still).toMatchObject({ code: 'FO', oil: 'auto', note: 'Duty' })
    expect(still.days).toBeUndefined()
  })

  it('never offers to edit the credit the schedule owns', () => {
    const { earned } = both()
    open()
    expect(screen.queryByTestId(`dl-oil-edit-${earned.id}`)).toBeNull()
    expect(screen.queryByTestId(`dl-clear-${earned.id}`)).toBeNull()
  })

  it('a member is not offered the editor at all', () => {
    both()
    setRole('member'); setViewer(P)
    open()
    expect(screen.queryByText('Edit…')).toBeNull()
  })
})

/* A CLASH RAISED BY LAST NIGHT'S LEAVE IS LISTED WHERE IT AMBERS (the absence-record re-test, AB6, 26 Sep 26): an
   overnight leave's tail met a published Saturday's early duty — the Saturday went amber and its list said "two of
   these can't both stand" over the OIL credit alone. The tail is now its own read-only line. */
describe('the tail of an overnight leave, on the morning it clashes', () => {
  it('is named in the tap list, with when it runs till', () => {
    INPUTS.unshift({ iid: 'ovn1', person: P, type: 'LL', date: 'Feb 13', yr: 2026, allday: false, s: 20 * 60, e: 6 * 60, remarks: '', mod: '2026-01-01' })
    syncAbsences()
    setRole('admin')
    ingestDutyCredit(P, '2026-02-14', 'FO', 'Duty', [[300, 720]])
    render(<Matrix />)
    expect(screen.getByTestId(`mark-${P}-2026-02-14`).textContent).toBe('!')
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-14`))
    expect(screen.getByTestId('daylist').textContent).toMatch(/LL — local leave, from the day before till 06:00/)
  })
})

/* A NOON LEAVE IS PRINTED AS FILED (the absence-record re-test, W1-F4, 26 Sep 26 — found by the calendar walker). N1:
   a window starting at exactly 12:00 is the AFTERNOON — the engine starts it at 12:01 so it cannot touch the morning.
   That minute decides the HALF; it is not the time the man filed, and the list printed "12:01–14:00" where the Inputs
   page says 12:00–14:00. */
describe('a leave filed from 12:00', () => {
  /* a morning and an afternoon both filed on the Inputs page now open the bid window, a line each (his D1553 — it was the
     day's list): the afternoon's line reads 12:00 as the list did */
  it('reads 12:00 in the held line, as on the Inputs page — and is still the afternoon', () => {
    INPUTS.unshift({ iid: 'noon1', person: P, type: 'LL', date: 'Feb 11', yr: 2026, allday: false, s: 720, e: 840, remarks: '', mod: '2026-01-01' })
    INPUTS.unshift({ iid: 'am1', person: P, type: 'OL', date: 'Feb 11', yr: 2026, allday: false, s: 480, e: 600, remarks: '', mod: '2026-01-01' })
    syncAbsences()
    render(<Matrix />)
    fireEvent.click(cell())
    const text = screen.getAllByTestId('bid-heldday').map(l => l.textContent).join(' | ')
    expect(text).toContain('12:00–14:00')
    expect(text).not.toContain('12:01')
  })
})
