// @vitest-environment jsdom
/* AT MIDNIGHT OF HIS OWN MOVE THE WEEK IS THE NEW SQUADRON'S, WHOLE, AT ONCE (the redesign of 23 Dec 26 on
   [INTIME-GLUED-TIME]; his D2243 Q7: never saved into the new squadron, never dropped without a word). Saber, 142's master
   admin, is 149's from Thu 16 Jul. The box with his caret used to hold the redraw, so 142's Monday stood on screen while
   the schedule in view was 149's, and every button, grip, puck and list on it names only a day and a place: it acted on
   149's Monday. A check at each door kept missing one (a section's grip, last). Now nothing of 142's week outlives the
   change: what he holds is put down, and the week is written whole. No press is needed for it. */
import { useMsqWorld, signInAs, pastMidnight, PID, on, mem } from '../test-support/msq-world'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf } from '../engine/publish'
import { slotVal } from '../engine/slots'
import { STORE_CFG } from '../engine/stores'
import { CXR_CFG } from '../engine/cxreasons'
import { ELOG } from '../engine/editlog'
import { UNIT } from '../engine/unitview'
import { HOOKS } from '../engine/hooks'
import { setMissionTracking } from '../engine/insights-config'
import { unitsLoad } from '../state/units'
import { loadWeek, notify, setEntryTrigger, switchUnit } from '../state/store'
import { SBDAY, setPage } from '../state/view'
import { INPEDIT, setAirKey, setInpEdit } from './pops'
import { newInputSeed, commitInput, draftOf } from './inputedit'
import { openScheduler, askSortAll, cancelSortAll, setCxt, CXT, SORTALL } from './board'
import { onInputRow } from './reqdoor'
import { applyDrop, setDrag, DRAG } from './drag'
import { dayHTML } from './html'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* the built-in week is put back before the world boots each test (the last one's own press takes a line of it) */
const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()

const REFUSED = 'This change could not be saved.'
const editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
let host: HTMLDivElement, root: Root, of142 = '', of149 = ''
const $ = (sel: string) => { const el = document.querySelector<HTMLElement>(sel); expect(el, sel).toBeTruthy(); return el! }
const wait = (ms = 20) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
const said = () => (HOOKS.toast as any).mock.calls.map((c: any[]) => String(c[0]))
/* the schedule in view, but for the rows' own numbers, minted afresh at each load of a week never saved */
const now = () => JSON.stringify([DAYS, SCHED.dayOK, SCHED.als, SCHED.pending], (k, v) => k === 'rid' ? undefined : v)
const LINE = '#eWeek [data-itline="0|0|0"]', MSN = '#eWeek [data-txt="ff:0.0.0.msn"]', SEAT = '#eWeek .seat[data-slot="0.0.0.0.p"]'
const TYPED = 'VL IN TIME 0930<br>RU IN TIME'
const mouse = (at: Element | Document, name: string, x = 400, button = 0) =>
  at.dispatchEvent(Object.assign(new MouseEvent(name, { bubbles: true, cancelable: true, button, clientX: x, clientY: 300 }), { isPrimary: true, pointerId: 1, pointerType: 'mouse' }))

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    const at = (this as HTMLElement).closest('[contenteditable]')
    return !!at && at.getAttribute('contenteditable') !== 'false'
  } })
  document.elementFromPoint = () => null
})
afterAll(() => {
  delete (document as any).elementFromPoint
  if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable); else delete (HTMLElement.prototype as any).isContentEditable
})
beforeEach(async () => {
  /* his two squadrons as they are saved: another master admin moved him (nobody moves himself), and a master admin still edits after it */
  const home = (id: string, unit: string, from: string) => { mem[`sqn142_home:${id}`] = JSON.stringify({ id, pid: PID.saber, unit, from }) }
  on(15, 23, 57); home('h1', 'u142', '2026-07-15'); home('h2', 'u149', '2026-07-16')
  unitsLoad(); signInAs('saber')
  setEntryTrigger(false); switchUnit('u149'); of149 = now(); switchUnit('u142'); setEntryTrigger(true)
  setPage('editsched'); host = document.body.appendChild(document.createElement('div')); root = createRoot(host)
  await act(async () => { root.render(<App />) }); await wait()
  expect(UNIT).toBe('u142'); of142 = now()
})
afterEach(async () => {
  await act(async () => { root.unmount() }); host.remove(); setDrag(null); setEntryTrigger(true)
  document.querySelectorAll('.wavemenu,.stmenu').forEach(x => x.remove())
})

