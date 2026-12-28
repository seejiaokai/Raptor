// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES ROUND PLANS, AT RANDOM ([ASTRA-LOOK-BACK-FAULTS], names plan §2, 9; D99, D4597, D4721). Three hands
   (two admins of this squadron and another squadron's admin who may plan it) change start times, switch plans, copy them with
   "+ Alt Plan", delete parked ones (down to one, so ids are used again), rename, undo and redo, leave the week and come back, and put an
   amendment out. After every press the list is held against A CHECK OF ITS OWN, which shares nothing with the app's reading: a
   table of who last set each time on each plan, copied when a plan is copied, with whoever last put the plan in for what stood on
   it as the day went out. Nobody is ever unnamed, and nobody is named for a look or a copy. */
import { beforeEach, describe, expect, it } from 'vitest'
import { ACCT, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { as, cleanDay, di, out, signAll } from '../test-support/waiting-kit'
import { curDraftId, dayDrafts, draftDelete, draftDup, draftRename } from '../engine/drafts'
import { elogLoad } from '../engine/editlog'
import { dayPendingItems } from '../engine/publish'
import { UNIT } from '../engine/unitview'
import { saveAccess } from '../state/accounts'
import { pickSquadron } from '../state/pick'
import { commitPublishALDay, commitSchedVoid, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { loadWeek, writeText } from '../state/store'
import { setBoardDay, setPage } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { planMenu, switchDraft } from './board'
import { pendListHTML } from './pendlist'

useMsqWorld()
beforeEach(cleanDay)

const ROW = ['SODB', 'MET + NOTAM BRIEF', 'FLIGHT SAFETY STAND-DOWN', 'WPNS & TACTICS SYNC', 'STANDARDISATION MEETING']
const OUT = ['07:45', '08:15', '08:30', '11:30', '13:30']                                    // the seed's own start times
const pick = (row: number, k: number) => k === 0 ? OUT[row]! : `05:${row}${k}`              // three times a row can hold
const NAME: Record<string, string> = { saber: 'Saber', hunter: 'Hunter', kestrel: 'Kestrel' }
const HANDS = Object.keys(NAME)
const dice = (seed: number) => { let n = seed * 7919 + 13; return (k: number) => { n = (n * 48271) % 2147483647; return n % k } }

/* ---- the app's side: its own doors ---- */
let minute = 0
const hand = (who: string) => { minute++; as(who, 9 + Math.floor(minute / 60), minute % 60); if (UNIT !== 'u142') { pickSquadron('u142'); setPage('editsched'); setBoardDay(di) } }
const type = (row: number, v: string) => { writeText(`ap:0.${row}.str`, v); settleWorld() }
const dupMenu = () => { const a = document.createElement('button'); document.body.append(a); planMenu(a, di); document.querySelector<HTMLElement>('.wavemenu [data-plandup]')!.click(); a.remove(); settleWorld() }
const sw = (id: string) => { let ok = false; commitSchedVoid('sched.slot', () => { ok = switchDraft(di, id) }); settleWorld(); expect(ok, 'the switch went through').toBe(true) }
const said = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(di)
  const rows = [...d.querySelectorAll('.pl-item')].map(r => [r.querySelector('.pl-where')?.textContent || '', r.querySelector('.pl-who')?.firstChild?.textContent || ''] as const)
  return Object.fromEntries(rows.filter(([w]) => ROW.includes(w)).map(([w, who]) => [ROW.indexOf(w), who]))
}

/* ---- the check of its own ---- */
type Plan = { id: string | null; v: string[]; w: string[]; bringer: string | null }
type World = { out: string[]; plans: Plan[]; live: number }
const BASE = '(stood as the day went out)'
const copyOf = (w: World): World => JSON.parse(JSON.stringify(w))
const want = (w: World) => {
  const p = w.plans[w.live]!, o: Record<number, string> = {}
  p.v.forEach((v, f) => { if (v !== w.out[f]) o[f] = p.w[f] === BASE ? String(p.bringer) : p.w[f]! })
  return o
}
const goesOut = (w: World) => { w.out = w.plans[w.live]!.v.slice(); for (const p of w.plans) { p.w = p.v.map((v, f) => v === w.out[f] ? '' : BASE); p.bringer = null } }

describe('plans at random', { timeout: 200_000 }, () => {
  it('three hands switch, copy, delete, rename, undo and publish: whoever is named is who the table says, and nobody is unnamed', async () => {
    const bad: unknown[] = []
    let seen = 0, switches = 0, copies = 0, deletes = 0, undos = 0, amendments = 0, reloads = 0
    for (let seed = 1; seed <= 40 && bad.length < 6; seed++) {
      cleanDay(); minute = 0
      const r = dice(seed), trail: string[] = []
      as('saber', 7); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBe(null)
      /* before the day goes out: one plan, or two or three, each with times of its own */
      as('saber', 8)
      let w: World = { out: [], plans: [{ id: null, v: OUT.slice(), w: OUT.map(() => ''), bringer: null }], live: 0 }
      const before = r(3)
      for (let k = 0; k < before; k++) {
        commitSchedVoid('sched.slot', () => { draftDup(di) }); settleWorld()
        const cur = String(curDraftId(di)), old = w.plans[w.live]!
        if (old.id == null) old.id = dayDrafts(di).map((x: any) => String(x.id)).find(x => x !== cur)!
        w.plans.push({ id: cur, v: old.v.slice(), w: old.w.slice(), bringer: null }); w.live = w.plans.length - 1
        for (let n = 0; n < 2; n++) { const row = r(ROW.length), v = pick(row, 1 + r(2)); type(row, v); w.plans[w.live]!.v[row] = v }
      }
      if (w.plans.length > 1 && r(2)) { const to = r(w.plans.length); if (to !== w.live) { sw(w.plans[to]!.id!); w.live = to } }
      out(); goesOut(w)
      const check = (what: string) => {
        trail.push(what)
        const got = said(), exp = want(w)
        seen += Object.keys(exp).length
        if (JSON.stringify(got) !== JSON.stringify(exp)) bad.push({ seed, trail: trail.slice(-12), got, exp })
      }
      check('out')
      for (let i = 0; i < 16 && !bad.length; i++) {
        const who = HANDS[r(HANDS.length)]!, was = copyOf(w), kind = r(20)
        hand(who)
        let what = ''
        if (kind < 8) {
          const row = r(ROW.length), v = pick(row, r(3)), p = w.plans[w.live]!
          if (p.v[row] === v) { trail.push(`${who} leaves ${row}`); continue }
          type(row, v); p.v[row] = v; p.w[row] = NAME[who]!; what = `${who} types ${row}=${v}`
        } else if (kind < 12) {
          if (w.plans.length < 2) continue
          let to = r(w.plans.length); if (to === w.live) to = (to + 1) % w.plans.length
          sw(w.plans[to]!.id!); w.live = to; w.plans[to]!.bringer = NAME[who]!; what = `${who} switches to ${w.plans[to]!.id}`; switches++
        } else if (kind < 15) {
          if (w.plans.length > 4) continue
          dupMenu()
          const cur = String(curDraftId(di)), old = w.plans[w.live]!
          if (old.id == null) old.id = dayDrafts(di).map((x: any) => String(x.id)).find(x => x !== cur)!
          w.plans.push({ id: cur, v: old.v.slice(), w: old.w.slice(), bringer: old.bringer }); w.live = w.plans.length - 1; what = `${who} copies ${old.id} to ${cur}`; copies++
        } else if (kind < 17) {
          if (w.plans.length < 2) continue
          let gone = r(w.plans.length); if (gone === w.live) gone = (gone + 1) % w.plans.length
          const id = w.plans[gone]!.id!, liveId = w.plans[w.live]!.id
          expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(di, id))).toBe(true); settleWorld()
          w.plans.splice(gone, 1); w.live = w.plans.findIndex(p => p.id === liveId)
          if (w.plans.length === 1) w.plans[0]!.id = null
          what = `${who} deletes ${id}`; deletes++
        } else if (kind < 18) {
          if (!w.plans[w.live]!.id) continue
          expect(schedWriteValue(SCHED_TYPES.draftRename, () => draftRename(di, w.plans[w.live]!.id, `Plan ${seed}-${i}`))).toBe(true); settleWorld(); what = `${who} renames`
        } else if (kind < 19) {
          loadWeek('20/07/2026'); settleWorld(); await Promise.resolve(); loadWeek('13/07/2026'); settleWorld(); await Promise.resolve(); elogLoad(); what = `${who} leaves the week and comes back`; reloads++
        } else {
          if (!dayPendingItems(di).length) continue
          signAll(); if (!(commitPublishALDay(di) as any).ok) continue
          settleWorld(); goesOut(w); what = `${who} puts an amendment out`; amendments++
        }
        check(what)
        /* now and then the press is taken back, and brought back */
        if (!/leaves the week|amendment/.test(what) && r(6) === 0) {
          const now = copyOf(w)
          if (!globalUndo().ok) { bad.push({ seed, trail: trail.slice(-6), undo: 'refused' }); break }
          settleWorld(); w = was; check('Undo'); undos++
          if (r(2)) { expect(globalRedo().ok).toBe(true); settleWorld(); w = now; check('Redo') }
        }
      }
    }
    expect(bad).toEqual([])
    expect(seen).toBeGreaterThan(300); expect(switches).toBeGreaterThan(40); expect(copies).toBeGreaterThan(30); expect(deletes).toBeGreaterThan(15)
  })
})
