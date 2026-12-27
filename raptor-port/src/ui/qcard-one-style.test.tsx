// @vitest-environment jsdom
/* ONE QUESTION CARD, ONE STYLE (his D4346, 22 Dec 26: "dark card with big buttons"): what jsdom can say of it. The look itself,
   measured on the built app at 320, 402 and a desktop, is e2e/inputs-leavewar-question-cards.spec.ts.
   - THE CARD KEEPS INSIDE ITS WINDOW. It is 320 wide where it was 300, and AskCard's place() held it inside a window from 316
     wide, a figure made for the 300 card: in a window of 316 to 327 it would have hung over the edge.
   - TAB NEVER LEAVES THE QUESTION (the fault found while drawing D3614's looks: on a desktop Tab left the Input window's
     "Close it and lose them?" for the form behind it). Cured by useQuestion before this job; held here for that card and for a
     card that hangs from a button, both ways round. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { InputsPage } from './InputsPage'
import { InputEditor } from './InputWindow'
import { AskCard } from './AskCard'
import { initStore, notify, setSession, writeInputs } from '../state/store'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { setMe } from '../state/auth'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { storeBackend } from '../engine/hooks'
import { initStore as lwInitStore, setRole as lwSetRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { _resetFloatWins } from './winorder'
import { setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement, root: Root
const tid = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
beforeEach(() => { host = document.createElement('div'); document.body.append(host); root = createRoot(host) })
afterEach(async () => { await act(async () => { root.unmount(); setInpEdit(null) }); host.remove(); _resetFloatWins() })

describe('the card stays inside the window its control sits in, and on the screen (D4346: 320 wide where it was 300)', () => {
  /* the window, the control in it and the card, laid out by hand: jsdom lays nothing out. The card is as wide as its stylesheet
     makes it, min(320px, the screen less 16), and no wider than what place() gives it */
  const real = Element.prototype.getBoundingClientRect
  const rect = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect
  const screen = window.innerWidth
  let frame = { left: 0, width: 0 }, side: 'left' | 'right' = 'left'
  beforeEach(() => {
    Element.prototype.getBoundingClientRect = function (this: HTMLElement) {
      if (this.matches('.floatwin')) return rect(frame.left, 40, frame.width, 500)
      if (this.dataset.testid === 'pressed') return rect(side === 'left' ? frame.left + 16 : frame.left + frame.width - 16 - 60, 100, 60, 30)
      if (this.dataset.testid === 'ask') {
        const max = parseFloat(this.style.maxWidth) || Infinity
        return rect(parseFloat(this.style.left) || 0, parseFloat(this.style.top) || 0, Math.min(320, window.innerWidth - 16, max), 110)
      }
      return real.call(this)
    }
  })
  afterEach(() => { Element.prototype.getBoundingClientRect = real; Object.defineProperty(window, 'innerWidth', { value: screen, configurable: true }) })
  async function card(vw: number, left: number, width: number, on: 'left' | 'right' | 'none') {
    Object.defineProperty(window, 'innerWidth', { value: vw, configurable: true })
    frame = { left, width }; side = on === 'right' ? 'right' : 'left'
    await act(async () => { root.render(<div className="floatwin" data-stand-in=""><button type="button" data-testid="pressed">Delete</button></div>) })
    await act(async () => {
      root.render(<div className="floatwin" data-stand-in=""><button type="button" data-testid="pressed">Delete</button>
        <AskCard at={on === 'none' ? null : tid('pressed')} onCancel={() => {}} testid="ask" label="q" question="Delete this input?"><button type="button" className="abtn primary">Keep</button></AskCard></div>)
    })
    return tid('ask')!.getBoundingClientRect()
  }
  for (const w of [316, 320, 327, 328, 330, 335]) for (const on of ['left', 'right', 'none'] as const) {
    it(`a window ${w} wide, ${on === 'none' ? 'no control known' : `the control at its ${on}`}: the card hangs over neither edge`, async () => {
      const r = await card(1200, 200, w, on)
      expect(r.left, 'its left edge').toBeGreaterThanOrEqual(200 + 4)
      expect(r.right, 'its right edge').toBeLessThanOrEqual(200 + w - 4)
    })
  }
  it('a wide window: the card at its full 320, and still so after a narrow one', async () => {
    expect((await card(1200, 200, 430, 'left')).width).toBe(320)
    frame = { left: 200, width: 318 }; await act(async () => { window.dispatchEvent(new Event('resize')) })
    expect(tid('ask')!.getBoundingClientRect().width).toBe(310)
    frame = { left: 200, width: 430 }; await act(async () => { window.dispatchEvent(new Event('resize')) })
    expect(tid('ask')!.getBoundingClientRect().width).toBe(320)
  })
  for (const on of ['left', 'right'] as const) it(`a 320-wide screen, its window 296: the card on the screen, 8 from each edge (the control at the ${on})`, async () => {
    const r = await card(320, 12, 296, on)
    expect([r.left, r.right]).toEqual([8, 312])
  })
})

