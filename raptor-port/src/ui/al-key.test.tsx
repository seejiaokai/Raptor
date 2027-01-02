// @vitest-environment jsdom
/* [AL-LOOK] STEP 5 — THE "CHANGED IN" LINE (plan 2026-11-27-al-look-plan.md §3 step 5; his D2619, D2982, D2970, D2971).
   Under the day's Signed line, one slim line naming the day's amendments up to the version ON SCREEN, each in its colour
   and drawn as its marks are: the version on screen underlined solid (the newest), the earlier ones colour only, and —
   on a working-copy face only — "waiting" dotted when the day has any change to go out, asked of the app's one answer
   (dayHasChanges), never of the marks. Listed whether or not anything still wears its colour (D2982's first line); in a
   look back only up to the version looked at, no "waiting" (D2970). Its own call beside the Signed line, never inside it,
   so a version with no signers recorded still gets its key. Nothing on a draft day, a plan, or a day at the Original
   with nothing waiting. */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setDayApproved, dayCurVer } from '../engine/publish'
import { dayDrafts, draftDup } from '../engine/drafts'
import { validate } from '../engine/validate'
import { initStore, writeSlot, writeText, writeDelete } from '../state/store'
import { commitPublishALDay } from '../state/sched-commit'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, setUnpubArm, setRestArm } from '../state/view'
import { dayHTML, viewDayHTML, dayPreviewHTML, withDaySnap } from './html'
import { boardHTML, boardSignHTML } from './board'
import { noRecordAsked } from '../testing/record-rule'

const MON = 0
const TIME = `gr:${MON}.0.str`, NAME = `d:${MON}.0.1`, NOTE = `dn:${MON}.0`
let pristine: any[], inputs0: string

