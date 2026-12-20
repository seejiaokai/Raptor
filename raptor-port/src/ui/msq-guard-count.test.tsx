// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-1 — EACH FORM'S COUNT OF BOXES FILLED OR CHANGED (chat 314, 8 Dec 26; the KR plan
   docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §16.1, §16.3 G1-1).

   His D3349 (5 Dec 26): an open form with two or more boxes filled or changed is never lost silently — one question comes
   first, "Discard what you typed?". G1-1 builds only the count the question will read; nothing a person sees changes, so
   each test here reads a form's report (ui/guard.ts formCount, formsAtRisk) as he fills its boxes. His answers fix what
   a count is: one control is one box, counted while it differs from how the form opened, typed and put back not counted
   (D3613 Q-B); a sheet read in or a file picked always asks (Q-B2); a box that saves itself is never counted (Q-G); each
   form on its own (D3413, 144 A); the Input window asks at one change (141 A). Each family at 0, 1 and 2 boxes.

   The world: three squadrons (test-support/msq-world.ts withThird). Hunter is 142's admin with Plan of 149; Saber the
   master admin. Wed 15 Jul 26. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { formCount, formsAtRisk, GUARD_ROWS, type GuardRowId } from './guard'
import { askDiscardAt, setWarSheetsProbe, warSheetLostAtRestore } from '../state/guard'
import { pickDate } from './datecal-testkit'
import {
  $, app, asSaber, goAdmin, guardTeardown, press, settle, typeIn, tid,
  openUserRow, openArchRow, openGiveAccess, openAddForm, OPEN, goTracker, trkDo, ev0, C,
} from '../test-support/msq-guard-testkit'
import { trackerFormCount } from '../tracker/role.js'
import { NEW_PLACE } from './squadrons-model'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const boxes = (id: GuardRowId): number | null => formCount(id)?.boxes ?? null
const asks = (id: GuardRowId): boolean => formsAtRisk().some(f => f.row.id === id)
async function pick(sel: string, value: string) {
  expect($(sel), `${sel} is drawn`).not.toBeNull()
  await act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
  await settle()
}
/** a value of a <select> other than the one it shows, its first such option */
const otherOption = (sel: string): string => {
  const s = $(sel) as HTMLSelectElement
  const o = [...s.options].find(x => x.value !== s.value && !x.disabled)
  expect(o, `${sel} offers another choice`).toBeTruthy()
  return o!.value
}

it('T-B13 a failed restore count asks even with one box, leaving the ordinary count alone', async () => {
  await app('hunter')
  const count = { boxes: 1 }
  const previous = setWarSheetsProbe(() => [{
    showOnly: false, close: () => {}, count: () => count, goesAt: 'restore',
    lost: () => { throw new Error('cannot read the edits') },
  }])
  try {
    expect(asks('lwsheet')).toBe(false)
    await act(async () => {
      expect(askDiscardAt({}, { step: { changes: [], restores: true } })?.named).toEqual(['lwsheet'])
    })
    expect(tid('discard-card')).not.toBeNull()
    await press(tid('discard-stay'))
    expect(warSheetLostAtRestore(count)).toEqual({ boxes: 1, always: true })
    expect(count).toEqual({ boxes: 1 })
  } finally { setWarSheetsProbe(previous) }
})

/* ================= the table's two new columns ================= */
describe('G1-1 — the table: which rows are forms (his Q-A answer, D3613) and which a page change loses', () => {
  /* (re-pointed by his D3442, 8 Dec 26 — card 154's reading 6: Help's bug report counts, so a page change and Logout ask;
     and by his D3446, 8 Dec 26 — card 156 part 2: the Inputs page's "Default window" and Admin → Data's two clear forms count) */
  it('the forms are exactly his Q-A list, Help\'s bug report (D3442) and the Default window and two clear forms (D3446), each with the boxes that ask (2; the Input window 1 — D3413 141 A)', () => {
    const forms = GUARD_ROWS.filter(r => r.form).map(r => `${r.id}:${r.form!.at}:${r.form!.page ? 'page' : 'stays'}`)
    expect(forms.sort()).toEqual([
      'clearlog:2:page', 'clearold:2:page', 'defwin:2:page',
      'addperson:2:page', 'archrow:2:page', 'everywd:2:stays', 'giveaccess:2:page', 'helpbug:2:page', 'holiday:2:stays', 'holimport:2:stays',
      'inputdlg:1:stays', 'inputedit:1:stays', 'inputsset:2:page', 'lwsheet:2:stays', 'newsqn:2:page', 'placeedit:2:page',
      'qualsnew:2:page', 'sansset:2:page', 'sqnmove:2:page', 'trk:2:stays', 'userrow:2:page',
    ].sort())
  })
  it('no question sheet, no OIL list, no Sort all and nothing that saves as made is a form (Q-A, Q-G)', () => {
    for (const id of ['medmove', 'oilwait', 'oilrevise', 'cxdlg', 'sortall', 'oilday', 'dutytpl', 'wavetpl', 'daytpl', 'drafts', 'days', 'inputsday'])
      expect(GUARD_ROWS.find(r => r.id === id)!.form, id).toBeUndefined()
  })
  it('nothing open: no count, nothing at risk', async () => {
    await app('hunter')
    expect([boxes('addperson'), formsAtRisk()]).toEqual([null, []])
  })
})