describe('the Input window\'s own card and a hanging one (D4346)', () => {
  const seed = JSON.stringify(INPUTS)
  const admin = 'stiff'
  const tab = (shiftKey = false) => { const e = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }); act(() => { document.activeElement!.dispatchEvent(e) }); return e.defaultPrevented }
  const press = async (el: HTMLElement | null, what: string) => { expect(el, what).not.toBeNull(); await act(async () => { el!.focus(); el!.click() }) }
  const askDelete = async () => { await press(document.querySelector('#inpEditDel'), 'Delete'); expect(tid('inped-delall'), 'the premise: it asks').not.toBeNull() }
  const askClose = async () => {
    const el = document.querySelector<HTMLInputElement>('#inpEditRmk')!
    await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, 'typed'); el.dispatchEvent(new Event('input', { bubbles: true })) })
    await press(tid('win-inputedit-x'), 'the ✕')
    expect(tid('inped-escask'), 'the premise: it asks').not.toBeNull()
  }
  beforeEach(async () => {
    INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
    const mem = new Map<string, string>()
    storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
    initStore()
    setSession({ user: admin, role: 'admin' }); setMe(admin)
    lwInitStore(memoryBackend()); lwSetRole('admin')
    setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 10 })
    await act(async () => { root.render(<><InputsPage /><InputEditor /></>) })
    const two = Object.keys(PEOPLE).filter(id => !PEOPLE[id].archived && !PEOPLE[id].deleted && !PEOPLE[id].special && !PEOPLE[id].san && !PEOPLE[id].pers).slice(0, 2)
    const at = new Date(2026, 8, 1, 8, 0).getTime()
    await act(async () => {
      writeInputs(() => { INPUTS.push({ iid: 'qcard-1', yr: 2026, type: 'Meeting', date: 'Oct 14', allday: false, s: 600, e: 660, remarks: 'brief', mod: '2026-09-01', by: admin, at, people: two.map(p => ({ p, by: admin, at })) } as any) })
      setInpEdit(INPUTS.find((r: any) => r.iid === 'qcard-1') as any); notify()
    })
  })
  /* its answers in order, the safe one last; twice round each way */
  const round = (...ids: string[]) => {
    expect(document.activeElement, 'the keys start on the safe answer').toBe(tid(ids.at(-1)!))
    for (const back of [false, true]) for (const next of [...(back ? [...ids.slice(0, -1).reverse(), ids.at(-1)!] : ids), ...(back ? [...ids.slice(0, -1).reverse(), ids.at(-1)!] : ids)]) {
      expect(tab(back), 'the browser\'s own step is stopped').toBe(true)
      expect(document.activeElement, back ? 'Shift+Tab' : 'Tab').toBe(tid(next))
    }
  }
  it('Tab and Shift+Tab stay on the two answers of "Close it and lose them?", the Input window\'s own card', async () => {
    await askClose(); round('inped-escask-go', 'inped-escask-stay')
  })
  /* (three since 28 Dec 26: whoever is in the input himself is offered "Take only me out" between the two, D4347) */
  it('Tab and Shift+Tab stay on the three answers of "Delete this input for both people?", a card hanging from the button pressed', async () => {
    await askDelete(); round('inped-delall-yes', 'inped-delall-me', 'inped-delall-no')
  })
  it('both wear the one style, by the same classes its one set of rules hangs from', async () => {
    const dress = (id: string) => { const c = tid(id)!; return [c.classList.contains('ac-panel'), !!c.querySelector(':scope > .askcard-q'), !!c.querySelector(':scope > .askcard-btns > .abtn.danger'), !!c.querySelector(':scope > .askcard-btns > .abtn.primary')] }
    await askDelete(); expect(dress('inped-delall')).toEqual([true, true, true, true])
    await press(tid('inped-delall-no'), 'Keep')
    await askClose(); expect(dress('inped-escask')).toEqual([true, true, true, true])
  })
})
