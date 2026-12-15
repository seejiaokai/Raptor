// [LW-MOVE-STANDARD] — ONE FORMAT AND LOOK FOR THE LEAVE WAR'S SHEETS, AND A MOVE ON EVERY RECORD THAT CAN MOVE.
//
// His rulings (27 Sep 26, .claude/rules/decisions/leave-war.md): D264 one format and look for the one-day sheet and the
// drag-selection sheet; D265 a record that can move always offers Move (a bid beside an OIL award moves alone); D266 the
// day's list moves a record by the move mode, no date box; and his answers to the mock-up
// (docs/mock/lw-move-standard.html) — D331 order A: Decide → Selected (Move · Delete) → How much → Which leave; D332
// "Delete" the one word (the one-day Clear and the list's Clear), dashed grey; D333 a member's Move on his own bid while
// bidding is open (narrowed by D1177: while his bid waits and its days are open); D334 the Move button a grey chip with a teal arrow ("⇄ Move") on every sheet; D335 the one-day sheet
// keeps How many, a picked range widening what it acts on.
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { awardsOnDay, clearCells, closeDates, decideRequestById, getState, initStore, lwHistInit, rawState, setCell, setDayAward, setRole, setViewer } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { memoryBackend } from '../state/storage'
import { fileAbsence } from '../testkit'
import { canEditCell, memberToday } from '../engine'
import { Matrix } from './Matrix'
import { SelectSheet } from './SelectSheet'
import type { Selection } from './select'
import { setSession, setMe } from '../../state/auth'
import { initStore as raptorInitStore } from '../../state/store'
import { installGlobalUndo } from '../../state/undo-wire'
import { globalUndo, _resetTimeline } from '../../undo/timeline'
import { projectPeople } from '../state/raptorRoster'
import { clearRecordById, setPeople } from '../state/store'
import { installAbsenceDoor } from '../sync'
import { ELOG, elogClear } from '../../engine/editlog'
import { NOTICES, noticesFor, noticeWords } from '../../state/notices'

beforeEach(() => {
  initStore(memoryBackend())
  lwHistInit()
  setRole('admin')
  setLwOnScreen(true)
})

const P = 'dusk'
const recsAt = (p: string, d: string) => rawState().wars[0]!.recs[p]?.[d] ?? []
const bidsAt = (p: string, d: string) => recsAt(p, d).filter((r: any) => r.kind === 'request') as any[]
/* an award is a ledger entry drawn on its day ([OIL-AWARD-IS-A-GRANT]) */
const awardAt = (p: string, d: string) => awardsOnDay(p, d).length > 0
const rowOf = (testid: string) => screen.getByTestId(testid).closest('.bidsheet-row') as HTMLElement
/** Is `a`'s row above `b`'s row in the sheet? */
const above = (a: string, b: string) => !!(rowOf(a).compareDocumentPosition(rowOf(b)) & Node.DOCUMENT_POSITION_FOLLOWING)
/** A deliberate click on a day, past the double-click guard that opens every move. */
const land = async (testid: string) => {
  await act(async () => { await new Promise(r => setTimeout(r, 420)) })
  fireEvent.click(screen.getByTestId(testid))
}
/** The ONE Move look (D334): the grey chip — class `move` — with a teal arrow before the word. */
const isMoveChip = (el: HTMLElement) => {
  expect(el.className).toContain('dchip')
  expect(el.className).toContain('move')
  expect(el.querySelector('.mvarr')?.textContent).toBe('⇄')
  expect(el.textContent).toBe('⇄Move')
}
/** The ONE Delete look (D332): the word Delete, dashed grey — class `del`, never the red `refuse`. */
const isDeleteChip = (el: HTMLElement) => {
  expect(el.className).toContain('del')
  expect(el.className).not.toContain('refuse')
  expect(el.textContent).toMatch(/^Delete/)
}

