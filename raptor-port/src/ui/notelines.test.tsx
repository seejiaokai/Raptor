// @vitest-environment jsdom
/* A DAY NOTE'S HISTORY STAYS WITH THE NOTE ([ASTRA-LOOK-BACK-FAULTS], 28 Dec 26; D338, D340, D345). A note's place on its day
   ("the second note") moves when one above it is deleted or dragged. Its lines were kept by that place and renumbered at a delete or
   a drag, but an Undo, a day template or another plan put the notes elsewhere and renumbered nothing: Bravo's bubble told Alpha's
   story. A line is now found by the note it is about, wherever that note stands (engine/editlog.ts lineKey). */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, elogKeySet, elogLoad, elogVal, weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { dayDrafts, draftDup } from '../engine/drafts'
import { addDayTpl, applyDayTpl, dayTplReset } from '../engine/daytpl'
import { noteText } from '../engine/note'
import { txtSet } from '../engine/slots'
import { applyMove } from '../engine/reorder'
import { setPage, afterSchedMutate } from '../state/view'
import { notify, loadWeek } from '../state/store'
import { commitSchedVoid } from '../state/sched-commit'
import { globalUndo, globalRedo } from '../undo/timeline'
import { boardMbtn, openScheduler, switchDraft } from './board'
import { storyOf } from './histbubble'
import { byItem, linesFor } from './changesmodel'
import { jumpOf } from './changesjump'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()
const FRI = 4, W1 = '13/07/2026', W2 = '20/07/2026'
const board = (di = FRI) => { setPage('editsched'); openScheduler(di) }
const turn = () => new Promise<void>(r => setTimeout(r, 0))
const type = (key: string, v: string) => { expect(txtSet(key, v), `${key} typed`).toBe(true); afterSchedMutate(); notify() }
const press = (ds: Record<string, string>) => {
  const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, ds); document.body.appendChild(b)
  boardMbtn({ target: b } as any); b.remove()
}
const drag = async (a: string, b: string) => { expect(applyMove(a, b)).toBe(true); afterSchedMutate(); notify(); await turn() }
const del = async (n = 0) => { press({ ndel: `${FRI}.${n}` }); await turn() }
const undo = async () => { expect(globalUndo().ok).toBe(true); await turn() }
const redo = async () => { expect(globalRedo().ok).toBe(true); await turn() }
const notes = (di = FRI): string[] => ((DAYS[di] as any).notes || []).map(noteText)
/* what the bubble on each note of the day says: "who: from -> to" */
const stories = (di = FRI) => notes(di).map((n, i) => {
  const day = document.createElement('div'); day.className = 'day'; day.dataset.day = String(di)
  const el = document.createElement('input'); el.dataset.bfld = `dn:${di}.${i}`; day.appendChild(el); document.body.appendChild(day)
  const s = storyOf(el).map(r => `${r.who}: ${elogVal(r, 'from')} -> ${elogVal(r, 'to')}`); day.remove(); return [n, ...s]
})
const dots = (di = FRI) => [...elogKeySet()].filter(k => k.startsWith(`dn:${di}.`)).sort()
/* the changes window's groups about notes, each its lines "to", with where a press goes */
const groups = (di = FRI) => byItem(linesFor([weekDates(CURWEEK)[di]!]), false).filter(g => g.entries.some(e => e.row.pl?.startsWith('note:') && e.row.key))
  .map(g => [g.title, ...g.entries.map(e => `${e.to} @${jumpOf({ ...e.line, key: e.key, date: e.date } as any, weekDates(CURWEEK), null)?.keys[0] ?? 'nowhere'}`)])
/* three notes on a day by two hands: Alpha (Saber), Bravo (Hunter), Charlie (Saber) */
const three = async (di = FRI, tag = '') => {
  signInAs('saber'); board(di)
  while (notes(di).length) press({ ndel: `${di}.0` })
  for (let i = 0; i < 3; i++) press({ nadd: String(di) })
  type(`dn:${di}.0`, 'Alpha' + tag); await turn()
  signInAs('hunter'); board(di); type(`dn:${di}.1`, 'Bravo' + tag); await turn()
  signInAs('saber'); board(di); type(`dn:${di}.2`, 'Charlie' + tag); await turn()
  expect(notes(di)).toEqual(['Alpha' + tag, 'Bravo' + tag, 'Charlie' + tag])
}
const A = ['Alpha', 'Saber:  -> Alpha'], B = ['Bravo', 'Hunter:  -> Bravo'], C = ['Charlie', 'Saber:  -> Charlie']
const all = (...x: string[][]) => x.map(([n, ...s]) => [n, ...s.map(v => expect.stringMatching(new RegExp(v.replace(':  -> ', ':.* -> ') + '$')))])
const right = async (...x: string[][]) => {
  expect(stories()).toEqual(all(...x)); expect(dots()).toEqual(x.map((_, i) => `dn:${FRI}.${i}`))
  elogLoad(); expect(stories(), 'after a reload').toEqual(all(...x))
}

