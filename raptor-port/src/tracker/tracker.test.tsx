// @vitest-environment jsdom
/* The Tracker tab's seam into Raptor (7 Sep 26, the Tracker merge).
   What this pins that the vendored smoke suite (scripts/tracker/smoke.mjs)
   cannot see, because it always drives as the admin:
   · the Tracker reads NO role — admin and member have the same access
     authority, the File menu (Import, Export) included (owner, 23 Sep 26 —
     D121, superseding the 7 Sep "except the file portion which is admin
     only"): a member login, a logout and the admin's view-as flip change
     nothing the Tracker draws or allows;
   · the seam Raptor still uses is the login SESSION (tracker/role.js, called
     from state/store.ts resetSession) — retest.test.tsx F10 pins what it ends;
   · role.js stays import-free so Raptor reaches it WITHOUT loading the chart
     engine — a regression there would put ~280 KB of syllabus data back into
     Raptor's first download; the seam test guards that by construction. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { getPeople, setPeople, setWhoami } from './people.js'
import { projectForTracker, wireTrackerPeople } from './peoplewire'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { storage } from './storage.js'
import Header from './components/Header.jsx'
import ArrangeTools from './components/ArrangeTools.jsx'
import SidePanel from './components/SidePanel.jsx'
import { DlgModal } from './components/Modals.jsx'
import { initStore, notify as raptorNotify, resetSession } from '../state/store'
import { PEOPLE } from '../engine/people'
import { homeUnitOf, unitPeople, rosterToday } from '../engine/roster'
import { storageUnit } from './storage.js'
import { myUnit } from '../state/perms'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { useSyncExternalStore } from 'react'
import { GEAR_INNER, RESET_INNER } from '../ui/glyphs'
import { drawnAs } from '../testing/drawn'
import { answered, putEvents } from '../test-support/trk-put-events'
/* a stored student list or course list read back as the Tracker reads it ([DB-READINESS] group A, phase 5b — D462: they
   are stored one row per enrolment / course now, so a raw read of the old key finds nothing) — the doorway's shape */
const rec = async (k: string) => { const v = await (core as any).storedRecordForTests(k); return v == null ? null : { key: k, value: v } }

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const $ = (sel: string) => document.querySelector(sel)

describe('D121 — the Tracker reads no role: admin and member have the same access (owner, 23 Sep 26)', () => {
  beforeEach(() => { initStore() })

  it('a member grades, edits and manages — the pop-up and the editors open', () => {
    resetSession({ user: 'us', role: 'main' })
    core.openPop('ST-01', { clientX: 10, clientY: 10 })
    expect(core.pop).toEqual({ id: 'ST-01', x: 10, y: 10 })
    core.closePop()
    core.openInfo('ST-01'); expect(core.infoId).toBe('ST-01'); core.closeInfo?.()
    core.openOrdCrew(); expect(core.ordMode).toBe('crew'); core.closeOrd?.()
    /* a student is an enrolment id since 10 Sep 26; this runs before the chart
       engine boots, so there is no roster to look one up on — the point of the
       check is that the panel opens for a member, whoever it is opened on */
    core.openLullCopy('sSTUDENTA'); expect(core.lullCopy).toEqual({ from: 'sSTUDENTA', picked: [] }); core.closeLullCopy()
  })

  it('Export opens for a member exactly as for the admin', () => {
    resetSession({ user: 'us', role: 'main' })
    core.openCopy()
    expect(core.copyOpen, 'a member opens Export').toBe(true)
    core.closeCopy()
    resetSession({ user: 'ad', role: 'admin' })
    core.openCopy()
    expect(core.copyOpen, 'so does the admin').toBe(true)
    core.closeCopy()
  })

  /* (the admin's view-as-member flip this used to walk is gone — [ACCOUNTS], D166 (3),
     26 Sep 26: every account is one person with one role; the Tracker's D121 "same access"
     is pinned by the two tests above) */

  it('no entry point reads a role any more — the old admin lock is gone from the code', () => {
    const src = readFileSync(join(__dirname, 'app/core.js'), 'utf8')
    expect(src).not.toMatch(/if \(fileLocked\)/)
    expect(src).not.toMatch(/export let fileLocked/)
    expect((core as any).fileLocked).toBeUndefined()
  })
})

describe('the header: one bar for every login (D121 — it hid the File menu from a member until 23 Sep 26)', () => {
  const render = async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    await act(async () => { createRoot(host).render(<Header />) })
    return host
  }
  beforeEach(() => { document.body.innerHTML = '' })

  const EVERYONE = ['activeSel', 'showAllBtn', 'hSearchBtn', 'courseSel', 'courseMenuBtn', 'sylSel', 'sylMenuBtn', 'arrangeBtn', 'detailsBtn', 'saveStat']

  /* [UNDO-TOPBAR] (D347, D349 (2)): the Tracker's ↶ ↷ are the app's top bar's (ui/Shell.tsx UndoPair, through
     undo-bridge.js), never its own bar's. The bar used to draw its own pair whenever nothing had told it the app hosts it
     — the standalone Tracker's way, retired with [TRK-STANDALONE-LEFTOVERS] (D1538, 5 Nov 26) — so a bar drawn on its
     own, as here, now draws none */
  it('the bar draws no Undo / Redo pair of its own — the top bar carries it', async () => {
    resetSession({ user: 'ad', role: 'admin' })
    await render()
    expect($('#trUndoBtn')).toBeNull(); expect($('#trRedoBtn')).toBeNull()
  })

  it('admin: every control including the File menu', async () => {
    resetSession({ user: 'ad', role: 'admin' })
    await render()
    for (const id of [...EVERYONE, 'fileMenuBtn']) expect($('#' + id), id).toBeTruthy()
  })

  /* D121 (owner, 23 Sep 26): the same bar for a member — it hid the File menu
     from 7 Sep until this ruling */
  it('member: every control, the File menu (Import, Export) included', async () => {
    resetSession({ user: 'us', role: 'main' })
    await render()
    for (const id of [...EVERYONE, 'fileMenuBtn', 'importFileBtn', 'exportBtn']) expect($('#' + id), id).toBeTruthy()
    resetSession({ user: 'ad', role: 'admin' })
  })

  /* 9 Sep 26 (owner: "I thought it should be auto synced … isn't it
     duplicating"): the file is a format, not a store. The Save button watches
     flow edits only and the File menu is three one-way moves. */
  it('the File menu is ONE Import and ONE Export — nothing binds or names a file', async () => {
    await render()
    for (const id of ['importFileBtn', 'exportBtn']) expect($('#' + id), id).toBeTruthy()
    for (const id of ['openFileBtn', 'saveCopyBtn', 'importSylBtn', 'restoreBtn', 'openFileName', 'lastSaved', 'optCharts', 'optStudents'])
      expect($('#' + id), id + ' is gone').toBeNull()
  })

  /* 9 Sep 26 reorder (owner): the wide "Course ▾" / "Syllabus ▾" menus became ✎
     pencils beside their dropdowns; the standalone Edit button folded into the
     Syllabus pencil as its first item; Details mode became a compact ⓘ icon. */
  it('Edit chart folds into the Syllabus pencil; Course/Syllabus are ✎ icons; Details is an ⓘ icon', async () => {
    await render()
    /* Edit chart layout is the FIRST item inside the Syllabus pencil menu... */
    const sylPanel = $('#sylMenuPanel')!
    expect(sylPanel, 'syllabus menu panel exists').toBeTruthy()
    expect(sylPanel.querySelector('button')!.id, 'first item is Edit chart').toBe('arrangeBtn')
    /* ...and NOT a bar control any more */
    const bar = document.querySelector('header .controls')!
    expect([...bar.children].some(e => (e as HTMLElement).id === 'arrangeBtn'), 'arrange is not a bar button').toBe(false)
    /* the menu buttons are pencils, the info toggle a lone info mark — the app's line icons since D1132 (21 Oct 26),
       never a typed character (an iPhone draws some as coloured emoji) */
    for (const id of ['#courseMenuBtn', '#sylMenuBtn', '#detailsBtn', '#barHideBtn']) {
      expect($(id)!.querySelector('svg.trkglyph'), `${id} wears a line icon`).toBeTruthy()
      expect($(id)!.textContent!.trim(), `${id} carries no typed mark`).toBe('')
    }
  })

  it('D1132: Show All, File and the view tabs wear the line icons, and no typed mark is left on them', async () => {
    await render()
    expect($('#showAllBtn')!.querySelector('svg.trkglyph')).toBeTruthy()
    expect($('#showAllBtn')!.textContent!.trim()).toBe('Show All')
    expect($('#fileMenuBtn')!.querySelector('svg.trkglyph')).toBeTruthy()
    expect($('#fileMenuBtn')!.textContent!.replace(/\s+/g, ' ').trim()).toBe('File ▾')
    /* D1134 (21 Oct 26 — his solid pencil, tip at the bottom right, D1133): the Tracker's pencil is the app's one pencil,
       a filled drawing turned -45° (cap up-left, tip down-right) — the same shapes as ui/pen.ts PEN_INNER, which the
       Tracker draws through the app's PenIcon ([TRK-KEPT-COPIES], 8 Nov 26 — no copy of its own any more) */
    const g = $('#courseMenuBtn')!.querySelector('svg.trkpen g')!
    expect(g.getAttribute('transform'), 'turned so the tip points to the bottom right').toBe('rotate(-45 12 12)')
    expect(g.getAttribute('fill'), 'solid, not a line drawing').toBe('currentColor')
    const shapes = (s: string) => [...s.matchAll(/<(rect|path)\b[^>]*?\/?>/g)].map(m => m[0].replace(/\s*\/?>$/, '').replace(/\s+/g, ' '))
    const pen = readFileSync(join(__dirname, '../ui/pen.ts'), 'utf8')
    expect(shapes(g.innerHTML), 'the same shapes as the app\'s one pencil').toEqual(shapes(pen))
    /* (the phone's view tabs are App's, not the bar's — the walk, scripts/handpass/cr2-walk.mjs, checks their box) */
    const typed = /[✎ⓘ☰⇪⌃⌄🗺]/u
    for (const sel of ['#courseMenuBtn', '#sylMenuBtn', '#detailsBtn', '#showAllBtn', '#fileMenuBtn', '#barHideBtn'])
      expect(typed.test($(sel)!.textContent!), `${sel} has no typed mark`).toBe(false)
  })

  it('D1134, D1135: the menus\' items and the Students card wear drawn icons — no typed ✎ ⇅ ⧉ 🗑 ⇪ ⤓ or × left on them', async () => {
    await render()
    const typed = /[✎✏⇅⧉🗑⇪⤓×]/u
    const items: [string, string][] = [['#renCourse', 'trkpen'], ['#ordCourse', 'trkglyph'], ['#delCourse', 'trkglyph'],
      ['#arrangeBtn', 'trkpen'], ['#dupSyl', 'trkglyph'], ['#renSyl', 'trkpen'], ['#ordSyl', 'trkglyph'], ['#delSyl', 'trkglyph'],
      ['#importFileBtn', 'trkglyph'], ['#exportBtn', 'trkglyph']]
    /* the Students card (its ⇅ Reorder, each name's pencil and ✕) is the side panel's, not drawn by this render — its
       source is checked here, its screen by the walk (scripts/handpass/cr3-walk.mjs) */
    const side = readFileSync(join(__dirname, 'components/SidePanel.jsx'), 'utf8')
    expect(side, 'Reorder wears the drawn arrows').toMatch(/<ReorderGlyph \/> Reorder<\/button>/)
    /* the rename pencil is a real button since 31 Oct 26 too (drag-through — see the dragScroll test at the end of this file) */
    expect(side, 'a name\'s rename is the solid pencil').toMatch(/className="ren trbtn"[^\n]*?><PenGlyph solo \/><\/button>/)
    /* the remove ✕ is a real button since 31 Oct 26 (React Doctor's clean-up — the keyboard reaches it; `.trbtn` keeps its look) */
    expect(side, 'a name\'s remove is the drawn ✕').toMatch(/className="x trbtn"[^\n]*?><XGlyph \/><\/button>/)
    for (const [sel, cls] of items) {
      const b = $(sel)!
      expect(b, sel + ' is there').toBeTruthy()
      expect(b.querySelector('svg.' + cls), sel + ' wears its drawn icon').toBeTruthy()
      expect(typed.test(b.textContent!), sel + ' has no typed mark').toBe(false)
    }
    for (const chip of document.querySelectorAll('.chips .chip')) {
      expect(chip.querySelector('.ren svg.trkpen'), 'each student\'s rename is the solid pencil').toBeTruthy()
      expect(chip.querySelector('.x svg.trkglyph'), 'each student\'s remove is the drawn ✕').toBeTruthy()
      expect(typed.test(chip.textContent!), 'no typed mark on a student').toBe(false)
    }
  })

  it('D1705, D1707: Edit chart layout\'s tools, the lull\'s Copy to… and ×, and the flex gear wear drawn marks — none typed', async () => {
    await render()
    /* the chart's tools are App's, under the bar — drawn here beside it */
    const tHost = document.createElement('div')
    document.body.appendChild(tHost)
    await act(async () => { createRoot(tHost).render(<ArrangeTools />) })
    /* round 4 of the consistency look (5 Nov 26 — "all as recommended"): each tool a mark in the app's line style, Merge and
       Unmerge their words alone (no look-alike of ✕ or a hop), the lull's two the Tracker's own copy and ✕ */
    const tools = [...document.querySelectorAll('#arrTools > button')] as HTMLElement[]
    expect(tools.length, 'the tools are drawn').toBeGreaterThan(15)
    const typed = /[✋▣→🗑╱❐✕⌢➤⤢↺📋⧉×]/u
    for (const b of tools) expect(typed.test(b.textContent!), `"${b.textContent}" has no typed mark`).toBe(false)
    const named = (w: string) => tools.find(b => b.textContent!.trim() === w)
    for (const w of ['Move', 'Select', 'Connect', 'Delete', 'Text', 'Line', 'Edit lines', 'Arrow', 'Select all', 'Fit', 'Reset layout'])
      expect(named(w)?.querySelector('svg.trkglyph'), `${w} wears its drawn mark`).toBeTruthy()
    expect(tools.filter(b => /edit events/i.test(b.textContent!) || b.id === 'editSyl'), 'no Edit events: a chart is not typed as code any more (D4822)').toEqual([])
    for (const w of ['Merge', 'Unmerge']) {
      expect(named(w), w).toBeTruthy()
      expect(named(w)!.querySelector('svg'), `${w} is its words alone`).toBeNull()
    }
    /* the marks the app draws too are the same drawings (ui/glyphs.ts — the app's own icons since [TRK-KEPT-COPIES]) */
    expect(drawnAs(named('Reset layout')!.querySelector('svg'), RESET_INNER), 'Reset layout is the app’s arrow turning back').toBe(true)
    expect(drawnAs($('#flexBtn')!.querySelector('svg'), GEAR_INNER), 'the flex gear is the app’s one gear').toBe(true)
    const side = readFileSync(join(__dirname, 'components/SidePanel.jsx'), 'utf8')
    expect(side, 'Copy to… wears the copy mark').toMatch(/><CopyGlyph \/> Copy to…<\/button>/)
    expect(side, 'a lull’s remove is the drawn ✕').toMatch(/className="x trbtn" data-lull=\{i\}[\s\S]{0,240}?\}\}><XGlyph \/><\/button>/)
  })

  it('Save changes watches flow edits only, and no longer touches a file', () => {
    const src = readFileSync(join(__dirname, 'app/core.js'), 'utf8')
    const hdr = readFileSync(join(__dirname, 'components/Header.jsx'), 'utf8')
    expect(hdr).toMatch(/const dirty = core\.sylDirty;/)
    expect(src).toMatch(/export async function saveChangesClick\(\) \{ await persistSyl\(\); \}/)
    for (const gone of ['fileDirty', 'markFileDirty', 'fileHandle', 'saveToFileClick', 'openFileClick', 'ensureWritable'])
      expect(src, gone + ' is gone').not.toContain(gone)
  })
})

