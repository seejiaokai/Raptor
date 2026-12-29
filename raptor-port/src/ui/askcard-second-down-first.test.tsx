// @vitest-environment jsdom
/* THE SECOND FINGER DOWN BEFORE THE FIRST TAP'S CLICK IS HEARD, ON A QUESTION'S ANSWER (the cause read of 29 Dec 26, chat 648;
   his design lesson 51: the second tap of a double tap presses nothing on what arrives). A finger's click is made only once
   the page has answered its touch, so on a busy page the second press's down, and sometimes its lift, are heard before the
   first press's click (measured in Chromium: the page busy 0.2 to 0.4 s at the first press). The eater asked the NEWEST press
   whether it had let go and was still being heard: the newest was the second one, still down, so nothing was armed and its
   click pressed what arrived under the finger. The answer is the press whose click answered (ui/presses.ts); a press already
   down by then, at its place and of its kind, is its second tap and the rest of it is eaten. */
import { useRef, useState } from 'react'
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { AskCard, eatAnswerTwin, resetAnswerTwin } from './AskCard'
import { withThird } from '../test-support/msq-world'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()

afterEach(() => {
  resetAnswerTwin()
  act(() => { discardStanding()?.answer(false) })
  cleanup()
  document.body.innerHTML = ''
})

const ptr = (type: string, x: number, y: number, id: number, kind = 'touch') =>
  new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: id, pointerType: kind, isPrimary: true, button: 0 })
const clickAt = (x: number, y: number) => new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y, button: 0 })
const send = (el: Element, e: Event) => act(async () => { el.dispatchEvent(e) })

async function setup() {
  const form = document.createElement('div')
  form.innerHTML = '<input id="box" value="typed">'
  document.body.appendChild(form)
  const at = document.createElement('button'); at.id = 'at'; document.body.appendChild(at)
  const under = document.createElement('button'); under.id = 'under'; document.body.appendChild(under)
  let underPressed = 0
  under.addEventListener('click', () => { underPressed++ })
  render(<DiscardCard />)
  let answer: boolean | null = null
  await act(async () => { void askDiscard({ forms: [{ name: 'Add a person', open: () => true, el: () => form }], at }).then(a => { answer = a }) })
  expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
  return { under, pressed: () => underPressed, answer: () => answer }
}
const goBtn = () => document.querySelector<HTMLElement>('[data-testid="discard-go"]')!

describe('the second finger down on the answer before the first tap\'s click is heard', () => {
  it('its lift and its click, heard once the card has gone, press nothing on what arrived (Chromium\'s order)', async () => {
    const s = await setup(), go = goBtn()
    await send(go, ptr('pointerdown', 100, 100, 2)); await send(go, ptr('pointerup', 100, 100, 2))
    await send(go, ptr('pointerdown', 101, 100, 3))
    await send(go, clickAt(100, 100))
    expect(s.answer(), 'the first tap answered').toBe(true)
    await send(s.under, ptr('pointerup', 101, 100, 3))
    await send(s.under, clickAt(101, 100))
    expect(s.pressed(), 'the second tap eaten').toBe(0)
  })
  it('its lift heard before the first click too: its click, heard once the card has gone, presses nothing', async () => {
    const s = await setup(), go = goBtn()
    await send(go, ptr('pointerdown', 100, 100, 2)); await send(go, ptr('pointerup', 100, 100, 2))
    await send(go, ptr('pointerdown', 101, 100, 3)); await send(go, ptr('pointerup', 101, 100, 3))
    await send(go, clickAt(100, 100))
    expect(s.answer(), 'the first tap answered').toBe(true)
    await send(s.under, clickAt(101, 100))
    expect(s.pressed(), 'the second tap eaten').toBe(0)
  })
  /* (a tap's own mouse events come with its click; a box come under the finger took the keys, and a phone's keyboard came up) */
  it('lifted before the first click too: the mouse press its tap makes is refused, so what came takes no keys', async () => {
    const s = await setup(), go = goBtn()
    await send(go, ptr('pointerdown', 100, 100, 2)); await send(go, ptr('pointerup', 100, 100, 2))
    await send(go, ptr('pointerdown', 101, 100, 3)); await send(go, ptr('pointerup', 101, 100, 3))
    await send(go, clickAt(100, 100))
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true, detail: 1, clientX: 101, clientY: 100, button: 0 })
    await send(s.under, down)
    await send(s.under, clickAt(101, 100))
    expect([down.defaultPrevented, s.pressed()]).toEqual([true, 0])
  })
  it('the tap after that double tap is an ordinary one', async () => {
    const s = await setup(), go = goBtn()
    await send(go, ptr('pointerdown', 100, 100, 2)); await send(go, ptr('pointerup', 100, 100, 2))
    await send(go, ptr('pointerdown', 101, 100, 3)); await send(go, ptr('pointerup', 101, 100, 3))
    await send(go, clickAt(100, 100))
    await send(s.under, clickAt(101, 100))
    expect(s.pressed()).toBe(0)
    await send(s.under, ptr('pointerdown', 100, 100, 4)); await send(s.under, ptr('pointerup', 100, 100, 4)); await send(s.under, clickAt(100, 100))
    expect(s.pressed(), 'the next press counts').toBe(1)
  })
})

