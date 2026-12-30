// @vitest-environment jsdom
/* A QUESTION IS ANSWERED BY A PRESS OF ITS OWN ([ASTRA-LOOK-BACK-FAULTS] R7-1, the second blind reads of 28 Dec 26). His rulings:
   D4347 — before a shared input is deleted a warning names everyone; D287 (3) — a man's delete is asked a second time; D4272, D4416 —
   a second press at the same place counts only after about half a second.
   On a short screen the card stands over the button that raised it, its own Delete where that Delete was: the second tap of a double tap
   deleted. The raising press made again answers nothing now, on the card as off it, and nor does a third or a fourth; nor does the
   repeat of an Enter held down. Every press aimed elsewhere, or made half a second on, answers as it always did.
   In a real browser: e2e/inputs-shared-delete.spec.ts, e2e/inputs-leavewar-question-cards.spec.ts. */
import './escape'
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AskCard, useQuestion } from './AskCard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let clock = 1000
beforeAll(() => { vi.spyOn(performance, 'now').mockImplementation(() => clock) })
afterAll(() => { vi.restoreAllMocks() })
beforeEach(() => { clock += 100000 })
afterEach(() => {
  fireEvent.pointerDown(document.body, { pointerType: 'mouse', isPrimary: true, clientX: 9999, clientY: 9999 })
  fireEvent.pointerCancel(document.body, { pointerType: 'mouse', isPrimary: true })
  cleanup()
})

type Kind = 'mouse' | 'touch'
const down = (el: Element, kind: Kind, x: number, y = 50) => { fireEvent.pointerDown(el, { pointerType: kind, isPrimary: true, clientX: x, clientY: y }); if (kind === 'touch') fireEvent.touchStart(el); fireEvent.mouseDown(el, { detail: 1, clientX: x, clientY: y }) }
const up = (el: Element, kind: Kind, x: number, y = 50) => { fireEvent.pointerUp(el, { pointerType: kind, isPrimary: true, clientX: x, clientY: y }); if (kind === 'touch') fireEvent.touchEnd(el); fireEvent.mouseUp(el, { detail: 1, clientX: x, clientY: y }) }
const click = (el: Element, x: number, y = 50) => fireEvent.click(el, { detail: 1, clientX: x, clientY: y })
const press = (el: Element, kind: Kind, x: number) => act(() => { down(el, kind, x); up(el, kind, x); click(el, x) })

let log: string[] = []
beforeEach(() => { log = [] })
/* the Input window's own ✕ card is drawn without AskCard and asks through the same body (`askcard` here for its layer alone: the real one
   takes its window's) */
function OwnCard({ onGo, onCancel }: { onGo: () => void; onCancel: () => void }) {
  const card = useRef<HTMLDivElement>(null)
  useQuestion(card, onCancel)
  return <div ref={card} className="askcard inped-xask" role="alertdialog" data-testid="ask"><button type="button" data-testid="go" onClick={onGo}>Close and lose them</button><button type="button" className="abtn primary" data-testid="keep">Keep editing</button></div>
}
function Page({ raise = 'click', own = false }: { raise?: 'click' | 'down' | 'up'; own?: boolean }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  const go = () => { log.push('go'); setAsk(false) }, cancel = () => { log.push('cancel'); setAsk(false) }, raiseIt = () => { if (!ask) setAsk(true) }
  return (
    <div>
      <button type="button" data-testid="del" ref={del} onClick={raise === 'click' ? raiseIt : undefined} onPointerDown={raise === 'down' ? raiseIt : undefined}
        onPointerUp={raise === 'up' ? raiseIt : undefined} onKeyDown={e => { if (e.key === 'Delete') raiseIt() }}>Delete</button>
      {ask && (own ? <OwnCard onGo={go} onCancel={cancel} /> : (
        <AskCard at={del.current} testid="ask" label="q" question="Delete this input for all 32 people?" onCancel={cancel}>
          <button type="button" className="abtn danger" data-testid="go" onClick={go}>Delete</button>
          <button type="button" className="abtn primary" data-testid="keep" onClick={cancel}>Keep</button>
        </AskCard>))}
    </div>
  )
}
const t = (id: string) => screen.getByTestId(id)
const seen = () => [!!screen.queryByTestId('ask'), log]
const later = (ms: number) => { clock += ms }

