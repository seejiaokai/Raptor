/* WHAT A DELETION DID TO THE INPUTS, said as it does it (state/person-delete.ts applyDelete): each input it deleted, cut short, took the person out of, or
   gave them as a part of their own, by the command it ran in, with everyone whose deletion did it, the last one last (two can go in one night). The
   history's writer reads it for a posting out that runs by itself (state/changelines.ts). Nothing works it out afterwards from how the inputs look.
   A file of its own, so that neither of those two has to load the other. */
import { activeEnvelope } from '../command'

const DID = new WeakMap<object, Map<string, string[]>>()
const NONE: ReadonlyMap<string, readonly string[]> = new Map()
export const deletionDid = (env: object): ReadonlyMap<string, readonly string[]> => DID.get(env) ?? NONE
export function didTo(r: { iid?: string }, person: string): void {
  const env = activeEnvelope()
  if (!env || !r.iid) return
  const its = DID.get(env) ?? new Map<string, string[]>()
  DID.set(env, its.set(r.iid, [...(its.get(r.iid) ?? []).filter(x => x !== person), person]))
}
