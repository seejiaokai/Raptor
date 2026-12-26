// @vitest-environment jsdom
/* THE GUARD RAIL REFUSES NOTHING FOR OPEN WORK — step KR's red-first tests (chat A211, 28 Nov 26; the plan
   docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §8.1, D1–D8; the brief
   docs/superpowers/briefs/2026-11-28-msq-s1-kr-redtests-brief.md). Written BEFORE KR, and seen failing on the code as it
   stood, but for the tests the report names as passing today.

   His rulings: D2825 (27 Nov 26) — a pick of another squadron, the switch to or from the member view, a bell line or the
   lit bell bringing another squadron, the page door, the OIL list's card and an Undo that changes the squadron GO
   THROUGH: what is open closes, half-typed work is dropped, no note. Still standing: "Not saved" stops them until Retry
   (D2594, D2627 A13); the Tracker still asks about unsaved chart edits (D2627 A20); show-only windows and the two edit modes
   close as before. His answers of 27 Nov win over any line of the plan that differs: D2836 (a window held since his
   midnight move closes at a pick), D2837 (a holiday waiting for a leave period is dropped at a switch — its new words come
   later; only the drop is tested here), D2838 (a box with no Save button is saved into its OWN squadron first, then the
   switch goes through in the same press; if that save fails the switch is stopped with "Not saved").

   EVERY PRESS IS THE WHOLE SEQUENCE ON THE REAL CONTROLS, as the door files make it (ui/msq-guard-doors.test.tsx and its
   -switch, -bell and -undo twins; their presses shared in test-support/msq-guard-drops-kit.ts). Two belts, named so:
   row 13's landing (a step that brings his own squadron back — since his D2593, chat 596, 25 Dec 26, no press and no engine
   reaches it: his 142 step waits on 142), asked of the Undo's own hook and landing (test-support/msq-guard-undo-kit.ts
   askHook); and the OIL list over a squadron he only views, reached by the raw entry. "+ New squadron" is undone on 142, where
   it was added (his D4249); what the hook does with the new squadron in view (row 21) is a belt too (D14). Every test is about what he would see or what is saved: no function KR has yet
   to add is called. Each test marked [U2] presses Admin → Users' rows or forms, which chat S2's U2 changes: re-checked
   once U2 lands.

   The world: three squadrons (test-support/msq-world.ts withThird — 150's id is third.u150). Hunter is 142's admin with
   Plan of 149 and View of 150; Ranger 142's member with View of 149 and of 150; Saber the master admin. Wed 15 Jul 26. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, third, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { INPUTS, inpId } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { VCONF, ruleFmt } from '../engine/rules'
import { unitSetting } from '../engine/hooks'
import { dayDrafts } from '../engine/drafts'
import { CURPAGE, INPMODE, setPage, OILWAIT, INPVIEW, CALMONTH, SANSDAYASK, ADMINOPEN, setInpView, setInpMode, setCalMonth } from '../state/view'
import { INPEDIT, OILLIST, TPLEDIT, DRAFTSEDIT, DAYSWIN, BELLLIST, INSIGHTS, setOilList, setTplEdit, setDrawer, setInsights } from './pops'
import { INSTALLED } from '../testing/entry-checker'
import { setGuardCloseOpen, UNSAID } from '../state/guard'
import { isUnread } from '../state/noticeseen'
import { NOTICES, type Notice } from '../state/notices'
import { bellAccessAlert } from '../state/belltap'
import { openNewPeriod } from '../leavewar/sync'
import { takeRingAsk } from '../leavewar/ui/lwnav'
import { peekNewWarAsk, clearNewWarAsk } from '../leavewar/ui/warask'
import { isAdmin, pageUnit, trkUnitNow } from '../state/perms'
import { writeInputs, subscribe } from '../state/store'
import { PLANPUCKS } from '../state/plan'
import { ACCOUNTS_LIST, accountByName } from '../state/accounts'
import { homeOn, todayIso, units, unitsLoad } from '../state/units'
import { holdNow, trackerCover } from '../state/typing-hold'
import { LGEDIT } from '../state/auth'
import { undoState } from '../undo/timeline'
import type { UndoEntry } from '../undo/types'
import { rawEnter, rawRole } from '../test-support/raw-entry'
import { getState as lwState, worldUnit, setCell, recordsAt, createWar } from '../leavewar/state/store'
import { reqRowNames } from '../leavewar/sync'
import { trackerAsking } from '../tracker/role.js'
import * as FMT from '../tracker/app/fileFormat.js'
import { clearToast } from './toast'
import { setCxt, setSortAll } from './board'
import { whatIsOpen, guardCloseOpen, GUARD_LEADS, GUARD_ENDINGS } from './guard'
import {
  $, C, OPEN, TRK_OPENERS, TRK_WB, app, doing, press, settle, tid, typeIn, goLeaveWar, goTracker, chartEdit, guardTeardown,
  openUserRow, openHolidayNoLeave, openOilRevise, openQualsNew, ownInput, rosterMan, phoneWidth, topPick, note, named,
  saver, answeringSaver, nothingHeld, asSaber, goAdmin, openTrkAsk, warAsRanger,
} from '../test-support/msq-guard-testkit'
import {
  WORDS, storedAnywhere, toastCount, toastsSince, noNote, windowWithWords, wordsGone, fileFor, drawerPick, topPickByKeys,
  keyPress, badge, drawerRole, of, inputLine, sansReminder, tapLine, bellOpen, askAccess, holidayLine, hasUnit, saberOn151,
  ownNow, line,
} from '../test-support/msq-guard-drops-kit'
import { PLACE_TYPED, addedStep, askHook, greyUndoOn151, rangerOn149, row151With, saberMakes151, stepOf, undoList } from '../test-support/msq-guard-undo-kit'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()

afterEach(async () => {
  /* the board's two questions outlive the page (ui/board.ts's own state — as in the door files) */
  setCxt(null); setSortAll(null)
  await guardTeardown()
  saver.status = 'idle'
  clearToast()
  document.getElementById('toastEl')?.remove()
  document.getElementById('srSay')?.remove()
})

/* ---- the doors (the plan §8.1's list), each with the press that would change the squadron, and what "through" is ---- */
type Door = {
  /** sets the world up so the press would change the squadron in view; what it hands back is the door's own */
  prep: () => Promise<any>
  /** the Input window with words typed, over the page he is on — the family every door is tried with (D1) */
  win: (ctx: any) => Promise<void>
  press: (ctx: any) => Promise<void>
  /** what the press does once it goes through */
  through: (ctx: any) => void
  /** the Retry note's ending at this door (D2627 A13); null where the Retry note has no ending of his yet (Q1 held) */
  ending: string | null
  /** an Undo that goes through: its own "Undid: …" bubble may stand (noNote's undoStep) */
  undoStep?: boolean
}
const hunterWindow = async () => { await windowWithWords(ownInput()) }
/* RE-POINTED AT G1-2a (chat 321 — his D3349, D3613, D3413): at the bar's list a form whose count asks is asked about first,
   "Discard what you typed?" (the Input window at one change, 141 A; two boxes elsewhere). These tests are of what the door
   does once the press goes through, so the press answers Discard where the card stands; the question itself is
   ui/msq-guard-discard.test.tsx's. Where nothing is at risk no card comes, and the press is the plain pick */
async function topPickDiscard(u: string) {
  await topPick(u)
  if (tid('discard-card')) await press(tid('discard-go'), 'Discard')
}
/* RE-POINTED AT G1-2b (chat 323 — his D3349; card 154's 04a and 04b): a bell line, the lit bell and the bell's OIL tap now ask
   "Discard what you typed?" first where a form the tap loses holds enough (the Input window at one change, his D3413 141 A).
   These tests are of what the door does once the press goes through, so the press answers Discard where the card stands; the
   question itself is ui/msq-guard-discard-bell.test.tsx's. Where nothing is at risk, or the press is refused, no card comes */
async function discardIfAsked() { if (tid('discard-card')) await press(tid('discard-go'), 'Discard') }
/* (…and since part (b) the ☰ menu's row, its switch line and the name badge — card 154's 01, 02, 03 — the same way) */
async function andDiscard(f: () => Promise<void>) { await f(); await discardIfAsked() }
async function tapLineD(n: Notice) { await tapLine(n); await discardIfAsked() }
async function pressD(el: Element | null, what: string) { await press(el, what); await discardIfAsked() }
/* row 13 (a belt): the hook asked, the card it raises over his window answered Discard (his D3413 137 A), then the landing. The
   answer is handed to a second asking, as the press's own re-run carries it. Hands back what the hook said last */
