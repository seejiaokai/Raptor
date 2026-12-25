/* THE ONE CHANGES WINDOW'S LINES ([DRAFT-PENDING], 28 Sep 26 — D168, D170; the approved mock-up
   docs/mock/changes-window.html, option A). What a line says, how a move reads as ONE line (Fable F2), the two
   groupings (Item = one group per item, every line item-first — D340, D345, [CHG-BY-ITEM]; Who = by person and
   sitting), what is new to you, and the counts the day chip and the admin's icon show. */
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { beforeEach, describe, expect, it } from 'vitest'
import { ELOG, elogClear, type ELogRow } from '../engine/editlog'
import { setCurWeek, makeStandalone } from '../engine/waves'
import { DAYS as DAYS_SF } from '../engine/data'
import { ridKey as ridKeySF } from '../engine/rowids'
import { linesFor, byWho, byItem, itemOf, entriesOf, whoEntry, dayCounts, weekNew } from './changesmodel'

let n = 0
const row = (x: Partial<ELogRow>): ELogRow => ({
  seq: ++n, t: 1_000_000 + n * 1000, who: 'Hex', pid: 'rocky', di: 1, date: '2026-07-14', key: '', lbl: '', from: '', to: '', ...x,
} as ELogRow)
const put = (...rows: ELogRow[]) => { rows.forEach(r => ELOG.rows.push(r)); ELOG.next = n + 1 }
const newTo = (pid: string) => (r: ELogRow) => !!r.pid && r.pid !== pid   // no seen record: everything by others is new

beforeEach(() => { elogClear(); n = 0; setCurWeek('13/07/2026') })

describe('what a line says', () => {
  it('a man put on a seat: his name, then where', () => {
    put(row({ key: '1.0.0.0.p', lbl: 'RU BFM · #1 FCP', from: '—', to: 'bane' }))
    const [l] = linesFor(['2026-07-14'], newTo('stiff'))
    expect(l!.title).toBe('Ranger')
    expect(l!.text).toBe('put on RU BFM · #1 FCP')
  })

  it('a man taken off a seat: his name, then where he left', () => {
    put(row({ key: '1.0.0.0.p', lbl: 'RU BFM · #1 FCP', from: 'bane', to: '—' }))
    expect(linesFor(['2026-07-14'], newTo('stiff'))[0]!.text).toBe('taken off RU BFM · #1 FCP')
  })

  it('a MOVE — off one place and onto another by the same person, together — is ONE line (Fable F2)', () => {
    put(
      row({ key: 'a:1.3.0', lbl: 'Programme · MET + NOTAM BRIEF', from: 'bane', to: '—' }),
      row({ key: 'a:1.5.0', lbl: 'Programme · SODB', from: '—', to: 'bane' }),
    )
    const ls = linesFor(['2026-07-14'], newTo('stiff'))
    expect(ls).toHaveLength(1)
    expect(ls[0]!.title).toBe('Ranger')
    expect(ls[0]!.text).toBe('moved from Programme · MET + NOTAM BRIEF to Programme · SODB')
    expect(ls[0]!.seqs).toHaveLength(2)
  })

  /* Fable's final read (F7): a man taken off MONDAY and put on TUESDAY is one change on EACH day (the owner's D109), so the
     week must not pair them into one line — the admin's icon would then read 1 while the two days' chips read 1 + 1 */
  it('a man moved to ANOTHER day is one line on each day — never paired into one for the week', () => {
    put(
      row({ di: 0, date: '2026-07-13', key: 'a:0.3.0', lbl: 'Programme · MET + NOTAM BRIEF', from: 'bane', to: '—' }),
      row({ di: 1, date: '2026-07-14', key: 'a:1.5.0', lbl: 'Programme · SODB', from: '—', to: 'bane' }),
    )
    const week = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
    expect(linesFor(week, newTo('stiff'))).toHaveLength(2)
    expect(weekNew(newTo('stiff'))).toBe(2)
  })

  it('two different people\'s edits are never paired into a move', () => {
    put(
      row({ key: 'a:1.3.0', lbl: 'Programme · MET', from: 'bane', to: '—' }),
      row({ key: 'a:1.5.0', lbl: 'Programme · SODB', from: '—', to: 'bane', pid: 'stiff', who: 'Saber' }),
    )
    expect(linesFor(['2026-07-14'], newTo('x'))).toHaveLength(2)
  })

  it('a typed value: where, then from → to', () => {
    put(row({ key: 'gr:1.2.str', lbl: 'Ground · MASS BRIEF · start', from: '06:00', to: '06:15' }))
    const [l] = linesFor(['2026-07-14'], newTo('stiff'))
    expect(l!.title).toBe('Ground · MASS BRIEF · start')
    expect([l!.from, l!.to]).toEqual(['06:00', '06:15'])
  })

  it('newest first', () => {
    put(row({ lbl: 'one' }), row({ lbl: 'two' }))
    expect(linesFor(['2026-07-14'], newTo('stiff')).map(l => l.title)).toEqual(['two', 'one'])
  })

  it('only the days asked for — and a line that spans days on each of them', () => {
    put(row({ lbl: 'Mon', date: '2026-07-13' }), row({ lbl: 'span', date: '2026-07-13', end: '2026-07-15', sect: 'abs' }))
    expect(linesFor(['2026-07-14'], newTo('stiff')).map(l => l.title)).toEqual(['span'])
    expect(linesFor(['2026-07-13'], newTo('stiff')).map(l => l.title)).toEqual(['span', 'Mon'])
  })
})

