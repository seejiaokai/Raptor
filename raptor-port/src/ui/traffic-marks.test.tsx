// @vitest-environment jsdom
/* EACH CHANGED LINE INSIDE THE TRAFFIC WINDOW WEARS ITS AMENDMENT'S MARK — his D3279 (4 Dec 26, restating D3278, his "Go"
   on the drawing page https://claude.ai/artifact/HtoiLoikgpopSF5s4k8ZUK; a removed line a dot in the gap it left). Pinned through the real App and the real window,
   the lines put on with the window's own controls (Add row, typing a line and leaving it, ✕), the day published as a
   scheduler publishes it. The drawing's Monday:
     the Original  T, F, K, H          (transport, fighters, tanker, helo)
     AL1           F → F2, H removed   (the fighters' time moved; the helo line taken off)
     AL2           R added             (a trainer line, by Add row — at the end)
     waiting AL3   T → T2              (the transport's level)
   M1  Edit Schedule, the working copy: T2 dotted (waiting AL3), F2 AL1's colour, no line (older), K plain, the helo's
       kept place AL1's older dot (no box, no ✕ — look only), R AL2's colour and solid line (newest).
   M2  View-only Sched, a member, the issued face (AL2): T plain — the waiting change out of sight (D3141) — the rest as M1.
   M3  Edit Schedule, a look back at AL1: F2 and the helo's place AL1's solid marks (that version's own, the newest — D2970).
   M4  Edit Schedule, a look at the Original: nothing marked.
   M5  a day never published (Tuesday), its traffic changed: nothing marked, the list's markup as before (D3279 point 4).
   M6  a line typed on Edit Schedule and left: it wears the waiting mark at once; the box next to it keeps the keys.
   M7  the Traffic button agrees with the lines: the newest mark the lines carry is the button's.
   M8  View-only Sched, "Working draft — not issued": the working copy's marks, the waiting one dotted (D2982).
   The readers' cases (chat 268's plan red team):
   M9  a commit that moves a removed line's kept place while the boxes stay: the place moves, the boxes are the same
       nodes, never rewritten (the fresh Opus M3, Fable F2/F4).
   M10 a line emptied by typing: its box wears the emptied box's short mark (alemp), dotted while waiting (Opus S4,
       Astra F3, Fable F5); Undo from the top bar with the window open takes every mark off the same box (Opus S6). */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import { DAYS } from '../engine/data'
import { signOf, dayVersions } from '../engine/publish'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { setDayPreview, toggleViewWork } from '../state/view'
import { setAirKey, AIRKEY } from './pops'
import { installGlobalUndo } from '../state/undo-wire'
import { dayDrafts, draftDup, loadVersionToWorkingCopy } from '../engine/drafts'
import { verSeq } from '../engine/verid'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const MON = 0, TUE = 1, WED = 2, THU = 3
const T = '1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H', T2 = '1 X TRANSPORT / WEST HIGH / FL260 / 1300H - 1715H'
const F = '2 X FIGHTER / EAST LOW / 5000-FL150 / 0900H - 1030H', F2 = '2 X FIGHTER / EAST LOW / 5000-FL150 / 0945H - 1100H'
const K = '1 X TANKER / AR NORTH / FL220 / 0930H - 1100H', H = '1 X HELO / RANGE 2 / SFC-1500 / 1000H - 1200H'
const R = '2 X TRAINER / WEST LOW / 3000-8000 / 1400H - 1530H'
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
const closeAir = async () => { await act(async () => { setAirKey(null); notify() }) }
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const openAir = async (week: 'vWeek' | 'eWeek', di: number, gi: number) => {
  await click($(`#${week} [data-air="${di}|${gi}"]`))
  expect(AIRKEY != null && !($('#airpop') as any).hidden, 'the Traffic window is open').toBe(true)
}
const typeLine = async (i: number, v: string) => {
  const b = $(`#airBody [data-airi="${i}"]`) as HTMLInputElement
  b.focus(); b.value = v
  await act(async () => { b.dispatchEvent(new Event('input', { bubbles: true })) })
  await act(async () => { b.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); b.blur() })
}
/* the window's lines as a person meets them, top to bottom: each line's words (or "—" for a removed line's kept place)
   with the mark it wears — `n` waiting (dotted), `c` the newest (solid), `o` older (colour only), '' none */