/* ================= Admin → Squadrons ================= */
describe('G1-1 — Admin → Squadrons: "+ New squadron", a squadron\'s row, a place\'s row', () => {
  it('"+ New squadron": 0 as it opens, 1 with a number, 2 with an admin picked too — then it asks; a number typed and wiped counts nothing', async () => {
    await app('hunter'); await asSaber(); await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    expect([boxes('newsqn'), asks('newsqn')]).toEqual([0, false])
    await typeIn('#sqNewNum', '151')
    expect([boxes('newsqn'), asks('newsqn')]).toEqual([1, false])
    await pick('#sqNewAdmin', otherOption('#sqNewAdmin'))
    expect([boxes('newsqn'), asks('newsqn')]).toEqual([2, true])
    await typeIn('#sqNewNum', '')
    expect(boxes('newsqn'), 'typed and put back').toBe(1)
  })
  it('"+ New squadron" with "+ New place…": the place list, its name and its time zone are three boxes', async () => {
    await app('hunter'); await asSaber(); await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await pick('#sqNewPlace', NEW_PLACE)
    expect(boxes('newsqn')).toBe(1)
    await typeIn('#sqNewPlaceName', 'Far base')
    expect(boxes('newsqn')).toBe(2)
  })
  it('a squadron\'s row (its place): 0, then 1 — one box, it never asks alone; the record it edits named', async () => {
    await app('hunter'); await goAdmin('Squadrons')
    await press($('#sqList [data-unit="u142"] .acc-tap'), '142\'s row')
    expect(formCount('sqnmove')).toEqual({ boxes: 0, record: { coll: 'settings', id: 'unit:u142' } })
    await pick('#sqPlace', NEW_PLACE)
    expect([boxes('sqnmove'), asks('sqnmove')]).toEqual([1, false])
    await typeIn('#sqPlaceName', 'Forward base')
    expect([boxes('sqnmove'), asks('sqnmove')]).toEqual([2, true])
  })
  it('a place\'s row: 0, 1 with its name, 2 with its time zone — then it asks; the record named', async () => {
    await app('hunter'); await asSaber(); await goAdmin('Squadrons')
    await press($('#sqPlaces [data-place] .acc-tap'), 'the place\'s row')
    const id = $('#sqPlaces [data-place]')!.getAttribute('data-place')!
    expect(formCount('placeedit')).toEqual({ boxes: 0, record: { coll: 'settings', id: `place:${id}` } })
    await typeIn('#plName', 'Home base two')
    expect(boxes('placeedit')).toBe(1)
    await pick('#plTz', otherOption('#plTz'))
    expect([boxes('placeedit'), asks('placeedit')]).toEqual([2, true])
  })
  it('the form gone, its count gone (Cancel)', async () => {
    await app('hunter'); await asSaber(); await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '151')
    await press($('#sqNewCancel'), 'Cancel')
    expect(formCount('newsqn')).toBeNull()
  })
})

