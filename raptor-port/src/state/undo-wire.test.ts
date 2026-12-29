// @vitest-environment jsdom
/* [GLOBAL-UNDO] §13 phase 2 (step 7 / "2.3") — the LIVE cutover wiring proven end
   to end. Unlike integration.test.ts (which sets the hooks by hand), this drives
   the REAL installGlobalUndo(): it must register the three stores, declare the four
   cut-over modules, and wire postRestore, so a real edit and a real publish undo
   round-trip with NO test-supplied hooks. If the wire drops a registration or a
   hook, these fail. */
import { beforeEach, afterEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, dayApproved, signOf, daySigned, setSign } from '../engine/publish'
import { draftDup, draftSelect, dayDrafts } from '../engine/drafts'
import { HOOKS } from '../engine/hooks'
import { txtGet } from '../engine/slots'
import { initStore, writeText, loadWeek, writeInputs, writeInputsBatch } from './store'
import { CURWEEK } from '../engine/waves'
import { commitSetDayApproved, schedBaselineClean, schedWrite, SCHED_TYPES } from './sched-commit'
import { setSession } from './auth'
import * as view from './view'
import { _resetDisclosure } from './disclosure'
import { globalUndo, globalRedo, undoState } from '../undo'
import { _resetTimeline, _timelineEntries } from '../undo/timeline'
import { PEOPLE } from '../engine/people'
import { updatePersonField } from './quals-write'
import { VCONF, RULE_SPEC, rulesSave, rulesResetMem } from '../engine/rules'
import { storeBackend } from '../engine/hooks'
import { waveTplLoad } from '../engine'
import { addWaveTpl, delWaveTpl, setWaveHidden, waveTplSave, WAVETPL_CFG, WAVEHIDE } from '../engine/wavetpl'
import { installGlobalUndo, _snapView, _lwPersonOf, _lwLandingOf } from './undo-wire'
import { setDayRemark } from './plan'
import { boardChange } from '../ui/board'
import { routeFocusOut } from '../ui/textedit'
import { HIST } from './history'


const DSNAP = JSON.stringify(DAYS)
const ISNAP = JSON.stringify(INPUTS)
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const note0 = () => txtGet('dn:0.0')

beforeEach(() => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.signBind = {}; SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  setSession({ user: 'ad', role: 'admin' })
  view.selDrop(); view.armDrop()
  initStore()
  _resetDisclosure()
  _resetTimeline()
  installGlobalUndo()   // the REAL production wiring — no hand-set hooks
})
afterEach(() => { _resetTimeline() })

