// @vitest-environment jsdom
/* [AL-LOOK] STEP 2 — WHICH PUBLISHED MARKS ARE "OLDER" (plan 2026-11-27-al-look-plan.md §3 step 2; D2964). Written from
   the rule table a fresh Fable wrote from his rulings before the code (docs/superpowers/briefs/
   2026-12-01-al-look-step2-table-fable.md — its tests 1–17 are named here by number):
     faceSeq(day) = the sequence of the version ON SCREEN for that day — inside a snapshot swap the swap's own version,
     outside it the day's current version. A published mark with number n is NEWEST if n === faceSeq, OLDER if
     n < faceSeq. Never taken from the marks present (D2971); a look back reads the looked-at version (D2970); each
     day keeps its own track (his fixed rule, 11 Sep 26).
   An older mark gains ONE attribute, `data-alo="1"`; a newest mark's string stays byte-for-byte what it was; the
   waiting mark (`data-alp` / `data-aln`) is untouched. Nothing here changes what is stored. */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setDayApproved, dayApproved, dayCurVer, alAttr, publishReadPass, withFaceVer } from '../engine/publish'
import { verSeq } from '../engine/verid'
import { ridKey } from '../engine/rowids'
import { keyDay } from '../engine/keys'
import { slotVal } from '../engine/slots'
import { dayDrafts, draftDup } from '../engine/drafts'
import { validate } from '../engine/validate'
import { initStore, writeSlot, writeText, writeDelete } from '../state/store'
import { commitPublishALDay, commitUnpublish } from '../state/sched-commit'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, setUnpubArm, setRestArm } from '../state/view'
import { dayHTML, viewDayHTML, dayPreviewHTML, withDaySnap, withChipWorld } from './html'
import { globalUndo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetDisclosure } from '../state/disclosure'
import { boardHTML } from './board'
import { noRecordAsked } from '../testing/record-rule'

const MON = 0, TUE = 1
/* the three Monday places the table's story uses: AL1 changes a TIME, AL2 a NAME (a desk's puck), a remark waits */
const TIME = `gr:${MON}.0.str`, NAME = `d:${MON}.0.1`, NOTE = `dn:${MON}.0`
let pristine: any[], inputs0: string

const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true) }
/* a command's answer: done at once here (no transaction is open), so `ok` is on it; a queued answer counts as not done */
const done = (r: any) => !!r && r.ok === true
const publishAL = (di: number) => {
  sign(di)
  expect(done(commitPublishALDay(di)), `AL published on day ${di}`).toBe(true)
}
const seq = (di: number) => { const v = dayCurVer(di); return v == null ? null : verSeq(v) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = (di: number) => { setPage('editsched'); return el(dayHTML(di, true, true)) }
const board = (di: number) => { setPage('editsched'); return el(boardHTML(di)) }
const viewFace = (di: number) => { setPage('viewsched'); try { return el(viewDayHTML(di)) } finally { setPage('editsched') } }
/* the marks on changed things only: a version's LABEL — the day's and the Signed line's tag (`.verchip`), the ⓘ panel's
   list (`.dip-al`), the Amendments box (`.al-tag`) — carries `data-alc` for its colour and names a version, not a change
   (plan roll-call 31–38, D2982's second line), so it is no mark of this rule — nor is the "Changed in" line's entry
   (`.alk`, step 5), which names a version too */
const LABEL = '.verchip,.dip-al,.al-tag,.alk'
const marks = (root: HTMLElement) => [...root.querySelectorAll('[data-alc],[data-aln],[data-alo]')].filter(e => !e.matches(LABEL)).map(e => ({
  alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), alp: e.getAttribute('data-alp'), aln: e.getAttribute('data-aln'),
}))
const isOlder = (a: string) => / data-alo="1"/.test(a)

/* test 9, run after every step on every face: no published mark carries a number above the version on screen, every
   mark below it is older, the one at it is newest — the whole rule, read off the drawn HTML */
function holdsRule(root: HTMLElement, face: number | null, what: string) {
  for (const m of marks(root)) {
    if (m.alc == null) { expect(m.alo, `${what}: a waiting mark is never older`).toBeNull(); continue }
    const n = +m.alc
    if (face == null) { expect(m.alo, `${what}: no version on screen, no older flag`).toBeNull(); continue }
    expect(n, `${what}: no mark above the version on screen (AL${face})`).toBeLessThanOrEqual(face)
    if (n < face) expect(m.alo, `${what}: AL${n} is older than AL${face}`).toBe('1')
    else expect(m.alo, `${what}: AL${n} is the newest`).toBeNull()
  }
}

