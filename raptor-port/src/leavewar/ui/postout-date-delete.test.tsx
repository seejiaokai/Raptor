/* [PO-MOVE-DATE-DELETE-ASK] (raised 13 Oct 26 by the read of [ONE-DATE-CALENDAR]; owner D1102, 21 Oct 26).
   On the Leave War's Post out sheet a date picked is saved at once. A posting whose outcome is already Delete, its date
   moved to today or earlier, used to delete the man at that ONE tap — with no second ask, where the Delete chip itself
   asks twice (D287 (3)). D1102: the date that sets a delete off asks the same tap-twice question before it is saved; a
   date still to come deletes no one at once and is saved as before; backing out leaves the posting and its date as they
   were. Driven through the real sheet in the wired world (the sync's posting pass carries the delete out). */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend } from '../../engine/hooks'
import { PEOPLE, indexCallsigns } from '../../engine/people'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession } from '../../state/store'
import { accountsLoad, signIn, sessionFor } from '../../state/accounts'
import { getState, initStore as lwInitStore, setPeople, setPostIn } from '../state/store'
import { memoryBackend } from '../state/storage'
import { projectPeople } from '../state/raptorRoster'
import { postOut, undoPostOut, wireLeaveWarSync } from '../sync'
import { setLwOnScreen } from '../state/screen'
import { boxValue, pickDate } from '../../ui/datecal-testkit'
import { Matrix } from './Matrix'
import { SelectSheet } from './SelectSheet'

const TODAY = '2026-07-15'
const LATER = '2026-07-20'          // the posting's date, still to come
const STRUCK = '2026-07-25'         // a day after it — the cell an admin taps to manage the posting
const mem: Record<string, string> = {}
let PEOPLE0 = ''
const P = (id: string): any => (PEOPLE as any)[id]
const war = (id: string) => getState().people.find(p => p.id === id)

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  PEOPLE0 = JSON.stringify(PEOPLE)
})
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  Object.keys(mem).forEach(k => delete mem[k])
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } }
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  resetSession(sessionFor(signIn('ad', 'a'))); raptorNotify()
  setLwOnScreen(true)
  /* Hex is posted out on a date still to come, the posting a Delete: nothing has run yet */
  expect(postOut('rocky', LATER, 'delete')).toBe(true)
  expect(P('rocky').deleted).toBeFalsy()
})
afterEach(() => { resetSession(null); vi.restoreAllMocks() })

const openSheet = () => {
  render(<Matrix />)
  fireEvent.click(screen.getByTestId(`cell-rocky-${STRUCK}`))
  expect(screen.getByTestId('postout-sheet')).toBeTruthy()
  expect(boxValue(screen.getByTestId('postout-date'))).toBe(LATER)
}

