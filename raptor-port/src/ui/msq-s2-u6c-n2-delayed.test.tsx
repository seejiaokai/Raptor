// @vitest-environment jsdom
/* Opus blind read of N2 — proof 1: "Edit on 142 →" whose pick WAITS for a save (pickSquadron returns a promise), so the
   squadron changes on one draw and the landing's ring comes on the next. The claim in the comment: the pick's two frames
   are cancelled and the landing's own scroll to his row is the last word. Run with React's own microtask flushing
   (outside act), as a browser draws it. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'

const ctl = vi.hoisted(() => ({ going: false, release: null as null | (() => void) }))
vi.mock('../state/doorwait', async (orig) => {
  const real = await orig<typeof import('../state/doorwait')>()
  return {
    ...real,
    saveGoing: () => ctl.going,
    waitForSave: () => new Promise<'go'>(r => { ctl.release = () => { ctl.going = false; r('go') } }),
    dropDoorWait: () => {},
  }
})

import { withThird, signInAs } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { AdminPage } from './AdminPage'
import { useVersion } from './useStore'
import { notify } from '../state/store'
import { pickSquadron } from '../state/pick'
import { clearAdminOpen } from '../state/view'
import { UNIT } from '../engine/unitview'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const realRect = Element.prototype.getBoundingClientRect
const realScrollTo = window.scrollTo
afterEach(async () => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  Element.prototype.getBoundingClientRect = realRect
  delete (HTMLElement.prototype as any).scrollIntoView
  window.scrollTo = realScrollTo
  clearAdminOpen()
  await K.guardTeardown()
  cleanup()
})
function Admin() { useVersion(); return <div id="page-admin"><AdminPage /></div> }

describe('N2 proof 1 — a landing that comes a draw after a pick that waited for a save', () => {
  it('"Edit on 142 →" with a save going: the last scroll is the landing\'s to his row, not the top', async () => {
    signInAs('saber')
    await act(async () => { await pickSquadron('u149'); notify() })
    Element.prototype.getBoundingClientRect = function () {
      return { top: 100, bottom: 120, height: 20, left: 0, right: 0, width: 0, x: 0, y: 100, toJSON() { return {} } } as DOMRect
    }
    Object.defineProperty(window, 'scrollY', { value: 900, configurable: true, writable: true })
    const log: string[] = []
    ;(HTMLElement.prototype as any).scrollIntoView = function (this: HTMLElement) { log.push('row:' + (this.getAttribute('data-person') ?? this.id)); (window as any).scrollY = 500 }
    window.scrollTo = ((..._x: unknown[]) => { log.push('top'); (window as any).scrollY = 0 }) as typeof window.scrollTo
    render(<Admin />)
    const $ = (s: string) => document.querySelector(s) as HTMLElement | null
    await act(async () => { fireEvent.click($('#accOtherList .acc-row[data-person="prowler"] .acc-tap')!) })
    const link = $('#accOtherList .acc-edit #accEdEditOn')
    expect(link?.textContent).toBe('Edit on 142 →')
    ;(window as any).scrollY = 900
    log.length = 0
    ctl.going = true
    await act(async () => { fireEvent.click(link!) })
    expect(UNIT, 'premise: the pick waits for the save').toBe('u149')
    expect(ctl.release, 'premise: waiting').not.toBeNull()
    ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = false
    ctl.release!()
    await new Promise(r => setTimeout(r, 120))
    expect(UNIT, 'premise: 142 picked').toBe('u142')
    expect($('.acc-row.acc-ring[data-person="prowler"]'), 'premise: Hunter ringed').not.toBeNull()
    const lastRow = log.lastIndexOf('row:prowler')
    expect(lastRow, `the landing scrolled to his row (log ${JSON.stringify(log)})`).toBeGreaterThanOrEqual(0)
    expect(log.slice(lastRow + 1), `nothing to the top after it (log ${JSON.stringify(log)})`).not.toContain('top')
  })
})
