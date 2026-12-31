// @vitest-environment jsdom
/* WHERE THE KEYS REST IN A BOX WHOSE OWN CONTROLS GO, OR GO OUT OF SIGHT (ui/sheetfocus.ts useKeysRest; the redesign of 31 Dec 26). The Holidays form's way out
   of a wait is the one such control; here the rule alone, with a form that stands in for it. In a real browser: e2e/leavewar.spec.ts, the tests named "the keys". */
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useKeysRest, useStands } from './sheetfocus'

afterEach(() => { cleanup(); document.body.innerHTML = '' })

/* a form with a way out that may go, or be out of sight, and a window opened from it */
function Form({ rest = true }: { rest?: boolean }) {
  const [up, setUp] = useState(false), [way, setWay] = useState(true), [seen, setSeen] = useState(true)
  const form = useRef<HTMLDivElement>(null), win = useRef<HTMLDivElement>(null), wayAt = useRef<HTMLButtonElement>(null), save = useRef<HTMLButtonElement>(null)
  useKeysRest(rest ? form : { current: null }, had => (had && (had !== wayAt.current || seen) ? had : save.current))
  useStands(win, up, () => setUp(false))
  return <>
    <div ref={form}>
      <button type="button" data-testid="other" onClick={() => setUp(true)}>another control</button>
      {way && <button ref={wayAt} type="button" data-testid="way" onClick={() => setUp(true)}>the way out</button>}
      <button ref={save} type="button" data-testid="save">Save</button>
    </div>
    {up && <div className="airpop" ref={win}>
      <button type="button" data-testid="made" onClick={() => { setSeen(false); setUp(false) }}>made: its words change, out of sight</button>
      <button type="button" data-testid="refused" onClick={() => { setWay(false); setUp(false) }}>refused: the way out goes</button>
      <button type="button" data-testid="none" onClick={() => setUp(false)}>nothing made</button>
    </div>}
  </>
}
const open = (from = 'way') => { const b = screen.getByTestId(from); act(() => { b.focus(); fireEvent.click(b) }); act(() => { screen.getByTestId('none').focus() }) }
const press = (id: string) => act(() => { fireEvent.click(screen.getByTestId(id)) })
const keys = () => (document.activeElement as HTMLElement).dataset.testid ?? document.activeElement!.tagName

describe('a window opened from a control of a form that says where the keys rest', () => {
  it('closed with nothing changed: back on the control that opened it', () => {
    render(<Form />); open(); press('none')
    expect(keys()).toBe('way')
  })
  it('the control out of sight by then: where the form says, at once', () => {
    render(<Form />); open(); press('made')
    expect(keys()).toBe('save')
  })
  it('the control gone by then: where the form says, never on nothing', () => {
    render(<Form />); open(); press('refused')
    expect(keys()).toBe('save')
  })
  it('another control of the form: itself', () => {
    render(<Form />); open('other'); press('made')
    expect(keys()).toBe('other')
  })
  it('a form that says nothing is as before: on the control, or on nothing once it is gone', () => {
    render(<Form rest={false} />); open(); press('made')
    expect(keys()).toBe('way')
    open(); press('refused')
    expect(keys()).toBe('BODY')
  })
})
