// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES WHERE LINES OR PLACEHOLDERS READ THE SAME ([ASTRA-LOOK-BACK-FAULTS]; the names plan §12, 4; D4780, D4782, D4532). Of two
   In-time lines given the same words by two people each is its own maker's, through a sort, a version loaded and as many pairs as there
   are; of two ALL AVAIL on one row each is theirs who put it there. Each case is one a fresh reader pressed on 29 Dec 26, by the app's own
   controls (test-support/waiting-doors.ts). Every name is asked again once the history is read back from the store. */
import { describe, expect, it } from 'vitest'
import { ACCT, PID, useMsqWorld } from '../test-support/msq-world'
import { arrow, press } from '../test-support/waiting-kit'
import { amend, as, copyPlan, friday, FRI, intime, load, note, plainDay, plan, publish, said, seat, settle, traffic, two, useFriday, version, whoFor } from '../test-support/waiting-doors'
import { elogLoad } from '../engine/editlog'
import { saveAccess } from '../state/accounts'
import { writeFill } from '../state/store'
import { askSortAll, boardHTML, sortAllCommit } from './board'
import { applyDrop, dragFrom, setDrag } from './drag'

useMsqWorld(); useFriday()

const start = () => { as('saber', 6); saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } }); plainDay(); as('saber', 7) }
const who = (words: RegExp) => { const names = whoFor(words); elogLoad(); expect(whoFor(words)).toEqual(names); return names }
const lines = () => friday().waves[0].intimes as string[]
const autoSort = async () => { press({ sortsec: `w.${FRI}.0` }); await settle() }

describe('a sort keeps lines that read the same in their own order', () => {
  it('Auto sort: BUS typed over ALPHA by Saber and over BRAVO by Hunter, sorted, and the first taken off: the other is Hunter’s', async () => {
    start(); await intime(0, 'ALPHA'); await intime(1, '06:00H'); await intime(2, 'BRAVO'); await publish()
    as('saber', 8); await intime(0, 'BUS'); as('hunter', 9); await intime(2, 'BUS')
    as('saber', 10); await autoSort(); expect(lines().slice(1)).toEqual(['BUS', 'BUS']); await intime(1, null)
    expect(said()).toEqual(expect.arrayContaining([expect.objectContaining({ what: 'BRAVO → BUS', who: 'Hunter' })]))
  })
  it('Auto sort: of two added, the first taken off again', async () => {
    start(); await intime(0, '06:00H'); await publish()
    as('saber', 8); await intime(1, 'BUS'); arrow(`mv:it.${FRI}.0.0`, `mv:it.${FRI}.0.1`); await settle()
    as('hunter', 9); await intime(2, 'BUS'); as('saber', 10); await autoSort(); expect(lines().slice(1)).toEqual(['BUS', 'BUS']); await intime(1, null)
    expect(who(/BUS/)).toEqual(['Hunter'])
  })
  it('Sort all: the same', async () => {
    start(); await intime(0, '06:00H'); await publish()
    as('saber', 8); await intime(1, 'BUS 08:00H'); arrow(`mv:it.${FRI}.0.0`, `mv:it.${FRI}.0.1`); await settle(); as('hunter', 9); await intime(2, 'BUS 08:00H')
    as('kestrel', 10); askSortAll(FRI); sortAllCommit(); await settle(); expect(lines().slice(1)).toEqual(['BUS 08:00H', 'BUS 08:00H']); await intime(1, null)
    expect(who(/BUS/)).toEqual(['Hunter'])
  })
  it('a drag is no sort: the line that was dragged is followed', async () => {
    start(); await intime(0, 'FOX'); await intime(1, 'HELO'); await intime(2, 'VIP'); await publish()
    as('saber', 8); await intime(0, 'BUS'); as('hunter', 9); await intime(2, 'BUS'); arrow(`mv:it.${FRI}.0.0`, `mv:it.${FRI}.0.1`); await settle()
    as('saber', 10); await intime(1, null)
    expect(who(/BUS/)).toEqual(['Hunter'])
  })
})

