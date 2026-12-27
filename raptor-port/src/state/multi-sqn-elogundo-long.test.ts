// @vitest-environment jsdom
/* N7 of chat 351's fix read (Astra, reproduced by the host): R6 kept the squadron each step's lines were filed in for the
 newest 500 steps only, while Undo reaches every step of the sign-in — the 501st-oldest Undo / Redo was filed in the
 squadron in view, and the squadron of the change still counted it (D3461, D148). Astra's proof; it ended at that count until
 "new" went out with it (D4585), and ends now at the lines: 142's list holds the first change and the Undo naming it. */
import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest'
import { storeBackend, store } from '../engine/hooks'
import {
  initStore, resetSession, notify, switchUnit, writeInputsBatch,
} from '../state/store'
import { INPUTS, leadOf } from '../engine/inputs'
import { signIn, sessionFor, accountsLoad } from '../state/accounts'
import { setSession } from '../state/auth'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetTimeline, globalUndo, globalRedo } from '../undo/timeline'
import { ELOG, elogFlush } from '../engine/editlog'
import { setCurWeek } from '../engine/waves'
import { linesFor } from '../ui/changesmodel'
import { setUnitSeeds } from '../state/units'

const mem: Record<string, string> = {}
const lines = () =>
  store.keys('elog:').map(k => store.get(k, null)).filter(Boolean) as any[]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 10, 18, 9))
  for (const k of Object.keys(mem)) delete mem[k]
  storeBackend.impl = {
    getItem: (k: string) => k in mem ? mem[k]! : null,
    setItem: (k: string, value: string) => {
      if (value === 'null') delete mem[k]
      else mem[k] = value
    },
    keys: () => Object.keys(mem),
  }
  setUnitSeeds(true)
  initStore()
  accountsLoad()
  resetSession(null)
  _resetTimeline()
  installGlobalUndo()
})

afterEach(() => {
  setSession(null)
  resetSession(null)
  _resetTimeline()
  vi.useRealTimers()
})
afterAll(() => { storeBackend.impl = null })

it.each(['undo', 'redo'] as const)(
  'R6: oldest reachable %s retains its squadron after 501 edits',
  direction => {
    resetSession(sessionFor(signIn('ad', 'a')))
    notify()
    switchUnit('u149')

    const input = INPUTS.find((x: any) =>
      String(leadOf(x)) === 'bane' &&
      (!Array.isArray(x.people) || x.people.length === 1),
    ) as any
    expect(input).toBeTruthy()
    const iid = input.iid
    const originalRemarks = input.remarks
    const current = () =>
      INPUTS.find((x: any) => x.iid === iid) as any

    let first: any
    for (let i = 0; i < 501; i++) {
      expect(writeInputsBatch(() => {
        current().remarks = `routing proof ${i}`
      }), `edit ${i}`).toBeTruthy()
      elogFlush()
      if (i === 0) {
        first = lines().find(r =>
          r.sub === 'bane' && /remarks/.test(String(r.lbl)) && r.step,
        )
        expect(first).toBeTruthy()
        expect(first.u).toBe('u142')
      }
    }

    for (let i = 0; i < 501; i++) {
      expect(globalUndo().ok, `Undo ${i}`).toBe(true)
      elogFlush()
    }
    expect(current().remarks).toBe(originalRemarks)

    if (direction === 'redo') {
      expect(globalRedo().ok).toBe(true)
      elogFlush()
      expect(current().remarks).toBe('routing proof 0')
    }

    const reversed = lines().filter(r =>
      r.rv === direction && r.steps?.includes(first.step),
    )
    expect(reversed.length).toBeGreaterThan(0)
    expect.soft(
      reversed.every(r => r.u === 'u142'),
      `${direction} must be filed with the original line`,
    ).toBe(true)

    if (direction === 'undo') {
      switchUnit('u142')
      const monday = new Date(`${first.date}T00:00:00`)
      monday.setDate(
        monday.getDate() - ((monday.getDay() + 6) % 7),
      )
      const pad = (n: number) => String(n).padStart(2, '0')
      setCurWeek(
        `${pad(monday.getDate())}/${pad(monday.getMonth() + 1)}/${monday.getFullYear()}`,
      )
      const day = linesFor([first.date]).flatMap(l => l.rows)
      expect(day[0], 'the last Undo heads 142\'s list').toMatchObject({
        rv: 'undo', steps: [first.step], u: 'u142', pid: 'stiff', t: reversed[0].t,
      })
      expect(
        day.at(-1),
        'and the change it took back is at its foot',
      ).toMatchObject({ lineId: first.lineId ?? expect.any(String), step: first.step, u: 'u142', sub: 'bane' })
      expect(
        new Set(ELOG.rows.filter(r => r.rv === 'undo').flatMap(r => r.steps || [])).size,
        'every change has its own Undo there',
      ).toBe(501)
    }
  },
  120000,
)