/* 142's Monday made its own, and signed, so that Publish would go through; 149's week is as it was built */
const make142sOwn = async () => {
  await act(async () => { DAYS[0].waves.forEach((w: any) => { w.intimes = ['06:00 IN TIME'] }); Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); notify() })
  await wait(); of142 = now()
}
const type = (sel: string, html: string | null) => act(async () => {
  const el = $(sel); el.focus()
  if (html != null) { el.innerHTML = html; el.dispatchEvent(new Event('input', { bubbles: true })) }
})
/* 149's week stands whole, day for day as it is drawn afresh; the caret is nowhere; nothing was done to 149's schedule */
const stands = async (notes: string[] = []) => {
  await wait()
  expect($('#eWeek').dataset.unit).toBe('u149')
  const days = [...$('#eWeek').children].slice(0, 7), box = document.createElement('div')
  days.forEach((d, di) => { box.innerHTML = dayHTML(di, true, true); expect(d.textContent, `day ${di} is 149's`).toBe(box.textContent) })
  expect(document.activeElement).toBe(document.body)
  expect(said()).toEqual(notes)
  expect(now(), 'nothing done to 149\'s week').toBe(of149)
}
/* midnight by the app's own wake, nothing pressed */
const midnight = async (notes: string[] = []) => {
  await act(async () => { pastMidnight() }); await wait()
  expect(UNIT).toBe('u149'); await stands(notes)
}
const untouched142 = async () => { setEntryTrigger(false); await act(async () => { switchUnit('u142') }); expect(now(), 'nor to 142\'s').toBe(of142) }

it.each([['half typed', TYPED, [REFUSED]], ['untouched', null, []]] as [string, string | null, string[]][])('a line %s: at midnight the caret is out of it and the whole week is 149\'s', async (_n, typed, notes) => {
  await make142sOwn(); const el = $(LINE), wave = $('#eWeek [data-itline="0|1|0"]'), left: boolean[] = []
  await type(LINE, typed); el.addEventListener('blur', () => left.push(el.isConnected)); await midnight(notes)
  expect(left, 'left once, before it was taken away: an iPhone\'s keys go down').toEqual([true])
  expect([el.isConnected, wave.isConnected]).toEqual([false, false]); await untouched142()
})
it('a mission box half typed, and its old self left again later: neither squadron has the words', async () => {
  const box = $(MSN); await type(MSN, 'MIDNIGHT WORDS'); await midnight([REFUSED])
  expect(box.isConnected).toBe(false); await act(async () => { box.focus(); box.blur() })
  expect(now()).toBe(of149); await untouched142()
})
it('nothing drawn for 142 is kept, not a day\'s own frame: the week is written whole, never compared', async () => {
  const was = [...$('#eWeek').querySelectorAll('*')]; expect(was.length).toBeGreaterThan(100)
  await midnight(); expect(was.filter(b => b.isConnected).length).toBe(0)
})

/* EVERY DOOR OF 142'S WEEK is gone with it */
const DOORS: [string, string][] = [['a line\'s ✕', '#eWeek [data-itdel="0|0|0"]'], ['+ In-time', '#eWeek [data-itadd="0|0"]'], ['Make public', '#eWeek [data-notepub]'],
  ['Publish day', '#eWeek [data-beak="0"]'], ['a seat', SEAT], ['the plans button', '#eWeek [data-planmenu="0"]'], ['Templates', '#eWeek [data-daytplopen]'],
  ['a jet\'s stores', '#eWeek [data-stcfg]'], ['a section\'s grip', '#eWeek .secgrip'], ['a wave\'s grip', '#eWeek .wvgrip'], ['a sign-off list', '#eWeek select[data-sign]']]
