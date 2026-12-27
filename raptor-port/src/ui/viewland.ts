/* WHERE A CHANGE STANDS ON VIEW-ONLY SCHED ([VIEWONLY-CHANGE-JUMP] — his D99, D107, D4572: a press on a change takes the
   view to it, on the page you are on). Edit Schedule and the board find a detail by the address its box carries, because
   it can be typed in; the read-only page prints none, so a press there said "That detail is not shown on this page" of
   nearly every change, with the detail in plain sight.

   THE PAGE STILL PRINTS NONE. At the press the day is drawn a second time, off screen, by the page's own builder with its
   addresses on (html.ts viewDayAddressed); the place is found on that copy by the same finders the other two pages use,
   and the box standing at the same spot of the page is the one landed on. So the page's text, its boxes and what a reader
   may see are untouched, no History bubble or typing can start from an address there, and whatever the page leaves out —
   a scheduler-only note — is not on the copy either. */
import { DAYS } from '../engine/data'
import { posKey } from '../engine/rowids'
import { viewDayAddressed } from './html'
import { findHistCell } from './histbubble'
import { parseDay } from './dayswap'

export type ReadOnlyDay = { copy: HTMLElement; onPage: (el: HTMLElement) => HTMLElement }

/* null: the copy is not the day on the page, element for element — the caller looks on the page itself, as before */
export function readOnlyDay(sec: HTMLElement, di: number): ReadOnlyDay | null {
  const copy = parseDay(viewDayAddressed(di)) as HTMLElement | null
  if (!copy) return null
  const there = [...copy.querySelectorAll('*')], here = [...sec.querySelectorAll('*')] as HTMLElement[]
  if (there.length !== here.length || there.some((e, i) => e.tagName !== here[i]!.tagName)) return null
  return {
    copy,
    /* A BOX WITH NOTHING IN IT IS NO BOX TO A READER HERE: Edit Schedule frames an empty box, this page draws nothing, so
       the ring would close on a speck. The landing goes out to the first thing round it with words in it — its cell, or its
       row. A box an amendment emptied keeps a short mark (D2975, D3018), and is landed on as it is — save a jet's remark with
       words beside it in its cell: a jet's cancel is filed under its remark, and "CX DUE WX" is what the press is about. */
    onPage: el => {
      let at: HTMLElement = el
      const says = (e: Element) => !!e.textContent!.trim(), cell = el.closest('.rmkcell') as HTMLElement | null
      if (!says(at) && cell && says(cell)) at = cell
      while (at.parentElement && !says(at) && !at.matches('[data-alc]:not(.alnemp),[data-aln]:not(.alnemp)')) at = at.parentElement
      return here[there.indexOf(at)] || sec
    },
  }
}

/* THE ROW OF A BOX THIS PAGE LEAVES OUT WHILE IT IS EMPTY — Edit Schedule draws it to be typed in: a formation's area strip,
   a programme row's second line, a remark. Its row is the landing. Nothing else is guessed at: a note this page does not
   show, an In-time list with no line left and the Traffic window have no such box, and the press says so. */
export function rowOfUndrawn(copy: HTMLElement, key: string): HTMLElement | null {
  const at = String(posKey(key, DAYS) ?? ''), m = /^(ar|at):(\d+\.\d+\.\d+)$/.exec(at)
  if (m) {
    const line = findHistCell(copy, `ff:${m[2]}.cs`)?.closest('.form') as HTMLElement | null | undefined
    return line && !line.closest('.go.sa') ? line : null
  }
  const r = /^(ap|dr|sr|gr):(.+)\.(sub|rmks)$/.exec(at)
  const name = r && findHistCell(copy, `${r[1]}:${r[2]}.${{ ap: 'prog', dr: 'role', sr: 'label', gr: 'prog' }[r[1]!]}`)
  return name ? name.closest('.pl-row, .ah-row') : null
}