describe('the one-day sheet, in order A (D331, D335)', () => {
  beforeEach(() => { setCell(P, '2026-02-11', 'LL') })

  /* the Decide row is found by its Approve where it was found by its Ack — Ack is gone (D1158) */
  /* WAS "How many → Decide → Selected (Move · Delete) → How much → Which leave → +OIL / PO / PI" (D331, D335). ROUND 3 (his
     D1330, D1332): Approve · Refuse · Move · Delete on ONE row, then Remarks and Document, then Duration (with "Pick a range"
     at its end — the How many row went), then the leave, then the ⋯ (D1326) — and the row labels went */
  it('one row Approve · Refuse · Move · Delete → Remarks and Document → Duration → Which leave → the ⋯', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    expect(screen.queryByTestId('decide-ack')).toBeNull()
    expect(within(rowOf('decide-approve')).getAllByRole('button').map(b => b.textContent)).toEqual(['Approve', 'Refuse', '⇄Move', 'Delete'])
    expect(rowOf('decide-shift')).toBe(rowOf('decide-approve'))
    expect(rowOf('bid-clear')).toBe(rowOf('decide-approve'))
    expect(above('decide-approve', 'bid-remarks')).toBe(true)
    expect(above('bid-remarks', 'portion-full')).toBe(true)
    expect(rowOf('span-range')).toBe(rowOf('portion-full'))
    expect(above('portion-full', `bid-LL`)).toBe(true)
    expect(above('bid-LL', 'bid-more')).toBe(true)
    expect(rowOf('bid-clear')).not.toBe(rowOf('bid-LL'))
  })

  it('Move is the one Move look, Delete the one Delete look', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    isMoveChip(screen.getByTestId('decide-shift'))
    isDeleteChip(screen.getByTestId('bid-clear'))
  })

  it('an EMPTY day has no Decide and no Selected row — it opens on the leave, as before', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-12`))
    expect(screen.queryByTestId('decide-approve')).toBeNull()   // no Decide row — read off Approve since Ack went (D1158)
    expect(screen.queryByTestId('decide-refuse')).toBeNull()
    expect(screen.queryByTestId('decide-shift')).toBeNull()
    expect(screen.queryByTestId('bid-clear')).toBeNull()
    expect(screen.getByTestId('bid-LL')).toBeTruthy()
  })

  it('a day holding only an OIL award offers Delete (it names the award first) and no Move', () => {
    setDayAward(P, '2026-02-13', 1, { note: 'Exercise recovery' })
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-13`))
    expect(screen.queryByTestId('decide-shift')).toBeNull()
    fireEvent.click(screen.getByTestId('bid-clear'))
    expect(screen.getByTestId('span-note').textContent).toContain('Delete also takes')
    expect(screen.getByTestId('span-note').textContent).toContain('tap Delete again')
    expect(screen.getByTestId('bid-clear').textContent).toBe('Delete — sure?')
    expect(awardAt(P, '2026-02-13')).toBe(true)
    fireEvent.click(screen.getByTestId('bid-clear'))
    expect(awardAt(P, '2026-02-13')).toBe(false)
  })
})

describe('Pick a range widens what the one-day sheet acts on (D335)', () => {
  /* three SEPARATE entries, a kind each: one leave of several days opens whole instead, its choice where "Pick a range"
     stands (D1461 — wholeleave.test.tsx); a range is for days that are not one leave */
  beforeEach(() => { setCell(P, '2026-02-11', 'LL'); setCell(P, '2026-02-12', 'OL'); setCell(P, '2026-02-13', 'LL') })
  const pickRange = () => {
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    fireEvent.click(screen.getByTestId('span-range'))
    fireEvent.click(screen.getByTestId('span-day-2026-02-13'))
  }

  it('Move picks up every day in the range', async () => {
    render(<Matrix />)
    pickRange()
    fireEvent.click(screen.getByTestId('decide-shift'))
    expect(screen.getByTestId('move-banner').textContent).toContain('3 entries')
    await land(`cell-${P}-2026-02-18`)
    expect(['2026-02-18', '2026-02-19', '2026-02-20'].map(d => bidsAt(P, d).length)).toEqual([1, 1, 1])
    expect(bidsAt(P, '2026-02-11')).toHaveLength(0)
  })

  /* answered with Refuse where it was Ack — Ack is gone (D1158) */
  it('Decide answers every day in the range', () => {
    render(<Matrix />)
    pickRange()
    fireEvent.click(screen.getByTestId('decide-refuse'))
    expect(['2026-02-11', '2026-02-12', '2026-02-13'].map(d => bidsAt(P, d)[0]?.state)).toEqual(['refused', 'refused', 'refused'])
  })

  it('Delete takes every day in the range', () => {
    render(<Matrix />)
    pickRange()
    fireEvent.click(screen.getByTestId('bid-clear'))
    expect(['2026-02-11', '2026-02-12', '2026-02-13'].map(d => bidsAt(P, d).length)).toEqual([0, 0, 0])
  })
})