const rows = () => [...$('#airBody').querySelectorAll(':scope > .airrow, :scope > .airview > div')].map(r => {
  const el = (r.querySelector('input,[data-alc],[data-aln]') || r) as HTMLElement
  const words = el instanceof HTMLInputElement ? el.value : (r.classList.contains('trgone') ? '—' : (r.textContent || '').trim())
  const m = el.dataset.aln ? `n${el.dataset.aln}` : el.dataset.alc ? `${el.dataset.alo ? 'o' : 'c'}${el.dataset.alc}` : ''
  return `${words}|${m}`
})
/* Edit Schedule, an admin: make the wave's list exactly `want` with the window's own controls */
const setLines = async (di: number, gi: number, want: string[]) => {
  await asAdmin(); await goPage('editsched')
  await openAir('eWeek', di, gi)
  while ($$('#airBody [data-airi]').length > want.length) await click($(`#airBody [data-airdel="${$$('#airBody [data-airi]').length - 1}"]`))
  while ($$('#airBody [data-airi]').length < want.length) await click($('#airAdd'))
  for (let i = 0; i < want.length; i++) if (($(`#airBody [data-airi="${i}"]`) as HTMLInputElement).value !== want[i]) await typeLine(i, want[i])
  await closeAir()
}
const removeLine = async (di: number, gi: number, i: number) => {
  await asAdmin(); await goPage('editsched'); await openAir('eWeek', di, gi)
  await click($(`#airBody [data-airdel="${i}"]`)); await closeAir()
}
const publish = async (di: number, first: boolean) => {
  sign(di); await act(async () => { first ? commitSetDayApproved(di, true) : commitPublishALDay(di); notify() })
}

let gi = -1
beforeAll(async () => {
  initStore()
  installGlobalUndo()
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await asAdmin()
  gi = flyWave(MON)
  /* the drawing's Monday, made through the window and published as a scheduler does */
  await setLines(MON, gi, [T, F, K, H]); await publish(MON, true)
  await setLines(MON, gi, [T, F2, K, H]); await removeLine(MON, gi, 3); await publish(MON, false)
  await setLines(MON, gi, [T, F2, K, R]); await publish(MON, false)
  await setLines(MON, gi, [T2, F2, K, R])
  expect(dayVersions(MON).length, 'live, the Original, AL1, AL2').toBe(4)
}, 60_000)   // three publishes and a dozen lines typed through the real window: slow beside other suites
afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })
/* a test that stops early must not leave the next one a look back, the working draft or the window open */
beforeEach(async () => {
  await act(async () => { setAirKey(null); setDayPreview(MON, null); toggleViewWork(MON, false); notify() })
})

