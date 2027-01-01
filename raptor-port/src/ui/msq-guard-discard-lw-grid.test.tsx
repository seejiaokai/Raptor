// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6a, PART (1) — A CLICK ON A GRID DAY WHILE A LEAVE WAR PANEL THAT DOES NOT BLOCK IS HALF TYPED (chat
   325; the G1-6 brief's Revision 3; its second Fable check F3, F4).

   The panel for picked days ("Selected days", his D3442 reading 15) and the Required panel leave the grid working (his D641),
   and a plain click on a grid day closes them and opens that day (leavewar/ui/gridclick.ts) — the commonest tap outside on the
   Leave War. His D3613 121 A: a tap outside a sheet that closes on it asks too, at two boxes; card 154 part 1 told him "a tap
   on another day … asks, right under … the day". The card hangs from the day (the `td`, never the box inside it — F4).
   Keep editing: nothing closes, nothing opens. Discard: the panel closed by its own close, then the day pressed as that click
   would have — its window opens, as today (F3: "Discard does what that click does today" — the builder's choice, put to him in the G1-6a report). */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { activeEnvelope, setConflictChecker } from '../command'
import { tapClock } from '../leavewar/ui/secondtap'
import { useState, type ReactNode } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { DiscardCard } from './DiscardCard'
import { discardStanding, askDiscard } from './discard'
import { wireMove } from '../leavewar/ui/select'
import { StageBar } from '../leavewar/ui/Chrome'
import { setCell, recordsAt, setRole, getState } from '../leavewar/state/store'
import { ReqPanel } from '../leavewar/ui/ReqPanel'
import { SelectSheet } from '../leavewar/ui/SelectSheet'
import { withThird } from '../test-support/msq-world'
import { escCloses } from './sheetfocus'
import { notify as raptorNotify } from '../state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* three squadrons, as every guard file sets up (his D2630) — the Leave War store below is set afresh for each test */
withThird()

/* the war of 142 as the three-squadron world left it, its roster Raptor's own — never a store of its own, which the
   first notify would re-project under the test */
beforeEach(() => { setRole('admin'); raptorNotify() })
afterEach(async () => {
  await act(async () => { discardStanding()?.answer(false) })
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 99, pointerType: 'mouse', isPrimary: true }))
  cleanup()
})

const tid = (t: string) => document.querySelector<HTMLElement>(`[data-testid="${t}"]`)
const card = () => tid('discard-card')
const settle = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve() }) }
const stored = () => JSON.stringify(getState())
async function click(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { fireEvent.click(el!, { detail: 1 }) })
  await settle()
}
async function type(t: string, value: string) {
  const el = tid(t)
  expect(el, `${t} is drawn`).not.toBeNull()
  await act(async () => { el!.focus(); fireEvent.change(el!, { target: { value } }) })
}

/* the grid as the Leave War draws it: `.mx-wrap` round a `table.mx`, a day a `td` whose test id names a roster cell, the box
   of letters inside it; a click on the day opens its window (MatrixRows.tsx — its own onClick) */
let opened: string[] = []
function Grid() {
  return (
    <div className="mx-wrap">
      <table className="mx"><tbody><tr>
        <td data-testid="cell-ranger-2026-12-16" onClick={() => { opened.push('ranger-16') }}><span className="c">LL</span></td>
        <td data-testid="cell-ranger-2026-12-17" onClick={() => { opened.push('ranger-17') }} />
      </tr></tbody></table>
    </div>
  )
}
const day = () => tid('cell-ranger-2026-12-16')!
/* the panel as the page holds it: its close takes it off the page (the page's own state), counted */
function Held({ panel }: { panel: (close: () => void) => ReactNode }) {
  const [up, setUp] = useState(true)
  return <>{up && panel(() => { setUp(false) })}</>
}

