// @vitest-environment jsdom
/* A DATE, A LEAVE AND ITS HALF, AND HOURS STAY WHOLE AT A LINE'S END (the fit walks of 25 Dec 26: "Open his 24 / Jul", "LL / (AM)" and "10:00– / 11:00"
   on a phone 402 and 360 wide). Where each such line is drawn, those pieces stand in a span that never breaks; the words themselves are as
   they were, ordinary spaces and all, so a copy or a search finds "24 Jul". What a browser does with the span: the stylesheet, below. */
import { readFileSync } from 'node:fs'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { app, doing, guardTeardown, settle } from '../test-support/msq-guard-testkit'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { notify, writeInputs } from '../state/store'
import { CHGWIN, setChgWin, setPage } from '../state/view'
import { changeAbsenceById, openDates, placeApproved, recordsAt } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { ApprovalsPage } from '../leavewar/ui/ApprovalsPage'
import { SaidNote } from '../leavewar/ui/BlockedNote'
import { Matrix } from '../leavewar/ui/Matrix'
import { openChanges } from './changesopen'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(async () => { document.elementFromPoint = pointed; cleanup(); await guardTeardown() })
const R = 'bane', D = (n: number) => `2026-07-${n}`
const el = (id: string) => screen.getByTestId(id), click = (id: string) => fireEvent.click(el(id))
const whole = (n: Element) => [...n.querySelectorAll('.keep-whole')].map(x => x.textContent)
const REASON = 'Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused.'
const PIECES = ['24 Jul', 'LL (AM)', '10:00–11:00']

function leave(name: string, d: number, s: number, e: number) {
  expect(placeApproved([{ personId: R, date: D(29) }], 'LL', { remarks: name }).approved).toBe(1)
  expect(writeInputs(() => { const x = leaveInputsAt(R, D(29)).find(q => String(q.remarks) === name) as any; delete x.half; delete x.endDate; x.date = `Jul ${d}`; x.allday = false; x.s = s; x.e = e })).toBe(true)
}
const refuse = (name: string, d: number, to: 'refused' | 'pending' = 'refused') => expect(changeAbsenceById(R, D(d), String(leaveInputsAt(R, D(d)).find(q => String(q.remarks) === name)!.iid), to)).toBeNull()
/* "Dentist" refused, or waiting, beside "Bank" approved, on the 24th */
function pair(to: 'refused' | 'pending' = 'refused') {
  signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  leave('Dentist', 24, 480, 540); leave('Bank', 24, 600, 660); refuse('Dentist', 24, to)
  act(() => { notify() })
}

describe('the pieces, and the words around them unchanged', () => {
  it.each([
    ['Open his 9–11 Nov and delete the refused LL (AM) and OL (PM).', ['9–11 Nov', 'LL (AM)', 'OL (PM)']],
    ['ATT C (AM) holds 1 Dec, LL (10:00–11:00) does not', ['ATT C (AM)', '1 Dec', 'LL (10:00–11:00)']],
    ['Blocked: the saved copy of the week of 20 Jul could not be read.', ['20 Jul']],
    ['2 skipped (no bid, or filed on the Inputs page).', []],
  ])('%s', (text, pieces) => {
    const { container } = render(<SaidNote text={text} testid="n" />)
    expect(whole(container)).toEqual(pieces)
    expect(container.textContent).toBe(text)
  })
  it('the span never breaks; in Approvals’ narrow column hours wider than the column still may, or they would run over the buttons', () => {
    const css = (p: string) => readFileSync(p, 'utf8')
    expect(css('src/ui/scheduler/00-foundation-login.css')).toMatch(/\.keep-whole\{white-space:nowrap\}/)
    expect(css('src/leavewar/ui/approvals.css')).toMatch(/\.appr-why \.keep-whole\.hours \{ display: inline-block; max-width: 100%; white-space: normal; \}/)
  })
})