describe('[AL-MARK-GAPS] traffic — each changed line inside the Traffic window wears its amendment\'s mark (D3279, restating D3278)', () => {
  it('M1 — Edit Schedule, the working copy: waiting dotted, older colour only, newest solid, the removed line\'s kept place', async () => {
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', MON, gi)
    expect(rows()).toEqual([`${T2}|n3`, `${F2}|o1`, `${K}|`, '—|o1', `${R}|c2`])
    const gone = $('#airBody .trgone')
    expect(gone.querySelector('input'), 'a removed line has no box (D3279, look only)').toBeNull()
    expect(gone.querySelector('[data-airdel]'), 'and no ✕ (D3279, look only)').toBeNull()
    expect($$('#airBody [data-airi]').map(b => b.dataset.airi), 'the boxes still number the lines 0..3').toEqual(['0', '1', '2', '3'])
    await closeAir()
  })
  it('M2 — View-only Sched, a member, the issued face: the waiting change out of sight, the rest marked as issued', async () => {
    await asMember(); await goPage('viewsched'); await openAir('vWeek', MON, gi)
    expect(rows()).toEqual([`${T}|`, `${F2}|o1`, `${K}|`, '—|o1', `${R}|c2`])
    await closeAir()
  })
  it('M8 — View-only Sched, "Working draft — not issued": the working copy\'s marks (D2982)', async () => {
    await asAdmin(); await goPage('viewsched')
    await act(async () => { toggleViewWork(MON, true); notify() })
    await openAir('vWeek', MON, gi)
    expect(rows()).toEqual([`${T2}|n3`, `${F2}|o1`, `${K}|`, '—|o1', `${R}|c2`])
    await closeAir()
    await act(async () => { toggleViewWork(MON, false); notify() })
  })
  it('M3 — Edit Schedule, a look back at AL1: that version\'s own changes are the newest (D2970)', async () => {
    await asAdmin(); await goPage('editsched')
    await act(async () => { setDayPreview(MON, dayVersions(MON)[2]); notify() })
    await openAir('eWeek', MON, gi)
    expect(rows()).toEqual([`${T}|`, `${F2}|c1`, `${K}|`, '—|c1'])
    await closeAir()
    await act(async () => { setDayPreview(MON, null); notify() })
  })
  it('M4 — Edit Schedule, a look at the Original: nothing marked', async () => {
    await asAdmin(); await goPage('editsched')
    await act(async () => { setDayPreview(MON, dayVersions(MON)[1]); notify() })
    await openAir('eWeek', MON, gi)
    expect(rows()).toEqual([`${T}|`, `${F}|`, `${K}|`, `${H}|`])
    await closeAir()
    await act(async () => { setDayPreview(MON, null); notify() })
  })
  it('M5 — a day never published: nothing marked, the list drawn as before (D3279 point 4)', async () => {
    const tg = flyWave(TUE)
    await setLines(TUE, tg, [T, F]); await setLines(TUE, tg, [T2, F])
    await asMember(); await goPage('viewsched'); await openAir('vWeek', TUE, tg)
    expect(rows()).toEqual([`${T2}|`, `${F}|`])
    expect($('#airBody .airview')!.innerHTML, 'byte for byte the list as drawn before marks').toBe(
      `<div><span class="adot"></span>${T2}</div><div><span class="adot"></span>${F}</div>`)
    await closeAir()
  })
  it('M6 — a line typed and left wears the waiting mark at once; the next box keeps the keys', async () => {
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', MON, gi)
    const next = $('#airBody [data-airi="3"]') as HTMLInputElement
    const b = $('#airBody [data-airi="2"]') as HTMLInputElement
    b.focus(); b.value = K + ' X'
    await act(async () => { b.dispatchEvent(new Event('input', { bubbles: true })) })
    await act(async () => { next.focus(); b.dispatchEvent(new FocusEvent('focusout', { bubbles: true })) })
    expect(rows()[2], 'the edited tanker line now waits to go out as AL3').toBe(`${K} X|n3`)
    expect(document.activeElement, 'the box moved to keeps the keys — never redrawn under them').toBe(next)
    await typeLine(2, K)                                         // put it back as it was
    expect(rows()[2], 'back to its issued words: plain again').toBe(`${K}|`)
    await closeAir()
  })
  it('M7 — the Traffic button agrees with the lines: its mark is the newest the lines carry', async () => {
    await asAdmin(); await goPage('editsched')
    const btn = $(`#eWeek [data-air="${MON}|${gi}"]`)
    expect(btn.dataset.aln, 'the working copy: waiting to go out as AL3').toBe('3')
    await asMember(); await goPage('viewsched')
    const vb = $(`#vWeek [data-air="${MON}|${gi}"]`)
    expect([vb.dataset.alc, vb.dataset.alo ?? null], 'the issued face: AL2, the newest').toEqual(['2', null])
  })
  it('M11 — Edit Schedule, a look at a saved plan on a published day: that plan\'s words, nothing marked (D3279 point 4)', async () => {
    await asAdmin(); await goPage('editsched')
    await act(async () => { draftDup(MON); notify() })               // a saved plan of the working copy, marks and all
    const plan = 'd:' + dayDrafts(MON)[0].id
    await act(async () => { setDayPreview(MON, plan); notify() })
    await openAir('eWeek', MON, gi)
    expect(rows()).toEqual([`${T2}|`, `${F2}|`, `${K}|`, `${R}|`])
    expect($$('#airBody .trgone').length, 'no removed line\'s place on a plan').toBe(0)
  })
  it('M9 — a commit that moves a removed line\'s kept place: the place moves, the boxes stay the same nodes', async () => {
    const wg = flyWave(WED)
    await setLines(WED, wg, [K, H]); await publish(WED, true)
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', WED, wg)
    await click($('#airBody [data-airdel="0"]'))                 // ✕ the tanker: its place waits above the helo
    expect(rows()).toEqual(['—|n1', `${H}|`])
    const box = $('#airBody [data-airi="0"]') as HTMLInputElement
    await typeLine(0, K)                                          // the helo's box typed to read the tanker's words
    expect(rows(), 'the tanker stands as issued; the helo\'s line is the one taken off, its place below').toEqual([`${K}|`, '—|n1'])
    expect($('#airBody [data-airi="0"]'), 'the same box, never rewritten').toBe(box)
    await closeAir()
  })
  it('M10 — a line emptied by typing wears the emptied box\'s short mark; Undo with the window open takes the marks off the same box', async () => {
    const tg = flyWave(THU)
    await setLines(THU, tg, [K, H]); await publish(THU, true)
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', THU, tg)
    const box = $('#airBody [data-airi="1"]') as HTMLInputElement
    await typeLine(1, '')
    expect(rows()).toEqual([`${K}|`, '|n1'])
    expect(box.classList.contains('alemp'), 'the emptied box draws the short mark (D3018)').toBe(true)
    await click($('#undoBtn'))
    expect(AIRKEY != null, 'the window stays open through Undo').toBe(true)
    expect(rows()).toEqual([`${K}|`, `${H}|`])
    const b2 = $('#airBody [data-airi="1"]') as HTMLInputElement
    expect([b2.classList.contains('alemp'), b2.hasAttribute('data-aln'), b2.hasAttribute('data-alp'), b2.hasAttribute('title')],
      'no mark left behind on the box').toEqual([false, false, false, false])
    await closeAir()
  })
  /* the walk's W6b (4 Dec 26, his iPhone's order): a tapped button takes no keys on an iPhone, so Undo is pressed with a
     box still holding them, and the box the list is redrawn over fires no blur. The rows were laid out from the list as
     last committed — the edit Undo had just taken back — so the line put back wore the waiting mark until a reopen. */
  it('M12 — Undo pressed while a box still has the keys: the line put back is plain at once, and stays plain', async () => {
    const tg = flyWave(THU)                                      // M10 left it published as [K, H], nothing waiting
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', THU, tg)
    expect(rows()).toEqual([`${K}|`, `${H}|`])
    await typeLine(0, K + ' X')
    expect(rows()[0]).toBe(`${K} X|n1`)
    const b = $('#airBody [data-airi="1"]') as HTMLInputElement
    b.focus(); b.value = H + ' HALFW'
    await act(async () => { b.dispatchEvent(new Event('input', { bubbles: true })) })
    await click($('#undoBtn'))                                   // the keys never left the helo's box
    expect(rows()[0], 'the tanker back to its issued words, plain').toBe(`${K}|`)
    const b1 = $('#airBody [data-airi="1"]') as HTMLInputElement
    b1.focus()                                                    // a box taken again, the window repainted under it
    await act(async () => { notify() })
    expect(rows()[0], 'still plain on the next repaint while a box has the keys').toBe(`${K}|`)
    b1.blur(); await closeAir()
  })
  /* the fresh Opus code read's F2 (4 Dec 26): a version without the wave read as an empty list, so a wave taken off by
     one amendment and brought back later (an older version loaded, a saved plan switched in — the wave keeps its hidden
     id) wore every old line as a removed place above the same lines marked new — the plan's rule is "a wave absent from
     a version is all-new when it appears" */
  it('M13 — a wave taken off by one amendment and brought back: its lines all new, no removed places', async () => {
    const tg = flyWave(THU), rid = DAYS[THU].waves[tg].rid
    expect(DAYS[THU].waves[tg].traffic).toEqual([K, H])
    await asAdmin(); await goPage('editsched')
    await click($(`#eWeek .day[data-day="${THU}"] .dt.sb-open`))
    await click($(`#sbBoard [data-gdel="${THU}.${tg}"]`))
    await click($('#sbDone'))
    await publish(THU, false)                                       // AL1 goes out without the wave
    const orig = (dayVersions(THU) as any[]).find(v => v !== 'live' && verSeq(String(v)) === 0)
    await act(async () => { loadVersionToWorkingCopy(THU, orig); notify() })
    const back = DAYS[THU].waves.findIndex((w: any) => w && w.rid === rid)
    expect(back, 'the wave is back, its hidden id kept').toBeGreaterThanOrEqual(0)
    expect($(`#eWeek [data-air="${THU}|${back}"]`).dataset.aln, 'the button agrees: waiting to go out as AL2').toBe('2')
    await openAir('eWeek', THU, back)
    expect(rows()).toEqual([`${K}|n2`, `${H}|n2`])
    await closeAir()
  })
  /* the fresh Opus code read's F3 (4 Dec 26; older than D3278, made visible by it): on his iPhone a tapped Done takes no
     keys and the box it closes fires no blur, so a line typed and closed straight away was never committed — its words
     sat in the day with no change recorded (the button plain, no Undo step, nothing saved until another change), while
     the lines, worked out from the day, now showed it waiting */
  it('M14 — Done pressed while a box still has the keys: the line is committed, the button and the lines agree', async () => {
    await publish(THU, false)                                       // AL2 out: nothing waiting on Thursday
    const tg = DAYS[THU].waves.findIndex((w: any) => w && (w.traffic || []).length === 2)
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', THU, tg)
    expect($(`#eWeek [data-air="${THU}|${tg}"]`).dataset.aln, 'nothing waiting to start').toBeUndefined()
    const b = $('#airBody [data-airi="0"]') as HTMLInputElement
    b.focus(); b.value = K + ' Y'
    await act(async () => { b.dispatchEvent(new Event('input', { bubbles: true })) })
    await click($('#airDone'))                                      // the keys never left the box
    expect(AIRKEY, 'the window closed').toBe(null)
    expect($(`#eWeek [data-air="${THU}|${tg}"]`).dataset.aln, 'the button: waiting to go out as AL3').toBe('3')
    await openAir('eWeek', THU, tg)
    expect(rows()[0]).toBe(`${K} Y|n3`)
    await closeAir()
  })
  /* his D3279 (4 Dec 26, "i mean 2 dots"): two lines removed from one gap are two dots side by side, in their order —
     each removed line's place carries its position in its run (--trk, 0, 1, …), and every one after the first is a
     `trrun`, which in the read list shares the first's thin row. The stylesheet draws the rest (traffic-gone-row-css). */
  it('M15 — two lines removed from one gap: two dots side by side, in order, on Edit Schedule and the working draft (D3279)', async () => {
    await removeLine(MON, gi, 2)                                    // the tanker: its gap already holds the helo's dot
    const runs = (sel: string) => $$(sel).map(g => `${g.style.getPropertyValue('--trk')}${g.classList.contains('trrun') ? 'r' : ''}`)
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', MON, gi)
    expect(rows()).toEqual([`${T2}|n3`, `${F2}|o1`, '—|n3', '—|o1', `${R}|c2`])
    expect(runs('#airBody > .trgone'), 'the tanker\'s dot first, the helo\'s beside it').toEqual(['0', '1r'])
    await typeLine(0, T)                                            // a commit re-lays the rows in place: the run kept
    expect(runs('#airBody > .trgone')).toEqual(['0', '1r'])
    await closeAir()
    await goPage('viewsched')
    await act(async () => { toggleViewWork(MON, true); notify() })
    await openAir('vWeek', MON, gi)
    expect(runs('#airBody .airview > .trgone')).toEqual(['0', '1r'])
    await closeAir()
    await act(async () => { toggleViewWork(MON, false); notify() })
  })
  /* the round 2 code read's F4 (chat 281, 5 Dec 26): M15's commit changes a mark but never moves the dots, so the in-place
     re-lay that takes a run out and puts it back between other rows (trPaintInPlace, its run places) was never reached */
  it('M16 — a commit that moves a run of two dots re-lays them in place, the run places kept (D3279)', async () => {
    const tg = flyWave(WED)
    /* M9 may already have published Wednesday: the four lines then go out as its next amendment, so they are the issued
       list either way and the two removals below are the waiting ones */
    const out = (dayVersions(WED) as any[]).some(v => v !== 'live')
    await setLines(WED, tg, ['A', 'B', 'C', 'D']); await publish(WED, !out)
    await removeLine(WED, tg, 3); await removeLine(WED, tg, 2)
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', WED, tg)
    const runs = () => $$('#airBody > .trgone').map(g => `${g.style.getPropertyValue('--trk')}${g.classList.contains('trrun') ? 'r' : ''}`)
    const order = () => [...$('#airBody')!.children].map(c => (c.classList.contains('trgone') ? '-' : '|')).join('')
    expect(order(), 'two waiting dots at the foot').toBe('||--'); expect(runs()).toEqual(['0', '1r'])
    const box0 = $('#airBody [data-airi="0"]')
    await typeLine(1, 'D')
    expect(order(), 'the two dots now stand between A and D').toBe('|--|')
    expect(runs(), 'their run places re-laid in place').toEqual(['0', '1r'])
    expect($('#airBody [data-airi="0"]'), 'the boxes were never rewritten').toBe(box0)
    await closeAir()
  })
  /* his round 3 answers (5 Dec 26, "All as recommended"): D3333 — with every line removed the words saying nothing is
     booked still show under the dots; D3335 — the typing list's words are "No traffic booked. Add a row." (the dots'
     place: traffic-gone-row-css.test.ts); D3334 — the dot alone says a line went: no hover words on it */
  it('M17 — every line removed: the dots, then the words under them, on Edit Schedule and on View-only; no words on a dot (D3333, D3334, D3335)', async () => {
    const di = TUE, tg = flyWave(di)                                // the last test, so M5's day never published is done with
    const out = (dayVersions(di) as any[]).some(v => v !== 'live')
    await setLines(di, tg, [K, H]); await publish(di, !out)
    await removeLine(di, tg, 1); await removeLine(di, tg, 0)
    await asAdmin(); await goPage('editsched'); await openAir('eWeek', di, tg)
    expect(rows().map(r => r.replace(/\|n\d+$/, '|waiting')), 'two waiting dots, no line').toEqual(['—|waiting', '—|waiting'])
    const hint = [...$('#airBody').children].at(-1) as HTMLElement
    expect(hint.textContent, 'the typing list\'s words (D3335)').toBe('No traffic booked. Add a row.')
    expect($$('#airBody .trgone [title]'), 'no hover words on a dot (D3334)').toEqual([])
    await closeAir()
    await publish(di, false)
    await asMember(); await goPage('viewsched'); await openAir('vWeek', di, tg)
    expect($$('#airBody .airview > .trgone').length, 'two dots, filled once out').toBe(2)
    expect(($('#airBody .airview').lastElementChild as HTMLElement).textContent, 'the words still under the dots (D3333)').toBe('No traffic booked.')
    expect($$('#airBody .trgone [title]'), 'no hover words on a dot (D3334)').toEqual([])
    await closeAir()
  })
})
