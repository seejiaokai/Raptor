// @vitest-environment jsdom
/* A DOUBLE TAP ON ANY OTHER WINDOW'S CLOSING BUTTON OPENS NOTHING BEHIND IT ([LW-DOUBLETAP-OTHER-WINDOWS] — the code read's
   F1 of the night of 6 Nov 26, `docs/handpass/parts/lw1106/read-code.md`). The guard of `doubletap.test.tsx` was armed only
   when the one-day window or the drag window closed; the person window, ⚙ Settings, the event window, the counter form, the
   Events list, the Manning sheet, the OIL tracker and the event box close the same way over the same grid, and a finger's
   second tap a moment later fell through to the day, the name or the chip where the button had stood. The SAME guard now
   arms when any of them closes by a press inside it — the same place (32 px), the same moment (600 ms), the same things let
   through (a tap elsewhere, a mouse's single click, a key, a window closed by a key or by a tap outside it). Red first. */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { INPUTS } from '../../engine/inputs'
import { initStore, lwHistInit, setRole } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { memoryBackend } from '../state/storage'
import { atOneMoment, elevenCounters, hasStood, ownClock } from '../testkit'
import { askLw } from './lwnav'
import { Matrix } from './Matrix'

/* the time between two taps is the test's own, never the machine's (testkit `ownClock`) */
const { wait, pass } = ownClock()
/* THE WINDOW HAS STOOD HALF A SECOND BEFORE HE PRESSES IN IT (his D4790, 29 Dec 26: one just opened ignores a finger's tap; ui/opened.ts): drawn,
   then the clock alone moves. The time between the tap that closes it and the tap after is what these tests are about, and is left as it was */
const stood = () => hasStood(pass)
const ISNAP = JSON.stringify(INPUTS)
const CELL = 'cell-asics-2026-01-29'
const picker = () => screen.queryByTestId('bid-picker')
/* a finger's tap: its press (a touch) and then its click — at one moment on the clock, whatever the machine's speed
   (testkit `atOneMoment`) */
const tap = (el: Element, x = 10, y = 10) => atOneMoment(() => {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 3, pointerType: 'touch', button: 0, clientX: x, clientY: y }))
  fireEvent.click(el, { detail: 1, clientX: x, clientY: y })
})
/* a mouse's click: its press and then its click, `detail` the browser's count — at one moment, as a tap */
const mouse = (el: Element, detail: number, x = 10, y = 10) => atOneMoment(() => {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y }))
  fireEvent.click(el, { detail, clientX: x, clientY: y })
})
/* the second tap, where the first one landed: a day's cell behind the window that just closed */
const second = (what: string) => {
  tap(screen.getByTestId(CELL))
  expect(picker(), `${what}: the second tap opens no window behind it`).toBeNull()
}
const settings = () => {
  act(() => askLw({ kind: 'settings' }))
  expect(screen.getByTestId('settings-sheet')).toBeTruthy()
}

beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  initStore(memoryBackend()); lwHistInit(); setRole('admin'); setLwOnScreen(true)
  elevenCounters()   // the Manning sheet opens from a counter's name; the app starts with none (D669)
  /* jsdom draws nothing: the grid's press machine asks what is under a finger */
  if (typeof document.elementFromPoint !== 'function') (document as any).elementFromPoint = () => null
})
afterEach(() => { INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i)) })

