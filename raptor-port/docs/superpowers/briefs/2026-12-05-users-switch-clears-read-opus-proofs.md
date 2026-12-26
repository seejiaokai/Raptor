# The blind Opus read's proof tests (5 Dec 26) — run in the exported copy, not kept in the app's tests

## proof-1.test.tsx

```tsx
// @vitest-environment jsdom
/* PROOF 1 (blind Opus read of D3315) — no committed frame draws the new squadron narrowed: every commit of the panel is
   recorded (React's Profiler, read at commit time), and none shows 149 with the WSO tick or the search still on. */
import { describe, it, expect, afterEach } from 'vitest'
import { Profiler } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { pickSquadron } from '../state/pick'
import { enterSquadron } from '../state/store'
import { UNIT } from '../engine/unitview'
import { nameToId } from '../engine/people'

useMsqWorld()
afterEach(() => cleanup())

type Frame = { unit: string; filter: string; find: string }
const frames: Frame[] = []
type RingIn = { seq: number; pid: string; on: boolean }
function Live(p: { shown: boolean; ring?: RingIn }) {
  useVersion()
  return (
    <Profiler id="users" onRender={() => {
      const f = document.querySelector('#accFilter')?.textContent?.trim() ?? ''
      const q = (document.querySelector('#accFind') as HTMLInputElement | null)?.value ?? ''
      frames.push({ unit: UNIT, filter: f, find: q })
    }}>
      <UsersPanel shown={p.shown} ring={p.ring} />
    </Profiler>
  )
}
async function narrowed() {
  signInAs('saber')
  frames.length = 0
  const page = render(<Live shown />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement
  const press = async (el: HTMLElement) => { await act(async () => { fireEvent.click(el) }) }
  await press($('#accFilter')); await press($('#accFilterPanel [data-ftick="seat:WSOs"]')); await press($('#accFilter'))
  await act(async () => { fireEvent.change($('#accFind'), { target: { value: 'r' } }) })
  expect(frames.at(-1), 'setup').toEqual({ unit: 'u142', filter: 'Filter · 1', find: 'r' })
  frames.length = 0
  return page
}
const narrowedOn149 = () => frames.filter(f => f.unit === 'u149' && (f.filter !== 'Filter' || f.find !== ''))

describe('proof 1 — no frame draws the new squadron narrowed (D3315)', () => {
  it('the top-bar pick', async () => {
    await narrowed()
    await act(async () => { await pickSquadron('u149') })
    expect(frames.length, 'at least one commit after the pick').toBeGreaterThan(0)
    expect(narrowedOn149()).toEqual([])
  })
  it('a bell line bringing another squadron, its ring in the same draw', async () => {
    const page = await narrowed()
    await act(async () => {
      enterSquadron('u149', false, true)
      page.rerender(<Live shown ring={{ seq: 9, pid: nameToId('Raven'), on: true }} />)
    })
    expect(frames.length).toBeGreaterThan(0)
    expect(narrowedOn149()).toEqual([])
  })
})
```

## proof-2.test.tsx

```tsx
// @vitest-environment jsdom
/* PROOF 2 (blind Opus read of D3315) — the whole app, its real controls: (a) a top-bar pick made while Admin → Squadrons
   shows, then Users pressed again; (b) the lit bell's access request for another squadron (the press is the landing, no
   ring); (c) a pick back and forth while another Admin card shows. Each: Users opens whole. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { CURPAGE } from '../state/view'
import { requestAccess } from '../state/accounts'
import { $, app, press, settle, topPick, goAdmin, guardTeardown } from '../test-support/msq-guard-testkit'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { await guardTeardown() })

const state = () => ({
  filter: $('#accFilter')!.textContent!.trim(),
  find: ($('#accFind') as HTMLInputElement).value,
  line: !!$('#accShowing'),
})
async function narrow() {
  await goAdmin('Users')
  await press($('#accFilter'), 'Filter')
  await press($('#accFilterPanel [data-ftick="seat:WSOs"]'), 'WSOs')
  await press($('#accFilter'), 'Filter')
  await act(async () => { fireEvent.change($('#accFind')!, { target: { value: 'r' } }) })
  await settle()
  expect(state(), 'setup: narrowed').toMatchObject({ filter: 'Filter · 1', find: 'r' })
}

describe('proof 2 — real controls (D3315)', () => {
  it('(a) a pick while Admin → Squadrons shows: Users whole on return', async () => {
    await app('saber')
    await narrow()
    await goAdmin('Squadrons')
    await topPick('u149')
    expect([UNIT, CURPAGE]).toEqual(['u149', 'admin'])
    await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Users')) as HTMLElement, 'Users')
    expect(state()).toEqual({ filter: 'Filter', find: '', line: false })
  })
  it('(b) the lit bell\'s request for 142 while Hunter\'s 149 Users is narrowed: 142 opens whole', async () => {
    signInAs('newface@mail')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142'), 'setup: request made').toBeNull()
    await app('hunter')
    await topPick('u149')
    await narrow()
    await press($('#notifyBell'), 'the lit bell')
    expect([UNIT, CURPAGE]).toEqual(['u142', 'admin'])
    expect(state()).toEqual({ filter: 'Filter', find: '', line: false })
  })
  it('(c) 142 → 149 → 142 while Squadrons shows: 142 whole on return', async () => {
    await app('saber')
    await narrow()
    await goAdmin('Squadrons')
    await topPick('u149')
    await topPick('u142')
    expect(UNIT).toBe('u142')
    await press([...document.querySelectorAll('.adm-cat')].find(b => b.textContent?.startsWith('Users')) as HTMLElement, 'Users')
    expect(state()).toEqual({ filter: 'Filter', find: '', line: false })
  })
})
```

## proof-3.test.tsx

```tsx
// @vitest-environment node
/* PROOF 3 (blind Opus read of D3315) — the change left four places still saying the rule it replaced: that a pick keeps
   Admin → Users' ticks and search (D201 step 1 — a ruling that overwrites another fixes the documents, the code comments
   and the test notes that still state the old one; the behaviour register is the one a builder reads). */
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (p: string) => readFileSync(resolve(__dirname, '..', '..', p), 'utf8')

describe('proof 3 — nothing still says a pick keeps the ticks and the search (his D3315 over D2654\'s builder choice)', () => {
  it('the behaviour register, docs/ui-contracts.md', () => {
    expect(read('docs/ui-contracts.md')).not.toMatch(/The ticks and the\s+search stay across a pick of another squadron/)
  })
  it('UsersPanel.tsx — the note over the panel\'s props', () => {
    expect(read('src/ui/UsersPanel.tsx')).not.toMatch(/Seat, CAT, Role and the search stay across a pick, as they did/)
  })
  it('UsersPanel.tsx — the landing\'s note on "Edit on 142 →"', () => {
    expect(read('src/ui/UsersPanel.tsx')).not.toMatch(/the ordinary pick keeps them/)
  })
  it('msq-s2-u3-edit.test.tsx — its head note', () => {
    expect(read('src/ui/msq-s2-u3-edit.test.tsx')).not.toMatch(/pick keeps them \(msq-users-filter \(j\)\)/)
  })
})
```