async function row13(step: UndoEntry): Promise<string | null> {
  const r = await askHook(step, 'undo', { land: true })
  if (!tid('discard-card')) return r
  await press(tid('discard-stay'), 'Keep editing')
  return askHook(step, 'undo', { land: true, answer: ['inputdlg'] })
}
const DOORS: Record<string, Door> = {
  'the pick, by the bar\'s list': {
    prep: async () => { await app('hunter') },
    win: hunterWindow,
    press: () => topPickDiscard('u149'),
    through: () => { expect(UNIT, '149 in view').toBe('u149') },
    ending: GUARD_ENDINGS.pick('149'),
  },
  'the pick, by the ☰ menu\'s list': {
    prep: async () => { await app('hunter') },
    win: hunterWindow,
    press: () => andDiscard(() => drawerPick('u149')),
    through: () => { expect(UNIT, '149 in view').toBe('u149') },
    ending: GUARD_ENDINGS.pick('149'),
  },
  'the switch to the member view, by the name badge': {
    prep: async () => { await app('hunter'); await doing(() => setPage('viewsched')) },
    win: hunterWindow,
    press: () => andDiscard(() => badge()),
    through: () => { expect(isAdmin(), 'the member view').toBe(false) },
    ending: GUARD_ENDINGS.toMember,
  },
  'the switch to the member view, by the ☰ menu': {
    prep: async () => { await app('hunter'); await doing(() => setPage('viewsched')) },
    win: hunterWindow,
    press: () => andDiscard(() => drawerRole()),
    through: () => { expect(isAdmin(), 'the member view').toBe(false) },
    ending: GUARD_ENDINGS.toMember,
  },
  'the switch back to the admin view, by the name badge': {
    /* (his own input, filed first: in the member view the window he may type in is his own) */
    prep: async () => { await app('hunter'); const mine = await fileFor(PID.hunter, 'LL', '2026-07-28'); await badge(); expect(isAdmin(), 'the premise: the member view').toBe(false); return mine },
    win: async mine => { await windowWithWords(mine) },
    press: () => andDiscard(() => badge()),
    through: () => { expect(isAdmin(), 'back to the admin view').toBe(true) },
    ending: GUARD_ENDINGS.toAdmin,
  },
  'a bell line of another squadron': {
    prep: async () => { await app('hunter'); await topPick('u149'); expect(UNIT, 'the premise: on 149').toBe('u149'); const inp = of('u142'); return { inp, n: inputLine(PID.hunter, 'u142', inp) } },
    win: hunterWindow,
    press: ({ n }) => tapLineD(n),
    through: ({ inp }) => { expect([UNIT, CURPAGE, INPEDIT?.iid], '142, its input open on 142\'s Inputs').toEqual(['u142', 'inputs', inp.iid]) },
    ending: GUARD_ENDINGS.line,
  },
  'the lit bell (an access request of another squadron)': {
    prep: async () => { askAccess('u142'); await app('hunter'); await topPick('u149'); expect(UNIT, 'the premise: on 149').toBe('u149') },
    win: hunterWindow,
    press: () => pressD($('#notifyBell'), 'the lit bell'),
    through: () => { expect([UNIT, CURPAGE], '142\'s Admin → Users').toEqual(['u142', 'admin']) },
    ending: GUARD_ENDINGS.bell,
  },
  'the bell\'s OIL tap (his own weekend input of another squadron)': {
    prep: async () => {
      await app('hunter')
      const mine = await fileFor(PID.hunter, 'Training', '2026-07-18')
      await topPick('u149')
      expect(UNIT, 'the premise: on 149').toBe('u149')
      return mine
    },
    win: hunterWindow,
    press: () => pressD($('#notifyBell'), 'the bell'),
    through: mine => { expect([UNIT, INPEDIT?.iid], '142, his weekend input\'s window').toEqual(['u142', mine.iid]) },
    ending: null,
  },
  'his own SANS reminder': {
    prep: async () => { await app('hunter'); await topPick('u149'); expect(UNIT, 'the premise: on 149').toBe('u149') },
    win: hunterWindow,
    press: () => tapLineD(sansReminder(PID.hunter)),
    through: () => { expect([UNIT, CURPAGE, INPMODE], '142\'s Inputs on its SANS tab').toEqual(['u142', 'inputs', 'sans']) },
    ending: GUARD_ENDINGS.line,
  },
  'a holiday\'s line': {
    prep: async () => { await app('hunter'); const n = await holidayLine(); await topPick('u149'); expect(UNIT, 'the premise: on 149').toBe('u149'); return n },
    win: hunterWindow,
    press: n => tapLineD(n),
    through: () => { expect(UNIT, '142').toBe('u142'); expect(OILLIST, '142\'s OIL list').toMatchObject({ from: '2026-07-17', unit: 'u142' }) },
    ending: GUARD_ENDINGS.line,
  },
  'the page door (a line of his own squadron, from a squadron he only views)': {
    prep: async () => {
      await app('ranger')
      const a = await fileFor(PID.ranger, 'LL', '2026-07-27')
      const b = await fileFor(PID.ranger, 'LL', '2026-07-28')
      await topPick('u149')
      expect([UNIT, CURPAGE], 'the premise: 149\'s View-only Sched').toEqual(['u149', 'viewsched'])
      return { a, b, n: inputLine(PID.ranger, 'u142', b) }
    },
    win: async ({ a }) => { await windowWithWords(a) },
    press: ({ n }) => tapLineD(n),
    through: ({ b }) => { expect([UNIT, CURPAGE, INPEDIT?.iid], '142, his other input open on his Inputs').toEqual(['u142', 'inputs', b.iid]) },
    ending: GUARD_ENDINGS.line,
  },
  /* RE-POINTED IN CHAT 596, 25 Dec 26 (his D4249): was "with 151 picked", which now waits on 142 (ui/msq-guard-doors-undo.test.tsx
     B24). Pressed on 142, where he added it, with the one form it closes there: 151's own row, a new place and its name typed */
  'the Undo of "+ New squadron", on 142 where he added it': {
    prep: async () => saberMakes151(),
    win: async id => { await row151With(id, 2); expect(named(), 'the premise: the row counts').toBe('sqnmove') },
    press: () => pressD($('#undoBtn'), 'the top bar\'s Undo'),
    through: id => { expect(hasUnit(id), '151 gone').toBe(false); expect(UNIT, '142 in view').toBe('u142') },
    ending: GUARD_ENDINGS.undo,
    undoStep: true,
  },
  /* RE-POINTED IN CHAT 596 (his D2593): was the engine the Undo button calls, asked on 149, which took his leave and brought 142
     back. The leave waits on 142 now (B23's first test), so the hook and the landing are asked of that same step; the step
     itself is not taken */
  'row 13\'s landing (a belt: a step that would bring his own squadron back, asked of the Undo\'s hook and landing)': {
    prep: async () => rangerOn149(true),
    win: async ({ other }) => { await windowWithWords(other) },
    press: async ({ step }) => { await row13(step) },
    through: () => { expect([UNIT, CURPAGE], '142 back on his Inputs').toEqual(['u142', 'inputs']) },
    ending: GUARD_ENDINGS.undo,
    undoStep: true,
  },
}
/** what is dropped of the door's family: the Input window's words (or, at the Undo's door, 151's row) */
const dropped = (name: string) => {
  if (name.startsWith('the Undo of')) {
    expect($('[data-moving]'), '151\'s row gone').toBeNull()
    expect(storedAnywhere(PLACE_TYPED), 'the place\'s name typed stored nowhere').toEqual([])
  } else wordsGone()
}

/* ================= D1 — work open, the press: the change goes through, the work gone, no note ================= */
describe('D1 — at every door, the Input window with words typed: the change goes through, the window closed, its words dropped, no note (D2825)', () => {
  for (const [name, d] of Object.entries(DOORS)) {
    it(`${name}: goes through, the old window closed and its words stored nowhere, no note (D2825)`, async () => {
      const ctx = await d.prep()
      await d.win(ctx)
      const t0 = toastCount()
      await d.press(ctx)
      d.through(ctx)
      noNote(t0, d.undoStep)
      dropped(name)
      nothingHeld()
    })
  }
})

/* each family of open work, by the pick of 149 from the top bar (on a phone, by the ☰ menu) — the plan §8.1 D1's list */
type Family = { who?: 'hunter' | 'saber'; open: () => Promise<any>; gone: (ctx: any) => void | Promise<void>; phone?: boolean }
const FAMILIES: Record<string, Family> = {
  '[U2] a Users row with its sign-in changed': {
    open: () => OPEN.userrow!.open(),
    gone: () => {
      expect($('[data-editing]'), 'the row closed').toBeNull()
      expect(ACCOUNTS_LIST.some(a => a.name === 'someone.else@mail'), 'the typed sign-in on no account').toBe(false)
    },
  },
  '[U2] a Users row opened and left unchanged': {
    open: async () => { await openUserRow(); expect(named(), 'the premise: unchanged, it does not count').toBeNull() },
    gone: () => { expect($('[data-editing]'), 'the row closed').toBeNull() },
  },
  '[U2] Give access with its Role changed': {
    open: () => OPEN.giveaccess!.open(),
    gone: () => {
      expect($('[data-approving]'), 'Give access closed').toBeNull()
      expect(accountByName('newface@mail')?.role ?? null, 'the request not answered as admin').not.toBe('admin')
    },
  },
  '[U2] "Add a person" with a callsign typed': {
    open: () => OPEN.addperson!.open(),
    gone: () => {
      expect(Object.values(PEOPLE).some((p: any) => p.cs === 'Nova'), 'nobody added').toBe(false)
      expect(storedAnywhere('Nova'), 'the callsign stored nowhere').toEqual([])
    },
  },
  '"+ New squadron" opened and left blank': {
    who: 'saber',
    open: async () => { await asSaber(); await goAdmin('Squadrons'); await press($('#sqNew'), '+ New squadron'); expect(named(), 'the premise: blank, it does not count').toBeNull() },
    gone: () => { expect($('[data-new-sqn]'), 'the form closed').toBeNull() },
  },
  '"+ New squadron" with a number typed': {
    who: 'saber',
    open: () => OPEN.newsqn!.open(),
    gone: () => {
      expect($('[data-new-sqn]'), 'the form closed').toBeNull()
      unitsLoad()
      expect(units().some(u => u.num === '151'), 'no squadron 151').toBe(false)
    },
  },
  'the Calendar with a holiday typed': {
    open: () => OPEN.holiday!.open(),
    gone: () => {
      expect([DAYSWIN, $('[data-testid="win-holiday"]')], 'the Calendar and its form closed').toEqual([null, null])
      expect(storedAnywhere('Founders'), 'the holiday stored nowhere').toEqual([])
    },
  },
  'the Calendar with a new holiday kept waiting for a leave period (D2837: dropped)': {
    open: async () => { await openHolidayNoLeave(); expect(named(), 'the premise: refused at Save and kept waiting').toBe('holiday') },
    gone: () => {
      expect([DAYSWIN, $('[data-testid="win-holiday"]')], 'the Calendar and its form closed').toEqual([null, null])
      expect(storedAnywhere('Far day'), 'the waiting holiday stored nowhere').toEqual([])
    },
  },
  'Inputs calendar settings with a setting changed': {
    open: () => OPEN.inputsset!.open(),
    gone: () => { expect($('[data-testid="win-inputsset"]'), 'the settings window closed').toBeNull() },
  },
  'Quals\' "Add qualification" with words typed': {
    open: () => openQualsNew('KR QUAL'),
    gone: () => {
      expect(storedAnywhere('KR QUAL'), 'the words stored nowhere').toEqual([])
      expect(($('#qNewQual') as HTMLInputElement | null)?.value ?? '', 'no box holds them').toBe('')
    },
  },
  'the OIL question from a row of the Inputs list': {
    open: async () => { await openOilRevise(); const x = INPUTS.find((r: any) => r.type === 'Duty' && r.date === 'Jul 18' && r.oil) as any; expect(x, 'the premise: the answered weekend Duty').toBeTruthy(); return { x, oil: JSON.stringify(x.oil) } },
    gone: ({ x, oil }) => {
      expect($('[data-testid="oilconf"]'), 'the question closed').toBeNull()
      expect(JSON.stringify((INPUTS.find((r: any) => r.iid === x.iid) as any)?.oil), 'its OIL as it was').toBe(oil)
    },
  },
  'the OIL list with a pick made': {
    open: async () => {
      const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person: rosterMan(), type: 'Duty', date: 'Jul 18' }
      inpId(x); writeInputs(() => { INPUTS.unshift(x) })
      await doing(() => setOilList({ from: '2026-07-18', to: '2026-07-18', name: 'Holiday', unit: 'u142' }))
      await press(tid(`odl-yes-${x.iid}`), 'Yes on its card')
      expect(tid(`odl-yes-${x.iid}`)?.getAttribute('aria-pressed'), 'the premise: picked, not saved').toBe('true')
      return x
    },
    gone: x => {
      expect(OILLIST, 'the list closed').toBeNull()
      expect((INPUTS.find((r: any) => r.iid === x.iid) as any)?.oil ?? null, 'nothing answered').toBeNull()
    },
  },
  'a Leave War sheet held until Save (a Required row\'s Rename, a name typed)': {
    open: async () => {
      await goLeaveWar()
      await press(tid('fly-name-req-p'), 'the Required P row\'s name')
      await typeIn('[data-testid="reqname-name"]', 'KR name')
      expect(named(), 'the premise: the sheet counts').toBe('lwsheet')
    },
    gone: () => {
      expect(tid('req-name-form'), 'the sheet closed').toBeNull()
      expect(reqRowNames().p, 'not renamed').not.toBe('KR name')
      expect(storedAnywhere('KR name'), 'the name stored nowhere').toEqual([])
    },
  },
  'a Tracker window (✎ Edit details, a name typed)': {
    open: async () => {
      await goTracker()
      await TRK_OPENERS.infoId!()
      expect(C.infoId, 'the premise: ✎ Edit details is up').toBeTruthy()
      await typeIn('#ifName', 'KR event')
    },
    gone: () => {
      expect([C.infoId ?? null, $('#infoModal')], 'the window closed').toEqual([null, null])
      expect(storedAnywhere('KR event'), 'the name stored nowhere').toEqual([])
    },
  },
  'a Tracker window behind the phone\'s Flow chart tab (a lull pop-up holding its first day)': {
    phone: true,
    open: async () => {
      phoneWidth()
      await goTracker()
      await press($('#viewtabs [data-view="info"]'), 'the Info tab')
      await TRK_OPENERS.lullPick!()
      await press($('#lullCal .day:not(.out)'), 'a first day of the period')
      expect(C.lullPick?.start, 'the premise: a day picked, not yet saved').toBeTruthy()
      await press($('#viewtabs [data-view="flow"]'), 'the Flow chart tab')
    },
    gone: () => { expect(C.lullPick ?? null, 'the pop-up closed').toBeNull() },
  },
  'the board\'s cancel-reason box, a reason typed': {
    open: async () => { await OPEN.cxdlg!.open(); await typeIn('#cxReason', 'KR reason') },
    gone: () => {
      expect(($('#cxPop') as HTMLElement | null)?.hidden ?? true, 'the box closed').toBe(true)
      expect(storedAnywhere('KR reason'), 'the reason stored nowhere').toEqual([])
    },
  },
}
describe('D1 — each family of open work, by the pick of 149: through, the work gone, nothing of it stored on either squadron, no note (D2825)', () => {
  for (const [name, f] of Object.entries(FAMILIES)) {
    it(`${name} — by ${f.phone ? 'the ☰ menu\'s list (a phone)' : 'the bar\'s list'}: 149 in view, nothing open, nothing of it stored, no note (D2825)`, async () => {
      await app(f.who ?? 'hunter')
      const ctx = await f.open()
      const t0 = toastCount()
      if (f.phone) await drawerPick('u149'); else await topPickDiscard('u149')
      expect(UNIT, 'through').toBe('u149')
      expect(whatIsOpen(), 'nothing open').toBeNull()
      noNote(t0)
      await f.gone(ctx)
      nothingHeld()
    })
  }
  it.todo('the Calendar with a SAVED holiday changed and kept waiting for a leave period (holidayChange answers noperiod): through, the saved holiday unchanged (D2825, D2837) — the set-up (a saved holiday whose leave period is then gone) is not reached by a press this file could confirm')
  /* (a pick of another squadron also leaves the day panel and the like as the door files pin; a window held since his move
     at midnight is D2836's — the K10 root's tests own the held window, and KR closes it at the pick: see D1's last test) */
})