it.each(DOORS)('%s of 142\'s Monday, pressed, dragged or right-clicked after midnight, does nothing to 149\'s', async (_n, sel) => {
  await make142sOwn(); const b = $(sel); await type(LINE, TYPED); await midnight([REFUSED])
  expect(b.isConnected, 'it is no longer on the page').toBe(false)
  await act(async () => { mouse(b, 'pointerdown'); mouse(b, 'mousedown'); mouse(document, 'pointermove', 460); mouse(document, 'pointerup', 460); b.click(); mouse(b, 'contextmenu', 400, 2) })
  await stands([REFUSED])
})
it('the next press is 149\'s own: the right button takes 149\'s man off the seat drawn there, the ✕ takes 149\'s line', async () => {
  await make142sOwn(); await type(LINE, TYPED); await midnight([REFUSED])
  expect(slotVal('0.0.0.0.p')).toBe(PID.kestrel); await act(async () => { mouse($(SEAT), 'contextmenu', 400, 2) }); await wait(); expect(slotVal('0.0.0.0.p')).toBe('')
  await act(async () => { $('#eWeek [data-itadd="0|0"]').click() }); await wait(); const n = (DAYS[0].waves[0] as any).intimes.length
  await act(async () => { $('#eWeek [data-itdel="0|0|0"]').click() }); expect((DAYS[0].waves[0] as any).intimes.length).toBe(n - 1)
})

/* IN THE HAND AT MIDNIGHT. Neither week is changed first, so a day-by-day comparison would keep every node of 142's */
it.each([['section', '.secgrip', '[data-secmove]', '.secdrag'], ['wave', '.wvgrip', '[data-move^="mv:w.0."]', '.rowdrag']])('a %s carried by its grip is put down, and the lift moves nothing', async (_n, grip, unit, look) => {
  const all = () => [...document.querySelectorAll<HTMLElement>(`#eWeek .day[data-day="0"] ${unit}`)].filter(x => x.querySelector(grip))
  expect(all().length).toBeGreaterThan(1)
  await act(async () => { mouse(all()[0]!.querySelector(grip)!, 'pointerdown') }); expect(document.querySelector(`#eWeek ${look}.lift`), 'picked up').toBeTruthy()
  await midnight(); expect(document.querySelector('.secdrag,.rowdrag,.lift,.secdrop,.rowdrop')).toBeNull()
  await act(async () => { mouse(all().at(-1)!, 'pointermove', 460) }); expect(document.querySelector('.secdrop,.rowdrop'), 'nothing is in the hand: no landing line on 149\'s').toBeNull()
  await act(async () => { mouse(document, 'pointerup', 460) }); await stands()
})
it('a puck carried by the mouse is put down, and the lift places nobody', async () => {
  const puck = $(SEAT).closest('[data-drag]')!; expect(puck).toBeTruthy()
  await act(async () => { mouse(puck, 'pointerdown'); mouse(document.body, 'pointermove', 460) }); expect([!!DRAG, !!document.querySelector('.dragimg')]).toEqual([true, true])
  await midnight(); expect([DRAG, document.querySelector('.dragimg,.tdghost'), document.body.matches('.dnd,.tdrag,.mdrag')]).toEqual([null, null, false])
  document.elementFromPoint = () => $('#eWeek .seat[data-slot="0.0.0.0.w"]')
  await act(async () => { mouse(document.body, 'pointerup', 460) }); document.elementFromPoint = () => null; await stands()
})
it('a name held from the crew list is put down too: let go on a seat, he is placed nowhere', async () => {
  await act(async () => { $('#eRoster [data-person="bane"][data-drag]').dispatchEvent(new Event('dragstart', { bubbles: true, cancelable: true })) }); await wait()
  expect([DRAG?.id, document.body.matches('.dnd')]).toEqual(['bane', true])
  await midnight(); expect([DRAG, document.body.matches('.dnd')]).toEqual([null, false])
  await act(async () => { applyDrop($(SEAT), 400, 300) }); await stands()
})

/* A LIST LEFT OPEN */
const listGoes = async (sel: string) => {
  await act(async () => { $(sel).click() }); await wait(); const list = $('.wavemenu'); expect(list.querySelector('button')).toBeTruthy()
  const off = (list as any)._offClick, unhook = vi.spyOn(document, 'removeEventListener')
  await midnight(); expect(document.querySelector('.wavemenu,.stmenu')).toBeNull()
  if (off) expect(unhook.mock.calls.some(c => c[0] === 'click' && c[1] === off), 'its listener for a press outside it is gone').toBe(true)
  unhook.mockRestore()
}
it.each([['the plans', '#eWeek [data-planmenu="0"]'], ['Templates', '#eWeek [data-daytplopen]'], ['a jet\'s stores', '#eWeek [data-stcfg]']])('%s list open over the week at midnight closes', async (_n, sel) => { await listGoes(sel) })
it.each([['+ Wave', '#sbBoard [data-wvadd]'], ['+ Block', '#sbBoard [data-dwadd]'], ['a duty\'s role', '#sbBoard [data-rolepick]']])('%s list open over the Scheduler Board closes with it', async (_n, sel) => {
  await act(async () => { openScheduler(0); notify() }); await wait(); await listGoes(sel); expect(SBDAY).toBeNull()
})

