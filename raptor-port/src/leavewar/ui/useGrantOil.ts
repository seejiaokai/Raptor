/* GRANT OIL'S PANEL, ONE SET OF RULES FOR BOTH WINDOWS (the one-day window, BidPicker.tsx; the window of a drag, SelectSheet.tsx).

   WHY IT IS BUILT THIS WAY. The panel used to keep what each box SHOWED, and beside it flags saying whether the person or the app had
   put it there, and a copy of what the panel had opened on. Every road that changes the days, the Duration or the window then had to put
   all of those right by hand, and the amount was two kept values (the lit pick, and the text typed over it) under one flag: the pick the
   app had lit for the old days came back as the person's own when the typed text was emptied, and stood hidden under the text when the
   boxes were compared with how they opened. Four cures each added a flag or a copy.

   So nothing the app fills in is kept at all. Kept: only what the person DID (`OilDeeds` — a pick pressed, text typed, a reason, a
   giver; each null until touched) and the Duration lit when the panel opened on the days in hand. Worked out afresh each time the panel
   is drawn: what it opens on for those days (`oilOpensOn`), what each box therefore shows (`oilShows`), what Give gives, and which boxes
   differ from how they opened. A box nobody touched cannot be stale, because it is never stored.

   THE RULES (his D1394, D335, D1565, D1392, D3413, D3613):
   - Several days (a drag; a range picked; "All n days" of an entry filed on the Inputs page) open on an FO for Whole day and an HO for
     AM or PM, with no reason and no giver. One day opens on that day's own award, reason and giver, or on an FO.
   - The days changed under the open panel: an untouched box shows what the panel would open on now, on the new days and the Duration
     lit at that moment; a touched box stays. A Duration pressed while the days stay the same moves nothing.
   - The amount is ONE box. A pick pressed is the person's from then on, even where it is the pick the app had lit. Text typed stands
     over it. The text EMPTIED takes the typing back: the pick they pressed shows again, or, where they pressed none, the box is
     untouched again and shows the app's own amount for the days now in hand. Only where the app's own amount is itself a figure in the
     box (a day holding 2 days) is the emptiness kept, or the box could never be cleared: the amount is then an FO, lit.
   - A reason or a giver emptied is likewise untouched again, unless the day's own words stood there: then the emptiness is the change.
   - "Discard what you typed?" counts a box only while what it shows differs from what the panel opens on for the days in hand.
   - The button, the lit pick and Give all read the one amount (`n`), so the button cannot name anything else. */
import { useState } from 'react'
import type { Portion } from '../engine'
import { oilAmountText, oilNumber, oilStart, type OilPick } from './oilamountwords'

/** WHAT THE PERSON DID in the panel, and nothing else. `amount` is the one amount box: the quick pick they pressed (null: none) and
 *  the text standing over it ('' : none). Each is null until they touch it, and null again when they take it back. */
export type OilDeeds = {
  amount: { pick: '0.5' | '1' | null; text: string } | null
  note: string | null
  given: string | null
}
/** the four values the panel draws: the lit pick ('' : none, a figure stands in the box), the box, the reason, the giver */
export type OilBoxes = { pick: OilPick; other: string; note: string; given: string }
/** the one day's own award, where the day tapped holds one */
export type OilOwn = { days?: number | null; note?: string; givenBy?: string }

export const NO_OIL_DEEDS: OilDeeds = { amount: null, note: null, given: null }
/** whether anything of the person's stands in the panel (what a drag over the same cells carries over, D1394) */
export const oilTouched = (mine: OilDeeds): boolean => mine.amount != null || mine.note != null || mine.given != null

/** WHAT GRANT OIL OPENS ON (D1394): over several days an FO for Whole day and an HO for a morning or afternoon, no reason, no giver,
 *  whatever the day tapped holds; on the one day, that day's own award, or an FO */
export function oilOpensOn(several: boolean, portion: Portion, own?: OilOwn | null): OilBoxes {
  if (several) return { pick: portion === 'full' ? '1' : '0.5', other: '', note: '', given: '' }
  return { ...oilStart(own?.days), note: own?.note ?? '', given: own?.givenBy ?? '' }
}

/** WHAT EACH BOX SHOWS: the person's own where they touched it, else what the panel opens on. With a figure in the box no pick is
 *  lit; with the box empty one always is — theirs, else the app's, else an FO (they emptied a box that held the day's own figure) */
