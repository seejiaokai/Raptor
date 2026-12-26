/* WHAT AN OIL QUESTION IS ABOUT, AS ONE VALUE — AND THE ONE CHECK BEFORE ITS ANSWER IS WRITTEN (23 Dec 26, the sixth redesign of
   the open window; his D762, D783, D4356).

   A question stands on screen while the input behind it can change. Each door kept its own hand list of what may not have
   changed before its answer is written: the people (one round), the answers (the next), and still not the days, the hours
   that price them, the kind, or a holiday taken away. ONE rule instead: the gate that put the question is asked again, and
   the answer is written only if it would put THIS SAME QUESTION now. Anything else (nothing to ask any more, a refusal,
   another question) writes nothing. The check is of the question, never of the input: a holiday taken away changes no
   input at all.
   WHO MUST ASK IT: ui/OilConfirm.tsx, which every screen that draws the question goes through, and ui/oilwait.ts
   answerOilWait at the write itself. The day's OIL list puts no question of its own but keeps with each pick the
   days, the people, the amount and the kind it was made of (ui/oilday.ts pickOn). */
import { useLayoutEffect, useRef } from 'react'
import { HOOKS } from '../engine/hooks'
import type { OilAsked } from '../state/view'

/** what the app says where an answer is not written because its question is no longer the one asked */
export const OIL_CHANGED = 'That input changed while the question was open — nothing was saved'

/** THE QUESTION'S OWN MARK: its kind of input, the people in any order, each day asked with its amount, the answers standing, and
 *  how many days the input covers. Not its title: the same input under a new name is the same question. A gate that asks
 *  nothing (or whose input is gone) answers a word no question's mark equals. */
export function askKey(g: OilAsked | null | undefined): string {
  if (!g || g.kind !== 'ask') return g ? g.kind : 'gone'
  return JSON.stringify([g.type ?? '', [...(g.ids || [])].map(String).sort(), (g.plan || []).map(p => [p.iso, p.amt]), Object.entries(g.prev || {}).sort(), g.total ?? 0])
}
/** the gate asked without a word: what it would refuse is the next save's to refuse, in the save's own words */
export function askQuietly<T>(gate: () => T): T {
  const say = HOOKS.toast
  HOOKS.toast = (() => {}) as any
  try { return gate() } finally { HOOKS.toast = say }
}
/** WOULD THE GATE PUT THIS SAME QUESTION NOW? `again`: the gate asked afresh, of the records as they stand (null: gone). */
export const stillAsks = (asked: OilAsked | null | undefined, again: () => OilAsked | null): boolean =>
  !!asked && asked.kind === 'ask' && askKey(askQuietly(again)) === askKey(asked)

/** A STANDING QUESTION, WATCHED. The answer it returns, asked at the press that saves the question's answer, is yes only if the
 *  gate puts the same question now AND has at every paint since it was put: a hand-over undone and redone behind it leaves the
 *  same question, and a choice made in it for the one before. `asked`: the question as put, a new object for a new one. */
export function useSameAsk(asked: OilAsked, again: () => OilAsked | null): () => boolean {
  const broken = useRef<OilAsked | null>(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- after every paint on purpose: any change of the store can change the question
  useLayoutEffect(() => { if (broken.current !== asked && !stillAsks(asked, again)) broken.current = asked })
  return () => broken.current !== asked && stillAsks(asked, again)
}