/* Monday: Original → AL1 (a time) → AL2 (a name) → a remark waiting (the table's test 1) */
function stageMonday(waiting = true) {
  publishDay(MON)
  writeText(TIME, '0915'); publishAL(MON)
  writeSlot(NAME, 'glass'); publishAL(MON)
  if (waiting) writeText(NOTE, 'A CHANGE WAITING')
  expect(seq(MON), 'Monday stands at AL2').toBe(2)
}

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  pristine = structuredClone(DAYS)
  inputs0 = JSON.stringify(INPUTS)
})
beforeEach(() => {
  DAYS.length = 0; structuredClone(pristine).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(inputs0).forEach((i: any) => INPUTS.push(i))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  DPREV.clear(); VWORK.clear()
  setUnpubArm(null); setRestArm(null, null)
  setPage('editsched')
  validate()
})

describe('[AL-LOOK] step 2 — the newest published amendment comes from the version on screen', () => {
  it('1 — live working copy: AL1 older, AL2 exactly as today, the waiting remark untouched (week and board)', () => {
    stageMonday()
    expect(alAttr(TIME)).toBe(' data-alc="1" data-alo="1" title="Changed at AL1"')
    expect(alAttr(NAME), 'a newest mark is byte-for-byte today\'s').toBe(' data-alc="2" title="Changed at AL2"')
    expect(alAttr(NOTE), 'the waiting mark is byte-for-byte today\'s').toBe(' data-alp="1" data-aln="3" title="Edited — goes out as AL3"')
    const w = weekEdit(MON)
    expect(w.querySelector(`[data-txt="${TIME}"]`)?.getAttribute('data-alo'), 'the time on the week').toBe('1')
    expect(w.querySelector(`[data-slot="${NAME}"]`)?.getAttribute('data-alc'), 'the puck on the week').toBe('2')
    expect(w.querySelector(`[data-slot="${NAME}"]`)?.getAttribute('data-alo')).toBeNull()
    expect(w.querySelector(`[data-txt="${NOTE}"]`)?.getAttribute('data-aln')).toBe('3')
    holdsRule(w, 2, 'the edit week')
    const b = board(MON)
    expect(marks(b).filter(m => m.alc === '1').length, 'the board draws AL1\'s mark').toBeGreaterThan(0)
    expect(marks(b).filter(m => m.alc === '2').length, 'the board draws AL2\'s mark').toBeGreaterThan(0)
    holdsRule(b, 2, 'the working board')
  })

  it('2 — the issued face (View-only Sched): AL1 older, AL2 newest, no waiting mark anywhere', () => {
    stageMonday()
    const v = viewFace(MON)
    expect(marks(v).some(m => m.alc === '1' && m.alo === '1'), 'AL1 drawn older').toBe(true)
    expect(marks(v).some(m => m.alp != null || m.aln != null), 'the issued face shows nothing waiting').toBe(false)
    holdsRule(v, 2, 'the issued face')
    expect(withDaySnap(MON, dayCurVer(MON), () => alAttr(NAME)), 'AL2 inside the swap: exactly today\'s').toBe(' data-alc="2" title="Changed at AL2"')
  })

  it('3 — View-only Sched\'s working draft: the same as the working copy', () => {
    stageMonday()
    VWORK.add(MON)
    const v = viewFace(MON)
    expect(marks(v).some(m => m.alc === '1' && m.alo === '1'), 'AL1 older').toBe(true)
    expect(marks(v).some(m => m.alc === '2' && m.alo == null), 'AL2 newest').toBe(true)
    expect(marks(v).some(m => m.alp === '1' && m.aln === '3'), 'the waiting remark').toBe(true)
    holdsRule(v, 2, 'the view page\'s working draft')
  })

  it('4 — an AL that marks nothing (it only deletes a row): AL1 and AL2 are both older, nothing is newest (D2971)', () => {
    /* (a typed row: an input's own is off a day by a rejection, never by its row alone, D4781) */
    ;(DAYS[MON] as any).ground.push({ rid: 'typed', prog: 'TYRE CHECK', str: '1900', end: '1930', who: '' })
    stageMonday(false)
    const last = (DAYS[MON] as any).ground.findIndex((g: any) => g.rid === 'typed')
    expect(last).toBeGreaterThan(-1)
    noRecordAsked("a row taken out by the store call alone: the board writes its line (ui/board.ts)"); writeDelete(() => { (DAYS[MON] as any).ground.splice(last, 1) }, MON, 'ground')
    publishAL(MON)
    expect(seq(MON)).toBe(3)
    expect(isOlder(alAttr(TIME)), 'AL1').toBe(true)
    expect(isOlder(alAttr(NAME)), 'AL2, though it is the last AL with a mark').toBe(true)
    for (const [face, root] of [['week', weekEdit(MON)], ['board', board(MON)], ['view', viewFace(MON)]] as const) {
      expect(marks(root).filter(m => m.alc != null && m.alo == null), `${face}: no newest mark`).toEqual([])
      holdsRule(root, 3, face)
    }
  })

  it('5 — Unpublish of the newest: the one before is newest again by itself; the withdrawn changes wait', () => {
    stageMonday()
    publishAL(MON)                                   // the remark goes out as AL3
    expect(alAttr(NOTE)).toBe(' data-alc="3" title="Changed at AL3"')
    expect(isOlder(alAttr(NAME)), 'AL2 older under AL3').toBe(true)
    expect(done(commitUnpublish(MON)), 'AL3 withdrawn').toBe(true)
    expect(seq(MON)).toBe(2)
    expect(alAttr(NAME), 'AL2 is the newest again').toBe(' data-alc="2" title="Changed at AL2"')
    expect(isOlder(alAttr(TIME)), 'AL1 still older').toBe(true)
    expect(alAttr(NOTE), 'AL3\'s change waits again, as AL3').toBe(' data-alp="1" data-aln="3" title="Edited — goes out as AL3"')
    holdsRule(weekEdit(MON), 2, 'the edit week after Unpublish')
    holdsRule(board(MON), 2, 'the board after Unpublish')
    holdsRule(viewFace(MON), 2, 'the issued face after Unpublish')
  })

  it('6 — Unpublish down to the Original lines nothing; the Original off, no mark at all', () => {
    stageMonday(false)
    expect(done(commitUnpublish(MON))).toBe(true)
    expect(done(commitUnpublish(MON))).toBe(true)
    expect(seq(MON), 'back at the Original').toBe(0)
    for (const root of [weekEdit(MON), board(MON), viewFace(MON)]) {
      expect(marks(root).filter(m => m.alc != null), 'no published mark at the Original').toEqual([])
      holdsRule(root, 0, 'at the Original')
    }
    expect(done(commitUnpublish(MON)), 'the Original off').toBe(true)
    expect(dayApproved(MON)).toBe(false)
    for (const root of [weekEdit(MON), board(MON)]) expect(marks(root), 'a draft day wears no mark').toEqual([])
  })

  it('7 — a look at AL1 on the week, the day at AL3: AL1 is that look\'s newest, and no waiting mark shows (D2970)', () => {
    stageMonday()
    publishAL(MON)                                   // AL3
    writeText(NOTE, 'WAITING AGAIN')                 // and something waits live
    const al1 = SCHED.als.find((a: any) => +a.di === MON && +a.seq === 1).id
    DPREV.set(MON, al1)
    try {
      const look = el(dayPreviewHTML(MON, al1, false))
      expect(marks(look).some(m => m.alc === '1' && m.alo == null), 'AL1 drawn as the newest of the look').toBe(true)
      expect(marks(look).some(m => m.alp != null || m.aln != null), 'nothing waiting in a look').toBe(false)
      holdsRule(look, 1, 'the look at AL1 on the week')
    } finally { DPREV.clear() }
    expect(isOlder(alAttr(TIME)), 'back on the live copy AL1 is older again').toBe(true)
  })

  it('8 — the same look on the board, then live again in the SAME paint pass, both orders (the memory trap)', () => {
    stageMonday()
    publishAL(MON)                                   // AL3
    const al1 = SCHED.als.find((a: any) => +a.di === MON && +a.seq === 1).id
    setPage('editsched')
    const lookBoard = () => el(withDaySnap(MON, al1, (ok: any) => { expect(ok).toBe(true); return boardHTML(MON, true) }))
    const live = () => el(boardHTML(MON))
    publishReadPass(() => {
      const a = lookBoard(), b = live()
      holdsRule(a, 1, 'the board look at AL1 (first in the pass)')
      expect(marks(a).some(m => m.alc === '1' && m.alo == null)).toBe(true)
      holdsRule(b, 3, 'the live board after the look')
      expect(marks(b).some(m => m.alc === '1' && m.alo === '1')).toBe(true)
    })
    publishReadPass(() => {
      const b = live(), a = lookBoard()
      holdsRule(b, 3, 'the live board (first in the pass)')
      holdsRule(a, 1, 'the board look at AL1 after the live board')
      expect(marks(a).some(m => m.alc === '1' && m.alo == null)).toBe(true)
    })
  })

  it('10 — a look at AL2 on a day at AL6: AL2 newest, AL1 older, nothing of AL3 to AL6', () => {
    publishDay(MON)
    writeText(TIME, '0915'); publishAL(MON)
    writeSlot(NAME, 'glass'); publishAL(MON)
    for (const [i, v] of ['ONE', 'TWO', 'THREE', 'FOUR'].entries()) { writeText(NOTE, `NOTE ${v}`); publishAL(MON); expect(seq(MON)).toBe(3 + i) }
    const al2 = SCHED.als.find((a: any) => +a.di === MON && +a.seq === 2).id
    const look = el(dayPreviewHTML(MON, al2, false))
    expect(marks(look).some(m => m.alc === '2' && m.alo == null), 'AL2 newest').toBe(true)
    expect(marks(look).some(m => m.alc === '1' && m.alo === '1'), 'AL1 older').toBe(true)
    expect(marks(look).some(m => +(m.alc || 0) > 2), 'none of AL3–AL6').toBe(false)
    holdsRule(look, 2, 'the look at AL2')
    expect(withDaySnap(MON, al2, () => alAttr(NAME)), 'inside the swap, AL2 exactly as today').toBe(' data-alc="2" title="Changed at AL2"')
    holdsRule(weekEdit(MON), 6, 'the live week at AL6')
  })

  it('11 — a look at a saved plan, on a published and on a draft day: no mark of either kind', () => {
    stageMonday()
    expect(draftDup(MON)).toBeTruthy()
    const dv = 'd:' + dayDrafts(MON)[0].id
    expect(marks(el(dayPreviewHTML(MON, dv, false))), 'a plan of a published day').toEqual([])
    expect(marks(el(withDaySnap(MON, dv, () => boardHTML(MON, true)))), 'on the board').toEqual([])
    writeSlot(`d:${TUE}.0.1`, 'glass')               // Tuesday is a draft day with work on it
    expect(draftDup(TUE)).toBeTruthy()
    const tv = 'd:' + dayDrafts(TUE)[0].id
    expect(marks(el(dayPreviewHTML(TUE, tv, false))), 'a plan of a draft day').toEqual([])
  })

  it('12 — a draft day with edits: no mark, and no lookup leaves an older flag', () => {
    writeSlot(`d:${TUE}.0.1`, 'glass'); writeText(`dn:${TUE}.0`, 'DRAFT WORK')
    expect(dayApproved(TUE)).toBe(false)
    expect(marks(weekEdit(TUE))).toEqual([])
    expect(marks(board(TUE))).toEqual([])
    expect(isOlder(alAttr(`d:${TUE}.0.1`))).toBe(false)
  })

  it('13 — each day its own track: Tuesday at AL1 is newest beside Monday at AL3', () => {
    publishDay(TUE); writeSlot(`d:${TUE}.0.1`, 'glass'); publishAL(TUE)
    stageMonday(); publishAL(MON)
    expect(alAttr(`d:${TUE}.0.1`), 'Tuesday\'s AL1 is Tuesday\'s newest').toBe(' data-alc="1" title="Changed at AL1"')
    expect(isOlder(alAttr(TIME)), 'Monday\'s AL1 is older on Monday').toBe(true)
    holdsRule(weekEdit(TUE), 1, 'Tuesday')
    holdsRule(weekEdit(MON), 3, 'Monday')
  })

  it('14 — a value typed back to the published one: its published mark returns, older or newest by the version (D98)', () => {
    stageMonday(false)
    writeText(TIME, '1000')
    expect(alAttr(TIME), 'waiting').toContain('data-alp="1"')
    writeText(TIME, '0915')                          // back to what AL1 issued
    expect(Object.keys(SCHED.pending).filter(k => k.startsWith('gr:')), 'nothing waits').toEqual([])
    expect(alAttr(TIME), 'AL1\'s mark is back, older under AL2').toBe(' data-alc="1" data-alo="1" title="Changed at AL1"')
    writeSlot(NAME, 'bane'); writeSlot(NAME, 'glass')   // and the newest one typed away and back
    expect(alAttr(NAME), 'AL2\'s mark is back, newest').toBe(' data-alc="2" title="Changed at AL2"')
  })

  it('15 — an emptied place keeps its amendment\'s number, so the older flag reaches it too (D2975)', () => {
    publishDay(MON)
    const seat = `${MON}.0.0.0.p`
    expect(slotVal(seat), 'the seed seats someone here').toBeTruthy()
    writeSlot(seat, '')
    expect(slotVal(seat), 'emptied').toBeFalsy()
    writeText(TIME, '0915')
    publishAL(MON)                                   // AL1 empties the seat and changes the time
    writeSlot(NAME, 'glass'); publishAL(MON)         // AL2
    expect(alAttr(seat), 'the emptied seat, AL1, older').toBe(' data-alc="1" data-alo="1" title="Changed at AL1"')
    const cell = weekEdit(MON).querySelector(`[data-slot="${seat}"]`)
    expect(cell?.getAttribute('data-alc'), 'the empty cockpit seat the edit week draws (slotCell)').toBe('1')
    expect(cell?.getAttribute('data-alo'), '…older').toBe('1')
  })

  it('the same place changed in AL1 and again in AL3 wears AL3 only, the newest (guard)', () => {
    stageMonday(false)
    writeText(TIME, '1100'); publishAL(MON)
    expect(alAttr(TIME)).toBe(' data-alc="3" title="Changed at AL3"')
  })

  it('a block note waiting on a published day: the public toggle still finds data-alp= in the mark (guard)', () => {
    publishDay(MON)
    const k = `pn:${MON}`
    writeText(k, 'A NOTE AFTER PUBLISHING')
    expect(/data-alp=/.test(alAttr(k))).toBe(true)
    writeText(NOTE, 'ANOTHER'); publishAL(MON)
    writeSlot(NAME, 'glass'); publishAL(MON)         // the note's AL1 is now older
    expect(/data-alp=/.test(alAttr(k)), 'an older published note reads as not waiting').toBe(false)
  })
})

