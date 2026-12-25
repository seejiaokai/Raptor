// @vitest-environment jsdom
/* [VIEWONLY-CHANGE-JUMP] — A PRESS ON A CHANGE LANDS ON VIEW-ONLY SCHED TOO (his D99, D107, D4572; found by the walks of
   22 and 25 Dec 26). View-only Sched prints no address on its boxes, so a press on nearly every change said "That detail
   is not shown on this page" with the detail in plain sight.

   THE ROLL-CALL IS EDIT SCHEDULE ITSELF: every box its Monday draws — a flying day with a standby wave, both kinds of sim,
   notes public and not, stores, filled boxes and empty ones — is pressed on View-only Sched. A new kind of box joins by
   being drawn. jsdom has no layout: that a landing has a size and is brought on screen, desktop and phone, is
   e2e/changeswin.spec.ts. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import { setSlotVal, slotVal, txtGet, txtSet } from '../engine/slots'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { makeStandalone } from '../engine/waves'
import { ensureRowIds } from '../engine/rowids'
import { elogClear } from '../engine/editlog'
import { SCHED, markEdit, signOf, setDayApproved } from '../engine/publish'
import { HOOKS } from '../engine/hooks'
import * as view from '../state/view'
import { closeScheduler } from './board'
import { jumpToChange } from './interactions'
import { hideHistBub, histKeyOf, HIST_CELLS } from './histbubble'
import { viewDayAddressed, viewDayHTML } from './html'

const $ = (s: string) => document.querySelector(s) as HTMLElement
const $$ = (s: string) => [...document.querySelectorAll(s)] as HTMLElement[]
const click = async (el: Element | null | undefined) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
const DI = 0
const day = (): any => (DAYS as any)[DI]
const page = async (p: 'editsched' | 'viewsched') => { if (view.CURPAGE !== p) await click($$('.nav a[data-page]').find(a => a.dataset.page === p)) }
const sec = () => $(`#vWeek .day[data-day="${DI}"]`)
const DRAFT = 'Showing the working draft — the change is on it', EMPTY = 'That seat is empty now', NOT = 'That detail is not shown on this page'
async function press(key: string | string[]) {
  const said: string[] = [], real = HOOKS.toast
  $$('.chgflash').forEach(e => e.classList.remove('chgflash'))
  HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
  try {
    await act(async () => { jumpToChange(key, DI) })
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
  } finally { HOOKS.toast = real }
  return { said, lit: $('.chgflash') as HTMLElement | null }
}
const publish = () => { const g = signOf(DI); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; setDayApproved(DI, true) }

/* the kind of a box: its letters, its field, and whether it holds anything */
const kindOf = (key: string, full: boolean) => {
  const c = key.indexOf(':'), p = c < 0 ? 'seat' : key.slice(0, c), last = key.split('.').pop()!
  return `${p}${/^[a-z]+$/.test(last) && c >= 0 ? '.' + last : ''}${/^x\d+$/.test(last) ? '.x' : ''}${key.includes('.pax.') ? '.pax' : ''} ${full ? 'filled' : 'empty'}`
}
const isSeat = (key: string) => /^(\d|[adsg]:)/.test(key)
/* the name of the row a box stands on, every one of them unlike any other (made so below) */
const nameKey = (key: string): string => {
  const c = key.indexOf(':'), p = c < 0 ? '' : key.slice(0, c), a = key.slice(c + 1).split('.')
  if (!p || ['ff', 'fr', 'st', 'ar', 'at'].includes(p)) return `ff:${a[0]}.${a[1]}.${a[2]}.cs`
  if (p === 'a' || p === 'ap') return `ap:${a[0]}.${a[1]}.prog`
  if (p === 'd' || p === 'dr') return `dr:${a[0]}.${a[1]}.${a[2]}.role`
  if (p === 's' || p === 'sr') return `sr:${a[0]}.${a[1]}.${a[2]}.label`
  if (p === 'g' || p === 'gr') return `gr:${a[0]}.${a[1]}.prog`
  return ''
}
type Box = { key: string; shown: string }
let boxes: Box[] = []
let host: HTMLDivElement, root: Root, DAYS0 = '', SCHED0 = ''
const kinds = () => { const m = new Map<string, Box>(); boxes.forEach(b => { const k = kindOf(b.key, !!b.shown); if (!m.has(k)) m.set(k, b) }); return m }

