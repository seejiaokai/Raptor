// @vitest-environment jsdom
/* ADMIN → DISPLAY, "SQUADRON COLOURS" (step BL2 of the bell section — the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.13, §21.3, as its step-0 read states it,
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md F2, F6–F8, F12; his D2639, D2640, D2649, D2652 N2 a–e,
   D2731 Q1–Q3; the approved drawings docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g-d-display-crop.png,
   e3g-p-display-crop.png, e3g2-d-display-moved-crop.png).
   V39 — the page: "Display" in Admin's list for one whose bell can show more than one squadron, at its foot; one section,
         "Squadron colours", each squadron of his bell in the one order with its colour; a press opens Colour and
         Brightness and Save; the preview follows a slide before Save; Save, and the bell wears it.
   V40 — his alone: Hunter saves 149 green — Kestrel's and Saber's 149 stay gold; after Logout and a sign-in his is still
         green.
   V41 (the saved half) — a squadron he never saved keeps its starting colour beside one he did.
   V42 — the brightness slider's two ends: every place on it reads (CONTRAST_MIN against the hovered line); no warning
         for a colour equal to another squadron's (D2649).
   V43 — the gate: his own row only, by its one command, for an admin and a master admin alike; a squadron not in the
         store, a value not a colour or a removal refused; never an Undo step. Kestrel (one squadron) has no Display.
   V44 — Reset (his D3359, F7): at the press, kept at once, beside Save; greyed on the starting colour; never an Undo step.
   A slid colour at the doors — a squadron pick, the view switch, a bell line, Undo and Redo (his D3360, D3363): beside
   this file, in ui/msq-s3-display-doors.test.tsx (the whole app, the guard rail's row).
   Written after the code, not before it (the build report says so): on the code before the step the file cannot load —
   the page, its store and its gate did not exist.
   The world: three squadrons (test-support/msq-world.ts withThird). */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, cleanup, act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs, signOut, PID, mem } from '../test-support/msq-world'
import { NOTICES, type Notice } from '../state/notices'
import { colourOf, savedColours, lightRange, boxContrast, hexOfHsl, hslOfHex, CONTRAST_MIN, SQNCOL_PFX, START_COLOURS, cssRgb } from '../state/sqncolour'
import { saveSquadronColour, resetSquadronColour, displaySquadrons, displayHasSection } from '../state/displaycolours'
import { SETTINGS_ROW_PREFIXES } from '../state/people-settings-commit'
import { ownershipViolation } from '../state/perms'
import { notify } from '../state/store'
import { deriveActor } from '../command'
import { globalUndo } from '../undo'
import { setBellList } from './pops'
import { BellList } from './topbits'
import { AdminPage } from './AdminPage'
import { noteAtFor } from './guardnote'

withThird()
beforeEach(() => { NOTICES.length = 0 })
afterEach(() => { cleanup(); setBellList(false) })

const GOLD = '#D4AF37', ORANGE = '#F28C28', GREEN = '#2FB36D'
const $$ = (root: ParentNode, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)]
const worn = (el: Element | null | undefined) => (el && el.classList.contains('sqc') ? (el as HTMLElement).style.getPropertyValue('--sqc') : null)

let seq = 0
function line(to: string, u: string, part: any): Notice {
  const n = { id: 'dsp' + (++seq), to, by: null, at: Date.now() - 5000 + seq, iid: '', name: '', day: '2026-07-15', what: [part], u } as Notice
  NOTICES.push(n)
  return n
}
function openDisplay() {
  const page = render(<AdminPage />)
  const c = page.container
  const entry = $$(c, 'button.adm-cat').find(b => /Display/.test(b.textContent || ''))
  if (entry) act(() => { fireEvent.click(entry) })
  return { c, entry }
}
const rowOf = (c: ParentNode, num: string) => c.querySelector<HTMLElement>(`[data-testid="display-row-${num}"]`)!
const pressRow = (c: ParentNode, num: string) => act(() => { fireEvent.click(rowOf(c, num).querySelector('.dsp-rowbtn')!) })
const slide = (c: ParentNode, which: 'hue' | 'light', v: number) =>
  act(() => { fireEvent.change(c.querySelector(`[data-testid="display-${which}"]`)!, { target: { value: String(v) } }) })
