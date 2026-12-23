// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { InputsPage } from './InputsPage'
import { InputEditor } from './InputWindow'
import {
  initStore,
  notify,
  setSession,
  writeInputs,
} from '../state/store'
import {
  setCalMonth,
  setInpMode,
  setInpView,
  setPage,
} from '../state/view'
import { setMe } from '../state/auth'
import { INPUTS } from '../engine/inputs'
import { HOOKS, storeBackend } from '../engine/hooks'
import {
  initStore as lwInitStore,
  setRole as lwSetRole,
} from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { _resetFloatWins } from './winorder'
import { setInpEdit } from './pops'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
let serial = 0

const seed = JSON.stringify(INPUTS)
const realToast = HOOKS.toast
const said: string[] = []
const admin = 'stiff'
const filedAt = new Date(2026, 8, 1, 8).getTime()

const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)

function get(selector: string): HTMLElement {
  const el = query(selector)
  expect(el, `Required control: ${selector}`).not.toBeNull()
  return el!
}

const tid = (id: string) =>
  query(`[data-testid="${id}"]`)

const live = (iid: string): any =>
  INPUTS.find((r: any) => r.iid === iid)

async function key(el: HTMLElement, value: string) {
  await act(async () => {
    el.focus()
    el.dispatchEvent(new KeyboardEvent('keydown', {
      key: value,
      bubbles: true,
      cancelable: true,
    }))
  })
}

// Native button activation by Enter/Space produces a detail-zero click.
// jsdom does not supply that default action from a dispatched keydown.
async function keyboardButton(el: HTMLElement) {
  await act(async () => {
    el.focus()
    el.click()
  })
}

function pointerEvent(target: Element, type: string) {
  const event = new Event(type, {
    bubbles: true,
    cancelable: true,
  })
  const fields = {
    pointerType: 'mouse',
    pointerId: 1,
    isPrimary: true,
    button: 0,
    buttons: type === 'pointerdown' ? 1 : 0,
    clientX: 600,
    clientY: 400,
  }
  for (const [name, value] of Object.entries(fields)) {
    Object.defineProperty(event, name, { value })
  }
  target.dispatchEvent(event)
}

async function pointerPress(el: HTMLElement) {
  await act(async () => {
    pointerEvent(el, 'pointerdown')
    el.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true, cancelable: true, detail: 1,
      clientX: 600, clientY: 400,
    }))
    pointerEvent(el, 'pointerup')
    el.dispatchEvent(new MouseEvent('mouseup', {
      bubbles: true, cancelable: true, detail: 1,
      clientX: 600, clientY: 400,
    }))
    el.dispatchEvent(new MouseEvent('click', {
      bubbles: true, cancelable: true, detail: 1,
      clientX: 600, clientY: 400,
    }))
  })
}

async function typeRemarks(value: string) {
  const el = get('#inpEditRmk') as HTMLInputElement
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype, 'value',
    )!.set!.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function record() {
  const row: any = {
    iid: `astra-f37-${++serial}`,
    yr: 2026,
    type: 'Duty',
    date: 'Oct 17',
    allday: true,
    s: 0,
    e: 1439,
    remarks: 'as filed',
    mod: '2026-09-01',
    by: admin,
    at: filedAt,
    people: [{ p: admin, by: admin, at: filedAt }],
  }
  await act(async () => {
    expect(writeInputs(() => { INPUTS.push(row) })).toBe(true)
    notify()
  })
  return live(row.iid)
}

beforeEach(async () => {
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
  const mem = new Map<string, string>()
  storeBackend.impl = {
    getItem: k => mem.get(k) ?? null,
    setItem: (k, v) => { mem.set(k, v) },
    keys: () => [...mem.keys()],
  }
  initStore()
  setSession({ user: admin, role: 'admin' })
  setMe(admin)
  lwInitStore(memoryBackend())
  lwSetRole('admin')
  setPage('inputs')
  setInpMode('member')
  setInpView('cal')
  setCalMonth({ y: 2026, m: 10 })
  said.length = 0
  HOOKS.toast = ((message: string) => {
    said.push(message)
  }) as any

  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(async () => {
    root.render(<><InputsPage /><InputEditor /></>)
  })
  await act(async () => {
    setCalMonth({ y: 2026, m: 10 })
    notify()
  })
})

afterEach(async () => {
  await act(async () => {
    root.unmount()
    setInpEdit(null)
  })
  pointerEvent(document.body, 'pointerdown')
  pointerEvent(document.body, 'pointercancel')
  document.body.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape', bubbles: true,
  }))
  HOOKS.toast = realToast
  host.remove()
  _resetFloatWins()
  setSession(null)
  storeBackend.impl = null
})

it('F1: a day Delete card cannot consume the OIL answer above it', async () => {
  const row = await record()
  const count = INPUTS.length

  await key(get('[data-icday="2026-10-17"]'), 'Enter')
  const opener = get(
    `[data-testid="idy-row-${row.iid}"] [data-testid="idy-open"]`,
  )
  await key(opener, 'Delete')
  expect(tid('idy-ask'), 'premise: the day asks before deleting')
    .not.toBeNull()

  // Model reaching the same input with the keyboard, with no pointer press.
  await key(opener, 'Enter')
  expect(tid('win-inputedit')).not.toBeNull()
  await keyboardButton(get('#inpEditSave'))
  expect(tid('oilconf'), 'premise: Save asks about the weekend duty')
    .not.toBeNull()

  const yes = get('[data-testid="oil-yes"]')
  expect(yes.getAttribute('aria-pressed')).toBe('false')
  await pointerPress(yes)

  expect(INPUTS.length, 'nothing has been saved or deleted').toBe(count)
  expect(live(row.iid)).toBeTruthy()
  expect(
    yes.getAttribute('aria-pressed'),
    'the FIRST pointer press must pick Yes',
  ).toBe('true')
  expect(
    (get('[data-testid="oilconf-save"]') as HTMLButtonElement).disabled,
  ).toBe(false)
})

it.each(['Save button', 'Enter in Remarks'] as const)(
  'F2: conflict refusal closes the close card through %s',
  async route => {
    const row = await record()
    await act(async () => {
      setInpEdit(row)
      notify()
    })
    await typeRemarks('my unsaved words')

    // Model a separate edit arriving behind this open window.
    await act(async () => {
      expect(writeInputs(() => {
        live(row.iid).remarks = 'their newer words'
      })).toBe(true)
      notify()
    })
    expect(tid('inped-clash'), 'premise: the remarks conflict')
      .not.toBeNull()

    await keyboardButton(get('[data-testid="win-inputedit-x"]'))
    expect(tid('inped-escask'), 'premise: close asks first')
      .not.toBeNull()
    said.length = 0

    if (route === 'Save button') {
      await keyboardButton(get('#inpEditSave'))
    } else {
      await key(get('#inpEditRmk'), 'Enter')
    }

    expect(said.join(' | ')).toContain('Choose which to keep first')
    expect(tid('win-inputedit')).not.toBeNull()
    expect((get('#inpEditRmk') as HTMLInputElement).value)
      .toBe('my unsaved words')
    expect(live(row.iid).remarks).toBe('their newer words')
    expect(
      tid('inped-escask'),
      'choosing Save ends the close question even when Save is refused',
    ).toBeNull()
  },
)
