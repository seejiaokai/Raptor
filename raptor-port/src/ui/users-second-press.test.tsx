// @vitest-environment jsdom
/* A QUICK SECOND PRESS ON ADMIN → USERS PRESSES NOTHING ON WHAT ARRIVES (the walk of 28 Dec 26, lead 5; his design lesson 51; ui/AskCard.tsx
   eatAnswerTwin): Save, Suspend or Cancel closes the opened row, the list moves up, and the second half of the same double press fell on the row
   now under the finger, which opened. Every press that closes an opened row is one press now. jsdom draws no layout, so nothing moves here: the
   second press is sent to another man's row at the same place. The list really moving is held in e2e/users-fit.spec.ts. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, ACCT, PID, signInAs } from '../test-support/msq-world'
import { $, app, doing, goAdmin, guardTeardown, press, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { ACCESS_REQS, accountById, accountOfPid, requestAccess, saveAccess, updateAccount } from '../state/accounts'
import { archivePerson, postOut } from '../leavewar/sync'
import { pageUnit } from '../state/perms'
import { clearToast, toast, toastShowing } from './toast'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
/* one refusal of Refuse's own door, asked for by the test that needs it (a save that did not land) */
const fails = vi.hoisted(() => ({ next: null as string | null }))
vi.mock('../state/accounts', async importOriginal => {
  const real = await importOriginal<Record<string, unknown>>(), live: Record<string, unknown> = {}
  const decline = (id: string) => { const why = fails.next; fails.next = null; return why ?? (real.declineRequest as (id: string) => string | null)(id) }
  for (const k of Object.keys(real)) Object.defineProperty(live, k, { enumerable: true, get: () => (k === 'declineRequest' ? decline : real[k]) })
  return live
})
useMsqWorld()
const real = HOOKS.toast
beforeEach(() => { HOOKS.toast = toast as any })
afterEach(async () => { vi.useRealTimers(); clearToast(); HOOKS.toast = real; await guardTeardown(); document.getElementById('toastEl')?.remove() })

const ptr = (type: string, x: number, y: number) =>
  new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 })
/* (from the first press on the clock is the test's own, the browser's frames with it, for the guard counts from one, and the
   time written on each press: left on the real clock, a slow press was read as a quick one. A busy PC may take over half a second to draw. The
   world's day is kept. `ticking`, never vi.isFakeTimers: the world has the date made up already as the file's first test starts, and that test
   ran on the real clock) */
const stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp')!
let ticking = false
afterEach(() => { ticking = false; Object.defineProperty(Event.prototype, 'timeStamp', stamp) })
const clock = () => {
  if (ticking) return
  ticking = true
  Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get: () => performance.now() })
  vi.useFakeTimers({ now: Date.now(), toFake: ['Date', 'performance', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
}
async function tapAt(el: Element | null, x = 100, y = 100) {
  clock()
  expect(el, 'the control is drawn').not.toBeNull()
  await act(async () => {
    el!.dispatchEvent(ptr('pointerdown', x, y)); el!.dispatchEvent(ptr('pointerup', x, y))
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }))
  })
  await act(async () => { vi.advanceTimersByTime(60) })
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
const name = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"] .acc-tap`)
const openRow = () => $('#page-admin .acc-row.od-row-on')?.dataset.person ?? null
/* the man whose row is opened, and the one who stands under the finger once it has closed */
const RANGER = PID.ranger, HUNTER = PID.hunter
const NO_SIGN_IN = () => Object.keys(PEOPLE).find(id => !accountOfPid(id) && !!name(id))!
const opened = async (pid = RANGER) => { await app('saber'); await goAdmin(); await press(name(pid), 'his row'); expect(openRow(), 'premise: open').toBe(pid) }
const archivedOpen = async () => {
  await app('saber')
  await doing(() => { expect(archivePerson(RANGER).bad).toBeNull() })
  await goAdmin(); await press($('#accArchToggle'), 'Archived'); await press(name(RANGER), 'his row')
}
/* 149's Kestrel, found on 142's page under his squadron's heading: the short row */
const shortOpen = async () => { await app('saber'); await goAdmin(); await typeIn('#accFind', 'kestrel'); await press(name(PID.kestrel), 'his short row'); expect($('.acc-edit[data-short]'), 'premise').not.toBeNull() }

