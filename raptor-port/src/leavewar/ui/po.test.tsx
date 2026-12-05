// Post out (PO) — owner, 18 Aug 26. Marking a person posted out takes them off
// the manpower from that day on and greys their boxes. The grey `.gone` hatch
// and the manning exclusion already keyed off a person's posting-out date
// (`to`); these tests cover the WRITE PATH — an admin taps a day to place it,
// and a struck day to manage or undo it.
//
// Reworked 19 Aug 26 (owner): ANY date is legal — past, future, outside the
// war — the sheet folds its controls behind one button, and every PO carries
// an explicit "Archive on PO date" choice (default ON) that sync.ts's
// auto-archive pass reads.

import { fireEvent, render, screen } from '@testing-library/react'
/* a posting's date is picked on the app's own calendar since [ONE-DATE-CALENDAR] (D796, D797) — the box was the phone's own */
import { boxValue, pickDate } from '../../ui/datecal-testkit'
import { beforeEach, describe, expect, it } from 'vitest'
import { getState, initStore, setAccountLookup, setPostingBlockLookup, setPostOut, setRole } from '../state/store'
import { countsFor, inSquadron } from '../engine'
import { memoryBackend } from '../state/storage'
import { Matrix } from './Matrix'
import { SelectSheet } from './SelectSheet'
import { more } from './more-testkit'   // round 3: the three behind the ⋯ (D1326)

beforeEach(() => {
  initStore(memoryBackend())
})

const anId = () => getState().people[0]!.id

describe('setPostOut', () => {
  it('posts a person out from the given day (last day is the day before), admin only', () => {
    const id = anId()
    setRole('member')
    expect(setPostOut(id, '2026-06-15')).toBe(false)
    setRole('admin')
    expect(setPostOut(id, '2026-06-15')).toBe(true)
    const p = () => getState().people.find(x => x.id === id)!
    expect(p().to).toBe('2026-06-14')
    expect(inSquadron(p(), '2026-06-14')).toBe(true)   // last day in
    expect(inSquadron(p(), '2026-06-15')).toBe(false)  // gone from the tapped day
    expect(setPostOut(id, null)).toBe(true)            // undo
    expect(p().to).toBeNull()
  })

  it('drops the person from the manning counts on and after the post-out day', () => {
    const id = anId()
    const before = countsFor(getState().people, getState().grid, getState().states, '2026-06-15')
    const total = (c: typeof before) => c.byCategory.IP + c.byCategory.OPSP + c.byCategory.IWSO + c.byCategory.OPSW
    setRole('admin')
    setPostOut(id, '2026-06-15')
    const after = countsFor(getState().people, getState().grid, getState().states, '2026-06-15')
    expect(total(after)).toBe(total(before) - 1)
  })

  it('takes any real date — before the war, after it, years away (owner, 19 Aug 26)', () => {
    const id = anId()
    setRole('admin')
    const p = () => getState().people.find(x => x.id === id)!
    // before the loaded war (2026): strikes their whole history from there
    expect(setPostOut(id, '2025-03-10')).toBe(true)
    expect(p().to).toBe('2025-03-09')
    expect(inSquadron(p(), '2026-01-01')).toBe(false)
    // far in the future: nothing on this war's screen changes yet
    expect(setPostOut(id, '2031-01-01')).toBe(true)
    expect(p().to).toBe('2030-12-31')
    expect(inSquadron(p(), '2026-12-31')).toBe(true)
    // malformed is refused — the guard-rails line: refuse malformed data only
    expect(setPostOut(id, 'June 15')).toBe(false)
    expect(setPostOut(id, '')).toBe(false)
    expect(p().to).toBe('2030-12-31')
  })

  it('stores the archive choice explicitly, and clearing the PO clears it', () => {
    const id = anId()
    setRole('admin')
    const p = () => getState().people.find(x => x.id === id)!
    expect(p().poArchive).toBeUndefined()              // never posted: no choice recorded
    setPostOut(id, '2026-06-15')                       // default: archive ON
    expect(p().poArchive).toBe(true)
    setPostOut(id, '2026-06-15', false)                // the old switch off: the store still writes it (practice data,
                                                       // D56) — no door makes one since his D3164
    expect(p().poArchive).toBe(false)
    setPostOut(id, null)                               // undo clears the choice too
    expect(p().poArchive).toBeUndefined()
  })
})