/* 9 Sep 26 (owner: "undo and redo … for all users … not only isolated to
   under edit"): ONE history of two kinds of step — chart edits, and one
   student's marks + dates — behind the bar's ↶ ↷, with the weird cases walked:
   the picker follows an undone mark to its student, a removed student's steps
   are skipped, typing into a date box is one step, and a shortcut inside a
   text box is the box's own. */
describe('undo / redo on the bar, for everyone (core.js)', () => {
  /* 10 Sep 26: a student IS an enrolment id and the name is a label on the
     roster entry, so the two the tooltips name sit on the roster for these
     checks — the pins below still read "for STUDENT Z", off that entry. */
  const Z = 'sTESTZ', Y = 'sTESTY'
  const seat = () => {
    for (const [id, name] of [[Z, 'STUDENT Z'], [Y, 'STUDENT Y']])
      if (!core.byName(name)) (core.roster as any).push({ id, name })
  }
  const unseat = () => {
    for (const id of [Z, Y]) { const i = core.roster.findIndex((r: any) => r.id === id); if (i >= 0) (core.roster as any).splice(i, 1) }
  }
  const drain = async () => { while (core.canUndo()) await core.doUndo(); while (core.canRedo()) await core.doRedo(); while (core.canUndo()) await core.doUndo() }
  const grade = (s: string, id: string) => (((core.marks as any)[s] || {})[id] || {}).g || 0
  beforeEach(async () => { await drain(); seat(); core.setActive(Z) })
  afterAll(unseat)

  it('a grade is one undo step, greyed-out state and tooltip included; redo puts it back', async () => {
    expect(core.canUndo()).toBe(false); expect(core.canRedo()).toBe(false)
    core.openPop('ST-01', { clientX: 1, clientY: 1 }); await core.popGrade('dco')
    expect(grade(Z, 'ST-01')).toBe('dco')
    expect(core.canUndo()).toBe(true)
    expect(core.undoWhat()).toBe('the mark on ST-01 for STUDENT Z')
    await core.doUndo()
    expect(grade(Z, 'ST-01')).toBe(0)
    expect(core.canUndo()).toBe(false); expect(core.canRedo()).toBe(true)
    expect(core.redoWhat()).toBe('the mark on ST-01 for STUDENT Z')
    await core.doRedo()
    expect(grade(Z, 'ST-01')).toBe('dco')
  })

  it('a failure count is its own step, and a mark and a chart edit share one history in order', async () => {
    core.openPop('ST-02', { clientX: 1, clientY: 1 }); await core.popGrade('marg')
    core.openPop('ST-02', { clientX: 1, clientY: 1 }); await core.popFail(1)
    expect((core.marks as any)[Z]['ST-02'].f).toBe(1)
    expect(core.undoWhat()).toBe('the failure count on ST-02 for STUDENT Z')
    await core.doUndo()
    expect((core.marks as any)[Z]['ST-02'].f).toBe(0)
    expect(grade(Z, 'ST-02')).toBe('marg')
    expect(core.undoWhat()).toBe('the mark on ST-02 for STUDENT Z')
  })

  it('the crew picker follows an undone mark to the student it belonged to', async () => {
    core.openPop('ST-03', { clientX: 1, clientY: 1 }); await core.popGrade('dco')
    core.setActive(Y)
    expect(core.active).toBe(Y)
    await core.doUndo()
    expect(core.active).toBe(Z)
    expect(grade(Z, 'ST-03')).toBe(0)
    expect(core.pop).toBeNull()
  })

  it("a student who is gone leaves no live step — Undo skips it rather than marking nobody's chart", async () => {
    core.setActive('sGONE')
    core.openPop('ST-04', { clientX: 1, clientY: 1 }); await core.popGrade('dco')
    expect(core.canUndo()).toBe(true)
    delete (core.marks as any)['sGONE']
    expect(core.canUndo()).toBe(false)
    expect(await core.doUndo()).toBe(false)
  })

  /* RE-EXPRESSED 13 Oct 26 (owner D801 — a date is PICKED on the app's calendar, never typed; the read of the Tracker's
     date boxes, F4). This test typed "2026-01-0" then "2026-01-05" into Last Flown and proved the two keystrokes were one
     step. The rule it pinned still stands where a box is typed (the pace) — and a date box has no
     keystrokes any more: each day picked is a step of its own, so one Undo goes back one pick.
     RE-POINTED 18 Oct 26: the typed down-days box it drove is gone (owner D1002, D1005 — worked out from the Inputs); the
     pace, the one box still typed, carries the two-keystrokes rule, and the course start (D1003) the "different box". */
  it('keystrokes into one TYPED box within two seconds are ONE step; a date is picked, and each day picked is a step of its own', async () => {
    ;(core.dates as any)[Z] = { lastSyll: null, lastCurr: null }
    const pace0 = (core as any).paceOf(Z).epw
    await (core as any).setEpw(Z, '3'); await (core as any).setEpw(Z, '3.5')
    expect(core.undoWhat()).toBe('the pace for STUDENT Z')
    await core.doUndo()
    expect((core as any).paceOf(Z).epw, 'both keystrokes were one step').toBe(pace0)
    expect(core.canUndo()).toBe(false)
    await core.setLastCurr(Z, '2026-01-04'); await core.setLastCurr(Z, '2026-01-05')
    expect(core.undoWhat()).toBe('Last Flown (Currency) for STUDENT Z')
    await core.doUndo()
    expect((core.dates as any)[Z].lastCurr, 'one Undo takes back ONE pick').toBe('2026-01-04')
    await core.doUndo()
    expect((core.dates as any)[Z].lastCurr).toBeNull()
    expect(core.canUndo()).toBe(false)
    /* …but a different box is a different step */
    await (core as any).setEpw(Z, '3'); await (core as any).setCourseStart(Z, '2026-02-01')
    await core.doUndo()
    expect((core as any).paceOf(Z).courseStart || null).toBeNull()
    expect((core as any).paceOf(Z).epw).toBe('3')
  })

  it('Ctrl+Z undoes, Ctrl+Y / Ctrl+Shift+Z redo — never from inside a text box or under a question', async () => {
    core.openPop('ST-05', { clientX: 1, clientY: 1 }); await core.popGrade('dco')
    const key = (k: string, extra: any = {}) => {
      const e: any = { ctrlKey: true, key: k, target: { tagName: 'DIV' }, preventDefault: () => { e.prevented = true }, ...extra }
      core.handleUndoKey(e); return e
    }
    expect(key('z', { target: { tagName: 'INPUT' } }).prevented).toBeUndefined()
    await new Promise(r => setTimeout(r, 0))
    expect(grade(Z, 'ST-05')).toBe('dco')
    expect(key('z').prevented).toBe(true)
    await new Promise(r => setTimeout(r, 0))
    expect(grade(Z, 'ST-05')).toBe(0)
    key('y'); await new Promise(r => setTimeout(r, 0))
    expect(grade(Z, 'ST-05')).toBe('dco')
    key('z'); await new Promise(r => setTimeout(r, 0))
    expect(grade(Z, 'ST-05')).toBe(0)
    key('z', { shiftKey: true }); await new Promise(r => setTimeout(r, 0))
    expect(grade(Z, 'ST-05')).toBe('dco')
    /* no modifier, or Alt, is not the shortcut */
    expect(key('z', { ctrlKey: false }).prevented).toBeUndefined()
    expect(key('z', { altKey: true }).prevented).toBeUndefined()
  })
})

/* 9 Sep 26 (owner: "a drop down menu on the prediction of the syllabus related
   to the typed text"): the box exposes every match, not just a count, and the
   list under it is walked and picked from. */
/* 9 Sep 26 (owner): "Failures will also track the date in which the student
   fails … Indicate each failure individually, so when someone fails twice, it
   should show ST-01, ST01X … the details portion will reflect the date
   accomplished automatically as the date updated. But the user can also
   manually change the date after. And make sure it shows the right data for
   each student separately." The record is marks[s][id]: f the count, fd one day
   per failure, d the day the event was done. */
describe('dated failures and the day an event was done (core.js)', () => {
  const drain = async () => { while (core.canUndo()) await core.doUndo(); while (core.canRedo()) await core.doRedo(); while (core.canUndo()) await core.doUndo() }
  const at = { clientX: 1, clientY: 1 }
  /* [TRK-TEST-MIDNIGHT] (16 Oct 26): the date is the app's own today, so a run that crossed midnight once read it as the
     15th here and the app stamped the 16th. The clock's DATE is pinned for this group (only Date — every timer runs
     as it does), and today is read after the pin. */
  let today = ''
  /* The full list walks the CHART (chart order), so the engine has to have
     booted — the same one-off boot the crew-picker tests do; init() guards
     against a second run. */
  let board: HTMLElement
  /* students are enrolment ids (10 Sep 26); these two ride the roster so the
     details bubble below can read their NAME off the entry */
  const Z = 'sTESTZ', Y = 'sTESTY'
  const seat = () => {
    for (const [id, name] of [[Z, 'STUDENT Z'], [Y, 'STUDENT Y']])
      if (!core.byName(name)) (core.roster as any).push({ id, name })
  }
  beforeAll(async () => { vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-10-15T04:00:00Z') }); today = core.isoToday(); board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board); await core.init(); seat() })
  afterAll(() => {
    vi.useRealTimers()
    for (const id of [Z, Y]) { const i = core.roster.findIndex((r: any) => r.id === id); if (i >= 0) (core.roster as any).splice(i, 1) }
    board.remove()
  })
  beforeEach(async () => { await drain(); seat(); core.setActive(Z) })
  afterEach(async () => { core.closePop(); await drain() })

  it('+ records a failure on the pop-up’s day — today unless changed — and − takes the latest back', async () => {
    core.openPop('ST-01', at)
    expect(core.popFailDate).toBe(today)
    await core.popFail(1)
    core.popFailDateChanged('2026-08-02')
    await core.popFail(1)
    expect(((core.marks as any)[Z]['ST-01']).f, 'the count the ball’s ticks read').toBe(2)
    /* in the order of their DAYS, not as recorded (owner, 28 Sep 26 — D371): the
       back-dated one is the plain code, and − takes back the latest day */
    expect(core.failDates(Z, 'ST-01')).toEqual(['2026-08-02', today])
    expect(core.failList(Z).map(x => x.label), 'each failure its own entry').toEqual(['ST-01', 'ST-01X'])
    await core.popFail(-1)
    expect(core.failDates(Z, 'ST-01')).toEqual(['2026-08-02'])
    expect(core.failDates(Y, 'ST-01'), 'the other student’s record is untouched').toEqual([])
  })

  it('a count from before days were kept reads as that many undated failures; the notation adds an X per failure', () => {
    ;(core.marks as any)[Z]['ST-03'] = { g: 0, f: 2 }
    expect(core.failDates(Z, 'ST-03')).toEqual([null, null])
    expect(core.failList(Z).filter(x => x.id === 'ST-03').map(x => x.label)).toEqual(['ST-03', 'ST-03X'])
    expect(core.failLabel('ST-03', 2)).toBe('ST-03XX')
    delete (core.marks as any)[Z]['ST-03']
  })

  /* RE-EXPRESSED 13 Oct 26 (D801; the read's F4): the two re-datings were two KEYSTROKES into one box and had to be one
     step. A failure's day is picked now — two days picked are two steps, and the other failure is still left alone. */
  it('re-dating one failure from the full list is one step per day picked and leaves the others alone', async () => {
    core.openPop('ST-02', at); await core.popFail(1); await core.popFail(1); core.closePop()
    await core.setFailDate(Z, 'ST-02', 0, '2026-07-01')
    await core.setFailDate(Z, 'ST-02', 0, '2026-07-02')
    expect(core.failDates(Z, 'ST-02')).toEqual(['2026-07-02', today])
    expect(core.undoWhat()).toBe('the date of ST-02 for STUDENT Z')
    await core.doUndo()
    expect(core.failDates(Z, 'ST-02'), 'one Undo takes back ONE pick').toEqual(['2026-07-01', today])
    await core.doUndo()
    expect(core.failDates(Z, 'ST-02'), 'and the next, the one before it').toEqual([today, today])
  })

  it('a grade is dated the day it is pressed; the box re-dates it afterwards; Not done drops the day', async () => {
    core.openPop('ST-01', at)
    expect(core.popDoneDate).toBe(today)
    await core.popGrade('dco')
    expect(core.doneDate(Z, 'ST-01')).toBe(today)
    core.openPop('ST-01', at)
    core.popDoneChanged('2026-08-10')
    expect(core.doneDate(Z, 'ST-01'), 'typing alone re-dates nothing ([TRK-RETEST-NOTES] C5)').toBe(today)
    await core.popDoneCommit()                     /* the box is left */
    expect(core.doneDate(Z, 'ST-01')).toBe('2026-08-10')
    expect(core.undoWhat()).toBe('the date on ST-01 for STUDENT Z')
    core.closePop()
    expect(core.doneDate(Y, 'ST-01'), 'per student').toBeNull()
    core.openPop('ST-01', at)
    expect(core.popDoneDate, 'the box opens on the day already recorded').toBe('2026-08-10')
    await core.popGrade('0')
    expect(core.doneDate(Z, 'ST-01')).toBeNull()
  })

  it('the details bubble carries the student’s own record, and nothing for a student with none', async () => {
    core.openPop('ST-02', at); await core.popFail(1)
    core.openPop('ST-02', at); await core.popGrade('dpco')
    const html = core.markHtml(Z, 'ST-02')
    expect(html).toContain('STUDENT Z')
    expect(html).toContain('DPCO on')
    expect(html).toContain('Failed')
    expect(core.markHtml(Y, 'ST-02')).toBe('')
  })
})

describe('the Find box lists its predictions (core.js + Header.jsx)', () => {
  const SYL3 = [{ id: 'ST-01', type: 'flight' }, { id: 'ST-02', type: 'flight' }, { id: 'ACG-01', type: 'acad' }]
  let shipped: string[] = []
  beforeAll(async () => { await core.init(); await core.whenLoaded(); shipped = core.SYL.map((e: any) => e.id) })
  beforeEach(async () => {
    await putEvents(core, FMT, SYL3)
    expect(core.SYL.map((e: any) => e.id)).toEqual(SYL3.map(e => e.id))
    core.clearSearch()
    document.body.innerHTML = ''
  })
  /* an import is stored at once: the shipped chart is put back for the tests below ("Revert edits only") */
  afterAll(async () => { await answered(core, () => core.delSyl(), () => '__alt__'); expect(core.SYL.map((e: any) => e.id)).toEqual(shipped) })

  it('runSearch exposes the hits in order; ↑ ↓ walk them, a pick lands on one, clearing empties them', () => {
    core.runSearch('ST', false)
    expect(core.searchHits).toEqual(['ST-01', 'ST-02'])
    expect(core.searchAt).toBe(0)
    core.searchStep(1); expect(core.searchAt).toBe(1)
    core.searchStep(1); expect(core.searchAt).toBe(0)
    core.searchStep(-1); expect(core.searchAt).toBe(1)
    core.searchGo(0); expect(core.searchAt).toBe(0)
    expect(core.searchHit).toBe('ST-01')
    core.runSearch('ZZZ', false)
    expect(core.searchHits).toEqual([])
    core.clearSearch()
    expect(core.searchHits).toEqual([]); expect(core.searchHit).toBeNull()
  })

  it('the list shows while the box has focus and something matches; the ringed hit is lit; blur hides it', async () => {
    const host = document.createElement('div'); document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Header />) })
    const input = $('#hSearch') as HTMLInputElement
    const list = $('#hSearchList')!
    expect(list.classList.contains('on')).toBe(false)
    core.runSearch('ST', false)
    await act(async () => { input.focus() })
    expect(list.classList.contains('on')).toBe(true)
    const rows = [...list.querySelectorAll('.findrow')]
    expect(rows.map(r => (r as HTMLElement).dataset.id)).toEqual(['ST-01', 'ST-02'])
    expect(rows[0].classList.contains('on')).toBe(true)
    expect(rows[1].classList.contains('on')).toBe(false)
    await act(async () => { input.blur() })
    expect(list.classList.contains('on')).toBe(false)
    await act(async () => { root.unmount() })
  })
})

