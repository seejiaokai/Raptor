// @vitest-environment jsdom
/* [AL-LOOK] STEP 3a — A PLACE AN AMENDMENT EMPTIED KEEPS ITS MARK (plan 2026-11-27-al-look-plan.md §3 step 3a; his D2975,
   D2980, D3010, D3019; written from the fresh Fable's table, docs/superpowers/briefs/2026-12-01-al-look-step3a-table-
   fable.md, its tests named here by number). Each emptied place carries the mark of its own key in its three states —
   waiting (data-aln), newest (data-alc), older (data-alc + data-alo) — on an element that is drawn where the man or the
   words were: the week's empty cockpit seat (already), the board's empty seat, a desk's "+ add" box where it can be
   filled, a small empty place (.algone) where it cannot, the read-only week's empty remark and area. The step's settled
   part only; the cases its table names that this step leaves for later are listed in its commit. */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setDayApproved, dayCurVer, alAttr, markEdit } from '../engine/publish'
import { PEOPLE } from '../engine/people'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { areaText, atimeText } from './html'
import { slotVal } from '../engine/slots'
import { STORE_CFG, storesText } from '../engine/stores'
import { dayDrafts, draftDup } from '../engine/drafts'
import { validate } from '../engine/validate'
import { initStore, writeSlot, writeText } from '../state/store'
import { commitPublishALDay } from '../state/sched-commit'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, setUnpubArm, setRestArm } from '../state/view'
import { dayHTML, viewDayHTML, dayPreviewHTML, withDaySnap } from './html'
import { boardHTML } from './board'
import { toggleOilMode, oilModeOn } from './oilmode'

const MON = 0
const SEAT = `${MON}.0.0.0.p`, TIME = `gr:${MON}.0.str`
let pristine: any[], inputs0: string, DESK = '', AREA = ''

const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true) }
const publishAL = (di: number) => { sign(di); expect((commitPublishALDay(di) as any).ok, 'AL published').toBe(true) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = () => { setPage('editsched'); return el(dayHTML(MON, true, true)) }
const board = () => { setPage('editsched'); return el(boardHTML(MON)) }
const viewFace = () => { setPage('viewsched'); try { return el(viewDayHTML(MON)) } finally { setPage('editsched') } }
const alId = (n: number) => SCHED.als.find((a: any) => +a.di === MON && +a.seq === n).id
const state = (e: Element | null | undefined) => !e ? 'none'
  : e.getAttribute('data-aln') ? `W${e.getAttribute('data-aln')}` : e.getAttribute('data-alc') ? `${e.getAttribute('data-alo') ? 'O' : 'N'}${e.getAttribute('data-alc')}` : 'unmarked'

/* the story every test walks: the day published; an emptying waits (W1), goes out as AL1 (N1), then AL2 changes
   something else so AL1's emptying is older (O1) */
function walk(empty: () => void, read: () => (string | Element | null | undefined)[], before?: () => void) {
  if (before) before()
  publishDay(MON)
  empty()
  const w = read().map(x => typeof x === 'string' ? x : state(x))
  publishAL(MON)
  const n = read().map(x => typeof x === 'string' ? x : state(x))
  writeText(TIME, '0915'); publishAL(MON)
  const o = read().map(x => typeof x === 'string' ? x : state(x))
  return { w, n, o }
}

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  pristine = structuredClone(DAYS)
  inputs0 = JSON.stringify(INPUTS)
  /* the seed's own places: a desk with one man and nobody else, a formation with an area */
  const d: any = DAYS[MON]
  d.dutywaves.forEach((dw: any, wi: number) => (dw.rows || []).forEach((r: any, ri: number) => {
    if (!DESK && r.id && PEOPLE[r.id] && !PEOPLE[r.id].special && !(r.more || []).some(Boolean)) DESK = `d:${MON}.${wi}.${ri}` }))
  d.waves.forEach((w: any, gi: number) => (w.formations || []).forEach((f: any, li: number) => { if (!AREA && areaText(f)) AREA = `ar:${MON}.${gi}.${li}` }))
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

describe('[AL-LOOK] step 3a — an emptied cockpit seat', () => {
  it('table 1–3: Edit Schedule\'s "+ FCP", View-only Sched\'s empty seat and the board\'s "+ FCP" carry W, N, O', () => {
    expect(slotVal(SEAT), 'the seed seats someone here').toBeTruthy()
    const r = walk(() => writeSlot(SEAT, ''), () => {
      VWORK.add(MON); const draft = viewFace().querySelector('.seat:not([data-slot]):not(:has(.puck))'); VWORK.clear()
      return [
        weekEdit().querySelector(`.seat.empty-slot[data-slot="${SEAT}"]`),
        draft,
        viewFace().querySelector('.seat:not([data-slot]):not(:has(.puck))[data-alc]'),
        board().querySelector(`.sb-slot.empty[data-slot="${SEAT}"]`),
      ]
    })
    expect(r.w, 'waiting: Edit Schedule, the view page\'s working draft, the issued face (none), the board').toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n, 'AL1 out').toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o, 'AL2 out: AL1 older').toEqual(['O1', 'O1', 'O1', 'O1'])
    expect(board().querySelector(`.sb-slot.empty[data-slot="${SEAT}"]`)?.classList.contains('algone'), 'the board\'s empty seat wears the corner mark').toBe(true)
  })

  it('table 4: a look back at AL1 on the board — "— FCP empty —" carries AL1 as that look\'s newest, nothing of AL2', () => {
    walk(() => writeSlot(SEAT, ''), () => [])
    const look = el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))
    const place = look.querySelector('.sb-slot.algone')
    expect(place?.textContent).toContain('FCP empty')
    expect(state(place)).toBe('N1')
    expect(look.querySelector('[data-alc="2"]:not(.verchip)'), 'nothing of AL2 anywhere in a look at AL1').toBeNull()
    /* table 20: while an emptying waits, the issued face shows no waiting mark anywhere */
    writeSlot(DESK, '')
    expect(viewFace().querySelector('[data-alp],[data-aln]'), 'nothing waiting on the issued face').toBeNull()
  })

  it('table 16: the board in OIL mode marks no emptied seat or desk; leaving the mode brings them back (D3019)', () => {
    walk(() => { writeSlot(SEAT, ''); writeSlot(DESK, '') }, () => [])
    expect(board().querySelectorAll('.algone').length, 'the marks, out of the mode').toBeGreaterThan(0)
    toggleOilMode(MON)
    expect(oilModeOn(MON)).toBe(true)
    expect(board().querySelectorAll('.algone').length, 'none in the mode').toBe(0)
    toggleOilMode(MON)
    expect(board().querySelectorAll('.algone').length, 'back after it').toBeGreaterThan(0)
  })
})

