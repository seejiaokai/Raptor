// @vitest-environment jsdom
/* [CUT-INPUT-AL-MARK] (found 24 Dec 26, chat 569): ONE PERSON'S CHANGE IN A SHARED INPUT, once its amendment is out, is
   marked on that person's Unavailable row and on nobody else's (his D3013). Before: the mark was found by the address the
   amendment recorded, which holds the shared input's id alone, so it sat on everyone still in the shared input and never
   on the one whose row changed. Now a row is marked by the last amendment at which what THAT ROW shows changed
   (engine/publish.ts inpAlAttr; the plan docs/superpowers/plans/2026-12-24-shared-input-mark-plan.md) — and, while a
   change waits, dotted by the same comparison (unavRowWaits; his D4498).

   Driven through the doors the screens call: the input's window (commitInput, commitInputEdit, commitNewInput), a box on
   one man's Unavailable row (setInpField), Delete, the row's Reject / → Ground / → Unavail buttons (routeClick), CX on a
   Ground Programme row (rowMark), a sick leave that cuts a leave (leavewar/inputgate.ts), the four sign-off boxes, Publish,
   Unpublish, Undo and Redo — on the one multi-squadron test world, so the Leave War's own cut runs. */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, signInAs, moveMan, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import * as inputs from '../engine/inputs'
import { INPUTS, idsOf, inpId, placeOf, tillShown } from '../engine/inputs'
import { SCHED, dayApproved, daySigned, dayCurVer, daySnapOf, dayVersions, dayShownPendCount } from '../engine/publish'
import { acceptInput, txtSet } from '../engine/slots'
import { stashClear } from '../engine/weekstash'
import { CURWEEK } from '../engine/waves'
import { commitSetDayApproved, commitPublishALDay, commitUnpublish, schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { loadWeek, switchUnit } from '../state/store'
import { fileStraight } from '../leavewar/state/store'
import { setPage, setBoardDay, setChgWin, DPREV, VWORK } from '../state/view'
import { globalUndo, globalRedo } from '../undo'
import { deletePerson } from '../state/person-delete'
import { writeSign } from './oilsign'
import { accCtl, dayHTML, dayIssuedHTML, dayPreviewHTML, viewDayHTML, withDaySnap } from './html'
import { boardHTML } from './board'
import { routeClick } from './interactions'
import { linesFor, type CLine } from './changesmodel'
import * as jump from './changesjump'
import { jumpOf, partReader } from './changesjump'
import { ChangesWindow } from './ChangesWindow'
import { findInputCell } from './histbubble'
import { ELOG, elogClear, elogFlush, elogLoad } from '../engine/editlog'
import { rowMark } from './reqdoor'
import { commitInput, commitInputEdit, commitNewInput, draftOf, removeInput, setInpField, setLeaveRemarks } from './inputedit'

useMsqWorld()

const WED = 2, W1 = '13/07/2026', W2 = '20/07/2026'
const DSNAP = JSON.stringify(DAYS)
const X = 'Exercise X'
const MEN = ['bane', 'split', 'rocky', 'slipway'], HEX = 'rocky'
beforeEach(() => {
  if (CURWEEK !== W1) loadWeek(W1)
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  DPREV.clear(); VWORK.clear(); stashClear(); settleWorld()
  signInAs('saber'); setPage('editsched'); setBoardDay(WED)
})

/* ---- the doors ---- */
const FOUR: Array<[string, string]> = [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]
const sign = (di: number) => { for (const [r, w] of FOUR) writeSign(di, r, w); expect(daySigned(di), 'the four have signed').toBe(true) }
const publishDay = (di: number) => { sign(di); commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true); expect(dayShownPendCount(di), 'nothing waits').toBe(0) }
const seqOf = (v: any) => Number(String(v).split('#')[1])
const alRec = (di: number, n: number) => (SCHED.als as any[]).find(a => +a.di === di && +a.seq === n)
/* the day's next amendment, by its number; its count is the one the day read a moment before */
const publishAL = (di: number, n: number, count = 1) => {
  expect(dayShownPendCount(di), `the changes waiting before AL${n}`).toBe(count)
  sign(di); commitPublishALDay(di)
  expect(seqOf(dayCurVer(di)), `AL${n} is out`).toBe(n)
  expect(alRec(di, n).units, `AL${n}'s own count`).toBe(count)
  expect(dayShownPendCount(di), 'nothing waits').toBe(0)
}
const recsOf = (man: string) => INPUTS.filter((r: any) => String(r.remarks || '').startsWith(X) && idsOf(r).map(String).includes(man)) as any[]
const recOf = (man: string) => recsOf(man)[0]!
const own = (man: string) => { const l = recsOf(man).filter((r: any) => idsOf(r).length === 1); expect(l, `${man}'s own input`).toHaveLength(1); return l[0] }
const file = (men = MEN, patch: any = {}) => expect(commitInput(null, draftOf({ person: men[0], type: 'OD', date: 'Jul 15', yr: 2026, allday: true, remarks: X, ...patch }), men)).toBe(true)
const edit = (r: any, patch: any) => expect(commitInputEdit(r, { ...draftOf(r), ...patch }), 'the save went through').toBeTruthy()
const say = (man: string, words: string) => expect(setInpField(recOf(man), 'rmks', words, man), `${man}: ${words}`).toBe(true)
const sick = (man: string, day: string) => expect(commitNewInput({ person: man, type: 'ATT C', allday: true, half: '', start: day, end: '', sTime: '06:00', eTime: '18:00', remarks: 'flu', sans: null, docIds: [] })).toBe(true)
/* a change of the day that touches no input: a Ground Programme row's start */
const elsewhere = (t: string) => { const k = `gr:${WED}.0.str`; schedWrite(SCHED_TYPES.text, () => { txtSet(k, t) }, { key: k }) }
/* a button of the row, as drawn, pressed */
function press(dest: 'x' | 'g' | 'u', r: any, di = WED) {
  const box = document.createElement('div'); box.innerHTML = accCtl(di, r)
  const b = box.querySelector(`[data-acc="${dest}"]`); expect(b, `the row offers ${dest}`).toBeTruthy()
  document.body.append(box)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { box.remove() }
}

/* ---- the faces, and the mark on each person's Unavailable row ---- */
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
/* '1' out as AL1 the newest, '1o' older, 'w1' waiting, '-' none */
const markOf = (row: Element) => { const e = row.querySelector('[data-alc],[data-aln]'); return !e ? '-'
  : e.getAttribute('data-aln') ? 'w' + e.getAttribute('data-aln') : e.getAttribute('data-alc') + (e.getAttribute('data-alo') ? 'o' : '') }