const CLOSES: [string, () => Promise<void>, string, (() => boolean)?][] = [
  ['Save, his role changed', async () => { await opened(); await typeIn('#accEdRole', 'admin') }, '#accEdSave', () => accountById(ACCT.ranger)!.role === 'admin'],
  ['Save, nothing changed', opened, '#accEdSave'],
  ['Suspend', opened, '#accEdOnOff', () => accountById(ACCT.ranger)!.on === false],
  ['Enable', async () => { await app('saber'); await doing(() => { expect(updateAccount(ACCT.ranger, { on: false })).toBeNull() }); await goAdmin(); await press(name(RANGER)) }, '#accEdOnOff', () => accountById(ACCT.ranger)!.on !== false],
  ['Give sign-in', async () => { await app('saber'); await goAdmin(); await press(name(NO_SIGN_IN())); await typeIn('#accGiveName', 'new.man@mail') }, '#accGive'],
  ['Archive', opened, '#accEdArchive', () => !!(PEOPLE as any)[RANGER].archived],
  ['Delete’s second press', async () => { await opened(); await press($('#accEdDel')) }, '#accEdDel', () => !!(PEOPLE as any)[RANGER].deleted],
  ['Cancel', opened, '#accEdCancel'],
  ['the archived row’s Restore', archivedOpen, '#accArRestore', () => !(PEOPLE as any)[RANGER].archived],
  ['the archived row’s Delete', async () => { await archivedOpen(); await press($('#accArDel')) }, '#accArDel', () => !!(PEOPLE as any)[RANGER].deleted],
  ['the archived row’s Cancel', archivedOpen, '#accArCancel'],
  ['another squadron’s man’s Save', async () => { await shortOpen(); await press($('.acc-edit [data-line="plan"], .acc-edit [data-line="view"], .acc-edit [data-line="none"]')); await typeIn('#accFind', '') }, '#accEdSave'],
  ['another squadron’s man’s Cancel', async () => { await shortOpen(); await typeIn('#accFind', '') }, '#accEdCancel'],
  ['his own name', opened, `#page-admin .acc-row[data-person="${RANGER}"] .acc-tap`],
]
describe.each(CLOSES)('%s, pressed twice quickly', (_n, open, control, did) => {
  it('closes his row once and opens nobody else’s; the next press, half a second on, is an ordinary one', async () => {
    await open()
    expect(openRow(), 'premise: a row is open').not.toBeNull()
    await tapAt($(control))
    expect([openRow(), did ? did() : true], 'the first press did it').toEqual([null, true])
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow(), 'the second press of the two').toBeNull()
    await later(600)
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow(), 'a press after it').toBe(HUNTER)
  })
})
describe('what stays as it was', () => {
  it('a press elsewhere at once opens the row pressed', async () => {
    await opened()
    await tapAt($('#accEdCancel')); await tapAt(name(HUNTER), 100, 160)
    expect(openRow()).toBe(HUNTER)
  })
  it('a slow second press at the same place opens the row there', async () => {
    await opened()
    await tapAt($('#accEdSave')); await later(500); await tapAt(name(HUNTER))
    expect(openRow()).toBe(HUNTER)
  })
  it('Save by a key: the next press goes through', async () => {
    await opened()
    clock()
    await act(async () => { fireEvent.keyDown($('#accEdSave')!, { key: 'Enter' }); fireEvent.click($('#accEdSave')!, { detail: 0 }) })
    expect(openRow()).toBeNull()
    await tapAt(name(HUNTER))
    expect(openRow()).toBe(HUNTER)
  })
  it('a refused Save leaves the row open, and a quick second press presses Save again', async () => {
    await opened()
    await typeIn('#accEdName', accountById(ACCT.hunter)!.name)
    await tapAt($('#accEdSave'))
    const said = toastShowing()?.msg
    expect([openRow(), !!said], 'premise: refused').toEqual([RANGER, true])
    clearToast()
    await tapAt($('#accEdSave'), 102, 101)
    expect([openRow(), toastShowing()?.msg]).toEqual([RANGER, said])
  })
  it('his own name pressed twice quickly folds his row and opens it again, as it stood under the finger all along', async () => {
    await opened()
    await tapAt(name(RANGER)); expect(openRow()).toBeNull()
    await tapAt(name(RANGER), 102, 101)
    expect(openRow()).toBe(RANGER)
  })
})
describe('another man’s name pressed while a row stands open over it', () => {
  it('twice quickly: his row opens, and the second press does nothing on what moved under the finger', async () => {
    await opened()
    await tapAt(name(HUNTER)); expect(openRow()).toBe(HUNTER)
    await tapAt($('#accEdArchive'), 102, 101)
    expect([openRow(), !!(PEOPLE as any)[HUNTER].archived]).toEqual([HUNTER, false])
    await later(600)
    await tapAt($('#accEdCancel'), 102, 101)
    expect(openRow()).toBeNull()
  })
  it('with no other row open a quick second press on what it opened is as before', async () => {
    await app('saber'); await goAdmin()
    await tapAt(name(HUNTER)); await tapAt($('#accEdCancel'), 102, 101)
    expect(openRow()).toBeNull()
  })
})

/* THE SAME FAULT ELSEWHERE ON THE PAGE (chat 644's own look, 29 Dec 26): a press takes its button away, and something else that can be pressed
   stands where it was */