describe('a morning and an afternoon bid — the list picks ONE (D266; Fable’s S6)', () => {
  it('Move on the morning carries the morning only: "1 entry · 1 bid stays"', async () => {
    setCell(P, '2026-02-11', '*LL')
    setCell(P, '2026-02-11', 'LL*')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    const am = bidsAt(P, '2026-02-11').find((r: any) => r.code === '*LL')!
    expect(screen.getAllByTestId(/^dl-move-/)).toHaveLength(2)
    fireEvent.click(screen.getByTestId(`dl-move-${am.id}`))
    const said = screen.getByTestId('move-banner').textContent!
    expect(said).toContain('1 entry')
    expect(said).toContain('1 bid stays')
    await land(`cell-${P}-2026-02-12`)
    expect(bidsAt(P, '2026-02-12').map((r: any) => r.code)).toEqual(['*LL'])
    expect(bidsAt(P, '2026-02-11').map((r: any) => r.code)).toEqual(['LL*'])
  })
})

describe('a range that sweeps up an award day and an empty day (Fable’s S14)', () => {
  it('moves only the bids — "2 entries", the award named as staying — and keeps the gap between them', async () => {
    setDayAward(P, '2026-02-10', 1)
    setCell(P, '2026-02-11', 'LL')
    setCell(P, '2026-02-13', 'LL')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-10`))
    fireEvent.click(screen.getByTestId('span-range'))
    fireEvent.click(screen.getByTestId('span-day-2026-02-13'))
    fireEvent.click(screen.getByTestId('decide-shift'))
    const said = screen.getByTestId('move-banner').textContent!
    expect(said).toContain('2 entries')
    expect(said).toContain('1 OIL award stays')
    await land(`cell-${P}-2026-02-17`)                 // the earliest bid (11 Feb) lands on the day tapped
    expect(bidsAt(P, '2026-02-17')).toHaveLength(1)
    expect(bidsAt(P, '2026-02-19')).toHaveLength(1)    // 13 Feb keeps its two-day gap
    expect(awardAt(P, '2026-02-10')).toBe(true)
  })
})

/* WAS "a bid moved once bidding has closed says where it came from on its list line" (Fable's S4: the award on top of
   the day it landed on hid the grid's dotted mark, so the day's list line carried it). Since the stages went only an
   APPROVED leave's move keeps a trail (D1177's reading — "the dotted 'moved' mark shows on any move of a leave already
   approved"); a bid that only waits moves with none. Both halves pinned here, onto a day holding an award: the approved
   leave ranks above the award, so its dotted mark stays on the grid where S4 needed it; the waiting bid carries none,
   on the grid or its list line. */
describe('a move onto a day holding an award, and where it came from (Fable’s S4)', () => {
  it('an approved leave keeps its dotted mark on the grid — it is on top of the award', async () => {
    setCell(P, '2026-02-11', 'LL')
    setDayAward(P, '2026-02-16', 1)
    expect(decideRequestById(P, '2026-02-11', bidsAt(P, '2026-02-11')[0]!.id, 'approved')).toBe(true)
    closeDates('2026-01-01', '2026-12-31')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    fireEvent.click(screen.getByTestId('decide-shift'))
    await land(`cell-${P}-2026-02-16`)
    const view = getState().views[P]?.['2026-02-16']
    expect(view?.main?.kind).toBe('absence')
    expect(view?.main?.movedFrom).toBe('2026-02-11')
    expect(view?.all.some(c => c.kind === 'credit')).toBe(true)                   // the award is still there, beneath
    expect(screen.getByTestId(`cell-${P}-2026-02-16`).querySelector('.c')!.className).toContain('moved')
  })

  it('a bid moved while it waits carries no trail — not on the grid, not on its list line', async () => {
    setCell(P, '2026-02-11', 'LL')
    setDayAward(P, '2026-02-16', 1)
    closeDates('2026-01-01', '2026-12-31')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    fireEvent.click(screen.getByTestId('decide-shift'))
    await land(`cell-${P}-2026-02-16`)
    expect(bidsAt(P, '2026-02-16')).toHaveLength(1)
    const bid = bidsAt(P, '2026-02-16')[0]!
    expect(bid.shiftedFrom).toBeUndefined()
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-16`))
    expect(screen.getByTestId(`dl-r-${bid.id}`).textContent).not.toContain('moved from')
  })
})

