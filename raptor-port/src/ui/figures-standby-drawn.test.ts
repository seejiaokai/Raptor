// @vitest-environment jsdom
/* THE DAY'S FIGURES AS THEY ARE DRAWN, FOR A MAN ONLY STANDING BY (owner D2858, 26 Nov 26 — "the day's figures read a man
   only standing by as free"; [ROUND3-SMALL-BUILDS] (9)). engine/figures-standby-free.test.ts holds the counts; this reads
   the words a person sees: the day's ⓘ panel ("Aircrew tasked", "Free all day") and the "Available crew" panel, open and
   folded, on Monday of the demo week. A man put on an AVALON line that does not fly changes none of them; ticked to fly
   (D1120 (1)) he is a flier in all of them. */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { availByWave } from '../engine/avail'
import { setSlotVal } from '../engine/slots'
import { validate } from '../engine/validate'
import { makeStandalone } from '../engine/waves'
import { initStore } from '../state/store'
import { setSession } from '../state/auth'
import { AVSHUT, setPage } from '../state/view'
import { availHTML, dayInfoHTML } from './html'

const MON = 0
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const text = (e: Element | null | undefined) => (e?.textContent || '').replace(/\s+/g, ' ').trim()
const DSNAP = JSON.stringify(DAYS), ISNAP = JSON.stringify(INPUTS)

/* the ⓘ panel's figure beside a label */
const figure = (label: string) => {
  const row = [...el(dayInfoHTML(MON)).querySelectorAll('.dip-r')].find(r => text(r.querySelector('.k')) === label)
  expect(row, `the panel has a row "${label}"`).toBeTruthy()
  const v = text(row!.querySelector('.v'))
  expect(v, `"${label}" is a plain number`).toMatch(/^\d+$/)
  return Number(v)
}
/* the open panel: each group's own words, and each person under it once: who a drag of him carries, and the callsign printed */
const openPanel = () => {
  AVSHUT.delete(MON)
  return [...el(availHTML(DAYS[MON], MON, true)).querySelectorAll('.ap-grp')].map(g => ({
    words: text(g),
    people: g.nextElementSibling?.classList.contains('ap-grid')
      ? [...g.nextElementSibling.querySelectorAll('.seat')].map(p => p.getAttribute('data-person') + ' ' + text(p.querySelector('.puck .nm'))) : [],
  }))
}
const folded = () => { AVSHUT.add(MON); const t = text(el(availHTML(DAYS[MON], MON, true)).querySelector('.ap-h .n')); AVSHUT.delete(MON); return t }
const drawn = () => { validate(); return { tasked: figure('Aircrew tasked'), free: figure('Free all day'), open: openPanel(), folded: folded() } }
const allDayGroup = (d: ReturnType<typeof drawn>) => d.open[d.open.length - 1]!
const n = (words: string, re: RegExp) => Number(re.exec(words)?.[1] ?? -1)

beforeAll(() => { initStore(); setSession({ user: 'ad', role: 'admin' } as any) })
beforeEach(() => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
  setPage('editsched'); AVSHUT.clear(); validate()
})

describe('D2858 — the ⓘ panel and the Available crew panel, for a man put on an AVALON line and then ticked to fly', () => {
  it('standing by he changes no figure and no list; flying he is one more tasked, one fewer free all day, and off the AVALON band', () => {
    DAYS[MON].waves.push(makeStandalone('avalon'))                     // the wave alone first: it is a band of its own on the strip
    validate()
    const who = availByWave(DAYS[MON]).anyWave.find((id: string) => PEOPLE[id].seat === 'FCP' && !PEOPLE[id].san)!
    expect(who, 'a pilot free all Monday').toBeTruthy()
    const him = who + ' ' + PEOPLE[who].cs
    const before = drawn()
    expect(allDayGroup(before).words).toMatch(/^Available all day · \d+$/)
    expect(allDayGroup(before).people.filter(p => p === him), 'his puck, once').toEqual([him])

    const gi = DAYS[MON].waves.length - 1
    setSlotVal(`${MON}.${gi}.0.0.p`, who)
    const line = DAYS[MON].waves[gi].formations[0].aircraft[0]
    expect(line.p, 'he is on the line').toBe(who)
    /* soft: each figure is reported by itself, so one that is wrong never hides another */
    const standing = drawn()
    expect.soft(standing.tasked, '"Aircrew tasked"').toBe(before.tasked)
    expect.soft(standing.free, '"Free all day"').toBe(before.free)
    expect.soft(standing.open, 'the open panel, every group\'s words and people').toEqual(before.open)
    expect.soft(standing.folded, 'the folded panel\'s one line').toBe(before.folded)

    line.fly = true
    const flying = drawn()
    expect(flying.tasked, 'ticked to fly: one more tasked').toBe(before.tasked + 1)
    expect(flying.free, 'one fewer free all day').toBe(before.free - 1)
    const all0 = n(allDayGroup(before).words, /· (\d+)$/)
    expect(allDayGroup(flying).words).toBe(`Available all day · ${all0 - 1}`)
    expect(allDayGroup(flying).people.filter(p => p.startsWith(who + ' ')), 'gone from it, whatever is printed').toEqual([])
    /* the last band is the AVALON's own. WAVE 1 has landed and its kit is off (15:35) before his shift starts at 19:00, and
       offers him by name. WAVE 2 takes off at 19:20 and 19:45, inside the shift he now flies, so it does not: until
       [STANDBY-FLIES-STRIP-START]'s redesign (26 Dec 26) this line expected him there, because WAVE 2's band ends where the
       AVALON's starts. A row that flies is "treated like a jet that's flying" (D1045): he cannot fly both at 19:20 */
    const bands = flying.open.slice(0, -1), was = before.open.slice(0, -1)
    expect(bands).toHaveLength(3)
    expect(bands.map(b => b.people.filter(p => p === him).length), 'offered in the wave that has landed before his shift, not in the one flying inside it, nor in its own').toEqual([1, 0, 0])
    expect(n(bands[1]!.words, /· (\d+) can fly/), 'and WAVE 2 counts one fewer').toBe(n(was[1]!.words, /· (\d+) can fly/) - 1)
    expect(n(bands[2]!.words, /· (\d+) can fly/)).toBe(n(was[2]!.words, /· (\d+) can fly/) - 1)
    expect(n(flying.folded, /^(\d+) all day/), 'folded').toBe(n(before.folded, /^(\d+) all day/) - 1)
  })
})
