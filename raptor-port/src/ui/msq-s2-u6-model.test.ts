// @vitest-environment jsdom
/* S2 STEP U6, PASS A — THE JUMPS' MODEL (ui/usersfilter-model.ts), ADDITIVE: nothing on the page changes. The brief
   docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md §5 Pass A, §7 "Pass A — the model", its decisions 1 and 5, §3 R1,
   R4, R6, R7, R9; Pass 0's report §8 (the coordinator's answers — G stays 8px). Each case seen failing first. */
import { describe, it, expect } from 'vitest'
import { withThird, signInAs, third, pastMidnight } from '../test-support/msq-world'
import {
  usersView, withPage, countToday, NO_FILTER, NO_CHOICES, type UsersFilter, type UsersView, type FoldChoices,
  jumpsOf, phoneLook, litByPlace, litJump, holdStands, landingJump, jumpFolds, STOP_GAP, type Jump, type JumpKey,
} from './usersfilter-model'
import { accountsLoad } from '../state/accounts'
import { unitsLoad, todayIso } from '../state/units'
import { archivePerson, restoreArchivedPerson, postOut, postingPendingTag } from '../leavewar/sync'
import { notify as raptorNotify } from '../state/store'
import { setPostOut } from '../leavewar/state/store'
import { squadronRows } from './squadrons-model'

withThird()
const reload = () => { unitsLoad(); accountsLoad() }
/* the world: Kestrel on 149 — Raven posting out (4 Jan), Heron posting in (14 Dec), as U5's model test sets them */
function moving(out: boolean, inn: boolean) {
  signInAs('kestrel')
  if (out) expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven posts out').toBe(true)
  if (inn) {
    expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
    expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron back from 14 Dec').toBe(true)
  }
  reload(); signInAs('kestrel'); raptorNotify()
}
const view = (unit: string, q = '', f: UsersFilter = NO_FILTER, folds: FoldChoices = NO_CHOICES): UsersView =>
  withPage(usersView(unit, todayIso(), q, f, { folds }), q, { folds })
const drawn = (js: Jump[]) => js.filter(j => j.onPage)
const live = (js: Jump[]) => js.filter(j => j.onPage && j.shows).map(j => j.key)
/* each jump's count is its heading's own number — "People · n" and each group's count, read from the view's fields */
const headings = (v: UsersView): Record<JumpKey, number> =>
  ({ people: v.people, outgoing: v.outgoing.count, incoming: v.incoming.count, others: v.others.count })
const countsMatch = (v: UsersView) => {
  const h = headings(v)
  for (const j of jumpsOf(v)) expect(j.count, `${j.key}: the heading's own count`).toBe(h[j.key])
}