const req = (i: number) => ACCESS_REQS[i]!.id
const waiting = async (n: number) => {
  for (const who of ['newface', 'otherface', 'thirdface'].slice(0, n)) {
    signInAs(`${who}@mail`)
    expect(requestAccess({ cs: who, ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142'), 'SET-UP').toBeNull()
  }
  await app('saber'); await goAdmin()
  expect([ACCESS_REQS.length, pageUnit('own')], 'premise').toEqual([n, 'u142'])
}
const names = () => ACCESS_REQS.map(r => r.name)
const refuse = (id: string) => $(`[data-decline="${id}"]`), give = (id: string) => $(`[data-approve="${id}"]`)
const giving = () => $('.acc-edit[data-approving]')?.dataset.approving ?? null
describe('"Waiting for access"', () => {
  it('Refuse pressed twice quickly refuses one person; half a second on, the next Refuse is heard', async () => {
    await waiting(2)
    const second = req(1), name2 = names()[1]
    await tapAt(refuse(req(0))); expect(names()).toEqual([name2])
    await tapAt(refuse(second), 102, 101)
    expect(names(), 'the second press of the two').toEqual([name2])
    await later(600); await tapAt(refuse(second), 102, 101)
    expect(names()).toEqual([])
  })
  it('the last request refused: the second press opens nobody’s row', async () => {
    await waiting(1)
    await tapAt(refuse(req(0))); expect(names()).toEqual([])
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow()).toBeNull()
  })
  it('a refusal that did not save keeps its button, and the second press is Refuse’s again', async () => {
    await waiting(1)
    const id = req(0)
    fails.next = 'This change could not be saved.'
    await tapAt(refuse(id))
    expect([names().length, toastShowing()?.msg], 'premise: refused').toEqual([1, 'This change could not be saved.'])
    await tapAt(refuse(id), 102, 101)
    expect(names()).toEqual([])
  })
  it('Give access, its form’s own “Give access” and its Cancel: the second press does nothing on what came', async () => {
    await waiting(2)
    const second = req(1)
    await tapAt(give(req(0))); expect(giving(), 'the form is up').toBe(req(0))
    const mode = $('#apvModeRoster')!.getAttribute('aria-pressed')
    await tapAt($(mode === 'true' ? '#apvModeNew' : '#apvModeRoster'), 102, 101)
    expect($('#apvModeRoster')!.getAttribute('aria-pressed'), 'Give access, twice').toBe(mode)
    await later(600)
    await tapAt($('#apvCancel')); expect(giving()).toBeNull()
    await tapAt(refuse(second), 102, 101)
    expect(names().length, 'Cancel, twice').toBe(2)
    await later(600)
    await press(give(req(0)), 'Give access'); await press($('#apvModeNew'), 'New person')
    await tapAt($('#apvGo')); expect([giving(), names().length], 'given').toEqual([null, 1])
    await tapAt(refuse(second), 102, 101)
    expect(names().length, 'Give access given, twice').toBe(1)
  })
  it('a form that is refused stays, and its second press is its own again', async () => {
    await waiting(1)
    await press(give(req(0)), 'Give access'); await press($('#apvModeNew'), 'New person'); await typeIn('#apvCs', '')
    await tapAt($('#apvGo')); const said = toastShowing()?.msg
    expect([giving(), !!said], 'premise: refused').toEqual([req(0), true])
    clearToast(); await tapAt($('#apvGo'), 102, 101)
    expect(toastShowing()?.msg).toBe(said)
  })
})
describe('"Save name" on an archived man', () => {
  const renaming = async (to: string) => { await archivedOpen(); await typeIn('#accArCs', to) }
  const armed = () => !!$('#accArDel.del-armed')
  it('pressed twice quickly saves the name once and does not arm Delete, which takes its place', async () => {
    await renaming('Rangerold')
    await tapAt($('#accArSave')); expect([(PEOPLE as any)[RANGER].cs, !!$('#accArSave')], 'saved, its button gone').toEqual(['Rangerold', false])
    await tapAt($('#accArDel'), 102, 101)
    expect(armed(), 'the second press').toBe(false)
    await later(600); await tapAt($('#accArDel'), 102, 101)
    expect(armed(), 'a press after it').toBe(true)
  })
  it('refused, it keeps its button and its second press is its own again', async () => {
    await renaming('Hunter')
    await tapAt($('#accArSave')); expect([!!$('#accArErr'), !!$('#accArSave')], 'premise: refused').toEqual([true, true])
    await typeIn('#accArCs', 'Rangerold')
    await tapAt($('#accArSave'), 102, 101)
    expect((PEOPLE as any)[RANGER].cs).toBe('Rangerold')
  })
})
describe('"Add a person"', () => {
  const form = async () => { await app('saber'); await goAdmin(); await press($('#accAddOpen'), '+ Add a person') }
  it('Cancel twice quickly folds the form and opens nobody’s row', async () => {
    await form()
    await tapAt($('#accAddCancel')); expect($('#accAddBlock')).toBeNull()
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow()).toBeNull()
  })
  it('Add person twice quickly adds one, and what its shorter form leaves under the finger is not pressed', async () => {
    await form()
    await typeIn('#accAddCs', 'Nova'); await typeIn('#accAddIni', 'NV'); await typeIn('#accAddSeat', 'FCP'); await typeIn('#accAddCat', 'C'); await typeIn('#accAddName', 'nova@mail')
    await tapAt($('#accAdd'))
    expect([toastShowing()?.msg.includes('Nova added'), ($('#accAddCs') as HTMLInputElement).value], 'added').toEqual([true, ''])
    await tapAt($('#accAddCancel'), 102, 101)
    expect($('#accAddBlock'), 'Cancel under the finger').not.toBeNull()
  })
  it('its opener twice quickly opens it, the second press on nothing that came', async () => {
    await app('saber'); await goAdmin()
    await tapAt($('#accAddOpen')); expect($('#accAddBlock')).not.toBeNull()
    await tapAt($('#accAddCancel'), 102, 101)
    expect($('#accAddBlock')).not.toBeNull()
  })
})
it('“Clear” by the Filter’s count twice quickly: the ticks go, and the row that comes under it is not opened', async () => {
  await app('saber'); await goAdmin()
  await press($('#accFilter'), 'Filter'); await press($('#accFilterPanel [data-ftick="seat:Pilots"]'), 'Pilots')
  /* (the panel shut first: open, a press beside it only shuts it, his D4812) */
  await press($('#accFilter'), 'Filter'); expect($('#accFilterPanel'), 'premise').toBeNull()
  await tapAt($('#accShowingClear')); expect($('#accShowing')).toBeNull()
  await tapAt(name(HUNTER), 102, 101)
  expect(openRow()).toBeNull()
})
describe('a heading folded with the page at its foot, where the list comes down under the finger', () => {
  const folds: [string, string, () => Promise<unknown>][] = [
    ['a squadron', '[data-fold="u149"]', async () => { await app('saber'); await goAdmin() }],
    ['Archived', '#accArchToggle', async () => { await archivedOpen(); await press($('#accArCancel'), 'Cancel') }],
  ]
  for (const [word, sel, setUp] of folds) it(`${word}: the second press opens nobody’s row; on the heading itself it unfolds, as ever`, async () => {
    await setUp()
    const isOpen = () => $(sel)!.getAttribute('aria-expanded') === 'true'
    if (!isOpen()) await press($(sel), word)
    expect(isOpen(), 'premise').toBe(true)
    await tapAt($(sel)); expect(isOpen()).toBe(false)
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow()).toBeNull()
    await later(600); await press($(sel), word); await later(600)
    await tapAt($(sel)); await tapAt($(sel), 102, 101)
    expect(isOpen(), 'the heading twice').toBe(true)
  })
})
it('a jump pressed twice quickly: the page glides under the finger, and nobody it brings there is opened; the jump itself is heard again', async () => {
  await app('saber'); await goAdmin()
  const jump = () => $('#page-admin [data-jump="others"]')
  await tapAt(jump()); await tapAt(name(HUNTER), 102, 101)
  expect(openRow(), 'the man passing').toBeNull()
  await later(600); await tapAt(name(HUNTER), 102, 101)
  expect(openRow(), 'a slow press opens him').toBe(HUNTER)
  await press($('#accEdCancel')); await later(600)
  const heard: string[] = []; jump()!.addEventListener('click', () => heard.push('jump'))
  await tapAt(jump()); await tapAt(jump(), 102, 101)
  expect(heard, 'the jump, still under the finger').toHaveLength(2)
})
it('“What each role allows” folded twice quickly: the second press does nothing on what the shorter page brings; on the heading it is its own', async () => {
  await opened()
  const roles = () => $('details[data-testid="acc-roles"]') as HTMLDetailsElement, head = () => roles().querySelector<HTMLElement>('summary')!
  await press(head(), 'unfolded'); expect(roles().open, 'premise').toBe(true)
  await tapAt(head()); expect(roles().open).toBe(false)
  await tapAt($('#accEdCancel'), 102, 101)
  expect(openRow(), 'the second press').toBe(RANGER)
  await later(600); await press(head(), 'unfolded'); await later(600)
  await tapAt(head()); await tapAt(head(), 102, 101)
  expect(roles().open, 'the heading twice').toBe(true)
})
it('“Edit on 149 →” twice quickly: his row opens on 149’s page, and nothing in it is pressed', async () => {
  await shortOpen()
  await tapAt($('#accEdEditOn'))
  expect([pageUnit('own'), openRow()], 'landed').toEqual(['u149', PID.kestrel])
  await tapAt($('#accEdCancel'), 102, 101)
  expect(openRow(), 'the second press').toBe(PID.kestrel)
})
/* WHAT STOOD BESIDE THE FIRST PRESS, UNMOVED, IS PRESSED AS EVER (Astra's read, 29 Dec 26; ui/stoodthere.ts). jsdom lays nothing out, so the
   controls are handed their places */
