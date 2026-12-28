// @vitest-environment jsdom
/* A SHARED INPUT ON SCREEN: WHO MAY CHANGE IT, AND THE WARNING BEFORE IT IS DELETED ([ASTRA-LOOK-BACK-FAULTS] R7-1; the plan
   docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md §2a, §2b; the rule itself, by every door and past them:
   state/shareddelete-perms.test.ts). His rulings:
   D4239, D4492 — whoever filed it and a scheduler change or delete it, also after a scheduler added someone and after its
                  filer took himself out.
   D4760        — so does everyone named in it; in a shared leave, or with the members' switch off, he only takes himself out.
   D4347        — before a shared input is deleted a card names who it goes for, with "Take only me out" where the presser is in it;
                  the same card for a scheduler, and from the Delete key. (On the built app, at both sizes: e2e/inputs-shared-delete.spec.ts.)
   Saber (`stiff`) is the admin, Ranger (`bane`) the member signed in as `as('member')`, Hex (`rocky`) as `as('hex')`. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { globalRedo, globalUndo } from '../undo'
import { PEOPLE } from '../engine/people'
import { commitInput, draftOf } from './inputedit'
import { InputsPage } from './InputsPage'
import { FILING_OFF } from './inputedit'
import { InputEditor } from './InputWindow'
import { DocViewer } from './DocViewer'
import { initStore, notify, setSession, writeInputs } from '../state/store'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { setMe } from '../state/auth'
import { setMembersFile } from '../state/memberfile'
import { INPUTS, idsOf } from '../engine/inputs'
import { HOOKS, storeBackend } from '../engine/hooks'
import { initStore as lwInitStore, setRole as lwSetRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { lwHistInit } from '../leavewar/state/store'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetFloatWins } from './winorder'
import { setDocView, setInpEdit } from './pops'
import { oilAskPlan } from '../leavewar/sync'
import { setOilPlan } from '../state/inputgate-hook'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement, root: Root
const seed = JSON.stringify(INPUTS)
const said: string[] = []
const realToast = HOOKS.toast
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const tid = (id: string) => $(`[data-testid="${id}"]`)
const win = () => tid('win-inputedit')
const SABER = 'stiff', RANGER = 'bane', HEX = 'rocky', OUTLAW = 'casper', DRIFTER = 'slipway'
const live = (iid: string) => INPUTS.find((r: any) => r.iid === iid) as any
const inIt = (iid: string) => (live(iid) ? idsOf(live(iid)).map(String) : []) as string[]
const click = async (el: Element | null) => { expect(el, 'click target').toBeTruthy(); await act(async () => { (el as HTMLElement).click() }) }
let n = 0
const T0 = new Date('2026-09-01T08:00:00.000Z').getTime()
/* a shared input as it is kept (D756): Ranger's filing for these people, Outlaw put in by Saber where `added` */
const shared = async (people: string[], over: any = {}, added: string[] = []) => {
  const iid = 'sd' + (++n)
  const rec: any = { iid, type: 'Meeting', date: 'Oct 13', yr: 2026, allday: false, s: 600, e: 660, remarks: 'brief', mod: '2026-09-01', by: RANGER, at: T0, ...over }
  rec.people = [...people.map(p => ({ p, by: rec.by, at: T0 })), ...added.map(p => ({ p, by: SABER, at: T0 + 1 }))]
  await act(async () => { writeInputs(() => { INPUTS.push(rec) }); notify() })
  return iid
}
const openOn = async (iid: string) => act(async () => { setInpEdit(live(iid)); notify() })
const WHO = { admin: [SABER, 'admin'], member: [RANGER, 'main'], hex: [HEX, 'main'], outlaw: [OUTLAW, 'main'] } as const
const as = async (who: keyof typeof WHO) => act(async () => { setSession({ user: WHO[who][0], role: WHO[who][1] } as any); setMe(WHO[who][0]); notify() })
const switchOff = async () => { await as('admin'); await act(async () => { setMembersFile(false); notify() }) }

