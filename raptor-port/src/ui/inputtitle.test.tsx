// @vitest-environment jsdom
/* AN INPUT'S OWN TITLE — THE DOORS THAT WRITE ONE AND THE SCREENS THAT SHOW IT (`[INPUT-OWN-TITLE]`; owner D715, D716,
   D717 — 9 Oct 26; the plan docs/superpowers/plans/2026-10-09-input-own-title-plan.md §3.4, §3.5).

   His words: "select the type of input and it gives the user the option to change the name of the input … if event Is
   selected, event shows as the title which can be edited" (D715); "Kind kept in sight" (D717).

   The engine's pins are engine/inputtitle.test.ts. Here each door is pressed through the app's own controls: the
   window (new and edit), the List's form and its pencil editor, a shared input — and each screen that draws the name
   is read for the title and for the kind kept small beside it. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { InputsPage } from './InputsPage'
import { oilGate, draftOf, commitInputEdit, setInpField, reassignInput } from './inputedit'
import { InputEditor } from './InputWindow'
import { oilRequestName, oilClaimWhat } from './oilmode'
import { dayEntries } from './InputsCal'
import { initStore, notify, setSession, undo, writeInputs } from '../state/store'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { setMe } from '../state/auth'
import { me } from '../state/perms'
import { INPUTS, INPUT_TYPES, titledKind, offWord, idsOf, inputLines, leadOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { HOOKS, storeBackend } from '../engine/hooks'
import { ELOG } from '../engine/editlog'
import { initStore as lwInitStore, setRole as lwSetRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { _resetFloatWins } from './winorder'
import { setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement, root: Root
const seed = JSON.stringify(INPUTS)
const said: string[] = []
const realToast = HOOKS.toast
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const win = () => $('[data-testid="win-inputedit"]')
const admin = 'stiff', member = 'bane'
const live = (iid: string) => INPUTS.find((r: any) => r.iid === iid) as any
/* a NEW leave with no document asks first since D1150 (M3 7.4) — never a stop; these filers answer "No document" */
const noDocAsk = async () => { const b = document.querySelector('[data-testid="docconf-nodoc"]'); if (b) await click(b) }
const click = async (el: Element | null) => { expect(el, 'click target').toBeTruthy(); await act(async () => { (el as HTMLElement).click() }) }
const type = async (sel: string, v: string) => {
  const el = $(sel) as HTMLInputElement
  expect(el, sel).toBeTruthy()
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })) })
}
const choose = async (sel: string, v: string) => {
  const el = $(sel) as HTMLSelectElement
  expect(el, sel).toBeTruthy()
  await act(async () => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })) })
}
const box = () => $('#inpEditOwnTitle') as HTMLInputElement | null
/* Tue 13 Oct 2026 — a working day, so no OIL question */
const openNew = async (over: any = {}) => act(async () => {
  setInpEdit({ _new: true, _calendar: true, _ctx: 'i', person: me(), type: 'Meeting', date: 'Oct 13', allday: false, s: 600, e: 660, ...over }); notify()
})
const openOn = async (r: any) => act(async () => { setInpEdit(live(r.iid)); notify() })
let n = 0
const filed = async (over: any = {}) => {
  const row = { iid: 'tt' + (++n), person: admin, by: admin, at: '2026-09-01T08:00:00.000Z', type: 'Event', date: 'Oct 13', yr: 2026,
    allday: false, s: 600, e: 660, remarks: '', mod: '2026-09-01', ...over }
  let ok = false
  await act(async () => { ok = writeInputs(() => { INPUTS.push(row) }); notify() })
  expect(ok, 'the fixture itself is a legal record').toBe(true)
  return live(row.iid)
}
/* the record a save just added: the one that was not there when the test began (the demo's own records are) */
let had = new Set<string>()
const newest = () => INPUTS.find((r: any) => !had.has(String(r.iid))) as any

beforeEach(async () => {
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
  initStore()
  setSession({ user: admin, role: 'admin' }); setMe(admin)
  lwInitStore(memoryBackend()); lwSetRole('admin')
  setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 10 })
  said.length = 0; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<><InputsPage /><InputEditor /></>) })
  await act(async () => { setCalMonth({ y: 2026, m: 10 }); notify() })
  had = new Set(INPUTS.map((r: any) => String(r.iid)))
})
afterEach(async () => {
  await act(async () => { root.unmount(); setInpEdit(null) })
  HOOKS.toast = realToast
  host.remove(); _resetFloatWins()
})