describe('[AL-LOOK] step 3a — a man taken off a desk, the desk left empty (D2980, D3010)', () => {
  it('table 5–6: the "+ add" box where it can be filled, a small empty place where it cannot — W, N, O', () => {
    expect(DESK, 'the seed has a desk with one man').toBeTruthy()
    const cell = (root: Element) => root.querySelector(`[data-fill="${DESK}.+"]`) || [...root.querySelectorAll('.ppl')].find(p => p.querySelector('.algone'))
    const r = walk(() => writeSlot(DESK, ''), () => {
      VWORK.add(MON); const draft = viewFace().querySelector('span.algone'); VWORK.clear()
      return [weekEdit().querySelector(`[data-fill="${DESK}.+"] .addz.algone`), draft, viewFace().querySelector('span.algone'), board().querySelector(`[data-fill="${DESK}.+"] .addz.algone`)]
    })
    expect(r.w, 'waiting: Edit Schedule\'s + add, the working draft\'s place, the issued face (none), the board\'s + add').toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    const look = el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))
    expect(state(look.querySelector('span.algone')), 'a look back on the board: a small place, AL1 newest').toBe('N1')
    const weekLook = el(dayPreviewHTML(MON, alId(1), false))
    expect(state(weekLook.querySelector('span.algone')), 'a look back on the week').toBe('N1')
    expect(cell(weekEdit())?.querySelectorAll('.addz').length, 'one "+ add" box, the marked one').toBe(1)
  })

  it('table 17: filled again, the desk loses its emptied mark and the man wears the ordinary one', () => {
    walk(() => writeSlot(DESK, ''), () => [])
    writeSlot(DESK, 'glass')
    expect(weekEdit().querySelector(`[data-fill="${DESK}.+"] .algone`)).toBeNull()
    expect(state(weekEdit().querySelector(`.seat[data-slot="${DESK}"]`)), 'the new man waits').toMatch(/^W/)
  })

  it('table 18 (D98): the same man put back while waiting — nothing pending, no mark', () => {
    publishDay(MON)
    const was = slotVal(DESK)
    writeSlot(DESK, ''); writeSlot(DESK, was)
    expect(alAttr(DESK)).toBe('')
    expect(weekEdit().querySelector('.algone')).toBeNull()
  })
})

