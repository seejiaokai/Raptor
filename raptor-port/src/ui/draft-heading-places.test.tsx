// @vitest-environment jsdom
/* [DRAFT-COUNT-HANDOVER] — THE DAY HEADING IN FIXED PLACES: what is drawn where (his round 3 answers, 11 Dec 26, chat 361).
   Layout itself (heights, which line a part sits on) is a browser's to measure (e2e/day-head-places.spec.ts); here each
   part is held to the builder that draws it, on Edit Schedule (dayHTML), View-only Sched (viewDayHTML) and the Scheduler
   Board (boardSignHTML):
   · D3495 — the working-copy tag reads "To sign" / "To publish" (never "Not yet signed" / "Not yet published");
   · D3497 — it sits on the line of amendments straight after the waiting amendment, the same spot on all three pages,
     never in the day's top row, never on the issued face;
   · D3139 — that line carries no words "Changed in": it reads ORIG, AL1, AL2 … then any "ALn waiting";
   · D3498 — on View-only Sched's PC "1 pending" follows the tag on that line (the drawing r2/D-viewadmin-Fri-working-L2);
     Edit Schedule's heading is built in the order a PC shows it, so Tab follows the eye;
   · D3496 — on the Board the day section runs: the controls (selector, ⓘ, tag, Unpublish, Publish) on top, then Signed,
     the line of amendments, the sign-off boxes last. */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setDayApproved } from '../engine/publish'
import { validate } from '../engine/validate'
import { initStore, writeText } from '../state/store'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, setUnpubArm, setRestArm } from '../state/view'
import { dayHTML, viewDayHTML } from './html'
import { boardSignHTML } from './board'

const MON = 0
let pristine: any[], inputs0: string
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = (di: number) => { setPage('editsched'); return el(dayHTML(di, true, true)) }
const boardStrip = (di: number) => { setPage('editsched'); return el(boardSignHTML(di)) }
const weekView = (di: number) => { setPage('viewsched'); try { return el(viewDayHTML(di)) } finally { setPage('editsched') } }
const change = (di: number) => writeText(`dn:${di}.0`, 'A CHANGE AFTER PUBLISHING')
/* a comes before b in the document */
const before = (a: Element | null, b: Element | null) => !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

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

describe('D3495 + D3497 — the tag reads "To sign" / "To publish", on the line of amendments after the waiting amendment', () => {
  it('Edit Schedule: "To sign" right after "AL1 waiting", none in the heading (D3495, D3497)', () => {
    publishDay(MON); change(MON)
    const d = weekEdit(MON)
    expect(d.querySelector('.day-head .nysmark'), 'no tag in the heading any more (D3497)').toBeNull()
    const tag = d.querySelector('.alkey .nysmark')
    expect(tag?.textContent, 'D3495: the new words').toBe('To sign')
    expect(tag?.previousElementSibling?.matches('.alk.w'), 'D3497: straight after the waiting amendment').toBe(true)
    expect(d.textContent).not.toMatch(/Not yet (signed|published)/)
  })
  it('"To publish" once all four have signed the waiting change again (D3495)', () => {
    publishDay(MON); change(MON); sign(MON)
    expect(weekEdit(MON).querySelector('.alkey .nysmark')?.textContent).toBe('To publish')
  })
  it('the Scheduler Board: the same words in the same spot, none in its controls (D3497)', () => {
    publishDay(MON); change(MON)
    const b = boardStrip(MON)
    expect(b.querySelector('.sb-pub .nysmark'), 'no tag beside the Board\'s buttons').toBeNull()
    expect(b.querySelector('.alkey .nysmark')?.textContent).toBe('To sign')
    expect(b.querySelector('.alkey .nysmark')?.previousElementSibling?.matches('.alk.w')).toBe(true)
  })
  it('View-only Sched: on the working draft in the same spot; never on the issued face (D3497, D3495)', () => {
    publishDay(MON); change(MON)
    expect(weekView(MON).querySelector('.nysmark'), 'the issued face carries no tag').toBeNull()
    VWORK.add(MON)
    const v = weekView(MON)
    expect(v.querySelector('.day-head .nysmark')).toBeNull()
    expect(v.querySelector('.alkey .nysmark')?.textContent).toBe('To sign')
  })
})