/* ================= D2 — Not saved still refuses, nothing closed ================= */
describe('D2 — "Not saved" still refuses at every door, nothing closed, even with a window and its words open (D2594, D2627 A13, D2825)', () => {
  for (const [name, d] of Object.entries(DOORS)) {
    if (d.ending === null) continue
    it(`${name}: refused with the Retry note, the window still open, nothing changed; Retry lands, the press again: through (D2594, D2825)`, async () => {
      const ctx = await d.prep()
      await d.win(ctx)
      await OPEN.unsaved!.open()
      const unit = UNIT, admin = isAdmin(), page = CURPAGE, open = named()
      await d.press(ctx)
      expect(note(), 'the Retry note, its words from the table').toBe(`Blocked: ${GUARD_LEADS.retry}, then ${d.ending}`)
      expect({ unit: UNIT, admin: isAdmin(), page: CURPAGE }, 'nothing changed').toEqual({ unit, admin, page })
      expect(named(), 'the window still open').toBe(open)
      saver.status = 'idle'
      await doing(() => {})
      clearToast()
      await bellOpenIfLine(name)
      await d.press(ctx)
      d.through(ctx)
    })
  }
})
/** a line's door presses the line again from the open list (the list stays open at a refusal — D2627 A11) */
async function bellOpenIfLine(name: string) { if (/line|reminder|page door/.test(name)) await bellOpen() }

/* ================= D3 — what keeps, keeps, in its own squadron (D2838) ================= */
describe('D3 — a box with no Save button is saved into its OWN squadron first, then the switch goes through in the same press (D2838, D2825)', () => {
  it('Duty templates, "0730" typed in a Start box still focused, the pick of 149: through; 142\'s template holds 07:30, 149\'s untouched (D2838)', async () => {
    await app('hunter')
    await doing(() => { setPage('editsched'); setTplEdit(true) })
    const box = $('#tplModal .trow input.tm') as HTMLInputElement
    expect(box, 'the premise: a Start box').not.toBeNull()
    const was149 = JSON.stringify(unitSetting('u149', 'dutytpl', null))
    await act(async () => { box.focus(); fireEvent.focus(box); fireEvent.change(box, { target: { value: '0730' } }) })
    await settle()
    const t0 = toastCount()
    await topPick('u149')
    expect(UNIT, 'through').toBe('u149')
    expect(TPLEDIT, 'the window closed').toBe(false)
    noNote(t0)
    expect((unitSetting('u142', 'dutytpl', null) as any)?.[0]?.rows?.[0]?.str, '142\'s template: 07:30 — its blur ran on 142').toBe('07:30')
    expect(JSON.stringify(unitSetting('u149', 'dutytpl', null)), '149\'s untouched').toBe(was149)
  })

  /** a plan on 142's Monday by the plans menu's own "+ Alt Plan", then its manage window by "Manage plans" */
  async function planOnMonday() {
    await app('hunter')
    await doing(() => setPage('editsched'))
    await press($('#eWeek .day[data-day="0"] .dhtpl [data-planmenu]'), 'Monday\'s plans menu')
    await press($('.wavemenu [data-plandup]'), '+ Alt Plan')
    expect(dayDrafts(0).length, 'the premise: Monday has plans').toBeGreaterThan(0)
    await press($('#eWeek .day[data-day="0"] .dhtpl [data-planmenu]'), 'Monday\'s plans menu again')
    await press($('.wavemenu [data-planmanage]'), 'Manage plans')
    expect(DRAFTSEDIT, 'the premise: the manage window is up').not.toBeNull()
    return dayDrafts(0).map((x: any) => x.name)
  }
  it('a plan\'s name half typed ("Wet weather") in the Plans window, the pick of 149: through; back on 142 the plan is renamed, 149 holds no plan of that name (D2838)', async () => {
    await planOnMonday()
    const box = $('#draftsModal .tpl-name') as HTMLInputElement
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: 'Wet weather' } }) })
    await settle()
    const t0 = toastCount()
    await topPick('u149')
    expect(UNIT, 'through').toBe('u149')
    expect(DRAFTSEDIT, 'the window closed').toBeNull()
    noNote(t0)
    expect(dayDrafts(0).map((x: any) => x.name), '149: no plan of that name').not.toContain('Wet weather')
    await topPick('u142')
    expect(dayDrafts(0).map((x: any) => x.name), '142: renamed').toContain('Wet weather')
  })
  it('a plan\'s name emptied (a name the box refuses) and left focused, the pick of 149: through, dropped silently — no "A plan needs a name", 142\'s names as they were (D2838; the plan §3\'s closingForDoor)', async () => {
    const names = await planOnMonday()
    const box = $('#draftsModal .tpl-name') as HTMLInputElement
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: '' } }) })
    await settle()
    const t0 = toastCount()
    await topPick('u149')
    expect(UNIT, 'through').toBe('u149')
    expect(toastsSince(t0).filter(t => /plan needs a name|already has that name/.test(t)), 'no warning').toEqual([])
    noNote(t0)
    await topPick('u142')
    expect(dayDrafts(0).map((x: any) => x.name), '142\'s names as they were').toEqual(names)
  })
  /* (☰ is opened before the box is focused: opened WITH a box focused, the menu's own keyboard rule — an opener that
     shows the keys' ring hands the keys to the menu — takes the focus from the box before any door, and its warning is
     said there; that is the menu's opening, not the pick, and is reported by KR-3's builder for filing) */
  it('the same by the ☰ menu\'s list: through, dropped silently — no "A plan needs a name", 142\'s names as they were; the keys back on the ☰ menu\'s squadron button (D2838; KR-3, the brief\'s F2: the door first, the focus after)', async () => {
    const names = await planOnMonday()
    await doing(() => setDrawer(true))
    const box = $('#draftsModal .tpl-name') as HTMLInputElement
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: '' } }) })
    await settle()
    const t0 = toastCount()
    await drawerPick('u149')
    expect(UNIT, 'through').toBe('u149')
    expect(toastsSince(t0).filter(t => /plan needs a name|already has that name/.test(t)), 'no warning').toEqual([])
    noNote(t0)
    expect((document.activeElement as HTMLElement | null)?.id, 'the keys back on the ☰ menu\'s squadron button').toBe('drawerSqnBtn')
    await topPick('u142')
    expect(dayDrafts(0).map((x: any) => x.name), '142\'s names as they were').toEqual(names)
  })
  it('the Inputs calendar\'s day, a new note\'s words handed to the people picker, the pick of 149: through; on 142 the note is written with no people, 149 holds none (D2838; as its own ✕ keeps it)', async () => {
    await app('hunter')
    await OPEN.inputsday!.open()
    await press($('#icAddPuck'), '+ Note')
    const box = $('.ic-newnote .ic-poppuck-edit') as HTMLInputElement
    expect(box, 'the premise: the note box').not.toBeNull()
    await act(async () => { fireEvent.change(box, { target: { value: 'KR note' } }) })
    await press($('#icNewNotePpl'), '+ people')
    expect($('.ic-pick'), 'the premise: the people picker is up, holding the words').not.toBeNull()
    expect(PLANPUCKS.some((p: any) => p.text === 'KR note'), 'the premise: nothing written yet').toBe(false)
    const t0 = toastCount()
    await topPick('u149')
    expect(UNIT, 'through').toBe('u149')
    expect([$('.ic-pick'), $('[data-testid="win-inputsday"]')], 'the picker and the day closed').toEqual([null, null])
    noNote(t0)
    expect(PLANPUCKS.some((p: any) => p.text === 'KR note'), '149 holds no such note').toBe(false)
    await topPick('u142')
    const kept = PLANPUCKS.filter((p: any) => p.text === 'KR note')
    expect(kept.length, 'on 142, once').toBe(1)
    expect(kept[0].ids ?? [], 'with no people').toEqual([])
  })

  /* THE LEAVE WAR'S WORDS (D1339's "keep the words"), for a Plan holder whose war follows the pick (Hunter, Plan of 149) */
  const D = '2026-07-22'
  async function heldBid(): Promise<string> {
    await app('hunter')
    await goLeaveWar()
    const who = rosterMan()
    await doing(() => { expect(setCell(who, D, 'LL', { remarks: 'Bali' } as any), 'the premise: a pending bid placed').toBe(true) })
    return who
  }
  const reqWords = (who: string, date: string) => recordsAt(who, date).filter((r: any) => r.kind === 'request').map((r: any) => r.remarks ?? '')
  it('a held bid\'s Remarks typed in its window and not left, the pick of 149: through; on 142\'s war the bid holds the words, 149\'s war none (D2838)', async () => {
    const who = await heldBid()
    await press(tid(`cell-${who}-${D}`), 'the bid\'s day on the grid')
    const box = tid('bid-remarks') as HTMLInputElement
    expect(box, 'the premise: the bid window with its Remarks').not.toBeNull()
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: 'KR bid words' } }) })
    await settle()
    const t0 = toastCount()
    await topPick('u149')
    expect([UNIT, worldUnit()], 'through, the war 149\'s').toEqual(['u149', 'u149'])
    expect(tid('bid-picker'), 'the window closed').toBeNull()
    noNote(t0)
    expect(storedAnywhere('KR bid words').filter(w => w.includes('u149')), 'nothing of it in 149\'s war').toEqual([])
    await topPick('u142')
    expect(reqWords(who, D), '142\'s bid holds the words').toContain('KR bid words')
  })
  it('the day\'s list (a morning and an afternoon bid), one bid\'s Remarks typed and not left, the pick of 149: through; on 142\'s war that bid holds the words, 149\'s none (D2838)', async () => {
    await app('hunter')
    await goLeaveWar()
    const who = rosterMan()
    await doing(() => {
      expect(setCell(who, D, '*LL'), 'the premise: a morning bid').toBe(true)
      expect(setCell(who, D, 'LL*'), 'the premise: an afternoon bid').toBe(true)
    })
    const am = recordsAt(who, D).find((r: any) => r.kind === 'request') as any
    expect(am, 'the premise: a bid').toBeTruthy()
    await press(tid(`cell-${who}-${D}`), 'the day on the grid')
    const box = tid(`dl-${am.id}-remarks`) as HTMLInputElement
    expect(box, 'the premise: the day\'s list, the bid\'s Remarks').not.toBeNull()
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: 'KR list words' } }) })
    await settle()
    const t0 = toastCount()
    await topPick('u149')
    expect(UNIT, 'through').toBe('u149')
    expect(tid('daylist'), 'the list closed').toBeNull()
    noNote(t0)
    expect(storedAnywhere('KR list words').filter(w => w.includes('u149')), 'nothing of it in 149\'s war').toEqual([])
    await topPick('u142')
    expect(reqWords(who, D), '142\'s bid holds the words').toContain('KR list words')
  })
  it('an approved leave\'s Remarks box (a leave filed on the Inputs page) typed and not left, the pick of 149: through; the leave on 142 holds the words (D2838)', async () => {
    const who = rosterMan()
    const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person: who, type: 'LL', date: 'Jul 23' }
    inpId(x); writeInputs(() => { INPUTS.unshift(x) })
    /* Ranger on his own leave (KR-3): an admin's tap on a leave filed on the Inputs page opens the bid window (D1548),
       whose words box is a new bid's and writes to no leave; the man's own tap opens the leave's own Remarks, saved as
       it leaves the screen (ReqWords.tsx LeaveWords) — the box left by hand, with no door, saves (checked first) */
    expect(who, 'the premise: the leave is Ranger\'s own').toBe(PID.ranger)
    await app('ranger')
    await warAsRanger()
    await press(tid(`cell-${who}-2026-07-23`), 'the leave\'s day on the grid')
    const box = tid('remarks-remarks') as HTMLInputElement
    expect(box, 'the premise: the leave\'s own Remarks box').not.toBeNull()
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: 'KR leave words' } }) })
    await settle()
    const t0 = toastCount()
    await topPick('u149')
    expect(UNIT, 'through').toBe('u149')
    expect(tid('remarks-sheet'), 'the window closed').toBeNull()
    noNote(t0)
    expect(INPUTS.some((r: any) => r.person === who && r.remarks === 'KR leave words'), 'the leave holds the words').toBe(true)
    expect(homeOn(who, todayIso()), 'its man 142\'s — the leave 142\'s').toBe('u142')
  })
  it('(may pass today) Logic\'s Crew rest, "13h" just typed (still waiting its beat), a bell line of 149: through; 142 reads 13h, 149 12h (D2838, D2627 A4)', async () => {
    await app('hunter')
    await doing(() => setPage('logic'))
    await press($('#lgEdit'), 'Logic\'s ✎ Edit')
    const box = $('input[data-lgset="crewRest"]') as HTMLInputElement
    expect([box !== null, VCONF.crewRest], 'the premise: Crew rest\'s box, 12h').toEqual([true, 720])
    const n = inputLine(PID.hunter, 'u149', of('u149'))
    const { NOTICES } = await import('../state/notices')
    NOTICES.push(n)
    await doing(() => {})
    await bellOpen()
    const lineEl = tid(`bell-line-${n.id}`)!
    expect(lineEl, 'the premise: the line drawn').not.toBeNull()
    const t0 = toastCount()
    act(() => {
      box.focus(); box.value = ruleFmt('crewRest', 780); fireEvent.change(box)
      fireEvent.pointerDown(lineEl); fireEvent.mouseDown(lineEl); fireEvent.mouseUp(lineEl); fireEvent.click(lineEl)
    })
    await settle()
    expect(UNIT, 'through').toBe('u149')
    expect(!!LGEDIT, 'the mode ended').toBe(false)
    noNote(t0)
    expect(VCONF.crewRest, '149 reads 12h').toBe(720)
    /* (a beat later too: a value still waiting its beat must never land on the squadron now in view — K8c's hard case) */
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    expect(VCONF.crewRest, '149 reads 12h a beat later — nothing typed for 142 landed on 149').toBe(720)
    expect(unitSetting('u149', 'rules', null)?.v?.crewRest ?? 720, '149\'s stored rules: 12h').toBe(720)
    expect(unitSetting('u142', 'rules', null)?.v?.crewRest, '142\'s stored rules: 13h').toBe(780)
    /* (the line opened its input's window on 149's Inputs: closed by its own Cancel before the pick back, so the read of
       142 is the same on the code as it stood) */
    await press($('#inpEditCancel'), 'the line\'s window\'s Cancel')
    await topPick('u142')
    expect(VCONF.crewRest, '142 reads 13h').toBe(780)
  })
})

