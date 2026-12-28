// @vitest-environment jsdom
/* WHAT QUALS SAYS READS THE SXO COLUMN (his D4662, 28 Dec 26 — the Astra look-back's R7-5, its saved test moved here whole and added to).
   The heading's words under the mouse and the note at the first press of its ✕ said SXO decides "who is appointed a scheduler
   automatically" and named "the VIEW AS filter": it appoints nobody (D149, D166) and that filter is gone (D1651). Both places read one
   line, QualsPage.tsx WIRED.sxo. The ✕'s second press still removes the column, and Undo brings it back. */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { HOOKS } from '../engine/hooks'
import { isScheduler, PEOPLE } from '../engine/people'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { App } from './App'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()

const READS = 'the Highlight filters, and the SXO group and Manning counters on the Leave War'

it('D4662 (D149, D1651, D166) — SXO neither appoints a Scheduler nor drives a View As filter: the heading and the note at its ✕ say what does read it', async () => {
  signInAs('saber')
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  /* each press says when it was made, a second after the last: this world's clock stands still, and a heading's ✕ does nothing
     within half a second of the last press (QualsPage.tsx SECOND_PRESS_MS) */
  let clock = 1e6
  const click = async (selector: string) => {
    const el = host.querySelector<HTMLElement>(selector)
    expect(el, selector).toBeTruthy()
    const press = new MouseEvent('click', { bubbles: true, cancelable: true })
    Object.defineProperty(press, 'timeStamp', { value: clock += 1000 })
    await act(async () => { el!.dispatchEvent(press) })
  }
  try {
    await act(async () => { root.render(createElement(App)) })
    await click('.nav a[data-page="quals"]')
    await click('#qEdit')
    const id = [...host.querySelectorAll<HTMLElement>('#qtbl td[data-q$="|sxo"]')]
      .map(td => td.dataset.q!.split('|')[0])
      .find(p => !PEOPLE[p].sxo && !PEOPLE[p].pers && PEOPLE[p].seat && !isScheduler(p))!
    expect(id).toBeTruthy()
    await click(`#qtbl td[data-q="${id}|sxo"]`)
    expect(PEOPLE[id].sxo).toBe(true)
    expect(isScheduler(id)).toBe(false)

    await click('#qEditQuals')
    const heading = host.querySelector<HTMLElement>('#qtbl th[data-col="sxo"]')!.title
    const notes = vi.spyOn(HOOKS, 'toast').mockImplementation(() => {})
    await click('#qtbl [data-del="sxo"]')
    const warning = notes.mock.calls.map(([message]) => String(message)).find(m => /SXO/i.test(m))
    expect(warning).toContain('REMOVE?')
    expect(host.querySelector('#qtbl [data-del="sxo"]')?.textContent).toMatch(/remove\?/i)
    for (const [where, explanation] of [['heading', heading], ['removal warning', warning!]]) {
      expect.soft(explanation, where).not.toMatch(/appointed a scheduler automatically|view as/i)
    }
    expect(heading, 'the whole of the heading\'s words').toBe(`SXO · drag to move · used by ${READS}`)
    expect(warning, 'the whole of the note').toBe(`SXO is read by ${READS}. Press REMOVE? to take it off the LoX — who already holds it is kept.`)
    /* the second press removes it; Undo brings it back, his tick with it */
    const column = () => host.querySelector('#qtbl th[data-col="sxo"]')
    await click('#qtbl [data-del="sxo"]')
    expect(column(), 'the second press takes the column off').toBeNull()
    await click('#undoBtn')
    expect(column(), 'Undo brings it back').not.toBeNull()
    expect(PEOPLE[id].sxo, 'who holds it is kept').toBe(true)
  } finally {
    await act(async () => { root.unmount() })
    host.remove()
  }
})