describe('installGlobalUndo() wires the live cutover', () => {
  it('addition Redo reveals its live saved input and addition Undo leaves no reveal',()=>{
    view.setPage('inputs');view.setInpMode('sans')
    writeInputs(()=>INPUTS.unshift({iid:'reveal-wire-add',person:'vinci',type:'SANS Availability',date:'Jul 22',yr:2026,allday:true,sans:{f:true}} as any))
    expect(globalUndo().ok).toBe(true);expect(INPUTS.some(r=>r.iid==='reveal-wire-add')).toBe(false)
    expect(view.INPREVEAL).toBeNull()
    expect(globalRedo().ok).toBe(true)
    expect(view.INPREVEAL).toEqual({iid:'reveal-wire-add',iso:'2026-07-22',mode:'sans'})
  })
  it('type-edit Undo/Redo uses the restored image rather than the live image before restoration',()=>{
    view.setPage('inputs')
    writeInputs(()=>INPUTS.unshift({iid:'reveal-wire-edit',person:'vinci',type:'Personal',date:'Jul 22',yr:2026,allday:true} as any))
    const row=INPUTS.find(r=>r.iid==='reveal-wire-edit')!
    writeInputs(()=>{row.type='SANS Availability';row.sans={f:true}})
    expect(globalUndo().ok).toBe(true);expect(view.INPMODE).toBe('member')
    expect(view.INPREVEAL).toEqual({iid:row.iid,iso:'2026-07-22',mode:'member'})
    expect(globalRedo().ok).toBe(true);expect(view.INPMODE).toBe('sans')
    expect(view.INPREVEAL).toEqual({iid:row.iid,iso:'2026-07-22',mode:'sans'})
  })
  it('Redo of a new upchit and shortened old medical reveals the new request rather than the old tail',()=>{
    view.setPage('inputs')
    writeInputs(()=>INPUTS.unshift({iid:'reveal-wire-old-med',person:'vinci',type:'OML',date:'Jul 20',endDate:'Jul 24',yr:2026,allday:true} as any))
    writeInputsBatch(()=>{
      INPUTS.find(r=>r.iid==='reveal-wire-old-med')!.endDate='Jul 21'
      INPUTS.unshift({iid:'reveal-wire-upchit',person:'vinci',type:'Upchit',date:'Jul 22',yr:2026,allday:true} as any)
    })
    expect(globalUndo().ok).toBe(true);expect(globalRedo().ok).toBe(true)
    expect(view.INPREVEAL).toEqual({iid:'reveal-wire-upchit',iso:'2026-07-22',mode:'member'})
  })
  it('an input undone while staying on Edit Schedule leaves no reveal waiting for the next visit to Inputs (step 0, 7 Oct 26)',()=>{
    view.setPage('inputs');view.clearInpReveal()
    writeInputs(()=>INPUTS.unshift({iid:'reveal-wire-stay',person:'vinci',type:'Personal',date:'Jul 15',yr:2026,allday:true} as any))
    const row=INPUTS.find(r=>r.iid==='reveal-wire-stay')!
    writeInputs(()=>{row.remarks='changed'})
    view.setPage('editsched');view.clearInpReveal()
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('editsched')
    expect(view.INPREVEAL).toBeNull()
    expect(globalRedo().ok).toBe(true)
    expect(view.INPREVEAL).toBeNull()
  })
  it('a flying-plan step lands where it shows: a required figure on the Leave War; a day class stays on a page that shows it, else the SANS month (plan 3.2)',()=>{
    const fig={type:'fly.day.set',scope:{module:'settings'},forward:[{collection:'settings',id:'flyday:2026-10-09',before:null,after:{p:5}}]} as any
    view.setPage('editsched');_snapView(fig,'undo');expect(view.CURPAGE).toBe('leavewar')
    const run={type:'fly.run.set',scope:{module:'settings'},forward:[{collection:'settings',id:'flyrun:2026-10-12',before:null,after:{p:18}}]} as any
    view.setPage('inputs');_snapView(run,'redo');expect(view.CURPAGE).toBe('leavewar')
    const cls={type:'fly.day.set',scope:{module:'settings'},forward:[{collection:'settings',id:'flyday:2026-11-05',before:null,after:{cls:'nf'}}]} as any
    view.setPage('leavewar');_snapView(cls,'undo');expect(view.CURPAGE).toBe('leavewar')
    view.setPage('editsched');view.setInpMode('member');view.setInpView('table');_snapView(cls,'redo')
    expect(view.CURPAGE).toBe('inputs');expect(view.INPMODE).toBe('sans');expect(view.INPVIEW).toBe('cal');expect(view.CALMONTH).toEqual({y:2026,m:11})
    const rule={type:'fly.rule.set',scope:{module:'settings'},forward:[{collection:'settings',id:'flyrule:r1',before:null,after:{id:'r1',wd:3,cls:'nf',from:'2027-02-04'}}]} as any
    view.setPage('quals');_snapView(rule,'undo');expect(view.CURPAGE).toBe('inputs');expect(view.CALMONTH).toEqual({y:2027,m:2})
  })
  /* BOTH READERS of the calendar job's bug check (8 Oct 26 - Astra R4, Sol S4). D672: Undo and Redo leave the screen where
     it is when what they change is already in view. A day's class shows on BOTH calendars, yet the landing always
     switched the Inputs page to the SANS tab - and, for a weekday's rule, to the month the rule STARTS in. */
  it('a day class or a weekday rule changed while the Inputs calendar already shows it: the tab and the month stay (D672)',()=>{
    const cls={type:'fly.day.set',scope:{module:'settings'},forward:[{collection:'settings',id:'flyday:2026-11-05',before:null,after:{cls:'nf'}}]} as any
    view.setPage('inputs');view.setInpMode('member');view.setInpView('cal');view.setCalMonth({y:2026,m:11})
    _snapView(cls,'undo')
    expect(view.CURPAGE).toBe('inputs');expect(view.INPMODE,'the Inputs tab he was on').toBe('member');expect(view.CALMONTH).toEqual({y:2026,m:11})
    /* on the Inputs calendar, another month: the month turns to the date, the tab is kept */
    view.setCalMonth({y:2026,m:7});_snapView(cls,'redo')
    expect(view.INPMODE).toBe('member');expect(view.CALMONTH).toEqual({y:2026,m:11})
    /* a rule that began in February, March on screen - its Thursdays are in view: nothing moves */
    const rule={type:'fly.rule.set',scope:{module:'settings'},forward:[{collection:'settings',id:'flyrule:r1',before:null,after:{id:'r1',wd:3,cls:'nf',from:'2027-02-04'}}]} as any
    view.setCalMonth({y:2027,m:3});_snapView(rule,'undo')
    expect(view.INPMODE).toBe('member');expect(view.CALMONTH).toEqual({y:2027,m:3})
    /* the List, not a calendar: he is taken to the SANS month, as before */
    view.setInpView('table');_snapView(cls,'undo')
    expect(view.INPVIEW).toBe('cal');expect(view.INPMODE).toBe('sans');expect(view.CALMONTH).toEqual({y:2026,m:11})
  })
  /* ASTRA'S SCENARIO 2.5 (the day-window check, 9 Oct 26). D672: the screen moves to the change only when it is out of
     view. A note undone or redone while the calendar showed ANOTHER month changed nothing a person could see. */
  it('a note undone or redone turns the calendar to ITS month when another is showing, and leaves a month that shows it alone (D672)',()=>{
    const made={type:'inputs.batch',scope:{module:'inputs'},forward:[{collection:'plan',id:'pp:n1',before:null,after:{id:'n1',date:'2026-10-14',text:'Brief',ids:['a','b']}}]} as any
    view.setPage('inputs');view.setInpMode('member');view.setInpView('cal');view.setCalMonth({y:2026,m:11})
    _snapView(made,'undo');expect(view.CALMONTH,'undone from November: October, where it was').toEqual({y:2026,m:10})
    expect(view.PLANREVEAL,'and the calendar is told the day, so an open day window can go to it (Sol S3)').toEqual({iso:'2026-10-14'})
    view.setCalMonth({y:2026,m:12});_snapView(made,'redo');expect(view.CALMONTH).toEqual({y:2026,m:10})
    /* in view already: nothing moves */
    _snapView(made,'undo');expect(view.CALMONTH).toEqual({y:2026,m:10});expect(view.INPMODE).toBe('member')
    /* a note moved to another month: Undo goes where it came from, Redo where it went */
    const moved={type:'inputs.batch',scope:{module:'inputs'},forward:[{collection:'plan',id:'pp:n1',before:{id:'n1',date:'2026-10-30',text:'Brief'},after:{id:'n1',date:'2026-11-02',text:'Brief'}}]} as any
    view.setCalMonth({y:2026,m:7});_snapView(moved,'undo');expect(view.CALMONTH).toEqual({y:2026,m:10})
    view.setCalMonth({y:2026,m:7});_snapView(moved,'redo');expect(view.CALMONTH).toEqual({y:2026,m:11})
    /* a day title is the same: its day is in its id */
    const title={type:'inputs.batch',scope:{module:'inputs'},forward:[{collection:'plan',id:'dm:2027-01-05',before:null,after:'Exercise'}]} as any
    view.setCalMonth({y:2026,m:7});_snapView(title,'undo');expect(view.CALMONTH).toEqual({y:2027,m:1})
  })
  it('planning Undo and Redo leave SANS for the Member calendar where the note lives',()=>{
    const entry={scope:{module:'inputs'},forward:[{collection:'plan',id:'2026-07-22',before:null,after:{rmk:'Planning note'}}]} as any
    view.setPage('inputs');view.setInpMode('sans');view.setInpView('table')
    _snapView(entry,'undo');expect(view.INPMODE).toBe('member');expect(view.INPVIEW).toBe('cal')
    view.setInpMode('sans');view.setInpView('table')
    _snapView(entry,'redo');expect(view.INPMODE).toBe('member');expect(view.INPVIEW).toBe('cal')
  })
  it('D580 Undo and Redo reveal the input mode of the restored row after a type change',()=>{
    const entry={scope:{module:'inputs'},forward:[{collection:'inputs',id:'test-mode',before:{type:'LL'},after:{type:'SANS Availability'}}]} as any
    view.setPage('inputs');view.setInpMode('sans')
    _snapView(entry,'undo');expect(view.INPMODE).toBe('member')
    _snapView(entry,'redo');expect(view.INPMODE).toBe('sans')
  })
  it('a real scheduler edit is undoable/redoable with only the production wire', () => {
    const before = note0()
    writeText('dn:0.0', 'HELLO WIRE')
    expect(note0()).toBe('HELLO WIRE')
    expect(undoState().canUndo).toBe(true)

    const u = globalUndo()
    expect(u.ok).toBe(true)
    expect(note0()).toBe(before)

    const r = globalRedo()
    expect(r.ok).toBe(true)
    expect(note0()).toBe('HELLO WIRE')
  })

  it('undo of a publish clears the sign-offs via the WIRED postRestore (GU5-005) (AM32)', () => {
    sign(0)
    commitSetDayApproved(0, true)
    expect(dayApproved(0)).toBe(true)

    const u = globalUndo()
    expect(u.ok).toBe(true)
    expect(dayApproved(0)).toBe(false)                 // back to a draft
    expect((SCHED.orig as any)[0]).toBeUndefined()
    expect(daySigned(0)).toBe(false)                   // postRestore was wired, so signs are cleared
  })

  it('undo of a publish leaves the baseline clean — a later unrelated edit does NOT re-sign the day (Fable#1/GU-P2-004)', () => {
    sign(0)
    commitSetDayApproved(0, true)
    globalUndo()                                       // undo the publish → day 0 back to a draft, signs cleared
    expect(daySigned(0)).toBe(false)
    // the sign-clear must be in the baseline, not lagging behind it
    expect(schedBaselineClean()).toBe(true)
    // a LATER unrelated edit on a DIFFERENT day must not absorb the sign-clear
    writeText('dn:1.0', 'AN UNRELATED NOTE')
    globalUndo()                                       // undo that note edit
    expect(txtGet('dn:1.0')).not.toBe('AN UNRELATED NOTE')
    expect(daySigned(0)).toBe(false)                   // day 0 stays UNSIGNED — the bug would re-sign it here
  })

  it('globalUndo/Redo drive ONLY the timeline — the legacy HIST stack is untouched (E3 unreachability)', () => {
    // the buttons now call globalUndo/globalRedo; this proves that path does NOT
    // also drive the legacy scheduler restore (a legacy undo() would move HIST.ix).
    // If reinstallLocks + the effect-context replay failed, the restore's deferred
    // histPush would append a spurious legacy step and this would catch it.
    const before = note0()
    writeText('dn:0.0', 'ONE')
    const ixAfterEdit = HIST.ix
    expect(ixAfterEdit).toBeGreaterThan(0)     // the edit pushed a legacy step (persistence funnel)

    globalUndo()
    expect(note0()).toBe(before)               // reverted BY THE TIMELINE
    expect(HIST.ix).toBe(ixAfterEdit)          // legacy stack NOT driven — no double-restore

    globalRedo()
    expect(note0()).toBe('ONE')
    expect(HIST.ix).toBe(ixAfterEdit)          // still untouched
  })

  it('the edit is eligible — the four modules are cut over, not just recorded', () => {
    writeText('dn:0.0', 'X')
    // eligibility (not merely "recorded") is what setCutoverModules(['sched',...])
    // in the wire buys: undoState reports it as undoable.
    expect(undoState().canUndo).toBe(true)
    expect(undoState().undoLabel).toBeTruthy()
  })
})

