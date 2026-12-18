// @vitest-environment jsdom
/* [AL-LOOK] STEP 0b — THE UNTOUCHED WEEK'S BASELINE (plan 2026-11-27-al-look-plan.md §3, step 0b; D2964). The new
   amendment look adds marks and one new attribute to the week and the Scheduler Board. No other gate compares the
   BOARD's HTML when nothing is amended — parity.test.ts and html.test.ts byte-compare the reference's view week only —
   so a stray attribute, an emptied-place mark or a "Changed in" key that leaked onto a day with no amendment would pass
   every other check. This stores, for every day of the untouched seed week, the board's HTML and the editable week's
   day HTML, and every later step of the job is compared against it. It passed when written: a guard, not a test that
   fails first. A deliberate change to an untouched day's drawing (a later job) re-records the files with
   `npx vitest run src/ui/al-baseline.test.tsx -u` — and says why in its commit. */
import { beforeAll, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED } from '../engine/publish'
import { validate } from '../engine/validate'
import { initStore } from '../state/store'
import { setSession } from '../state/auth'
import { setPage } from '../state/view'
import { dayHTML } from './html'
import { boardHTML } from './board'

/* An input's id is minted fresh at every start (engine/inputs.ts inpId → newId: the clock and a random part), so the
   raw HTML differs run to run where a card names its input. Each id is written as its place in the list instead — the
   same input always lands on the same place in the seed — so the comparison is of the drawing, never of the minting. */
function stable(html: string): string {
  let out = html
  INPUTS.forEach((r: any, k: number) => { if (r && r.iid) out = out.split(String(r.iid)).join(`input#${k}`) })
  return out
}

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  setPage('editsched')
  validate()
})

describe('[AL-LOOK] step 0b — the untouched seed week draws exactly as before', () => {
  it('nothing is amended or waiting anywhere in the seed week (the guard\'s own premise)', () => {
    expect(Object.keys(SCHED.changes), 'no published mark').toEqual([])
    expect(Object.keys(SCHED.pending), 'no waiting mark').toEqual([])
    expect(SCHED.als, 'no amendment issued').toEqual([])
  })
  for (let di = 0; di < 7; di++) {
    it(`day ${di}: the editable week's day and the Scheduler Board equal the stored copy`, async () => {
      expect(di < DAYS.length, 'the seed week has this day').toBe(true)
      setPage('editsched')
      await expect(stable(dayHTML(di, true, true))).toMatchFileSnapshot(`./__al-baseline__/week-day${di}.html`)
      setPage('editsched')
      await expect(stable(boardHTML(di))).toMatchFileSnapshot(`./__al-baseline__/board-day${di}.html`)
    })
  }
})
