// @vitest-environment jsdom
/* [AL-LOOK] HIS D3066 (1 Dec 26, answering D3064's reading): A SCREEN READER IS TOLD WHICH AMENDMENT CHANGED A MARKED
   PUCK, in words, after its name behind a comma — "changed in AL10" (the newest), "changed, waiting to go out as AL11"
   (waiting), "changed in AL3" (older: the number spoken though the screen shows a dot) — and an emptied place
   "Empty, changed in AL10" in the same three forms, never naming the man taken off; on Edit Schedule, View-only Sched
   (its working copy, its issued face, a look back) and the Scheduler Board alike. The words are a visually hidden span
   (.alsr) the seat or the place carries; the corner number itself is silenced by the alternative-text form of
   `content`, so it is never read twice. Only the mark that is drawn is spoken. A seat with no mark draws exactly as before
   (html.test.ts, parity.test.ts hold the unmarked week byte for byte). */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setDayApproved } from '../engine/publish'
import { PEOPLE } from '../engine/people'
import { slotVal } from '../engine/slots'
import { validate } from '../engine/validate'
import { initStore, writeSlot, writeText } from '../state/store'
import { commitPublishALDay } from '../state/sched-commit'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, setUnpubArm, setRestArm } from '../state/view'
import { dayHTML, viewDayHTML, dayPreviewHTML, withDaySnap } from './html'
import { boardHTML } from './board'
import { toggleOilMode, oilModeOn } from './oilmode'
import { readSchedulerCss } from '../testing/scheduler-css'

const MON = 0
const SEAT = `${MON}.0.0.0.p`, TIME = `gr:${MON}.0.str`
let pristine: any[], inputs0: string, DESK = '', NEWMAN = ''

const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true) }
const publishAL = (di: number) => { sign(di); expect((commitPublishALDay(di) as any).ok, 'AL published').toBe(true) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = () => { setPage('editsched'); return el(dayHTML(MON, true, true)) }
const board = () => { setPage('editsched'); return el(boardHTML(MON)) }
const viewFace = () => { setPage('viewsched'); try { return el(viewDayHTML(MON)) } finally { setPage('editsched') } }
const viewWork = () => { VWORK.add(MON); try { return viewFace() } finally { VWORK.clear() } }
const alId = (n: number) => SCHED.als.find((a: any) => +a.di === MON && +a.seq === n).id
/* what a screen reader hears for a seat or a place: its own hidden words, or — where the place itself is hidden from it
   (the "+ add" box) — the hidden words right after it */
const said = (e: Element | null | undefined) => {
  if (!e) return 'NO ELEMENT'
  /* a man's seat: the words are inside his puck, the element a reader lands on (chat 232's walk and both code reads);
     an emptied place: its own words */
  const own = e.querySelector(':scope > .puck > .alsr, :scope > .alsr'), next = e.nextElementSibling
  return (own || (next && next.matches('.alsr') ? next : null))?.textContent ?? 'SILENT'
}
const markedSeat = (root: Element) => root.querySelector('.seat:has(.puck):is([data-alc],[data-aln])')

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  pristine = structuredClone(DAYS)
  inputs0 = JSON.stringify(INPUTS)
  const d: any = DAYS[MON]
  d.dutywaves.forEach((dw: any, wi: number) => (dw.rows || []).forEach((r: any, ri: number) => {
    if (!DESK && r.id && PEOPLE[r.id] && !PEOPLE[r.id].special && !(r.more || []).some(Boolean)) DESK = `d:${MON}.${wi}.${ri}` }))
  NEWMAN = 'glass'
})
beforeEach(() => {
  DAYS.length = 0; structuredClone(pristine).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(inputs0).forEach((i: any) => INPUTS.push(i))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  DPREV.clear(); VWORK.clear()
  setUnpubArm(null); setRestArm(null, null)
  if (oilModeOn(MON)) toggleOilMode(MON)
  setPage('editsched')
  validate()
})

