// @vitest-environment jsdom
/* [USERS-SWITCH-CLEARS-FILTER] — the other pages (his D3316, 5 Dec 26, "each sqn is separated"; D3317 "Keep it clearing":
   never kept per squadron; D3318 "ok use fables way": the page in use and its tab stay, questions A–E yes as drawn, F
   stays, G "tab kept"). Every page's filter and search clear when the squadron it shows changes, as Admin → Users' do
   (D3315, msq-users-switch-clears.test.tsx): Inputs (Person, Type, search, the dates back to the new squadron's own
   look-ahead — A1), Quals (the filter box — B), Logic (the search and the Filter back to All — C), the Leave War's
   Balances ("Find a person" — D), the week's three search boxes, words and all (E). What stays: Balances / Days taken
   (F), Quals' Pilots / WSOs / Personnel / All (G), Inputs' List / Calendar; a tab nobody in the new squadron stands in
   says so ("No WSOs in 150"). A page whose squadron did not change keeps its filter.
   The drawing of record: docs/mock/2026-12-05-switch-clears-pages/ (pictures 4, 8, 11, 14, 17, 20, 23, 26).
   Red first: before the change every one of these carried over the pick (the drawing's "today" pictures). */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs } from '../test-support/msq-world'
import { pickSquadron } from '../state/pick'
import { enterSquadron, notify } from '../state/store'
import { UNIT } from '../engine/unitview'
import { pageUnit } from '../state/perms'
import { InputsPage, initialRange } from './InputsPage'
import { QualsPage } from './QualsPage'
import { LogicPage } from './LogicPage'
import { BalancesPage } from '../leavewar/ui/BalancesPage'
import { worldUnit } from '../leavewar/state/store'
import { setInpView, setSansHl, SANSHL } from '../state/view'
import { Shell } from './Shell'

withThird()
afterEach(async () => { cleanup(); setInpView('cal'); setSansHl(null); (await import('../leavewar/ui/lwnav')).forgetBal() })

const pick = async (u: string) => { await act(async () => { await pickSquadron(u) }) }
const val = (el: Element | null) => (el as HTMLInputElement | HTMLSelectElement).value
const change = async (el: Element | null, value: string) => { await act(async () => { fireEvent.change(el!, { target: { value } }) }) }
const press = async (el: Element | null) => { await act(async () => { fireEvent.click(el!) }) }

describe('his D3316 / D3318 — Inputs (A1): Person, Type and the search clear, the dates go to the new squadron\'s window', () => {
  async function narrowed() {
    signInAs('saber')
    setInpView('table')
    const v = render(<InputsPage />)
    const $ = (s: string) => v.container.querySelector(s)
    const person = $('#inFPerson') as HTMLSelectElement
    const someone = [...person.options].map(o => o.value).find(x => x && x !== person.value)!
    await change(person, someone)
    await change($('#inFType'), [...($('#inFType') as HTMLSelectElement).options].map(o => o.value).find(x => x !== 'all')!)
    await change($('#inFSearch'), 'jan')
    await press($('#inRangeBtn')); await press($('#inRangeAll'))
    expect(val($('#inFSearch')), 'setup: 142 narrowed').toBe('jan')
    expect($('#inRangeBtn')!.textContent, 'setup: All dates').toBe('All dates')
    return { v, $ }
  }
  it('the squadron picker: 149 opens as a fresh page would — Everyone, every type, no search, 149\'s own window', async () => {
    const { $ } = await narrowed()
    const fresh = render(<InputsPage />)   // what a fresh page shows on 142, for the opening Person and Type
    const openPerson = val(fresh.container.querySelector('#inFPerson')), openType = val(fresh.container.querySelector('#inFType'))
    fresh.unmount()
    await pick('u149')
    expect(pageUnit('own')).toBe('u149')
    expect({ person: val($('#inFPerson')), type: val($('#inFType')), search: val($('#inFSearch')) }, 'the three boxes as a fresh page')
      .toEqual({ person: openPerson, type: openType, search: '' })
    expect(initialRange().from, 'setup: 149 has a window').not.toBe('')
    expect($('#inRangeBtn')!.textContent, 'the dates are 149\'s own look-ahead, not "All dates"').not.toBe('All dates')
  })
  it('the tab he is on stays: the List stays the List', async () => {
    const { $ } = await narrowed()
    await pick('u149')
    expect($('#inRangeBtn'), 'still on the List').not.toBeNull()
  })
  it('the "Default window" editor left open on 142 shuts, so 142\'s draft is never saved as 149\'s', async () => {
    const { $ } = await narrowed()
    await press($('#inRangeBtn')); await press($('#inRangeEdit'))
    expect($('#inLookWeeks'), 'setup: the editor open on 142').not.toBeNull()
    await pick('u149')
    expect($('#inLookWeeks'), 'shut at the change').toBeNull()
  })
  it('a re-draw that changes no squadron keeps all of it (a page that did not change squadron keeps its filter)', async () => {
    const { $ } = await narrowed()
    await act(async () => { notify() })
    expect(val($('#inFSearch'))).toBe('jan')
  })
})