describe('placing and managing PO from the grid', () => {
  it('an admin taps a day, opens the PO controls, and confirms; the struck day manages it', () => {
    const id = anId()
    const day = '2026-06-15'
    setRole('admin')
    render(<Matrix />)

    // Tap the day → the bid sheet folds the PO controls behind one button
    // (owner, 19 Aug 26 — "show this toggle when the admin clicks PO").
    fireEvent.click(screen.getByTestId(`cell-${id}-${day}`))
    expect(screen.queryByTestId('po-confirm')).toBeNull()
    fireEvent.click(more('bid-postout'))
    // The date seeds with the tapped day; "Overseas Sqn" — the old "Archive on PO date" — is chosen by default
    // ([POST-OUT-OUTCOMES], D229, D294: the four chips; D300: the button just "Post out").
    expect(boxValue(screen.getByTestId('po-date'))).toBe(day)
    expect(screen.getByTestId('po-overseas').getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByTestId('po-confirm').textContent).toBe('Post out')
    fireEvent.click(screen.getByTestId('po-confirm'))
    const p = () => getState().people.find(x => x.id === id)!
    expect(p().to).toBe('2026-06-14')
    expect(p().poArchive).toBe(true)
    expect(p().poOutcome).toBe('overseas')

    // The cell now reads as posted out (the greyed `.gone` hatch).
    expect(screen.getByTestId(`cell-${id}-${day}`).className).toContain('gone')

    // Tap the struck day → the manage sheet, not the bid sheet: it names the
    // PO date, moves it, flips the archive switch, or undoes the whole thing.
    fireEvent.click(screen.getByTestId(`cell-${id}-${day}`))
    expect(screen.queryByTestId('bid-picker')).toBeNull()
    expect(boxValue(screen.getByTestId('postout-date'))).toBe(day)
    /* the lit chip tapped again stays lit (his D3164, replacing D303 — it used to turn the posting into none: off the
       manpower, nothing else) */
    fireEvent.click(screen.getByTestId('postout-overseas'))
    expect(screen.getByTestId('postout-overseas').getAttribute('aria-pressed')).toBe('true')
    expect(p().poArchive).toBe(true)
    expect(p().poOutcome).toBe('overseas')
    // An EARLIER date: the tapped day stays struck, so the sheet stays up.
    // (Moving it past the tapped day un-strikes that cell and the sheet
    // rightly gives way to the bid picker — the sheet is derived state.)
    pickDate(screen.getByTestId('postout-date'), '2026-06-10')
    expect(p().to).toBe('2026-06-09')
    fireEvent.click(screen.getByTestId('postout-undo'))
    expect(p().to).toBeNull()
    expect(p().poArchive).toBeUndefined()
  })

  it('a custom date typed into the picker posts out from a day nobody tapped', () => {
    const id = anId()
    setRole('admin')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
    fireEvent.click(more('bid-postout'))
    pickDate(screen.getByTestId('po-date'), '2026-09-01')
    /* the lit chip tapped again stays lit (his D3164 — it used to un-choose: the custom case, nothing but the posting) */
    fireEvent.click(screen.getByTestId('po-overseas'))
    expect(screen.getByTestId('po-overseas').getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByTestId('po-confirm'))
    const p = getState().people.find(x => x.id === id)!
    expect(p.to).toBe('2026-08-31')
    expect(p.poArchive).toBe(true)
    expect(p.poOutcome).toBe('overseas')
  })

  it("the person's LAST day wears its mark (owner, 19 Aug 26) — the yellow line since his D1728", () => {
    const id = anId()
    setRole('admin')
    render(<Matrix />)
    expect(screen.queryByTestId(`polast-${id}`)).toBeNull()
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
    fireEvent.click(more('bid-postout'))
    fireEvent.click(screen.getByTestId('po-confirm'))
    // The tag sits on the last day IN (June 14), not on the first day gone.
    const tag = screen.getByTestId(`polast-${id}`)
    expect(tag.textContent).toBe('PO')
    expect(screen.getByTestId(`cell-${id}-2026-06-14`).className).toContain('pofin')
    expect(screen.getByTestId(`cell-${id}-2026-06-14`).className).toContain('bx-last')   // drawn as the line (matrix.css)
    expect(screen.getByTestId(`cell-${id}-2026-06-14`).contains(tag)).toBe(true)
  })

  it('a member sees no PO controls at all', () => {
    const id = anId()
    setRole('member')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
    expect(screen.queryByTestId('bid-postout')).toBeNull()
    expect(screen.queryByTestId('bid-more')).toBeNull()   // no ⋯ for a member (round 3, D1326)
  })
})