describe('D3066 — a changed puck says which amendment changed it', () => {
  it('waiting, then newest, then older: Edit Schedule, View-only Sched\'s working copy and issued face, the board', () => {
    expect(slotVal(SEAT), 'the seed seats someone here').toBeTruthy()
    expect(slotVal(SEAT)).not.toBe(NEWMAN)
    publishDay(MON)
    writeSlot(SEAT, NEWMAN)
    const W = ', changed, waiting to go out as AL1'
    expect(said(weekEdit().querySelector(`.seat[data-slot="${SEAT}"]`)), 'waiting: Edit Schedule').toBe(W)
    expect(said(markedSeat(viewWork())), 'waiting: View-only Sched\'s working copy').toBe(W)
    expect(markedSeat(viewFace()), 'waiting: the issued face draws no waiting mark, so says none').toBeNull()
    expect(said(board().querySelector(`.seat[data-slot="${SEAT}"]`)), 'waiting: the board').toBe(W)
    publishAL(MON)
    const N = ', changed in AL1'
    expect(said(weekEdit().querySelector(`.seat[data-slot="${SEAT}"]`)), 'newest: Edit Schedule').toBe(N)
    expect(said(markedSeat(viewFace())), 'newest: the issued face').toBe(N)
    expect(said(board().querySelector(`.seat[data-slot="${SEAT}"]`)), 'newest: the board').toBe(N)
    writeText(TIME, '0915'); publishAL(MON)
    /* older: the screen shows a dot; the number is spoken */
    for (const [face, e] of [['Edit Schedule', weekEdit().querySelector(`.seat[data-slot="${SEAT}"]`)], ['the issued face', markedSeat(viewFace())],
      ['the board', board().querySelector(`.seat[data-slot="${SEAT}"]`)]] as const) {
      expect(e?.getAttribute('data-alo'), `older: ${face} draws the dot`).toBe('1')
      expect(said(e), `older: ${face}`).toBe(N)
    }
    /* a look back at AL1: that version's newest */
    expect(said(markedSeat(el(dayPreviewHTML(MON, alId(1), false)))), 'a look back on the week').toBe(N)
    expect(said(markedSeat(el(withDaySnap(MON, alId(1), () => boardHTML(MON, true))))), 'a look back on the board').toBe(N)
  })

  it('a desk\'s holder (the week\'s list seat and the board\'s): the same words', () => {
    publishDay(MON)
    writeSlot(DESK, NEWMAN)
    expect(said(weekEdit().querySelector(`.seat[data-slot="${DESK}"]`))).toBe(', changed, waiting to go out as AL1')
    expect(said(board().querySelector(`.seat[data-slot="${DESK}"]`))).toBe(', changed, waiting to go out as AL1')
    publishAL(MON)
    expect(said(weekEdit().querySelector(`.seat[data-slot="${DESK}"]`))).toBe(', changed in AL1')
    expect(said(board().querySelector(`.seat[data-slot="${DESK}"]`))).toBe(', changed in AL1')
  })

  it('changed in an older amendment and changed again while waiting: only the mark that is drawn is spoken', () => {
    publishDay(MON)
    writeSlot(SEAT, NEWMAN); publishAL(MON)
    writeText(TIME, '0915'); publishAL(MON)
    writeSlot(SEAT, 'stiff')
    for (const e of [weekEdit().querySelector(`.seat[data-slot="${SEAT}"]`), board().querySelector(`.seat[data-slot="${SEAT}"]`), markedSeat(viewWork())]) {
      const n = e?.getAttribute('data-aln'), c = e?.getAttribute('data-alc')
      expect(n || c, 'a mark is drawn').toBeTruthy()
      expect(said(e)).toBe(n ? `, changed, waiting to go out as AL${n}` : `, changed in AL${c}`)
      expect(e!.querySelectorAll('.alsr').length, 'one set of words').toBe(1)
    }
  })

  it('a seat with no mark carries no words, and a draft day none', () => {
    expect(weekEdit().querySelector('.alsr'), 'an untouched week').toBeNull()
    expect(board().querySelector('.alsr')).toBeNull()
    writeSlot(SEAT, NEWMAN)   // a draft day: no amendment mark, so nothing spoken
    expect(weekEdit().querySelector('.alsr')).toBeNull()
  })
})

describe('D3066 — the words belong to the puck a reader lands on (Tab, or a swipe on his iPhone)', () => {
  /* chat 232's walk (S2) and both code reads: the words sat beside the puck, in the seat, while the puck is the element
     that takes the keys (tabindex 0) — so Tab named it "Blade IP" alone, and VoiceOver's swipe would stop on the puck
     and then on ", changed in AL2" by itself. D3066 asks for the words after the name, in one breath. */
  it('Edit Schedule, View-only Sched, the board, a desk: the focusable puck holds the words, once', () => {
    publishDay(MON)
    writeSlot(SEAT, NEWMAN); writeSlot(DESK, NEWMAN)
    const W = ', changed, waiting to go out as AL1'
    for (const [face, e] of [['Edit Schedule', weekEdit().querySelector(`.seat[data-slot="${SEAT}"]`)],
      ['View-only Sched\'s working copy', markedSeat(viewWork())], ['the board', board().querySelector(`.seat[data-slot="${SEAT}"]`)],
      ['a desk on Edit Schedule', weekEdit().querySelector(`.seat[data-slot="${DESK}"]`)],
      ['a desk on the board', board().querySelector(`.seat[data-slot="${DESK}"]`)]] as const) {
      const pk = e?.querySelector(':scope > .puck[tabindex="0"]')
      expect(pk?.querySelector(':scope > .alsr')?.textContent, `${face}: inside the puck that takes the keys`).toBe(W)
      expect(e!.querySelectorAll('.alsr').length, `${face}: said once`).toBe(1)
    }
  })
})