describe('his D3316 / D3318 — Quals (B, G): the filter box empties, the seat tab stays', () => {
  async function narrowed() {
    signInAs('saber')
    const v = render(<QualsPage />)
    const $ = (s: string) => v.container.querySelector(s)
    await press($('#qViewW'))
    await change($('#qFilter'), 'er')
    expect(val($('#qFilter')), 'setup').toBe('er')
    return { v, $ }
  }
  it('the squadron picker: the box empties, WSOs stays pressed (never back to Pilots)', async () => {
    const { $ } = await narrowed()
    await pick('u149')
    expect(val($('#qFilter')), 'the box empty').toBe('')
    expect($('#qViewW')!.getAttribute('aria-pressed'), 'WSOs kept').toBe('true')
    expect($('#qViewP')!.getAttribute('aria-pressed')).toBe('false')
  })
  it('a bell line bringing another squadron clears it too', async () => {
    const { $ } = await narrowed()
    await act(async () => { enterSquadron('u149', false, true) })
    expect(UNIT).toBe('u149')
    expect(val($('#qFilter'))).toBe('')
  })
  it('a tab nobody in the squadron stands in says so in plain words, never a blank table', async () => {
    const { v, $ } = await narrowed()
    await pick(third.u150)
    expect(pageUnit('own')).toBe(third.u150)
    expect($('#qViewW')!.getAttribute('aria-pressed'), 'WSOs kept').toBe('true')
    expect(v.getByTestId('quals-nobody').textContent).toBe('No WSOs in 150')
  })
  it('a search that finds nobody keeps its count line, not the "No WSOs" line', async () => {
    const { v, $ } = await narrowed()
    await change($('#qFilter'), 'zzzz')
    expect(v.queryByTestId('quals-nobody')).toBeNull()
    /* (the count line itself, as the walk of 11 Dec 26 saw it — the three code readers: the test asserted only the absence) */
    expect(v.container.textContent, 'the count line, at nought').toMatch(/Assigned WSOs\s*·\s*0/)
  })
})

describe('his D3316 / D3318 — Logic (C): the search empties and the Filter goes back to All', () => {
  async function narrowed() {
    signInAs('saber')
    const v = render(<LogicPage />)
    const $ = (s: string) => v.container.querySelector(s)
    await change($('#lgSearch'), 'rest')
    await press($('#lgFilterBtn'))
    await press(document.querySelector('#lgFilters [data-lgf="warn"]') ?? document.querySelector('#lgFilters [data-lgf]:nth-child(2)'))   // drawn on the page (ui/hang.ts)
    expect($('#lgFilterBtn')!.textContent, 'setup: a filter on').not.toBe('Filter')
    return { v, $ }
  }
  it('the squadron picker: "rest" and the filter go', async () => {
    const { $ } = await narrowed()
    await pick('u149')
    expect(val($('#lgSearch'))).toBe('')
    expect($('#lgFilterBtn')!.textContent).toBe('Filter')
  })
  it('a re-draw that changes no squadron keeps them (a page that did not change squadron keeps its filter)', async () => {
    const { $ } = await narrowed()
    await act(async () => { notify() })
    expect(val($('#lgSearch'))).toBe('rest')
  })
})

