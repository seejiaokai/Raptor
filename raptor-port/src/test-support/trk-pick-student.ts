/* A STUDENT FOR A TEST, BY THE APP'S OWN ROAD (his D4900, 31 Dec 26 — [TRK-NO-TYPED-STUDENT]): a man on the squadron roster,
   then picked in the Tracker's + Add. The Tracker's kept tests typed a callsign, which nobody can do any more. The man goes
   into the app's own people as well as the Tracker's list, so the next notify, which hands the list over afresh, keeps him. */
import { PEOPLE, indexCallsigns } from '../engine/people'
import { getPeople, setPeople } from '../tracker/people.js'

export const pidFor = (cs: string) => 'zzt' + cs.toLowerCase().replace(/[^a-z0-9]/g, '')
/** on the roster, not yet on any course */
export function onRoster(cs: string): string {
  const id = pidFor(cs)
  if (!(PEOPLE as any)[id]) { (PEOPLE as any)[id] = { cs, seat: 'FCP', q: 'OCU' }; indexCallsigns() }
  if (!(getPeople() as any[]).some(p => p.id === id)) setPeople([...(getPeople() as any[]), { id, cs, seat: 'FCP', q: 'OCU', sxo: false }] as any)
  return id
}
/** put on the chart on screen; answers the person's fixed id */
export async function addFromRoster(C: any, cs: string): Promise<string> {
  const id = onRoster(cs), p = C.addStudent()
  for (let i = 0; i < 400 && !C.dlg; i++) await new Promise(r => setTimeout(r, 0))
  C.dlgClose({ pick: id }); await p; await C.whenLoaded()
  return id
}
/** the entry on the chart on screen that came with this callsign: a test's own look-up, as the Tracker itself finds nobody by a name */
export const entryNamed = (C: any, name: string): any => (C.roster as any[]).find(e => e.name === name) || null