describe('G1-6a (1) — the Required panel, a click on another day (the second check\'s F3)', () => {
  let closed = 0
  function reqPanel() {
    opened = []; closed = 0
    render(<><Grid /><Held panel={close => <ReqPanel pick={{ rows: ['p'], from: '2026-12-14', to: '2026-12-15', dates: ['2026-12-14', '2026-12-15'] }}
      include={false} onInclude={() => {}} onClose={() => { closed++; close() }} />} /><DiscardCard /></>)
  }
  async function twoBoxes() {
    await type('req-panel-num', '4')
    await click(tid('req-panel-run'), '"From … on"')
  }
  it('two boxes: the card from that day (the td, not the box in it); the panel open; the day\'s window NOT open', async () => {
    reqPanel()
    await twoBoxes()
    await click(day().querySelector('.c'), 'the day\'s box')
    expect(card(), 'the card').not.toBeNull()
    expect(discardStanding()?.at, 'hung from the day itself').toBe(day())
    expect(closed, 'the panel open').toBe(0)
    expect(opened, 'the day not opened under the card').toEqual([])
  })
  it('Keep editing: nothing closes, nothing opens; the caret back in his box', async () => {
    reqPanel()
    await twoBoxes()
    await click(day(), 'the day')
    await click(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(closed).toBe(0)
    expect(opened).toEqual([])
    expect((tid('req-panel-num') as HTMLInputElement).value).toBe('4')
    expect(document.activeElement).toBe(tid('req-panel-num'))
  })
  it('Discard: the panel closed once, then that day opens — as the click does today', async () => {
    reqPanel()
    await twoBoxes()
    await click(day(), 'the day')
    await click(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(closed, 'closed once').toBe(1)
    expect(opened, 'that day\'s window opened, once').toEqual(['ranger-16'])
  })
  it('PIN — one box: no card; the panel closes and the day opens, as today', async () => {
    reqPanel()
    await type('req-panel-num', '4')
    await click(day(), 'the day')
    expect(card()).toBeNull()
    expect(closed).toBe(1)
    expect(opened).toEqual(['ranger-16'])
  })
  it('PIN — a drag\'s own trailing click (swallowed at the document, leavewar/ui/select.ts) asks nothing', async () => {
    reqPanel()
    await twoBoxes()
    const swallow = (e: Event) => { e.stopImmediatePropagation(); e.preventDefault() }
    document.addEventListener('click', swallow, true)
    try { await click(day(), 'the day') } finally { document.removeEventListener('click', swallow, true) }
    expect(card()).toBeNull()
    expect(closed).toBe(0)
  })
  it('PIN — a press elsewhere on the page (not a day) leaves the panel as it is, asking nothing', async () => {
    reqPanel()
    await twoBoxes()
    await click(document.querySelector('.mx'), 'the grid, not a day')
    expect(card()).toBeNull()
    expect(closed).toBe(0)
  })
})

describe('G1-6a (1) — "Selected days", a click on another day (the second check\'s F3)', () => {
  const P = 'dusk', D1 = '2026-02-10', D2 = '2026-02-11'
  let closed = 0
  function selected(withChip = false) {
    opened = []; closed = 0
    render(<>{withChip && <StageBar />}<Grid /><Held panel={close => <SelectSheet sel={{ people: [P], from: D1, to: D2, cells: [{ personId: P, date: D1 }, { personId: P, date: D2 }] } as any}
      people={() => 'Dusk'} role={getState().role} canDecide={false} onDone={() => {}} onMove={() => {}} onClose={() => { closed++; close() }} />} /><DiscardCard /></>)
  }
  async function twoBoxes() {
    await type('sel-remarks', 'Family trip')
    await click(tid('sel-portion-am'), 'AM')
  }
  const chip = () => click(tid('open-chip'), 'Open for bidding')
  it.each(['day', 'day after Discard', 'Open for bidding', 'Open for bidding after Discard'])(
    'N17 N19 D4276 %s opens only on the second press', async way => {
      const grid = way.startsWith('day'), ask = way.endsWith('Discard')
      expect(setCell(P, D1, 'LL')).toBe(true)
      selected(true)
      await twoBoxes()
      if (ask) {
        await click(tid('select-sheet')!.querySelector('.bp-grant'), 'Grant OIL')
        await type('sel-oil-why', 'Extra shift')
      }
      const before = stored()
      let attempts = 0
      setConflictChecker(() => {
        if (activeEnvelope()?.type !== 'lw.reqmeta') return null
        attempts++
        return 'conflict'
      })
      const clock = vi.spyOn(tapClock, 'now').mockReturnValue(0)
      const go = async () => {
        if (grid) await click(day().firstElementChild, 'the day')
        else await chip()
        if (ask) await click(tid('discard-go'), 'Discard')
      }
      try {
        await go()
        expect([closed, opened, !!tid('open-dates')]).toEqual([0, [], false])
        expect(tid('sel-blocked')?.textContent).toContain(grid ? 'Tap the day again' : 'Tap Open for bidding again')
        expect(tid('sel-remarks')).toHaveProperty('value', 'Family trip')
        expect(attempts).toBe(1)
        clock.mockReturnValue(5000)
        await go()
        expect([closed, opened, !!tid('open-dates')]).toEqual([1, grid ? ['ranger-16'] : [], !grid])
        expect(attempts).toBe(1)
        expect(stored()).toBe(before)
      } finally { clock.mockRestore(); setConflictChecker(null) }
    })

  /* D4276, D4339: the app's own card over a waiting close, answered each of its ways. It once read as "he did something
     else", so ✕ then Discard never closed the window however often he pressed. */
  it.each(['✕', 'Escape'].flatMap(way => ['Discard', 'Keep editing', 'Escape', 'a press beside it, then Keep editing'].map(answer => [way, answer] as const)))(
    'D4276 D4339 %s refused, then its card answered by %s: the first press still counts', async (way, answer) => {
      expect(setCell(P, D1, 'LL')).toBe(true)
      selected()
      await twoBoxes()
      await click(tid('select-sheet')!.querySelector('.bp-grant'), 'Grant OIL')
      await type('sel-oil-why', 'Extra shift')
      const before = stored()
      let attempts = 0
      setConflictChecker(() => {
        if (activeEnvelope()?.type !== 'lw.reqmeta') return null
        attempts++
        return 'conflict'
      })
      const clock = vi.spyOn(tapClock, 'now').mockReturnValue(0)
      const escape = async () => { await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) }); await settle() }
      const go = async () => {
        if (way === '✕') await click(tid('sel-cancel'), 'the ✕')
        else await escape()
        expect(card(), 'the card asks first').not.toBeNull()
      }
      try {
        await go()
        await click(tid('discard-go'), 'Discard')
        expect([closed, attempts]).toEqual([0, 1])
        expect(tid('sel-blocked')?.textContent).toContain('again to close without saving it.')
        clock.mockReturnValue(5000)
        await go()
        if (answer !== 'Discard') {
          if (answer === 'Keep editing') await click(tid('discard-stay'), 'Keep editing')
          else if (answer === 'Escape') await escape()
          else {
            /* a whole press, down to its click, which the card keeps to itself; then the next press begins, as a real one does */
            const point = (kind: string, pointerId: number, on: Element = document.body) => on.dispatchEvent(new PointerEvent(kind, { bubbles: true, cancelable: true, pointerId, pointerType: 'mouse', isPrimary: true }))
            await act(async () => { point('pointerdown', 5); point('pointerup', 5); fireEvent.click(document.body, { detail: 1 }) })
            await settle()
            await act(async () => { point('pointerdown', 6); point('pointerup', 6) })
            expect([!!card(), closed, attempts], 'a press beside it does nothing (D4942)').toEqual([true, 0, 1])
            const stay = tid('discard-stay')!   // (pressed down first, as a hand does: a click alone is the last press's own, and eaten with it)
            await act(async () => { point('pointerdown', 7, stay); point('pointerup', 7, stay) })
            await click(stay, 'Keep editing')
          }
          expect([card(), closed, attempts], 'the card gone, the window as it was').toEqual([null, 0, 1])
          expect(tid('sel-remarks')).toHaveProperty('value', 'Family trip')
          expect(tid('sel-blocked')?.textContent).toContain('again to close without saving it.')
          clock.mockReturnValue(10000)
          await go()
        }
        await click(tid('discard-go'), 'Discard')
        expect([closed, attempts]).toEqual([1, 1])
        expect(stored()).toBe(before)
      } finally { clock.mockRestore(); setConflictChecker(null) }
    })

  it('T-B11 D4274 saves to the bid and closes once before opening bidding', async () => {
    expect(setCell(P, D1, 'LL')).toBe(true)
    selected(true)
    await twoBoxes()
    await chip()
    expect(card()).toBeNull()
    expect(closed).toBe(1)
    expect(recordsAt(P, D1)).toContainEqual(expect.objectContaining({ kind: 'request', remarks: 'Family trip' }))
    expect(tid('open-dates')).not.toBeNull()
  })
  it('T-B11 D4274 asks at the chip, Keep editing stays and Discard goes', async () => {
    selected(true)
    const before = stored()
    await twoBoxes()
    await chip()
    expect(discardStanding()?.at).toBe(tid('open-chip'))
    expect(card()?.querySelector('.askcard-sub')?.textContent).toBe('Selected days')
    expect(tid('open-dates')).toBeNull()
    await click(tid('discard-stay'), 'Keep editing')
    expect(closed).toBe(0)
    expect(tid('sel-remarks')).toHaveProperty('value', 'Family trip')
    expect(tid('open-dates')).toBeNull()
    await chip()
    await click(tid('discard-go'), 'Discard')
    expect(closed).toBe(1)
    expect(tid('open-dates')).not.toBeNull()
    expect(stored()).toBe(before)
  })
  it('T-B11 D4274 a lost admin right cancels Discard before closing', async () => {
    selected(true)
    await twoBoxes()
    await chip()
    expect(card()).not.toBeNull()
    act(() => setRole('member'))
    await click(tid('discard-go'), 'Discard')
    expect(closed).toBe(0)
    expect(tid('sel-remarks')).toHaveProperty('value', 'Family trip')
    expect(tid('open-dates')).toBeNull()
  })
  it('T-B11 D4274 one lost box closes without a card', async () => {
    selected(true)
    await type('sel-remarks', 'Trip')
    await chip()
    expect(card()).toBeNull()
    expect(closed).toBe(1)
    expect(tid('open-dates')).not.toBeNull()
  })
  it('T-B11 D4274 a member reads the dates without closing Selected days', async () => {
    setRole('member')
    selected(true)
    await twoBoxes()
    await chip()
    expect(card()).toBeNull()
    expect(closed).toBe(0)
    expect(tid('sel-remarks')).toHaveProperty('value', 'Family trip')
    expect(tid('open-dates')).not.toBeNull()
  })
  it('two boxes over empty days ("Family trip", AM): the card from the day, named "Selected days"', async () => {
    selected()
    await twoBoxes()
    await click(day(), 'the day')
    expect(card()).not.toBeNull()
    expect(discardStanding()?.at).toBe(day())
    expect(card()?.querySelector('.askcard-sub')?.textContent).toBe('Selected days')
    expect(closed).toBe(0)
    expect(opened).toEqual([])
  })
  it('Discard: the panel gone, the day\'s window open, nothing written (over empty days the words had nowhere to go)', async () => {
    selected()
    const before = stored()
    await twoBoxes()
    await click(day(), 'the day')
    await click(tid('discard-go'), 'Discard')
    expect(closed).toBe(1)
    expect(opened).toEqual(['ranger-16'])
    expect(stored(), 'nothing written').toBe(before)
  })
  it('Keep editing: the panel as typed, no day opened, nothing written', async () => {
    selected()
    const before = stored()
    await twoBoxes()
    await click(day(), 'the day')
    await click(tid('discard-stay'), 'Keep editing')
    expect(closed).toBe(0)
    expect(opened).toEqual([])
    expect((tid('sel-remarks') as HTMLTextAreaElement | HTMLInputElement).value).toBe('Family trip')
    expect(stored()).toBe(before)
  })
  it('its ✕ asks too (his D3413 140 A)', async () => {
    selected()
    await twoBoxes()
    await click(tid('sel-cancel'), 'the ✕')
    expect(card()).not.toBeNull()
    expect(discardStanding()?.at).toBe(tid('sel-cancel'))
    expect(closed).toBe(0)
  })
})