const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true) }
const publishAL = (di: number) => { sign(di); expect((commitPublishALDay(di) as any).ok, 'AL published').toBe(true) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = () => { setPage('editsched'); return el(dayHTML(MON, true, true)) }
const board = () => { setPage('editsched'); return el(boardHTML(MON) + boardSignHTML(MON)) }
const viewFace = () => { setPage('viewsched'); try { return el(viewDayHTML(MON)) } finally { setPage('editsched') } }
const alId = (n: number) => SCHED.als.find((a: any) => +a.di === MON && +a.seq === n).id
/* the key as read: each entry's words and how it is drawn — "AL2*" newest (solid), "AL1" colour only, "AL3~" waiting */
const key = (root: Element) => {
  const k = root.querySelector('.alkey')
  if (!k) return null
  /* ORIG leads every line since his D3139 ([DRAFT-COUNT-HANDOVER]) — held once, in the first test below; the entries read
     here are the amendments */
  return [...k.querySelectorAll('.alk:not(.alk-o)')].map(e => `${(e.textContent || '').trim()}${e.classList.contains('nw') ? '*' : ''}${e.classList.contains('w') ? '~' : ''}`
    + `|${e.getAttribute('data-alc') || e.getAttribute('data-aln')}`)
}
/* the key sits right after the Signed line where one is drawn */
const afterSigned = (root: Element) => { const k = root.querySelector('.alkey'); const s = root.querySelector('.signedln'); return !!k && !!s && s.nextElementSibling === k }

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

function stageMonday(waiting = true) {
  publishDay(MON)
  writeText(TIME, '0915'); publishAL(MON)
  writeSlot(NAME, 'glass'); publishAL(MON)
  if (waiting) writeText(NOTE, 'A CHANGE WAITING')
}

describe('[AL-LOOK] step 5 — the "Changed in" line', () => {
  it('the staged Monday: AL1, AL2 the newest, AL3 waiting — after the Signed line on Edit Schedule, the board, View-only\'s working draft', () => {
    stageMonday()
    const want = ['AL1|1', 'AL2*|2', 'AL3 waiting~|3']
    const w = weekEdit()
    expect(key(w), 'Edit Schedule').toEqual(want)
    expect(afterSigned(w), 'right under the Signed line').toBe(true)
    /* every reader hears exactly what is on screen (the fresh Fable's words review, its preferred form): the visible
       "Changed in" heading is not hidden from a screen reader and the line carries no separate spoken label */
    const k = w.querySelector('.alkey')!
    expect(k.hasAttribute('aria-label'), 'no separate spoken label').toBe(false)
    expect(k.querySelector('[aria-hidden]'), 'nothing in the line hidden from a screen reader').toBeNull()
    /* since his D3139 ([DRAFT-COUNT-HANDOVER]): no words "Changed in", the line starting at ORIG; the "To sign" tag after
       the waiting amendment (D3497) */
    expect([...k.children].map(e => (e.textContent || '').trim()).join(' '), 'what a screen reader hears').toBe('ORIG AL1 AL2 AL3 waiting To sign')
    const b = board()
    expect(key(b), 'the board\'s sign strip').toEqual(want)
    expect(afterSigned(b)).toBe(true)
    VWORK.add(MON)
    expect(key(viewFace()), 'View-only Sched\'s working draft').toEqual(want)
    VWORK.clear()
    expect(key(viewFace()), 'the issued face: never "waiting"').toEqual(['AL1|1', 'AL2*|2'])
  })

  it('nothing on a draft day, nor on a published day at the Original with nothing waiting', () => {
    writeSlot(NAME, 'glass')
    expect(weekEdit().querySelector('.alkey'), 'a draft day').toBeNull()
    expect(board().querySelector('.alkey'), 'a draft day, board').toBeNull()
    setDayApproved(MON, false)
    DAYS.length = 0; structuredClone(pristine).forEach((d: any) => DAYS.push(d)); SCHED.pending = {}; validate()
    publishDay(MON)
    expect(weekEdit().querySelector('.alkey'), 'published, the Original, nothing waiting').toBeNull()
    expect(viewFace().querySelector('.alkey')).toBeNull()
    writeText(NOTE, 'FIRST CHANGE')
    expect(key(weekEdit()), 'at the Original with a change waiting: "AL1 waiting" alone').toEqual(['AL1 waiting~|1'])
  })

  it('D2982: an amendment none of whose marks survive is still listed — here AL3 deleted a row and marked nothing', () => {
    stageMonday(false)
    /* a plain Ground Programme row — not a request's (a request's row is the request: taking it off is its own door) */
    const g = (DAYS[MON] as any).ground, last = g.map((r: any, i: number) => r.src ? -1 : i).filter((i: number) => i >= 0).pop()
    expect(last, 'the seed has a plain ground row').toBeGreaterThanOrEqual(0)
    noRecordAsked("a row taken out by the store call alone: the board writes its line (ui/board.ts)"); writeDelete(() => { g.splice(last, 1) }, MON, 'ground')
    expect(key(weekEdit()), 'a deletion waiting, which marks nothing, still shows "waiting"').toEqual(['AL1|1', 'AL2*|2', 'AL3 waiting~|3'])
    publishAL(MON)
    expect(key(weekEdit()), 'AL3 out: listed and drawn the newest, though no word wears its colour').toEqual(['AL1|1', 'AL2|2', 'AL3*|3'])
    expect(key(viewFace())).toEqual(['AL1|1', 'AL2|2', 'AL3*|3'])
  })

  it('D2970: a look back at AL1 on a day at AL3 with changes waiting — AL1 alone, the newest, nothing waiting (week and board)', () => {
    stageMonday(); publishAL(MON)                     // AL3 out
    writeText(NOTE, 'WAITING AGAIN')
    const al1 = alId(1)
    expect(key(el(dayPreviewHTML(MON, al1, false))), 'the week\'s look').toEqual(['AL1*|1'])
    DPREV.set(MON, al1)
    try {
      expect(key(el(withDaySnap(MON, al1, () => boardSignHTML(MON, true)))), 'the board\'s strip in the look').toEqual(['AL1*|1'])
    } finally { DPREV.clear() }
    expect(key(weekEdit()), 'live again').toEqual(['AL1|1', 'AL2|2', 'AL3*|3', 'AL4 waiting~|4'])
  })

  it('a saved plan shows no key', () => {
    stageMonday()
    expect(draftDup(MON)).toBeTruthy()
    const dv = 'd:' + dayDrafts(MON)[0].id
    expect(el(dayPreviewHTML(MON, dv, false)).querySelector('.alkey')).toBeNull()
  })

  /* [AL-LOOK] STEP 6 (plan §3 step 6, roll-call 39a; his D3017: "Publish ALn" wears no amendment colour, its words kept) —
     a guard: at AL1, AL6 and AL8 (past the palette) the week's and the board's "Publish ALn" keep their words and their
     locked state, and carry no mark attribute for the word rules to catch */
  it('step 6: "Publish ALn" keeps its words and its locked state, and wears no amendment mark, at AL1, AL6 and AL8', () => {
    publishDay(MON)
    for (let n = 1; n <= 8; n++) {
      writeText(NOTE, `CHANGE ${n}`)
      if ([1, 6, 8].includes(n)) {
        for (const [face, root] of [['week', weekEdit()], ['board', board()]] as const) {
          const b = root.querySelector('.dalpub')
          expect(b?.textContent, `${face} at AL${n}`).toBe(`Publish AL${n}`)
          expect(b?.classList.contains('locked'), `${face}: locked while unsigned`).toBe(true)
          expect(b?.hasAttribute('data-alc') || b?.hasAttribute('data-aln'), `${face}: no amendment mark`).toBe(false)
        }
        sign(MON)
        expect(weekEdit().querySelector('.dalpub')?.classList.contains('locked'), 'signed: pressable').toBe(false)
      }
      publishAL(MON)
    }
  })

  it('a version with no signers recorded still gets its key (its own call, not inside the Signed line)', () => {
    stageMonday(false)
    const a = SCHED.als.find((x: any) => +x.di === MON && +x.seq === 2)
    delete a.sign; delete a.signers
    const v = viewFace()
    expect(key(v)).toEqual(['AL1|1', 'AL2*|2'])
    expect(dayCurVer(MON)).toBeTruthy()
  })
})
