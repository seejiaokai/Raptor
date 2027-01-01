// @vitest-environment jsdom
/* WHAT ACTS WITHOUT A FIRST PRESS OF ITS OWN, beside "Discard what you typed?" (his D4942; a code read, 1 Jan 27; the design:
   docs/superpowers/plans/2027-01-01-question-stays-shield-design.md). The guard ate presses, each from its going down; a control acts on a click, a mouse's down, a menu
   press or a drag, and those come too of a press held since before the question, of a second mouse button while one is held (the browser sends no second
   down), and of a second finger. Now what is beside the question is refused by where it lands. Every other question card is as it was. */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ACCT, signInAs, signOut, withThird } from '../test-support/msq-world'
import { $, app, doing, escape, goAdmin, goInputsCal, guardTeardown, press, settle, tap, tid, typeIn } from '../test-support/msq-guard-testkit'
import { bellOpen, fileFor, keyPress } from '../test-support/msq-guard-drops-kit'
import { accountById } from '../state/accounts'
import { noticesFor } from '../state/notices'
import { PLANPUCKS } from '../state/plan'
import { _timelineEntries } from '../undo/timeline'
import { AskCard, resetAnswerTwin } from './AskCard'
import { DiscardCard } from './DiscardCard'
import { askDiscard, discardStanding } from './discard'
import { closeBellList } from './topstate'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const pointed = document.elementFromPoint
type One = Partial<PointerEventInit>
/** one event of a mouse, button 0, unless said; was it refused? */
async function send(type: string, el: Element, o: One = {}) {
  const e = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 210, clientY: 580, detail: /click|mouse/.test(type) ? 1 : 0, ...o })
  await act(async () => { el.dispatchEvent(e) })
  return e.defaultPrevented
}
const finger = (id: number): One => ({ pointerId: id, pointerType: 'touch', isPrimary: id === 7 })
const key = (k: string) => act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
const card = () => tid('discard-card')

describe('any control beside it', () => {
  const made: Element[] = []
  afterEach(() => { act(() => { discardStanding()?.answer(false) }); resetAnswerTwin(); cleanup(); for (const n of made.splice(0)) n.remove() })
  const HEARS = ['pointerdown', 'pointerup', 'pointercancel', 'mousedown', 'click', 'auxclick', 'dblclick', 'contextmenu', 'dragstart', 'drop']
  /** a thing on the page, and all it hears */
  function make(tag: string, cls = '') {
    const el = document.createElement(tag); el.className = cls; document.body.append(el); made.push(el)
    const heard: string[] = []; for (const t of HEARS) el.addEventListener(t, () => heard.push(t))
    return { el, heard }
  }
  const ask = () => act(async () => { const form = make('div').el as HTMLElement; void askDiscard({ forms: [{ name: 'Ranger', open: () => true, el: () => form }], at: null }) })
  const words = () => card()!.querySelector('.askcard-q')!

  it('a button held since before it, let go on that button: not pressed, and a drag begun then ends with no drop', async () => {
    render(<DiscardCard />); const b = make('button')
    await send('pointerdown', b.el); await send('mousedown', b.el); await ask(); expect(card(), 'premise').not.toBeNull(); b.heard.length = 0
    await send('pointerup', b.el); await send('click', b.el)
    expect([b.heard.includes('pointerup'), b.heard.includes('click'), !!card()]).toEqual([false, false, true])
  })
  it('a tick box held by its words: not ticked', async () => {
    render(<DiscardCard />); const l = make('label').el, box = document.createElement('input'); box.type = 'checkbox'; l.append(box)
    await send('pointerdown', l); await ask(); await send('pointerup', l); await send('click', l)
    expect([box.checked, !!card()]).toEqual([false, true])
  })
  it('a mouse button held on its words and another pressed beside it: no click, no keys taken, no menu, no drag', async () => {
    render(<DiscardCard />); const b = make('button'); await ask()
    await send('pointerdown', words(), { button: 2 })
    for (const t of ['mousedown', 'click', 'auxclick', 'dblclick', 'contextmenu', 'dragstart', 'drop']) expect(await send(t, b.el), t).toBe(true)
    expect([b.heard, !!card(), document.activeElement === tid('discard-stay')]).toEqual([[], true, true])
  })
  it('a second finger, one resting on it: nothing beside it hears it land, but a window’s own bar, which it still moves (D3288)', async () => {
    render(<DiscardCard />); const b = make('div'), bar = make('div', 'win-bar'), head = make('div', 'bidsheet-hd'); await ask()
    await send('pointerdown', words(), finger(7))
    await send('pointerdown', b.el, finger(8)); await send('pointerdown', bar.el, finger(9)); await send('pointerdown', head.el, finger(10))
    expect([b.heard, bar.heard, head.heard, !!card()]).toEqual([[], ['pointerdown'], ['pointerdown'], true])
  })
  it('what the keys or the app itself press is heard as ever, and so is all of it once it is answered', async () => {
    render(<DiscardCard />); const b = make('button'); await ask()
    await send('click', b.el, { detail: 0 }); expect(b.heard).toEqual(['click'])
    await send('pointerdown', tid('discard-stay')!); await send('pointerup', tid('discard-stay')!); await send('click', tid('discard-stay')!); expect(card()).toBeNull()
    b.heard.length = 0; for (const t of ['pointerdown', 'mousedown', 'pointerup', 'click']) await send(t, b.el, { clientX: 700, clientY: 90 })   // (not where he answered: that spot is the twin rule's)
    expect(b.heard).toEqual(['pointerdown', 'mousedown', 'pointerup', 'click'])
  })
  it('a question standing in front of it keeps its own presses (D3292)', async () => {
    render(<DiscardCard />); const front = make('div', 'upconf-pop'), yes = document.createElement('button'); let n = 0
    yes.addEventListener('click', () => { n++ }); front.el.append(yes); await ask(); await send('click', yes); expect(n).toBe(1)
  })
  it('every other question card: a second mouse button and a second finger beside it are as they were', async () => {
    const b = make('button'); render(<AskCard at={null} testid="ask" label="q" question="Delete Hex?" onCancel={() => {}}><button type="button" className="abtn primary">Keep</button></AskCard>)
    await send('pointerdown', tid('ask')!, { button: 2 }); await send('mousedown', b.el); await send('click', b.el); await send('pointerdown', b.el, finger(8))
    expect(b.heard).toEqual(['mousedown', 'click', 'pointerdown'])
  })
})

