// @vitest-environment jsdom
/* The Quals page — tfin's B24 (Scheduler appointment) and V (AAR invariant)
   page assertions, driven through the React table. */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify, setPage } from '../state/store'
import { setMe } from '../state/auth'
import { resyncPeopleBaseline } from '../state/people-settings-commit'
import { DAYS } from '../engine/data'
import { validate, WARN } from '../engine/validate'
import { PEOPLE, isScheduler, isInstr, isInstrPilot, deriveQuals, ID_BY_CS, QCHIP, QCOLOR, QORDER, LEVELNAME } from '../engine/people'
import { sansGate } from '../engine/avail'
import { restoreArchivedPerson } from '../leavewar/sync'
import { HOOKS } from '../engine/hooks'
import { qualCols as engineQualCols, setQualCols as setEngineQualCols } from '../engine/qualcols'
/* the landing flash's own beat, named once in lift.ts and read here rather
   than re-typed — the drag tests at the foot of this file advance past it */
import { LIFT_LAND_MS } from './lift'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
const $ = (sel: string) => host.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...host.querySelectorAll(sel)] as HTMLElement[]
/* each press says when it was made, `after` ms past the last: a second unless a test says sooner, because a heading's ✕
   does nothing within half a second of the last one (QualsPage.tsx SECOND_PRESS_MS) */
let clock = 1e6
const click = async (el: Element | null, after = 1000) => {
  expect(el, 'click target exists').toBeTruthy()
  const e = new MouseEvent('click', { bubbles: true })
  clock += after
  Object.defineProperty(e, 'timeStamp', { value: clock })
  await act(async () => { (el as HTMLElement).dispatchEvent(e) })
}
/* heading labels: the sorted column carries an arrow and, in EDIT QUALS, a
   grip and a ✕ — the label element is the name on its own */
const heads = () => $$('#qtbl thead th').map(x => {
  const lbl = x.querySelector('.qlbl')
  return ((lbl || x).textContent || '').replace(/[▲▼]/g, '')
})
/* the callsign column, top to bottom — what a sort is judged by */
const col = (sel: string) => $$(`#qtbl tbody tr:not(.grp) ${sel}`).map(x => (x.textContent || '').trim())
const callsigns = () => col('td.qname')

beforeAll(async () => {
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click($$('.nav a[data-page]').find(a => a.dataset.page === 'quals')!)
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})