/* 9 Sep 26 (owner, with a screenshot): ST-01 done for student A; pick student
   B and the chart still lit ACG-01 as B's next event, when B has done nothing
   and their next event is ST-01. The yellow rings are baked into the chart for
   the picked student, and the Crew picker was the one way of moving the picker
   that did not draw the chart again. */
describe('the Crew picker redraws the chart for the student it picks', () => {
  const ringed = () => [...document.querySelectorAll('#board #flowSvg .ball')]
    .filter(g => g.querySelector('circle.avail')).map(g => (g as HTMLElement).dataset.id)
  let board: HTMLElement, A: string, B: string, AN: string, BN: string
  beforeEach(async () => {
    board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
    /* The chart engine boots once (App.jsx does this on the tab's first mount);
       the seeded roster is two placeholder students on the first syllabus.
       A student is an enrolment id since 10 Sep 26 — the name is the label on
       the entry, kept here only for the assertion messages. */
    await core.init()
    while (core.canUndo()) await core.doUndo()
    const [ra, rb] = core.roster as any[]
    expect(ra && rb, 'the seed carries two students').toBeTruthy()
    A = ra.id; B = rb.id; AN = ra.name; BN = rb.name
    core.setActive(A)
  })

  it("the rings follow the picked student, not the last one's marks", async () => {
    expect(ringed(), 'nothing done: the first event is the one to plan').toContain('ST-01')
    core.openPop('ST-01', { clientX: 1, clientY: 1 }); await core.popGrade('dco')
    expect(ringed()).not.toContain('ST-01')
    expect(ringed(), 'ST-01 done: what follows it lights up').toContain('ACG-01')

    core.setActive(B)
    expect(core.active).toBe(B)
    expect(ringed(), BN + ' has done nothing — ST-01 is theirs to plan').toContain('ST-01')
    expect(ringed(), 'ACG-01 was ' + AN + "'s next event, not " + BN + "'s").not.toContain('ACG-01')

    core.setActive(A)
    expect(ringed()).toContain('ACG-01')
    expect(ringed()).not.toContain('ST-01')
  })

  it('an open grading pop-up closes, so its buttons cannot grade the wrong student', () => {
    core.openPop('ST-02', { clientX: 1, clientY: 1 })
    expect(core.pop).not.toBeNull()
    core.setActive(B)
    expect(core.pop).toBeNull()
  })

  /* 9 Sep 26 (owner): the ring on every ball is a second crew picker — one
     wedge per student. Tapping somebody else's wedge picks them (and every
     ball edges that wedge in cyan); tapping the selected student's wedge, or
     the centre, opens the details as before. */
  const tap = (sel: string) => {
    const el = document.querySelector(sel)!
    expect(el, sel).toBeTruthy()
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 5, clientY: 5 }))
  }
  const mine = () => [...document.querySelectorAll('#board #flowSvg .ball')]
    .map(g => g.querySelector('path.mine')?.getAttribute('data-wi') ?? null)
  it("a tap on another student's wedge picks them and opens nothing", () => {
    expect(mine().every(w => w === '0'), 'every ball edges the first student').toBe(true)
    tap('#board .ball[data-id="ST-01"] .wedge[data-wi="1"]')
    expect(core.active).toBe(B)
    expect(core.pop).toBeNull()
    expect(mine().every(w => w === '1'), 'every ball now edges the second student').toBe(true)
  })
  it("a tap on the selected student's own wedge, or the centre, opens the details", () => {
    tap('#board .ball[data-id="ST-01"] .wedge[data-wi="0"]')
    expect(core.active).toBe(A)
    expect((core.pop as any)?.id).toBe('ST-01')
    core.closePop()
    tap('#board .ball[data-id="ST-02"] .core')
    expect((core.pop as any)?.id).toBe('ST-02')
    core.closePop()
  })

  afterEach(async () => { while (core.canUndo()) await core.doUndo(); board.remove() })
})

describe('a second mount redraws the chart (logout → login)', () => {
  it('the board is drawn again on a fresh #board after the engine already booted', async () => {
    /* ui/App.tsx swaps the whole Shell for the login screen on logout, so the
       next login mounts the Tracker again with a new, empty #board while
       core.init() — guarded against a second run — has nothing to do. Found
       by the 7 Sep 26 bug sweep: no chart after logging back in. */
    const { default: App } = await import('./App.jsx')
    const mount = async () => {
      const host = document.createElement('div')
      host.innerHTML = '<div id="page-tracker"></div>'
      document.body.appendChild(host)
      const root = createRoot(host.querySelector('#page-tracker')!)
      await act(async () => { root.render(<App active={true} />) })
      await act(async () => { await new Promise(r => setTimeout(r, 50)) })
      return { host, root }
    }
    const first = await mount()
    expect(document.querySelector('#page-tracker #board #flowSvg'), 'first mount draws').toBeTruthy()
    await act(async () => { first.root.unmount() }); first.host.remove()
    const second = await mount()
    expect(document.querySelector('#page-tracker #board #flowSvg .ball'), 'second mount draws again').toBeTruthy()
    await act(async () => { second.root.unmount() }); second.host.remove()
  })
})

describe('the seam stays light', () => {
  it('Raptor ends the Tracker session through role.js, never by importing core.js', () => {
    const store = readFileSync(join(__dirname, '../state/store.ts'), 'utf8')
    expect(store).toMatch(/from '\.\.\/tracker\/role\.js'/)
    expect(store).not.toMatch(/from '[^']*tracker\/app\//)
    /* and role.js itself imports nothing — the whole point */
    const role = readFileSync(join(__dirname, 'role.js'), 'utf8')
    expect(role).not.toMatch(/^\s*import /m)
  })

  it('the two undo ids Raptor already owns were renamed — and the pair lives on the app\'s top bar now', () => {
    const tools = readFileSync(join(__dirname, 'components/ArrangeTools.jsx'), 'utf8')
    const hdr = readFileSync(join(__dirname, 'components/Header.jsx'), 'utf8')
    expect(tools).not.toMatch(/id="(undoBtn|redoBtn|trUndoBtn|trRedoBtn)"/)
    expect(hdr).not.toMatch(/id="(undoBtn|redoBtn|trUndoBtn|trRedoBtn)"/)
    const shell = readFileSync(join(__dirname, '../ui/Shell.tsx'), 'utf8')
    expect(shell).toMatch(/page === 'tracker' \? \['trUndoBtn', 'trRedoBtn'\]/)
  })
})

/* 9 Sep 26 (owner: "a person is also linked to the tracker and can be
   selected to be placed in a course"): Raptor's PEOPLE id is the person id
   app-wide. The squadron roster crosses into the Tracker through a third
   no-import bridge (people.js), the + Add dialog offers it above the text
   box, and a pick records a LINK (course → student name → person id) beside
   the student — additive, so a typed name still adds an unlinked student and
   nothing else on screen changes. Same round: a colon is refused in every
   name (it is a storage-key separator), and every mark and date write stamps
   who and when. Spec: docs/superpowers/specs/2026-09-09-schema-hardening-design.md */
