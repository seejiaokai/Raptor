import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { getState, initStore, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { Matrix } from './Matrix'

beforeEach(() => {
  initStore(memoryBackend())
  setRole('admin')
})

/* A tap on a FILLED event cell opens the small box first, and its Edit opens the sheet; an EMPTY cell opens the sheet
   at once (the Inputs / SANS redesign, plan §3.12 — the grid prints short forms, the full name is in the box). */
const tapEvent = (tid: string) => {
  fireEvent.click(screen.getByTestId(tid))
  const edit = screen.queryByTestId('event-peek-edit')
  if (edit) fireEvent.click(edit)
}

const openEvent = (line: 0 | 1, date: string) => {
  render(<Matrix />)
  tapEvent(`event-${line}-${date}`)
  return screen.getByTestId('event-sheet')
}

const dayEvents = (date: string) => getState().period.days.find(d => d.date === date)!.events

describe('opening the sheet', () => {
  it('opens on an admin tap and prefills the day text', () => {
    openEvent(0, '2026-01-01') // seeded PH
    expect((screen.getByTestId('event-text') as HTMLInputElement).value).toBe('PH')
  })
})

describe('writing one day', () => {
  it('saves the typed text to that day and line', () => {
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'CO visit' } })
    fireEvent.click(screen.getByTestId('event-apply'))
    expect(dayEvents('2026-01-05')).toEqual(['CO visit', ''])
    expect(screen.queryByTestId('event-sheet')).toBeNull()
  })

  it('deletes a day event', () => {
    openEvent(0, '2026-01-01')
    fireEvent.click(screen.getByTestId('event-delete'))
    expect(dayEvents('2026-01-01')[0]).toBe('')
  })
})

