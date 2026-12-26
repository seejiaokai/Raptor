// @vitest-environment jsdom
/* SIGN-OUT'S WAIT — THE WHOLE TABLE, ONE TEST A CELL (chat 353's fifth read, 11 Dec 26 — Astra's matrix, brought in
   whole as it passed on fix round 5; the table: docs/superpowers/briefs/2026-12-11-c346-reads/round6-state-table.md).
   Every state the page can be in at sign-out × who presses Sign in × the order: 7 × 5 × 5 = 175 cells, named
   `M <state> / <person> / <order>`, by the real sign-in card. Each fix round so far opened a gap in the cell beside
   the one it fixed; a fix now runs these and changes no cell it did not mean to.
   Astra's own note on them stands: they record the behaviour, the excluded D2205 paths included (F, Q — a text save
   failed or unsent lets a right password in on this page); a passing cell is evidence of behaviour, not approval of
   what was his to settle — the warning already up keeping its time (ruled D3469, as built), and the unknown name
   and the wrong password, both as built.
   THE CELLS FIX ROUND 6 ADDED are the second loop, below: S2 and R beside a save being sent (V1, V2 of that read). */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { beforeAll, beforeEach, afterEach, expect, it, vi } from 'vitest'
import { Login } from './Login'
import { logOut, setReloadSeam } from './logout'
import { toast, clearToast, toastShowing } from './toast'
import { initStore, resetSession } from '../state/store'
import { SESSION } from '../state/auth'
import { docBoot, docPick, docWarning } from '../state/docs'
import { watchSaves } from '../storage/savewait'
import type { SaveStatus } from '../storage/postman'
import { useVersion } from './useStore'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const states = ['N-clean', 'D-document', 'F-failed-text', 'Q-unsent-text', 'S-sending-text', 'W-warning', 'R-reload-requested'] as const
const people = ['same', 'other', 'unknown', 'wrong', 'nobody'] as const
const orders = ['B-before', 'W-while', 'A-after', 'T-twice', 'O-second-out'] as const
const credentials = { same: ['ad', 'a'], other: ['ad9', 'a9'], unknown: ['rc5-unknown', 'anything'], wrong: ['ad9', 'wrong'] }
const names = ['private-one.pdf', 'private-two.pdf']
const warning = docWarning(names)
const file = (name: string) => new File(['new document'], name, { type: 'application/pdf' })
const microtasks = async () => { for (let i = 0; i < 10; i++) await Promise.resolve() }
let root: Root, host: HTMLDivElement
let restore: () => void, reloads: number[], finishSend: (() => void) | null, out: Promise<boolean>
function LoginBoundary() { useVersion(); return SESSION ? <div>Session started</div> : <Login /> }
beforeAll(() => initStore())
beforeEach(async () => {
  vi.useFakeTimers(); reloads = []; finishSend = null
  await docBoot(null)
  resetSession({ user: 'acad', role: 'admin', pid: 'stiff', acct: 'admin', name: 'ad' })
  restore = setReloadSeam(() => reloads.push(performance.now()))
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterEach(async () => {
  if (finishSend) finishSend()
  await out
  await act(async () => { root.unmount() })
  host.remove(); watchSaves(null); resetSession(null)
  await docBoot(null); clearToast(); setReloadSeam(restore)
  vi.clearAllTimers(); vi.useRealTimers()
})

for (const state of states) for (const person of people) for (const order of orders) {
  it(`M ${state} / ${person} / ${order}`, async () => {
    let status: SaveStatus = state === 'F-failed-text' ? 'failed' : state === 'Q-unsent-text' ? 'unsaved' : 'saved'
    const listeners = new Set<() => void>()
    watchSaves({
      get status() { return status },
      onStatus: fn => { const f = () => fn(status); listeners.add(f); return () => { listeners.delete(f) } },
      flush: async () => {
        if (state === 'S-sending-text') {
          status = 'saving'
          await new Promise<void>(ok => { finishSend = () => { status = 'saved'; ok(); [...listeners].forEach(f => f()) } })
        }
      },
    })
    if (['D-document', 'F-failed-text', 'Q-unsent-text', 'S-sending-text'].includes(state)) {
      await docBoot({ load: async () => [], put: () => new Promise<void>((_, no) => setTimeout(() => no(new Error('refused')), 1000)) })
      docPick(names.map(file), toast)
    }
    if (state === 'W-warning') toast(warning, 'blocked')
    out = logOut(); await microtasks()
    if (state !== 'S-sending-text') await out
    await act(async () => { root.render(<LoginBoundary />) })
    const press = async () => {
      if (person === 'nobody') return
      // As in App: an admitted person no longer has a sign-in form to press twice.
      if (SESSION) { expect(host.querySelector('form')).toBeNull(); return }
      const [user, pass] = credentials[person]
      await act(async () => {
        for (const [selector, value] of [['#luser', user], ['#lpass', pass]]) {
          const el = host.querySelector(selector) as HTMLInputElement
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value)
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }
      })
      await act(async () => { (host.querySelector('form') as HTMLFormElement).requestSubmit() })
    }
    const advance = async (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
    if (order === 'W-while') await advance(1040)
    if (order === 'A-after') await advance(15000)
    if (order === 'O-second-out') {
      const second = logOut(); await microtasks()
      if (state === 'S-sending-text') expect(second).toBe(out)
      else await second
    }
    await press()
    if (order === 'T-twice') { await advance(1040); await press() }
    /* A TEXT SAVE FAILED OR UNSENT: THE PRESS IS HELD, NOBODY ADMITTED (the bring-in of main, 11 Dec 26 — his D2205 M2,
       D2322, drawn and built by the multi-squadron batch: ui/Login.tsx, step G). Until then these two rows held the
       hosting trial's older path, D2205 still waiting to be drawn: a right password was let in on this page. */
    const heldForText = ['F-failed-text', 'Q-unsent-text'].includes(state) && !['wrong', 'nobody'].includes(person)
    expect(SESSION?.user ?? null).toBe(null)
    if (heldForText) expect(host.querySelector('#lheld'), 'held, its line under the button').not.toBeNull()
    if (person === 'wrong') expect(host.querySelector('#lerr')?.textContent).toBe('Incorrect username or password.')
    /* F and Q too since the bring-in (the reads of 12 Dec 26): held at the card, another person's press still takes the
       last person's warning off the page (ui/logout.ts signInWaitsForReload, the text branch; his D3469) */
    if (['D-document', 'W-warning', 'S-sending-text', 'F-failed-text', 'Q-unsent-text'].includes(state)
      && ['other', 'unknown'].includes(person) && order !== 'A-after') {
      expect(document.getElementById('toastEl')).toBeNull()
      expect(document.getElementById('srSay')?.textContent || '').toBe('')
    }
    if (['D-document', 'S-sending-text'].includes(state) && ['B-before', 'O-second-out'].includes(order)) {
      await advance(1040)
      expect(toastShowing()?.msg ?? null).toBe(['other', 'unknown'].includes(person) ? null : warning)
    }
    if (finishSend) { await act(async () => { finishSend!(); await out }); finishSend = null }
    await advance(20000)
    if (['F-failed-text', 'Q-unsent-text'].includes(state)) expect(reloads).toEqual([])
    else expect(reloads.length).toBeGreaterThanOrEqual(1)
    // A wrong password and nobody pressing never restart a stopped reload.
    if (['wrong', 'nobody'].includes(person) && order !== 'O-second-out') expect(reloads.length).toBe(['F-failed-text', 'Q-unsent-text'].includes(state) ? 0 : 1)
  })
}

/* THE NEW CELLS (fix round 6 — V1 and V2 of chat 353's fifth read; the table's rows S2 and R). A save sent by another
   road AFTER sign-out's own send was over — a store that answers late, the database step's; the saver here is moved by
   hand. S2: a warning was up at sign-out and its wait is running. R: the reload was asked and the page still stands.
   In neither is the reload ever asked while the save is on its way; it is owed, and comes when the save lands. */
const lateStates = ['S2-sent-after', 'R-sent-after'] as const
for (const state of lateStates) for (const person of people) for (const order of orders) {
  it(`M ${state} / ${person} / ${order}`, async () => {
    let status: SaveStatus = 'saved'
    const listeners = new Set<() => void>()
    const move = (s: SaveStatus) => { status = s; [...listeners].forEach(f => f()) }
    watchSaves({
      get status() { return status },
      onStatus: fn => { const f = () => fn(status); listeners.add(f); return () => { listeners.delete(f) } },
      flush: async () => {},
    })
    const S2 = state === 'S2-sent-after'
    if (S2) toast(warning, 'blocked')
    out = logOut(); await out
    expect(reloads.length, S2 ? 'held for the warning' : 'asked at once').toBe(S2 ? 0 : 1)
    const asked = reloads.length
    await act(async () => { root.render(<LoginBoundary />) })
    /* the save goes out now, sign-out's own send long over */
    await act(async () => { move('unsaved'); move('saving') })
    const press = async () => {
      if (person === 'nobody') return
      const [user, pass] = credentials[person]
      await act(async () => {
        for (const [selector, value] of [['#luser', user], ['#lpass', pass]]) {
          const el = host.querySelector(selector) as HTMLInputElement
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value)
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }
      })
      await act(async () => { (host.querySelector('form') as HTMLFormElement).requestSubmit() })
    }
    const advance = async (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
    const another = ['other', 'unknown'].includes(person)
    const pressed = !['wrong', 'nobody'].includes(person)
    if (order === 'W-while') await advance(1040)
    if (order === 'A-after') await advance(15000)
    if (order === 'O-second-out') { const second = logOut(); await microtasks(); await second }
    expect(reloads.length, 'never over the save being sent — not at the wait’s end, not at a second sign-out').toBe(asked)
    await press()
    if (order === 'T-twice') { await advance(1040); await press() }
    expect(SESSION, 'nobody is let in on the old page').toBeNull()
    if (person === 'wrong') expect(host.querySelector('#lerr')?.textContent).toBe('Incorrect username or password.')
    expect(reloads.length, 'no press asks the reload over the save').toBe(asked)
    if (S2 && another) {
      expect(document.getElementById('toastEl'), 'the warning is off the page at another person’s press').toBeNull()
      expect(document.getElementById('srSay')?.textContent || '').toBe('')
    }
    const inTime = S2 && order !== 'A-after'
    if (inTime && !another) expect(toastShowing()?.msg ?? null, 'his warning keeps its time').toBe(warning)
    /* the save lands */
    await act(async () => { move('saved') })
    if (S2) {
      /* another person's press ended the warning's wait (V2): the reload the moment the save lands. Otherwise the
         warning still has its time where that is not yet over (V1's road owes only while the save is on its way) */
      expect(reloads.length).toBe(inTime && !another ? 0 : 1)
      await advance(15000)
      expect(reloads.length).toBe(1)
    } else {
      /* R: a press inside the re-ask's wait does nothing, as ever; one after it owed the re-ask (V1), made now; a
         second sign-out started the gate afresh and owed its own reload */
      const owed = order === 'O-second-out' || (order === 'A-after' && pressed)
      expect(reloads.length).toBe(owed ? 2 : 1)
    }
    const end = reloads.length
    await advance(20000)
    expect(reloads.length, 'once').toBe(end)
  })
}