/* ================= Admin → Users ================= */
describe('G1-1 — Admin → Users: "Add a person", a man\'s row, an archived man\'s row, Give access', () => {
  it('"Add a person": 0 as it opens; a callsign 1; initials 2 — it asks; the callsign wiped again 1 (Q-B)', async () => {
    await app('hunter'); await openAddForm()
    expect([boxes('addperson'), asks('addperson')]).toEqual([0, false])
    await typeIn('#accAddCs', 'Nova')
    expect(boxes('addperson')).toBe(1)
    await typeIn('#accAddIni', 'NV')
    expect([boxes('addperson'), asks('addperson')]).toEqual([2, true])
    await typeIn('#accAddCs', '')
    expect([boxes('addperson'), asks('addperson')]).toEqual([1, false])
  })
  it('"Add a person": a sign-in and a post-in date are a box each', async () => {
    await app('hunter'); await openAddForm()
    await typeIn('#accAddName', 'nova@mail')
    expect(boxes('addperson')).toBe(1)
    pickDate($('#accAddPostIn')!, '2026-07-20'); await settle()
    expect(boxes('addperson')).toBe(2)
  })
  it('a man\'s row: 0 as it opens; his sign-in 1; his role 2 — it asks; the record his', async () => {
    await app('hunter'); await openUserRow()
    const pid = $('[data-editing]')!.closest('[data-person]')!.getAttribute('data-person')!
    expect(formCount('userrow')).toEqual({ boxes: 0, record: { coll: 'people', id: pid } })
    await typeIn('#accEdName, #accGiveName', 'someone.else@mail')
    expect(boxes('userrow')).toBe(1)
    const role = $('#accEdRole') ? '#accEdRole' : '#accGiveRole'
    await pick(role, otherOption(role))
    expect([boxes('userrow'), asks('userrow')]).toEqual([2, true])
  })
  it('an archived man\'s row: 0; a callsign 1; a post-in date 2 — it asks; the callsign typed back as it was counts nothing', async () => {
    await app('hunter'); await openArchRow()
    expect(boxes('archrow')).toBe(0)
    const was = ($('#accArCs') as HTMLInputElement).value
    await typeIn('#accArCs', 'Zed')
    expect(boxes('archrow')).toBe(1)
    pickDate($('#accArPostIn')!, '2026-07-20'); await settle()
    expect([boxes('archrow'), asks('archrow')]).toEqual([2, true])
    await typeIn('#accArCs', was)
    expect(boxes('archrow')).toBe(1)
  })
  it('Give access: 0 as it opens; the role 1; a post-in date 2 — it asks; the record the request', async () => {
    await app('hunter'); await openGiveAccess()
    const c = formCount('giveaccess')
    expect(c?.boxes).toBe(0)
    expect(c?.record?.coll).toBe('settings')
    expect(String(c?.record?.id)).toMatch(/^accessreq:/)
    await pick('#apvRole', otherOption('#apvRole'))
    expect(boxes('giveaccess')).toBe(1)
    if ($('#apvPostIn')) { pickDate($('#apvPostIn')!, '2026-07-20'); await settle() }
    else await press($('#apvModeNew, #apvModeRoster'), 'the other half')
    expect([boxes('giveaccess'), asks('giveaccess')]).toEqual([2, true])
  })
})

/* ================= the settings windows, the Calendar's forms, Quals ================= */
describe('G1-1 — the two settings windows, the Calendar\'s forms, Quals\' new qualification', () => {
  it('SANS calendar settings: one number 1, a second 2 — it asks; typed back 1', async () => {
    await app('hunter'); await OPEN.sansset!.open()
    expect(boxes('sansset')).toBe(1)
    const amber = ($('[data-testid="sset-amber"]') as HTMLInputElement).value
    await typeIn('[data-testid="sset-amber"]', String(+amber + 1))
    expect([boxes('sansset'), asks('sansset')]).toEqual([2, true])
    await typeIn('[data-testid="sset-amber"]', amber)
    expect(boxes('sansset')).toBe(1)
  })
  it('Inputs calendar settings: the members switch 1, and back 0', async () => {
    await app('hunter'); await OPEN.inputsset!.open()
    expect(boxes('inputsset')).toBe(1)
    await press(tid('iset-memberfile'), 'the switch again')
    expect(boxes('inputsset')).toBe(0)
  })
  it('a holiday: its name 1, its short form 2 — it asks', async () => {
    await app('hunter'); await OPEN.holiday!.open()
    expect(boxes('holiday')).toBe(1)
    await typeIn('[data-testid="hol-short"]', 'FD')
    expect([boxes('holiday'), asks('holiday')]).toEqual([2, true])
  })
  it('a holiday sheet read in asks whatever else is typed (Q-B2)', async () => {
    await app('hunter'); await OPEN.holimport!.open()
    expect(formCount('holimport')?.always).toBe(true)
    expect(asks('holimport')).toBe(true)
  })
  it('Every Monday: a class picked 1', async () => {
    await app('hunter'); await OPEN.everywd!.open()
    expect(boxes('everywd')).toBe(1)
  })
  it('Quals\' new qualification: its one box — 1, never asking alone (Q-C)', async () => {
    await app('hunter'); await OPEN.qualsnew!.open()
    expect([boxes('qualsnew'), asks('qualsnew')]).toEqual([1, false])
  })
})