/* the step-2 check's "untested, worth adding" cases (docs/superpowers/briefs/2026-12-01-al-look-step2-check-fable.md):
   each passed on the code as the check read it — guards, kept so a later step cannot break them unseen */
describe('[AL-LOOK] step 2 — the check\'s further faces (guards)', () => {
  const alId = (di: number, n: number) => SCHED.als.find((a: any) => +a.di === di && +a.seq === n).id

  it('an error thrown mid-draw inside a look leaves nothing behind: live, AL1 is older again', () => {
    stageMonday(); publishAL(MON)                    // AL3
    expect(() => withDaySnap(MON, alId(MON, 1), () => {
      expect(isOlder(alAttr(TIME)), 'inside the look AL1 is the newest').toBe(false)
      throw new Error('mid-draw')
    })).toThrow('mid-draw')
    expect(isOlder(alAttr(TIME)), 'the look\'s version was restored with the rest of the swap').toBe(true)
    expect(alAttr(NOTE), 'and the live waiting book is back').toBe(' data-alc="3" title="Changed at AL3"')
  })

  it('a look at the CURRENT version with changes waiting: that version newest, nothing waiting (table 4a)', () => {
    stageMonday()                                    // AL2, a remark waiting
    const look = el(dayPreviewHTML(MON, dayCurVer(MON), false))
    expect(marks(look).some(m => m.alc === '2' && m.alo == null), 'AL2 newest').toBe(true)
    expect(marks(look).some(m => m.alc === '1' && m.alo === '1'), 'AL1 older').toBe(true)
    expect(marks(look).some(m => m.alp != null || m.aln != null), 'no waiting mark in a look').toBe(false)
    holdsRule(look, 2, 'a look at the current version')
  })

  it('a look at the Original on an amended day: no published mark at all (table 4b)', () => {
    stageMonday(); publishAL(MON)
    const look = el(dayPreviewHTML(MON, SCHED.orig[MON].id, false))
    expect(marks(look), 'the Original carries no amendment mark').toEqual([])
    const lookB = el(withDaySnap(MON, SCHED.orig[MON].id, () => boardHTML(MON, true)))
    expect(marks(lookB), 'nor on the board').toEqual([])
  })

  it('a look at a version withdrawn while looked at falls to the live rule', () => {
    stageMonday(); publishAL(MON)                    // AL3
    const al3 = alId(MON, 3)
    expect(done(commitUnpublish(MON))).toBe(true)
    const got = withDaySnap(MON, al3, (ok: any) => { expect(ok, 'the version no longer resolves').toBe(false); return alAttr(NAME) })
    expect(got, 'live: AL2 is the newest').toBe(' data-alc="2" title="Changed at AL2"')
  })

  it('the ALL AVAIL window\'s world (withChipWorld): an issued face, a look, and the working copy', () => {
    stageMonday(); publishAL(MON)                    // AL3
    expect(isOlder(withChipWorld(MON, dayCurVer(MON), true, () => alAttr(NAME))), 'the issued face: AL2 older under AL3').toBe(true)
    expect(withChipWorld(MON, dayCurVer(MON), true, () => alAttr(NOTE)), 'the issued face: AL3 newest').toBe(' data-alc="3" title="Changed at AL3"')
    expect(withChipWorld(MON, alId(MON, 1), false, () => alAttr(TIME)), 'a look at AL1: AL1 newest').toBe(' data-alc="1" title="Changed at AL1"')
    expect(isOlder(withChipWorld(MON, null, false, () => alAttr(TIME))), 'the working copy: AL1 older').toBe(true)
    expect(isOlder(withChipWorld(MON, null, true, () => alAttr(TIME))), 'the view page\'s draft-day world: the live rule').toBe(true)
  })

  it('a saved plan of a DRAFT day on the board: no mark of either kind', () => {
    writeSlot(`d:${TUE}.0.1`, 'glass')
    expect(draftDup(TUE)).toBeTruthy()
    const tv = 'd:' + dayDrafts(TUE)[0].id
    expect(marks(el(withDaySnap(TUE, tv, () => boardHTML(TUE, true))))).toEqual([])
  })

  it('inside a swap — the issued face or a look — the marks do no version lookup at all', () => {
    stageMonday(); publishAL(MON)
    const real = SCHED.cur
    for (const ver of [dayCurVer(MON), alId(MON, 1)]) {
      withDaySnap(MON, ver, () => {
        let n = 0
        SCHED.cur = new Proxy(real, { get(t, p, r) { if (p === String(MON)) n++; return Reflect.get(t, p, r) } })
        try { for (let i = 0; i < 50; i++) for (const k of [TIME, NAME, NOTE]) alAttr(k) } finally { SCHED.cur = real }
        expect(n, `no lookup inside the swap at ${ver}`).toBe(0)
      })
    }
  })

  it('Undo of an amendment (the history step, not Unpublish): the one before is newest again', () => {
    _resetDisclosure(); _resetTimeline(); installGlobalUndo()
    try {
      stageMonday(false)
      writeText(NOTE, 'OUT AS AL3'); publishAL(MON)
      expect(isOlder(alAttr(NAME)), 'AL2 older under AL3').toBe(true)
      expect(globalUndo().ok, 'undo the AL').toBe(true)
      expect(seq(MON), 'back at AL2').toBe(2)
      expect(alAttr(NAME), 'AL2 newest again').toBe(' data-alc="2" title="Changed at AL2"')
      expect(isOlder(alAttr(TIME)), 'AL1 still older').toBe(true)
      holdsRule(weekEdit(MON), 2, 'the edit week after Undo')
      holdsRule(board(MON), 2, 'the board after Undo')
    } finally { _resetTimeline() }
  })

  /* the check's note 1: the face's version was ONE slot, so a face for Tuesday opened inside a look at Monday made
     Monday's marks read the LIVE version. No path nests a swap today (withDaySnap's finally cannot nest); this holds
     the engine's door so a later one cannot bring the fault in — failed before the fix, for exactly that reason */
  it('a face for another day inside a look keeps the looked-at day\'s version (the check\'s note 1)', () => {
    stageMonday(false); publishAL(MON)               // Monday stays at AL2: nothing waits, so this press issues no AL3
    publishDay(TUE); writeSlot(`d:${TUE}.0.1`, 'glass'); publishAL(TUE)
    const inner = withFaceVer(MON, alId(MON, 1), () => withFaceVer(TUE, alId(TUE, 1), () => [alAttr(TIME), alAttr(`d:${TUE}.0.1`)]))
    expect(inner[0], 'Monday\'s AL1 is the Monday look\'s newest').toBe(' data-alc="1" title="Changed at AL1"')
    expect(inner[1], 'Tuesday\'s AL1 is Tuesday\'s face\'s newest').toBe(' data-alc="1" title="Changed at AL1"')
    expect(isOlder(alAttr(TIME)), 'both closed: live again, AL1 older').toBe(true)
  })

  /* the step-2 fix check's two cheap guards (docs/superpowers/briefs/2026-12-01-al-look-step2-fix-check-fable.md, note 3) */
  it('the same day nested twice: the inner version inside, the outer one back on the way out, live after both', () => {
    stageMonday(); publishAL(MON)                    // the waiting remark goes out: Monday at AL3
    expect(seq(MON), 'Monday stands at AL3').toBe(3)
    const got = withFaceVer(MON, alId(MON, 2), () => {
      const outerBefore = alAttr(TIME)
      const inner = withFaceVer(MON, alId(MON, 1), () => alAttr(TIME))
      return [outerBefore, inner, alAttr(TIME)]
    })
    expect(isOlder(got[0]), 'the outer look at AL2: AL1 older').toBe(true)
    expect(got[1], 'the inner look at AL1: AL1 the newest').toBe(' data-alc="1" title="Changed at AL1"')
    expect(isOlder(got[2]), 'the inner one closed: the outer AL2 look again, AL1 older').toBe(true)
    expect(withFaceVer(MON, alId(MON, 2), () => alAttr(NAME)), 'and in the outer look AL2 is the newest').toBe(' data-alc="2" title="Changed at AL2"')
    expect(isOlder(alAttr(NAME)), 'both closed: live at AL3, AL2 older').toBe(true)
  })

  it('a throw inside an inner day\'s face, caught inside the outer: the outer day\'s version holds, live after both', () => {
    stageMonday(); publishAL(MON)                    // Monday at AL3
    expect(seq(MON), 'Monday stands at AL3').toBe(3)
    publishDay(TUE); writeSlot(`d:${TUE}.0.1`, 'glass'); publishAL(TUE)
    const outer =withFaceVer(MON, alId(MON, 1), () => {
      expect(() => withFaceVer(TUE, alId(TUE, 1), () => { throw new Error('inner draw') })).toThrow('inner draw')
      return alAttr(TIME)
    })
    expect(outer, 'after the inner throw, Monday\'s AL1 is still the look\'s newest').toBe(' data-alc="1" title="Changed at AL1"')
    expect(isOlder(alAttr(TIME)), 'both closed: live again, AL1 older').toBe(true)
  })
})

