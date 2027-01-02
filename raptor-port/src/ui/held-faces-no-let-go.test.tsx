// @vitest-environment jsdom
/* A browser that tells of no let-go: a face picked by a small drag that stays on it keeps its pick; the click the browser then sends does not take it out again. */
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { PeoplePick } from './PeoplePick'
import { initStore, setSession } from '../state/store'
import { setMe } from '../state/auth'
import { storeBackend } from '../engine/hooks'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

it.each([true, false])('the let-go told = %s', async told => {
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
  initStore()
  setSession({ user: 'stiff', role: 'admin' })
  setMe('stiff')
  const form = document.body.appendChild(document.createElement('div')), root = createRoot(form)
  let now: string[] = []
  function Form() {
    const [ids, setIds] = useState(['stiff'])
    now = ids
    return <PeoplePick people={ids} several type="Meeting" onChange={p => setIds(p)} />
  }
  const original = document.elementFromPoint
  try {
    await act(async () => { root.render(<Form />) })
    const face = [...form.querySelectorAll<HTMLElement>('[data-ppgroup="pilots"] [data-pp]')].find(el => el.dataset.pp !== 'stiff')!
    const id = face.dataset.pp!
    document.elementFromPoint = () => face
    const send = (type: string, x: number, buttons: number) => act(async () => {
      const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 120, buttons, button: type === 'pointermove' ? -1 : 0, detail: type === 'click' ? 1 : 0 })
      Object.defineProperties(e, { pointerType: { value: 'mouse' }, pointerId: { value: 1 }, isPrimary: { value: true } })
      face.dispatchEvent(e)
    })
    await send('pointerdown', 41, 1)
    await send('pointermove', 48, 1)
    expect(now, 'the premise: the drag picked him').toEqual(['stiff', id])
    if (told) await send('pointerup', 48, 0)
    await send('click', 48, 0)
    expect(now).toEqual(['stiff', id])
  } finally {
    document.elementFromPoint = original
    await act(async () => { root.unmount() })
    form.remove()
  }
})