describe('his D3316 / D3318 — the Leave War\'s Balances (D, F): "Find a person" empties, Balances / Days taken stays', () => {
  it('the squadron picker: the box empties, Days taken stays pressed', async () => {
    signInAs('saber')
    const v = render(<BalancesPage />)
    await press(v.getByTestId('bal-view-taken'))
    await change(v.getByTestId('bal-search'), 'Ran')
    expect(val(v.getByTestId('bal-search')), 'setup').toBe('Ran')
    await pick('u149')
    expect(worldUnit(), 'the war swapped to 149').toBe('u149')
    expect(val(v.getByTestId('bal-search'))).toBe('')
    expect(v.getByTestId('bal-view-taken').getAttribute('aria-pressed'), 'Days taken kept').toBe('true')
  })
  /* HIS D3606 (11 Dec 26 — [LW-RETURN-KEEPS-SEARCH]): left from Balances, the page stays up while he is away, so a change of
     squadron made on another page must still empty its box — and the return keeps the page and its view (D3318) */
  it('left from Balances, the squadron changed on another page: back on Balances, Days taken, the box empty', async () => {
    signInAs('saber')
    const { LeaveWarPage } = await import('../leavewar/LeaveWarPage')
    const { lwPage, setBalancesUp } = await import('../leavewar/ui/lwnav')
    try {
      const v = render(<LeaveWarPage active={true} />)
      await press(v.getByTestId('lw-tab-balances'))
      await press(v.getByTestId('bal-view-taken'))
      await change(v.getByTestId('bal-search'), 'Ran')
      await act(async () => { v.rerender(<LeaveWarPage active={false} />) })
      await pick('u149')
      expect(worldUnit(), 'the war swapped to 149').toBe('u149')
      await act(async () => { v.rerender(<LeaveWarPage active={true} />) })
      expect(lwPage(), 'the page kept').toBe('balances')
      expect(val(v.getByTestId('bal-search')), 'the box emptied').toBe('')
      expect(v.getByTestId('bal-view-taken').getAttribute('aria-pressed'), 'Days taken kept').toBe('true')
    } finally { setBalancesUp(false) }
  })
  /* HIS D3610 (11 Dec 26, his Q9 A): the words now outlive the Balances page within the war's own tabs, so a change of
     squadron made while the Grid is in its place must still empty them for the next Balances (D3318), Days taken kept */
  it('on the Grid tab, the squadron changed: back on Balances, Days taken, the box empty', async () => {
    signInAs('saber')
    const { LeaveWarPage } = await import('../leavewar/LeaveWarPage')
    const { setBalancesUp } = await import('../leavewar/ui/lwnav')
    try {
      const v = render(<LeaveWarPage active={true} />)
      await press(v.getByTestId('lw-tab-balances'))
      await press(v.getByTestId('bal-view-taken'))
      await change(v.getByTestId('bal-search'), 'Ran')
      await press(v.getByTestId('lw-tab-grid'))
      await pick('u149')
      expect(worldUnit(), 'the war swapped to 149').toBe('u149')
      await press(v.getByTestId('lw-tab-balances'))
      expect(val(v.getByTestId('bal-search')), 'the box emptied').toBe('')
      expect(v.getByTestId('bal-view-taken').getAttribute('aria-pressed'), 'Days taken kept').toBe('true')
    } finally { setBalancesUp(false) }
  })
  /* …and a round trip 142 → 149 → 142 made on the Grid tab never brings the words back: never kept per squadron (D3317) */
  it('on the Grid tab, 142 → 149 → 142: back on Balances, the box empty (D3317)', async () => {
    signInAs('saber')
    const { LeaveWarPage } = await import('../leavewar/LeaveWarPage')
    const { setBalancesUp } = await import('../leavewar/ui/lwnav')
    try {
      const v = render(<LeaveWarPage active={true} />)
      await press(v.getByTestId('lw-tab-balances'))
      await change(v.getByTestId('bal-search'), 'Ran')
      await press(v.getByTestId('lw-tab-grid'))
      await pick('u149')
      await pick('u142')
      expect(worldUnit(), 'back on 142').toBe('u142')
      await press(v.getByTestId('lw-tab-balances'))
      expect(val(v.getByTestId('bal-search')), 'the box emptied').toBe('')
    } finally { setBalancesUp(false) }
  })
  /* THE GRADE LIST GOES WITH THE SEARCH (the code reads of 11 Dec 26, chat 344's helper — the fresh Opus reader's F2): a war
     swapped by a change nobody pressed (his own move at midnight, `enterSquadron(u, false, false)`) left the grade list open
     on 142's man, anchored to a row that is gone, and its pick wrote that man's grade into 149's war. A press anywhere else
     already shut it; an entry with no press did not. Red first. */
  it('the grade list open at a change nobody pressed shuts, so no grade is written into the new squadron\'s war', async () => {
    signInAs('saber')
    const v = render(<BalancesPage />)
    const opener = v.container.querySelector('[data-testid^="bal-grade-"]:not([data-testid="bal-grade-list"])') as HTMLElement
    expect(opener, 'setup: a man\'s grade button').not.toBeNull()
    await press(opener)
    expect(v.queryByTestId('bal-grade-list'), 'setup: the grade list open on 142').not.toBeNull()
    await act(async () => { enterSquadron('u149', false, false) })
    expect(worldUnit(), 'the war swapped to 149').toBe('u149')
    expect(v.queryByTestId('bal-grade-list'), 'shut with the search').toBeNull()
  })
})