describe('[AL-LOOK] step 3a — a deleted remark and a cleared area on the read-only week (D2975)', () => {
  it('table 9: the view page\'s empty remark draws a marked element, N then O', () => {
    /* the Original goes out with a remark on the first Ground Programme row, AL1 deletes it */
    const RMK = `gr:${MON}.0.rmks`
    const r = walk(() => writeText(RMK, ''), () => [viewFace().querySelector('.rmk.rk-e [data-alc]')], () => writeText(RMK, 'BRING KIT'))
    expect(r.n).toEqual(['N1']); expect(r.o).toEqual(['O1'])
    const look = el(dayPreviewHTML(MON, alId(1), false))
    expect(look.querySelector('.rmk.rk-e .ntx[data-alc="1"]:not([data-alo])'), 'a look back at AL1').toBeTruthy()
  })

  it('table 11: a cleared area keeps its strip and its marked cell on the read-only week', () => {
    expect(AREA, 'the seed has a formation with an area').toBeTruthy()
    /* the area box's own write (ui/textedit.ts): the formation's area set, its key marked, one command */
    const clear = () => { const [gi, li] = AREA.slice(3).split('.').slice(1).map(Number); const f = (DAYS[MON] as any).waves[gi].formations[li]
      const was = areaText(f); f.area = ''; schedWrite(SCHED_TYPES.text, () => markEdit(AREA, was, ''), { key: AREA }) }
    const r = walk(clear, () => [viewFace().querySelector(`.areacell[data-alc]`)])
    expect(r.n).toEqual(['N1']); expect(r.o).toEqual(['O1'])
  })
})

/* HIS ROUND-4 ANSWERS, built (D3011, D3010 — 30 Nov 26, "all as recommended"): a man taken off a simulator seat, or off
   a row that keeps other people, leaves the same corner mark as a desk or a jet seat — on the week a small empty place
   after the people still on the row; on the Scheduler Board on the dashed "+" box he leaves, and where the board draws
   no such box for that row, a small empty place after the others (the step-3a table's reading); read-only, a small
   empty place (D3010). A place at the END of a row's list is trimmed away when emptied (engine/slots.ts), so its mark
   is read past the list's length. Seeds: Monday's OFT EP-6N (three on its pax list), EP-4 (FCP haowen, RCP stiff), the
   second Ground Programme row and the second Common Programme row. */