/* READER FINDING: ESCAPE OVER A DOOR'S CARD (the coordinator's relay of a blind read of the guard branch, 9 Dec 26 — the
   second check's "Escape order", F10). A door — the top bar's Undo, a pick, the switch, a bell line, Logout — asks about the
   panel with its card hung from the door's own control, outside the panel; the panel's own Escape listener, added to the
   document before the card's, heard the key first and closed the panel, the words lost. Escape on a standing card is the
   card's: Keep editing, the panel and its words kept. */
describe('G1-6a (1) — Escape over a door\'s card (reader finding)', () => {
  /* the door's control, outside the panel — the top bar's Undo */
  function doorAsks(name: string, panelTid: string): HTMLButtonElement {
    const undo = document.createElement('button')
    undo.textContent = 'Undo'
    document.body.appendChild(undo)
    const el = () => tid(panelTid)
    void askDiscard({ forms: [{ name, open: () => !!el(), el }], at: undo })
    return undo
  }
  async function escape() {
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
    await settle()
  }
  it('"Selected days" half typed, the Undo\'s card standing: Escape is Keep editing — the panel and its words kept', async () => {
    const P = 'dusk', D1 = '2026-02-10', D2 = '2026-02-11'
    let closed = 0
    render(<><Grid /><Held panel={close => <SelectSheet sel={{ people: [P], from: D1, to: D2, cells: [{ personId: P, date: D1 }, { personId: P, date: D2 }] } as any}
      people={() => 'Dusk'} role="admin" canDecide={false} onDone={() => {}} onMove={() => {}} onClose={() => { closed++; close() }} />} /><DiscardCard /></>)
    await type('sel-remarks', 'Family trip')
    await click(tid('sel-portion-am'), 'AM')
    const undo = doorAsks('Selected days', 'select-sheet')
    await settle()
    expect(card(), 'the door\'s card').not.toBeNull()
    await escape()
    expect(card(), 'answered').toBeNull()
    expect(closed, 'the panel kept').toBe(0)
    expect((tid('sel-remarks') as HTMLInputElement).value, 'its words kept').toBe('Family trip')
    undo.remove()
  })
  it('the Required panel the same', async () => {
    let closed = 0
    render(<><Grid /><Held panel={close => <ReqPanel pick={{ rows: ['p'], from: '2026-12-14', to: '2026-12-15', dates: ['2026-12-14', '2026-12-15'] }}
      include={false} onInclude={() => {}} onClose={() => { closed++; close() }} />} /><DiscardCard /></>)
    await type('req-panel-num', '4')
    await click(tid('req-panel-run'), '"From … on"')
    const undo = doorAsks('Required P and W', 'req-panel')
    await settle()
    await escape()
    expect(card()).toBeNull()
    expect(closed).toBe(0)
    expect((tid('req-panel-num') as HTMLInputElement).value).toBe('4')
    undo.remove()
  })
  it('a block being moved (move mode, select.ts) with a door\'s card standing: Escape is the card\'s, the move kept', async () => {
    const wrap = document.createElement('div')
    document.body.appendChild(wrap)
    let cancels = 0
    const off = wireMove(wrap, { count: 1, onHover: () => {}, onPick: () => {}, onCancel: () => { cancels++ } })
    const askcard = document.createElement('div')
    askcard.className = 'askcard'
    document.body.appendChild(askcard)
    escCloses(() => askcard, () => {})   // as every card of the app stands: in the one list
    try {
      fireEvent.keyDown(document.body, { key: 'Escape' })
      expect(cancels, 'the move kept under the card').toBe(0)
      askcard.remove()
      fireEvent.keyDown(document.body, { key: 'Escape' })
      expect(cancels, 'PIN — with no card, Escape ends the move as today').toBe(1)
    } finally { off(); wrap.remove(); askcard.remove() }
  })
})