// MOVING an existing event (owner, 31 Aug 26 — "drag an existing event to move
// it, like LL"). "⇄ Move" in the small box its tap opens (his D5012) starts
// the same drag-to-a-day move mode the roster uses.
describe('moving an event', () => {
  it('D5012: the box’s Move moves the event onto the day tapped', () => {
    render(<Matrix />)
    // place a single-day event on line 0 at 05 Jan
    tapEvent('event-0-2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'MOVEME' } })
    fireEvent.click(screen.getByTestId('event-apply'))
    // tap it again — its small box has Move
    fireEvent.click(screen.getByTestId('event-0-2026-01-05'))
    fireEvent.click(screen.getByTestId('event-peek-move'))
    // the box closed, no sheet opened and the move banner is up
    expect([screen.queryByTestId('event-peek'), screen.queryByTestId('event-sheet')]).toEqual([null, null])
    expect(screen.getByTestId('event-move-banner')).toBeTruthy()
    // tap the target day: desktop commits on the click, a phone stages then Confirm. The day sits elsewhere on the
    // screen than the Move button — a click on the very spot Move was pressed, straight away, is a double-click's
    // second click and lands nothing (D262, select.ts MOVE_SETTLE) — so the click says where it is.
    fireEvent.click(screen.getByTestId('event-0-2026-01-10'), { clientX: 320, clientY: 180 })
    const confirm = screen.queryByTestId('event-move-confirm')
    if (confirm) fireEvent.click(confirm)
    expect(dayEvents('2026-01-05')[0]).toBe('')
    expect(dayEvents('2026-01-10')[0]).toBe('MOVEME')
    expect(screen.queryByTestId('event-move-banner')).toBeNull()
  })

  it('D5012: offers no Move on an empty event cell — there is nothing to move', () => {
    openEvent(0, '2026-01-05') // an empty cell, nothing placed: its window at once, no small box
    expect([screen.queryByTestId('event-peek'), screen.queryByTestId('event-peek-move')]).toEqual([null, null])
  })
})

describe('a range', () => {
  it('repeats the word into each day', () => {
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'SC' } })
    fireEvent.click(screen.getByTestId('event-scope-range'))
    fireEvent.click(screen.getByTestId('event-mode-repeat'))
    fireEvent.click(screen.getByTestId('event-day-2026-01-05'))
    fireEvent.click(screen.getByTestId('event-day-2026-01-07'))
    fireEvent.click(screen.getByTestId('event-apply'))
    expect(dayEvents('2026-01-05')[0]).toBe('SC')
    expect(dayEvents('2026-01-06')[0]).toBe('SC')
    expect(dayEvents('2026-01-07')[0]).toBe('SC')
    expect(dayEvents('2026-01-08')[0]).toBe('')
  })

  /* A FRESH RANGE OPENS ON ONE MERGED BAR (owner, 28 Aug 26 — "can the
     default selection be one merged bar instead of repeat each day"). The
     mode chips are deliberately never touched here: pressing Save alone must
     leave a bar, not the word copied into every covered day. */
  it('defaults a fresh range to one merged bar', () => {
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Exercise' } })
    fireEvent.click(screen.getByTestId('event-scope-range'))
    expect(screen.getByTestId('event-mode-merge').className).toContain('approve')
    expect(screen.getByTestId('event-mode-repeat').className).not.toContain('approve')
    fireEvent.click(screen.getByTestId('event-day-2026-01-05'))
    fireEvent.click(screen.getByTestId('event-day-2026-01-07'))
    fireEvent.click(screen.getByTestId('event-apply'))
    expect(getState().period.bands.find(b => b.line === 0))
      .toMatchObject({ from: '2026-01-05', to: '2026-01-07', text: 'Exercise' })
    // and nothing was repeated into the days underneath it
    expect(dayEvents('2026-01-06')[0]).toBe('')
  })

  it('makes one merged bar', () => {
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Exercise' } })
    fireEvent.click(screen.getByTestId('event-scope-range'))
    fireEvent.click(screen.getByTestId('event-mode-merge'))
    fireEvent.click(screen.getByTestId('event-day-2026-01-05'))
    fireEvent.click(screen.getByTestId('event-day-2026-01-09'))
    fireEvent.click(screen.getByTestId('event-apply'))
    const band = getState().period.bands.find(b => b.line === 0)
    expect(band).toMatchObject({ from: '2026-01-05', to: '2026-01-09', text: 'Exercise' })
  })

  it('opens on an existing band and can delete it', () => {
    // make one, then reopen it via a covered day
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Exercise' } })
    fireEvent.click(screen.getByTestId('event-scope-range'))
    fireEvent.click(screen.getByTestId('event-mode-merge'))
    fireEvent.click(screen.getByTestId('event-day-2026-01-05'))
    fireEvent.click(screen.getByTestId('event-day-2026-01-09'))
    fireEvent.click(screen.getByTestId('event-apply'))
    expect(getState().period.bands).toHaveLength(1)

    // reopening on a covered day loads the band's label
    tapEvent('event-band-0-2026-01-05')
    expect((screen.getByTestId('event-text') as HTMLInputElement).value).toBe('Exercise')
    fireEvent.click(screen.getByTestId('event-delete'))
    expect(getState().period.bands).toHaveLength(0)
  })
})