describe('Pass A — which jumps (decision 1; R1)', () => {
  it('Kestrel on 149, a man leaving, a man arriving, the block filled: four, in order, words and counts as §4, each count its heading\'s', () => {
    moving(true, true)
    const v = view('u149')
    expect(drawn(jumpsOf(v)).map(j => [j.key, j.words, j.short])).toEqual([
      ['people', 'People', 'People'], ['outgoing', 'Outgoing', 'Outgoing'], ['incoming', 'Incoming', 'Incoming'],
      ['others', 'From other squadrons', 'Others'],
    ])
    expect(drawn(jumpsOf(v)).map(j => j.count), 'People (Raven and Heron out of it), Outgoing 1, Incoming 1, the block 3 (Hunter by his Plan, Saber a master admin; Ranger in View only)').toEqual([v.people, 1, 1, 3])
    countsMatch(v)
    expect(live(jumpsOf(v)), 'all live with no search').toEqual(['people', 'outgoing', 'incoming', 'others'])
  })
  it('nobody leaving — three (Outgoing has no jump and the rest close up)', () => {
    moving(false, true)
    const v = view('u149')
    expect(drawn(jumpsOf(v)).map(j => j.key)).toEqual(['people', 'incoming', 'others'])
    countsMatch(v)
  })
  it('nobody leaving or arriving — two', () => {
    moving(false, false)
    const v = view('u149')
    expect(drawn(jumpsOf(v)).map(j => j.key)).toEqual(['people', 'others'])
    countsMatch(v)
  })
  /* (on 149 the block always holds Saber, a master admin of 142; on 142 — Saber's and Hunter's home — nobody of another
     squadron holds a right, so its block is empty) */
  it('the block empty — its jump present, 0, live (Saber on 142)', () => {
    signInAs('saber')
    const v = view('u142')
    expect(v.others.rows.length + v.viewOnly.count, 'premise: nobody in the block').toBe(0)
    const others = jumpsOf(v).find(j => j.key === 'others')!
    expect({ onPage: others.onPage, shows: others.shows, count: others.count }).toEqual({ onPage: true, shows: true, count: 0 })
  })
  it('never one for "View only", Waiting, the Archived fold or a squadron — the four keys and no other', () => {
    moving(true, true)
    signInAs('kestrel')
    expect(archivePerson('osp9').bad, 'setup: an archived man of 149').toBeNull(); reload(); raptorNotify()
    const v = withPage(usersView('u149', todayIso(), '', NO_FILTER, { waiting: 2 }), '', { waiting: 2 })
    expect(v.order.some(g => g.key === 'archived' && g.onPage) && v.order.some(g => g.key === 'viewonly' && g.onPage) && v.order.some(g => g.key.startsWith('sqn:')), 'premise: the others are on the page').toBe(true)
    expect(jumpsOf(v).map(j => j.key)).toEqual(['people', 'outgoing', 'incoming', 'others'])
  })
  it('the same on 150 for Mako, and on 142 for Saber and for Hunter: the drawn jumps\' counts are their headings\'', () => {
    for (const [who, unit] of [['mako', third.u150], ['saber', 'u142'], ['hunter', 'u142']] as const) {
      signInAs(who)
      const v = view(unit)
      expect(drawn(jumpsOf(v)).map(j => j.key), `${who}: People and the block always`).toEqual(expect.arrayContaining(['people', 'others']))
      expect(drawn(jumpsOf(v))[0]!.key, `${who}: People first`).toBe('people')
      countsMatch(v)
    }
  })
})

describe('Pass A — a search (R9)', () => {
  it('"Hun" on 149 — the hidden groups\' jumps not live, the block\'s live, counts whole, the list\'s length and order unchanged', () => {
    moving(true, true)
    const before = jumpsOf(view('u149'))
    const v = view('u149', 'Hun')
    const js = jumpsOf(v)
    expect(js.map(j => j.key)).toEqual(before.map(j => j.key))
    expect(js.map(j => j.onPage)).toEqual(before.map(j => j.onPage))
    expect(live(js)).toEqual(['others'])
    expect(js.map(j => j.count), 'counts whole').toEqual(before.map(j => j.count))
  })
  it('"Bol" on 149 (Bolt, 142\'s, found under "▸ 142" alone) — none of the four live, the list unchanged', () => {
    moving(true, true)
    const before = jumpsOf(view('u149'))
    const js = jumpsOf(view('u149', 'Bol'))
    expect(js.map(j => [j.key, j.onPage, j.count])).toEqual(before.map(j => [j.key, j.onPage, j.count]))
    expect(live(js)).toEqual([])
  })
  it('nothing matching — none live', () => {
    moving(true, true)
    const v = view('u149', 'zzqq')
    expect(v.nobody, 'premise').toBe(true)
    expect(live(jumpsOf(v))).toEqual([])
  })
  it('a tick that empties Outgoing with no search — its jump live (his D3085: the heading stays, "Nobody matches." under it)', () => {
    moving(true, true)
    const PERSONNEL: UsersFilter = { seat: ['Personnel'], cat: [], role: [] }
    const v = view('u149', '', PERSONNEL)
    expect(v.outgoing.rows.length, 'premise: the tick empties it').toBe(0)
    expect(live(jumpsOf(v))).toContain('outgoing')
  })
})

