import { HOOKS } from '../../engine/hooks'
import { LOCKED_WEEK_NOTE, UNREADABLE_WEEK_NOTE, WEEK_REPORT, unreadableWeekWhy } from '../../engine/publish'
import { weekLockReason } from '../../engine/quarantine'
import { CURWEEK } from '../../engine/waves'
import { weekDatesAbs } from '../../engine/weeks-data'
import { stashKeys } from '../../engine/weekstash'
import { labelToISO } from '../absences'
import type { InputClash } from '../inputgate'

type Heard = readonly unknown[]
/** `days` — the days of the entry that refused, where the keeper knows it */
export type Refusal = { reason?: string; message?: string; heard: readonly Heard[]; days?: readonly string[] }

// A synchronous press owns its passing notes until the command has either landed or rolled back.
export function hearing<T>(run: (heard: readonly Heard[]) => T) {
  const toast = HOOKS.toast
  const heard: Heard[] = []
  const say = () => { for (const args of heard) toast(...args) }
  HOOKS.toast = (...args) => { heard.push(args) }
  let returned = false
  try {
    const out = run(heard)
    returned = true
    return { out, heard, say }
  } finally {
    HOOKS.toast = toast
    if (!returned) say()
  }
}

/** The days a refusal is about, by itself: the protected days the write touched (state/store.ts runInputWrite), else those of
 *  the entry that refused. None — the caller's own. */
export function refusedDays({ heard, days }: Refusal): readonly string[] {
  const touched = (heard.find(([, kind]) => kind === 'blocked')?.[3] as { days?: readonly string[] } | undefined)?.days
  return touched?.length ? touched : days ?? []
}
/** THE WEEK A REFUSAL NAMES (D4273): that of the first of these days standing in a read-only week — its Monday, and why that
 *  week is read-only, never why some other one is. */
export function lockedWeekOf(dates: readonly string[]): { monday: string | null; lock: 'unreadable' | 'older' } | null {
  const about = new Set(dates)
  let first: { day: string; monday: string | null; lock: 'unreadable' | 'older' } | null = null
  for (const key of new Set([CURWEEK, ...stashKeys()])) {
    const lock = weekLockReason(key)
    if (!lock) continue
    const week = weekDatesAbs(key).map(day => labelToISO(day))
    const day = week.find(d => d && about.has(d))
    if (day && (!first || day < first.day)) first = { day, monday: week[0] ?? null, lock }
  }
  return first && { monday: first.monday, lock: first.lock }
}

const again = {
  x: 'Tap ✕ again to close',
  esc: 'Press Escape again to close',
  day: 'Tap the day again to open it',
  period: 'Choose that period again to leave',
  link: 'Tap it again to go there',
  create: 'Press Create again to create the period',
  open: 'Tap Open for bidding again to continue',
  logout: 'Press Logout again to leave',
}

type Posting = { who: string; direction: 'in' | 'out'; date: string; canRetry: boolean }
/** the same week, said inside a sentence about days some of which went: "1 not deleted: the saved copy of the week of 27 Jul…" */
export const weekKeeps = (monday: string, lock: 'unreadable' | 'older'): string =>
  lock === 'older' ? `the week of ${monday} was published by an older version of the app, so it can’t be edited` : unreadableWeekWhy(monday)
/** a leave the absence door kept for its week (`sync.ts`): the door names a DAY, and a leave may be kept for a week the picked
    days are not in, so the window finds the week itself (D4273) */
export const isWeekWhy = (why: string): boolean => why.includes(' is on a locked week — ')
/** a day that lost one half and kept the other: two counts would read as two days */
export const PART_DELETED = 'Only part was deleted. Some leave is still there: '
export const PART_CHANGED = 'Only part was changed. Some leave is still as it was: '
/** …and as the refusal of a press that did nothing else */
export const weekRefusal = (days: readonly string[]): Refusal => ({ heard: [[UNREADABLE_WEEK_NOTE, 'blocked']], days })
export type BlockedFacts = {
  span: string
  several: boolean
  week?: string | null
  /** why that week is read-only */
  lock?: 'unreadable' | 'older'
  changedBy?: string
  admin?: boolean
  canPickDay?: boolean
  remark?: 'remark' | 'changes'
  posting?: Posting
  again?: keyof typeof again
}

