import { HOOKS } from '../../engine/hooks'
import { UNREADABLE_WEEK_NOTE, WEEK_REPORT, unreadableWeekWhy } from '../../engine/publish'
import { weekLockReason } from '../../engine/quarantine'
import { CURWEEK } from '../../engine/waves'
import { weekDatesAbs } from '../../engine/weeks-data'
import { stashKeys } from '../../engine/weekstash'
import { labelToISO } from '../absences'

type Heard = readonly unknown[]
export type Refusal = { reason?: string; message?: string; heard: readonly Heard[] }

// A synchronous press owns its passing notes until the command has either landed or rolled back.
export function hearing<T>(run: () => T) {
  const toast = HOOKS.toast
  const heard: Heard[] = []
  const say = () => { for (const args of heard) toast(...args) }
  HOOKS.toast = (...args) => { heard.push(args) }
  let returned = false
  try {
    const out = run()
    returned = true
    return { out, heard, say }
  } finally {
    HOOKS.toast = toast
    if (!returned) say()
  }
}

export function unreadableWeekOf(dates: readonly string[]): string | null {
  const picked = new Set(dates)
  for (const key of new Set([CURWEEK, ...stashKeys()])) {
    if (weekLockReason(key) !== 'unreadable') continue
    const week = weekDatesAbs(key).map(day => labelToISO(day))
    if (week.some(day => day && picked.has(day))) return week[0]
  }
  return null
}

const again = {
  x: 'Tap ✕ again to close without saving it.',
  esc: 'Press Escape again to close without saving it.',
  day: 'Tap the day again to close without saving it.',
  period: 'Do that again to change period without saving it.',
  create: 'Press Create again to go on without saving it.',
  open: 'Tap Open for bidding again to go on without saving it.',
  logout: 'Press Logout again to leave without saving it.',
}

type Posting = { who: string; direction: 'in' | 'out'; date: string }
export type BlockedFacts = {
  span: string
  several: boolean
  week?: string | null
  remark?: 'remark' | 'changes'
  posting?: Posting
  again?: keyof typeof again
}
const words = {
  conflict: (span: string) => `the entries for ${span} changed`,
  check: 'Check with the people affected.',
  denied: 'that change is not yours to make',
  unknown: 'the last check failed for an unknown reason',
  pick: 'Pick other days.',
  nothing: 'Nothing was saved.',
  several: 'Nothing was saved for anyone.',
  remark: 'Your remark wasn’t saved.',
  changes: 'Your changes here weren’t saved.',
  posted: ({ who, direction, date }: Posting) => `${who}’s posting ${direction} from ${date} went through.`,
  retry: ({ direction }: Posting) => `Press Post ${direction} again to try saving it.`,
  lead: (why: string) => `Blocked: ${why}.`,
}

// Never print a private command diagnostic. A clash is public only if the door itself said it.
export function blockedWords({ reason, message, heard }: Refusal, f: BlockedFacts): string {
  const grey = heard.find(([, kind]) => kind === 'blocked')?.[0]
  let why: string
  let next = ''
  if (grey === UNREADABLE_WEEK_NOTE) {
    why = unreadableWeekWhy(f.week ?? undefined)
    next = WEEK_REPORT
  } else if (typeof grey === 'string') {
    if (!f.remark) return grey
    // A locked week normally ends in "Nothing was saved". A posting has its own result.
    why = grey.replace(/^Blocked: /, '').split(words.nothing)[0].trim().replace(/\.$/, '')
  } else if (reason === 'refused' && message && heard.some(([text, kind]) => kind === 'warn' && text === message)) {
    why = message.replace(/\.$/, '')
    next = words.pick
  } else if (reason === 'conflict') {
    why = words.conflict(f.span)
    next = words.check
  } else if (reason === 'unauthorized' || (reason === 'invalid' && message?.startsWith('member-writes-own:'))) {
    why = words.denied
  } else {
    why = words.unknown
    next = WEEK_REPORT
  }
  const result = f.remark ? words[f.remark] : f.several ? words.several : words.nothing
  const remedy = f.again ? again[f.again] : f.posting ? words.retry(f.posting) : f.remark ? '' : next
  return [words.lead(why), f.posting && words.posted(f.posting), result, remedy].filter(Boolean).join(' ')
}
