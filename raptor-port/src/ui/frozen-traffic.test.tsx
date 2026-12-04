// @vitest-environment jsdom
/* A FROZEN FACE'S TRAFFIC WINDOW READS THE VERSION ON SCREEN ([TRAFFIC-FROZEN], his D3141, 3 Dec 26 — "Yes fix").
   The Traffic button beside a wave's name opened a window that read the LIVE working copy whatever the page drew: on a
   published day View-only Sched's "as issued" face handed a member the traffic a scheduler had typed for the next
   amendment and not yet published; a wave added in front of it in the working copy made issued "WAVE 1"'s button open
   another wave's list; and on Edit Schedule a look at an older version opened the EDITING window over the live day.
   Found by the [SEL-JUMP] plan's red team (fresh Opus, finding 1). Pinned here through the real App and the real button:
     T1  a member, the issued face, the working copy's traffic changed → the window lists the ISSUED line;
     T2  a wave added in front of it on the working copy → the issued wave's own list, under its own name;
     T3  an admin on View-only's "Working draft — not issued" → the working copy's line (that face is live);
     T4  an admin on Edit Schedule's working copy → the live line, typing boxes and all (unchanged);
     T5  an admin on Edit Schedule's look at the Original → the Original's line, read only — no typing box, no ✕, no
         Add row, no Done (his D3163, question T1 answered A; the window as View-only draws it);
     T6  the version gone while the window is open (an unpublish) → the window closes;
     T7–T9 the face behind an open window turned live ↔ a look back, or View-only's issued ↔ working draft → it closes
         (chat 240's code reads: Fable F1, the fresh Opus's finding 1);
     T10 a member on View-only looking at a saved plan of a day not yet published → that plan's line, read only, never
         the plan in use's (his D3172, question T2 answered A).
   Red on `main` (T1, T2, T5): the window read DAYS[di] by the wave's place. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import { DAYS } from '../engine/data'
import { signOf, setDayApproved, dayCurVer, dayApproved } from '../engine/publish'
import { setDayPreview, toggleViewWork, VWORK } from '../state/view'
import { commitUnpublish } from '../state/sched-commit'
import { AIRKEY, setAirKey } from './pops'
import { dayDrafts, curDraftId, draftDup } from '../engine/drafts'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const MON = 0
let host: HTMLDivElement
let root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
const goPage = async (p: string) => click($$('.nav a[data-page]').find(a => a.dataset.page === p)!)
const asAdmin = async () => { await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() }) }
const asMember = async () => { await act(async () => { setSession({ user: 'us', role: 'main' }); notify() }) }
const flyWave = (di: number) => DAYS[di].waves.findIndex((w: any) => w && !w.sa)
const airOpen = () => AIRKEY != null && !($('#airpop') as any).hidden
const closeAir = async () => { await act(async () => { setAirKey(null); notify() }) }
/* what the window lists, read the way a person reads it: the typing boxes' values, or the plain list's lines */
const listed = () => {
  const boxes = $$('#airBody [data-airi]') as HTMLInputElement[]
  if (boxes.length) return boxes.map(b => b.value)
  /* the lines only: a removed line's kept place (D3278) is a row with no words, not a line (the fresh Opus S7) */
  return $$('#airBody .airview > div:not(.trgone)').map(d => (d.textContent || '').trim())
}
const editable = () => !!$('#airBody [data-airi]') || !!$('#airAdd') || !!$('#airDone') || !!$('#airBody [data-airdel]')
const title = () => ($('#airTitle')?.textContent || '').trim()
/* a line typed and left, as a person does it on Edit Schedule (each key into the list, then the box left: its blur saves) */
const typeLine = async (i: number, v: string) => {
  const b = $(`#airBody [data-airi="${i}"]`) as HTMLInputElement
  b.focus(); b.value = v
  await act(async () => { b.dispatchEvent(new Event('input', { bubbles: true })) })
  await act(async () => { b.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); b.blur() })
}
const openAir = async (week: 'vWeek' | 'eWeek', gi: number) => {
  await click($(`#${week} [data-air="${MON}|${gi}"]`))
  expect(airOpen(), 'the Traffic window is open').toBe(true)
}
/* Edit Schedule, an admin: put ONE line on the wave through the window, as a scheduler does */
const setLineOnEdit = async (gi: number, v: string) => {
  await asAdmin(); await goPage('editsched')
  await openAir('eWeek', gi)
  if (!$('#airBody [data-airi="0"]')) await click($('#airAdd'))
  await typeLine(0, v)
  await closeAir()
}
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }

