/* EVERY SENTENCE OF A NOTE ABOUT A CHANGE THAT CAN NO LONGER BE UNDONE OR REDONE HERE (his D4590, D4611), in one place. He approved each on 27 Dec 26 (drawings and a
   table; the reviewed words: raptor-port/docs/superpowers/briefs/2026-12-27-undo-notes-words.md): none is changed, added or joined another way without him. What is
   true today is worked out in state/undo-ended.ts and handed here as plain facts; here it is only said.
   A note is the first sentence, then how the thing stands, then where to change it (only while his own change stands, and only where that page would take it), then,
   where it was pressed, the change the next press takes (`again`). */
export type Way = 'undo' | 'redo'
/* the one thing his change changed: `about` it, as read on screen today (a man, a squadron's number, a place), `of` which squadron for View or Plan; what he would have
   (`want`), what stood against it when he pressed (`other`: what his change left; for a Redo what his Undo left), and what stands today. Null: none.
   `page`: where he can change it, unless that page's own check would refuse him. `taken`: somebody else has the callsign he wants. */
export interface NoteThing {
  kind: 'right' | 'role' | 'signin' | 'on' | 'name' | 'callsign' | 'at' | 'placeName' | 'placeTz' | 'squadron'
  about: string; of?: string; want: string | null; other: string | null; now: string | null; page: string | null; taken?: boolean
}
export interface EndedNote {
  dir: Way
  /* the later change that ended it ('none': the fallback, by which no such change is undone at all, his D4613), and the number of the squadron it was made on */
  later: 'squadron' | 'place' | 'roster' | 'access' | 'none'
  on: string | null
  /* the man it is about, where what became of him is all there is to say */
  deleted?: string; archived?: string; master?: string
  /* …or several things changed in one Save (a man's, or a squadron's and a place's): all of them back? */
  several?: { of: string | null; back: boolean }
  thing?: NoteThing
}

const LATER = { squadron: 'added a squadron', place: 'changed a place', roster: 'changed the roster', access: 'changed access' }
const LEVEL: Record<string, string> = { view: 'View', admin: 'Plan' }
type Say = (t: NoteThing, dir: Way) => string
/* how each thing stands: `still`, his own change stands (for a Redo: it is still undone); `now`, it is something else today, whether or not what he wants */
const WORDS: Record<NoteThing['kind'], { still: Say; now: Say }> = {
  right: {
    still: t => (t.want && t.other ? `${t.about} still has ${t.other === 'view' ? 'only View' : 'Plan'} of ${t.of}.` : `${t.about} still has ${t.other ? LEVEL[t.other] : `no ${LEVEL[t.want!]}`} of ${t.of}.`),
    now: t => (t.want && t.other ? (t.now ? `${t.about} has ${t.now === 'view' ? 'only View' : 'Plan'} of ${t.of} now.` : `${t.about} no longer has View or Plan of ${t.of}.`)
      : t.now ? `${t.about} has ${LEVEL[t.now]} of ${t.of} now.` : `${t.about} no longer has ${LEVEL[t.other!]} of ${t.of}.`),
  },
  role: { still: t => `${t.about}’s role is still ${t.now}.`, now: t => `${t.about}’s role is ${t.now} now.` },
  signin: {
    still: t => (t.now ? `${t.about} can still sign in.` : `${t.about} still has no sign-in.`),
    now: t => (t.now === 'on' ? `${t.about} can sign in now.` : t.now === 'off' ? `${t.about}’s sign-in is suspended now.` : ''),
  },
  on: {
    still: t => (t.now === 'on' ? `${t.about} can still sign in.` : `${t.about}’s sign-in is still suspended.`),
    now: t => (t.now === 'on' ? `${t.about} can sign in now.` : `${t.about}’s sign-in is suspended now.`),
  },
  /* (a sign-in name itself is never printed) */
  name: {
    still: (t, dir) => (dir === 'undo' ? `${t.about} still has the new sign-in name.` : `${t.about} still has his old sign-in name.`),
    now: (t, dir) => `${t.about} has ${t.now !== t.want ? 'another' : dir === 'undo' ? 'his old' : 'the new'} sign-in name now.`,
  },
  callsign: { still: t => `The callsign is still ${t.now}, not ${t.want}.`, now: t => `The callsign is ${t.now} now.` },
  at: { still: t => `${t.about}’s place is still set to ${t.now}, not ${t.want}.`, now: t => `${t.about}’s place is set to ${t.now} now.` },
  placeName: { still: t => `The place is still called ${t.now}, not ${t.want}.`, now: t => `The place is called ${t.now} now.` },
  placeTz: { still: t => `${t.about}’s time zone is still ${t.now}, not ${t.want}.`, now: t => `${t.about}’s time zone is ${t.now} now.` },
  squadron: { still: (t, dir) => (dir === 'undo' ? `${t.about} is still set up, and can’t be removed now.` : `${t.about} is still not set up.`), now: t => (t.now ? `${t.about} is set up now.` : '') },
}
function where(t: NoteThing, dir: Way): string {
  if (t.taken) return ` ${takenWords(t.want!)}.`
  if (!t.page || (t.kind === 'squadron' && dir === 'undo')) return ''
  if (t.kind === 'squadron') return ` Add it on ${t.page}.`
  if (t.kind === 'signin' && dir === 'undo') return ` Suspend him on ${t.page}.`
  return ` Change it ${dir === 'undo' ? 'back ' : ''}on ${t.page}.`
}
const takenWords = (cs: string): string => `${cs} is taken on the roster now`
const done = (dir: Way): string => (dir === 'undo' ? 'undone' : 'redone')

export function endedNote(n: EndedNote): string {
  if (n.later === 'none') return 'Access, callsigns, squadrons and places can’t be undone here. Check them on Admin or Quals.'
  if (n.deleted) return `${n.deleted} has been deleted — that change can’t be ${done(n.dir)}.`
  const cant = `Can’t ${n.dir} that, because you’ve ${LATER[n.later]}${n.on ? ` on ${n.on}` : ''} since.`, already = `Already ${done(n.dir)}.`
  if (n.archived) return `${cant} ${n.archived} is archived now.`
  if (n.several) return n.several.back ? already : `${cant} ${n.several.of ? `Check ${n.several.of}’s sign-in, role, View and Plan on Admin → Users.` : 'Check the squadron and its place on Admin → Squadrons.'}`
  if (n.master) return `${cant} ${n.master} is a master admin now, with full access.`
  const t = n.thing!, first = t.now === t.want ? already : cant
  return `${first} ${t.now === t.other && t.now !== t.want ? WORDS[t.kind].still(t, n.dir) + where(t, n.dir) : WORDS[t.kind].now(t, n.dir)}`.trim()
}

/** the tail of anything said once: the change the very next press takes */
export const again = (dir: Way, label: string): string => (dir === 'undo' ? ` Press Undo again for your older change: ${label}.` : ` Press Redo again for your newer change: ${label}.`)
/** the ordinary refusal of a callsign somebody else has since (never "rename one of them first": his own rename is the very next thing Undo would take) */
export const takenNote = (cs: string, dir: Way): string => `${takenWords(cs)}, so this can’t be ${done(dir)}.`
/** a squadron's move whose day has begun, which is never changed again (D2119, D2160) */
export const begunNote = (num: string, place: string, dir: Way): string => (dir === 'undo'
  ? `${num}’s move to ${place} has already taken effect, so it can’t be undone. Change it back on Admin → Squadrons.`
  : `The day for ${num}’s move to ${place} has already begun, so it can’t be redone. Change it on Admin → Squadrons.`)