describe('in the app', () => {
  withThird()
  afterEach(async () => { document.elementFromPoint = pointed; act(() => { discardStanding()?.answer(false) }); await guardTeardown() })
  /* Ranger's row open, his sign-in and role changed */
  async function row() {
    await app('saber'); await goAdmin()
    await press($(`#accList .acc-row[data-person="${accountById(ACCT.ranger)!.pid}"] .acc-tap`))
    await typeIn('#accEdName', 'updated@mail'); await typeIn('#accEdRole', 'admin')
  }
  const record = () => { const a = accountById(ACCT.ranger)!; return [a.name, a.role, a.on, _timelineEntries().length] }

  it('"Save" held, the question raised by Escape, let go: nothing is saved, and his words are kept', async () => {
    await row(); const before = record(), b = $('#accEdSave')!
    await send('pointerdown', b); await send('mousedown', b); await escape(); expect(card(), 'premise').not.toBeNull()
    await send('pointerup', b); await send('mouseup', b); await send('click', b); await settle()
    expect([record(), !!card(), ($('#accEdName') as HTMLInputElement).value]).toEqual([before, true, 'updated@mail'])
  })
  it('the right button held on its words, "Suspend" pressed with the left: nobody is suspended', async () => {
    await row(); await escape(); const before = record(), b = $('#accEdOnOff')!; expect(b.textContent).toBe('Suspend')
    await send('pointerdown', card()!.querySelector('.askcard-q')!, { button: 2, buttons: 2 })
    await send('mousedown', b); await send('mouseup', b); await send('click', b); await send('pointerup', b, { button: 2 }); await settle()
    expect([record(), !!card()]).toEqual([before, true])
  })
  /* a question in the bell's list, his row hidden by a search */
  async function inBell() {
    signInAs('saber'); const pid = accountById(ACCT.saber)!.pid
    signInAs('hunter'); const item = await fileFor(pid, 'LL', '2026-07-28'); signOut()
    await row(); await typeIn('#accFind', 'zzz'); expect($('#accEdName'), 'premise: hidden').toBeNull()
    await bellOpen(); await press(tid('bell-line-' + noticesFor(pid).find(n => n.iid === String(item.iid))!.id))
    expect(!!card()?.closest('.bell-list'), 'premise: it hangs in the list').toBe(true)
  }
  const seen = () => [!!tid('bell-list'), !!card(), !!discardStanding(), ($('#accFind') as HTMLInputElement).value]
  it('End pressed in a question with long names, in the bell’s list: the names scroll, the list and the question stay', async () => {
    await inBell(); const sub = card()!.querySelector<HTMLElement>('.askcard-sub')!
    Object.defineProperties(sub, { clientHeight: { value: 10 }, scrollHeight: { value: 40 } })
    await key('End'); await settle(); expect(seen()).toEqual([true, true, true, 'zzz'])
  })
  it('the list shut by another road: the question goes with it, his search and the page left as they are; "Keep editing" itself brings his row back', async () => {
    await inBell(); await doing(() => closeBellList()); await settle(); expect(seen()).toEqual([false, false, false, 'zzz'])
    await keyPress($('#topnav [data-page="quals"]'), 'the Quals tab'); await press(tid('discard-stay')); await settle()
    expect([card(), ($('#accFind') as HTMLInputElement).value, ($('#accEdName') as HTMLInputElement | null)?.value]).toEqual([null, '', 'updated@mail'])
  })
  it('one finger on the question, a second dragging a person out of a note on the day beside: the note keeps them', async () => {
    await app(); await goInputsCal('member'); await tap($('[data-icday="2026-07-15"]'), '15')
    const old = new Set(PLANPUCKS.map(n => n.id))
    await press($('#icAddPuck')); await press($('#icNewNotePpl')); await press($('.ic-pickp:not(.already)')); await press($('#icPickOk'))
    const id = PLANPUCKS.find(n => !old.has(n.id))!.id, saved = () => JSON.stringify(PLANPUCKS.find(n => n.id === id))
    const before = [saved(), _timelineEntries().length]
    await keyPress($('#inGear'), 'settings'); await press(tid('iset-memberfile')); await typeIn('[data-testid="iset-lead"]', '10'); await press(tid('win-inputsset-x'))
    const words = card()!.querySelector('.askcard-sub')!, chip = tid('idy-note-' + id)!.querySelector('.ic-secpk:not(.ic-secpk-gap)')!, bar = tid('win-inputsday')!.querySelector('.win-bar')!
    document.elementFromPoint = (_x, y) => (y < 260 ? bar : chip)
    await send('pointerdown', words, { ...finger(7), clientX: 795, clientY: 200 })
    for (const [t, y] of [['pointerdown', 310], ['pointermove', 240], ['pointerup', 240]] as const) await send(t, chip, { ...finger(8), clientX: 150, clientY: y })
    await send('pointerup', words, { ...finger(7), clientX: 795, clientY: 200 }); await settle()
    expect([[saved(), _timelineEntries().length], !!card()]).toEqual([before, true])
  })
})