describe('the Quals page (tfin)', () => {
  /* [KEYBOARD-SCROLL] walker A's A12 (19 Oct 26): React sets a dangerouslySetInnerHTML again whenever its object is new,
     so every repaint of the page (the pinned heading as the page scrolls among them) threw the rows away — and the cell
     being typed in with them. A repaint that changes nothing in the table keeps the very same rows. */
  it('a repaint that changes nothing in the table keeps its rows (and a cell being typed in) where they are', async () => {
    const row = $('#qtbl tbody tr:not(.grp)')
    expect(row).toBeTruthy()
    await act(async () => { root.render(<App />) })
    expect($('#qtbl tbody tr:not(.grp)'), 'the same row element').toBe(row)
    expect(row.isConnected).toBe(true)
  })

  it('quals rows', () => {
    expect($$('#qtbl tbody tr').length).toBeGreaterThan(10)
  })

  it('the Quals table has a Scheduler column, with the appointments', () => {
    const hs = $$('#qtbl thead th').map(x => x.textContent)
    expect(hs).toContain('Scheduler')
    expect($('#qtbl thead th.apt')).toBeTruthy()
  })

  it('appointed people are ticked, and a tick matches isScheduler', () => {
    expect($$('#qtbl td.qcell.apt-on').length).toBeGreaterThan(0)
    expect($$('#qtbl td[data-q$="|sched"]')
      .every(td => td.classList.contains('apt-on') === isScheduler(td.dataset.q!.split('|')[0]))).toBe(true)
  })

  it('every row carries the cell', () => {
    expect($$('#qtbl td[data-q$="|sched"]').length).toBe($$('#qtbl tbody tr:not(.grp)').length)
  })

  it('ticking the cell appoints them, unticking withdraws it', async () => {
    const td = $$('#qtbl td[data-q$="|sched"]').find(x => !x.classList.contains('apt-on'))!
    const id = td.dataset.q!.split('|')[0]
    await click($('#qEdit'))
    await click($(`#qtbl td[data-q="${id}|sched"]`))
    expect(isScheduler(id)).toBe(true)
    await click($(`#qtbl td[data-q="${id}|sched"]`))
    expect(isScheduler(id)).toBe(false)
  })

  /* the SANS tick grants REAL status: p.san, the flag every availability
     surface reads — not just the derived p.quals.san copy (bug-test fix). Prove
     it functionally: sansGate returns 'na' for a non-SANS person and 'none'
     (SANS, nothing filed) once the tick takes. Edit mode is already on from the
     Scheduler test above, the same way the AAR/SC tests below rely on it. */
  it('ticking SANS grants real SANS status (p.san), and unticking removes it', async () => {
    const id = Object.keys(PEOPLE).find(i => !PEOPLE[i].san && !PEOPLE[i].archived && !PEOPLE[i].special && PEOPLE[i].seat)!
    expect(id).toBeTruthy()
    expect(sansGate(id, 'Jul 13', 'fly', 480, 600).status).toBe('na')     // not SANS yet
    await click($(`#qtbl td[data-q="${id}|san"]`))
    expect(PEOPLE[id].san).toBe(true)
    expect(sansGate(id, 'Jul 13', 'fly', 480, 600).status).toBe('none')   // now judged as SANS
    await click($(`#qtbl td[data-q="${id}|san"]`))
    expect(PEOPLE[id].san).toBe(false)
    expect(sansGate(id, 'Jul 13', 'fly', 480, 600).status).toBe('na')     // removed again
  })

  /* SXO is the SAME one-way-copy trap as SANS: deriveQuals copies p.sxo ->
     quals.sxo, so the tick has to write the RAW p.sxo, not only the derived
     copy — Leave War's roster projection reads p.sxo, and before the fix an SXO
     marked here never showed there (owner, 18 Aug 26). */
  it('ticking SXO sets the raw p.sxo the Leave War projection reads', async () => {
    const id = Object.keys(PEOPLE).find(i => !PEOPLE[i].sxo && !PEOPLE[i].archived && !PEOPLE[i].special && PEOPLE[i].seat && !PEOPLE[i].pers)!
    expect(id).toBeTruthy()
    await click($(`#qtbl td[data-q="${id}|sxo"]`))
    expect(PEOPLE[id].sxo).toBe(true)
    expect(PEOPLE[id].quals.sxo).toBe(true)
    await click($(`#qtbl td[data-q="${id}|sxo"]`))
    expect(PEOPLE[id].sxo).toBe(false)
  })

  it('NAAR cannot be ticked before DAAR, and removing DAAR removes NAAR', async () => {
    const id = Object.keys(PEOPLE).find(i => PEOPLE[i].seat === 'FCP' && !PEOPLE[i].archived && !PEOPLE[i].quals.daar && !PEOPLE[i].special)!
    expect(id).toBeTruthy()
    await click($(`#qtbl td[data-q="${id}|naar"]`))
    expect(PEOPLE[id].quals.naar).toBeFalsy()          // refused — DAAR first
    await click($(`#qtbl td[data-q="${id}|daar"]`))
    await click($(`#qtbl td[data-q="${id}|naar"]`))
    expect(PEOPLE[id].quals.naar).toBe(true)
    await click($(`#qtbl td[data-q="${id}|daar"]`))    // withdraw DAAR
    expect(PEOPLE[id].quals.daar).toBe(false)
    expect(PEOPLE[id].quals.naar).toBe(false)          // NAAR went with it
  })

  /* the fixture above is an FCP with no DAAR, which on the seed roster means
     an OCU pilot — NOT an instructor, so his AAR cells are two-state and this
     test stays about the plain ladder. The coupling is invisible; if that
     `find` ever lands on an IP, the third state below is what it would meet. */
  it('SC NIGHT needs SC DAY, exactly as NAAR needs DAAR', async () => {
    const id = Object.keys(PEOPLE).find(i => PEOPLE[i].seat === 'FCP' && !PEOPLE[i].archived && !PEOPLE[i].quals.scDay && !PEOPLE[i].special)!
    expect(id).toBeTruthy()
    await click($(`#qtbl td[data-q="${id}|scNight"]`))
    expect(PEOPLE[id].quals.scNight).toBeFalsy()
    await click($(`#qtbl td[data-q="${id}|scDay"]`))
    await click($(`#qtbl td[data-q="${id}|scNight"]`))
    expect(PEOPLE[id].quals.scNight).toBe(true)
    await click($(`#qtbl td[data-q="${id}|scDay"]`))
    expect(PEOPLE[id].quals.scNight).toBe(false)
    await click($('#qSave'))
  })

  /* ---- the AAR instructor mark (owner, 10 Aug 26) ------------------------
     "A second click on a tick will show I instead of a tick. Next click will
     go back to blank. And it just goes in this logic loop." Only instructor
     PILOTS, only on the two AAR columns. */
  const anIP = () => Object.keys(PEOPLE).find(i => PEOPLE[i].seat === 'FCP' && isInstrPilot(PEOPLE[i].q) && !PEOPLE[i].archived && !PEOPLE[i].special)!
  const cellOf = (id: string, k: string) => $(`#qtbl td[data-q="${id}|${k}"]`)
  const glyph = (id: string, k: string) => (cellOf(id, k).textContent || '').trim()

  it('an instructor pilot\'s DAAR cell loops blank → tick → I → blank', async () => {
    const id = anIP()
    await click($('#qEdit'))
    PEOPLE[id].quals.daar = false; PEOPLE[id].quals.naar = false
    await act(async () => { notify() })
    expect(glyph(id, 'daar'), 'starts blank').toBe('')
    await click(cellOf(id, 'daar'))
    expect(PEOPLE[id].quals.daar).toBe(true)
    expect(glyph(id, 'daar')).toBe('✓')
    await click(cellOf(id, 'daar'))
    expect(PEOPLE[id].quals.daar, 'the second click promotes').toBe('I')
    expect(glyph(id, 'daar'), 'and it reads as a letter, not a tick').toBe('I')
    expect(cellOf(id, 'daar').querySelector('.qchk.qi'), 'carrying its own class').toBeTruthy()
    await click(cellOf(id, 'daar'))
    expect(PEOPLE[id].quals.daar, 'and the third closes the loop').toBe(false)
    expect(glyph(id, 'daar')).toBe('')
  })

  it('a pilot who is not an instructor still only toggles', async () => {
    const id = Object.keys(PEOPLE).find(i => PEOPLE[i].seat === 'FCP' && !isInstr(PEOPLE[i].q) && !PEOPLE[i].archived && !PEOPLE[i].special)!
    PEOPLE[id].quals.daar = false
    await act(async () => { notify() })
    await click(cellOf(id, 'daar'))
    expect(PEOPLE[id].quals.daar).toBe(true)
    await click(cellOf(id, 'daar'))
    expect(PEOPLE[id].quals.daar, 'no third state for him').toBe(false)
  })

  it('NAAR reaches I only once DAAR carries it — and never dead-ends before then', async () => {
    /* the regression that matters: refusing the promotion outright would
       strand the cell on a tick with blank unreachable, so while DAAR is a
       plain tick the NAAR cell must simply behave as two-state. */
    const id = anIP()
    PEOPLE[id].quals.daar = true; PEOPLE[id].quals.naar = true
    await act(async () => { notify() })
    await click(cellOf(id, 'naar'))
    expect(PEOPLE[id].quals.naar, 'it unticks rather than sticking').toBe(false)
    PEOPLE[id].quals.daar = 'I'; PEOPLE[id].quals.naar = true
    await act(async () => { notify() })
    await click(cellOf(id, 'naar'))
    expect(PEOPLE[id].quals.naar, 'with the day mark held, it promotes').toBe('I')
  })

  it('withdrawing the DAAR mark demotes NAAR rather than removing it', async () => {
    const id = anIP()
    PEOPLE[id].quals.daar = 'I'; PEOPLE[id].quals.naar = 'I'
    await act(async () => { notify() })
    await click(cellOf(id, 'daar'))          // I -> blank
    expect(PEOPLE[id].quals.daar).toBe(false)
    expect(PEOPLE[id].quals.naar, 'DAAR gone entirely takes NAAR with it').toBe(false)
    PEOPLE[id].quals.daar = 'I'; PEOPLE[id].quals.naar = 'I'
    await act(async () => { notify() })
    /* now the softer case: DAAR demoted from I to a tick by way of the loop */
    PEOPLE[id].quals.daar = true
    deriveQuals(PEOPLE[id])
    expect(PEOPLE[id].quals.naar, 'he keeps night currency, loses only the teaching').toBe(true)
  })

  it('signing someone off RE-CHECKS the week — the warning goes at once', async () => {
    /* owner, 10 Aug 26: "when I change the back seat to qualified to instruct,
       the warning is still there... I needed to type in the remarks some random
       thing, exit, then delete that random text." A qual is an INPUT to the
       rules, but ticking one only repainted — nothing recomputed WARN, so the
       board kept showing a warning the roster no longer justified until some
       unrelated schedule edit happened to run the validator. */
    const back = anIP()
    const front = Object.keys(PEOPLE).find(i => PEOPLE[i].seat === 'FCP' && !isInstr(PEOPLE[i].q) && !PEOPLE[i].archived && !PEOPLE[i].special)!
    const ac = DAYS[0].waves.find((w: any) => (w.formations || []).length)!.formations[0].aircraft[0]
    ac.p = front; ac.w = back; ac.rmks = '1A: AAR'
    PEOPLE[front].quals.daar = false
    PEOPLE[back].quals.daar = true            // current, not cleared to teach
    validate()
    const fired = () => WARN.all.filter((x: any) => x.code === 'AAR_INSTR').length
    expect(fired(), 'the warning is up to begin with').toBe(1)

    /* one click promotes the tick to I — and nothing else is touched */
    await act(async () => { notify() })
    await click($(`#qtbl td[data-q="${back}|daar"]`))
    expect(PEOPLE[back].quals.daar, 'sanity: he is now cleared to instruct').toBe('I')
    expect(fired(), 'and the warning is gone without editing the schedule').toBe(0)
  })

  it('a CAT change re-checks it too', async () => {
    /* CAT moves more rules than a tick does — the seat rules, the crew
       combination matrix, OCU-without-IP — so it is the worse one to leave
       stale. Demoting the front-seater to OCU makes an OCU pilot + CAT A-D
       WSO pair, which the matrix calls an unauthorised combination. */
    const front = Object.keys(PEOPLE).find(i => PEOPLE[i].seat === 'FCP' && PEOPLE[i].q === 'C' && !PEOPLE[i].archived && !PEOPLE[i].special)!
    const back = Object.keys(PEOPLE).find(i => PEOPLE[i].seat === 'RCP' && !isInstr(PEOPLE[i].q) && !PEOPLE[i].archived && !PEOPLE[i].special)!
    const ac = DAYS[0].waves.find((w: any) => (w.formations || []).length)!.formations[0].aircraft[0]
    ac.p = front; ac.w = back; ac.rmks = ''
    validate()
    const illegal = () => WARN.all.filter((x: any) => x.code === 'ILLEGAL_CREW' && (x.who || []).includes(front)).length
    expect(illegal(), 'a C pilot with this WSO is a legal pair').toBe(0)

    await act(async () => { notify() })
    const sel = $(`#qtbl select[data-lvl="${front}"]`) as HTMLSelectElement
    expect(sel, 'the CAT dropdown is on screen').toBeTruthy()
    await act(async () => { sel.value = 'OCU'; sel.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(PEOPLE[front].q, 'sanity: the CAT really changed').toBe('OCU')
    expect(illegal(), 'and the week was re-checked on the spot').toBeGreaterThan(0)
    PEOPLE[front].q = 'C'; deriveQuals(PEOPLE[front]); validate()
  })

  it('a CAT change out of the instructor ranks strips the mark', async () => {
    /* the invisible-privilege guard: the page only offers the third state to
       instructor pilots, so an I left behind by a demotion would render as a
       plain tick while still clearing a red warning in the engine. */
    const id = anIP()
    const was = PEOPLE[id].q
    PEOPLE[id].quals.daar = 'I'; PEOPLE[id].quals.naar = 'I'
    PEOPLE[id].q = 'C'
    deriveQuals(PEOPLE[id])
    expect(PEOPLE[id].quals.daar, 'demoted to a plain tick, not removed').toBe(true)
    expect(PEOPLE[id].quals.naar).toBe(true)
    PEOPLE[id].q = was
    deriveQuals(PEOPLE[id])
    await click($('#qSave'))
  })

  it('a WSO\'s AAR cells are struck out, not un-ticked', async () => {
    await click($('#qViewW'))
    expect($$('#qtbl td.qcell.na').length).toBeGreaterThan(0)
    await click($('#qViewP'))
  })

  /* owner, 5 Aug 26: a member edits the table's CONTENTS — they tick what
     they have been signed off for — while the roster and the LoX's shape
     stay with the admin */
  it('a member may enable editing and tick, but not add people or reshape the LoX', async () => {
    /* D149 (24 Sep 26, built by [ACCOUNTS]): a member edits HIS OWN row only — every
       column of it — never another's. The member here is signed in as Ranger (bane). */
    /* earlier tests reset the roster directly, behind the command layer; re-baseline it
       before a MEMBER commits — since [ACCOUNTS] a member's command that changed anyone
       else's row (here: that reset) is rolled back */
    resyncPeopleBaseline()
    await act(async () => { setSession({ user: 'acus', role: 'main', pid: 'bane', name: 'us' }); setMe('bane'); notify() })
    expect($$('#qtbl tbody tr').length).toBeGreaterThan(10)
    expect($('#qEdit'), 'Enable editing is theirs now').toBeTruthy()
    await click($('#qEdit'))
    expect($('#qEditQuals'), 'but EDIT QUALS is not').toBeFalsy()
    expect($('#qAddPerson'), 'and neither is Add person').toBeFalsy()
    /* the mode really works for them, on their own row — it is not just a button */
    const had = PEOPLE.bane.quals.tf
    await click($('#qtbl td[data-q="bane|tf"]'))
    expect(PEOPLE.bane.quals.tf, 'a member can record his own qualification').toBe(!had)
    await click($('#qtbl td[data-q="bane|tf"]'))
    expect(!!PEOPLE.bane.quals.tf).toBe(!!had)
    /* …and only there (D149): another person's row is refused, nothing moves */
    const other = $$('#qtbl td[data-q$="|tf"]').map(x => x.dataset.q!.split('|')[0]).find(id => id !== 'bane')!
    const was = PEOPLE[other].quals.tf
    await click($(`#qtbl td[data-q="${other}|tf"]`))
    expect(PEOPLE[other].quals.tf, 'another person\'s row is not his').toBe(was)
    expect($(`#qtbl tr:has(td[data-q="${other}|tf"])`)?.classList.contains('qro'), 'and it reads as text').toBe(true)
    /* roster MEMBERSHIP stays the admin's (bug hunt, 31 Aug 26): the archive
       ✕ used to render for a member in editing mode — one click took anyone
       off every roster surface, with Restore admin-only, so they could not
       even undo it. No ✕ for a member, and the restore write refuses too. */
    expect($('#qtbl [data-arch]'), 'no archive ✕ for a member').toBeFalsy()
    PEOPLE[other].archived = true
    expect(restoreArchivedPerson(other), 'restore refuses a member').toBe(false)
    PEOPLE[other].archived = false
    await click($('#qSave'))
    await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  })

  /* D1510 (29 Oct 26): only an admin ticks Management — a member's own Management cell reads only, as his callsign does
     (D218); every other cell of his row still ticks */
  it('D1510: a member\'s own Management cell reads only; a press is refused with its reason', async () => {
    resyncPeopleBaseline()
    const said: string[] = []; const t = HOOKS.toast
    HOOKS.toast = (m: any) => { said.push(String(m)) }
    try {
      await act(async () => { setSession({ user: 'acus', role: 'main', pid: 'bane', name: 'us' }); setMe('bane'); notify() })
      await click($('#qEdit'))
      const cell = $('#qtbl td[data-q="bane|mgmt"]')
      expect(cell, 'his Management cell is drawn').toBeTruthy()
      expect(cell.classList.contains('qro'), 'and reads only').toBe(true)
      expect(cell.getAttribute('title'), 'saying whose it is').toBe('Only an admin can tick Management')
      const had = !!PEOPLE.bane.quals.mgmt
      await click(cell)
      expect(!!PEOPLE.bane.quals.mgmt, 'a press changes nothing').toBe(had)
      expect(said).toContain('Only an admin can tick Management')
      /* the cell beside it is still his */
      expect($('#qtbl td[data-q="bane|sxo"]').classList.contains('qro'), 'SXO stays his').toBe(false)
      await click($('#qSave'))
      /* an admin's own and anyone's Management cell is live */
      await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
      await click($('#qEdit'))
      expect($('#qtbl td[data-q="bane|mgmt"]').classList.contains('qro'), 'an admin ticks it').toBe(false)
      await click($('#qtbl td[data-q="bane|mgmt"]'))
      expect(!!PEOPLE.bane.quals.mgmt, 'and the tick lands').toBe(!had)
      await click($('#qtbl td[data-q="bane|mgmt"]'))
      expect(!!PEOPLE.bane.quals.mgmt).toBe(had)
      await click($('#qSave'))
    } finally { HOOKS.toast = t }
  })

  /* D1651 (5 Nov 26, his "3 ok"): the Scheduler tick is the admin's too — a member's own Scheduler cell reads only, as his
     Management cell does; SC DAY beside it is still his. Ticked first by the admin, so the case that blanked his
     signatures (unticking himself) is the one pressed. */
  it('D1651: a member\'s own Scheduler cell reads only; a press is refused with its reason', async () => {
    resyncPeopleBaseline()
    const said: string[] = []; const t = HOOKS.toast
    HOOKS.toast = (m: any) => { said.push(String(m)) }
    try {
      PEOPLE.bane.quals.sched = true
      await act(async () => { setSession({ user: 'acus', role: 'main', pid: 'bane', name: 'us' }); setMe('bane'); notify() })
      await click($('#qEdit'))
      const cell = $('#qtbl td[data-q="bane|sched"]')
      expect(cell, 'his Scheduler cell is drawn').toBeTruthy()
      expect(cell.classList.contains('qro'), 'and reads only').toBe(true)
      expect(cell.getAttribute('title'), 'saying whose it is').toBe('Only an admin can appoint a scheduler')
      await click(cell)
      expect(!!PEOPLE.bane.quals.sched, 'a press changes nothing').toBe(true)
      expect(said).toContain('Only an admin can appoint a scheduler')
      expect($('#qtbl td[data-q="bane|scDay"]').classList.contains('qro'), 'SC DAY stays his').toBe(false)
      await click($('#qSave'))
      await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
      await click($('#qEdit'))
      expect($('#qtbl td[data-q="bane|sched"]').classList.contains('qro'), 'an admin ticks it').toBe(false)
      await click($('#qtbl td[data-q="bane|sched"]'))
      expect(!!PEOPLE.bane.quals.sched, 'and the tick lands').toBe(false)
      await click($('#qtbl td[data-q="bane|sched"]'))
      expect(!!PEOPLE.bane.quals.sched).toBe(true)
      await click($('#qSave'))
    } finally { HOOKS.toast = t }
  })

  /* [ONE-DOOR] (owner D310, 27 Sep 26 — "one door as proposed, Quals loses archive") REPLACED "an admin in editing mode
     gets the archive ✕, and it archives": archive, restore and the archived man's rename live on Admin → Users now
     (ui/onedoor-users.test.tsx, leavewar/onedoor.test.ts); Quals keeps quals, CAT, flight and initials */
  /* its "the help says where archive went" half went with the paragraph that said it (owner D935, 16 Oct 26 — the
     paragraph under the row deleted whole; the agent's reading, told to him: this pin goes with it) */
  it('D310: no archive ✕ for an admin either — no column for it', async () => {
    await click($('#qEdit'))
    expect($('#qtbl [data-arch]'), 'no ✕ in edit mode').toBeFalsy()
    const heads = $$('#qtbl thead th').length
    const cells = $$('#qtbl tbody tr:not(.grp)')[0].querySelectorAll('td').length
    expect(cells, 'the columns stay square without the ✕ column').toBe(heads)
    await click($('#qSave'))
  })
})

/* CALLSIGN + INITIALS (owner, Aug 26). The callsign is the identity the whole
   app plans by — it is what every puck prints — so it heads the table; first/last
   name are gone. Adding a person moved to Admin → Users ([ACCOUNTS-NEW-PERSON], D217):
   its rules are state/roster-add.test.ts (the PID-01 guard included), and here only the
   button that takes the admin there. */
describe('the callsign / initials columns', () => {
  const setV = async (el: HTMLElement, v: string) => act(async () => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    setter.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true }))
  })

  it('the table heads with Callsign/Name then Initials, and Name is gone (D219)', () => {
    /* the sorted heading carries an arrow inside it, so read the LABEL —
       this assertion is about which columns exist, not how they are sorted */
    const hs = heads()
    expect(hs[0]).toBe('Callsign/Name')
    expect(hs[1]).toBe('Initials')
    expect(hs).not.toContain('Name')
    // every row carries the new cell, so the columns stay square
    expect($$('#qtbl tbody tr:not(.grp) td.qinitc').length).toBe($$('#qtbl tbody tr:not(.grp)').length)
  })

  it('NP1 — "+ Add person" is a button to Admin → Users with New person chosen; the old form is gone (D217)', async () => {
    expect($('#qCS'), 'no add form on Quals any more').toBeFalsy()
    expect($('#qAddToggle').textContent).toBe('+ Add person')
    expect($('#qAddToggle').hasAttribute('aria-expanded'), 'a plain button, not a fold').toBe(false)
    await click($('#qAddToggle'))
    await act(async () => { await new Promise(r => setTimeout(r, 0)) })
    expect(document.querySelector('#page-admin.on, #page-admin')).toBeTruthy()
    /* [ONE-DOOR] (D310, D322): the add form is New person only — its Callsign/Name box is there */
    expect($('#accAddCs')).toBeTruthy()
    await act(async () => { setPage('quals'); notify() })
  })

  it('edit mode lets an existing person\'s initials be filled in', async () => {
    await click($('#qEdit'))
    const input = $('#qtbl input.qinit[data-init]') as HTMLInputElement
    expect(input, 'edit mode renders an initials input').toBeTruthy()
    const id = input.dataset.init!
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      setter.call(input, 'ab'); input.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(PEOPLE[id].initials).toBe('AB')
    PEOPLE[id].initials = ''
    await act(async () => notify())
  })

  /* a personnel (ground crew) row's Remarks cell is a free-text note they own,
     editable by text in edit mode (owner, Aug 26). The mount is shared across
     tests, so enter edit mode only if needed and restore the default view. */
  it('edit mode lets a personnel remark be typed', async () => {
    if (!$('#qtbl select.qlvlsel')) await click($('#qEdit'))
    await click($('#qViewG'))
    const box = $('#qtbl input.qrmk[data-prmk]') as HTMLInputElement
    expect(box, 'the Personnel view renders an editable remarks input').toBeTruthy()
    const id = box.dataset.prmk!
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      setter.call(box, 'on course till Fri'); box.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(PEOPLE[id].remarks).toBe('on course till Fri')
    PEOPLE[id].remarks = ''
    await click($('#qViewP'))
  })

  /* D219 (26 Sep 26 — "Lets change it to Callsign/Name. Some people have no call signs")
     replaced the 26 Aug 26 split (Callsign/Name under Personnel only): every view heads
     Callsign/Name, and the CSV the LoX prints heads the same (NP7) */
  it('NP7 — every view heads Callsign/Name (D219), and so does the exported LoX', async () => {
    for (const v of ['#qViewG', '#qViewP', '#qViewW', '#qViewA']) {
      await click($(v))
      expect(heads()[0], v).toBe('Callsign/Name')
    }
    await click($('#qViewP'))
    /* catch the file the export would download: its text, before the browser gets it */
    let text = ''
    const RealBlob = globalThis.Blob, realUrl = URL.createObjectURL, realClick = HTMLAnchorElement.prototype.click
    ;(globalThis as any).Blob = class { constructor(parts: any[]) { text = String(parts[0]) } }
    ;(URL as any).createObjectURL = () => 'blob:x'
    HTMLAnchorElement.prototype.click = () => {}
    try { await click($('#qExport')) } finally { (globalThis as any).Blob = RealBlob; (URL as any).createObjectURL = realUrl; HTMLAnchorElement.prototype.click = realClick }
    const firstCell = text.split(/\r?\n/)[0].split(',')[0].replace(/"/g, '').replace(/^\uFEFF/, '')
    expect(firstCell).toBe('Callsign/Name')
  })
})

