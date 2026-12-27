/* THE STAMP GUARD — loaded into every test file of both suites, as the marks guard is (vite.config.ts setupFiles; the Leave
   War suite's own setup imports it). His D4204 puts each line of the change history under "Affects schedule" or only
   under "Everything", by a stamp worked out from the line as it is kept (engine/histclass.ts). So every command any test
   runs is checked: the line it leaves must carry the stamp, and must be of a kind the table holds. A new kind of line
   nobody listed would otherwise file itself under "Affects schedule" in silence.
   A test that writes a sentence of its own, one no command of the app writes, names it with madeUpLines, word for word; it
   still carries a stamp. The failure is given after the test, never thrown inside the command, which would roll
   it back and fail the test for another reason. */
import { afterEach } from 'vitest'
import { HOOKS } from '../engine/hooks'

const bad: string[] = []
const madeUp = new Set<string>()
/** the sentences this test file writes itself: no kind of the table is asked of them */
export function madeUpLines(...said: string[]): void { for (const s of said) madeUp.add(s) }
const before = HOOKS.elogKept   // the other standing rule of the history reads the same hook (testing/history-rule.ts): handed on
HOOKS.elogKept = (r: any, kind?: string) => {
  before(r, kind)
  if (!r.page || typeof r.affects !== 'boolean') bad.push(`no stamp: "${r.lbl}"`)
  else if (kind === 'unknown' && r.step && !madeUp.has(r.lbl)) bad.push(`a kind the table does not hold: "${r.lbl}" (${r.sect || 'no section'})`)
}
afterEach(() => {
  const now = bad.splice(0)
  if (now.length) throw new Error(`[histstamp-guard] a change history line engine/histclass.ts cannot place — add its kind to the table there, and a test:\n  ${now.slice(0, 6).join('\n  ')}`)
})