describe('[AL-LOOK] D3011, D3010 — a man taken off a sim seat, or off a row that keeps others', () => {
  const EP6N = `s:${MON}.oft.4`, EP4 = `s:${MON}.oft.0`, GROW = `g:${MON}.1`, CROW = `a:${MON}.1`
  /* the one small empty place on a face, and whether it sits after the people still on the row */
  const spot = (root: Element) => root.querySelector('.ppl span.algone:not(.addz):not(.sb-slot)')
  const afterPeople = (e: Element | null) => !!e && !!e.previousElementSibling && e.previousElementSibling.matches('.seat')
  const faces = () => {
    VWORK.add(MON); const draft = spot(viewFace()); VWORK.clear()
    return [spot(weekEdit()), draft, spot(viewFace())]
  }

  it('a sim\'s passenger seat (the middle of three): the week\'s small place after the two left; the board\'s dashed "+" — W, N, O', () => {
    const KEY = `${EP6N}.pax.1`
    expect(slotVal(KEY), 'the seed seats someone there').toBeTruthy()
    const r = walk(() => writeSlot(KEY, ''), () => [...faces(), board().querySelector(`.sb-slot.empty[data-slot="${KEY}"]`)])
    expect(r.w, 'waiting: Edit Schedule, the working draft, the issued face (none), the board').toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    const w = weekEdit()
    expect(afterPeople(spot(w)), 'after the people still on the row').toBe(true)
    expect(spot(w)!.closest(`[data-fill="${EP6N}.+"]`), 'in that row\'s own cell').toBeTruthy()
    expect(board().querySelector(`.sb-slot.empty[data-slot="${KEY}"]`)!.classList.contains('algone'), 'the board\'s "+" wears the corner mark').toBe(true)
    expect(state(el(withDaySnap(MON, alId(1), () => boardHTML(MON, true))).querySelector('.ppl span.algone')), 'a look back on the board: a small place, AL1 newest').toBe('N1')
  })

  it('a sim\'s RCP seat: the same, and in OIL mode the board marks none (D3019)', () => {
    const KEY = `${EP4}.w`
    const r = walk(() => writeSlot(KEY, ''), () => [...faces(), board().querySelector(`.sb-slot.empty[data-slot="${KEY}"]`)])
    expect(r.w).toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    toggleOilMode(MON)
    expect(board().querySelectorAll('.algone').length, 'none in the mode').toBe(0)
    toggleOilMode(MON)
  })

  it('the last of a Ground Programme row\'s extras (trimmed away when emptied): a small place after the man left, every page', () => {
    const KEY = `${GROW}.x0`
    const r = walk(() => writeSlot(KEY, ''), () => [...faces(), spot(board())], () => writeSlot(KEY, 'glass'))
    expect(r.w).toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    expect(spot(weekEdit())!.closest(`[data-fill="${GROW}.+"]`), 'in that row\'s cell on the week').toBeTruthy()
    expect(spot(board())!.closest(`[data-fill="${GROW}.+"]`), 'and on the board').toBeTruthy()
    expect(afterPeople(spot(weekEdit()))).toBe(true)
  })

  it('a Common Programme row\'s second man (trimmed away when emptied): the same', () => {
    const KEY = `${CROW}.1`
    const r = walk(() => writeSlot(KEY, ''), () => [...faces(), spot(board())], () => writeSlot(KEY, 'glass'))
    expect(r.w).toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    expect(spot(weekEdit())!.closest(`[data-fill="${CROW}.+"]`)).toBeTruthy()
  })

  it('a desk\'s first man taken off while a second stays: a small place after him, never the "+ add" box (D3011 over D2980)', () => {
    const r = walk(() => writeSlot(DESK, ''), () => [...faces(), spot(board())], () => writeSlot(`${DESK}.x0`, 'glass'))
    expect(r.w).toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(weekEdit().querySelector('.addz.algone'), 'the "+ add" box wears nothing').toBeNull()
    expect(board().querySelector('.addz.algone')).toBeNull()
  })

  /* A sim row that keeps an outside squadron's typed crew name ("SIMS (EXT SQN)") draws no seat boxes once nobody sits in
     it — only the typed name. A man taken off its FCP leaves the week its small empty place after the name; the board drew
     nothing (the Fable check of D3013's gap) and now draws the same small place, read-only or not; OIL mode none (D3019). */
  it('a typed-name sim row\'s emptied seat: the same small place on the board as on the week — W, N, O; a look back; OIL mode none', () => {
    const ri = (DAYS[MON] as any).sims.oft.findIndex((r: any) => typeof r.who === 'string' && r.who && !r.p && !r.w)
    expect(ri, 'the seed has a typed-name sim row').toBeGreaterThanOrEqual(0)
    const KEY = `s:${MON}.oft.${ri}.p`
    const inRow = (root: Element) => { const t = [...root.querySelectorAll('.itxt')].find(e => /EXT SQN/.test(e.textContent || ''))
      return t ? t.closest('.ppl')!.querySelector('span.algone:not(.addz):not(.sb-slot)') : null }
    const r = walk(() => writeSlot(KEY, ''), () => {
      VWORK.add(MON); const draft = inRow(viewFace()); VWORK.clear()
      return [inRow(weekEdit()), draft, inRow(viewFace()), inRow(board())]
    }, () => writeSlot(KEY, 'haowen'))
    expect(r.w, 'waiting: Edit Schedule, the working draft, the issued face (the man still on it), the board').toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    expect(state(inRow(el(withDaySnap(MON, alId(1), () => boardHTML(MON, true))))), 'a look back on the board: AL1 newest').toBe('N1')
    toggleOilMode(MON)
    expect(board().querySelectorAll('.algone').length, 'none in the mode').toBe(0)
    toggleOilMode(MON)
  })
})

/* HIS D3018 (30 Nov 26) ON THE BOARD: any other typed box an amendment empties — a callsign, a mission, a time on a row
   with nobody on it — keeps the short mark a deleted remark keeps. The board's boxes are <input>s and <textarea>s, which
   the stylesheet cannot tell are empty where they carry no hint, so the box's builder says so: a marked, empty box with
   no hint wears `.alemp` (board-html.ts alEmp), and the stylesheet draws the short mark from it (amendretest). */