beforeAll(async () => {
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await asAdmin()
})
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})

describe('[TRAFFIC-FROZEN] the Traffic window reads the version on screen (D3141)', () => {
  let gi = -1
  beforeEach(async () => {
    await closeAir()
    gi = flyWave(MON)
    expect(gi, 'Monday has a flying wave').toBeGreaterThanOrEqual(0)
  })

  it('T1 — a member on the issued face reads the ISSUED traffic, not the working copy\'s', async () => {
    await setLineOnEdit(gi, 'ISSUED LINE')
    sign(MON); await act(async () => { setDayApproved(MON, true); notify() })
    expect(dayApproved(MON), 'Monday is published').toBeTruthy()
    await setLineOnEdit(gi, 'UNPUBLISHED LINE')
    expect(DAYS[MON].waves[gi].traffic, 'the working copy holds the new line').toEqual(['UNPUBLISHED LINE'])

    await asMember(); await goPage('viewsched')
    expect(VWORK.has(MON), 'the member is on the issued face').toBe(false)
    await openAir('vWeek', gi)
    expect(listed(), 'the issued line, never the unpublished one').toEqual(['ISSUED LINE'])
    expect(editable(), 'a plain read-only list').toBe(false)
  })

  it('T2 — a wave added in front on the working copy: the issued button still opens the issued wave', async () => {
    const label = DAYS[MON].waves[gi].label
    /* the working copy gains a wave in front (a copy of it, with its own traffic) — the issued day does not */
    await act(async () => {
      const w = structuredClone(DAYS[MON].waves[gi]); delete w.rid; w.label = 'INSERTED WAVE'; w.traffic = ['INSERTED LINE']
      DAYS[MON].waves.splice(gi, 0, w); notify()
    })
    try {
      await asMember(); await goPage('viewsched')
      await openAir('vWeek', gi)
      expect(title(), 'the issued wave\'s own name').toBe(`Traffic · ${label || ''}`)
      expect(listed(), 'the issued wave\'s own line').toEqual(['ISSUED LINE'])
    } finally {
      /* put the working copy back as it was, so the later tests read one wave in that place */
      await closeAir()
      await act(async () => { DAYS[MON].waves.splice(gi, 1); notify() })
    }
  })

  it('T3 — View-only\'s "Working draft — not issued" stays live', async () => {
    await asAdmin(); await goPage('viewsched')
    await act(async () => { toggleViewWork(MON, true); notify() })
    await openAir('vWeek', gi)
    expect(listed(), 'the working copy\'s line').toEqual(['UNPUBLISHED LINE'])
    expect(editable(), 'read only on View-only Sched (D1647)').toBe(false)
    await closeAir()
    await act(async () => { toggleViewWork(MON, false); notify() })
  })

  it('T4 — Edit Schedule\'s working copy stays live and editable', async () => {
    await asAdmin(); await goPage('editsched')
    await openAir('eWeek', gi)
    expect(listed(), 'the working copy\'s line').toEqual(['UNPUBLISHED LINE'])
    expect(editable(), 'an admin types here').toBe(true)
  })

  it('T5 — Edit Schedule\'s look at the Original: its line, read only', async () => {
    await asAdmin(); await goPage('editsched')
    const ver = dayCurVer(MON)
    expect(ver, 'Monday has a published version').toBeTruthy()
    await act(async () => { setDayPreview(MON, ver); notify() })
    await openAir('eWeek', gi)
    expect(listed(), 'the Original\'s line').toEqual(['ISSUED LINE'])
    expect(editable(), 'no typing box, ✕, Add row or Done on a frozen version').toBe(false)
    await closeAir()
    await act(async () => { setDayPreview(MON, null); notify() })
  })

  /* THE WINDOW FOLLOWS THE FACE BEHIND IT (the code reads of chat 240: Fable F1 and the fresh Opus's finding 1). The window
     does not hold the keys, so with it open the day behind it can turn from live to a look back or the reverse — the
     plans selector by the keys, the top bar's Undo of a switch, View-only's working-draft choice. Before, the window kept
     the version it was opened on: an EDITING window stayed up over a face that read "read-only", typing landing on the
     working copy, and a read-only list of one version stayed over a face showing another. Now it closes, as the ALL
     AVAIL window does when its version stops being the one shown (state/view.ts prunePreviews). */
  it('T7 — Edit Schedule: the editing window open, the day turned to a look back → the window closes', async () => {
    await asAdmin(); await goPage('editsched')
    await openAir('eWeek', gi)
    expect(editable(), 'the live editing window').toBe(true)
    await act(async () => { setDayPreview(MON, dayCurVer(MON)); notify() })
    await act(async () => { notify() })
    expect(airOpen(), 'no editing window over a read-only look').toBe(false)
    await act(async () => { setDayPreview(MON, null); notify() })
  })

  it('T8 — Edit Schedule: a look\'s read-only window open, the day back to live → the window closes', async () => {
    await asAdmin(); await goPage('editsched')
    await act(async () => { setDayPreview(MON, dayCurVer(MON)); notify() })
    await openAir('eWeek', gi)
    expect(listed(), 'the issued line, read only').toEqual(['ISSUED LINE'])
    await act(async () => { setDayPreview(MON, null); notify() })
    await act(async () => { notify() })
    expect(airOpen(), 'no read-only list of another version over the live day').toBe(false)
  })

  it('T9 — View-only: the issued window open, "Working draft" chosen → closes; and the reverse', async () => {
    await asMember(); await goPage('viewsched')
    await openAir('vWeek', gi)
    expect(listed()).toEqual(['ISSUED LINE'])
    await act(async () => { toggleViewWork(MON, true); notify() })
    await act(async () => { notify() })
    expect(airOpen(), 'the issued list closes when the face turns to the working draft').toBe(false)
    await openAir('vWeek', gi)
    expect(listed(), 'the working draft\'s own line').toEqual(['UNPUBLISHED LINE'])
    await act(async () => { toggleViewWork(MON, false); notify() })
    await act(async () => { notify() })
    expect(airOpen(), 'the working draft\'s list closes when the face turns back to the issued day').toBe(false)
  })

  it('T6 — the version gone while the window is open: the window closes', async () => {
    await asMember(); await goPage('viewsched')
    await openAir('vWeek', gi)
    expect(listed()).toEqual(['ISSUED LINE'])
    await asAdmin()
    await act(async () => { commitUnpublish(MON); notify() })
    await act(async () => { notify() })
    expect(dayApproved(MON), 'Monday is no longer published').toBeFalsy()
    /* closed outright — never left open on the working copy's line (Astra's and the fresh Opus's reads: the old check
       passed with the window still open on the unpublished line) */
    expect(airOpen(), 'the window has closed').toBe(false)
    expect($('#airpop')?.textContent || '', 'no unpublished line anywhere in the window').not.toContain('UNPUBLISHED LINE')
  })

  /* his D3172 ("T2 A", 3 Dec 26): on a day not yet published, a member looking at a saved plan on View-only Sched
     reads THAT plan's traffic — the plan on screen — never the plan in use. Monday is unpublished after T6. */
  it('T10 — View-only, a day not yet published: a look at a saved plan reads that plan\'s traffic, read only (D3172)', async () => {
    expect(dayApproved(MON), 'Monday is not published').toBeFalsy()
    await setLineOnEdit(gi, 'PLAN A LINE')
    await act(async () => { draftDup(MON); notify() })          // Plan A saved as it stands; Plan B is the plan in use
    await setLineOnEdit(gi, 'PLAN B LINE')
    const planA = 'd:' + dayDrafts(MON)[0].id
    expect(curDraftId(MON), 'Plan B is the plan in use').not.toBe(dayDrafts(MON)[0].id)

    await asMember(); await goPage('viewsched')
    const sel = () => $(`#vWeek select[data-dver="${MON}"]`) as unknown as HTMLSelectElement
    await act(async () => { const s = sel(); s.value = planA; s.dispatchEvent(new Event('change', { bubbles: true })) })
    expect($(`#vWeek .day[data-day="${MON}"] .dprev-bar`)?.textContent || '', 'the member is looking at Plan A').toContain('Viewing Plan A')
    await openAir('vWeek', gi)
    expect(listed(), 'the plan on screen, never the plan in use').toEqual(['PLAN A LINE'])
    expect(editable(), 'read only').toBe(false)

    await act(async () => { const s = sel(); s.value = 'live'; s.dispatchEvent(new Event('change', { bubbles: true })) })
    await act(async () => { notify() })
    expect(airOpen(), 'Plan A\'s list closes when the face turns to the plan in use').toBe(false)
    await openAir('vWeek', gi)
    expect(listed(), 'the plan in use, once it is the one on screen').toEqual(['PLAN B LINE'])
  })
})