describe('each group of words is followed by itself', () => {
  it.each([['In-time', intime], ['Traffic', traffic]] as const)('a version loaded leaves one of two %s lines alike: nobody can tell which, and the line taken off beside them is the loader’s', async (_, door) => {
    start(); await door(0, 'HELO DROP'); await publish(); const v0 = version()
    await door(1, 'BUS'); await door(2, 'JET'); expect(await amend()).toBe(true)
    as('saber', 8); await door(1, 'HELO DROP'); as('hunter', 9); await load(v0)
    expect(who(/JET/)).toEqual(['Hunter']); expect(who(/BUS/)).toEqual(['earlier'])
  })
  it('seven pairs alike do not hide who took one line off', { timeout: 60_000 }, async () => {
    start(); const words = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO', 'FOXTROT', 'GOLF'], add = (w: string) => intime(lines().length, w)
    for (const w of words) await add(w)
    await publish(); const v0 = version()
    for (const w of [...words, 'JET']) await add(w)
    expect(await amend()).toBe(true)
    as('saber', 8); for (let j = 0; j < 7; j++) await intime(0, null)
    as('hunter', 9); for (let j = 0; j < 7; j++) await intime(0, null)
    as('kestrel', 10); await intime(0, null); expect(lines()).toEqual([])
    as('saber', 11); await load(v0); expect(lines()).toEqual(words)
    expect(who(/In-time removed.*JET/)).toEqual(['Kestrel'])
  })
  it('ways that come to look the same later do not make a name known: eight pairs, half taken off by each of two people', { timeout: 60_000 }, async () => {
    start(); await intime(0, 'ALPHA'); await publish(); const v0 = version()
    const words = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO', 'FOXTROT', 'GOLF', 'HOTEL'], add = (w: string) => intime(lines().length, w)
    for (const w of words.slice(1)) { await add(w); await add(w) }
    expect(await amend()).toBe(true); const al1 = version(); await add('ALPHA'); expect(await amend()).toBe(true)
    as('saber', 8); for (let j = 7; j >= 0; j--) await intime(Math.max(0, 2 * j - 1), null)
    expect(lines()).toEqual([...words.slice(1), 'ALPHA'])
    as('hunter', 9); for (let j = 0; j < 8; j++) await intime(0, null)
    as('saber', 10); await load(al1); expect(lines()).toHaveLength(15); await load(v0); expect(lines()).toEqual(['ALPHA'])
    expect(who(/In-time removed.*ALPHA/)).toEqual(['earlier'])
  })
  it.each([['note', note], ['Traffic', traffic], ['In-time', intime]] as const)('three hands on three %s lines alike: one cleared, one typed over and back, one taken off, plans picked between', async (_, door) => {
    start(); for (let i = 0; i < 3; i++) await door(i, 'BUS')
    const { a, b } = await two(); await publish()
    as('saber', 8); await door(0, 'HELO'); as('hunter', 9); await door(1, 'TAXI'); await door(1, 'BUS')
    as('kestrel', 10); await door(2, null); await copyPlan(); await plan(a); await plan(b)
    expect(who(/HELO/)).toEqual(['Saber']); expect(who(/removed.*BUS/)).toEqual(['Kestrel'])
  })
  it('a line made of two groups’ words, one taken off by Saber and another typed by Hunter: the later of the two', async () => {
    start(); await intime(0, 'ALPHA'); await intime(1, 'BUS'); await publish()
    as('saber', 8); await intime(1, null); as('hunter', 9); await intime(1, 'JET')
    for (const l of said()) expect(l.who, JSON.stringify(l)).toBe(/JET/.test(l.what) ? 'Hunter' : 'Saber')
    expect(who(/JET/)).toEqual(['Hunter'])
  })
})