describe('the window — a Title box under Type (D715)', () => {
  it('is drawn for every kind that takes a title and for no other', async () => {
    await openNew()
    for (const t of INPUT_TYPES.filter((x: string) => x !== 'SANS Availability')) {
      await choose('#inpEditType', t)
      expect(!!box(), t).toBe(titledKind(t))
    }
  })

  it('its id is its own in every form of the window — the board’s dialog heads itself with another element (W3: the two shared one id)', async () => {
    /* on the Inputs page it is a floating window; from the schedule and the board it is the dialog, with its own heading */
    for (const pg of ['inputs', 'editsched'] as const) for (const ctx of ['i', 'g']) {
      await act(async () => { setPage(pg); setInpEdit({ _new: true, _ctx: ctx, person: me(), type: 'Event', date: 'Oct 13', allday: false, s: 600, e: 660 }); notify() })
      expect(box(), `${pg} / ${ctx}: the Title box`).toBeTruthy()
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id).filter(Boolean)
      const twice = ids.filter((id, i) => ids.indexOf(id) !== i && /^inpEd/.test(id))
      expect(twice, `${pg} / ${ctx}`).toEqual([])
      await act(async () => { setInpEdit(null); notify() })
    }
    await act(async () => { setPage('inputs'); notify() })
  })

  it('sits straight under Type and above the dates, with its own label', async () => {
    await openNew({ type: 'Event' })
    const rows = [...win()!.querySelectorAll('.inped-f')]
    const iType = rows.findIndex(r => r.querySelector('#inpEditType')), iTitle = rows.findIndex(r => r.querySelector('#inpEditOwnTitle'))
    expect(iTitle).toBe(iType + 1)
    expect(rows[iTitle].querySelector('.inped-k')!.textContent).toBe('Title')
    expect(box()!.getAttribute('aria-label')).toBe('Title')
    expect(box()!.maxLength).toBe(40)
  })

  it('choosing the kind fills it in with the kind’s own name — "if event is selected, event shows as the title"', async () => {
    await openNew({ type: 'Meeting' })
    expect(box()!.value).toBe('Meeting')
    await choose('#inpEditType', 'Event')
    expect(box()!.value).toBe('Event')
    await choose('#inpEditType', 'Attach')
    expect(box()!.value).toBe('Attach')
  })

  it('a typed title is kept when the kind changes to another that takes one, and dropped for one that does not', async () => {
    await openNew({ type: 'Event' })
    await type('#inpEditOwnTitle', 'Sports day')
    await choose('#inpEditType', 'Duty')
    expect(box()!.value).toBe('Sports day')
    await choose('#inpEditType', 'LL')
    expect(box()).toBeNull()
    await choose('#inpEditType', 'Event')
    expect(box()!.value, 'back on a titled kind: the kind’s name, not a title a leave never had').toBe('Event')
  })

  it('saved untouched, the record carries NO title — it is the record it always was', async () => {
    await openNew({ type: 'Event' })
    await click($('#inpEditSave')); await noDocAsk()
    expect(win()).toBeNull()
    const r = newest()
    expect(r.type).toBe('Event')
    expect('title' in r).toBe(false)
  })

  it('a typed title is saved, trimmed; Remarks is left alone', async () => {
    await openNew({ type: 'Event' })
    await type('#inpEditOwnTitle', '  Sports   day ')
    await type('#inpEditRmk', 'bring boots')
    await click($('#inpEditSave')); await noDocAsk()
    const r = newest()
    expect(r.title).toBe('Sports day')
    expect(r.remarks).toBe('bring boots')
    expect(r.type).toBe('Event')
  })

  it('a title typed back to the kind’s own name, or emptied, stores nothing', async () => {
    const r = await filed({ title: 'Sports day' })
    await openOn(r)
    expect(box()!.value).toBe('Sports day')
    await type('#inpEditOwnTitle', 'event')
    await click($('#inpEditSave')); await noDocAsk()
    expect('title' in live(r.iid)).toBe(false)
    await openOn(r)
    expect(box()!.value).toBe('Event')
    await type('#inpEditOwnTitle', 'Open house')
    await click($('#inpEditSave')); await noDocAsk()
    expect(live(r.iid).title).toBe('Open house')
    await openOn(r)
    await type('#inpEditOwnTitle', '   ')
    await click($('#inpEditSave')); await noDocAsk()
    expect('title' in live(r.iid)).toBe(false)
  })

  it('the history line of a titled input records its NAME beside its kind, so its heading survives its deletion (W4)', async () => {
    const log = ELOG.rows.length
    await openNew({ type: 'Event' })
    await type('#inpEditOwnTitle', 'Sports day')
    await click($('#inpEditSave')); await noDocAsk()
    const line = ELOG.rows.slice(log).find(r => r.iid === newest().iid) as any
    expect(line, 'the filing wrote a line').toBeTruthy()
    expect([line.itype, line.iname]).toEqual(['Event', 'Sports day'])
    expect(line.lbl).toContain('Sports day')
    /* an untitled one records no name of its own */
    had.add(String(newest().iid))
    await openNew({ type: 'Duty' }); await click($('#inpEditSave')); await noDocAsk()
    const plain = ELOG.rows.find(r => r.iid === newest().iid) as any
    expect(plain.itype).toBe('Duty'); expect('iname' in plain).toBe(false)
  })

  it('an edit of the title alone IS a change: saved, one history line, and Undo takes it back', async () => {
    const r = await filed()
    const log = ELOG.rows.length
    await openOn(r)
    await type('#inpEditOwnTitle', 'Sports day')
    await click($('#inpEditSave')); await noDocAsk()
    expect(win(), 'saved: the window has closed').toBeNull()
    expect(live(r.iid).title).toBe('Sports day')
    expect(ELOG.rows.length).toBeGreaterThan(log)
    await act(async () => { undo(); notify() })
    expect('title' in live(r.iid)).toBe(false)
  })

  it('a kind changed to one that takes no title drops the stored title', async () => {
    const r = await filed({ title: 'Sports day' })
    await openOn(r)
    await choose('#inpEditType', 'LL')
    await click($('#inpEditSave')); await noDocAsk()
    const now = live(r.iid) || INPUTS.find((x: any) => x.person === admin && x.type === 'LL' && x.date === 'Oct 13')
    expect(now, 'the retyped record').toBeTruthy()
    expect('title' in now).toBe(false)
  })

  it('an emptied box stays empty for him to type in — it does not snap back to the kind’s name — and shows the kind as its hint', async () => {
    await openNew({ type: 'Event' })
    await type('#inpEditOwnTitle', '')
    expect(box()!.value).toBe('')
    expect(box()!.placeholder).toBe('Event')
    await choose('#inpEditType', 'Duty')
    expect(box()!.value).toBe('')
    expect(box()!.placeholder).toBe('Duty')
  })

  it('"Other" takes the same box; its remarks stay remarks (D716 (3))', async () => {
    await openNew({ type: 'Other' })
    expect(box()!.value).toBe('Other')
    await type('#inpEditOwnTitle', 'Dentist run')
    await type('#inpEditRmk', 'back by 1400')
    await click($('#inpEditSave')); await noDocAsk()
    const r = newest()
    expect([r.type, r.title, r.remarks]).toEqual(['Other', 'Dentist run', 'back by 1400'])
  })

  it('another member’s titled input, opened read only: the title is shown, and nothing in the window can be typed in or saved', async () => {
    const other = Object.keys(PEOPLE).find(id => !PEOPLE[id].special && !PEOPLE[id].archived && !PEOPLE[id].deleted && id !== admin && id !== member)!
    const r = await filed({ person: other, by: other, title: 'Sports day' })
    await act(async () => { setSession({ user: member, role: 'main' }); setMe(member); notify() })
    await openOn(r)
    /* the read-only window keeps its fields and makes the whole body inert (D364: drawn as values, nothing to press) */
    expect(box()!.value).toBe('Sports day')
    expect(box()!.closest('[inert]'), 'inside the inert body').toBeTruthy()
    expect($('#inpEditSave')).toBeNull()
  })

  it('a title is user text: markup in it is printed as text everywhere the window draws it', async () => {
    const r = await filed({ title: '<b>x</b>"' })
    await openOn(r)
    expect(box()!.value).toBe('<b>x</b>"')
    /* no <b> of the title's own markup — the calendar's dates are drawn in <b> of their own (the app's one date calendar) */
    expect([...win()!.querySelectorAll('b')].filter(b => !b.closest('.dcal'))).toHaveLength(0)
  })
})

