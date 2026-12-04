// @vitest-environment jsdom
/* [TRAFFIC-PERM-MSQ5] — THE TRAFFIC WINDOW OF ANOTHER SQUADRON'S WORKING COPY IS READ ONLY TO WHOEVER ONLY VIEWS IT
   (the security read of [TRAFFIC-FROZEN], 3 Dec 26: the window's editing check once asked the role alone; on the
   multi-squadron batch it reads the schedule in view — ui/Modals.tsx airEditable → state/auth.ts canEditSched, step A,
   his D2317, D2252, D2381: "with a squadron he only views picked, member or admin, he is offered its View-only Sched
   and Help alone"; D1647: traffic is edited on Edit Schedule and the Scheduler Board only).
   A TEST ONLY — no app code changes with it. The whole app, the real doors:
   - Mako, 150's own ADMIN, given View of 149 by Kestrel on Admin → Users' Save, picks 149 in the top bar;
   - Ranger, 142's MEMBER, holding View of 149, picks 149.
   Each: the Traffic window on 149's View-only Sched is the plain read list — no typing box, no ✕, no Add row; Edit
   Schedule is not offered for 149; and with the page put on Edit Schedule past its door (the raw setter, as a console
   could) the window opened on 149's wave is STILL the read list, because the check reads the squadron in view; the
   write itself, raised as the window raises it, is refused and nothing of the list changes.
   The controls prove the test can see an editable window: Kestrel (149's own admin) and Hunter (Plan of 149 — full
   access, D2201) each get the typing boxes and Add row on that same wave.
   The world: three squadrons (withThird — his D2630), Wed 15 Jul 26, 09:00. */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT } from '../test-support/msq-world'
import { $, app, doing, press, topPick, guardTeardown } from '../test-support/msq-guard-testkit'
import { saveAccess, levelIn } from '../state/accounts'
import { todayIso } from '../state/units'
import * as view from '../state/view'
import { canEditSched } from '../state/auth'
import { pageOffered } from '../state/perms'
import { UNIT } from '../engine/unitview'
import { DAYS } from '../engine/data'
import { AIRKEY, setAirKey } from './pops'
import { commitSchedVoid, SCHED_TYPES } from '../state/sched-commit'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)

const all = (sel: string): HTMLElement[] => [...document.querySelectorAll(sel)] as HTMLElement[]
/* everything the window offers for changing the list: a typing box a line, its ✕, Add row */
const editControls = (): number => all('#airBody [data-airi], #airBody [data-airdel], #airAdd').length
const windowOpen = (): boolean => AIRKEY != null && !!$('#airpop') && !($('#airpop') as any).hidden
/* the list as the read window draws it */
const readList = (): boolean => all('#airBody .airview').length === 1
const waveOf = (key: string): any => { const [di, gi] = key.split('|').map(Number); return (DAYS as any)[di!].waves[gi!] }
const trafficOf = (key: string): string => JSON.stringify(waveOf(key).traffic ?? null)
/* a flying wave of 149's week that the page draws a Traffic button for; its key "day|wave" */
const firstAirKey = (week: '#vWeek' | '#eWeek'): string => {
  const b = $(`${week} [data-air]`)
  expect(b, `a Traffic button on 149's week (${week})`).not.toBeNull()
  return String(b!.dataset.air)
}
const signedIn = app as unknown as (who: string) => Promise<void>

/* the viewer, 149 picked by the top bar's own menu: on its View-only Sched, holding View and no more */
async function viewing149(who: 'mako' | 'ranger'): Promise<void> {
  if (who === 'mako') {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'view' } } as any), 'setup: Kestrel gives Mako View of 149').toBeNull()
  }
  await signedIn(who)
  await topPick('u149')
  expect({ unit: UNIT, page: view.CURPAGE, level: levelIn(ACCT[who], 'u149', todayIso()) }, 'premise: 149 in view, View only, on its View-only Sched')
    .toEqual({ unit: 'u149', page: 'viewsched', level: 'view' })
}

