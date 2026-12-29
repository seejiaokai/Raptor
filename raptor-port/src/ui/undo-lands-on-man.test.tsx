// @vitest-environment jsdom
/* AN UNDO OR REDO OF A CHANGE MADE ON ADMIN → USERS LANDS AT THE MAN IT CHANGED (his D672: the screen moves to the change when it is out of
   view; the walk of 28 Dec 26, lead 21: pressed on the Scheduler Board, it opened Users at its top, the changed man out of sight). From another
   page his row is brought on screen, wearing the ring a bell line's landing draws. Pressed on Admin nothing closes and nothing is let go of: the
   page only scrolls, and only where he is on the list as drawn and not wholly on screen (D672's reading 6). jsdom draws no layout, so the scrolling test hands the
   rows their boxes; the real scroll is held in e2e/users-fit.spec.ts. */
import { act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, ACCT, PID, signInAs } from '../test-support/msq-world'
import { $, app, doing, goAdmin, guardTeardown, press, settle, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { ACCESS_REQS, accountById, accountOfPid, addAccount, approveRequest, declineRequest, requestAccess, saveAccess, updateAccount } from '../state/accounts'
import { ADMINOPEN, CURPAGE, setBoardDay, setPage } from '../state/view'
import { defineInvariant } from '../command'
import { clearToast, toast, toastShowing } from './toast'
import { pickDate } from './datecal-testkit'
import { bringManOnScreen } from './onscreen'
import { archivePerson } from '../leavewar/sync'
import { updatePersonField, type QualsOp } from '../state/quals-write'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()
/* a save refused as it is written: past every question asked before it, so after the page has moved */
const veto = { on: false }
defineInvariant({ id: 'test-undo-lands-veto', cls: 'hard', check: () => (veto.on && CURPAGE === 'admin' ? 'refused by the test' : null) })
const real = HOOKS.toast
let scrolled: { pid: string; block: unknown }[] = [], brought: Element[] = []
const scroll0 = Element.prototype.scrollIntoView
beforeEach(() => {
  HOOKS.toast = (() => {}) as any
  scrolled = []
  Element.prototype.scrollIntoView = function (this: Element, o?: any) { const { person, req } = (this as HTMLElement).dataset, pid = person ?? req; if (pid) { scrolled.push({ pid, block: o?.block }); brought.push(this) } }
})
afterEach(async () => { vi.restoreAllMocks(); Element.prototype.scrollIntoView = scroll0; clearToast(); HOOKS.toast = real; await guardTeardown() })

const RANGER = PID.ranger, HUNTER = PID.hunter, KESTREL = PID.kestrel
const U149 = 'u149'
const row = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"]`)
const ringed = () => [...document.querySelectorAll<HTMLElement>('#page-admin .acc-row.acc-ring')].map(r => r.dataset.person)
const openRow = () => $('#page-admin .acc-row.od-row-on')?.dataset.person ?? null
/* the pair in the top bar, or the board's own */
const pair = async (which: 'Undo' | 'Redo', where = '.topbar') => {
  await press([...document.querySelectorAll<HTMLButtonElement>(`${where} button`)].find(b => (b.getAttribute('aria-label') || b.title || '').startsWith(which)) ?? null, which)
  await act(async () => { await new Promise(r => setTimeout(r, 5)) }); await settle()
}
const ok = (r: unknown) => expect(r, 'SET-UP').toBeNull()
const elsewhere = async (page = 'editsched') => { await doing(() => setPage(page)); expect(CURPAGE).toBe(page) }

/* the rows' boxes, in place of a layout: a window 800 high, every row 40 high, the man `pid` at `top` */
const boxes = (pid: string, top: number, h = 40, second = top) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const { person, req } = (this as HTMLElement).dataset, his = (person ?? req) === pid, isRow = this.matches('.acc-row')
    const t = !isRow ? 0 : !his ? 300 : req || this === row(pid) ? top : second, hh = isRow ? h : 0
    return { top: t, bottom: t + hh, height: hh, width: 100, left: 0, right: 100, x: 0, y: t, toJSON: () => ({}) } as DOMRect
  })
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
}
const STEPS: [string, () => string | null, string][] = [
  ['his role', () => saveAccess(ACCT.ranger, { role: 'admin' }), RANGER],
  ['his sign-in name', () => updateAccount(ACCT.ranger, { name: 'ranger.two@mail' }), RANGER],
  ['his account suspended', () => updateAccount(ACCT.ranger, { on: false }), RANGER],
  ['his View of 149', () => saveAccess(ACCT.ranger, { grants: { [U149]: 'view' } } as any), RANGER],
  ['a master admin made', () => saveAccess(ACCT.hunter, { role: 'admin', master: true }), HUNTER],
]
describe.each(STEPS)('%s, pressed on another page', (_n, change, pid) => {
  it('Undo, and Redo after it, open Users at his row, ringed', async () => {
    await app('saber')
    await doing(() => ok(change()))
    await elsewhere()
    boxes(pid, 900)
    await pair('Undo')
    expect([CURPAGE, ringed()]).toEqual(['admin', [pid]])
    expect(scrolled.at(-1)).toEqual({ pid, block: 'center' })
    await elsewhere('quals')
    scrolled = []
    await pair('Redo')
    expect([CURPAGE, ringed(), scrolled.at(-1)?.pid]).toEqual(['admin', [pid], pid])
  })
})
describe('from another page', () => {
  it('pressed on the Scheduler Board, as the walk met it', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await doing(() => { setPage('editsched'); setBoardDay(0) })
    await pair('Undo', '#schedBoard, .sb-top')
    expect([CURPAGE, ringed()]).toEqual(['admin', [RANGER]])
  })
  it('a sign-in given: its Undo lands at the man, who has none again', async () => {
    await app('saber'); await goAdmin()
    const pid = Object.keys(PEOPLE).find(id => !accountOfPid(id) && !!row(id))!
    await doing(() => ok(addAccount('new.man@mail', pid, 'main')))
    await elsewhere()
    await pair('Undo')
    expect([accountOfPid(pid) ?? null, ringed()]).toEqual([null, [pid]])
  })
  it('another squadron’s man (his View of 142 taken back): his squadron’s heading opens, his row ringed', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.kestrel, { grants: { u142: 'view' } } as any)))
    await elsewhere()
    await pair('Undo')
    expect(ringed()).toEqual([KESTREL])
    expect($('[data-fold="u149"]')?.getAttribute('aria-expanded')).toBe('true')
  })
  it('a request declined, then back: it names nobody of the list, so Users opens at its top, where the request stands', async () => {
    signInAs('newface@mail'); ok(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' } as any, 'u142'))
    await app('saber')
    const id = ACCESS_REQS[0]!.id
    await doing(() => ok(declineRequest(id)))
    await elsewhere()
    boxes(ACCESS_REQS[0]?.id ?? id, 900)
    await pair('Undo')
    expect([CURPAGE, ACCESS_REQS.length, ringed(), scrolled]).toEqual(['admin', 1, [], []])
    expect($('#accWaitHead')).not.toBeNull()
  })
  it('a step refused as it is written points at nobody', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await elsewhere()
    boxes(RANGER, 900)
    veto.on = true
    try { await pair('Undo') } finally { veto.on = false }
    expect([CURPAGE, accountById(ACCT.ranger)!.role], 'premise: the page had moved, and nothing was undone').toEqual(['admin', 'admin'])
    expect([ringed(), scrolled, ADMINOPEN?.person ?? null]).toEqual([[], [], null])
  })
  it('a request given access to a man on the roster: its Undo lands at him', async () => {
    signInAs('newface@mail'); ok(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' } as any, 'u142'))
    await app('saber'); await goAdmin()
    const pid = Object.keys(PEOPLE).find(id => !accountOfPid(id) && !!row(id))!
    await doing(() => ok(approveRequest(ACCESS_REQS[0]!.id, pid, 'main')))
    await elsewhere()
    await pair('Undo')
    expect([ACCESS_REQS.length, ringed()]).toEqual([1, [pid]])
  })
})