describe('[PO-MOVE-DATE-DELETE-ASK] a Delete posting\'s date moved to today asks twice (D1102)', () => {
  /* the second ask is a card hanging from the date box since D1627 (4 Nov 26): "Delete Hex now?", Delete · Cancel */
  it('the first tap on today asks — "Delete Hex now?" — and saves nothing; its Delete deletes him', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    expect(P('rocky').deleted, 'not deleted at one tap').toBeFalsy()
    expect(war('rocky')!.to, 'the date is not saved yet').toBe('2026-07-19')
    const go = screen.getByTestId('postout-delete-go')
    expect(go.textContent).toBe('Delete')
    expect(screen.getByTestId('postout-delete-ask').textContent).toContain('Delete Hex now?')
    expect(boxValue(screen.getByTestId('postout-date')), 'the box shows the date he is asked about').toBe(TODAY)
    expect(screen.getByTestId('postout-line').textContent).toMatch(/15 Jul/)
    fireEvent.click(go)
    expect(P('rocky').deleted, 'the second tap deletes him').toBe(true)
    expect(P('rocky').deletedFrom).toBe(TODAY)
  })
  /* his D2744 (26 Nov 26, through the coordinator): "Delete Hex now?" wears the same dashed grey Delete as "Delete Hex?"
     (D2732 Q4, D332) — never the red one; Cancel stays the blue main button */
  it('"Delete Hex now?": its Delete the dashed grey Delete, Cancel blue (D2744)', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    const go = screen.getByTestId('postout-delete-go')
    expect(go.className).toMatch(/\bpo-del\b/)
    expect(go.className).not.toMatch(/\bdanger\b/)
    expect(screen.getByTestId('postout-delete-cancel').className).toMatch(/\bprimary\b/)
  })
  it('an earlier day asks the same', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), '2026-07-10')
    expect(P('rocky').deleted).toBeFalsy()
    expect(screen.getByTestId('postout-delete-ask').textContent).toContain('Delete Hex now?')
  })
  /* the walk of 4 Nov 26, S5: the sheet's Escape closed the whole sheet over the card — the card opened last, and Escape
     is its Cancel (the design guide §3), wherever the keyboard is */
  it('Escape is its Cancel: the card goes, the sheet stays, the date goes back', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    expect(screen.getByTestId('postout-delete-ask')).toBeTruthy()
    act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
    expect(screen.queryByTestId('postout-delete-ask')).toBeNull()
    expect(screen.getByTestId('postout-sheet'), 'the sheet stays').toBeTruthy()
    expect(boxValue(screen.getByTestId('postout-date'))).toBe(LATER)
    expect(P('rocky').deleted).toBeFalsy()
  })
  it('its Cancel puts the date back and deletes no one', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    fireEvent.click(screen.getByTestId('postout-delete-cancel'))
    expect(screen.queryByTestId('postout-delete-ask')).toBeNull()
    expect(boxValue(screen.getByTestId('postout-date'))).toBe(LATER)
    expect(war('rocky')!.to).toBe('2026-07-19')
    expect(P('rocky').deleted).toBeFalsy()
  })
  it('a date still to come is saved at once, with no ask', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), '2026-07-28')
    expect(screen.queryByTestId('postout-delete-go')).toBeNull()
    expect(war('rocky')!.to).toBe('2026-07-27')
    expect(P('rocky').deleted).toBeFalsy()
  })
  /* THE WALK'S P-F2 (chat 246, walker P — WebKit, his iPhone's engine): the card hangs over the SANS chip, and a finger
     on its words ("Delete Hex?") landed on a part of the page that answers no tap, so WebKit moved the tap to the nearest
     part that does — SANS, under the card — and saved SANS. A card that answers a tap itself is never passed over: it
     carries its own (empty) tap handler on the element, which is what WebKit looks for (React's handlers sit on the root). */
  it('the card answers a tap on its own words — it carries its own tap handler, so a phone never moves the tap to a chip under it', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    const card = screen.getByTestId('postout-delete-ask') as HTMLElement
    expect(typeof card.onclick, 'the card element itself answers a tap').toBe('function')
    fireEvent.click(card.querySelector('.askcard-q') as HTMLElement)
    expect(screen.getByTestId('postout-delete-ask'), 'a tap on its words leaves the question up').toBeTruthy()
    expect(war('rocky')!.poOutcome, 'nothing else picked').toBe('delete')
  })
  it('backing out — a chip tapped instead — leaves the posting and its date as they were', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    /* CHANGED 3 Dec 26 by his D3164: the lit Delete chip tapped sends nothing (a lit chip never un-chooses) — the question
       stays; another chip tapped is the "not that after all" */
    fireEvent.click(screen.getByTestId('postout-delete'))
    expect(screen.getByTestId('postout-delete-go'), 'the lit chip: the question stays').toBeTruthy()
    expect(war('rocky')!.to, 'nothing saved').toBe('2026-07-19')
    fireEvent.click(screen.getByTestId('postout-overseas'))   // another chip: "not that after all"
    expect(screen.queryByTestId('postout-delete-go')).toBeNull()
    expect(boxValue(screen.getByTestId('postout-date')), 'the box is back on the date that stands').toBe(LATER)
    expect(war('rocky')!.to).toBe('2026-07-19')
    expect(war('rocky')!.poOutcome).toBe('delete')
    expect(P('rocky').deleted).toBeFalsy()
  })
  it('backing out — the sheet closed — leaves them as they were', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    fireEvent.click(screen.getByTestId('postout-cancel'))
    expect(war('rocky')!.to).toBe('2026-07-19')
    expect(P('rocky').deleted).toBeFalsy()
    fireEvent.click(screen.getByTestId(`cell-rocky-${STRUCK}`))
    expect(boxValue(screen.getByTestId('postout-date')), 'opened again, it shows the date that stands').toBe(LATER)
    expect(screen.queryByTestId('postout-delete-go')).toBeNull()
  })
  it('asked, then a date still to come picked instead: saved at once, the ask gone', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    pickDate(screen.getByTestId('postout-date'), '2026-07-28')
    expect(screen.queryByTestId('postout-delete-go')).toBeNull()
    expect(war('rocky')!.to).toBe('2026-07-27')
    expect(P('rocky').deleted).toBeFalsy()
  })
  /* the blind read's L1 (21 Oct 26): "Tap again to delete" is never offered for a date the save would refuse */
  it('a date before his post-in is refused at once — no question, nothing saved', () => {
    expect(setPostIn('rocky', '2026-07-12')).toBe(true)
    expect(postOut('rocky', LATER, 'delete')).toBe(true)
    openSheet()
    pickDate(screen.getByTestId('postout-date'), '2026-07-10')
    expect(screen.queryByTestId('postout-delete-go'), 'no question').toBeNull()
    expect(screen.getByTestId('postout-err').textContent).toMatch(/12 Jul/)
    expect(boxValue(screen.getByTestId('postout-date'))).toBe(LATER)
    expect(war('rocky')!.to).toBe('2026-07-19')
    expect(P('rocky').deleted).toBeFalsy()
  })
  it('a posting that is not a Delete still saves a past date at once (only a delete asks)', () => {
    expect(postOut('rocky', LATER, 'sans')).toBe(true)   // (was 'none' — refused since his D3164; SANS keeps him on the roster as it did)
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    expect(screen.queryByTestId('postout-delete-go')).toBeNull()
    expect(war('rocky')!.to).toBe('2026-07-14')
  })
  it('leaving the Leave War while asked takes the question back — one tap on coming back deletes no one', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    expect(screen.getByTestId('postout-delete-go')).toBeTruthy()
    act(() => setLwOnScreen(false))
    act(() => setLwOnScreen(true))
    expect(screen.queryByTestId('postout-delete-go')).toBeNull()
    expect(boxValue(screen.getByTestId('postout-date'))).toBe(LATER)
    expect(P('rocky').deleted).toBeFalsy()
  })
  it('the posting changed under the question (taken back elsewhere, then a Delete again): the question goes', () => {
    openSheet()
    pickDate(screen.getByTestId('postout-date'), TODAY)
    expect(screen.getByTestId('postout-delete-go')).toBeTruthy()
    act(() => { expect(postOut('rocky', '2026-07-22', 'delete')).toBe(true) })   // another tab moves it to the 22nd
    expect(screen.queryByTestId('postout-delete-go'), 'no question about a posting that no longer stands').toBeNull()
    expect(boxValue(screen.getByTestId('postout-date'))).toBe('2026-07-22')
    expect(P('rocky').deleted).toBeFalsy()
  })
})