/* THE STORES LIST HOLDS BOXES OF ITS OWN while its pen is open: the names, and "e.g. LGB". The list is the squadron's */
const penOpen = async () => {
  await act(async () => { $('#eWeek [data-stcfg]').click() }); await act(async () => { $('.stmenu .st-pen').click() })
  return { list: $('.stmenu'), name: $('.stmenu .st-lab') as HTMLInputElement }
}
/* what each browser may do with a box changed by hand, as its list is taken away */
const GOES: [string, (box: HTMLInputElement, list: HTMLElement) => void][] = [
  ['no change is said', () => {}],
  ['its change is said as it is left', box => asABrowser(box)],
  ['its change is said as it is taken away', (box, list) => { const away = list.remove.bind(list); list.remove = () => { change(box); away() } }],
]
it.each(GOES)('a store\'s name half typed at midnight, %s: neither squadron\'s list has it, and the note once', async (_n, goes) => {
  const of = JSON.stringify(STORE_CFG), { list, name } = await penOpen(); goes(name, list)
  await act(async () => { name.focus(); name.value = 'ZULU' }); await midnight([REFUSED])
  expect(list.isConnected).toBe(false); expect(JSON.stringify(STORE_CFG)).toBe(of)
  await untouched142(); expect(JSON.stringify(STORE_CFG)).toBe(of)
})
it('...a new store half typed is told too', async () => {
  await penOpen(); await act(async () => { const add = $('.stmenu .st-new') as HTMLInputElement; add.focus(); add.value = 'LGB' }); await midnight([REFUSED])
})
it('...a name only held: no note, and the box is left before it is taken away', async () => {
  const { name } = await penOpen(), left: boolean[] = []; name.addEventListener('blur', () => left.push(name.isConnected))
  await act(async () => { name.focus() }); await midnight(); expect(left).toEqual([true])
})
it('...a rename finished before midnight is on 142\'s list as ever, with no note, and 149\'s has it not', async () => {
  const of = JSON.stringify(STORE_CFG), { name } = await penOpen()
  await act(async () => { name.focus(); name.value = 'zulu'; change(name) }); expect([STORE_CFG[0]![1], name.value]).toEqual(['ZULU', 'ZULU'])
  await midnight(); expect(JSON.stringify(STORE_CFG)).toBe(of)
  setEntryTrigger(false); await act(async () => { switchUnit('u142') }); expect(STORE_CFG[0]![1]).toBe('ZULU')
})
it('...a button of the old list pressed after midnight does nothing to 149\'s', async () => {
  const of = JSON.stringify(STORE_CFG), { list } = await penOpen(); await midnight()
  await act(async () => { list.querySelector<HTMLElement>('.st-del')!.click() }); expect(JSON.stringify(STORE_CFG)).toBe(of); await stands()
})