/* whose record a drawn row's address names: a live one, or — on a look or the issued face — one a version of the day froze */
const recById = (id: string): any => {
  const live = INPUTS.find((r: any) => String(r.iid) === id); if (live) return live
  for (const v of dayVersions(WED).slice(1).reverse()) { const r = ((daySnapOf(WED, v) as any)?.inp || {})[id]; if (r) return r }
  return null
}
/* a person with two rows reads both, in the order drawn */
const marks = (root: Element | null, men = MEN) => {
  const out: Record<string, string> = Object.fromEntries(men.map(m => [m, 'NO ROW']))
  for (const row of Array.from(root ? root.querySelectorAll('[data-inprow]') : [])) {
    const [id, who] = row.getAttribute('data-inprow')!.split('~'), r = recById(id!)
    if (!r || !String(r.remarks || '').startsWith(X)) continue
    const man = who ?? String(idsOf(r)[0]); if (!men.includes(man)) continue
    out[man] = out[man] === 'NO ROW' ? markOf(row) : `${out[man]} ${markOf(row)}`
  }
  return out
}
const week = (di = WED) => { setPage('editsched'); return el(dayHTML(di, true, true)).querySelector('.sec-unav') }
const board = (di = WED) => { setPage('editsched'); setBoardDay(di); return el(boardHTML(di)).querySelector('.sb-panel.unav') }
const issuedDay = (di = WED) => { setPage('viewsched'); try { return el(dayIssuedHTML(di)) } finally { setPage('editsched') } }
const issued = () => issuedDay().querySelector('.sec-unav')
const look = (v: any) => el(dayPreviewHTML(WED, v, true)).querySelector('.sec-unav')
const FACES: Array<[string, () => Element | null]> = [['the week', week], ['the board', board], ['the issued day', issued]]
const onAll = (want: Record<string, string>, why = '') => { for (const [n, face] of FACES) expect(marks(face(), Object.keys(want)), `${n}${why ? ' — ' + why : ''}`).toEqual(want) }

/* View-only Sched's working copy, and with it every face that shows a waiting change */
const working = () => { setPage('viewsched'); VWORK.add(WED); try { return el(viewDayHTML(WED)).querySelector('.sec-unav') } finally { VWORK.clear(); setPage('editsched') } }
const WORK: Array<[string, () => Element | null]> = [['the week', week], ['the board', board], ['View-only Sched\'s working copy', working]]
const onWork = (want: Record<string, string>, why = '') => { for (const [n, face] of WORK) expect(marks(face(), Object.keys(want)), `${n}${why ? ' — ' + why : ''}`).toEqual(want) }

/* THE INVARIANTS, over every case below, on every face as the case leaves it: a row marked ALn means ALn's own record names an
   input, and a dotted row means the day's count is above 0. (Not the other way round: the four cases that mark no row.) A
   row is never dotted on the issued day. */
afterEach(() => {
  for (const [n, face] of WORK) if (face()?.querySelector('[data-aln]')) expect(dayShownPendCount(WED), `${n}: a row is dotted, so the day counts a change`).toBeGreaterThan(0)
  if (!dayApproved(WED)) return
  expect(issued()?.querySelector('[data-aln]') ?? null, 'the issued day: nothing dotted').toBeNull()
  for (const [n, face] of FACES) for (const e of Array.from(face()?.querySelectorAll('[data-alc]') ?? [])) {
    const seq = Number(e.getAttribute('data-alc'))
    expect((alRec(WED, seq)?.diff || []).some((d: any) => /^in[pv]:/.test(String(d.addr))), `${n}: marked AL${seq}, whose record names an input`).toBe(true)
  }
})

describe('[CUT-INPUT-AL-MARK] — out as AL1, the mark is on the one whose row changed (D3013)', () => {
  it.each(FACES)('one person\'s remark changed in a shared duty: only that row, on %s', (_n, face) => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); publishAL(WED, 1)
    expect(marks(face())).toEqual({ bane: '-', split: '-', rocky: '1', slipway: '-' })
  })
  it('AL2 changes something else: that row is older, the others still none; a look back at AL1 shows it the newest', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); publishAL(WED, 1)
    const al1 = dayCurVer(WED)
    say('bane', X + ' B'); publishAL(WED, 2)
    onAll({ bane: '2', split: '-', rocky: '1o', slipway: '-' })
    expect(marks(look(al1)), 'a look back at AL1').toEqual({ bane: '-', split: '-', rocky: '1', slipway: '-' })
    const lookBoard = el(withDaySnap(WED, al1, () => boardHTML(WED, true))).querySelector('.sb-panel.unav')
    expect(marks(lookBoard), 'the same look on the board').toEqual({ bane: '-', split: '-', rocky: '1', slipway: '-' })
    expect(marks(look(dayVersions(WED)[1])), 'a look back at the Original').toEqual({ bane: '-', split: '-', rocky: '-', slipway: '-' })
    /* the board's pill once its amendment is older: the pair the stylesheet reads for his D3060 */
    const pill = board()!.querySelector(`.sbi-ty[data-inpedit="${inpId(own(HEX))}"]`)
    expect([pill?.getAttribute('data-alc'), pill?.getAttribute('data-alo')], 'the board\'s pill, older (D3060)').toEqual(['1', '1'])
  })
  it('a person added to a shared duty: only the added row', () => {
    file(['bane', 'split', 'slipway']); publishDay(WED)
    const r = recOf('bane'); expect(commitInput(r, draftOf(r), MEN)).toBe(true)
    publishAL(WED, 1)
    onAll({ bane: '-', split: '-', rocky: '1', slipway: '-' })
  })
  it('the shared remark changed for everyone: every row (as today)', () => {
    file(); publishDay(WED)
    const r = recOf('bane'); expect(commitInput(r, { ...draftOf(r), remarks: X + ' all' }, MEN)).toBe(true)
    publishAL(WED, 1)
    onAll({ bane: '1', split: '1', rocky: '1', slipway: '1' })
  })
})

/* THE COUNT NAMES A CHANGE THAT ALTERS NO ROW LEFT ON THE LIST: 1 waits and no row is dotted (his D4498); 1 item goes out,
   the line of amendments lists it, and no row is marked, as a deleted row marks none (D3012) and an amendment may mark
   nothing (D2971). Each is staged on a published day, up to the change. */