const previewBox = (c: ParentNode, num: string) =>
  $$(c, '[data-testid="display-preview"] .bl-sqns button').find(b => b.textContent === num) ?? null

describe('V39 — the page (D2639, D2640; D2731 Q1–Q3)', () => {
  it('Saber (master admin): "Display" at the foot of Admin\'s list, its line "Squadron colours"; the page one section, 142 · 149 · 150 in its colours — 149 listed though switched off under Show (Q2)', () => {
    signInAs('saber')
    const { c, entry } = openDisplay()
    expect(entry, 'the entry is there').toBeTruthy()
    const names = $$(c, 'button.adm-cat .adm-cat-l').map(e => e.textContent)
    expect(names[names.length - 1], 'at the foot, under Data').toBe('Display')
    expect(entry!.querySelector('.adm-cat-s')!.textContent).toBe('Squadron colours')
    expect(c.querySelector('.adm-pane-head h3')!.textContent).toBe('Display')
    const page = c.querySelector('[data-testid="display-page"]')!
    expect($$(page, 'h4.adm-sub').map(h => h.textContent), 'one section and its preview').toEqual(['Squadron colours', 'Preview'])
    expect(page.querySelector('.dsp-lead')!.textContent).toBe('How each squadron looks on your bell. Only you see your colours.')
    expect($$(page, '.dsp-row').map(r => r.querySelector('.bl-sqn')!.textContent), 'home first, then by number').toEqual(['142', '149', '150'])
    expect($$(page, '.dsp-row').map(r => worn(r.querySelector('.bl-sqn'))), 'each in its colour').toEqual(START_COLOURS.map(cssRgb))
    expect(page.querySelector('[data-testid="display-hue"]'), 'nothing open until pressed').toBeNull()
  })
  it('a press on 149 opens Colour, Brightness and Save; a slide changes the row and the preview before Save; Save, and the bell wears it', () => {
    signInAs('saber')
    line(PID.saber, 'u142', { k: 'po', who: PID.ranger, o: 'overseas', acct: true })
    const { c } = openDisplay()
    pressRow(c, '149')
    const open = rowOf(c, '149')
    expect(open.classList.contains('open')).toBe(true)
    expect($$(open, '.mfield label').map(l => l.textContent)).toEqual(['Colour', 'Brightness'])
    const save = open.querySelector<HTMLButtonElement>('[data-testid="display-save"]')!
    expect(save.textContent).toBe('Save')
    expect(save.disabled, 'nothing to save before a slide').toBe(true)
    expect(worn(previewBox(c, '149')), 'the preview starts on gold').toBe(cssRgb(GOLD))
    const green = hslOfHex(GREEN)
    slide(c, 'hue', green.h)
    const slid = hexOfHsl({ ...hslOfHex(GOLD), h: green.h })
    expect(worn(rowOf(c, '149').querySelector('.bl-sqn')), 'the row follows the slide').toBe(cssRgb(slid))
    expect(worn(previewBox(c, '149')), 'the preview follows the slide, before Save').toBe(cssRgb(slid))
    expect(colourOf(PID.saber, 'u149'), 'nothing saved yet').toBe(GOLD)
    expect(save.disabled).toBe(false)
    act(() => { fireEvent.click(save) })
    expect(colourOf(PID.saber, 'u149'), 'saved').toBe(slid)
    cleanup()
    /* the bell itself — 149 switched on, two squadrons shown — wears it on its Show button */
    setBellList(true)
    const bell = render(<BellList />)
    const chip = (n: string) => $$(bell.container, '[data-testid="bell-show"] button').find(b => b.textContent === n)!
    act(() => { fireEvent.click(chip('149')) })
    expect(worn(chip('149'))).toBe(cssRgb(slid))
    expect(worn(chip('142')), '142 untouched').toBe(cssRgb(ORANGE))
  })
  it('Escape closes the open squadron, drops the slide and puts the keys back on its row; leaving for another Admin page drops it too', () => {
    signInAs('saber')
    const { c } = openDisplay()
    pressRow(c, '149')
    slide(c, 'hue', 120)
    act(() => { fireEvent.keyDown(c.querySelector('[data-testid="display-hue"]')!, { key: 'Escape' }) })
    expect(rowOf(c, '149').classList.contains('open')).toBe(false)
    expect(document.activeElement).toBe(rowOf(c, '149').querySelector('.dsp-rowbtn'))
    expect(worn(rowOf(c, '149').querySelector('.bl-sqn')), 'the slide dropped').toBe(cssRgb(GOLD))
    pressRow(c, '149')
    slide(c, 'hue', 120)
    act(() => { fireEvent.click($$(c, 'button.adm-cat').find(b => /Data/.test(b.textContent || ''))!) })
    act(() => { fireEvent.click($$(c, 'button.adm-cat').find(b => /Display/.test(b.textContent || ''))!) })
    expect(rowOf(c, '149').classList.contains('open'), 'closed on leaving').toBe(false)
    expect(colourOf(PID.saber, 'u149')).toBe(GOLD)
  })
  it('Kestrel (149\'s admin, one squadron on his bell): no Display at all — his list ends at Data (Q1); Hunter (Plan of 149): Display, 142 · 149', () => {
    signInAs('kestrel')
    expect(displayHasSection(PID.kestrel)).toBe(false)
    let { c } = openDisplay()
    expect($$(c, 'button.adm-cat .adm-cat-l').map(e => e.textContent)).toEqual(['Users', 'Squadrons', 'Squadron config', 'Data'])
    expect(c.querySelector('#admDisplay')).toBeNull()
    cleanup()
    signInAs('hunter')
    ;({ c } = openDisplay())
    expect($$(c, '.dsp-row').map(r => r.querySelector('.bl-sqn')!.textContent)).toEqual(['142', '149'])
  })
})

