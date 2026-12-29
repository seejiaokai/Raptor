// @vitest-environment jsdom
/* WHICH THINGS ARE WINDOWS (his D4790: a window just opened ignores a finger's tap for half a second; ui/opened.ts). Everything the app's table says
   can stand over a page (ui/layers.ts STANDS, which layertable.test.ts holds to the stylesheets) is a window unless opened.ts says why not: so a
   thing added to the table tomorrow is covered, and a reason kept for a thing that has left the table fails here. What the rule DOES is pressed in
   leavewar/justopened.test.tsx. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STANDS } from './layers'
import { escCloses } from './sheetfocus'
import { NOT_A_WINDOW, openedAgain, WINDOWS } from './opened'

const box = (cls: string, attrs: Record<string, string> = {}) => { const n = document.createElement('div'); n.className = cls; for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n }

describe('the windows D4790 reaches', () => {
  it('every reason given for "no window" is for a thing the table still names', () => {
    const names = new Set(STANDS.map(r => r[0]))
    expect(Object.keys(NOT_A_WINDOW).filter(k => !names.has(k))).toEqual([])
    for (const why of Object.values(NOT_A_WINDOW)) expect(why.length).toBeGreaterThan(5)
  })
  it('every window of the Leave War the grid\'s own guard knows (gridguard.ts WINDOW_PRESS) is one, the two bars that join no list among them', () => {
    for (const cls of ['bidsheet', 'bidsheet nonmodal', 'evpeek', 'floatwin lwday', 'flypad', 'flyedit', 'flyedit-strip desk', 'umlist', 'leglist', 'mv-banner', 'appr-slim', 'floatwin dayswin'])
      expect(box(cls).matches(WINDOWS), cls).toBe(true)
  })
  it('…and the app\'s own that come up over it: the Calendar\'s forms, the document viewer, the questions that take the page', () => {
    for (const cls of ['floatwin', 'airpop', 'airpop upconf-pop', 'airpop upconf-pop docconf-pop', 'modal']) expect(box(cls).matches(WINDOWS), cls).toBe(true)
  })
  it('a question card, a menu, a date picker, the bell\'s list and the developer\'s own readout are not', () => {
    for (const cls of ['askcard', 'askcard ac-over', 'sb-moremenu', 'lgmenu', 'dcal-layer', 'bell-list', 'sheet-part', 'qualpop', 'flywork', 'flyedit touch'])
      expect(box(cls).matches(WINDOWS), cls).toBe(false)
    expect(box('floatwin', { 'data-bystander': '' }).matches(WINDOWS)).toBe(false)
  })
})

/* A FRAME ASKED FOR HOLDS THE WINDOW IT IS FOR, AND THE WHOLE PAGE ROUND IT, UNTIL IT COMES. In the app that is some 16 ms; a page that never yields
   draws none, and every window closed there was kept (GitHub's run of 30 Dec 26: leavewar/posting-plan-note.test.ts out of memory at its 25th test) */
describe('a window that leaves before a frame is drawn leaves no frame waiting', () => {
  let waiting: Map<number, FrameRequestCallback>, n = 0
  const frame = () => { const due = [...waiting.values()]; waiting.clear(); for (const fn of due) fn(0) }
  /* (by the one door every window joins by) */
  const joined = (el: HTMLElement, same?: string) => escCloses(() => el, () => {}, null, same ? { same } : {})
  const windowUp = () => { const el = box('bidsheet'); document.body.append(el); return el }
  beforeEach(() => {
    waiting = new Map()
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { waiting.set(++n, fn); return n })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => { waiting.delete(id) })
  })
  afterEach(() => { vi.unstubAllGlobals(); document.body.replaceChildren() })
  it('closed at once; closed between its two frames; and changed for another window where it stood, then closed', () => {
    for (const between of [() => {}, frame, () => openedAgain(document.querySelector('.bidsheet'))]) {
      const el = windowUp(), gone = joined(el)
      between()
      expect(waiting.size, 'the premise: a frame is asked for').toBe(1)
      gone(); el.remove()
      expect(waiting.size).toBe(0)
    }
  })
  it('taken off the page before it says it has gone, and another opens', () => {
    const el = windowUp(); joined(el); el.remove()
    const next = windowUp(), gone = joined(next)
    expect(waiting.size, 'the new one\'s alone').toBe(1)
    gone(); next.remove(); expect(waiting.size).toBe(0)
  })
  it('one that may be drawn again as the same (`same`): none waits while it is away; drawn again at once, it is still seen when a frame comes', () => {
    const el = windowUp(); joined(el, 'panel')(); el.remove()
    expect(waiting.size, 'away').toBe(0)
    const again = windowUp(), gone = joined(again, 'panel')
    expect(waiting.size, 'back: its first sight is still to come').toBe(1)
    frame(); expect(waiting.size, 'the second of the two').toBe(1)
    frame(); expect(waiting.size, 'seen').toBe(0)
    /* …and one already seen asks for no frame when it is drawn again */
    gone(); again.remove()
    const third = windowUp(); joined(third, 'panel')
    expect(waiting.size).toBe(0)
  })
})