it('Escape after midnight, his caret in a wave 149\'s Monday has not: nothing is thrown', async () => {
  await act(async () => { DAYS[0].waves.push(structuredClone(DAYS[0].waves[0])); notify() }); await wait()
  const at = `#eWeek [data-itline="0|${DAYS[0].waves.length - 1}|0"]`, el = $(at); await type(at, TYPED); await midnight([REFUSED])
  const thrown = vi.fn(), hear = (e: ErrorEvent) => { thrown(e.message); e.preventDefault() }
  window.addEventListener('error', hear)
  await act(async () => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  window.removeEventListener('error', hear); expect(thrown).not.toHaveBeenCalled(); expect(el.isConnected).toBe(false); await stands([REFUSED])
})
it('a Blue or Red question with the keys on it goes, and the week is 149\'s', async () => {
  await act(async () => { setMissionTracking(true); notify() })
  const rmk = '#eWeek [data-txt="fr:0.0.0.0"]'; await type(rmk, 'DS FOR EAGLE'); await act(async () => { $(rmk).blur() }); await wait(); of142 = now()
  await act(async () => { $('.mission-role-question button').focus() }); expect(document.activeElement!.closest('.mission-role-question')).toBeTruthy()
  await midnight(); expect(document.querySelector('.mission-role-question')).toBeNull(); await untouched142()
})

/* ANOTHER WINDOW IN FRONT AT MIDNIGHT: the box is left without a word to the page, so the note does not wait for one */
const windowLeft = (sel: string) => act(async () => { $(sel).dispatchEvent(new FocusEvent('focusout', { bubbles: true })) })
it('the box left without the page being told: the note is said all the same, once, and nothing is saved', async () => {
  const hush = (e: Event) => e.stopImmediatePropagation()
  await type(LINE, TYPED); window.addEventListener('focusout', hush, true)
  try { await midnight([REFUSED]) } finally { window.removeEventListener('focusout', hush, true) }
  await untouched142()
})
it.each([['a line', LINE, '0930 IN TIME'], ['a mission box', MSN, 'BFM 9']])('%s saved as he went to another window: at midnight no note, for nothing is lost', async (_n, sel, words) => {
  await type(sel, words); await windowLeft(sel); expect(now(), 'saved').not.toBe(of142); of142 = now()
  await midnight(); await untouched142()
})
it('two lines not saved yet when he went to another window are refused with the note', async () => {
  await type(LINE, TYPED); await windowLeft(LINE); expect(now()).toBe(of142)
  await midnight([REFUSED]); await untouched142()
})

/* WHAT STAYS AS IT WAS */
it('no move: a redraw under the caret leaves his block standing, his words in it', async () => {
  const el = $(LINE); await type(LINE, TYPED)
  await act(async () => { (DAYS[1].waves[0] as any).intimes = ['07:07 IN TIME']; notify() }); await wait()
  expect($('#eWeek [data-itline="1|0|0"]').textContent).toBe('07:07 IN TIME')
  expect([el.isConnected, document.activeElement === el, el.innerHTML, $('#eWeek').dataset.unit, said().length]).toEqual([true, true, TYPED, 'u142', 0])
})
it('a caret in a text box anywhere else on the page does not hold 142\'s week either', async () => {
  const box = document.body.appendChild(document.createElement('div')); box.setAttribute('contenteditable', 'true'); box.tabIndex = 0
  try {
    await act(async () => { box.focus() }); await act(async () => { pastMidnight() }); await wait()
    expect([document.activeElement === box, UNIT, $('#eWeek').dataset.unit]).toEqual([true, 'u149', 'u149'])
  } finally { box.remove() }
})
it('the week is written once at midnight, never twice', async () => {
  await type(LINE, TYPED); let written = 0
  const seen = new MutationObserver(rs => { written += rs.filter(r => [...r.removedNodes].some(n => (n as Element).matches?.('.day[data-day="0"]'))).length }); seen.observe($('#eWeek'), { childList: true })
  await midnight([REFUSED]); seen.disconnect(); expect(written).toBe(1)
})
it('the Input window open at midnight keeps his caret and its band; the week behind it is 149\'s', async () => {
  await act(async () => { setInpEdit({ ...newInputSeed('2026-07-20'), remarks: 'MIDNIGHT' }); notify() }); await wait()
  await act(async () => { $('#inpEditRmk').focus() }); await act(async () => { pastMidnight() }); await wait()
  expect(document.activeElement!.id).toBe('inpEditRmk')
  expect(INPEDIT).toBeTruthy(); expect($('[data-testid="inped-moveband"]').textContent).toContain(REFUSED); expect($('#eWeek').dataset.unit).toBe('u149')
  await act(async () => { setInpEdit(null); notify() })
})
it('the Scheduler Board closes at midnight, its line half typed, and the week behind it is 149\'s', async () => {
  await act(async () => { openScheduler(0); notify() }); await wait()
  await type('#sbBoard [data-itline="0|0|0"]', TYPED); await act(async () => { pastMidnight() }); await wait()
  expect(SBDAY).toBeNull(); expect($('#schedBoard').hidden).toBe(true)
  expect($('#eWeek').dataset.unit, 'not held for a caret the closed board still has').toBe('u149')
  await act(async () => { (document.activeElement as HTMLElement | null)?.blur() }); await stands([REFUSED]); await untouched142()
})

/* THE BOARD'S TWO QUESTIONS, "Cancel line" and "Sort all". The board closed at midnight and they stayed up, over 149's week */
const LISTS = () => JSON.stringify([INPUTS, CXR_CFG])   // the quick reasons read the same in both squadrons
const cxOpen = async (btn: string, reason: string | null) => {
  await act(async () => { openScheduler(+btn[0]!); notify() }); await wait()
  await act(async () => { $(`#sbBoard [data-${btn.includes('.0.') ? 'lcx' : 'grcx'}="${btn}"]`).click() }); await wait()
  expect($('#cxPop').hidden).toBe(false); expect(document.activeElement).toBe($('#cxReason'))
  if (reason != null) await act(async () => { ($('#cxReason') as HTMLInputElement).value = reason })
}
/* midnight, then the button that says yes: nothing is done to either squadron, and the window is gone */
const yesAfterMidnight = async (yes: string, pop: string, notes: string[]) => {
  const lists = LISTS(); await act(async () => { pastMidnight() }); await wait(); const history = JSON.stringify(ELOG)
  await act(async () => { $(yes).click() }); await wait()
  expect([now() === of149, JSON.stringify(ELOG) === history, LISTS() === lists], '149\'s week, its history, the inputs and its quick reasons are as they were').toEqual([true, true, true])
  expect($(pop).hidden).toBe(true); await stands(notes); await untouched142()
}
it.each([['a reason typed', 'WX', [REFUSED]], ['its box empty', null, []]] as [string, string | null, string[]][])('a flying line\'s cancel, %s, answered after midnight', async (_n, reason, notes) => {
  await cxOpen('0.0.0.0', reason); await yesAfterMidnight('#cxSave', '#cxPop', notes)
})
it('...a ground row that came from an input: 149\'s own input at that place is not cancelled', async () => {
  const rows = () => DAYS[1].ground.map((_r: any, i: number) => i).filter((i: number) => onInputRow(`g:1.${i}`))
  const meeting = (pid: string, title: string) => commitInput(null, { ...draftOf({ person: pid, type: 'Meeting', title, date: 'Jul 14', yr: 2026, allday: false, s: 840, e: 900, remarks: '' }) }, [pid])
  await act(async () => { expect(meeting(PID.ranger, 'OURS')).toBe(true) }); setEntryTrigger(false)
  await act(async () => { switchUnit('u149'); for (let i = 0; i < 8; i++) expect(meeting(PID.osprey, 'THEIRS ' + i)).toBe(true) })
  const theirs = rows(); await act(async () => { switchUnit('u142') }); await act(async () => { switchUnit('u149') }); of149 = now(); await act(async () => { switchUnit('u142') }); setEntryTrigger(true); await wait()
  const ri = rows().find((i: number) => theirs.includes(i)); expect(ri, 'a row of an input in both').toBeDefined(); of142 = now()
  await cxOpen(`1.${ri}`, 'WX'); await yesAfterMidnight('#cxSave', '#cxPop', [REFUSED])
})
it('...a line already cancelled, its reason only looked at: no note', async () => {
  await act(async () => { Object.assign((DAYS[0].waves[0] as any).formations[0].aircraft[0], { cx: true, cxr: 'WX' }); notify() }); await wait(); of142 = now()
  await cxOpen('0.0.0.0', null); await yesAfterMidnight('#cxSave', '#cxPop', [])
})
it('...a quick reason\'s own name half typed: neither squadron\'s list has it, and the note once', async () => {
  await cxOpen('0.0.0.0', null); await act(async () => { $('#cxPop [data-cxedit]').click() })
  const name = $('#cxEdit .cxedit-name') as HTMLInputElement; await act(async () => { name.focus(); name.value = 'ZULU' })
  await yesAfterMidnight('#cxSave', '#cxPop', [REFUSED]); expect(CXR_CFG).not.toContain('ZULU')   // …142's
})
it('"Sort all" confirmed after midnight sorts nothing, and closes without a word', async () => {
  await act(async () => { openScheduler(0); askSortAll(0) }); await wait(); expect($('#sortAllPop').hidden).toBe(false)
  await yesAfterMidnight('#sortAllConfirm', '#sortAllPop', [])
})
it('...another week of his own squadron leaves both up, as before', async () => {
  await cxOpen('0.0.0.0', 'WX'); await act(async () => { askSortAll(0) })
  await act(async () => { loadWeek('20/07/2026') }); await wait(); expect([!!CXT, SORTALL, said()]).toEqual([true, 0, []])
  await act(async () => { setCxt(null); cancelSortAll(); loadWeek('13/07/2026') }); await wait()
})

/* THE BOARD'S OWN BOXES AND LISTS, saved by the browser's `change`. The board closes at midnight and only then is the box left, so
   the change comes when the schedule in view is 149's already: 142's take-off was written to 149's Monday, with no note */
type Box = HTMLInputElement | HTMLSelectElement
const TO = '[data-bfld="ff:0.0.0.to"]', takeOff = () => (DAYS[0].waves[0] as any).formations[0].to
const onBoard = async (sel: string, value: string | null) => {
  await act(async () => { openScheduler(0); notify() }); await wait()
  const box = $('#sbBoard ' + sel) as Box; await act(async () => { box.focus() })
  if (value != null) { box.value = value; expect(box.value, 'typed or picked').toBe(value) }
  return box
}
const change = (box: Box) => { box.dispatchEvent(new Event('change', { bubbles: true })) }
/* a real browser says `change` as a box changed by hand is left, before it says the box is left; jsdom says none */
const asABrowser = (box: Box) => { const leave = box.blur.bind(box); let owed = true; box.blur = () => { if (owed) { owed = false; change(box) } leave() } }
const BOXES: [string, string, string][] = [['a take-off', TO, '0333'], ['a callsign', '[data-bfld="ff:0.0.0.cs"]', 'ZULU'], ['a wave\'s title list', '[data-wsel="0.0"]', 'AVALON'], ['an input\'s remark', '[data-ifld$=".rmks"]', 'MIDNIGHT']]
it.each(BOXES.flatMap(([n, sel, v]) => [[n, 'left as the board closes', sel, v], [n, 'taken away, its change said last', sel, v]]))('the board at midnight, %s changed, %s: written to neither squadron, and the note once', async (_n, how, sel, value) => {
  if (sel.includes('ifld')) await act(async () => { commitInput(null, { ...draftOf({ person: 'bane', type: 'LL', date: 'Jul 13', yr: 2026, allday: false, s: 840, e: 900, remarks: '' }) }, ['bane']); notify() })
  await wait(); of142 = now(); const inputs = JSON.stringify(INPUTS), box = await onBoard(sel, value)
  if (how.startsWith('left')) asABrowser(box)
  await act(async () => { pastMidnight() }); await wait(); expect([UNIT, SBDAY]).toEqual(['u149', null])
  if (!how.startsWith('left')) await act(async () => { change(box) })
  await stands([REFUSED]); expect(JSON.stringify(INPUTS)).toBe(inputs); await untouched142()
})
it('...a box only held, nothing typed: no note', async () => {
  await onBoard(TO, null); await act(async () => { pastMidnight() }); await wait(); await stands()
})
it('...no move: a time typed is saved as ever; and so is one on 149\'s board, opened after midnight', async () => {
  for (const [typed, saved] of [['0333', '03:33'], ['0444', '04:44']]) {
    const box = await onBoard(TO, typed!); asABrowser(box); await act(async () => { box.blur() }); await wait()
    expect([takeOff(), box.isConnected ? box.value : saved, said()]).toEqual([saved, saved, []])
    if (UNIT === 'u142') { await act(async () => { pastMidnight() }); await wait(); expect([UNIT, takeOff()]).toEqual(['u149', '09:40']) }
  }
})

/* A TRAFFIC LINE HALF TYPED (the blind read of 23 Dec 26). Each key goes straight into the day, so the half-typed words went away with 142's week
   as if saved, with no history line and nothing said; back in 142 they stood on the line */
it.each([['half typed', '1 X HALF TYPED', [REFUSED]], ['only held', null, []]] as [string, string | null, string[]][])('a Traffic line %s at midnight: in neither squadron', async (_n, typed, notes) => {
  const w = DAYS[0].waves[0] as any
  await act(async () => { w.traffic = ['1 X OLD / A / B / C', '2 X STAYS']; notify() }); await wait(); of142 = now()
  await act(async () => { setAirKey('0|0'); notify() }); await wait()
  const box = $('#airBody [data-airi="0"]') as HTMLInputElement
  await act(async () => { box.focus(); if (typed) { box.value = typed; box.dispatchEvent(new Event('input', { bubbles: true })) } }); await wait()
  if (typed) expect((DAYS[0].waves[0] as any).traffic[0], 'the premise: in the day already').toBe(typed)
  await midnight(notes)
  await untouched142()
  expect((DAYS[0].waves[0] as any).traffic).toEqual(['1 X OLD / A / B / C', '2 X STAYS'])
})
