// @vitest-environment jsdom
/* WHICH THINGS ARE WINDOWS (his D4790: a window just opened ignores a finger's tap for half a second; ui/opened.ts). Everything the app's table says
   can stand over a page (ui/layers.ts STANDS, which layertable.test.ts holds to the stylesheets) is a window unless opened.ts says why not: so a
   thing added to the table tomorrow is covered, and a reason kept for a thing that has left the table fails here. What the rule DOES is pressed in
   leavewar/justopened.test.tsx. */
import { describe, expect, it } from 'vitest'
import { STANDS } from './layers'
import { NOT_A_WINDOW, WINDOWS } from './opened'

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