describe('a double tap on another window\'s closing button ([LW-DOUBLETAP-OTHER-WINDOWS])', () => {
  it('the person window\'s ✕', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('person-asics')[0]!)
    await stood()
    expect(screen.getByTestId('person-window')).toBeTruthy()
    tap(screen.getByTestId('pw-close'))
    expect(screen.queryByTestId('person-window')).toBeNull()
    second('the person window')
  })

  it('⚙ Settings\' ✕', async () => {
    render(<Matrix />)
    settings()
    await stood()
    tap(screen.getByTestId('settings-close'))
    expect(screen.queryByTestId('settings-sheet')).toBeNull()
    second('Settings')
  })

  it('⚙ Settings\' "Rearrange the grid", which closes it onto the grid', async () => {
    render(<Matrix />)
    settings()
    await stood()
    tap(screen.getByTestId('settings-rearrange'))
    expect(screen.queryByTestId('settings-sheet')).toBeNull()
    tap(screen.getAllByTestId('person-asics')[0]!)
    expect(screen.queryByTestId('person-window'), 'no figures opened behind it').toBeNull()
  })

  it('the event window\'s ✕', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('event-0-2026-01-05'))
    await stood()
    expect(screen.getByTestId('event-sheet')).toBeTruthy()
    tap(screen.getByTestId('event-cancel'))
    expect(screen.queryByTestId('event-sheet')).toBeNull()
    second('the event window')
  })

  it('the event window\'s Save, and then its Delete', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('event-0-2026-01-05'))
    await stood()
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Range day' } })
    tap(screen.getByTestId('event-apply'))
    expect(screen.queryByTestId('event-sheet'), 'saved and closed').toBeNull()
    second('the event window\'s Save')
    /* past the moment, the saved event opened again through its box's Edit, and deleted by a finger */
    await wait(650)
    fireEvent.click(screen.getByTestId('event-0-2026-01-05'))
    fireEvent.click(screen.getByTestId('event-peek-edit'))
    expect(screen.getByTestId('event-sheet')).toBeTruthy()
    await wait(650)
    tap(screen.getByTestId('event-delete'))
    expect(screen.queryByTestId('event-sheet'), 'deleted and closed').toBeNull()
    second('the event window\'s Delete')
  })

  /* THE SAME ON A SLOW MACHINE (the gates of 28 Nov 26, pull request 861: GitHub's busy runner took past 1 s between the
     Save's press and the window's close, so the guard did not arm and the test above failed on the machine's speed). The
     machine's slowness is played here by a clock that leaps 1.2 s at every reading; a tap stays one moment all the same
     (testkit `atOneMoment`), so the guard is judged on what the person did, never on how long jsdom took to draw. Red
     first: without it this failed with GitHub's very words. */
  it('the event window\'s Save on a slow machine — the clock leaping 1.2 s at each reading', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('event-0-2026-01-05'))
    await stood()
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Range day' } })
    const real = performance.now
    let at = real.call(performance)
    performance.now = () => (at += 1200)
    try {
      tap(screen.getByTestId('event-apply'))
      expect(screen.queryByTestId('event-sheet'), 'saved and closed').toBeNull()
    } finally { performance.now = real }
    second('the event window\'s Save, on a slow machine')
  })

  it('the counter form\'s ✕, and its Cancel', async () => {
    render(<Matrix />)
    settings()
    fireEvent.click(screen.getByTestId('counter-add'))
    await stood()
    expect(screen.getByTestId('counter-form')).toBeTruthy()
    tap(screen.getByTestId('cform-close'))
    expect(screen.queryByTestId('counter-form')).toBeNull()
    second('the counter form\'s ✕')
    await wait(650)
    settings()
    fireEvent.click(screen.getByTestId('counter-add'))
    await stood()
    tap(screen.getByTestId('cform-cancel'))
    expect(screen.queryByTestId('counter-form')).toBeNull()
    second('the counter form\'s Cancel')
  })

  it('the counter form\'s Delete (a counter opened from its Manning sheet)', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('manning-info-sets'))
    fireEvent.click(screen.getByTestId('counter-edit-open'))
    await stood()
    expect(screen.getByTestId('counter-form')).toBeTruthy()
    /* "Delete counter" asks once (D677): its first press arms it, its second deletes and closes */
    fireEvent.click(screen.getByTestId('cform-delete'))
    if (screen.queryByTestId('counter-form')) tap(screen.getByTestId('cform-delete'))
    expect(screen.queryByTestId('counter-form'), 'deleted and closed').toBeNull()
    second('the counter form\'s Delete')
  })

  it('the counter form\'s Save (a counter opened from its Manning sheet, renamed)', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('manning-info-sets'))
    fireEvent.click(screen.getByTestId('counter-edit-open'))
    await stood()
    fireEvent.change(screen.getByTestId('cform-name'), { target: { value: 'CREW SETS 2' } })
    tap(screen.getByTestId('cform-save'))
    expect(screen.queryByTestId('counter-form'), 'saved and closed').toBeNull()
    second('the counter form\'s Save')
  })

  it('the Events list\'s ✕', async () => {
    render(<Matrix />)
    settings()
    fireEvent.click(screen.getByTestId('settings-events'))
    await stood()
    expect(screen.getByTestId('events-sheet')).toBeTruthy()
    tap(screen.getByTestId('events-close'))
    expect(screen.queryByTestId('events-sheet')).toBeNull()
    second('the Events list')
  })

  it('the Manning sheet\'s ✕', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('manning-info-sets'))
    await stood()
    expect(screen.getByTestId('manning-sheet')).toBeTruthy()
    tap(screen.getByTestId('manning-info-close'))
    expect(screen.queryByTestId('manning-sheet')).toBeNull()
    second('the Manning sheet')
  })

  it('the OIL tracker\'s ✕', async () => {
    render(<Matrix />)
    act(() => askLw({ kind: 'oil' }))
    await stood()
    expect(screen.getByTestId('oil-sheet')).toBeTruthy()
    tap(screen.getByTestId('oil-close'))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    second('the OIL tracker')
  })

  it('the event box\'s Edit — a press inside the box that takes it away', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('event-0-2026-01-01'))
    await stood()
    expect(screen.getByTestId('event-peek')).toBeTruthy()
    tap(screen.getByTestId('event-peek-edit'))
    expect(screen.queryByTestId('event-peek')).toBeNull()
    second('the event box')
  })

  /* what the built guard lets through, it lets through here too */
  it('a finger\'s quick tap on another day, away from the ✕, opens it', async () => {
    render(<Matrix />)
    settings()
    await stood()
    tap(screen.getByTestId('settings-close'))
    tap(screen.getByTestId(CELL), 200, 300)
    expect(picker()).toBeTruthy()
  })

  it('a mouse\'s single click on a day at once after the ✕ opens it; its double click\'s second click does not', () => {
    render(<Matrix />)
    settings()
    mouse(screen.getByTestId('settings-close'), 1)
    mouse(screen.getByTestId(CELL), 2)
    expect(picker(), 'the double click\'s second click').toBeNull()
    settings()
    mouse(screen.getByTestId('settings-close'), 1)
    mouse(screen.getByTestId(CELL), 1)
    expect(picker(), 'a desktop\'s quick next click').toBeTruthy()
  })

  it('a window closed by Escape leaves no press to guard: a tap at once opens', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('person-asics')[0]!)
    await stood()
    tap(screen.getByTestId('pw-name'))   // a press inside the window, at the old spot
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('person-window')).toBeNull()
    tap(screen.getByTestId(CELL))
    expect(picker()).toBeTruthy()
  })

  it('a tap after the moment opens as ever', async () => {
    render(<Matrix />)
    settings()
    await stood()
    tap(screen.getByTestId('settings-close'))
    await wait(650)
    tap(screen.getByTestId(CELL))
    expect(picker()).toBeTruthy()
  })

  /* the event box closed by a press OUTSIDE it (on the grid) is the grid's own press — the built guard's N1: the day
     tapped is opened, never eaten */
  it('the event box closed by a tap on a day: that day opens', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('event-0-2026-01-01'))
    expect(screen.getByTestId('event-peek')).toBeTruthy()
    tap(screen.getByTestId(CELL))
    expect(screen.queryByTestId('event-peek')).toBeNull()
    expect(picker()).toBeTruthy()
  })
})

