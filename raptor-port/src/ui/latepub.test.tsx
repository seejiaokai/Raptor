// @vitest-environment jsdom
/* A PUBLISHED DAY KEEPS WHAT IT WENT OUT WITH ([LEAVE-LATE-PUBLISHED], 25 Sep 26 — the owner's D177, D178, D179):
     · D177 ("Question 2 yes") — a leave filed after a day is published reads "1 pending", the four sign-offs fall, and
       the published face keeps what it was issued with until the next AL;
     · D178 — EVERY member input change after publishing (filed, edited, deleted, moved) is pending for the admin;
     · D179 ("freeze everything for now", provisional) — medical and qualifications freeze too;
     · D183, D184, D185 (26 Sep 26) — except what stays LIVE on the face: the dotted next-day crew-rest mark, a crew-rest
       breach and the 7-day run on the day itself, and a lapsed qualification (not stored, not compared — so they alone
       make nothing pending). A medical downchit stays frozen ("1 frozen still").
   Pinned through the production doors the screens call (the Inputs page's commitNewInput / commitInputEdit /
   removeInput, the reassign drag, the Quals change on PEOPLE, publishing through setDayApproved / publishALDay /
   unpublishDay) and read through every count the screens show — the week, the board, the ⓘ panel, the pending list —
   and through the issued face itself (View-only Sched's dayIssuedHTML). The plan:
   docs/superpowers/plans/2026-09-25-late-published-plan.md; the scenarios: docs/handpass/2026-09-25-late-pub-*-scenarios.md. */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { ALPanel } from './ALPanel'
import { DayPop } from './Modals'
import { setDayPop } from './pops'
import { readFileSync } from 'fs'
import { DAYS } from '../engine/data'
import { INPUTS, inpId, withRemarksTail, holds, remarksShown } from '../engine/inputs'
import { acceptInput, renameCallsign, setSlotVal, txtSet } from '../engine/slots'
import { loadVersionToWorkingCopy, inputsLeftSaid, draftDup, dayDrafts } from '../engine/drafts'
import { SCHED, signOf, setSign, setDayApproved, dayDelta, dayDiscardCount, dayShownPendCount, dayCurVer, daySigned, dayPendingItems, publishALDay, unpublishDay } from '../engine/publish'
import { validate, officialWarn, officialRaw, WARN, LIVE_ON_FACE } from '../engine/validate'
import { withChipWorld, dayPreviewHTML, withDaySnap, withVersionFlags } from './html'
import { initStore } from '../state/store'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, setUnpubArm, setRestArm, displayedByDay, DWOPEN, WARNOFF, warnMuteKey, WFOCUS, setWarnFocus, setDayPreview, lookWearsFlags } from '../state/view'
import { dayHTML, dayInfoHTML, dayIssuedHTML } from './html'
import { PEOPLE } from '../engine/people'
import { boardSignHTML, boardHTML, boardWarnHTML } from './board'
import { pendListHTML } from './pendlist'
import { commitNewInput, commitInputEdit, removeInput, draftOf } from './inputedit'
import { schedRows, publishedDays } from './export'
import { makeStandalone } from '../engine/waves'
import { VCONF, ruleFmt } from '../engine/rules'
import { blockFromTpl, dutyTplReset } from '../engine/dutytpl'
import { sbDutyPanel } from './board-html'
import { flightBrief, reportingIssuesForDay } from '../engine/reporting'
import { hm24, parseHM } from '../engine/time'


/* the day's WAITING-TO-GO-OUT chip — since [DRAFT-PENDING] (28 Sep 26) the same `.dpend` class also carries the
   changes window's "N new" / "N changes" chip, which is not a pending count (D168) */
const PEND_CHIP = '.dpend:not(.dchg)'

const MON = 0, WED = 2
let pristine: any[], inputs0: string
const FOUR: Array<[string, string]> = [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]
const sign = (di: number) => { const g = signOf(di); for (const [r, w] of FOUR) (g as any)[r] = w }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true); validate() }
/* the four, bound to what they signed (setSign — the Shell's one write path), so a change can take them down */
const signBound = (di: number) => { for (const [r, w] of FOUR) setSign(di, r, w) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = (di: number) => { setPage('editsched'); return el(dayHTML(di, true, true)) }
const boardStrip = (di: number) => { setPage('editsched'); return el(boardSignHTML(di)) }
const issuedFace = (di: number) => { setPage('viewsched'); try { return el(dayIssuedHTML(di)) } finally { setPage('editsched') } }
const num = (t: string | null | undefined) => { const m = String(t || '').match(/\d+/); return m ? +m[0] : 0 }
const counts = (di: number) => ({
  engine: dayShownPendCount(di),
  week: num(weekEdit(di).querySelector(PEND_CHIP)?.textContent),
  board: num(boardStrip(di).querySelector(PEND_CHIP)?.textContent),
  info: num(el(dayInfoHTML(di)).querySelector('.dip-pend')?.textContent),
  list: el(pendListHTML(di)).querySelectorAll('.pl-item').length,
})
const listText = (di: number) => el(pendListHTML(di)).querySelector('.pl-list')!.textContent || ''
/* the Amendments panel as it renders (the same React component the Edit Schedule page mounts) */
const alPanelText = () => {
  const host = document.createElement('div'); document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(<ALPanel />) })
  const t = host.textContent || ''
  act(() => { root.unmount() }); host.remove()
  return t
}
const leaveDraft = (person: string, iso: string, remarks: string, type = 'LL') =>
  ({ person, type, allday: true, half: '', start: iso, end: '', sTime: '06:00', eTime: '18:00', remarks, sans: null, docIds: [] })
const taipanOL = () => INPUTS.find((r: any) => r.person === 'taipan' && r.type === 'OL')!   // seed: Wed 15 Jul, all day

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  pristine = JSON.parse(JSON.stringify(DAYS))
  inputs0 = JSON.stringify(INPUTS)
})
beforeEach(() => {
  DAYS.length = 0; JSON.parse(JSON.stringify(pristine)).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(inputs0).forEach((i: any) => INPUTS.push(i))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  DPREV.clear(); VWORK.clear()
  setUnpubArm(null); setRestArm(null, null)
  setPage('editsched')
  validate()
})

describe('D177 / D178 — an input change after publishing waits for the admin', () => {
  it('a leave FILED after publishing: 1 pending everywhere, the four fall, the issued face does not show it; deleting it puts all back', () => {
    publishDay(MON); signBound(MON)
    expect(daySigned(MON), 'signed before').toBe(true)
    expect(commitNewInput(leaveDraft('bane', '2026-07-13', 'LATE LEAVE D177'))).toBe(true)
    validate()
    expect(counts(MON)).toEqual({ engine: 1, week: 1, board: 1, info: 1, list: 1 })
    expect(listText(MON)).toMatch(/filed/)
    expect(daySigned(MON), 'the four fall (D103)').toBe(false)
    expect(weekEdit(MON).textContent, 'the working copy shows it').toContain('LATE LEAVE D177')
    expect(issuedFace(MON).textContent, 'the issued face keeps what it went out with').not.toContain('LATE LEAVE D177')
    /* the Amendments panel names it as what it is — an input change, not a "filing" (Fable's code read F6) */
    expect(alPanelText()).toMatch(/Mon · 1 change · 1 input change(?!s)/)
    const inp = INPUTS.find((r: any) => r.remarks === 'LATE LEAVE D177')!
    expect(removeInput(inp)).toBeTruthy()
    validate()
    expect(counts(MON)).toEqual({ engine: 0, week: 0, board: 0, info: 0, list: 0 })
    expect(daySigned(MON), 'put back — the four stand again (AM11)').toBe(true)
  })

  it('a leave EDITED after publishing: its remark 1 pending, its times beside it 2, each a line of its own (D4165); the list says what moved, the issued face keeps the old words', () => {
    publishDay(WED); signBound(WED)
    const inp = taipanOL()
    expect(commitInputEdit(inp, { ...draftOf(inp), remarks: 'EDITED AFTER PUBLISH' })).toBeTruthy()
    validate()
    expect(counts(WED)).toEqual({ engine: 1, week: 1, board: 1, info: 1, list: 1 })
    expect(listText(WED)).toMatch(/EDITED AFTER PUBLISH/)
    expect(daySigned(WED)).toBe(false)
    expect(issuedFace(WED).textContent).not.toContain('EDITED AFTER PUBLISH')
    expect(issuedFace(WED).textContent, 'the issued remark is still there').toContain('off island')
    /* times this time: all day → 09:00–12:00: its times count once, beside its words (D4165) */
    expect(commitInputEdit(inp, { ...draftOf(inp), allday: false, sTime: '09:00', eTime: '12:00' })).toBeTruthy()
    validate()
    expect(counts(WED)).toEqual({ engine: 2, week: 2, board: 2, info: 2, list: 2 })
    expect(listText(WED)).toMatch(/EDITED AFTER PUBLISH/)
    expect(listText(WED)).toMatch(/all day.*09:00/)
  })

  it('a leave DELETED after publishing: 1 pending, "deleted", and the issued face still shows it', () => {
    publishDay(WED)
    expect(removeInput(taipanOL())).toBeTruthy()
    validate()
    expect(dayShownPendCount(WED)).toBe(1)
    expect(listText(WED)).toMatch(/deleted/)
    expect(issuedFace(WED).textContent).toContain('off island')
  })

  it('a leave replaced by an identical one (a Leave War move re-files under a new id) reads 0 — the face did not change', () => {
    publishDay(WED)
    const inp = taipanOL(), copy = draftOf(inp)
    expect(removeInput(inp)).toBeTruthy()
    expect(commitNewInput({ ...copy, person: inp.person })).toBe(true)
    validate()
    expect(INPUTS.find((r: any) => holds(r, 'taipan') && r.type === 'OL')!.iid, 'a new record').not.toBe(inp.iid)
    expect(dayDelta(WED), 'nothing pending').toEqual([])
  })

  it('a leave filed after publishing goes out with the next AL, and that AL keeps it after a later edit', () => {
    publishDay(MON)
    expect(commitNewInput(leaveDraft('bane', '2026-07-13', 'INTO AL1'))).toBe(true)
    validate(); signBound(MON)
    publishALDay(MON); validate()
    expect(dayDelta(MON), 'AL1 took it in').toEqual([])
    expect(issuedFace(MON).textContent, 'the face now shows it').toContain('INTO AL1')
    const inp = INPUTS.find((r: any) => r.remarks === 'INTO AL1')!
    expect(commitInputEdit(inp, { ...draftOf(inp), remarks: 'AFTER AL1' })).toBeTruthy()
    validate()
    expect(dayShownPendCount(MON)).toBe(1)
    expect(issuedFace(MON).textContent, 'AL1 keeps what it went out with').toContain('INTO AL1')
    expect(issuedFace(MON).textContent).not.toContain('AFTER AL1')
  })

  it('Unpublish, then publish again, takes the change in with no AL number (D178\'s other door)', () => {
    publishDay(MON)
    expect(commitNewInput(leaveDraft('bane', '2026-07-13', 'VIA REPUBLISH'))).toBe(true)
    validate()
    expect(dayShownPendCount(MON)).toBe(1)
    unpublishDay(MON); validate()
    publishDay(MON)
    expect(SCHED.als.length, 'no AL').toBe(0)
    expect(dayDelta(MON)).toEqual([])
    expect(issuedFace(MON).textContent).toContain('VIA REPUBLISH')
  })

  it('"Load onto working copy" leaves a member\'s late leave alone: it stays pending, and "Discard N edits" does not count it', () => {
    publishDay(MON)
    expect(commitNewInput(leaveDraft('bane', '2026-07-13', 'KEEP ON LOAD'))).toBe(true)
    validate()
    expect(dayDiscardCount(MON), 'nothing of the scheduler\'s to discard').toBe(0)
    expect(loadVersionToWorkingCopy(MON, dayCurVer(MON))).toBe(true)
    validate()
    expect(INPUTS.some((r: any) => r.remarks === 'KEEP ON LOAD'), 'the member\'s record is his').toBe(true)
    expect(dayShownPendCount(MON)).toBe(1)
    /* …and the load's sentence says why the day still reads pending (Fable's code read F5; the plan's layer 1) */
    expect(inputsLeftSaid(MON)).toBe(" 1 change to a member's input stays pending. A load never puts back a member's own input.")   // (owner D863)
  })

  /* [LOOK-PENDING-COUNT] (walker D, 6 Oct 26): an edit and a leave filed since — the working copy's head read "2 pending"
     and the 👁 look at the Original "1 pending", because the look printed the discard count (the leave is not discarded) */
  it('the 👁 look at the Original reads the working copy\'s own "N pending"; its button still counts only what it discards', () => {
    publishDay(MON)
    txtSet(`dn:${MON}.0`, 'AN EDIT SINCE')
    expect(commitNewInput(leaveDraft('bane', '2026-07-13', 'FILED SINCE'))).toBe(true)
    validate()
    expect(dayShownPendCount(MON), 'the edit and the leave').toBe(2)
    expect(dayDiscardCount(MON), 'a load discards the edit only (D863)').toBe(1)
    const ver = dayCurVer(MON)
    setRestArm(MON, ver)
    try {
      const look = el(dayPreviewHTML(MON, ver, true))
      expect(look.querySelector('.dpend')?.textContent?.replace(/\s+/g, ' '), 'the same count as the working copy').toBe('2 pending')
      expect(look.textContent, 'the button says what the load discards').toContain('Discard 1 edit')
    } finally { setRestArm(null, null) }
  })

  it('an accepted request edited after publishing is ONE change — its re-landed row folds into it', () => {
    const inp: any = { person: 'bane', date: 'Jul 13', allday: false, s: 540, e: 600, type: 'Meeting', remarks: 'REQ ROW', mod: '2026-07-01' }
    INPUTS.push(inp); inpId(inp)
    acceptInput(MON, inp, 'g')
    publishDay(MON)
    expect(commitInputEdit(inp, { ...draftOf(inp), sTime: '10:00', eTime: '11:00' })).toBeTruthy()
    validate()
    expect(dayPendingItems(MON).length, 'one act').toBe(1)
    expect(counts(MON).list).toBe(1)
    /* the one line takes the view to the re-landed row (Fable's code read F4 — it was drawn "still") */
    expect(el(pendListHTML(MON)).querySelector('button.pl-item'), 'a line that can be tapped').toBeTruthy()
  })
})