describe('a bid beside an OIL award — the day’s list (D265, D266)', () => {
  beforeEach(() => {
    setDayAward(P, '2026-02-11', 1, { note: 'Exercise recovery' })
    setCell(P, '2026-02-11', 'LL')
  })

  it('the bid’s line offers the one Move and Delete, in the sheets’ order; the award’s line no Move', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    expect(screen.getByTestId('daylist-sheet')).toBeTruthy()
    const bid = bidsAt(P, '2026-02-11')[0]!
    const line = screen.getByTestId(`dl-r-${bid.id}`)
    const names = within(line).getAllByRole('button').map(b => b.textContent)
    // Ack gone from the list's line (D1158); the bid's Document button after them since M3 7.3 (D1150, D1159)
    expect(names).toEqual(['Approve', 'Refuse', '⇄Move', 'Delete', 'Document'])
    isMoveChip(within(line).getByTestId(`dl-move-${bid.id}`))
    isDeleteChip(within(line).getByTestId(`dl-clear-${bid.id}`))
    const award = awardsOnDay(P, '2026-02-11')[0]!
    const aline = screen.getByTestId(`dl-c-${award.id}`)
    expect(within(aline).queryByTestId(`dl-move-${award.id}`)).toBeNull()
    isDeleteChip(within(aline).getByTestId(`dl-clear-${award.id}`))
  })

  it('Move closes the list and picks up THAT record — no date box; the banner says the award stays', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    const bid = bidsAt(P, '2026-02-11')[0]!
    expect(document.querySelector('[data-testid^="dl-moveto-"]')).toBeNull()
    fireEvent.click(screen.getByTestId(`dl-move-${bid.id}`))
    expect(screen.queryByTestId('daylist-sheet')).toBeNull()
    const said = screen.getByTestId('move-banner').textContent!
    expect(said).toContain('1 entry')
    expect(said).toContain('OIL award stays')
    await land(`cell-${P}-2026-02-16`)
    expect(bidsAt(P, '2026-02-16')).toHaveLength(1)
    expect(bidsAt(P, '2026-02-11')).toHaveLength(0)
    expect(awardAt(P, '2026-02-11')).toBe(true)
  })

  it('a dragged block over that day offers Move, and moves the bid alone', () => {
    const sel: Selection = { people: [P], from: '2026-02-11', to: '2026-02-11', cells: [{ personId: P, date: '2026-02-11' }] }
    let moved: Selection | null = null
    render(<SelectSheet sel={sel} people={id => id} role="admin" canDecide={true} onDone={() => {}} onMove={s => { moved = s }} onClose={() => {}} />)
    isMoveChip(screen.getByTestId('sel-move'))
    fireEvent.click(screen.getByTestId('sel-move'))
    expect(moved).not.toBeNull()
  })
})