/* [HUMAN-RETEST] the amendment re-test, walk W3 (24 Sep 26). Each sign-off is its OWN command, as the
   screen makes it (Shell.tsx's sign select). The sign-offs ride ONE week-wide record, so every older
   step's recorded image still carries the sign-offs a publish later spent. */
describe('Undo and the sign-offs a publish spent (walk W3 — F-w3-1, F-w3-2)', () => {
  const signCmd = (di: number, role: string, who: string) =>
    schedWrite(SCHED_TYPES.sign, () => { setSign(di, role, who); HOOKS.histPush() })
  const signAll = (di: number) => {
    signCmd(di, 'cur', 'ignite'); signCmd(di, 'sked', 'bane'); signCmd(di, 'plan', 'stiff'); signCmd(di, 'appr', 'pump')
  }
  const names = (di: number) => { const g = signOf(di); return [g.cur, g.sked, g.plan, g.appr].filter(Boolean) }

  it('an Undo past an undone publish does not hand its spent sign-offs back — the same day (AM34, AM32)', () => {
    signAll(4)                                          // Friday: four sign-offs, four steps
    commitSetDayApproved(4, true)                       // Friday goes out — the sign-offs are spent
    expect(globalUndo().ok).toBe(true)                  // "Undid: publishing a day"
    expect(dayApproved(4)).toBe(false)
    expect(names(4)).toEqual([])
    expect(globalUndo().ok).toBe(true)                  // "Undid: a sign-off" — the fourth one
    expect(names(4), 'the three signed before the publish were spent by it').toEqual([])
    expect(daySigned(4)).toBe(false)
  })

  it('…nor through another day\'s sign-off, which would have let the day go out unsigned (AM34, AM39c)', () => {
    signAll(4)                                          // Friday: all four
    signCmd(5, 'cur', 'ignite')                         // Saturday: CUR CK
    commitSetDayApproved(4, true)                       // Friday goes out
    expect(globalUndo().ok).toBe(true)                  // the publish comes off — Friday unsigned
    expect(globalUndo().ok).toBe(true)                  // Saturday's CUR CK comes off
    expect(signOf(5).cur).toBe('')
    expect(names(4), 'Friday must not get its four back').toEqual([])
    expect(daySigned(4), '"Publish day" must stay locked until Friday re-signs').toBe(false)
    // and Redo brings Saturday's sign-off back without bringing Friday's spent ones with it
    expect(globalRedo().ok).toBe(true)
    expect(signOf(5).cur).toBe('ignite')
    expect(names(4)).toEqual([])
    // the publish redoes as before: published, its sign-offs cleared (AM39c)
    expect(globalRedo().ok).toBe(true)
    expect(dayApproved(4)).toBe(true)
    expect(names(4)).toEqual([])
    expect(schedBaselineClean()).toBe(true)
  })

  it('undo of a publish clears a PARKED plan\'s sign-offs too, like the Unpublish button (AM32, AM34)', () => {
    signAll(0)
    draftDup(0)                                         // Plan A parked WITH its four sign-offs; Plan B live
    const [a] = dayDrafts(0)
    signAll(0)                                          // Plan B signed
    commitSetDayApproved(0, true)                       // Plan B goes out as the Original
    expect(globalUndo().ok).toBe(true)                  // undo the publish = Unpublish (AM32)
    expect(dayApproved(0)).toBe(false)
    draftSelect(0, a.id)                                // bring the parked Plan A out
    expect(daySigned(0), 'its sign-offs were given before the withdrawn version — re-sign').toBe(false)
  })

  /* The sign-offs are one record PER DAY since [DB-READINESS] group A, phase 1 (plan §2.9): a new change REPLACES an
     undone step on the same day's record. So the walk's W3 case is replayed on one day (Friday's CUR CK undone, then
     a NEW change to Friday's sign-offs). Since his D4590 a new change on another day ends the undone step's Redo too. */
  it('Redo is never stuck behind a step a new change replaced (F-w3-2, AM39b)', () => {
    signCmd(4, 'cur', 'ignite')                         // Friday CUR CK
    expect(globalUndo().ok).toBe(true)                  // …undone
    signCmd(4, 'sked', 'bane')                          // a NEW change to Friday's sign-offs: SKED CK
    expect(globalUndo().ok).toBe(true)                  // …undone
    expect(undoState().canRedo).toBe(true)
    const r = globalRedo()
    expect(r.reason, 'it said "redo that first" — which no control can do').toBeUndefined()
    expect(r.ok).toBe(true)
    expect(signOf(4).sked).toBe('bane')                 // the SKED CK comes back
    expect(signOf(4).cur, 'the step the new change replaced stays gone').toBe('')
    expect(undoState().canRedo).toBe(false)             // nothing left to redo
  })

  it('a change on ANOTHER day ends the undone step’s Redo as well (D4590)', () => {
    signCmd(4, 'cur', 'ignite')                         // Friday CUR CK
    expect(globalUndo().ok).toBe(true)                  // …undone
    signCmd(5, 'cur', 'ignite')                         // Saturday CUR CK — another day's record
    expect(globalUndo().ok).toBe(true)                  // …undone
    expect(globalRedo().ok).toBe(true)                  // the most recently undone first: Saturday's
    expect(signOf(5).cur).toBe('ignite')
    expect(undoState().canRedo, "Friday's ended when Saturday was signed").toBe(false)
    expect(globalRedo().ok).toBe(false)
    expect(signOf(4).cur).toBe('')
  })
})

/* B2 of the change-recording re-test (28 Sep 26, [UNDO-ROSTER-SETTINGS]) — the roster and the settings are cut over:
   the 16 Sep 26 rule "roster and settings edits ARE undoable" (register AM39d), narrowed by D350 (adding / archiving /
   restoring / deleting a person and postings stay out). Each through the app's own writer, red first. */
