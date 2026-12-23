import { activeEnvelope } from '../../command'

/* D1142, D263 — the bell names the half by its grid code. Changes groups the same
   days by the leave type on the Input. Only Move knows exactly which days travelled. */
export interface MovedDay {
  personId: string
  type: string
  code: string
  from: string
  to: string
}

/* A refused Move never reaches Changes. Keep its days with its command so even
   another Move made immediately cannot inherit them. Neither reader consumes them. */
const carried = new WeakMap<object, MovedDay[]>()

export function noteLeaveMoved(days: readonly MovedDay[]): void {
  const cmd = activeEnvelope()
  if (!cmd) return
  const prior = carried.get(cmd)
  if (prior) prior.push(...days)
  else carried.set(cmd, [...days])
}

export function movedIn(cmd: object | null): readonly MovedDay[] {
  return cmd ? carried.get(cmd) ?? [] : []
}