describe('D179 — medical freezes (D185: "1 frozen still"); a qualification is live (D185)', () => {
  it('a downchit filed after publishing: the issued face shows no row and no DNIF; the working copy does; 1 pending', () => {
    publishDay(WED)
    const who = ((DAYS[WED] as any).waves?.[0]?.formations?.[0]?.aircraft?.[0]?.p) || 'stiff'
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-15', 'DOWN AFTER PUBLISH', 'ATT C') })).toBe(true)
    validate()
    expect(dayShownPendCount(WED)).toBe(1)
    expect(weekEdit(WED).textContent).toContain('DOWN AFTER PUBLISH')
    expect(issuedFace(WED).textContent).not.toContain('DOWN AFTER PUBLISH')
    const dnif = (b: any) => ((b.byDay[WED] && b.byDay[WED].warns) || []).some((w: any) => w.code === 'DNIF_FLY' && (w.who || []).includes(who))
    expect(dnif(officialWarn()), 'the issued face flags no DNIF').toBe(false)
  })

  it('a posting change on a published day: the illegal seat shows on the face at once (D185); the posting reads pending; put back → 0', () => {
    publishDay(MON); signBound(MON)
    const pilot = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    expect(pilot, 'a pilot in Monday\'s first front seat').toBeTruthy()
    const was = (PEOPLE as any)[pilot].pers
    ;(PEOPLE as any)[pilot].pers = true                        // now ground crew — cannot fly a front seat
    try {
      validate()
      expect(dayPendingItems(MON).some((x: any) => x.kind === 'warn'), 'one "what this day shows" item — his posting').toBe(true)
      expect(listText(MON), 'the list names what moved — the man and his posting').toMatch(/ground crew/i)
      expect(daySigned(MON), 'the four fall').toBe(false)
      const qual = (b: any) => ((b.byDay[MON] && b.byDay[MON].warns) || []).some((w: any) => w.code === 'QUAL' && (w.who || []).includes(pilot))
      expect(qual(officialWarn()), 'the illegal seat is live on the issued face (D185)').toBe(true)
      expect(issuedFace(MON).querySelector(`.puck[data-person="${pilot}"]`)?.className, 'his puck rings red on the face').toMatch(/boxred/)
    } finally { (PEOPLE as any)[pilot].pers = was }
    validate()
    expect(dayDelta(MON), 'put back — nothing pending').toEqual([])
    expect(daySigned(MON), 'and the four stand again').toBe(true)
  })

  it('an unchanged published day reads 0 across repeated validates and a publish of the day beside it', () => {
    publishDay(MON)
    validate(); validate()
    expect(dayDelta(MON)).toEqual([])
    publishDay(1)
    expect(dayDelta(MON), 'publishing Tuesday as it stands moves nothing on Monday').toEqual([])
    expect(dayDelta(1)).toEqual([])
  })
})