beforeAll(async () => {
  initStore()
  const d = day(); let n = 0
  const name = (o: any, ...fs: string[]) => fs.forEach(f => { if (o[f]) o[f] = `Q${++n}Z` })
  d.waves.push(makeStandalone('sc'))
  d.waves.forEach((w: any) => { name(w, 'label'); w.formations.forEach((f: any) => { name(f, 'cs', 'msn'); f.aircraft.forEach((a: any) => name(a, 'rmks')) }) })
  ;(d.allhands || []).forEach((r: any) => name(r, 'prog', 'rmks'))
  ;(d.dutywaves || []).forEach((w: any) => { name(w, 'label'); w.rows.forEach((r: any) => name(r, 'role', 'rmks')) })
  for (const k of ['amt', 'oft']) (d.sims[k] || []).forEach((r: any) => name(r, 'label', 'rmks'))
  ;(d.ground || []).forEach((r: any) => name(r, 'prog', 'rmks'))
  /* a jet with stores, and a line with none, no remark and no area; a public note and a scheduler's own */
  const f0 = d.waves[0].formations[0], bare = d.waves[0].formations[d.waves[0].formations.length - 1]
  f0.aircraft[0].opts = { ...(f0.aircraft[0].opts || {}), bombs: 'Q900Z' }; f0.area = 'Q901Z'; f0.atime = '1000-1100'
  bare.aircraft.forEach((a: any) => { a.opts = {}; a.rmks = '' }); bare.area = ''; bare.atime = ''
  if (!(d.waves[0].intimes || []).length) d.waves[0].intimes = ['0600H Q902Z']
  d.dutynotes = 'Q903Z'; d.prognotes = 'SECRETNOTE'; d.npub = ['dtn']
  ensureRowIds(DAYS)
  DAYS0 = JSON.stringify(DAYS); SCHED0 = JSON.stringify(SCHED)
  HOOKS.isPhone = () => false
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await page('editsched')
  boxes = $$(`#eWeek .day[data-day="${DI}"]`).flatMap(x => [...x.querySelectorAll(HIST_CELLS)] as HTMLElement[])
    .map(e => ({ key: histKeyOf(e), shown: e.classList.contains('empty-slot') ? '' : (e.textContent || '').trim() })).filter(b => b.key && !b.key.startsWith('iu:'))
})
afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })
beforeEach(async () => {
  JSON.parse(DAYS0).forEach((d: any, i: number) => { (DAYS as any)[i] = d })
  Object.keys(SCHED).forEach(k => { delete (SCHED as any)[k] }); Object.assign(SCHED, JSON.parse(SCHED0))
  view.DPREV.clear(); view.VWORK.clear(); elogClear(); hideHistBub()
  await act(async () => { setSession({ user: 'a', role: 'admin' }); view.setChgWin(null); closeScheduler(); notify() })
  await page('viewsched')
})

