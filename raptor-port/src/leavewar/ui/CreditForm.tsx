// The credit form, and the day chip it is built on.
//
// Both lived inside OilTracker.tsx until 6 Sep 26, when the grid grew a bar of
// its own (a drag down a figure column, one number for the run) that wanted the
// tracker's form, not a second one — so the form moved out here and the tracker
// imports it back. That bar went with D1491 (28 Oct 26); the OIL tracker and the
// day's list (its half pick) still use this file, and the STORE (grantTo) still
// has the last word on what a valid grant is.

import { useLayoutEffect, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { CounterName, Half } from '../engine'
import { defaultAwardHalf, grantTo, MAX_GIVEN_BY, MAX_REASON, reasonRequired } from '../state/store'
import { DateBox } from '../../ui/DateBox'
import { parseAmount } from './creditamount'
import { changedBoxes } from './sheetcount'
import './oiltracker.css'

/** WHICH HALF OF ITS DAY AN HO TAKES (owner, D1164 — an HO is drawn in a half, the morning or the afternoon, as a half
 *  day's leave is): the AM / PM chips the bid window's half-day row uses, the picked one lit. Drawn only where the
 *  award is half a day — the +OIL panel, the OIL tracker's form and editor, the day's list. `value` null lights
 *  neither (several people whose days default to different halves). One body, so every door picks it alike. */
export function HalfPick({ value, onPick, testid }: { value: Half | null; onPick: (h: Half) => void; testid: string }) {
  return (
    <>
      {(['am', 'pm'] as const).map(h => (
        <button
          key={h} type="button" data-testid={`${testid}-${h}`}
          className={`tchip half${value === h ? ' on' : ''}`} aria-pressed={value === h}
          title={h === 'am' ? 'The morning' : 'The afternoon'}
          onClick={() => onPick(h)}
        >{h === 'am' ? 'AM' : 'PM'}</button>
      ))}
    </>
  )
}

/** A single day behind a box: the box reads the day, a tap opens the app's one
 *  date calendar over the page (ui/DateBox.tsx), a tap on a day picks it and
 *  closes it. The date of an OIL credit is one box among the form's others, so
 *  it opens OVER the form (owner D797; step two of the one date calendar —
 *  D901, 15 Oct 26). It was the Leave War's range calendar bent to one day,
 *  under a chip. */
export function DayChip({ testid, value, today, onPick }: {
  testid: string
  value: string
  today: string
  onPick: (d: string) => void
}) {
  return <DateBox label="Date" testid={testid} className="oil-datebox" value={value} today={today} noWeekday onChange={onPick} />
}

/**
 * The credit form — one amount, a date, a reason, an optional "given by", for
 * one or many people — on OIL (the tracker, and the figures bar's OIL column)
 * and, since 6 Sep 26, on ANY pool from the figures bar, where a plain pool
 * takes the number alone (`reasonRequired`, the store's own predicate — the
 * date is today, the approver is stamped). Its own component, holding its
 * draft (amount, sign, date, reason, given-by). NOT KEYED BY THE PEOPLE IT IS
 * FOR since G1-fix2 item 2: the OIL tracker keeps the draft when a man is
 * added or taken off, and the men credited are read from `ids` at Save, so
 * the bar credits exactly the men it names; the draft starts afresh only when
 * the bar folds (no man left) and is drawn again.
 */
export function CreditForm({ counter, ids, who, today, initialAmount = '1', autoFocus = false, onDone, onCancel, onCount }: {
  counter: CounterName
  ids: string[]
  who: ReactNode
  today: string
  /** The tracker opens on `1`; the grid's bar opens EMPTY — a missing number
   *  fails closed, so an idle Enter can never add a day. */
  initialAmount?: string
  autoFocus?: boolean
  onDone: () => void
  /** Present on the grid's bar (its ✕ and Escape); the tracker clears its
   *  selection by an outside tap instead. */
  onCancel?: () => void
  /** G1-1 (his D3349, D3364 Q-A, Q-B; the survey docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md
   *  row 11): its boxes changed since it opened — the amount, + / −, the date, the reason, the given-by and an HO's half —
   *  handed to the sheet it is drawn in (the OIL tracker), which counts them in its own; none once the bar is gone */
  onCount?: (n: number) => void
}) {
  const full = reasonRequired(counter)
  const [amt, setAmt] = useState(initialAmount)
  const [sign, setSign] = useState<1 | -1>(1)
  const [date, setDate] = useState(today)
  const [reason, setReason] = useState('')
  const [given, setGiven] = useState('')
  const [err, setErr] = useState('')
  /* AN HO'S HALF (owner, D1164) — null until the admin picks one. Unpicked, each person takes his own day's default
     (the store's `defaultAwardHalf`: the other half beside a half-day leave, else the morning), and the chips light
     that default — or neither, when the people picked would take different halves. */
  const [half, setHalf] = useState<Half | null>(null)
  const boxesNow: unknown[] = [amt, sign, date, reason, given, half]
  const [opened] = useState(() => boxesNow)
  const boxes = changedBoxes(boxesNow, opened)
  // eslint-disable-next-line react-doctor/no-prop-callback-in-effect -- the guard's count (G1-1): the OIL tracker's one count sums this bar's boxes with its own, and the boxes live only here; handed up before paint so a door pressed next reads them
  useLayoutEffect(() => { onCount?.(boxes) }, [boxes, onCount])
  useLayoutEffect(() => () => onCount?.(0), [onCount])
  const isHO = counter === 'oil' && parseAmount(amt, sign) === 0.5
  const defs = isHO ? ids.map(id => defaultAwardHalf(id, date)) : []
  const shownHalf = half ?? (defs.length && defs.every(d => d === defs[0]) ? defs[0]! : null)
  const save = () => {
    const n = parseAmount(amt, sign)
    const problem = n === null ? 'Type the days — 2 adds, -2 subtracts' : grantTo(ids, counter, n, date, reason, given, half ?? undefined)
    if (problem) { setErr(problem); return }
    onDone()
  }
  const keys = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape' && onCancel) { e.stopPropagation(); onCancel() }
  }
  // No `plain` modifier on the short form (review, 6 Sep 26): no rule ever read
  // it, and a class that styles nothing reads as a hook something depends on.
  // What the short form drops is plain in the markup — `full` gates the date,
  // the reason and the given-by. Add one back with a rule the day the short bar
  // needs a look of its own.
  return (
    <div className="oil-bar form" data-testid="oil-credit-panel">
      <b className="oil-who" data-testid="oil-credit-who">{who}</b>
      <button
        className="tchip sign"
        data-testid="oil-sign"
        aria-pressed={sign < 0}
        aria-label={sign < 0 ? 'Subtracting — tap to add instead' : 'Adding — tap to subtract instead'}
        onClick={() => setSign(s => (s < 0 ? 1 : -1))}
      >{sign < 0 ? '−' : '+'}</button>
      <input
        type="text"
        inputMode="decimal"
        className="oil-num"
        data-testid="oil-amt"
        value={amt}
        placeholder="days"
        autoFocus={autoFocus}
        aria-label="Days — 2 or +2 adds, -2 subtracts"
        // Editing the number clears the last refusal (review, 6 Sep 26): the
        // message names what was wrong with the value that WAS typed, so left
        // standing over a new one it reads as a fresh rejection of a draft
        // nothing has judged yet.
        onChange={e => { setErr(''); setAmt(e.target.value) }}
        onKeyDown={keys}
      />
      {isHO && <HalfPick testid="oil-half" value={shownHalf} onPick={h => { setErr(''); setHalf(h) }} />}
      {full && <DayChip testid="oil-date" value={date} today={today} onPick={setDate} />}
      {full && (
        <input className="oil-text" data-testid="oil-reason" maxLength={MAX_REASON} value={reason} placeholder="reason" aria-label="Reason" onChange={e => setReason(e.target.value)} onKeyDown={keys} />
      )}
      {full && (
        <input className="oil-text given" data-testid="oil-given" maxLength={MAX_GIVEN_BY} value={given} placeholder="given by (optional)" aria-label="Given by" onChange={e => setGiven(e.target.value)} onKeyDown={keys} />
      )}
      <button className="dchip approve" data-testid="oil-credit-save" onClick={save}>Save</button>
      {onCancel && <button className="dchip cancel" data-testid="oil-credit-cancel" aria-label="Cancel" onClick={onCancel}>✕</button>}
      {err && <span className="note warn" data-testid="oil-credit-err">{err}</span>}
    </div>
  )
}
