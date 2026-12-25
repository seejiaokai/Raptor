// @vitest-environment jsdom
/* WHAT NOBODY CAN DO TODAY, AND WHAT HE HAS RULED THAT IS NOT BUILT YET (his D4568 and D4573, [ASK-GATE], 25 Dec 26).
   docs/cannot-happen-today.md names, line by line, what every helper is told cannot be met in the app. A line that stays
   after its step is built would hide a real fault, so each line names a test that FAILS when the thing becomes possible
   (part 1) or is built (part 2). A failure here is therefore good news and never a test to mend: take the line off the list
   in the same change, then this test with it. The document check (scripts/docsize.mjs) fails a line whose test is gone.
   The line `borrowed-man` is held by ui/msq-fix-w4f2-drag-day.test.tsx. */
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'fs'
import { join, resolve } from 'path'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { INPUTS, leadOf } from '../engine/inputs'
import { switchUnit, writeInputsBatch } from './store'
import { homeOn, todayIso } from './units'
import { globalUndo, undoState } from '../undo/timeline'
import { pickRoster } from '../ui/peoplepick-model'
import { chooseBackend } from '../storage/boot'
import { MemoryBackend } from '../storage/memory'
import { BrowserBackend } from '../storage/browser'

const SRC = resolve(__dirname, '..')
/** Every file of the app itself: no test, no test world. */
function appFiles(dir = SRC): string[] {
  const out: string[] = []
  for (const n of readdirSync(dir)) {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) { if (n !== 'test-support' && n !== 'node_modules') out.push(...appFiles(p)) }
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(n) && !/\.test\.(ts|tsx|js|jsx)$/.test(n)) out.push(p)
  }
  return out
}
/** The lines of the app that hold `what`, comments left out: a comment that speaks of a step does not build it. */
const holding = (what: RegExp): string[] => appFiles().flatMap(p => readFileSync(p, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, ''))
  .filter(l => what.test(l)).map(l => `${p.slice(SRC.length + 1).replace(/\\/g, '/')}: ${l.trim()}`))

describe('part 1: what nobody can do today', () => {
  /* others-change. An adapter that brings another person's change in must record it with this origin (command/types.ts), or
     Undo takes it for his own. The app only ASKS about the origin; nothing gives it. */
  it('others-change: no app file outside the tests commits a change with the origin remote', () => {
    const gives = holding(/['"]remote['"]/)
      .map(l => l.replace(/[!=]==?\s*['"]remote['"]|case\s+['"]remote['"]/g, ''))
      .filter(l => /['"]remote['"]/.test(l) && !/export type Origin\b/.test(l))
    expect(gives).toEqual([])
  })

  /* second-device. One browser, one store: a second device shares nothing with the first. */
  it('second-device: the app keeps its records only in this browser or in memory', () => {
    const fake = { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {}, clear() {} } as unknown as Storage
    expect(chooseBackend({ MODE: 'production', DEV: false }, '', fake)).toBeInstanceOf(BrowserBackend)
    const kinds = new Set([BrowserBackend, MemoryBackend])
    for (const MODE of ['production', 'development', 'test']) for (const VITE_STORAGE of [undefined, 'browser', 'memory', 'dataverse', 'shared']) for (const q of ['', '?fresh=1', '?nostore', '?savefail']) {
      const b = chooseBackend({ MODE, DEV: MODE === 'development', VITE_STORAGE }, q, fake)
      expect(kinds.has(b.constructor as any), `${MODE} ${VITE_STORAGE} ${q}`).toBe(true)
    }
    const made = [...readFileSync(join(SRC, 'storage/boot.ts'), 'utf8').matchAll(/new (\w*Backend)\b/g)].map(m => m[1])
    expect([...new Set(made)].sort()).toEqual(['BrowserBackend', 'MemoryBackend'])
  })

  /* man-moved. `setHome` is the one door that gives a man another squadron. The test worlds use it; no screen does. */
  it('man-moved: no app file calls setHome', () => {
    expect(holding(/\bsetHome\b/).filter(l => !/export function setHome\(/.test(l))).toEqual([])
  })

  describe('shared-entry', () => {
    useMsqWorld()
    it('the people picker of Saber (the master admin) offers nobody of the other squadron', () => {
      signInAs('saber')
      const today = todayIso()
      for (const [unit, other, man] of [['u142', 'u149', PID.osprey], ['u149', 'u142', PID.ranger]] as const) {
        switchUnit(unit)
        for (const offered of [pickRoster(), pickRoster(false, unit, today)]) {
          expect(offered.length, `${unit} has people to offer`).toBeGreaterThan(0)
          expect(offered.filter(id => homeOn(id, today) === other), `${unit} in view`).toEqual([])
          expect(offered).not.toContain(man)
        }
      }
    })
  })
})

describe('part 2: what he has ruled that is not built yet', () => {
  /* undo-inputs. His rule: Undo reaches only the squadron in view (D2593, D4248, D4252). Inputs do not keep to it yet. */
  describe('undo-inputs', () => {
    useMsqWorld()
    it('an input changed on 142 is still offered to Undo with 149 in view, and taken back', () => {
      signInAs('saber')
      switchUnit('u142')
      const his = INPUTS.find((x: any) => String(leadOf(x)) === PID.ranger && (!Array.isArray(x.people) || x.people.length === 1)) as any
      expect(his, 'Ranger (142\'s member) has an input of his own in the demo').toBeTruthy()
      const before = his.remarks
      expect(writeInputsBatch(() => { his.remarks = 'changed on 142' })).toBeTruthy()
      switchUnit('u149')
      expect(undoState().canUndo, 'the arrow is lit').toBe(true)
      expect(globalUndo().ok).toBe(true)
      expect((INPUTS.find((x: any) => x.iid === his.iid) as any).remarks).toBe(before)
    })
  })
})