describe('THE ITEM of a line — from its row-anchored key, never its words (D340, D345; [CHG-BY-ITEM])', () => {
  /* one case per key family the history can hold, and per keyless kind — the closed table of the plan's §2.3 (it replaces
     Astra DP-12's closed list of sections, which went with Group by Where) */
  it('every key family names its item, its title and its detail', () => {
    const T = '2026-07-14'
    const cases: Array<[Partial<ELogRow>, string, string, string]> = [
      [{ key: '1.0.0.0.p', lbl: 'VL BFM · #1 FCP' }, `${T}|F|0.0`, 'Flying · VL BFM', '#1 FCP'],
      [{ key: '1.0.0.1.w', lbl: 'VL BFM · #2 RCP' }, `${T}|F|0.0`, 'Flying · VL BFM', '#2 RCP'],
      [{ key: 'ff:1.0.0.to', lbl: 'VL · take-off' }, `${T}|F|0.0`, 'Flying · VL BFM', 'Take-off'],
      [{ key: 'fr:1.0.0.1', lbl: 'VL · #2 remarks' }, `${T}|F|0.0`, 'Flying · VL BFM', '#2 remarks'],
      [{ key: 'st:1.0.0.0', lbl: 'VL · #1 stores' }, `${T}|F|0.0`, 'Flying · VL BFM', '#1 stores'],
      [{ key: 'ar:1.0.0', lbl: 'VL · area' }, `${T}|F|0.0`, 'Flying · VL BFM', 'Area'],
      [{ key: 'at:1.0.0', lbl: 'VL · area time' }, `${T}|F|0.0`, 'Flying · VL BFM', 'Area time'],
      [{ key: 'wl:1.1', lbl: 'Wave · WAVE 2' }, `${T}|W|1`, 'Wave · WAVE 2', 'Label'],
      [{ key: 'it:1.1', lbl: 'WAVE 2 · In-time' }, `${T}|W|1`, 'Wave · WAVE 2', 'In-time'],   // W6: one name (D504) — "In-time" since D1026
      [{ key: 'ff:1.0.0.rl', lbl: 'VL · rally' }, `${T}|F|0.0`, 'Flying · VL BFM', 'Rally'],   // the formation's own R box (D1026)
      [{ key: 'tr:1.1', lbl: 'WAVE 2 · traffic' }, `${T}|W|1`, 'Wave · WAVE 2', 'Traffic'],
      [{ key: 'd:1.0.0', lbl: 'Duty · SDO' }, `${T}|D|0.0`, 'Duty · SDO', ''],
      [{ key: 'dr:1.0.0.str', lbl: 'Duty · SDO · start' }, `${T}|D|0.0`, 'Duty · SDO', 'Start'],
      [{ key: 'dl:1.1', lbl: 'Duty block · 2nd wave' }, `${T}|DB|1`, 'Duty block · 2nd wave', 'Label'],
      [{ key: 's:1.amt.1.p', lbl: 'Sim · AMT BOX' }, `${T}|S|amt.1`, 'Sim · AMT BOX', 'FCP'],
      [{ key: 's:1.amt.1.pax.1', lbl: 'Sim · AMT BOX' }, `${T}|S|amt.1`, 'Sim · AMT BOX', 'Pax 2'],
      [{ key: 'sr:1.oft.0.label', lbl: 'Sim · OFT EP-5 · label' }, `${T}|S|oft.0`, 'Sim · OFT EP-5', 'Label'],
      [{ key: 'a:1.0.0', lbl: 'Programme · SODB' }, `${T}|A|0`, 'Programme · SODB', ''],
      [{ key: 'ap:1.0.str', lbl: 'Programme · SODB · start' }, `${T}|A|0`, 'Programme · SODB', 'Start'],
      [{ key: 'g:1.2', lbl: 'Ground · MEDICAL APPT' }, `${T}|G|2`, 'Ground · MEDICAL APPT', ''],
      [{ key: 'gr:1.2.end', lbl: 'Ground · MEDICAL APPT · end' }, `${T}|G|2`, 'Ground · MEDICAL APPT', 'End'],
      [{ key: 'dn:1.0', lbl: 'Day note' }, `${T}|N|dn:1.0`, 'Day note', ''],
      [{ key: 'pn:1.0', lbl: 'Programme notes' }, `${T}|N|pn:1.0`, 'Programme notes', ''],
      [{ key: '', iid: 'in7', sub: 'bane', sect: 'abs', itype: 'LL', lbl: 'Ranger · LL added · 14 Jul' }, `${T}|I|in7`, 'Input · Ranger · LL', ''],   // gone: its line keeps the type (Astra FR-04)
      /* …and its own TITLE where it had one ([INPUT-OWN-TITLE], the walk's W4: the heading fell back to "Event" over lines that said "Sports day") */
      [{ key: '', iid: 'in9', sub: 'bane', sect: 'abs', itype: 'Event', iname: 'Sports day', lbl: 'Ranger · Sports day deleted · 14 Jul' }, `${T}|I|in9`, 'Input · Ranger · Sports day', ''],
      [{ key: '', iid: 'in8', sub: 'bane', sect: 'abs', lbl: 'Ranger · LL added · 14 Jul' }, `${T}|I|in8`, 'Input · Ranger', ''],
      [{ key: 'iu:in7', lbl: 'Ranger · LL', from: 'rocky', to: 'bane' }, `${T}|I|in7`, 'Input · Ranger', ''],   // a reassign: named by who holds it now
      [{ key: '', sub: 'rocky', fld: 'q', sect: 'quals', lbl: 'Hex · CAT', from: 'B', to: 'A' }, `${T}|Q|rocky`, 'Quals · Hex', 'CAT'],
      [{ key: '', sub: 'bane', sect: 'abs', lbl: 'Leave War · Ranger · LL 14 Jul: refused' }, `${T}|LW|bane`, 'Leave War · Ranger', ''],
      [{ key: '', sub: 'bane', sect: 'abs', fld: 'posting', lbl: 'Leave War · Ranger · posting out 14 Jul' }, `${T}|LW|bane`, 'Leave War · Ranger', ''],
      [{ key: '', sub: 'bane', sect: 'quals', fld: 'roster', lbl: 'Ranger · added to the roster' }, `${T}|Q|bane`, 'Quals · Ranger', ''],
      [{ key: '', sect: 'day', lbl: 'Published — the Original' }, `${T}|DAY`, 'The day', ''],
      [{ key: '', lbl: 'Programme item added' }, `${T}|DAY`, 'The day', ''],
    ]
    for (const [x, id, title, detail] of cases) {
      const it0 = itemOf(row(x))
      expect([it0.id, it0.title, it0.detail], JSON.stringify(x)).toEqual([id, title, detail])
    }
  })

  /* W7 (the Codex stack check, 5 Oct 26; D530, D340): a Blue/Red answer is a line about a FORMATION. Its record names the
     formation by its hidden row id — which the window read as "the man this line is about" and filed under
     "Leave War · <the hidden code>". It belongs to its flying line, named as the schedule names it. */
  it('W7 a Blue/Red answer is filed under its formation — never under "Leave War" or a hidden code', async () => {
    const { DAYS } = await import('../engine/data')
    const { ridKey } = await import('../engine/rowids')
    const T = '2026-07-14'
    const role = (x: Partial<ELogRow>) => row({ key: '', sect: 'day', fld: 'mission-role', from: 'Unresolved', to: 'Red', ...x })
    /* the formation is gone, or its week is not on screen: its callsign, off the line's own words */
    const gone = itemOf(role({ sub: 'rabc', lbl: 'RU · mission role · Working copy' }))
    expect([gone.id, gone.title, gone.detail]).toEqual([`${T}|MR|rabc`, 'Flying · RU', 'Mission role'])
    /* the last resort wrote the code itself as the name — it is never shown */
    expect(itemOf(role({ sub: 'rabc', lbl: 'rabc · mission role · copied with the day template' })).title).toBe('Flying · line')
    /* the formation is on screen: the very item its other changes are filed under */
    const f: any = (DAYS as any)[1].waves[0].formations[0], had = f.rid
    f.rid = 'rw7live'
    try {
      const live = itemOf(role({ sub: 'rw7live', lbl: `${f.cs} · mission role · Published · AL1` }))
      const sibling = itemOf(row({ key: ridKey('ff:1.0.0.to', DAYS), lbl: `${f.cs} · take-off` }))
      expect(live.title).toBe(`Flying · ${f.cs} ${f.msn}`)
      expect(live.id, 'grouped with the same line').toBe(sibling.id)
      expect(live.detail).toBe('Mission role')
      put(role({ sub: 'rw7live', lbl: `${f.cs} · mission role · Working copy` }), role({ sub: 'rw7live', lbl: `${f.cs} · mission role · copied with the day template`, from: 'Red', to: 'Blue' }))
      const ls = linesFor([T], newTo('stiff'))
      const es = ls.flatMap(l => entriesOf(l))
      expect(es.map(e => [e.title, e.detail, e.text, e.from, e.to]).sort()).toEqual([
        [`Flying · ${f.cs} ${f.msn}`, 'Mission role', 'Working copy', 'Unresolved', 'Red'],
        [`Flying · ${f.cs} ${f.msn}`, 'Mission role', 'copied with the day template', 'Red', 'Blue'],
      ].sort())
      for (const g of byItem(ls, true, [T])) expect(g.title).not.toMatch(/Leave War|rw7live/)
      for (const l of ls) expect(whoEntry(l, true, [T]).title).toBe(`Tue · Flying · ${f.cs} ${f.msn}`)
    } finally { if (had === undefined) delete f.rid; else f.rid = had }
  })

  it('a line with nothing to file it by — no key, no input, no man, no day — is its own item, in its own words', () => {
    const r = row({ key: '', date: null, di: null, lbl: 'Undo' })
    const it0 = itemOf(r)
    expect(it0.id).toBe(`|L|${r.seq}`)
    expect(it0.title).toBe('Undo')
  })

  it('a posting and a roster add read under their man, without repeating him (Fable F3, Astra 05)', () => {
    put(
      row({ key: '', sub: 'bane', sect: 'abs', fld: 'posting', lbl: 'Leave War · Ranger · posting out 14 Jul · Overseas Sqn' }),
      row({ key: '', sub: 'bane', sect: 'quals', fld: 'roster', lbl: 'Ranger · added to the roster' }),
    )
    const es = linesFor(['2026-07-14'], newTo('stiff')).flatMap(l => entriesOf(l))
    expect(es.map(e => [e.title, e.detail, e.text])).toEqual([
      ['Quals · Ranger', '', 'added to the roster'],
      ['Leave War · Ranger', '', 'posting out 14 Jul · Overseas Sqn'],
    ])
  })

  it('a leave begun the week before is filed under its first day IN this week (Fable F9)', () => {
    put(row({ key: '', iid: 'in9', sub: 'bane', sect: 'abs', date: '2026-07-09', end: '2026-07-15', lbl: 'Ranger · LL added · 9 Jul–15 Jul' }))
    const week = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
    expect(byItem(linesFor(week, newTo('stiff')), true, week).map(g => g.title)).toEqual(['Mon · Input · Ranger'])
  })

  it('the SAME name on two rows is two items; the same row renamed between two changes is ONE (identity is the row)', () => {
    put(
      row({ key: 'ap:1.0.str', lbl: 'Programme · SODB · start', from: '05:45', to: '06:00' }),
      row({ key: 'ap:1.1.prog', lbl: 'Programme · MASS BRIEF · item', from: 'MASS BRIEF', to: 'SODB' }),
      row({ key: 'ap:1.1.str', lbl: 'Programme · SODB · start', from: '06:00', to: '06:10' }),
    )
    const g = byItem(linesFor(['2026-07-14'], newTo('stiff')), false)
    expect(g.map(x => x.key)).toEqual(['item:2026-07-14|A|1', 'item:2026-07-14|A|0'])
    expect(g[0]!.entries).toHaveLength(2)
  })

  it('the same event on two days is two items, and in the week view the day leads the title', () => {
    put(
      row({ di: 0, date: '2026-07-13', key: 'ap:0.0.str', lbl: 'Programme · SODB · start', from: '07:45', to: '07:50' }),
      row({ di: 1, date: '2026-07-14', key: 'ap:1.0.str', lbl: 'Programme · SODB · start', from: '05:45', to: '05:50' }),
    )
    const week = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
    const g = byItem(linesFor(week, newTo('stiff')), true)
    expect(g.map(x => x.title)).toEqual(['Tue · Programme · SODB', 'Mon · Programme · SODB'])
    expect(byItem(linesFor(['2026-07-14'], newTo('stiff')), false)[0]!.title).toBe('Programme · SODB')
  })
})

