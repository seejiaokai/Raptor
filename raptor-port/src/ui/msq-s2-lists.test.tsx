// @vitest-environment jsdom
/* EVERY LIST OF SQUADRONS IN ONE ORDER (his D2730 Q1: "home squadron first, then the rest by number, in every list of
   squadrons — one order everywhere"; "his" — the signed-in person's home that day). Section 2's step re-points the
   lists of this section's files at the one order (state/units-model.ts squadronOrder, through state/perms.ts
   inSquadronOrder): the Schedules menu and the ☰ menu's squadron rows (perms.ts readableUnits / menuSquadrons), Admin →
   Squadrons' rows and each place's grey line (ui/squadrons-model.ts), Admin → Users' folded groups of the other
   squadrons (ui/usersfilter-model.ts usersView — U3; the Filter's Squadron ticks they replace are retired, his D2654
   E8, and Add a person's "Home squadron" box with its choices, his D2729 Q1), and an opened row's squadron lines
   (ui/UserAccess.tsx).

   The world: three squadrons (withThird), Wed 15 Jul 26. To reach every list for a person whose home is not the lowest
   number, Kestrel (149's admin) and Mako (150's admin) are each made a master admin by Saber — a master admin reads every
   squadron and sees the Squadrons page. Saber, home 142, sees 142, 149, 150 as before. */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs, PID, ACCT, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { setMaster, accountsLoad } from '../state/accounts'
import { unitsLoad, todayIso, unitById } from '../state/units'
import { readableUnits, menuSquadrons } from '../state/perms'
import { squadronRows, placeRows } from './squadrons-model'
import { usersView, NO_FILTER } from './usersfilter-model'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
beforeEach(() => {
  signInAs('saber')
  expect(setMaster(ACCT.kestrel, true), 'Kestrel made a master admin').toEqual({ ok: true })
  expect(setMaster(ACCT.mako, true), 'Mako made a master admin').toEqual({ ok: true })
  unitsLoad(); accountsLoad()
})

const num = (u: string) => String(unitById(u)?.num ?? u)
const nums = (ids: string[]) => ids.map(num)
/* each person, and the order of squadrons he should see */
const CASES: [Who, string[]][] = [
  ['kestrel', ['149', '142', '150']],
  ['mako', ['150', '142', '149']],
  ['saber', ['142', '149', '150']],
]

function Live() { useVersion(); return <UsersPanel shown /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
  const open = async (pid: string) => {
    await act(async () => { fireEvent.click($(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`)!) })
  }
  const lines = () => $$('[data-testid="acc-sq"] .acc-sq-n').map(n => n.textContent)
  return { find, open, lines }
}

describe('the Schedules menu and the ☰ menu: his home first, then by number (perms.ts readableUnits / menuSquadrons)', () => {
  for (const [who, want] of CASES) {
    it(`${who}: ${want.join(', ')}`, () => {
      signInAs(who)
      expect(nums(readableUnits()), 'the squadrons he may pick').toEqual(want)
      expect(menuSquadrons().map(r => r.num), 'the menu rows').toEqual(want)
      expect(menuSquadrons()[0]!.label, 'the first row is his own').toBe('Your squadron')
    })
  }
})

describe('Admin → Squadrons: the squadron rows and each place\'s grey line (ui/squadrons-model.ts)', () => {
  for (const [who, want] of CASES) {
    it(`${who}: the rows ${want.join(', ')}; a place holding all three lists them ${want.join(' · ')}`, () => {
      signInAs(who)
      expect(squadronRows(todayIso()).map(r => r.num), 'the rows').toEqual(want)
      const all = placeRows(todayIso()).find(p => p.at.length === 3)
      expect(all, 'one place holds all three squadrons').toBeTruthy()
      expect(nums(all!.at), 'the place\'s squadrons').toEqual(want)
      expect(all!.sub.startsWith(want.join(' · ')), all!.sub).toBe(true)
    })
  }
})

/* re-pointed by name — U3, D2654 E8: the Filter's Squadron ticks and the grouped headings they made are retired; every
   page now shows its own squadron open and each other one as a folded group, in the one order. Each case is on a page
   that is not his home, so his home comes first among the groups. (The drawn headings are U3's Pass B, V11.)
   Removed — U3, his D2729 Q1: Add a person's "Home squadron" box is gone, and addHomeChoices, the helper its choices
   came from, with it (the plan §21.5). */
/* (whose page, by number: 150's id is made by the world's door, so it is read inside the test) */
const NOT_HOME: Record<string, string> = { kestrel: '150', mako: '142', saber: '149' }
describe('Admin → Users: the other squadrons\' folded groups (ui/usersfilter-model.ts usersView)', () => {
  for (const [who, want] of CASES) {
    const on = NOT_HOME[who]!, groups = want.filter(n => n !== on)
    it(`${who} on ${on}'s page: the groups ${groups.join(', ')}`, () => {
      signInAs(who)
      const page = on === '150' ? third.u150 : `u${on}`
      expect(nums(usersView(page, todayIso(), '', NO_FILTER).folds.map(f => f.unit)), 'the folded groups').toEqual(groups)
    })
  }
})

describe('an opened row\'s squadron lines: the signed-in person\'s home first, then by number (ui/UserAccess.tsx)', () => {
  it('Kestrel opens Osprey, a man of his own 149: 149, 142, 150', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('osprey')
    await p.open(PID.osprey)
    expect(p.lines()).toEqual(['149', '142', '150'])
  })
  it('Saber opens Ranger, a man of his own 142: 142, 149, 150, as before', async () => {
    signInAs('saber')
    const p = panel()
    await p.open(PID.ranger)
    expect(p.lines()).toEqual(['142', '149', '150'])
  })
})