/* the callsign is editable in edit mode and the rename reaches the schedule —
   the pucks print the new name (owner, Aug 26) */
describe('editing a callsign', () => {
  const commit = async (el: HTMLInputElement, v: string) => act(async () => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    setter.call(el, v); el.dispatchEvent(new Event('change', { bubbles: true }))
  })

  it('renames the person and every puck follows; duplicates are refused', async () => {
    if (!$('#qtbl input.qcs')) await click($('#qEdit'))
    const box = $('#qtbl input.qcs[data-cs="bane"]') as HTMLInputElement
    expect(box, 'edit mode renders a callsign input').toBeTruthy()

    await commit(box, 'Banzai')
    expect(PEOPLE.bane.cs).toBe('Banzai')
    expect(ID_BY_CS['banzai']).toBe('bane')
    expect(ID_BY_CS['bane']).toBeUndefined()

    // the schedule follows: a puck for that person now prints the new name
    await click($$('.nav a[data-page]').find(a => a.dataset.page === 'viewsched')!)
    const puck = $('#vWeek .puck[data-person="bane"] .nm')
    expect(puck, 'bane still holds a seat').toBeTruthy()
    expect(puck.textContent).toBe('Banzai')

    // and a duplicate is refused, leaving the name as it was.
    // NB: leaving the page unmounts QualsPage, so edit mode has to be re-armed
    await click($$('.nav a[data-page]').find(a => a.dataset.page === 'quals')!)
    if (!$('#qtbl input.qcs')) await click($('#qEdit'))
    const box2 = $('#qtbl input.qcs[data-cs="bane"]') as HTMLInputElement
    await commit(box2, 'Cinch')                    // a callsign another person already holds
    expect(PEOPLE.bane.cs).toBe('Banzai')

    await commit($('#qtbl input.qcs[data-cs="bane"]') as HTMLInputElement, 'Ranger')
    expect(PEOPLE.bane.cs).toBe('Ranger')
  })
})

/* ---- the CAT column (owner, Aug 5; ladder reworked Aug 5 '26) -----------
   "Level" is called CAT; CI, the generic I tier and the IP tick column have
   all left; instructor-ness lives in CAT itself as IW / IP / IR / FI. */
describe('the CAT column', () => {
  it('the heading says CAT, not Level', () => {
    const heads = $$('#qtbl thead th').map(th => th.textContent!.trim())
    expect(heads).toContain('CAT')
    expect(heads).not.toContain('Level')
  })

  it('CI and the generic I are off the ladder everywhere', () => {
    for (const map of [QCHIP, QCOLOR, QORDER, LEVELNAME]) {
      expect(Object.keys(map), 'CI is gone from the qual tables').not.toContain('CI')
      expect(Object.keys(map), 'the generic I is gone from the qual tables').not.toContain('I')
      for (const k of ['IW', 'IP', 'IR', 'FI']) expect(Object.keys(map)).toContain(k)
    }
    /* nobody is left holding the retired tiers, and the ip flag itself is gone */
    expect(Object.keys(PEOPLE).filter(id => PEOPLE[id].q === 'CI' || PEOPLE[id].q === 'I')).toEqual([])
    expect(Object.keys(PEOPLE).filter(id => 'ip' in PEOPLE[id])).toEqual([])
  })

  /* the CAT badges read at AA (owner, 15 Aug 26 — the badge-readability fix).
     The white-text fills were deepened to clear the 4.5:1 floor; C and B carry
     dark text and pass on their pale fills. Pin the CONTRAST, not the exact hex
     — a future colour tweak is fine as long as it stays readable. */
  it('every CAT badge meets the 4.5:1 contrast floor for its own text colour', () => {
    const lin = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
    const L = (h: string) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16 & 255) + 0.7152 * lin(n >> 8 & 255) + 0.0722 * lin(n & 255) }
    const ratio = (a: string, b: string) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
    /* QualsPage's qmini gives C and B a dark letter (#04222b), every other CAT white */
    const ink = (k: string) => (k === 'C' || k === 'B') ? '#04222b' : '#ffffff'
    for (const k of Object.keys(QCOLOR)) {
      expect(ratio(QCOLOR[k], ink(k)), `${k} badge (${QCOLOR[k]})`).toBeGreaterThanOrEqual(4.5)
    }
  })

  /* the frozen callsign column's edge-seal is scroll-gated (owner, 16 Aug 26 —
     a wide CAT badge bled against the callsign while scrolling sideways; the
     seal fixes it, but must stay OFF at rest or it dims the next column's
     leading edge). jsdom cannot paint, so this pins the gating logic only; the
     seal's actual coverage is verified in the browser. */
  it('the frozen-column seal arms on horizontal scroll and disarms at the left edge', () => {
    const wrap = ($('#qtbl').parentElement) as HTMLElement
    expect(wrap.classList.contains('qwrap')).toBe(true)
    expect(wrap.classList.contains('xscroll'), 'off at rest').toBe(false)
    Object.defineProperty(wrap, 'scrollLeft', { value: 120, configurable: true })
    wrap.dispatchEvent(new Event('scroll'))
    expect(wrap.classList.contains('xscroll'), 'on once scrolled sideways').toBe(true)
    Object.defineProperty(wrap, 'scrollLeft', { value: 0, configurable: true })
    wrap.dispatchEvent(new Event('scroll'))
    expect(wrap.classList.contains('xscroll'), 'off again back at the left edge').toBe(false)
  })

  it('the CAT dropdown is seat-filtered: no IW for a pilot, no IP/IR for a WSO', async () => {
    /* the table opens on the pilots; the first row dropdown belongs to an FCP */
    if (!$('#qtbl select.qlvlsel')) await click($('#qEdit'))
    let opts = [...$$('#qtbl select.qlvlsel')[0].querySelectorAll('option')].map(o => o.textContent)
    expect(opts).toEqual(['OCU', 'D', 'C', 'B', 'A', 'IP', 'IR', 'FI'])
    await click($('#qViewW'))
    opts = [...$$('#qtbl select.qlvlsel')[0].querySelectorAll('option')].map(o => o.textContent)
    expect(opts).toEqual(['OCU', 'D', 'C', 'B', 'A', 'IW', 'FI'])
    await click($('#qViewP'))
  })

  /* the migration (owner, Aug 5 '26): every I-or-ip holder moved into the
     instructor CATs — FCP → IP, RCP → IW; Dice keeps IR under its new
     meaning (instrument rating examiner); Bane dropped his A for IP */
  it('the instructors were migrated into the CATs', () => {
    for (const id of ['mamba', 'shaft', 'chaps', 'boosh', 'beams', 'split', 'stiff', 'bane']) {
      expect(PEOPLE[id].q, id).toBe('IP')
      expect(isInstr(PEOPLE[id].q), id + ' still reads as an instructor').toBe(true)
      expect(PEOPLE[id].ip, id + ' has no ip flag left').toBeUndefined()
    }
    for (const id of ['freak', 'wolf', 'dirty', 'stuff', 'glass', 'drill', 'nasty'])
      expect(PEOPLE[id].q, id).toBe('IW')
    expect(PEOPLE.dice.q).toBe('IR')
    expect(isInstr('IR')).toBe(true)
  })

  it('CAT A, CAT B and IP tick columns are gone; nothing derives instr', () => {
    const heads = $$('#qtbl thead th').map(th => th.textContent!.trim())
    expect(heads).not.toContain('CAT A')
    expect(heads).not.toContain('CAT B')
    expect(heads, 'the IP tick went when IP became a CAT').not.toContain('IP')
    /* and the engine no longer derives any of the three it no longer shows */
    const bane = { ...PEOPLE.bane, quals: undefined }
    deriveQuals(bane)
    expect(bane.quals.catA).toBeUndefined()
    expect(bane.quals.catB).toBeUndefined()
    expect(bane.quals.instr).toBeUndefined()
  })
})