describe('Pass A — the phone\'s look from measured widths (R4; decision 5)', () => {
  const look = (full: number[], row: number, gap = 6, bare = full.map(w => w - 20)) => phoneLook({ full, bare, row, gap })
  it('every label fits its equal share — equal, each the share', () => {
    expect(look([60, 60, 60, 60], 330)).toEqual({ look: 'equal', widths: [78, 78, 78, 78] })
  })
  it('his phone: 78 each in a row of 330 — equal; one pixel over a share — by words', () => {
    expect(look([78, 78, 78, 78], 330).look).toBe('equal')
    expect(look([79, 70, 70, 70], 330)).toEqual({ look: 'words', widths: [79, 70, 70, 70] })
  })
  it('the drawn case s2-11: 67 / 81 / 75 / 60 in a row of 301, 6px gaps — by words, exactly filling; one pixel more — no counts', () => {
    expect(look([67, 81, 75, 60], 301)).toEqual({ look: 'words', widths: [67, 81, 75, 60] })
    expect(look([67, 82, 75, 60], 301, 6, [47, 52, 55, 40])).toEqual({ look: 'bare', widths: [47, 52, 55, 40] })
  })
  it('a share that is not whole (301 → 70.75): 70 fits, 71 does not', () => {
    expect(look([70, 70, 70, 70], 301).look).toBe('equal')
    expect(look([70, 71, 70, 70], 301).look).toBe('words')
  })
  it('three jumps and two jumps, the same steps', () => {
    expect(look([100, 106, 90], 330).look, 'three: share 106').toBe('equal')
    expect(look([100, 107, 90], 330).look).toBe('words')
    expect(look([150, 107, 61], 330).look, 'by words: 318 + 12 = 330').toBe('words')
    expect(look([150, 107, 62], 330).look).toBe('bare')
    expect(look([162, 162], 330).look, 'two: share 162').toBe('equal')
    expect(look([163, 100], 330).look).toBe('words')
    expect(look([200, 124], 330).look, '324 + 6 = 330').toBe('words')
    expect(look([200, 125], 330).look).toBe('bare')
  })
})

/* PASS C1 — R4'S FOURTH LOOK, HIS D3126 (card 70, "as recommended"): where even the bare words overrun the one row, the
   jumps stand two rows of two, all in sight, the counts back where every label with its count fits its half (card 70's
   drawing, c-draw.mjs `wrap`: R4's own first step applied to the half); one to a row where even half a row cannot hold
   a bare label ("Outgoing" on his iPhone at 200%). The figures are Pass 0's fit.txt (the test browser's Arial): with a
   one-figure count 60.7 / 68 / 68 / 53.4, bare 43.4 / 57.3 / 57.3 / 42.7. Pass A's three looks above stand unchanged. */
describe('Pass C1 — the fourth look: two rows of two, then one to a row (his D3126)', () => {
  const FULL = [60.7, 68, 68, 53.4], BARE = [43.4, 57.3, 57.3, 42.7]
  const look = (full: number[], bare: number[], row: number, gap = 6) => phoneLook({ full, bare, row, gap })
  it('card 70 at 150% on his iPhone (a row of 194): two rows of two, the counts back — each a half, 94', () => {
    expect(look(FULL, BARE, 194)).toEqual({ look: 'two', widths: [94, 94, 94, 94] })
  })
  it('card 70 at 200% on his iPhone (a row of 127): two rows of two, no counts — each half, 60.5, holds "Outgoing" bare', () => {
    expect(look(FULL, BARE, 127)).toEqual({ look: 'two-bare', widths: [60.5, 60.5, 60.5, 60.5] })
  })
  it('the 375 phone at 200% (a row of 114): half (54) cannot hold "Outgoing" bare (57.3) — one to a row, the counts back (68 fits 114)', () => {
    expect(look(FULL, BARE, 114)).toEqual({ look: 'one', widths: [114, 114, 114, 114] })
  })
  it('one to a row with no counts where even the whole row cannot hold a label with its count', () => {
    expect(look([40, 70, 40, 40], [30, 50, 30, 30], 60)).toEqual({ look: 'one-bare', widths: [60, 60, 60, 60] })
  })
  it('one pixel either side of the third look\'s edge: the bare words filling the row exactly stay one row; a pixel less — two rows', () => {
    const bare = [40, 50, 50, 40], full = bare.map(w => w + 30)
    expect(look(full, bare, 198).look, '180 + 18 = 198').toBe('bare')
    expect(look(full, bare, 197).look).toBe('two')
  })
  it('one pixel either side of the counts\' edge in two rows: every label with its count fits its half → counts; one pixel over → none', () => {
    const bare = [60, 70, 70, 60]
    expect(look([80, 86, 86, 80], bare, 178).look, 'half (178 − 6) / 2 = 86').toBe('two')
    expect(look([80, 87, 86, 80], bare, 178).look).toBe('two-bare')
  })
  it('one pixel either side of the half: the widest bare label exactly half — two rows; a pixel over — one to a row', () => {
    const full = [90, 90, 90, 90]
    expect(look(full, [50, 70, 60, 50], 146).look, 'half (146 − 6) / 2 = 70').toBe('two-bare')
    expect(look(full, [50, 71, 60, 50], 146).look).toBe('one')
  })
  it('three jumps the same way: two to a row, the third under the first, each a half', () => {
    expect(look([60.7, 68, 53.4], [43.4, 57.3, 42.7], 127)).toEqual({ look: 'two-bare', widths: [60.5, 60.5, 60.5] })
  })
  it('two jumps: where the bare pair overruns the row, one cannot fit its half — one to a row', () => {
    expect(look([60.7, 53.4], [43.4, 42.7], 80).look).toBe('one')
  })
})