describe('V40 — his colours are his alone (D2652 N2 a)', () => {
  it('Hunter saves 149 green: Kestrel\'s and Saber\'s 149 stay gold; after Logout and a sign-in Hunter\'s is still green', () => {
    signInAs('hunter')
    expect(saveSquadronColour('u149', GREEN)).toBe(true)
    expect(colourOf(PID.hunter, 'u149')).toBe(GREEN)
    expect(colourOf(PID.kestrel, 'u149')).toBe(GOLD)
    expect(colourOf(PID.saber, 'u149')).toBe(GOLD)
    expect(Object.keys(mem).some(k => k.includes(`${SQNCOL_PFX}${PID.hunter}`)), 'a stored row of his own').toBe(true)
    signOut()
    signInAs('kestrel')
    expect(colourOf(PID.kestrel, 'u149')).toBe(GOLD)
    signOut()
    signInAs('hunter')
    expect(colourOf(PID.hunter, 'u149'), 'kept').toBe(GREEN)
    /* V41's saved half: the squadron he never saved keeps its start */
    expect(colourOf(PID.hunter, 'u142')).toBe(ORANGE)
  })
})

describe('V42 — the brightness slider stops just short of a colour that would not read (D2652 N2 d; D2649)', () => {
  it('for every hue, at the drawn colours\' strengths, every place between the two ends reads on its box', () => {
    for (const s of [0.65, 0.75, 0.89, 0.91]) {
      for (let h = 0; h < 360; h += 7) {
        const [lo, hi] = lightRange(h, s)
        expect(lo, `hue ${h}`).toBeLessThan(hi)
        for (let l = lo; l <= hi; l++) expect(boxContrast(hexOfHsl({ h, s, l })), `hue ${h}, lightness ${l}`).toBeGreaterThanOrEqual(CONTRAST_MIN)
      }
    }
  })
  it('the slider on the page has those ends; a colour slid onto 142\'s raises no warning', () => {
    signInAs('saber')
    const { c } = openDisplay()
    pressRow(c, '149')
    slide(c, 'hue', hslOfHex(ORANGE).h)
    const light = c.querySelector<HTMLInputElement>('[data-testid="display-light"]')!
    const [lo, hi] = lightRange(hslOfHex(ORANGE).h, hslOfHex(GOLD).s)
    expect([Number(light.min), Number(light.max)]).toEqual([lo, hi])
    const words = rowOf(c, '149').textContent || ''
    expect(words, 'only the labels, Save and Reset (D3359) — no warning').toBe('149ColourBrightnessSaveReset')
    expect(c.querySelector('[role="alert"]')).toBeNull()
  })
})