describe('GROUP BY ITEM — the latest-changed item on top, a line per change, item-first words (D340, D345)', () => {
  it('an item changed once is ONE line; changed more, a group whose entries are newest first; the newest item on top', () => {
    put(
      row({ key: 'a:1.0.0', lbl: 'Programme · SODB', from: '—', to: 'bane', t: 1_000_000 }),
      row({ key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start', from: '06:00', to: '06:15', t: 2_000_000 }),
      row({ key: 'a:1.0.1', lbl: 'Programme · SODB', from: '—', to: 'casper', t: 3_000_000 }),
    )
    const g = byItem(linesFor(['2026-07-14'], newTo('stiff')), false)
    expect(g.map(x => [x.title, x.one, x.entries.length])).toEqual([['Programme · SODB', false, 2], ['Programme · MASS BRIEF', true, 1]])
    expect(g[0]!.entries.map(e => e.text)).toEqual(['Outlaw put on', 'Ranger put on'])   // casper's callsign is Outlaw
    const mass = g[1]!.entries[0]!
    expect([mass.detail, mass.from, mass.to]).toEqual(['Start', '06:00', '06:15'])
  })

  it('words are item-first: a man put on, taken off, a seat that changed hands (from → to, the seat named)', () => {
    put(
      row({ key: 'a:1.0.0', lbl: 'Programme · SODB', from: 'bane', to: '—' }),
      row({ key: '1.0.0.0.w', lbl: 'VL BFM · #1 RCP', from: 'bane', to: 'casper' }),
    )
    const es = linesFor(['2026-07-14'], newTo('stiff')).flatMap(l => entriesOf(l))
    const seat = es.find(e => e.title === 'Flying · VL BFM')!
    expect([seat.detail, seat.text, seat.from, seat.to]).toEqual(['#1 RCP', '', 'Ranger', 'Outlaw'])
    expect(es.find(e => e.title === 'Programme · SODB')!.text).toBe('Ranger taken off')
  })

  it('a MOVE shows under BOTH items — "moved in from" where he reached, "moved out to" where he left — and is still ONE change', () => {
    put(
      row({ key: 'a:1.1.0', lbl: 'Programme · MASS BRIEF', from: 'bane', to: '—' }),
      row({ key: 'a:1.0.0', lbl: 'Programme · SODB', from: '—', to: 'bane' }),
    )
    const ls = linesFor(['2026-07-14'], newTo('stiff'))
    expect(ls).toHaveLength(1)                                   // the tab's count
    const g = byItem(ls, false)
    const by = Object.fromEntries(g.map(x => [x.title, x.entries[0]!]))
    expect(by['Programme · SODB']!.text).toBe('Ranger moved in from MASS BRIEF')
    expect(by['Programme · MASS BRIEF']!.text).toBe('Ranger moved out to SODB')
    /* each goes to ITS place */
    expect(by['Programme · SODB']!.key).toBe('a:1.0.0')
    expect(by['Programme · MASS BRIEF']!.key).toBe('a:1.1.0')
    /* a move between two kinds of item keeps the kind */
    elogClear(); n = 0
    put(
      row({ key: 'd:1.0.0', lbl: 'Duty · SDO', from: 'bane', to: '—' }),
      row({ key: 'a:1.0.0', lbl: 'Programme · SODB', from: '—', to: 'bane' }),
    )
    const g2 = byItem(linesFor(['2026-07-14'], newTo('stiff')), false)
    expect(g2.find(x => x.title === 'Programme · SODB')!.entries[0]!.text).toBe('Ranger moved in from Duty · SDO')
  })

  /* the places inside one item, by what the key says (Astra's final read, FR-03): a sim's passengers by number, a desk's or a
     ground row's main place and its extras, a crowd's places — never the row's own number */
  it("a move within one item names its two real places — a sim's passengers, a desk's main and extra, a crowd", () => {
    const cases: Array<[string, string, string, string]> = [
      ['s:1.amt.1.pax.0', 's:1.amt.1.pax.1', 'Pax 1', 'Pax 2'],
      ['d:1.0.2', 'd:1.0.2.x0', 'place 1', 'place 2'],
      ['g:1.2.x0', 'g:1.2', 'place 2', 'place 1'],
      ['a:1.0.0', 'a:1.0.2', 'place 1', 'place 3'],
    ]
    for (const [from, to, a, b] of cases) {
      elogClear(); n = 0
      put(row({ key: from, lbl: 'x', from: 'bane', to: '—' }), row({ key: to, lbl: 'x', from: '—', to: 'bane' }))
      const e = byItem(linesFor(['2026-07-14'], newTo('stiff')), false)[0]!.entries[0]!
      expect([e.text, e.from, e.to], `${from} → ${to}`).toEqual(['Ranger moved', a, b])
    }
  })

  it('a move WITHIN one item is ONE entry — "moved", its two places from → to (Fable F2)', () => {
    put(
      row({ key: '1.0.0.0.p', lbl: 'VL BFM · #1 FCP', from: 'bane', to: '—' }),
      row({ key: '1.0.0.0.w', lbl: 'VL BFM · #1 RCP', from: '—', to: 'bane' }),
    )
    const g = byItem(linesFor(['2026-07-14'], newTo('stiff')), false)
    expect(g).toHaveLength(1)
    expect(g[0]!.one).toBe(true)
    const e = g[0]!.entries[0]!
    expect([e.text, e.from, e.to]).toEqual(['Ranger moved', '#1 FCP', '#1 RCP'])
  })

  it('a keyless line reads without repeating its item: an input, a Leave War decision, a Quals detail', () => {
    put(
      row({ key: '', iid: 'in7', sub: 'bane', sect: 'abs', lbl: 'Ranger · LL added · 14 Jul' }),
      row({ key: '', sub: 'bane', sect: 'abs', lbl: 'Leave War · Ranger · LL 20 Jul: refused', date: '2026-07-14' }),
      row({ key: '', sub: 'rocky', fld: 'q', sect: 'quals', lbl: 'Hex · CAT', from: 'B', to: 'A' }),
    )
    const es = linesFor(['2026-07-14'], newTo('stiff')).flatMap(l => entriesOf(l))
    expect(es.find(e => e.title === 'Input · Ranger')!.text).toBe('LL added · 14 Jul')
    expect(es.find(e => e.title === 'Leave War · Ranger')!.text).toBe('LL 20 Jul: refused')
    const q = es.find(e => e.title === 'Quals · Hex')!
    expect([q.detail, q.text, q.from, q.to]).toEqual(['CAT', '', 'B', 'A'])
  })
})

describe('Group by Who — by person and SITTING', () => {
  it('one person\'s changes with no gap over 30 minutes are one sitting; a longer gap starts another', () => {
    put(
      row({ lbl: 'a', t: 1_000_000 }), row({ lbl: 'b', t: 1_000_000 + 10 * 60_000 }),
      row({ lbl: 'c', t: 1_000_000 + 60 * 60_000 }),
      row({ lbl: 'd', t: 1_000_000 + 61 * 60_000, pid: 'stiff', who: 'Saber' }),
    )
    const g = byWho(linesFor(['2026-07-14'], newTo('x')))
    expect(g.map(x => [x.pid, x.lines.map(l => l.title).join('')])).toEqual([['stiff', 'd'], ['rocky', 'c'], ['rocky', 'ba']])
  })
})

describe('Group by Who keeps its sittings, its lines item-first (D345 (6))', () => {
  it('each line leads with its item; a move once, under the item he reached', () => {
    put(
      row({ key: 'a:1.1.0', lbl: 'Programme · MASS BRIEF', from: 'bane', to: '—' }),
      row({ key: 'a:1.0.0', lbl: 'Programme · SODB', from: '—', to: 'bane' }),
      row({ key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start', from: '06:00', to: '06:15' }),
    )
    const [g] = byWho(linesFor(['2026-07-14'], newTo('stiff')))
    const es = g!.lines.map(l => whoEntry(l, false))
    expect(es.map(e => [e.title, e.detail, e.text])).toEqual([
      ['Programme · MASS BRIEF', 'Start', ''],
      ['Programme · SODB', '', 'Ranger moved in from MASS BRIEF'],
    ])
    expect(whoEntry(g!.lines[1]!, true).title).toBe('Tue · Programme · SODB')
  })
})

describe('the counts', () => {
  it('the day counts what is new to you and what changed; the week counts a line once', () => {
    put(row({ lbl: 'x', date: '2026-07-14' }), row({ lbl: 'mine', pid: 'stiff', date: '2026-07-14' }),
      row({ lbl: 'span', date: '2026-07-13', end: '2026-07-15', sect: 'abs', fld: 'posting' }))   // a kind the schedule shows (D4195)
    const c = dayCounts(newTo('stiff'))
    expect(c['2026-07-14']).toEqual({ fresh: 2, all: 3 })
    expect(c['2026-07-16']).toEqual({ fresh: 0, all: 0 })
    expect(weekNew(newTo('stiff'))).toBe(2)
  })
})

/* THE COUNTS READ THE NET CHANGE ([DRAFT-COUNT-AFTER-UNDO] — his D3461, D3462; D118, D170). The plan's fresh Fable read
   (docs/superpowers/briefs/2026-12-11-draft-count-plan-fable-read.md) — F2: a published day's gold dot; F3: a change you saw,
   put back since, is still new to you. The window's lists are unchanged (linesFor lists every line — D338 (4)). */
describe('the counts read the net change (D3461, D3462)', () => {
  const TUE = '2026-07-14'
  const SODB = { key: 'a:1.5.0', lbl: 'Programme · SODB' }
  it('a step undone counts nothing, nor its Undo line; a Redo brings it back (D3461)', () => {
    put(row({ ...SODB, from: '—', to: 'bane', step: 'p.s1' }), row({ lbl: 'Undo — x', sect: 'day', rv: 'undo', steps: ['p.s1'] }))
    expect(dayCounts(newTo('stiff'))[TUE]).toEqual({ fresh: 0, all: 0 })
    expect(linesFor([TUE], newTo('stiff')), 'the window still lists both').toHaveLength(2)
    put(row({ lbl: 'Redo — x', sect: 'day', rv: 'redo', steps: ['p.s1'] }))
    expect(dayCounts(newTo('stiff'))[TUE]).toEqual({ fresh: 1, all: 1 })
  })
  it('an Undo line kept before the marks existed counts as it always did (D56)', () => {
    put(row({ ...SODB, from: '—', to: 'bane' }), row({ lbl: 'Undo — x', sect: 'day' }))
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(2)
  })
  it('a time typed and typed back counts nothing; typed twice to a new value counts one', () => {
    const STR = { key: 'ap:1.1.str', lbl: 'Programme · MASS BRIEF · start' }
    put(row({ ...STR, from: '06:00', to: '06:15' }), row({ ...STR, from: '06:15', to: '06:00' }))
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(0)
    put(row({ ...STR, from: '06:00', to: '06:30' }), row({ ...STR, from: '06:30', to: '06:45' }))
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(1)
  })
  it('F2: a published day keeps its gold dot — put on, published, then taken off by someone else is a change', () => {
    put(row({ ...SODB, from: '—', to: 'bane', pid: 'stiff' }), row({ lbl: 'Published — the Original', sect: 'day', pid: 'stiff' }),
      row({ ...SODB, from: 'bane', to: '—', pid: 'rocky' }))
    expect(dayCounts(newTo('stiff'))[TUE], 'the put-on, the publish\'s own line, the take-off').toEqual({ fresh: 1, all: 3 })
  })
  it('F3: a move you have seen, dragged back by someone else since, is still new to you', () => {
    put(row({ key: 'a:1.3.0', lbl: 'Programme · MET', from: 'bane', to: '—' }), row({ ...SODB, from: '—', to: 'bane' }))
    const seen = n
    put(row({ ...SODB, from: 'bane', to: '—' }), row({ key: 'a:1.3.0', lbl: 'Programme · MET', from: '—', to: 'bane' }))
    const isNew = (r: ELogRow) => r.seq > seen
    expect(dayCounts(isNew)[TUE], 'nothing changed on the day; one move new to you').toEqual({ fresh: 1, all: 0 })
  })
  it('D3462: someone else\'s change and their Undo, never seen in between: nothing new', () => {
    put(row({ ...SODB, from: '—', to: 'bane', step: 'p.s2' }), row({ lbl: 'Undo — x', sect: 'day', rv: 'undo', steps: ['p.s2'] }))
    expect(weekNew(newTo('stiff'))).toBe(0)
  })
  /* chat 345's FULL check, walker W2-1 (11 Dec 26; Fable's M1, designed blind, reproduced on the built app — the history
     the probe dumped: the put-on, "Published — the Original" (its step undone by the next line), the take-off by hand):
     a publish taken back by Undo leaves the day not yet published, so it is no cut — the man put on before it and taken
     off by hand after it net to nothing, as on any draft day (D3461, D118) */
  it('a publish taken back by Undo is no cut: on before it, off after it by hand, counts nothing (D3461)', () => {
    put(row({ ...SODB, from: '—', to: 'bane', step: 'p.s1' }), row({ lbl: 'Published — the Original', sect: 'day', step: 'p.s6' }),
      row({ lbl: 'Undo — publishing a day', sect: 'day', rv: 'undo', steps: ['p.s6'] }), row({ ...SODB, from: 'bane', to: '—', step: 'p.s8' }))
    expect(dayCounts(newTo('stiff'))[TUE]).toEqual({ fresh: 0, all: 0 })
    expect(linesFor([TUE], newTo('stiff')), 'the window still lists all four').toHaveLength(4)
  })
})

/* SEVERAL PEOPLE FILED TOGETHER ARE ONE ITEM (owner D663, 7 Oct 26: "in the changes window a group filing is one item —
   its kind and how many people, the names listed under it — not a line for each man"). The history still writes a line
   for each man (the plan §3.13: "To go out" finds a line by its man); each carries its record's group id, and "Group
   by: Item" keys a grouped record by its group. "Group by: Who" is unchanged, and so is the day's count.

   SINCE THE ONE-RULE BUILD (owner D756, 11 Oct 26 — an input is ONE record with the list of its people) THIS BLOCK, AND
   THE ONE AFTER IT, PIN THE STORED HISTORY: lines written before that build carry a group id (`grp`), and the records
   of an old group filing — one a man, each a one-person input now (D759 reading 10) — still carry theirs. Those lines
   still gather under their filing's one item, read only, exactly as below; the fixtures are left as the history and
   the store hold them, not rebuilt. An input filed for several people TODAY writes no group id: its one item, titled
   with its people, is pinned in the last block of this file. */
describe('a group filing is one item (D663)', () => {
  const T = '2026-07-14'
  /* the callsign each line names is the man's as the roster has it now (the window draws a renamed callsign live) */
  const cs = (pid: string) => String((PEOPLE as any)[pid]?.cs || pid)
  /* ONE filing is one command: its lines are written in the same moment (`at`) */
  const filed = (iid: string, who: string, extra: Partial<ELogRow> = {}, at = 2_000_000) =>
    row({ key: '', iid, sub: who, sect: 'abs', itype: 'Meeting', grp: 'gA', date: T, lbl: `${cs(who)} · Meeting added · 14 Jul`, t: at, ...extra })
  const MEN = ['bane', 'stiff', 'casper', 'dj']
  const four = () => put(...MEN.map((m, i) => filed('g' + (i + 1), m)))
  /* CORRECTED BY THE CALENDAR JOB'S BUG CHECK, 8 Oct 26 (D624's pair: the approved picture beside the built window).
     These two tests pinned ONE HEADING WITH A LINE FOR EACH MAN - "Ranger - Meeting added", "Saber - Meeting added" ...
     - which is what his ruling said it was not to be ("not a line for each man") and not what the approved picture
     shows: ONE line, "Meeting added - 14 Jul", and the names listed under it. */
  it('four men filed together: ONE item, "Input · Meeting · 4 people" — ONE line for the filing, the four names listed under it', () => {
    four()
    const groups = byItem(linesFor([T], () => false), false, [T]).filter(g => g.key.includes('|IG|'))
    expect(groups).toHaveLength(1)
    expect(groups[0]!.title).toBe('Input · Meeting · 4 people')
    expect(groups[0]!.entries, 'one line, not one for each man').toHaveLength(1)
    expect(groups[0]!.one).toBe(true)
    expect(groups[0]!.entries[0]!.text, 'the change, said once, naming nobody').toBe('Meeting added · 14 Jul')
    expect(groups[0]!.entries[0]!.names, 'the names under it, A to Z').toEqual(MEN.map(cs).sort((a, b) => a.localeCompare(b)))
    expect(byItem(linesFor([T], () => false), false, [T]).some(g => g.key.includes('|I|g')), 'no item of one man’s').toBe(false)
  })
  it('a later change to one man alone is its own line under the item, naming him', () => {
    four()
    put(filed('g2', 'stiff', { lbl: `${cs('stiff')} · Meeting 14 Jul · remarks`, from: 'brief', to: 'room 2' }, 2_600_000))
    const g = byItem(linesFor([T], () => false), false, [T]).find(x => x.key.includes('|IG|'))!
    expect(g.entries, 'the filing, and his own change').toHaveLength(2)
    expect(g.title, 'still four people').toBe('Input · Meeting · 4 people')
    const own = g.entries.find(e => e.to === 'room 2')!
    expect(own.text, 'it names him').toBe(`${cs('stiff')} · Meeting 14 Jul · remarks`)
    expect(own.names).toBeUndefined()
    expect(g.entries.find(e => e.names)!.names).toHaveLength(4)
  })
  /* `[CAL-TOGO-ONE-ITEM]`'s "also seen", fixed with `[GROUP-INPUT-ONE-ROW]` step 6 (the plan §4.8): after one man left a
     shared input, the item was titled "2 people" — those it holds NOW — over a filing line that lists three names. The
     title counts the names its lines list, with whoever it holds now. */
  it('one man has since left: the title counts the names the item lists — "3 people" over its three names, never "2 people"', () => {
    const was = JSON.stringify(INPUTS)
    try {
      put(filed('g1', 'bane'), filed('g2', 'stiff'), filed('g3', 'casper'))
      INPUTS.push({ iid: 'g1', person: 'bane', type: 'Meeting', date: 'Jul 14', yr: 2026, grp: 'gA', grpBy: 'stiff' } as any,
        { iid: 'g2', person: 'stiff', type: 'Meeting', date: 'Jul 14', yr: 2026, grp: 'gA', grpBy: 'stiff' } as any)
      const g = byItem(linesFor([T], () => false), false, [T]).find(x => x.key.includes('|IG|'))!
      expect(g.entries[0]!.names).toHaveLength(3)
      expect(g.title).toBe('Input · Meeting · 3 people')
    } finally { INPUTS.length = 0; JSON.parse(was).forEach((r: any) => INPUTS.push(r)) }
  })
  it('the same words written at ANOTHER time are another line: two filings an hour apart are never merged', () => {
    put(filed('g1', 'bane'), filed('g2', 'stiff'))
    put(filed('g3', 'casper', {}, 2_000_000 + 3_600_000), filed('g4', 'dj', {}, 2_000_000 + 3_600_000))
    const g = byItem(linesFor([T], () => false), false, [T]).find(x => x.key.includes('|IG|'))!
    expect(g.entries.map(e => (e.names || []).length)).toEqual([2, 2])
  })
  it('the same words by ANOTHER person are another line, and a fresh one among them marks the line new', () => {
    put(filed('g1', 'bane', { pid: 'rocky' }), filed('g2', 'stiff', { pid: 'rocky' }), filed('g3', 'casper', { pid: 'stiff', who: 'Saber' }))
    const g = byItem(linesFor([T], r => r.sub === 'stiff'), false, [T]).find(x => x.key.includes('|IG|'))!
    expect(g.entries).toHaveLength(2)
    const two = g.entries.find(e => e.names)!
    expect(two.names).toHaveLength(2)
    expect(two.fresh, 'new to you if any man’s line is').toBe(true)
    expect(g.entries.find(e => !e.names)!.text, 'one man alone keeps his name in the line').toBe(`${cs('casper')} · Meeting added · 14 Jul`)
  })
  it('"Group by: Who" is unchanged — a line each, under whoever made it; and four men are four changes', () => {
    four()
    const lines = linesFor([T], () => false)
    expect(lines).toHaveLength(4)
    expect(byWho(lines).reduce((n, w) => n + w.lines.length, 0)).toBe(4)
  })
  it('an ordinary input keeps its own item, as before', () => {
    put(row({ key: '', iid: 'in7', sub: 'bane', sect: 'abs', itype: 'LL', date: T, lbl: 'Ranger · LL added · 14 Jul' }))
    expect(itemOf(ELOG.rows[0]!, T).id).toBe(`${T}|I|in7`)
  })
})

describe('[INPUT-OWN-TITLE] a shared filing whose men now carry different titles (Sol’s read of the code, 1)', () => {
  const T = '2026-07-14'
  it('its heading names both titles, the same whichever record is stored first — never the first record’s as everybody’s', () => {
    const rec = (iid: string, person: string, title: string) => ({ iid, person, grp: 'gT', grpBy: 'stiff', type: 'Event', title, date: 'Jul 14', yr: 2026, allday: false, s: 600, e: 660, remarks: '' })
    const line: any = { key: '', iid: 'inA', sub: 'bane', sect: 'abs', itype: 'Event', iname: 'Sports day', grp: 'gT', date: T, lbl: 'Ranger · Sports day added · 14 Jul', t: 1, who: 'Saber', pid: 'stiff', di: 1, from: '', to: '', seq: 1, lineId: 'x1' }
    const seed = JSON.stringify(INPUTS)
    try {
      INPUTS.push(rec('inA', 'bane', 'Sports day'), rec('inB', 'stiff', 'Open house'))
      const a = itemOf(line, T).title
      INPUTS.splice(INPUTS.length - 2, 2)
      INPUTS.push(rec('inB', 'stiff', 'Open house'), rec('inA', 'bane', 'Sports day'))
      const b = itemOf(line, T).title
      expect(a).toBe(b)
      expect(a).toContain('Open house'); expect(a).toContain('Sports day'); expect(a).toContain('2 people')
    } finally { INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed)) }
  })
  it('one title for all of them is said once', () => {
    const rec = (iid: string, person: string) => ({ iid, person, grp: 'gU', grpBy: 'stiff', type: 'Event', title: 'Sports day', date: 'Jul 14', yr: 2026, allday: false, s: 600, e: 660, remarks: '' })
    const line: any = { key: '', iid: 'inC', sub: 'bane', sect: 'abs', itype: 'Event', grp: 'gU', date: T, lbl: 'x', t: 1, who: 'Saber', pid: 'stiff', di: 1, from: '', to: '', seq: 1, lineId: 'x2' }
    const seed = JSON.stringify(INPUTS)
    try {
      INPUTS.push(rec('inC', 'bane'), rec('inD', 'stiff'))
      expect(itemOf(line, T).title).toBe('Input · Sports day · 2 people')
    } finally { INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed)) }
  })
})

