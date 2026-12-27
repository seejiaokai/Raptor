// @vitest-environment jsdom
/* The Logic tab — the tfin B50/B52 page assertions, driven through React:
   read-only rendering from the live engine objects, the documentation
   guards, search, the filter, and the admin edit flow.
   REWRITTEN 15 Oct 26 with the page (owner D928 — built as drawn; D929-D933): a Settings part and a Checks part. The
   guards keep their purpose in the new shape: every setting is on the page or named as left off it (LG_HIDDEN); every
   warning code is a check row (data-code); every number follows its setting (D932). Two guards went with what they
   guarded: the absence-type list (it lives on the Inputs page's "?" legend, whose own guard in inputs.test stays) and
   "a setting quoted on two rows" (the duplicates went, D928). */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import { VCONF, SHIFT_HARD, RULE_SPEC, RULE_STD, ruleFmt, ruleParse, rulesOffCount, rulesReset } from '../engine/rules'
import { WCODE, validate, lgFired } from '../engine/validate'
import { WAVE_BUILTIN, kindNote } from '../engine/wavetpl'
import { setLgEdit } from '../state/auth'
import { LG_HIDDEN, lgChecks, lgChkName, lgSettings } from './logic-html'
import { store, storeBackend } from '../engine/hooks'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
/* (the Filter's menu is drawn on the page, not in the bar: ui/hang.ts) */
const $ = (sel: string) => (sel.startsWith('#lgFilters') ? document : host).querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...host.querySelectorAll(sel)] as HTMLElement[]
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
const text = () => $('#lgBody').textContent || ''
const setRow = (k: string) => $$('#lgBody .lgset').find(r => (r.dataset.lgkey || '').split(' ').includes(k))!

beforeAll(async () => {
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click($$('.nav a[data-page]').find(a => a.dataset.page === 'logic')!)
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})