describe('the drag-selection sheet, in order A (D331)', () => {
  const sel: Selection = {
    people: [P], from: '2026-02-11', to: '2026-02-12',
    cells: [{ personId: P, date: '2026-02-11' }, { personId: P, date: '2026-02-12' }],
  }
  beforeEach(() => { setCell(P, '2026-02-11', 'LL') })

  /* WAS "Decide → Selected (Move · Delete) → How much → Which leave → PO" (D331). ROUND 3: one row of actions, Duration, the
     leave, Post out behind the ⋯ (D1326) */
  it('one row Approve · Refuse · Move · Delete → Duration → Which leave → the ⋯ with Post out', () => {
    render(<SelectSheet sel={sel} people={id => id} role="admin" canDecide={true} onDone={() => {}} onMove={() => {}} onPostOut={() => {}} onClose={() => {}} />)
    expect(rowOf('sel-approve')).toBe(rowOf('sel-move'))
    expect(rowOf('sel-move')).toBe(rowOf('sel-delete'))
    expect(above('sel-move', 'sel-portion-full')).toBe(true)
    expect(above('sel-portion-full', 'sel-LL')).toBe(true)
    expect(above('sel-LL', 'sel-more')).toBe(true)
    isMoveChip(screen.getByTestId('sel-move'))
    isDeleteChip(screen.getByTestId('sel-delete'))
    fireEvent.click(screen.getByTestId('sel-more'))
    expect(screen.getByTestId('sel-postout').textContent).toBe('Post out')
  })

  it('[LW-SEL-HALF-LABELS] a half day reads as the one-day sheet reads it — "<LL" / "LL>", never "LL*" / "*LL" (D264)', () => {
    render(<SelectSheet sel={sel} people={id => id} role="admin" canDecide={true} onDone={() => {}} onMove={() => {}} onPostOut={() => {}} onClose={() => {}} />)
    fireEvent.click(screen.getByTestId('sel-portion-am'))
    expect(screen.getByTestId('sel-LL').textContent).toBe('<LL')
    fireEvent.click(screen.getByTestId('sel-portion-pm'))
    expect(screen.getByTestId('sel-LL').textContent).toBe('LL>')
    fireEvent.click(screen.getByTestId('sel-portion-full'))
    expect(screen.getByTestId('sel-LL').textContent).toBe('LL')
    /* the one-day sheet's own button for the same choice, for the same words */
    expect(screen.getAllByTestId(/^sel-/).every(b => !/\*/.test(b.textContent || ''))).toBe(true)
  })
})

describe('the block offers Move and Delete only where they would do something (D332; the break test B18 found no test)', () => {
  it('a block holding only leave filed on the Inputs page offers neither — it is changed there', () => {
    fileAbsence(P, 'LL', '2026-02-11')
    const sel: Selection = { people: [P], from: '2026-02-11', to: '2026-02-11', cells: [{ personId: P, date: '2026-02-11' }] }
    render(<SelectSheet sel={sel} people={id => id} role="admin" canDecide={true} onDone={() => {}} onMove={() => {}} onClose={() => {}} />)
    expect(screen.queryByTestId('sel-move')).toBeNull()
    expect(screen.queryByTestId('sel-delete')).toBeNull()
  })
})

describe('a member moves his own bid while bidding is open (D333)', () => {
  it('his one-day sheet offers the one Move, and it picks the bid up', async () => {
    const date = getState().period.open[0]!.from
    const next = new Date(Date.parse(`${date}T00:00:00Z`) + 2 * 86400000).toISOString().slice(0, 10)
    setRole('member'); setViewer(P)
    expect(canEditCell(getState().period, 'member', date, memberToday())).toBe(true)
    expect(setCell(P, date, 'LL')).toBe(true)
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-${date}`))
    expect(screen.queryByTestId('decide-approve')).toBeNull()    // a member never decides (read off Approve since Ack went, D1158)
    expect(screen.queryByTestId('decide-refuse')).toBeNull()
    isMoveChip(screen.getByTestId('decide-shift'))
    isDeleteChip(screen.getByTestId('bid-clear'))
    fireEvent.click(screen.getByTestId('decide-shift'))
    expect(screen.getByTestId('move-banner').textContent).toContain('1 entry')
    await land(`cell-${P}-${next}`)
    expect(bidsAt(P, next)).toHaveLength(1)
  })

  /* "his sheet does not open" CHANGED by D1176 / D1225: his tap on a closed day opens the closed note — with his own
     pending bid there, the note that he may delete it, and Delete — but still no Move (D333 narrowed: he moves his bid
     only while its days are open). */
  it('once his days have closed his tap opens the closed note — Delete, but no Move to press', () => {
    const date = getState().period.open[0]!.from
    setCell(P, date, 'LL')
    closeDates('2026-01-01', '2026-12-31')
    setRole('member'); setViewer(P)
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-${date}`))
    expect(screen.getByTestId('closed-note')).toBeTruthy()
    expect(screen.getByTestId('closed-delete')).toBeTruthy()
    expect(screen.queryByTestId('decide-shift')).toBeNull()
    expect(screen.queryByTestId('bid-picker')).toBeNull()
  })
})