describe('where the lines are drawn', () => {
  it('every amber line of the bid windows, and a change’s words, its from and its to', () => {
    const lines = ['DayList', 'SelectSheet', 'BidPicker', 'BlockedNote'].flatMap(n => [...readFileSync(`src/leavewar/ui/${n}.tsx`, 'utf8').matchAll(/note warn[^>]*>\s*(.{10})/g)].map(m => `${n}: ${m[1]}`))
    expect(lines.length).toBeGreaterThan(6)
    expect(lines.filter(l => !l.endsWith(': <KeepWhole'))).toEqual([])
    const changes = readFileSync('src/ui/ChangesWindow.tsx', 'utf8')
    for (const part of ['text', 'from', 'to']) expect(changes).toContain(`<KeepWhole text={e.${part}} />`)
  })
  it('the day’s list: its stop and its clash line', () => {
    pair(); render(<Matrix />); fireEvent.click(el(`cell-${R}-${D(24)}`))
    click(`dl-refuse-${recordsAt(R, D(24))[0]!.id}`)
    expect(whole(el('daylist-msg'))).toEqual(['24 Jul'])
  })
  it('the day’s list: its clash line, to the man himself', () => {
    pair('pending'); signInAs('ranger'); act(() => { notify() })
    render(<Matrix />); fireEvent.click(el(`cell-${R}-${D(24)}`))
    expect(el('daylist-clash').textContent).toContain('Your LL (AM) bid is still live')
    expect(whole(el('daylist-clash'))).toEqual(['LL (AM)'])
  })
  it('the drag window', () => {
    pair(); render(<Matrix />)
    const at = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }, a = el(`cell-${R}-${D(24)}`)
    document.elementFromPoint = () => a
    act(() => { a.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...at, clientX: 40 })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...at, clientX: 40 })) })
    fireEvent.click(a); click('sel-refuse')
    expect(el('sel-note').textContent).toBe(`1 not changed: ${REASON}`)
    expect(whole(el('sel-note'))).toEqual(PIECES)
  })
  it('the one-day window, a range picked', () => {
    pair(); render(<Matrix />); fireEvent.click(el(`cell-${R}-${D(23)}`))
    click('span-range'); click(`span-day-${D(24)}`); click('decide-refuse')
    expect(el('shift-problem').textContent).toBe(REASON)
    expect(whole(el('shift-problem'))).toEqual(PIECES)
  })
  it('Approvals’ red words, a leave holding the bid’s time', () => {
    pair('pending')
    render(<ApprovalsPage shown />)
    vi.setSystemTime(Date.now() + 2000)   // (the page just opened: its lines have stood their split second before the first press, D4796 as read; leavewar/ui/apprstood.test.tsx)
    fireEvent.click(within(el(`appr-line-${R}`)).getByTestId('appr-approve'))
    expect(el('appr-why').textContent).toBe('LL (AM) holds 24 Jul, so the bid can’t be approved')
    expect(whole(el('appr-why'))).toEqual(['LL (AM)', '24 Jul'])
  })
  it('"Changes", by Item and by Who', async () => {
    await app('saber')
    await doing(() => { expect(openDates('2026-07-01', '2026-07-31')).toBe('set'); leave('Dentist', 17, 480, 540) })
    await doing(() => { refuse('Dentist', 17) })
    await doing(() => { setPage('editsched'); openChanges('week', 'all') }); await settle()
    for (const group of ['item', 'who'] as const) {
      await doing(() => setChgWin({ ...CHGWIN!, group })); await settle()
      for (const h of document.querySelectorAll<HTMLElement>('.chgwin .cw-gh[aria-expanded="false"]')) await doing(() => { h.click() })
      const dated = [...document.querySelectorAll('.chgwin .cw-txt')].filter(n => /\d (Jul|Dec)|\((AM|PM|\d\d:)/.test(n.textContent!))
      expect(dated.length, group).toBeGreaterThan(0)
      for (const n of dated) expect(n.textContent!.replace(/\d{1,2}(–\d{1,2})? Jul|[A-Z]+ \([^)]*\)|\d\d:\d\d–\d\d:\d\d/g, ''), `${group}: ${n.textContent}`).toBe([...n.childNodes].map(left).join(''))
    }
  })
})
/* what of a drawn line stands outside the whole pieces */
function left(n: Node): string {
  if (!(n instanceof Element)) return n.textContent ?? ''
  return n.classList.contains('keep-whole') ? '' : [...n.childNodes].map(left).join('')
}