const UNSEEN: Array<[string, string[], () => void]> = [
  ['a person taken out altogether: nobody left in it changed', ['bane', 'split', 'slipway'], () => {
    file(); publishDay(WED)
    const r = recOf('bane'); expect(commitInput(r, draftOf(r), ['bane', 'split', 'slipway'])).toBe(true)
  }],
  ['a person given an input of their own that reads the same that day: one of a group leave falls sick on its first day', MEN, () => {
    file(MEN, { type: 'LL', date: 'Jul 14', endDate: 'Jul 16' }); publishDay(WED)
    sick(HEX, '2026-07-14')
    expect(own(HEX).date, 'what is left of Hex\'s leave').toBe('Jul 15')
  }],
  ['a person moved between two inputs that read alike', MEN, () => {
    file(['bane', 'split', HEX]); file(['slipway']); publishDay(WED)
    const A = recOf('bane'), B = recOf('slipway'); expect(A).not.toBe(B)
    expect(commitInput(A, draftOf(A), ['bane', 'split'])).toBe(true)
    expect(commitInput(B, draftOf(B), ['slipway', HEX])).toBe(true)
    expect(idsOf(recOf(HEX)).map(String), 'Hex is in the other one').toEqual(['slipway', HEX])
  }],
  ['an overseas duty rejected and put back with → Unavail', MEN, () => {
    file(); publishDay(WED)
    press('x', recOf(HEX)); expect(placeOf(recOf(HEX))).toBe('r')
    press('u', recOf(HEX)); expect(placeOf(recOf(HEX))).toBe('u')
  }],
]
describe('1 item out, and no row marked: nothing left on the list reads differently', () => {
  it.each(UNSEEN)('%s', (_n, men, change) => {
    change(); publishAL(WED, 1)
    onAll(Object.fromEntries(men.map(m => [m, '-'])))
    /* the line reads from ORIG, with no words "Changed in", since his D3139 ([DRAFT-COUNT-HANDOVER]) */
    expect(issuedDay().querySelector('.alkey')?.textContent, 'the amendment is still listed').toBe('ORIGAL1')
  })
})

/* WHILE IT WAITS (his D4498, 24 Dec 26 — "A: only Hex's row"): the dotted mark, too, goes only on the row whose own content
   changed. Before, everyone in the shared input wore it (D1784). */
/* what the Unavailable row does not draw is no change of it: "information only" shows on the Ground Programme row alone */
describe('"information only" put on a course, back under Unavailable: the day counts it, its row reads as before', () => {
  const flagged = () => {
    file([HEX], { type: 'CSE' }); expect(placeOf(own(HEX)), 'a course files itself under Unavailable').toBe('u')
    publishDay(WED)
    press('x', own(HEX)); press('g', own(HEX))
    const i = (DAYS[WED] as any).ground.findIndex((g: any) => g && g.src === own(HEX).iid); expect(i, 'its row on the programme').toBeGreaterThanOrEqual(0)
    expect(rowMark(`g:${WED}.${i}`, 'info', true)).toBe('done')
    press('x', own(HEX)); press('u', own(HEX))
    expect([placeOf(own(HEX)), own(HEX).info], 'under Unavailable, still information only').toEqual(['u', true])
    expect(dayShownPendCount(WED), 'the day counts it').toBe(1)
  }
  it('waiting: not dotted', () => { flagged(); onWork({ [HEX]: '-' }) })
  it('once out: not marked', () => { flagged(); publishAL(WED, 1); onAll({ [HEX]: '-' }) })
})
describe('D4498 — while a change waits, only the row that changed is dotted', () => {
  it('one person\'s remark changed: that row, on every working face; none on the issued day or in a look', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday')
    expect(dayShownPendCount(WED)).toBe(1)
    onWork({ bane: '-', split: '-', rocky: 'w1', slipway: '-' })
    expect(marks(issued()), 'the issued day').toEqual({ bane: '-', split: '-', rocky: '-', slipway: '-' })
    expect(marks(look(dayCurVer(WED))), 'a look at the Original').toEqual({ bane: '-', split: '-', rocky: '-', slipway: '-' })
  })
  it('a person added: the added row alone', () => {
    file(['bane', 'split', 'slipway']); publishDay(WED)
    const r = recOf('bane'); expect(commitInput(r, draftOf(r), MEN)).toBe(true)
    expect(dayShownPendCount(WED)).toBe(1)
    onWork({ bane: '-', split: '-', rocky: 'w1', slipway: '-' })
  })
  it('the shared remark changed for everyone: every row', () => {
    file(); publishDay(WED)
    const r = recOf('bane'); expect(commitInput(r, { ...draftOf(r), remarks: X + ' all' }, MEN)).toBe(true)
    expect(dayShownPendCount(WED)).toBe(1)
    onWork({ bane: 'w1', split: 'w1', rocky: 'w1', slipway: 'w1' })
  })
  it.each(UNSEEN)('1 pending and no row dotted — %s', (_n, men, change) => {
    change()
    expect(dayShownPendCount(WED), 'the day still counts it').toBe(1)
    onWork(Object.fromEntries(men.map(m => [m, '-'])))
  })
  it('after AL1: the row changed since is dotted as AL2, the one AL1 changed keeps its own mark, the others none', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); publishAL(WED, 1)
    say('bane', X + ' B')
    expect(dayShownPendCount(WED)).toBe(1)
    onWork({ bane: 'w2', split: '-', rocky: '1', slipway: '-' })
    expect(marks(issued()), 'the issued day').toEqual({ bane: '-', split: '-', rocky: '1', slipway: '-' })
  })
  it('put back as it was, by hand or by Undo: the dot goes', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); onWork({ rocky: 'w1' })
    say(HEX, X); onWork({ bane: '-', split: '-', rocky: '-', slipway: '-' }, 'typed back')
    expect(globalUndo().ok).toBe(true); onWork({ bane: '-', split: '-', rocky: 'w1', slipway: '-' }, 'that undone')
    expect(globalUndo().ok).toBe(true); expect(dayShownPendCount(WED)).toBe(0)
    onWork({ bane: '-', split: '-', rocky: '-', slipway: '-' }, 'all undone')
  })
  it('a second row that reads like one already out: both are dotted, nobody can tell them apart', () => {
    file([HEX]); publishDay(WED); file([HEX])
    expect(dayShownPendCount(WED)).toBe(1)
    onWork({ [HEX]: 'w1 w1' })
  })
  it('a draft day: none', () => {
    file(); say(HEX, X + ', back Thursday')
    onWork({ bane: '-', split: '-', rocky: '-', slipway: '-' })
  })
})

/* A remark that differs only by blanks reads the same on the schedule, so no row is marked (his D4498). What is saved and
   counted is as it was: tidying it on save reached every door that compares a remark ([REMARK-BLANKS], the last read) */
describe('a remark that differs only by blanks marks no row, though the day counts it', () => {
  it.each([['a second space', 'Exercise  X'], ['a non-breaking space', 'Exercise' + String.fromCharCode(160) + 'X']])('%s between two words, typed on one person\'s own row', (_n, words) => {
    file(); publishDay(WED)
    expect(setInpField(recOf(HEX), 'rmks', words, HEX)).toBe(true)
    const rowMarks = (root: Element | null) => Array.from(root!.querySelectorAll('[data-inprow]')).map(markOf)
    expect(week()!.textContent, 'the words are on the row').toContain(words)
    for (const [n, face] of WORK) expect(rowMarks(face()), n).toEqual(rowMarks(face()).map(() => '-'))
    for (const [n, face] of [...WORK, ...FACES]) expect(rowMarks(face()).length, `${n}: all four rows and no fewer`).toBeGreaterThanOrEqual(4)
    publishAL(WED, 1)
    for (const [n, face] of FACES) expect(rowMarks(face()), `${n}, AL1 out`).toEqual(rowMarks(face()).map(() => '-'))
  })
})

