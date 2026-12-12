// @vitest-environment jsdom
/* PRESSING SAVE CLOSES "CLOSE IT AND LOSE THEM?" FROM A HELD WINDOW TOO (his D3287, 4 Dec 26; the read he called, D3291).
   Written by the read's fresh Opus (chat 276) — the test its brief asked for, adopted whole: `save()` answers the ✕ card
   on its first line, ahead of `if (held || undecided()) return`, and until now only the `undecided()` half had a test.
   Held across his own move at midnight (the controls stay live — msq-pick-windows.test.tsx heldAtMidnight; a pick's hold
   greys Save, so this return cannot be reached from that hold). Save by the keyboard (a detail-0 click) closes the ✕
   card, saves nothing, keeps his words, the window stays held; ✕ asks again. Seen FAILING by the host on the build
   before the fix (`e202bbe45`: the card stayed up), passing on `212d2c777`. */
import { it, expect, afterEach, beforeEach } from 'vitest'
import { fireEvent, act } from '@testing-library/react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld, signInAs, PID, on, moveMan, pastMidnight } from '../test-support/msq-world'
import { notify } from '../state/store'
import { InputEditor } from './InputWindow'
import { INPEDIT, setInpEdit } from './pops'
import { setPage, setInpView } from '../state/view'
import { INPUTS } from '../engine/inputs'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

useMsqWorld()
let host: HTMLDivElement, root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
beforeEach(() => { host = document.createElement('div'); document.body.append(host); root = createRoot(host) })
afterEach(async () => { await act(async () => { root.unmount(); setInpEdit(null) }); host.remove() })

it('a held window (his move at midnight): ✕ card up, the keys on Save → card closed, nothing saved, words kept, ✕ asks again', async () => {
  on(15, 23, 57)
  signInAs('saber')
  expect(moveMan(PID.hunter, 'u149')).toMatchObject({ ok: true })
  signInAs('hunter')
  setPage('inputs'); setInpView('cal')
  await act(async () => { root.render(<InputEditor />) })
  await act(async () => { setInpEdit(INPUTS[0]); notify() })
  await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'UNSAVED-WORDS' } }) })
  await act(async () => { pastMidnight() })
  await act(async () => { notify() })
  expect($('[data-testid="inped-moveband"]'), 'premise: held at midnight').not.toBeNull()
  const x = $('[data-testid="win-inputedit-x"]')
  expect(x, 'premise: the window is a window with its ✕').not.toBeNull()
  await act(async () => { x!.focus(); x!.click() })
  expect($('[data-testid="inped-escask"]'), 'premise: ✕ asks "Close it and lose them?"').not.toBeNull()
  const was = INPEDIT, list = JSON.stringify(INPUTS)
  await act(async () => { $('#inpEditSave')!.focus(); $('#inpEditSave')!.click() })
  expect($('[data-testid="inped-escask"]'), 'Save answers the card even from a held window').toBeNull()
  expect(INPEDIT, 'the window stays').toBe(was)
  expect(JSON.stringify(INPUTS), 'nothing saved').toBe(list)
  expect(($('#inpEditRmk') as HTMLInputElement).value, 'his words kept').toBe('UNSAVED-WORDS')
  expect($('[data-testid="inped-moveband"]'), 'still held, its band says why').not.toBeNull()
  await act(async () => { $('[data-testid="win-inputedit-x"]')!.click() })
  expect($('[data-testid="inped-escask"]'), '✕ asks again').not.toBeNull()
})
