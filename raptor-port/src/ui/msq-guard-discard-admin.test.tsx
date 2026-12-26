// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-2b, PART (c) — KEEP EDITING BRINGS THE FORM'S ADMIN SECTION BACK (chat 323, the night of 8 Dec 26; the
   brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-brief.md, Revision 4 item 6, and its fresh Fable check
   …-g1-2b-brief-fable-check.md, F8).

   Ruled D3442 (card 154's reading 1 — Revision 3's "Waits" 4, choice 08B): Keep editing brings Users back into view with the
   cursor in his box when he had moved to Squadrons — "on another part of Admin too", so the mirror case ("+ New squadron"
   half typed, Users shown) as well. Only another part of the same page, never another page.

   jsdom loads no stylesheet, so a box in a hidden section takes the focus here and "the caret is in his box" passes on the old
   code: the failing-first assertion is the section shown — `#admUsers` wearing `on`, and on a phone `.adm-shell` wearing
   `drilled` (F8). The browser file proves the rest (the box focused and wholly in view, under everything pinned). */
import { describe, it, expect, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { HOOKS } from '../engine/hooks'
import {
  $, tid, app, press, typeIn, guardTeardown, openAddForm, goAdmin,
} from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const phone0 = HOOKS.isPhone
afterEach(async () => { HOOKS.isPhone = phone0; await guardTeardown() })

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
async function barPick(u: string) {
  await deskPress($('#sqnMenuBtn'), 'the top bar\'s squadron button')
  await deskPress($(`#sqnMenu .sqm-row[data-unit="${u}"]`), `the row of ${u}`)
}
const cat = (name: 'Users' | 'Squadrons') => [...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith(name)) ?? null
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
const shown = (id: string) => !!$(`#${id}`)?.classList.contains('on')

describe('G1-2b (c) — Keep editing brings the form\'s own Admin section back (ruled D3442, card 154\'s reading 1; F8)', () => {
  it('"Add a person" typed on Users, Squadrons then shown, a pick: the card names it; Keep editing — Users shown again, the form as typed, the caret in his box, still 142', async () => {
    await app('hunter')
    await addPersonTwo()
    await press(cat('Squadrons'), 'Admin\'s Squadrons')
    expect([shown('admUsers'), shown('admSquadrons')], 'the premise: Squadrons shown, the form out of sight').toEqual([false, true])
    await barPick('u149')
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-stay'), 'Keep editing')
    expect([shown('admUsers'), shown('admSquadrons')], 'Users shown again').toEqual([true, false])
    expect(addForm(), 'the form as typed').toEqual({ cs: 'Bandit', ini: 'BK' })
    expect(document.activeElement?.id, 'the caret back in Initials').toBe('accAddIni')
    expect(UNIT).toBe('u142')
    expect($('#sqnMenu'), 'the menu closed').toBeNull()
  })
  it('the mirror: "+ New squadron" half typed on Squadrons, Users then shown, a pick — Keep editing shows Squadrons again, the boxes as typed', async () => {
    await app('saber')
    await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '151')
    const admin = [...document.querySelectorAll<HTMLOptionElement>('#sqNewAdmin option')].find(o => o.value)
    expect(admin, 'the premise: a first admin to pick').toBeTruthy()
    await typeIn('#sqNewAdmin', admin!.value)
    await press(cat('Users'), 'Admin\'s Users')
    expect([shown('admUsers'), shown('admSquadrons')], 'the premise: Users shown').toEqual([true, false])
    await barPick('u149')
    expect(card(), 'the card').not.toBeNull()
    await press(tid('discard-stay'), 'Keep editing')
    expect([shown('admUsers'), shown('admSquadrons')], 'Squadrons shown again').toEqual([false, true])
    expect(($('#sqNewNum') as HTMLInputElement | null)?.value).toBe('151')
    expect(UNIT).toBe('u142')
  })
  it('his iPhone: "Add a person" typed, then ‹ back to the list of sections — Keep editing drills into Users again (the section kept its "on"; only `drilled` was off)', async () => {
    HOOKS.isPhone = () => true
    await app('hunter')
    await addPersonTwo()
    expect($('.adm-shell')?.classList.contains('drilled'), 'the premise: drilled into Users').toBe(true)
    await press($('.adm-back'), '‹ back to the sections')
    expect($('.adm-shell')?.classList.contains('drilled'), 'the premise: the list of sections').toBe(false)
    await barPick('u149')
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-stay'), 'Keep editing')
    expect($('.adm-shell')?.classList.contains('drilled'), 'drilled into Users again').toBe(true)
    expect(shown('admUsers')).toBe(true)
    expect(addForm()).toEqual({ cs: 'Bandit', ini: 'BK' })
  })
  it('pin: the form\'s section already shown — nothing changes but the caret (Users stays shown)', async () => {
    await app('hunter')
    await addPersonTwo()
    await barPick('u149')
    await press(tid('discard-stay'), 'Keep editing')
    expect([shown('admUsers'), shown('admSquadrons')]).toEqual([true, false])
    expect(document.activeElement?.id).toBe('accAddIni')
  })
  it('pin: Discard with the form out of sight on Squadrons — through as today, nothing shown first', async () => {
    await app('hunter')
    await addPersonTwo()
    await press(cat('Squadrons'), 'Admin\'s Squadrons')
    await barPick('u149')
    await press(tid('discard-go'), 'Discard')
    expect(UNIT, 'Discard: through as today').toBe('u149')
  })
})