/* AN INPUT OF SEVERAL PEOPLE IS ONE ITEM BECAUSE IT IS ONE RECORD (the one-rule build, 12 Oct 26 — owner D756: "an input
   is stored as ONE record with the list of its people"; D663: one item, not a line for each man; D721, D727: every name,
   A to Z, the placeholder last). Its lines carry no group id — the history writes ONE line for the filing, leading with
   everyone in it (state/changelines.ts) — so the item is the input's own, titled with its people; for an input of one
   person the title is exactly what it always was, whichever shape the record is stored in. */
describe('an input for several people is one item, titled with its people (the one record)', () => {
  const T = '2026-07-14'
  const cs = (pid: string) => String((PEOPLE as any)[pid]?.cs || pid)
  const az = (ids: string[]) => ids.map(cs).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })).join(', ')
  const MEN = ['stiff', 'bane', 'casper', 'dj']          // the order they joined in — not the alphabet's
  const withInputs = (recs: any[], fn: () => void) => {
    const seed = JSON.stringify(INPUTS)
    try { INPUTS.push(...recs); fn() } finally { INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed)) }
  }
  const shared = (iid: string, people: string[]) => ({ iid, type: 'Meeting', date: 'Jul 14', yr: 2026, allday: false, s: 600, e: 660, remarks: '', by: 'stiff', people: people.map(p => ({ p, by: 'stiff' })) })
  const line = (iid: string, lead: string, lbl: string, extra: any = {}) => row({ key: '', iid, sub: lead, sect: 'abs', itype: 'Meeting', date: T, lbl, ...extra } as any)

  it('four people filed together: ONE item — "Input · <everyone, A to Z> · Meeting" — and ONE line, the change said once', () => {
    withInputs([shared('s1', MEN)], () => {
      put(line('s1', 'stiff', `${az(MEN)} · Meeting added · 14 Jul`))
      const groups = byItem(linesFor([T], () => false), false, [T])
      expect(groups).toHaveLength(1)
      expect(groups[0]!.key, 'the input’s own item — no group id is read').toContain(`${T}|I|s1`)
      expect(groups[0]!.title).toBe(`Input · ${az(MEN)} · Meeting`)
      expect(groups[0]!.entries).toHaveLength(1)
      expect(groups[0]!.entries[0]!.text, 'the names are the heading’s; the line says the change').toBe('Meeting added · 14 Jul')
    })
  })
  it('a person put in or taken out later is his own line under the item, and keeps his name', () => {
    withInputs([shared('s1', MEN)], () => {
      put(line('s1', 'stiff', `${az(MEN.slice(0, 3))} · Meeting added · 14 Jul`),
        line('s1', 'dj', `${cs('dj')} · Meeting 14 Jul · added`, { one: 1 }))
      const g = byItem(linesFor([T], () => false), false, [T])[0]!
      expect(g.entries).toHaveLength(2)
      expect(g.title, 'everyone it holds now').toBe(`Input · ${az(MEN)} · Meeting`)
      expect(g.entries.map(e => e.text)).toContain(`${cs('dj')} · Meeting 14 Jul · added`)
    })
  })
  it('one person: the title is exactly as it always read — a record in the OLD shape and one in the new alike', () => {
    const old = { iid: 'o1', person: 'bane', type: 'LL', date: 'Jul 14', yr: 2026, allday: true }
    const neu = { iid: 'o2', type: 'LL', date: 'Jul 14', yr: 2026, allday: true, people: [{ p: 'bane' }] }
    withInputs([old, neu], () => {
      const l1 = line('o1', 'bane', 'Ranger · LL added · 14 Jul', { itype: 'LL' }), l2 = line('o2', 'bane', 'Ranger · LL added · 14 Jul', { itype: 'LL' })
      expect(itemOf(l1, T)).toMatchObject({ id: `${T}|I|o1`, title: 'Input · Ranger · LL' })
      expect(itemOf(l2, T).title).toBe(itemOf(l1, T).title)
      put(l1)
      expect(byItem(linesFor([T], () => false), false, [T])[0]!.entries[0]!.text).toBe('LL added · 14 Jul')
    })
  })
  it('named people and ALL AVAIL: the names first, the placeholder last', () => {
    withInputs([shared('s2', ['allavail', 'stiff', 'bane'])], () => {
      expect(itemOf(line('s2', 'allavail', 'x'), T).title).toBe(`Input · ${az(['stiff', 'bane'])}, ${cs('allavail')} · Meeting`)
    })
  })
  it('gone, it keeps the name and the kind its line recorded', () => {
    expect(itemOf(line('gone1', 'bane', 'Ranger, Saber · Meeting deleted · 14 Jul'), T)).toMatchObject({ id: `${T}|I|gone1`, title: 'Input · Ranger · Meeting' })
  })
})