/* ================= D4 — never held, never swapped under a sheet ================= */
/** watches, from now until `stop()`, whether a held band was ever put on the page, and whether the war's world was ever
 *  another squadron's while a sheet of the war was still on the page */
function watchSwaps(sheet: string) {
  const drawn: string[] = [], under: string[] = []
  const BANDS = '[data-testid="move-band"], [data-testid="inped-moveband"], [data-heldro]'
  const look = () => { if (worldUnit() !== 'u142' && document.querySelector(sheet)) under.push(`${worldUnit()} under ${sheet}`) }
  const mo = new MutationObserver(recs => {
    for (const r of recs) for (const nd of r.addedNodes) {
      const el = nd as Element
      if (el.nodeType === 1 && (el.matches(BANDS) || el.querySelector(BANDS))) drawn.push(el.outerHTML.slice(0, 120))
    }
    look()
  })
  mo.observe(document.body, { childList: true, subtree: true })
  const un = subscribe(look)
  return { stop: () => { mo.disconnect(); un(); return { drawn, under } } }
}
describe('D4 — a Plan holder\'s war is never held, never swapped under a sheet (D2825)', () => {
  it('Hunter (Plan of 149) with a person\'s window open on his Leave War, the pick of 149: through, no sheet mounted, nothing held, no held band at any moment, the war 149\'s (D2825)', async () => {
    await app('hunter')
    await goLeaveWar()
    await press(document.querySelector(`[data-testid^="person-"]:not([data-testid="person-window"])`), 'a name on the grid')
    expect(tid('person-window'), 'the premise: his window is up').not.toBeNull()
    const w = watchSwaps('.bidsheet')
    const t0 = toastCount()
    try { await topPick('u149'); await settle() } finally { var seen = w.stop() }
    expect(UNIT, 'through').toBe('u149')
    expect(document.querySelectorAll('.bidsheet').length, 'no sheet mounted').toBe(0)
    expect(holdNow(), 'nothing held').toBe('none')
    expect(seen.drawn, 'no held band drawn at any moment').toEqual([])
    expect(seen.under, 'the war never swapped under a sheet').toEqual([])
    expect(worldUnit(), 'the war 149\'s').toBe('u149')
    noNote(t0)
  })
  async function presets(): Promise<string> {
    await app('hunter')
    await goLeaveWar()
    await press(tid('settings-open'), 'the Leave War\'s gear')
    await press(tid('settings-events'), 'Events…')
    expect(tid('events-sheet'), 'the premise: the Events list').not.toBeNull()
    return lwState().eventDefs[0]!.name
  }
  it('the Events list open (its sheet), the pick of 149: through, the sheet closed, the war not swapped under it (D2825)', async () => {
    await presets()
    const w = watchSwaps('[data-testid="events-sheet"]')
    try { await topPick('u149'); await settle() } finally { var seen = w.stop() }
    expect(UNIT, 'through').toBe('u149')
    expect(tid('events-sheet'), 'the sheet closed').toBeNull()
    expect(holdNow()).toBe('none')
    expect(seen.under, 'the war never swapped under it').toEqual([])
  })
  it('its presets, a preset\'s name changed to another\'s (a name the box refuses) and left focused, the pick of 149: through, dropped silently — no warning, the sheet closed, never swapped under, 142\'s preset as it was (D2838; closingForDoor)', async () => {
    const was = await presets()
    await press(tid('events-presets'), 'Edit presets')
    const other = (tid('evtype-name-1') as HTMLInputElement).value
    const box = tid('evtype-name-0') as HTMLInputElement
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: other } }) })
    await settle()
    const w = watchSwaps('[data-testid="event-types-sheet"]')
    const t0 = toastCount()
    try { await topPick('u149'); await settle() } finally { var seen = w.stop() }
    expect(UNIT, 'through').toBe('u149')
    expect([tid('event-types-sheet'), tid('event-problem')], 'closed, no warning').toEqual([null, null])
    expect(seen.under, 'the war never swapped under it').toEqual([])
    noNote(t0)
    await topPick('u142')
    expect(lwState().eventDefs[0]!.name, '142\'s preset as it was').toBe(was)
  })
})

/* ================= D5 — a save the closing started ================= */
/** the template time box focused with "0730", and the saver the test answers watching its blur's save: the Duty
 *  templates' store key written from now on counts as a change made to the watched saver (a stand-in, named so: in the
 *  test world the app's writes go to a memory store the saver does not see) */