describe('the Logic tab, read-only (tfin B50)', () => {
  it('the Logic page exists and renders its two parts: the settings, then the checks', () => {
    expect($('#page-logic')).toBeTruthy()
    const parts = $$('#lgBody .lgpart')
    expect(parts.map(p => p.id)).toEqual(['lgSettings', 'lgChecks'])
    expect($$('#lgSettings .lgset').length).toBeGreaterThanOrEqual(15)
    expect($$('#lgChecks .lgchk').length).toBeGreaterThanOrEqual(40)
    expect($$('#lgBody .lggrp').length).toBeGreaterThanOrEqual(9)
  })

  it('it is read-only — nothing but the search box takes input', () => {
    expect($$('#page-logic input:not(#lgSearch), #page-logic select, #page-logic [contenteditable]').length).toBe(0)
  })

  it('the thresholds are read from the live VCONF, not copied', async () => {
    expect(/\b12h\b/.test(text())).toBe(true)
    const was = VCONF.crewRest
    await act(async () => { VCONF.crewRest = 600; notify() })
    expect(/\b10h\b/.test(text())).toBe(true)
    await act(async () => { VCONF.crewRest = was; notify() })
    expect(/\b12h\b/.test(text())).toBe(true)
  })

  /* D932 (owner, 15 Oct 26 — "crew rest is written 12 hours in the info but to be honest it's editable"): every number
     in the page's words that is an editable setting is READ from it. Every setting the words quote is moved off its
     standard at once; not one standard value may be left anywhere in the page's text. */
  it('D932 every number in the words follows its setting — none of the standard values is left once each is changed', async () => {
    const keys = ['crewRest', 'longDay', 'reportLead', 'briefLead', 'debrief', 'tightTurn', 'step', 'dekit', 'epBrief', 'simDebrief', 'amtDebrief', 'simLen', 'fltLen', 'openEnd', 'oilFullMin', 'scDayFrom', 'scDayTo']   // fltLen: D2046
    const std = keys.map(k => ruleFmt(k, RULE_STD.v[k]))
    await act(async () => { for (const k of keys) VCONF[k] = RULE_STD.v[k] + 7; VCONF.maxRun = 9; validate(); notify() })
    try {
      /* the one place a standard value is MEANT to be written: a changed setting's own "Standard 12h" mark */
      const body = $('#lgBody').cloneNode(true) as HTMLElement
      body.querySelectorAll('.lgstd').forEach(e => e.remove())
      expect($$('#lgBody .lgstd').length, 'every changed setting carries its mark').toBeGreaterThanOrEqual(keys.length - 1)
      const t = body.textContent || ''
      for (const [i, s] of std.entries()) {
        const at = new RegExp(`(^|[^\\w:])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\w:]|$)`).exec(t)
        expect(at, `${keys[i]}'s standard ${s} is still written: …${at ? t.slice(Math.max(0, at.index - 60), at.index + 30) : ''}…`).toBeNull()
      }
      expect(t, 'the days in a row follow theirs').toContain('more than 9 days in a row')
      expect(t, 'and the new crew rest is what the crew-rest line says').toContain(`at least ${ruleFmt('crewRest', VCONF.crewRest)}`)
    } finally {
      await act(async () => { rulesReset(); validate(); notify() })
    }
  })

  it('every SETTING the engine carries is on the page, or named as left off it', () => {
    const shown = new Set($$('#lgBody .lgset').flatMap(r => (r.dataset.lgkey || '').split(' ').filter(Boolean)))
    const missing = Object.keys(VCONF).filter(k => !shown.has(k) && !LG_HIDDEN[k])
    expect(missing, missing.join(',')).toEqual([])
    /* and the two left off (D928) are not drawn */
    for (const k of Object.keys(LG_HIDDEN)) expect(shown.has(k), k).toBe(false)
  })

  it('the clash grading is read from SHIFT_HARD', () => {
    expect(Object.keys(SHIFT_HARD).filter(k => SHIFT_HARD[k]).length).toBe(4)
    expect(Object.keys(SHIFT_HARD).length).toBe(6)
    const kinds = $$('#lgBody .lgkinds .lgk')
    expect(kinds).toHaveLength(6)
    expect(kinds.filter(k => k.classList.contains('hard')).length).toBe(4)
    expect(/a flight/.test(text()) && /a ground event/.test(text())).toBe(true)
  })

  it('every warning code the engine can raise is a check, named as the warning list names it', () => {
    const shown = $$('#lgBody .lgchk[data-code]').map(x => x.dataset.code)
    const missing = Object.keys(WCODE).filter(c => shown.indexOf(c) < 0)
    expect(missing, missing.join(',')).toEqual([])
    const crew = $('#lgBody .lgchk[data-code="CREW_REST"] .lgnm')
    expect(crew.textContent).toContain('Crew rest (<12h)')
  })

  it('every wave kind carries its one-line summary, from the same wavetpl.kindNote the picker uses', () => {
    /* the drift seam the owner flagged (30 Aug 26): the "+ Wave" picker note and
       this page must not tell different stories. Both render engine/wavetpl.ts
       kindNote, so this guard fails a gate the moment the Logic wiring is dropped. */
    const t = text()
    const missing = WAVE_BUILTIN.filter(b => t.indexOf(kindNote(b.key)) < 0).map(b => b.label)
    expect(missing, missing.join(',')).toEqual([])
  })

  it('exactly four checks carry a folded "How it works" (D928): crew rest, days in a row, the order of times, OIL', () => {
    expect($$('#lgBody details.lghow').map(d => d.closest('.lgchk')!.getAttribute('data-chk'))).toEqual(['crewrest', 'daysrun', 'reportorder', 'oil'])
    expect($$('#lgBody details.lghow[open]')).toHaveLength(0)
  })

  it('a fold the reader opened stays open when the page repaints', async () => {
    const d = $('#lgBody details[data-how="crewrest"]') as HTMLDetailsElement
    await act(async () => { d.open = true; d.dispatchEvent(new Event('toggle')) })
    await act(async () => { VCONF.crewRest = 660; notify() })
    expect(($('#lgBody details[data-how="crewrest"]') as HTMLDetailsElement).open).toBe(true)
    const again = $('#lgBody details[data-how="crewrest"]') as HTMLDetailsElement
    await act(async () => { again.open = false; again.dispatchEvent(new Event('toggle')); VCONF.crewRest = 720; notify() })
    expect(($('#lgBody details[data-how="crewrest"]') as HTMLDetailsElement).open).toBe(false)
  })

  it('[REST-BLANK-LINE] the crew-rest fold says what a line with no times does — and does not deny a typed landing', () => {
    /* Astra's final read, 6 Oct 26: the first wording said a line with "no take-off" is "not the end of the day
       before", while the engine (rightly) still ends the day on a landing typed alone — restblank.test.ts
       "LEFT AS IT WAS: a landing typed with no take-off is still the end of his Monday". Reworded for the reader
       (D928), the same facts. */
    const t = text()
    expect(t).toContain('A flying line with no times yet is not measured')
    expect(t).toContain('a typed brief, in-time or landing on it still counts')
    expect(t, 'the withdrawn wording').not.toContain('not the end of the day before')
    expect(t).not.toContain('no take-off yet is not measured')
  })

  it('[BLANK-TIMES-ABSENCE] the leave group says what a seat with no times does — the whole day yes, part of a day not yet (D605)', () => {
    const row = $('#lgBody .lgchk[data-chk="notimes"]')
    expect(row.textContent).toContain('A seat with no times')
    expect(row.textContent).toContain('Still checked against an absence covering the whole day')
    expect(row.textContent).toContain('a part-day absence waits until the seat has times')
  })

  it('no row carries a "fired" count or an engine name any more (D928)', () => {
    expect($$('#lgBody .lgfired, #lgBody .lgsrc, #lgBody .code')).toHaveLength(0)
    expect(text()).not.toMatch(/VCONF\.|fired \d+×|not fired this week/)
    /* and no broken value: a slip that joined two strings with a stray "+" once printed NaN and 0 into every row */
    expect(text()).not.toMatch(/NaN|undefined|\[object/)
    expect($$('#lgBody .lgchk').filter(r => r.dataset.chk !== 'puck' && /\d$/.test(r.textContent || '')).map(r => r.dataset.chk)).toEqual([])
  })

  it('the filter: Fired this week shows only checks the live WARN raised, and counts them', async () => {
    validate()
    const fired = Object.keys(lgFired())
    expect(fired.length).toBeGreaterThan(0)
    await click($('#lgFilterBtn'))
    const item = $('#lgFilters [data-lgf="fired"]')
    expect(item.textContent).toContain(`(${fired.length})`)
    await click(item)
    expect($('#lgFilters')).toBeNull()
    expect($('#lgFilterBtn').textContent).toBe('Fired this week')
    expect($('#lgSettings'), 'a filter is about the checks').toBeNull()
    const shown = $$('#lgBody .lgchk').map(r => r.dataset.code)
    expect(shown.length).toBeGreaterThan(0)
    expect(shown.every(c => c && fired.includes(c))).toBe(true)
    await click($('#lgFilterBtn')); await click($('#lgFilters [data-lgf="hard"]'))
    expect($$('#lgBody .lgchk').every(r => r.classList.contains('hard'))).toBe(true)
    await click($('#lgFilterBtn')); await click($('#lgFilters [data-lgf="all"]'))
    expect($('#lgFilterBtn').textContent).toBe('Filter')
    expect($('#lgSettings')).toBeTruthy()
  })

  it('the filter menu closes on a press outside it and on Escape, the keyboard back on its button', async () => {
    await click($('#lgFilterBtn'))
    expect($('#lgFilters')).toBeTruthy()
    await act(async () => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })) })
    expect($('#lgFilters')).toBeNull()
    await click($('#lgFilterBtn'))
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect($('#lgFilters')).toBeNull()
    expect(document.activeElement).toBe($('#lgFilterBtn'))
  })

  it('search narrows both parts and clears back', async () => {
    const all = () => $$('#lgBody .lgchk, #lgBody .lgset').length
    const n0 = all()
    const inp = $('#lgSearch') as HTMLInputElement
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    await act(async () => { setter.call(inp, 'crew rest'); inp.dispatchEvent(new Event('input', { bubbles: true })) })
    const n1 = all()
    expect($$('#lgBody .lgset').length, 'the Crew rest setting is found').toBeGreaterThan(0)
    await act(async () => { setter.call(inp, ''); inp.dispatchEvent(new Event('input', { bubbles: true })) })
    expect(n1).toBeGreaterThan(0)
    expect(n1).toBeLessThan(n0)
    expect(all()).toBe(n0)
  })
})