describe('[AL-LOOK] step 2 — the hot paint path', () => {
  /* count every read of the live day's version stamp (SCHED.cur[day]), the first thing dayCurVer reads */
  function countCurReads(di: number, fn: () => void) {
    const real = SCHED.cur
    let n = 0
    SCHED.cur = new Proxy(real, { get(t, p, r) { if (p === String(di)) n++; return Reflect.get(t, p, r) } })
    try { fn() } finally { SCHED.cur = real }
    return n
  }
  it('16 — a pristine week: alAttr answers with no version lookup at all (the empty-book short-circuit first)', () => {
    expect(countCurReads(MON, () => { for (const k of [TIME, NAME, NOTE]) expect(alAttr(k)).toBe('') })).toBe(0)
  })
  it('17 — one paint of a marked day looks the version up per day, never per marked cell', () => {
    stageMonday(false)
    const few = countCurReads(MON, () => { weekEdit(MON) }), fewB = countCurReads(MON, () => { board(MON) })
    /* mark many more of the day's places as published in AL1: a per-cell lookup would add a read for each */
    const keys = [...weekEdit(MON).querySelectorAll('[data-slot],[data-txt]')]
      .map(e => e.getAttribute('data-slot') || e.getAttribute('data-txt') || '')
      .filter(k => k && keyDay(k) === MON)
    expect(keys.length, 'enough places to mark').toBeGreaterThan(10)
    for (const k of keys) { const rk = ridKey(k, DAYS); if (!SCHED.changes[rk]) SCHED.changes[rk] = 1 }
    const many = countCurReads(MON, () => { weekEdit(MON) })
    expect(many, `${keys.length} more marks, the same lookups`).toBe(few)
    expect(countCurReads(MON, () => { board(MON) }), 'the board likewise').toBe(fewB)
  })
})