/* [STANDBY-FLIES] the narrow read's N2: a standby row's fr: change is headed by what changed */
describe('a standby row on the changes window', () => {
  it('a badge flip or a Flies tick is its "standby role"; a remarks edit stays "remarks"', () => {
    const w: any = makeStandalone('sc'); DAYS_SF[1].waves.push(w); const gi = DAYS_SF[1].waves.length - 1
    try {
      const key = ridKeySF(`fr:1.${gi}.0.2`, DAYS_SF)
      expect(itemOf(row({ key, from: 'Standing by', to: 'Flies' })).detail).toMatch(/standby role$/)
      expect(itemOf(row({ key, from: 'SPARE', to: 'MAIN' })).detail).toMatch(/standby role$/)
      expect(itemOf(row({ key, from: '', to: 'late show' })).detail).toMatch(/remarks$/)
    } finally { DAYS_SF[1].waves.pop() }
  })
  /* [STANDBY-UNDO-WORDS] (20 Oct 26): an SC, AVALON or BB line's TO / LD boxes are its shift's START / END (the week's and
     the board's headings, D1083, D1085) — the changes window said "Take-off" / "Land"; a row gone since keeps its word */
  it('a standby line’s start and end are named Start and End, live and gone; a flying line keeps Take-off', () => {
    for (const kind of ['sc', 'avalon', 'bb']) {
      const w: any = makeStandalone(kind); DAYS_SF[1].waves.push(w); const gi = DAYS_SF[1].waves.length - 1
      try {
        expect(itemOf(row({ key: ridKeySF(`ff:1.${gi}.0.to`, DAYS_SF), lbl: 'AV · start' })).detail, kind).toBe('Start')
        expect(itemOf(row({ key: ridKeySF(`ff:1.${gi}.0.ld`, DAYS_SF), lbl: 'AV · end' })).detail, kind).toBe('End')
        expect(itemOf(row({ key: ridKeySF(`ff:1.${gi}.0.br`, DAYS_SF), lbl: 'AV · brief' })).detail, kind).toBe(kind === 'sc' ? 'In-time' : 'Brief')
      } finally { DAYS_SF[1].waves.pop() }
    }
    expect(itemOf(row({ key: 'ff:1.9.0.to', lbl: 'AV · start' })).detail, 'a standby row gone since').toBe('Start')
    expect(itemOf(row({ key: 'ff:1.9.0.ld', lbl: 'AV · end' })).detail, 'a standby row gone since').toBe('End')
    expect(itemOf(row({ key: 'ff:1.9.0.to', lbl: 'VL · take-off' })).detail, 'a flying row gone since').toBe('Take-off')
    expect(itemOf(row({ key: 'ff:1.0.0.to', lbl: 'VL · take-off' })).detail, 'a live flying row').toBe('Take-off')
  })
})