describe('the person bridge and the link (peoplewire.ts → people.js → core.js)', () => {
  /* core.js and fileFormat.js are plain JS; TypeScript infers `dlg` as null
     and `course` as never-assigned from their initialisers, so these tests
     read them untyped, as the vendored code itself does */
  const C: any = core, F: any = FMT
  const COLON = "A name can't contain a colon (:), because the app uses it to file the record."
  const at = { clientX: 1, clientY: 1 }
  const tick = () => new Promise(r => setTimeout(r, 0))
  /* dialogs raised after an await (a course rename asks about unsaved edits
     first) come up a microtask later; a file export runs its collectors first */
  const until = async (f: () => any) => { for (let i = 0; i < 500; i++) { if (f()) return; await tick() } throw new Error('timed out waiting for a dialog') }
  const answer = async (v: any) => { await until(() => C.dlg); C.dlgClose(v) }
  /* a v3 student block ([TRK-CSID] 1B-ii) carries a sylcat labelling every
     syllabus id it references; applyStudents' guardrail requires it. This builds
     one from the block's own bySyllabus / plan.sylId ids so the reconcile passes
     (each id is a live store syllabus). */
  const withCat = (s: any) => {
    const ids = new Set<string>()
    for (const c of Object.keys(s.byCourse || {})) {
      const cv = s.byCourse[c] || {}
      for (const k of Object.keys(cv.bySyllabus || {})) ids.add(k)
      if (cv.plan && cv.plan.sylId) ids.add(cv.plan.sylId)
    }
    return { ...s, sylcat: [...ids].map(id => ({ id, name: C.sylName(id) || id })) }
  }
  const P = [
    { id: 'p1', cs: 'Ranger', seat: 'FCP', q: 'OCU', sxo: false },
    { id: 'p2', cs: 'Bravo', seat: 'RCP', q: 'D', sxo: true },
  ]
  let board: HTMLElement
  /* the course this block boots on (course ids, 1B-i): tests that create or
     switch courses restore to it so the current course does not leak between
     order-dependent tests */
  let homeCourse: any = null
  beforeAll(async () => {
    board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board); await C.init()
    homeCourse = C.course
    /* a test above may leave a flow edit unsaved; a course or syllabus
       rename would ask about it first, and these tests answer ONE question */
    if (C.sylDirty) await C.saveChangesClick()
  })
  afterAll(() => board.remove())
  /* who a student is reads from the list of every person the app holds, which says his callsign and whether he is gone, not
     his seat or CAT (his D4900, 31 Dec 26; it answered with the line + Add offers) */
  const HELD = (p: any) => ({ id: p.id, cs: p.cs, archived: false, deleted: false })
  beforeEach(() => { setPeople(P); setWhoami(null); document.body.querySelectorAll('.host').forEach(h => h.remove()) })

  it('the projection: OCU first, pilots before WSOs, then callsign — no archived, sentinel or ground body, five fields each', () => {
    const l = projectForTracker(PEOPLE)
    expect(l.length).toBeGreaterThan(10)
    for (const p of l) {
      const src = PEOPLE[p.id]
      expect(!!(src.archived || src.special || src.pers || src.seat === 'GND'), p.id + ' should not be offered').toBe(false)
      expect(Object.keys(p)).toEqual(['id', 'cs', 'seat', 'q', 'sxo'])
      expect(p.q, 'q is always a string').toBe(src.q || '')
      expect(p.sxo, 'sxo is always a boolean').toBe(!!src.sxo)
    }
    expect(l.filter(p => p.q === 'OCU').length, 'the demo roster has trainees').toBeGreaterThan(0)
    const rank = (p: any) => [p.q === 'OCU' ? 0 : 1, p.seat === 'FCP' ? 0 : 1]
    for (let i = 1; i < l.length; i++) {
      const a = rank(l[i - 1]), b = rank(l[i])
      const cmp = (a[0] - b[0]) || (a[1] - b[1]) || l[i - 1].cs.localeCompare(l[i].cs)
      expect(cmp, l[i - 1].cs + ' before ' + l[i].cs).toBeLessThanOrEqual(0)
    }
    expect(l[0].q).toBe('OCU'); expect(l[0].seat).toBe('FCP')
    /* an explicit fixture proves each filter on its own */
    const fx = { z: { cs: 'Z', seat: 'RCP', q: 'OCU' }, a: { cs: 'A', seat: 'FCP', q: 'A' }, g: { cs: 'G', seat: 'GND', pers: true, q: '' }, x: { cs: 'X', seat: 'FCP', q: 'A', archived: true }, s: { cs: 'S', seat: 'FCP', q: 'A', special: true, archived: true }, o: { cs: 'O', seat: 'FCP', q: 'OCU', sxo: true } }
    expect(projectForTracker(fx).map(p => p.id)).toEqual(['o', 'z', 'a'])
  })

  it('+ Add offers the roster with the production copy; a pick adds under the callsign, upper-cased, links, and is saved', async () => {
    const p = C.addStudent()
    expect(C.dlg).toMatchObject({ msg: 'Add a crew member', input: true, filter: true, placeholder: 'Or type a callsign', listTitle: 'From the squadron roster' })
    expect(C.dlg.list).toEqual([{ key: 'p1', label: 'Ranger', sub: 'Pilot · OCU' }, { key: 'p2', label: 'Bravo', sub: 'WSO · D' }])
    C.dlgClose({ pick: 'p1' }); await p
    expect(C.roster.map((r: any) => r.name)).toContain('RANGER')
    const r = C.byName('RANGER')!
    expect(C.active).toBe(r.id)
    expect(r.pid, 'the person rides the entry now, not a separate record').toBe('p1')
    expect(C.pidOf(r.id)).toBe('p1')
    expect(C.linkedPerson(r.id)).toEqual(HELD(P[0]))
    const stored = JSON.parse((await rec(`v3:${C.course}:${C.curSyl()}:roster`))!.value)
    expect(stored.find((e: any) => e.name === 'RANGER')).toEqual(r)
    expect(await storage.get('v3:links'), 'no separate links record is written').toBeNull()
    /* picking somebody already here is the silent dedupe of old — one entry */
    const n = C.roster.length
    const q = C.addStudent(); C.dlgClose({ pick: 'p1' }); await q
    expect(C.roster.length).toBe(n)
  })

  it('a + Add pressed while a syllabus switch is still loading lands on the new syllabus, not in the bin', async () => {
    /* CI, 9 Sep 26: loadCourse reads a dozen records with an await between
       each and then replaces the roster array. An add during that window
       pushed onto the OLD array, which the load threw away — a slow runner
       showed it as two adds, one student. Loads are serial now and the roster
       writers wait for them. */
    if (C.sylDirty) await C.saveChangesClick()
    const orig = C.curSyl(); const other = (C.allSylIds() as string[]).find(n => n !== orig)
    expect(other, 'two syllabi to switch between').toBeTruthy()
    /* The unit store answers in a microtask, so an un-slowed load is over
       before anything else runs; in the browser every read crosses the storage
       seam and takes real time. The losing order is: the load has FETCHED the
       new roster, the user finishes + Add (push, save), then the load applies
       the stale roster it fetched — so that is the order staged here. */
    const rosterKey = `v3:${C.course}:${other}:roster`
    const realGet = storage.get; let staged = false
    storage.get = async function (k: string) {
      const r = await realGet.call(storage, k)
      if (!staged && k === rosterKey) { staged = true; C.dlgClose('RACER'); await tick(); await tick(); await tick() }
      return r
    } as any
    try {
      const sw = C.switchSyllabus(other!)          /* NOT awaited: the load is in flight */
      const p = C.addStudent()                     /* the dialog is up; the wrapper answers it */
      await Promise.all([sw, p])
    } finally { storage.get = realGet }
    expect(staged, 'the load read the new roster while the dialog was up').toBe(true)
    expect(C.curSyl()).toBe(other)
    expect(C.roster.map((r: any) => r.name), 'on screen').toContain('RACER')
    const stored = await rec(`v3:${C.course}:${other}:roster`)
    expect(JSON.parse(stored!.value).map((e: any) => e.name), 'in the store, under the new syllabus').toContain('RACER')
    /* leave things as the tests around this one expect them */
    const rm = C.removeStudent(C.byName('RACER')!.id); await tick(); C.dlgClose(true); await rm
    expect(C.byName('RACER')).toBeNull()
    await C.switchSyllabus(orig)
    expect(C.curSyl()).toBe(orig)
  })

  it("a syllabus switch that STARTS during a + Add's tail saves the add under the syllabus it began on", async () => {
    /* review, 9 Sep 26: the gate was one-way. The add had passed the gate,
       then a switch flipped the syllabus name mid-tail and the add's later
       saves (marks, dates) keyed on the NEW syllabus while its roster entry
       sat under the OLD one. Loads and roster writes share one queue now. */
    if (C.sylDirty) await C.saveChangesClick()
    const orig = C.curSyl(), other = (C.allSylIds() as string[]).find(n => n !== orig)!
    const rosterKey = `v3:${C.course}:${orig}:roster`
    const realSet = storage.set; let fired = false; let sw: Promise<any> | null = null
    storage.set = async function (k: string, v: string) {
      const r = await realSet.call(storage, k, v)
      /* the roster's save is one row per student since [DB-READINESS] group A phase 5b — the new student's row */
      if (!fired && k.startsWith(rosterKey.replace(/roster$/, 'enr:'))) { fired = true; sw = C.switchSyllabus(other); await tick(); await tick(); await tick() }
      return r
    } as any
    try { const p = C.addStudent(); await tick(); C.dlgClose('RACER'); await p; await sw } finally { storage.set = realSet }
    expect(fired, 'the switch started inside the add').toBe(true)
    const val = async (k: string) => (await storage.get(k))?.value ?? null
    /* the add landed as an ENTRY on the old syllabus; every key below is its id */
    const saved = JSON.parse((await rec(rosterKey))!.value)
    const racer = saved.find((e: any) => e.name === 'RACER')
    expect(racer, 'roster, old syllabus').toBeTruthy()
    expect(await val(`v3:${C.course}:${orig}:m:${racer.id}`), 'marks, old syllabus').toBe('{}')
    expect(JSON.parse((await val(`v3:${C.course}:${orig}:d:${racer.id}`))!), 'dates, old syllabus').toEqual({ lastSyll: null, lastCurr: null })
    expect(await val(`v3:${C.course}:${other}:m:${racer.id}`), 'no marks strayed under the new syllabus').toBeNull()
    expect(JSON.parse((await rec(`v3:${C.course}:${other}:roster`))?.value || '[]').map((e: any) => e.name)).not.toContain('RACER')
    expect(C.curSyl(), 'the switch landed afterwards').toBe(other)
    expect(C.byName('RACER')).toBeNull()
    /* leave things as the tests around this one expect them */
    await C.switchSyllabus(orig)
    const rm = C.removeStudent(C.byName('RACER')!.id); await tick(); C.dlgClose(true); await rm
    expect(C.byName('RACER')).toBeNull()
  })

  it("the by-stamp is omitted when Raptor's whoami is its 'Unknown' placeholder", async () => {
    /* review, 9 Sep 26: HOOKS.whoami defaults to the literal 'Unknown' with no
       session; the bridge contract is '' = omit, so a logged-out mark was
       stamped with a name that names nobody */
    const { HOOKS } = await import('../engine/hooks')
    const { whoamiForTracker } = await import('./peoplewire')
    const real = HOOKS.whoami
    try {
      HOOKS.whoami = () => 'Unknown'; expect(whoamiForTracker()).toBe('')
      HOOKS.whoami = () => 'Bane'; expect(whoamiForTracker()).toBe('Bane')
    } finally { HOOKS.whoami = real }
  })

  it('with nobody on the roster to offer, + Add is the old "Student callsign:" prompt, byte for byte', async () => {
    /* Kept inside Raptor ([TRK-STANDALONE-LEFTOVERS], 5 Nov 26), though it was first kept for the standalone app (owner,
       9 Sep 26), which D1538 retired: Raptor itself can hand over an EMPTY roster — the roster offers aircrew only
       (peoplewire.ts projectForTracker), so a new shared store whose one person is its first admin, ground crew, offers
       nobody. An empty list must not draw an empty roster section, a search box or a "nobody matches" line over the
       text box — the dialog is the old prompt */
    const groundOnly = projectForTracker({ boss: { cs: 'Boss', seat: 'GND', pers: true, q: '' } })
    expect(groundOnly, 'the premise: Raptor can hand over nobody').toEqual([])
    setPeople(groundOnly)
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Live />) })
    const p = C.addStudent()
    await act(async () => { await tick() })
    expect(C.dlg).toMatchObject({ msg: 'Student callsign:', input: true, filter: false, listTitle: '' })
    expect(C.dlg.list ?? null).toBeNull()
    expect($('#dlgInput')).toBeTruthy(); expect($('#dlgFilter')).toBeNull(); expect($('#dlgList')).toBeNull()
    expect($('#dlgModal')!.textContent).not.toContain('roster')
    expect(($('#dlgInput') as HTMLInputElement).getAttribute('placeholder')).toBeNull()
    await act(async () => { C.dlgClose('solo') }); await p
    expect(C.byName('SOLO'), 'a typed name mints an entry with no person on it').toEqual({ id: expect.stringMatching(/^s/), name: 'SOLO' })
    expect(C.pidOf(C.byName('SOLO')!.id)).toBeNull()
    await act(async () => { root.unmount() }); host.remove()
  })

  it('a corrupt leftover links record cannot break the conversion — the roster survives and the next pick still lands on the entry', async () => {
    /* was the 9 Sep 26 finding that a course whose links value is not a map
       made the next pick throw. That record is retired (10 Sep 26 — the person
       rides the entry), so what has to hold now is that a corrupt one left in
       the store cannot stop the once-per-course conversion or a pick's save. */
    const bad = { [C.course]: 'x', NUM: 7, ARR: ['p1'], OK: { KEEP: 'p2', EMPTY: '', NOTSTR: 3 } }
    await storage.set('v3:links', JSON.stringify(bad))
    await storage.delete(`v3:${C.course}:idmig`)        /* make the migration run again */
    const before = C.roster.map((r: any) => ({ ...r }))
    /* the app opened again: a conversion is the opening's own work, and a reading after it converts nothing
       ([TRK-NO-TYPED-STUDENT], 31 Dec 26; it read the course again, which converted it then) */
    C.resetInitForTests(); await C.rehydrateForTests(); await C.init(); await C.whenLoaded()
    expect(C.roster, 'every entry kept its id and its person').toEqual(before)
    expect((await storage.get(`v3:${C.course}:idmig`))!.value, 'and the course is flagged done again').toBe('1')
    const p = C.addStudent(); C.dlgClose({ pick: 'p2' }); await p; await C.whenLoaded()
    expect(C.byName('BRAVO')!.pid).toBe('p2')
    const stored = JSON.parse((await rec(`v3:${C.course}:${C.curSyl()}:roster`))!.value)
    expect(stored.find((e: any) => e.name === 'BRAVO')).toEqual(C.byName('BRAVO'))
    /* leave the store as the tests around this one expect it */
    await storage.delete('v3:links')
  })

  it('the dialog draws the search box and the list above the text box, narrows on typing, and a click picks', async () => {
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Live />) })
    expect($('#dlgModal')).toBeNull()
    /* a plain question is byte-for-byte the old prompt: no list, no filter, no placeholder */
    let p: Promise<any> = C.uiPrompt('Student callsign:')
    await act(async () => { await tick() })
    expect($('#dlgInput')).toBeTruthy(); expect($('#dlgFilter')).toBeNull(); expect($('#dlgList')).toBeNull()
    expect(($('#dlgInput') as HTMLInputElement).getAttribute('placeholder')).toBeNull()
    await act(async () => { C.dlgClose(null) }); await p
    p = C.addStudent()
    await act(async () => { await tick() })
    expect($('#dlgFilter')).toBeTruthy(); expect($('#dlgList')).toBeTruthy(); expect($('#dlgInput')).toBeTruthy()
    expect(($('#dlgInput') as HTMLInputElement).placeholder).toBe('Or type a callsign')
    expect($('#dlgModal')!.textContent).toContain('From the squadron roster')
    const order = [...$('#dlgModal')!.querySelectorAll('#dlgList, #dlgInput')].map(e => e.id)
    expect(order, 'list above the text box').toEqual(['dlgList', 'dlgInput'])
    const items = () => [...document.querySelectorAll('#dlgList button.dlg-item')].map(b => (b as HTMLElement).dataset.key)
    expect(items()).toEqual(['p1', 'p2'])
    expect($('#dlgList .dlg-item[data-key="p2"]')!.textContent).toContain('Bravo')
    expect($('#dlgList .dlg-item[data-key="p2"]')!.textContent).toContain('WSO · D')
    const { fireEvent } = await import('@testing-library/react')
    await act(async () => { fireEvent.change($('#dlgFilter')!, { target: { value: 'bra' } }) })
    expect(items()).toEqual(['p2'])
    await act(async () => { ($('#dlgList .dlg-item[data-key="p2"]') as HTMLElement).click() })
    expect(await p).toBeUndefined()
    expect(C.roster.map((r: any) => r.name)).toContain('BRAVO')
    expect(C.pidOf(C.byName('BRAVO')!.id)).toBe('p2')
    expect($('#dlgModal')).toBeNull()
    await act(async () => { root.unmount() }); host.remove()
  })

  it("a linked student's chip says so; an unlinked one is untouched", async () => {
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<SidePanel zoom={1} />) })
    const chip = $('.c-students .chip.linked') as HTMLElement
    expect(chip).toBeTruthy()
    expect(chip.title).toBe('On the squadron roster as Ranger')
    expect(chip.textContent).toContain('RANGER')
    expect(document.querySelectorAll('.c-students .chip.linked').length).toBe(2)
    const plain = [...document.querySelectorAll('.c-students .chip:not(.linked)')] as HTMLElement[]
    expect(plain.length).toBeGreaterThan(0)
    for (const c of plain) expect(c.getAttribute('title')).toBeNull()
    await act(async () => { root.unmount() }); host.remove()
  })

  it('a typed callsign still adds an unlinked crew member, exactly as before', async () => {
    const n = C.roster.length
    const p = C.addStudent(); C.dlgClose('  visitor '); await p
    expect(C.roster.map((r: any) => r.name)).toContain('VISITOR'); expect(C.roster.length).toBe(n + 1)
    const v = C.byName('VISITOR')!
    expect(v.pid).toBeUndefined()
    expect(C.pidOf(v.id)).toBeNull()
    expect(C.linkedPerson(v.id)).toBeNull()
    const q = C.addStudent(); C.dlgClose(null); await q
    expect(C.roster.length, 'cancel adds nobody').toBe(n + 1)
  })

  it('the + Add box shows its default on the FIRST render, so a fast type is never wiped by the open-reset (TRK-SMOKE)', async () => {
    /* The dialog used to clear its field to the default in a POST-PAINT effect,
       which ran a beat AFTER the box was already on screen and fillable. So on
       the first render the field still showed the PREVIOUS value, and anything
       put into it in that gap — a fast paste, a password manager, or the tracker
       smoke suite typing at machine speed — was overwritten when the reset
       finally ran, leaving OK to submit a blank. That is what made "+ Add"
       silently drop a student once the app was busy enough for the reset to land
       after the type (the smoke's back-to-back adds failed ~5 runs in 6).
       The reset now runs DURING render, so the field already holds the default
       before it is ever shown. useSyncExternalStore commits synchronously while
       an effect is always deferred, so reading the field the instant the box
       opens — before any effect could run — distinguishes the two: it must read
       the default, never the stale previous value. */
    const { fireEvent } = await import('@testing-library/react')
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Live />) })
    /* Leave a stale value behind: open + Add, type a name, cancel. */
    let p: Promise<any>
    await act(async () => { p = C.addStudent(); await tick() })
    await act(async () => { fireEvent.change($('#dlgInput')!, { target: { value: 'STALE NAME' } }) })
    expect(($('#dlgInput') as HTMLInputElement).value).toBe('STALE NAME')
    await act(async () => { C.dlgClose(null) }); await p!
    /* Reopen and read the field after the render has COMMITTED (one microtask)
       but before the deferred effect could run (that runs on a later macrotask):
       with the bug the field still reads 'STALE NAME' at that point; with the
       fix it already reads blank, because the reset ran during render. */
    let vAtOpen: string | undefined
    await act(async () => {
      p = C.addStudent()
      await Promise.resolve()                  // let the open render commit
      vAtOpen = ($('#dlgInput') as HTMLInputElement | null)?.value
    })
    expect(vAtOpen, 'the field is reset during render, not a beat later in an effect').toBe('')
    await act(async () => { C.dlgClose(null) }); await p!
    await act(async () => { root.unmount() }); host.remove()
  })

  it('a question that follows another at once shows ITS OWN default — the reset keys on the dialog, not on a blank in between', async () => {
    /* The reset to a new dialog's default rode a ref written during render until 31 Oct 26; it is React state now (the
       docs' form of "adjust state while rendering" — React Doctor's clean-up). Two prompts queued back to back hand the
       box from one to the next: the second must open on its own default, and what was typed in the first must not
       carry over. */
    const { fireEvent } = await import('@testing-library/react')
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Live />) })
    let a: Promise<any>, b: Promise<any>
    await act(async () => { a = C.uiPrompt('first?', 'A'); b = C.uiPrompt('second?', 'B'); await tick() })
    expect(($('#dlgInput') as HTMLInputElement).value, 'the first opens on its default').toBe('A')
    await act(async () => { fireEvent.change($('#dlgInput')!, { target: { value: 'TYPED IN THE FIRST' } }) })
    await act(async () => { C.dlgClose('x'); await tick() })
    expect(await a!).toBe('x')
    expect($('#dlgMsg')!.textContent).toBe('second?')
    expect(($('#dlgInput') as HTMLInputElement).value, 'the second opens on its own default').toBe('B')
    await act(async () => { C.dlgClose(null) }); await b!
    await act(async () => { root.unmount() }); host.remove()
  })

  it('the box keeps the cursor even if the screen refreshes just after it opens (TRK-SMOKE review, P2-2)', async () => {
    /* Focus is armed on open with a short timer. The old effect had no
       dependency array and cleared that timer on EVERY re-render, so any
       background refresh (a hint flash, an async save finishing, a re-fit)
       landing in the window cancelled the focus and never re-armed it — the box
       opened without the cursor and the first keystrokes went to the page (which
       owns Escape and Ctrl+Z). Keyed on the dialog serial, an incidental
       re-render no longer disturbs it. */
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Live />) })
    let p: Promise<any>
    await act(async () => { p = C.uiPrompt('Name:', ''); await tick() })   // open; the focus timer is armed
    await act(async () => { (C as any).notify() })                         // a background refresh, mid-window
    await act(async () => { await new Promise(r => setTimeout(r, 80)) })   // let the timer fire
    expect(document.activeElement && (document.activeElement as HTMLElement).id,
      'the text box still took the cursor after an incidental re-render').toBe('dlgInput')
    await act(async () => { C.dlgClose(null) }); await p!
    await act(async () => { root.unmount() }); host.remove()
  })

  it('a name typed into "Or type a callsign" before the box has settled stays there — the late cursor move never steals it (TRK-SMOKE-ADD-RACE)', async () => {
    /* The + Add box with the roster moves the cursor into the search box a
       beat after it opens (a timer). On a busy machine that beat lands late —
       after the user (or the smoke suite, typing at machine speed) has already
       clicked into "Or type a callsign" and started typing. The late move then
       yanked the cursor to the search box: the rest of the name went into the
       SEARCH, the callsign box stayed blank, and OK added nobody — silently.
       That is the "+ Add" stop on GitHub's checks (three times on 25 Sep 26,
       after "+ Add" on Tx 2026) and the helper's "value never landed" stops of
       24 Sep. The late move must leave a cursor the dialog already has alone —
       and must not select what is typed there either, or the next key would
       overwrite it. */
    const { fireEvent } = await import('@testing-library/react')
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Live />) })
    let p: Promise<any>
    await act(async () => { p = C.addStudent(); await Promise.resolve() })   // open — the cursor timer is armed, not yet fired
    expect($('#dlgFilter'), 'the roster version of the box, with its search').toBeTruthy()
    const box = $('#dlgInput') as HTMLInputElement
    /* the user is quicker than the timer: into the callsign box, and typing */
    box.focus()
    await act(async () => { fireEvent.change(box, { target: { value: 'SMO' } }) })
    box.setSelectionRange(3, 3)
    await act(async () => { await new Promise(r => setTimeout(r, 80)) })   // now the late timer fires
    expect(document.activeElement && (document.activeElement as HTMLElement).id,
      'the cursor stays in the box the user is typing in').toBe('dlgInput')
    expect([box.selectionStart, box.selectionEnd], 'and what is typed there is not selected (the next key would overwrite it)').toEqual([3, 3])
    expect(($('#dlgFilter') as HTMLInputElement).value, 'nothing went into the search').toBe('')
    await act(async () => { fireEvent.change(box, { target: { value: 'SMOKE TX' } }) })
    await act(async () => { ($('#dlgOk') as HTMLElement).click() }); await p!; await C.whenLoaded()
    expect(C.roster.map((r: any) => r.name), 'OK adds the name that was typed').toContain('SMOKE TX')
    /* and with nobody quicker than the timer it still does its job: the search box takes the cursor */
    await act(async () => { p = C.addStudent(); await Promise.resolve() })
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    await act(async () => { await new Promise(r => setTimeout(r, 80)) })
    expect(document.activeElement && (document.activeElement as HTMLElement).id,
      'left to itself, the box still puts the cursor in the search').toBe('dlgFilter')
    await act(async () => { C.dlgClose(null) }); await p!
    /* leave the roster as the tests around this one expect it */
    const q = C.removeStudent(C.byName('SMOKE TX')!.id); await act(async () => { C.dlgClose(true) }); await q; await C.whenLoaded()
    await act(async () => { root.unmount() }); host.remove()
  })

  it('only a cursor in one of the box\'s TYPING fields holds the late move off — on one of its buttons, the move still happens (TRK-SMOKE-ADD-RACE)', async () => {
    /* The stand-down is for someone typing. A cursor resting on a button inside
       the box (OK, Cancel, a roster entry) is nobody typing, so the box still
       puts the cursor where typing starts. */
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    const host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(<Live />) })
    let p: Promise<any>
    await act(async () => { p = C.uiPrompt('Name:', 'DEFAULT'); await Promise.resolve() })
    ;($('#dlgOk') as HTMLButtonElement).focus()
    expect(document.activeElement && (document.activeElement as HTMLElement).id).toBe('dlgOk')
    await act(async () => { await new Promise(r => setTimeout(r, 80)) })
    const box = $('#dlgInput') as HTMLInputElement
    expect(document.activeElement, 'the cursor moved from the button to the text box').toBe(box)
    expect([box.selectionStart, box.selectionEnd], 'with its default selected, so typing replaces it').toEqual([0, 7])
    await act(async () => { C.dlgClose(null) }); await p!
    await act(async () => { root.unmount() }); host.remove()
  })

  describe('a new callsign typed into the roster SEARCH — OK adds it (D191, [TRK-ADD-SEARCH-OK])', () => {
    /* + Add opens with the cursor in the roster search. A callsign NOT on the
       roster typed there used to show "Nobody on the roster matches" and OK then
       closed the box having added nobody, silently — the name typed was simply
       lost. His answer (D191, "A"): OK adds it as a new, unlinked crew member,
       and the line says so while it is true, before OK is pressed. */
    let fireEvent: any
    const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
    let host: HTMLElement, root: any
    beforeAll(async () => { ({ fireEvent } = await import('@testing-library/react')) })
    beforeEach(async () => {
      host = document.createElement('div'); host.className = 'host'; document.body.appendChild(host)
      root = createRoot(host)
      await act(async () => { root.render(<Live />) })
    })
    afterEach(async () => {
      if (C.dlg) await act(async () => { C.dlgClose(null) })
      for (const n of ['NEWGUY', 'VISITOR TWO', 'KEYBOARD GUY']) {
        const e = C.byName(n); if (!e) continue
        const q = C.removeStudent(e.id); await act(async () => { C.dlgClose(true) }); await q; await C.whenLoaded()
      }
      await act(async () => { root.unmount() }); host.remove()
    })
    /* hands back the add in a box: returning the bare promise from an async helper would make the caller
       wait for the add itself — which waits for this very dialog to be answered */
    const open = async () => { let p: Promise<any>; await act(async () => { p = C.addStudent(); await Promise.resolve() }); return { p: p! } }
    const search = async (v: string) => { await act(async () => { fireEvent.change($('#dlgFilter')!, { target: { value: v } }) }) }
    const none = () => ($('#dlgModal .dlg-none') as HTMLElement | null)?.textContent || ''

    it('OK adds it, unlinked, and the line says so before OK is pressed', async () => {
      const { p } = await open()
      await search('newguy')
      expect(none()).toContain('Nobody on the roster matches “newguy”.')
      expect(none(), 'the line says what OK will do').toContain('OK adds them as a new crew member.')
      await act(async () => { ($('#dlgOk') as HTMLElement).click() }); await p; await C.whenLoaded()
      const e = C.byName('NEWGUY')
      expect(e, 'added under the name typed, upper-cased like any typed name').toBeTruthy()
      expect(C.pidOf(e!.id), 'a typed name links nobody').toBeNull()
    })

    it('Enter in the search does the same as OK', async () => {
      const { p } = await open()
      await search('Keyboard Guy')
      await act(async () => { fireEvent.keyDown($('#dlgFilter')!, { key: 'Enter' }) })
      expect($('#dlgModal'), 'Enter answered the box').toBeNull()
      await p; await C.whenLoaded()
      expect(C.byName('KEYBOARD GUY')).toBeTruthy()
    })

    it('a name in "Or type a callsign" still wins, and then the line makes no promise', async () => {
      const { p } = await open()
      await search('newguy')
      await act(async () => { fireEvent.change($('#dlgInput')!, { target: { value: 'visitor two' } }) })
      expect(none()).toContain('Nobody on the roster matches')
      expect(none(), 'OK will not add the search text, so the line does not say it will').not.toContain('OK adds')
      await act(async () => { ($('#dlgOk') as HTMLElement).click() }); await p; await C.whenLoaded()
      expect(C.byName('VISITOR TWO')).toBeTruthy()
      expect(C.byName('NEWGUY'), 'the search text is not added as well').toBeNull()
    })

    it('left as it is: a search that still matches someone adds nothing by itself — pick them, or type in the box', async () => {
      const n = C.roster.length
      const { p } = await open()
      await search('bra')
      expect(document.querySelectorAll('#dlgList .dlg-item').length, 'Bravo is still listed').toBe(1)
      expect($('#dlgModal .dlg-none')).toBeNull()
      await act(async () => { ($('#dlgOk') as HTMLElement).click() }); await p; await C.whenLoaded()
      expect(C.roster.length).toBe(n)
      expect(C.byName('BRA')).toBeNull()
    })
  })

  it('colon relaxation (§8): course names still refuse; syllabus + student names accept a colon', async () => {
    /* [TRK-CSID] 1B-ii: a syllabus is an id now and its name is a LABEL, so a
       colon is allowed (as a student name already is). Course names keep the
       refusal (a course name is still shown in name reconcile). */
    if (C.sylDirty) await C.saveChangesClick()
    let p: Promise<any> = C.addStudent(); await answer('A:B'); await p; await C.whenLoaded()
    const ab = C.byName('A:B')!
    expect(ab, 'a colon in a student name is a label, not a key').toBeTruthy()
    expect((await storage.get(`v3:${C.course}:${C.curSyl()}:m:${ab.id}`))!.value, 'their marks file under the id').toBe('{}')
    const rm = C.removeStudent(ab.id); await answer(true); await rm
    const seen: string[] = []
    const refuse = async (start: () => Promise<any>, typed: string) => {
      const q = start(); await answer(typed)
      await until(() => C.dlg && C.dlg.cancel === false); seen.push(C.dlg.msg)
      C.dlgClose(true); await q
    }
    const course = C.course, courses = C.COURSES.slice()
    await refuse(C.addCourse, '26:X'); expect(C.COURSES).toEqual(courses)
    await refuse(C.renCourse, '26:X'); expect(C.course).toBe(course); expect(C.COURSES).toEqual(courses)
    expect(seen, 'only the course paths refuse now').toEqual([COLON, COLON])
    /* syllabus names now ACCEPT a colon: add one, rename it, then delete it */
    const backTo = C.curSylId()
    p = C.addSyl(); await answer('New:syl'); await p; await C.whenLoaded()
    expect(C.curSylName(), 'addSyl accepts a colon label').toBe('New:syl')
    p = C.renSyl(); await answer('x:y'); await p; await C.whenLoaded()
    expect(C.curSylName(), 'renSyl accepts a colon label').toBe('x:y')
    p = C.delSyl(); await answer(true); await p; await C.whenLoaded()
    await C.switchSyllabus(backTo); expect(C.curSylId()).toBe(backTo)
  })

  it('renaming a CUSTOM marks it userNamed so the label travels through export (Fable finding 5)', async () => {
    /* sylcatEntryOf emits userNamed only when set, and upsertSylEntry only adopts
       a file's label when it is — so a custom rename was silently lost on
       re-import. renSyl now stamps userNamed on EVERY rename, not just built-ins. */
    const backTo = C.curSylId()
    let p: Promise<any> = C.addSyl(); await answer('Draft'); await p; await C.whenLoaded()
    const id = C.curSylId()
    expect(id.startsWith('sc'), 'a fresh custom, not a built-in').toBe(true)
    p = C.renSyl(); await answer('Instructor Copy'); await p; await C.whenLoaded()
    expect(C.curSylName()).toBe('Instructor Copy')
    const charts = await C.collectCharts([id])
    const entry = (charts.sylcat || []).find((e: any) => e.id === id)
    expect(entry && entry.base, 'a custom carries no base').toBeUndefined()
    expect(entry && entry.userNamed, 'the custom rename is stamped userNamed so it survives a round trip').toBe(true)
    /* cleanup: delete the custom, back to the source */
    p = C.delSyl(); await answer(true); await p; await C.whenLoaded()
    await C.switchSyllabus(backTo)
  })

  it('§8: Duplicate syllabus and Import “Add as new” ACCEPT a colon label', async () => {
    if (C.sylDirty) await C.saveChangesClick()
    const backTo = C.curSylId()
    /* dupSyl accepts a colon label */
    let p: Promise<any> = C.dupSyl(); await answer('dup:x'); await p; await C.whenLoaded()
    expect(C.curSylName(), 'dupSyl accepts a colon').toBe('dup:x')
    p = C.delSyl(); await answer(true); await p; await C.whenLoaded()
    await C.switchSyllabus(backTo)
    /* export the current chart, re-import, choose Add as new under a colon name */
    const charts = await C.collectCharts([backTo])
    ;(window as any).__pickOpenForTests = async () => ({ name: 'x.json', text: JSON.stringify(FMT.buildFile({ savedAt: 'x', charts })) })
    try {
      p = C.importClick()
      await until(() => C.dlg && /already exists/.test(C.dlg.msg)); C.dlgClose('__alt__')   /* Add as new */
      await answer('imp:x')
      await until(() => C.dlg); C.dlgClose(true); await p                                    /* closing report */
    } finally { delete (window as any).__pickOpenForTests }
    expect(C.allSylNames(), 'the colon-named import was accepted as a new syllabus').toContain('imp:x')
    /* cleanup: delete the imported one, back to the source */
    await C.switchSyllabus(C.sylIdOf('imp:x'))
    p = C.delSyl(); await answer(true); await p; await C.whenLoaded()
    await C.switchSyllabus(backTo)
  })

  it('a student rename changes only the label — the enrolment id, the person link and the id-keyed records stay put', async () => {
    /* 10 Sep 26: the whole point of the enrolment id is that the name is just
       a label. A rename must move nothing in storage but the roster entry's
       own name; every record still files under the id. */
    let p: Promise<any> = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
    const before = C.byName('RANGER')!                 /* on the course, linked to p1 */
    const markKey = `v3:${C.course}:${C.curSyl()}:m:${before.id}`
    const marksVal = (await storage.get(markKey))!.value
    p = C.renameStudent(before.id); await answer('viper'); await p; await C.whenLoaded()
    const after = C.byName('VIPER')!
    expect(C.byName('RANGER'), 'the old label is gone').toBeNull()
    expect(after.id, 'the same enrolment id').toBe(before.id)
    expect(after.pid, 'still linked to the same person').toBe('p1')
    expect(C.linkedPerson(after.id)).toEqual(HELD(P[0]))
    const stored = JSON.parse((await rec(`v3:${C.course}:${C.curSyl()}:roster`))!.value)
    expect(stored.find((r: any) => r.id === before.id).name, 'the roster carries the new label under the same id').toBe('VIPER')
    expect((await storage.get(markKey))!.value, 'the id-keyed mark record is untouched').toBe(marksVal)
    expect(await storage.get(`v3:${C.course}:${C.curSyl()}:m:VIPER`), 'nothing is filed under the label').toBeNull()
    /* rename back so the neighbouring tests still find RANGER */
    p = C.renameStudent(after.id); await answer('ranger'); await p; await C.whenLoaded()
    expect(C.byName('RANGER')!.id).toBe(before.id)
  })

  it('a rename is refused when another student on the course already has that name', async () => {
    /* two enrolments sharing a name is the ambiguity + Add refuses — byName and
       the dropdown would resolve one of them at random. Checked course-wide. */
    let p: Promise<any> = C.addStudent(); await answer('renalpha'); await p; await C.whenLoaded()
    p = C.addStudent(); await answer('renbravo'); await p; await C.whenLoaded()
    const a = C.byName('RENALPHA')!, b = C.byName('RENBRAVO')!
    p = C.renameStudent(a.id); await answer('renbravo')
    await until(() => C.dlg && C.dlg.cancel === false)
    expect(C.dlg.msg, 'an alert, not a question').toMatch(/already on this course/)
    C.dlgClose(true); await p; await C.whenLoaded()
    expect(C.byName('RENALPHA')!.id, 'the rename was refused; the old name stands').toBe(a.id)
    expect(C.byName('RENBRAVO')!.id, 'and the other student is untouched').toBe(b.id)
    let rm = C.removeStudent(a.id); await answer(true); await rm
    rm = C.removeStudent(b.id); await answer(true); await rm
  })

  it('a student rename may carry a colon (a label, not a key); blank, unchanged and cancelled are no-ops', async () => {
    let p: Promise<any> = C.addStudent(); await answer('rentemp'); await p; await C.whenLoaded()
    const t = C.byName('RENTEMP')!
    p = C.renameStudent(t.id); await answer('a:b'); await p; await C.whenLoaded()   /* colon accepted */
    expect(C.byName('A:B')!.id, 'a colon in a student label is fine').toBe(t.id)
    for (const v of [null, '   ', 'A:B', 'a:b']) { p = C.renameStudent(t.id); await answer(v); await p; await C.whenLoaded() }
    expect(C.roster.filter((r: any) => r.id === t.id).length, 'still exactly one entry').toBe(1)
    expect(C.byName('A:B')!.id, 'unchanged').toBe(t.id)
    const rm = C.removeStudent(t.id); await answer(true); await rm
  })

  it('a rename works for a member — the Tracker has no admin-only edits (D121)', async () => {
    let p: Promise<any> = C.addStudent(); await answer('renlock'); await p; await C.whenLoaded()
    const l = C.byName('RENLOCK')!
    resetSession({ user: 'us', role: 'main' })
    p = C.renameStudent(l.id); await answer('renfree'); await p; await C.whenLoaded()
    expect(C.byName('RENFREE')!.id, 'a member renames like anyone').toBe(l.id)
    resetSession({ user: 'ad', role: 'admin' })
    const rm = C.removeStudent(l.id); await answer(true); await rm
  })

  it('a rename keeps every chart of the course in step — one enrolment reads one label on all its syllabi', async () => {
    /* findEnrolment relies on every chart agreeing on the name; a person can be
       on several syllabi under one id (added on each — dupSyl no longer copies
       students, §6), so a rename must reach them all. */
    if (C.sylDirty) await C.saveChangesClick()
    const sylA = C.curSylId()
    let p: Promise<any> = C.addStudent(); await answer('RENSYNC'); await p; await C.whenLoaded()
    const id = C.byName('RENSYNC')!.id
    p = C.addSyl(); await answer('RENSYNC TWO'); await p; await C.whenLoaded()   /* a second (empty) syllabus */
    const sylB = C.curSylId()
    p = C.addStudent(); await answer('RENSYNC'); await p; await C.whenLoaded()   /* same name → the SAME enrolment id */
    expect(C.byName('RENSYNC')!.id, 'one enrolment on both charts').toBe(id)
    p = C.renameStudent(id); await answer('RENSYNCED'); await p; await C.whenLoaded()
    const labelOn = (sid: string) => rec(`v3:${C.course}:${sid}:roster`).then((v: any) => JSON.parse(v.value).find((r: any) => r.id === id)?.name)
    expect(await labelOn(sylB), 'the visible chart').toBe('RENSYNCED')
    expect(await labelOn(sylA), 'and the other syllabus the id sits on').toBe('RENSYNCED')
    let rm = C.removeStudent(id); await answer(true); await rm                   /* off B */
    p = C.delSyl(); await answer(true); await p; await C.whenLoaded()            /* delete the copy syllabus */
    await C.switchSyllabus(sylA)
    rm = C.removeStudent(id); await answer(true); await rm                       /* off A */
  })

  it('removing the student takes their entry with them; renaming the course is a label change — the id and the records under it are untouched, the person survives', async () => {
    const ranger = C.byName('RANGER')!, bravo = C.byName('BRAVO')!
    let p: Promise<any> = C.removeStudent(ranger.id); await answer(true); await p
    expect(C.roster.map((r: any) => r.name)).not.toContain('RANGER')
    expect(C.byName('RANGER')).toBeNull()
    const old = C.course, oldName = C.courseName(old)   /* course ids (1B-i): rename is label-only, the id never moves */
    p = C.renCourse(); await answer('LINKTEST'); await p
    expect(C.course, 'the id is unchanged by a rename').toBe(old)
    expect(C.courseName(old), 'only the label changed').toBe('LINKTEST')
    /* the records stay under the id, and the person survives on the entry */
    expect(C.byName('BRAVO')!.id, 'the same enrolment').toBe(bravo.id)
    expect(C.byName('BRAVO')!.pid).toBe('p2')
    expect((await storage.get(`v3:${old}:${C.curSyl()}:m:${bravo.id}`)), 'their marks stay under the id — a rename moves nothing').toBeTruthy()
    expect(C.linkedPerson(bravo.id)).toEqual(HELD(P[1]))
    p = C.renCourse(); await answer(oldName); await p
    expect(C.courseName(old)).toBe(oldName)
    expect(C.byName('BRAVO')!.pid).toBe('p2')
    expect(await storage.get('v3:links'), 'and no separate links record was ever written back').toBeNull()
  })

  it('every mark and date write stamps who and when; undo restores the earlier stamp verbatim', async () => {
    const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
    while (C.canUndo()) await C.doUndo()
    setWhoami(() => 'Tester')
    const B = C.byName('BRAVO')!.id           /* a student is an enrolment id */
    C.setActive(B)
    C.openPop('ST-01', at); await C.popGrade('dco')
    const m1 = { ...(C.marks as any)[B]['ST-01'] }
    expect(m1.by).toBe('Tester'); expect(m1.at).toMatch(ISO)
    await new Promise(r => setTimeout(r, 5))
    setWhoami(() => 'Second')
    C.openPop('ST-01', at); await C.popFail(1)
    const m2 = (C.marks as any)[B]['ST-01']
    expect(m2.by).toBe('Second'); expect(m2.at).toMatch(ISO); expect(m2.at).not.toBe(m1.at)
    await C.doUndo()
    expect((C.marks as any)[B]['ST-01']).toEqual(m1)
    await C.doRedo()
    expect((C.marks as any)[B]['ST-01']).toEqual(m2)
    /* the two date writers on the mark, then the two on the dates record */
    await C.setDoneDate(B, 'ST-01', '2026-08-10')
    expect((C.marks as any)[B]['ST-01'].by).toBe('Second')
    await C.setFailDate(B, 'ST-01', 0, '2026-08-11')
    expect((C.marks as any)[B]['ST-01'].at).not.toBe(m2.at)
    ;(C.dates as any)[B] = { lastSyll: null, lastCurr: null }
    await C.setLastCurr(B, '2026-01-05')
    expect((C.dates as any)[B]).toMatchObject({ lastCurr: '2026-01-05', by: 'Second' })
    expect((C.dates as any)[B].at).toMatch(ISO)
    /* nobody wired: `by` is omitted, never an empty name (RE-POINTED 18 Oct 26: the typed down days and the Upchit box
       that wrote this record went — D1002; Last Flown is the dates record's writer now) */
    setWhoami(null)
    await C.setLastCurr(B, '2026-01-07')
    expect((C.dates as any)[B].lastCurr).toBe('2026-01-07')
    expect('by' in (C.dates as any)[B]).toBe(false)
    expect((C.dates as any)[B].at).toMatch(ISO)
    await C.setLastSyll(B, '2026-01-06')
    expect((C.dates as any)[B]).toMatchObject({ lastSyll: '2026-01-06', lastCurr: '2026-01-06' })
    while (C.canUndo()) await C.doUndo()
  })

  it('Export carries the person on the entry; a LEGACY file’s string roster and links block import as entries with a pid', async () => {
    let text = ''
    ;(window as any).__pickSaveForTests = async (name: string) => ({ name, createWritable: async () => ({ write: async (t: string) => { text = t }, close: async () => {} }) })
    C.openCopy(); C.setCopyOpt('students', true)
    let p: Promise<any> = C.saveCopyClick(); await answer(true); await p
    let f = JSON.parse(text)
    expect(f.contains).toEqual({ charts: true, students: true, links: false })
    expect('links' in f, 'the separate links record is gone from the file').toBe(false)
    const syl = C.curSyl()
    const out = f.students.byCourse[C.course].bySyllabus[syl].roster
    expect(out.find((e: any) => e.name === 'BRAVO')).toEqual({ id: C.byName('BRAVO')!.id, name: 'BRAVO', pid: 'p2' })
    /* charts only: no names, no people */
    C.openCopy(); p = C.saveCopyClick(); await answer(true); await p
    f = JSON.parse(text)
    expect(f.contains.students).toBe(false); expect(f.contains.links).toBe(false); expect('students' in f).toBe(false)
    delete (window as any).__pickSaveForTests

    /* a v3 file (id-keyed syllabus + sylcat, passing the guardrail) whose
       ENROLMENT layer is the legacy string roster + links block: the converter
       lands both as entries carrying their pid, and drops a link naming somebody
       on no roster of that course. */
    const students = { courses: ['LINKIMP'], sylcat: [{ id: syl, name: C.sylName(syl) }], byCourse: { LINKIMP: { plan: { sylId: syl }, lulls: {}, pace: {}, bySyllabus: { [syl]: { roster: ['ALPHA'], marks: {}, dates: {} } } } } }
    const links = { LINKIMP: { ALPHA: 'p1', GHOST: 'p2' } }
    const feed = () => { (window as any).__pickOpenForTests = async () => ({ name: 'x.json', text: JSON.stringify(F.buildFile({ students, links, savedAt: 'x' })) }) }
    feed(); p = C.importClick()
    await until(() => C.dlg && /students and marks/.test(C.dlg.msg)); C.dlgClose(false)
    await until(() => C.dlg && /Nothing was brought in/.test(C.dlg.msg)); C.dlgClose(true); await p
    expect(C.courseIdOf('LINKIMP'), 'no course by that name yet').toBeNull()
    feed(); p = C.importClick()
    await until(() => C.dlg && /students and marks/.test(C.dlg.msg)); C.dlgClose(true)
    await until(() => C.dlg && /restored/.test(C.dlg.msg)); C.dlgClose(true); await p
    const limp = C.courseIdOf('LINKIMP')
    expect(limp, 'the imported course exists, under a minted id').toBeTruthy()
    const r = JSON.parse((await rec(`v3:${limp}:${syl}:roster`))!.value)
    expect(r, 'GHOST is on no roster of that course').toEqual([{ id: expect.stringMatching(/^s/), name: 'ALPHA', pid: 'p1' }])
    expect((await storage.get(`v3:${limp}:idmig`))!.value, 'the imported course is already id-keyed').toBe('1')
    delete (window as any).__pickOpenForTests
  })

  it('TrackerPage wires the bridge once; an unrelated Raptor notify is a no-op; the chunk never imports the engine', () => {
    wireTrackerPeople()
    const first = getPeople()
    /* one squadron's people since multi-squadron step 4 — the squadron the Tracker's doorway is bound to (else the
       signed-in person's): its + Add never offers another squadron's man */
    const unit = storageUnit() || myUnit(rosterToday())
    expect(first).toEqual(projectForTracker(unitPeople(unit, rosterToday())))
    expect(Object.keys(PEOPLE).some(id => homeUnitOf(id, rosterToday()) !== unit), 'the roster holds another squadron\'s men').toBe(true)
    expect(first.every((p: any) => homeUnitOf(p.id, rosterToday()) === unit), 'none of them offered here').toBe(true)
    let n = 0
    const off = C.subscribe(() => { n++ })
    raptorNotify()
    expect(getPeople(), 'same roster, same array').toBe(first)
    expect(n, 'and the Tracker was not told').toBe(0)
    wireTrackerPeople(); raptorNotify()
    expect(n, 'a second wire is not a second subscriber').toBe(0)
    off()
    const page = readFileSync(join(__dirname, 'TrackerPage.tsx'), 'utf8')
    expect(page).toMatch(/from '\.\/peoplewire'/)
    expect(page).toMatch(/wireTrackerPeople\(\)/)
    /* people.js is import-free like role.js, and the lazy chunk reaches Raptor
       through it alone — nothing under app/ or components/ imports the wire,
       the engine or the store */
    expect(readFileSync(join(__dirname, 'people.js'), 'utf8')).not.toMatch(/^\s*import /m)
    for (const dir of ['app', 'components']) {
      for (const f of readdirSync(join(__dirname, dir))) {
        if (!/\.(jsx?|tsx?)$/.test(f) || /\.test\./.test(f)) continue
        const src = readFileSync(join(__dirname, dir, f), 'utf8')
        expect(src, dir + '/' + f).not.toMatch(/from '[^']*(peoplewire|\/engine\/|\/state\/)/)
      }
    }
  })

  /* 10 Sep 26: the enrolment belongs to the COURSE, and a chart being hidden
     does not un-enrol anybody. + Add looked at the VISIBLE syllabi only, so a
     student sitting on a hidden chart earned a second id — and their pace and
     lull periods, which hang off the course, would have split away from it. */
  it('+ Add reuses the enrolment of somebody who is only on a HIDDEN chart, rather than minting a second id', async () => {
    setPeople(P)
    const syl = C.curSyl()
    const other = (C.allSylIds() as string[]).find((n: string) => n !== syl)!
    const entry = { id: 'sHIDDENONE', name: 'RANGER', pid: 'p1' }
    /* through the Tracker's own record door: a list changed behind it reads back short, which stops a Remove (31 Dec 26) */
    await C.storeRecordForTests(`v3:${C.course}:${other}:roster`, JSON.stringify([entry]))
    ;(C.SYL_HIDDEN as string[]).push(other)
    try {
      const n = C.roster.length
      const p = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
      const r = C.byName('RANGER')!
      expect(r.id, 'the same enrolment, not a second one').toBe(entry.id)
      expect(C.roster.length, 'one new row on this chart, one enrolment across the course').toBe(n + 1)
      expect(C.active).toBe(entry.id)
    } finally {
      ;(C.SYL_HIDDEN as string[]).splice((C.SYL_HIDDEN as string[]).indexOf(other), 1)
      await C.storeRecordForTests(`v3:${C.course}:${other}:roster`, '[]')
      const rm = C.removeStudent(entry.id); await answer(true); await rm
    }
  })

  it('+ Add mints an entry: a typed name has no pid, a picked person carries theirs; same name or same person is not added twice', async () => {
    setPeople(P)
    let p = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
    const r = C.byName('RANGER')!
    expect(r).toEqual({ id: expect.stringMatching(/^s/), name: 'RANGER', pid: 'p1' })
    expect(C.active).toBe(r.id); expect(C.linkedPerson(r.id)).toEqual(HELD(P[0]))
    p = C.addStudent(); C.dlgClose('solo'); await p; await C.whenLoaded()
    expect(C.byName('SOLO')).toEqual({ id: expect.stringMatching(/^s/), name: 'SOLO' })
    const n = C.roster.length
    p = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
    p = C.addStudent(); C.dlgClose('SOLO'); await p; await C.whenLoaded()
    expect(C.roster.length).toBe(n)
    expect((await storage.get('v3:' + C.course + ':' + C.curSyl() + ':m:' + r.id))!.value).toBe('{}')
    expect(await storage.get('v3:' + C.course + ':' + C.curSyl() + ':m:RANGER')).toBeNull()
  })

  /* 10 Sep 26, the stable-ids round: a student is no longer their typed name.
     A roster entry is { id, name, pid? } and every per-student record files
     under the id, so a browser that already holds name-keyed data has to be
     converted — once per course, at the load — and the old links record folds
     into the entry's pid. */
  /* 10 Sep 26, the stable-ids round, the remaining pins. The enrolment id is
     the record's key everywhere a student is filed, and the name is a label
     read off the roster entry — so these walk the surfaces where the two used
     to be the same thing: one mark and its undo step, a removal, a course
     rename, a syllabus duplicate, a second load, a legacy file coming in, an
     interrupted conversion, a course nobody has opened since the upgrade, and
     the one-enrolment-per-person-per-course rule. */
  it('a mark files under the id, never the name; undo carries the id and the tooltip reads the name', async () => {
    let r = C.byName('SOLO')
    if (!r) { const p = C.addStudent(); C.dlgClose('solo'); await p; await C.whenLoaded(); r = C.byName('SOLO')! }
    C.setActive(r.id); C.openPop('ST-01', { clientX: 0, clientY: 0 }); await C.popGrade('dco')
    expect(C.gradeOf(r.id, 'ST-01')).toBe('dco')
    expect(JSON.parse((await storage.get(`v3:${C.course}:${C.curSyl()}:m:${r.id}`))!.value)['ST-01'].g).toBe('dco')
    expect(await storage.get(`v3:${C.course}:${C.curSyl()}:m:SOLO`), 'nothing is filed under the name').toBeNull()
    expect(C.undoWhat(), 'the step carries the id; the tooltip reads the name off the entry').toMatch(/for SOLO$/)
    await C.doUndo(); expect(C.gradeOf(r.id, 'ST-01')).toBe(0)
  })

  it('removing a student drops the id-keyed records and prunes their undo steps', async () => {
    const r = C.byName('SOLO')!; C.setActive(r.id)
    /* this pin owns its own precondition rather than inheriting an empty stack
       from the one above it: drain first, so the only step in the history when
       the removal runs is the one this test just made for this student */
    while (C.canUndo()) await C.doUndo()
    C.openPop('ST-01', { clientX: 0, clientY: 0 }); await C.popGrade('dco')
    expect(C.canUndo(), 'a step to prune').toBe(true)
    const p = C.removeStudent(r.id); C.dlgClose(true); await p; await C.whenLoaded()
    expect(C.byName('SOLO')).toBeNull(); expect((C.marks as any)[r.id]).toBeUndefined()
    /* the store deletes for real here (storage.js has its own delete), so a
       dropped record reads back as null rather than as delKey's '' tombstone */
    for (const k of [C.curSyl() + ':m:' + r.id, C.curSyl() + ':d:' + r.id, 'pace:' + r.id, 'lulls:' + r.id, 'last:' + r.id])
      expect(await storage.get('v3:' + C.course + ':' + k), k).toBeNull()
    expect(C.canUndo(), 'their step went with them — an Undo cannot mark nobody’s chart').toBe(false)
  })

  it('a course rename is a label change and a syllabus duplicate copies the id-keyed records; the pid rides along', async () => {
    if (C.sylDirty) await C.saveChangesClick()   /* these tests answer ONE question per dialog */
    let p: Promise<any> = C.addStudent(); C.dlgClose({ pick: 'p2' }); await p; await C.whenLoaded()
    const b = C.byName('BRAVO')!; C.setActive(b.id)
    C.openPop('ST-01', { clientX: 0, clientY: 0 }); await C.popGrade('dco')
    const old = C.course, oldName = C.courseName(old), syl = C.curSyl()
    p = C.renCourse(); await answer('IDTEST'); await p; await C.whenLoaded()
    expect(C.course, 'a course rename is label-only (1B-i): the id, and every record under it, stay put').toBe(old)
    expect(C.courseName(old)).toBe('IDTEST')
    expect(C.byName('BRAVO')).toEqual(b)                                   // same id, same pid
    expect(C.gradeOf(b.id, 'ST-01')).toBe('dco')
    expect((await storage.get('v3:' + old + ':' + syl + ':m:' + b.id))!.value, 'the marks stay under the id').toContain('dco')
    expect((await storage.get('v3:' + old + ':idmig'))!.value).toBe('1')
    /* a syllabus DUPLICATE copies the flow + layout under a fresh id, with an
       EMPTY student layer (§6, "keep charts / reset marks" — a change from the
       pre-1B-ii dup that copied every mark) */
    p = C.dupSyl(); await answer(C.sylName(syl) + ' copy'); await p; await C.whenLoaded()
    const copyId = C.curSylId()
    expect(copyId, 'a fresh minted id, not the source').not.toBe(syl)
    expect(C.curSylName()).toBe(C.sylName(syl) + ' copy')
    expect(C.roster, 'the copy starts with no students').toEqual([])
    expect(await storage.get('v3:' + old + ':' + copyId + ':m:' + b.id), 'no marks copied to the copy').toBeNull()
    p = C.delSyl(); await answer(true); await p; await C.whenLoaded()
    /* delSyl lands on firstOtherSylId; put the picker back on the source so the
       checks below read the roster this test built */
    if (C.curSylId() !== syl) { await C.switchSyllabus(syl); await C.whenLoaded() }
    expect(C.byName('BRAVO'), 'the source chart still has BRAVO with their mark').toEqual(b)
    expect(C.gradeOf(b.id, 'ST-01')).toBe('dco')
    p = C.renCourse(); await answer(oldName); await p; await C.whenLoaded()
    expect(C.courseName(old)).toBe(oldName); expect(C.byName('BRAVO')).toEqual(b)
  })

  it('the migration is a no-op on a second load, and an entry roster written by an import is left alone', async () => {
    const before = JSON.stringify(C.roster); await C.loadCourse(C.course); await C.whenLoaded()
    expect(JSON.stringify(C.roster)).toBe(before)
  })

  it('the v3 student guardrail (§19): a pre-v3 (name-keyed syllabus) student block is REFUSED; a v3 export round-trips', async () => {
    /* [TRK-CSID] 1B-ii owner guardrail: student MARKS/rosters/plan pointers import
       ONLY from an id-native v3 file carrying a sylcat. A name-keyed syllabus
       block (or one with no sylcat) is turned away with a plain message — no
       partial write — so old backups can never mis-file marks. Charts still
       import from any version (tested elsewhere). */
    await expect(C.applyStudents({ courses: ['LEG'], byCourse: { LEG: { plan: { sylName: '2026' }, lulls: {}, pace: {}, bySyllabus: { '2026': { roster: [{ id: 's9', name: 'ALPHA' }], marks: { s9: { 'ST-01': { g: 'dco' } } }, dates: {} } } } } }, null))
      .rejects.toThrow(/older version/)
    expect(C.courseIdOf('LEG'), 'nothing was written — the whole student import was refused').toBeNull()
    /* a legacy plan pointer with an EMPTY bySyllabus must ALSO be refused, not slip
       through the no-references shortcut (review CSID-REV-09) */
    await expect(C.applyStudents({ courses: ['LEG2'], byCourse: { LEG2: { plan: { sylName: 'Training' }, bySyllabus: {} } } }, null))
      .rejects.toThrow(/older version/)
    expect(C.courseIdOf('LEG2'), 'the dangling legacy plan pointer wrote nothing').toBeNull()
    /* a PRE-v3 (version 2) block with an ID-SHAPED syllabus name + a sylcat must
       still be refused — the version is the provenance, not the spelling (CSID-B03) */
    await expect(C.applyStudents({ courses: ['LEG3'], sylcat: [{ id: 'sb2026', name: '2026' }], byCourse: { LEG3: { plan: { sylId: 'sb2026' }, bySyllabus: { sb2026: { roster: [{ id: 's8', name: 'Q' }], marks: {}, dates: {} } } } } }, null, 2))
      .rejects.toThrow(/older version/)
    expect(C.courseIdOf('LEG3'), 'a v2 id-shaped block wrote nothing').toBeNull()
    /* and a genuine v3 export (collectStudents) carries the identity sylcat and no links block */
    const out = await C.collectStudents()
    expect(Array.isArray(out.sylcat), 'a v3 export carries an identity-only sylcat').toBe(true)
    expect(FMT.buildFile({ students: out, savedAt: 'x' }).contains.links, 'the separate links block is retired').toBe(false)
  })

  /* D1015 (18 Oct 26): a CURRENT file whose student marks point at a chart that is in neither the file nor this Tracker is
     not an older file — the refusal says the chart is missing, in his wording B; the older-file words stay for older files
     (the test above), and nothing is written either way */
  it('D1015: a v3 student block for a chart neither the file nor the Tracker has is refused with the not-carried words', async () => {
    await expect(C.applyStudents({ courses: ['NOCH'], sylcat: [], byCourse: { NOCH: { plan: { sylId: 'scmissing' }, lulls: {}, pace: {}, bySyllabus: { scmissing: { roster: [{ id: 'm1', name: 'MIKE' }], marks: {}, dates: {} } } } } }, null, 3))
      .rejects.toThrow(/belong to a chart this file doesn.t carry/)
    expect(C.courseIdOf('NOCH'), 'nothing was written').toBeNull()
    const parsed = {
      version: 3,
      charts: { sylcat: [], syllabi: {}, order: [], layouts: {}, eventInfo: {} },
      students: { sylcat: [], courses: ['NOCH2'], byCourse: { NOCH2: { plan: { sylId: 'scgone' }, lulls: {}, pace: {}, bySyllabus: { scgone: { roster: [{ id: 'm2', name: 'MAX' }], marks: {}, dates: {} } } } } },
      links: null,
    }
    expect(C.normalizeImport(parsed).studentsRefused, 'the file turns the students away; the import then says D1015’s words (core.js)').toBe(true)
  })

  it('a v3 student reference described in the CHARTS catalogue (not students.sylcat) resolves — completeness is the UNION (review CSID-IR-03)', () => {
    /* §15 completeness is against the union of both catalogues. A v3 file can carry
       the full identity in charts.sylcat with students.sylcat=[] and still reference
       it from a student block — that is a resolvable reference, not a refusal. */
    const parsed = {
      version: 3,
      charts: { sylcat: [{ id: 'sb2026', name: '2026', base: '2026' }], syllabi: { sb2026: [{ id: 'ST-01', type: 'acad', prereqs: [] }] }, order: ['sb2026'], layouts: {}, eventInfo: {} },
      students: { sylcat: [], courses: ['XCOURSE'], byCourse: { XCOURSE: { plan: { sylId: 'sb2026' }, lulls: {}, pace: {}, bySyllabus: { sb2026: { roster: [{ id: 'z1', name: 'ZED' }], marks: {}, dates: {} } } } } },
      links: null,
    }
    const norm = C.normalizeImport(parsed)
    expect(norm.studentsRefused, 'the union resolves the reference — the student block is not refused').toBe(false)
    expect(norm.students, 'the student block survives').not.toBeNull()
    expect(Object.keys(norm.students.byCourse.XCOURSE.bySyllabus), 'the sb2026 block is carried through').toEqual(['sb2026'])
  })

  /* THE STORE'S IDS WIN ON IMPORT (bug-check, 10 Sep 26). The id is random by
     design, so two browsers that converted the same names minted different
     ids for the same people; a laptop's export brought into the phone then
     landed each student a second time, under the file's id — the same name on
     two charts under two ids, pace and lull periods under one and marks under
     the other. Import now matches the file's students to the enrolments the
     course already has (ids.js reconcileIds), adds to the chart instead of
     writing it over, and carries the label to the charts the file did not
     touch. */
  it('an import from another browser lands on the enrolments already here — one id each, by name for a typed student and by person for a linked one, marks reachable, every chart agreeing', async () => {
    let p: Promise<any> = C.addCourse(); await answer('XBROWSER'); await p; await C.whenLoaded()
    const xid = C.course                    /* the minted course id (course ids, 1B-i) */
    const syl1 = C.curSyl()
    p = C.addStudent(); C.dlgClose('pilot one'); await p; await C.whenLoaded()
    p = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
    const s1 = C.byName('PILOT ONE')!.id, sR = C.byName('RANGER')!.id
    p = C.addSyl(); await answer('XB TWO'); await p; await C.whenLoaded()
    const syl2 = C.curSylId()
    p = C.addStudent(); C.dlgClose('pilot one'); await p; await C.whenLoaded()
    p = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
    expect(C.byName('PILOT ONE')!.id, 'one enrolment on both charts').toBe(s1); expect(C.byName('RANGER')!.id).toBe(sR)
    /* the laptop's export: the same two under the ids minted THERE, the linked
       one renamed there too, on the one chart the laptop has */
    await C.applyStudents(withCat({ courses: ['XBROWSER'], byCourse: { XBROWSER: { plan: { sylId: syl1 }, lulls: {}, pace: { sLAPTOP: { epw: '3' } },
      bySyllabus: { [syl1]: { roster: [{ id: 'sLAPTOP', name: 'PILOT ONE' }, { id: 'sLAPR', name: 'RANGER NEW', pid: 'p1' }], marks: { sLAPTOP: { 'ST-01': { g: 'dco' } }, sLAPR: { 'ST-01': { g: 'marg' } } }, dates: {} } } } } }), null)
    await C.whenLoaded()
    expect(C.course, 'the file reconciled to the store course by name').toBe(xid); expect(C.courseName(xid)).toBe('XBROWSER'); expect(C.curSyl()).toBe(syl1)
    expect(C.byName('PILOT ONE')!.id, 'the store’s id, not the file’s').toBe(s1)
    expect(C.byName('RANGER NEW')!.id, 'matched by the person, whatever the callsign').toBe(sR); expect(C.byName('RANGER')).toBeNull()
    expect(C.gradeOf(s1, 'ST-01')).toBe('dco'); expect(C.gradeOf(sR, 'ST-01')).toBe('marg')
    expect(await storage.get('v3:' + xid + ':' + syl1 + ':m:sLAPTOP'), 'nothing filed under the file’s id').toBeNull()
    expect(C.paceOf(s1).epw, 'the file’s pace, under the one id').toBe('3')
    expect(JSON.parse((await rec('v3:' + xid + ':' + syl2 + ':roster'))!.value), 'the chart the file did not carry reads the label it brought').toEqual([{ id: s1, name: 'PILOT ONE' }, { id: sR, name: 'RANGER NEW', pid: 'p1' }])
  })
  it('a student added since the export is still on the chart after the file comes in — added to what is here, not written over it', async () => {
    let p: Promise<any> = C.addStudent(); C.dlgClose('pilot two'); await p; await C.whenLoaded()
    const s2 = C.byName('PILOT TWO')!.id, syl1 = C.curSyl()
    C.setActive(s2); C.openPop('ST-02', at); await C.popGrade('dpco')
    await C.applyStudents(withCat({ courses: ['XBROWSER'], byCourse: { XBROWSER: { plan: { sylId: syl1 }, lulls: {}, pace: {},
      bySyllabus: { [syl1]: { roster: [{ id: 'sLAPTOP', name: 'PILOT ONE' }], marks: { sLAPTOP: { 'ST-01': { g: 'marg' } } }, dates: {} } } } } }), null)
    await C.whenLoaded()
    expect(C.roster.map((r: any) => r.name)).toEqual(['PILOT ONE', 'RANGER NEW', 'PILOT TWO'])
    expect(C.byName('PILOT TWO')!.id).toBe(s2)
    expect(C.gradeOf(s2, 'ST-02'), 'their marks are untouched').toBe('dpco')
    expect(C.gradeOf(C.byName('PILOT ONE')!.id, 'ST-01'), 'the file’s mark for its own student lands').toBe('marg')
  })
  it('an older, name-keyed backup restored over a converted course lands on the existing ids — nothing filed under them is orphaned', async () => {
    const s1 = C.byName('PILOT ONE')!.id, syl1 = C.curSyl(), xid = C.courseIdOf('XBROWSER')
    await storage.set('v3:' + xid + ':lulls:' + s1, JSON.stringify([{ start: '2026-01-01', end: '2026-01-02' }]))
    /* the SYLLABUS layer is v3 (an id + sylcat); the ENROLMENT layer is the
       legacy string form still supported — reconcileIds lands 'PILOT ONE' on the
       existing enrolment id s1 (the "older backup lands on existing ids" case). */
    await C.applyStudents(withCat({ courses: ['XBROWSER'], byCourse: { XBROWSER: { plan: { sylId: syl1 },
      bySyllabus: { [syl1]: { roster: ['PILOT ONE'], marks: { 'PILOT ONE': { 'ST-03': { g: 'dco' } } }, dates: {} } } } } }), null)
    await C.whenLoaded()
    expect(C.byName('PILOT ONE')!.id).toBe(s1)
    expect(C.gradeOf(s1, 'ST-03')).toBe('dco')
    expect(C.lulls[s1].length, 'the lull period filed under the id is still theirs').toBe(1)
    /* the XBROWSER trio (this and the two above) built on a course they created;
       hand the current course back to the block's home so the order-dependent
       tests after this one open on a clean, known course */
    await C.loadCourse(homeCourse); await C.whenLoaded()
  })

  it('an import naming a DIFFERENT person under an existing callsign is REFUSED whole — the student here keeps their id and marks (bug-check 11 Sep 26)', async () => {
    const prevCourse = C.course, prevCourses = (C.COURSES as string[]).slice()
    const prevList = await (core as any).storedRecordForTests('v3:courses')
    try {
      let p: Promise<any> = C.addCourse(); await answer('CLASH'); await p; await C.whenLoaded()
      const syl = C.curSyl()
      p = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()   // RANGER, linked to person p1
      const sR = C.byName('RANGER')!.id
      C.setActive(sR); C.openPop('ST-01', at); await C.popGrade('dco')
      /* a file bringing a DIFFERENT person also called RANGER (a different pid).
         Old behaviour: the store's RANGER silently dropped, its 'dco' orphaned. */
      const bring = () => C.applyStudents(withCat({ courses: ['CLASH'], byCourse: { CLASH: { plan: { sylId: syl }, lulls: {}, pace: {},
        bySyllabus: { [syl]: { roster: [{ id: 'fZ', name: 'RANGER', pid: 'pZZ' }], marks: { fZ: { 'ST-01': { g: 'marg' } } }, dates: {} } } } } }), null)
      await expect(bring()).rejects.toThrow(/different person/)
      await C.whenLoaded()
      expect(C.byName('RANGER')!.id, 'the student here is untouched').toBe(sR)
      expect(C.gradeOf(sR, 'ST-01'), 'their mark is intact, not orphaned').toBe('dco')
      expect(await storage.get('v3:CLASH:' + syl + ':m:fZ'), 'nothing was written under the file id').toBeNull()
    } finally {
      ;(C.COURSES as string[]).splice(0, (C.COURSES as string[]).length, ...prevCourses)
      if (prevList != null) await (core as any).storeRecordForTests('v3:courses', prevList)
      await C.loadCourse(prevCourse); await C.whenLoaded()
    }
  })

  /* Astra/Codex second pass, 12 Sep 26: the conflict scan looked only at the
     per-syllabus rosters. A course still on the ORIGINAL pre-syllabus flat
     roster — one never opened since the roster split, so its per-syllabus
     rosters are still empty — hid its people from the scan, and a conflicting
     import would have written straight over them, the very orphaning this fix
     exists to stop. The scan now reads the flat roster + its links too. */
  it('a course rename writes only the course index — not one per-course record is rewritten (label-only, 1B-i)', async () => {
    /* REPLACES the pre-1B "a rename that cannot carry everything…" pin. Course
       ids made rename a label change: the id never moves, so every mark, date,
       pace and lull period stays exactly where it is and the half-carry failure
       the old apparatus guarded cannot happen. This pins that no per-course key
       is touched — the whole point of the change. */
    if (C.sylDirty) await C.saveChangesClick()
    let p: Promise<any> = C.addStudent(); C.dlgClose({ pick: 'p2' }); await p; await C.whenLoaded()
    const b = C.byName('BRAVO')!; C.setActive(b.id)
    C.openPop('ST-01', { clientX: 0, clientY: 0 }); await C.popGrade('dco')
    const old = C.course, oldName = C.courseName(old), syl = C.curSyl()
    const writes: string[] = []
    const realSet = storage.set
    storage.set = ((k: string, v: string) => { writes.push(k); return realSet.call(storage, k, v) }) as any
    try { p = C.renCourse(); await answer('LABELONLY'); await p; await C.whenLoaded() } finally { storage.set = realSet }
    expect(C.course, 'the id is unchanged').toBe(old)
    expect(C.courseName(old)).toBe('LABELONLY')
    /* the course list is one row per course since [DB-READINESS] group A phase 5b (D462): a rename writes that ONE row */
    expect([...new Set(writes.filter(k => k.startsWith('v3:master:course:') || k === 'v3:courses'))], 'the index is rewritten — this course\'s one row').toEqual(['v3:master:course:' + old])
    expect(writes.filter(k => k.startsWith('v3:' + old + ':')), 'no per-course record is rewritten by a rename').toEqual([])
    expect((await storage.get('v3:' + old + ':' + syl + ':m:' + b.id))!.value, 'the marks stay put under the id').toContain('dco')
    p = C.renCourse(); await answer(oldName); await p; await C.whenLoaded()
    const rm = C.removeStudent(b.id); await answer(true); await rm
  })

  it('the same student on a second chart of the course reuses the enrolment id; a callsign already on the course under another person is refused (review finding 4)', async () => {
    let p: Promise<any> = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
    const r = C.byName('RANGER')!; await C.setEpw(r.id, '7')
    const first = C.curSyl(), other = (C.allSylIds() as string[]).find((n: string) => n !== first)!
    await C.switchSyllabus(other); await C.whenLoaded()
    expect(C.byName('RANGER')).toBeNull()
    p = C.addStudent(); C.dlgClose({ pick: 'p1' }); await p; await C.whenLoaded()
    expect(C.byName('RANGER')).toEqual(r); expect(C.paceOf(r.id).epw).toBe('7')             // one enrolment, one pace
    p = C.addStudent(); C.dlgClose('ranger'); await p; await C.whenLoaded()
    expect(C.roster.filter((x: any) => x.name === 'RANGER').length).toBe(1)                 // typed again: the same entry
    /* a different person on the roster whose callsign collides */
    setPeople([...P, { id: 'p3', cs: 'Ranger', seat: 'FCP', q: 'A', sxo: false }])
    let seen = ''; p = C.addStudent(); C.dlgClose({ pick: 'p3' }); await until(() => C.dlg); seen = C.dlg.msg; C.dlgClose(true); await p
    expect(seen).toMatch(/already on this course, linked to a different person/)
    expect(C.roster.filter((x: any) => x.name === 'RANGER').length).toBe(1)
    setPeople(P); await C.switchSyllabus(first); await C.whenLoaded()
  })
})

