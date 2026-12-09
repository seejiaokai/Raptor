/* THE NAME EACH FORM IS GIVEN ON THE CARD'S SECOND LINE — "Discard what you typed?" (his D3364 Q-D B: the form named on the
   card's lighter second line; two forms joined by "·"). ONE TABLE, so a change of words moves one place, and the tests read
   it. Each name is taken from what the form shows on screen (the heading of the window, row or sheet). THESE ARE NEW WORDS
   A PERSON READS: drafted by the builder, then reviewed and adjusted by a fresh Fable (D2441) —
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-2a-names-fable.md, whose table, joining rule and wrapping rule this file
   and the card (ui/DiscardCard.tsx) follow. Nothing here is his ruling unless it cites one; the names that are new ("149's
   place", "Holiday sheet") are shown to him as new with the card.

   `shown` is the form's own heading as it stands on the page (a window's title), handed over by the caller where the form
   has one; `rec` the name of the record the form edits (a man's callsign, a place's name, a squadron's number), read from
   the record its count names; `head` a Leave War sheet's head as a person sees it (sheetHead, below). */
export type SheetHead = { sheet: string; who: string; part: string; act: string | null }
/* `given` — the words a form of a Leave War window gives itself (state/guard.ts FormCount `name`: the OIL credit bar's "OIL
   credits · Cinch", his D3442 reading 13), printed exactly as given, its "·" kept — the fix round's item 6, chat 325 */
export type NameDetail = { shown?: string | null; rec?: string | null; head?: SheetHead | null; given?: string | null }
type Namer = (d?: NameDetail) => string

/* ONE FORM, ONE NAME (the review's joining rule): the middle dot joins forms on the line, so a dot inside a name (the Input
   window's title, "Ranger · Mon 9 Mar") becomes a comma, alone or joined — else "Ranger · Mon 9 Mar · Add a holiday" would
   read as three forms */
export const oneName = (name: string): string => name.replace(/\s*·\s*/g, ', ').trim()
export const asGiven = (name: string): string => '⁣' + name // G1-6a (his D3442 reading 13 — "OIL credits · Cinch"; the second Fable check's F6, granted): a name the card prints exactly as given, its "·" kept — the invisible mark read by DiscardCard's NamesLine
const or = (d: NameDetail | undefined, fallback: string): string => oneName((d?.shown && d.shown.trim()) || fallback)
/* sentence case for a head drawn in capitals ("NEW EVENT", "EVENT 2") — only where the head is the app's own fixed words;
   a callsign, a counter's name or a row's name is passed through as typed */
const sentence = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

/* THE LEAVE WAR'S SHEETS, BY THE HEAD A PERSON SEES (the review's "Back to the builder" 1): never the sheet's screen-reader
   label, which for most sheets is not on screen ("Place a bid", "Edit event") and for two carries a dash. Keyed by the
   sheet's own test id (each sheet draws one); `who` is the head's first part (`.bidsheet-hd .who`), `part` its second
   (`.dt`), `act` a posting's act where it stands in the day's place ("Post out" / "Post in"). No dash inside a name (D834):
   a comma between a person and a day, a colon after a bare name or kind. */
const LW_SHEETS: Record<string, (h: SheetHead) => string> = {
  'war-sheet': () => 'New leave war',
  /* the person, the day — or, a posting open, the act then whose */
  'bid-picker': h => (h.act ? `${h.act}: ${h.who}` : `${h.who}, ${h.part}`),
  /* its head can be several callsigns and a span, too long and full of commas: the plain words (flagged by the review) */
  'select-sheet': h => (h.act ? `${h.act}: ${h.who}` : 'Selected days'),
  'daylist-sheet': h => `${h.who}, ${h.part}`,
  /* a new counter's head reads "New counter"; an existing one's, the counter's own name — one of many alike, so its kind
     and a colon */
  'counter-form': h => (h.who === 'New counter' ? 'New counter' : `Counter: ${h.who}`),
  'event-sheet': h => sentence(h.who),
  'event-types-sheet': () => 'Event presets',
  /* the head "OIL TRACKER", its settings view's first small word "settings" */
  'oil-sheet': h => (/^settings\b/.test(h.part) ? 'OIL tracker settings' : 'OIL tracker'),
  'open-dates': () => 'Open for bidding',
  'manning-sheet': h => `${h.who}: ${h.part}`,
  /* the head's own title ("Required P and W", or the row's name) */
  'req-panel': h => h.who,
  'req-name-form': h => `Rename ${h.who}`,
}
const lwName = (h: SheetHead | null | undefined): string => {
  const f = h ? LW_SHEETS[h.sheet] : undefined
  return h && f && h.who ? oneName(f(h)) : 'Leave War window'
}
/** a Leave War sheet's head as it stands on the page — its own panel (`.bidsheet`) */
export function sheetHead(panel: Element | null): SheetHead | null {
  const hd = panel?.querySelector('.bidsheet-hd')
  if (!panel || !hd) return null
  const text = (el: Element | null | undefined) => String(el?.textContent ?? '').trim()
  const act = hd.querySelector('.po-act')
  return {
    sheet: panel.getAttribute('data-testid') ?? '',
    /* a head shortened for a phone hands the card its full name (`data-card-name` — the Required figures panel) */
    who: hd.querySelector('.who')?.getAttribute('data-card-name') ?? text(hd.querySelector('.who')),
    part: act ? '' : text(hd.querySelector('.dt')),
    act: act ? text(act) : null,
  }
}