describe('placeholders alike on one row', () => {
  const people = (...l: string[]) => { friday().allhands[0].who = l }
  const append = async () => { writeFill(`a:${FRI}.0.+`, 'allavail'); await settle() }
  const cell = (i: number, x: string) => seat(`a:${FRI}.0.${i}`, x)
  it('two put on by Saber and taken off again, then one by Hunter: Hunter', async () => {
    start(); people(); await publish(); as('saber', 8); await append(); await append(); await cell(1, ''); await cell(0, ''); expect(said()).toEqual([])
    as('hunter', 9); await append(); expect(who(/ALL AVAIL/)).toEqual(['Hunter'])
  })
  it('one put over Ranger by Saber, and Ranger put back by Hunter, who puts two over the others: both Hunter’s', async () => {
    start(); people(PID.ranger, 'pike', 'rocky'); await publish(); as('saber', 8); await cell(0, 'allavail')
    as('hunter', 9); await cell(1, 'allavail'); await cell(0, PID.ranger); await cell(2, 'allavail')
    expect(who(/ALL AVAIL/)).toEqual(['Hunter', 'Hunter'])
  })
  it('one by Saber, one by Hunter, who takes the first off and puts another on: both Hunter’s', async () => {
    start(); people(); await publish(); as('saber', 8); await append(); as('hunter', 9); await append(); await cell(0, ''); await append()
    expect(who(/ALL AVAIL/)).toEqual(['Hunter', 'Hunter'])
  })
  it('…and the third put on by a third person, with plans picked and a copy made after: each his own', async () => {
    start(); people(); const { a, b } = await two(); await publish(); as('saber', 8); await append()
    as('hunter', 9); await append(); await cell(0, ''); as('kestrel', 10); await append(); await plan(a); await plan(b); await copyPlan()
    expect(who(/ALL AVAIL/)).toEqual(['Kestrel', 'Hunter'])
  })
  it('the one that went out, taken off by Saber and put back in another place by Hunter, is that one again: taken off there by Kestrel, it is Kestrel’s', async () => {
    start(); people('allavail', 'pike'); await publish(); as('saber', 8); await cell(0, ''); expect(who(/ALL AVAIL/)).toEqual(['Saber'])
    as('hunter', 9); await append(); expect(whoFor(/ALL AVAIL/)).toEqual([]); as('kestrel', 10); await cell(2, ''); expect(who(/ALL AVAIL/)).toEqual(['Kestrel'])
  })
  it('…and with it back in another place, one more put where it stood by Kestrel: Kestrel’s', async () => {
    start(); people('allavail', 'pike'); await publish(); as('saber', 8); await cell(0, ''); as('hunter', 9); await append()
    as('kestrel', 10); await cell(0, 'allavail'); expect(who(/ALL AVAIL/)).toEqual(['Kestrel'])
  })
  /** the puck itself, dropped on the row's + ADD, or one dragged off the row */
  const drop = async (off?: number) => {
    const host = document.createElement('div'); host.innerHTML = boardHTML(FRI); document.body.append(host)
    try {
      if (off == null) { setDrag({ kind: 'roster', id: 'allavail' } as any); expect(applyDrop(host.querySelector(`[data-fill="a:${FRI}.0.+"]`)!, 0, 0)).toBe(true) }
      else { setDrag(dragFrom(host.querySelector(`[data-slot="a:${FRI}.0.${off}"]`)!)); expect(applyDrop(document.body, 0, 0)).toBe(true) }
    } finally { host.remove() }
    await settle()
  }
  it.each([[0, ['', 'allavail', 'allavail'], ['Hunter', 'Hunter']], [1, ['allavail', 'allavail'], ['Hunter', 'Saber']]] as const)('dropped on by Saber and by Hunter, who drags number %i off and drops another on', async (off, row, names) => {
    plainDay(); as('saber', 7); people(); await publish(); as('saber', 8); await drop(); as('hunter', 9); await drop(); await drop(off); await drop()
    expect(friday().allhands[0].who).toEqual(row); expect(who(/ALL AVAIL/)).toEqual(names)
  })
})