beforeEach(async () => {
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
  initStore()
  setSession({ user: SABER, role: 'admin' }); setMe(SABER)
  lwInitStore(memoryBackend()); lwSetRole('admin')
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 10 })
  said.length = 0; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<><InputsPage /><InputEditor /><DocViewer /></>) })
  await act(async () => { setCalMonth({ y: 2026, m: 10 }); notify() })
})
afterEach(async () => {
  await act(async () => { setDocView(null); setInpEdit(null); root.unmount() })
  HOOKS.toast = realToast
  host.remove(); _resetFloatWins()
})

describe('its window, for whoever may change it and whoever may not (D4239, D4492)', () => {
  it('its filer, after a scheduler has added Hex, and Hex himself: Save and Delete, no refusal at the foot; a man not in it reads it (D4760, D4761)', async () => {
    const id = await shared([RANGER, DRIFTER], {}, [HEX])
    for (const who of ['member', 'hex'] as const) {
      await as(who); await openOn(id)
      expect([!!$('#inpEditSave'), !!$('#inpEditDel'), tid('inped-ro')], who).toEqual([true, true, null])
    }
    await as('outlaw'); await openOn(id)
    expect([$('#inpEditSave'), $('#inpEditDel'), tid('inped-takeout')]).toEqual([null, null, null])
    expect(tid('inped-ro')!.textContent).toBe('Only the people named in it or an admin can change this.')
  })
  it('its filer no longer in it, a scheduler’s man among those left: still Save and Delete (D4492)', async () => {
    const id = await shared([HEX], {}, [OUTLAW])
    await as('member'); await openOn(id)
    expect([!!$('#inpEditSave'), !!$('#inpEditDel'), tid('inped-ro'), tid('inped-takeout')]).toEqual([true, true, null, null])
  })
  it('a scheduler made it LL: the filer and Hex read why, the form read only, "Take me out" there for both — the switch off too (D4345, D655)', async () => {
    const id = await shared([RANGER, HEX], { type: 'LL', allday: true, s: undefined, e: undefined }, [OUTLAW])
    for (const off of [false, true]) {
      if (off) await switchOff()
      for (const who of ['member', 'hex'] as const) {
        await as(who); await openOn(id)
        expect([$('#inpEditSave'), $('#inpEditDel')], who).toEqual([null, null])
        expect(tid('inped-ro')!.textContent).toBe('This is LL, so only an admin can change it for everyone.')
        expect(tid('inped-takeout'), who).toBeTruthy()
      }
    }
    await as('member'); await openOn(id)
    await click(tid('inped-takeout')); await click(tid('inped-takeout-yes'))
    expect([inIt(id), live(id).by, win()]).toEqual([[HEX, OUTLAW], RANGER, null])
  })
  it('the switch off: Hex reads what its filer reads, not that Ranger can change it (D4345, D731 (8))', async () => {
    const id = await shared([RANGER, HEX])
    await switchOff()
    for (const who of ['member', 'hex'] as const) { await as(who); await openOn(id); expect(tid('inped-ro')!.textContent, who).toBe(FILING_OFF) }
  })
  it('the document viewer offers "Edit input" to whoever may change it: its filer, one named in it, an admin; never a man not in it (D655, D4760)', async () => {
    const id = await shared([HEX, DRIFTER])
    for (const [who, offered] of [['member', true], ['hex', true], ['outlaw', false], ['admin', true]] as const) {
      await as(who); await act(async () => { setDocView({ row: live(id) }); notify() })
      expect(tid('docview-placed') || $('#docViewDone'), 'the viewer is up').toBeTruthy()
      expect(!!$('#docViewEdit'), who).toBe(offered)
    }
  })
})

