// @vitest-environment jsdom
// [DRAFT-COUNT-HANDOVER] Round 2, through the same edits that write the history.
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { weekDates, ELOG, rowTouches, elogLoad } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { writeText, writeSlot, afterSchedMutate } from '../state/store'
import { globalUndo } from '../undo/timeline'
import { setPage, setBoardDay, VWORK, DPREV } from '../state/view'
import { chgDayNew, linesFor } from './changesmodel'
import { SCHED, signShown } from '../engine/publish'
import { isNewToMe } from '../state/changes'
import { INPUTS } from '../engine/inputs'
import { commitNewInput, commitInput, draftOf } from './inputedit'
import { ensureRowIds } from '../engine/rowids'
import { setMissionTracking } from '../engine/insights-config'
import { roleTarget, setMissionRole } from '../state/mission-roles'
import { boardMbtn, boardChange } from './board'
import { applyDrop, setDrag } from './drag'
import { writeSign } from './oilsign'
import { draftDup, dayDrafts, curDraftId } from '../engine/drafts'
import { renderToStaticMarkup } from 'react-dom/server'
import { DayPop } from './Modals'
import { setDayPop } from './pops'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }

describe('B1 D3462, D3466 — a wave name put back unseen through either editor counts nothing', () => {
  const FRI = (DAYS as any[]).findIndex(d => (d.waves || []).some((w: any) => /^WAVE [0-9]+$/.test(w.label) && !w.night && !w.standalone))
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
  const gi = () => ((DAYS[FRI] as any).waves as any[]).findIndex(w => /^WAVE [0-9]+$/.test(w.label) && !w.night && !w.standalone)
  it('typed back by hand: nothing new', async () => {
    const g = gi(); expect(g, 'Friday has an ordinary "WAVE n" wave').toBeGreaterThanOrEqual(0)
    const was = (DAYS[FRI] as any).waves[g].label
    as('hunter')
    expect(writeText(`wl:${FRI}.${g}`, 'MORNING GO')).toBe(true); await settle()
    expect(writeText(`wl:${FRI}.${g}`, was)).toBe(true); await settle()
    expect((DAYS[FRI] as any).waves[g].label).toBe(was)
    as('saber')
    expect(linesFor([weekDates(CURWEEK)[FRI]!]).length, 'both lines are in the window').toBe(2)
    expect(chgDayNew(FRI), 'a change and its put-back Saber never saw').toBe(0)
  })
  it('taken back by Undo: nothing new', async () => {
    const g = gi()
    as('hunter')
    expect(writeText(`wl:${FRI}.${g}`, 'MORNING GO')).toBe(true); await settle()
    expect(globalUndo().ok).toBe(true); await settle()
    as('saber')
    expect(chgDayNew(FRI), 'a change and its Undo Saber never saw').toBe(0)
  })

  // The second proof picks its own day for each case.
  {
    let FRI = 4
    const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
    it('counts nothing', async () => {
      FRI = DAYS.findIndex((d: any) => (d.waves || []).length > 0 && /^WAVE \d+$/i.test(String(d.waves[0].label)))
      expect(FRI, 'a day whose first wave is labelled "WAVE n"').toBeGreaterThanOrEqual(0)
      as('saber')
      const w = (DAYS[FRI] as any).waves[0]
      const label0 = String(w.label)
      as('hunter')
      expect(writeText(`wl:${FRI}.0`, 'LATE GO')).toBe(true)
      await settle()
      expect(writeText(`wl:${FRI}.0`, label0)).toBe(true)
      await settle()
      as('saber')
      expect(linesFor([weekDates(CURWEEK)[FRI]!]).length, 'two lines in the window').toBe(2)
      expect(ELOG.rows.some(r => rowTouches(r, weekDates(CURWEEK)[FRI]!) && isNewToMe(r))).toBe(true)
      // the label is back as it was: nothing is new
      expect(String(w.label)).toBe(label0)
      expect(chgDayNew(FRI), `label "${label0}" put back`).toBe(0)
    })
    it('new data only: Saber types "WAVE 3"; Hunter types "LATE GO" and back to "WAVE 3", never seen — nothing new', async () => {
      FRI = DAYS.findIndex((d: any) => (d.waves || []).length > 0)
      as('saber')
      expect(writeText(`wl:${FRI}.0`, 'WAVE 3')).toBe(true)
      await settle()
      expect(chgDayNew(FRI), 'his own change').toBe(0)
      as('hunter')
      expect(writeText(`wl:${FRI}.0`, 'LATE GO')).toBe(true)
      await settle()
      expect(writeText(`wl:${FRI}.0`, 'WAVE 3')).toBe(true)
      await settle()
      as('saber')
      expect(String((DAYS[FRI] as any).waves[0].label), 'the label is as Saber left it').toBe('WAVE 3')
      expect(chgDayNew(FRI), 'the day is as Saber left it').toBe(0)
    })
  }

  const pick = async (g: number, title: string) => {
    const select = document.createElement('select')
    select.dataset.wsel = FRI + '.' + g
    select.add(new Option(title, title))
    select.addEventListener('change', boardChange)
    select.dispatchEvent(new Event('change'))
    await settle()
  }
  it('Night wave and back to 1st wave on the Board, both unseen', async () => {
    const g = gi()
    as('hunter')
    const wave = DAYS[FRI].waves[g]
    expect(wave.label).toBe('WAVE 1')
    await pick(g, 'Night wave')
    expect(wave.night).toBe(true)
    as('saber')
    expect(chgDayNew(FRI)).toBe(1)
    as('hunter')
    await pick(g, '1st wave')
    expect(wave.night).toBe(false)
    expect(wave.label).toBe('WAVE 1')
    as('saber')
    expect(chgDayNew(FRI)).toBe(0)
  })
  it.each(['week', 'Board'])('starts on the %s and puts the name back in the other editor', async first => {
    const g = gi()
    as('hunter')
    const type = async (name: string) => {
      expect(writeText('wl:' + FRI + '.' + g, name)).toBe(true)
      await settle()
    }
    if (first === 'week') {
      await type('LATE GO')
      await pick(g, '1st wave')
    } else {
      await pick(g, '2nd wave')
      await type('WAVE 1')
    }
    expect(DAYS[FRI].waves[g].label).toBe('WAVE 1')
    as('saber')
    elogLoad()
    expect(linesFor([weekDates(CURWEEK)[FRI]!])).toHaveLength(2)
    expect(chgDayNew(FRI)).toBe(0)
  })
  it('typing the old label alone leaves the change to night in place', async () => {
    const g = gi()
    as('hunter')
    await pick(g, 'Night wave')
    expect(writeText('wl:' + FRI + '.' + g, 'WAVE 1')).toBe(true)
    await settle()
    as('saber')
    expect(DAYS[FRI].waves[g].night).toBe(true)
    expect(chgDayNew(FRI)).toBe(1)
  })
})