describe('R1 (chat 346 reads — Opus 1, Fable F1): a publish withdrawn by the Unpublish button is no netting point', () => {
  const SODB = { key: 'a:1.5.0', lbl: 'Programme · SODB' }
  const TUE = '2026-07-14'
  it('put on before the publish, the Original withdrawn, taken off after → no count (the man is where he started)', () => {
    put(row({ ...SODB, from: '—', to: 'bane', step: 'p.s1' }), row({ lbl: 'Published — the Original', sect: 'day', step: 'p.s6' }),
      row({ lbl: 'The Original withdrawn', sect: 'day', step: 'p.s7' }), row({ ...SODB, from: 'bane', to: '—', step: 'p.s8' }))
    expect(linesFor([TUE], newTo('stiff')), 'the window still lists all four').toHaveLength(4)
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(0)
  })
  it('a published day whose amendment is withdrawn: the netting point goes back to the Original\'s publish', () => {
    put(row({ ...SODB, from: '—', to: 'bane' }), row({ lbl: 'Published — the Original', sect: 'day' }),
      row({ ...SODB, from: 'bane', to: 'hex' }), row({ lbl: 'Published — AL1', sect: 'day' }),
      row({ lbl: 'AL1 withdrawn', sect: 'day' }), row({ ...SODB, from: 'hex', to: 'bane' }))
    /* after the Original: bane → hex, then hex → bane — put back; the AL1 publish and its withdrawal count nothing; before
       the Original's publish (the put-on and the publish's own line) counts as it always did (F2 above) */
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(2)
  })
  it('(left as it was) a publish still standing is the netting point: put on, published, taken off → 3 (F2 above)', () => {
    put(row({ ...SODB, from: '—', to: 'bane' }), row({ lbl: 'Published — the Original', sect: 'day' }), row({ ...SODB, from: 'bane', to: '—' }))
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(3)
  })
  it('(left as it was) the Undo of an Unpublish leaves the publish standing', () => {
    put(row({ ...SODB, from: '—', to: 'bane' }), row({ lbl: 'Published — the Original', sect: 'day' }),
      row({ lbl: 'The Original withdrawn', sect: 'day', step: 'p.s7' }), row({ lbl: 'Undo — Unpublish', sect: 'day', rv: 'undo', steps: ['p.s7'] }),
      row({ ...SODB, from: 'bane', to: '—' }))
    expect(dayCounts(newTo('stiff'))[TUE]!.all, 'the put-on, the publish, the take-off — the withdrawal and its Undo nothing').toBe(3)
  })
})