/* ---- the columns themselves (owner, 5 Aug 26) ---------------------------
   a fixed left-to-right arrangement, Downchit dropped, TF added. */
describe('the qualification columns', () => {
  /* Management beside SXO since D1502 (29 Oct 26): the column every squadron starts with, empty */
  const QCOLS = ['SANS', 'SXO', 'Management', 'Scheduler', 'SC DAY', 'SC NIGHT', 'DAAR', 'NAAR', 'NVG', 'IMC', 'TF']

  it('run SANS → TF in the owner\'s order, between CAT and Remarks', () => {
    const hs = heads()
    expect(hs.slice(hs.indexOf('CAT') + 1, hs.indexOf('Remarks'))).toEqual(QCOLS)
  })

  it('Downchit is gone from the table and from the derived quals', () => {
    expect(heads()).not.toContain('Downchit')
    expect($$('#qtbl td[data-q$="|dnif"]')).toEqual([])
    const p = { ...PEOPLE.bane, quals: undefined }
    deriveQuals(p)
    expect(p.quals.dnif, 'a downchit is an INPUT with dates, not a permanent tick').toBeUndefined()
  })

  it('TF is a real column that starts held by nobody', () => {
    expect($$('#qtbl td[data-q$="|tf"]').length).toBe($$('#qtbl tbody tr:not(.grp)').length)
    expect(Object.keys(PEOPLE).filter(id => PEOPLE[id].quals && PEOPLE[id].quals.tf)).toEqual([])
    expect($$('#qtbl td[data-q$="|tf"] .qchk')).toEqual([])
  })

  it('and TF ticks and unticks like any other qualification', async () => {
    await click($('#qEdit'))
    await click($('#qtbl td[data-q="bane|tf"]'))
    expect(PEOPLE.bane.quals.tf).toBe(true)
    expect($('#qtbl td[data-q="bane|tf"] .qchk')).toBeTruthy()
    await click($('#qtbl td[data-q="bane|tf"]'))
    expect(PEOPLE.bane.quals.tf).toBe(false)
    await click($('#qSave'))
  })
})

/* ---- sorting by heading (owner, 5 Aug 26) -------------------------------
   the Sort chips are gone: a click on a heading sorts by it, a second click
   inverts. CAT sorts by seniority and a qual column by who holds it. */