describe('the last amendment at which the row changed', () => {
  it('two rows that read alike, the second filed after publishing: both are marked, nobody can tell them apart (D4499)', () => {
    file([HEX]); publishDay(WED)
    file([HEX]); expect(recsOf(HEX), 'two of the same').toHaveLength(2)
    publishAL(WED, 1)
    onAll({ [HEX]: '1 1' })
    /* one of the two deleted, out as AL2: no more rows of it than before, so the one left keeps AL1's */
    expect(removeInput(recsOf(HEX)[1])).toBeTruthy(); publishAL(WED, 2)
    onAll({ [HEX]: '1o' })
  })
  it('AL2 withdrawn: AL1\'s mark is the newest again; AL2 out again with another change: read against AL1, never the withdrawn one', () => {
    file(); publishDay(WED)
    say(HEX, X + ' H'); publishAL(WED, 1)
    say('bane', X + ' B'); publishAL(WED, 2)
    onAll({ bane: '2', split: '-', rocky: '1o', slipway: '-' })
    expect((commitUnpublish(WED) as any).ok).toBe(true)
    expect(seqOf(dayCurVer(WED))).toBe(1)
    expect(marks(issued()), 'the issued day is AL1\'s').toEqual({ bane: '-', split: '-', rocky: '1', slipway: '-' })
    expect([marks(week()).rocky, marks(board()).rocky], 'the working week and the board').toEqual(['1', '1'])
    /* two changes: Split's, and Bane's own input, which reads as before (counted, and no row marked) */
    say('bane', X); say('split', X + ' S'); publishAL(WED, 2, 2)
    onAll({ bane: '-', split: '2', rocky: '1o', slipway: '-' }, 'the new AL2')
  })
  it('a leave filed again under a new id by the Leave War\'s own cut, then frozen by a later amendment: keeps its mark', () => {
    publishDay(WED)
    file([HEX], { type: 'LL', date: 'Jul 13', endDate: 'Jul 16' }); publishAL(WED, 1)
    const was = String(inpId(recOf(HEX)))
    sick(HEX, '2026-07-14')
    const now = recsOf(HEX).find((r: any) => r.date === 'Jul 15')
    expect(String(inpId(now)), 'Wednesday\'s is a new record').not.toBe(was)
    expect(dayShownPendCount(WED), 'the day reads as it went out').toBe(0)
    onAll({ [HEX]: '1' }, 're-filed')
    elsewhere('0915'); publishAL(WED, 2)
    expect(Object.keys((daySnapOf(WED, dayCurVer(WED)) as any).inp), 'AL2 froze the new record').toContain(String(inpId(now)))
    onAll({ [HEX]: '1o' }, 'frozen by AL2')
  })
  it('changed in AL1 and put back in AL2: AL2 marks it, on that row alone', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); publishAL(WED, 1)
    say(HEX, X); publishAL(WED, 2)
    onAll({ bane: '-', split: '-', rocky: '2', slipway: '-' })
  })
  it('the same words again in AL3: a look back at AL1 shows AL1\'s mark, never one of an amendment after it', () => {
    file(); publishDay(WED)
    say(HEX, X + ' H'); publishAL(WED, 1); const al1 = dayCurVer(WED)
    say(HEX, X); publishAL(WED, 2); say(HEX, X + ' H'); publishAL(WED, 3)
    onAll({ bane: '-', split: '-', rocky: '3', slipway: '-' })
    expect(marks(look(al1)), 'a look back at AL1').toEqual({ bane: '-', split: '-', rocky: '1', slipway: '-' })
  })
  it('an overseas duty rejected at AL1 and put back at AL2: its rows are AL2\'s', () => {
    file(['bane', HEX]); publishDay(WED)
    press('x', recOf(HEX)); publishAL(WED, 1)
    onAll({ bane: 'NO ROW', rocky: 'NO ROW' }, 'rejected')
    press('u', recOf(HEX)); publishAL(WED, 2)
    onAll({ bane: '2', rocky: '2' })
  })
  it('a CX on one person\'s own part: that row alone', () => {
    /* a course: the CX is pressed on a Ground Programme row, so Hex's own part goes there and back between two versions */
    file(MEN, { type: 'CSE' })
    if (placeOf(recOf(HEX)) !== 'u') { press('x', recOf(HEX)); press('u', recOf(HEX)) }
    publishDay(WED)
    say(HEX, X + ' H'); publishAL(WED, 1)
    press('x', own(HEX)); press('g', own(HEX))
    const i = (DAYS[WED] as any).ground.findIndex((g: any) => g && g.src === own(HEX).iid); expect(i, 'its row on the programme').toBeGreaterThanOrEqual(0)
    expect(rowMark(`g:${WED}.${i}`, 'cx', true, 'WX')).toBe('done')
    press('x', own(HEX)); press('u', own(HEX))
    expect([placeOf(own(HEX)), own(HEX).cx, own(HEX).cxr]).toEqual(['u', true, 'WX'])
    publishAL(WED, 2)
    onAll({ bane: '-', split: '-', rocky: '2', slipway: '-' })
  })
  it('the till date shown, then the kind changed, on one person\'s own part: that row alone, each time', () => {
    file(MEN, { date: 'Jul 14', endDate: 'Jul 16' }); publishDay(WED)
    say(HEX, X + ' H'); publishAL(WED, 1)
    edit(own(HEX), { till: !tillShown(own(HEX)) }); publishAL(WED, 2)
    onAll({ bane: '-', split: '-', rocky: '2', slipway: '-' }, 'the till tick')
    edit(own(HEX), { type: 'LL' }); publishAL(WED, 3)
    onAll({ bane: '-', split: '-', rocky: '3', slipway: '-' }, 'the kind')
  })
  it('Undo of the amendment, then Redo: waiting again, then its mark again on that row alone', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); publishAL(WED, 1)
    expect(globalUndo().ok).toBe(true)
    expect(seqOf(dayCurVer(WED)), 'the Original again').toBe(0)
    expect(marks(week()).rocky, 'waiting').toBe('w1')
    expect(marks(issued()), 'nothing on the issued day').toEqual({ bane: '-', split: '-', rocky: '-', slipway: '-' })
    expect(globalRedo().ok).toBe(true)
    expect(seqOf(dayCurVer(WED))).toBe(1)
    onAll({ bane: '-', split: '-', rocky: '1', slipway: '-' })
  })
  it('a version that cannot be read: no mark on a row that may have changed in the gap; a change after it is marked', () => {
    file(); publishDay(WED)
    say(HEX, X + ' H'); publishAL(WED, 1); say(HEX, X + ' H2'); publishAL(WED, 2); say(HEX, X + ' H'); publishAL(WED, 3)
    say('bane', X + ' B'); publishAL(WED, 4)
    /* no door makes one: AL2's saved copy damaged by hand, and put back */
    const a2 = alRec(WED, 2), keep = a2.snap; a2.snap = { ...keep, d: undefined }
    try { onAll({ bane: '4', split: '-', rocky: '-', slipway: '-' }) } finally { a2.snap = keep }
    onAll({ bane: '4', split: '-', rocky: '3o', slipway: '-' }, 'readable again')
  })
  /* A row not among the version out, on a day whose count misses it (an older fault of the count, by itself: a duty whose
     Ground Programme row stands in another week pairs with one filed again under Unavailable, engine/inputs.ts
     frozenInputMatch step 2). Nothing waits, so the mark once out is asked: it must not answer from an older amendment */
  it('a row the version out does not hold never wears an older amendment\'s mark, though it reads as it did then', () => {
    const MON = 0
    file([HEX], { endDate: 'Jul 22' }); loadWeek(W2); publishDay(MON)
    say(HEX, X + ' H'); publishAL(MON, 1); expect(marks(week(MON), [HEX])).toEqual({ [HEX]: '1' })
    loadWeek(W1); press('x', recOf(HEX))
    { const r = recOf(HEX); schedWrite(SCHED_TYPES.text, () => { expect(acceptInput(WED, r, 'g')).toBe(true) }, { key: 'accept' }) }   // the → Ground button's own write; the button asks about the weekend's OIL first
    loadWeek(W2); publishAL(MON, 2); expect(marks(week(MON), [HEX]), 'on the programme, the week before').toEqual({ [HEX]: 'NO ROW' })
    expect(removeInput(recOf(HEX))).toBeTruthy(); file([HEX], { endDate: 'Jul 22', remarks: X + ' H' })
    for (const face of [week, board]) expect(marks(face(MON), [HEX])[HEX]).toMatch(/^(-|w3)$/)
  })
  it('a medical entry changed and out as AL1: its row is marked, for a member too', () => {
    expect(commitNewInput({ person: HEX, type: 'ATT C', allday: true, half: '', start: '2026-07-15', end: '', sTime: '06:00', eTime: '18:00', remarks: X, sans: null, docIds: [] })).toBe(true)
    publishDay(WED); say(HEX, X + ' till noon'); onWork({ [HEX]: 'w1' }); publishAL(WED, 1)
    onAll({ [HEX]: '1' })
    signInAs('ranger'); const seen = marks(issued(), [HEX]); signInAs('saber')
    expect(seen, 'a member\'s issued day').toEqual({ [HEX]: '1' })
  })
  /* Hex joins the other squadron from Thursday: a row that leaves a schedule marks nobody left on it (counted, as one taken
     out), and one that comes onto a schedule already published is new there */
  it.each([['an input of their own', true, 1], ['a shared input', false, 0]] as const)('a person joins another squadron with %s running: nobody marked on the schedule left, the rows new on the other', (_n, cut, left) => {
    const THU = 3, other = () => { signInAs('kestrel'); switchUnit('u149'); setPage('editsched') }, home = () => { signInAs('saber'); switchUnit('u142'); setPage('editsched') }
    const signThere = () => { for (const [r] of FOUR) writeSign(THU, r, 'kes9'); expect(daySigned(THU)).toBe(true) }
    const three = () => [week, board, (di: number) => issuedDay(di).querySelector('.sec-unav')].map(face => marks(face(THU)))
    file(MEN, { date: 'Jul 16' }); if (cut) say(HEX, X + ' H')
    publishDay(THU)
    other(); signThere(); commitSetDayApproved(THU, true); expect(dayApproved(THU)).toBe(true)
    home(); expect(moveMan(HEX, 'u149')).toMatchObject({ ok: true })
    const nobody = (m: Record<string, string>) => expect(Object.values(m).filter(v => v !== '-' && v !== 'NO ROW')).toEqual([])
    expect(dayShownPendCount(THU)).toBe(left); three().forEach(nobody)
    if (left) { publishAL(THU, 1); three().forEach(nobody) }
    other()
    const want = (m: string) => cut ? { bane: 'NO ROW', split: 'NO ROW', rocky: m, slipway: 'NO ROW' } : { bane: m, split: m, rocky: m, slipway: m }
    expect(three().slice(0, 2), 'waiting there').toEqual([want('w1'), want('w1')])
    signThere(); commitPublishALDay(THU); expect(seqOf(dayCurVer(THU))).toBe(1)
    expect(three(), 'out there as AL1').toEqual([want('1'), want('1'), want('1')])
    home()
  })
  it('another week opened and back, and a member\'s sign-in: the same marks', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); publishAL(WED, 1)
    loadWeek(W2); loadWeek(W1)
    onAll({ bane: '-', split: '-', rocky: '1', slipway: '-' }, 'the week opened again')
    signInAs('ranger')
    const seen = marks(issued())
    signInAs('saber')
    expect(seen, 'a member\'s issued day').toEqual({ bane: '-', split: '-', rocky: '1', slipway: '-' })
  })
})