export function oilShows(opens: OilBoxes, mine: OilDeeds): OilBoxes {
  const other = mine.amount ? mine.amount.text : opens.other
  const pick: OilPick = other.trim() ? '' : mine.amount?.pick ?? (opens.pick || '1')
  return { pick, other, note: mine.note ?? opens.note, given: mine.given ?? opens.given }
}

/** a quick pick pressed: theirs, and the box under it empty (the pick is the amount) */
export const oilPicked = (mine: OilDeeds, pick: '0.5' | '1'): OilDeeds => ({ ...mine, amount: { pick, text: '' } })

/** the amount box typed in. Emptied, the typing is taken back: the pick they pressed stands again; with none pressed the box is
 *  untouched again — unless the app's own amount for these days is a figure in this box, where the emptiness itself is kept */
export function oilAmountTyped(mine: OilDeeds, opens: OilBoxes, text: string): OilDeeds {
  const pick = mine.amount?.pick ?? null
  if (text.trim()) return { ...mine, amount: { pick, text } }
  return { ...mine, amount: pick || opens.other ? { pick, text: '' } : null }
}

/** the reason or the giver typed. Emptied where the panel opens with none, it is untouched again; emptied where the day's own words
 *  stood, the emptiness is the change */
export function oilWordsTyped(mine: OilDeeds, opens: OilBoxes, box: 'note' | 'given', text: string): OilDeeds {
  const words = text === '' && opens[box] === '' ? null : text
  return box === 'note' ? { ...mine, note: words } : { ...mine, given: words }
}

/**
 * The panel of one window. `now` is read on every draw and never notified: `days` names the days the window acts on (any text that
 * changes when they do), `several` whether Give gives one award on each of several days, `portion` the Duration lit, `own` the one
 * day's own award. `carried`: what the person had done in the window this one replaces (the same cells dragged again) — the panel
 * then stands open from the start, on this window's own Duration.
 */
export function useGrantOil(now: { days: string; several: boolean; portion: Portion; own?: OilOwn | null }, carried?: OilDeeds | null) {
  const [mine, setMine] = useState<OilDeeds>(carried ?? NO_OIL_DEEDS)
  /* the days the open panel stands on, and the Duration lit when it opened on them; null while it is closed */
  const [at, setAt] = useState<{ days: string; portion: Portion } | null>(carried ? { days: now.days, portion: now.portion } : null)
  /* what the last Give was refused for */
  const [err, setErr] = useState('')
  /* THE DAYS ARE OTHERS NOW, by whatever road (a range picked or dropped, "All n days" or the day, the leave changed under the
     window): the panel is as if opened on them this moment, on the Duration now lit, and what the last press said of the old days
     goes. Seen here as the panel is drawn, so no road can forget to say so. (React's own way to follow a changed input: the state is
     set while drawing, and it draws again at once.) */
  if (at && at.days !== now.days) { setAt({ days: now.days, portion: now.portion }); setErr('') }
  const opens = oilOpensOn(now.several, at && at.days === now.days ? at.portion : now.portion, now.own)
  const shown = oilShows(opens, mine)
  /* THE ONE AMOUNT: the figure in the box, else the lit pick. The button's words, the lit pick and Give all read it. */
  const text = oilAmountText(shown.pick, shown.other)
  const did = (next: (m: OilDeeds) => OilDeeds) => { setErr(''); setMine(next) }
  return {
    isOpen: !!at,
    /** Grant OIL pressed: the panel opens on the days in hand and the Duration lit */
    open: () => { setErr(''); setAt({ days: now.days, portion: now.portion }) },
    ...shown,
    text,
    n: oilNumber(text),
    err,
    say: setErr,
    onPick: (p: OilPick) => { if (p !== '') { const pressed = p; did(m => oilPicked(m, pressed)) } },
    onOther: (v: string) => did(m => oilAmountTyped(m, opens, v)),
    onNote: (v: string) => did(m => oilWordsTyped(m, opens, 'note', v)),
    onGiven: (v: string) => did(m => oilWordsTyped(m, opens, 'given', v)),
    /** what the person did, for the window of a drag over the same cells to open with; null where they did nothing */
    carry: at && oilTouched(mine) ? mine : null,
    /** the panel's three boxes for "Discard what you typed?" (the pick and its box are one box): as they stand, and as they open */
    boxes: [shown.note, shown.given, [shown.pick, shown.other]] as const,
    opened: [opens.note, opens.given, [opens.pick, opens.other]] as const,
  }
}
