// @vitest-environment jsdom
/* KR'S FULL CHECK — the faults its walk and its three blind code reads found (chat A300's night, 6 Dec 26; the evidence
   sheet docs/handpass/2026-12-06-msq-s1-kr/README.md §10). Each test was written first and seen failing on f3fd5255c.

   FX1 — A BELL LINE THAT WILL OPEN NOTHING ENTERS NOTHING (the walk's W52; the fresh Fable's F1 and the fresh Opus's F3):
   Hunter on 149, an Input window open with typing, taps a 142 line about an input since deleted. Since his D2825 a line
   bringing another squadron closes what is open and drops the typing — "as within one squadron" — but a line that opens
   nothing brings nothing: entering 142 for it lost his words for a tap that showed him only "That input is gone". The
   squadron Plan line already asked first (U2 fix round 1, fix 7); now every line that opens nothing does — an input's line
   whose input is gone, a posting line whose man is gone, a line of a kind the bell does not know.

   The world: three squadrons (test-support/msq-world.ts withThird), Hunter 142's admin with Plan of 149 and View of 150;
   the kit of the guard's tests (test-support/msq-guard-testkit.ts). */
import { describe, it, expect, afterEach } from 'vitest'
import { withThird, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { INPEDIT, BELLLIST } from './pops'
import { NOTICES, type Notice } from '../state/notices'
import { clearToast } from './toast'
import { isUnread } from '../state/noticeseen'
import { INPUTS } from '../engine/inputs'
import { CURPAGE } from '../state/view'
import { watchSaves } from '../storage/savewait'
import { windowWithWords, drawerPick } from '../test-support/msq-guard-drops-kit'
import { askHook, rangerOn149 } from '../test-support/msq-guard-undo-kit'
import { act, fireEvent } from '@testing-library/react'
import { setPage } from '../state/view'
import { DRAWER, setTplEdit } from './pops'
import { storeBackend } from '../engine/hooks'
import { settle, saver, answeringSaver, note } from '../test-support/msq-guard-testkit'
import { $, OPEN, app, doing, press, tid, guardTeardown, topPick, named } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { await guardTeardown(); clearToast() })

const toasts = (): string[] => ((HOOKS.toast as any).mock?.calls ?? []).map((c: any[]) => String(c[0]))
async function tapLine(n: any) {
  NOTICES.push(n as Notice)
  await doing(() => {})
  if (!BELLLIST) await press($('#notifyBell'), 'the bell')
  expect(tid(`bell-line-${n.id}`), 'the line drawn in his bell').not.toBeNull()
  await press(tid(`bell-line-${n.id}`), 'the line')
}
async function onWithWindow() {
  await app('hunter')
  await topPick('u149')
  await OPEN.inputedit!.open()
  expect(named()).toBe('inputedit')
  return INPEDIT
}

/* FX3 — AN UNDO WHOSE LANDING BRINGS HIS OWN SQUADRON BACK (row 13 of the KR plan §5's table) ASKS "NOT SAVED" AND WAITS
   FOR A SAVE STILL GOING BEFORE IT CLOSES ANYTHING (the fresh Fable's F2): the Undo's own write is made between the door's
   first ask (stepPage, before the step) and the landing (on the step's notify). The landing closed his window first and
   only then looked at the save — so a save still going and then refused left him on 149 with his typing dropped, and a
   save refused in the same turn was closed and ENTERED under "Not saved". The order is the plan's §5: "Not saved" (2), a
   save still going waited for (3), only then the closing (6). A press during the wait dropping the landing is the
   reading R3 (his), not changed here. */
/* RE-POINTED IN CHAT 596, 25 Dec 26 (his D2593): each of these asked the engine on 149, which took Ranger's own 142 leave and brought
   142 back. That leave waits on 142 now, so no press and no engine reaches this landing: a belt, the hook and the landing asked
   of the same step (test-support/msq-guard-undo-kit.ts askHook), `write` standing in for the step's own write. The first two had
   also gone hollow since G1-4: the card stopped them before any landing, so nothing could close. They carry his answer now. */
const saverAfterWrite = (after: () => string) => {
  const subs = new Set<() => void>()
  let wrote = false
  const pm: any = { get status() { return wrote ? after() : 'saved' }, onStatus(fn: () => void) { subs.add(fn); return () => subs.delete(fn) }, flush: async () => {} }
  watchSaves(pm)
  return { write: () => { wrote = true }, tell: () => subs.forEach(f => f()) }
}
describe('FX3 — row 13 (a belt): the step\'s own save at its landing, asked before anything closes (Fable F2)', () => {
  afterEach(() => { watchSaves(null) })
  const DISCARD = { land: true, answer: ['inputdlg'] }
  it('refused in the same turn ("Not saved"): the squadron unchanged, his window not closed', async () => {
    const { other, step } = await rangerOn149(true)
    await windowWithWords(other)
    const s = saverAfterWrite(() => 'failed')
    expect(await askHook(step, 'undo', { ...DISCARD, write: s.write }), 'the hook lets it through: nothing had failed yet').toBeNull()
    expect(UNIT, '"Not saved" stops a squadron change until Retry (D2594)').toBe('u149')
    expect(INPEDIT, 'nothing closed under "Not saved"').not.toBeNull()
  })
  it('still going at the landing, then refused: nothing closed before the wait, and he stays on 149', async () => {
    const { other, step } = await rangerOn149(true)
    await windowWithWords(other)
    let st = 'saving'
    const s = saverAfterWrite(() => st)
    expect(await askHook(step, 'undo', { ...DISCARD, write: s.write })).toBeNull()
    expect(INPEDIT, 'a save still going is waited for BEFORE anything closes (the plan §5 steps 3 then 6)').not.toBeNull()
    st = 'failed'
    await doing(() => { s.tell() })
    expect(UNIT).toBe('u149')
    expect(INPEDIT, 'still nothing closed: the landing refused').not.toBeNull()
  })
  /* (re-pointed by his D3413, 137 A and 141 A — G1-4: an Undo that would close the Input window asks "Discard what you typed?"
     first, and that window asks at one change; so the card comes first, then his answer, then FX3's own order as before) */
  it('(control) still going, then saved: the landing comes — 142 on his Inputs, the window closed', async () => {
    const { leave, other, step } = await rangerOn149(true)
    await windowWithWords(other)
    let st = 'saving'
    const s = saverAfterWrite(() => st)
    expect(await askHook(step, 'undo', { land: true, write: s.write }), 'refused for now').toBeTruthy()
    expect(tid('discard-card'), 'the hook asks first: the landing would close the Input window holding words (his D3413 137 A, 141 A)').not.toBeNull()
    expect([UNIT, INPUTS.includes(leave)], 'nothing done while the card stands').toEqual(['u149', true])
    await press(tid('discard-stay'), 'Keep editing')
    expect(await askHook(step, 'undo', { ...DISCARD, write: s.write }), 'his answer: let through').toBeNull()
    expect([UNIT, INPEDIT?.iid], 'its landing waiting on the save still going').toEqual(['u149', other.iid])
    st = 'saved'
    await doing(() => { s.tell() })
    await doing(() => {})
    expect([UNIT, CURPAGE], 'landed').toEqual(['u142', 'inputs'])
    expect(INPEDIT, 'closed at the landing').toBeNull()
  })
})