/* THE CHANGES WINDOW'S OTHER TWO LISTS ("New to you", "All changes"): a tap on a line about ONE person goes to that person's
   row. A cut writes two lines — "taken out", filed under the shared input, and "added", under the new one — and the first
   fell back to the shared input's first row, someone whose row neither changed nor wears a mark. The lines are the
   window's own (changesmodel.ts linesFor), the landing is the week's own row. */
describe('a tap on a history line about one person lands on that person\'s Unavailable row', () => {
  const ISO = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
  const lineOf = (what: string, r: any): CLine => {
    const l = linesFor(ISO).find(x => x.iid === String(inpId(r)) && x.rows[0]!.sub === HEX && x.rows[0]!.lbl.includes(what))
    expect(l, `the line "Hex … ${what}"`).toBeTruthy(); return l! }
  /* the address of the row a tap lands on, or null for a line that is no button */
  const landing = (l: CLine, pick: string | null = ISO[WED]!) => {
    const j = jumpOf(l, ISO, pick); if (!j) return null
    expect(j.di).toBe(WED)
    const unav = week()!
    for (const k of j.keys) { const c = unav.querySelector(`[data-inprow="${k.slice(3)}"]`) ?? findInputCell(unav, k); if (c) return c.closest('[data-inprow]')!.getAttribute('data-inprow') }
    return 'NOWHERE' }
  beforeEach(() => { elogClear() })
  it('cut out by a remark: both its lines go to the person\'s own input', () => {
    file(); publishDay(WED); const shared = recOf(HEX)
    say(HEX, X + ', back Thursday')
    const his = String(inpId(own(HEX)))
    expect(landing(lineOf('added', own(HEX))), '"added"').toBe(his)
    expect(landing(lineOf('taken out', recOf('bane'))), '"taken out"').toBe(his)
    expect(String(inpId(shared)), 'which is filed under the shared input').toBe(String(inpId(recOf('bane'))))
  })
  it('cut in two by a sick leave in the middle: the part that stands on the day looked at', () => {
    file(MEN, { type: 'LL', date: 'Jul 13', endDate: 'Jul 16' }); sick(HEX, '2026-07-14')
    const wed = recsOf(HEX).find((r: any) => r.date === 'Jul 15'); expect(recsOf(HEX), 'two parts').toHaveLength(2)
    expect(landing(lineOf('taken out', recOf('bane')))).toBe(String(inpId(wed)))
  })
  it('added: the person\'s own row in the shared input; cut out since, that line goes to their own input', () => {
    file(['bane', 'split', 'slipway'])
    const r = recOf('bane'); expect(commitInput(r, draftOf(r), MEN)).toBe(true)
    expect(landing(lineOf('added', recOf('bane')))).toBe(`${inpId(recOf('bane'))}~${HEX}`)
    say(HEX, X + ', back Thursday')
    expect(landing(lineOf('added', recOf('bane')))).toBe(String(inpId(own(HEX))))
  })
  it('taken out altogether: no row of theirs is left, so the line is no button — with several left in it, or one', () => {
    file()
    let r = recOf('bane'); expect(commitInput(r, draftOf(r), ['bane', 'split', 'slipway'])).toBe(true)
    expect(landing(lineOf('taken out', recOf('bane')))).toBeNull()
    r = recOf('bane'); expect(commitInput(r, draftOf(r), ['bane'])).toBe(true)
    expect(landing(lineOf('taken out', recOf('bane')))).toBeNull()
  })

  /* WHERE THAT PERSON'S PART IS NOW IS READ OFF THE HISTORY (changesjump.ts partsNow; Fable's redesign, 24 Dec 26, after two
     readers broke the first fix): the step that took them out also filed their own input, so it is followed by its id
     through whatever happened since — never found by its moment of filing, which inputs filed together, and the earlier
     pieces of one leave, all carry (this world's clock stands still, so here every record does). */
  /* the day, 0 a Monday, and the row the tap lands on; `pick` null is the week view */
  const at = (l: CLine, pick: string | null, isos = ISO) => {
    const j = jumpOf(l, isos, pick); if (!j) return null
    const unav = el(dayHTML(j.di, true, true)).querySelector('.sec-unav')!
    for (const k of j.keys) { const c = unav.querySelector(`[data-inprow="${k.slice(3)}"]`) ?? findInputCell(unav, k); if (c) return `${j.di}:${c.closest('[data-inprow]')!.getAttribute('data-inprow')}` }
    return `${j.di}:NOWHERE` }
  const MON = 0, TUE = 1, THU = 3
  const people = (r: any, list: string[]) => expect(commitInput(r, draftOf(r), list), `now ${list.join(', ')}`).toBe(true)
  const line = () => lineOf('taken out', recOf('bane'))
  /* Hex cut out of the shared duty by a remark on their own row: what most cases start from */
  const cutOut = () => { file(); say(HEX, X + ', back Thursday'); return { l: line(), his: own(HEX) } }

  it('their own input since shared with someone: their row in it, named with them', () => {
    const { l, his } = cutOut(); people(his, [HEX, 'drifter'])
    expect(at(l, ISO[WED]!)).toBe(`2:${inpId(his)}~${HEX}`)
  })
  it('the shared input deleted since: their own input all the same', () => {
    file(['bane', HEX]); say(HEX, X + ', back Thursday'); const l = line()
    expect(removeInput(recOf('bane'))).toBeTruthy()
    expect(at(l, ISO[WED]!)).toBe(`2:${inpId(own(HEX))}`)
  })
  it('one half of a leave cut in two by sick leave, shared and then left: no button, never the other half', () => {
    file([HEX], { type: 'LL', date: 'Jul 13', endDate: 'Jul 16' }); sick(HEX, '2026-07-14')
    people(recsOf(HEX).find((r: any) => r.date === 'Jul 13'), [HEX, 'bane']); people(recOf('bane'), ['bane'])
    expect([at(line(), ISO[MON]!), at(line(), null)], 'Monday, the week').toEqual([null, null])
  })
  it('two duties filed in one go from the Leave War, one shared and then left: no button, never the other duty', () => {
    fileStraight([{ personId: HEX, date: '2026-07-13' }, { personId: HEX, date: '2026-07-16' }], 'OD', { remarks: X } as any)
    expect(recsOf(HEX), 'two duties').toHaveLength(2)
    people(recsOf(HEX).find((r: any) => r.date === 'Jul 13'), [HEX, 'bane']); people(recOf('bane'), ['bane'])
    expect([at(line(), ISO[MON]!), at(line(), null)], 'Monday, the week').toEqual([null, null])
  })
  it('sick leave in the middle of a shared leave: each part on its own days; on the sick day a part, never the sick leave', () => {
    file(MEN, { type: 'LL', date: 'Jul 13', endDate: 'Jul 16' }); sick(HEX, '2026-07-14')
    const [mon, wed] = ['Jul 13', 'Jul 15'].map(d => inpId(recsOf(HEX).find((r: any) => r.date === d)))
    expect([MON, TUE, WED, THU].map(d => at(line(), ISO[d]!))).toEqual([`0:${mon}`, `0:${mon}`, `2:${wed}`, `3:${wed}`])
    expect(at(line(), null), 'the week').toBe(`0:${mon}`)
  })
  it.each([['before', true], ['after', false]])('sick leave that also trims an afternoon leave of their own, filed %s the shared morning: the part of the shared one, never the leave only trimmed', (_n, first) => {
    const days = { type: 'LL', date: 'Jul 14', endDate: 'Jul 15' }, afternoon = () => file([HEX], { ...days, allday: false, s: 780, e: 1020, remarks: X + ' pm' })
    if (first) afternoon(); file(MEN, { ...days, allday: false, s: 480, e: 720 }); if (!first) afternoon()
    sick(HEX, '2026-07-14')
    expect(recsOf(HEX).map((r: any) => [r.s, r.date]).sort(), 'both now Wednesday alone').toEqual([[480, 'Jul 15'], [780, 'Jul 15']])
    expect(at(line(), ISO[WED]!)).toBe(`2:${inpId(recsOf(HEX).find((r: any) => r.s === 480))}`)
  })
  it('their own input moved off every day the line is about: no button', () => {
    const { l } = cutOut(); edit(own(HEX), { start: '2026-07-17', end: '' })
    expect(own(HEX).date).toBe('Jul 17')
    expect([at(l, ISO[WED]!), at(l, null)], 'Wednesday, the week').toEqual([null, null])
  })
  it('taken out by the window, then a second duty of their own filed that day: no button, never that duty', () => {
    file(); people(recOf('bane'), ['bane', 'split', 'slipway']); const l = line()
    file([HEX], { remarks: X + ' two' })
    expect(at(l, ISO[WED]!)).toBeNull()
  })
  /* a person's delete cuts them out of every shared input over the day, all in one step (state/person-delete.ts) */
  const EV = { type: 'Event', allday: false }
  it.each([
    ['two Events, told apart by their titles: each line to its own', { ...EV, title: 'Sports day', s: 480, e: 600 }, { ...EV, title: 'Range brief', s: 780, e: 900 }, true],
    ['two duties that nothing tells apart: no button, never a guess', {}, {}, false],
  ] as Array<[string, any, any, boolean]>)('deleted while in two shared inputs of one kind — %s', (_n, a, b, goes) => {
    const days = { date: 'Jul 13', endDate: 'Jul 17' }
    file(MEN, { ...days, remarks: X + ' A', ...a }); file(MEN, { ...days, remarks: X + ' B', ...b })
    on(15, 9, 0); expect(deletePerson(HEX)).toBeNull()
    for (const w of [' A', ' B']) {
      const part = (his: boolean) => INPUTS.find((r: any) => r.remarks === X + w && idsOf(r).map(String).includes(HEX) === his)
      const l = linesFor(ISO).find(x => x.iid === String(inpId(part(false))) && x.rows[0]!.sub === HEX && x.rows[0]!.lbl.includes('taken out'))!
      const j = jumpOf(l, ISO, ISO[1]!)
      expect(j && j.keys[j.keys.length - 1], w).toBe(goes ? `iu:${inpId(part(true))}` : null)
    }
  })
  it('cut out again from their own input once it was shared: the newest one of their own', () => {
    const { l, his } = cutOut(); people(his, [HEX, 'drifter']); say(HEX, X + ', back Friday')
    expect(inpId(own(HEX)), 'a third record').not.toBe(inpId(his))
    expect(at(l, ISO[WED]!)).toBe(`2:${inpId(own(HEX))}`)
  })
  it('the cut undone: their row in the shared input; redone: their own input again', () => {
    const { l, his } = cutOut(), id = inpId(his)
    expect(globalUndo().ok).toBe(true); expect(at(l, ISO[WED]!), 'undone').toBe(`2:${inpId(recOf('bane'))}~${HEX}`)
    expect(globalRedo().ok).toBe(true); expect(at(l, ISO[WED]!), 'redone').toBe(`2:${id}`)
  })
  it('the history read back from the store, as after a reload: the same', () => {
    cutOut(); elogFlush(); ELOG.rows.length = 0; elogLoad()
    expect(at(line(), ISO[WED]!)).toBe(`2:${inpId(own(HEX))}`)
  })
  it('taken out by the window, put back, then cut out: the first line follows them each time', () => {
    file(); people(recOf('bane'), ['bane', 'split', 'slipway']); const l = line()
    expect(at(l, ISO[WED]!), 'out').toBeNull()
    people(recOf('bane'), MEN); expect(at(l, ISO[WED]!), 'back in').toBe(`2:${inpId(recOf('bane'))}~${HEX}`)
    say(HEX, X + ', back Thursday'); expect(at(l, ISO[WED]!), 'cut out').toBe(`2:${inpId(own(HEX))}`)
  })
  it('cut out and undone seven times, then cut out for good: their own row, however many were made and taken back', () => {
    file()
    for (let i = 0; i < 7; i++) { say(HEX, `${X} try ${i}`); expect(globalUndo().ok).toBe(true) }
    say(HEX, X + ', back Thursday')
    expect(at(line(), ISO[WED]!)).toBe(`2:${inpId(own(HEX))}`)
  })
  it('their own input deleted: no button', () => {
    const { l, his } = cutOut(); expect(removeInput(his)).toBeTruthy()
    expect(at(l, ISO[WED]!)).toBeNull()
  })
  it('their own input re-dated wider, then its kind changed: still theirs, on the day the line is about', () => {
    const { l } = cutOut(); edit(own(HEX), { start: '2026-07-14', end: '2026-07-17' }); edit(own(HEX), { type: 'CSE' })
    expect([at(l, ISO[WED]!), at(l, null)], 'Wednesday; the week, not Tuesday').toEqual([`2:${inpId(own(HEX))}`, `2:${inpId(own(HEX))}`])
  })
  it('an input running into the next week, that week loaded: their own row there', () => {
    file(MEN, { endDate: 'Jul 22' }); say(HEX, X + ', back Thursday'); loadWeek(W2)
    const NEXT = ['2026-07-20', '2026-07-21', '2026-07-22', '2026-07-23', '2026-07-24', '2026-07-25', '2026-07-26']
    const l = linesFor(NEXT).find(x => x.iid === String(inpId(recOf('bane'))) && x.rows[0]!.sub === HEX && x.rows[0]!.lbl.includes('taken out'))!
    expect([at(l, NEXT[TUE]!, NEXT), at(l, null, NEXT)], 'Tuesday, the week').toEqual([`1:${inpId(own(HEX))}`, `0:${inpId(own(HEX))}`])
  })
  it('another squadron in view, whose history holds no such cut: no button; back home: their own input again', () => {
    const { l } = cutOut()
    signInAs('kestrel'); switchUnit('u149'); setPage('editsched'); expect(at(l, ISO[WED]!)).toBeNull()
    signInAs('saber'); switchUnit('u142'); setPage('editsched')
    expect(at(line(), ISO[WED]!)).toBe(`2:${inpId(own(HEX))}`)
  })
  it('they join another squadron while it runs: a day this schedule still draws their row, never one it does not', () => {
    file(MEN, { endDate: 'Jul 17' }); say(HEX, X + ', back Thursday')
    expect(moveMan(HEX, 'u149')).toMatchObject({ ok: true })   // from tomorrow, Thursday
    expect(el(dayHTML(THU, true, true)).querySelector(`.sec-unav [data-inprow="${inpId(own(HEX))}"]`), 'Thursday is the other squadron\'s').toBeNull()
    expect(at(line(), ISO[THU]!)).toBe(`2:${inpId(own(HEX))}`)
  })
  it('…and where every day of it is the other squadron\'s now: no button', () => {
    file(MEN, { date: 'Jul 16', endDate: 'Jul 17' }); say(HEX, X + ', back Friday'); const l = line()
    expect(at(l, ISO[THU]!), 'before the move').toBe(`3:${inpId(own(HEX))}`)
    expect(moveMan(HEX, 'u149')).toMatchObject({ ok: true })
    expect([at(l, ISO[THU]!), at(l, null)], 'Thursday, the week').toEqual([null, null])
  })
  it('the Leave War\'s remark on one person\'s cell of a shared leave: their own input', () => {
    file(MEN, { type: 'LL' }); expect(setLeaveRemarks(recOf(HEX), X + ' his own words', HEX)).toBe(true)
    expect(at(line(), ISO[WED]!)).toBe(`2:${inpId(own(HEX))}`)
  })
  it('the shared input on the Ground Programme: its one row for a person taken out of it', () => {
    file(); press('x', recOf('bane')); press('g', recOf('bane')); people(recOf('bane'), ['bane', 'split', 'slipway'])
    expect(jumpOf(line(), ISO, ISO[WED]!)?.keys[0]).toMatch(/^g:2\./)
  })
  it('cut out, then the shared input sent to the Ground Programme: their own row', () => {
    const { l } = cutOut(); press('x', recOf('bane')); press('g', recOf('bane'))
    expect(at(l, ISO[WED]!)).toBe(`2:${inpId(own(HEX))}`)
  })
})

