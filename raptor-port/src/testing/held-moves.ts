/* A MADE-UP PRESS AND ITS MOVES SAY WHICH BUTTON IS DOWN, as a browser's do (his D4980, D4981; 2 Jan 27). Loaded into every test file of both suites
   (src/testing/marks-guard.ts). A real mouse that drags reports its button with every move, and the app now reads it (ui/holds.ts: a move with no
   button down says that the let-go was missed, so what is carried is put back). Some 75 test files make their moves by hand and never said it: to the
   app each of them let go at the first move.

   ONLY WHERE THE TEST LEFT IT OUT, and only between a press and its lift: a test that writes `buttons` itself, 0 above all, is believed. What any test
   expects is untouched. Never part of the app.
   And no press outlives its test: a finger one test never lifted is not held in the next. */
import { afterEach } from 'vitest'
import { resetHolds } from '../ui/holds'

let down = false
if (typeof window !== 'undefined') {
  const w = window as unknown as Record<string, new (type: string, init?: Record<string, unknown>) => Event>
  for (const name of ['MouseEvent', 'PointerEvent']) {
    const Real = w[name]
    if (!Real) continue
    const Said: typeof Real = new Proxy(Real, {
      construct: (T, [type, init]: [string, Record<string, unknown> | undefined], N) =>
        Reflect.construct(T, (type === 'pointerdown' || (type === 'pointermove' && down)) && init && init.buttons === undefined ? [type, { ...init, buttons: type === 'pointerdown' ? [1, 4, 2, 8, 16, 32][(init.button as number) ?? 0] ?? 1 : 1 }] : [type, init], N === Said ? T : N) as object,
    })
    w[name] = Said
    ;(globalThis as unknown as typeof w)[name] = Said
  }
  window.addEventListener('pointerdown', () => { down = true }, true)
  for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, () => { down = false }, true)
  afterEach(() => { down = false; resetHolds() })
}