describe('sorting by clicking a heading', () => {
  const th = (k: string) => $(`#qtbl thead th[data-sort="${k}"]`)
  /* the same comparison the page sorts with, so the expectation is not
     testing localeCompare's opinion against the code's */
  const alpha = (list: string[]) => [...list].sort((a, b) => {
    const x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0
  })
  const catOf = (cs: string) => QORDER[PEOPLE[ID_BY_CS[cs.toLowerCase()]].q]

  beforeAll(async () => {
    if ($('#qtbl').classList.contains('editing')) await click($('#qSave'))
    await click($('#qViewP'))
  })

  it('the seat view is a segmented control above the table, and the toolbar keeps Enable editing + Export', () => {
    /* owner, 15 Aug 26: the view switch moved out of the toolbar to a strip
       directly above the table; Enable editing and Export stayed up top. */
    expect($$('.segview button').map(x => x.textContent)).toEqual(['Pilots', 'WSOs', 'Personnel', 'All'])
    expect($('.qtablehead .segview'), 'the seat view heads the table now').toBeTruthy()
    expect($$('.qbar .fchip').length, 'no seat chips left in the toolbar').toBe(0)
    expect($('#qEdit') || $('#qSave'), 'Enable editing stays in the toolbar').toBeTruthy()
    expect($('#qExport'), 'Export stays in the toolbar').toBeTruthy()
    expect($$('.qbar .lab, .qtablehead .seglab').map(x => x.textContent)).not.toContain('Sort')
    for (const k of ['cs', 'initials', 'flight', 'cat', 'tf']) expect(th(k), k).toBeTruthy()
  })

  it('opens on callsign, ascending', () => {
    expect(callsigns()).toEqual(alpha(callsigns()))
    expect(th('cs').getAttribute('aria-sort')).toBe('ascending')
    expect(th('cs').className).toContain('on')
  })

  it('a second click inverts it, a third puts it back', async () => {
    await click(th('cs'))
    expect(th('cs').getAttribute('aria-sort')).toBe('descending')
    expect(callsigns()).toEqual(alpha(callsigns()).reverse())
    await click(th('cs'))
    expect(th('cs').getAttribute('aria-sort')).toBe('ascending')
    expect(callsigns()).toEqual(alpha(callsigns()))
  })

  it('initials sort alphabetically, with the blanks at the bottom', async () => {
    await click(th('initials'))
    const inits = col('td.qinitc')
    const filled = inits.filter(x => x)
    expect(filled).toEqual(alpha(filled))
    expect(inits.slice(0, filled.length), 'no blank interrupts the filled ones').toEqual(filled)
    expect(th('initials').className).toContain('on')
    expect(th('cs').className, 'only one column sorts at a time').not.toContain('on')
  })

  /* the roster arrived with every Flight blank, so the grouping is proved on
     flights typed in through edit mode — which is also the only way the
     squadron will ever get them in (owner, 5 Aug 26) */
  it('flight is editable in edit mode, and the grouping follows what is typed', async () => {
    await click($('#qEdit'))
    const box = $('#qtbl input.qflt[data-flt="bane"]') as HTMLInputElement
    expect(box, 'the Flight cell is a field in edit mode').toBeTruthy()
    await act(async () => {
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      set.call(box, 'b flt'); box.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(PEOPLE.bane.flight, 'upper-cased so it groups with any other B FLT').toBe('B FLT')
    for (const [id, f] of [['snap', 'B FLT'], ['dice', 'A FLT'], ['chaps', 'A FLT']] as const) {
      const b = $(`#qtbl input.qflt[data-flt="${id}"]`) as HTMLInputElement
      await act(async () => {
        const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
        set.call(b, f); b.dispatchEvent(new Event('change', { bubbles: true }))
      })
    }
    await click($('#qSave'))
    await click(th('flight'))
    const fl = col('td.qfltc')
    const named = fl.filter(x => x)
    expect(named, 'the two A FLT sit together, then the two B FLT').toEqual(['A FLT', 'A FLT', 'B FLT', 'B FLT'])
    /* the blanks stay in one block of their own rather than splitting them */
    expect(fl.slice(0, named.length)).toEqual(named)
  })

  it('flight groups each flight together, pointed either way', async () => {
    /* the test above left it sorted by flight, so point it back at ascending
       rather than assuming which way a click leaves it */
    if (th('flight').getAttribute('aria-sort') !== 'ascending') await click(th('flight'))
    /* every flight appears in exactly ONE run of rows — that is what
       "grouped" means, and it is stronger than checking the order */
    const runsOf = () => { const fl = col('td.qfltc'); return fl.filter((f, i) => f !== fl[i - 1]) }
    const up = runsOf()
    expect(up.length, 'no flight is split across two blocks').toBe(new Set(up).size)
    const named = up.filter(x => x)
    expect(named).toEqual(alpha(named))
    expect(up[up.length - 1], 'the people with no flight yet sit at the bottom').toBe('')
    /* inverting keeps the blocks whole; it only turns them round */
    await click(th('flight'))
    const down = runsOf()
    expect(down.length).toBe(new Set(down).size)
    expect(down.filter(x => x)).toEqual(alpha(named).reverse())
    expect(down[0], 'and the blanks come to the top instead').toBe('')
    await click(th('cs'))
  })

  it('CAT sorts by seniority, most senior first, and inverts', async () => {
    await click(th('cat'))
    const down = callsigns().map(catOf)
    expect(down, 'FI at the top, OCU at the bottom').toEqual([...down].sort((a, b) => b - a))
    await click(th('cat'))
    const up = callsigns().map(catOf)
    expect(up).toEqual([...up].sort((a, b) => a - b))
  })

  it('a qualification column brings the qualified to the top', async () => {
    await click(th('scDay'))
    const held = $$('#qtbl tbody tr:not(.grp) td[data-q$="|scDay"]').map(td => !!td.querySelector('.qchk'))
    expect(held.indexOf(false) === -1 || held.lastIndexOf(true) < held.indexOf(false),
      'no unqualified row sits above a qualified one').toBe(true)
    /* and the inversion puts the unqualified on top instead */
    await click(th('scDay'))
    const flipped = $$('#qtbl tbody tr:not(.grp) td[data-q$="|scDay"]').map(td => !!td.querySelector('.qchk'))
    expect(flipped.indexOf(true) === -1 || flipped.lastIndexOf(false) < flipped.indexOf(true)).toBe(true)
    await click(th('cs'))
  })

  it('a WSO with no AAR at all sorts with the unqualified, not above them', async () => {
    await click($('#qViewW'))
    await click(th('daar'))
    /* every WSO row is struck out in BOTH AAR columns, so the sort has
       nothing to lift: the block stays whole rather than the dashes being
       thrown to the top as if they were ticks */
    const rows = $$('#qtbl tbody tr:not(.grp)').length
    expect($$('#qtbl tbody tr:not(.grp) td.qcell.na').length).toBe(rows * 2)
    expect(callsigns().length).toBe(rows)
    await click($('#qViewP')); await click(th('cs'))
  })
})

/* ---- View: Pilots / WSOs / All (owner, 5 Aug 26) ------------------------- */
describe('the View chips', () => {
  it('All shows the pilots, the WSOs and the personnel together', async () => {
    await click($('#qViewP')); const pilots = callsigns().length
    await click($('#qViewW')); const wsos = callsigns().length
    await click($('#qViewG')); const pers = callsigns().length
    await click($('#qViewA'))
    expect(callsigns().length).toBe(pilots + wsos + pers)
    expect(callsigns()).toContain('Ranger')      // a pilot
    expect(callsigns()).toContain('Echo')     // a WSO
    expect(callsigns()).toContain('Ratchet')    // ground crew
    expect($('#qtbl tbody tr.grp').textContent).toContain('Assigned aircrew')
    expect($('#qViewA').className).toContain('on')
  })

  /* Personnel (ground crew, owner Aug 26) get their own view: only ground
     crew, their CAT and every qualification column blank, and a free-text
     Remarks cell they can edit. */
  it('the Personnel view shows only ground crew, with no CAT or quals', async () => {
    await click($('#qViewG'))
    expect(callsigns()).toContain('Ratchet')
    expect(callsigns()).not.toContain('Ranger')   // no pilots
    expect(callsigns()).not.toContain('Echo')  // no WSOs
    expect($('#qtbl tbody tr.grp').textContent).toContain('Personnel (ground crew)')
    /* a personnel row carries no CAT chip and no qualification ticks */
    const row = $('#qtbl tbody tr.persrow')!
    expect(row.querySelector('.qmini')).toBeFalsy()
    expect(row.querySelector('.qchk')).toBeFalsy()
    await click($('#qViewP'))
  })

  it('and the seat views still show only their own seat', async () => {
    await click($('#qViewP'))
    expect(callsigns()).not.toContain('Echo')
    expect($('#qtbl tbody tr.grp').textContent).toContain('Assigned pilots')
    await click($('#qViewW'))
    expect(callsigns()).not.toContain('Ranger')
    expect($('#qtbl tbody tr.grp').textContent).toContain('Assigned WSOs')
    await click($('#qViewP'))
  })
})

/* ---- EDIT QUALS (owner, 5 Aug 26) ---------------------------------------
   a second mode inside edit mode, admin only: add a qualification, remove
   one, drag a heading to move it. */
describe('Edit quals', () => {
  /* pointer events, as a mouse or a finger sends them. jsdom has no
     PointerEvent constructor and no layout, so they are dispatched as mouse
     events with the pointer type names — which is exactly what the delegated
     listeners bind to, so the machine under test is the real one. */
  const pointer = async (type: string, el: Element | Document) =>
    act(async () => { el.dispatchEvent(new MouseEvent(type, { bubbles: true })) })
  const dragCol = async (from: string, to: string) => {
    await pointer('pointerdown', $(`#qtbl thead th[data-col="${from}"]`))
    await pointer('pointermove', $(`#qtbl thead th[data-col="${to}"]`))
    await pointer('pointerup', document)
  }
  const qualCols = () => $$('#qtbl thead th[data-col]').map(t => t.dataset.col)
  const on = async () => {
    if (!$('#qEditQuals')) await click($('#qEdit'))
    if ($('#qEditQuals').getAttribute('aria-pressed') !== 'true') await click($('#qEditQuals'))
  }

  beforeAll(async () => { await click($('#qViewP')) })

  it('the button only exists under Enable editing, and only for an admin', async () => {
    if ($('#qEditQuals')) await click($('#qSave'))
    expect($('#qEditQuals'), 'not before editing is enabled').toBeFalsy()
    await click($('#qEdit'))
    expect($('#qEditQuals')).toBeTruthy()
    expect($('#qEditQuals').getAttribute('aria-pressed'), 'off until it is pressed').toBe('false')
    /* D1129 (21 Oct 26): plain grey before and after it is pressed — "Done" beside it is the one bright-blue button
       while editing (D1128); a ✕ once you are inside the mode shows the way out of it. (It was blue at rest, his
       5 Aug 26 rule, until D1129.) */
    expect($('#qEditQuals').className, 'D1129: plain at rest').not.toContain('primary')
    expect($('#qSave').className, 'D1129: Done is the one blue').toContain('primary')
    expect($('#qEditQuals').textContent).toBe('Edit quals')
    await click($('#qEditQuals'))
    expect($('#qEditQuals').className, 'the same plain button once it is on').not.toContain('primary')
    expect($('#qEditQuals').textContent).toBe('✕ Edit quals')
    await click($('#qEditQuals'))
    expect($('#qEditQuals').className).not.toContain('primary')
    await act(async () => { setSession({ user: 'user', role: 'main' }); notify() })
    expect($('#qEditQuals'), 'a member never sees it').toBeFalsy()
    await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  })

  it('turning it on hands the headings over: they move and delete, not sort', async () => {
    await on()
    expect($('#qtbl').className).toContain('qediting')
    expect(qualCols().length, 'every qualification column is a handle').toBe(11)
    /* every one but Management carries a ✕: the Leave War reads it, so it cannot be removed (D1502) — it still moves */
    expect($$('#qtbl thead th[data-col] .qdel').length).toBe(10)
    expect($('#qtbl thead th[data-col="mgmt"]'), 'Management is a handle').toBeTruthy()
    expect($('#qtbl thead th[data-col="mgmt"] .qdel'), 'with no ✕').toBeFalsy()
    expect($('#qtbl thead th[data-col="mgmt"] .qlbl').textContent).toBe('Management')
    /* the sort attribute is GONE from them, so a drag can never land as a
       click that re-sorts the table under the hand doing the dragging */
    expect($('#qtbl thead th[data-sort="tf"]')).toBeFalsy()
    const before = callsigns()
    await click($('#qtbl thead th[data-col="tf"]'))
    expect(callsigns(), 'clicking a heading does not sort in this mode').toEqual(before)
    /* the identity columns are not part of the arrangement and stay sortable */
    expect($('#qtbl thead th[data-sort="cs"]')).toBeTruthy()
    expect($('#qtbl thead th[data-col="cs"]')).toBeFalsy()
  })

  it('adds a qualification, held by nobody until it is ticked', async () => {
    await on()
    await act(async () => {
      const box = $('#qNewQual') as HTMLInputElement
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      set.call(box, 'low level'); box.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await click($('#qAddQualBtn'))
    expect(qualCols()).toContain('lowlevel')
    expect(heads(), 'named as it was typed, in the table\'s own case').toContain('LOW LEVEL')
    expect($$('#qtbl td[data-q$="|lowlevel"] .qchk'), 'nobody holds it yet').toEqual([])
    expect($$('#qtbl td[data-q$="|lowlevel"]').length).toBe($$('#qtbl tbody tr:not(.grp)').length)
    /* and it behaves like any other column once it exists */
    await click($('#qtbl td[data-q="bane|lowlevel"]'))
    expect(PEOPLE.bane.quals.lowlevel).toBe(true)
  })

  it('refuses a duplicate and a nameless qualification', async () => {
    await on()
    const set = async (v: string) => act(async () => {
      const box = $('#qNewQual') as HTMLInputElement
      const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      s.call(box, v); box.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const was = qualCols().length
    await set('LOW LEVEL'); await click($('#qAddQualBtn'))
    await set('   '); await click($('#qAddQualBtn'))
    await set('!!'); await click($('#qAddQualBtn'))
    expect(qualCols().length).toBe(was)
  })

  it('removes a column the rules do not read, and keeps who held it', async () => {
    await on()
    expect(PEOPLE.bane.quals.lowlevel).toBe(true)
    await click($('#qtbl thead th[data-col="lowlevel"] .qdel'))
    expect(qualCols(), 'one press is enough — no rule reads it').not.toContain('lowlevel')
    expect(PEOPLE.bane.quals.lowlevel, 'the record itself is untouched').toBe(true)
    /* adding it back brings the ticks with it */
    await act(async () => {
      const box = $('#qNewQual') as HTMLInputElement
      const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      s.call(box, 'LOW LEVEL'); box.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await click($('#qAddQualBtn'))
    expect($('#qtbl td[data-q="bane|lowlevel"] .qchk'), 'Bane still holds it').toBeTruthy()
    await click($('#qtbl thead th[data-col="lowlevel"] .qdel'))
  })

  it('arms first on a column the rules DO read, then removes it', async () => {
    await on()
    const held = Object.keys(PEOPLE).filter(id => PEOPLE[id].quals && PEOPLE[id].quals.scDay).length
    expect(held).toBeGreaterThan(0)
    await click($('#qtbl thead th[data-col="scDay"] .qdel'))
    expect(qualCols(), 'the first press only asks').toContain('scDay')
    expect($('#qtbl thead th[data-col="scDay"]').className).toContain('arm')
    expect($('#qtbl thead th[data-col="scDay"] .qdel').textContent).toBe('remove?')
    await click($('#qtbl thead th[data-col="scDay"] .qdel'))
    expect(qualCols(), 'the second press removes it').not.toContain('scDay')
    /* the rule that reads it still sees everyone who held it */
    expect(Object.keys(PEOPLE).filter(id => PEOPLE[id].quals && PEOPLE[id].quals.scDay).length).toBe(held)
  })

  /* a quick double tap took two columns off: the next heading slides under the finger, and SC DAY's second tap said yes
     to a question nobody had read. By real touches and a mouse, in both rows: e2e/geometry.spec.ts. */
  it('a second press on any heading\'s ✕ within half a second does nothing at all', async () => {
    await on()
    const shared = engineQualCols().map((c: any) => ({ ...c }))
    const x = (k: string) => $(`#qtbl thead th[data-col="${k}"] .qdel`)
    const said: string[] = [], keep = HOOKS.toast
    HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
    try {
      for (const gap of [80, 200, 499]) {
        const all = qualCols(), order = callsigns()
        said.length = 0
        await click(x('nvg'))
        await click(x('imc'), gap)
        expect(qualCols(), `${gap} ms: only NVG goes`).toEqual(all.filter(k => k !== 'nvg'))
        expect(said.length, 'one message').toBe(1)
        expect(said[0]).toContain('NVG removed')
        expect(callsigns(), 'no sort').toEqual(order)
        /* the wait runs from the press that did something, never from the one that did nothing */
        await click(x('imc'), 500 - gap)
        expect(qualCols(), 'half a second on, a press works').not.toContain('imc')
        await act(async () => { setEngineQualCols(shared); notify() })

        said.length = 0
        await click(x('daar'))
        await click(x('daar'), gap)
        expect(qualCols(), `${gap} ms: DAAR still asks`).toContain('daar')
        expect(x('daar').textContent).toBe('remove?')
        expect(said.length, 'asked once').toBe(1)
        await click(x('daar'), 700)
        expect(qualCols(), 'and a later press says yes').not.toContain('daar')
        await act(async () => { setEngineQualCols(shared); notify() })
      }
    } finally {
      HOOKS.toast = keep
      await act(async () => { setEngineQualCols(shared); notify() })
    }
  })

  it('removing the column the table is sorted by falls back to callsign', async () => {
    await click($('#qSave'))                       // sorting needs the reading mode
    await click($('#qtbl thead th[data-sort="nvg"]'))
    expect($('#qtbl thead th[data-sort="nvg"]').getAttribute('aria-sort')).toBe('ascending')
    await on()
    await click($('#qtbl thead th[data-col="nvg"] .qdel'))
    await click($('#qSave'))
    expect($('#qtbl thead th[data-sort="cs"]').getAttribute('aria-sort'),
      'the arrow goes back somewhere it can sit').toBe('ascending')
    expect(callsigns()).toEqual([...callsigns()].sort((a, b) => {
      const x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0
    }))
    await on()
  })

  /* B9 of the change-recording re-test (28 Sep 26, Fable S19): an Undo puts the LoX's column list back UNDER the page
     (settings are Undo steps now — [UNDO-ROSTER-SETTINGS]). The page kept its own copy, seeded once, and wrote it back
     from an effect: the undone column never came back on Quals, and the next column edit wrote the stale list over the
     undo. The page reads the one list on every repaint and writes it only from its own edit handlers. */
  it('the columns follow the shared list when it changes underneath — an Undo (Fable S19)', async () => {
    await on()
    const shared = engineQualCols().map((c: any) => ({ ...c }))
    await click($('#qtbl thead th[data-col="imc"] .qdel'))
    if (qualCols().includes('imc')) await click($('#qtbl thead th[data-col="imc"] .qdel'))
    expect(qualCols()).not.toContain('imc')
    await act(async () => { setEngineQualCols(shared); notify() })      // what the Undo's restore does underneath
    expect(qualCols(), 'the undone column is back on the page').toContain('imc')
    await click($('#qtbl thead th[data-col="tf"] .qdel'))
    if (qualCols().includes('tf')) await click($('#qtbl thead th[data-col="tf"] .qdel'))
    expect(qualCols(), 'and the next edit does not write the stale list back').toContain('imc')
    expect(engineQualCols().map((c: any) => c.k)).toContain('imc')
    await act(async () => { setEngineQualCols(shared); notify() })
  })

  it('drags a heading to move its column', async () => {
    await on()
    const before = qualCols()
    expect(before[0]).toBe('san')
    await dragCol('tf', 'san')                       // last one to the front
    expect(qualCols()[0]).toBe('tf')
    expect(qualCols().length, 'moved, not copied').toBe(before.length)
    expect(new Set(qualCols()).size).toBe(before.length)
    await dragCol('tf', 'imc')                       // and back to the end
    expect(qualCols()[qualCols().length - 1]).toBe('tf')
    /* a drag that ends on its own column changes nothing */
    const same = qualCols()
    await dragCol('tf', 'tf')
    expect(qualCols()).toEqual(same)
  })

  it('the cells follow their heading, so no column shows another one\'s ticks', async () => {
    await on()
    await dragCol('sched', 'san')
    const order = qualCols()
    const row = $$(`#qtbl tbody tr:not(.grp)`)[0]
    expect([...row.querySelectorAll('td[data-q]')].map(td => (td as HTMLElement).dataset.q!.split('|')[1]))
      .toEqual(order)
  })

  /* ---- ONE LIFT, EVERY DRAG (owner, 6 Sep 26) ---------------------------
     A column is not one element — a heading and a cell per person — so what
     is picked up wears ONE overlay frame inside `.qwrap`, placed from the
     heading's x and the table's y (src/ui/lift.ts), and the drop flashes it
     where the column LANDED. jsdom lays nothing out and boxOf answers null
     for a 0×0 world, so these three hand the three measured elements a
     layout; what is pinned here is the choreography and the arithmetic, and
     what it PAINTS is pinned in a real browser (e2e/geometry.spec.ts). */
  const RECT = (top: number, left: number, width: number, height: number) =>
    ({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() { return {} } }) as DOMRect
  const WRAP = RECT(100, 20, 800, 600), TBL = RECT(106, 20, 1050, 560), NOTHING = RECT(0, 0, 0, 0)
  /* the headings, 70 wide on an 80 pitch, starting at 320 — so a column's
     measured place says which POSITION it is in, and a move can be seen */
  const thLeft = (k: string) => 320 + qualCols().indexOf(k) * 80
  let realRect: () => DOMRect
  /* keyed on the SELECTOR rather than the node, because the table's innerHTML
     is rebuilt by the drop: the heading measured at the landing is a different
     element from the one that was picked up. Everything else keeps jsdom's
     0×0, which is what leaves the frozen-header mirror inert here (it bails on
     a 0-height thead — the test at the foot of this file pins that). */
  const layOut = () => {
    realRect = Element.prototype.getBoundingClientRect
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this.classList.contains('qwrap')) return WRAP
      if ((this as HTMLElement).id === 'qtbl') return TBL
      const k = (this as HTMLElement).dataset?.col
      return k ? RECT(106, thLeft(k), 70, 26) : NOTHING
    }
  }
  const layDown = () => { Element.prototype.getBoundingClientRect = realRect }
  const frame = () => $('.qwrap [data-testid="qlift-frame"]')

  it('picking a heading up puts ONE frame round the column, inside the scroller', async () => {
    await on()
    layOut()
    try {
      const k = qualCols()[2]!
      await pointer('pointerdown', $(`#qtbl thead th[data-col="${k}"]`))
      const lifted = $$('.qwrap .lift-frame.lift')
      expect(lifted.length, 'one frame, in the scroller the table lives in').toBe(1)
      expect($$('.lift-frame.lift').length, 'and nothing else on the page wears one').toBe(1)
      /* the heading's x and the table's y, in the wrap's CONTENT coordinates
         (left = 320 + 2×80 − the wrap's own 20) — so the frame rides the
         sideways scroll with the column instead of being placed once and left */
      expect([frame().style.left, frame().style.width]).toEqual(['460px', '70px'])
      expect([frame().style.top, frame().style.height]).toEqual(['6px', '560px'])
      expect(frame().getAttribute('aria-hidden'), 'never read out, never hit-tested').toBe('true')
      /* the heading's own picked-up look is untouched by the frame */
      expect($(`#qtbl thead th[data-col="${k}"]`).className).toContain('qdragging')
      await pointer('pointerup', document)
    } finally { layDown() }
  })

  it('dropping it moves the column and flashes the frame where the column landed', async () => {
    await on()
    layOut()
    try {
      const before = qualCols()
      const k = before[before.length - 1]!, onto = before[0]!
      await pointer('pointerdown', $(`#qtbl thead th[data-col="${k}"]`))
      await pointer('pointermove', $(`#qtbl thead th[data-col="${onto}"]`))
      await pointer('pointerup', document)
      expect(qualCols()[0], 'the last column really moved to the front (moveQual ran)').toBe(k)
      expect($$('.qwrap .lift-frame.lift-land').length, 'one flash, and it is the frame').toBe(1)
      expect($$('.lift-frame.lift').length, 'the picked-up box is gone on release').toBe(0)
      /* measured against the REBUILT table — the moved heading is a new node,
         found by its stable key, and it now stands in the first place */
      expect(frame().style.left, 'the flash is where the column ENDED UP').toBe('300px')
    } finally { layDown() }
  })

  /* THE GUARD ON THE HIDE (review, 7 Sep 26). `onUp` hides the frame only when
     a drag was actually armed, and the difference only shows in the one case no
     other test here reaches: this pointerup/pointercancel pair is mounted on the
     DOCUMENT for the life of the page, not for the drag, so an ordinary click
     while a landing is still flashing runs the same handler with nothing armed.
     Unguarded it would call frameLift(null) — which ends the flash outright — and
     the answer to "where did it go?" would vanish under the next tap. */
  it('an unrelated click while the landing is flashing does not cut it short', async () => {
    await on()
    layOut()
    vi.useFakeTimers()
    try {
      const before = qualCols()
      await pointer('pointerdown', $(`#qtbl thead th[data-col="${before[before.length - 1]}"]`))
      await pointer('pointermove', $(`#qtbl thead th[data-col="${before[0]}"]`))
      await pointer('pointerup', document)
      expect(frame().className, 'the drop is flashing').toContain('lift-land')
      await pointer('pointerup', document)          // a click anywhere else on the page
      await pointer('pointercancel', document)      // …and a cancelled gesture that was never a drag
      expect(frame().className, 'still flashing where the column landed').toContain('lift-land')
      /* and it still ends itself, on lift.ts's own timer — the only way out
         under reduced motion, where animationend never comes */
      await act(async () => { vi.advanceTimersByTime(LIFT_LAND_MS + 60) })
      expect(frame().className, 'the flash clears itself').toBe('lift-frame')
    } finally { vi.useRealTimers(); layDown() }
  })

  it('Escape while a heading is carried puts it back, and letting go moves nothing (his D1581)', async () => {
    await on()
    const before = qualCols()
    await pointer('pointerdown', $(`#qtbl thead th[data-col="${before[before.length - 1]}"]`))
    await pointer('pointermove', $(`#qtbl thead th[data-col="${before[0]}"]`))
    expect($$('.qdragging').length, 'the premise: carried').toBeGreaterThan(0)
    const e = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    await act(async () => { document.body.dispatchEvent(e) })
    expect([e.defaultPrevented, $$('.qdragging').length]).toEqual([true, 0])
    await pointer('pointerup', document)
    expect(qualCols()).toEqual(before)
  })

  it('another window taking the keys while a heading is carried puts it back, and letting go moves nothing (his D4981)', async () => {
    await on()
    const before = qualCols()
    await pointer('pointerdown', $(`#qtbl thead th[data-col="${before[before.length - 1]}"]`))
    await pointer('pointermove', $(`#qtbl thead th[data-col="${before[0]}"]`))
    expect($$('.qdragging').length, 'the premise: carried').toBeGreaterThan(0)
    await act(async () => { window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('focus')) })
    expect($$('.qdragging').length).toBe(0)
    await pointer('pointerup', document)
    expect(qualCols()).toEqual(before)
  })

  it('a cancel — or a release over no heading — leaves the frame hidden', async () => {
    await on()
    layOut()
    try {
      const before = qualCols()
      const k = before[1]!
      await pointer('pointerdown', $(`#qtbl thead th[data-col="${k}"]`))
      expect($$('.qwrap .lift-frame.lift').length, 'armed').toBe(1)
      await pointer('pointercancel', document)
      expect(frame().className, 'hidden again, wearing nothing').toBe('lift-frame')
      /* a release that never found another heading says the same nothing */
      await pointer('pointerdown', $(`#qtbl thead th[data-col="${k}"]`))
      await pointer('pointerup', document)
      expect(frame().className).toBe('lift-frame')
      expect(qualCols(), 'and neither one moved a column').toEqual(before)
    } finally { layDown() }
  })

  /* ONE FINGER, ONE DRAG (the fix round of 11 Nov 26 — Astra's read; the fingers themselves are a browser's to drive:
     e2e/geometry.spec.ts "a second finger put down, moved and lifted alone…"). The drag belongs to the pointer that began
     it: another pointer's move chooses no landing and its lift drops nothing, a second finger put down cancels the drag,
     and a pointer the browser takes away cancels it rather than dropping it. */
  it('only the pointer that began a column drag moves or drops it; a second finger, or a cancelled pointer, ends it with nothing written', async () => {
    await on()
    layOut()
    const finger = async (type: string, el: Element | Document, pointerId: number, isPrimary: boolean) =>
      act(async () => { el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true }), { pointerId, isPrimary, pointerType: 'touch' })) })
    const head = (k: string) => $(`#qtbl thead th[data-col="${k}"]`)
    const lit = () => $$('#qtbl thead th.qdrop').map(t => t.dataset.col)
    try {
      const before = qualCols()
      const a = before[0]!, b = before[1]!, c = before[2]!
      /* another pointer's move and lift, the first still down */
      await finger('pointerdown', head(a), 1, true)
      expect($$('.qwrap .lift-frame.lift').length, 'armed').toBe(1)
      await finger('pointermove', head(c), 2, false)
      expect(lit(), 'another pointer\'s move lights no landing').toEqual([])
      await finger('pointerup', document, 2, false)
      expect(qualCols(), 'and its lift drops nothing').toEqual(before)
      expect($$('.qwrap .lift-frame.lift').length, 'the first finger still holds its column').toBe(1)
      /* the first finger's own move and lift still make the drop */
      await finger('pointermove', head(b), 1, true)
      expect(lit()).toEqual([b])
      await finger('pointerup', document, 1, true)
      expect(qualCols().slice(0, 2), 'the column moved under the finger that held it').toEqual([b, a])
      await dragCol(a, b)   // put back as it was
      expect(qualCols()).toEqual(before)
      /* a second finger put down ends the drag: nothing after it is a drop */
      await finger('pointerdown', head(a), 1, true)
      await finger('pointermove', head(b), 1, true)
      await finger('pointerdown', head(c), 2, false)
      expect(frame().className, 'the frame is let go').toBe('lift-frame')
      expect($$('#qtbl thead th.qdrop, #qtbl thead th.qdragging').length, 'and no mark is left').toBe(0)
      await finger('pointermove', head(b), 2, false)
      await finger('pointerup', document, 2, false)
      await finger('pointerup', document, 1, true)
      expect(qualCols(), 'a second finger: nothing written').toEqual(before)
      /* the browser takes the pointer away mid-drag: cancelled, not dropped */
      await finger('pointerdown', head(a), 1, true)
      await finger('pointermove', head(b), 1, true)
      expect(lit()).toEqual([b])
      await finger('pointercancel', document, 1, true)
      expect(qualCols(), 'a cancelled pointer drops nothing').toEqual(before)
      expect(frame().className).toBe('lift-frame')
      expect($$('#qtbl thead th.qdrop, #qtbl thead th.qdragging').length).toBe(0)
    } finally { layDown() }
  })

  /* ANOTHER KIND OF POINTER DURING A FINGER'S DRAG (the second fix round of 11 Nov 26 — the narrow read's third
     suspicion; a touch-screen laptop). A mouse's press is the first of its own kind, so it is "primary" and was taken for
     the start of a drag: it took the finger's live drag over without cancelling it — the first heading kept its
     picked-up look, the landing mark stayed, and the mouse's release dropped a column. A press while a drag is live
     cancels it and starts nothing. The pinned heading row is a browser's to show: e2e/geometry.spec.ts "a mouse pressed
     on another pinned heading during a finger's drag…". */
  it('a press by another kind of pointer during a finger\'s drag cancels it cleanly and starts none', async () => {
    await on()
    layOut()
    const ptr = async (type: string, el: Element | Document, pointerId: number, pointerType: string) =>
      act(async () => { el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true }), { pointerId, isPrimary: true, pointerType })) })
    const head = (k: string) => $(`#qtbl thead th[data-col="${k}"]`)
    const left = () => $$('#qtbl thead th.qdrop, #qtbl thead th.qdragging').map(t => t.dataset.col)
    try {
      const before = qualCols()
      const a = before[0]!, b = before[1]!, c = before[2]!
      await ptr('pointerdown', head(a), 7, 'touch')
      await ptr('pointermove', head(b), 7, 'touch')
      expect($$('.qwrap .lift-frame.lift').length, 'the finger\'s drag is live').toBe(1)
      await ptr('pointerdown', head(c), 1, 'mouse')
      expect(frame().className, 'the mouse pressed: the frame is let go').toBe('lift-frame')
      expect(left(), 'no landing mark and no picked-up look is left').toEqual([])
      await ptr('pointermove', head(b), 1, 'mouse')
      expect(left(), 'the press started no drag: its move lights nothing').toEqual([])
      await ptr('pointerup', document, 1, 'mouse')
      await ptr('pointermove', head(b), 7, 'touch')
      await ptr('pointerup', document, 7, 'touch')
      expect(qualCols(), 'nothing is written by either release').toEqual(before)
      expect(frame().className).toBe('lift-frame')
      expect(left()).toEqual([])
      /* and the next press, by itself, is an ordinary drag again */
      await ptr('pointerdown', head(a), 1, 'mouse')
      await ptr('pointermove', head(b), 1, 'mouse')
      await ptr('pointerup', document, 1, 'mouse')
      expect(qualCols().slice(0, 2), 'a press on its own drags as before').toEqual([b, a])
      await dragCol(a, b)
      expect(qualCols()).toEqual(before)
    } finally { layDown() }
  })

  it('a mouse\'s press on a ✕ while a finger holds a heading removes nothing; the next press does', async () => {
    await on()
    layOut()
    const shared = engineQualCols().map((c: any) => ({ ...c }))
    const ptr = async (type: string, el: Element | Document, pointerId: number, pointerType: string) =>
      act(async () => { el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true }), { pointerId, isPrimary: true, pointerType })) })
    try {
      const before = qualCols()
      const free = before.find(k => ['nvg', 'imc', 'tf'].includes(k!))!, held = before.find(k => k !== free)!
      const x = () => $(`#qtbl thead th[data-col="${free}"] .qdel`)
      await ptr('pointerdown', $(`#qtbl thead th[data-col="${held}"]`), 7, 'touch')
      expect($$('.qwrap .lift-frame.lift').length, 'the finger holds its column').toBe(1)
      await ptr('pointerdown', x(), 1, 'mouse')
      await ptr('pointerup', document, 1, 'mouse')
      await click(x())
      await ptr('pointerup', document, 7, 'touch')
      expect(qualCols(), 'the competing press writes nothing').toEqual(before)
      await ptr('pointerdown', x(), 1, 'mouse')
      await ptr('pointerup', document, 1, 'mouse')
      await click(x())
      expect(qualCols(), 'a press by itself removes').toEqual(before.filter(k => k !== free))
    } finally {
      layDown()
      await act(async () => { setEngineQualCols(shared); notify() })
    }
  })

  /* `[CAL-CHECK-SEEN]` (walker D, in passing): the save's note read "Quals saved (prototype — writes to Dataverse in the
     full build)" — a prototype caveat on screen, against his standing rule that the app's words read production
     (25 Aug 26). `[SEEN-BATCH-2]` A9, 10 Oct 26. */
  it('Save changes says "Quals saved" — and nothing about a prototype', async () => {
    await on()
    const said: string[] = [], keep = HOOKS.toast
    HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
    try { await click($('#qSave')) } finally { HOOKS.toast = keep }
    expect(said).toEqual(['Quals saved'])
  })

  it('Save changes puts the table back to reading, and the mode with it', async () => {
    await on()
    await click($('#qSave'))
    expect($('#qtbl').className).not.toContain('qediting')
    expect($('#qEditQuals'), 'the button goes with edit mode').toBeFalsy()
    expect($('#qtbl thead th[data-sort="tf"]'), 'the headings sort again').toBeTruthy()
    expect($$('#qtbl .qdel')).toEqual([])
  })
})

