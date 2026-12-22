import { expect, it, vi } from 'vitest'
import { HOOKS } from '../../engine/hooks'
import { LOCKED_WEEK_NOTE, UNREADABLE_WEEK_NOTE } from '../../engine/publish'
import { stashClear, stashPut, clearPreservedBlob } from '../../engine/weekstash'
import { BOOT_WEEK, CURWEEK } from '../../engine/waves'
import { initStore, loadWeek } from '../../state/store'
import { blockedWords, hearing, lockedWeekOf, type Refusal } from './blockedwords'

const facts = { span: '10–11 Feb', several: false }
const conflict = { reason: 'conflict', message: 'stale revision for private row', heard: [] }
const changed = 'Blocked: The entries for 10–11 Feb changed. '
const damaged = { heard: [[UNREADABLE_WEEK_NOTE, 'blocked']] }

it('N1 D4271 D4273 says only the public reason, result and remedy', () => {
  const note = (r: Refusal) => blockedWords(r, facts)
  expect.soft(note(conflict)).toBe(changed + 'Nothing was saved. Check with the people affected.')
  expect.soft(blockedWords(conflict, { ...facts, several: true })).toBe(changed + 'Nothing was saved for anyone. Check with the people affected.')
  const denied = 'Blocked: that change is not yours to make. Nothing was saved. Ask an admin to make it.'
  expect.soft(blockedWords({ ...conflict, reason: 'unauthorized' }, { ...facts, admin: true }))
    .toBe('Blocked: that change is not yours to make. Nothing was saved. Check your access.')
  expect.soft(note({ ...conflict, reason: 'unauthorized' })).toBe(denied)
  expect.soft(note({ reason: 'invalid', message: 'member-writes-own: private row', heard: [] })).toBe(denied)
  const unknown = 'Blocked: the last check failed for an unknown reason. Nothing was saved. Use “Report a problem” on Help.'
  const message = "Hex already has OL on 10 Feb — LL can't overlap it"
  const clash = { reason: 'refused', message, heard: [[message, 'warn']] }
  expect.soft(note(clash)).toBe('Blocked: ' + message + '. Nothing was saved. Check the entries for that day.')
  expect.soft(note({ ...clash, message: 'private row' })).toBe(unknown)
  expect.soft(note({ ...clash, heard: [] })).toBe(unknown)
  expect.soft(note({ ...conflict, reason: 'invalid' })).toBe(unknown)
  expect.soft(note({ heard: [[LOCKED_WEEK_NOTE, 'blocked']] })).toBe(LOCKED_WEEK_NOTE + ' Use “Report a problem” on the Help page.')
  expect.soft(note({ heard: [['Blocked: specific public reason.', 'blocked']] })).toBe('Blocked: specific public reason.')
  expect.soft(note(damaged)).toBe(UNREADABLE_WEEK_NOTE)
  /* D4273: why the week he touched is read-only, never why another one is */
  expect.soft(blockedWords(damaged, { ...facts, week: '9 Feb', lock: 'older' })).toBe(LOCKED_WEEK_NOTE + ' Use “Report a problem” on the Help page.')
  expect.soft(blockedWords(damaged, { ...facts, week: '9 Feb' })).toBe('Blocked: the saved copy of the week of 9 Feb could not be read, so it can’t be edited. Nothing was saved. Report it with “Report a problem” on the Help page.')
})

it('N1 uses a name only when supplied independently of the diagnostic', () => {
  expect.soft(blockedWords(conflict, { ...facts, changedBy: 'Hex', several: true }))
    .toBe('Blocked: Hex changed 10–11 Feb first. Nothing was saved for anyone. Ask Hex what changed.')
  expect.soft(blockedWords({ heard: [[LOCKED_WEEK_NOTE, 'blocked']] }, { ...facts, several: true }))
    .toBe('Blocked: this week was published by an older version of the app, so it can’t be edited. Nothing was saved for anyone. Use “Report a problem” on the Help page.')
})

it('N1 distinguishes lost words from a completed posting and a waiting close', () => {
  expect.soft(blockedWords(conflict, { ...facts, remark: 'remark' })).toBe(changed + 'Your remark wasn’t saved.')
  expect.soft(blockedWords(conflict, { ...facts, remark: 'changes', posting: { who: 'Hex', direction: 'in', date: '10 Feb', canRetry: true } }))
    .toBe(changed + 'Hex was posted in from 10 Feb. Your changes here weren’t saved. Tap ✕ to try saving them.')
  expect.soft(blockedWords(damaged, { ...facts, remark: 'remark', posting: { who: 'Hex', direction: 'out', date: '10 Feb', canRetry: true } }))
    .toBe('Blocked: this week’s saved copy could not be read, so it can’t be edited. Hex was posted out from 10 Feb. Your remark wasn’t saved. Tap ✕ to try saving it.')
  expect.soft(blockedWords(conflict, { ...facts, remark: 'remark', posting: { who: 'Hex', direction: 'out', date: '10 Feb', canRetry: false } }))
    .toBe(changed + 'Hex was posted out from 10 Feb. Your remark wasn’t saved. Copy it before closing.')
})

const exits = {
  x: 'Tap ✕ again to close', esc: 'Press Escape again to close', day: 'Tap the day again to open it',
  period: 'Choose that period again to leave', link: 'Tap it again to go there',
  create: 'Press Create again to create the period', open: 'Tap Open for bidding again to continue',
  logout: 'Press Logout again to leave',
}
it.each(Object.keys(exits) as (keyof typeof exits)[])('N1 D4276 waiting close by %s', again => {
  expect.soft(blockedWords(conflict, { ...facts, remark: 'remark', again }))
    .toBe(changed + 'Your remark wasn’t saved. ' + exits[again] + ' without saving ' + (again === 'day' ? 'your remark.' : 'it.'))
  expect.soft(blockedWords(conflict, { ...facts, remark: 'changes', again }))
    .toBe(changed + 'Your changes here weren’t saved. ' + exits[again] + ' without saving them.')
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
    expect(lockedWeekOf(['2026-12-27', '2027-01-03'])).toEqual({ monday: '2026-12-28', lock: 'unreadable' })
    stashPut('04/01/2027', '{"unreadable":true}')
    /* D4273 (22 Dec 26): two damaged weeks named none and the note said "this week's"; the first of the days names its own */
    expect(lockedWeekOf(['2027-01-04', '2027-01-03'])).toEqual({ monday: '2026-12-28', lock: 'unreadable' })
    expect(lockedWeekOf(['2027-01-04'])).toEqual({ monday: '2027-01-04', lock: 'unreadable' })
    clearPreservedBlob('04/01/2027')
    stashClear()
    stashPut(key, '{"unreadable":true}')
    loadWeek(key)
    expect(CURWEEK).toBe(key)
    expect(lockedWeekOf(['2027-01-01'])).toEqual({ monday: '2026-12-28', lock: 'unreadable' })
    expect(lockedWeekOf(['2026-01-01', '2027-01-04'])).toBeNull()
  } finally {
    if (CURWEEK !== BOOT_WEEK) loadWeek(BOOT_WEEK)
    clearPreservedBlob(key)
    stashClear()
  }
})