describe('D3139 — the line of amendments carries no words "Changed in", and starts at ORIG', () => {
  it('reads ORIG, then "AL1 waiting", then the tag', () => {
    publishDay(MON); change(MON)
    const k = weekEdit(MON).querySelector('.alkey')!
    expect(k, 'the line is drawn').toBeTruthy()
    expect(k.textContent).not.toMatch(/changed in/i)
    expect(k.querySelector('.alk-h'), 'no heading word').toBeNull()
    const parts = [...k.children].map(e => e.textContent!.trim())
    expect(parts).toEqual(['ORIG', 'AL1 waiting', 'To sign'])
  })
})

describe('D3498 — View-only Sched\'s PC: "1 pending" follows the tag on the line of amendments', () => {
  it('the working draft draws the count on that line after the tag (the phone keeps it in the heading, by the stylesheet)', () => {
    publishDay(MON); change(MON); VWORK.add(MON)
    const v = weekView(MON)
    const onLine = v.querySelector('.alkey .dpend')
    expect(onLine?.textContent).toMatch(/^1\s*pending/)
    expect(onLine?.previousElementSibling?.matches('.nysmark'), 'straight after the tag').toBe(true)
  })
})

describe('D3498 — Edit Schedule\'s heading is built in the order a PC shows it, so Tab follows the eye', () => {
  it('the day, its date, the tag, the count, the selector, ⓘ; then Templates, Unpublish, what waits, Publish', () => {
    publishDay(MON); change(MON)
    const h = weekEdit(MON).querySelector('.day-head')!
    const order = [...h.querySelectorAll('[data-crewday],[data-sbday],.verchip,.badge,.planselbtn,.dinfobtn,[data-daytplopen],[data-unpub],.dpend,[data-alpub]')]
      .map(e => e.matches('[data-crewday]') ? 'day' : e.matches('[data-sbday]') ? 'date' : e.matches('.verchip') ? 'tag'
        : e.matches('.badge') ? 'count' : e.matches('.planselbtn') ? 'selector' : e.matches('.dinfobtn') ? 'i'
        : e.matches('[data-daytplopen]') ? 'Templates' : e.matches('[data-unpub]') ? 'Unpublish' : e.matches('.dpend') ? 'pending' : 'Publish')
    expect(order).toEqual(['day', 'date', 'tag', 'count', 'selector', 'i', 'Templates', 'Unpublish', 'pending', 'Publish'])
  })
})

describe('D3496 — the Scheduler Board\'s day section in the week\'s order', () => {
  it('the controls on top, then Signed, the line of amendments, the sign-off boxes last', () => {
    publishDay(MON); change(MON)
    const b = boardStrip(MON)
    const ctl = b.querySelector('.sb-pub'), sg = b.querySelector('.signedln'), key = b.querySelector('.alkey'), box = b.querySelector('label.sgn')
    expect(before(ctl, sg), 'controls before Signed').toBe(true)
    expect(before(sg, key), 'Signed before the line of amendments').toBe(true)
    expect(before(key, box), 'the sign-off boxes last').toBe(true)
  })
  it('inside the controls: the tag, the selector, ⓘ, Unpublish, then what waits and Publish (a PC\'s order)', () => {
    publishDay(MON); change(MON)
    const p = boardStrip(MON).querySelector('.sb-pub')!
    const order = [...p.querySelectorAll('.verchip,.planselbtn,.dinfobtn,[data-unpub],.dpend,[data-alpub]')]
      .map(e => e.matches('.verchip') ? 'tag' : e.matches('.planselbtn') ? 'selector' : e.matches('.dinfobtn') ? 'i'
        : e.matches('[data-unpub]') ? 'Unpublish' : e.matches('.dpend') ? 'pending' : 'Publish')
    expect(order).toEqual(['tag', 'selector', 'i', 'Unpublish', 'pending', 'Publish'])
  })
})
