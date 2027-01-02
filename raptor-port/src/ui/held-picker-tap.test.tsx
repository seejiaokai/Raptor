// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { PeoplePick } from './PeoplePick'
import { initStore, setSession } from '../state/store'
import { setMe } from '../state/auth'
import { storeBackend } from '../engine/hooks'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

it.each(['mouse', 'touch'])('%s: a release ends the sweep without affecting the next pass or tap', async kind => {
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
  initStore()
  setSession({ user: 'stiff', role: 'admin' })
  setMe('stiff')
  const form = document.createElement('div')
  document.body.append(form)
  const root = createRoot(form)
  const change = vi.fn()
  function Form() {
    const [ids, setIds] = useState(['stiff'])
    return <PeoplePick people={ids} several type="Meeting" onChange={(p, many) => { change(p, many); setIds(p) }} />
  }
  const original = document.elementFromPoint
  const send = async (where: Element, type: string, x: number, buttons: number, id = 1) => act(async () => {
    const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 120,
      buttons, button: type === 'pointermove' ? -1 : 0, detail: type === 'click' ? 1 : 0 })
    Object.defineProperties(e, { pointerType: { value: kind }, pointerId: { value: id }, isPrimary: { value: true } })
    where.dispatchEvent(e)
  })
  try {
    await act(async () => { root.render(<Form />) })
    const [left, next, last] = [...form.querySelectorAll<HTMLElement>('[data-ppgroup="pilots"] [data-pp]')]
      .filter(el => el.dataset.pp !== 'stiff')
    expect(next).toBeTruthy()
    document.elementFromPoint = x => x < 40 ? form : x < 130 ? left : next
    if (kind === 'touch') {
      expect(last).toBeTruthy()
      const clock = vi.spyOn(Date, 'now').mockReturnValue(100000)
      try {
        await send(left, 'pointerdown', 41, 1, 7)
        await send(left, 'pointermove', 154, 1, 7)
        await send(form.querySelector('.pp-body')!, 'pointerup', 154, 0, 7)
        // A long sideways stroke produces no click. A new finger then taps a third face.
        expect(change).toHaveBeenLastCalledWith(['stiff', left.dataset.pp, next.dataset.pp], true)
        change.mockClear()
        clock.mockReturnValue(100200)
        document.elementFromPoint = () => last
        await send(last, 'pointerdown', 254, 1, 8)
        await send(last, 'pointerup', 254, 0, 8)
        await send(last, 'click', 254, 0, 8)
        expect(change).toHaveBeenCalledWith(['stiff', left.dataset.pp, next.dataset.pp, last.dataset.pp], true)
      } finally { clock.mockRestore() }
      return
    }
    await send(left, 'pointerdown', 41, 1)
    // The first sampled move has already crossed the left edge of the picker.
    await send(form, 'pointermove', 22, 1)
    await send(form, 'pointerup', 22, 0)
    await send(form, 'click', 22, 0)
    expect(change).not.toHaveBeenCalled()
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('focus'))
    await send(next, 'pointermove', 154, 0)
    expect(change).not.toHaveBeenCalled()
    // A new sweep with the button held must still work.
    await send(left, 'pointerdown', 41, 1)
    await send(next, 'pointermove', 154, 1)
    await send(form.querySelector('.pp-body')!, 'pointerup', 154, 0)
    expect(change).toHaveBeenLastCalledWith(['stiff', left.dataset.pp, next.dataset.pp], true)
  } finally {
    document.elementFromPoint = original
    await act(async () => { root.unmount() })
    form.remove()
  }
})
