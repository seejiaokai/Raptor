// @vitest-environment jsdom
/* TAB STAYS IN A QUESTION THAT HANGS FROM A CONTROL (round 15's redesign, stage R5, row 10; the design guide's keyboard rules).
   "Discard what you typed?" held it by a handler of its own; "Delete Ranger?" over a drag, and every other card, let Tab walk
   into the window behind while the question stood. Held by the shared card now, so no door can leave it out. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { AskCard } from './AskCard'

afterEach(cleanup)
const t = (id: string) => screen.getByTestId(id)
const tab = (shiftKey = false) => fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey })   // false: the browser's own step is stopped
function mount(portal = false) {
  render(<div className="bidsheet" data-stand-in="">
    <button type="button" data-testid="behind">Post out</button>
    <AskCard at={null} onCancel={() => {}} portal={portal} testid="ask" label="Delete Ranger?" question="Delete Ranger?">
      <button type="button" disabled data-testid="off">Not now</button>
      <button type="button" data-testid="go">Delete</button>
      {/* eslint-disable-next-line react-doctor/no-autofocus -- a question card's safe answer holds the keys, as the app's do */}
      <button type="button" data-testid="stay" autoFocus>Cancel</button>
    </AskCard>
  </div>)
}
it.each([false, true])('Tab and Shift+Tab go round its answers and never out of it (drawn over the rest: %s)', portal => {
  mount(portal)
  expect(document.activeElement).toBe(t('stay'))
  expect(tab()).toBe(false)
  expect(document.activeElement).toBe(t('go'))
  expect(tab()).toBe(false)
  expect(document.activeElement).toBe(t('stay'))
  expect(tab(true)).toBe(false)
  expect(document.activeElement).toBe(t('go'))
  expect(tab(true)).toBe(false)
  expect(document.activeElement).toBe(t('stay'))
})
it('other keys are left alone', () => {
  mount()
  expect(fireEvent.keyDown(document.activeElement!, { key: 'Enter' })).toBe(true)
  expect(document.activeElement).toBe(t('stay'))
})
