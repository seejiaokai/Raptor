// @vitest-environment jsdom
/* A BOX TYPED IN IS NOT WHAT WAS WRITTEN THERE (ui/dayswap.ts typedIn, asWritten; [INTIME-WEEK-STEP-CARET], the redesign of
   26 Dec 26): the same markup handed again still writes the block that holds such a box, and only that block; the box that
   holds the caret is never a reason to write its own block. */
import { describe, it, expect, beforeEach } from 'vitest'
import { swapDay, swapDayAround, swapKidsAround, chunksOf, kidsOfHTML, typedIn, asWritten } from './dayswap'

const box = (k: string, w: string) => `<span contenteditable="true" data-txt="${k}">${w}</span>`
const day = (a = '08:00', b = 'NOTE') =>
  `<section class="day" data-day="6"><div class="day-head">${box('dh:6', 'HEAD')}</div>`
  + `<div class="day-body"><div class="dsec" data-secmove="6.duty">${box('dr:6.0.0.str', a)}${box('dr:6.0.0.end', '18:00')}</div>`
  + `<div class="dsec" data-secmove="6.notes">${box('dn:6.0', b)}</div></div></section>`
const panel = (a = '08:00', b = 'NOTE') => `<div class="sb-sec" data-secmove="6.duty"><input data-bfld="dr:6.0.0.str" value="${a}"></div><div class="sb-sec" data-secmove="6.notes"><textarea data-bfld="dn:6.0">${b}</textarea></div>`

let root: HTMLElement
beforeEach(() => { document.body.innerHTML = '<div class="week"></div>'; root = document.querySelector('.week')! })
const mount = (html: string) => { root.innerHTML = html; return root.firstElementChild! }
const q = (s: string) => root.querySelector(s) as HTMLElement

describe('swapDay: the same markup again', () => {
  it('a box typed in: its block is written again with the words it was given; the other block and the head keep their nodes', () => {
    const sec = mount(day()), prev = chunksOf(sec)
    const duty = q('[data-secmove="6.duty"]'), notes = q('[data-secmove="6.notes"]'), head = q('.day-head'), b = q('[data-txt="dr:6.0.0.str"]')
    b.textContent = '09:00'; typedIn(b)
    expect([asWritten(sec), asWritten(duty), asWritten(notes)]).toEqual([false, false, true])
    const chunks = swapDay(sec, day(), prev)
    expect(q('[data-txt="dr:6.0.0.str"]').textContent).toBe('08:00')
    expect(q('[data-secmove="6.duty"]')).not.toBe(duty); expect(q('[data-secmove="6.notes"]')).toBe(notes); expect(q('.day-head')).toBe(head)
    expect(chunks).toEqual(prev)
    /* the name died with the box: the next drawing of the same markup writes nothing */
    expect(asWritten(sec)).toBe(true)
    const again = q('[data-secmove="6.duty"]'); swapDay(sec, day(), chunks); expect(q('[data-secmove="6.duty"]')).toBe(again)
  })
  it('a box in a block outside the day\'s body (the head) is written again the same way', () => {
    const sec = mount(day()), prev = chunksOf(sec), head = q('.day-head'), b = q('[data-txt="dh:6"]')
    b.textContent = 'TYPED'; typedIn(b); swapDay(sec, day(), prev)
    expect(q('.day-head')).not.toBe(head); expect(q('[data-txt="dh:6"]').textContent).toBe('HEAD')
  })
  it('no box typed in: every node is left alone, as before', () => {
    const sec = mount(day()), prev = chunksOf(sec), duty = q('[data-secmove="6.duty"]')
    q('[data-txt="dr:6.0.0.str"]').classList.add('hl')   // a decoration is no typing
    swapDay(sec, day(), prev); expect(q('[data-secmove="6.duty"]')).toBe(duty)
  })
  it('a block named because a line was taken out of it (the box itself gone) is written again', () => {
    const sec = mount(day()), prev = chunksOf(sec), duty = q('[data-secmove="6.duty"]')
    q('[data-txt="dr:6.0.0.end"]').remove(); typedIn(duty)
    swapDay(sec, day(), prev); expect(q('[data-txt="dr:6.0.0.end"]').textContent).toBe('18:00')
  })
})

describe('swapDayAround: under the caret', () => {
  it('the caret\'s own box, typed in, is no reason to write its block: nothing is written and nothing is owed', () => {
    const sec = mount(day()), prev = chunksOf(sec), duty = q('[data-secmove="6.duty"]'), b = q('[data-txt="dr:6.0.0.str"]')
    b.textContent = '0900'; typedIn(b)
    expect(asWritten(sec, b)).toBe(true)
    const r = swapDayAround(sec, day(), prev, b)
    expect([q('[data-secmove="6.duty"]') === duty, b.isConnected, b.textContent, r.held]).toEqual([true, true, '0900', false])
    /* …and its name stays for the drawing after the caret has left */
    expect(asWritten(sec)).toBe(false)
    swapDay(sec, day(), r.chunks); expect(q('[data-txt="dr:6.0.0.str"]').textContent).toBe('08:00')
  })
  it('a box typed in and left in ANOTHER block is written now; the caret\'s block stands', () => {
    const sec = mount(day()), prev = chunksOf(sec), notes = q('[data-secmove="6.notes"]'), left = q('[data-txt="dr:6.0.0.str"]'), caret = q('[data-txt="dn:6.0"]')
    left.textContent = '09:00'; typedIn(left); caret.textContent = 'TYPING'; typedIn(caret)
    const r = swapDayAround(sec, day(), prev, caret)
    expect(q('[data-txt="dr:6.0.0.str"]').textContent).toBe('08:00')
    expect([q('[data-secmove="6.notes"]') === notes, caret.isConnected, caret.textContent, r.held]).toEqual([true, true, 'TYPING', false])
  })
  it('a box typed in and left in the caret\'s OWN block: the block stands, and is owed', () => {
    const sec = mount(day()), prev = chunksOf(sec), duty = q('[data-secmove="6.duty"]'), left = q('[data-txt="dr:6.0.0.str"]'), caret = q('[data-txt="dr:6.0.0.end"]')
    left.textContent = '09:00'; typedIn(left)
    const r = swapDayAround(sec, day(), prev, caret)
    expect([q('[data-secmove="6.duty"]') === duty, left.textContent, r.held]).toEqual([true, '09:00', true])
    swapDay(sec, day(), r.chunks); expect(q('[data-txt="dr:6.0.0.str"]').textContent).toBe('08:00')
  })
})

describe('swapKidsAround: the board\'s panel under the caret', () => {
  it('a section whose box was typed in and left is written though its markup is the same; the caret\'s section stands', () => {
    root.innerHTML = panel(); const prev = kidsOfHTML(panel())
    const left = q('[data-bfld="dr:6.0.0.str"]') as HTMLInputElement, caret = q('[data-bfld="dn:6.0"]') as HTMLTextAreaElement, notes = q('[data-secmove="6.notes"]')
    left.value = '09:00'; typedIn(left); caret.value = 'TYPING'; typedIn(caret)
    const r = swapKidsAround(root, panel(), prev, caret)
    expect((q('[data-bfld="dr:6.0.0.str"]') as HTMLInputElement).value).toBe('08:00')
    expect([q('[data-secmove="6.notes"]') === notes, caret.value, r.held]).toEqual([true, 'TYPING', false])
  })
})