describe('B2 D3954 — an input moved back by someone else is new on both days', () => {
  const TUE = 1, THU = 3
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
  const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
  it('Thursday reads "1 new" once Hunter moves the input back onto it', async () => {
    const wk = weekDates(CURWEEK), tue = wk[TUE]!, thu = wk[THU]!
    as('saber')
    const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...draft, start: thu })).toBe(true); await settle()
    const n = ELOG.rows.length
    // ONE save: the day and the remark
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: tue, remarks: 'Moved for the visit' }, [PID.ranger])).toBe(true); await settle()
    const lines = ELOG.rows.slice(n)
    expect(lines.map(r => r.pl), 'the save wrote its dates line, then its remarks line').toEqual([`inp:${meeting().iid}:dates`, `inp:${meeting().iid}:remarks`])
    expect(chgDayNew(TUE) + chgDayNew(THU), 'his own changes: nothing new to Saber').toBe(0)
    as('hunter')
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: thu }, [PID.ranger])).toBe(true); await settle()
    as('saber')
    expect(chgDayNew(TUE), 'Tuesday: the input Saber put there is gone again').toBe(1)
    expect(chgDayNew(THU), 'Thursday: the input Saber took off it is back, by someone else').toBe(1)
  })
  it('the control — the same, with the day alone moved in Saber\'s save: both days read "1 new"', async () => {
    const wk = weekDates(CURWEEK), tue = wk[TUE]!, thu = wk[THU]!
    as('saber')
    const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...draft, start: thu })).toBe(true); await settle()
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: tue }, [PID.ranger])).toBe(true); await settle()
    as('hunter')
    expect(commitInput(meeting(), { ...draftOf(meeting()), start: thu }, [PID.ranger])).toBe(true); await settle()
    as('saber')
    expect([chgDayNew(TUE), chgDayNew(THU)]).toEqual([1, 1])
  })
})

describe('B3 D3461, D3466 — removing a wave takes its lines and their Blue/Red answers with it', () => {
  const FRI = 4
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
  const press = (data: Record<string, string>) => { const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b); boardMbtn({ target: b } as any); b.remove() }
  it('Hunter answers Red on a line Saber knows, then removes its wave: "1 new", not 2', async () => {
    as('saber')
    setMissionTracking(true)
    ;(DAYS[FRI] as any).waves.push({ label: '1', night: false, intimes: [], formations: [] })
    ensureRowIds(DAYS)
    const gi = (DAYS[FRI] as any).waves.length - 1
    press({ gline: `${FRI}.${gi}` })
    const fs = (DAYS[FRI] as any).waves[gi].formations, i = fs.length - 1
    writeText(`ff:${FRI}.${gi}.${i}.msn`, 'ACM')
    writeText(`fr:${FRI}.${gi}.${i}.0`, 'DS for EAGLE')
    await settle()
    expect(chgDayNew(FRI), 'all his own work').toBe(0)
    as('hunter')
    expect(setMissionRole(roleTarget(FRI, fs[i].rid)!, 'red')).toMatchObject({ ok: true }); await settle()
    as('saber')
    expect(chgDayNew(FRI), 'the answer, unseen').toBe(1)
    as('hunter')
    press({ gdel: `${FRI}.${gi}` }); await settle()
    expect((DAYS[FRI] as any).waves.length, 'the wave is gone').toBe(gi)
    as('saber')
    expect(chgDayNew(FRI), 'the wave is gone, and its line\'s answer with it').toBe(1)
  })
})