/* COURSE IDS (ARCH-STACK 1B-i, 13 Sep 26): courses carry a hidden id and every
   per-course key files under it. These pin the once-per-browser migration, the
   v3:links translation, the fail-closed boot, and the reserved-name / id-grammar
   refusals. The block above already booted the engine (init ran migrateCourseIds
   once); each test here snapshots and restores the keys it touches, and puts the
   module COURSES / the done flag back, so the shared engine state is unchanged. */
describe('course ids — migration, links translation, fail-closed boot, boundary refusals', () => {
  const C: any = core
  const val = async (k: string) => (await storage.get(k))?.value ?? null
  /* run body() with a fixture course list + keys in place, then restore: the
     module COURSES and the four index/flag/link keys are snapshotted and put
     back, the fixture keys and any minted-id keys are deleted, bootError is
     cleared and the done flag re-set, so the shared engine state is unchanged. */
  const runMig = async (rawList: any[], fixtures: Record<string, string>, body: () => Promise<void>) => {
    /* the WHOLE store, snapshotted and put back ([DB-READINESS] group A, phase 5b: the course list is one row per course
       now, and the migration's write of it touches those rows too) — then the Tracker's mirror made the store again */
    const before = new Map<string, string>()
    for (const k of (await storage.list()).keys as string[]) { const v = await val(k); if (v != null) before.set(k, v) }
    const prevCourses = C.COURSES.slice()
    const fixtureKeys = Object.keys(fixtures)
    try {
      await storage.delete('v3:courseidmig'); await storage.delete('v3:courseidmap')
      await storage.set('v3:courses', JSON.stringify(rawList))
      for (const k of fixtureKeys) await storage.set(k, fixtures[k])
      C.COURSES.splice(0, C.COURSES.length, ...rawList)
      await body()
    } finally {
      for (const k of (await storage.list()).keys as string[]) if (!before.has(k)) await storage.delete(k)
      for (const [k, v] of before) if ((await val(k)) !== v) await storage.set(k, v)
      await C.rehydrateForTests()
      C.COURSES.splice(0, C.COURSES.length, ...prevCourses)
      C.clearBootError()
    }
  }

  it('migrateCourseIds re-keys a name-keyed course to its id, moves every per-course key, translates v3:links, sets the flag and clears the scratch map', async () => {
    await runMig(['MIGCRS'], {
      'v3:MIGCRS:plan': JSON.stringify({ sylName: '2026' }),
      'v3:MIGCRS:2026:roster': JSON.stringify([{ id: 'sX', name: 'ALPHA' }]),
      'v3:MIGCRS:2026:m:sX': JSON.stringify({ 'ST-01': { g: 'dco' } }),
      'v3:MIGCRS:idmig': '1',
      'v3:links': JSON.stringify({ MIGCRS: { ALPHA: 'p1' } }),
    }, async () => {
      const ok = await C.migrateCourseIds()
      expect(ok, 'the migration finished').toBe(true)
      expect(C.bootError, 'no boot error').toBeNull()
      const id = C.courseIdOf('MIGCRS')
      expect(id, 'a c-prefixed id was minted').toMatch(/^c[0-9a-z]+$/)
      expect(JSON.parse((await val(`v3:${id}:2026:m:sX`))!)['ST-01'].g, 'the mark moved under the id').toBe('dco')
      expect(await val('v3:MIGCRS:2026:m:sX'), 'the name key is gone').toBeNull()
      expect(await val(`v3:${id}:idmig`), 'the enrolment flag moved with it').toBe('1')
      expect(JSON.parse((await val('v3:links'))!)[id], 'v3:links translated name → id (CSID-03)').toEqual({ ALPHA: 'p1' })
      expect(JSON.parse((await val('v3:links'))!).MIGCRS, 'the old name key is gone from links').toBeUndefined()
      expect(await val('v3:courseidmig'), 'the one-shot flag is set').toBe('1')
      expect(await val('v3:courseidmap'), 'the scratch map is cleared').toBeNull()
      expect(JSON.parse((await rec('v3:courses'))!.value), 'the index is entries').toEqual([{ id, name: 'MIGCRS' }])
    })
  })

  it('a resumed run reuses the scratch-map id rather than minting a fresh one', async () => {
    await runMig(['RESUMECRS'], {
      'v3:RESUMECRS:plan': JSON.stringify({ sylName: '2026' }),
      'v3:courseidmap': JSON.stringify({ RESUMECRS: 'cresumed1' }),   // a prior interrupted run
    }, async () => {
      const ok = await C.migrateCourseIds()
      expect(ok).toBe(true)
      expect(C.courseIdOf('RESUMECRS'), 'the id from the scratch map, not a fresh mint').toBe('cresumed1')
      expect(await val('v3:cresumed1:plan')).toBeTruthy()
    })
  })

  it('a reserved course name fails the migration closed — nothing moves, the flag is unset, and bootError is set (and notified)', async () => {
    await runMig(['master'], { 'v3:master:plan': JSON.stringify({ sylName: '2026' }) }, async () => {
      let notified = 0; const off = C.subscribe(() => { notified++ })
      const ok = await C.migrateCourseIds()
      off()
      expect(ok, 'the migration refused to run').toBe(false)
      expect(C.bootError, 'a boot error is set for the fail-closed panel').toBeTruthy()
      expect(notified, 'and it notified the store so App can show it (CSID-R3-02)').toBeGreaterThan(0)
      expect(await val('v3:courseidmig'), 'the flag is NOT set').toBeNull()
      expect(await val('v3:master:plan'), 'the global-looking key was not swept').toBeTruthy()
    })
  })

  it('a colon-bearing legacy course name fails the migration closed (CSID-R2-02)', async () => {
    await runMig(['26:A'], {}, async () => {
      const ok = await C.migrateCourseIds()
      expect(ok).toBe(false)
      expect(C.bootError).toMatch(/colon/)
      expect(await val('v3:courseidmig')).toBeNull()
    })
  })

  it('a persistent write-swallow makes migrateCourseIds return false, and it does NOT set bootError on a retriable read-back miss (Fable F1)', async () => {
    await runMig(['SWALLOW'], { 'v3:SWALLOW:plan': JSON.stringify({ sylName: '2026' }) }, async () => {
      const realSet = storage.set
      storage.set = (async () => {}) as any            // a store that keeps nothing (full / blocked)
      let ok: any
      try { ok = await C.migrateCourseIds() } finally { storage.set = realSet }
      expect(ok, 'the migration could not finish').toBe(false)
      /* the retriable read-back miss must NOT set bootError here — init sets it
         only after both attempts fail, so a first-try miss that the retry fixes
         never leaves the App gated on a stale error */
      expect(C.bootError, 'migrateCourseIds leaves the message to init (Fable F1)').toBeNull()
    })
  })

  it('a bare-string course left in the index after the flag is set is still converted, not addressed as v3:undefined (Fable F3)', async () => {
    await runMig([...C.COURSES.slice(), 'STRAY'], { 'v3:STRAY:plan': JSON.stringify({ sylName: '2026' }) }, async () => {
      await storage.set('v3:courseidmig', '1')          // the one-shot flag is already set…
      const ok = await C.migrateCourseIds()             // …but a stray string must still convert
      expect(ok).toBe(true)
      const id = C.courseIdOf('STRAY')
      expect(id, 'the stray got a real id').toMatch(/^c[0-9a-z]+$/)
      expect(await val(`v3:${id}:plan`), 'its keys moved under the id').toBeTruthy()
      expect(await val('v3:STRAY:plan'), 'nothing left under the name').toBeNull()
    })
  })

  it('addCourse and renCourse refuse a reserved name (CSID-R3-01)', async () => {
    const tick = () => new Promise((r) => setTimeout(r, 0))
    const until = async (f: () => any) => { for (let i = 0; i < 500; i++) { if (f()) return; await tick() } throw new Error('no dialog') }
    const answer = async (v: any) => { await until(() => C.dlg); C.dlgClose(v) }
    const before = C.COURSES.slice()
    let p: Promise<any> = C.addCourse(); await answer('MASTER')
    await until(() => C.dlg && C.dlg.cancel === false); expect(C.dlg.msg).toMatch(/reserves/); C.dlgClose(true); await p
    expect(C.COURSES.length, 'no course was added').toBe(before.length)
    const cur = C.courseName(C.course)
    p = C.renCourse(); await answer('Links')
    await until(() => C.dlg && C.dlg.cancel === false); expect(C.dlg.msg).toMatch(/reserves/); C.dlgClose(true); await p
    expect(C.courseName(C.course), 'the rename was refused').toBe(cur)
  })
})