describe('[AL-LOOK] D3018 — the board\'s emptied box with no hint', () => {
  const box = (root: Element, k: string) => root.querySelector(`[data-bfld="${k}"]`)
  const emp = (e: Element | null) => (e ? (e.classList.contains('alemp') ? 'alemp' : 'plain') : 'none')
  it('a callsign and a mission emptied: their boxes carry W, N, O and say they are empty; the box beside them does not', () => {
    const CS = `ff:${MON}.0.0.cs`, MSN = `ff:${MON}.0.0.msn`
    const r = walk(() => { expect(writeText(CS, '')).toBe(true); expect(writeText(MSN, '')).toBe(true) },
      () => { const b = board(); return [box(b, CS), box(b, MSN), emp(box(b, CS)), emp(box(b, MSN))] })
    expect(r.w).toEqual(['W1', 'W1', 'alemp', 'alemp'])
    expect(r.n).toEqual(['N1', 'N1', 'alemp', 'alemp'])
    expect(r.o).toEqual(['O1', 'O1', 'alemp', 'alemp'])
    expect(emp(box(board(), `ff:${MON}.0.0.to`)), 'an untouched box').toBe('plain')
    const look = el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))
    expect([state(box(look, CS)), emp(box(look, CS))], 'a look back at AL1').toEqual(['N1', 'alemp'])
  })
  it('a row with nobody on it, both its times emptied: the same; typed again, the box is no longer said empty', () => {
    const ri = (DAYS[MON] as any).sims.oft.findIndex((r: any) => typeof r.who === 'string' && r.who && !r.p && !r.w)
    const S = `sr:${MON}.oft.${ri}.str`, E = `sr:${MON}.oft.${ri}.end`
    const r = walk(() => { expect(writeText(S, '')).toBe(true); expect(writeText(E, '')).toBe(true) },
      () => { const b = board(); return [box(b, S), box(b, E), emp(box(b, S)), emp(box(b, E))] })
    expect(r.w).toEqual(['W1', 'W1', 'alemp', 'alemp'])
    expect(r.o).toEqual(['O1', 'O1', 'alemp', 'alemp'])
    expect(writeText(S, '1400')).toBe(true)
    expect(emp(box(board(), S)), 'a time typed again').toBe('plain')
  })
  it('a cleared area on the working board (a typed span with no hint) says it is empty; read-only, the plain empty span', () => {
    expect(AREA, 'the seed has a formation with an area').toBeTruthy()
    const cell = (root: Element) => root.querySelector(`.areacell[data-area="${AREA.slice(3)}"]`)
    /* the area box's own write (ui/textedit.ts), as table 11 above */
    const clear = () => { const [gi, li] = AREA.slice(3).split('.').slice(1).map(Number); const f = (DAYS[MON] as any).waves[gi].formations[li]
      const was = areaText(f); f.area = ''; schedWrite(SCHED_TYPES.text, () => markEdit(AREA, was, ''), { key: AREA }) }
    const r = walk(clear, () => { const c = cell(board()); return [c, emp(c), c?.textContent === '' ? 'empty' : 'words'] })
    expect(r.w).toEqual(['W1', 'alemp', 'empty'])
    expect(r.n).toEqual(['N1', 'alemp', 'empty'])
    expect(r.o).toEqual(['O1', 'alemp', 'empty'])
    const look = el(withDaySnap(MON, alId(1), () => boardHTML(MON, true))).querySelector('.areacell[data-alc]')
    expect([look?.textContent, emp(look!)], 'a look back: the plain empty span, no class').toEqual(['', 'plain'])
  })
  /* THE FIX LIST'S ITEM 4 (Opus F2): with BOTH the area and its time cleared, a read-only board — a look back, or the
     board in OIL mode — drew no AREA strip at all, so the emptied places had nothing to wear their mark on (the week
     draws the strip while goneAttr answers). It is drawn read-only while either keeps a mark; never in OIL mode (D3019) */
  it('fix 4: area and area time both cleared — a look back on the board keeps the strip and its mark; OIL mode none', () => {
    const [gi, li] = AREA.slice(3).split('.').slice(1).map(Number)
    const AT = `at:${MON}.${gi}.${li}`
    const clear = () => { const f = (DAYS[MON] as any).waves[gi].formations[li], wa = areaText(f), wt = atimeText(f)
      f.area = ''; f.atime = ''
      schedWrite(SCHED_TYPES.text, () => { markEdit(AREA, wa, ''); markEdit(AT, wt, '') }, { key: AREA }) }
    walk(clear, () => [])
    const look = el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))
    expect(state(look.querySelector(`.sb-area .areacell[data-alc]`)), 'a look back at AL1: the cleared area, its newest').toBe('N1')
    expect(state(look.querySelector(`.sb-area .timecell[data-alc]`)), 'and its time').toBe('N1')
    toggleOilMode(MON)
    expect(board().querySelectorAll('.sb-area [data-alc]').length, 'OIL mode: no mark (D3019)').toBe(0)
  })
  /* THE FIX LIST'S ITEM 7 (Astra 1): the marks of a list's emptied places were looked for past the list's end only up to
     the first place with none, and never past 16. A desk's extras [empty, Bane] out, then Bane taken off: the list is
     trimmed to nothing, the place before his carries no mark, so his place was never found. Every marked place is found */
  it('fix 7: a man taken off the last of a desk\'s extras, an unmarked place before him — his place keeps its mark', () => {
    const [w, r] = DESK.slice(2).split('.').slice(1).map(Number)
    const row = () => (DAYS[MON] as any).dutywaves[w].rows[r]
    const res = walk(() => writeSlot(`${DESK}.x1`, ''), () => [weekEdit(), viewFace(), board()].map(f => {
      const m = [...f.querySelectorAll('.algone')]; return m.length === 1 ? state(m[0]) : `${m.length} places` }),
    () => { row().more = ['', 'bane'] })
    expect(row().more || [], 'the list trimmed to nothing').toEqual([])
    expect(res.w, 'waiting: Edit Schedule, the issued face (none), the board').toEqual(['W1', '0 places', 'W1'])
    expect(res.n).toEqual(['N1', 'N1', 'N1'])
    expect(res.o).toEqual(['O1', 'O1', 'O1'])
  })
  /* THE FIX LIST'S ITEM 5 (Opus F6, Fable F3; his D3018): read-only, two typed boxes an amendment emptied drew nothing —
     a Common Programme row's sub-line, and a public block note — so View-only Sched and a look back showed no mark where
     Edit Schedule showed one. Each keeps its empty marked element, as a deleted remark does */
  it('fix 5: an emptied Common Programme sub-line and an emptied public note keep their mark read-only', () => {
    const SUB = `ap:${MON}.0.sub`, NOTE = `pn:${MON}`
    const r = walk(() => { expect(writeText(SUB, '')).toBe(true); expect(writeText(NOTE, '')).toBe(true) }, () => {
      const v = viewFace(); return [v.querySelector('.ah-row .sub[data-alc]'), v.querySelector('.blknote[data-alc]')] },
    () => { const d: any = DAYS[MON]; d.allhands[0].sub = 'ROOM 2'; d.prognotes = 'BRING ID'; d.npub = [...(d.npub || []), 'pn'] })
    expect(r.n, 'AL1 out: the issued face').toEqual(['N1', 'N1'])
    expect(r.o, 'AL2 out: AL1 older').toEqual(['O1', 'O1'])
    const look = el(dayPreviewHTML(MON, alId(1), false))
    expect([state(look.querySelector('.ah-row .sub[data-alc]')), state(look.querySelector('.blknote[data-alc]'))], 'a look back at AL1').toEqual(['N1', 'N1'])
  })
  it('a box with a hint keeps the hint\'s way (D3020 for a remark): never .alemp; a draft day: never', () => {
    const LBL = `sr:${MON}.oft.0.label`
    walk(() => expect(writeText(LBL, '')).toBe(true), () => [])
    expect(emp(box(board(), LBL)), 'the sim label, hinted "EP SIM"').toBe('plain')
    SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.pending = {}; SCHED.changes = {}; SCHED.als = []
    expect(writeText(`ff:${MON}.0.0.cs`, '')).toBe(true)
    expect(emp(box(board(), `ff:${MON}.0.0.cs`)), 'a draft day').toBe('plain')
  })
})

