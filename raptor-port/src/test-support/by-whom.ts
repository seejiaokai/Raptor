/* Test-only: THE ACT BETWEEN HIS UNDO AND HIS REDO, by himself or by another admin at the same PC. Since his D4590 a new change of his own ends his Redo there, so what
   a Redo is judged by after a posting, a delete or a refusal (D1541, D4069, D4093, D4242, D4275) can only be reached where somebody else made that act: each such test
   runs both ways, the judgement kept whole and his own act ending it. (A real sign-in empties the Undo list, D148; here the list is kept, as when the other man acts on
   his own device.) */
import { expect } from 'vitest'
import { globalRedo, undoState } from '../undo'
import { sessionFor, signIn } from '../state/accounts'
import { SESSION, setMe, setSession } from '../state/auth'
import { me } from '../state/perms'

export type Whom = 'by another admin' | 'by himself'
export const WHOM: Whom[] = ['by another admin', 'by himself']
const OTHER = { hunter: ['ad2', 'a2', 'prowler'], kestrel: ['ad9', 'a9', 'kes9'], osprey: ['us9', 'us9', 'osp9'] } as const
/** `fn` done by Hunter, 142's second admin, by Kestrel, 149's, or by Osprey, where a test has made him an admin, the signed-in person's Undo list kept */
function asOther<T>(by: keyof typeof OTHER, fn: () => T): T {
  const [name, pass, pid] = OTHER[by]
  const was = SESSION, here = me()
  const s = signIn(name, pass)   /* (a test that loads no sign-ins has him by name alone) */
  setSession(s.kind === 'ok' ? sessionFor(s) : { user: name, role: 'admin' } as any); setMe(pid)
  try { return fn() } finally { setSession(was); setMe(here) }
}
export const act = <T>(who: Whom, fn: () => T, by: keyof typeof OTHER = 'hunter'): T => (who === 'by himself' ? fn() : asOther(by, fn))
/** made by himself, it has ended his Redo, and the test ends here; made by another, nothing is said and it goes on */
export function redoOver(who: Whom): boolean {
  if (who !== 'by himself') return false
  const s = undoState()
  expect([s.canRedo, s.redoWhy], 'his own new change ends his Redo (D4590)').toEqual([false, 'Nothing to redo.'])
  expect(globalRedo().ok).toBe(false)
  return true
}