/* THE FIX ROUND (11 Nov 26 — the two blind reads of the widened guard). A window that goes WITHOUT a press just before it
   leaves no place to guard: the event box closed by Escape, a scroll or a resize after an earlier press inside it armed the
   guard at that old press (F1 — its Escape is caught on `window`, so the key's own reset never ran), and so did any window
   closed by something other than a press while the last press, however old, was inside a window (F4). */
const openBox = () => {
  fireEvent.click(screen.getByTestId('event-0-2026-01-01'))
  return screen.getByTestId('event-peek')
}
const press = (el: Element, type: string, x = 10, y = 10) =>
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 3, pointerType: 'touch', button: 0, clientX: x, clientY: y }))
const opens = (what: string) => {
  tap(screen.getByTestId(CELL))
  expect(picker(), `${what}: the tap on the day is his — it opens`).toBeTruthy()
}

describe('a window that went without a press arms nothing (the fix round, F1 and F4)', () => {
  it('the event box: a touch inside it, then Escape — a tap at once at that place opens the day', async () => {
    render(<Matrix />)
    const box = openBox()
    await stood()
    tap(box)
    expect(screen.getByTestId('event-peek'), 'a tap inside leaves it open').toBeTruthy()
    fireEvent.keyDown(box, { key: 'Escape' })
    expect(screen.queryByTestId('event-peek')).toBeNull()
    opens('after Escape')
  })

  it('…then a scroll closes it — the same', async () => {
    render(<Matrix />)
    const box = openBox()
    await stood()
    tap(box)
    fireEvent.scroll(window)
    expect(screen.queryByTestId('event-peek')).toBeNull()
    opens('after a scroll')
  })

  it('…then a resize closes it — the same', async () => {
    render(<Matrix />)
    const box = openBox()
    await stood()
    tap(box)
    fireEvent(window, new Event('resize'))
    expect(screen.queryByTestId('event-peek')).toBeNull()
    opens('after a resize')
  })

  it('…and the same when the press inside was made more than 600 ms before the scroll', async () => {
    render(<Matrix />)
    const box = openBox()
    await stood()
    tap(box)
    await wait(650)
    fireEvent.scroll(window)
    expect(screen.queryByTestId('event-peek')).toBeNull()
    opens('after an old press and a scroll')
  })

  /* F4: a finger put ON the box that became a swipe — the browser takes the touch over (pointercancel), the page scrolls
     and the box goes */
  it('a press on the event box that became a swipe: the day under it, tapped at once, opens', async () => {
    render(<Matrix />)
    const box = openBox()
    await stood()
    press(box, 'pointerdown')
    press(box, 'pointercancel')
    fireEvent.scroll(window)
    expect(screen.queryByTestId('event-peek')).toBeNull()
    opens('after the swipe')
  })

  /* F4, the cancelled touch by itself (the test above is also held by the box's own scroll close): a finger put on a
     window that the browser took over, and the window then gone without a press, within the second */
  it('a touch on a window the browser took over (pointercancel), the window then closed without a press: the day opens', async () => {
    render(<Matrix />)
    act(() => askLw({ kind: 'oil' }))
    await stood()
    const sheet = screen.getByTestId('oil-sheet')
    press(sheet, 'pointerdown')
    press(sheet, 'pointercancel')
    act(() => askLw({ kind: 'grid' }))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    opens('after a cancelled touch')
  })

  /* …but only THAT touch is forgotten (the narrow read of the fix round): one finger rests on the screen and the browser
     takes it over for a scroll while ANOTHER finger taps the ✕ — the ✕ press is still the press that closed the window */
  it('another finger the browser took over (a pointercancel for another pointer) does not forget the ✕ press: the second tap is still swallowed', async () => {
    render(<Matrix />)
    act(() => askLw({ kind: 'oil' }))
    await stood()
    const x = screen.getByTestId('oil-close')
    press(x, 'pointerdown')
    x.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 9, pointerType: 'touch' }))
    fireEvent.click(x, { detail: 1, clientX: 10, clientY: 10 })
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    second('the ✕ pressed while another finger was taken over')
  })

  /* F4: an OLD press inside a window, and the window then closed by something that is no press (here the top row's ask
     for the grid, which takes the OIL tracker down) */
  it('a press inside a window 1.2 s ago, the window then closed without a press: a tap at that place opens the day', async () => {
    render(<Matrix />)
    let t = 5000
    const now = vi.spyOn(performance, 'now').mockImplementation(() => t)
    try {
      act(() => askLw({ kind: 'oil' }))
      await stood()
      t += 600            // (this test's own clock: the window has stood half a second on it too)
      tap(screen.getByTestId('oil-sheet'))
      t += 1200
      act(() => askLw({ kind: 'grid' }))
      expect(screen.queryByTestId('oil-sheet')).toBeNull()
      opens('after the window went by itself')
    } finally { now.mockRestore() }
  })

  /* …and the real protection stays: the ✕ held 1.2 s and then let go still closes the window by that press — the time
     counts from the release */
  it('the ✕ held 1.2 s, then released: the second tap at once is still swallowed', async () => {
    render(<Matrix />)
    let t = 5000
    const now = vi.spyOn(performance, 'now').mockImplementation(() => t)
    try {
      fireEvent.click(screen.getAllByTestId('person-asics')[0]!)
      await stood()
      t += 600            // (this test's own clock: the window has stood half a second on it too)
      const x = screen.getByTestId('pw-close')
      press(x, 'pointerdown')
      t += 1200
      press(x, 'pointerup')
      fireEvent.click(x, { detail: 1, clientX: 10, clientY: 10 })
      expect(screen.queryByTestId('person-window')).toBeNull()
      second('the ✕ held, then released')
    } finally { now.mockRestore() }
  })
})