describe('B4 D3462 — signing and clearing a box emptied by an edit adds nothing', () => {
  const FRI = 4
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
  const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
  const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
  const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0)).toBe(true) }
  it('counts nothing more than the day\'s change', async () => {
    as('saber')
    writeSign(FRI, 'cur', PID.saber); await settle()
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the change emptied Saber\'s box').toBe('')
    as('saber')
    const before = chgDayNew(FRI)
    expect(before, 'the man put on, unseen — the emptied box does not count by itself').toBe(1)
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    writeSign(FRI, 'cur', ''); await settle()
    expect((signShown(FRI) as any).cur || '', 'the box is empty again, as before the two presses').toBe('')
    as('saber')
    expect(chgDayNew(FRI), 'a sign-off and its clearing Saber never saw').toBe(before)
  })
})

describe('B5 D109, D3501 — off and back into the same crowd are two entries', () => {
  const FRI = 4
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
  const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
  const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
  const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0), `${pid} lands on row ${row}`).toBe(true) }
  it('the window lists two entries, never "moved from X to X"', async () => {
    as('saber')
    const x = freeRows()[0]!
    fromCrewList(PID.ranger, x); fromCrewList(PID.saber, x); await settle()
    as('hunter')
    writeSlot(`a:${FRI}.${x}.0`, ''); fromCrewList(PID.ranger, x); await settle()     // Ranger off, and back on the same row
    const lines = linesFor([weekDates(CURWEEK)[FRI]!]).filter(l => l.pid === PID.hunter)
    for (const l of lines) { const m = /^moved from (.*) to (.*)$/.exec(l.text); if (m) expect(m[1], `"${l.text}" names one row twice`).not.toBe(m[2]) }
    expect(lines.length, 'taken off, put on: two entries').toBe(2)
  })
})

describe('B6 D187, D3960 — Day details over a saved plan omits live warnings', () => {
  const FRI = 4
  const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
  const panel = () => { setDayPop(FRI); try { return el(renderToStaticMarkup(<DayPop />)) } finally { setDayPop(null) } }
  it('lists only what the plan on screen shows — never a live-only clash', async () => {
    signInAs('saber'); setPage('editsched'); setBoardDay(FRI)
    expect(draftDup(FRI)).toBeTruthy()
    afterSchedMutate(); await settle()
    const saved = dayDrafts(FRI).find((p: any) => p.id !== curDraftId(FRI))
    expect(saved).toBeTruthy()
    /* the live day (not the plan) gets a programme item at the time of SQN PT, Bane on both: a clash on the live day only */
    const d: any = DAYS[FRI]
    const pt = d.allhands.findIndex((r: any) => r.prog === 'SQN PT')
    expect(pt).toBeGreaterThanOrEqual(0)
    d.allhands[pt].who = 'bane'
    d.allhands.push({ prog: 'LIVE ONLY CLASH', str: '1500', end: '1600', who: 'bane' })
    ensureRowIds(DAYS)
    afterSchedMutate(); await settle()
    const live = panel()
    const liveIssues = live.querySelectorAll('.witem').length
    expect(liveIssues, 'the live day has the clash').toBeGreaterThan(0)
    /* now a look at the saved plan, as the version selector sets it */
    DPREV.set(FRI, 'd:' + saved.id)
    const look = panel()
    const text = look.textContent || ''
    /* the panel is the plan's day: its tasking counts the plan's programme, without the live-only item */
    const wide = (root: HTMLElement) => [...root.querySelectorAll('.dip-r')].find(r => /Squadron-wide/.test(r.textContent || ''))?.textContent
    expect(wide(look), 'the tasking is the plan\'s, one programme item fewer than the live day').not.toBe(wide(live))
    /* …so its issues must not be the live day's clash */
    expect(look.querySelectorAll('.witem').length, `issues listed over the plan: ${text.slice(text.indexOf('Issues'), text.indexOf('Issues') + 200)}`).toBe(0)
    expect(text).not.toContain('Issues on this day')
    expect(text).not.toContain('Nothing flagged')
  })
})