/* the other two doors that ask "Tap again to delete" (D287 (3)) — the bid sheet's PO and the drag selection's PO — take
   an armed question back when the Leave War leaves the screen, as the Post out sheet's does */
describe('an armed "Tap again to delete" on the other posting doors is taken back on leaving the Leave War', () => {
  it('the bid sheet PO', () => {
    expect(undoPostOut('rocky')).toBe(true)
    render(<Matrix />)
    fireEvent.click(screen.getByTestId(`cell-rocky-${STRUCK}`))
    /* Post out stands in the window's ⋯ since the overhaul's M3 (D1349 — Other into the ⋯) */
    fireEvent.click(screen.getByTestId('bid-more'))
    fireEvent.click(screen.getByTestId('bid-postout'))
    fireEvent.click(screen.getByTestId('po-delete'))
    fireEvent.click(screen.getByTestId('po-confirm'))
    expect(screen.getByTestId('po-delete-ask').textContent).toContain('Delete Hex?')
    act(() => setLwOnScreen(false))
    act(() => setLwOnScreen(true))
    expect(screen.queryByTestId('po-delete-ask')).toBeNull()
    expect(P('rocky').deleted).toBeFalsy()
  })
  it('the drag selection PO', () => {
    const posted: string[] = []
    const sel = { people: ['rocky'], from: STRUCK, to: STRUCK, cells: [{ personId: 'rocky', date: STRUCK }] }
    render(<SelectSheet sel={sel} people={() => 'Hex'} role="admin" canDecide={true} onDone={() => {}} onMove={() => {}}
      onPostOut={(_id, d, o) => { posted.push(`${d}:${o}`) }} onClose={() => {}} />)
    fireEvent.click(screen.getByTestId('sel-more'))
    fireEvent.click(screen.getByTestId('sel-postout'))
    fireEvent.click(screen.getByTestId('sel-po-delete'))
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    expect(screen.getByTestId('sel-po-delete-ask').textContent).toContain('Delete Hex?')
    act(() => setLwOnScreen(false))
    act(() => setLwOnScreen(true))
    expect(screen.queryByTestId('sel-po-delete-ask')).toBeNull()
    expect(posted).toEqual([])
  })
  it('the drag selection PO: the card\'s Delete posts the delete, its Cancel nothing', () => {
    const posted: string[] = []
    const sel = { people: ['rocky'], from: STRUCK, to: STRUCK, cells: [{ personId: 'rocky', date: STRUCK }] }
    render(<SelectSheet sel={sel} people={() => 'Hex'} role="admin" canDecide={true} onDone={() => {}} onMove={() => {}}
      onPostOut={(_id, d, o) => { posted.push(`${d}:${o}`) }} onClose={() => {}} />)
    fireEvent.click(screen.getByTestId('sel-more'))
    fireEvent.click(screen.getByTestId('sel-postout'))
    fireEvent.click(screen.getByTestId('sel-po-delete'))
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    fireEvent.click(screen.getByTestId('sel-po-delete-cancel'))
    expect(screen.queryByTestId('sel-po-delete-ask')).toBeNull()
    expect(posted).toEqual([])
    fireEvent.click(screen.getByTestId('sel-po-confirm'))
    fireEvent.click(screen.getByTestId('sel-po-delete-go'))
    expect(posted.length).toBe(1)
    expect(posted[0]).toMatch(/:delete$/)
  })
})