function isClash(c: unknown): c is InputClash {
  return !!c && typeof c === 'object'
    && 'who' in c && typeof c.who === 'string' && 'entry' in c && typeof c.entry === 'string'
    && 'existing' in c && typeof c.existing === 'string' && 'day' in c && typeof c.day === 'string'
    && 'hours' in c && typeof c.hours === 'string' && 'medical' in c && typeof c.medical === 'boolean'
}

function clashReason(c: InputClash): string {
  const when = c.day + (c.hours ? ` (${c.hours})` : '')
  return c.medical
    ? `${c.who} is on ${c.existing} on ${when}. Leave can’t overlap it`
    : `${c.who}’s ${c.entry} overlaps ${c.existing} on ${when}`
}

const nothing = 'Nothing was saved.'
function lostWords(why: string, { posting, remark, again: exit }: BlockedFacts, next = ''): string {
  const result = remark === 'changes' ? 'Your changes here weren’t saved.' : 'Your remark wasn’t saved.'
  const what = remark === 'changes' ? 'them' : 'it'
  if (posting) {
    const retry = posting.canRetry ? `Tap ✕ to try saving ${what}.` : 'Copy it before closing.'
    return `${why} ${posting.who} was posted ${posting.direction} from ${posting.date}. ${result} ${retry}`
  }
  const told = `${why} ${result}${next && ` ${next}`}`
  if (!exit) return told
  const lost = exit === 'day' && remark === 'remark' ? 'your remark' : what
  return `${told} ${again[exit]} without saving ${lost}.`
}

// Never print a private command diagnostic. A clash is public only if the door itself said it.
export function blockedWords({ reason, message, heard }: Refusal, f: BlockedFacts): string {
  const said = heard.find(([, kind]) => kind === 'blocked')?.[0]
  const grey = f.lock && (said === UNREADABLE_WEEK_NOTE || said === LOCKED_WEEK_NOTE) ? (f.lock === 'older' ? LOCKED_WEEK_NOTE : UNREADABLE_WEEK_NOTE) : said
  const warning = reason === 'refused' && message && heard.find(([text, kind]) => kind === 'warn' && text === message)
  let why: string
  let next: string
  /* what to do about it, given by the refusal itself: said at a close too, where the rest of the note is only that his words are lost */
  let own: string | undefined
  if (grey === UNREADABLE_WEEK_NOTE) {
    why = unreadableWeekWhy(f.week ?? undefined)
    next = WEEK_REPORT
  } else if (typeof grey === 'string') {
    if (f.remark) return lostWords(grey.split(nothing)[0]!.trim(), f)
    const note = f.several ? grey.replace(nothing, 'Nothing was saved for anyone.') : grey
    return grey === LOCKED_WEEK_NOTE ? note + ' Use “Report a problem” on the Help page.' : note
  } else if (warning && message) {
    const clash = warning[3]
    own = (clash as { next?: string } | undefined)?.next
    why = isClash(clash) ? clashReason(clash) : message.replace(/\.$/, '')
    next = own ?? (f.canPickDay ? 'Pick another day.' : 'Check the entries for that day.')
  } else if (reason === 'conflict') {
    why = f.changedBy ? `${f.changedBy} changed ${f.span} first` : `the entries for ${f.span} changed`
    next = f.changedBy ? `Ask ${f.changedBy} what changed.` : 'Check with the people affected.'
  } else if (reason === 'unauthorized' || (reason === 'invalid' && message?.startsWith('member-writes-own:'))) {
    why = 'that change is not yours to make'
    next = f.admin ? 'Check your access.' : 'Ask an admin to make it.'
  } else {
    why = 'the last check failed for an unknown reason'
    next = 'Use “Report a problem” on Help.'
  }
  const lead = `Blocked: ${why}.`
  if (f.remark) return lostWords(lead, f, own)
  return `${lead} ${f.several ? 'Nothing was saved for anyone.' : nothing} ${next}`.trimEnd()
}