describe('a quick press on another control beside the first', () => {
  const pointed = document.elementFromPoint
  afterEach(() => { document.elementFromPoint = pointed; vi.restoreAllMocks() })
  type Box = [() => Element | null, number, number, number, number]
  /* `boxes`: each control as it stands NOW (read afresh, for a row that closes is drawn again), and its left, top, width, height, the one on
     top first; one that has gone covers nothing, and between them lies the page's own ground */
  const place = (...boxes: Box[]) => {
    const real = Element.prototype.getBoundingClientRect
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const b = boxes.find(([el]) => el() === this)
      return b ? new DOMRect(b[1], b[2], b[3], b[4]) : real.call(this)
    })
    document.elementFromPoint = (x, y) => boxes.find(([el, l, t, w, h]) => el() && x >= l && x < l + w && y >= t && y < t + h)?.[0]() ?? document.body
  }
  /* the same things at new places, from now on */
  const moved = (...boxes: Box[]) => { vi.restoreAllMocks(); place(...boxes) }
  const at = (x: number, y: number) => tapAt(document.elementFromPoint(x, y), x, y)
  const jump = (k: string) => $(`#page-admin [data-jump="${k}"]`)
  const heard = (el: Element) => { let n = 0; el.addEventListener('click', () => { n++ }); return () => n }

  it('the jump beside it, unmoved, is heard; another jump that came is not', async () => {
    await app('saber'); await goAdmin()
    place([() => jump('people'), 80, 130, 185, 28], [() => jump('others'), 80, 160, 185, 28])
    const others = heard(jump('others')!)
    await at(100, 150); await at(100, 168)
    expect(others(), 'the jump beside it').toBe(1)
    await later(700)
    /* (the same jump, within reach before the first press, but not where the finger is: it came there) */
    await at(100, 150)
    vi.restoreAllMocks(); place([() => jump('others'), 80, 130, 185, 28])
    await at(100, 150)
    expect(others(), 'the jump that came').toBe(1)
  })
  it('“Cancel” beside “Add person”, after an add with no sign-in that moved neither: the form folds', async () => {
    await app('saber'); await goAdmin(); await press($('#accAddOpen'), '+ Add a person')
    await typeIn('#accAddCs', 'Nova'); await typeIn('#accAddIni', 'NV'); await typeIn('#accAddSeat', 'FCP'); await typeIn('#accAddCat', 'C')
    place([() => $('#accAdd'), 346, 512, 100, 36], [() => $('#accAddCancel'), 452, 512, 80, 36])
    await at(440, 530)
    expect(toastShowing()?.msg, 'premise: added').toMatch(/^Nova added/)
    await at(458, 530)
    expect($('#accAddBlock')).toBeNull()
  })
  it('“Add person” itself twice: one add, and its receipt is not answered with a refusal', async () => {
    await app('saber'); await goAdmin(); await press($('#accAddOpen'), '+ Add a person')
    await typeIn('#accAddCs', 'Nova'); await typeIn('#accAddIni', 'NV'); await typeIn('#accAddSeat', 'FCP'); await typeIn('#accAddCat', 'C')
    place([() => $('#accAdd'), 346, 512, 100, 36], [() => $('#accAddCancel'), 452, 512, 80, 36])
    await at(400, 530); await at(402, 531)
    expect(toastShowing()?.msg).toMatch(/^Nova added/)
  })
  it('the name just above a row folded by its own name opens; the name that came up from below does not', async () => {
    await opened()
    const above = () => (name(RANGER)!.closest('.acc-row')!.previousElementSibling as HTMLElement).querySelector<HTMLElement>('.acc-tap')!
    const upper = above().closest<HTMLElement>('.acc-row')!.dataset.person!
    place([() => name(RANGER), 346, 396, 600, 36], [() => name(upper), 346, 343, 600, 36])
    await at(450, 398); expect(openRow(), 'folded').toBeNull()
    await at(450, 377)
    expect(openRow(), 'the name above').toBe(upper)
    await press(name(upper)); await later(700); await press(name(RANGER)); expect(openRow(), 'premise').toBe(RANGER)
    await at(450, 430); expect(openRow(), 'folded').toBeNull()
    await tapAt(name(HUNTER), 450, 440)
    expect(openRow(), 'the name below, come up').toBeNull()
  })
  /* WHAT WAS ON TOP AT THAT VERY PLACE, NOT ONLY WHOSE BOX IT LIES IN (Astra's second read, 29 Dec 26, and the redesign after it) */
  describe('what the second press must find as it was', () => {
    const above = () => (name(RANGER)!.closest('.acc-row')!.previousElementSibling as HTMLElement).querySelector<HTMLElement>('.acc-tap')!
    it('a name that lay behind the Filter’s panel is not opened as the panel goes, nor by a third press; beside the panel it is', async () => {
      await opened(); await press($('#accFilter'), 'Filter')
      const panel = () => $('#accFilterPanel'), upper = above().closest<HTMLElement>('.acc-row')!.dataset.person!
      const all: Box[] = [[panel, 550, 111, 380, 237], [() => name(RANGER), 465, 242, 386, 36], [() => name(upper), 465, 193, 386, 32]]
      place(...all)
      /* (his D4812, 30 Dec 26: that press only shuts the panel. It folded his row too until then) */
      await at(545, 243); expect([openRow(), panel()], 'his row as it stood, the panel gone').toEqual([RANGER, null])
      await at(557, 223); expect(openRow(), 'where the panel was').toBe(RANGER)
      await at(558, 223); expect(openRow(), 'a third press there').toBe(RANGER)
      await at(551, 223); expect(openRow(), 'at the panel’s edge').toBe(RANGER)
      await later(700)
      await at(545, 243); await at(530, 223)
      expect(openRow(), 'no panel: the name above, as ever').toBe(upper)
    })
    /* CLOSING THE FILTER UNCOVERS WHAT LAY BEHIND ITS PANEL (Astra's third read, 29 Dec 26; pressed in the app) */
    it('“Filter” pressed to close it: the request its panel covered is not refused; “Filter” again opens it, and a slow press is heard', async () => {
      signInAs('newface@mail'); expect(requestAccess({ cs: 'newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
      await app('saber'); await goAdmin(); await press($('#accFilter'), 'Filter')
      const panel = () => $('#accFilterPanel')
      place([() => $('#accFilter'), 840, 69, 90, 36], [panel, 550, 111, 380, 237], [() => $('[data-decline]'), 862, 119, 68, 28])
      await at(896, 103); expect(panel(), 'closed').toBeNull()
      await at(896, 124); expect(ACCESS_REQS.length, 'what it covered').toBe(1)
      await later(700); await at(896, 103); expect(panel(), 'opened').not.toBeNull()
      await later(700); await at(896, 103); await at(896, 101); expect(panel(), 'closed and opened').not.toBeNull()
      await later(700); await at(896, 103); await later(700); await at(896, 124); expect(ACCESS_REQS.length, 'half a second on').toBe(0)
    })
    it('no row open, a name pressed beside the Filter’s panel: nobody opens (his D4812), never the one the panel covered, nor by the name twice quickly; pressed again later, he does', async () => {
      await app('saber'); await goAdmin(); await press($('#accFilter'), 'Filter')
      const panel = () => $('#accFilterPanel'), upper = above().closest<HTMLElement>('.acc-row')!.dataset.person!
      place([panel, 550, 111, 380, 237], [() => name(RANGER), 465, 242, 386, 36], [() => name(upper), 465, 193, 386, 32])
      await at(545, 243); expect([openRow(), panel()]).toEqual([null, null])
      await at(557, 223); expect(openRow(), 'what it covered').toBeNull()
      await later(700); await press($('#accFilter'), 'Filter'); expect(panel(), 'premise').not.toBeNull()
      await at(545, 243); await at(546, 244); expect([openRow(), panel()], 'twice').toEqual([null, null])
      await later(700); await at(546, 244); expect(openRow(), 'a press of its own').toBe(RANGER)
    })
    it('the page’s bare ground pressed beside the panel closes it: what it covered is not pressed', async () => {
      await app('saber'); await goAdmin(); await press($('#accFilter'), 'Filter')
      const panel = () => $('#accFilterPanel')
      place([panel, 550, 111, 380, 237], [() => name(RANGER), 552, 193, 300, 32])
      await tapAt(document.body, 545, 210); expect(panel(), 'closed').toBeNull()
      await at(560, 210); expect(openRow()).toBeNull()
      await later(700); await at(560, 210); expect(openRow(), 'half a second on').toBe(RANGER)
    })
    it('a name showing a strip under the pinned bar, met by the press’s surroundings, opens', async () => {
      await opened()
      const upper = above().closest<HTMLElement>('.acc-row')!.dataset.person!
      place([() => $('#accTop'), 300, 40, 700, 75], [() => name(RANGER), 300, 142, 400, 32], [() => name(upper), 300, 93, 400, 32])
      await at(450, 143); expect(openRow(), 'folded').toBeNull()
      await at(450, 121)
      expect(openRow()).toBe(upper)
    })
    it('“Refuse” by its rounded corner: the next man’s, come 12 pixels down the page, is not refused; unmoved, he is', async () => {
      for (const who of ['first', 'second', 'third', 'fourth']) { signInAs(`${who}@mail`); expect(requestAccess({ cs: who, ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull() }
      await app('saber'); await goAdmin()
      for (const shift of [12, 0]) {
        const n = ACCESS_REQS.length, [lower, upper] = [...document.querySelectorAll<HTMLElement>('#admWaiting [data-decline]')].reverse()
        const there = (el: HTMLElement) => () => (el.isConnected ? el : null)
        place([there(lower), 800, 320, 68, 28], [there(upper), 800, 272, 68, 28])
        /* (the button's corner is round: the place 1 across and 1 up from its foot is ground) */
        const flat = document.elementFromPoint
        document.elementFromPoint = (x, y) => (x < 803 && y > 296 && y < 300 ? document.body : flat.call(document, x, y))
        await at(806, 322); expect(ACCESS_REQS.length, 'the one pressed').toBe(n - 1)
        if (shift) moved([there(upper), 800, 272 + shift, 68, 28])
        await at(shift ? 801 : 812, shift ? 299 : 298)
        expect(ACCESS_REQS.length, shift ? 'the next, come under the finger' : 'the next, there all along').toBe(shift ? n - 1 : n - 2)
        await later(700); vi.restoreAllMocks()
      }
    })
    it('the jump two pixels under a jump is heard at its edge; moved by one pixel, or saying something else, it is not', async () => {
      await app('saber'); await goAdmin()
      const two: Box[] = [[() => jump('people'), 80, 130, 185, 28], [() => jump('others'), 80, 160, 185, 28]]
      place(...two)
      const others = heard(jump('others')!)
      await at(100, 150); await at(100, 161)
      expect(others(), 'at its edge').toBe(1)
      await later(700); await at(100, 150)
      moved(two[0], [() => jump('others'), 80, 161, 185, 28]); await at(100, 168)
      expect(others(), 'moved by one').toBe(1)
      /* (held down, every button draws in by 3% about its middle, 02-shell.css --press-scale: it has not moved) */
      await later(700); moved(...two)
      Object.defineProperties(jump('others')!, { offsetWidth: { configurable: true, value: 185 }, offsetHeight: { configurable: true, value: 28 } })
      await at(100, 150); moved(two[0], [() => jump('others'), 82.775, 160.42, 179.45, 27.16]); await at(100, 168)
      expect(others(), 'held down').toBe(2)
      /* (the page behind them grows or shrinks as a row goes: it is still the ground they stand in) */
      const page = (h: number): Box => [() => document.body, 0, 0, 1536, h]
      await later(700); moved(...two, page(3000)); await at(100, 150); moved(...two, page(2600)); await at(100, 161)
      expect(others(), 'a shorter page').toBe(3)
      await later(700); moved(...two); await at(100, 150)
      const words = jump('others')!.appendChild(document.createElement('i')); words.textContent = 'x'
      await at(100, 168); words.remove()
      expect(others(), 'other words').toBe(3)
    })
    /* (one thing changed at a time, the rest as it was: the jump pressed first ends at 158, so of the points round the second press, 157 lies on it) */
    const PEOPLE_AT: [number, number, number, number] = [80, 130, 185, 28], OTHERS_AT: [number, number, number, number] = [80, 160, 185, 28]
    it.each([
      ['nothing changed', PEOPLE_AT, OTHERS_AT, 1], ['one pixel to the side', PEOPLE_AT, [81, 160, 185, 28], 0], ['wider about its middle', PEOPLE_AT, [79, 160, 187, 28], 0],
      ['taller about its middle', PEOPLE_AT, [80, 159, 185, 30], 0], ['the one beside it grown', [80, 129, 185, 30], OTHERS_AT, 0]] as const)('the jump beside a jump: %s', async (_w, people, others, n) => {
      await app('saber'); await goAdmin()
      place([() => jump('people'), ...PEOPLE_AT], [() => jump('others'), ...OTHERS_AT])
      const times = heard(jump('others')!)
      await at(100, 149); moved([() => jump('people'), ...people], [() => jump('others'), ...others]); await at(100, 161)
      expect(times()).toBe(n)
    })
    it('something new between them is no proof; a button switched on by the first press is not pressed; a move long before is forgotten', async () => {
      await app('saber'); await goAdmin()
      const two: Box[] = [[() => jump('people'), ...PEOPLE_AT], [() => jump('others'), ...OTHERS_AT]], times = heard(jump('others')!)
      place(...two); await at(100, 149); moved([() => $('#accFilter'), 80, 150, 185, 8], ...two); await at(100, 161)
      expect(times(), 'something new').toBe(0)
      await later(700); moved(...two)
      const b = jump('others') as HTMLButtonElement
      b.disabled = true; await at(100, 149); b.disabled = false; await at(100, 161)
      expect(times(), 'switched on').toBe(0)
      await later(700); moved(two[0], [() => jump('others'), 80, 162, 185, 28]); await at(100, 149); await at(100, 163)
      expect(times(), 'long before').toBe(1)
    })
  })
  /* (the Opus read's find, 29 Dec 26: the armed "Delete" slid under the finger as "Save name" went and "Restore as …" shrank; its old place
     and its new one lay over each other, and he was gone for good) */
  it('“Save name” twice at its right end, “Delete” armed beside it: the Delete that slid under the finger is not pressed', async () => {
    await archivedOpen()
    await press($('#accArDel'), 'Delete, once'); await typeIn('#accArCs', 'Rangerold')
    expect($('#accArDel')!.textContent, 'premise: armed').toBe('Tap again to delete Ranger')
    const row = (id: string, l: number, w: number): Box => [() => $(id), l, 500, w, 36]
    place(row('#accArRestore', 100, 150), row('#accArSave', 256, 84), row('#accArDel', 346, 176), row('#accArCancel', 528, 66))
    await at(334, 518)
    expect([(PEOPLE as any)[RANGER].cs, $('#accArSave')], 'premise: saved, its button gone').toEqual(['Rangerold', null])
    expect($('#accArDel')!.textContent, 'premise: still armed').toBe('Tap again to delete Rangerold')
    moved(row('#accArRestore', 100, 70), row('#accArDel', 176, 194), row('#accArCancel', 376, 66))
    await at(350, 518)
    expect(!!(PEOPLE as any)[RANGER].deleted, 'gone for good').toBe(false)
  })
  it('the same on a phone, the armed “Delete” on a line of its own that does not move: its words changed, it is not pressed', async () => {
    await archivedOpen(); await press($('#accArDel'), 'Delete, once'); await typeIn('#accArCs', 'Rangerold')
    place([() => $('#accArSave'), 176, 500, 84, 36], [() => $('#accArDel'), 20, 542, 240, 36])
    await at(200, 534); expect((PEOPLE as any)[RANGER].cs, 'premise: saved').toBe('Rangerold')
    await at(200, 546)
    expect(!!(PEOPLE as any)[RANGER].deleted, 'gone for good').toBe(false)
  })
  it('a second press on bare ground does not end it: the name that came is not pressed by the third', async () => {
    await opened()
    place([() => name(RANGER), 346, 396, 600, 36])
    await at(450, 430); expect(openRow(), 'folded').toBeNull()
    await at(450, 440)
    await tapAt(name(HUNTER), 450, 442)
    expect(openRow()).toBeNull()
  })
  it('a third quick press is not heard by what came either', async () => {
    await opened()
    await tapAt($('#accEdCancel')); await tapAt(name(HUNTER), 102, 101); await tapAt(name(HUNTER), 101, 102)
    expect(openRow()).toBeNull()
  })
})
/* (the two groups from outside, taken over from the Opus read of 29 Dec 26; and Outgoing or Incoming inside another squadron's list) */
describe('the other headings folded twice quickly', () => {
  it.each([
    ['From other squadrons', '[data-group="others"]', [] as string[], () => { signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'view' } } as any)).toBeNull() }],
    ['View only', '[data-group="viewonly"]', ['[data-group="others"]'], () => { signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'view' } } as any)).toBeNull() }],
    ['Outgoing, inside 149’s list', '[data-group="u149>outgoing"]', ['[data-fold="u149"]'], () => { signInAs('kestrel'); expect(postOut('rav9', '2027-01-04', 'overseas')).toBe(true); signInAs('saber') }],
  ])('%s: nobody who came is opened, another heading that came is not pressed, the heading itself is', async (_w, sel, over, setUp) => {
    setUp(); await app('saber'); await goAdmin()
    const h = () => $('#page-admin button' + sel), isOpen = () => h()!.getAttribute('aria-expanded') === 'true'
    for (const o of over) if ($('#page-admin button' + o)!.getAttribute('aria-expanded') !== 'true') await press($('#page-admin button' + o), 'what holds it')
    if (!isOpen()) await press(h(), 'the heading')
    expect(isOpen(), 'premise').toBe(true)
    await tapAt(h()); expect(isOpen()).toBe(false)
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow(), 'the man who came').toBeNull()
    await later(700); await press(h()); await later(700); expect(isOpen()).toBe(true)
    const other = () => $('#page-admin [data-fold="u149"]')!, was = other().getAttribute('aria-expanded')
    if (!over.includes('[data-fold="u149"]')) {
      await tapAt(h()); await tapAt(other(), 102, 101)
      expect(other().getAttribute('aria-expanded'), 'another heading').toBe(was)
      await later(700); await press(h()); await later(700)
    }
    await tapAt(h()); await tapAt(h(), 102, 101)
    expect(isOpen(), 'the heading twice').toBe(true)
  })
})
it('“What each role allows” unfolded: nothing goes, so a quick press beside it is heard', async () => {
  await opened()
  await tapAt($('details[data-testid="acc-roles"] summary'))
  expect(($('details[data-testid="acc-roles"]') as HTMLDetailsElement).open, 'premise').toBe(true)
  await tapAt($('#accEdCancel'), 102, 101)
  expect(openRow()).toBeNull()
})
