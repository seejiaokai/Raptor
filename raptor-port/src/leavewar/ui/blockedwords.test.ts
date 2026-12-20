import { expect, it, vi } from 'vitest'
import { HOOKS } from '../../engine/hooks'
import { LOCKED_WEEK_NOTE, UNREADABLE_WEEK_NOTE } from '../../engine/publish'
import { stashClear, stashPut, clearPreservedBlob } from '../../engine/weekstash'
import { BOOT_WEEK, CURWEEK } from '../../engine/waves'
import { initStore, loadWeek } from '../../state/store'
import { blockedWords, hearing, unreadableWeekOf, type Refusal } from './blockedwords'

const facts = { span: '10–11 Feb', several: false }
const conflict = { reason: 'conflict', message: 'stale revision for private row', heard: [] }
const changed = 'Blocked: the entries for 10–11 Feb changed. '
const damaged = { heard: [[UNREADABLE_WEEK_NOTE, 'blocked']] }

it('N1 D4271 D4273 says only the public reason, result and remedy', () => {
  const note = (r: Refusal) => blockedWords(r, facts)
  expect(note(conflict)).toBe(changed + 'Nothing was saved. Check with the people affected.')
  expect(blockedWords(conflict, { ...facts, several: true })).toBe(changed + 'Nothing was saved for anyone. Check with the people affected.')
  const denied = 'Blocked: that change is not yours to make. Nothing was saved.'
  expect(note({ ...conflict, reason: 'unauthorized' })).toBe(denied)
  expect(note({ reason: 'invalid', message: 'member-writes-own: private row', heard: [] })).toBe(denied)
  const unknown = 'Blocked: the last check failed for an unknown reason. Nothing was saved. Report it with “Report a problem” on the Help page.'
  const message = "Hex already has OL on 10 Feb — LL can't overlap it"
  const clash = { reason: 'refused', message, heard: [[message, 'warn']] }
  expect(note(clash)).toBe('Blocked: ' + message + '. Nothing was saved. Pick other days.')
  expect(note({ ...clash, message: 'private row' })).toBe(unknown)
  expect(note({ ...clash, heard: [] })).toBe(unknown)
  expect(note({ ...conflict, reason: 'invalid' })).toBe(unknown)
  expect(note({ heard: [[LOCKED_WEEK_NOTE, 'blocked']] })).toBe(LOCKED_WEEK_NOTE)
  expect(note(damaged)).toBe(UNREADABLE_WEEK_NOTE)
  expect(blockedWords(damaged, { ...facts, week: '9 Feb' })).toBe('Blocked: the saved copy of the week of 9 Feb could not be read, so it can’t be edited. Nothing was saved. Report it with “Report a problem” on the Help page.')
})

it('N1 distinguishes lost words from a completed posting and a waiting close', () => {
  expect(blockedWords(conflict, { ...facts, remark: 'remark' })).toBe(changed + 'Your remark wasn’t saved.')
  expect(blockedWords(conflict, { ...facts, remark: 'changes', posting: { who: 'Hex', direction: 'in', date: '10 Feb' } }))
    .toBe(changed + 'Hex’s posting in from 10 Feb went through. Your changes here weren’t saved. Press Post in again to try saving it.')
  expect(blockedWords(damaged, { ...facts, remark: 'remark', posting: { who: 'Hex', direction: 'out', date: '10 Feb' } }))
    .toBe('Blocked: this week’s saved copy could not be read, so it can’t be edited. Hex’s posting out from 10 Feb went through. Your remark wasn’t saved. Press Post out again to try saving it.')
  const exits = {
    x: 'Tap ✕ again to close', esc: 'Press Escape again to close', day: 'Tap the day again to close',
    period: 'Do that again to change period', create: 'Press Create again to go on',
    open: 'Tap Open for bidding again to go on', logout: 'Press Logout again to leave',
  }
  for (const again of Object.keys(exits) as (keyof typeof exits)[]) {
    expect(blockedWords(conflict, { ...facts, remark: 'remark', again }))
      .toBe(changed + 'Your remark wasn’t saved. ' + exits[again] + ' without saving it.')
  }
})

it('N2 holds passing notes and replays in order, restoring the hook even on a throw', () => {
  const toast = vi.spyOn(HOOKS, 'toast').mockImplementation(() => {})
  try {
    const both = () => { HOOKS.toast('first', 'warn'); HOOKS.toast('second', 'blocked', 3); return 42 }
    const h = hearing(both)
    expect(h.out).toBe(42)
    expect(HOOKS.toast).toBe(toast)
    expect(toast).not.toHaveBeenCalled()
    h.say()
    const pair = [['first', 'warn'], ['second', 'blocked', 3]]
    expect(toast.mock.calls).toEqual(pair)
    expect(() => hearing(() => { both(); throw Error('stop') })).toThrow('stop')
    expect(HOOKS.toast).toBe(toast)
    expect(toast.mock.calls).toEqual([...pair, ...pair])
  } finally { toast.mockRestore() }
})

it('N3 D4273 matches the Monday of a damaged week in the stash and when loaded, even across New Year', () => {
  const key = '28/12/2026'
  initStore()
  try {
    stashPut(key, '{"unreadable":true}')
    expect(unreadableWeekOf(['2026-12-27', '2027-01-03'])).toBe('2026-12-28')
    loadWeek(key)
    expect(CURWEEK).toBe(key)
    expect(unreadableWeekOf(['2027-01-01'])).toBe('2026-12-28')
    expect(unreadableWeekOf(['2026-01-01', '2027-01-04'])).toBeNull()
  } finally {
    if (CURWEEK !== BOOT_WEEK) loadWeek(BOOT_WEEK)
    clearPreservedBlob(key)
    stashClear()
  }
})