describe('the thresholds are editable, and only by an admin (tfin B52)', () => {
  const setField = async (input: HTMLInputElement, v: string) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    await act(async () => {
      setter.call(input, v)
      input.dispatchEvent(new Event('change', { bubbles: true }))
      await new Promise(r => setTimeout(r, 5))
    })
  }

  it('Edit opens live fields, a change reaches the engine, and the strip goes up', async () => {
    await click($('#lgEdit'))
    const f = $('#lgBody input[data-lgset="crewRest"]') as HTMLInputElement
    expect(f).toBeTruthy()
    await setField(f, '10h')
    expect(VCONF.crewRest).toBe(600)
    expect(($('#lgOff') as HTMLElement).hidden).toBe(false)
    /* the changed value says so on its own row: its standard, and its own Reset while editing */
    expect(setRow('crewRest').classList.contains('off')).toBe(true)
    expect(setRow('crewRest').querySelector('.lgstd')!.textContent).toContain('Standard 12h')
  })

  /* D936 (16 Oct 26): a value changed raises no passing note — the row shows the new value and its standard (D850); a
     refusal still says why */
  it('D936 a changed value raises no passing note; a refused one still does', async () => {
    const { HOOKS } = await import('../engine/hooks')
    const was = HOOKS.toast, said: string[] = []
    HOOKS.toast = ((m: string) => { said.push(m) }) as any
    try {
      await setField($('#lgBody input[data-lgset="crewRest"]') as HTMLInputElement, '11h')
      expect(VCONF.crewRest).toBe(660)
      expect(said, 'no note for a change the row shows').toEqual([])
      await setField($('#lgBody input[data-lgset="crewRest"]') as HTMLInputElement, '3h')
      expect(said.length, 'a refusal is never silent').toBe(1)
      await setField($('#lgBody input[data-lgset="crewRest"]') as HTMLInputElement, '10h')
    } finally { HOOKS.toast = was }
  })

  it('a value outside its bounds is refused', async () => {
    if (!$('#lgEdit').hidden) await click($('#lgEdit'))
    // Start in minutes so a mistake reading hours is caught at the 3h check itself.
    await setField($('#lgBody input[data-lgset="crewRest"]') as HTMLInputElement, '600')
    expect(VCONF.crewRest, 'crew rest before the refusal').toBe(600)
    expect(ruleParse('crewRest', '3h'), '3h is exactly 180 minutes').toBe(180)
    const f = $('#lgBody input[data-lgset="crewRest"]') as HTMLInputElement
    await setField(f, '3h')
    expect(VCONF.crewRest).toBe(600)         // unchanged — refused, not written
    expect(RULE_SPEC.crewRest.lo).toBeGreaterThan(180)
  })

  it('one setting\'s own Reset puts it back to standard, and only it', async () => {
    /* a place for settings to be kept, for this test — what a Reset SAVED is read back below */
    const mem = new Map<string, string>(), was = storeBackend.impl
    storeBackend.impl = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { if (v === 'null') mem.delete(k); else mem.set(k, v) }, keys: () => [...mem.keys()] } as any
    try {
    await setField($('#lgBody input[data-lgset="debrief"]') as HTMLInputElement, '1h30')
    expect(VCONF.debrief).toBe(90)
    await click(setRow('crewRest').querySelector('[data-lgreset]'))
    expect(VCONF.crewRest).toBe(720)
    expect(VCONF.debrief, 'the other change stays').toBe(90)
    expect(setRow('crewRest').classList.contains('off')).toBe(false)
    /* a new door to a saved record is tested on what it SAVED (the bug-check order §8.8): the stored overrides keep
       the debrief and no longer carry crew rest */
    const saved = store.get('rules', null) as any
    expect(saved?.v?.debrief).toBe(90)
    expect(saved?.v && 'crewRest' in saved.v).toBe(false)
    await click(setRow('debrief').querySelector('[data-lgreset]'))
    expect(VCONF.debrief).toBe(120)
    /* no setting is stored once each is back at the standard. The record itself stays for one thing: who last changed the
       debrief, an OIL setting (D4191, D4293 T7 — it read null here until 25 Dec 26, before that was remembered) */
    const back = store.get('rules', null) as any
    expect({ v: back.v, s: back.s }, 'nothing off standard is stored').toEqual({ v: {}, s: {} })
    expect(Object.keys(back.by)).toEqual(['debrief'])
    } finally { storeBackend.impl = was }
  })

  /* the fresh code read (15 Oct 26): a press on a row's Reset must not blur a box first (its change would repaint the row
     and the press land on nothing), and after a Reset the keyboard lands on the row's own box, not the page's foot */
  it('a row\'s Reset keeps the box from blurring first, and puts the keyboard back on the row\'s box', async () => {
    await setField($('#lgBody input[data-lgset="epBrief"]') as HTMLInputElement, '20')
    const r = setRow('epBrief').querySelector('[data-lgreset]') as HTMLElement
    expect(r.getAttribute('aria-label')).toBe('Reset EP sim brief to standard')
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    r.dispatchEvent(down)
    expect(down.defaultPrevented, 'the box is not blurred by the press').toBe(true)
    await click(r)
    await act(async () => { await new Promise(res => setTimeout(res, 5)) })
    expect(VCONF.epBrief).toBe(15)
    expect(document.activeElement).toBe($('#lgBody input[data-lgset="epBrief"]'))
  })

  it('the Insights switch keeps the keyboard when it is flipped, and its words flip it too (a label)', async () => {
    const sw = () => $('#lgBody [data-lgmix]') as HTMLInputElement
    const mem = new Map<string, string>(), wasImpl = storeBackend.impl
    storeBackend.impl = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { if (v === 'null') mem.delete(k); else mem.set(k, v) }, keys: () => [...mem.keys()] } as any
    try {
    expect(sw().closest('label'), 'the switch and its words are one label').toBeTruthy()
    sw().focus()
    const was = sw().checked
    await act(async () => { sw().click(); await new Promise(res => setTimeout(res, 5)) })
    expect(sw().checked).toBe(!was)
    expect(document.activeElement, 'the keyboard is back on the switch').toBe(sw())
    expect(sw().closest('label')!.textContent, 'its word follows').toBe(was ? 'Off' : 'On')
    await act(async () => { sw().click(); await new Promise(res => setTimeout(res, 5)) })
    } finally { storeBackend.impl = wasImpl }
  })

  it('review D2: a bounded text setting, its markup displayed literally', async () => {
    const field = () => $('#lgBody input[data-lgset="reportText"]') as HTMLInputElement
    expect(field()).toBeTruthy(); expect(field().maxLength).toBe(60)
    await setField(field(), '<b>RALLY</b> "&')
    expect(VCONF.reportText).toBe('<b>RALLY</b> "&'); expect(field().value).toBe(VCONF.reportText)
    expect(field().closest('.lgset')!.querySelector('b')).toBeNull()
    expect(field().getAttribute('value')).toBe('<b>RALLY</b> "&')
    await setField(field(), '   '); expect(VCONF.reportText).toBe('IN TIME + WX/NOTAMS')
  })

  it('a setting has ONE box now (D928 — the duplicates went), and a change to it moves the checks that read it', async () => {
    expect($$('#lgBody input[data-lgset="reportLead"]')).toHaveLength(1)
    /* RB6 — the one setting, renamed to say it is the default rally (D1031, 19 Oct 26) */
    expect(setRow('reportLead').textContent, 'its name').toContain('Default rally before take-off')
    expect(text(), 'the old name is gone').not.toContain('Report before take-off')
    expect($$('#lgBody input[data-lgset="step"]')).toHaveLength(1)
    await setField($('#lgBody input[data-lgset="reportLead"]') as HTMLInputElement, '2h30')
    expect(VCONF.reportLead).toBe(150)
    expect($('#lgBody .lgchk[data-code="CREW_TIGHT"]').textContent).toContain('2h30')
    await setField($('#lgBody input[data-lgset="reportLead"]') as HTMLInputElement, '3h')
    expect(VCONF.reportLead).toBe(180)
  })

  /* D1786 (8 Nov 26, the pictures round's A): a line with nothing entered now starts a flyer's long day and Insights
     hours at the default rally, as his OIL — so the row's facts are true, said in the clearer words drawn for him
     (notes-sched.md Q3 §(d), "The words, before → after") */
  it('the default rally row says, in the drawn words, that a day with nothing entered starts at it (D1786)', async () => {
    const t = setRow('reportLead').textContent
    expect(t).toContain('An empty R box, a formation\'s rally, suggests a time this long before take-off, and "+ In-time" fills in that same time.')
    expect(t).toContain('When no in-time or rally is entered, a flyer\'s day starts at that time: his long day, OIL and Insights hours count from it.')
    expect(t).toContain('The tight crew-rest advisory also checks his rest as if he reported at that time.')
    expect(t, 'the old words are gone').not.toContain('starts here')
  })

  it('the promoted settings render boxes and take the squadron spellings', async () => {
    /* every edit repaints the built markup, so the box is re-queried before
       each write — the old node is off the DOM the moment the toast fires */
    const box = (k: string) => $(`#lgBody input[data-lgset="${k}"]`) as HTMLInputElement
    /* a clock field takes the squadron's own spellings, H suffix included */
    await setField(box('scDayTo'), '2000H')
    expect(VCONF.scDayTo).toBe(1200)
    await setField(box('scDayTo'), '19:00')
    expect(VCONF.scDayTo).toBe(1140)
    expect(box('simLen'), 'the sim length is editable now').toBeTruthy()
    await setField(box('simLen'), '2h')
    expect(VCONF.simLen).toBe(120)
    await setField(box('simLen'), '5')              // under the floor — refused
    expect(VCONF.simLen).toBe(120)
    expect(box('simLen').value, 'the refused box shows the live value again').toBe('2h')
    await setField(box('simLen'), '90')
    expect(VCONF.simLen).toBe(90)
  })

  it('the clash grading toggles write SHIFT_HARD', async () => {
    const c = $('#lgBody input[data-lgkind="ground"]') as HTMLInputElement
    expect(c).toBeTruthy()
    await act(async () => { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(SHIFT_HARD.ground).toBe(true)
  })

  it('reset restores the standard exactly', async () => {
    if (!$('#lgEdit').hidden) await click($('#lgEdit'))
    const ground = $('#lgBody input[data-lgkind="ground"]') as HTMLInputElement
    await act(async () => {
      ground.checked = true
      ground.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await setField($('#lgBody input[data-lgset="crewRest"]') as HTMLInputElement, '10h')
    // The strip ignores the In-time words, so give Reset changed words to restore too.
    await setField($('#lgBody input[data-lgset="reportText"]') as HTMLInputElement, 'RALLY')
    expect(SHIFT_HARD.ground, 'ground is a warning before Reset').toBe(true)
    expect(VCONF.crewRest, 'crew rest has changed before Reset').toBe(600)
    expect(VCONF.reportText, 'the In-time words have changed before Reset').toBe('RALLY')
    await click($('#lgReset'))
    expect(VCONF.crewRest).toBe(720)
    expect(SHIFT_HARD.ground).toBe(false)
    expect(($('#lgOff') as HTMLElement).hidden).toBe(true)
    expect(rulesOffCount(), 'all settings are standard, including the In-time words').toBe(0)
    await click($('#lgDone'))
  })

  it('a member never renders an editable field', async () => {
    await act(async () => { setSession({ user: 'user', role: 'main' }); setLgEdit(true); notify() })
    expect($$('#lgBody [data-lgset], #lgBody [data-lgkind], #lgBody [data-lgreset]').length).toBe(0)
    expect(($('#lgEdit') as HTMLElement).hidden).toBe(true)
    await act(async () => { setSession({ user: 'a', role: 'admin' }); setLgEdit(false); notify(); rulesReset() })
  })
})

/* [LOGIC-REDRAW-DROPS-TYPING] and [LOGIC-DONE-FIRST-PRESS] (21 Oct 26): the rule list was drawn again on every repaint of
   the app — the same words, new boxes — so a value half typed went with the old box; a save's redraw ran before the
   keyboard reached the next box, so Tab lost it; and a press on Done saved the box first, which moved Done from under the
   press. The real browser's half — the late repaint after the page opens, a finger on Done at a phone's width — is
   e2e/logicedit.spec.ts. */
describe('the Logic page keeps the typing and the keyboard through a repaint; Done takes one press', () => {
  const box = (k: string) => $(`#lgBody input[data-lgset="${k}"]`) as HTMLInputElement
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
  const wait = () => act(async () => { await new Promise(r => setTimeout(r, 5)) })
  const change = (f: HTMLInputElement) => f.dispatchEvent(new Event('change', { bubbles: true }))
  const putBack = async () => {
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    await act(async () => { rulesReset(); notify() }); await wait()
  }

  it('a repaint with nothing changed keeps the very box, and what is half typed in it', async () => {
    if (!box('crewRest')) await click($('#lgEdit'))
    const f = box('crewRest')
    f.focus(); setter.call(f, '11')
    await act(async () => { notify() }); await wait()
    expect(box('crewRest'), 'the same box, not one drawn again').toBe(f)
    expect(f.value).toBe('11')
    expect(document.activeElement).toBe(f)
    setter.call(f, ruleFmt('crewRest', VCONF.crewRest))
    await putBack()
  })

  it('a repaint that does change the words carries the half-typed value, the caret and the keyboard to the box drawn in its place', async () => {
    const f = box('debrief')
    f.focus(); setter.call(f, '1h4'); f.setSelectionRange(3, 3)
    await act(async () => { VCONF.simLen = 100; notify() }); await wait()   // a setting changed elsewhere: the words move
    const g = box('debrief')
    expect(g, 'the list was drawn again').not.toBe(f)
    expect(g.value, 'the typing came across').toBe('1h4')
    expect(document.activeElement).toBe(g)
    expect([g.selectionStart, g.selectionEnd]).toEqual([3, 3])
    expect(VCONF.debrief, 'nothing saved until the box is left').toBe(120)
    setter.call(g, ruleFmt('debrief', VCONF.debrief))
    await putBack()
  })

  it('a value saved by Tab: the keyboard lands on the next box, not back on the one left, whole-selected', async () => {
    const a = box('crewRest'), b = box('debrief')
    a.focus(); setter.call(a, '11h')
    /* the browser's Tab: the box left raises its change, then the keyboard arrives in the next box */
    await act(async () => { change(a); b.focus() })
    await wait()
    expect(VCONF.crewRest).toBe(660)
    expect(box('crewRest'), 'the save drew the list again').not.toBe(a)
    const d = box('debrief')
    expect(document.activeElement, 'the keyboard is on the next box').toBe(d)
    expect([d.selectionStart, d.selectionEnd], 'selected whole, so typing replaces it (D1080)').toEqual([0, d.value.length])
    await putBack()
  })

  it('a value saved by a press outside the list: the keyboard is not pulled back into it', async () => {
    const a = box('crewRest')
    a.focus(); setter.call(a, '10h')
    await act(async () => { change(a); a.blur() })
    await wait()
    expect(VCONF.crewRest).toBe(600)
    expect($('#lgBody').contains(document.activeElement), 'the keyboard stays where it went').toBe(false)
    await putBack()
  })

  /* the fresh code read's three (21 Oct 26) */
  it('F1 Reset to standard pressed while a typed value is still waiting a beat: the value goes first, then the reset — standard wins', async () => {
    await act(async () => { VCONF.debrief = 90; notify() }); await wait()   // something changed, so Reset to standard is offered
    const a = box('crewRest')
    a.focus(); setter.call(a, '11h')
    change(a)                                    // the box left — its value waits a beat …
    await click($('#lgReset'))                   // … and Reset to standard is pressed in that beat
    await wait()
    expect(VCONF.crewRest, 'the typed value did not land on top of the reset').toBe(720)
    expect(VCONF.debrief).toBe(120)
    await putBack()
  })

  it("F2 a row's Reset pressed while that row's box is being retyped: the row shows its standard, and the typing goes", async () => {
    const a = box('crewRest')
    a.focus(); setter.call(a, '11h'); await act(async () => { change(a) }); await wait()
    expect(VCONF.crewRest).toBe(660)
    const b = box('crewRest')
    b.focus(); setter.call(b, '13')
    const r = setRow('crewRest').querySelector('[data-lgreset]') as HTMLElement
    r.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    await click(r); await wait()
    expect(VCONF.crewRest).toBe(720)
    expect(box('crewRest').value, 'the box shows the standard, not the typing').toBe('12h')
    await putBack()
  })

  it('F3 a half-typed value carried across a redraw is saved when its box is left, as any typed value is', async () => {
    const f = box('debrief')
    f.focus(); setter.call(f, '1h4')
    await act(async () => { VCONF.simLen = 100; notify() }); await wait()   // a setting changed elsewhere: the list is drawn again
    const g = box('debrief')
    expect(g.value).toBe('1h4')
    await act(async () => { g.blur() }); await wait()   // left — jsdom raises no change of its own; the box owes it
    expect(VCONF.debrief, 'saved on leaving').toBe(64)
    await putBack()
  })

  it('Done saves what the box holds and ends editing on ONE press — the press leaves the box alone until it is complete', async () => {
    if (!box('reportLead')) await click($('#lgEdit'))
    const f = box('reportLead')
    f.focus(); setter.call(f, '2h30')
    /* the browser raises a typed box's change as it loses the keyboard; jsdom does not, so the test does it for it */
    f.addEventListener('blur', () => change(f), { once: true })
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    $('#lgDone').dispatchEvent(down)
    expect(down.defaultPrevented, 'the press does not take the keyboard from the box').toBe(true)
    expect(document.activeElement).toBe(f)
    await click($('#lgDone'))
    await wait()
    expect(VCONF.reportLead, 'the value is saved').toBe(150)
    expect(($('#lgDone') as HTMLElement).hidden, 'and editing ended').toBe(true)
    expect(($('#lgEdit') as HTMLElement).hidden).toBe(false)
    await putBack()
  })
})

/* W2 (the Codex stack check, 5 Oct 26): the button's WORDS are a squadron's wording preference (D511), not a rule
   any check reads — so they never light the "changed from the squadron standard" strip;
   the row's own mark and Reset to standard still know them. */
describe('W2 the words the + In-time / Rally button fills in are not a modified RULE', () => {
  it('words alone: no strip, Reset still offered; a number brings the strip back', async () => {
    const { VCONF, rulesReset } = await import('../engine/rules')
    await click($$('.nav a[data-page]').find(a=>a.dataset.page==='logic')!)
    await act(async () => { rulesReset(); VCONF.reportText = 'RALLY'; notify() })
    expect(($('#lgOff') as HTMLElement).hidden).toBe(true)
    expect(($('#lgReset') as HTMLElement).hidden).toBe(false)
    expect(setRow('reportText').classList.contains('off')).toBe(true)
    await act(async () => { VCONF.crewRest = 600; notify() })
    await click($$('.nav a[data-page]').find(a=>a.dataset.page==='logic')!)
    expect(($('#lgOff') as HTMLElement).hidden).toBe(false)
    expect($('#lgOff').textContent).toContain('1 setting changed')
    /* the strip's old "not the published ones" was untrue (D928); since D2005 a published day keeps every setting it was
       published under, not only its printed B and its OIL — the note says so (D2015), and that an OIL setting's change
       makes a day whose OIL it would change read pending at once (D592 (4), D2044) */
    expect($('#lgOff').textContent).toContain('Published days keep their old settings until published again.')
    /* the cold read (15 Nov 26): the day's OIL stays as published while the day reads pending — said, not left implied */
    /* the blind code reads of 15 Nov 26 (the Opus read's F4): "a changed OIL setting" named only the page's OIL group
       ("Full day of OIL"), but Default rally and Debrief after landing make an earning day's OIL pending too (D2044) */
    /* D2067, D2071 (16 Nov 26): one sentence after the count — the sentence on a day reading pending is gone from it; the
       day shows pending itself, and its pending list says what moved (D2054) */
    expect($('#lgOff').textContent).not.toContain('Default rally')
    expect($('#lgOff').textContent).not.toContain('printed B')
    expect($('#lgOff').textContent, 'no cut-off changed, no cut-off sentence').not.toContain('late cut-off')
    await act(async () => { rulesReset(); notify() })
    expect(($('#lgOff') as HTMLElement).hidden).toBe(true)
  })
  /* the blind code reads of 15 Nov 26 (the Opus read's F1): the Inputs and SANS late cut-offs are counted by the strip
     but a published day does NOT keep them — they grade an input, not a day (faceattrs.ts KEPT_RULE_KEYS), so its LATE
     marks move at once. With only a cut-off changed the strip must not say the day keeps its settings; it says what the
     change does instead */
  it('a late cut-off alone: the strip shows, never "keeps the settings", and says the LATE marks move at once', async () => {
    const { VCONF, rulesReset } = await import('../engine/rules')
    await click($$('.nav a[data-page]').find(a=>a.dataset.page==='logic')!)
    await act(async () => { rulesReset(); VCONF.inputLead = 60; notify() })
    expect(($('#lgOff') as HTMLElement).hidden).toBe(false)
    expect($('#lgOff').textContent).toContain('1 setting changed')
    expect($('#lgOff').textContent).not.toContain('keeps the settings')
    expect($('#lgOff').textContent).not.toContain('reads pending')
    expect($('#lgOff').textContent).toContain('A changed late cut-off moves the LATE marks at once, on published days too.')
    /* with a kept setting changed as well, both are said */
    await act(async () => { VCONF.crewRest = 600; notify() })
    expect($('#lgOff').textContent).toContain('2 settings changed')
    expect($('#lgOff').textContent).toContain('Published days keep their old settings until published again.')
    expect($('#lgOff').textContent).toContain('A changed late cut-off moves the LATE marks at once')
    await act(async () => { rulesReset(); notify() })
    expect(($('#lgOff') as HTMLElement).hidden).toBe(true)
  })
})

describe('D1098: a changed rule puts no RULES MODIFIED tag on View-only Sched or Edit Schedule', () => {
  it('with crew rest changed, neither schedule page carries the tag or its banner; the Logic strip still says it', async () => {
    const { VCONF, rulesCheckedOffCount } = await import('../engine/rules')
    const was = VCONF.crewRest
    await act(async () => { VCONF.crewRest = 600; notify() })
    expect(rulesCheckedOffCount()).toBeGreaterThan(0)
    for (const pg of ['viewsched', 'editsched']) {
      await click($$('.nav a[data-page]').find(a => a.dataset.page === pg)!)
      expect(document.querySelector('.schedbanner, #vBanner, #eBanner'), pg + ' draws no banner').toBeNull()
      expect(document.body.classList.contains('page-rules-off'), pg + ' sets no stamp mark').toBe(false)
    }
    await click($$('.nav a[data-page]').find(a => a.dataset.page === 'logic')!)
    expect(($('#lgOff') as HTMLElement).hidden).toBe(false)
    await act(async () => { VCONF.crewRest = was; notify() })
  })
})

/* D561: local clearance updates without recreating search; listeners stop on leave. */
it('D561 observes the topbar size and releases its observer/listener on leaving Logic', async () => {
  await click($$('.nav a[data-page]').find(a=>a.dataset.page==='viewsched')!)
  const top=$('.topbar'), old=top.getBoundingClientRect, original=globalThis.ResizeObserver
  let height=61, resize:()=>void=()=>{}, disconnected=false, observed:Element|null=null
  top.getBoundingClientRect=()=>({height} as DOMRect)
  globalThis.ResizeObserver=class { constructor(callback:()=>void){resize=callback} observe(e:Element){observed=e} disconnect(){disconnected=true} unobserve(){} } as any
  try {
    await click($$('.nav a[data-page]').find(a=>a.dataset.page==='logic')!)
    const bar=$('.lgbar'), search=$('#lgSearch')
    expect(observed).toBe(top);expect(bar.style.top).toBe('61px')
    height=93;resize();expect(bar.style.top).toBe('93px');expect($('#lgSearch')).toBe(search)
    height=75;window.dispatchEvent(new Event('resize'));expect(bar.style.top).toBe('75px')
    await click($$('.nav a[data-page]').find(a=>a.dataset.page==='viewsched')!)
    expect(disconnected).toBe(true);height=120;window.dispatchEvent(new Event('resize'));expect(bar.style.top).toBe('75px')
  } finally {globalThis.ResizeObserver=original;top.getBoundingClientRect=old}
})

/* THE WORDS JOB ([RULES-CHECK-FIXES] job 3, 12 Nov 26): the lines the rules check's nine fixes made untrue, each now said
   as the app does it (D932 — every line correct for whatever the settings are). The rules check's own F5-F11 findings
   are pinned in the engine's rulesfirst tests; these are the others the sweep found. New words, shown to him as built. */
describe('the Logic lines the nine rule fixes changed say what the app now does', () => {
  const strip = (s: string) => s.replace(/<[^>]+>/g, '')
  const chk = (id: string) => {
    for (const g of lgChecks()) for (const c of g.items) if (c.id === id) return c
    throw new Error(id)
  }
  const line = (id: string) => strip(chk(id).line())
  const how = (id: string) => (chk(id).how ? chk(id).how!() : []).map(strip)
  const setting = (name: string) => {
    for (const g of lgSettings()) for (const s of g.items) if (s.name === name) return s.line()
    throw new Error(name)
  }
  it('D1995: a typed line is an in-time whatever its words; a line with no time sets none; D4458 but for a brief\'s, a step\'s or a take-off\'s; D4445 which of several; the two notes\' lines (D4463)', () => {
    expect(how('reportorder')).toContain('A formation\'s rally is its R box alone. A time on an In-time line is an in-time whatever the line\'s words, even RALLY, unless it is the time of a brief, a step or a take-off. Of several times, the one at the very start of the line counts, or else the one beside IN TIME, or else the first one on it. Type it as 09:00, 09:00H or 0900.')
    expect(how('reportorder')).toContain('A time later than take-off means the day before.')
    expect(how('reportorder')).toContain('A line with no time, RALLY AFTER IN TIME included, sets no time.')
    expect(line('reportunres')).toBe('An In-time line was typed for a formation or the whole wave, but the app finds no in-time on it.')
    expect(line('reportearly')).toBe('An in-time is more than 8 hours before take-off. A line for the whole wave is measured from the wave\'s first take-off.')
    expect([lgChkName(chk('reportunres')), lgChkName(chk('reportearly'))]).toEqual(['In-time — none found on a line', 'In-time — more than 8h before take-off'])
  })
  it('D1996: a standby shift that flies is checked as a sortie, every clash with it red', () => {
    /* the bug check of 12 Nov 26 (the Opus read, a): "checked as a sortie is" was untrue — a flying shift gets no brief or
       debrief window; D1996 is its clashes and turns */
    expect(line('saflies')).toContain('A row that flies has its conflicts and turns checked as a sortie\'s are,')
    /* …and the tight-turn line (F7, D1989): the amber note stays once a typed time clears the rest, so "it clears" is
       said of his rest, never read as the note going (walker W3's lead) */
    expect(line('crewtight')).toMatch(/ is later, so his rest clears\.$/)
    expect(line('shiftsoft')).toMatch(/ Once the shift flies, every conflict with it is red\.$/)
    expect(setting('SC MAIN conflicts')).toMatch(/ Once his shift flies, every conflict is red\.$/)
  })
  /* D2077 (16 Nov 26): the Logic page's explanations say "conflict", never "clash", in every place they name the check —
     one thing, one name, as the warnings say it (D2070). Every word the page's two parts can print, read whole. */
  it('D2077: no setting or check on the Logic page says "clash"', () => {
    const words: string[] = []
    const walk = (v: any): void => {
      if (typeof v === 'string') words.push(v)
      else if (typeof v === 'function') { try { walk(v()) } catch { /* a reader that needs its argument prints nothing alone */ } }
      else if (Array.isArray(v)) v.forEach(walk)
      else if (v && typeof v === 'object') Object.values(v).forEach(walk)
    }
    walk(lgSettings()); walk(lgChecks())
    expect(words.length).toBeGreaterThan(50)
    expect(words.filter(w => /clash/i.test(w))).toEqual([])
  })
  /* CHANGED ON PURPOSE by D2046 (15 Nov 26): a landing not typed is the assumed one, take-off plus the flight length */
  it('D1990, D2046: a landing not typed ends the day at the assumed landing plus the debrief; a shift reports at its B or R when typed earlier', () => {
    /* CHANGED ON PURPOSE by D2079 (16 Nov 26): the line no longer ends at "its written end." — the standby sentence follows */
    expect(how('crewrest')[1]).toMatch(/ A flight ends at landing plus the debrief \(.+\), or, where no landing is typed, at the assumed landing \(A flight, 1h after take-off\) plus the debrief\. Anything else ends at its written end\. /)
    expect(how('crewrest')).toContain('An SC SPARE standing by carries no crew rest either way, but one that flies carries it as any flyer does. A shift reports at its start, or at its B or R where one is earlier than the start.')
  })
  /* D2079 (16 Nov 26, "Q1 & 2 as recommended" — the fresh Opus read's F2, the sentence shown to him ringed): the crew-rest
     explanation says a standby shift, or a standby template's desk, with START and no END is left out until END is typed
     (D2055, D2073, D2080 — the desk part names SC, AVALON and BB since D2080, the agent's reading told to him) */
  it('D2079: the crew-rest explanation says a standby shift or desk with START typed and END blank is left out until its END is typed', () => {
    expect(how('crewrest')[1]).toMatch(/Anything else ends at its written end\. A standby shift, or a desk made from an SC, AVALON or BB template, with START typed and END blank is left out until its END is typed\.$/)
  })
  it('D1997: a desk from an AVALON or BB template earns by default once its wave flies; a flight\'s OIL starts at its in-time or rally', () => {
    expect(how('oil')).toContain('Until its wave flies, a desk made from an AVALON or BB template earns only if switched on in OIL Earn. Once the wave flies, the desk earns by default.')
    /* CHANGED ON PURPOSE by D2046: the line now ends with the assumed landing's sentence */
    expect(how('oil')).toContain('A flight runs from its in-time or rally, whichever is earlier (Default rally before take-off where neither is entered), to landing plus the debrief. With no landing typed, it lands at its assumed landing (A flight).')
    expect(how('oil')).toContain('Any other row the scheduler adds with no times, or no end time, earns nothing, but a request answered yes earns over its own times. An Off day earns nothing.')
  })
  /* D2046, D2047 ([WARN-WORDS-STANDALONE] piece B): the new setting's row, in "Rows with no end time" before the sim */
  it('D2046: the assumed flight length has its row, "A flight", before "A sim", with its words', () => {
    expect(lgSettings().find(g => g.g === 'Rows with no end time')!.items.map(s => s.name)).toEqual(['A flight', 'A sim', 'Any other row'])
    expect(setting('A flight')).toBe('A flight with a take-off and no landing is taken to land this long after take-off. Conflicts, the tight turn, the debrief, crew rest, the long day, OIL and Insights hours count to that landing, and its warnings say it was assumed.')
  })
})