/* THE LIST'S PENCIL IS GONE (owner D718, D723 — 10 Oct 26): a row opens the input's window. The pencil's cases below are
   restated for that door — the row, then the window's own Title box. */
describe('the List — its form, its rows, the window a row opens, its search', () => {
  const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
  const toList = async () => {
    await act(async () => { setInpView('table'); notify() })
    if (!$('#inRangePop')) await click($('#inRangeBtn'))
    await click($('#inRangeAll'))
  }
  const rowOf = (r: any) => $$('#inBody tr').find(tr => tr.getAttribute('data-iid') === String(r.iid))!
  const openRow = async (r: any) => { await click(rowOf(r).querySelector('[data-testid="in-open"]')); expect(win(), 'the row opened the input’s window').toBeTruthy() }
  /* THE LIST'S OWN ADD FORM IS GONE (owner D729 — the design vet's V1, 10 Oct 26): its "+ Input" opens the window the
     calendar opens. The form's title tests are RESTATED for that door — the box, what is saved, and that nothing of one
     input's title rides onto the next. */
  const plus = async () => { await click($('#inNew')); expect(win(), '"+ Input" opened the new input’s window').toBeTruthy() }
  const pickDay = async () => { await click($('#inpEdCal [data-iso]')) }

  it('"+ Input" on the List: a Title box under Type for a titled kind, filled from the kind; none for leave', async () => {
    await toList()
    await plus()
    await choose('#inpEditType', 'Event')
    expect(box()!.value).toBe('Event')
    await choose('#inpEditType', 'Duty')
    expect(box()!.value).toBe('Duty')
    await choose('#inpEditType', 'LL')
    expect(box()).toBeNull()
    await click($('#inpEditCancel'))
  })

  it('"+ Input" on the List: a typed title is saved with the input; an untouched box saves none; the next new input starts from its own kind’s name', async () => {
    await toList()
    await plus()
    await choose('#inpEditType', 'Meeting')
    await pickDay()
    await type('#inpEditOwnTitle', 'Open house')
    await click($('#inpEditSave')); await noDocAsk()
    const a = newest()
    expect([a.type, a.title]).toEqual(['Meeting', 'Open house'])
    had.add(String(a.iid))
    await plus()
    /* the next new input opens on OL (owner D917, 15 Oct 26), which takes no title — so nothing of the last title can
       show; the kind picked next shows its own name */
    expect(($('#inpEditType') as HTMLSelectElement).value).toBe('OL')
    expect(box(), 'OL has no title box').toBeNull()
    await choose('#inpEditType', 'Training')
    expect(box()!.value, 'the box shows the new input’s own kind — nothing of the last title').toBe('Training')
    await pickDay()
    await click($('#inpEditSave')); await noDocAsk()
    const b = newest()
    expect(b.type).toBe('Training')
    expect('title' in b).toBe(false)
  })

  it('a row reads by its title with its kind kept beside it; an untitled row looks as it always did', async () => {
    const t = await filed({ title: 'Sports day' }), u = await filed({ type: 'Duty', date: 'Oct 14' })
    await toList()
    const cell = rowOf(t).querySelector('[data-label="Type"]')!
    expect(cell.querySelector('[data-testid="in-title"]')!.textContent).toBe('Sports day')
    expect(cell.querySelector('.intag')!.textContent).toBe('Event')
    const plain = rowOf(u).querySelector('[data-label="Type"]')!
    expect(plain.querySelector('[data-testid="in-title"]')).toBeNull()
    expect(plain.textContent).toBe('Duty')
  })

  it('from its row: the window opens with the title in its box; edited there, it is saved', async () => {
    const t = await filed({ title: 'Sports day' })
    await toList()
    await openRow(t)
    expect(box()!.value).toBe('Sports day')
    await type('#inpEditOwnTitle', 'Open house')
    await click($('#inpEditSave')); await noDocAsk()
    expect(live(t.iid).title).toBe('Open house')
    expect(rowOf(live(t.iid)).querySelector('[data-testid="in-title"]')!.textContent, 'and the row reads by it').toBe('Open house')
  })

  it('from its row: retyped to another titled kind, the title is kept across the kinds', async () => {
    const t = await filed({ title: 'Sports day' })
    await toList()
    await openRow(t)
    await choose('#inpEditType', 'Duty')
    expect(box()!.value, 'kept across titled kinds').toBe('Sports day')
    await choose('#inpEditType', 'Personal')
    expect(box()).toBeTruthy()
  })

  it('the search finds an input by its title', async () => {
    const t = await filed({ title: 'Regatta', remarks: '' })
    await toList()
    await type('#inFSearch', 'regat')
    const shown = $$('#inBody tr')
    expect(shown.length).toBe(1)
    expect(shown[0]).toBe(rowOf(t))
  })
})