describe('Pass A — the lit jump by place (R7 point 3) — changes at his question B (U6)', () => {
  /* 142's desktop page as the questions kit measured it (q2-mid-d.txt, q2-rec-d.txt): the bar's foot 57, the screen 864,
     the whole travel 3014 */
  const D = { pinFoot: 57, screen: 864, travel: 3014 }
  /* …and its phone page (q2-mid-p.txt, q2-rec-p.txt): the bar 49 and the pinned rows 97, the screen 874, travel 2857 */
  const P = { pinFoot: 146, screen: 874, travel: 2857 }
  const heads = (people: number, outgoing: number, incoming: number, others: number) =>
    [{ key: 'people', top: people }, { key: 'outgoing', top: outgoing }, { key: 'incoming', top: incoming }, { key: 'others', top: others }] as { key: JumpKey; top: number }[]
  it('the measured cases: 240px short of the end → "outgoing"; at the end → "others" (desktop and phone)', () => {
    expect(litByPlace({ ...D, left: 240, heads: heads(-2510, 569, 675, 781) })).toBe('outgoing')
    expect(litByPlace({ ...D, left: 0, heads: heads(-2750, 329, 435, 541) })).toBe('others')
    expect(litByPlace({ ...P, left: 252, heads: heads(-2252, 564, 682, 800) })).toBe('outgoing')
    expect(litByPlace({ ...P, left: 0, heads: heads(-2504, 312, 430, 548) })).toBe('others')
  })
  it('at the page\'s top → the first; a heading past the line → its group', () => {
    expect(litByPlace({ ...D, left: 3014, heads: heads(120, 2700, 2806, 2912) })).toBe('people')
    expect(litByPlace({ ...D, left: 1000, heads: heads(-900, 60, 400, 600) }), 'Outgoing\'s heading above the line (65)').toBe('outgoing')
    expect(litByPlace({ ...D, left: 1000, heads: heads(-900, 70, 400, 600) }), 'Outgoing\'s heading 5px below it').toBe('people')
  })
  it('a page with no travel → the first, whatever stands on screen', () => {
    expect(litByPlace({ pinFoot: 57, screen: 864, travel: 0, left: 0, heads: heads(-10, 20, 30, 40) })).toBe('people')
  })
  it('travel shorter than a list-height: the line reaches the screen\'s foot at the end, halfway at half the travel', () => {
    const s = { pinFoot: 57, screen: 864, travel: 300 }
    expect(litByPlace({ ...s, left: 0, heads: heads(100, 300, 500, 863) }), 'at the end the line is the foot (864)').toBe('others')
    expect(litByPlace({ ...s, left: 150, heads: heads(100, 300, 465, 700) }), 'half the travel: the line at 65 + 799 / 2, about 464.5').toBe('incoming')
    expect(litByPlace({ ...s, left: 150, heads: heads(100, 300, 467, 700) })).toBe('outgoing')
  })
  it('the same place read on the way down and on the way up gives the same answer', () => {
    const at = (left: number) => litByPlace({ ...D, left, heads: heads(-2510 + (240 - left), 569 + (240 - left), 675 + (240 - left), 781 + (240 - left)) })
    const steps = [800, 600, 400, 240, 120, 0]
    const down = steps.map(at), up = [...steps].reverse().map(at).reverse()
    expect(up).toEqual(down)
  })
  it('only the live heads are read: a group hidden by a search is never lit; no live head → none', () => {
    expect(litByPlace({ ...D, left: 0, heads: heads(-2750, 329, 435, 541).filter(h => h.key !== 'others') })).toBe('incoming')
    expect(litByPlace({ ...D, left: 0, heads: [] })).toBeNull()
  })
  it('pin: a heading a press has stopped at the stopping line (the bar\'s foot + G) is its own group — at the line and 1px either side', () => {
    const line = D.pinFoot + STOP_GAP
    expect(STOP_GAP, 'G stays the kit\'s 8px (Pass 0 §8 answer 9)').toBe(8)
    for (const y of [line - 1, line, line + 1]) {
      expect(litByPlace({ ...D, left: 2000, heads: heads(-1500, -400, y, y + 300) }), `Incoming at ${y}`).toBe('incoming')
    }
  })
})