/* what every landing must be: on Monday, on the right row, on the box itself where the box holds words */
/* the scheduler's own note, and the notes with nothing written: Edit Schedule keeps a box to write in, this page has none */
const NOT_HERE = ['pn', 'sn', 'gn'].map(k => `${k}:${DI}`)
function wrongAbout({ key, shown }: Box, { said, lit }: { said: string[]; lit: HTMLElement | null }): string | null {
  const words = said.filter(s => s !== DRAFT).join(' | ')
  if (NOT_HERE.includes(key)) return lit || words !== NOT ? `a note not on this page landed, or said "${words}"` : null
  if (!lit || !sec().contains(lit) || lit === sec()) return `no landing; said "${words}"`
  if (words !== (isSeat(key) && !shown ? EMPTY : '')) return `said "${words}"`
  const text = (lit.textContent || '').trim(), nk = nameKey(key), nm = nk && txtGet(nk), row = lit.closest('.pl-row, .ah-row, .form')
  if (!text) return 'an empty box nobody can see'
  if (nm && /^Q\d+Z$/.test(nm) && !(row?.textContent || '').includes(nm)) return `another row: "${(row?.textContent || '').slice(0, 40)}"`
  if (/^Q\d+Z$/.test(shown) && !key.startsWith('st:') && text !== shown) return `beside the box: "${text.slice(0, 40)}" for "${shown}"`
  return null
}
const START: [string, () => void][] = [
  ['a day not yet published', () => {}],
  ['a published day on its working draft, a member', () => { publish() }],
  ['a published day on its issued face', () => { publish() }],
  ['a published day looked at as an older version', () => { publish(); }],
]
describe('every kind of box Edit Schedule draws, pressed on View-only Sched', () => {
  it('the roll-call holds each kind the window can name', () => {
    const ks = [...kinds().keys()].join(', ')
    for (const k of ['seat filled', 'seat empty', 'a filled', 'd filled', 's.p filled', 's.pax filled', 'g filled', 'ap.prog filled', 'ap.sub', 'ap.str', 'ap.rmks',
      'dn filled', 'dtn filled', 'pn filled', 'wl filled', 'ff.cs filled', 'ff.msn filled', 'ff.br', 'ff.rl', 'ff.to', 'ff.ld', 'fr filled', 'fr empty', 'st filled', 'st empty', 'it filled',
      'ar filled', 'ar empty', 'at filled', 'at empty', 'dl filled', 'dr.role', 'dr.rmks empty', 'sr.label', 'sr.rmks', 'gr.prog', 'gr.rmks filled', 'gr.rmks empty']) expect(ks).toContain(k)
  })
  /* every kind from a draft day and, as a member, from a published one; from the two faces a press leaves first, one box of
     each letter — the landing is the working draft's either way */
  it.each(START)('%s', async (n, start) => {
    const wrong: string[] = [], one = /issued face|older version/.test(n), seen = new Set<string>()
    await act(async () => { start(); if (/working draft/.test(n)) setSession({ user: 'us', role: 'main' }); notify() })
    await page('viewsched')
    if (/working draft/.test(n)) await act(async () => { view.toggleViewWork(DI, true); notify() })
    for (const [k, b] of kinds()) {
      const letter = k.split(/[. ]/)[0]!
      if (one && (!b.shown || seen.has(letter))) continue
      seen.add(letter)
      if (one) await act(async () => { view.VWORK.clear(); if (/older version/.test(n)) view.setDayPreview(DI, (SCHED as any).orig[DI].id); notify() })
      const r = await press(b.key), w = wrongAbout(b, r)
      if (w) wrong.push(`${k} (${b.key}): ${w}`)
      if (one && !r.said.includes(DRAFT)) wrong.push(`${k}: the issued face was not left`)
    }
    expect(wrong).toEqual([])
  }, 60000)
})

describe('a cancelled item (D4572) goes to its row', () => {
  it.each([
    ['a formation', (d: any) => d.waves[0].formations[0], `ff:${DI}.0.0.cs`, '.form'],
    ['a jet', (d: any) => d.waves[0].formations[0].aircraft[0], `fr:${DI}.0.0.0`, '.rmkcell'],
    ['a duty', (d: any) => d.dutywaves[0].rows[0], `dr:${DI}.0.0.role`, '.pl-row'],
    ['a sim', (d: any) => d.sims.oft[0], `sr:${DI}.oft.0.label`, '.pl-row'],
    ['a ground item', (d: any) => d.ground.find((g: any) => !g.src), '', '.pl-row'],
    ['a programme item', (d: any) => d.allhands[0], `ap:${DI}.0.prog`, '.ah-row'],
  ] as [string, (d: any) => any, string, string][])('%s', async (_n, of, k, box) => {
    let key = k
    await act(async () => { publish(); const o = of(day()); if (!key) key = `gr:${DI}.${day().ground.indexOf(o)}.prog`; o.cx = true; o.cxr = 'CREW'; if (o.rmks) o.rmks = ''; markEdit(key); notify() })
    const { said, lit } = await press(key)
    expect(said).toEqual([DRAFT])
    expect(lit && lit.closest(box)!.textContent).toContain('CX DUE CREW')
    if (box === '.rmkcell') expect(lit!.textContent, 'the words themselves are ringed, not the empty remark beside them').toContain('CX DUE CREW')
  })
})