describe('the month and the opened day — the title, and the kind kept in sight (D717)', () => {
  const openDay = async (iso: string) => {
    const cell = $(`#inpCal [data-icday="${iso}"]`)
    expect(cell, 'the day on the month').toBeTruthy()
    await act(async () => { cell!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) })
  }
  it('the month’s bar is named by the title; its tip says the title AND the kind', async () => {
    const t = await filed({ title: 'Sports day' })
    const bar = $(`#inpCal .ib-bar[data-iid="${t.iid}"]`)!
    expect(bar.textContent).toContain('Sports day')
    expect(bar.textContent).not.toContain('Event')
    expect(bar.getAttribute('title')!.split(String.fromCharCode(10))[0]).toMatch(/· Sports day · Event · /)
  })
  it('an untitled input’s bar and tip are as they always were', async () => {
    const u = await filed()
    const bar = $(`#inpCal .ib-bar[data-iid="${u.iid}"]`)!
    expect(bar.getAttribute('title')!.split(String.fromCharCode(10))[0]).toMatch(/· Event · 13 Oct/)
    expect(bar.getAttribute('title')!.split(String.fromCharCode(10))[0]).not.toMatch(/Event · Event/)
  })
  /* THE CARD OF D723 (10 Oct 26): the kind kept in sight (D717) is now the top line's small grey capitals — on EVERY
     card, titled or not — and the title starts a row of its own at the left (D722), the remark after it */
  it('the day’s card: the kind on the top line, the title on a row of its own at the left, the remark after it', async () => {
    const t = await filed({ title: 'Sports day', remarks: 'bring boots' })
    await openDay('2026-10-13')
    const card = $(`[data-testid="idy-row-${t.iid}"]`)!
    const top = card.querySelector('.icard-top')!, words = card.querySelector('.icard-words')!
    expect(top.querySelector('[data-testid="idy-kind"]')!.textContent).toBe('Event')
    expect(top.textContent, 'the title is not on the top line').not.toContain('Sports day')
    const text = words.querySelector('.icard-text')!
    expect(text.firstElementChild).toBe(text.querySelector('[data-testid="idy-title"]'))
    expect(text.querySelector('[data-testid="idy-title"]')!.textContent).toBe('Sports day')
    expect(text.querySelector('[data-testid="idy-rmk"]')!.textContent).toBe('bring boots')
    expect(card.querySelector('[data-testid="idy-open"]')!.getAttribute('aria-label')).toMatch(/, Sports day, Event,/)
  })
  it('an untitled input’s card says its kind in the same place, and has no title row', async () => {
    const u = await filed({ remarks: 'bring boots' })
    await openDay('2026-10-13')
    const card = $(`[data-testid="idy-row-${u.iid}"]`)!
    expect(card.querySelector('[data-testid="idy-kind"]')!.textContent).toBe('Event')
    expect(card.querySelector('[data-testid="idy-title"]')).toBeNull()
    expect(card.querySelector('[data-testid="idy-rmk"]')!.textContent).toBe('bring boots')
  })
  it('an "Other" with a remark and no title: its kind reads Other, its remark on the words row (D716 (3))', async () => {
    const o = await filed({ type: 'Other', remarks: 'dentist run' })
    await openDay('2026-10-13')
    const card = $(`[data-testid="idy-row-${o.iid}"]`)!
    expect(card.querySelector('[data-testid="idy-kind"]')!.textContent).toBe('Other')
    expect(card.querySelector('[data-testid="idy-title"]')).toBeNull()
    expect(card.querySelector('[data-testid="idy-rmk"]')!.textContent).toBe('dentist run')
  })
})

