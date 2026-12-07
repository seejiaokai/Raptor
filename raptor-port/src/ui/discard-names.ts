/* THE NAME EACH FORM IS GIVEN ON THE CARD'S SECOND LINE — "Discard what you typed?" (his D3364 Q-D B: the form named on the
   card's lighter second line; two forms joined by "·"). ONE TABLE, so a change of words moves one place, and the tests read
   it. Each name is drafted from what the form shows on screen (the heading of the window, row or sheet), the way the
   G1-0 Fable read's table W3 proposes — sentence case, a person or thing named after a colon where the form is one of many
   alike. THESE ARE NEW WORDS A PERSON READS: drafted by the builder, to be reviewed and adjusted by a fresh Fable before
   they are shown to him (D2441) — nothing here is his ruling.

   `shown` is the form's own heading as it stands on the page (a window's title, a sheet's own label), handed over by the
   caller where the form has one; `rec` the name of the record the form edits (a man's callsign, a place's name, a
   squadron's number), read from the record its count names. */
export type NameDetail = { shown?: string | null; rec?: string | null }
type Namer = (d?: NameDetail) => string
const or = (d: NameDetail | undefined, fallback: string): string => (d?.shown && d.shown.trim()) || fallback

export const DISCARD_NAMES = {
  /* the Input window: its own title, "New input · Mon 9 Mar" or "Ranger · Mon 9 Mar" (W3) */
  inputedit: (d => or(d, 'New input')) as Namer,
  inputdlg: (d => or(d, 'New input')) as Namer,
  /* the Calendar family: each window's title */
  inputsset: (() => 'Inputs calendar settings') as Namer,
  sansset: (() => 'SANS calendar settings') as Namer,
  everywd: (d => or(d, 'Every weekday')) as Namer,
  holiday: (d => or(d, 'Add a holiday')) as Namer,
  /* a holiday sheet read in and not yet added — the Holidays list's "Import sheet" */
  holimport: (() => 'Holiday sheet') as Namer,
  /* Quals' "Add qualification" box */
  qualsnew: (() => 'Add qualification') as Namer,
  /* Admin → Users: a man's row and an archived man's — "Users: Bandit" (the callsign alone would not say what it is, W3) */
  userrow: (d => (d?.rec ? `Users: ${d.rec}` : 'Users')) as Namer,
  archrow: (d => (d?.rec ? `Users: ${d.rec}` : 'Users')) as Namer,
  giveaccess: (d => (d?.rec ? `Give access: ${d.rec}` : 'Give access')) as Namer,
  addperson: (() => 'Add a person') as Namer,
  /* Admin → Squadrons: "+ New squadron" (no "+": that is the button, not the form, W3), a squadron's place, a place's row */
  newsqn: (() => 'New squadron') as Namer,
  sqnmove: (d => (d?.rec ? `Place of ${d.rec}` : 'Place')) as Namer,
  placeedit: (d => (d?.rec ? `Place: ${d.rec}` : 'Place')) as Namer,
  /* a Leave War sheet: each by its own label, "New leave war" (W3) */
  lwsheet: (d => or(d, 'Leave War window')) as Namer,
  /* a Tracker window: its heading without the dash, "ST-02 details" (W3) */
  trk: (d => (d?.shown ? d.shown.replace(/\s+—\s+/, ' ') : 'Tracker window')) as Namer,
} as const
export type NamedForm = keyof typeof DISCARD_NAMES
/** the card's second line: each form's name, the one on top first, joined by the app's middle dot */
export const discardLine = (names: readonly string[]): string => names.join(' · ')