/* [ONE-DOOR] (owner D310, 27 Sep 26): "the Archived section (owner, 19 Aug 26)" moved to Admin → Users — its drawer,
   its Restore and "archiving is a flag, never a schedule write" are pinned there (ui/onedoor-users.test.tsx,
   leavewar/onedoor.test.ts); here only its absence */
describe('D310 — Quals has no Archived section', () => {
  it('an archived man is off the Quals table and there is no drawer for him here', async () => {
    const id = Object.keys(PEOPLE).find(k => !PEOPLE[k].special && !PEOPLE[k].archived && PEOPLE[k].seat === 'FCP')!
    PEOPLE[id].archived = true
    try {
      await act(async () => { notify() })
      expect($(`#qtbl td.qname[data-person="${id}"]`)).toBeFalsy()
      expect($('#qArchive'), 'no Archived drawer on Quals').toBeFalsy()
      expect($('#qArchToggle')).toBeFalsy()
    } finally { PEOPLE[id].archived = false; await act(async () => { notify() }) }
  })
})

/* THE FROZEN HEADER MIRROR (owner, 29 Aug 26) — the same fixed-mirror
   mechanism Leave War uses, and, like Leave War's own matrix.test, jsdom can
   only pin its ABSENCE: the mirror is a browser-only creature that activates
   off a real scroll past a laid-out header, and jsdom reports every rect as
   0×0, so it must never mount here. The freeze itself is verified on the live
   view. What jsdom CAN pin is that the group row the mirror also carries still
   reads correctly after the head/grp were pulled out of qualsTable into their
   own reusable builders — the refactor that fed the mirror. */