/* THE COST OF THE TAPS: the window asks of every line at every draw whether it is a button, so one draw reads the history
   once, whatever the number of lines about people cut out — counted, not timed. */
it('a draw of the Changes window reads the history once for all its lines about people no longer in an input', () => {
  elogClear(); file(); say(HEX, X + ' H'); say('split', X + ' S')
  const lines = linesFor(['2026-07-15']).filter(l => (l.rows[0] as any).one); expect(lines.length, 'the two taken out').toBeGreaterThanOrEqual(2)
  const rows = ELOG.rows; let walks = 0
  ELOG.rows = new Proxy(rows, { get: (t, k) => { if (k === Symbol.iterator) walks++; return Reflect.get(t, k, t) } })
  try {
    const partsOf = partReader()
    for (const l of lines) { const j = jumpOf(l, ['2026-07-13', '2026-07-14', '2026-07-15'], '2026-07-15', partsOf)
      expect(j && j.keys[j.keys.length - 1], `${l.rows[0]!.sub}: their own row, never the other's`).toBe(`iu:${inpId(own(String(l.rows[0]!.sub)))}`) }
    const { iid, rows: [r] } = lines[0]!
    expect(partsOf(iid!, r!.sub!), 'and a person\'s part of an input is found once').toBe(partsOf(iid!, r!.sub!))
  } finally { ELOG.rows = rows }
  expect(walks).toBe(1)
})
it('…and asks whose schedule an input is on of that person\'s part alone, never of the whole list — of none where no part is left', () => {
  elogClear(); file(); let r = recOf('bane'); expect(commitInput(r, draftOf(r), ['bane', 'split', 'slipway'])).toBe(true)
  const WEEK = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
  const line = () => linesFor(WEEK).find(l => l.iid === String(inpId(recOf('bane'))) && l.rows[0]!.lbl.includes('taken out'))!
  const asked = vi.spyOn(inputs, 'inputsFor')
  let l = line(); asked.mockClear()
  expect(jumpOf(l, WEEK, WEEK[WED]!)).toBeNull(); expect(asked, 'no part of theirs left').not.toHaveBeenCalled()
  r = recOf('bane'); expect(commitInput(r, draftOf(r), MEN)).toBe(true); say(HEX, X + ' H')
  l = line(); asked.mockClear()
  expect(jumpOf(l, WEEK, WEEK[WED]!)).toBeTruthy()
  expect(asked.mock.calls.map(c => c[2]), 'their own input').toEqual([[own(HEX)]])
})
it('…and the window hands every line of a draw that one reader', () => {
  elogClear(); file(); say(HEX, X + ' H'); say('split', X + ' S')
  const asked = vi.spyOn(jump, 'jumpOf'), host = document.createElement('div'), root = createRoot(host)
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  try {
    setChgWin({ day: 'week', tab: 'all', group: 'who' })
    act(() => { root.render(createElement(ChangesWindow)) })
    const [a, b] = asked.mock.calls
    expect(a![3], 'the first line\'s').toBeTruthy(); expect(b![3], 'the second\'s').toBe(a![3])
  } finally { act(() => root.unmount()); setChgWin(null); asked.mockRestore() }
})