describe('B2 — a Quals change, a Logic rule and a template are Undo steps now', () => {
  /* the settings store's record IS the saved value (people-settings-commit.ts), so these need a saved copy to change */
  const mem: Record<string, string> = {}
  beforeEach(() => { Object.keys(mem).forEach(k => delete mem[k]); storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } } })
  afterEach(() => { storeBackend.impl = null; rulesResetMem(); waveTplLoad() })
  it('a Quals tick is undone and redone, the roster record with it', () => {
    const pid = 'rocky'
    const was = !!(PEOPLE as any)[pid].quals.nvg
    expect(updatePersonField(pid, { tick: 'nvg' })).toBe(null)
    expect(!!(PEOPLE as any)[pid].quals.nvg).toBe(!was)
    expect(undoState().canUndo).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(!!(PEOPLE as any)[pid].quals.nvg).toBe(was)
    expect(globalRedo().ok).toBe(true)
    expect(!!(PEOPLE as any)[pid].quals.nvg).toBe(!was)
  })
  it('a Logic rule change is undone — the rule itself back', () => {
    const k = Object.keys(RULE_SPEC)[0]
    const was = VCONF[k], spec = RULE_SPEC[k]
    VCONF[k] = was === spec.hi ? spec.lo : spec.hi
    rulesSave()
    expect(globalUndo().ok).toBe(true)
    expect(VCONF[k]).toBe(was)
  })
  it('deleting a HIDDEN wave template is ONE step — Undo brings it back still hidden (§11.8, Fable 7)', () => {
    const t = addWaveTpl('ALPHA', 'fly')!
    setWaveHidden(t.id, true); waveTplSave()
    expect(globalUndo().ok).toBe(true)                    // the add-and-hide as one save (itself one step)
    const t2 = addWaveTpl('BRAVO', 'fly')!
    setWaveHidden(t2.id, true); waveTplSave()
    const n = _timelineEntries().length
    delWaveTpl(t2.id); waveTplSave()
    expect(_timelineEntries().length).toBe(n + 1)
    expect(globalUndo().ok).toBe(true)
    expect(WAVETPL_CFG.some(x => x.id === t2.id)).toBe(true)
    expect(WAVEHIDE.has(t2.id)).toBe(true)
  })
})

/* B7 of the change-recording re-test (28 Sep 26) — an Undo takes you to where the change was (register AM39b, the owner's
   13 Sep 26 "snaps you to that week and shows what the undo did"): walker A2-F4 (an undo pressed on another page left you
   where you were), A1-F2 (the board's Undo across weeks closed the board), and the new doors this build adds (§11.6). */
describe('B7 — Undo goes to the change’s page, and keeps the board open across weeks', () => {
  const mem: Record<string, string> = {}
  beforeEach(() => { Object.keys(mem).forEach(k => delete mem[k]); storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } } })
  afterEach(() => { storeBackend.impl = null; rulesResetMem(); view.setPage('viewsched') })
  it('a Quals change undone from another page lands on Quals, on his row', () => {
    view.setPage('quals')
    expect(updatePersonField('rocky', { tick: 'nvg' })).toBe(null)
    view.setPage('leavewar')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('quals')
    expect(view.QUALSFOCUS).toBe('rocky')
  })
  it('a Logic rule undone from Edit Schedule lands on the Logic page', () => {
    const k = Object.keys(RULE_SPEC)[0], spec = RULE_SPEC[k]
    VCONF[k] = VCONF[k] === spec.hi ? spec.lo : spec.hi; rulesSave()
    view.setPage('editsched')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('logic')
  })
  it('a schedule change undone from the Leave War lands on Edit Schedule', () => {
    view.setPage('editsched')
    writeText('dn:0.0', 'SNAP')
    view.setPage('leavewar')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('editsched')
  })
  it('an input filed on Inputs and undone there stays on Inputs — the change shows on the page you are on', () => {
    view.setPage('inputs')
    writeInputs(() => { INPUTS.push({ person: 'bane', type: 'LL', date: 'Jul 15', yr: 2026, rmk: '', iid: 'iwire1' } as any) })
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('inputs')
    expect(INPUTS.some((r: any) => r.iid === 'iwire1')).toBe(false)
  })
  it('a leave input undone on the Leave War stays on the war — it shows there too; undone elsewhere it opens Inputs', () => {
    writeInputs(() => { INPUTS.push({ person: 'bane', type: 'LL', date: 'Jul 15', yr: 2026, rmk: '', iid: 'iwire3' } as any) })
    view.setPage('leavewar')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('leavewar')
    view.setPage('quals')
    expect(globalRedo().ok).toBe(true)
    expect(view.CURPAGE).toBe('inputs')
  })
  it('an input on the loaded week, undone on Edit Schedule, stays there — the day it lands on is the change (plan §11.6: "unless a week context is present"; walk S16)', () => {
    writeInputs(() => { INPUTS.push({ person: 'bane', type: 'LL', date: 'Jul 19', yr: 2026, rmk: '', iid: 'iwire5' } as any) })
    view.setPage('editsched')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('editsched')
  })
  it('an input on ANOTHER week, undone on Edit Schedule, opens Inputs', () => {
    writeInputs(() => { INPUTS.push({ person: 'bane', type: 'LL', date: 'Aug 19', yr: 2026, rmk: '', iid: 'iwire6' } as any) })
    view.setPage('editsched')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('inputs')
  })
  it('an input the war never shows (an appointment), undone on the Leave War, opens Inputs', () => {
    writeInputs(() => { INPUTS.push({ person: 'bane', type: 'APPT', date: 'Jul 15', yr: 2026, rmk: '', iid: 'iwire4' } as any) })
    view.setPage('leavewar')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('inputs')
  })
  it('the "set as default order?" offer closes when a step is undone (walker A1 O5)', () => {
    writeText('dn:0.0', 'O5')
    view.setSecDefOffer(0)
    expect(globalUndo().ok).toBe(true)
    expect(view.SECDEFOFFER).toBe(null)
  })
  it('a sign-off on Saturday, undone and redone with the board on Friday, brings the board to Saturday (walk S14a — the week keeps every day’s sign-offs in one record)', () => {
    view.setPage('editsched')
    schedWrite(SCHED_TYPES.sign, () => { setSign(5, 'cur', 'ignite'); HOOKS.histPush() })
    view.setBoardDay(4)
    expect(globalUndo().ok).toBe(true)
    expect(view.SBDAY).toBe(5)
    view.setBoardDay(4)
    expect(globalRedo().ok).toBe(true)
    expect(view.SBDAY).toBe(5)
  })
  /* Astra's final read, finding 2: the page is the ACT's, never a consequence's — a weekend publish carries the Leave
     War's OIL credit (an lw.cell projection) folded into the schedule's step, and must still land on Edit Schedule */
  const publishWithCredit = () => ({ scope: { module: 'sched', weekId: CURWEEK }, forward: [
    { op: 'put', collection: 'days', id: `${CURWEEK}#5`, before: {}, after: {} },
    { op: 'put', collection: 'lw.cell', id: 'w2026:bane:2026-07-18', before: [], after: [{ kind: 'oil' }] }] } as any)
  it('a schedule step carrying a Leave War credit, undone from Admin or the Leave War, lands on Edit Schedule (Astra F2)', () => {
    for (const from of ['admin', 'leavewar']) {
      view.setPage(from as any)
      _snapView(publishWithCredit(), 'undo')
      expect(view.CURPAGE).toBe('editsched')
    }
  })
  it('the same step with the board on another day brings the board to the published day (Astra F2)', () => {
    view.setPage('editsched'); view.setBoardDay(2)
    _snapView(publishWithCredit(), 'undo')
    expect(view.SBDAY).toBe(5)
  })
  it('a Leave War step that lands a leave on a week, undone from Edit Schedule, goes to the Leave War (Astra F2)', () => {
    view.setPage('editsched')
    _snapView({ scope: { module: 'lw', warId: 'w2026' }, forward: [
      { op: 'put', collection: 'lw.cell', id: 'w2026:bane:2026-07-15', before: [], after: [{ kind: 'bid' }] },
      { op: 'put', collection: 'days', id: `${CURWEEK}#2`, before: {}, after: {} }] } as any, 'undo')
    expect(view.CURPAGE).toBe('leavewar')
  })
  it('a planning-calendar day title undone from another page opens Inputs on its CALENDAR (Fable F2, plan §11.6)', () => {
    view.setInpView('table'); view.setPage('inputs')
    writeInputs(() => setDayRemark('2026-07-16', 'B7 PLAN'))           // the calendar's own door (InputsCal.tsx)
    view.setPage('editsched')
    expect(globalUndo().ok).toBe(true)
    expect(view.CURPAGE).toBe('inputs')
    expect(view.INPVIEW).toBe('cal')
  })
  it('an input row undone from another page opens Inputs on its table, not the calendar', () => {
    view.setInpView('table'); view.setPage('editsched')
    writeInputs(() => { INPUTS.push({ person: 'bane', type: 'LL', date: 'Aug 20', yr: 2026, rmk: '', iid: 'iwire7' } as any) })
    expect(globalUndo().ok).toBe(true)
    expect(view.INPVIEW).toBe('table')
  })
  it('the board’s Undo that crosses to another week keeps the board open, on the changed day (A1-F2)', () => {
    view.setPage('editsched')
    writeText('dn:0.0', 'WEEK A MONDAY')
    loadWeek('20/07/2026')
    view.setBoardDay(3)
    expect(globalUndo().ok).toBe(true)
    expect(CURWEEK).toBe('13/07/2026')
    expect(view.SBDAY).toBe(0)
  })
})