/* A DRAG-THROUGH BUTTON (React Doctor's clean-up, 31 Oct 26). The Info half's chips, rename pencils, Failures title and
   lull dates were spans, and a mouse drag that started on one scrolled the half (core.js dragScroll), the click after it
   swallowed. They are real buttons now, marked `data-dragscroll`: a press on one is still the box's drag, while a press
   on any other button is left alone, as before. */
describe('dragScroll: a drag-through button is still the box\'s drag; any other button is not', () => {
  const ptr = (type: string, target: Element, x: number, y: number) => {
    const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: 1 })
    Object.defineProperty(e, 'pointerType', { value: 'mouse' }); Object.defineProperty(e, 'pointerId', { value: 1 })
    target.dispatchEvent(e)
  }
  it('a mouse drag from a drag-through button scrolls and eats the click after it; a still press clicks; a plain button is no drag', async () => {
    expect((core as any).arrangeMode, 'not in Edit chart layout').toBeFalsy()
    const box = document.createElement('div'); box.className = 'host'; document.body.appendChild(box)
    box.innerHTML = '<button type="button" data-dragscroll="" id="dsThru"><b>ST-01</b></button><button type="button" id="dsPlain">+ Add</button>'
    core.dragScroll(box)
    const thru = box.querySelector('#dsThru')!, inner = thru.querySelector('b')!, plain = box.querySelector('#dsPlain')!
    let clicked = 0; thru.addEventListener('click', () => { clicked++ })
    /* a drag that starts on the button's words: the box's drag */
    ptr('pointerdown', inner, 10, 10); ptr('pointermove', inner, 30, 40)
    expect(box.classList.contains('dragging'), 'the drag is the box\'s').toBe(true)
    ptr('pointerup', inner, 30, 40); (thru as HTMLElement).click()
    expect(clicked, 'the click that follows the drag is swallowed').toBe(0)
    await new Promise(r => setTimeout(r, 0))
    /* a press that does not move is a click, as on the span it was */
    ptr('pointerdown', thru, 10, 10); ptr('pointerup', thru, 10, 10); (thru as HTMLElement).click()
    expect(clicked, 'a still press clicks').toBe(1)
    expect(box.classList.contains('dragging')).toBe(false)
    /* any other button is left alone */
    ptr('pointerdown', plain, 10, 10); ptr('pointermove', plain, 40, 50)
    expect(box.classList.contains('dragging'), 'a plain button never starts the box\'s drag').toBe(false)
    ptr('pointerup', plain, 40, 50)
    box.remove()
  })
})