/* PROMISED, NOW HELD (the fix round, F3): what the guard's comment says of two windows up at once, of one window handing
   over to the next, and of a Save that keeps its window open */
describe('two windows, a hand-over and a refused save (the fix round, F3)', () => {
  it('the person window stays up while ⚙ Settings closes by its ✕: the second tap there is swallowed, a press on the person window answers', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('person-asics')[0]!)
    settings()
    await stood()
    tap(screen.getByTestId('settings-close'))
    expect(screen.queryByTestId('settings-sheet')).toBeNull()
    expect(screen.getByTestId('person-window'), 'the person window stays').toBeTruthy()
    second('Settings closed beside the person window')
    tap(screen.getByTestId('pw-close'))
    expect(screen.queryByTestId('person-window'), 'a press on the person window right after answers').toBeNull()
  })

  it('…and a tap on a day 60 px away opens it', async () => {
    render(<Matrix />)
    fireEvent.click(screen.getAllByTestId('person-asics')[0]!)
    settings()
    await stood()
    tap(screen.getByTestId('settings-close'))
    tap(screen.getByTestId(CELL), 70, 10)
    expect(picker()).toBeTruthy()
  })

  /* ANOTHER ANSWER SINCE HIS D4790 (29 Dec 26; told to him, D4503), in this test and the next. Before: the new window's own button, pressed the instant
     the window came at that place, answered ("a hand-over costs nothing": the GRID's guard eats nothing on the new window, which still holds). Now
     the window just opened ignores a finger's tap for half a second, and its button answers after it */
  it('a hand-over costs the grid\'s guard nothing: Settings → "＋ Counter", the counter form\'s own button pressed at once presses nothing (D4790), and after half a second answers', async () => {
    render(<Matrix />)
    settings()
    await stood()
    tap(screen.getByTestId('counter-add'))
    expect(screen.getByTestId('counter-form')).toBeTruthy()
    tap(screen.getByTestId('cform-cancel'))
    expect(screen.queryByTestId('counter-form'), 'the form has only just come').toBeTruthy()
    await stood()
    tap(screen.getByTestId('cform-cancel'))
    expect(screen.queryByTestId('counter-form'), 'its Cancel answered').toBeNull()
  })

  it('…the event box\'s Edit → the event window\'s first button pressed at once presses nothing (D4790), and after half a second answers', async () => {
    render(<Matrix />)
    openBox()
    await stood()
    tap(screen.getByTestId('event-peek-edit'))
    expect(screen.getByTestId('event-sheet')).toBeTruthy()
    tap(screen.getByTestId('event-edit-types'))
    expect(screen.queryByTestId('event-types-sheet'), 'the event window has only just come').toBeNull()
    await stood()
    tap(screen.getByTestId('event-edit-types'))
    expect(screen.getByTestId('event-types-sheet'), 'its first button answered').toBeTruthy()
  })

  it('an event Save refused keeps its window open and arms nothing', async () => {
    render(<Matrix />)
    /* an empty Event cell: the window opens with nothing picked, so its Save is refused ("Pick a preset, or type a name.") */
    fireEvent.click(screen.getByTestId('event-0-2026-01-05'))
    await stood()
    tap(screen.getByTestId('event-apply'))
    expect(screen.getByTestId('event-sheet'), 'refused: the window stays').toBeTruthy()
    expect(screen.getByTestId('event-problem')).toBeTruthy()
    opens('after a refused Save')
  })

  it('a counter Save that cannot go through (no name yet) keeps its window open and arms nothing', async () => {
    render(<Matrix />)
    settings()
    fireEvent.click(screen.getByTestId('counter-add'))
    await stood()
    tap(screen.getByTestId('cform-save'))
    expect(screen.getByTestId('counter-form'), 'not saved: the window stays').toBeTruthy()
    opens('after a Save that did not go through')
  })
})