/* THE FIX READS' CASE B (1 Dec 26, docs/superpowers/briefs/2026-12-01-al-look-fix-reads.md — Opus's finding 1): a box's
   key can carry more than its own words — a sim row's label key files its typed crew name, CX, flag and reason too, a
   Ground item's name its CX, flag, ⓘ and reason (engine/restore.ts dayKeys) — so a box that was ALWAYS blank wore the
   emptied place's short mark the moment one of those changed. The mark is the emptied place's only where the box's own
   words were there before: the board's hinted box wears `alhemp` then (the hinted-box rule is scoped to it), the week's
   empty box `alnemp` where it was never emptied (the week's emptied-place rules skip it); emptied at an earlier
   amendment than its key's latest, it wears that amendment's mark. */
describe('[AL-LOOK] fix-read case B — a blank box never emptied wears no emptied mark', () => {
  const box = (root: Element, k: string) => root.querySelector(`[data-bfld="${k}"]`)
  const ri = () => (DAYS[MON] as any).sims.oft.findIndex((r: any) => typeof r.who === 'string' && r.who && !r.p && !r.w)
  const LBL = () => `sr:${MON}.oft.${ri()}.label`
  const hemp = (e: Element | null) => (e ? (e.classList.contains('alhemp') ? 'emptied' : 'plain') : 'none')
  const nemp = (e: Element | null) => (e ? (e.classList.contains('alnemp') ? 'never' : 'emptied') : 'none')
  /* the read-only week's label: the name span of the typed-name row */
  const roLbl = (root: Element) => { const t = [...root.querySelectorAll('.itxt')].find(e => /SQN/.test(e.textContent || ''))
    return t ? t.closest('.pl-row')!.querySelector('.nm .ntx') : null }
  const cx = (on: boolean) => { const r = (DAYS[MON] as any).sims.oft[ri()], k = LBL()
    schedWrite(SCHED_TYPES.text, () => { r.cx = on; markEdit(k, on ? '' : 'CX', on ? 'CX' : '') }, { key: k }) }
  it('a blank sim label, its typed crew name changed: the label box wears the key\'s mark but no emptied place — board and week, W, N, O', () => {
    const r = walk(() => expect(writeText(`sr:${MON}.oft.${ri()}.who`, 'OTHER SQN')).toBe(true), () => {
      const b = box(board(), LBL()), w = weekEdit().querySelector(`[data-txt="${LBL()}"]`)
      VWORK.add(MON); const draft = roLbl(viewFace()); VWORK.clear()
      return [b, hemp(b), w, nemp(w), draft, nemp(draft)]
    }, () => { (DAYS[MON] as any).sims.oft[ri()].label = '' })
    expect(r.w, 'waiting').toEqual(['W1', 'plain', 'W1', 'never', 'W1', 'never'])
    expect(r.n, 'AL1 out').toEqual(['N1', 'plain', 'N1', 'never', 'N1', 'never'])
    expect(r.o, 'AL2 out').toEqual(['O1', 'plain', 'O1', 'never', 'O1', 'never'])
    expect(nemp(roLbl(viewFace())), 'the issued face').toBe('never')
  })
  it('a blank sim label, only its CX toggled: no emptied place on the board or the week', () => {
    const r = walk(() => cx(true), () => [hemp(box(board(), LBL())), nemp(weekEdit().querySelector(`[data-txt="${LBL()}"]`))],
      () => { (DAYS[MON] as any).sims.oft[ri()].label = '' })
    expect([r.w, r.n, r.o]).toEqual([['plain', 'never'], ['plain', 'never'], ['plain', 'never']])
  })
  it('a label that had words, emptied: the emptied place on the board and the week, W, N, O', () => {
    const r = walk(() => expect(writeText(LBL(), '')).toBe(true), () => {
      const b = box(board(), LBL()), w = weekEdit().querySelector(`[data-txt="${LBL()}"]`)
      return [b, hemp(b), w, nemp(w), nemp(roLbl(viewFace()))]
    })
    expect(r.w, 'waiting (the issued face still has the words)').toEqual(['W1', 'emptied', 'W1', 'emptied', 'emptied'])
    expect(r.n).toEqual(['N1', 'emptied', 'N1', 'emptied', 'emptied'])
    expect(r.o).toEqual(['O1', 'emptied', 'O1', 'emptied', 'emptied'])
  })
  it('a label emptied at AL1, the same row\'s CX at AL2: the box keeps AL1\'s emptied mark, older — and AL2\'s while that CX waits', () => {
    publishDay(MON)
    expect(writeText(LBL(), '')).toBe(true); publishAL(MON)
    cx(true)
    const wb = box(board(), LBL())
    expect([state(wb), hemp(wb)], 'the CX waiting: the label still AL1\'s, newest').toEqual(['N1', 'emptied'])
    publishAL(MON)
    const b = box(board(), LBL()), w = weekEdit().querySelector(`[data-txt="${LBL()}"]`)
    expect([state(b), hemp(b), state(w), nemp(w)], 'AL2 out').toEqual(['O1', 'emptied', 'O1', 'emptied'])
    const look = (n: number) => box(el(withDaySnap(MON, alId(n), () => boardHTML(MON, true))), LBL())
    expect([state(look(1)), hemp(look(1))], 'a look back at AL1').toEqual(['N1', 'emptied'])
    expect([state(look(2)), hemp(look(2))], 'a look back at AL2').toEqual(['O1', 'emptied'])
  })
  it('a blank Ground item name, its CX toggled: no emptied place on the board or the week', () => {
    const GR = `gr:${MON}.0.prog`
    const r = walk(() => { const g = (DAYS[MON] as any).ground[0]; schedWrite(SCHED_TYPES.text, () => { g.cx = true; markEdit(GR, '', 'CX') }, { key: GR }) },
      () => [state(box(board(), GR)), hemp(box(board(), GR)), nemp(weekEdit().querySelector(`[data-txt="${GR}"]`))],
      () => { (DAYS[MON] as any).ground[0].prog = '' })
    expect(r.w).toEqual(['W1', 'plain', 'never'])
    expect(r.o).toEqual(['O1', 'plain', 'never'])
  })
})