/* the two doors, as one: the window's Delete, and Delete (or Backspace) on the opened day's line. Each: raise the card; its parts */
const key = async (el: Element, k: string) => act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
const line = (iid: string) => $(`[data-testid^="idy-row-"][data-popiid="${iid}"] [data-testid="idy-open"]`)!
const DOORS = [
  { name: 'the window’s Delete', ids: ['inped-delall', 'inped-delall-yes', 'inped-delall-me', 'inped-delall-no'],
    ask: async (iid: string) => { await openOn(iid); await click($('#inpEditDel')) } },
  { name: 'the Delete key on the opened day', ids: ['idy-ask', 'idy-del-yes', 'idy-del-me', 'idy-del-no'],
    ask: async (iid: string) => { if (!tid('idy-list')) await key($('[data-icday="2026-10-13"]')!, 'Enter'); await key(line(iid), 'Delete') } },
] as const
const parts = (d: typeof DOORS[number]) => { const c = tid(d.ids[0]); return c && [c.querySelector('.askcard-q')!.textContent, c.querySelector('.askcard-sub')?.textContent ?? '', [...c.querySelectorAll('button')].map(b => b.textContent)] }
const THREE = ['Delete', 'Take only me out', 'Keep'], TWO = ['Delete', 'Keep']

for (const d of DOORS) describe(`the warning before a shared input is deleted: ${d.name} (D4347)`, () => {
  it('names everyone A to Z, "you" last, for the filer a scheduler added someone to; for the scheduler too; "Take only me out" only for a man in it', async () => {
    const id = await shared([RANGER, HEX, 'ammo'], {}, [OUTLAW])
    const az = ['ammo', OUTLAW, HEX].map(p => PEOPLE[p].cs as string).sort((a, b) => a.localeCompare(b))
    await as('member'); await d.ask(id)
    expect(parts(d)).toEqual(['Delete this input for all 4 people?', `${az[0]}, ${az[1]}, ${az[2]} and you`, THREE])
    expect(document.activeElement, 'the first focus is on Keep').toBe(tid(d.ids[3]))
    await click(tid(d.ids[3]))
    expect([tid(d.ids[0]), inIt(id).length], 'Keep: nothing gone').toEqual([null, 4])
    await as('admin'); await d.ask(id)
    const all = [...az, 'Ranger'].sort((a, b) => a.localeCompare(b))
    expect(parts(d)).toEqual(['Delete this input for all 4 people?', `${all.slice(0, 3).join(', ')} and ${all[3]}`, TWO])
  })
  it('two people read "both people"; with ALL AVAIL or ALL it says who stands beside it, and who has no name to go under it', async () => {
    const say = async (people: string[], over: any = {}) => { const id = await shared(people, over); await d.ask(id); const p = parts(d); await click(tid(d.ids[3])); return p }
    await as('member')
    expect(await say([RANGER, HEX])).toEqual(['Delete this input for both people?', 'Hex and you', THREE])
    expect(await say([RANGER, HEX, OUTLAW, 'allavail'])).toEqual(['Delete this input for 3 people and ALL AVAIL?', 'Hex, Outlaw, ALL AVAIL and you', THREE])
    expect(await say([RANGER, HEX, 'all'])).toEqual(['Delete this input for 2 people and ALL?', 'Hex, ALL and you', THREE])
    expect(await say([RANGER, 'allavail'])).toEqual(['Delete this input for you and ALL AVAIL?', '', THREE])
    await as('admin')
    expect(await say([RANGER, HEX, OUTLAW, 'allavail'])).toEqual(['Delete this input for 3 people and ALL AVAIL?', 'Hex, Outlaw, Ranger and ALL AVAIL', TWO])
    expect(await say([RANGER, 'all'])).toEqual(['Delete this input for Ranger and ALL?', '', TWO])
  })
  it('Delete takes it for everyone in one step and says for how many; Undo brings it back whole, Redo takes it again', async () => {
    const id = await shared([RANGER, HEX], {}, [OUTLAW]), was = JSON.stringify(live(id))
    await as('member'); await d.ask(id); said.length = 0
    await click(tid(d.ids[1]))
    expect([live(id), said]).toEqual([undefined, ['Input deleted for 3 people']])
    await act(async () => { globalUndo(); notify() })
    expect(JSON.stringify(live(id))).toBe(was)
    await act(async () => { globalRedo(); notify() })
    expect(live(id)).toBeUndefined()
    const two = await shared([RANGER, 'allavail']); await d.ask(two); said.length = 0
    await click(tid(d.ids[1]))
    expect(said, 'the presser is "you", not his own name').toEqual(['Input deleted for you and ALL AVAIL'])
  })
  it('"Take only me out" takes the filer out at once: he stays its filer, the others stay; Undo puts him back (D4492)', async () => {
    const id = await shared([RANGER, HEX], {}, [OUTLAW]), was = JSON.stringify(live(id))
    await as('member'); await d.ask(id); said.length = 0
    await click(tid(d.ids[2]))
    expect([inIt(id), live(id).by, said, win(), tid(d.ids[0])]).toEqual([[HEX, OUTLAW], RANGER, ['You are out of this input'], null, null])
    await d.ask(id)
    expect(parts(d), 'out of it, he may still delete it').toEqual(['Delete this input for both people?', 'Hex and Outlaw', TWO])
    await click(tid(d.ids[3]))
    await act(async () => { globalUndo(); notify() })
    expect(JSON.stringify(live(id))).toBe(was)
  })
  it('out of an input ALL AVAIL (or ALL) stays in, he is told it still counts him; one of the ground crew, whom it never counts, is not', async () => {
    for (const [ph, name] of [['allavail', 'ALL AVAIL'], ['all', 'ALL']]) {
      const id = await shared([RANGER, HEX, ph])
      await as('member'); await d.ask(id); said.length = 0
      await click(tid(d.ids[2]))
      expect(said).toEqual([`Your name is off this input. ${name} still counts you when you are free.`])
      expect(inIt(id)).toEqual([HEX, ph])
    }
    const id = await shared([RANGER, HEX, 'allavail'])
    await d.ask(id); said.length = 0
    PEOPLE[RANGER].pers = true
    try { await click(tid(d.ids[2])) } finally { delete PEOPLE[RANGER].pers }
    expect(said).toEqual(['You are out of this input'])
  })
  it('a man who is SANS on the input’s day is told ALL AVAIL (or ALL) counts him only when he is free and on the programme (D2329); one SANS from a later day, as anyone', async () => {
    const out = async (over: Record<string, unknown>, ph = 'allavail') => {
      const id = await shared([RANGER, HEX, ph])
      await as('member'); await d.ask(id); said.length = 0
      Object.assign(PEOPLE[RANGER], over)
      try { await click(tid(d.ids[2])) } finally { for (const k of Object.keys(over)) delete PEOPLE[RANGER][k] }
      expect(inIt(id)).toEqual([HEX, ph])
      return said.join(' | ')
    }
    const only = (name: string) => `Your name is off this input. ${name} counts you only when you are free and on the programme that day.`
    expect(await out({ san: true })).toBe(only('ALL AVAIL'))
    expect(await out({ san: true }, 'all')).toBe(only('ALL'))
    expect(await out({ san: true, sanFrom: '2026-10-13' }), 'SANS from that very day').toBe(only('ALL AVAIL'))
    expect(await out({ san: true, sanFrom: '2026-10-14' })).toBe('Your name is off this input. ALL AVAIL still counts you when you are free.')
  })
  it('the people change behind the card: it closes, and nothing is deleted; Escape is Keep', async () => {
    const id = await shared([RANGER, HEX])
    await as('member'); await d.ask(id)
    await as('admin'); await act(async () => { commitInput(live(id), draftOf(live(id)), [RANGER, HEX, OUTLAW]); notify() })
    expect([tid(d.ids[0]), inIt(id)]).toEqual([null, [RANGER, HEX, OUTLAW]])
    await as('member'); await d.ask(id)
    expect(parts(d)![0]).toBe('Delete this input for all 3 people?')
    await key(document.activeElement!, 'Escape')
    expect([tid(d.ids[0]), inIt(id).length]).toEqual([null, 3])
  })
  it('the switch goes off behind the card: Delete is refused in words and never becomes a take-out; "Take only me out" still takes only him out', async () => {
    const id = await shared([RANGER, HEX, OUTLAW])
    await as('member'); await d.ask(id)
    await switchOff(); await as('member'); said.length = 0
    await click(tid(d.ids[1]))
    expect([inIt(id).length, said]).toEqual([3, [FILING_OFF]])
    await as('admin'); await act(async () => { setMembersFile(true); notify() }); await as('member')
    await d.ask(id); await switchOff(); await as('member'); said.length = 0
    await click(tid(d.ids[2]))
    expect([inIt(id), said]).toEqual([[HEX, OUTLAW], ['You are out of this input']])
  })
})