export const DISCARD_NAMES = {
  /* the Input window: its own title, its dot a comma — "New input, Wed 15 Jul" or "Ranger, Mon 9 Mar" */
  inputedit: (d => or(d, 'New input')) as Namer,
  inputdlg: (d => or(d, 'New input')) as Namer,
  /* the Calendar family: each window's title ("SANS calendar settings", the title in the code, not "SANS settings") */
  inputsset: (() => 'Inputs calendar settings') as Namer,
  sansset: (() => 'SANS calendar settings') as Namer,
  everywd: (d => or(d, 'Every weekday')) as Namer,
  holiday: (d => or(d, 'Add a holiday')) as Namer,
  /* a holiday sheet read in and not yet added — nothing on screen names it (the preview is headed by the file's name) */
  holimport: (() => 'Holiday sheet') as Namer,
  /* Quals' "Add qualification" box */
  qualsnew: (() => 'Add qualification') as Namer,
  /* Admin → Users: a person's row and an archived person's, by his callsign alone — as D3413's full row records it, told on
     his page and drawn in round two (pictures 01 and 03), not contradicted (D2611). The fallback is never reached today:
     every row edits a person with a callsign */
  userrow: (d => d?.rec || 'Users') as Namer,
  archrow: (d => d?.rec || 'Users') as Namer,
  giveaccess: (d => (d?.rec ? `Give access: ${d.rec}` : 'Give access')) as Namer,
  addperson: (() => 'Add a person') as Namer,
  /* Admin → Squadrons: "+ New squadron" (no "+": that is the button, not the form), a squadron's place — the words of the
     row's own hover, "Change 149's place" — and a place's row */
  newsqn: (() => 'New squadron') as Namer,
  sqnmove: (d => (d?.rec ? `${d.rec}'s place` : 'Place')) as Namer,
  placeedit: (d => (d?.rec ? `Place: ${d.rec}` : 'Place')) as Namer,
  /* a Leave War sheet: by its head (LW_SHEETS, above) — a form of it that gives its own words, by those, as given */
  lwsheet: (d => (d?.given ? asGiven(d.given) : lwName(d?.head))) as Namer,
  /* Help's bug report (G1-3b — his D3442, card 154's reading 6): its own heading on the page */
  helpbug: (() => 'Report a problem') as Namer,
  /* a Tracker window: its heading without the dash, "ST-02 details" — read from the window whose count asks */
  trk: (d => (d?.shown ? oneName(d.shown.replace(/\s+—\s+/, ' ')) : 'Tracker window')) as Namer,

  /* G1-6d — the Inputs page's "Default window" and Admin → Data's two clear forms, named as he approved them (his D3446, card
     156 part 2: "named on the grey line 'Default window', 'Clear old clutter', 'Clear edit history'", each taken from the
     form's own button) */
  defwin: (() => 'Default window') as Namer,
  clearold: (() => 'Clear old clutter') as Namer,
  clearlog: (() => 'Clear edit history') as Namer,
} as const

/** ONE NAME FOR A FORM OF A LEAVE WAR WINDOW, HOWEVER IT IS ASKED ABOUT (G1-fix2 item 6 — the second reads' Fable F5, Astra 5,
 *  Opus F3): the words the form gives itself, printed as given (the OIL credit bar's "OIL credits · Cinch" — his D3442
 *  reading 13), else the window's head as a person sees it (the award editor's "OIL tracker" — reading 16). A door's card
 *  (ui/guard.ts discardName), the window's own ✕, Escape and tap outside (leavewar/ui/sheetask.ts askSheet) and the OIL
 *  tracker's click-away all name a form by this, so the ways of asking never name one form differently again */
export const sheetFormName = (panel: Element | null, given?: string | null): string =>
  DISCARD_NAMES.lwsheet({ head: sheetHead(panel), given: given ?? null })
export type NamedForm = keyof typeof DISCARD_NAMES
/** the card's second line as words: each form's name, the one on top first, joined by the app's middle dot */
export const discardLine = (names: readonly string[]): string => names.map(oneName).join(' · ')