/* THE CARD ITSELF RAISED BY THE FIRST TAP'S CLICK, the second finger already down (the same day; D4347, D287 (3): a question is answered by a press
   of its own). `useOffCard` watched for a press going DOWN, and this one was down before there was a card: on a short screen, where the card's own
   Delete stands over the button that raised it, the second tap's click deleted. */
function Asks({ log }: { log: string[] }) {
  const [ask, setAsk] = useState(false)
  const del = useRef<HTMLButtonElement>(null)
  const gone = (what: string) => { log.push(what); setAsk(false) }
  return (
    <div>
      <button type="button" id="del" ref={del} onClick={() => { log.push('ask'); setAsk(true) }}>Delete</button>
      {ask && (
        <AskCard at={del.current} testid="ask" label="Delete Hex?" question="Delete Hex?" onCancel={() => gone('cancel')}>
          <button type="button" id="yes" className="abtn danger" onClick={() => gone('deleted')}>Delete</button>
          <button type="button" className="abtn primary" onClick={() => gone('kept')}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}
const by = (id: string) => document.getElementById(id)!
const tapOn = async (el: Element, id: number, x = 100) => { await send(el, ptr('pointerdown', x, 100, id)); await send(el, ptr('pointerup', x, 100, id)); await send(el, clickAt(x, 100)) }

describe('the second finger down before the first tap\'s click raises a question card', () => {
  for (const lifted of [false, true]) {
    const raised = async () => {
      const log: string[] = []
      render(<Asks log={log} />)
      await send(by('del'), ptr('pointerdown', 100, 100, 2)); await send(by('del'), ptr('pointerup', 100, 100, 2))
      await send(by('del'), ptr('pointerdown', 101, 100, 3))
      if (lifted) await send(by('del'), ptr('pointerup', 101, 100, 3))
      await send(by('del'), clickAt(100, 100))
      expect(log, 'the premise: the first tap raised the card').toEqual(['ask'])
      return log
    }
    /* (a finger's lift goes to what it went down on, its click to what stands there by then) */
    const rest = async (on: Element) => { if (!lifted) await send(by('del'), ptr('pointerup', 101, 100, 3)); await send(on, clickAt(101, 100)) }
    const when = lifted ? 'down and lifted' : 'still down'
    it(`${when}: its click on the card's own Delete, come under the finger, answers nothing; a press of its own half a second on does`, async () => {
      const log = await raised()
      await rest(by('yes'))
      expect(log, 'the card stands, unanswered').toEqual(['ask'])
      await act(async () => { await new Promise(r => setTimeout(r, 520)) })
      await tapOn(by('yes'), 4)
      expect(log).toEqual(['ask', 'deleted'])
    })
    it(`${when}: its click on the button that raised the card asks nothing twice, and the card stands; the tap after it, off the card, is its Cancel as ever`, async () => {
      const log = await raised()
      await rest(by('del'))
      expect(log).toEqual(['ask'])
      expect(document.querySelector('[data-testid="ask"]'), 'the card stands').not.toBeNull()
      await tapOn(by('del'), 4)
      expect(log).toEqual(['ask', 'cancel'])
    })
    it(`${when}: a third tap at once, on the card, answers nothing either; one at another place answers`, async () => {
      const log = await raised()
      await rest(by('yes'))
      await tapOn(by('yes'), 4)
      expect(log, 'the raising press made again').toEqual(['ask'])
      await tapOn(by('yes'), 5, 200)
      expect(log).toEqual(['ask', 'deleted'])
    })
  }
})

/* WHAT HE PRESSED GONE ONLY AFTER THE SECOND FINGER LIFTED FROM IT: its lift falls on the control it went down on, its click on what came */
describe('the second press is watched until its click, not its lift alone', () => {
  for (const goes of [true, false]) it(goes ? 'the control gone between its lift and its click: it presses nothing on what came' : 'the control still there at its click: pressed as ever', async () => {
    document.body.innerHTML = '<button id="here"></button><button id="came"></button>'
    const here = by('here'), came = by('came'), pressed: string[] = []
    let first = true
    here.addEventListener('click', () => { if (first) { first = false; eatAnswerTwin() } else pressed.push('here') })
    came.addEventListener('click', () => { pressed.push('came') })
    await send(here, ptr('pointerdown', 100, 100, 2)); await send(here, ptr('pointerup', 100, 100, 2))
    await send(here, ptr('pointerdown', 101, 100, 3))
    await send(here, clickAt(100, 100))
    await send(here, ptr('pointerup', 101, 100, 3))
    if (goes) here.remove()
    await send(goes ? came : here, clickAt(101, 100))
    expect(pressed).toEqual(goes ? [] : ['here'])
  })
})

/* A PRESS THE APP ATE, A PRESS TAKEN AWAY, AND ONE STARTED MEANWHILE (both blind reads of the first build, 29 Dec 26) */
describe('the card, a press the app ate, and other orders', () => {
  const dbl = async (el: Element, id: number, x = 100) => { await send(el, ptr('pointerdown', x, 100, id)); await send(el, ptr('pointerup', x, 100, id)) }
  const named = (id: number, x = 100) => new PointerEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: 100, button: 0, pointerId: id, pointerType: 'touch' })
  it('Delete tapped twice (the second eaten, no click of it), then the answer tapped twice: its second tap presses nothing', async () => {
    const log: string[] = []
    render(<Asks log={log} />)
    await tapOn(by('del'), 2)
    expect(log).toEqual(['ask'])
    await dbl(by('yes'), 3)
    await act(async () => { await new Promise(r => setTimeout(r, 520)) })
    await tapOn(by('yes'), 4)
    expect(log, 'the premise: the answer').toEqual(['ask', 'deleted'])
    await tapOn(by('del'), 5)
    expect(log).toEqual(['ask', 'deleted'])
  })
  it('a touch cancelled between the press and its click: an immediate second tap does not answer the card', async () => {
    const log: string[] = []
    render(<Asks log={log} />)
    await dbl(by('del'), 2)
    await send(by('del'), ptr('pointerdown', 100, 100, 3)); await send(by('del'), ptr('pointercancel', 100, 100, 3))
    await send(by('del'), clickAt(100, 100))
    expect(log, 'the premise: the card is up').toEqual(['ask'])
    await tapOn(by('yes'), 4)
    expect(log).toEqual(['ask'])
  })
  it('both taps lifted, the card up, a fresh press down on Cancel: the outstanding click does not answer it, and Cancel does', async () => {
    const log: string[] = []
    render(<Asks log={log} />)
    await dbl(by('del'), 2); await dbl(by('del'), 3)
    await send(by('del'), named(2))
    expect(log).toEqual(['ask'])
    const keep = by('yes').nextElementSibling!
    await send(keep, ptr('pointerdown', 220, 100, 4))
    await send(by('yes'), named(3))
    expect(log).toEqual(['ask'])
    await send(keep, ptr('pointerup', 220, 100, 4)); await send(keep, named(4, 220))
    expect(log).toEqual(['ask', 'kept'])
  })
  it('the second press already down on a question standing in front, as a card comes up behind it: it is that question\'s, and answers it (D3292)', async () => {
    const log: string[] = []
    render(<><Asks log={log} /><div className="upconf-pop"><button type="button" id="oil" onClick={() => { log.push('oil') }}>Yes</button></div></>)
    await dbl(by('del'), 2)
    await send(by('oil'), ptr('pointerdown', 300, 100, 3))
    await send(by('del'), named(2))
    expect(log, 'the premise: the card is up').toEqual(['ask'])
    await send(by('oil'), ptr('pointerup', 300, 100, 3)); await send(by('oil'), named(3, 300))
    expect(log).toEqual(['ask', 'oil'])
  })
  it('a mouse pressed on the words of the card and taken away between the press that answers and its click: the second tap still presses nothing', async () => {
    const s = await setup(), go = goBtn(), words = document.querySelector('[data-testid="discard-card"]')!
    await dbl(go, 2)
    await send(words, ptr('pointerdown', 600, 600, 1, 'mouse')); await send(words, ptr('pointercancel', 600, 600, 1, 'mouse'))
    await send(go, clickAt(100, 100))
    expect(s.answer()).toBe(true)
    await dbl(s.under, 3); await send(s.under, clickAt(100, 100))
    expect(s.pressed()).toBe(0)
  })
  /* (the page stood still for a second: he tapped, saw nothing and tapped again; the browser names neither click. The second reads of 29 Dec 26) */
  for (const [say, second, hears] of [['0.7 s apart, heard in one moment', 1700, [1750, 1750]], ['0.25 s apart, the second heard a second late', 1250, [1000, 2000]]] as const)
  it(`two taps lifted ${say}, the clicks not named: the second does not answer the card the first one raised`, async () => {
    let clock = 0
    const now = vi.spyOn(performance, 'now').mockImplementation(() => clock)
    try {
      const log: string[] = []
      render(<Asks log={log} />)
      for (const [id, made, hear] of [[3, 1000, hears[0]], [4, second, hears[1]]] as const) for (const t of ['pointerdown', 'pointerup']) {
        clock = hear
        await send(by('del'), Object.defineProperty(ptr(t, 100, 100, id), 'timeStamp', { value: made }))
      }
      clock += 5
      await send(by('del'), clickAt(100, 100))
      expect(log).toEqual(['ask'])
      await send(by('yes'), clickAt(100, 100))
      expect(log).toEqual(['ask'])
    } finally { now.mockRestore() }
  })
  /* (his iPhone, measured 29 Dec 26: the click carries its finger's own number and calls itself a mouse's. The second tap 0.7 s on and 4 px aside, on a
     page busy meanwhile: guessed at, the first click went to the second press and the second answered the card unseen) */
  it('two taps 0.7 s apart, the second 4 px aside, the clicks named by the finger\'s number but called a mouse\'s: the second does not answer the card', async () => {
    let clock = 0
    const now = vi.spyOn(performance, 'now').mockImplementation(() => clock)
    try {
      const log: string[] = []
      render(<Asks log={log} />)
      const ios = (id: number, x: number) => new PointerEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: 100, button: 0, pointerId: id, pointerType: 'mouse' })
      for (const [id, made, x] of [[-11, 1000, 100], [-13, 1700, 104]] as const) for (const t of ['pointerdown', 'pointerup']) {
        clock = made
        await send(by('del'), Object.defineProperty(ptr(t, x, 100, id), 'timeStamp', { value: made }))
      }
      clock += 5
      await send(by('del'), ios(-11, 100))
      expect(log, 'the premise: the first tap raised the card').toEqual(['ask'])
      await send(by('yes'), ios(-13, 104))
      expect(log).toEqual(['ask'])
    } finally { now.mockRestore() }
  })
  it('three taps before the click that raises the card: neither the second\'s click nor the third\'s answers it', async () => {
    const log: string[] = []
    render(<Asks log={log} />)
    for (const id of [2, 3, 4]) await dbl(by('del'), id)
    for (const id of [2, 3, 4]) await send(by(id === 2 ? 'del' : 'yes'), named(id))
    expect(log).toEqual(['ask'])
  })
  /* (the fifth reads of 29 Dec 26, both blind: the middle tap 4 px aside was dropped before the run was followed, so the third press was given the
     first one's click, the first two were passed over, nothing was refused and the next click pressed the card's Delete) */
  it('three quick taps, the middle one 4 px aside and the last slid 4 px, the last two heard late, the clicks not named: only the first asks', async () => {
    let clock = 0
    const now = vi.spyOn(performance, 'now').mockImplementation(() => clock)
    try {
      const log: string[] = []
      render(<Asks log={log} />)
      for (const [id, made, hear, x, lx] of [[3, 1000, 1060, 100, 100], [4, 1300, 2000, 104, 104], [5, 1600, 2000, 100, 104]] as const) for (const t of ['pointerdown', 'pointerup'] as const) {
        clock = hear
        await send(by('del'), Object.defineProperty(ptr(t, t === 'pointerup' ? lx : x, 100, id), 'timeStamp', { value: t === 'pointerup' ? made + 60 : made }))
      }
      clock += 10
      await send(by('del'), clickAt(100, 100))
      expect(log, 'the premise: the first tap raised the card').toEqual(['ask'])
      await send(by('yes'), clickAt(104, 100)); await send(by('yes'), clickAt(100, 100))
      expect(log).toEqual(['ask'])
    } finally { now.mockRestore() }
  })
})