/* THE TOP BAR IS NEVER THE GRID'S (D1984), AND A TAP OF ITS OWN ON THE BELL WORKS AT ONCE. The Events list takes the page away, so the second tap of a double tap
   on its ✕ is the question cards' to eat, 24 px and half a second; a first press on the bell outside those is nobody's but his. The bell is a stand-in with
   the bar's own classes. */
describe('the Events list\'s ✕, then a first press on the bell', () => {
  it.each([['at the same place, more than half a second later', 10, 520], ['40 px away, at once', 50, 0]] as const)('%s: it works at once', async (_says, x, ms) => {
    render(<><div className="topbar lw-top"><button className="bellbtn" data-testid="test-bell">Notifications</button></div><Matrix /></>)
    settings()
    fireEvent.click(screen.getByTestId('settings-events'))
    await stood()
    const bell = screen.getByTestId('test-bell'), rang = vi.fn()
    bell.addEventListener('click', rang)
    const full = (el: Element, id: number, at: number) => {
      const p = { pointerType: 'touch', pointerId: id, isPrimary: true, button: 0, clientX: at, clientY: 10 }
      fireEvent.pointerDown(el, p); fireEvent.pointerUp(el, p); fireEvent.click(el, { detail: 1, clientX: at, clientY: 10 })
    }
    full(screen.getByTestId('events-close'), 7, 10)
    expect(screen.queryByTestId('events-sheet')).toBeNull()
    if (ms) await wait(ms)
    full(bell, 8, x)
    expect(rang).toHaveBeenCalledTimes(1)
  })
})