describe('each note its own story, whatever moved it', () => {
  it('a note deleted, Undo, Redo, Undo; a reload after each', async () => {
    await three(); await right(A, B, C)
    await del(); await right(B, C)
    await undo(); await right(A, B, C)
    await redo(); await right(B, C)
    await undo(); await right(A, B, C)
  })
  it('a note dragged to the foot, Undo, Redo; and dragged back by hand', async () => {
    await three()
    await drag(`mv:n.${FRI}.0`, `mv:n.${FRI}.2`); await right(B, C, A)
    await undo(); await right(A, B, C)
    await redo(); await right(B, C, A)
    await drag(`mv:n.${FRI}.2`, `mv:n.${FRI}.0`); await right(A, B, C)
  })
  it('the lines kept are never rewritten: the same key and words after a delete and its Undo', async () => {
    await three(); const kept = () => ELOG.rows.slice(0, n).map(r => [r.lineId, r.key, r.lbl, r.from, r.to].join('|')), n = ELOG.rows.length, was = kept()
    await del(); expect(kept()).toEqual(was)
    await undo(); expect(kept()).toEqual(was)
  })
  it('the same weekday of another week keeps its own', async () => {
    signInAs('saber'); board(); await three()
    loadWeek(W2); notify(); await three(FRI, ' two'); const next = stories()
    loadWeek(W1); notify(); signInAs('saber'); board(); await right(A, B, C)
    await del(); await undo(); await right(A, B, C)
    loadWeek(W2); notify(); signInAs('saber'); board()
    expect(stories()).toEqual(next)
  })
})

describe('the changes window', () => {
  it('each note is an item of its own, a press going where the note stands; a deleted one is listed under its own, and goes nowhere', async () => {
    await three()
    const said = (a: string, b: string, c: string) => [['Day note', `Charlie @${c}`], ['Day note', `Bravo @${b}`], ['Day note', `Alpha @${a}`]]
    expect(groups()).toEqual(said('dn:4.0', 'dn:4.1', 'dn:4.2'))
    await del(); expect(groups()).toEqual(said('nowhere', 'dn:4.0', 'dn:4.1'))
    await undo(); expect(groups()).toEqual(said('dn:4.0', 'dn:4.1', 'dn:4.2'))
    await drag(`mv:n.${FRI}.0`, `mv:n.${FRI}.2`); expect(groups()).toEqual(said('dn:4.2', 'dn:4.0', 'dn:4.1'))
  })
})

describe('notes replaced whole on a day not yet published', () => {
  it('another plan: its own notes tell nothing of the first plan\'s; switched back, each its own again', async () => {
    await three(); const a = dayDrafts(FRI)[0]?.id
    expect((commitSchedVoid('sched.slot', () => { draftDup(FRI) }) as { ok?: boolean }).ok).toBe(true); await turn()
    const first = a ?? dayDrafts(FRI)[0]!.id
    await del(0); type(`dn:${FRI}.0`, 'Bravo on plan B'); await turn()
    expect(stories()[0]!.join()).not.toMatch(/Alpha/)
    expect((commitSchedVoid('sched.slot', () => { switchDraft(FRI, first) }) as { ok?: boolean }).ok).toBe(true); await turn()
    expect(notes()).toEqual(['Alpha', 'Bravo', 'Charlie'])
    expect(stories()[0]!.join()).toMatch(/Alpha/); expect(stories()[0]!.join()).not.toMatch(/Bravo/)
    expect(stories()[1]!.join()).toMatch(/Hunter/); expect(stories()[1]!.join()).not.toMatch(/Alpha/)
  })
  it('a day template: its notes are new, so none wears the old notes\' stories; its Undo brings them back', async () => {
    signInAs('saber'); board(3); while (notes(3).length) press({ ndel: '3.0' })
    press({ nadd: '3' }); type('dn:3.0', 'From the template'); press({ nadd: '3' }); type('dn:3.1', 'And another'); await turn()
    const t = addDayTpl(3, 'Brief day')!
    await three()
    try {
      signInAs('saber'); board()
      expect((commitSchedVoid('sched.slot', () => { expect(applyDayTpl(FRI, t.id)).toBe(true) }) as { ok?: boolean }).ok).toBe(true); await turn()
      expect(notes()).toEqual(['From the template', 'And another'])
      expect(stories().map(x => x.length)).toEqual([1, 1]); expect(dots()).toEqual([])
      await undo(); await right(A, B, C)
    } finally { dayTplReset() }
  })
})