describe('V43 — the gate: his own row, by its one command; never an Undo step', () => {
  const env = (changes: any[], type: string): any => ({ seq: 1, at: '', origin: 'local', scope: { module: 'settings' }, type, actor: deriveActor(), changes })
  const put = (id: string, after: any, before: any = null) => ({ op: 'put', collection: 'settings', id, before, after })
  it('a master admin and an admin cannot write another man\'s colours; nobody writes his own under another command', () => {
    signInAs('saber')
    expect(ownershipViolation(env([put(`sqncol:${PID.hunter}`, { u149: GREEN })], 'display.colours'))).toMatch(/another person's squadron colours/)
    expect(ownershipViolation(env([put(`sqncol:${PID.saber}`, { u149: GREEN })], 'inputs.write'))).toMatch(/another person's squadron colours/)
    expect(ownershipViolation(env([put(`sqncol:${PID.saber}`, { u149: GREEN })], 'display.colours'))).toBeNull()
    signInAs('kestrel')
    expect(ownershipViolation(env([put(`sqncol:${PID.osprey}`, { u149: GREEN })], 'display.colours'))).toMatch(/another person's squadron colours/)
    signInAs('osprey')
    expect(ownershipViolation(env([put(`sqncol:${PID.ranger}`, { u142: GREEN })], 'display.colours')), 'a member too').toMatch(/another person's squadron colours/)
  })
  it('a squadron not in the store, a value not a colour, or a removal is refused', () => {
    signInAs('hunter')
    expect(ownershipViolation(env([put(`sqncol:${PID.hunter}`, { u999: GREEN })], 'display.colours'))).toMatch(/will not read/)
    expect(ownershipViolation(env([put(`sqncol:${PID.hunter}`, { u149: 'green' })], 'display.colours'))).toMatch(/will not read/)
    expect(ownershipViolation(env([put(`sqncol:${PID.hunter}`, [GREEN])], 'display.colours'))).toMatch(/will not read/)
    expect(ownershipViolation(env([{ op: 'delete', collection: 'settings', id: `sqncol:${PID.hunter}`, before: { u149: GREEN }, after: null }], 'display.colours'))).toMatch(/removed/)
    expect(ownershipViolation(env([put(`sqncol:${PID.hunter}`, { [third.u150]: GREEN, u142: ORANGE })], 'display.colours'))).toBeNull()
  })
  it('the top bar\'s Undo never takes a Save back (D2731 Q3d)', () => {
    signInAs('hunter')
    expect(saveSquadronColour('u149', GREEN)).toBe(true)
    globalUndo()
    expect(colourOf(PID.hunter, 'u149'), 'still green').toBe(GREEN)
  })
  it('the row is one the people-and-settings layer saves, spelled as the reader spells it; what Display lists is his bell\'s Show row', () => {
    expect((SETTINGS_ROW_PREFIXES as readonly string[]).includes(SQNCOL_PFX)).toBe(true)
    expect(displaySquadrons(PID.saber).map(s => s.num)).toEqual(['142', '149', '150'])
    expect(displaySquadrons(PID.kestrel)).toEqual([])
  })
})

/* V44 — RESET (his D3359, 5 Dec 26, card 123 A: "Reset puts that squadron back on its starting colour at the press — kept
   at once, on his bell at once, with no Save to press"; beside Save on the opened row, the plain button of the approved
   drawing e3g2; like Save never an Undo step, D2731 Q3d). Written before the code (red first). */
describe('V44 — Reset, at the press (D3359)', () => {
  const resetOf = (c: ParentNode) => rowOf(c, '149').querySelector<HTMLButtonElement>('[data-testid="display-reset"]')
  const saveOf = (c: ParentNode) => rowOf(c, '149').querySelector<HTMLButtonElement>('[data-testid="display-save"]')!
  it('Saber saved 149 green last week; he opens 149: Reset beside Save, the plain button after it; one press and 149 is gold again, kept, on his bell at once', () => {
    signInAs('saber')
    expect(saveSquadronColour('u142', '#3B82F6')).toBe(true)
    expect(saveSquadronColour('u149', GREEN)).toBe(true)
    const { c } = openDisplay()
    pressRow(c, '149')
    const acts = rowOf(c, '149').querySelector('.acc-acts')!
    expect($$(acts, 'button').map(b => b.textContent), 'Save, then Reset').toEqual(['Save', 'Reset'])
    expect(resetOf(c)!.className, 'the plain button, as drawn').toBe('abtn')
    expect(resetOf(c)!.disabled, 'a saved colour can be reset').toBe(false)
    act(() => { fireEvent.click(resetOf(c)!) })
    expect(colourOf(PID.saber, 'u149'), 'kept at the press, no Save').toBe(GOLD)
    expect(Object.keys(savedColours(PID.saber)), 'his own colour for 149 gone, 142\'s kept').toEqual(['u142'])
    expect(colourOf(PID.saber, 'u142'), '142 untouched').toBe('#3B82F6')
    expect(rowOf(c, '149').classList.contains('open'), 'the row stays open, as after Save').toBe(true)
    expect(worn(rowOf(c, '149').querySelector('.bl-sqn')), 'the row wears gold').toBe(cssRgb(GOLD))
    expect(worn(previewBox(c, '149')), 'the preview too').toBe(cssRgb(GOLD))
    expect(Number(c.querySelector<HTMLInputElement>('[data-testid="display-hue"]')!.value), 'the slider back on gold').toBe(hslOfHex(GOLD).h)
    expect(saveOf(c).disabled, 'nothing to save').toBe(true)
    expect(resetOf(c)!.disabled, 'nothing left to reset').toBe(true)
  })
  it('a slide not saved: Reset drops it and keeps the starting colour; on a squadron never changed and not slid, Reset is greyed', () => {
    signInAs('saber')
    const { c } = openDisplay()
    pressRow(c, '149')
    expect(resetOf(c)!.disabled, 'already on its starting colour').toBe(true)
    slide(c, 'hue', hslOfHex(GREEN).h)
    expect(resetOf(c)!.disabled, 'a slide can be reset').toBe(false)
    act(() => { fireEvent.click(resetOf(c)!) })
    expect(worn(rowOf(c, '149').querySelector('.bl-sqn')), 'the slide dropped').toBe(cssRgb(GOLD))
    expect(colourOf(PID.saber, 'u149')).toBe(GOLD)
    expect(saveOf(c).disabled).toBe(true)
    expect(resetOf(c)!.disabled).toBe(true)
  })
  it('a slide on top of a saved colour: Reset goes to the starting colour, not the saved one', () => {
    signInAs('hunter')
    expect(saveSquadronColour('u149', GREEN)).toBe(true)
    const { c } = openDisplay()
    pressRow(c, '149')
    slide(c, 'hue', 200)
    act(() => { fireEvent.click(resetOf(c)!) })
    expect(colourOf(PID.hunter, 'u149')).toBe(GOLD)
    expect(worn(rowOf(c, '149').querySelector('.bl-sqn'))).toBe(cssRgb(GOLD))
  })
  it('Reset is never an Undo step: the top bar\'s Undo does not bring green back (D2731 Q3d)', () => {
    signInAs('hunter')
    expect(saveSquadronColour('u149', GREEN)).toBe(true)
    expect(resetSquadronColour('u149')).toBe(true)
    expect(colourOf(PID.hunter, 'u149')).toBe(GOLD)
    globalUndo()
    expect(colourOf(PID.hunter, 'u149'), 'still gold').toBe(GOLD)
    expect(resetSquadronColour('u149'), 'nothing left to reset').toBe(false)
  })
})

/* BL2's walk (chat 299, 6 Dec 26 — walker A, C3; reproduced by the host): sliding the Colour through a hue whose readable
   stretch starts paler pushed the Brightness up to that stretch's end, and it stayed there when the Colour came back — 149
   slid to violet and back to gold's place ended a paler gold. The Brightness he chose is his: only what a hue cannot show
   is held back, and it returns as the Colour returns (D2652 N2 c — the row, the handles and the preview follow the slide). */
describe('V45 — the Brightness he chose comes back with the Colour (BL2 walk, C3)', () => {
  it('149 slid to violet and back to gold\'s place is gold again, the Brightness handle where it started', () => {
    signInAs('hunter')
    const { c } = openDisplay()
    pressRow(c, '149')
    const light = () => Number(c.querySelector<HTMLInputElement>('[data-testid="display-light"]')!.value)
    const gold = hslOfHex(GOLD)
    const before = light()
    const [loViolet] = lightRange(280, gold.s)
    expect(loViolet, 'violet\'s readable stretch starts paler than gold\'s brightness (the walk\'s case)').toBeGreaterThan(before)
    slide(c, 'hue', 280)
    expect(light(), 'at violet the handle shows the nearest it can').toBe(loViolet)
    slide(c, 'hue', gold.h)
    expect(light(), 'back at gold\'s place, the Brightness he had').toBe(before)
    expect(worn(rowOf(c, '149').querySelector('.bl-sqn')), 'the row gold again').toBe(cssRgb(hexOfHsl({ ...gold, l: before })))
  })
  it('a Brightness he moves at violet is the one he keeps', () => {
    signInAs('hunter')
    const { c } = openDisplay()
    pressRow(c, '149')
    const light = () => Number(c.querySelector<HTMLInputElement>('[data-testid="display-light"]')!.value)
    slide(c, 'hue', 280)
    const [lo, hi] = lightRange(280, hslOfHex(GOLD).s)
    const mid = Math.round((lo + hi) / 2)
    slide(c, 'light', mid)
    slide(c, 'hue', hslOfHex(GOLD).h)
    expect(light(), 'his own choice, not the old one').toBe(mid)
  })
})

/* BL2's three code reads (chat 299, 6 Dec 26 — Astra, a fresh Opus and a fresh Fable, each blind, all three): Display's
   preview drew the real bell's lines with their names (`bell-line-<id>`) and its list's look, earlier in the page than the
   bell itself, so the guard's "Blocked:" note for a refused bell line found the preview's copy and stood under it — or at
   the page's foot when Display was hidden behind another Admin page. */
describe('V47 — the guard\'s note for a bell line finds the real bell, never the preview (BL2 reads)', () => {
  it('Saber on Display with his bell open: one line of that name in the page, inside the bell; the note stands there', () => {
    signInAs('saber')
    const n = line(PID.saber, 'u142', { k: 'po', who: PID.ranger, o: 'overseas', acct: true })
    const page = render(<><AdminPage /><BellList /></>)
    const entry = $$(page.container, 'button.adm-cat').find(b => /Display/.test(b.textContent || ''))!
    act(() => { fireEvent.click(entry) })
    expect(page.container.querySelector('[data-testid="display-preview"]'), 'the preview is drawn').toBeTruthy()
    /* the bell opened last: a press anywhere outside its open list closes it (his D4258, in with main on 20 Dec 26) */
    act(() => { setBellList(true); notify() })
    const named = document.querySelectorAll(`[data-testid="bell-line-${n.id}"]`)
    expect(named.length, 'one line of that name — the bell\'s').toBe(1)
    expect(named[0]!.closest('[data-testid="bell-list"]'), 'inside the real bell').toBeTruthy()
    const at = noteAtFor('line', { line: n.id })
    expect(at.under(), 'under the bell\'s own line').toBe(named[0])
    expect((at as any).inside()?.getAttribute('data-testid'), 'inside the bell\'s own list').toBe('bell-list')
  })
})

/* BL2's walk (chat 299, 6 Dec 26 — walker A, C9 and C18; reproduced by the host): the press greys the button the keys were
   on, and the browser then drops the keys onto the page itself — Tab started again from the top bar, 26 stops back to the
   row. The keys stay in the open row: on its Colour slider (the keyboard rule — focus is never lost; design guide §2). */
describe('V46 — after Save and after Reset the keys stay in the open row (BL2 walk, C9, C18)', () => {
  it('Save, then Reset, each pressed from the keys: the keys land on the row\'s Colour slider', () => {
    signInAs('hunter')
    const { c } = openDisplay()
    pressRow(c, '149')
    slide(c, 'hue', 120)
    const save = rowOf(c, '149').querySelector<HTMLButtonElement>('[data-testid="display-save"]')!
    act(() => { save.focus(); fireEvent.click(save) })
    expect(document.activeElement, 'after Save').toBe(c.querySelector('[data-testid="display-hue"]'))
    const reset = rowOf(c, '149').querySelector<HTMLButtonElement>('[data-testid="display-reset"]')!
    act(() => { reset.focus(); fireEvent.click(reset) })
    expect(document.activeElement, 'after Reset').toBe(c.querySelector('[data-testid="display-hue"]'))
  })
})