describe('the other places that name an input (both reads of the plan)', () => {
  it('the OIL question names it by its title — "OIL — Saber, Sports day" — and asks exactly what it asked before', async () => {
    /* Sat 17 Oct 2026: a weekend, so an Event asks */
    const plain = oilGate({ ...draftOf({ person: admin, type: 'Event', date: 'Oct 17', yr: 2026, allday: false, s: 600, e: 900, remarks: '' }) }, null, [admin]) as any
    const titled = oilGate({ ...draftOf({ person: admin, type: 'Event', title: 'Sports day', date: 'Oct 17', yr: 2026, allday: false, s: 600, e: 900, remarks: '' }) }, null, [admin]) as any
    expect(plain.kind).toBe('ask'); expect(titled.kind).toBe('ask')
    expect(plain.typeLabel).toBe('Event')
    expect(titled.typeLabel).toBe('Sports day')
    expect(titled.plan).toEqual(plain.plan)
  })
  it('a title cannot dodge an OIL rule, nor earn one: an Event titled "Personal" is still asked; a Personal titled "Duty" is still not', async () => {
    const d = (type: string, title: string) => draftOf({ person: admin, type, title, date: 'Oct 17', yr: 2026, allday: false, s: 600, e: 900, remarks: '' })
    expect((oilGate(d('Event', 'Personal'), null, [admin]) as any).kind).toBe('ask')
    expect((oilGate(d('Personal', 'Duty'), null, [admin]) as any).kind).toBe('none')
    expect((oilGate(d('Duty', 'Personal'), null, [admin]) as any).plan).toEqual((oilGate(d('Duty', ''), null, [admin]) as any).plan)
  })
  it('the OIL history calls a titled request by its title; an untitled one keeps the kind’s long name', async () => {
    const t = await filed({ title: 'Sports day' }), u = await filed({ date: 'Oct 14' })
    expect(oilRequestName('i:' + t.iid)).toBe('Sports day')
    expect(oilRequestName('i:' + u.iid)).toBe('event')
  })
  /* (RETIRED BY NAME — owner, D773, 12 Oct 26 — "I don't need an export to excel function for inputs. U can remove it.": "the Inputs export keeps Type and adds Title — … a formula-like title is
     neutralised" pinned ui/export.ts inputRows, which is gone. That a formula-like cell is neutralised in every file the
     app still writes is the text builder's own case — ui/export.test.ts csvText.) */
  it('the opened day finds an input by its title, as the month’s bar does', async () => {
    const t = await filed({ title: 'Regatta', remarks: '' })
    const hit = dayEntries('2026-10-13', { fPerson: 'all', fType: 'all', fSearch: 'regat' })
    expect(hit.inputs.map((r: any) => r.iid)).toEqual([t.iid])
  })
})

describe('an edit that does not speak of the title leaves it alone', () => {
  it('a draft with no title key at all (a hand-made call) keeps the stored title; one that says null removes it', async () => {
    const r = await filed({ title: 'Sports day' })
    const { title: _t, ...silent } = draftOf(live(r.iid)) as any
    await act(async () => { expect(commitInputEdit(live(r.iid), { ...silent, remarks: 'moved to the field' })).toBeTruthy(); notify() })
    expect(live(r.iid).title).toBe('Sports day')
    expect(live(r.iid).remarks).toBe('moved to the field')
    await act(async () => { expect(commitInputEdit(live(r.iid), { ...silent, type: 'LL', allday: true })).toBeTruthy(); notify() })
    const now = live(r.iid) || INPUTS.find((x: any) => x.person === admin && x.type === 'LL' && x.date === 'Oct 13')
    expect('title' in now, 'a leave takes no title, stated or not').toBe(false)
    const s = await filed({ title: 'Open house', date: 'Oct 14' })
    await act(async () => { expect(commitInputEdit(live(s.iid), { ...draftOf(live(s.iid)), title: null })).toBeTruthy(); notify() })
    expect('title' in live(s.iid)).toBe(false)
  })
  it('the remarks typed in place on a row, and a leave’s remarks editor, both keep the title (they seed the whole draft)', async () => {
    const r = await filed({ title: 'Sports day' })
    await act(async () => { expect(setInpField(live(r.iid), 'rmks', 'bring boots')).toBeTruthy(); notify() })
    expect([live(r.iid).title, live(r.iid).remarks]).toEqual(['Sports day', 'bring boots'])
    await act(async () => { expect(setInpField(live(r.iid), 'str', '09:30')).toBeTruthy(); notify() })
    expect(live(r.iid).title).toBe('Sports day')
  })
})