describe('the reviews\' cases (Astra and Fable on the plan, 26 Sep 26)', () => {
  it('ONE reader: no schedule surface or validator reads "the inputs on a date" from the live records directly', () => {
    for (const f of ['engine/events.ts', 'engine/avail.ts', 'engine/validate.ts', 'ui/html.ts', 'ui/board.ts', 'ui/board-html.ts']) {
      const src = readFileSync(new URL('../' + f, import.meta.url), 'utf8')
      expect(src, f + ' reads through inputsOn(dt)').not.toMatch(/INPUTS\.(?:filter|find|forEach|some)\([^\n]{0,160}inputCoversDate/)
    }
  })

  it('an accepted request edited four ways at once — person, type, times, remarks — is THREE changes: the times, the words and marks, the person replaced (Astra #4; D4165, D4166)', () => {
    const inp: any = { person: 'bane', date: 'Jul 13', allday: false, s: 540, e: 600, type: 'Meeting', remarks: 'FOUR WAYS', mod: '2026-07-01' }
    INPUTS.push(inp); inpId(inp)
    acceptInput(MON, inp, 'g')
    publishDay(MON)
    expect(commitInputEdit(inp, { ...draftOf(inp), person: 'stiff', type: 'Appointment', sTime: '13:00', eTime: '14:30', remarks: 'FOUR WAYS EDITED' })).toBeTruthy()
    validate()
    expect(dayPendingItems(MON).length).toBe(3)
    expect(counts(MON)).toEqual({ engine: 3, week: 3, board: 3, info: 3, list: 3 })
    const said = listText(MON), cs = (id: string) => (PEOPLE as any)[id].cs
    for (const what of ['Start · 09:00 → 13:00', 'End · 10:00 → 14:30', 'Meeting → Appointment', 'FOUR WAYS EDITED', `${cs('stiff')} replaces ${cs('bane')}`]) expect(said, 'each is said').toContain(what)
  })

  it('Unpublish keeps the issued copies on the withdrawn version: its inputs and its warnings (Astra #5)', () => {
    publishDay(MON)
    const orig: any = (SCHED.orig as any)[MON]
    expect(orig.inp, 'the Original froze its inputs').toBeTruthy()
    expect(orig.w, 'and its warnings').toBeTruthy()
    unpublishDay(MON); validate()
    const kept: any = Object.values((SCHED as any).retired || {}).flat().find((r: any) => r && r.snap && r.snap.d && r.snap.d.dt === (DAYS[MON] as any).dt)
    expect(kept && kept.snap.inp, 'the withdrawn Original keeps its inputs').toBeTruthy()
    expect(kept && kept.snap.w, 'and its warnings').toBeTruthy()
  })

  it('a callsign renamed on a published day is a label: nothing pending, the four stand (Astra #6)', () => {
    publishDay(MON); signBound(MON)
    const pilot = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    const was = (PEOPLE as any)[pilot].cs
    try {
      renameCallsign(pilot, was + 'X')
      validate()
      expect(dayDelta(MON), 'a label moves nothing').toEqual([])
      expect(daySigned(MON)).toBe(true)
    } finally { renameCallsign(pilot, was); validate() }
  })
})

describe('Astra\'s code read (26 Sep 26): the face beyond the warnings freezes too (D179)', () => {
  it('a man\'s CAT changed on the Quals side: the issued face\'s puck keeps the CAT it went out with; the day reads pending; put back → 0', () => {
    publishDay(MON)
    const pilot = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    const was = (PEOPLE as any)[pilot].q, other = was === 'A' ? 'B' : 'A'
    const chip = () => { const p = issuedFace(MON).querySelector(`.puck[data-person="${pilot}"] .role`); return p ? p.textContent : '' }
    const c0 = chip()
    ;(PEOPLE as any)[pilot].q = other
    try {
      validate()
      expect(chip(), 'the issued face draws the CAT it went out with').toBe(c0)
      expect(dayPendingItems(MON).some((x: any) => x.kind === 'warn'), 'Monday reads pending').toBe(true)
      expect(listText(MON)).toMatch(/CAT/)
    } finally { (PEOPLE as any)[pilot].q = was }
    validate()
    expect(dayDelta(MON)).toEqual([])
  })

  it('a man only on the Unavailable list is covered too: his CAT changed reads pending (Astra #2\'s worse variant)', () => {
    /* the demo Monday has no such man (every one of its inputs' men is on its content too), so file one through the
       Inputs page before publishing: Salsa flies Tuesday and is nowhere on Monday */
    const onlyInput = 'salsa'
    expect(JSON.stringify(DAYS[MON]).includes(`"${onlyInput}"`), 'Salsa is nowhere in Monday\'s content').toBe(false)
    expect(commitNewInput(leaveDraft(onlyInput, '2026-07-13', 'ONLY UNAVAILABLE'))).toBe(true)
    validate(); publishDay(MON)
    expect(issuedFace(MON).textContent, 'the issued face draws him under Unavailable').toContain('ONLY UNAVAILABLE')
    const was = (PEOPLE as any)[onlyInput!].q
    ;(PEOPLE as any)[onlyInput!].q = was === 'A' ? 'B' : 'A'
    try { validate(); expect(dayShownPendCount(MON)).toBe(1) } finally { (PEOPLE as any)[onlyInput!].q = was }
    validate()
    expect(dayDelta(MON)).toEqual([])
  })

  it('the brief lead changed on the Logic side: a published blank brief keeps the time it printed — on the face and in the CSV; the day reads pending', () => {
    const f: any = (DAYS[MON] as any).waves[0].formations[0]
    f.br = ''                                                   // a blank B before publishing
    validate(); publishDay(MON)
    const briefOf = () => { const r = schedRows(publishedDays()).find((x: any) => x[0] === (DAYS[MON] as any).dow && x[3] === f.cs); return r ? r[5] : null }
    const b0 = briefOf()
    const was = (VCONF as any).briefLead
    ;(VCONF as any).briefLead = was + 30
    try {
      validate()
      expect(briefOf(), 'the published CSV keeps the brief it went out with').toBe(b0)
      expect(dayPendingItems(MON).some((x: any) => x.kind === 'warn'), 'Monday reads pending').toBe(true)
      /* one change for the day, in the words he approved (D4205, 5; DR5 of D4295): the setting, then the flights it moves, each
         with a take-off and no brief typed */
      expect(dayPendingItems(MON)).toHaveLength(1)
      const moved = (DAYS[MON] as any).waves.filter((w: any) => !w.standalone).flatMap((w: any) => w.formations.filter((x: any) => parseHM(x.br) == null && parseHM(x.to) != null).map((x: any) => `${x.cs} ${x.msn}`))
      expect(moved, 'premise: this one is among them').toContain(`${f.cs} ${f.msn}`)
      expect(listText(MON)).toBe(`Suggested briefs changedBrief before take-off · ${ruleFmt('briefLead', was)} → ${ruleFmt('briefLead', was + 30)}${moved.join(', ')}`)
      /* the missed-brief advisories the new lead would re-word: since D1991 (11 Nov 26 — a published day's crew rest is
         measured to the brief it printed) with D2005 (all the Logic settings it was published under), the published day
         is judged by the lead it kept, so they do not move at all — neither cleared nor "changed"; the one pending line
         is the printed lead itself. (Before D1991 they read ONE line each, "changed" — the Logic walker's find.) */
      expect(listText(MON), 'no warning reads cleared merely because its time moved').not.toMatch(/cleared/)
      expect(listText(MON), 'D1991: judged by the kept lead, the advisory does not change').not.toMatch(/Misses .* brief \d/)
    } finally { (VCONF as any).briefLead = was }
    validate()
    expect(dayDelta(MON)).toEqual([])
  })

  it('a rename beside real warning changes: one change a warning (D4205, 6 to 8), the rename adding none, and the list names only the real ones (Astra #3)', () => {
    /* Monday's first pilot (Stiff) carries frozen warnings that name him (a double booking, a missed brief, a long day,
       double turning). He is renamed; the REAL change beside it only ADDS warnings — the long-day limit lowered on the
       Logic page — so any "cleared" row, or a "new" row that is not a long day, is the rename leaking. (The first
       version of this pin flipped his posting instead, which genuinely clears warnings — a ground-crewman carries no
       brief or turning rules — so its "cleared" rows were real, not the rename.) */
    publishDay(MON)
    /* D2005 (12 Nov 26): a published day is judged by the Logic settings it went out under, so a lowered long-day limit
       no longer reaches it — the version here kept none (as one issued before that build stands in the store, D56), so
       it is judged by today's and the limit still raises the real change this pin needs beside the rename */
    delete (SCHED.orig as any)[MON].rv
    const pilot = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    const cs0 = (PEOPLE as any)[pilot].cs, ld = (VCONF as any).longDay
    expect(((officialWarn().byDay[MON] || {}).warns || []).filter((w: any) => (w.who || []).includes(pilot)).length, 'his frozen warnings name him').toBeGreaterThan(1)
    try {
      const longDays = () => officialRaw().byDay[MON].warns.filter((w: any) => w.code === 'LONGDAY')   // today's judgement of the day
      const before = longDays().map((w: any) => w.who.join())
      ;(VCONF as any).longDay = 6 * 60
      validate()
      const asked = longDays().length
      expect(dayPendingItems(MON).filter((x: any) => x.kind === 'warn').length, 'the limit alone').toBe(asked)
      renameCallsign(pilot, cs0 + 'X')
      validate()
      /* since [WARN-WORDS-STANDALONE] a long day's line states its limit ("Long day: 13h30 (limit 12h), …"), so under the lowered
         limit every long day of the day is one change: those already there "changed", the rest "appeared"; none is the rename */
      expect(dayPendingItems(MON).filter((x: any) => x.kind === 'warn').length, 'one for each long day, the rename beside them').toBe(asked)
      expect(asked - before.length, 'new long days').toBeGreaterThan(0)
      const rows = [...el(pendListHTML(MON)).querySelectorAll('.pl-item')].map(l => [l.querySelector('.pl-where')!.textContent!, [...l.querySelectorAll('.pl-chg')].map(c => c.textContent).join('|')] as const)
      expect(rows).toHaveLength(asked)
      expect(listText(MON), 'no warning reads cleared merely because a callsign changed').not.toMatch(/cleared/)
      expect(rows.filter(([, said]) => !/^Long day: [^|]+ · (appeared|changed)$/.test(said)), 'every line is a long day').toEqual([])
      expect(rows.filter(([, said]) => said.endsWith('appeared')), 'the new ones').toHaveLength(asked - before.length)
      /* the blind Opus read (16 Nov 26, F1): each line is headed by the callsigns it is about, today's names */
      const heads = rows.flatMap(([where]) => where.split(', ')).sort()
      expect(heads, 'headed by its people').toEqual(longDays().flatMap((w: any) => w.who.map((id: string) => (PEOPLE as any)[id].cs)).sort())
      expect(heads, 'the names are today\'s, never the old callsign').not.toContain(cs0)
    } finally { (VCONF as any).longDay = ld; renameCallsign(pilot, cs0); validate() }
  })
})

/* WHAT STAYS LIVE ON A PUBLISHED FACE (owner, 26 Sep 26): D183 the dotted "breaks tomorrow's crew rest" mark; D184 the
   7-day run warning "as well" — and, by the agent's reading, a crew-rest breach on the day itself; D185 "2 & 3 make it
   live" — a lapsed qualification too, a medical downchit frozen still. Live means: drawn on the issued face from today's
   judgement (the official pass), with its ring and flag, the moment it happens; NOT stored with the version and NOT
   compared — so it alone never makes the day pending and never takes its four down. Each through a production door:
   the schedule's write funnel (setSlotVal) on the draft day beside it, a Logic-page rule (VCONF), a Quals-page tick. */
describe('D184 / D185 — a crew-rest breach, the 7-day run and a lapsed qualification stay live on a published face', () => {
  const TUE = 1
  const warnOn = (b: any, di: number, code: string, id: string) => ((b.byDay[di] && b.byDay[di].warns) || []).some((w: any) => w.code === code && (w.who || []).includes(id))
  const puckCls = (di: number, id: string) => issuedFace(di).querySelector(`.puck[data-person="${id}"]`)?.className || ''

  it('a late duty put on the DRAFT day before breaks a published day\'s crew rest: its face shows it at once, 0 pending, the four stand; put back → gone', () => {
    /* Rocky flies Tuesday's first wave (08:40) — clear of Monday, where he is not on the programme */
    publishDay(TUE); signBound(TUE)
    expect(warnOn(officialWarn(), TUE, 'CREW_REST', 'rocky'), 'baseline: no breach').toBe(false)
    const issues = () => num((issuedFace(TUE).textContent || '').match(/(\d+) issues?/)?.[0])
    const n0 = issues()
    const was = String((DAYS[MON] as any).dutywaves[1].rows[0].id)
    expect(setSlotVal('d:0.1.0', 'rocky'), 'Monday\'s evening SDO desk (13:00–21:30) — through the write funnel').toBe(true)
    validate()
    expect(warnOn(officialWarn(), TUE, 'CREW_REST', 'rocky'), 'Tuesday\'s issued face shows the breach at once (D184)').toBe(true)
    expect(officialWarn().sev[TUE]?.rocky, 'with its red ring').toBe('hard')
    expect(officialWarn().chip[TUE]?.rocky, 'and its CR flag').toBe('CR')
    expect(puckCls(TUE, 'rocky'), 'his puck on View-only Sched rings red').toMatch(/boxred/)
    expect(issues(), 'the face\'s warning summary counts it').toBe(n0 + 1)
    expect(dayShownPendCount(TUE), 'nothing pending on Tuesday — the breach is Monday\'s change').toBe(0)
    expect(daySigned(TUE), 'Tuesday\'s four stand').toBe(true)
    expect(setSlotVal('d:0.1.0', was)).toBe(true)
    validate()
    expect(warnOn(officialWarn(), TUE, 'CREW_REST', 'rocky'), 'put back — the breach is gone from the face').toBe(false)
    expect(officialWarn().sev[TUE]?.rocky, 'and his ring with it').toBeFalsy()
  })

  it('the same late duty on a PUBLISHED day before: pending there; Tuesday\'s face shows the breach once Monday\'s AL goes out — never pending on Tuesday', () => {
    publishDay(MON); publishDay(TUE); signBound(TUE)
    expect(setSlotVal('d:0.1.0', 'rocky')).toBe(true)
    validate()
    expect(dayShownPendCount(MON), 'Monday reads its own change').toBe(1)
    expect(warnOn(officialWarn(), TUE, 'CREW_REST', 'rocky'), 'Tuesday is judged against Monday as ISSUED — no breach yet').toBe(false)
    expect(warnOn(WARN, TUE, 'CREW_REST', 'rocky'), 'the working copy shows it').toBe(true)
    signBound(MON); publishALDay(MON); validate()
    expect(warnOn(officialWarn(), TUE, 'CREW_REST', 'rocky'), 'Monday\'s AL1 out — Tuesday\'s face shows the breach').toBe(true)
    expect(dayShownPendCount(TUE), 'and Tuesday still reads nothing pending').toBe(0)
    expect(daySigned(TUE)).toBe(true)
  })

  /* D2005 (12 Nov 26) over this pin's first form (D184's live run warning drawn from TODAY's limit): a published day is
     judged by the Logic settings it went out under, so a lowered limit no longer reaches it — the run stays live for what
     the days around it do, never for a changed setting. A version that kept no settings (issued before that build, D56)
     still reads today's, and there the warning is live exactly as D184 built it. */
  it('the 7-day run: a lowered limit (the Logic page) does not reach a published day — no flag, 0 pending (D2005); a version that kept no settings still shows it at once, 0 pending (D184)', () => {
    publishDay(TUE); signBound(TUE)
    const was = (VCONF as any).maxRun
    ;(VCONF as any).maxRun = 1                                  // Monday and Tuesday in a row is now over the limit
    try {
      validate()
      expect(((officialWarn().byDay[TUE] || {}).warns || []).some((w: any) => w.code === 'DAYS_RUN'), 'judged by the limit it went out under: no 7-day warning (D2005)').toBe(false)
      expect(dayPendingItems(TUE).length, 'nothing pending').toBe(0)
      expect(daySigned(TUE)).toBe(true)
      delete (SCHED.orig as any)[TUE].rv                        // a version issued before D2005 kept none
      validate()
      const run = ((officialWarn().byDay[TUE] || {}).warns || []).filter((w: any) => w.code === 'DAYS_RUN')
      expect(run.length, 'no kept limit: today\'s — the face shows the 7-day warning at once (D184)').toBeGreaterThan(0)
      const id = run[0].who[0]
      expect(officialWarn().chip[TUE]?.[id], 'with the RUN flag').toBe('RUN')
      expect(puckCls(TUE, id), 'and the red ring on View-only Sched').toMatch(/boxred/)
      expect(dayPendingItems(TUE).some((x: any) => x.kind === 'warn'), 'not compared — nothing pending for it').toBe(false)
      expect(daySigned(TUE)).toBe(true)
    } finally { (VCONF as any).maxRun = was }
    validate()
    expect(((officialWarn().byDay[TUE] || {}).warns || []).some((w: any) => w.code === 'DAYS_RUN'), 'put back — gone').toBe(false)
  })

  it('a lapsed AAR currency (the Quals page) shows on a published day at once, with its Q flag; 0 pending', () => {
    const ac: any = (DAYS[TUE] as any).waves[0].formations[0].aircraft[0]
    ac.rmks = 'AAR'                                             // a day-AAR sortie before publishing — Nact is DAAR current
    validate(); publishDay(TUE); signBound(TUE)
    expect(warnOn(officialWarn(), TUE, 'AAR_QUAL', ac.p), 'current at publish').toBe(false)
    const q: any = (PEOPLE as any)[ac.p].quals, was = q.daar
    q.daar = false                                              // his DAAR lapses
    try {
      validate()
      expect(warnOn(officialWarn(), TUE, 'AAR_QUAL', ac.p), 'the face shows it at once (D185)').toBe(true)
      expect(officialWarn().chip[TUE]?.[ac.p], 'with the Q flag').toBe('Q')
      expect(puckCls(TUE, ac.p)).toMatch(/boxred/)
      expect(dayShownPendCount(TUE), 'a currency tick is no part of what the day went out with — 0 pending').toBe(0)
      expect(daySigned(TUE)).toBe(true)
    } finally { q.daar = was }
    validate()
    expect(warnOn(officialWarn(), TUE, 'AAR_QUAL', ac.p), 'ticked again — gone').toBe(false)
  })

  it('a lapsed SC currency shows on a published day at once; a warning that FREEZES still reads pending (the unchanged half)', () => {
    ;(DAYS[TUE] as any).waves.push(makeStandalone('sc'))
    const gi = (DAYS[TUE] as any).waves.length - 1
    const man = 'bane'                                          // SC DAY current
    expect(setSlotVal(`1.${gi}.0.0.p`, man)).toBe(true)
    validate(); publishDay(TUE); signBound(TUE)
    const scq = () => warnOn(officialWarn(), TUE, 'SC_QUAL', man)
    expect(scq(), 'current at publish').toBe(false)
    const q: any = (PEOPLE as any)[man].quals, was = { d: q.scDay, n: q.scNight }
    q.scDay = false; q.scNight = false
    const ld = (VCONF as any).longDay
    try {
      validate()
      expect(scq(), 'the lapsed SC currency is on the face at once (D185)').toBe(true)
      expect(dayShownPendCount(TUE), 'and nothing is pending for it').toBe(0)
      /* a LONG DAY is not one of the live warnings, and since D2005 (12 Nov 26 — over this pin's first form, where the
         rule change read pending, D179) a lowered long-day limit does not reach the published day at all: judged by the
         limit it went out under, its long days are as issued, nothing reads pending and the four stand */
      const faceLong0 = ((officialWarn().byDay[TUE] || {}).warns || []).filter((w: any) => w.code === 'LONGDAY').length
      ;(VCONF as any).longDay = 60
      validate()
      const faceLong = ((officialWarn().byDay[TUE] || {}).warns || []).filter((w: any) => w.code === 'LONGDAY').length
      const nowLong = ((officialRaw().byDay[TUE] || {}).warns || []).filter((w: any) => w.code === 'LONGDAY').length
      expect([nowLong, faceLong], 'the official pass judges by the kept limit: no new long day anywhere').toEqual([faceLong0, faceLong0])
      expect(dayPendingItems(TUE).some((x: any) => x.kind === 'warn'), 'nothing reads pending for it').toBe(false)
      expect(daySigned(TUE), 'and the four stand').toBe(true)
    } finally { q.scDay = was.d; q.scNight = was.n; (VCONF as any).longDay = ld }
  })

  it('every ring a live warning raises is filed live, and a man whose only warnings are live has no frozen ring (break test for the class tags)', () => {
    /* a day carrying every live kind at once: the demo Tuesday's crew-rest breach (Casper), a ground-crew man in a front
       seat (QUAL), a lapsed DAAR (AAR_QUAL) and a lowered run limit (DAYS_RUN) */
    const ac: any = (DAYS[TUE] as any).waves[0].formations[0].aircraft[0]
    ac.rmks = 'AAR'
    const pilot2 = (DAYS[TUE] as any).waves[1].formations[0].aircraft[0].p as string
    const q: any = (PEOPLE as any)[ac.p].quals, daar = q.daar, pers = (PEOPLE as any)[pilot2].pers, run = (VCONF as any).maxRun
    q.daar = false; (PEOPLE as any)[pilot2].pers = true; (VCONF as any).maxRun = 1
    try {
      const b = validate()
      const seen = new Set<string>()
      b.byDay.forEach((g: any, di: number) => {
        const byMan: Record<string, string[]> = {}
        ;((g && g.warns) || []).forEach((w: any) => (w.who || []).forEach((id: string) => { (byMan[id] = byMan[id] || []).push(w.code) }))
        Object.entries(byMan).forEach(([id, codes]) => {
          codes.filter(c => LIVE_ON_FACE.has(c)).forEach(c => {
            seen.add(c)
            if (c === 'CREW_TIGHT') expect(b.lv.chip[di]?.[id], `${c} on ${id} (day ${di}) flags in the live class`).toBeTruthy()
            else if (c !== 'OIL_NO_PERIOD') expect(b.lv.sev[di]?.[id], `${c} on ${id} (day ${di}) rings in the live class`).toBeTruthy()
          })
          if (codes.every(c => LIVE_ON_FACE.has(c))) expect(b.fz.sev[di]?.[id], `${id} (day ${di}) has only live warnings — no frozen ring`).toBeFalsy()
        })
      })
      for (const c of ['CREW_REST', 'DAYS_RUN', 'QUAL', 'AAR_QUAL']) expect(seen.has(c), `the fixture raised ${c}`).toBe(true)
    } finally { q.daar = daar; (PEOPLE as any)[pilot2].pers = pers; (VCONF as any).maxRun = run }
  })
})

/* FABLE'S CODE READ (26 Sep 26), F1–F3: what a member's input change does on the days it did NOT change. */
describe('Fable\'s code read: an input change reads pending only where the day\'s face moves', () => {
  const TUE = 1, THU = 3, FRI = 4
  /* a man on none of Monday–Friday's content and with no input that week — a clean slate for his own records */
  const loner = () => Object.keys(PEOPLE).find((id: string) => !(PEOPLE as any)[id].special && !(PEOPLE as any)[id].pers
    && [0, 1, 2, 3, 4].every(d => !JSON.stringify(DAYS[d]).includes(`"${id}"`)) && !INPUTS.some((r: any) => holds(r, id)))!

  /* WHAT THIS PROVES, AND WHAT IT DOES NOT (§8.3 — a fixture that writes the way the app writes): the DATES alone are no
     detail of the day. Every door that re-dates an input in the app — the Inputs page's calendar, the Leave War's sync,
     the medical cascade — also rewrites the "till <date>" note in its remarks (inputs.ts withRemarksTail), and the face
     prints the remarks; that case is the next test. Here the note is left alone, as a member who typed over it would. */
  /* CHANGED BY D948 (16 Oct 26): every input prints "till <its last day>" from its dates, so a leave stretched with its
     words unchanged MOVES the words Monday and Tuesday print — one change each, as D189 keeps for a stretched leave (the
     reading told to him); its first day alone is still never a change (the start moved below) */
  it('F1: the dates alone — a Mon–Tue leave stretched to Wednesday: Monday and Tuesday read ONE change, its printed date (D948, D189); Wednesday reads it filed', () => {
    const who = loner()
    expect(who, 'a man free all week').toBeTruthy()
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-13', 'STRETCH ME'), end: '2026-07-14' })).toBe(true)
    validate()
    for (const d of [MON, TUE, WED]) publishDay(d)
    signBound(MON); signBound(TUE)
    const inp = INPUTS.find((r: any) => r.remarks === 'STRETCH ME')!
    expect(commitInputEdit(inp, { ...draftOf(inp), end: '2026-07-15' })).toBeTruthy()
    validate()
    for (const d of [MON, TUE]) {
      expect(dayPendingItems(d).length, `day ${d} — one change`).toBe(1)
      expect(listText(d), 'the words it prints').toMatch(/STRETCH ME till 14 Jul.*STRETCH ME till 15 Jul/)
    }
    expect(daySigned(MON) || daySigned(TUE), 'something waiting means sign again (D103)').toBe(false)
    expect(dayPendingItems(WED).length, 'Wednesday reads it').toBe(1)
    expect(listText(WED)).toMatch(/filed/)
    expect(issuedFace(WED).textContent, 'Wednesday\'s face keeps what it went out with').not.toContain('STRETCH ME')
  })

  it('F1, as the app writes it: the calendar rewrites "till 14 Jul" to "till 15 Jul" — the words the published Monday and Tuesday print moved, so each reads ONE change naming the words, never the dates', () => {
    const who = loner()
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-13', withRemarksTail('Bali', '2026-07-13', '2026-07-14', 'till')), end: '2026-07-14' })).toBe(true)
    validate()
    for (const d of [MON, TUE, WED]) publishDay(d)
    const inp = INPUTS.find((r: any) => holds(r, who))!
    expect([inp.remarks, remarksShown(inp)], 'the typed date is read as its date (D948)').toEqual(['Bali', 'Bali till 14 Jul'])
    const d0 = draftOf(inp)
    /* the Inputs page's editor: a pick on its calendar sets the end AND rewrites the note (InputsPage.tsx withTill) */
    expect(commitInputEdit(inp, { ...d0, end: '2026-07-15', remarks: withRemarksTail(d0.remarks, d0.start, '2026-07-15', 'till') })).toBeTruthy()
    validate()
    for (const d of [MON, TUE]) {
      expect(dayPendingItems(d).length, `day ${d} — one change`).toBe(1)
      expect(listText(d), 'the words it prints').toMatch(/Bali till 14 Jul.*Bali till 15 Jul/)
      expect(listText(d), 'never the dates as such').not.toMatch(/Jul 13 –/)
      expect(issuedFace(d).textContent, 'the published face keeps the words it went out with').toContain('Bali till 14 Jul')
    }
    expect(listText(WED)).toMatch(/filed/)
  })

  it('F1: an upchit trims a Mon–Fri downchit to Wednesday — Monday and Wednesday read only the note it adds ("till …"), never the dates; Thursday and Friday lose it', () => {
    const who = loner()
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-13', 'LONG DOWN', 'ATT C'), end: '2026-07-17' })).toBe(true)
    validate()
    for (const d of [MON, WED, THU, FRI]) publishDay(d)
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-16', 'FIT AGAIN', 'Upchit') })).toBe(true)
    validate()
    const down = INPUTS.find((r: any) => holds(r, who) && r.type === 'ATT C')!
    expect(down.endDate, 'the downchit now ends Wednesday').toBe('Jul 15')
    /* the trim writes "till 15 Jul" into the downchit's remarks, and the Unavailable block prints the remarks — so the
       face's words DO move on Monday and Wednesday: one change each, worded as the remark alone (the dates are the
       membership's business, Fable F1). Whether the app's own "till …" note should count is put to him (look card). */
    for (const d of [MON, WED]) {
      expect(dayPendingItems(d).length, `day ${d} — one change`).toBe(1)
      const t = listText(d)
      expect(t, 'the remark it gained').toMatch(/LONG DOWN till 15 Jul/)
      expect(t, 'never the far end').not.toMatch(/Jul 13 –|Jul 17/)
    }
    expect(dayPendingItems(THU).length, 'Thursday lost it').toBe(1)
    expect(listText(THU), 'in the words of the wording review (D4345)').toMatch(/no longer on this day/)
    expect(dayPendingItems(FRI).length, 'Friday lost it').toBe(1)
  })

  it('F2: a medical takeover in the middle of a downchit is ONE change on the tail\'s published day, worded as one edit', () => {
    const who = loner()
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-13', 'LONG DOWNCHIT', 'ATT C'), end: '2026-07-17' })).toBe(true)
    validate(); publishDay(WED)
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-14', 'MO OML', 'OML') })).toBe(true)   // the MO, Tuesday
    validate()
    const downs = INPUTS.filter((r: any) => holds(r, who) && r.type === 'ATT C')
    expect(downs.length, 'the cascade trimmed the head and minted a tail').toBe(2)
    /* CHANGED BY D948: the tail ends where the downchit ended, so Wednesday prints the same words it went out with —
       "LONG DOWNCHIT till 17 Jul" — and NOTHING is pending there (the change it read before was the machine-written
       "till" alone); never "moved off" and "filed" */
    expect(dayPendingItems(WED).length, 'Wednesday prints what it went out with').toBe(0)
    expect(listText(WED), 'one edit — not "moved off" and "filed"').not.toMatch(/moved off|filed/)
  })

  /* [TILL-NEXT-YEAR]: a last day in another year prints its year ("till 5 Jan 2027"). The published-day compare reads the
     printed words (inpDetailKey, D189 / D948 (3)) — the year must never read as a change by itself, and a real move of
     that last day still must */
  it('a leave running into next year: its published Friday reads nothing pending; stretched a day, ONE change naming both dates with their year', () => {
    const who = loner()
    expect(commitNewInput({ ...leaveDraft(who, '2026-07-17', 'LONG HAUL'), end: '2027-01-05' })).toBe(true)
    validate()
    publishDay(FRI); signBound(FRI)
    const inp = INPUTS.find((r: any) => r.remarks === 'LONG HAUL')!
    expect(remarksShown(inp), 'it prints its year').toBe('LONG HAUL till 5 Jan 27')
    expect(dayPendingItems(FRI).length, 'nothing waits on the day it went out on').toBe(0)
    expect(daySigned(FRI), 'its sign-offs hold').toBe(true)
    expect(commitInputEdit(inp, { ...draftOf(inp), end: '2027-01-06' })).toBeTruthy()
    validate()
    expect(dayPendingItems(FRI).length, 'its printed last day moved — one change').toBe(1)
    expect(listText(FRI)).toMatch(/LONG HAUL till 5 Jan 27.*LONG HAUL till 6 Jan 27/)
  })
})

/* THE NEXT AL TAKES A RULE CHANGE IN (the Logic walker's "not walked"). Since D2005 (12 Nov 26 — over this pin's first
   form, where the rule change itself read pending): a changed setting reads nothing pending on a published day, which is
   judged by the settings it went out under; the day's next amendment — any change on it, published — goes out under
   today's, and then the face shows the new warnings and nothing is pending. */
describe('a rule change under a published day goes out with the next AL', () => {
  it('a lowered long-day limit: nothing pending, the face as issued; an edit and AL1 out → the face shows the new long days, 0 pending', () => {
    publishDay(MON)
    const face = () => ((officialWarn().byDay[MON] || {}).warns || []).filter((w: any) => w.code === 'LONGDAY').length
    const f0 = face()
    const was = (VCONF as any).longDay
    ;(VCONF as any).longDay = 6 * 60
    try {
      validate()
      expect(face(), 'the face keeps the long days it went out with').toBe(f0)
      expect(dayShownPendCount(MON), 'a changed setting reads nothing pending (D2005)').toBe(0)
      expect(txtSet(`ff:${MON}.0.0.msn`, 'NEWMSN'), 'an edit on Monday — its first line\'s mission').not.toBe(false); validate()
      expect(dayShownPendCount(MON), 'the edit reads pending').toBe(1)
      signBound(MON); publishALDay(MON); validate()
      expect(face(), 'AL1 takes the new long days in').toBeGreaterThan(f0)
      expect(dayDelta(MON), 'nothing pending').toEqual([])
    } finally { (VCONF as any).longDay = was; validate() }
  })
})

/* THE SECOND READS (26 Sep 26, morning — Astra #3, #4; Fable #1), each through the state the app writes */
describe('the second reads: the roster a face counts, a person slot, a brief a face prints', () => {
  const freeAll = (html: string) => { const m = /Free all day<\/span><span class="v">(\d+)/.exec(html); return m ? +m[1] : -1 }
  const loner = () => Object.keys(PEOPLE).find((id: string) => !(PEOPLE as any)[id].special && !(PEOPLE as any)[id].pers && !(PEOPLE as any)[id].archived
    && !JSON.stringify(DAYS[MON]).includes(`"${id}"`) && !INPUTS.some((r: any) => holds(r, id)))!

  it('a man posted out who is nowhere on the day: the published panel keeps its "free all day", the working copy\'s drops, nothing pending (Astra #3)', () => {
    publishDay(MON)
    const issued = () => withChipWorld(MON, dayCurVer(MON), true, () => dayInfoHTML(MON))
    const f0 = freeAll(issued()), w0 = freeAll(dayInfoHTML(MON))
    expect(f0, 'the published panel counts').toBeGreaterThan(0)
    const who = loner()
    ;(PEOPLE as any)[who].archived = true                       // the Quals page's ✕ posts him out
    try {
      validate()
      expect(freeAll(issued()), 'the published day counts the roster it went out with').toBe(f0)
      expect(freeAll(dayInfoHTML(MON)), 'the working copy counts today\'s').toBe(w0 - 1)
      expect(dayDelta(MON), 'not compared — a roster change is no change to the day').toEqual([])
    } finally { (PEOPLE as any)[who].archived = false; validate() }
  })

  it('free text that spells a man\'s id is not that man: his CAT change reads nothing (Astra #4)', () => {
    const who = loner()
    ;(DAYS[MON] as any).ground[0].rmks = who                    // a remark that happens to read "salsa"
    validate(); publishDay(MON)
    expect(((SCHED.orig as any)[MON].pa || {})[who], 'not captured as a man on the day').toBeUndefined()
    const was = (PEOPLE as any)[who].q
    ;(PEOPLE as any)[who].q = was === 'A' ? 'B' : 'A'
    try { validate(); expect(dayDelta(MON)).toEqual([]) } finally { (PEOPLE as any)[who].q = was; validate() }
  })

  it('a blank B on a STANDBY line only: a brief-lead change reads nothing — the face prints no brief there (Fable #1)', () => {
    ;(DAYS[TUE_] as any).waves.forEach((w: any) => (w.formations || []).forEach((f: any) => { if (!String(f.br || '').trim()) f.br = hm24(flightBrief(f,parseHM(f.to)!)) }))
    ;(DAYS[TUE_] as any).waves.push(makeStandalone('sc'))
    validate(); publishDay(TUE_)
    /* (since D2005 the version keeps every Logic setting beside it — the lead is the one it prints) */
    expect((SCHED.orig as any)[TUE_].rv.briefLead, 'its blank standby B still keeps the lead for the CSV').toBe((VCONF as any).briefLead)
    const was = (VCONF as any).briefLead
    ;(VCONF as any).briefLead = was + 30
    try { validate(); expect(dayDelta(TUE_), 'no flying line prints a suggested brief').toEqual([]) }
    finally { (VCONF as any).briefLead = was; validate() }
  })
})
const TUE_ = 1

/* D187 (owner, 26 Sep 26 — "Q5 it should"): the edit week's and the board's 👁 look at a published version shows its
   warnings, as View-only Sched does — the CURRENT version exactly as View-only Sched draws it, an OLDER one as it went
   out; a parked plan stays flag-free. Its taps resolve against the same list. */
describe('D187 — a look at a published version wears its warnings', () => {
  const issues = (html: string) => { const m = /⚠ (\d+) issues?/.exec(html); return m ? +m[1] : 0 }
  const ringOn = (html: string, id: string) => { const d = el(html); const p = d.querySelector(`.puck[data-person="${id}"]`); return p ? /boxred/.test(p.className) : null }

  it('the CURRENT version: the edit week\'s look shows exactly what View-only Sched shows', () => {
    publishDay(MON)
    const face = issuedFace(MON).innerHTML
    const look = dayPreviewHTML(MON, dayCurVer(MON), true)
    expect(issues(face), 'the published face counts its issues').toBeGreaterThan(0)
    expect(issues(look), 'the look counts the same').toBe(issues(face))
    const stiff = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    expect(ringOn(look, stiff), 'and rings the same man').toBe(ringOn(face, stiff))
    expect(ringOn(look, stiff)).toBe(true)
    expect(look, 'still read only').not.toContain('data-slot=')
  })

  it('an OLDER version shows the warnings IT went out with — not the ones a later AL added', () => {
    publishDay(MON)
    const origVer = dayCurVer(MON), nOrig = (((SCHED.orig as any)[MON].w || {}).byDay || { warns: [] }).warns.length
    const stiff = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    expect(setSlotVal('d:0.1.0', stiff), 'Stiff also on the evening SDO desk — a new clash').toBe(true)
    validate(); signBound(MON); publishALDay(MON); validate()
    const al1 = dayCurVer(MON), nAl1 = ((((SCHED.als.find((a: any) => a.id === al1) || {}) as any).snap || {}).w?.byDay?.warns || []).length
    expect(nAl1, 'AL1 went out with more warnings').toBeGreaterThan(nOrig)
    expect(issues(dayPreviewHTML(MON, origVer, true)), 'the Original\'s look: its own').toBe(nOrig)
    expect(issues(dayPreviewHTML(MON, al1, true)), 'AL1\'s look: today\'s face').toBe(issues(issuedFace(MON).innerHTML))
    /* a tap on a warning in the Original's look resolves against the Original's list */
    DPREV.set(MON, origVer)
    try { expect((displayedByDay(MON)?.warns || []).length).toBe(nOrig) } finally { DPREV.delete(MON) }
  })

  it('a parked plan stays flag-free, as before', () => {
    publishDay(MON)
    draftDup(MON)
    const dv = 'd:' + dayDrafts(MON)[0].id
    const h = dayPreviewHTML(MON, dv, true)
    expect(h).not.toContain('dwbox')
    expect(h).not.toMatch(/boxred/)
  })

  it('the board\'s look: the pucks wear the version\'s rings, and its checks are read only', () => {
    publishDay(MON)
    const ver = dayCurVer(MON)
    const stiff = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    const bare = withDaySnap(MON, ver, () => boardHTML(MON, true))
    expect(ringOn(bare, stiff), 'without the look\'s flags: none (the old preview)').toBe(false)
    let board = '', checks = ''
    withDaySnap(MON, ver, () => withVersionFlags(MON, ver, () => { board = boardHTML(MON, true); checks = boardWarnHTML(MON, true) }))
    expect(ringOn(board, stiff), 'the board\'s look rings him').toBe(true)
    expect(issues(checks), 'its checks list the version\'s').toBe(issues(issuedFace(MON).innerHTML))
    expect(checks, 'no mute on a record').not.toContain('data-woff=')
    expect(board, 'and no write surface').not.toContain('data-slot=')
  })
})

/* THE READS OF D187 (Fable, Astra — 26 Sep 26): a look is a record — complete, read only, its own panel, its own taps */
describe('D187, after its reads — a look is the record: whole, read only, its own panel and taps', () => {
  const TUE = 1
  const issues = (html: string) => { const m = /⚠ (\d+) issues?/.exec(html); return m ? +m[1] : 0 }
  const warnsOf = (b: any, di: number) => ((b && b.byDay && b.byDay[di] && b.byDay[di].warns) || []) as any[]

  it('an older version keeps the live warnings it went out with — a crew-rest breach cleared since still shows on its look', () => {
    /* the demo Tuesday goes out with Outlaw's crew-rest breach (he lands Monday 20:45) — a LIVE warning (D184) */
    publishDay(TUE)
    const orig = dayCurVer(TUE)
    const casper = (warnsOf(officialWarn(), TUE).find((w: any) => w.code === 'CREW_REST') || {}).who?.[0]
    expect(casper, 'the Original went out with a crew-rest breach').toBeTruthy()
    expect(warnsOf((SCHED.orig as any)[TUE].w.face ? { byDay: { [TUE]: (SCHED.orig as any)[TUE].w.face } } : null, TUE).some((w: any) => w.code === 'CREW_REST'), 'kept whole at issue').toBe(true)
    /* Monday (a draft) lands him early — the breach clears live; AL1 goes out on Tuesday for a note */
    const f: any = (DAYS[0] as any).waves[1].formations.find((x: any) => (x.aircraft || []).some((a: any) => a.p === casper || a.w === casper))
    f.to = '14:00'; f.ld = '15:30'; validate()
    ;(DAYS[TUE] as any).notes = [...((DAYS[TUE] as any).notes || []), { t: 'AL1 NOTE' }]
    validate(); signBound(TUE); publishALDay(TUE); validate()
    expect(warnsOf(officialWarn(), TUE).some((w: any) => w.code === 'CREW_REST' && w.who.includes(casper)), 'today: cleared').toBe(false)
    const look = dayPreviewHTML(TUE, orig, true)
    expect(el(look).querySelector(`.puck[data-person="${casper}"]`)?.className, 'the Original\'s look rings him as it did').toMatch(/boxred/)
    DPREV.set(TUE, orig); setPage('editsched')
    try { expect(displayedByDay(TUE)!.warns.some((w: any) => w.code === 'CREW_REST'), 'its list holds the breach').toBe(true) } finally { DPREV.delete(TUE) }
  })

  /* (D469 / D471, 1 Oct 26 — [WARN-HIDE-KEPT]: a look shows the hides the VERSION went out with, struck; a hide made on
     the working copy since is not the version's, so it strikes nothing here) */
  it('the edit week\'s look: every warning of the version, no ✕ / ↺ and no "create the period" — a hide made on the working copy since strikes nothing in it', () => {
    publishDay(MON)
    const ver = dayCurVer(MON)
    const w0 = warnsOf(officialWarn(), MON)[0]
    WARNOFF.add(warnMuteKey(w0)); validate()                   // hidden on the working copy, after it went out
    DWOPEN.add(MON)
    try {
      const look = dayPreviewHTML(MON, ver, true)
      expect(look, 'no ✕ / ↺').not.toContain('data-woff=')
      expect(look, 'no create-the-period').not.toContain('data-mkperiod=')
      expect(look, 'no "N hidden" fold (gone with D469)').not.toContain('data-wmtog=')
      expect(el(look).querySelectorAll('.witem.hid').length, 'the version went out with nothing hidden — nothing struck').toBe(0)
      expect(el(look).querySelectorAll(`.witem[data-wdi="${MON}"][data-wix]`).length, 'the whole record (its own rows; the cross-day row is Tuesday\'s)').toBe(warnsOf(officialWarn(), MON).length)
    } finally { WARNOFF.clear(); validate(); DWOPEN.delete(MON) }
  })

  it('the ⓘ panel beside a look describes the version on screen: its warnings, nothing pending', async () => {
    publishDay(MON)
    const orig = dayCurVer(MON)
    expect(commitNewInput(leaveDraft('bane', '2026-07-13', 'PANEL LOOK'))).toBe(true)   // the working copy moves on
    validate()
    expect(dayShownPendCount(MON)).toBe(1)
    setPage('editsched'); DPREV.set(MON, orig)
    const host = document.createElement('div'); document.body.appendChild(host)
    const root = createRoot(host)
    try {
      setDayPop(MON)
      act(() => { root.render(<DayPop />) })
      const t = host.textContent || ''
      expect(t, 'no pending on the record').not.toMatch(/unpublished edit/)
      expect(t, 'the version\'s warnings').toMatch(new RegExp(`${warnsOf(officialWarn(), MON).filter((w: any) => w.sev === 'hard').length} WARNING`, 'i'))
    } finally { act(() => { root.unmount() }); host.remove(); setDayPop(null); DPREV.delete(MON) }
  })

  it('a look left on Edit Schedule never steers View-only Sched\'s taps', () => {
    publishDay(MON)
    const orig = dayCurVer(MON)
    const stiff = ((DAYS[MON] as any).waves[0].formations[0].aircraft[0].p) as string
    expect(setSlotVal('d:0.1.0', stiff)).toBe(true)
    validate(); signBound(MON); publishALDay(MON); validate()
    DPREV.set(MON, orig)
    try {
      setPage('editsched'); expect(lookWearsFlags(MON), 'the edit page wears the look').toBe(true)
      setPage('viewsched')
      expect(lookWearsFlags(MON)).toBe(false)
      expect(displayedByDay(MON), 'the view page resolves its own face').toBe(officialWarn().byDay[MON])
    } finally { DPREV.delete(MON); setPage('editsched') }
  })

  it('switching the look lets go of that day\'s focused warning (an index into another list)', () => {
    publishDay(MON)
    setWarnFocus({ di: MON, ix: 0, ids: [], sev: 'hard' } as any)
    setDayPreview(MON, dayCurVer(MON))
    expect(WFOCUS, 'the focus let go').toBe(null)
    setWarnFocus({ di: TUE, ix: 0, ids: [], sev: 'hard' } as any)
    setDayPreview(MON, null)
    expect(WFOCUS && WFOCUS.di, 'another day\'s focus stays').toBe(TUE)
    setWarnFocus(null as any)
  })

  it('the look\'s "Breaks Tuesday" row points at Tuesday\'s crew-rest warning in the list its tap reads', () => {
    /* Tuesday goes out with a FROZEN hard warning the day loop raises after crew rest (an IRT with no IR examiner), so its
       published face lists the frozen warnings first and the live breach after them — a different index from the working
       list the tap reads while Tuesday is not being looked at (Fable's read of D187 #4) */
    ;(DAYS[TUE] as any).waves[0].formations[0].msn = 'IRT'
    validate()
    publishDay(0); publishDay(TUE)
    const faceIx = warnsOf(officialWarn(), TUE).findIndex((w: any) => w.code === 'CREW_REST')
    const workIx = warnsOf(WARN, TUE).findIndex((w: any) => w.code === 'CREW_REST')
    expect(faceIx !== workIx, `the two lists order it differently (face ${faceIx}, working ${workIx})`).toBe(true)
    setPage('editsched'); DPREV.set(0, dayCurVer(0)); DWOPEN.add(0)
    try {
      const look = el(dayPreviewHTML(0, dayCurVer(0), true))
      const row = [...look.querySelectorAll(`[data-wdi="${TUE}"][data-wix]`)][0] as HTMLElement | undefined
      expect(row, 'the look draws the cross-day row').toBeTruthy()
      const w = displayedByDay(TUE)!.warns[+row!.dataset.wix!]
      expect(w && w.code, 'its index lands on the crew-rest breach').toBe('CREW_REST')
    } finally { DPREV.delete(0); DWOPEN.delete(0) }
  })
})

/* THE LAST TWO OF FABLE'S READ OF D187, pinned after the walk: the board's look is the whole record, and an exempt desk
   keeps its own rule under a look as View-only Sched draws it */
describe('D187, the board\'s look — the whole record, and an exempt desk keeps its own rule', () => {
  const warnsOf = (b: any, di: number) => ((b && b.byDay && b.byDay[di] && b.byDay[di].warns) || []) as any[]

  /* (rewritten with [WARN-HIDE-KEPT], D469 / D471, 1 Oct 26: the control used to be "the working board folds the muted one
     away under N hidden" — it now keeps the line in place, struck; the look is still the version's own record, and a hide
     made on the working copy since strikes nothing in it) */
  it('WH7 — the board\'s look lists every check of the version, unstruck by a hide made on the working copy since (Fable #9)', () => {
    publishDay(MON)
    const ver = dayCurVer(MON)
    const all = warnsOf(officialWarn(), MON)
    expect(all.length, 'Monday goes out with checks').toBeGreaterThan(1)
    WARNOFF.add(warnMuteKey(all[0])); validate()              // hidden on the working copy, after it went out
    try {
      let checks = ''
      withDaySnap(MON, ver, () => withVersionFlags(MON, ver, () => { checks = boardWarnHTML(MON, true) }))
      expect(checks, 'no "N hidden" fold').not.toContain('data-wmtog=')
      expect(el(checks).querySelectorAll(`.wln[data-wdi="${MON}"][data-wix]`).length, 'every check of the record').toBe(all.length)
      expect(el(checks).querySelectorAll('.wln.hid').length, 'nothing struck in the version\'s own record').toBe(0)
      /* the control: the working board keeps the hidden one IN PLACE, struck, with its ↺ */
      const live = el(boardWarnHTML(MON))
      expect(live.querySelectorAll(`.wln[data-wdi="${MON}"][data-wix]`).length, 'the working board keeps every line').toBe(all.length)
      expect(live.querySelectorAll('.wln.hid').length, 'one struck').toBe(1)
      expect(boardWarnHTML(MON), 'no fold').not.toContain('data-wmtog=')
    } finally { WARNOFF.clear(); validate() }
  })

  it('an AVALON desk in the board\'s look stays clean while its man is double-booked elsewhere that day (Fable #7)', () => {
    const TUE = 1, d: any = DAYS[TUE]
    dutyTplReset()
    const desk: any = blockFromTpl('avalon')
    d.dutywaves = d.dutywaves || []; d.dutywaves.push(desk)
    desk.rows[0].id = 'split'
    const w0 = d.waves[0]
    w0.intimes = [] // this collision fixture uses default reporting for two identical air times
    w0.formations[0].aircraft[0].p = 'split'
    w0.formations[1].to = w0.formations[0].to; w0.formations[1].ld = w0.formations[0].ld
    w0.formations[1].br = w0.formations[0].br // this fixture makes the second leg identical, including its brief
    w0.formations[1].aircraft[0].p = 'split'
    expect(validate().all.some((x: any) => x.di === TUE && x.code === 'DOUBLE_BOOK' && (x.who || []).includes('split')), 'double-booked on the flying line').toBe(true)
    publishDay(TUE)
    expect(!!SCHED.dayOK[TUE],`fixture must actually publish: ${JSON.stringify(reportingIssuesForDay(d))}`).toBe(true)
    const ver = dayCurVer(TUE)
    let panel = '', board = ''
    /* the panel as the board's look draws it — read only, as board.ts passes it under a look (mvRO) */
    withDaySnap(TUE, ver, () => withVersionFlags(TUE, ver, () => { panel = sbDutyPanel(DAYS[TUE], TUE, true, true); board = boardHTML(TUE, true) }))
    const p = el(panel).querySelector('.puck[data-person="split"]')
    expect(p, 'the look\'s desk draws him').toBeTruthy()
    expect(p!.parentElement!.hasAttribute('data-slot'), 'drawn as a look (no write surface)').toBe(false)
    expect(/warn/.test(p!.className), 'the desk copy stays clean: ' + p!.className).toBe(false)
    /* the control: his flying seats in the same look wear the breach */
    expect([...el(board).querySelectorAll('.puck[data-person="split"]')].some((x) => /warn hard/.test(x.className)), 'his seats ring').toBe(true)
    dutyTplReset()
  })
})

/* D605 ON A PUBLISHED DAY (6 Oct 26). "A man away for the whole day is flagged on a seat with no times" changes WHEN a
   leave or downchit warning is raised; D177–D179 still decide WHERE it shows once a day is published: the issued face
   keeps the list it went out with, and whatever happens afterwards waits on the working copy as a pending change. */
describe('D605 on a published day — the warning on a seat with no times freezes like every leave warning', () => {
  const X = 'split'                       // idle across the seed week, no input of his own
  const blankLine = (who: string) => {
    const d: any = DAYS[WED]
    d.waves.push({ label: 'ZB', night: false, intimes: [], traffic: [], formations: [{ cs: '', msn: '', to: '', ld: '', aircraft: [{ p: who, w: '', area: '', rmks: '', opts: {} }] }] })
  }
  const flagged = (b: any, who: string) => ((b.byDay[WED] && b.byDay[WED].warns) || [])
    .filter((w: any) => (w.code === 'LEAVE_FLY' || w.code === 'DNIF_FLY') && (w.who || []).includes(who))

  it('seated on a blank line while already on leave, then published: the day goes out WITH the warning, nothing pending', () => {
    blankLine('taipan'); validate()          // the seed's own whole-day OL, Wed 15 Jul
    expect(flagged(WARN, 'taipan').map((w: any) => w.msg), 'flagged before any time is typed').toEqual(['On leave + planned: this line (no times yet). Reason: Overseas leave — off island'])
    publishDay(WED); signBound(WED)
    expect(flagged(officialWarn(), 'taipan').length, 'the issued face carries it').toBe(1)
    expect(dayShownPendCount(WED), 'nothing waits').toBe(0)
    expect(daySigned(WED), 'the four sign-offs hold').toBe(true)
  })

  it('a leave filed AFTER publishing for a man seated on a blank line: the issued face says nothing, the working copy does, 1 pending', () => {
    blankLine(X); validate()
    expect(flagged(WARN, X)).toEqual([])
    publishDay(WED); signBound(WED)
    expect(commitNewInput({ ...leaveDraft(X, '2026-07-15', 'LEAVE AFTER PUBLISH', 'LL') })).toBe(true)
    validate()
    expect(flagged(WARN, X).length, 'the working copy flags him at once, with no time on his line').toBe(1)
    expect(flagged(officialWarn(), X), 'the issued face keeps what it went out with').toEqual([])
    expect(dayShownPendCount(WED), 'the filing is the one pending change').toBe(1)
    expect(daySigned(WED), 'and the sign-offs fall (D103)').toBe(false)
    /* the amendment takes it out: now the issued face says it */
    signBound(WED); publishALDay(WED); validate()
    expect(flagged(officialWarn(), X).length, 'after the amendment the issued face carries it').toBe(1)
    expect(dayShownPendCount(WED)).toBe(0)
  })

  /* the three below were asked for by the two code reads (Astra, Sol 6.1 — 6 Oct 26): an order with the amendment
     BEFORE the absence; a whole-day request already on the programme, through a published day; an Upchit on the
     published (official) run */
  it('seat, publish, an amendment for something else, THEN the leave: still one pending change, the face as AL1 left it', () => {
    blankLine(X); validate()
    publishDay(WED); signBound(WED)
    ;(DAYS[WED] as any).waves[(DAYS[WED] as any).waves.length - 1].formations[0].cs = 'ZQ'   // a callsign typed on his line
    setSlotVal(`${WED}.${(DAYS[WED] as any).waves.length - 1}.0.0.w`, 'bullet'); validate()
    expect(dayShownPendCount(WED), 'something to amend').toBeGreaterThan(0)
    signBound(WED); publishALDay(WED); validate()
    expect(dayShownPendCount(WED), 'AL1 took it').toBe(0)
    expect(commitNewInput({ ...leaveDraft(X, '2026-07-15', 'AFTER AL1', 'OL') })).toBe(true)
    validate()
    expect(flagged(WARN, X).length, 'the working copy flags him').toBe(1)
    expect(flagged(officialWarn(), X), 'AL1\'s face says nothing of it').toEqual([])
    expect(dayShownPendCount(WED)).toBe(1)
    expect(daySigned(WED), 'the sign-offs fall').toBe(false)
  })

  it('a Training typed 00:00–23:59 and put on the programme, his other seat a blank line: published WITH the warning; taken off afterwards, the face keeps it', () => {
    const inp: any = { person: X, date: 'Jul 15', allday: false, s: 0, e: 1439, type: 'Training', remarks: 'CRM', mod: '' }
    INPUTS.push(inp); inpId(inp)
    expect(acceptInput(WED, inp, 'g'), 'the request lands').toBe(true)
    blankLine(X); validate()
    const said = (b: any) => ((b.byDay[WED] && b.byDay[WED].warns) || []).filter((w: any) => w.code === 'INPUT_FLY' && (w.who || []).includes(X) && /^Conflict: this line \(no times yet\) & Training /.test(w.msg))
    expect(said(WARN).length, 'flagged on the blank line although its row speaks for it elsewhere').toBe(1)
    publishDay(WED); signBound(WED)
    expect(said(officialWarn()).length, 'the day goes out with it').toBe(1)
    expect(dayShownPendCount(WED)).toBe(0)
    /* the request deleted after publishing: the working copy loses the line, the issued face does not */
    expect(removeInput(inp)).toBeTruthy()
    validate()
    expect(said(WARN), 'the working copy').toEqual([])
    expect(said(officialWarn()).length, 'the issued face keeps what it went out with').toBe(1)
    expect(dayShownPendCount(WED), 'and the day reads pending').toBeGreaterThan(0)
  })

  it('an Upchit is no absence on the published run either: a day published with one says nothing of it, on a blank line or a timed one', () => {
    const up: any = { person: X, date: 'Jul 15', allday: true, type: 'Upchit', remarks: 'fit again', mod: '' }
    INPUTS.push(up); inpId(up)
    blankLine(X)
    ;(DAYS[WED] as any).waves[0].formations[0].aircraft[0].p = X          // and a seat with times
    validate()
    const upchit = (b: any) => ((b.byDay[WED] && b.byDay[WED].warns) || []).filter((w: any) => /Upchit/.test(w.msg))
    expect(upchit(WARN), 'the working copy').toEqual([])
    publishDay(WED); signBound(WED)
    expect(!!SCHED.dayOK[WED], 'the fixture publishes').toBe(true)
    expect(upchit(officialWarn()), 'the issued face').toEqual([])
    expect(upchit(officialRaw()), 'and the detector behind it').toEqual([])
  })
})

/* AN INPUT'S OWN TITLE, CHANGED AFTER THE DAY WAS PUBLISHED ([INPUT-OWN-TITLE]; owner D715, D716 — 9 Oct 26; both reads of
   the plan — Astra 2, Sol 2). A title is one of the things a reader sees of an input, so a title-only edit is a pending
   change like a changed remark (D178) and the four sign-offs fall (D103) — whether or not the input has a row on the
   day: an overseas duty has none, a second covered day has none, and a change of capitals alone leaves the row's
   printed name as it was. The first cut compared the row's name only, and each of those three read "0 pending". */
describe('[INPUT-OWN-TITLE] — a title changed after publishing waits for the admin', () => {
  const TUE = 1
  const landedEvent = (over: any = {}) => {
    const inp: any = { person: 'bane', date: 'Jul 13', allday: false, s: 540, e: 600, type: 'Event', remarks: '', mod: '2026-07-01', ...over }
    INPUTS.push(inp); inpId(inp)
    acceptInput(MON, inp, 'g')
    return inp
  }

  it('a landed Event titled after publishing: ONE change everywhere, the four fall, the issued face keeps "EVENT"; the amendment carries the title out', () => {
    const inp = landedEvent()
    publishDay(MON); signBound(MON)
    expect(daySigned(MON)).toBe(true)
    expect(commitInputEdit(inp, { ...draftOf(inp), title: 'Sports day' })).toBeTruthy()
    validate()
    expect(dayPendingItems(MON).length, 'the input change and its re-made row are one act').toBe(1)
    expect(counts(MON)).toEqual({ engine: 1, week: 1, board: 1, info: 1, list: 1 })
    expect(listText(MON), 'said in words').toMatch(/Event.*Sports day/)
    expect(daySigned(MON), 'the four fall (D103)').toBe(false)
    expect(weekEdit(MON).textContent, 'the working copy shows the title').toContain('SPORTS DAY')
    expect(issuedFace(MON).textContent, 'the issued face keeps the issued name').not.toContain('SPORTS DAY')
    signBound(MON); publishALDay(MON); validate()
    expect(counts(MON).engine, 'republished: nothing waits').toBe(0)
    const face = issuedFace(MON)
    expect(face.textContent).toContain('SPORTS DAY')
    expect([...face.querySelectorAll('.nm-kind')].map(x => x.textContent), 'its kind kept in sight on the issued face').toContain('Event')
  })

  /* an Attach's To (D1373) is drawn in the same name: changed after publishing it waits too, and the waiting list pairs the
     two names (the code read's F3; the narrow read's R3 — it read "Attach · 149 Sqn — changed" alone) */
  it('an Attach under Unavailable whose To changes after publishing: one change, the list pairs the two names', () => {
    const inp: any = { person: 'bane', date: 'Jul 13', allday: true, type: 'Attach', to: '145 Sqn', acc: 'u', remarks: '', mod: '2026-07-01' }
    INPUTS.push(inp); inpId(inp)
    publishDay(MON); signBound(MON)
    expect(commitInputEdit(inp, { ...draftOf(inp), to: '149 Sqn' })).toBeTruthy()
    validate()
    expect(counts(MON).engine).toBe(1)
    expect(daySigned(MON)).toBe(false)
    expect(listText(MON)).toMatch(/145 Sqn.*149 Sqn/)
  })

  it('…and typed back to what was published, nothing waits and the sign-offs stand again (D98)', () => {
    const inp = landedEvent({ title: 'Sports day' })
    publishDay(MON); signBound(MON)
    expect(commitInputEdit(inp, { ...draftOf(inp), title: 'Open house' })).toBeTruthy()
    validate()
    expect(counts(MON).engine).toBe(1)
    expect(daySigned(MON)).toBe(false)
    expect(commitInputEdit(inp, { ...draftOf(inp), title: 'Sports day' })).toBeTruthy()
    validate()
    expect(counts(MON).engine).toBe(0)
    expect(daySigned(MON)).toBe(true)
  })

  it('a change of capitals alone is still a change — the row’s printed name did not move, the input’s title did', () => {
    const inp = landedEvent({ title: 'Sports day' })
    publishDay(MON); signBound(MON)
    expect(commitInputEdit(inp, { ...draftOf(inp), title: 'SPORTS DAY' })).toBeTruthy()
    validate()
    expect(inp.title).toBe('SPORTS DAY')
    expect(counts(MON)).toEqual({ engine: 1, week: 1, board: 1, info: 1, list: 1 })
    expect(daySigned(MON)).toBe(false)
  })

  it('an overseas duty has no row on the programme: its title changed after publishing is one pending change on EVERY published day it covers', () => {
    const od: any = { person: 'bane', date: 'Jul 13', endDate: 'Jul 14', allday: true, type: 'OD', remarks: '', mod: '2026-07-01' }
    INPUTS.push(od); inpId(od)
    validate()
    publishDay(MON); signBound(MON); publishDay(TUE); signBound(TUE)
    expect(commitInputEdit(od, { ...draftOf(od), title: 'Exercise in Darwin' })).toBeTruthy()
    validate()
    for (const di of [MON, TUE]) {
      expect(counts(di), 'day ' + di).toEqual({ engine: 1, week: 1, board: 1, info: 1, list: 1 })
      expect(daySigned(di), 'day ' + di).toBe(false)
      expect(listText(di)).toMatch(/OD.*Exercise in Darwin/)
    }
  })

  it('an untitled input saved again with nothing changed is no change at all', () => {
    const inp = landedEvent()
    publishDay(MON); signBound(MON)
    expect(commitInputEdit(inp, { ...draftOf(inp) })).toBeTruthy()
    validate()
    expect(counts(MON).engine).toBe(0)
    expect(daySigned(MON)).toBe(true)
    expect('title' in inp).toBe(false)
  })
})

describe('[INPUT-OWN-TITLE] — the kind and the title changed together after publishing (Astra’s read of the code, 1)', () => {
  it('"To go out" says both: Event → Duty, and Sports day → Guard shift', () => {
    const inp: any = { person: 'bane', date: 'Jul 13', allday: false, s: 540, e: 600, type: 'Event', title: 'Sports day', remarks: '', mod: '2026-07-01' }
    INPUTS.push(inp); inpId(inp)
    acceptInput(MON, inp, 'g')
    publishDay(MON)
    expect(commitInputEdit(inp, { ...draftOf(inp), type: 'Duty', title: 'Guard shift' })).toBeTruthy()
    validate()
    expect(dayPendingItems(MON).length, 'one act').toBe(1)
    const said = listText(MON)
    expect(said).toMatch(/Event/); expect(said).toMatch(/Duty/)
    expect(said).toMatch(/Sports day/); expect(said).toMatch(/Guard shift/)
  })
})
