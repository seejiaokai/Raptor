/* THE TRACKER'S EXPORT AND IMPORT INSIDE POWER APPS ([M365-HOSTING-TRIAL], the plan's T3 (c)). The player runs the app
   in another site's frame, where Chrome and Edge refuse their own file pickers, so the Power Apps build never asks for
   them: Export downloads, Import opens the plain file box — what every other browser gets. Every other build keeps the
   pickers where the browser has them. The build's mode is fixed at build time; here it is stubbed for the call.
   @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { canWriteInPlace, pickOpen } from './app/fileStore.js'

const w = window as unknown as Record<string, unknown>

afterEach(() => {
  vi.unstubAllEnvs()
  delete w.showSaveFilePicker
  delete w.showOpenFilePicker
  document.body.innerHTML = ''
})

describe('the Tracker’s file pickers', () => {
  it('outside Power Apps: Chrome and Edge keep writing in place and their own Open picker', async () => {
    w.showSaveFilePicker = vi.fn()
    const open = vi.fn(async () => { throw Object.assign(new Error('cancelled'), { name: 'AbortError' }) })
    w.showOpenFilePicker = open
    expect(canWriteInPlace()).toBe(true)
    expect(await pickOpen()).toBeNull()
    expect(open).toHaveBeenCalledTimes(1)
  })

  it('in the Power Apps build: Export downloads instead of asking for the Save picker', () => {
    vi.stubEnv('MODE', 'powerapps')
    w.showSaveFilePicker = vi.fn()
    expect(canWriteInPlace()).toBe(false)
  })

  it('in the Power Apps build: Import opens the plain file box, never the Open picker', async () => {
    vi.stubEnv('MODE', 'powerapps')
    const open = vi.fn()
    w.showOpenFilePicker = open
    const clicked = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      const file = new File(['{"a":1}'], 'backup.json', { type: 'application/json' })
      Object.defineProperty(this, 'files', { value: [file] })
      this.dispatchEvent(new Event('change'))
    })
    const got = await pickOpen()
    expect(open).not.toHaveBeenCalled()
    expect(clicked).toHaveBeenCalledTimes(1)
    expect(got).toEqual({ name: 'backup.json', text: '{"a":1}' })
    clicked.mockRestore()
  })
})