/* THE POSTING SHEET STAYS WHILE ITS DATE IS MOVED (the absence-record re-test, W3-F5, 26 Sep 26 — found by the war
   walker). The sheet commits on change and promises to "stay up so the admin can see the grid move behind it"; moving
   the post-out date PAST the tapped day made that day an in-squadron day, and the grid re-chose the sheet from the
   day's new state — a bid sheet appeared where the posting sheet was, one careless tap from placing leave. */
describe('the Post out sheet, its date moved past the day that opened it', () => {
  it('stays the Post out sheet', () => {
    const id = getState().people[0]!.id
    setRole('admin')
    setPostOut(id, '2026-08-10')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-08-12`))
    expect(screen.getByTestId('postout-sheet')).toBeTruthy()
    pickDate(screen.getByTestId('postout-date'), '2026-08-14')
    expect(getState().people.find(p => p.id === id)!.to).toBe('2026-08-13')
    expect(screen.getByTestId('postout-sheet')).toBeTruthy()
    expect(screen.queryByTestId('bid-picker')).toBeNull()
  })
})

/* THE POSTING'S FOUR CHIPS ([POST-OUT-OUTCOMES], 27 Sep 26 — owner D229, D294, D298, D300; the approved mock-up
   docs/mock/post-out.html §1). Which posting it is — "Overseas Sqn", "Delete", "SANS", "Transfer to Sqn" — one line for
   what happens on the date, the button just "Post out"; a Delete asks twice (D287 (3)); Transfer is drawn and not
   pressable (D281 — with the shared database). Register PO1, PO2. */
describe('the four posting chips', () => {
  const open = (id: string, day: string) => {
    fireEvent.click(screen.getByTestId(`cell-${id}-${day}`))
    fireEvent.click(more('bid-postout'))
  }
  /* "Transfer to Sqn" was drawn greyed here until his D2659 (26 Nov 26 — "leave it out for now"): it is left out
     altogether until the Transfer step builds it — no greyed chip, no line saying why */
  it('the bid sheet: one line per chip, no Transfer chip (D2659), SANS stored as SANS', () => {
    const id = anId()
    setRole('admin')
    render(<Matrix />)
    open(id, '2026-06-15')
    expect(screen.getByTestId('po-line').textContent).toBe('On 15 Jun: archived.')
    expect(screen.queryByTestId('po-transfer')).toBeNull()
    fireEvent.click(screen.getByTestId('po-sans'))
    expect(screen.getByTestId('po-sans').getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByTestId('po-overseas').getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByTestId('po-line').textContent).toBe('On 15 Jun: becomes SANS.')
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(getState().people.find(x => x.id === id)!.poOutcome).toBe('sans')
  })
  /* the second ask is a card hanging from Post out since D1628 (4 Nov 26) — "Delete <name>?", Delete · Cancel — in place of
     the button's own "Tap again to delete <name>" */
  it('the bid sheet: Delete asks twice — the first tap names him and writes nothing', () => {
    const id = anId()
    const cs = getState().people.find(x => x.id === id)!.callsign
    setRole('admin')
    render(<Matrix />)
    open(id, '2026-06-15')
    fireEvent.click(screen.getByTestId('po-delete'))
    expect(screen.getByTestId('po-line').textContent).toBe('On 15 Jun the app deletes him automatically. Days he flew keep his puck.')
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(screen.getByTestId('po-delete-ask').textContent).toContain(`Delete ${cs}?`)
    expect(screen.getByTestId('po-confirm').textContent, 'the button keeps its word').toBe('Post out')
    expect(getState().people.find(x => x.id === id)!.to).toBeNull()
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(getState().people.find(x => x.id === id)!.to, 'Post out pressed again leaves the question up').toBeNull()
    fireEvent.click(screen.getByTestId('po-delete-go'))
    const p = getState().people.find(x => x.id === id)!
    expect(p.to).toBe('2026-06-14')
    expect(p.poOutcome).toBe('delete')
  })
  /* CHANGED 3 Dec 26 by his D3164: the armed Delete is the lit chip, and a lit chip tapped sends nothing — so tapping it
     again leaves it armed; its card's Cancel backs out (it used to be the armed chip tapped again) */
  it('the Post out sheet: Delete arms a second tap; tapping it again keeps it armed; Cancel backs out and changes nothing', () => {
    const id = anId()
    setRole('admin')
    setPostOut(id, '2026-06-15', 'overseas')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
    const p = () => getState().people.find(x => x.id === id)!
    expect(screen.getByTestId('postout-line').textContent).toBe('On 15 Jun: archived.')
    fireEvent.click(screen.getByTestId('postout-delete'))            // the chip — arms, writes nothing
    expect(p().poOutcome).toBe('overseas')
    expect(screen.getByTestId('postout-line').textContent).toBe('On 15 Jun the app deletes him automatically. Days he flew keep his puck.')
    expect(screen.getByTestId('postout-delete-go')).toBeTruthy()
    fireEvent.click(screen.getByTestId('postout-delete'))            // the armed (lit) chip again: sends nothing
    expect(screen.getByTestId('postout-delete-go'), 'still armed').toBeTruthy()
    expect(p().poOutcome, 'nothing written').toBe('overseas')
    fireEvent.click(screen.getByTestId('postout-delete-cancel'))     // the card's Cancel: "not that after all"
    expect(screen.queryByTestId('postout-delete-go')).toBeNull()
    expect(p().poOutcome, 'backing out never turns the posting into "nothing else"').toBe('overseas')
    fireEvent.click(screen.getByTestId('postout-delete'))
    fireEvent.click(screen.getByTestId('postout-delete-go'))         // the second tap
    expect(p().poOutcome).toBe('delete')
    expect(p().to).toBe('2026-06-14')
  })
  /* the armed Delete, then ANOTHER chip: "not that after all, this one" — the card goes AND the chip tapped is saved (his
     D3164 left the card's Cancel as the way out of Delete alone; chat 244's break test 4 found nothing pinned the save) */
  it('the Post out sheet: Delete armed, then SANS tapped — the card goes and SANS is saved, never "nothing"', () => {
    const id = anId()
    setRole('admin')
    setPostOut(id, '2026-06-15', 'overseas')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
    const p = () => getState().people.find(x => x.id === id)!
    fireEvent.click(screen.getByTestId('postout-delete'))            // arms
    expect(screen.getByTestId('postout-delete-go')).toBeTruthy()
    fireEvent.click(screen.getByTestId('postout-sans'))              // another chip
    expect(screen.queryByTestId('postout-delete-go'), 'the card goes').toBeNull()
    expect(p().poOutcome, 'the chip tapped is saved').toBe('sans')
    expect(screen.getByTestId('postout-sans').getAttribute('aria-pressed'), 'and lit').toBe('true')
  })
  it('a posting the date would hold back (the last admin) says so on the sheet — not only once, in a passing message', () => {
    const id = anId()
    setRole('admin')
    setPostingBlockLookup((x, o) => (x === id && o === 'delete' ? 'Can’t delete him yet — he is the last admin who can sign in' : null))
    try {
      render(<Matrix />)
      fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
      fireEvent.click(more('bid-postout'))
      expect(screen.queryByTestId('po-blocked'), 'Overseas Sqn: nothing held back').toBeNull()
      fireEvent.click(screen.getByTestId('po-delete'))
      expect(screen.getByTestId('po-blocked').textContent).toMatch(/last admin/)
    } finally { setPostingBlockLookup(null) }
  })
  it('the line names his account only when he has one', () => {
    const id = anId()
    setRole('admin')
    setAccountLookup(x => x === id)
    try {
      render(<Matrix />)
      fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
      fireEvent.click(more('bid-postout'))
      expect(screen.getByTestId('po-line').textContent).toBe('On 15 Jun: archived, account suspended.')
      fireEvent.click(screen.getByTestId('po-delete'))
      /* his D1105 (21 Oct 26): the Delete says the app does it by itself on the date — [PO-AUTO-DELETE-WORDS] */
      expect(screen.getByTestId('po-line').textContent).toBe('On 15 Jun the app deletes him automatically, with his account. Days he flew keep his puck.')
    } finally { setAccountLookup(null) }
  })
  it('the Delete line without an account drops only "with his account" (D1105)', () => {
    const id = anId()
    setRole('admin')
    setAccountLookup(() => false)
    try {
      render(<Matrix />)
      fireEvent.click(screen.getByTestId(`cell-${id}-2026-06-15`))
      fireEvent.click(more('bid-postout'))
      fireEvent.click(screen.getByTestId('po-delete'))
      expect(screen.getByTestId('po-line').textContent).toBe('On 15 Jun the app deletes him automatically. Days he flew keep his puck.')
    } finally { setAccountLookup(null) }
  })
})

/* NO SANS FOR GROUND CREW (his D1709, 5 Nov 26 — "No SANS for ground crew"): SANS is an aircrew status, so a ground-crew
   man's posting offers no SANS chip — on the bid sheet's PO and on his Post out sheet — and the other three stay. */
describe('no SANS for ground crew (D1709)', () => {
  beforeEach(() => {
    const st = getState() as any
    st.people.push({ ...st.people[0], id: 'gnd_t', callsign: 'RIGGER', pers: true, seat: 'gnd', sxo: false, scd: false, scn: false, xq: [] })
  })
  it("the bid sheet's PO: no SANS chip for him; an aircrew man keeps it", () => {
    setRole('admin')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('cell-gnd_t-2026-06-15'))
    fireEvent.click(more('bid-postout'))
    expect(screen.queryByTestId('po-sans'), 'no SANS for ground crew').toBeNull()
    expect(screen.getByTestId('po-overseas')).toBeTruthy()
    expect(screen.getByTestId('po-delete')).toBeTruthy()
  })
  it('his Post out sheet: no SANS chip either', () => {
    setRole('admin')
    setPostOut('gnd_t', '2026-06-15', 'overseas')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('cell-gnd_t-2026-06-20'))
    expect(screen.getByTestId('postout-undo')).toBeTruthy()
    expect(screen.queryByTestId('postout-sans')).toBeNull()
    expect(screen.getByTestId('postout-overseas')).toBeTruthy()
  })
})

describe('no SANS for ground crew — the drag window (D1709; the fixes read, info 3)', () => {
  it('a drag over his days alone: the drag window Post out offers no SANS chip', () => {
    const st = getState() as any
    st.people.push({ ...st.people[0], id: 'gnd_d', callsign: 'SPANNER', pers: true, seat: 'gnd', sxo: false, scd: false, scn: false, xq: [] })
    setRole('admin')
    const sel = { people: ['gnd_d'], from: '2026-06-15', to: '2026-06-17', cells: ['2026-06-15', '2026-06-16', '2026-06-17'].map(date => ({ personId: 'gnd_d', date })) }
    render(<SelectSheet sel={sel as any} people={() => 'SPANNER'} role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} onPostOut={() => undefined} onPostIn={() => undefined} />)
    fireEvent.click(screen.getByTestId('sel-more'))
    const po = screen.queryByTestId('sel-postout')
    expect(po, 'the drag window has its Post out').toBeTruthy()
    fireEvent.click(po!)
    expect(screen.queryByTestId('sel-po-sans')).toBeNull()
    expect(screen.getByTestId('sel-po-overseas')).toBeTruthy()
  })
})