/* ================= the Input window ================= */
describe('G1-1 — the Input window: one change asks (D3413 141 A)', () => {
  it('on the Inputs page: 0 as it opens; its remarks changed 1 — it asks; the record the input', async () => {
    await app('hunter'); await OPEN.inputedit!.open()
    const c = formCount('inputedit')
    expect(c?.boxes).toBe(0)
    expect(c?.record?.coll).toBe('inputs')
    await typeIn('#inpEditRmk', 'Dental check')
    expect([boxes('inputedit'), asks('inputedit')]).toEqual([1, true])
    const was = String(formCount('inputedit') && ($('#inpEditRmk') as HTMLTextAreaElement).value)
    expect(was).toBe('Dental check')
  })
  it('on the Inputs page: the remarks typed back as they were counts nothing (Q-B)', async () => {
    await app('hunter'); await OPEN.inputedit!.open()
    const was = ($('#inpEditRmk') as HTMLTextAreaElement).value
    await typeIn('#inpEditRmk', 'Dental check')
    await typeIn('#inpEditRmk', was)
    expect([boxes('inputedit'), asks('inputedit')]).toEqual([0, false])
  })
  it('over Edit Schedule (the dialog): the same count, under its own row', async () => {
    await app('hunter'); await OPEN.inputdlg!.open()
    expect(boxes('inputdlg')).toBe(0)
    expect(formCount('inputedit')).toBeNull()
    await typeIn('#inpEditRmk', 'Dental check')
    expect([boxes('inputdlg'), asks('inputdlg')]).toEqual([1, true])
  })
  it('the window closed by its Cancel: its count gone', async () => {
    await app('hunter'); await OPEN.inputedit!.open()
    await typeIn('#inpEditRmk', 'Dental check')
    await press(tid('inped-cancel') ?? $('#inpEditCancel'), 'Cancel')
    expect([formCount('inputedit'), formsAtRisk()]).toEqual([null, []])
  })
})

/* ================= the Tracker (chat 316): its forms, each its count across role.js ================= */
describe('G1-1 — the Tracker: "Edit details", the event editor, the flex settings (Q-A: every window he fills in)', () => {
  const trk = () => trackerFormCount() as { boxes: number }[]
  it('"Edit details": 0 as it opens; a name 1; its hours 2 — it asks; the name typed back 1 (Q-B)', async () => {
    await app('hunter'); await goTracker(); await trkDo(() => C.openInfo(ev0()))
    expect(trk()).toEqual([{ boxes: 0 }])
    const was = ($('#ifName') as HTMLInputElement).value
    await typeIn('#ifName', 'A new name')
    expect([trk(), asks('trk')]).toEqual([[{ boxes: 1 }], false])
    await typeIn('#ifHrs', '9.9 Hrs')
    expect([trk(), asks('trk')]).toEqual([[{ boxes: 2 }], true])
    await typeIn('#ifName', was)
    expect(trk()).toEqual([{ boxes: 1 }])
  })
  it('"Edit details" closed by its Cancel: nothing counted', async () => {
    await app('hunter'); await goTracker(); await trkDo(() => C.openInfo(ev0()))
    await typeIn('#ifName', 'A new name'); await typeIn('#ifHrs', '9.9 Hrs')
    await press($('#ifCancel'), 'Cancel')
    expect([trk(), formsAtRisk()]).toEqual([[], []])
  })
  it('the event editor: 0 as it opens; its text 1; its colour 2 — it asks', async () => {
    await app('hunter'); await goTracker(); await trkDo(() => C.openEdit(ev0()))
    expect(trk()).toEqual([{ boxes: 0 }])
    await typeIn('#edText', 'Renamed')
    expect(trk()).toEqual([{ boxes: 1 }])
    await pick('#edType', otherOption('#edType'))
    expect([trk(), asks('trk')]).toEqual([[{ boxes: 2 }], true])
  })
  it('the flex settings (an admin): the switch 1, a From day 2 — it asks; the switch back 1', async () => {
    await app('hunter'); await goTracker(); await trkDo(() => C.openFlexWin())
    expect(trk()).toEqual([{ boxes: 0 }])
    await press(tid('trk-flex-on'), 'Track flex')
    expect(trk()).toEqual([{ boxes: 1 }])
    const from = ($('[data-testid="trk-flex-from-1"]') as HTMLInputElement).value
    await typeIn('[data-testid="trk-flex-from-1"]', String(+from + 1))
    expect([trk(), asks('trk')]).toEqual([[{ boxes: 2 }], true])
    await press(tid('trk-flex-on'), 'Track flex again')
    expect(trk()).toEqual([{ boxes: 1 }])
  })
  it('a Tracker window that is no form (Show All) counts nothing', async () => {
    await app('hunter'); await goTracker(); await press($('#showAllTab'), 'Show All')
    expect([trk(), formsAtRisk()]).toEqual([[], []])
  })
})