async function templateTypedAndWatched() {
  await app('hunter')
  await doing(() => { setPage('editsched'); setTplEdit(true) })
  const box = $('#tplModal .trow input.tm') as HTMLInputElement
  await act(async () => { box.focus(); fireEvent.focus(box); fireEvent.change(box, { target: { value: '0730' } }) })
  await settle()
  const s = answeringSaver()
  const { storeBackend } = await import('../engine/hooks')
  const impl: any = storeBackend.impl
  const set = impl.setItem
  impl.setItem = (k: string, v: string) => { set(k, v); if (k.includes('dutytpl')) s.change() }
  /* put back by the file's afterEach (KR-3, chat A297): the store's own write restored and any save still out answered,
     so no later test meets this test's stand-in or a save it left waiting (the import's test, D6, did) */
  watched = async () => { impl.setItem = set; for (let i = 0; i < 4; i++) await s.answer(true) }
  return s
}
let watched: (() => Promise<void>) | null = null
afterEach(async () => { const w = watched; watched = null; await w?.() })
describe('D5 — a save the closing started (D2838)', () => {
  it('the template box\'s save, started by the closing, fails: refused with the Retry note, 142 still in view, the window closed (D2838, D2594)', async () => {
    const s = await templateTypedAndWatched()
    await topPick('u149')
    expect(s.sent.length + (s.pm.status === 'unsaved' ? 1 : 0), 'the closing started a save').toBeGreaterThan(0)
    await s.answer(false)
    expect(UNIT, '142 still in view').toBe('u142')
    expect(note(), 'the Retry note').toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.pick('149')}`)
    expect(TPLEDIT, 'the window closed').toBe(false)
  })
  it('a press during that wait (a pointer-down elsewhere): the pick not made, nothing said; the window stays closed (D2838; the plan §5 step 7)', async () => {
    const s = await templateTypedAndWatched()
    await topPick('u149')
    await act(async () => { fireEvent.pointerDown(document.body) })
    await s.answer(true)
    expect(UNIT, 'the pick not made').toBe('u142')
    expect(note(), 'nothing said').toBe('')
    expect(TPLEDIT, 'the window closed').toBe(false)
  })
})

/* ================= D6 — the Tracker ================= */
/** unsaved chart moves, then "Add event" in Edit chart layout: its name asked (a prompt that is not the switch question) */
async function chartEditThenPrompt(): Promise<number> {
  await app('hunter')
  await goTracker()
  await chartEdit()
  const before = C.SYL.length
  await act(async () => {
    if (!C.arrangeMode) C.toggleArrange()
    void C.addModule('acad')
    await vi.waitFor(() => expect(C.dlg, 'the premise: the new event\'s name is asked').toBeTruthy(), { timeout: 5000, interval: 5 })
  })
  await settle()
  /* the prompt takes the keys on a 30 ms timer of its own (tracker/components/Modals.jsx): waited for, so a press that
     follows is made with the prompt settled, as a person meets it — not raced by its timer (KR-3: the keys' pick run
     first in the file found the prompt taking the focus back from the just-opened list, which closed it) */
  await vi.waitFor(() => expect(document.activeElement?.id, 'the premise: the prompt has the keys').toBe('dlgInput'), { timeout: 2000, interval: 10 })
  expect(trackerAsking(), 'the premise: a prompt, not the switch question').toBe(false)
  return before
}
const askedWith = async (words: string) => {
  await vi.waitFor(() => expect(C.dlg?.msg, 'the Tracker\'s question').toContain(words), { timeout: 5000, interval: 10 })
  expect(trackerAsking(), 'the switch question is the one asked').toBe(true)
}
describe('D6 — the Tracker: a prompt is open work, gone; its own question still asked (D2825, D2627 A20)', () => {
  it('chart moves unsaved and an "Add event" prompt up, the pick of 149 by the keys: the prompt gone, its job ended, the question drawn; Stay → 142, the edits kept, nothing more closed (D2825, A20)', async () => {
    const before = await chartEditThenPrompt()
    await topPickByKeys('u149')
    await askedWith('Save them before switching to 149?')
    await press($('#dlgCancel'), 'Stay')
    expect({ unit: UNIT, dirty: C.sylDirty, dlg: C.dlg ?? null }, 'Stay: nothing more').toEqual({ unit: 'u142', dirty: true, dlg: null })
    expect(C.SYL.length, 'the prompt\'s job ended: no event added by it').toBe(before)
  })
  it('the same, the switch to the member view by the keys (the name badge): the prompt gone, the question drawn; Stay → the admin view still (D2825, A20)', async () => {
    const before = await chartEditThenPrompt()
    await keyPress($('#roleBadge'), 'the name badge')
    await askedWith('Save them before switching to the member view?')
    await press($('#dlgCancel'), 'Stay')
    expect({ admin: isAdmin(), dirty: C.sylDirty }).toEqual({ admin: true, dirty: true })
    expect(C.SYL.length).toBe(before)
  })
  it('an import of three charts stopped at the second\'s question by a pick: the first stays saved, the third is not imported, no further question (D2825; the plan §5 step 3b)', async () => {
    await app('hunter')
    await goTracker()
    const ids: string[] = C.orderedSylIds().slice(0, 3)
    expect(ids.length, 'the premise: three charts').toBe(3)
    const charts = await C.collectCharts(ids)
    /* the first and the third under ids not here (each comes straight in); the second one already here (it asks) */
    const rename = (from: string, to: string, name: string) => {
      charts.order = charts.order.map((x: string) => (x === from ? to : x))
      charts.syllabi[to] = charts.syllabi[from]; delete charts.syllabi[from]
      if (charts.layouts?.[from]) { charts.layouts[to] = charts.layouts[from]; delete charts.layouts[from] }
      if (charts.eventInfoBySyl?.[from]) { charts.eventInfoBySyl[to] = charts.eventInfoBySyl[from]; delete charts.eventInfoBySyl[from] }
      charts.sylcat = charts.sylcat.map((e: any) => (e.id === from ? { ...e, id: to, name } : e))
    }
    rename(ids[0]!, 'sckrfirsta', 'KR FIRST')
    rename(ids[2]!, 'sckrthirdc', 'KR THIRD')
    ;(window as any).__pickOpenForTests = async () => ({ name: 'kr.json', text: JSON.stringify(FMT.buildFile({ savedAt: '2026-07-15T00:00:00Z', charts })) })
    let job: Promise<unknown> | null = null
    try {
      await act(async () => { job = C.importClick() })
      await vi.waitFor(() => expect(C.dlg?.msg, 'the premise: the second chart\'s question').toMatch(/already exists/), { timeout: 5000, interval: 10 })
      expect(C.orderedSylIds(), 'the premise: the first came in').toContain('sckrfirsta')
      await topPick('u149')
      expect(UNIT, 'through').toBe('u149')
      await act(async () => { await Promise.race([job, new Promise(r => setTimeout(r, 300))]) })
      await settle()
      expect(C.dlg ?? null, 'no further question').toBeNull()
    } finally { delete (window as any).__pickOpenForTests }
    await topPick('u142')
    /* the Tracker's move back to 142 runs out first — its leave, then its load (as msq-guard-doors-switch's trkSettled):
       whenLoaded alone could answer before the move had queued 142's load, and read 149's charts (KR-3: seen in a run
       of the whole file, the stored copy holding the first chart all along) */
    await act(async () => { for (let i = 0; i < 4; i++) { await C.whenUnitSettled?.(); await C.whenLoaded?.(); await Promise.resolve() } })
    expect(C.orderedSylIds(), 'the first stays saved, on 142').toContain('sckrfirsta')
    expect(C.orderedSylIds(), 'the third not imported').not.toContain('sckrthirdc')
    expect(TRK_WB.keys('tracker' as any).some((k: string) => String(TRK_WB.get('tracker' as any, k)).includes('KR THIRD')), 'nothing of the third stored').toBe(false)
  })
  it('the Tracker\'s question standing (raised by a pick over Inputs), a second door by the keys (the name badge): the old one answered Stay, the new question drawn over the page (D2825; the plan §5 step 4)', async () => {
    await app('hunter')
    await openTrkAsk()
    expect(trackerAsking(), 'the premise: the pick\'s question stands').toBe(true)
    await keyPress($('#roleBadge'), 'the name badge')
    await askedWith('Save them before switching to the member view?')
    expect(UNIT, 'the pick never made').toBe('u142')
  })
})

/* ================= D7 — the skip: the OIL list's card ================= */
describe('D7 — the OIL list\'s card bringing 142: the list it is pressed in stays, re-keyed to 142; a second window beside it closes (D2825)', () => {
  it('(a belt: the list left over 150 by the raw entry) the OIL question waiting beside it: the card goes through — 142, the list open for 142, the question closed, the card\'s input open (D2825)', async () => {
    await app('hunter')
    const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person: PID.hunter, type: 'Duty', date: 'Jul 18' }
    inpId(x); writeInputs(() => { INPUTS.unshift(x) })
    await doing(() => setOilList({ from: '2026-07-18', to: '2026-07-18', name: 'Holiday', unit: 'u142' }))
    expect(tid(`odl-row-${x.iid}`), 'the premise: the card is drawn').not.toBeNull()
    await doing(() => { rawEnter(third.u150) })
    await OPEN.oilwait!.open()
    expect([UNIT, !!OILLIST, named()], 'the premise: the list over 150, the OIL question beside it').toEqual([third.u150, true, 'oilwait'])
    const t0 = toastCount()
    await press(tid(`odl-row-${x.iid}`)?.querySelector('.icard-who') ?? tid(`odl-row-${x.iid}`), 'the card')
    expect([UNIT, CURPAGE, INPEDIT?.iid], 'through: 142, its page, the card\'s input').toEqual(['u142', 'inputs', x.iid])
    expect(OILLIST, 'the list stays, for 142').toMatchObject({ unit: 'u142' })
    expect(OILWAIT, 'the question beside it closed').toBeNull()
    noNote(t0)
  })
})

/* ================= D8 — row 13 and a Redo ================= */
/* THE PLAN'S D8 NAMES LOGIC'S VALUE TYPED AT ROW 13'S LANDING — A STATE NO PRESS REACHES (read 28 Nov 26): row 13 is an
   Undo whose landing brings his OWN squadron back, so his own pages must stand on another squadron than the one in view —
   a View holder's (D2197). A View holder is shown View-only Sched and Help alone there (B17), so he can type nothing on
   Logic; and whoever may type on the Logic of the squadron in view — its admin, a Plan holder, a master admin — has his own
   pages follow the pick (D2197), so no landing of his brings his own squadron back. (Tried with Saber, the master admin:
   his 142 leave was undone with 149 still in view — the landing is not row 13's, and that road is Build 3's, the K10
   root's "Undo or Redo across squadrons".) So row 13's half here is the Redo's: the closing at the landing writes nothing
   that would take the Redo away; Logic's value at a landing is K8c's, at row 21's road (ui/msq-guard-doors-undo.test.tsx,
   its hard case, which also presses the Redo). */
describe('D8 — row 13\'s landing and its Redo (D2825)', () => {
  /* (re-pointed in chat 596 — his D2593: was the engine asked on 149, the leave undone from there and its Redo still offered.
     The leave waits on 142 now; that an Undo which closed his window keeps its Redo is pressed in
     ui/msq-guard-discard-undo-inplace.test.tsx, "Discard: the input removed, the window closed") */
  it('(a belt, asked of the hook and the landing) Ranger on 149, his 142 leave the step, an Input window of his open and words typed: let through — 142 back on his Inputs, the window closed and its words dropped, and no step added by the closing; the Redo\'s landing the same', async () => {
    const { other, step } = await rangerOn149(true)
    await windowWithWords(other)
    const t0 = toastCount(), list = undoList()
    expect(await row13(step), 'let through').toBeNull()
    expect([UNIT, CURPAGE], '142 back on his Inputs').toEqual(['u142', 'inputs'])
    expect(INPEDIT, 'the window closed').toBeNull()
    noNote(t0)
    wordsGone()
    expect(undoList(), 'the closing adds no step, so no Redo is lost to it').toEqual(list)
    await topPick('u149')
    expect(await askHook(step, 'redo', { land: true }), 'the Redo\'s: let through').toBeNull()
    expect([UNIT, CURPAGE], '142 on his Inputs again').toEqual(['u142', 'inputs'])
  })
  it.todo('row 13\'s landing with Logic\'s value typed (the plan §8.1 D8): the value on its squadron — no press reaches it (see above); the builder decides whether a belt is wanted')
})

/* ================= D9 — the KR plan §5's order at the two doors KR-3 converts (the brief's F6), new in KR-3 ================= */
/* The one place the order can break silently is closing before the Tracker's question (step 4) instead of after it (step
   6): a Stay must find what was open still open. And at the switch, steps 6a and 7 as at the pick (D3, D5). Written by
   chat A297 (KR-3) and each seen failing on the code before it. */
const DOOR9: Record<string, { press: () => Promise<void>; asks: string; went: () => boolean }> = {
  'the pick of 149 (the bar\'s list)': { press: () => topPickDiscard('u149'), asks: 'Save them before switching to 149?', went: () => UNIT === 'u149' },
  'the switch to the member view (the name badge)': { press: () => andDiscard(() => badge()), asks: 'Save them before switching to the member view?', went: () => !isAdmin() },
}
describe('D9 — the order at the pick and the switch: the Tracker\'s question before anything closes; at the switch, a box saved into its own squadron first (D2825, D2838, the KR plan §5)', () => {
  for (const [name, d] of Object.entries(DOOR9)) {
    it(`${name}, an Input window with words open and chart edits unsaved: the question; Stay → the window still open with its words; Discard → through, the window closed, its words stored nowhere (D2825, A20)`, async () => {
      await app('hunter')
      await goTracker()
      await chartEdit()
      await windowWithWords(ownInput())
      await d.press()
      await askedWith(d.asks)
      await press($('#dlgCancel'), 'Stay')
      expect(d.went(), 'Stay: not through').toBe(false)
      expect(['inputedit', 'inputdlg'], 'the window still open').toContain(named())
      expect(($('#inpEditRmk') as HTMLTextAreaElement | null)?.value, 'its words still there').toBe(WORDS)
      const t0 = toastCount()
      await d.press()
      await askedWith(d.asks)
      await press($('#dlgAlt'), 'Discard them')
      await vi.waitFor(() => expect(d.went(), 'Discard: through').toBe(true), { timeout: 5000, interval: 10 })
      await settle()
      expect(INPEDIT, 'the window closed').toBeNull()
      noNote(t0)
      wordsGone()
    })
  }
  async function templateTyped() {
    await app('hunter')
    await doing(() => { setPage('editsched'); setTplEdit(true) })
    const box = $('#tplModal .trow input.tm') as HTMLInputElement
    expect(box, 'the premise: a Start box').not.toBeNull()
    await act(async () => { box.focus(); fireEvent.focus(box); fireEvent.change(box, { target: { value: '0730' } }) })
    await settle()
  }
  it('the switch to the member view, "0730" typed in a Duty templates Start box still focused: through; 142\'s template holds 07:30 (D2838)', async () => {
    await templateTyped()
    const t0 = toastCount()
    await badge()
    expect(isAdmin(), 'through: the member view').toBe(false)
    expect(TPLEDIT, 'the window closed').toBe(false)
    noNote(t0)
    expect((unitSetting('u142', 'dutytpl', null) as any)?.[0]?.rows?.[0]?.str, '142\'s template: 07:30 — its blur ran before the switch').toBe('07:30')
  })
  it('…that save, started by the closing, fails: refused with the Retry note, still the admin view, the window closed (D2838, D2594)', async () => {
    const s = await templateTypedAndWatched()
    await badge()
    expect(s.sent.length + (s.pm.status === 'unsaved' ? 1 : 0), 'the closing started a save').toBeGreaterThan(0)
    await s.answer(false)
    expect(isAdmin(), 'still the admin view').toBe(true)
    expect(note(), 'the Retry note').toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.toMember}`)
    expect(TPLEDIT, 'the window closed').toBe(false)
  })
  it('…a pointer-down during that wait: no switch, nothing said; the window stays closed (the KR plan §5 step 7)', async () => {
    const s = await templateTypedAndWatched()
    await badge()
    await act(async () => { fireEvent.pointerDown(document.body) })
    await s.answer(true)
    expect(isAdmin(), 'no switch').toBe(true)
    expect(note(), 'nothing said').toBe('')
    expect(TPLEDIT, 'the window closed').toBe(false)
  })
  /* THE PLANNER'S READING (KR-3's builder, accepted by the orchestrator, 5 Dec 26 — the KR plan §5 step 4's "the old one
     is answered Stay"): a pick that leaves the Tracker where it is answers a question still standing "Stay" and waits for
     it, then goes on. No press of his reaches such a pick while the question stands (the question stands over the
     Tracker's own squadron, which a pick never re-enters; every other pick moves it), so 150 — a squadron he only views,
     where his own pages and the Tracker stay on 142 — is entered under it by the raw entry, a belt named so, and the keys
     then pick 142. */
  it('the planner\'s reading: the Tracker\'s question standing (raised by the pick of 149), 150 entered under it (a belt: his pages and the Tracker stay on 142), then the pick of 142 by the keys, which leaves the Tracker on 142: the old question answered Stay, 142 in view, the chart edits kept, the old pick never made (the KR plan §5 step 4)', async () => {
    await app('hunter')
    await openTrkAsk()
    expect(trackerAsking(), 'the premise: the pick\'s question stands').toBe(true)
    await doing(() => { rawEnter(third.u150) })
    expect({ unit: UNIT, trk: trkUnitNow(), dirty: C.sylDirty, asking: trackerAsking() }, 'the premise: 150 in view, the Tracker on 142 with its edits, the question standing').toEqual({ unit: third.u150, trk: 'u142', dirty: true, asking: true })
    await topPickByKeys('u142')
    await vi.waitFor(() => expect(UNIT, '142 in view').toBe('u142'), { timeout: 5000, interval: 10 })
    await settle()
    expect({ asking: trackerAsking(), dlg: C.dlg ?? null }, 'the old question answered, nothing asked now').toEqual({ asking: false, dlg: null })
    expect(C.sylDirty, 'the chart edits kept').toBe(true)
    await act(async () => { await new Promise(r => setTimeout(r, 50)) })
    expect(UNIT, 'the old pick never made').toBe('u142')
  })
  /* KR-2'S READING 3, SETTLED IN KR-3 (KR-3's builder decided it, as its brief asked, and gives the reason in the KR-3
     report, docs/superpowers/briefs/2026-12-05-msq-s1-kr3-report.md): the Tracker's windows behind the member view's
     cover need no closing of their own at the switch back. The switch back always asks about the unsaved chart edits
     first (step 4); Discard or Save ends them, the cover lifts with them, and the switch's own closing (step 6) then counts
     the Tracker's window as open and closes it — so nothing is added to the switch. Stay leaves all of it as it was. No
     press reaches the cover with a window under it (the switch to the member view asks, and closes the window on Discard),
     so the member view is entered by the raw switch — a belt, named so. */
  it('the builder\'s reading (KR-2\'s reading 3): a Tracker window under the member view\'s cover, unsaved chart edits; the switch back: the question; Stay → still the member view, the window kept; Discard → the admin view, the window closed, the edits gone (D2825, A20)', async () => {
    await app('hunter')
    await topPick('u149')
    await goTracker()
    await chartEdit()
    await TRK_OPENERS.infoId!()
    await typeIn('#ifName', 'KR event')
    await doing(() => { rawRole('main') })
    expect({ admin: isAdmin(), cover: !!trackerCover(), info: !!C.infoId }, 'the premise: the member view, the cover, the window under it').toEqual({ admin: false, cover: true, info: true })
    await badge()
    await askedWith('Save them before switching back to the admin view?')
    await press($('#dlgCancel'), 'Stay')
    expect({ admin: isAdmin(), cover: !!trackerCover(), info: !!C.infoId }, 'Stay: as it was').toEqual({ admin: false, cover: true, info: true })
    await badge()
    await askedWith('Save them before switching back to the admin view?')
    await press($('#dlgAlt'), 'Discard them')
    await vi.waitFor(() => expect(isAdmin(), 'Discard: the admin view').toBe(true), { timeout: 5000, interval: 10 })
    await settle()
    expect({ cover: !!trackerCover(), info: C.infoId ?? null, el: $('#infoModal'), dirty: C.sylDirty }, 'the window closed, the edits gone').toEqual({ cover: false, info: null, el: null, dirty: false })
    expect(storedAnywhere('KR event'), 'its name stored nowhere').toEqual([])
  })
})