describe('the press that raised the question, made again on the card, answers nothing (D4347, D287 (3))', () => {
  for (const kind of ['mouse', 'touch'] as const) for (const raise of ['click', 'down', 'up'] as const) for (const own of [false, true])
    it(`${kind}, raised at ${raise}${own ? ', the Input window’s own card' : ''}: a double, a third and a fourth press on one spot; then one of its own answers`, () => {
      render(<Page raise={raise} own={own} />)
      press(t('del'), kind, 50); expect(seen(), 'the premise: it asks').toEqual([true, []])
      later(100); press(t('go'), kind, 52); expect(seen(), 'the second').toEqual([true, []])
      later(150); press(t('go'), kind, 52); expect(seen(), 'the third').toEqual([true, []])
      later(150); press(t('go'), kind, 51); expect(seen(), 'the fourth').toEqual([true, []])
      later(501); press(t('go'), kind, 51); expect(seen()).toEqual([false, ['go']])
    })
  for (const [x, ms, answers] of [[75, 100, true], [73, 100, false], [52, 499, false], [52, 501, true]] as const)
    it(`${x - 50} px from it, ${ms} ms after: ${answers ? 'Delete' : 'nothing'} (D4272, D4416)`, () => {
      render(<Page />)
      press(t('del'), 'touch', 50); later(ms); press(t('go'), 'touch', x)
      expect(seen()).toEqual(answers ? [false, ['go']] : [true, []])
    })
  it('the half second runs from when he can see the question, where the page was slow to draw it', () => {
    render(<Page />)
    act(() => { down(t('del'), 'touch', 50); up(t('del'), 'touch', 50) })
    later(300); act(() => { click(t('del'), 50) }); expect(seen()[0], 'the premise').toBe(true)
    later(300); press(t('go'), 'touch', 50); expect(seen()).toEqual([true, []])
  })
  it('a press off the card in between is its Keep, as before; the raising press made again off it, then on it, is still that press', () => {
    render(<Page />)
    press(t('del'), 'mouse', 50); later(100); press(t('del'), 'mouse', 51); expect(seen()).toEqual([true, []])
    later(100); press(t('go'), 'mouse', 51); expect(seen()).toEqual([true, []])
    later(100); press(document.body, 'mouse', 300); expect(seen()).toEqual([false, ['cancel']])
  })
})

describe('a press that is not it answers at once, as before', () => {
  it('a question the Delete key raised has no press to repeat', () => {
    render(<Page />)
    act(() => { fireEvent.keyDown(t('del'), { key: 'Delete' }) }); expect(seen()[0]).toBe(true)
    press(t('go'), 'mouse', 50); expect(seen()).toEqual([false, ['go']])
  })
  it('a finger where the mouse pressed', () => {
    render(<Page />)
    press(t('del'), 'mouse', 50); later(100); press(t('go'), 'touch', 50); expect(seen()).toEqual([false, ['go']])
  })
  for (const x of [90, 50]) it(`one on the card’s words first: the next is his own, ${x === 50 ? 'back where the raising press was' : 'on that spot'}`, () => {
    render(<Page />)
    press(t('del'), 'mouse', 50); later(100); press(t('ask'), 'mouse', 90); later(100); press(t('go'), 'mouse', x)
    expect(seen()).toEqual([false, ['go']])
  })
})

for (const own of [false, true]) it(`Enter held down on Delete: its repeat never presses an answer${own ? ' of the Input window’s own card' : ''}; pressed afresh it does`, () => {
  render(<Page own={own} />)
  act(() => { fireEvent.keyDown(t('del'), { key: 'Delete' }) })
  expect(fireEvent.keyDown(t('keep'), { key: 'Enter', repeat: true }), 'refused').toBe(false)
  expect(fireEvent.keyDown(t('keep'), { key: 'Enter' }), 'let through').toBe(true)
  expect(fireEvent.keyDown(t('keep'), { key: ' ' })).toBe(true)
})

/* THE SECOND PRESS BEGUN BEFORE THE CLICK THAT RAISES THE CARD (the blind pair's redesign, 29 Dec 26): the card's own Delete then stands under it */
describe('the second press began before Delete drew its question', () => {
  it.each([false, true])('the Input window\'s own card: %s. Its click answers nothing; a press of its own does', own => {
    render(<Page own={own} />)
    act(() => { down(t('del'), 'touch', 50); up(t('del'), 'touch', 50) }); later(160)
    act(() => { down(t('del'), 'touch', 52); click(t('del'), 50) })
    expect(seen(), 'the premise: it asks').toEqual([true, []])
    act(() => { up(t('go'), 'touch', 52); click(t('go'), 52) })
    expect(seen()).toEqual([true, []])
    later(600); press(t('go'), 'touch', 52)
    expect(seen()).toEqual([false, ['go']])
  })
  it('its click named, heard 0.06 s after the card came', () => {
    render(<Page />)
    const on = (type: string, el: Element, id: number) => act(() => { fireEvent(el, new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch',
      pointerId: id, isPrimary: true, button: 0, detail: type === 'click' ? 1 : 0, clientX: 50, clientY: 50 })) })
    on('pointerdown', t('del'), 1); later(60); on('pointerup', t('del'), 1); later(80)
    on('pointerdown', t('del'), 2); on('click', t('del'), 1)
    expect(seen(), 'the premise: it asks').toEqual([true, []])
    later(60); on('pointerup', t('go'), 2); on('click', t('go'), 2)
    expect(seen()).toEqual([true, []])
    later(600); press(t('go'), 'touch', 50)
    expect(seen(), 'a press of its own answers').toEqual([false, ['go']])
  })
})