/* THE SANS CALENDAR'S HIGHLIGHT (the code reads of 11 Dec 26 — all three readers' first finding): the man picked in Highlight
   on 142's SANS calendar was let go only while the calendar was drawn on a squadron he is not in, so a round trip
   142 → 149 → 142 made off the SANS tab brought him back ringed — kept per squadron, against D3317. It now goes at every
   change of the squadron the page shows (`pageUnit('own')`), as the plan said it already did; one that does not change it
   (a View holder's pick) keeps it. Red first. */
describe('his D3316 / D3317 — the SANS calendar\'s Highlight: never kept across a change of the page\'s squadron', () => {
  it('a round trip 142 → 149 → 142 made with the SANS calendar closed lets the highlighted man go', async () => {
    signInAs('saber')
    setSansHl('someone-on-142')
    await pick('u149'); await pick('u142')
    expect(pageUnit('own')).toBe('u142')
    expect(SANSHL, 'the highlight gone').toBeNull()
  })
  it('a pick that leaves the page\'s squadron as it was keeps it (Ranger, a View holder of 149: his own pages stay 142)', async () => {
    signInAs('ranger')
    setSansHl('someone-on-142')
    await pick('u149')
    expect(UNIT, 'the schedule moved').toBe('u149')
    expect(pageUnit('own'), 'his own pages did not').toBe('u142')
    expect(SANSHL).toBe('someone-on-142')
  })
  it('a re-draw on one squadron keeps it', async () => {
    signInAs('saber')
    setSansHl('someone-on-142')
    await act(async () => { notify() })
    expect(SANSHL).toBe('someone-on-142')
  })
})

describe('his D3316 / D3318 — the week\'s search boxes (E): emptied, words and all', () => {
  it('the squadron picker empties the box he typed in', async () => {
    signInAs('saber')
    const v = render(<Shell />)
    const box = v.container.querySelector('#searchV, #searchE') as HTMLInputElement
    expect(box, 'setup: a week search box drawn').not.toBeNull()
    box.value = 'bane'
    await pick('u149')
    expect(UNIT).toBe('u149')
    expect(box.value).toBe('')
  })
})