/* ================= D10 — the KR plan §5's order at the doors KR-4 converts (its brief's item 3 and F1–F6), new in KR-4 =========
   Written by the KR-4 builder (chat A300's night of 6 Dec 26), each seen failing on the code before it. Three of the roads
   are belts, named so: the member view held over 149 by the raw switch (as ui/msq-guard-doors-bell.test.tsx B27 makes it),
   a squadron entered under a standing question or under a Leave War sheet by the raw entry, and a closing that starts a
   save (the stand-in below) — no press of a View holder reaches a box that saves as it is left at a landing (D8's comment
   above). */
/** the closing step, wrapped so that its FIRST run starts a save the test answers: a stand-in, named so (see above). Only
 *  the first — a door closes again after the wait (the tap run again, the landing's second pass), with nothing left open,
 *  as a real closing that saved its box would find nothing more to save */
let unwrapClosing: (() => void) | null = null
afterEach(() => { const u = unwrapClosing; unwrapClosing = null; u?.(); takeRingAsk(); clearNewWarAsk() })
function closingStartsSave() {
  const s = answeringSaver()
  let first = true
  setGuardCloseOpen(skip => { const ok = guardCloseOpen(skip); if (first) { first = false; s.change() } return ok })
  unwrapClosing = () => { setGuardCloseOpen(guardCloseOpen) }
  return s
}
/** Hunter in the member view on 149, the Tracker held there over an unsaved chart edit — by the raw switch, a belt (B27's) */
async function heldInMemberView() {
  await topPick('u149')
  await goTracker()
  await chartEdit()
  await doing(() => { setPage('viewsched') })
  await doing(() => { rawRole('main') })
  expect([isAdmin(), UNIT, C.sylDirty], 'the premise: the member view on 149, the chart edits held').toEqual([false, 'u149', true])
}
const DOOR10: Record<string, { prep: () => Promise<any>; press: (c: any) => Promise<void>; went: () => boolean }> = {
  'a bell line of another squadron': {
    prep: async () => { await app('hunter'); await topPick('u149'); await goTracker(); await chartEdit(); return inputLine(PID.hunter, 'u142', of('u142')) },
    press: n => tapLineD(n), went: () => UNIT === 'u142',
  },
  'the lit bell (an access request of another squadron)': {
    prep: async () => { askAccess('u142'); await app('hunter'); await topPick('u149'); await goTracker(); await chartEdit() },
    press: () => pressD($('#notifyBell'), 'the lit bell'), went: () => UNIT === 'u142',
  },
  'his own SANS reminder': {
    prep: async () => { await app('hunter'); await topPick('u149'); await goTracker(); await chartEdit(); return sansReminder(PID.hunter) },
    press: n => tapLineD(n), went: () => UNIT === 'u142',
  },
  'a holiday\'s line': {
    prep: async () => { await app('hunter'); const n = await holidayLine(); await topPick('u149'); await goTracker(); await chartEdit(); return n },
    press: n => tapLineD(n), went: () => UNIT === 'u142',
  },
  'the page door (a line of his own squadron, from the member view held over 149 — a belt)': {
    prep: async () => { await app('hunter'); const mine = await fileFor(PID.hunter, 'LL', '2026-07-28'); await heldInMemberView(); return { n: inputLine(PID.hunter, 'u142', of('u142')), mine } },
    press: c => tapLineD(c.n), went: () => UNIT === 'u142',
  },
}
describe('D10 — the order at KR-4\'s doors: the Tracker\'s question before anything closes (D2825, D2627 A20, the KR plan §5)', () => {
  for (const [name, d] of Object.entries(DOOR10)) {
    it(`${name}, an Input window with words open and chart edits unsaved: the question; Stay → the window still open with its words; Discard → through, the window closed, its words stored nowhere`, async () => {
      const ctx = await d.prep()
      const mine = ctx?.mine ?? ownInput()
      await windowWithWords(mine)
      await d.press(ctx)
      await askedWith('Save them before switching to 142?')
      await press($('#dlgCancel'), 'Stay')
      expect(d.went(), 'Stay: not through').toBe(false)
      expect(INPEDIT?.iid, 'the window still open').toBe(mine.iid)
      expect(($('#inpEditRmk') as HTMLTextAreaElement | null)?.value, 'its words still there').toBe(WORDS)
      const t0 = toastCount()
      await d.press(ctx)
      await askedWith('Save them before switching to 142?')
      await press($('#dlgAlt'), 'Discard them')
      await vi.waitFor(() => expect(d.went(), 'Discard: through').toBe(true), { timeout: 5000, interval: 10 })
      await settle()
      expect(INPEDIT?.iid ?? null, 'the old window closed').not.toBe(mine.iid)
      noNote(t0)
      wordsGone()
    })
  }
})