/* emptied on a published day, a box keeps its amendment's short mark (D2975, D3018): that is what is there to land on */
describe('a box emptied since the day went out', () => {
  it.each([
    ['a remark', `gr:${DI}.`, '.rmk'], ['a jet\'s remark, its stores beside it', `fr:${DI}.0.0.0`, '.rmkcell'], ['an area', `ar:${DI}.0.0`, '.form-area'],
    ['a public note', `dtn:${DI}`, '.blknote'], ['a day note', `dn:${DI}.0`, '.ah-note'],
  ] as [string, string, string][])('%s', async (_n, k, box) => {
    const g = day().ground.findIndex((x: any) => !x.src), key = k.startsWith('gr:') ? `${k}${g}.rmks` : k
    await act(async () => { day().ground[g].rmks = 'Q904Z'; publish(); if (key.startsWith('ar:')) { day().waves[0].formations[0].area = ''; markEdit(key, 'Q901Z', '') } else expect(txtSet(key, '')).toBe(true); notify() })
    const { said, lit } = await press(key)
    expect(said).toEqual([DRAFT])
    expect(lit!.matches('[data-aln]:not(.alnemp)') || !!lit!.textContent!.trim(), 'something to see').toBe(true)
    expect(lit!.closest(box), 'on its own place').toBeTruthy()
  })
})

describe('what is truly not there still says so', () => {
  it('a row deleted since', async () => {
    const { said, lit } = await press(`dr:${DI}.0.99.role`)
    expect(said).toEqual(['That detail is no longer on this day']); expect(lit).toBeNull()
  })
  it('a traffic line, as on Edit Schedule', async () => {
    const { said, lit } = await press(`tr:${DI}.0`)
    expect(said).toEqual([NOT]); expect(lit).toBeNull()
  })
  it('a public note since emptied, which this page no longer draws', async () => {
    await act(async () => { txtSet(`dtn:${DI}`, ''); notify() })
    const { said, lit } = await press(`dtn:${DI}`)
    expect(said).toEqual([NOT]); expect(lit).toBeNull()
  })
  it('a row nobody is left on: its name, and the seat is said to be empty', async () => {
    const g = day().ground.findIndex((x: any) => !x.src && (PEOPLE as any)[x.who])
    await act(async () => { setSlotVal(`g:${DI}.${g}`, ''); day().ground[g].more = []; notify() })
    expect(slotVal(`g:${DI}.${g}`)).toBe('')
    const { said, lit } = await press(`g:${DI}.${g}`)
    expect(said).toEqual([EMPTY])
    expect(lit && lit.textContent).toBe(day().ground[g].prog)
  })
  it('a jet nobody is left in: its line, and the seat is said to be empty', async () => {
    const key = `${DI}.0.0.0`
    await act(async () => { setSlotVal(key + '.p', ''); setSlotVal(key + '.w', ''); notify() })
    const { said, lit } = await press(key + '.p')
    expect(said).toEqual([EMPTY])
    expect(lit && lit.closest('.form')!.textContent).toContain(txtGet(`ff:${DI}.0.0.cs`))
  })
})

describe('the page itself is as it was', () => {
  it('nothing is printed on it: no address, no edit look, no History bubble — before a press and after', async () => {
    await act(async () => { publish(); view.toggleViewWork(DI, true); notify() })
    const clean = () => { const c = sec().cloneNode(true) as HTMLElement; c.querySelectorAll('.chgflash').forEach(e => { e.classList.remove('chgflash'); e.removeAttribute('style') }); return c.outerHTML.replace(/ class=""/g, '') }
    const before = clean()
    const { lit } = await press(`ff:${DI}.0.0.msn`)
    expect(lit).toBeTruthy()
    expect(clean()).toBe(before)
    expect(sec().querySelector('[data-bfld],[data-txt],[contenteditable],[data-area],[data-atime],[data-bombs],[data-intimes]')).toBeNull()
    expect($('.histbub')).toBeNull()
  })
  it('the copy a press reads is the day word for word, bar its addresses, and holds nothing kept from the reader', async () => {
    for (const p of [false, true]) {
      if (p) await act(async () => { publish(); view.toggleViewWork(DI, true); notify() })
      for (let di = 0; di < 7; di++) {
        const a = viewDayAddressed(di)
        expect(a).toContain(' data-bfld="')
        expect(a.replace(/ data-bfld="[^"]*"/g, '')).toBe(viewDayHTML(di))
        expect(a).not.toContain(`"pn:${di}"`)
        expect(a).not.toContain('SECRETNOTE')
      }
    }
  })
})