describe('controls — who may edit 149\'s traffic gets the typing boxes', () => {
  it('Kestrel, 149\'s own admin, on Edit Schedule: typing boxes or Add row, and Add row adds a line', async () => {
    await signedIn('kestrel')
    await doing(() => { view.setPage('editsched') })
    expect(UNIT).toBe('u149')
    const key = firstAirKey('#eWeek')
    await press($(`#eWeek [data-air="${key}"]`), 'Traffic')
    expect(windowOpen()).toBe(true)
    expect($('#airAdd'), 'Add row is offered').not.toBeNull()
    const n = (waveOf(key).traffic || []).length
    await press($('#airAdd'), 'Add row')
    expect((waveOf(key).traffic || []).length).toBe(n + 1)
    expect(all('#airBody [data-airi]').length).toBe(n + 1)
  })
  it('Hunter, 142\'s admin with Plan of 149, 149 picked, on Edit Schedule: the same (full access, D2201)', async () => {
    await signedIn('hunter')
    await topPick('u149')
    await doing(() => { view.setPage('editsched') })
    expect({ unit: UNIT, edits: canEditSched() }).toEqual({ unit: 'u149', edits: true })
    const key = firstAirKey('#eWeek')
    await press($(`#eWeek [data-air="${key}"]`), 'Traffic')
    expect(windowOpen()).toBe(true)
    expect($('#airAdd'), 'Add row is offered').not.toBeNull()
  })
})

for (const who of ['mako', 'ranger'] as const) {
  const what = who === 'mako' ? 'Mako, 150\'s admin holding View only of 149' : 'Ranger, 142\'s member holding View of 149'
  describe(`${what}, with 149 picked`, () => {
    it('on 149\'s View-only Sched the Traffic window is the plain read list: no typing box, no ✕, no Add row', async () => {
      await viewing149(who)
      const key = firstAirKey('#vWeek')
      await press($(`#vWeek [data-air="${key}"]`), 'Traffic')
      expect(windowOpen(), 'the window opens').toBe(true)
      expect(editControls()).toBe(0)
      expect(readList(), 'the read list').toBe(true)
    })
    it('Edit Schedule is not offered for 149, and the page\'s check says he may not edit it', async () => {
      await viewing149(who)
      /* (the tabs are drawn hidden, never taken away — ui/Shell.tsx: the Edit Schedule tab is there, hidden) */
      const tab = all('.nav a[data-page="editsched"]')
      expect({ offered: pageOffered('editsched'), tabShown: tab.filter(t => !(t as any).hidden).length, edits: canEditSched() })
        .toEqual({ offered: false, tabShown: 0, edits: false })
      expect(tab.length, 'premise: the tab is in the bar, hidden').toBe(1)
    })
    it('past the door — the page put on Edit Schedule by hand, the window opened on 149\'s wave: still the read list, nothing to type in', async () => {
      await viewing149(who)
      const key = firstAirKey('#vWeek')
      const before = trafficOf(key)
      await doing(() => { view.setPage('editsched'); setAirKey(key) })
      /* (the app answers a page he is not offered by sending him back — the member to his own squadron, the admin to
         149's View-only Sched, 5 Dec 26; either way nothing of 149's can be typed into. While 149 is in view: no typing box,
         ✕ or Add row, and a window still up is the read list. His own squadron back in view: a member's is read only
         too, and 149's list is out of reach) */
      /* (so this case cannot hold the window's own check apart from the app's: the app itself undoes the forced page
         before the window is drawn — measured 5 Dec 26, the admin back on View-only Sched with the window closed. That
         the window asks the squadron in view, never the role alone, is held by state/edit-rights-readers.test.ts, which
         counts ui/Modals.tsx's callers of canEditSched) */
      expect(view.CURPAGE === 'editsched' && UNIT === 'u149', 'never left on 149\'s Edit Schedule').toBe(false)
      if (UNIT === 'u149') {
        expect(canEditSched(), 'the check reads the squadron in view').toBe(false)
        expect(editControls(), 'no typing box, ✕ or Add row, whatever page it stands on').toBe(0)
        if (windowOpen()) expect(readList()).toBe(true)
      } else if (who === 'ranger') expect(editControls(), 'a member edits no traffic at home either').toBe(0)
      /* (149's own list, read back with 149 in view again) */
      if (UNIT !== 'u149') { await doing(() => { setAirKey(null); view.setPage('viewsched') }); await topPick('u149') }
      expect(UNIT).toBe('u149')
      expect(trafficOf(key), '149\'s traffic is as it was').toBe(before)
    })
    it('the write itself, raised as the window raises it, is refused: 149\'s traffic stays as it was', async () => {
      await viewing149(who)
      const key = firstAirKey('#vWeek')
      const before = trafficOf(key)
      let r: any
      await doing(() => {
        r = commitSchedVoid(SCHED_TYPES.mutate, () => { const g = waveOf(key); g.traffic = [...(g.traffic || []), '1 X FORGED / … / … / …'] })
      })
      expect(r.ok, 'the save is refused').toBe(false)
      expect(trafficOf(key), 'nothing of the list changed').toBe(before)
    })
  })
}
