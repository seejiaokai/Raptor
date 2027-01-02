/* THE MARKS OF A PUBLISHED FRIDAY, READ OFF THE APP'S OWN DRAWERS ([UNPUBLISH-MARKS], 1 Jan 27; D98, D4964). A mark is a number:
   0 plain, 1 and up the colour of that amendment, below 0 waiting. Used by ui/marks-*.test.tsx. Never part of the app. */
import { beforeEach, expect } from 'vitest'
import { useMsqWorld } from './msq-world'
import { as, friday, intime, note, plainDay, said, traffic, useFriday } from './waiting-doors'
import { arrow } from './waiting-kit'
import { amend, copyPlan, FRI, go, load, pend, plan, plans, redo, settle, undo, unpub, ver } from './ground-load-kit'
import { alAttr, SCHED } from '../engine/publish'
import { trafficRows } from '../engine/trafficmarks'
import { noteText } from '../engine/note'
import { stashPut } from '../engine/weekstash'
import { CURWEEK } from '../engine/waves'
import { joinWeek, stashRows } from '../state/weekrows'
import { commandStream } from '../command'
import { _timelineEntries } from '../undo/timeline'
import { itMarks } from '../ui/html'

/** a plain Friday and Saber at 07:00; `full`: a desk, a sim and a ground line on it too */
export function useMarksWorld(full = false) {
  useMsqWorld()
  useFriday()
  beforeEach(async () => {
    plainDay()
    if (full) {
      const d = friday()
      d.dutywaves = [{ rid: 'dw', label: 'DUTY', rows: [{ rid: 'desk', role: 'SXO', str: '11:00', end: '13:00', id: '' }] }]
      d.sims = { amt: [{ rid: 'sim', label: 'AMT', str: '13:00', end: '14:00', p: '', w: '' }], oft: [] }
      d.ground = [{ rid: 'g1', prog: 'STORES', str: '15:00', end: '16:00', who: '' }]
    }
    as('saber', 7)
    await settle()
  })
}

export const wave = () => friday().waves[0]
export const issue = async (n: number) => {
  expect(await amend(FRI)).toBe(true)
  expect(ver(FRI)).toMatch(new RegExp('#' + n + '$'))
}
export const mark = (a: string) => a.includes('data-aln=') ? -Number(a.match(/data-aln="(\d+)"/)?.[1]) : Number(a.match(/data-alc="(\d+)"/)?.[1] ?? 0)
export const at = (k: string) => mark(alAttr(k))
export const notes = () => friday().notes.map((_: unknown, i: number) => at('dn:4.' + i))
export const times = () => itMarks(FRI, 0, wave()).lines.map(mark)
export const air = () => {
  const w = wave(), rows = trafficRows(FRI, null, w.rid, 0, w.traffic)
  return rows ? rows.map(r => {
    const n = r.mark ? r.mark.seq * (r.mark.kind === 'waiting' ? -1 : 1) : 0
    return 'gone' in r ? 'gap' + n : n
  }) : w.traffic.map(() => 0)
}
export const words = () => [friday().notes.map(noteText), wave().intimes, wave().traffic]

/* the same three lists with their words, to read in a failure */
export const N = (): string[] => friday().notes.map((n: unknown, i: number) => noteText(n) + ':' + at('dn:4.' + i))
export const T = (): string[] => itMarks(FRI, 0, wave()).lines.map((l, i) => wave().intimes[i] + ':' + mark(l))
export const R = (): string[] => {
  const w = wave(), rows = trafficRows(FRI, null, w.rid, 0, w.traffic)
  return rows ? rows.map((r: any) => ('gone' in r ? 'gap' : w.traffic[r.line]) + ':' + (r.mark ? r.mark.seq * (r.mark.kind === 'waiting' ? -1 : 1) : 0)) : w.traffic.map((x: string) => x + ':0')
}

/** one line of each of the three lists typed, or taken off */
export const three = async (i: number, v: string | null) => { await note(i, v); await intime(i, v); await traffic(i, v) }
export const drag = async (i: number, j: number) => { arrow('mv:n.4.' + i, 'mv:n.4.' + j); await settle() }
export const dragT = async (i: number, j: number) => { arrow('mv:it.4.0.' + i, 'mv:it.4.0.' + j); await settle() }

export const steps = () => _timelineEntries().length
export const stream = () => commandStream().length
/** the saved records a run of commands wrote, from a place in the stream */
export const written = (from: number) => commandStream().slice(from).flatMap(e => e.changes)
  .filter(c => ['days', 'sched.book', 'sched.mutes'].includes(c.collection)).map(c => c.id)

// D98, D2618, D4165, D4309. The old line number is no evidence of which of several copies
// survived. Check the colours themselves at each return, including through the saved week rows.
async function reloadFriday() {
  const wk = CURWEEK
  await go(7)
  const rows = stashRows(wk)
  expect(rows?.['#4']).toBeTruthy()
  stashPut(wk, JSON.stringify(joinWeek(rows!, wk)))
  await go(FRI)
}
export async function returnsThrough(n: number, change: () => Promise<void>, original: () => void,
  changed: (seq: number, stage: string) => void) {
  const v = ver(FRI), b = await copyPlan(FRI), a = plans(FRI).find(id => id !== b)!
  original()
  await change()
  const list = said(), seq = n + 1
  changed(-seq, 'waiting')
  await issue(seq)
  changed(seq, 'issued')
  const record = JSON.stringify(SCHED.als.at(-1))
  expect(await unpub(FRI)).toBe(true)
  changed(-seq, 'withdrawn')
  expect(Object.values<any>(SCHED.retired).map(x => JSON.stringify(x.rec))).toContain(record)
  expect([pend(FRI), said()]).toEqual([list.length, list])
  await undo(); changed(seq, 'Undo')
  await redo(); changed(-seq, 'Redo')
  await reloadFriday(); changed(-seq, 'saved rows')
  await plan(FRI, a); original()
  await plan(FRI, b); changed(-seq, 'plan')
  await load(FRI, v); original()
  await undo(); changed(-seq, 'Undo load')
  await redo(); original()
}

/** the marks now, once out, once withdrawn, and through Undo, Redo and another week */
export const round = async (waiting: string[], out: string[], read = N) => {
  expect.soft(read(), 'waiting').toEqual(waiting)
  await amend(FRI); expect.soft(read(), 'out').toEqual(out)
  await unpub(FRI); expect.soft(read(), 'withdrawn').toEqual(waiting)
  await undo(); expect.soft(read(), 'undone').toEqual(out)
  await redo(); expect.soft(read(), 'redone').toEqual(waiting)
  await go(7); await go(FRI); expect.soft(read(), 'another week and back').toEqual(waiting)
}