describe('the frozen quals header', () => {
  it('never mounts the fixed mirror in jsdom (no layout to scroll past)', () => {
    expect($('[data-testid="qsticky-head"]'), 'browser-only; verified on the live view').toBeFalsy()
  })
  it('the group row still names the roster after the head/grp were extracted', () => {
    const grp = $('#qtbl tbody tr.grp td')
    expect(grp, 'the group row survives the refactor').toBeTruthy()
    expect(grp!.textContent).toMatch(/Assigned pilots · \d+/)
  })
})

/* QUALS' ONE ROW (owner D935, 16 Oct 26 — "1-4 as recommended", built as drawn: the design guide §3, "A page's controls
   are one row", D926). The date box that did nothing is gone (no code ever read it — a copy of the original app's
   static box); "Export to Excel" reads "Export" on a phone, the full words kept for a screen reader; and the paragraph
   under the row ("Similar to a LoX…", with its three links) is deleted whole. Its "Add qualifications" link went to the
   Admin page — the Admin tab is that door, and an admin adds a qualification on this page (Edit quals). The row's
   height and its one line are a browser's to measure: e2e/geometry.spec.ts "D935". */
describe('D935 — Quals: one row, no paragraph under it', () => {
  it('no date box in the row; Enable editing, Export and the filter stay', () => {
    expect($('#qDate'), 'the date box is gone').toBeFalsy()
    expect($$('.qbar input').map(x => x.id), 'the filter is the one box in the row').toEqual(['qFilter'])
    expect($('#qEdit') || $('#qSave')).toBeTruthy()
    expect($('#qExport')).toBeTruthy()
  })
  it('the export keeps its full words for a screen reader, and has a short form for a phone', () => {
    const x = $('#qExport')
    expect(x.querySelector('.qx-long')!.textContent).toBe('Export to Excel')
    expect(x.querySelector('.qx-short')!.textContent).toBe('Export')
    expect(x.querySelector('.qx-short')!.getAttribute('aria-hidden'), 'read once, not twice').toBe('true')
  })
  it('the paragraph under the row is gone, its three links with it', () => {
    expect($('.qhelp'), 'no paragraph').toBeFalsy()
    for (const id of ['#qAddQual', '#qUses', '#qAdminLink']) expect($(id), id).toBeFalsy()
    expect(host.textContent).not.toMatch(/Similar to a LoX|integrated with the board|Archive, restore and delete are on/)
  })
  /* owner D1128, 21 Oct 26 (round 1 of the consistency look): Logic's pair on Quals too — "✎ Edit" plain to start, "Done"
     in the bright blue while editing; it replaced "Enable editing" and "Save changes" (D937's phone "Save" with it) */
  it('D1128: "✎ Edit" plain to start, "Done" blue while editing — as Logic’s; Done still ends editing', async () => {
    const e = $('#qEdit')
    /* D1134 (21 Oct 26): its pencil is the app's one drawn pencil, never the typed ✎ */
    expect(e.textContent).toBe('Edit')
    expect(e.querySelector('svg.pen-ic'), 'the drawn pencil').toBeTruthy()
    expect(e.className, 'plain to start').not.toContain('primary')
    await click(e)
    const b = $('#qSave')
    expect(b.textContent).toBe('Done')
    expect(b.className, 'the bright blue while editing').toContain('primary')
    await click(b)
    expect($('#qEdit'), 'pressing it still ends editing').toBeTruthy()
  })
  it('nothing on the Quals page speaks of the build (N33, D837 — kept)', () => {
    expect(host.textContent).not.toMatch(/Django|full build/i)
  })
})

/* [QUALS-OUTLINE-RESCROLL] (11 Nov 26 — found by the code read of 6 Nov 26): the outline after "Check his quals" or an Undo
   is put back on every repaint, and the page used to be moved to its row every time with it — a tick on another man's
   row with the outlined row off the screen pulled the page back. One ask, one trip. jsdom lays nothing out, so every row
   reads "not on screen" here and each trip shows as a call; the page really jumping is a browser's to see
   (e2e/geometry.spec.ts, "[QUALS-OUTLINE-RESCROLL]"). */
