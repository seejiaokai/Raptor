// @vitest-environment jsdom
/* A browser that never says which button is down, at the press or at a move (whether a remote, locked-down one is such is not known): a mouse's drag still drops. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { wireRowDrag } from './rowdrag'
import { setSession } from '../state/auth'

const SNAP = JSON.stringify(DAYS)
let host: HTMLElement, off: () => void
beforeEach(() => {
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d))
  setSession({ user: 'a', role: 'admin' } as any)
  document.body.innerHTML = '<div id="host"></div>'
  host = document.getElementById('host')!
  off = wireRowDrag(host)
})
afterEach(() => off())

it.each([1, 0])('the press and every move say buttons = %i: the row let go over another is moved', said => {
  const di = DAYS.findIndex((d: any) => (d.allhands || []).length > 1), was = DAYS[di].allhands.map((x: any) => x.prog)
  host.innerHTML = [0, 1].map(i => `<div class="sb-arow" data-move="mv:p.${di}.${i}"><span class="sb-grip">g</span></div>`).join('')
  const [a, b] = [...host.querySelectorAll('.sb-grip')]
  const send = (type: string, el: EventTarget, buttons: number) => el.dispatchEvent(new PointerEvent(type, {
    bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons }))
  send('pointerdown', a!, said); send('pointermove', b!, said); send('pointerup', document, 0)
  expect(DAYS[di].allhands.map((x: any) => x.prog)).toEqual([was[1], was[0], ...was.slice(2)])
})