describe('pressed on Users itself', () => {
  /* Hunter's row stands open with something typed, a search and a Filter tick on; the step is Ranger's */
  const world = async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await goAdmin()
    await press($(`#page-admin .acc-row[data-person="${HUNTER}"] .acc-tap`), 'Hunter’s row')
    await typeIn('#accEdName', 'typed@mail')
  }
  it('another man’s open row, what is typed in it, the search and the ticks all stay, and no ring is drawn', async () => {
    await world()
    await press($('#accFilter'), 'Filter'); await press($('#accFilterPanel [data-ftick="seat:Pilots"]'), 'Pilots')
    await typeIn('#accFind', 'n')
    const before = [openRow(), ($('#accEdName') as HTMLInputElement)?.value, $('#accFilter')?.textContent]
    await pair('Undo')
    expect(accountById(ACCT.ranger)!.role).toBe('main')
    expect([openRow(), ($('#accEdName') as HTMLInputElement)?.value, $('#accFilter')?.textContent]).toEqual(before)
    expect([($('#accFind') as HTMLInputElement).value, ringed()]).toEqual(['n', []])
  })
  it.each([['above the screen', -200, 40, true], ['below its foot', 900, 40, true], ['in view', 300, 40, false],
    ['half hidden under the top', -10, 40, true], ['half hidden at the foot', 780, 40, true], ['taller than the room, filling it', -50, 900, false],
    ['taller than the room, its head low', 100, 900, true], ['taller than the room, its foot high', -300, 900, true]] as const)(
    'the changed man %s', async (_w, top, h, moves) => {
      await world()
      scrolled = []
      boxes(RANGER, top, h)
      await pair('Undo')
      expect(scrolled).toEqual(moves ? [{ pid: RANGER, block: 'nearest' }] : [])
      expect([openRow(), ringed()]).toEqual([HUNTER, []])
    })
  it('behind the page’s pinned rows is out of view too', async () => {
    await world()
    scrolled = []
    boxes(RANGER, 20)
    document.documentElement.style.setProperty('--pin-band', '64px')
    const set = vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty').mockImplementation(() => {})
    await pair('Undo')
    set.mockRestore()
    document.documentElement.style.removeProperty('--pin-band')
    expect(scrolled).toEqual([{ pid: RANGER, block: 'nearest' }])
  })
  it.each([['one wholly on screen is enough', 900, 300, null], ['neither: the nearer one is brought', 3000, 900, 1]] as const)(
    'standing in two places, %s', async (_w, first, second, which) => {
      await app('saber')
      await doing(() => ok(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } } as any)))
      await goAdmin()
      await press($('[data-fold="u149"]'), '149')
      const all = [...document.querySelectorAll(`#page-admin .acc-row[data-person="${KESTREL}"]`)]
      expect(all.length, 'premise: two places').toBe(2)
      brought = []
      boxes(KESTREL, first, 40, second)
      await doing(() => bringManOnScreen([KESTREL]))
      expect(brought).toEqual(which == null ? [] : [all[which]])
    })
  it('only Users’ own rows are asked, and only those drawn: one of no height, and one elsewhere on the screen, are nobody', async () => {
    await app('saber'); await goAdmin()
    boxes(RANGER, 900)
    const away = document.createElement('div'); away.className = 'acc-row'; away.dataset.person = RANGER
    document.body.append(away)
    away.getBoundingClientRect = () => new DOMRect(0, 300, 100, 40)
    try {
      scrolled = []; brought = []
      await doing(() => bringManOnScreen([RANGER]))
      expect(brought, 'his row on Users').toEqual([row(RANGER)])
      row(RANGER)!.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0)
      brought = []
      await doing(() => bringManOnScreen([RANGER]))
      expect(brought, 'not drawn').toEqual([])
    } finally { away.remove() }
  })
  it('a man the search hides moves nothing, and the search stays', async () => {
    await world()
    await typeIn('#accFind', 'hunter')
    scrolled = []
    boxes(RANGER, 900)
    await pair('Undo')
    expect([scrolled, ($('#accFind') as HTMLInputElement).value, openRow()]).toEqual([[], 'hunter', HUNTER])
  })
})
/* A REQUEST PUT BACK (29 Dec 26): "Refuse", the list scrolled down, then Undo: it came back out of sight and nothing moved */
describe('a refused request put back, Undo pressed on Users itself', () => {
  it.each([['out of sight above', -900, true], ['half hidden', -10, true], ['wholly on screen', 300, false]] as const)('%s', async (_w, top, moves) => {
    signInAs('newface@mail'); ok(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' } as any, 'u142'))
    await app('saber'); await goAdmin()
    const id = ACCESS_REQS[0]!.id
    await press($(`[data-decline="${id}"]`), 'Refuse')
    expect(ACCESS_REQS.length, 'premise').toBe(0)
    scrolled = []
    boxes(id, top)
    await pair('Undo')
    expect([ACCESS_REQS.map(r => r.id), scrolled, ringed()]).toEqual([[id], moves ? [{ pid: id, block: 'nearest' }] : [], []])
    scrolled = []
    await pair('Redo')
    expect([ACCESS_REQS.length, scrolled, CURPAGE]).toEqual([0, [], 'admin'])
  })
})
/* AN ARCHIVED MAN HAS NO ROW ON QUALS (29 Dec 26): the Undo of his "Save name" went there, and pointed at nobody */
describe('an archived man’s name', () => {
  const cs = () => (PEOPLE as any)[RANGER].cs
  const renamed = async () => {
    await app('saber')
    await doing(() => { expect(archivePerson(RANGER).bad).toBeNull() })
    await goAdmin(); await press($('#accArchToggle'), 'Archived'); await press($(`#page-admin .acc-row[data-person="${RANGER}"] .acc-tap`), 'his row')
    const was = cs()
    await typeIn('#accArCs', 'Rangerold'); await press($('#accArSave'), 'Save name')
    expect(cs(), 'premise').toBe('Rangerold')
    return was
  }
  it('from another page its Undo and Redo open Users at his row in the Archived list, ringed', async () => {
    const was = await renamed()
    for (const [which, name, from] of [['Undo', was, 'editsched'], ['Redo', 'Rangerold', 'quals']] as const) {
      await elsewhere(from)
      boxes(RANGER, 900)
      await pair(which)
      expect([CURPAGE, cs(), ringed(), $('#accArchToggle')?.getAttribute('aria-expanded')], which).toEqual(['admin', name, [RANGER], 'true'])
    }
  })
  it('pressed on Users itself it stays there, and only scrolls where he is not wholly on screen', async () => {
    await renamed()
    await press($(`#page-admin .acc-row[data-person="${HUNTER}"] .acc-tap`), 'Hunter’s row')
    for (const [which, top, want] of [['Undo', 900, 1], ['Redo', 300, 0]] as const) {
      scrolled = []
      boxes(RANGER, top)
      await pair(which)
      expect([CURPAGE, openRow(), ringed(), scrolled.length], which).toEqual(['admin', HUNTER, [], want])
    }
  })
  it.each([['name', { callsign: 'Rangertwo' }], ['CAT', { cat: 'D' }], ['qual', { tick: 'nvg' }]] as [string, QualsOp][])(
    'a man who is not archived: his %s lands on Quals as ever', async (_w, op) => {
      await app('saber')
      await doing(() => ok(updatePersonField(RANGER, op)))
      await elsewhere()
      await pair('Undo')
      expect(CURPAGE).toBe('quals')
    })
})
describe('pressed on another part of Admin', () => {
  it('opens Users with a row held open there still open, and no ring', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await goAdmin()
    await press($(`#page-admin .acc-row[data-person="${HUNTER}"] .acc-tap`), 'Hunter’s row')
    await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Data')) ?? null, 'Data')
    await pair('Undo')
    expect([$('#admUsers')?.classList.contains('on'), openRow(), ringed()]).toEqual([true, HUNTER, []])
  })
  it('and the page goes to him only once Users is drawn: until then his row has no place', async () => {
    await app('saber')
    await doing(() => ok(saveAccess(ACCT.ranger, { role: 'admin' })))
    await goAdmin(); await goAdmin('Data')
    scrolled = []
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this === row(RANGER) && $('#admUsers')?.classList.contains('on') ? new DOMRect(0, 900, 100, 40) : new DOMRect(0, 0, 0, 0)
    })
    await pair('Undo')
    expect(scrolled).toEqual([{ pid: RANGER, block: 'nearest' }])
  })
})
/* HIS OWN OPEN ROW, CLOSED BY THAT UNDO OR REDO (the two reads of 29 Dec 26; his D4636): a box that holds what the step brings back is not lost */
describe('an archived man’s name undone or redone on Users, his row open: what is said to be lost', () => {
  const cs = () => (PEOPLE as any)[RANGER].cs as string
  const hisRow = () => press($(`#page-admin .acc-row[data-person="${RANGER}"] .acc-tap`), 'his row'), open = () => !!$('#accArCs')
  const said = () => toastShowing()?.msg ?? ''
  const renamed = async () => {
    HOOKS.toast = toast as any
    await app('saber')
    await doing(() => { expect(archivePerson(RANGER).bad).toBeNull() })
    await goAdmin(); await press($('#accArchToggle'), 'Archived'); await hisRow()
    const old = cs()
    await typeIn('#accArCs', 'Rangerold'); await press($('#accArSave'), 'Save name')
    expect([cs(), open()], 'premise: saved, the row open').toEqual(['Rangerold', true])
    return old
  }
  it('the old name typed back, then Undo: nothing is lost', async () => {
    const old = await renamed()
    await typeIn('#accArCs', old + ' '); await pair('Undo')
    expect([cs(), open()]).toEqual([old, false])
    expect(said()).toMatch(/^Undid: /); expect(said()).not.toMatch(/lost/)
  })
  it('undone, and the new name typed again, then Redo: nothing is lost', async () => {
    await renamed(); await pair('Undo')
    await hisRow(); await typeIn('#accArCs', 'Rangerold'); await pair('Redo')
    expect([cs(), open()]).toEqual(['Rangerold', false])
    expect(said()).toMatch(/^Redid: /); expect(said()).not.toMatch(/lost/)
  })
  it('nothing typed since: only what the Undo did', async () => {
    await renamed(); await pair('Undo')
    expect(said()).toMatch(/^Undid: /); expect(said()).not.toMatch(/lost/)
  })
  it.each([['a third name typed', () => typeIn('#accArCs', 'Somebody')],
    ['a post-in date picked', async () => { pickDate($('#accArPostIn')!, '2026-07-20'); await settle() }]] as const)('%s is lost, and it is said', async (_w, type) => {
    await renamed(); await type(); await pair('Undo')
    expect(open()).toBe(false)
    expect(said()).toMatch(/^Undid: .* was lost\.$/)
  })
  /* (his callsign taken meanwhile, so the box opens on the next free one, "Ranger 2": that is the box's offer, never what the Undo brings back.
     Astra's second read, 29 Dec 26) */
  it.each([['the name the Undo brings back', '', false], ['the box’s own offer', ' 2', true]] as const)('his old callsign on another man since, %s typed', async (_w, tail, lost) => {
    HOOKS.toast = toast as any
    await app('saber')
    const old = cs()
    await doing(() => { expect(archivePerson(RANGER).bad).toBeNull() })
    await goAdmin(); await press($('#accAddOpen'), '+ Add a person')
    await typeIn('#accAddCs', old); await typeIn('#accAddIni', 'NV'); await typeIn('#accAddSeat', 'FCP'); await typeIn('#accAddCat', 'C')
    await press($('#accAdd'), 'Add person'); await press($('#accAddCancel'), 'Cancel')
    await press($('#accArchToggle'), 'Archived'); await hisRow()
    expect(($('#accArCs') as HTMLInputElement).value, 'premise: the offer').toBe(old + ' 2')
    await typeIn('#accArCs', 'Retired'); await press($('#accArSave'), 'Save name'); expect(cs(), 'premise: saved').toBe('Retired')
    await typeIn('#accArCs', old + tail); await pair('Undo')
    expect([cs(), open()]).toEqual([old, false])
    expect(said()).toMatch(/^Undid: /); expect(/ was lost\.$/.test(said()), said()).toBe(lost)
  })
  it('two boxes changed: he is asked first, and nothing is undone yet', async () => {
    await renamed()
    await typeIn('#accArCs', 'Somebody'); pickDate($('#accArPostIn')!, '2026-07-20'); await settle()
    await pair('Undo')
    expect([!!$('[data-testid="discard-stay"]'), cs(), open()]).toEqual([true, 'Rangerold', true])
  })
})