describe('[QUALS-OUTLINE-RESCROLL] the outlined row: the page goes to it once for each ask', () => {
  it('a later repaint, a tick elsewhere and a sort put the outline back and leave the page alone; a new ask goes again', async () => {
    const { focusQualsRow } = await import('../state/view')
    const proto = Element.prototype as any
    const had = Object.prototype.hasOwnProperty.call(proto, 'scrollIntoView'), real = proto.scrollIntoView
    const went: string[] = []
    proto.scrollIntoView = function (this: Element) { went.push((this.querySelector('td.qname') as HTMLElement | null)?.dataset.person || '?') }
    const outlinedIds = () => $$('#qtbl tr.back-hl td.qname').map(x => x.dataset.person)
    try {
      await act(async () => { focusQualsRow('bane'); notify() })
      expect(outlinedIds(), 'his row is outlined').toEqual(['bane'])
      expect(went, 'and the page went to it').toEqual(['bane'])
      /* a repaint for another reason: the store changed */
      await act(async () => { notify() })
      expect(outlinedIds(), 'the outline is put back on the table drawn again').toEqual(['bane'])
      expect(went, 'the page is not moved again').toEqual(['bane'])
      /* a tick on another man's row */
      if (!$('#qEdit').hidden) await click($('#qEdit'))
      const other = $$('#qtbl td.qcell[data-q]:not(.na):not(.qro)').find(td => !td.dataset.q!.startsWith('bane|'))!
      const q = other.dataset.q!
      await click(other)
      expect(outlinedIds()).toEqual(['bane'])
      expect(went, 'nor by a tick elsewhere').toEqual(['bane'])
      await click($(`#qtbl td[data-q="${q}"]`))   // the tick put back as it was
      /* a sort */
      await click($('#qtbl thead th[data-sort="flight"]'))
      expect(outlinedIds()).toEqual(['bane'])
      expect(went, 'nor by a sort').toEqual(['bane'])
      await click($('#qtbl thead th[data-sort="cs"]'))
      /* a new ask for the same man makes its own trip */
      await act(async () => { focusQualsRow('bane'); notify() })
      expect(went, 'a second ask goes to the row again').toEqual(['bane', 'bane'])
      await click($('#qSave'))
    } finally {
      if (had) proto.scrollIntoView = real; else delete proto.scrollIntoView
    }
  })

  /* THE FILTER BOX HIDING HIS ROW WHEN THE ASK ARRIVES (the walk's A8 and both code reads, 11 Nov 26): the ask used to be
     spent on that repaint, with no row to go to — clearing the filter then outlined him and left the page where it was.
     The ask waits for the first repaint that DRAWS his row and makes its one trip there. */
  const typeFilter = async (v: string) => {
    const box = $('#qFilter') as HTMLInputElement
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    await act(async () => { set.call(box, v); box.dispatchEvent(new Event('input', { bubbles: true })) })
  }
  const spyTrips = () => {
    const proto = Element.prototype as any
    const had = Object.prototype.hasOwnProperty.call(proto, 'scrollIntoView'), real = proto.scrollIntoView
    const went: string[] = []
    proto.scrollIntoView = function (this: Element) { went.push((this.querySelector('td.qname') as HTMLElement | null)?.dataset.person || '?') }
    return { went, off: () => { if (had) proto.scrollIntoView = real; else delete proto.scrollIntoView } }
  }
  const outlinedNow = () => $$('#qtbl tr.back-hl td.qname').map(x => x.dataset.person)
  const drawn = (id: string) => !!$(`#qtbl td.qname[data-person="${id}"]`)

  it('"Check his quals" with the filter hiding his row: no trip and no outline while he is hidden, one trip when the filter is cleared, none after', async () => {
    const { focusQualsRow } = await import('../state/view')
    const { went, off } = spyTrips()
    try {
      await typeFilter('ace')
      expect(drawn('bane'), 'the filter hides his row').toBe(false)
      expect(drawn('dj'), 'and leaves another man\'s').toBe(true)
      await act(async () => { focusQualsRow('bane'); notify() })
      expect(outlinedNow(), 'hidden: nothing is outlined').toEqual([])
      expect(went, 'hidden: the page goes nowhere').toEqual([])
      /* a repaint, and a tick on another man's row, while he is still hidden */
      await act(async () => { notify() })
      if (!$('#qEdit').hidden) await click($('#qEdit'))
      const other = $$('#qtbl td.qcell[data-q]:not(.na):not(.qro)')[0]
      const q = other.dataset.q!
      await click(other)
      expect(went, 'a tick elsewhere while he is hidden moves nothing').toEqual([])
      await click($(`#qtbl td[data-q="${q}"]`))   // the tick put back as it was
      /* the filter cleared: his row is drawn — outlined, and the page goes to it, once */
      await typeFilter('')
      expect(outlinedNow(), 'the filter cleared: his row is outlined').toEqual(['bane'])
      expect(went, 'and the page goes to it — the ask\'s one trip').toEqual(['bane'])
      await act(async () => { notify() })
      await click($('#qtbl thead th[data-sort="flight"]'))
      expect(outlinedNow()).toEqual(['bane'])
      expect(went, 'a later repaint and a sort leave the page alone').toEqual(['bane'])
      await click($('#qtbl thead th[data-sort="cs"]'))
      /* a newer ask replaces an older one that never found its row */
      await typeFilter('ace')
      await act(async () => { focusQualsRow('bane'); notify() })
      await act(async () => { focusQualsRow('stiff'); notify() })
      expect(went, 'two asks while both are hidden: still nowhere').toEqual(['bane'])
      await typeFilter('')
      expect(outlinedNow(), 'the newer ask is the one outlined').toEqual(['stiff'])
      expect(went, 'and the one trip is to the newer ask\'s row').toEqual(['bane', 'stiff'])
      await click($('#qSave'))
    } finally {
      off()
    }
  })

  it('Undo and Redo of a change to a man the filter hides: no trip while he is hidden, one when the filter is cleared', async () => {
    /* the app's one Undo, wired as main.tsx wires it (this file's other tests never press it) */
    const { _resetTimeline } = await import('../undo/timeline')
    const { installGlobalUndo } = await import('../state/undo-wire')
    _resetTimeline(); installGlobalUndo()
    const { went, off } = spyTrips()
    try {
      if (!$('#qEdit').hidden) await click($('#qEdit'))
      const cell = $$('#qtbl td.qcell[data-q]:not(.na):not(.qro)').find(td => td.dataset.q!.startsWith('bane|'))!
      const q = cell.dataset.q!
      const held = () => !!$(`#qtbl td[data-q="${q}"] .qchk`)
      const was = held()
      await click(cell)
      expect(held(), 'the tick was taken').toBe(!was)
      await typeFilter('ace')
      expect(drawn('bane')).toBe(false)
      went.length = 0
      await click(document.querySelector('#undoBtn'))
      expect(went, 'Undo, his row hidden: the page goes nowhere').toEqual([])
      expect(outlinedNow()).toEqual([])
      await click(document.querySelector('#redoBtn'))
      expect(went, 'Redo, his row hidden: nor then').toEqual([])
      await click(document.querySelector('#undoBtn'))
      await typeFilter('')
      expect(held(), 'the Undo took the tick back').toBe(was)
      expect(outlinedNow(), 'the filter cleared: the row the Undo changed is outlined').toEqual(['bane'])
      expect(went, 'and the page goes to it once — the last ask\'s trip').toEqual(['bane'])
      await act(async () => { notify() })
      expect(went, 'a later repaint leaves the page alone').toEqual(['bane'])
      await click($('#qSave'))
    } finally {
      off()
    }
  })

  /* THE ONE-FRAME WAIT (the second fix round of 11 Nov 26 — the narrow read's first suspicion). Where the row is drawn by
     an edit of the filter box the trip waits a frame (a browser ends the keystroke by bringing the caret back into view).
     Three things could go wrong inside that frame, each held here with the frames run by hand: the row hidden again
     before the frame runs, a newer ask arriving first, and the page left. */
  const holdFrames = () => {
    const g = globalThis as any
    const raf = g.requestAnimationFrame, caf = g.cancelAnimationFrame
    let n = 0
    const waiting = new Map<number, (t: number) => void>()
    g.requestAnimationFrame = (cb: (t: number) => void) => { waiting.set(++n, cb); return n }
    g.cancelAnimationFrame = (id: number) => { waiting.delete(id) }
    const run = async () => { const cbs = [...waiting.values()]; waiting.clear(); await act(async () => { cbs.forEach(cb => cb(0)) }) }
    return { run, off: () => { g.requestAnimationFrame = raf; g.cancelAnimationFrame = caf } }
  }
  const filterBox = () => $('#qFilter') as HTMLInputElement
  /* his row hidden by the filter, the ask made, then the filter cleared from inside the box: his trip is waiting */
  const askThenClearByTyping = async (id: string) => {
    const { focusQualsRow } = await import('../state/view')
    await typeFilter('ace')
    await act(async () => { focusQualsRow(id); notify() })
    filterBox().focus()
    expect(document.activeElement, 'the filter box is the one being typed in').toBe(filterBox())
    await typeFilter('')
  }

  it('drawn by an edit of the filter box, then hidden again before the waiting frame runs: the ask is kept and makes its one trip when the row is next drawn', async () => {
    const { went, off } = spyTrips()
    const fr = holdFrames()
    try {
      await askThenClearByTyping('bane')
      expect(outlinedNow(), 'his row is drawn and outlined').toEqual(['bane'])
      expect(went, 'the trip waits for its frame').toEqual([])
      await typeFilter('ace')
      await fr.run()
      expect(went, 'hidden again before the frame: the waiting trip finds no row').toEqual([])
      await typeFilter('')
      await fr.run()
      expect(outlinedNow()).toEqual(['bane'])
      expect(went, 'drawn again: the ask was not spent — its one trip').toEqual(['bane'])
      await act(async () => { notify() })
      await fr.run()
      expect(went, 'and only one').toEqual(['bane'])
    } finally {
      filterBox().blur(); fr.off(); off()
    }
  })

  it('a newer ask arriving inside the waiting frame makes its own trip, and the older waiting trip then does nothing', async () => {
    const { focusQualsRow } = await import('../state/view')
    const { went, off } = spyTrips()
    const fr = holdFrames()
    try {
      await askThenClearByTyping('bane')
      expect(went, 'the older ask\'s trip waits for its frame').toEqual([])
      filterBox().blur()
      await act(async () => { focusQualsRow('stiff'); notify() })
      expect(outlinedNow(), 'the newer ask is the one outlined').toEqual(['stiff'])
      expect(went, 'and trips at once').toEqual(['stiff'])
      await fr.run()
      expect(went, 'the older waiting trip does nothing').toEqual(['stiff'])
    } finally {
      filterBox().blur(); fr.off(); off()
    }
  })

  it('the page left and opened again inside the waiting frame: the waiting trip is cancelled with the page', async () => {
    const { went, off } = spyTrips()
    const fr = holdFrames()
    const to = async (page: string) => click($$('.nav a[data-page]').find(a => a.dataset.page === page)!)
    try {
      await askThenClearByTyping('bane')
      expect(went, 'the trip waits for its frame').toEqual([])
      await to('logic')
      expect($('#qtbl'), 'Quals is left').toBeFalsy()
      await to('quals')
      expect(drawn('bane'), 'opened again: his row is there, with no ask').toBe(true)
      expect(outlinedNow()).toEqual([])
      await fr.run()
      expect(went, 'the frame of the page that was left moves nothing').toEqual([])
    } finally {
      fr.off(); off()
    }
  })
})