/* ---- step 7 at the landing: a save the closing started, then "Not saved" (the KR plan §5 step 7; the brief's F1, F2, F6) ----
   A landing stopped there leaves him where he was: the page drawn during the wait is the one he was on, nothing entered,
   what was open closed, and nothing the press would set is set — the line unread and its list open (D2627 A11), no tab,
   month, day, Users intent, ring or new-period ask, no "waiting for access" toast. A door with an ending of his says the
   Retry note; one with none yet (the page door, the card) says nothing, as built until Q1. */
describe('D11 — a landing stopped by a save its closing started: he stays where he was, nothing set (D2838, D2594, D2627 A11)', () => {
  it('Ranger on 149, his own input\'s window with words open, a line of his other 142 input (a belt — the closing\'s save a stand-in): during the wait 149\'s View-only Sched still drawn; "Not saved" → the Retry note under the line, 149, no window, the line unread, the list open', async () => {
    await app('ranger')
    const a = await fileFor(PID.ranger, 'LL', '2026-07-27')
    const b = await fileFor(PID.ranger, 'LL', '2026-07-28')
    await topPick('u149')
    await windowWithWords(a)
    const s = closingStartsSave()
    const n = inputLine(PID.ranger, 'u142', b)
    await tapLineD(n)
    expect({ unit: UNIT, page: CURPAGE, edit: INPEDIT }, 'waiting: the page he was on, his window closed').toEqual({ unit: 'u149', page: 'viewsched', edit: null })
    await s.answer(false)
    expect(note(), 'the Retry note').toBe(`Blocked: ${GUARD_LEADS.retry}, then ${GUARD_ENDINGS.line}`)
    expect({ unit: UNIT, page: CURPAGE, edit: INPEDIT }, 'nothing entered, no window').toEqual({ unit: 'u149', page: 'viewsched', edit: null })
    expect(isUnread(n, PID.ranger), 'the line still unread').toBe(true)
    expect(BELLLIST, 'its list still open').toBe(true)
    wordsGone()
  })
  it('…the same, the save landing: through — 142, his Inputs, the line\'s own window, the line read', async () => {
    await app('ranger')
    const a = await fileFor(PID.ranger, 'LL', '2026-07-27')
    const b = await fileFor(PID.ranger, 'LL', '2026-07-28')
    await topPick('u149')
    await windowWithWords(a)
    const s = closingStartsSave()
    const n = inputLine(PID.ranger, 'u142', b)
    await tapLineD(n)
    await s.answer(true)
    expect([UNIT, CURPAGE, INPEDIT?.iid], 'through').toEqual(['u142', 'inputs', b.iid])
    expect(isUnread(n, PID.ranger), 'the line read').toBe(false)
    wordsGone()
  })
  /* (re-pointed in chat 596 — his D2593: was the engine asked on 149, his leave undone from there; asked of the hook and the
     landing now, the step not taken) */
  it('row 13 (a belt, as D8): Ranger on 149, his 142 leave the step, a window of his open and words typed, the closing\'s save failing: 149\'s View-only Sched, the window closed, nothing said — the page door has no ending of his yet (Q1)', async () => {
    const { other, step } = await rangerOn149(true)
    await windowWithWords(other)
    const s = closingStartsSave()
    const t0 = toastCount()
    expect(await row13(step), 'let through').toBeNull()
    expect({ unit: UNIT, page: CURPAGE, edit: INPEDIT }, 'waiting: the page he was on').toEqual({ unit: 'u149', page: 'viewsched', edit: null })
    await s.answer(false)
    expect({ unit: UNIT, page: CURPAGE, edit: INPEDIT }, 'nothing entered').toEqual({ unit: 'u149', page: 'viewsched', edit: null })
    noNote(t0)
    wordsGone()
  })
  it('the OIL list\'s card (a belt, as D7): the closing\'s save failing — nothing said (the card has no ending of his yet, Q1), 150 still in view, no window, the list still open', async () => {
    await app('hunter')
    const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person: PID.hunter, type: 'Duty', date: 'Jul 18' }
    inpId(x); writeInputs(() => { INPUTS.unshift(x) })
    await doing(() => setOilList({ from: '2026-07-18', to: '2026-07-18', name: 'Holiday', unit: 'u142' }))
    await doing(() => { rawEnter(third.u150) })
    await OPEN.oilwait!.open()
    const s = closingStartsSave()
    const t0 = toastCount()
    await press(tid(`odl-row-${x.iid}`)?.querySelector('.icard-who') ?? tid(`odl-row-${x.iid}`), 'the card')
    await s.answer(false)
    expect({ unit: UNIT, edit: INPEDIT, wait: OILWAIT, list: !!OILLIST }, 'nothing entered, the question beside it closed, the list open').toEqual({ unit: third.u150, edit: null, wait: null, list: true })
    expect(note(), 'nothing said').toBe('')
    expect(toastsSince(t0).filter(t => t.startsWith('Blocked:'))).toEqual([])
  })
  /* the callers that set something on the way to the page (the brief's F2) — each by a press from a squadron he only views,
     the landing stopped by a save its closing started (a belt — the stand-in above); each sets nothing */
  const STOPPED: Record<string, { prep: () => Promise<any>; press: (c: any) => Promise<void>; nothingSet: (c: any) => void }> = {
    'his own SANS reminder (Ranger on 149): no tab, month or day asked': {
      prep: async () => {
        await app('ranger'); const win = await fileFor(PID.ranger, 'LL', '2026-07-27'); await topPick('u149')
        await doing(() => { setInpView('table'); setInpMode('member'); setCalMonth({ y: 2026, m: 8 }) })
        return { win, n: sansReminder(PID.ranger), was: { view: INPVIEW, mode: INPMODE, month: CALMONTH } }
      },
      press: c => tapLineD(c.n),
      nothingSet: c => {
        expect({ view: INPVIEW, mode: INPMODE, month: CALMONTH }, 'the tab and month as they were').toEqual(c.was)
        expect(SANSDAYASK, 'no day asked').toBeNull()
        expect(isUnread(c.n, PID.ranger), 'the line unread').toBe(true)
      },
    },
    'a Leave War line of his own squadron (Ranger on 149): no ring asked, the war as it was': {
      prep: async () => {
        await app('ranger'); const win = await fileFor(PID.ranger, 'LL', '2026-07-27'); await topPick('u149')
        return { win, n: line(PID.ranger, 'u142', { k: 'lw', c: 'LL', a: '2026-07-20', b: '2026-07-20', d: 'approved' }, { name: 'Your leave', day: '2026-07-20' }), war: lwState().currentId }
      },
      press: c => tapLineD(c.n),
      nothingSet: c => {
        expect(takeRingAsk(), 'no ring asked').toBeNull()
        expect(lwState().currentId, 'the war as it was').toBe(c.war)
        expect(isUnread(c.n, PID.ranger), 'the line unread').toBe(true)
      },
    },
    'the lit bell, a request of his own squadron (Hunter on 150, which he only views): no Users intent, no "waiting for access" toast, the request unseen': {
      prep: async () => { askAccess('u142'); await app('hunter'); await topPick(third.u150) },
      press: () => pressD($('#notifyBell'), 'the lit bell'),
      nothingSet: () => {
        expect(ADMINOPEN, 'no Users intent').toBeNull()
        expect(bellAccessAlert(), 'the request unseen, the bell lit').toBe(true)
      },
    },
  }
  for (const [name, d] of Object.entries(STOPPED)) {
    it(`${name}`, async () => {
      const c = await d.prep()
      const unit = UNIT
      await windowWithWords(c?.win ?? ownInput())
      const s = closingStartsSave()
      const t0 = toastCount()
      await d.press(c)
      await s.answer(false)
      expect({ unit: UNIT, page: CURPAGE, edit: INPEDIT }, 'nothing entered, the open window closed').toEqual({ unit, page: 'viewsched', edit: null })
      wordsGone()
      expect(toastsSince(t0).filter(t => /waiting for access/.test(t)), 'no "waiting for access" toast').toEqual([])
      d.nothingSet(c)
    })
  }
  /* (re-pointed at G1-fix9 item 2 — the security read of fix round 8, S9-1: it was Ranger on 149, a member, for whom Create
     refuses. The function's own `still` — no longer dropped on this road — now stops his press after the card, before
     anything closes, so no landing is reached: his case is the test after this one. The landing stopped by a save is
     this test's point, so its caller is one whose press stands: Hunter, 142's admin, on 150) */
  it('openNewPeriod from a squadron he only views (Hunter on 150, a direct call no button makes — a belt, as B28): no new-period ask pending', async () => {
    await app('hunter'); await topPick(third.u150)
    await windowWithWords(ownInput())
    const s = closingStartsSave()
    await doing(() => { openNewPeriod('2031-03-01', '2031-03-31') }); await discardIfAsked()
    await s.answer(false)
    expect([peekNewWarAsk(), UNIT, CURPAGE, INPEDIT]).toEqual([null, third.u150, 'viewsched', null])
  })
  it('openNewPeriod by one for whom Create refuses (Ranger, a member, on 149 — a direct call no button makes): Discard closes nothing — his window as typed, no ask pending (G1-fix9 item 2)', async () => {
    await app('ranger'); const win = await fileFor(PID.ranger, 'LL', '2026-07-27'); await topPick('u149')
    await windowWithWords(win)
    await doing(() => { openNewPeriod('2031-03-01', '2031-03-31') })
    expect(tid('discard-card'), 'the premise: the card stands').not.toBeNull()
    await discardIfAsked()
    expect([peekNewWarAsk(), UNIT, CURPAGE, INPEDIT?.iid ?? null]).toEqual([null, 'u149', 'viewsched', win.iid ?? null])
    expect(INPEDIT, 'his window still open').not.toBeNull()
  })
})

/* ---- two things open at a landing (the brief's F1) ----
   The landing's own closing notifies the page as each window shuts; it must never start a second landing or an entry while
   it runs (the page he was on is drawn meanwhile), so everything is closed BEFORE his own squadron comes back, and at the
   entry nothing is open (the entry checker fails a test where anything is). Ranger, a View
   holder of 149, on its View-only Sched: his own input's window with words typed, and Insights (drawn over every page, a
   window that only shows) — both reachable by his own presses there. (A close that keeps its words — a Leave War sheet —
   cannot be open over a squadron he only views: since D2403 every press that changes the squadron closes it first, and a
   raw entry that holds the war under it keeps the war on screen, so no landing runs. The words-kept half of F1 is the
   pick's and the bell door's, held by D1-D3 and ui/msq-guard-closeopen.test.tsx 6a.) */