describe('Pass A — the lit jump over all (R7: on Users, live, hold, place)', () => {
  const J = (key: JumpKey, live = true): Jump => ({ key, words: key, short: key, count: 1, onPage: true, shows: live })
  const all = [J('people'), J('outgoing'), J('incoming'), J('others')]
  it('Users not on screen → none, whatever the headings measure or is held', () => {
    expect(litJump({ onUsers: false, jumps: all, hold: 'incoming', place: 'others' })).toBeNull()
    expect(litJump({ onUsers: false, jumps: all, hold: null, place: 'people' })).toBeNull()
  })
  it('a held jump stays lit through any place', () => {
    for (const place of ['people', 'outgoing', 'others'] as const) expect(litJump({ onUsers: true, jumps: all, hold: 'incoming', place })).toBe('incoming')
  })
  it('a held jump whose group a search hides → the place decides among live jumps; none live → none', () => {
    const hid = [J('people', false), J('outgoing'), J('incoming', false), J('others')]
    expect(litJump({ onUsers: true, jumps: hid, hold: 'incoming', place: 'others' })).toBe('others')
    expect(litJump({ onUsers: true, jumps: all.map(j => ({ ...j, shows: false })), hold: 'incoming', place: null })).toBeNull()
  })
  it('a place that is not live is never lit — the first live jump stands for it', () => {
    const hid = [J('people', false), J('outgoing'), J('incoming'), J('others')]
    expect(litJump({ onUsers: true, jumps: hid, hold: null, place: 'people' })).toBe('outgoing')
    expect(litJump({ onUsers: true, jumps: hid, hold: null, place: null })).toBe('outgoing')
  })
  it('the hold ends for good when its jump stops being live; the search cleared, still the place — the hold not back', () => {
    const hid = [J('people'), J('outgoing'), J('incoming', false), J('others')]
    const hold = holdStands('incoming', hid)
    expect(hold, 'the search hides Incoming: the hold ends').toBeNull()
    expect(litJump({ onUsers: true, jumps: all, hold, place: 'outgoing' }), 'cleared: the place').toBe('outgoing')
    expect(holdStands('incoming', all), 'a live hold stands').toBe('incoming')
    expect(holdStands(null, all)).toBeNull()
  })
  it('a newer hold replaces an older one; a landing with no jump leaves no hold — the place decides', () => {
    expect(litJump({ onUsers: true, jumps: all, hold: 'incoming', place: 'others' })).toBe('incoming')
    expect(litJump({ onUsers: true, jumps: all, hold: landingJump('people'), place: 'others' }), 'a landing in People replaces it').toBe('people')
    expect(litJump({ onUsers: true, jumps: all, hold: landingJump('sqn:u142'), place: 'others' }), 'a landing under a squadron\'s fold').toBe('others')
  })
  it('a jump not on the page is never lit, held or placed', () => {
    const three = [J('people'), { ...J('outgoing'), onPage: false }, J('incoming'), J('others')]
    expect(litJump({ onUsers: true, jumps: three, hold: 'outgoing', place: 'outgoing' })).toBe('people')
  })
})

