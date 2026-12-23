/* A WAVE TURNED BY ITS TITLE — the one body for the Scheduler Board's title list and Edit Schedule's title box (owner D4459,
   23 Dec 26). It sets the wave's kind, its exemption from the checks, its night and its name. The formations, the crew,
   the times and the In-time lines stay as they are (his 10 Aug 26 answer; D4425, D4461). */
import { SAWAVE, isStandalone } from '../engine/waves'
import { titleToKind, titleToLabel } from './board-html'

/* What a title typed over a wave's title does: `turn` the wave, change its `name` only, or nothing, the wave being that
   already (`sc` over an SC wave). A flying title holds the whole word WAVE and none of SC, AVALON, BB, and counts only over
   a standby wave; the words the box showed turn nothing, so passing through a title never does. */
export function typedTitle(w: any, typed: string): 'turn' | 'name' | 'same' {
  if (typed === String(w.label ?? '').replace(/\s+/g, ' ').trim()) return 'name'
  const kind = titleToKind(typed)
  if (kind) return isStandalone(w) && w.kind === kind && w.label === SAWAVE[kind].label ? 'same' : 'turn'
  return isStandalone(w) && /\bWAVE\b/i.test(typed) && !/\b(SC|AVALON|BB)\b/i.test(typed) ? 'turn' : 'name'
}

/* A flying night wave turned to a standby kind, by either door, keeps that in `wasNight`, through a change of kind too, until
   it flies again. A flying title typed gives the night back (told him under D4459); one picked on the board's list sets night
   by the title picked. `typed`: his own words are the name. */
export function turnWave(w: any, title: string, typed = false) {
  const kind = titleToKind(title)
  if (kind) {
    const S = SAWAVE[kind]
    if (!isStandalone(w) && w.night) w.wasNight = true
    w.standalone = true; w.kind = kind; w.noconf = !!S.all; w.night = kind !== 'sc'; w.label = S.label
    return
  }
  const night = typed ? !!w.wasNight || /\bnight\b/i.test(title) : /night/i.test(title)
  /* back to a flying wave the standby flags go, or it would sit outside the day's flying count for ever */
  if (w.standalone) { delete w.standalone; delete w.kind; delete w.noconf }
  delete w.wasNight
  w.night = night; w.label = typed ? title : titleToLabel(title)
}