/* THE COST: a day is drawn on every edit, so an amendment that changed no input must cost nothing here. Counted, not timed:
   how many versions' rows are worked out for one drawing of the day. */
describe('an amendment whose record names no input is passed over', () => {
  it('six amendments, the first alone changing an input: three versions read — before it, it, and the one on screen', () => {
    file(); publishDay(WED)
    say(HEX, X + ', back Thursday'); publishAL(WED, 1)
    for (let n = 2; n <= 6; n++) { elsewhere(`09${10 + n}`); publishAL(WED, n) }
    const read = vi.spyOn(inputs, 'unavRowKeys')
    setPage('editsched'); const html = dayHTML(WED, true, true)
    expect(marks(el(html).querySelector('.sec-unav'))).toEqual({ bane: '-', split: '-', rocky: '1o', slipway: '-' })
    expect(read).toHaveBeenCalledTimes(3)
  })
  it('no amendment changed an input, a look at the Original, a day never amended: none is read', () => {
    file(); publishDay(WED)
    const read = vi.spyOn(inputs, 'unavRowKeys'), key = vi.spyOn(inputs, 'unavRowKey')
    const counts = () => { const n = [read.mock.calls.length, key.mock.calls.length]; read.mockClear(); key.mockClear(); return n }
    week(); expect(counts(), 'never amended').toEqual([0, 0])
    elsewhere('0915'); publishAL(WED, 1); counts()
    week(); expect(counts(), 'AL1 changed no input').toEqual([0, 0])
    say(HEX, X + ' H'); publishAL(WED, 2); counts()
    look(dayVersions(WED)[1]); expect(counts(), 'the Original on screen').toEqual([0, 0])
  })
  it('a change waiting that touches no input: none is read; one that does: the version out and the day as it stands', () => {
    file(); publishDay(WED)
    const read = vi.spyOn(inputs, 'unavRowKeys')
    elsewhere('0915'); expect(dayShownPendCount(WED)).toBe(1); read.mockClear()
    week(); expect(read, 'a time waits').toHaveBeenCalledTimes(0)
    say(HEX, X + ' H'); read.mockClear()
    week(); expect(read, 'an input waits').toHaveBeenCalledTimes(2)
  })
})

it('a member presses "taken out" in the drawn window: it is a button, the view turns to the working draft, no input changes', () => {
  elogClear(); file(); publishDay(WED); say(HEX, X + ' H')
  signInAs('ranger'); setPage('viewsched'); setChgWin({ day: 'week', tab: 'all', group: 'who' } as any)
  const host = document.body.appendChild(document.createElement('div')), root = createRoot(host)
  try {
    act(() => { root.render(createElement(ChangesWindow)) })
    const b = [...host.querySelectorAll('button.cw-l')].find(e => /taken out/.test(e.textContent || '')) as HTMLElement
    expect(b, 'the line is a button').toBeTruthy()
    const was = JSON.stringify(INPUTS); act(() => b.click())
    expect(JSON.stringify(INPUTS)).toBe(was); expect(VWORK.has(WED)).toBe(true)
  } finally { act(() => root.unmount()); host.remove(); setChgWin(null) }
})