describe('Pass A — a landing\'s jump (R7\'s mapping)', () => {
  it('People, Outgoing, Incoming → their own; the block and "View only" → "From other squadrons"; a squadron\'s fold, the Archived fold, Waiting, nowhere → no hold', () => {
    expect((['people', 'outgoing', 'incoming', 'others', 'viewonly', 'sqn:u142', 'archived', 'waiting'] as const).map(landingJump))
      .toEqual(['people', 'outgoing', 'incoming', 'others', 'others', null, null, null])
    expect(landingJump(null)).toBeNull()
  })
})

describe('Pass A — a press on a folded group (R6: opens it as his own press would; never folds)', () => {
  it('no search: Outgoing folded by his tap — the press makes his tap open; nothing else touched', () => {
    moving(true, true)
    const fo: FoldChoices = { tap: { outgoing: false, u142: true }, q: {} }
    const v = view('u149', '', NO_FILTER, fo)
    expect(v.outgoing.open, 'premise: folded').toBe(false)
    const after = jumpFolds(v, 'outgoing', fo, '')
    expect(after).toEqual({ tap: { outgoing: true, u142: true }, q: {} })
    expect(view('u149', '', NO_FILTER, after).outgoing.open).toBe(true)
  })
  it('with a search: Outgoing folded by his press during it — the press made during the search; his tap untouched', () => {
    moving(true, true)
    const fo: FoldChoices = { tap: { incoming: false }, q: { outgoing: false } }
    const v = view('u149', 'rav', NO_FILTER, fo)
    expect(v.outgoing.open, 'premise: matched but folded by his press').toBe(false)
    const after = jumpFolds(v, 'outgoing', fo, 'rav')
    expect(after).toEqual({ tap: { incoming: false }, q: { outgoing: true } })
    expect(view('u149', 'rav', NO_FILTER, after).outgoing.open).toBe(true)
  })
  it('an open group\'s choice untouched; People never folds', () => {
    moving(true, true)
    const fo: FoldChoices = { tap: { u142: true }, q: {} }
    const v = view('u149', '', NO_FILTER, fo)
    expect(v.others.open, 'premise: open').toBe(true)
    expect(jumpFolds(v, 'others', fo, '')).toBe(fo)
    expect(jumpFolds(v, 'people', fo, '')).toBe(fo)
  })
})

/* U6 FIX ROUND 3 — Astra's read, finding 3 (reproduced in the repro file, moved here): a posting out with no outcome
   ("off the manpower, nothing else" — D303) leaves him on the roster after his date; the counts as of today (his D3100,
   D3128) stop counting him from it, his row still listed and tagged. Seen failing first: 10, 10, "10 people".
   Since his D3164 (3 Dec 26, replacing D303) no door makes such a posting; one already stored is practice data (D56),
   still read as before, so it is written here with the store. */
describe('Fix round 3 — a posting out with no outcome stops counting on its date (D3100, D3128), his row still listed', () => {
  it('Harrier posted out of 149 on 16 Jul, no outcome (stored — practice data): on the 16th both Squadrons and 142\'s fold of 149 count 9, his row still there', () => {
    signInAs('kestrel')
    expect(countToday('u149', todayIso())).toBe(10)
    expect(setPostOut('har9', '2026-07-16', 'none'), 'setup: a posting stored with no choice (practice data, D56)').toBe(true)
    expect(countToday('u149', todayIso()), 'he still counts the day before').toBe(10)
    expect(pastMidnight()).toBe('2026-07-16')
    expect(postingPendingTag('har9'), 'the premise: his row reads posted out').toBe('posted out 16 Jul')
    const sq = squadronRows(todayIso()).find(r => r.id === 'u149')!
    signInAs('hunter')
    const fold = usersView('u142', todayIso(), '', NO_FILTER).folds.find(f => f.unit === 'u149')!
    expect(fold.rows, 'his row stays listed').toContain('har9')
    expect({ count: countToday('u149', todayIso()), fold: fold.count, words: sq.sub.match(/\d+ people$/)?.[0] })
      .toEqual({ count: 9, fold: 9, words: '9 people' })
  })
})
