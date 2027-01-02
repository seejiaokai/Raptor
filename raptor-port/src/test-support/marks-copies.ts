/* EQUAL LINES, AND A COLOUR ON ONE OF THEM ([UNPUBLISH-MARKS]; D98, D2618, D4165, D4309): one file a number of copies, each about
   five minutes (ui/marks-copies-2.test.tsx, ui/marks-copies-3.test.tsx). */
import { describe, expect, it } from 'vitest'
import { friday, intime, note } from './waiting-doors'
import { arrow } from './waiting-kit'
import { FRI, pend, pub, settle, txt } from './ground-load-kit'
import { issue, notes, returnsThrough, times, useMarksWorld, wave } from './marks-kit'
import { noteText } from '../engine/note'

export const copiesCases = (copies: number) => describe(copies + ' equal copies', () => {
  useMarksWorld(true)
  const vl = '06:00 VL', gym = '05:00 GYM', ru = '07:00 RU', later = '07:10 RU'
  const both = async (i: number, val: string | null) => { await note(i, val); await intime(i, val) }
  const move = async (i: number, j: number) => {
    for (const prefix of ['mv:n.4.', 'mv:it.4.0.']) { arrow(prefix + i, prefix + j); await settle() }
  }
  const read = (text: string[], colours: number[], stage: string) => {
    expect([friday().notes.map(noteText), wave().intimes], stage).toEqual([text, text])
    expect.soft(notes(), stage + ' notes').toEqual(colours)
    expect.soft(times(), stage + ' in-times').toEqual(colours)
  }
  for (let tint = 0; tint < copies; tint++) for (const n of [1, 2, 3])
    for (const at of [0, 1]) for (const act of ['add', 'remove', 'move', 'retype']) {
      it(`${copies} copies, colour ${tint + 1}, AL${n}, ${act} ${at ? 'between' : 'above'}`, async () => {
        const text: string[] = Array(copies).fill(vl), colours: number[] = Array(copies).fill(0)
        colours[tint] = 1
        text.push(ru); colours.push(0)
        if (act !== 'add') { text.splice(at, 0, gym); colours.splice(at, 0, 0) }
        const old = text.map((s, i) => colours[i] ? '06:10 VL' : s)
        friday().notes = old.map((t, i) => ({ rid: 'n' + i, t }))
        wave().intimes = old.slice()
        await settle(); await pub(FRI)
        read(old, old.map(() => 0), 'Original')
        await both(colours.indexOf(1), vl); await issue(1)
        for (let k = 2; k <= n; k++) { await txt('wl:4.0', 'WAVE ' + k); await issue(k) }
        const next = text.slice(), paint = colours.slice()
        const change = async () => {
          if (act === 'add') {
            await both(text.length, gym); await move(text.length, at)
            next.splice(at, 0, gym); paint.splice(at, 0, -1)
          } else if (act === 'retype') {
            await both(at, '05:10 GYM'); next[at] = '05:10 GYM'; paint[at] = -1
          } else {
            next.splice(at, 1); paint.splice(at, 1)
            if (act === 'remove') await both(at, null)
            else { await move(at, copies); next.splice(copies, 0, gym); paint.splice(copies, 0, 0) }
            // A deletion or move alone marks the entire in-time list. A retime exposes the old colours again.
            expect.soft(notes(), 'alone').toEqual(paint)
            expect.soft(times(), 'alone').toEqual(next.map(() => -n - 1))
            expect(pend(FRI)).toBe(2)
            await both(next.length - 1, later)
            next[next.length - 1] = later; paint[paint.length - 1] = -1
          }
          expect(pend(FRI)).toBe(act === 'remove' || act === 'move' ? 4 : 2)
        }
        await returnsThrough(n, change, () => {
          expect(pend(FRI)).toBe(0); read(text, colours, 'back to issue')
        }, (seq, stage) => read(next, paint.map(x => x < 0 ? seq : x), stage))
      }, 60000)
    }

})