describe('typing not saved, at the window’s card (D4347)', () => {
  const type = async (sel: string, v: string) => act(async () => {
    const el = $(sel) as HTMLInputElement
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  it('Delete drops it with the input', async () => {
    const id = await shared([RANGER, HEX])
    await as('member'); await openOn(id); await type('#inpEditRmk', 'late change')
    await click($('#inpEditDel')); await click(tid('inped-delall-yes'))
    expect([live(id), win()]).toEqual([undefined, null])
  })
  it('"Take only me out" keeps the window and his words, says nothing of his own press as a change behind him; Save writes them and does not put him back', async () => {
    const id = await shared([RANGER, HEX, OUTLAW])
    await as('member'); await openOn(id); await type('#inpEditRmk', 'late change'); said.length = 0
    await click($('#inpEditDel')); await click(tid('inped-delall-me'))
    expect(said).toEqual(['You are out of this input'])
    expect([inIt(id), live(id).remarks, ($('#inpEditRmk') as HTMLInputElement).value]).toEqual([[HEX, OUTLAW], 'brief', 'late change'])
    expect(tid('inped-delall')).toBeNull()
    await click($('#inpEditSave'))
    expect([inIt(id), live(id).remarks, live(id).by, win()]).toEqual([[HEX, OUTLAW], 'late change', RANGER, null])
    await act(async () => { globalUndo(); globalUndo(); notify() })
    expect([inIt(id), live(id).remarks], 'two presses, two steps').toEqual([[RANGER, HEX, OUTLAW], 'brief'])
  })
  it('a change of someone else’s after it is still said', async () => {
    const id = await shared([RANGER, HEX, OUTLAW])
    await as('member'); await openOn(id); await type('#inpEditRmk', 'late change')
    await click($('#inpEditDel')); await click(tid('inped-delall-me')); said.length = 0
    await act(async () => { setSession({ user: SABER, role: 'admin' } as any); setMe(SABER); commitInput(live(id), draftOf(live(id)), [HEX]); notify() })
    expect(said.join(' ')).toContain('Changed while this window was open: people — Outlaw taken off')
  })
  it('people picked and not saved: the card names the input as saved, and "Take only me out" saves none of them; they stay picked', async () => {
    const id = await shared([RANGER, HEX, OUTLAW])
    await as('member'); await openOn(id)
    await click(tid('pp')!.querySelector(`[data-pp="${HEX}"]`))
    await click($('#inpEditDel'))
    expect(tid('inped-delall')!.textContent).toContain('Hex, Outlaw and you')
    await click(tid('inped-delall-me'))
    expect([inIt(id), !!win()]).toEqual([[HEX, OUTLAW], true])
    await click($('#inpEditSave'))
    expect(inIt(id), 'his own Save then writes his pick').toEqual([OUTLAW])
  })
  it('he had un-picked everyone but himself: once he is out, the window is for whoever the input still holds, never for nobody', async () => {
    const id = await shared([RANGER, HEX])
    await as('member'); await openOn(id)
    await click(tid('pp')!.querySelector(`[data-pp="${HEX}"]`))
    await click($('#inpEditDel')); await click(tid('inped-delall-me'))
    expect([inIt(id), !!win()]).toEqual([[HEX], true])
    said.length = 0; await click($('#inpEditSave'))
    expect([inIt(id), live(id).by, said.filter(s => /Pick|Changed while/.test(s))]).toEqual([[HEX], RANGER, []])
  })
  /* the same input's window open beside the opened day: the day said nothing of what the press would cost him (Astra's read of 29 Dec 26) */
  const both = async (who: keyof typeof WHO, people: string[], over: any = {}) => {
    const id = await shared(people, over)
    await as(who); await key($('[data-icday="2026-10-13"]')!, 'Enter'); await openOn(id)
    return id
  }
  const LOST = 'Your unsaved changes will be lost.'
  it('from the opened day, that input’s window open: one who loses the right is told what he loses, and the window goes with him (D4761)', async () => {
    const id = await both('hex', [HEX, OUTLAW, DRIFTER]); await type('#inpEditRmk', 'Bring ID')
    await key(line(id), 'Delete')
    expect(parts(DOORS[1])).toEqual(['Delete this input for all 3 people?', 'Drifter, Outlaw and you' + LOST, THREE])
    said.length = 0; await click(tid('idy-del-me'))
    expect([inIt(id), live(id).remarks, win(), said]).toEqual([[OUTLAW, DRIFTER], 'brief', null, ['You are out of this input']])
  })
  it('…one who keeps the right is not, and his window and his words stay for his own Save (D4347)', async () => {
    const id = await both('member', [RANGER, HEX, OUTLAW]); await type('#inpEditRmk', 'Bring ID')
    await key(line(id), 'Delete'); expect(parts(DOORS[1])![1]).toBe('Hex, Outlaw and you')
    said.length = 0; await click(tid('idy-del-me'))
    expect([inIt(id), said, ($('#inpEditRmk') as HTMLInputElement).value]).toEqual([[HEX, OUTLAW], ['You are out of this input'], 'Bring ID'])
    await click($('#inpEditSave')); expect([inIt(id), live(id).remarks]).toEqual([[HEX, OUTLAW], 'Bring ID'])
  })
  it('…nothing typed, or the window another input’s: no such line, and the other window is left alone', async () => {
    const other = await shared([HEX, OUTLAW]), id = await both('hex', [HEX, OUTLAW, DRIFTER])
    await key(line(id), 'Delete'); expect(parts(DOORS[1])![1]).toBe('Drifter, Outlaw and you'); await click(tid('idy-del-no'))
    await openOn(other); await type('#inpEditRmk', 'Bring ID')
    await key(line(id), 'Delete'); expect(parts(DOORS[1])![1]).toBe('Drifter, Outlaw and you')
    await click(tid('idy-del-me'))
    expect([inIt(id), inIt(other), ($('#inpEditRmk') as HTMLInputElement).value]).toEqual([[OUTLAW, DRIFTER], [HEX, OUTLAW], 'Bring ID'])
  })
  it('…its "Delete" is that window’s own, for several, for an admin not in it, for one person’s: the one note, never that somebody else removed it', async () => {
    for (const [who, people, note] of [['hex', [HEX, OUTLAW, DRIFTER], 'Input deleted for 3 people'], ['admin', [HEX, OUTLAW], 'Input deleted for 2 people'], ['hex', [HEX], 'Input deleted']] as const) {
      await as('admin'); const id = await both(who, [...people]); await type('#inpEditRmk', 'Bring ID')
      await key(line(id), 'Delete'); said.length = 0; await click(tid('idy-del-yes'))
      expect([live(id), win(), said], note).toEqual([undefined, null, [note]])
    }
  })
  it('…the day’s other question, in a shared leave, by the same rule: nothing of his can be unsaved there, and the window he only read goes with him', async () => {
    const id = await both('hex', [HEX, OUTLAW], { type: 'LL', allday: true, s: undefined, e: undefined })
    await key(line(id), 'Delete'); expect(parts(DOORS[1])).toEqual(['Take yourself out of this input?', '', ['Take me out', 'Stay in']])
    said.length = 0; await click(tid('idy-del-yes'))
    expect([inIt(id), win(), said]).toEqual([[OUTLAW], null, ['You are out of this input']])
  })
})

/* Astra's second read of 28 Dec 26: the window counted people to choose its save, so one man picked for the one man left went to the
   one-person hand-over, a scheduler's alone */
it('on the opened day, a click on the warning’s names opens nothing under it: the warning stays, the input as it was (D4347)', async () => {
  const id = await shared([RANGER, HEX])
  await as('member'); await DOORS[1].ask(id)
  await click(tid('idy-ask')!.querySelector('.askcard-sub'))
  expect([win(), !!tid('idy-ask'), inIt(id)]).toEqual([null, true, [RANGER, HEX]])
})

describe('one man for another in the people picker, by whoever may change its list (D4239, D4492, D763)', () => {
  const MOVED = 'Only a scheduler can move an input to another person'
  const face = (p: string) => click(tid('pp')!.querySelector(`[data-pp="${p}"]`))
  const swap = async (from: string, to: string) => { if (!tid('pp')!.querySelector('[data-pp]')) await click(tid('pp-several')); await face(to); await face(from) }
  it('Outlaw picked for Hex, then "Take only me out", then Save: his pick is written, he stays its filer, one Undo a press', async () => {
    const id = await shared([RANGER], {}, [HEX])
    await as('member'); await openOn(id); await swap(HEX, OUTLAW)
    await click($('#inpEditDel')); await click(tid('inped-delall-me'))
    expect([inIt(id), !!win()]).toEqual([[HEX], true])
    said.length = 0; await click($('#inpEditSave'))
    expect([inIt(id), live(id).by, win(), said.includes(MOVED)]).toEqual([[OUTLAW], RANGER, null, false])
    await act(async () => { globalUndo(); notify() }); expect(inIt(id)).toEqual([HEX])
    await act(async () => { globalUndo(); notify() }); expect(inIt(id)).toEqual([RANGER, HEX])
  })
  it('the same on the input opened afresh, holding only Hex', async () => {
    const id = await shared([HEX])
    await as('member'); await openOn(id); await swap(HEX, OUTLAW)
    await click($('#inpEditSave'))
    expect([inIt(id), live(id).by, win()]).toEqual([[OUTLAW], RANGER, null])
  })
  for (const [was, oil] of [['not answered', undefined], ['answered No for the last man', { '2026-10-17': 0 }]] as const) it(`on a Saturday, ${was}: the OIL question is asked for the new man and the Save keeps its answer (D762)`, async () => {
    const id = await shared([DRIFTER], { type: 'Duty', date: 'Oct 17', ...(oil ? { oil } : {}) })
    await as('member'); await openOn(id); await swap(DRIFTER, HEX); said.length = 0
    await click($('#inpEditSave'))
    expect([inIt(id), !!tid('oilconf')], 'asked, nothing saved yet').toEqual([[DRIFTER], true])
    await click(tid('oil-yes'))
    /* (the save check prices an answer by this body, which the running app wires with the Leave War: leavewar/sync.ts) */
    setOilPlan(oilAskPlan); try { await click(tid('oilconf-save')) } finally { setOilPlan(null) }
    expect([inIt(id), live(id).by, live(id).oil, win(), tid('oilconf'), said.includes(MOVED)]).toEqual([[HEX], RANGER, { '2026-10-17': 0.5 }, null, null, false])
  })
  for (const [by, name] of [[RANGER, 'himself'], [SABER, 'Saber']] as const) it(`his own one-person input, filed by ${name}, is never handed on so: a scheduler moves it`, async () => {
    const id = await shared([RANGER], { by })
    await as('member'); await openOn(id); await swap(RANGER, OUTLAW); said.length = 0
    await click($('#inpEditSave'))
    expect([inIt(id), live(id).by, !!win(), said]).toEqual([[RANGER], by, true, [MOVED]])
  })
  /* (a list of people is asked of the kinds he may file for others alone; before, he was told to take out people who were not picked) */
  for (const kind of ['ATT C', 'LL']) it(`himself for Hex with the kind made ${kind}, a man’s own: only a scheduler can do it (D655)`, async () => {
    const id = await shared([HEX])
    await as('member'); await openOn(id); await swap(HEX, RANGER)
    const s = $('#inpEditType') as HTMLSelectElement
    await act(async () => { s.value = kind; s.dispatchEvent(new Event('change', { bubbles: true })) })
    said.length = 0; await click($('#inpEditSave'))
    /* (such a kind asks for its document first, as every one-person save of it does) */
    if (tid('docconf-nodoc')) await click(tid('docconf-nodoc'))
    expect([inIt(id), live(id).type, !!win(), said]).toEqual([[HEX], 'Meeting', true, [MOVED]])
  })
  it('a scheduler’s one man for another stays the hand-over: Outlaw’s, filed by him now (D759 (7))', async () => {
    const id = await shared([RANGER])
    await as('admin'); await openOn(id); await swap(RANGER, OUTLAW)
    await click($('#inpEditSave'))
    expect([inIt(id), live(id).by, win()]).toEqual([[OUTLAW], SABER, null])
  })
})

/* the walk of 28 Dec 26: carried to the schedule, the window said "The person and the dates are changed on the Inputs page." under a people
   picker that works and saves */
describe('the foot of the window carried to the schedule says only what is changed elsewhere (D654, D4239, D4492)', () => {
  const foot = () => $('.inped-hint')?.textContent
  const toSchedule = async () => act(async () => { setPage('viewsched'); notify() })
  it('whoever may change its list: "The dates are changed on the Inputs page.", and the picker there does save; in it or not', async () => {
    for (const people of [[RANGER, HEX], [HEX, DRIFTER]]) {
      const id = await shared(people, { type: 'Duty' })
      await as('member'); await openOn(id); await toSchedule()
      expect([!!tid('pp'), foot()]).toEqual([true, 'The dates are changed on the Inputs page.'])
      await click(tid('pp')!.querySelector(`[data-pp="${OUTLAW}"]`)); await click($('#inpEditSave'))
      expect(inIt(id)).toEqual([...people, OUTLAW])
      await act(async () => { setPage('inputs'); notify() })
    }
  })
  it('as before: whoever may not reads the old words', async () => {
    const id = await shared([RANGER, HEX], { type: 'Duty' })
    await as('outlaw'); await openOn(id); await toSchedule()
    expect([$('#inpEditSave'), foot()]).toEqual([null, 'The person and the dates are changed on the Inputs page.'])
  })
  it('…and so does he over his own one-person input, whose person he may not change: no picker is drawn there', async () => {
    const own = await shared([RANGER], { type: 'Duty' })
    await as('member'); await openOn(own); await toSchedule()
    expect([tid('pp'), foot()]).toEqual([null, 'The person and the dates are changed on the Inputs page.'])
  })
})

describe('the inputs the warning is not for (D792, D4347)', () => {
  it('from the window one person’s, and one for ALL AVAIL alone, go at once; the key keeps its own question for them', async () => {
    for (const people of [[RANGER], ['allavail']]) {
      const id = await shared(people)
      await as('member'); await DOORS[1].ask(id)
      expect(parts(DOORS[1])).toEqual(['Delete this input?', '', TWO])
      await click(tid('idy-del-no'))
      await openOn(id); await click($('#inpEditDel'))
      expect([live(id), tid('inped-delall')]).toEqual([undefined, null])
    }
  })
  /* (asked by the key of whoever is in it but may not delete it: since his D4760, 29 Dec 26, with the members' switch off, or in a
     shared leave. Until then of everyone in it who did not file it) */
  it('a man in it who may not delete it, the switch off: the key asks "Take yourself out of this input?", as the window does, and says the same after (D4760)', async () => {
    const id = await shared([RANGER, HEX, 'allavail'])
    await switchOff(); await as('hex'); await DOORS[1].ask(id)
    expect(parts(DOORS[1])).toEqual(['Take yourself out of this input?', '', ['Take me out', 'Stay in']])
    said.length = 0; await click(tid('idy-del-yes'))
    expect([inIt(id), said]).toEqual([[RANGER, 'allavail'], ['Your name is off this input. ALL AVAIL still counts you when you are free.']])
  })
})
