// @vitest-environment jsdom
/* A row of the schedule carried by its grip, and the page goes out of sight with no `blur` of the window (another app or another tab on a phone): it goes back. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { wireRowDrag } from './rowdrag'
import { setSession } from '../state/auth'

const SNAP = JSON.stringify(DAYS)
let host: HTMLElement, off: () => void
const send = (type: string, el: EventTarget) => el.dispatchEvent(new PointerEvent(type, {
  bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1 }))
const hide = (is: boolean) => Object.defineProperty(document, 'hidden', { configurable: true, value: is })

beforeEach(() => {
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d))
  setSession({ user: 'a', role: 'admin' } as any)
  document.body.innerHTML = '<div id="host"></div>'
  host = document.getElementById('host')!
  off = wireRowDrag(host)
})
afterEach(() => { off(); Reflect.deleteProperty(document, 'hidden') })

describe('the page out of sight, the window saying nothing of its keys', () => {
  const WAYS: [string, boolean, () => void][] = [
    ['hidden, and in sight again', true, () => {
      hide(true); document.dispatchEvent(new Event('visibilitychange'))
      hide(false); document.dispatchEvent(new Event('visibilitychange'))
    }],
    ['put away by the browser', true, () => { window.dispatchEvent(new Event('pagehide')) }],
    ['nothing at all: the control, the let-go drops it', false, () => {}],
  ]
  it.each(WAYS)('%s', (_how, back, go) => {
    const di = DAYS.findIndex((d: any) => (d.allhands || []).length > 1), was = JSON.stringify(DAYS[di].allhands)
    host.innerHTML = [0, 1].map(i => `<div class="sb-arow" data-move="mv:p.${di}.${i}"><span class="sb-grip">g</span></div>`).join('')
    const [a, b] = [...host.querySelectorAll('.sb-grip')]
    send('pointerdown', a!); send('pointermove', b!)
    expect(host.querySelectorAll('.rowdrop').length, 'the premise: carried over the other row').toBe(1)
    go()
    send('pointermove', b!); send('pointerup', document)
    expect(JSON.stringify(DAYS[di].allhands) === was, 'the rows stand as they did').toBe(back)
  })
})
