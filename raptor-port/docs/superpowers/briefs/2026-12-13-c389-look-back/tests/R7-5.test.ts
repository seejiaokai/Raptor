// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { HOOKS } from '../engine/hooks'
import { isScheduler, PEOPLE } from '../engine/people'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { App } from '../ui/App'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()

it('D149, D1651, D166 — SXO neither appoints a Scheduler nor drives a View As filter', async () => {
  signInAs('saber')
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const click = async (selector: string) => {
    const el = host.querySelector<HTMLElement>(selector)
    expect(el, selector).toBeTruthy()
    await act(async () => { el!.click() })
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
  } finally {
    await act(async () => { root.unmount() })
    host.remove()
  }
})