describe('D3019 — the board\'s OIL view marks no name, so says no amendment', () => {
  /* both code reads: an ALL / ALL AVAIL placeholder is "special", so it skipped the OIL view's own seat and fell through
     to the ordinary marked seat — its corner number, and now its words — though D3019 leaves names unmarked there; on the
     Common Programme the OIL list's places drop blanks and repeats, so the mark could even be another place's */
  it('an ALL AVAIL placeholder changed in AL1 wears no mark and no words in the OIL view; leaving it brings both back', () => {
    const AA = `a:${MON}.1.0`
    expect(slotVal(AA), 'the seed seats a man on the Common Programme row').toBeTruthy()
    publishDay(MON)
    writeSlot(AA, 'allavail'); writeSlot(DESK, 'allavail'); publishAL(MON)   // the Common Programme and a desk (sbSeat — the fix read's gap)
    expect(board().querySelector(`.seat[data-slot="${DESK}"]`)?.getAttribute('data-alc'), 'the desk, out of the mode: marked').toBe('1')
    const aa = (root: Element) => [...root.querySelectorAll('.seat')].find(s => s.querySelector('.puck.allavail'))
    expect(aa(board())?.getAttribute('data-alc'), 'out of the mode: marked').toBe('1')
    toggleOilMode(MON)
    const b = board()
    expect(aa(b), 'the placeholder is drawn in the mode').toBeTruthy()
    expect(b.querySelector('.seat[data-alc],.seat[data-aln]'), 'no seat marked in the OIL view').toBeNull()
    expect(b.querySelector('.alsr'), 'and nothing spoken of an amendment').toBeNull()
    toggleOilMode(MON)
    expect(said(aa(board())), 'back after it').toBe(', changed in AL1')
  })
})

describe('D3066 — an emptied place says "Empty, changed in …", never the man taken off', () => {
  it('a cockpit seat: Edit Schedule\'s "+ FCP", the view page\'s place, the board\'s "+ FCP" and its look back', () => {
    publishDay(MON)
    const was = PEOPLE[slotVal(SEAT)].cs
    writeSlot(SEAT, '')
    const W = ', Empty, changed, waiting to go out as AL1', N = ', Empty, changed in AL1'
    expect(said(weekEdit().querySelector(`.seat.empty-slot[data-slot="${SEAT}"]`)), 'waiting: Edit Schedule').toBe(W)
    expect(said(viewWork().querySelector('.seat.algone')), 'waiting: the working copy').toBe(W)
    expect(said(board().querySelector(`.sb-slot.empty[data-slot="${SEAT}"]`)), 'waiting: the board').toBe(W)
    publishAL(MON)
    expect(said(weekEdit().querySelector(`.seat.empty-slot[data-slot="${SEAT}"]`))).toBe(N)
    expect(said(viewFace().querySelector('.seat.algone')), 'the issued face').toBe(N)
    expect(said(board().querySelector(`.sb-slot.empty[data-slot="${SEAT}"]`))).toBe(N)
    writeText(TIME, '0915'); publishAL(MON)
    expect(said(viewFace().querySelector('.seat.algone')), 'older: the number spoken').toBe(N)
    expect(said(el(withDaySnap(MON, alId(1), () => boardHTML(MON, true))).querySelector('.sb-slot.algone')), 'a look back on the board').toBe(N)
    for (const root of [weekEdit(), viewFace(), board()]) expect(root.querySelector('.alsr')?.textContent || '', 'never the man taken off').not.toContain(was)
  })

  it('a desk left empty: the "+ add" box where it can be filled, a small place where it cannot', () => {
    publishDay(MON)
    writeSlot(DESK, '')
    expect(said(weekEdit().querySelector(`[data-fill="${DESK}.+"] .addz.algone`)), 'Edit Schedule\'s "+ add"').toBe(', Empty, changed, waiting to go out as AL1')
    expect(said(board().querySelector(`[data-fill="${DESK}.+"] .addz.algone`)), 'the board\'s "+ add"').toBe(', Empty, changed, waiting to go out as AL1')
    publishAL(MON)
    const place = viewFace().querySelector('span.algone')
    expect(said(place), 'the issued face\'s small place').toBe(', Empty, changed in AL1')
    expect(place?.getAttribute('aria-hidden'), 'the place itself is read, so it is not hidden').toBeNull()
  })
})

describe('D3066 — the corner number is not read twice', () => {
  it('every corner number\'s rule gives its generated text an empty alternative, after the plain form', () => {
    const css = readSchedulerCss().replace(/\/\*[\s\S]*?\*\//g, '')
    for (const sel of ['.seat[data-alc]::after', '.seat[data-aln]::after', '.algone[data-alc]::after', '.algone[data-aln]::after']) {
      const i = css.indexOf(sel + '{'); expect(i, sel).toBeGreaterThan(-1)
      const body = css.slice(i, css.indexOf('}', i))
      const a = sel.includes('aln') ? 'data-aln' : 'data-alc'
      expect(body, `${sel}: the plain number first, for a browser without the alternative form`).toMatch(new RegExp(`content:attr\\(${a}\\);`))
      expect(body, `${sel}: then silenced for a screen reader`).toMatch(new RegExp(`content:attr\\(${a}\\) / ""`))
    }
    expect(css, 'the hidden words\' own style').toMatch(/\.alsr\b[^{]*\{[^}]*clip/)
  })
})