describe('a shared input and the List’s own OIL question', () => {
  /* RE-EXPRESSED ON THE ONE RECORD (the one-rule build, step 2 — owner D756, D759): a shared input is ONE stored record
     with the list of its people, where it was a record a man tied by a group id. "Every man's record" is now every
     man's LINE of the one record (engine/inputs.ts inputLines — what the rules about one man's day read). */
  it('a shared input’s title is typed once, in its window, and reaches every man in it; typed back, every man loses it', async () => {
    const [x, y] = Object.keys(PEOPLE).filter(id => !PEOPLE[id].special && !PEOPLE[id].archived && !PEOPLE[id].deleted && !PEOPLE[id].san && !PEOPLE[id].pers && id !== admin && id !== member)
    const stamp = '2026-09-01T08:00:00.000Z'
    const row = { iid: 'ttShared', people: [x, y].map(p => ({ p, by: admin, at: stamp })), by: admin, at: stamp, type: 'Event', date: 'Oct 13', yr: 2026,
      allday: false, s: 600, e: 660, remarks: '', mod: '2026-09-01' }
    let ok = false
    await act(async () => { ok = writeInputs(() => { INPUTS.push(row) }); notify() })
    expect(ok, 'the fixture itself is a legal record').toBe(true)
    const a = live('ttShared')
    const lines = () => inputLines([live(a.iid)])
    await openOn(a)
    expect(box(), 'the shared window carries the Title box').toBeTruthy()
    await type('#inpEditOwnTitle', 'Team day')
    await click($('#inpEditSave')); await noDocAsk()
    expect(win(), 'saved: the window has closed').toBeNull()
    expect(lines().map((l: any) => [l.person, l.title])).toEqual([[x, 'Team day'], [y, 'Team day']])
    expect(idsOf(live(a.iid)), 'still the one input of the two').toEqual([x, y])
    await openOn(a)
    expect(box()!.value).toBe('Team day')
    await type('#inpEditOwnTitle', 'Event')
    await click($('#inpEditSave')); await noDocAsk()
    expect(lines().map((l: any) => [l.person, 'title' in l])).toEqual([[x, false], [y, false]])
    expect('title' in live(a.iid)).toBe(false)
  })
  /* THE OLD SHAPE, STILL READ (D759 reading 10 — "shared inputs saved before this build are read as one-person inputs";
     stored data only, D56): records tied by the old group id are each an input of their own, so a title typed in one
     man's window is that man's input's alone. */
  it('OLD-SHAPE records tied by a group id (D759 reading 10): a title typed in one’s window is that one input’s — the other keeps none', async () => {
    const [x, y] = Object.keys(PEOPLE).filter(id => !PEOPLE[id].special && !PEOPLE[id].archived && !PEOPLE[id].deleted && !PEOPLE[id].san && !PEOPLE[id].pers && id !== admin && id !== member)
    const a = await filed({ person: x, grp: 'gT1', grpBy: admin }), b = await filed({ person: y, grp: 'gT1', grpBy: admin })
    await openOn(a)
    await type('#inpEditOwnTitle', 'Team day')
    await click($('#inpEditSave')); await noDocAsk()
    expect(win(), 'saved: the window has closed').toBeNull()
    expect(live(a.iid).title).toBe('Team day')
    expect('title' in live(b.iid), 'the other man’s own input is untouched').toBe(false)
  })

  it('the List’s "+ Input" on a weekend: the OIL question is headed by the typed title', async () => {
    await act(async () => { setInpView('table'); notify() })
    if (!$('#inRangePop')) await click($('#inRangeBtn'))
    await click($('#inRangeAll'))
    await click($('#inNew'))
    await choose('#inpEditType', 'Event')
    /* a Saturday of the month the window's own calendar is showing */
    const sat = [...document.querySelectorAll('#inpEdCal [data-iso]')].find(c => new Date(c.getAttribute('data-iso') + 'T12:00:00').getDay() === 6 && !(c as HTMLButtonElement).disabled) as HTMLElement
    expect(sat, 'Saturday on the window’s calendar').toBeTruthy()
    await click(sat)
    await type('#inpEditOwnTitle', 'Weekend exercise')
    await click($('#inpEditSave')); await noDocAsk()
    const head = document.querySelector('[data-testid="oilconf"] .airpop-head')
    expect(head, 'the OIL question is up').toBeTruthy()
    expect(head!.textContent).toContain('Weekend exercise')
    expect(head!.textContent).not.toContain('Event')
  })
})

/* ASTRA'S READ OF THE CODE (9 Oct 26 — docs/superpowers/briefs/2026-10-09-reads/input-own-title-code-astra.md) */
describe('the kind and the title changed in ONE save (Astra 1)', () => {
  const titleLines = (from: number, iid: string) => ELOG.rows.slice(from).filter(r => r.iid === iid && / · title$/.test(r.lbl)) as any[]
  const typeLines = (from: number, iid: string) => ELOG.rows.slice(from).filter(r => r.iid === iid && / · type$/.test(r.lbl)) as any[]
  it('"Sports day" (Event) → "Guard shift" (Duty): the history says the kind AND the title', async () => {
    const r = await filed({ title: 'Sports day' })
    const log = ELOG.rows.length
    await openOn(r)
    await choose('#inpEditType', 'Duty')
    await type('#inpEditOwnTitle', 'Guard shift')
    await click($('#inpEditSave')); await noDocAsk()
    expect([live(r.iid).type, live(r.iid).title]).toEqual(['Duty', 'Guard shift'])
    expect(typeLines(log, r.iid).map(l => [l.from, l.to])).toEqual([['Event', 'Duty']])
    expect(titleLines(log, r.iid).map(l => [l.from, l.to])).toEqual([['Sports day', 'Guard shift']])
  })
  it('two untitled kinds: only the kind line — the name moved because the kind did', async () => {
    const r = await filed()
    const log = ELOG.rows.length
    await openOn(r)
    await choose('#inpEditType', 'Duty')
    await click($('#inpEditSave')); await noDocAsk()
    expect(typeLines(log, r.iid).length).toBe(1)
    expect(titleLines(log, r.iid)).toEqual([])
  })
  it('a titled Event retyped to Training with its title kept: only the kind line', async () => {
    const r = await filed({ title: 'Sports day' })
    const log = ELOG.rows.length
    await openOn(r)
    await choose('#inpEditType', 'Training')
    await click($('#inpEditSave')); await noDocAsk()
    expect(live(r.iid).title).toBe('Sports day')
    expect(typeLines(log, r.iid).length).toBe(1)
    expect(titleLines(log, r.iid)).toEqual([])
  })
  it('a titled Event retyped to a leave, which takes no title: the history says the title went', async () => {
    const r = await filed({ title: 'Sports day' })
    const log = ELOG.rows.length
    await openOn(r)
    await choose('#inpEditType', 'LL')
    await click($('#inpEditSave')); await noDocAsk()
    const now = live(r.iid) || INPUTS.find((x: any) => x.person === admin && x.type === 'LL' && x.date === 'Oct 13')
    const lines = ELOG.rows.slice(log).filter(l => / · title$/.test(l.lbl)) as any[]
    expect('title' in now).toBe(false)
    /* the leave keeps the Event's hours, and every line about leave with set hours gives them (his D4434) */
    expect(lines.map(l => [l.from, l.to])).toEqual([['Sports day', 'LL (10:00–11:00)']])
  })
})