/* ---- THE TWO FINAL READS (Fable 5.1 and Astra, blind — docs/superpowers/briefs/2026-09-27-lw-move-standard-final-*.md) ---- */
describe('FR4 — Decide over a picked range, from a day with no bid (Fable 4, Astra 2 — both, blind)', () => {
  it('the range holds bids around an empty tapped day: Decide is drawn and answers every one', () => {
    setCell(P, '2026-02-11', 'LL')
    setCell(P, '2026-02-13', 'LL')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-12`))
    expect(screen.queryByTestId('decide-approve')).toBeNull()           // the one day: nothing to decide
    fireEvent.click(screen.getByTestId('span-range'))
    fireEvent.click(screen.getByTestId('span-day-2026-02-11'))
    fireEvent.click(screen.getByTestId('span-day-2026-02-13'))
    /* answered with Refuse where it was Ack — Ack is gone (D1158) */
    fireEvent.click(screen.getByTestId('decide-refuse'))
    expect([bidsAt(P, '2026-02-11')[0]?.state, bidsAt(P, '2026-02-13')[0]?.state]).toEqual(['refused', 'refused'])
  })
  it('a range holding nothing to decide (an award) draws no Decide', () => {
    setDayAward(P, '2026-02-21', 1)
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-20`))
    fireEvent.click(screen.getByTestId('span-range'))
    fireEvent.click(screen.getByTestId('span-day-2026-02-21'))
    expect(screen.queryByTestId('decide-approve')).toBeNull()   // read off Approve since Ack went (D1158)
    expect(screen.queryByTestId('decide-refuse')).toBeNull()
  })
})

describe('D4093 — FR5, a live morning after a refused one', () => {
  it('the second admin’s morning stands alone and Move names no refusal left behind', () => {
    const admin = (pid: string) => {
      setSession({ user: pid, role: 'admin' }); setMe(pid); setRole('admin'); setViewer(pid)
    }
    const p = 'bane', day = '2026-02-10'
    try {
      admin('rocky')
      raptorInitStore(); setPeople(projectPeople()); installAbsenceDoor()
      _resetTimeline(); lwHistInit(); installGlobalUndo()
      NOTICES.length = 0; elogClear()
      expect(setCell(p, day, '*LL')).toBe(true)
      const refused = bidsAt(p, day)[0]!.id
      expect(decideRequestById(p, day, refused, 'refused')).toBe(true)
      expect(clearRecordById(p, day, refused)).toBe(true)
      admin('stiff')
      expect(setCell(p, day, '*OL')).toBe(true)
      admin('rocky')
      expect(globalUndo().reason).toContain("Saber filed leave on Tue 10 Feb after your action — it can't be undone now.")
      expect(bidsAt(p, day)).toMatchObject([{ code: '*OL', state: 'pending' }])
      expect(ELOG.rows.some(r => r.date === day && r.lbl.includes('Ranger') && r.lbl.endsWith('refused'))).toBe(true)
      expect(noticesFor(p).map(noticeWords)).toContainEqual(expect.objectContaining({ what: 'LL (AM) refused', who: 'Hex' }))
      render(<Matrix />)
      fireEvent.click(screen.getByTestId(`cell-${p}-${day}`))
      fireEvent.click(screen.getByTestId('decide-shift'))
      const said = screen.getByTestId('move-banner').textContent!
      expect(said).toContain('1 entry')
      expect(said).not.toContain('refused bid stays')
    } finally {
      _resetTimeline(); setSession(null); setMe('bane'); setViewer(null)
    }
  })
})

describe('FR6 — what was picked up is gone (Astra 4)', () => {
  it('the banner says so, and the next tap lands nothing and ends the move', async () => {
    setCell(P, '2026-02-11', 'LL')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${P}-2026-02-11`))
    fireEvent.click(screen.getByTestId('decide-shift'))
    act(() => { clearCells([{ personId: P, date: '2026-02-11' }]) })
    expect(screen.getByTestId('move-banner').textContent).toContain('no longer there')
    await land(`cell-${P}-2026-02-16`)
    expect(bidsAt(P, '2026-02-16')).toHaveLength(0)
    expect(screen.queryByTestId('move-banner')).toBeNull()
  })
})