/* HIS D3015 (30 Nov 26): a jet whose stores are ALL taken off keeps the short mark an emptied remark keeps, where the
   stores were — dotted waiting, solid newest, then the older dot; the remark's own words stay plain. */
describe('[AL-LOOK] D3015 — a jet\'s stores all taken off', () => {
  const JET = `${MON}.0.0.0`
  /* the seed's first jet carries two stores (its tanks and a pod); `keep` leaves one on */
  const setStores = (keep: boolean) => {
    const a = (DAYS[MON] as any).waves[0].formations[0].aircraft[0]
    schedWrite(SCHED_TYPES.stores, () => {
      a.opts = a.opts || {}; const was = storesText(a.opts)
      const on = STORE_CFG.filter(([k]) => a.opts[k]).map(([k]) => k)
      on.forEach((k, i) => { if (!keep || i > 0) a.opts[k] = false })
      markEdit(`st:${JET}`, was, storesText(a.opts))
    })
  }
  it('the short mark where the stores were, on every face — never on the remark\'s words', () => {
    expect(storesText((DAYS[MON] as any).waves[0].formations[0].aircraft[0].opts), 'the seed jet carries stores').toBeTruthy()
    const at = (root: Element, cell: string) => root.querySelector(`${cell} .stgone`)
    const r = walk(() => setStores(false), () => {
      VWORK.add(MON); const draft = at(viewFace(), '.rmkcell'); VWORK.clear()
      return [at(weekEdit(), '.rmkcell'), draft, at(viewFace(), '.rmkcell'), at(board(), '.sb-rcell')]
    })
    expect(r.w, 'waiting: Edit Schedule, the working draft, the issued face (none), the board').toEqual(['W1', 'W1', 'none', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    expect(viewFace().querySelector(`.rmkcell .ntx[data-alc]`), 'the remark\'s words stay plain').toBeNull()
  })
  it('a jet that still carries a store draws no such mark — its chip wears the colour', () => {
    walk(() => setStores(true), () => [])
    expect(weekEdit().querySelector('.rmkcell[data-alc] .stchip'), 'the store left on').toBeTruthy()
    expect(weekEdit().querySelector('.stgone')).toBeNull()
    expect(board().querySelector('.stgone')).toBeNull()
  })
})

describe('[AL-LOOK] step 3a — what draws nothing new', () => {
  /* THE WALK'S FAULT 1 (1 Dec 26, docs/handpass/2026-12-01-al-look.md): read-only, the emptied seat was a bare `.seat`
     with nothing in it — drawn 0px wide, so its corner mark landed on the corner of the man beside it, who had not
     changed. It is the small empty place of its own (.algone, D3010) on every face that cannot be filled: View-only
     Sched's issued face and working draft, and a look back on the week. The width itself is e2e/amendbatch.spec.ts's. */
  it('walk fault 1: read-only, the emptied cockpit seat is a place of its own (.algone), never a 0px seat', () => {
    walk(() => writeSlot(SEAT, ''), () => [])
    const seat = (root: Element) => root.querySelector('.acrow .seat:not(:has(.puck))[data-alc]')
    VWORK.add(MON); const draft = seat(viewFace()); VWORK.clear()
    const look = seat(el(dayPreviewHTML(MON, alId(1), false)))
    expect([seat(viewFace()), draft, look].map(e => state(e)), 'each face carries the seat\'s mark').toEqual(['O1', 'O1', 'N1'])
    expect([seat(viewFace()), draft, look].map(e => e?.classList.contains('algone')), 'the issued face, the working draft, a look back on the week').toEqual([true, true, true])
    expect(weekEdit().querySelector(`.seat.empty-slot[data-slot="${SEAT}"]`)?.classList.contains('algone'), 'Edit Schedule keeps its "+ FCP" box').toBe(false)
  })

  it('table 15: a saved plan, a draft day — no emptied mark of either kind', () => {
    writeSlot(SEAT, ''); writeSlot(DESK, '')                 // a draft day
    expect(weekEdit().querySelectorAll('.algone,[data-alc],[data-aln]').length, 'draft day').toBe(0)
    expect(board().querySelectorAll('.algone,[data-alc],[data-aln]').length, 'draft day, board').toBe(0)
    publishDay(MON); writeSlot(SEAT, 'glass'); publishAL(MON); writeSlot(DESK, ''); publishAL(MON)
    expect(draftDup(MON)).toBeTruthy()
    const dv = 'd:' + dayDrafts(MON)[0].id
    /* the day's own version tag (.verchip) names a version, it is no mark (D2982) */
    expect(el(dayPreviewHTML(MON, dv, false)).querySelectorAll('.algone,[data-alc]:not(.verchip),[data-aln]').length, 'a plan').toBe(0)
  })

  it('table 19: on a marked day, only the place emptied gets a place — untouched empty seats and desks draw as before', () => {
    walk(() => writeSlot(DESK, ''), () => [])
    expect(weekEdit().querySelectorAll('.algone').length, 'one emptied place on Edit Schedule').toBe(1)
    expect(board().querySelectorAll('.algone').length, 'one on the board').toBe(1)
    expect(viewFace().querySelectorAll('.algone').length, 'one on the view page').toBe(1)
    expect(dayCurVer(MON)).toBeTruthy()
  })
})
