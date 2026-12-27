/* EVERYTHING THAT OPENS IS HELD TO THE ONE PROMISE, BY ITS NAME, NOT PAIR BY PAIR (chat 530, 23 Dec 26; his D2112, D4258, D641): one Escape
   closes one thing, the newest he can see, and that thing is the one drawn in front, also after leaving the page and coming back.
   Why this and not more pairs: the fault came back after every cure because each cure was a pair, and there are as many pairs as things times
   things. The app's one list (ui/sheetfocus.ts) has one rule for every pair, proved alone in ui/escabove.test.tsx. What is left to prove of
   each THING is that it stands in that list. So each is opened beside ONE other, the Calendar window, which floats over every page and can be
   opened after anything: in both orders, and across a visit to another page.
   NOTHING IS LISTED HERE. The things come from the tables the guard rail's kit already keeps whole (msq-guard-testkit.ts OPEN, SHOWN and
   TRK_OPENERS, held whole by ui/msq-guard-rollcall.test.ts): a window added there is held to the promise with no line to add. What opens and
   is nothing Escape closes is named by the test file that asks (`none`), with what it is; such a name fails the day the thing joins. */
import { afterAll, describe, expect, it } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { $, app, doing, escape, tid } from './msq-guard-testkit'
import { setDaysWin } from '../ui/pops'
import { bringForward } from '../ui/winorder'
import { CURPAGE, setPage } from '../state/view'
import { _escFront, _escSeen } from '../ui/sheetfocus'
import { blocks, frameOf, partAt, standsAt } from '../ui/layers'

/** `who`: signed in from the start, where its opener would sign him in, which closes everything. `goes`: drawn with the Calendar window, whose
 *  close closes it too — what it is */
export interface Door { who?: 'hunter' | 'ranger' | 'saber'; goes?: string; open: () => Promise<void> }
const calendar = () => doing(() => { setDaysWin('2026-07-01'); bringForward('days') })
const cal = () => tid('win-days')
const inList = (b: HTMLElement | null) => !!b && _escSeen().some(x => x.box === b)
/** what he sees: the newer drawn over the older. A row of a page has no layer of its own, and what is inside another thing goes with it */
function eye(older: HTMLElement, newer: HTMLElement) {
  if (_escSeen().some(x => x.inPlace && (x.box === older || x.box === newer))) return
  expect([!!frameOf(older), !!frameOf(newer)], 'the list knows the layer of both').toEqual([true, true])
  /* …compared as a browser compares, at the outermost place where the boxes round the two part */
  const at = partAt(newer, older)
  if (at) expect(standsAt(at[0])!, 'the newer is drawn over the older').toBeGreaterThan(standsAt(at[1])!)
}

/** `none`: opens, and is nothing Escape closes. `stay`: some of those that must still be up after a visit to another page, so that half is
 *  never asked of nothing */
export function holdToThePromise(things: Record<string, Door>, none: Record<string, string> = {}, stay: string[] = []) {
  const stayed = new Set<string>()
  describe.each(Object.entries(things).filter(([k]) => !(k in none)))('%s, beside the Calendar window', (name, t) => {
    it('opened AFTER it: in the list, drawn over it, and Escape closes it alone', async () => {
      await app(t.who ?? 'hunter'); await calendar(); await t.open()
      const mine = _escFront()
      expect(!!mine && mine !== cal(), 'it is in the app\'s one list: join it (ui/sheetfocus.ts), or say here what it is').toBe(true)
      expect(inList(cal()), 'the premise: the Calendar is still up (its opener signs somebody in? say `who`)').toBe(true)
      eye(cal()!, mine!)
      await escape()
      expect([inList(mine), inList(cal())]).toEqual([false, true])
    })
    it('opened BEFORE it: the Calendar is drawn over it and closes first, then it', async () => {
      await app(t.who ?? 'hunter'); await t.open()
      const mine = _escFront()!
      await calendar()
      expect(_escFront(), 'the Calendar, the newer, is in front').toBe(cal())
      expect(inList(mine), 'the premise: it is still up').toBe(true)
      eye(mine, cal()!)
      await escape()
      expect([!!cal(), inList(mine)]).toEqual([false, !t.goes])
      if (t.goes) return
      await escape()
      expect(inList(mine)).toBe(false)
    })
    /* WHAT DRAWS A SHADE KEEPS TAB AND GIVES THE KEYS BACK (the design guide's keyboard rules; walks W1 E-03, W2 E-10, W3, 23 Dec 26); what leaves
       the page working (his D641) keeps none. Which of the two it is, is the shade it draws (ui/layers.ts blocks), said nowhere here */
    it('Tab: kept inside where it draws a shade, and the keys back where they were; left alone where the page works', async () => {
      await app(t.who ?? 'hunter')
      const was = () => $('#burger')!
      await act(async () => { was().focus() })
      await t.open()
      const front = _escFront()!, x = _escSeen().find(e => e.box === front)!
      if (x.inPlace) return
      const tab = async (from: HTMLElement, shiftKey = false) => { let left = true; await act(async () => { from.focus(); left = fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey }) }); return left }
      if (!blocks(front)) { if (front.matches('.floatwin, .availwin, .chgwin')) expect(await tab(was()), 'the page works: the step is the browser\'s').toBe(true); return }
      for (const back of [false, true]) {
        /* (a Leave War window hears Tab by its own listener, in the same way) */
        await tab(was(), back)
        expect(front.contains(document.activeElement), 'from the page behind, Tab comes into it').toBe(true)
        const stops = [...front.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(n => !(n as HTMLButtonElement).disabled)
        for (const n of [stops[0], stops.at(-1)]) if (n) { await tab(n, back); expect(front.contains(document.activeElement), 'and never leaves it').toBe(true) }
      }
      await escape()
      if (inList(front)) return
      expect(document.activeElement, 'closed: the keys are not lost').not.toBe(document.body)
    })
    /* (one whose box is drawn afresh, on the other page or coming back, is the newest again, and is drawn so: the input window is the
       schedule's blocking form away from the Inputs page) */
    it.each([['after it', true], ['before it', false]] as const)('up across a visit to Help and back, opened %s: the front one is still what he sees in front, and closes alone', async (_order, after) => {
      await app(t.who ?? 'hunter'); if (after) await calendar()
      await t.open()
      const mine = _escFront()!, page = CURPAGE
      if (!after) await calendar()
      const before = _escFront()
      await doing(() => setPage('help'))
      const there = _escFront()
      expect(!!there, 'on the other page the Calendar is up at least').toBe(true)
      if (there !== cal()) eye(cal()!, there!)
      await doing(() => setPage(page))
      if (inList(mine)) { stayed.add(name); expect(_escFront(), 'the order is as he left it').toBe(before) }
      const front = _escFront()!, week = cal(), other = front === week ? (inList(mine) ? mine : null) : week
      expect(inList(week), 'the premise: the Calendar is up').toBe(true)
      if (other) eye(other, front)
      await escape()
      expect([inList(front), other && !t.goes ? inList(other) : true]).toEqual([false, true])
    })
  })
  if (Object.keys(none).length) it.each(Object.entries(none))('%s is nothing Escape closes: %s', async name => {
    await app(things[name]!.who ?? 'hunter')
    const before = new Set(_escSeen().map(x => x.box))
    await things[name]!.open()
    expect(_escSeen().map(x => x.box).filter(b => !before.has(b) && b !== cal()), 'it has joined the list: take its name out').toEqual([])
  })
  afterAll(() => { expect(stay.filter(n => !stayed.has(n)), 'still up after the visit, and asked').toEqual([]) })
}