describe('tagging a word', () => {
  /* Per-event tags (owner, 18 Aug 26 — "I don't want u to save it as a
     type"): tapping a tag colours THIS event and never mints the word into
     the library; the library changes only inside Edit types.

     RE-POINTED 8 Oct 26 (the Inputs / SANS redesign, plan §3.12; D643–D645): the sheet's "Tag" row and its
     "untagged" read-out are gone. What is chosen now shows as a LIT button — the preset a known word is, or, under
     "Other…", the kind in the Kind row ("Note" = no tag). Each test below presses the control that now does the job
     its old one did; the full behaviour of the redrawn sheet is ui/eventsheet-presets.test.tsx. */
  const lit = (tid: string) => screen.getByTestId(tid).getAttribute('aria-pressed') === 'true'
  it('shows the tag of a known word, and tags a new one WITHOUT saving a type', () => {
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'PH' } })
    expect(lit('event-quick-0')).toBe(true)                       // a known word IS its preset
    expect(screen.getByTestId('event-readout').textContent).toContain('Public holiday')

    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Standby' } })
    expect(lit('event-tag-note')).toBe(true)                      // was: "untagged"
    fireEvent.click(screen.getByTestId('event-tag-work'))
    expect(lit('event-tag-work')).toBe(true)
    // the library is untouched — the tag belongs to the event alone
    expect(getState().eventDefs.some(d => d.name === 'Standby')).toBe(false)
  })

  it('saves the tag on the event, and it survives reopening', () => {
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Standby' } })
    fireEvent.click(screen.getByTestId('event-tag-nolv'))
    fireEvent.click(screen.getByTestId('event-apply'))
    const day = getState().period.days.find(d => d.date === '2026-01-05')!
    expect(day.events[0]).toBe('Standby')
    expect(day.eventKinds?.[0]).toBe('nolv')

    // reopen on the SAME rendered grid (a second render would duplicate it)
    tapEvent('event-0-2026-01-05')
    expect(lit('event-tag-nolv')).toBe(true)
  })

  it('tapping the chosen tag again clears it back to untagged', () => {
    openEvent(0, '2026-01-05')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Standby' } })
    fireEvent.click(screen.getByTestId('event-tag-work'))
    fireEvent.click(screen.getByTestId('event-tag-work'))
    expect(lit('event-tag-note')).toBe(true)
    expect(lit('event-tag-work')).toBe(false)
  })

  it('a merged band carries its tag too', () => {
    openEvent(1, '2026-01-06')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Det block' } })
    fireEvent.click(screen.getByTestId('event-tag-off'))
    fireEvent.click(screen.getByTestId('event-scope-range'))
    fireEvent.click(screen.getByTestId('event-mode-merge'))
    fireEvent.click(screen.getByTestId('event-apply'))
    const band = getState().period.bands.find(b => b.text === 'Det block')!
    expect(band.kind).toBe('off')
    expect(getState().eventDefs.some(d => d.name === 'Det block')).toBe(false)
  })

  /* was "fills the field from a quick-pick chip": a preset no longer types its word into the Name (the Name is
     optional under a preset) — it is LIT, fills "On grid", and Save writes its own name on the day */
  it('a preset chip is picked with one tap, and saves its own name', () => {
    openEvent(0, '2026-01-05')
    fireEvent.click(screen.getByTestId('event-quick-0')) // PH
    expect(lit('event-quick-0')).toBe(true)
    expect((screen.getByTestId('event-short') as HTMLInputElement).value).toBe('PH')
    fireEvent.click(screen.getByTestId('event-apply'))
    expect(dayEvents('2026-01-05')[0]).toBe('PH')
  })
})

describe('the type library', () => {
  it('opens, edits a kind, adds and removes a type', () => {
    openEvent(0, '2026-01-05')
    fireEvent.click(screen.getByTestId('event-edit-types'))
    expect(screen.getByTestId('event-types-sheet')).toBeTruthy()

    // reclassify SC (index 3) from work to off
    fireEvent.click(screen.getByTestId('evtype-kind-3-off'))
    expect(getState().eventDefs[3]!.kind).toBe('off')

    // add a new type
    fireEvent.change(screen.getByTestId('evtype-add-name'), { target: { value: 'Standby' } })
    fireEvent.click(screen.getByTestId('evtype-add-kind-nolv'))
    fireEvent.click(screen.getByTestId('evtype-add-btn'))
    expect(getState().eventDefs.some(d => d.name === 'Standby' && d.kind === 'nolv')).toBe(true)

    // reset restores the four seeded types
    fireEvent.click(screen.getByTestId('types-reset'))
    expect(getState().eventDefs).toHaveLength(4)
    expect(getState().eventDefs[3]!.kind).toBe('work')
  })

  it('deleting a middle type does not leave a stale name on the survivor', () => {
    // bug sweep, 18 Aug 26: the name fields are uncontrolled, so an index key
    // let a middle delete shift the array under the same DOM inputs — the
    // survivor showed the deleted type's name, and blurring it renamed the
    // WRONG type. Keying by name fixes it.
    openEvent(0, '2026-01-05')
    fireEvent.click(screen.getByTestId('event-edit-types'))
    // seed: [PH, Off day, No Leave, SC]. Delete the second one.
    fireEvent.click(screen.getByTestId('evtype-del-1'))
    expect(getState().eventDefs.map(d => d.name)).toEqual(['PH', 'No Leave', 'SC'])
    // The input now at position 1 shows the survivor No Leave, not the stale "Off day".
    expect((screen.getByTestId('evtype-name-1') as HTMLInputElement).value).toBe('No Leave')
  })
})