/* FX4 — THE ☰ MENU CLOSES AFTER A PICK REFUSED LATE (the fresh Opus's F1; his D2627 A16, the KR plan's reading R7): the
   menu decided whether to close once, before the door; a pick refused only after its closing's own save failed (a box
   still being typed in, left by the door — on his iPhone a tap takes no focus, so the box is still the one typed in when
   ☰ → 149 is pressed) left the menu open over the "Not saved" band and its Retry. Every refused pick closes it. */
async function templateTypedAndWatched() {
  await app('hunter')
  await doing(() => { setPage('editsched'); setTplEdit(true) })
  const box = $('#tplModal .trow input.tm') as HTMLInputElement
  await act(async () => { box.focus(); fireEvent.focus(box); fireEvent.change(box, { target: { value: '0730' } }) })
  await settle()
  const s = answeringSaver()
  const impl: any = storeBackend.impl
  const set = impl.setItem
  impl.setItem = (k: string, v: string) => { set(k, v); if (k.includes('dutytpl')) s.change() }
  return { s, undo: async () => { impl.setItem = set; for (let i = 0; i < 4; i++) await s.answer(true) } }
}
describe('FX4 — the ☰ menu after a late "Not saved" refusal (Opus F1)', () => {
  afterEach(() => { saver.status = 'idle' })
  it('a pick from ☰ whose closing save fails: refused, the Retry note — and the ☰ menu closed (A16)', async () => {
    const { s, undo } = await templateTypedAndWatched()
    try {
      await drawerPick('u149')
      expect(DRAWER, 'the premise: a pick waiting on its save leaves the ☰ menu open').toBe(true)
      await s.answer(false)
      expect(UNIT, 'refused: 142 still in view').toBe('u142')
      expect(note(), 'the Retry note said').toMatch(/^Blocked: /)
      expect(DRAWER, 'the ☰ menu closed, as at every other refused pick (D2627 A16)').toBe(false)
    } finally { await undo() }
  })
  it('(control) the same save landing: 149 in view, the ☰ menu left open (D2384)', async () => {
    const { s, undo } = await templateTypedAndWatched()
    try {
      await drawerPick('u149')
      await s.answer(true)
      await doing(() => {})
      expect(UNIT).toBe('u149')
      expect(DRAWER, 'a pick that goes through leaves the menu open').toBe(true)
    } finally { await undo() }
  })
})

describe('FX1 — a bell line of another squadron that will open nothing enters nothing (W52; Fable F1, Opus F3)', () => {
  it('an input line whose input is gone: he stays on 149, his window and its words kept; the line read; "That input is gone"', async () => {
    const was = await onWithWindow()
    const n: any = { id: 'fx1a', to: PID.hunter, by: null, at: Date.now(), iid: 'no-such-input', name: 'x', day: '2026-07-15', what: [{ k: 'del' }], u: 'u142' }
    await tapLine(n)
    expect(UNIT, 'the squadron in view unchanged').toBe('u149')
    expect(INPEDIT, 'his window still open').toBe(was)
    expect(named(), 'still the open work').toBe('inputedit')
    expect(isUnread(NOTICES.find(x => x.id === 'fx1a')!), 'the line read').toBe(false)
    expect(toasts().slice(-1)[0]).toBe('That input is gone')
  })
  it('a posting line whose man is deleted: he stays on 149, his window kept; the line read, nothing said', async () => {
    const was = await onWithWindow()
    const pid = 'bane'   // Ranger, a 142 man
    ;(PEOPLE as any)[pid].deleted = true
    try {
      const n: any = { id: 'fx1b', to: PID.hunter, by: null, at: Date.now(), name: 'x', day: '2026-07-15', what: [{ k: 'po', who: pid, o: 'delete' }], u: 'u142' }
      await tapLine(n)
      expect(UNIT, 'the squadron in view unchanged').toBe('u149')
      expect(INPEDIT, 'his window still open').toBe(was)
      expect(isUnread(NOTICES.find(x => x.id === 'fx1b')!), 'the line read').toBe(false)
    } finally { delete (PEOPLE as any)[pid].deleted }
  })
})