/* B8 of the change-recording re-test (28 Sep 26) — the words: one vocabulary for the hover, the bubble and the history
   line. Walker A2-F6 / [AMEND-SMALL-SEEN] item 2 (a take-off time read "a note on the schedule"), A2-F2 (one input read
   "a batch of inputs"), and the roster and settings steps now undoable (Fable 3e, S23). */
describe('B8 — Undo says what came back', () => {
  const mem: Record<string, string> = {}
  beforeEach(() => { Object.keys(mem).forEach(k => delete mem[k]); storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } } })
  afterEach(() => { storeBackend.impl = null; rulesResetMem() })
  it('a take-off time, a landing time, a day note — the box it wrote, not "a note on the schedule"', () => {
    writeText('ff:0.0.0.to', '10:45')
    expect(undoState().undoLabel).toBe('a take-off time')
    writeText('ff:0.0.0.ld', '11:55')
    expect(undoState().undoLabel).toBe('a landing time')
    writeText('dn:0.0', 'A DAY NOTE')
    expect(undoState().undoLabel).toBe('a day note')
    const r = globalUndo()
    expect(r.ok).toBe(true)
    expect(r.entry!.label).toBe('a day note')
  })
  it('a day title on the Inputs calendar names the calendar, not "a personal input" (the walk, R2)', () => {
    writeInputs(() => setDayRemark('2026-07-16', 'B8 TITLE'))
    expect(undoState().undoLabel).toBe('a day title on the calendar')
  })
  /* D1582 (owner, 3 Nov 26): one input is named by its person and kind — never "a personal input" — and several by their count */
  it('one input filed through the Inputs page’s batch door is named by whose and what (D1582)', () => {
    writeInputsBatch(() => { INPUTS.push({ person: 'bane', type: 'LL', date: 'Jul 16', yr: 2026, rmk: '', iid: 'iwire2' } as any) })
    expect(undoState().undoLabel).toBe('Ranger’s LL')
  })
  it('an input with its own title is named by the title; one of several people by its kind and their count; several inputs by their count (D1582)', () => {
    writeInputsBatch(() => { INPUTS.push({ person: 'bane', type: 'Event', title: 'ISR brief', date: 'Jul 16', yr: 2026, rmk: '', iid: 'iwire5' } as any) })
    expect(undoState().undoLabel).toBe('Ranger’s ISR brief')
    writeInputsBatch(() => { INPUTS.push({ people: [{ p: 'bane' }, { p: 'stiff' }], type: 'Meeting', date: 'Jul 16', yr: 2026, rmk: '', iid: 'iwire6' } as any) })
    expect(undoState().undoLabel).toBe('Meeting for 2 people')
    writeInputsBatch(() => {
      INPUTS.push({ person: 'bane', type: 'Meeting', date: 'Jul 17', yr: 2026, rmk: '', iid: 'iwire7' } as any)
      INPUTS.push({ person: 'stiff', type: 'Meeting', date: 'Jul 17', yr: 2026, rmk: '', iid: 'iwire8' } as any)
      INPUTS.push({ person: 'bane', type: 'LL', date: 'Jul 20', yr: 2026, rmk: '', iid: 'iwire9' } as any)
    })
    expect(undoState().undoLabel).toBe('3 inputs')
  })
  /* [OIL-NOTIFY-SEEN] (1) (the OIL-ask walk, 13 Oct 26): Undo after a swap on an input's row, or after an OIL answer,
     read "a personal input" — it names what was done */
  it('a swap on one input is "swapping <who> for <who>"; its OIL answer alone is "an OIL answer"', () => {
    writeInputsBatch(() => { INPUTS.push({ person: 'bane', type: 'Meeting', date: 'Jul 16', yr: 2026, rmk: '', iid: 'iwire3' } as any) })
    const r: any = INPUTS.find((x: any) => x.iid === 'iwire3')
    writeInputsBatch(() => { r.person = 'stiff' })
    expect(undoState().undoLabel).toBe('swapping Ranger for Saber')
    writeInputs(() => { r.oil = { '2026-07-16': true } })
    expect(undoState().undoLabel).toBe('an OIL answer')
    /* …and given in the input's own window, which stamps who answered and when (walker C, S3-02b) */
    writeInputs(() => { r.oil = { '2026-07-16': false }; r.modBy = 'saber'; r.modAt = 12345 })
    expect(undoState().undoLabel, 'the window\u2019s answer, with its stamp').toBe('an OIL answer')
    writeInputsBatch(() => { r.rmk = 'room 2' })
    expect(undoState().undoLabel, 'any other change of one input names it (D1582)').toBe('Saber’s Meeting')
  })
  /* the scenario designer's suspicion (19 Oct 26, S3-01): a swap with a placeholder would read its stored id */
  it('a swap with ALL AVAIL names it as the puck does, never by its stored id', () => {
    writeInputsBatch(() => { INPUTS.push({ person: 'allavail', type: 'Meeting', date: 'Jul 16', yr: 2026, rmk: '', iid: 'iwire4' } as any) })
    const r: any = INPUTS.find((x: any) => x.iid === 'iwire4')
    writeInputsBatch(() => { r.person = 'bane' })
    expect(undoState().undoLabel).toBe('swapping ALL AVAIL for Ranger')
  })
  /* walker C, the batch's walk (19 Oct 26, S3-10): Undo after a time typed in a box on the Scheduler Board said "a change
     to the schedule" — the board saved through the general epilogue, which names no box; the week names it
     ([SC-B-CHANGE-SAYS-BRIEF]: a flying line's B "a brief time", an SC line's B "an in-time") */
  it('a box typed on the Scheduler Board is named as the week names it', () => {
    const was = HOOKS.editMode; HOOKS.editMode = () => true
    try {
      const box = (key: string, v: string) => { const el = document.createElement('input'); el.dataset.bfld = key; el.value = v; document.body.append(el); try { boardChange({ target: el } as any) } finally { el.remove() } }
      box('ff:0.0.0.br', '06:10')
      expect(undoState().undoLabel).toBe('a brief time')
      box('ff:0.0.0.to', '09:05')
      expect(undoState().undoLabel).toBe('a take-off time')
      ;(DAYS[0] as any).waves[0].kind = 'sc'
      box('ff:0.0.0.br', '05:10')
      expect(undoState().undoLabel).toBe('an in-time')
    } finally { HOOKS.editMode = was }
  })
  /* [STANDBY-UNDO-WORDS] (20 Oct 26): an SC, AVALON or BB line's TO / LD are its shift's START / END (D1083, D1085) —
     Undo said "a take-off time" / "a landing time"; AVALON's and BB's B stays a brief, SC's an in-time */
  it('a standby line’s start and end are named "a start time" / "an end time"', () => {
    const was = HOOKS.editMode; HOOKS.editMode = () => true
    const w0: any = (DAYS[0] as any).waves[0], had = { kind: w0.kind, standalone: w0.standalone }
    try {
      const box = (key: string, v: string) => { const el = document.createElement('input'); el.dataset.bfld = key; el.value = v; document.body.append(el); try { boardChange({ target: el } as any) } finally { el.remove() } }
      for (const kind of ['avalon', 'bb', 'sc']) {
        w0.kind = kind; w0.standalone = true
        box('ff:0.0.0.to', kind === 'bb' ? '07:05' : '07:15')
        expect(undoState().undoLabel, kind).toBe('a start time')
        box('ff:0.0.0.ld', kind === 'bb' ? '13:05' : '13:15')
        expect(undoState().undoLabel, kind).toBe('an end time')
        box('ff:0.0.0.br', kind === 'bb' ? '06:05' : '06:15')
        expect(undoState().undoLabel, kind).toBe(kind === 'sc' ? 'an in-time' : 'a brief time')
      }
    } finally { w0.kind = had.kind; w0.standalone = had.standalone; HOOKS.editMode = was }
  })
  /* [BOARD-TAB-FOLD] (20 Oct 26): a time typed "1000" on the Scheduler Board and left by Tab is saved 10:00, but the box
     kept reading "1000" until a press elsewhere — the box left now reads the time as saved */
  it('a time box on the board left after typing reads the time as saved, hh:mm', () => {
    const was = HOOKS.editMode; HOOKS.editMode = () => true
    try {
      for (const [key, typed, want] of [['ff:0.0.0.to', '1000', '10:00'], ['ff:0.0.0.ld', '1135', '11:35'], ['ff:0.0.0.br', '845', '08:45'], ['ff:0.0.0.rl', '0715', '07:15']]) {
        const el = document.createElement('input'); el.dataset.bfld = key; el.value = typed; document.body.append(el)
        try { boardChange({ target: el } as any); expect(el.value, key).toBe(want); expect(txtGet(key), key).toBe(want) } finally { el.remove() }
      }
      /* a box that is not a time keeps what was typed */
      const cs = document.createElement('input'); cs.dataset.bfld = 'ff:0.0.0.cs'; cs.value = 'Vl'; document.body.append(cs)
      try { boardChange({ target: cs } as any); expect(cs.value).toBe('Vl') } finally { cs.remove() }
    } finally { HOOKS.editMode = was }
  })
  /* [BOARD-TAB-FOLD]'s week half (20 Oct 26, met by [STANDBY-WEEK-B]'s browser test): on Edit Schedule's week a time typed
     and left by Tab for the next box kept reading as typed ("0610") — the repaint waits while the caret is in another box */
  it('a time box on the week left by Tab for another box reads the time as saved, hh:mm', () => {
    const was = HOOKS.editMode; HOOKS.editMode = () => true
    try {
      const next = document.createElement('span'); next.setAttribute('contenteditable', 'true'); next.dataset.txt = 'ff:0.0.0.to'; document.body.append(next)
      const box = document.createElement('span'); box.setAttribute('contenteditable', 'true'); box.dataset.txt = 'ff:0.0.0.br'; box.textContent = '0610'; document.body.append(box)
      try {
        routeFocusOut({ target: box, relatedTarget: next } as any)
        expect(txtGet('ff:0.0.0.br')).toBe('06:10')
        expect(box.textContent).toBe('06:10')
      } finally { box.remove(); next.remove() }
    } finally { HOOKS.editMode = was }
  })
  /* the blind read's F3 (20 Oct 26): the window losing the focus saves the box too, with the caret still in it — the box
     is NOT rewritten then, or the place being typed is lost ("600" saved 06:00 and rewritten under the caret) */
  it('a time saved while the caret is still in its box (the window lost the focus) is left as typed', () => {
    const was = HOOKS.editMode; HOOKS.editMode = () => true
    try {
      const box = document.createElement('span'); box.setAttribute('contenteditable', 'true'); box.tabIndex = 0; box.dataset.txt = 'ff:0.0.0.br'; box.textContent = '600'; document.body.append(box)
      const bin = document.createElement('input'); bin.dataset.bfld = 'ff:0.0.0.ld'; bin.value = '1140'; document.body.append(bin)
      try {
        box.focus(); routeFocusOut({ target: box, relatedTarget: null } as any)
        expect(txtGet('ff:0.0.0.br')).toBe('06:00')
        expect(box.textContent, 'the week box keeps what is being typed').toBe('600')
        bin.focus(); boardChange({ target: bin } as any)
        expect(txtGet('ff:0.0.0.ld')).toBe('11:40')
        expect(bin.value, 'the board box keeps what is being typed').toBe('1140')
      } finally { box.remove(); bin.remove() }
    } finally { HOOKS.editMode = was }
  })
  /* the blind read's F2 (20 Oct 26): an input's own start / end — the Scheduler Board's Personal Inputs boxes and the
     week's input cells — kept the typed digits after Tab too, though the time was saved */
  it('an input’s start and end left after typing read the time as saved, on the board and the week', () => {
    const was = HOOKS.editMode; HOOKS.editMode = () => true
    try {
      writeInputsBatch(() => { INPUTS.push({ person: 'bane', type: 'Meeting', date: 'Jul 13', yr: 2026, rmk: '', iid: 'ifold1', s: 540, e: 600, allday: false } as any) })
      const el = document.createElement('input'); el.dataset.ifld = 'ifold1.str'; el.value = '1015'; document.body.append(el)
      try { boardChange({ target: el } as any) } finally { el.remove() }
      const r: any = INPUTS.find((x: any) => x.iid === 'ifold1')
      expect(r.s, 'saved').toBe(615)
      expect(el.value, 'the board box').toBe('10:15')
      const cell = document.createElement('span'); cell.setAttribute('contenteditable', 'true'); cell.dataset.inp = 'ifold1.end'; cell.textContent = '1130'; document.body.append(cell)
      try { routeFocusOut({ target: cell, relatedTarget: null } as any) } finally { cell.remove() }
      expect(r.e, 'saved').toBe(690)
      expect(cell.textContent, 'the week cell').toBe('11:30')
    } finally { HOOKS.editMode = was }
  })
  /* the shaky-tests batch's blind read, F1 (20 Oct 26): ONE man's row of an input that holds two (iid~person, on the
     Unavailable list) saves his time into a record of his own, cut out of the shared one — so the box read the SHARED
     record's old time back (10:00), not the 11:30 saved for him. The box left reads what was saved: the typed time, folded */
  it('one man’s row of a shared input: his start / end left after typing read HIS saved time, on the board and the week', () => {
    const was = HOOKS.editMode; HOOKS.editMode = () => true
    try {
      writeInputsBatch(() => { INPUTS.push({ people: [{ p: 'bane' }, { p: 'joker' }], type: 'Meeting', date: 'Jul 13', yr: 2026, remarks: '', iid: 'ifold2', s: 540, e: 600, allday: false, acc: 'u' } as any) })
      const mine = () => INPUTS.find((x: any) => x.iid !== 'ifold2' && (x.people || [{ p: x.person }]).some((e: any) => e.p === 'bane') && x.date === 'Jul 13' && x.type === 'Meeting') as any
      const el = document.createElement('input'); el.dataset.ifld = 'ifold2~bane.end'; el.value = '1130'; document.body.append(el)
      try { boardChange({ target: el } as any) } finally { el.remove() }
      expect(mine()?.e, 'saved for him alone').toBe(690)
      expect((INPUTS.find((x: any) => x.iid === 'ifold2') as any).e, 'the shared record kept its time').toBe(600)
      expect(el.value, 'the board box reads his saved time').toBe('11:30')
      writeInputsBatch(() => { INPUTS.push({ people: [{ p: 'bane' }, { p: 'joker' }], type: 'Meeting', date: 'Jul 14', yr: 2026, remarks: '', iid: 'ifold3', s: 540, e: 600, allday: false, acc: 'u' } as any) })
      const cell = document.createElement('span'); cell.setAttribute('contenteditable', 'true'); cell.dataset.inp = 'ifold3~joker.str'; cell.textContent = '0815'; document.body.append(cell)
      try { routeFocusOut({ target: cell, relatedTarget: null } as any) } finally { cell.remove() }
      expect(cell.textContent, 'the week cell reads his saved time').toBe('08:15')
    } finally { HOOKS.editMode = was }
  })
  it('a Quals tick names the man and what changed; a rule names the Logic page', () => {
    expect(updatePersonField('rocky', { tick: 'nvg' })).toBe(null)
    expect(undoState().undoLabel).toBe('Hex’s quals')
    const k = Object.keys(RULE_SPEC)[0], spec = RULE_SPEC[k]
    VCONF[k] = VCONF[k] === spec.hi ? spec.lo : spec.hi; rulesSave()
    expect(undoState().undoLabel).toBe('a rule on the Logic page')
  })
})