async function twoOpenOn149() {
  await app('ranger')
  const third3 = await fileFor(PID.ranger, 'LL', '2026-07-30')
  const leave = await fileFor(PID.ranger, 'LL', '2026-07-27')
  await topPick('u149')
  await windowWithWords(third3)
  await doing(() => setInsights(true))
  expect([UNIT, CURPAGE, named(), INSIGHTS], 'the premise: 149\'s View-only Sched, his window first, Insights up').toEqual(['u149', 'viewsched', expect.stringMatching(/^input/), true])
  return { leave }
}
describe('D12 — two things open at a landing: both closed before the entry (the brief\'s F1)', () => {
  it('a line of his own 142 input: through — 142, his Inputs, the line\'s window; Insights closed, the old window\'s words stored nowhere, nothing open at the entry', async () => {
    const { leave } = await twoOpenOn149()
    const t0 = toastCount()
    await tapLineD(inputLine(PID.ranger, 'u142', leave))
    expect([UNIT, CURPAGE, INPEDIT?.iid, INSIGHTS], 'through').toEqual(['u142', 'inputs', leave.iid, false])
    expect(INSTALLED.failures, 'the entry checker: nothing open at the entry').toEqual([])
    noNote(t0)
    wordsGone()
  })
  /* (re-pointed in chat 596 — his D2593, as D11's) */
  it('row 13 (a belt, as D8): his newest leave the step — let through, 142 on his Inputs; Insights closed, the window\'s words stored nowhere, nothing open at the entry', async () => {
    const { leave } = await twoOpenOn149()
    const t0 = toastCount()
    expect(await row13(stepOf(String(leave.iid))), 'let through').toBeNull()
    expect([UNIT, CURPAGE, INPEDIT, INSIGHTS], 'through').toEqual(['u142', 'inputs', null, false])
    expect(INSTALLED.failures, 'the entry checker: nothing open at the entry').toEqual([])
    noNote(t0)
    wordsGone()
  })
})

/* ---- the Tracker's step at the bell's door and the landing (the brief's F3): asked as a door that goes through asks it ---- */
describe('D13 — the Tracker at a bell line reached by the keys and at the landing (D2825, D2627 A20; the KR plan §5 steps 3b, 4)', () => {
  it('chart moves unsaved on 149 and an "Add event" box up, a 142 line by the keys: the box gone, its job ended, the question drawn; Stay → 149, the edits kept', async () => {
    await app('hunter')
    await topPick('u149')
    await goTracker()
    await chartEdit()
    const before = C.SYL.length
    await act(async () => {
      if (!C.arrangeMode) C.toggleArrange()
      void C.addModule('acad')
      await vi.waitFor(() => expect(C.dlg, 'the premise: the new event\'s name is asked').toBeTruthy(), { timeout: 5000, interval: 5 })
    })
    await settle()
    await vi.waitFor(() => expect(document.activeElement?.id, 'the premise: the box has the keys').toBe('dlgInput'), { timeout: 2000, interval: 10 })
    const n = inputLine(PID.hunter, 'u142', of('u142'))
    NOTICES.push(n)
    await doing(() => {})
    if (!BELLLIST) await keyPress($('#notifyBell'), 'the bell, by the keys')
    await keyPress(tid(`bell-line-${n.id}`), 'the line, by the keys')
    await askedWith('Save them before switching to 142?')
    await press($('#dlgCancel'), 'Stay')
    expect({ unit: UNIT, dirty: C.sylDirty, dlg: C.dlg ?? null }, 'Stay: nothing more').toEqual({ unit: 'u149', dirty: true, dlg: null })
    expect(C.SYL.length, 'the box\'s job ended: no event added by it').toBe(before)
  })
  /* the landing with nothing of its own to ask (the Tracker stays on 142, his home) — the question another press left
     standing is answered Stay and waited for before the closing; 150 entered under it by the raw entry, a belt (D9's) */
  it('the question standing (raised by the pick of 149), 150 entered under it, a line of his own 142 input: the old one answered Stay, then 142, his Inputs, the window; the chart edits kept, the old pick never made', async () => {
    await app('hunter')
    await openTrkAsk()
    expect(trackerAsking(), 'the premise: the pick\'s question stands').toBe(true)
    await doing(() => { rawEnter(third.u150) })
    expect({ unit: UNIT, trk: trkUnitNow(), asking: trackerAsking() }, 'the premise').toEqual({ unit: third.u150, trk: 'u142', asking: true })
    const inp = of('u142')
    const n = inputLine(PID.hunter, 'u142', inp)
    NOTICES.push(n)
    await doing(() => {})
    await keyPress($('#notifyBell'), 'the bell, by the keys')
    await keyPress(tid(`bell-line-${n.id}`), 'the line, by the keys')
    await vi.waitFor(() => expect(INPEDIT?.iid, 'the line\'s window').toBe(inp.iid), { timeout: 5000, interval: 10 })
    await settle()
    expect({ unit: UNIT, page: CURPAGE, asking: trackerAsking(), dlg: C.dlg ?? null, dirty: C.sylDirty }, 'the old answered Stay; through').toEqual({ unit: 'u142', page: 'inputs', asking: false, dlg: null, dirty: true })
    await act(async () => { await new Promise(r => setTimeout(r, 50)) })
    expect(UNIT, 'the old pick never made').toBe('u142')
  })
  it('KR-2\'s reading 3 at a bell line: a Tracker window under the member view\'s cover (a belt, the raw switch), a line of his own 142 input: the question; Stay → still 149, the window kept; Discard → 142, the window closed, its name stored nowhere', async () => {
    await app('hunter')
    await topPick('u149')
    await goTracker()
    await chartEdit()
    await TRK_OPENERS.infoId!()
    await typeIn('#ifName', 'KR event')
    await doing(() => { rawRole('main') })
    expect({ admin: isAdmin(), cover: !!trackerCover(), info: !!C.infoId }, 'the premise: the member view, the cover, the window under it').toEqual({ admin: false, cover: true, info: true })
    const n = inputLine(PID.hunter, 'u142', of('u142'))
    await tapLine(n)
    await askedWith('Save them before switching to 142?')
    await press($('#dlgCancel'), 'Stay')
    expect({ unit: UNIT, info: !!C.infoId }, 'Stay: as it was').toEqual({ unit: 'u149', info: true })
    await tapLine(n)
    await askedWith('Save them before switching to 142?')
    await press($('#dlgAlt'), 'Discard them')
    await vi.waitFor(() => expect(UNIT, 'Discard: 142').toBe('u142'), { timeout: 5000, interval: 10 })
    await settle()
    expect({ info: C.infoId ?? null, el: $('#infoModal') }, 'the window closed').toEqual({ info: null, el: null })
    expect(storedAnywhere('KR event'), 'its name stored nowhere').toEqual([])
  })
})

/* ---- "+ New squadron" with work open that keeps or is held (the brief's F4); row 21's hook is synchronous (§14 risk 7) ---- */
describe('D14 — "+ New squadron" with 151 picked, work open that keeps or is held (the brief\'s F4)', () => {
  /* WHAT HE IS LEFT WITH (re-pointed in chat 596, 25 Dec 26 — his D4249). Before, on 151: the first Undo took the typed time back,
     the second took 151 away and brought 142 in. The first is the same; the second is grey now and points to 142, where 151 goes.
     Held as before: the typed time is a step of 151's own, taken before "+ New squadron", and 142's template is never touched. */
  it('Duty templates\' Start box, "0730" still focused on 151 (the press leaves it focused, as Safari\'s does): the first Undo takes the typed time back, the window still up; the second is grey and points to 142; there the Undo takes 151 — the window closed, 142\'s template untouched', async () => {
    const id = await saberOn151()
    const was = JSON.stringify(unitSetting('u142', 'dutytpl', null))
    await doing(() => { setPage('editsched'); setTplEdit(true) })
    const box = $('#tplModal .trow input.tm') as HTMLInputElement
    expect(box, 'the premise: a Start box').not.toBeNull()
    await act(async () => { box.focus(); fireEvent.focus(box); fireEvent.change(box, { target: { value: '0730' } }) })
    await settle()
    const undoBtn = $('#undoBtn')!
    await act(async () => { fireEvent.pointerDown(undoBtn); fireEvent.mouseDown(undoBtn); fireEvent.mouseUp(undoBtn); fireEvent.click(undoBtn) })
    /* (the press lets the caret go first and runs the Undo on a timer of 0 — ui/topstate.ts offCaret) */
    await act(async () => { await new Promise(r => setTimeout(r, 5)) })
    await settle()
    expect(undoState().redoLabel, 'the typed time was a step of 151\'s own, taken back').toBeTruthy()
    expect({ tpl: TPLEDIT, unit: UNIT, has151: hasUnit(id) }, 'the first Undo: the typed time taken back, 151 still in view, the window still up').toEqual({ tpl: true, unit: id, has151: true })
    expect((unitSetting(id, 'dutytpl', null) as any)?.[0]?.rows?.[0]?.str ?? null, '07:30 gone from 151').not.toBe('07:30')
    expect(JSON.stringify(unitSetting('u142', 'dutytpl', null)), '142\'s template untouched — "0730" stored nowhere under 142').toBe(was)
    await greyUndoOn151(id)
    expect(TPLEDIT, 'the window still up').toBe(true)
    await topPick('u142')
    await press($('#undoBtn'), 'the top bar\'s Undo on 142')
    expect({ tpl: TPLEDIT, unit: UNIT, has151: hasUnit(id) }, 'on 142: 151 gone, the window closed').toEqual({ tpl: false, unit: 'u142', has151: false })
    expect(JSON.stringify(unitSetting('u142', 'dutytpl', null)), '142\'s template still untouched').toBe(was)
  })
  it('closeOpen\'s false at the hook (a belt: the Leave War\'s sheets could not all close; asked of the hook with 151 in view, since no press reaches it — his D4249): the step refused, nothing said, 151 still there and in view', async () => {
    const id = await saberOn151()
    setGuardCloseOpen(() => false)
    unwrapClosing = () => { setGuardCloseOpen(guardCloseOpen) }
    const t0 = toastCount()
    expect(await askHook(addedStep(id)), 'refused, in the words no engine says').toBe(UNSAID)
    expect([hasUnit(id), UNIT], '151 still there and in view').toEqual([true, id])
    expect(note(), 'nothing said').toBe('')
    expect(toastsSince(t0), 'no toast at all').toEqual([])
  })
})

/* ---- the Calendar's waiting holiday: its "Add a leave period for …" button changes the page, and the form stays (§12, D2837) */
describe('D15 — the waiting holiday\'s "Add a leave period for …" (D2837, D2900; the KR plan §12)', () => {
  it('(pin, today\'s too) pressed: the Leave War with the new period asked, the Calendar and its form still open — a page change within his own squadron closes nothing', async () => {
    await app('hunter')
    /* (2031 covered in part, so the form offers the Leave War's New-period sheet for the rest — holidayspanel.test.tsx's way) */
    await doing(() => { createWar('KR Q1', '2031-01-01', '2031-01-31') })
    await openHolidayNoLeave()
    expect(tid('hol-wait-period'), 'the premise: the button').not.toBeNull()
    await press(tid('hol-wait-period'), 'Add a leave period for …')
    expect([UNIT, CURPAGE], 'the Leave War, on 142').toEqual(['u142', 'leavewar'])
    /* (the ask waits until the war's top row takes it — at once where the page is already drawn — and opens its sheet) */
    await vi.waitFor(() => expect(peekNewWarAsk() !== null || !!tid('war-sheet'), 'the new period asked (waiting, or its sheet up)').toBe(true), { timeout: 15000, interval: 20 })
    expect(DAYSWIN, 'the Calendar still open').not.toBeNull()
    expect(tid('win-holiday'), 'its form still open').not.toBeNull()
  })
})

void pageUnit; void ownNow; void homeOn; void drawerRole