describe('the List’s "+ Input", filed for several people (Astra 2 — restated for the window, D729)', () => {
  it('a shared input’s title does not ride onto the next input', async () => {
    await act(async () => { setInpView('table'); notify() })
    if (!$('#inRangePop')) await click($('#inRangeBtn'))
    await click($('#inRangeAll'))
    await click($('#inNew'))
    await choose('#inpEditType', 'Event')
    await click($('[data-testid="pp-several"]'))
    const two = Object.keys(PEOPLE).filter(id => !PEOPLE[id].special && !PEOPLE[id].archived && !PEOPLE[id].deleted && !PEOPLE[id].san && !PEOPLE[id].pers && id !== admin).slice(0, 2)
    for (const id of two) { const b = $(`[data-pp="${id}"]`); if (b && b.getAttribute('aria-pressed') !== 'true') await click(b) }
    /* a working day of the month the window's calendar shows — no OIL question in the way */
    const wedOf = () => [...document.querySelectorAll('#inpEdCal [data-iso]')].find(c => new Date(c.getAttribute('data-iso') + 'T12:00:00').getDay() === 3 && !(c as HTMLButtonElement).disabled) as HTMLElement
    await click(wedOf())
    await type('#inpEditOwnTitle', 'Team day')
    const picked = [...document.querySelectorAll('#inpEditPop .pp-pucks button[aria-pressed="true"]')].map(b => String(b.getAttribute('data-pp'))).sort()
    expect(picked.length, 'it is being filed for several people').toBeGreaterThanOrEqual(2)
    for (const id of two) expect(picked).toContain(id)
    await click($('#inpEditSave')); await noDocAsk()
    const made = INPUTS.filter((r: any) => !had.has(String(r.iid)))
    /* THE RULE CHANGED (owner D756, D759 — the one-rule build): a filing for several people is ONE record holding the
       list of them, where it was a record a man. So: one record, everyone picked in it, the one title on it. */
    expect(made.length, 'one record for everyone picked (D756)').toBe(1)
    expect(idsOf(made[0]).map(String).sort(), 'everyone picked is in it').toEqual(picked)
    expect(new Set(made.map((r: any) => r.title))).toEqual(new Set(['Team day']))
    for (const r of made) had.add(String(r.iid))
    await click($('#inNew'))
    await choose('#inpEditType', 'Duty')
    expect(($('#inpEditOwnTitle') as HTMLInputElement).value, 'the box shows the kind’s name — not the last input’s title').toBe('Duty')
    await click(wedOf())
    await click($('#inpEditSave')); await noDocAsk()
    const next = INPUTS.filter((r: any) => !had.has(String(r.iid)))
    expect(next.length).toBeGreaterThanOrEqual(1)
    for (const r of next) { expect(r.type).toBe('Duty'); expect('title' in r, 'the next input has no title of the last one').toBe(false) }
  })
})

/* SOL'S READ OF THE CODE (9 Oct 26 — docs/superpowers/briefs/2026-10-09-reads/input-own-title-code-sol.md) */
describe('the explanations that name a request say its title (Sol 2)', () => {
  /* Sat 17 Oct 2026 — a weekend, so an Event is asked about OIL */
  const sat = (over: any = {}) => filed({ date: 'Oct 17', title: 'Sports day', ...over })
  it('the absence wording a crew picker shows: "Exercise Darwin — overseas duty (OD)"; an untitled one as it always read', () => {
    expect(offWord({ type: 'OD', title: 'Exercise Darwin', remarks: '' })).toBe('Exercise Darwin — overseas duty (OD)')
    expect(offWord({ type: 'OD', remarks: '' })).toBe('overseas duty (OD)')
    expect(offWord({ type: 'Training', title: 'CRM refresher', remarks: 'room 2' })).toBe('CRM refresher — training — room 2')
    expect(offWord({ type: 'LL', title: 'ignored', half: 'am' })).toBe(offWord({ type: 'LL', half: 'am' }))
  })
  it('the name an OIL explanation uses for a claim: the title, in quotes; the kind where it has none; never from the comparison’s own record', async () => {
    const t = await sat(), u = await sat({ title: undefined, s: 720, e: 780 })
    expect(oilClaimWhat(null, { iid: t.iid, type: 'Event' })).toBe('“Sports day”')
    expect(oilClaimWhat(null, { iid: u.iid, type: 'Event' })).toBe('Event')
    expect(oilClaimWhat(null, { iid: 'gone', type: 'Event' }), 'the input is gone: the kind the evidence kept').toBe('Event')
  })
})

describe('a titled input handed to another man (Sol 3)', () => {
  it('keeps its title, and the history line names it by its title', async () => {
    const r = await filed({ title: 'Sports day' })
    const other = Object.keys(PEOPLE).find(id => !PEOPLE[id].special && !PEOPLE[id].archived && !PEOPLE[id].deleted && !PEOPLE[id].san && !PEOPLE[id].pers && id !== admin && id !== member)!
    const log = ELOG.rows.length
    await act(async () => { expect(reassignInput(r.iid, other)).toBeTruthy(); notify() })
    expect([leadOf(live(r.iid)), live(r.iid).title]).toEqual([other, 'Sports day'])
    const whose = ELOG.rows.slice(log).find(l => / · whose$/.test(l.lbl)) as any
    expect(whose, 'the hand-over wrote its line').toBeTruthy()
    expect(whose.lbl).toMatch(/^Sports day /)
    expect(whose.itype).toBe('Event')
  })
})