/* D672 — an Undo or a Redo of a Leave War step brings the MAN'S ROW into view too, not only the day's column (chat 358's
   re-walk of [LW-RETURN-KEEPS-SEARCH]: an Undo pressed on Inputs for a man far down showed the right day, but his row was
   below the window). Whose row: the man whose change the step took back, read in the order the day is read. */
describe('whose row an Undo of a Leave War step brings into view (D672)', () => {
  it('a war record names the man in its cell id; an OIL award its own person; a holiday or an event no one', () => {
    const cell = { type: 'lw.bid', forward: [{ collection: 'lw.cell', id: 'w26:slipway:2026-02-09', before: null, after: [{ id: 'r1' }] }] } as any
    expect(_lwPersonOf(cell)).toBe('slipway')
    const award = { type: 'lw.award', forward: [{ collection: 'lw.ledger', id: 'l1', before: null, after: { personId: 'ranger', date: '2026-03-07' } }] } as any
    expect(_lwPersonOf(award)).toBe('ranger')
    const gone = { type: 'lw.award', forward: [{ collection: 'lw.ledger', id: 'l1', before: { personId: 'hex', date: '2026-03-07' }, after: null }] } as any
    expect(_lwPersonOf(gone), 'a deleted award still names its man').toBe('hex')
    const hol = { type: 'lw.holiday.add', detail: JSON.stringify({ from: '2026-05-01' }), forward: [{ collection: 'lw.cell', id: 'w26:ev:2026-05-01', before: null, after: [] }] } as any
    expect(_lwPersonOf(hol)).toBeNull()
    const ev = { type: 'lw.event.move', forward: [] } as any
    expect(_lwPersonOf(ev)).toBeNull()
  })
  it('leave approved on the war is an input: the first man named in it, a placeholder never; a step with no man moves nothing', () => {
    const one = { type: 'lw.placeApproved', forward: [{ collection: 'inputs', id: 'i1', before: null, after: { iid: 'i1', type: 'LL', date: 'Feb 9', yr: 2026, people: [{ p: 'slipway' }] } }] } as any
    expect(_lwPersonOf(one)).toBe('slipway')
    const del = { type: 'lw.deleteApproved', forward: [{ collection: 'inputs', id: 'i1', before: { iid: 'i1', type: 'LL', date: 'Feb 9', yr: 2026, people: [{ p: 'slipway' }] }, after: null }] } as any
    expect(_lwPersonOf(del), 'a deleted leave still names its man').toBe('slipway')
    const group = { type: 'lw.placeApproved', forward: [{ collection: 'inputs', id: 'i2', before: null, after: { iid: 'i2', type: 'LL', date: 'Feb 9', yr: 2026, people: [{ p: 'hex' }, { p: 'ranger' }] } }] } as any
    expect(_lwPersonOf(group), 'several: the first of them').toBe('hex')
    const old = { type: 'lw.placeApproved', forward: [{ collection: 'inputs', id: 'i3', before: null, after: { iid: 'i3', type: 'LL', date: 'Feb 9', yr: 2026, person: 'bolt' } }] } as any
    expect(_lwPersonOf(old), 'a record in the old one-person shape').toBe('bolt')
    const notWar = { type: 'input.edit', forward: [{ collection: 'inputs', id: 'i1', before: null, after: { iid: 'i1', type: 'LL', date: 'Feb 9', yr: 2026, people: [{ p: 'slipway' }] } }] } as any
    expect(_lwPersonOf(notWar), 'a step of the Inputs page is not the war’s').toBeNull()
    expect(_lwPersonOf({ type: 'lw.balance', forward: [{ collection: 'lw.profile', id: 'p', before: null, after: {} }] } as any)).toBeNull()
  })
  /* BOTH BLIND READS OF THIS BUILD (chat 375 — Astra F2, the fresh Opus F4): the day and the man were read by two separate
     searches — the day the earliest changed over ALL the step's inputs, the man the first input's — so one step over two
     men's approved leave (a block deleted, a drag moved) asked for one man's row on the OTHER man's day, a cell that never
     changed. Read in one pass: the earliest day changed, and the man whose input changed it. */
  it("one step over two men's approved leave: the earliest day changed, and the man whose day it is", () => {
    const leave = (iid: string, p: string, date: string) => ({ iid, type: 'LL', date, yr: 2026, people: [{ p }] })
    const del = { type: 'lw.clear', forward: [
      { collection: 'inputs', id: 'a', before: leave('a', 'hex', 'Feb 26'), after: null },
      { collection: 'inputs', id: 'b', before: leave('b', 'slipway', 'Feb 9'), after: null },
    ] } as any
    expect(_lwLandingOf(del, false)).toEqual({ date: '2026-02-09', person: 'slipway' })
    const back = { ...del, forward: [...del.forward].reverse() }
    expect(_lwLandingOf(back, false), 'the order the step wrote them in does not matter').toEqual({ date: '2026-02-09', person: 'slipway' })
    /* …and a bid's days the same (chat 648, 29 Dec 26): Ranger's 12–13 Feb approved, undone and approved again was written last
       day first, and its Undo landed the grid on the 13th, the 12th behind the names */
    const bidDay = (date: string, before: unknown, after: unknown) => ({ collection: 'lw.cell', id: `w26:bane:${date}`, before, after })
    const bid = [{ id: 'r1', kind: 'request' }]
    const approve = { type: 'lw.decide', forward: [bidDay('2026-02-13', bid, []), bidDay('2026-02-12', bid, [])] } as any
    for (const dir of ['undo', 'redo'] as const) expect(_lwLandingOf(approve, false, dir), dir).toEqual({ date: '2026-02-12', person: 'bane' })
    /* a bid moved from the 20th to the 9th: Undo lands where it comes back to, Redo where it goes */
    const move = { type: 'lw.move', forward: [bidDay('2026-02-09', [], bid), bidDay('2026-02-20', bid, [])] } as any
    expect(_lwLandingOf(move, false, 'undo')).toEqual({ date: '2026-02-20', person: 'bane' })
    expect(_lwLandingOf(move, false, 'redo')).toEqual({ date: '2026-02-09', person: 'bane' })
    /* …with a morning bid of his own left on the 9th all through: the moved one is followed, never the one that stayed */
    const am = { id: 'r0', kind: 'request', code: 'LL (AM)' }, pm = { id: 'r1', kind: 'request', code: 'LL (PM)' }
    const beside = { type: 'lw.move', forward: [bidDay('2026-02-09', [am], [am, pm]), bidDay('2026-02-20', [pm], [])] } as any
    expect(_lwLandingOf(beside, false, 'undo')).toEqual({ date: '2026-02-20', person: 'bane' })
    expect(_lwLandingOf(beside, false, 'redo')).toEqual({ date: '2026-02-09', person: 'bane' })
    const later = { type: 'lw.move', forward: [bidDay('2026-02-09', [am, pm], [am]), bidDay('2026-02-20', [], [pm])] } as any
    expect(_lwLandingOf(later, false, 'undo')).toEqual({ date: '2026-02-09', person: 'bane' })
    expect(_lwLandingOf(later, false, 'redo')).toEqual({ date: '2026-02-20', person: 'bane' })
    /* SEVERAL KINDS IN ONE STEP (the host's point, 29 Dec 26): OIL, a waiting bid and approved leave deleted by one drag, the
       earliest day of them all, whichever was written first */
    const oil = (d: string) => ({ collection: 'lw.ledger', id: 'a' + d, before: { personId: 'bane', date: d }, after: null })
    const gone = (d: string) => bidDay(d, bid, [])
    const lv = (d: string) => ({ collection: 'inputs', id: 'i' + d, before: leave('i' + d, 'bane', d), after: null })
    for (const [name, step, day] of [
      ['OIL before a bid', [gone('2026-02-17'), oil('2026-02-10')], '2026-02-10'], ['a bid before OIL', [oil('2026-02-17'), gone('2026-02-10')], '2026-02-10'],
      ['approved leave before a bid', [gone('2026-02-17'), lv('Feb 10')], '2026-02-10'], ['a bid before approved leave', [lv('Feb 17'), gone('2026-02-10')], '2026-02-10'],
      ['approved leave before OIL', [oil('2026-02-17'), lv('Feb 10')], '2026-02-10'], ['two awards', [oil('2026-02-17'), oil('2026-02-10')], '2026-02-10'],
    ] as const) for (const forward of [step, [...step].reverse()]) for (const dir of ['undo', 'redo'] as const) {
      expect(_lwLandingOf({ type: 'lw.clear', forward } as any, false, dir), `${name}, ${dir}`).toEqual({ date: day, person: 'bane' })
    }
    /* A LEAVE CUT IN TWO (the read of 29 Dec 26): the middle of 2–20 Feb deleted keeps its first piece and gives 14–20 a record of its
       own. Those days stand on both sides of the step: its Redo landed on the 14th, a day that never changed */
    const run = (iid: string, from: number, to: number, more = {}) => ({ iid, type: 'LL', date: `Feb ${from}`, endDate: `Feb ${to}`, yr: 2026, people: [{ p: 'bane' }], ...more })
    const input = (id: string, before: unknown, after: unknown) => ({ collection: 'inputs', id, before, after })
    const land = (type: string, forward: unknown[], dir?: 'undo' | 'redo') => _lwLandingOf({ type, forward } as any, false, dir)?.date
    const cut = [input('a', run('a', 2, 20), run('a', 2, 10)), input('b', null, run('b', 14, 20))]
    for (const dir of ['redo', 'undo', undefined] as const) expect(land('lw.clear', cut, dir), `cut, ${dir}`).toBe('2026-02-11')
    const away = [...cut, input('c', null, run('c', 25, 27))]
    expect([land('lw.move', away, 'redo'), land('lw.move', away, 'undo')], 'moved: Redo where it goes, Undo where it comes back').toEqual(['2026-02-25', '2026-02-11'])
    /* …while the same days given another kind, other hours or another man have changed */
    for (const [name, now] of [['kind', { type: 'OL' }], ['hours', { half: 'am' }], ['man', { people: [{ p: 'hex' }] }]] as const)
      for (const dir of ['redo', 'undo'] as const) expect(land('lw.placeApproved', [input('a', run('a', 9, 10), null), input('b', null, run('b', 9, 10, now))], dir), `${name}, ${dir}`).toBe('2026-02-09')
    /* THE SAME RECORD, CHANGED WHERE IT STANDS (the read of 29 Dec 26): the Inputs page gives leave another kind, or half the day, and keeps its days.
       Its date stood on both sides of the one record, so no day was found, and Undo left the change out of sight */
    for (const [name, now] of [['kind', { type: 'OL' }], ['half', { half: 'am' }]] as const)
      for (const dir of ['redo', 'undo', undefined] as const) expect(land('lw.clear', [input('a', run('a', 9, 10), run('a', 9, 10, now))], dir), `in place, ${name}, ${dir}`).toBe('2026-02-09')
    expect(land('lw.reqmeta', [input('a', run('a', 9, 10), run('a', 9, 10, { remarks: 'Trip' }))], 'undo'), 'its words alone: nothing on the war changed').toBeUndefined()
    /* ONE MAN OF SEVERAL (the same read): sick leave gives him a record of his own, cut round the sick day. The others' days, and his that stand, are no part of it */
    const all = { people: [{ p: 'rocky' }, { p: 'ammo' }, { p: 'bane' }] }, his = { people: [{ p: 'rocky' }] }
    const sick = [input('a', run('a', 10, 14, all), run('a', 10, 14, { people: [{ p: 'ammo' }, { p: 'bane' }] })),
      input('b', null, run('b', 10, 11, his)), input('c', null, run('c', 13, 14, his)), input('d', null, run('d', 12, 12, { ...his, type: 'ATT C' }))]
    for (const forward of [sick, [...sick].reverse()]) for (const dir of ['undo', 'redo', undefined] as const)
      expect(_lwLandingOf({ type: 'lw.file', forward } as any, false, dir), `one of three, ${dir}`).toEqual({ date: '2026-02-12', person: 'rocky' })
    /* a war record's cell id still names its own man and day */
    const cell = { type: 'lw.edit', forward: [{ collection: 'lw.cell', id: 'w26:slipway:2026-02-09', before: null, after: [{ id: 'r1' }] }] } as any
    expect(_lwLandingOf(cell, false)).toEqual({ date: '2026-02-09', person: 'slipway' })
  })
})
