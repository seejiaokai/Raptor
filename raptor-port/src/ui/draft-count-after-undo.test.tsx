// @vitest-environment jsdom
/* [DRAFT-COUNT-AFTER-UNDO] — a day not yet published counts the NET change (his D3461, 9 Dec 26; D3462 for someone else's;
   D118 and D170: a move one, a thing put back nothing). Found by the hosting trial's walk (chat 329): a drop and its Undo
   read "2 changes" once anything redrew the day's heading — the chip counted the history's LINES, and an Undo writes a
   line of its own that nothing tied to the line it took back. Driven through the real doors: a drag's drop (ui/drag.ts
   applyDrop) and the top bar's Undo / Redo (undo/timeline.ts globalUndo / globalRedo), in the one test world. The
   changes window still lists every line (D338 (4)) — only the counts read the net change.
   Plan: docs/superpowers/plans/2026-12-11-draft-count-after-undo.md. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad, weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { setPage } from '../state/view'
import { globalUndo, globalRedo } from '../undo/timeline'
import { applyDrop, setDrag } from './drag'
import { boardMbtn, cxCommit } from './board'
import { chgDayCounts, linesFor, weekNew } from './changesmodel'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()

const FRI = 4
const fri = () => weekDates(CURWEEK)[FRI]!
/* Fri 17's Common Programme rows naming nobody yet, by index */
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => {
  const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`
  document.body.append(cell)
  return cell
}
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0), `${pid} lands on row ${row}`).toBe(true) }
const fromRow = (from: number, to: number) => { setDrag({ kind: 'slot', key: `a:${FRI}.${from}.0` }); expect(applyDrop(cellOn(to), 0, 0), `row ${from} → row ${to}`).toBe(true) }
const onRow = (row: number) => JSON.stringify((DAYS[FRI] as any).allhands[row].who || '')
const count = () => chgDayCounts(FRI)
const asSaber = () => { signInAs('saber'); setPage('editsched') }

describe('[DRAFT-COUNT-AFTER-UNDO] a day not yet published counts the net change (D3461, D3462, D118, D170)', () => {
  it('the world: Fri 17 is not published, has two free rows, and no changes yet', () => {
    asSaber()
    expect(freeRows().length).toBeGreaterThanOrEqual(3)
    expect(count()).toEqual({ fresh: 0, all: 0 })
  })

  it('D3461: a drop, then its Undo, then a redraw → no count; the window still lists both lines (D338)', () => {
    asSaber()
    const [x] = freeRows()
    fromCrewList(PID.hunter, x!)
    expect(count().all, 'the drop: 1 change').toBe(1)
    expect(globalUndo().ok, 'the top bar\'s Undo').toBe(true)
    expect(onRow(x!)).not.toContain(PID.hunter)
    expect(count().all, 'after the Undo: no count').toBe(0)
    expect(linesFor([fri()]).length, 'the window lists the change and its Undo').toBe(2)
  })

  it('D3461: Undo then Redo → "1 change"', () => {
    asSaber()
    const [x] = freeRows()
    fromCrewList(PID.hunter, x!)
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok, 'the top bar\'s Redo').toBe(true)
    expect(onRow(x!)).toContain(PID.hunter)
    expect(count().all).toBe(1)
    expect(linesFor([fri()]).length, 'the window: the change, its Undo, its Redo').toBe(3)
  })

  it('D118 / D3461: a man moved to another row and dragged back by hand counts only his first placing', () => {
    asSaber()
    const [x, y] = freeRows()
    fromCrewList(PID.hunter, x!)
    fromRow(x!, y!)
    fromRow(y!, x!)
    expect(onRow(x!)).toContain(PID.hunter)
    expect(count().all, 'put on row X = 1; the move and its put-back = nothing').toBe(1)
    expect(linesFor([fri()]).length, 'the window still lists all three').toBe(3)
  })

  it('D3461 (the writer\'s reading): a mixed day — three changes, one undone → "2 changes"', () => {
    asSaber()
    const [x, y, z] = freeRows()
    fromCrewList(PID.hunter, x!)
    fromCrewList(PID.ranger, y!)
    fromCrewList(PID.saber, z!)
    expect(count().all).toBe(3)
    expect(globalUndo().ok).toBe(true)
    expect(count().all).toBe(2)
  })

  it('D3462: someone else\'s change and its Undo → no "N new", no gold dot, no count', () => {
    signInAs('hunter'); setPage('editsched')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    expect(globalUndo().ok).toBe(true)
    asSaber()
    expect(count(), 'Saber\'s heading on Fri 17').toEqual({ fresh: 0, all: 0 })
    expect(weekNew(), 'the clock\'s number').toBe(0)
    expect(linesFor([fri()]).length, 'the window still lists both of Hunter\'s lines').toBe(2)
  })

  it('a step whose line is written just after it (a cancelled item and its reason — the plan\'s Fable read, F1): its Undo leaves no count', async () => {
    asSaber()
    const [x] = freeRows()
    const b = document.createElement('button'); b.className = 'mbtn'; b.dataset.pcx = `${FRI}.${x}`; document.body.appendChild(b)
    boardMbtn({ target: b } as any); b.remove()
    cxCommit(true, 'WX')
    /* the cancel's line is given after its command and kept at the end of the turn (engine/editlog.ts flushHeld) */
    await Promise.resolve(); await Promise.resolve()
    expect((DAYS[FRI] as any).allhands[x!].cx, 'the item is cancelled').toBe(true)
    expect(count().all).toBe(1)
    expect(globalUndo().ok).toBe(true)
    expect((DAYS[FRI] as any).allhands[x!].cx, 'Undo brought it back').toBeFalsy()
    expect(count().all, 'the cancel\'s line went with its step').toBe(0)
  })

  it('the link between an Undo and its change is saved: after a reload the count is still none', () => {
    asSaber()
    const [x] = freeRows()
    fromCrewList(PID.hunter, x!)
    expect(globalUndo().ok).toBe(true)
    const n = ELOG.rows.length
    elogLoad()
    expect(ELOG.rows.length, 'every line read back').toBe(n)
    expect(count().all).toBe(0)
  })
})