describe('R5 (chat 346 reads — Astra 4, Fable F3): a note’s words and its public / scheduler-only switch count apart', () => {
  /* state/changelines.ts keeps the switch's line under the note's own key ("pn:<day>") — the key its words ride too */
  const NOTE = { key: 'pn:1', lbl: 'Programme notes' }
  const PUB = { ...NOTE, lbl: 'Programme notes · view-only' }
  const TUE = '2026-07-14'
  it('made public, its words changed, made scheduler-only again → "1 change" (the words)', () => {
    put(row({ ...PUB, from: 'scheduler-only', to: 'public', step: 'p.s1' }),
      row({ ...NOTE, from: 'old words', to: 'new words', step: 'p.s2' }),
      row({ ...PUB, from: 'public', to: 'scheduler-only', step: 'p.s3' }))
    expect(linesFor([TUE], newTo('stiff')), 'the window still lists all three').toHaveLength(3)
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(1)
  })
  it('its words changed, then made public → "2 changes"', () => {
    put(row({ ...NOTE, from: 'old words', to: 'new words', step: 'p.s2' }),
      row({ ...PUB, from: 'scheduler-only', to: 'public', step: 'p.s1' }))
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(2)
  })
  it('words typed back by hand, then public and back again → no count (before: "1 change")', () => {
    put(row({ ...NOTE, from: 'old words', to: 'new words' }), row({ ...NOTE, from: 'new words', to: 'old words' }),
      row({ ...PUB, from: 'scheduler-only', to: 'public' }), row({ ...PUB, from: 'public', to: 'scheduler-only' }))
    expect(dayCounts(newTo('stiff'))[TUE]!.all).toBe(0)
  })
})
