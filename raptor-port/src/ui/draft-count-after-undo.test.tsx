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
import { writeSign } from './oilsign'
import { SCHED, dayApproved, signShown, signClear } from '../engine/publish'
import { commitSetDayApproved, commitUnpublish } from '../state/sched-commit'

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

  /* F4 of chat 345's walk (W3-1.6): a sign-off and its own Undo still read "1 change" — a sign-off is kept in the day's
     book record, which the Undo's line writer placed on no day, so the Undo wrote no line and nothing marked the
     sign-off's line taken back. Driven through the box's own write (ui/oilsign.ts writeSign) and the top bar's Undo. */
  it('F4: a sign-off, then its Undo → no count; Redo → "1 change"; the window lists all three lines', () => {
    asSaber()
    writeSign(FRI, 'cur', PID.hunter)
    expect(SCHED.sign?.[FRI]?.cur, 'CUR CK is signed').toBe(PID.hunter)
    expect(count().all, 'the sign-off: 1 change').toBe(1)
    expect(globalUndo().ok, 'the top bar\'s Undo').toBe(true)
    expect(SCHED.sign?.[FRI]?.cur || '', 'the box is empty again').toBe('')
    expect(count().all, 'after the Undo: no count').toBe(0)
    expect(globalRedo().ok, 'the top bar\'s Redo').toBe(true)
    expect(count().all, 'after the Redo: 1 change').toBe(1)
    expect(linesFor([fri()]).length, 'the window: the sign-off, its Undo, its Redo').toBe(3)
  })

  /* F4's publish case (chat 345's walk, W2-1): a man put on, the four boxes signed, the day published, then the publish
     undone. The Undo clears the four boxes on purpose — a pulled-back day must be signed again before it goes out
     (state/sched-commit.ts schedPostRestore, GU5-005) — so the day's net change is the man alone, yet it read "5 changes":
     the four sign-off lines were not the Undo's own steps and still counted. A box's sign-offs count as the box stands now:
     a day's boxes start empty (a fresh day, and every publish spends them), so a box signed now is one change, an empty box
     none, however often it was signed, cleared or re-signed. */
  const signAll = (who: string) => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, who) }
  it('F4 (W2-1): a man put on, four sign-offs, published, the publish undone → "1 change" (the man)', () => {
    asSaber()
    const [x] = freeRows()
    fromCrewList(PID.hunter, x!)
    signAll(PID.saber)
    expect(count().all, 'the man and four sign-offs').toBe(5)
    expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true)
    expect(dayApproved(FRI), 'the day is published').toBe(true)
    expect(globalUndo().ok, 'the publish undone').toBe(true)
    expect(dayApproved(FRI), 'the day is not published').toBe(false)
    expect(Object.values(SCHED.sign?.[FRI] || {}).filter(Boolean), 'the Undo cleared the four boxes').toEqual([])
    expect(count().all, 'the man alone').toBe(1)
  })

  it('F4: a box signed, then cleared by hand → none; signed by one man and re-signed by another → "1 change"', () => {
    asSaber()
    writeSign(FRI, 'cur', PID.hunter)
    writeSign(FRI, 'cur', '')
    expect(count().all, 'signed and cleared: nothing changed').toBe(0)
    writeSign(FRI, 'cur', PID.hunter)
    writeSign(FRI, 'cur', PID.saber)
    expect(count().all, 'the box now signed: one change').toBe(1)
    expect(linesFor([fri()]).length, 'the window still lists all four lines (D338)').toBe(4)
  })

  /* W1-3 of chat 345's walk (dispositioned by chat 346): a man moved out of his row, then a second man moved into the row
     he left — two moves — read "3 changes" (the walk: "4" with a time beside them, the window's tab 3). The row he left
     holds two lines of two different moves; netting that row into one line broke both moves apart. D118: a move counts
     one. */
  it('W1-3: a man moved out of his row, then another moved into the row he left → "2 changes" (D118: a move counts one)', () => {
    asSaber()
    /* the fixture: two of Friday's free rows seated before any change is made (as the demo's Monday seats them) */
    const [a, b, f] = freeRows() as [number, number, number]
    const rows = ((DAYS[FRI] as any).allhands as any[])
    rows[a].who = PID.hunter; rows[b].who = PID.ranger
    const manA = onRow(a), manB = onRow(b)
    fromRow(a, f!)
    expect(count().all, 'one move').toBe(1)
    fromRow(b, a)
    expect(onRow(a), 'the second man is in the row the first left').toBe(manB)
    expect(onRow(f!)).toBe(manA)
    expect(count().all, 'two moves').toBe(2)
    expect(linesFor([fri()]).length, 'the window lists the two moves, a line each').toBe(2)
  })

  it('F4: a box signed, then the day changed under it (the box reads empty, to be signed again) → the change alone; put back → the sign-off alone', () => {
    asSaber()
    const [x] = freeRows()
    writeSign(FRI, 'cur', PID.saber)
    expect(count().all, 'the sign-off').toBe(1)
    fromCrewList(PID.hunter, x!)
    expect(signShown(FRI).cur, 'the box reads empty: the day moved out from under it').toBe('')
    expect(count().all, 'the man alone — the box shows no sign-off').toBe(1)
    expect(globalUndo().ok, 'the drop undone').toBe(true)
    expect(signShown(FRI).cur, 'the content put back: the name returns').toBe(PID.saber)
    expect(count().all, 'the sign-off alone').toBe(1)
  })

  /* R10 of chat 346's reads (Fable F6, Astra's tidiness note): the count reads the boxes as they stand, and the app can
     empty them without writing a line (state/sched-commit.ts schedPostRestore → signClear). The day's chip remembers its
     count between redraws; it must notice the boxes changed. No press found that empties them with no line at all — this
     holds the memory to the boxes, so a later one cannot leave a stale count. */
  /* R1 of chat 346's reads (Opus 1, Fable F1): the same day as F4's publish case, the publish taken back by the day's own
     Unpublish button instead of the top bar's Undo. The withdrawn publish stayed the day's netting point, so the man and
     the four sign-offs before it counted as written and the publish and its withdrawal counted too: "7 changes". A publish
     and its withdrawal count nothing — the writer's reading of D3461 (a thing put back), put to him. */
  it('R1: a man put on, four sign-offs, published, then the Unpublish button → "1 change" (the man), as by Undo', () => {
    asSaber()
    const [x] = freeRows()
    fromCrewList(PID.hunter, x!)
    signAll(PID.saber)
    expect(count().all, 'the man and four sign-offs').toBe(5)
    expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true)
    expect((commitUnpublish(FRI) as { ok?: boolean }).ok, 'the Unpublish button').toBe(true)
    expect(dayApproved(FRI), 'the day is not published').toBe(false)
    expect(count().all, 'the man alone').toBe(1)
    expect(linesFor([fri()]).length, 'the window still lists every line: the man, four sign-offs, the publish, its withdrawal').toBe(7)
  })
  it('R1: signed, published and unpublished, nothing else → no count', () => {
    asSaber()
    signAll(PID.saber)
    expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true)
    expect((commitUnpublish(FRI) as { ok?: boolean }).ok, 'the Unpublish button').toBe(true)
    expect(count().all).toBe(0)
  })

  it('R10: the boxes emptied with no line written → the chip\'s remembered count follows them', () => {
    asSaber()
    writeSign(FRI, 'cur', PID.saber)
    expect(count().all, 'the sign-off').toBe(1)
    signClear(FRI)
    expect(count().all, 'the box is empty: nothing').toBe(0)
  })
})