describe('opened from its row in the List, retyped to a leave and SAVED (Sol’s note on the tests; the pencil’s case, restated for the window — D718)', () => {
  it('the Title box goes, and the saved record keeps no title', async () => {
    const t = await filed({ title: 'Sports day' })
    await act(async () => { setInpView('table'); notify() })
    if (!$('#inRangePop')) await click($('#inRangeBtn'))
    await click($('#inRangeAll'))
    const row = [...document.querySelectorAll('#inBody tr')].find(tr => tr.getAttribute('data-iid') === String(t.iid))!
    await click(row.querySelector('[data-testid="in-open"]'))
    expect(win(), 'the row opened the input’s window').toBeTruthy()
    await choose('#inpEditType', 'LL')
    expect(box(), 'a leave takes no title').toBeNull()
    await click($('#inpEditSave')); await noDocAsk()
    const now = live(t.iid) || INPUTS.find((x: any) => x.person === admin && x.type === 'LL' && x.date === 'Oct 13')
    expect(now, 'the retyped record').toBeTruthy()
    expect(now.type).toBe('LL'); expect('title' in now).toBe(false)
  })
})

/* AN OTHER'S "GOES TO" AND AN ATTACH'S "TO" (his D1356, D1367–D1369, D1373; drawn by scripts/handpass/lw-1025-q7.mjs,
   SETS q1n look C and att): the window asks once where an Other goes — Ground Programme or Unavailable, with a grey line
   saying what the Leave War does — and an Attach where he is attached. Red first: neither row existed. */
describe('the window — an Other\u2019s Goes to, an Attach\u2019s To (D1356, D1369, D1373)', () => {
  it('an Other shows Goes to, Ground Programme picked; Unavailable picked, the line says away, and it saves under Unavailable', async () => {
    await openNew({ type: 'Other' })
    const g = $('[data-testid="inpEdit-goes-g"]'), u = $('[data-testid="inpEdit-goes-u"]')
    expect(g?.textContent).toBe('Ground Programme')
    expect(u?.textContent).toBe('Unavailable')
    expect(g?.getAttribute('aria-pressed')).toBe('true')
    expect($('[data-testid="inpEdit-goes-line"]')?.textContent).toBe('Still counted in the Leave War\u2019s manning')
    await click(u)
    expect(u?.getAttribute('aria-pressed')).toBe('true')
    expect($('[data-testid="inpEdit-goes-line"]')?.textContent).toBe('Counted as away on the Leave War')
    await click($('#inpEditSave')); await noDocAsk()
    expect(newest()).toMatchObject({ type: 'Other', acc: 'u' })
  })
  /* the designer's G3 (and the break test 15): with ALL AVAIL among the people picked the row goes — such an input is
     never under Unavailable */
  it('an Other for a man and ALL AVAIL: no Goes to row', async () => {
    await openNew({ type: 'Other' })
    expect($('[data-testid="inpEdit-goes-g"]'), 'one man: asked').toBeTruthy()
    await click($('[data-testid="pp-several"]'))
    await click($('[data-ph="allavail"]'))
    expect($('[data-testid="pp-count"]')?.textContent ?? '').toContain('ALL AVAIL')
    expect($('[data-testid="inpEdit-goes-g"]')).toBeNull()
  })
  it('no other kind asks it', async () => {
    await openNew({ type: 'Meeting' })
    expect($('[data-testid="inpEdit-goes-g"]')).toBeNull()
  })
  it('an Attach shows its To box and saves where he is attached; the name carries it', async () => {
    await openNew({ type: 'Attach' })
    expect(($('#inpEditTo') as HTMLInputElement).placeholder).toBe('Squadron, job or exercise')
    await type('#inpEditTo', '145 Sqn')
    await click($('#inpEditSave')); await noDocAsk()
    expect(newest()).toMatchObject({ type: 'Attach', to: '145 Sqn', acc: 'u' })
  })
  /* the scenario designer's G5: a scheduler's Reject read in the window as "Ground Programme", and the member's flip to
     Unavailable put it back on the schedule, over the scheduler's decision. A rejected Other now says so; only a scheduler
     changes where it goes (his Reject stands, as a member's edit of a rejected request's time never revives it) */
  it('a rejected Other: the window says so, picks neither; a member cannot move it, a scheduler can (G5)', async () => {
    const r = await filed({ person: member, by: member, type: 'Other', acc: 'r', remarks: 'Board' })
    await act(async () => { setSession({ user: member, role: 'main' }); setMe(member); notify() })
    await openOn(r)
    const g = $('[data-testid="inpEdit-goes-g"]') as HTMLButtonElement, u = $('[data-testid="inpEdit-goes-u"]') as HTMLButtonElement
    expect(g.getAttribute('aria-pressed')).toBe('false'); expect(u.getAttribute('aria-pressed')).toBe('false')
    expect($('[data-testid="inpEdit-goes-line"]')?.textContent).toBe('Rejected by a scheduler')
    expect(u.disabled, 'a member does not undo the scheduler’s Reject').toBe(true)
    /* …and the save behind the buttons keeps it too (the break test 12): a draft that says Unavailable, from a member */
    let ok = false
    await act(async () => { ok = commitInputEdit(live(r.iid), { ...draftOf(live(r.iid)), goes: 'u' }) })
    expect(ok).toBe(true)
    expect(live(r.iid).acc, 'the Reject stands').toBe('r')
    await type('#inpEditRmk', 'Board of inquiry')
    await click($('#inpEditSave'))
    expect(live(r.iid)).toMatchObject({ remarks: 'Board of inquiry', acc: 'r' })
    await act(async () => { setSession({ user: admin, role: 'admin' }); setMe(admin); notify() })
    await openOn(live(r.iid))
    const u2 = $('[data-testid="inpEdit-goes-u"]') as HTMLButtonElement
    expect(u2.disabled).toBe(false)
    await click(u2)
    expect($('[data-testid="inpEdit-goes-line"]')?.textContent).toBe('Counted as away on the Leave War')
    await click($('#inpEditSave'))
    expect(live(r.iid).acc, 'the scheduler files it under Unavailable').toBe('u')
  })
})
