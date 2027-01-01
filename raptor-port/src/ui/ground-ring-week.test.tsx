// @vitest-environment jsdom
/* AN INPUT ACCEPTED ON EDIT SCHEDULE WEARS THE JUST-ADDED RING ON ITS LINE THERE (owner, D4884): the first time or again, for about six seconds, on the
   Ground Programme, or on the Common Programme for one that is for ALL AVAIL. No other line there does: not one filed or typed, not one accepted on the
   Scheduler Board, not one put under Unavailable, not one given named people. By the page's own buttons. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld } from '../test-support/msq-world'
import { accept, as, file, FRI, friday, meeting, plainDay, publish, save, settle, type, useFriday } from '../test-support/waiting-doors'
import { press } from '../test-support/waiting-kit'
import { inpId } from '../engine/inputs'
import { dayShownPendCount } from '../engine/publish'
import { flashAdded, FRESH_MS, FRESHADD, FRESHWEEK, PIOPEN, setBoardDay, setPage } from '../state/view'
import { notify } from '../state/store'
import { App } from './App'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld(); useFriday()
let host: HTMLDivElement, root: Root
const week = async () => { await act(async () => { PIOPEN.add(FRI); setBoardDay(null); setPage('editsched'); notify() }); await act(async () => { await settle() }) }
const ringed = () => [...host.querySelectorAll('.sb-fresh')].filter(e => e.closest('#eWeek')).map(e => `${e.classList.contains('ah-row') ? 'common' : 'ground'} ${e.querySelector('[data-txt$=".prog"]')!.textContent}`)
const own = async (dest: string, title = 'Review') => {
  const b = host.querySelector(`#eWeek .day[data-day="${FRI}"] [data-acc="${dest}"][data-acck="${inpId(meeting(title))}"]`); expect(b, `the card's ${dest} button`).toBeTruthy()
  await act(async () => { b!.dispatchEvent(new MouseEvent('click', { bubbles: true })) }); await act(async () => { await settle() })
}
const quiet = () => { FRESHADD.clear(); FRESHWEEK.clear() }

beforeEach(async () => {
  plainDay(); friday().ground = []; as('saber', 7); quiet()
  host = document.createElement('div'); document.body.append(host); root = createRoot(host); await act(async () => { root.render(<App />) }); await week()
})
afterEach(async () => { vi.useRealTimers(); await act(async () => { root.unmount() }); host.remove() })

describe('"Auto sort?" (D4883) while the caret is still in the list', () => {
  it('comes up at once, and goes at once, the box he is in left alone', async () => {
    const put = async (p: string, t: string) => { press({ gradd: String(FRI) }); await settle(); const k = `gr:${FRI}.${friday().ground.length - 1}`; await type(k + '.prog', p); await type(k + '.str', t) }
    await act(async () => { await put('BRIEF', '09:00'); await put('BUS', '12:00'); setBoardDay(FRI); notify() }); await act(async () => { await settle() })
    const btn = () => host.querySelector(`#schedBoard [data-sortsec="g.${FRI}"]`)!, end = host.querySelector(`#schedBoard [data-bfld="gr:${FRI}.1.end"]`) as HTMLInputElement
    const at = friday().ground.findIndex((g: any) => g.prog === 'BUS'), first = btn(); expect(btn().textContent!.trim()).toBe('Auto sort')
    await act(async () => { end.focus() }); expect(document.activeElement).toBe(end)
    await act(async () => { await type(`gr:${FRI}.${at}.str`, '08:00') }); expect([btn().textContent!.trim(), btn().className, btn().getAttribute('title')]).toEqual(['Auto sort?', 'mbtn astray', 'Times out of order. Sort this section.'])
    expect([document.activeElement === end, btn() === first]).toEqual([true, true])
    await act(async () => { await type(`gr:${FRI}.${at}.str`, '12:00') }); expect([btn().textContent!.trim(), btn().className, btn().getAttribute('title')]).toEqual(['Auto sort', 'mbtn', 'Sort this section'])
  })
})

describe('the ring on Edit Schedule (D4884)', () => {
  it('on one rejected and accepted again there, on a published day too; it counts nothing of its own', async () => {
    await act(async () => { await file(['pike']); await publish() }); await week(); quiet(); await own('x'); expect(ringed()).toEqual([]); await own('g'); expect(ringed()).toEqual(['ground REVIEW']); expect(dayShownPendCount(FRI)).toBe(0)
  })
  it('on the first time it is accepted onto the programme: taken out of Unavailable', async () => {
    await act(async () => { await file(['pike'], 'Review'); await accept('x'); await accept('u') }); await week(); quiet(); await own('x'); expect(ringed()).toEqual([]); await own('g'); expect(ringed()).toEqual(['ground REVIEW'])
  })
  it('on its own line, never on one that stands above it', async () => {
    await act(async () => { press({ gradd: String(FRI) }); await settle(); await type(`gr:${FRI}.0.prog`, 'BRIEF'); await type(`gr:${FRI}.0.str`, '08:00'); await file(['pike']) })
    await week(); quiet(); await own('x'); await own('g'); expect(friday().ground.map((g: any) => g.prog)).toEqual(['BRIEF', 'REVIEW']); expect(ringed()).toEqual(['ground REVIEW'])
  })
  it('on the Common Programme for ALL AVAIL', async () => {
    await act(async () => { await file(['allavail']) }); await week(); quiet(); await own('x'); await own('g'); expect(ringed()).toEqual(['common REVIEW'])
  })
  it('on no line that came any other way', async () => {
    await act(async () => { await file(['pike']) }); await week(); expect([FRESHADD.size, ringed()]).toEqual([1, []])                          // filed
    await act(async () => { press({ gradd: String(FRI) }); await settle() }); await week(); expect([FRESHADD.size, ringed()]).toEqual([2, []])   // a line added on the board
    quiet(); await act(async () => { await accept('x'); await accept('g') }); await week(); expect([FRESHADD.size, ringed()]).toEqual([1, []])   // accepted on the board
    quiet(); await act(async () => { await save({}, 'Review', ['allavail']); await save({}, 'Review', ['pike']) }); await week(); expect([FRESHADD.size, ringed()]).toEqual([1, []])
    quiet(); await own('x'); await own('u'); expect(ringed()).toEqual([])
  })
  it('it stays through a repaint, and is gone after its six seconds', async () => {
    await act(async () => { await file(['pike']) }); await week(); quiet(); await own('x')
    vi.useFakeTimers()
    const b = host.querySelector(`#eWeek .day[data-day="${FRI}"] [data-acc="g"][data-acck="${inpId(meeting())}"]`)!
    await act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); vi.advanceTimersByTime(50) }); expect(ringed()).toEqual(['ground REVIEW'])
    await act(async () => { notify(); vi.advanceTimersByTime(3000) }); expect(ringed()).toEqual(['ground REVIEW'])
    await act(async () => { vi.advanceTimersByTime(FRESH_MS) }); expect(ringed()).toEqual([])
    await act(async () => { flashAdded(`gr:${(FRI + 1) % 7}.0.prog`); notify(); vi.advanceTimersByTime(50) }); expect([FRESHADD.size, ringed()]).toEqual([1, []])   // …nor again, with the next thing added elsewhere
  })
})
