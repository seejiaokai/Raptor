// @vitest-environment jsdom
/* LOOKING ENDS NOTHING (his D4590). Since any recorded change now ends Redo, a page that quietly records something as it opens would take his Redo away. The drawn app:
   every page, the Admin parts, other weeks, the other squadrons and back, the member view and back, midnight. */
import { afterEach, expect, it } from 'vitest'
import { withThird, pastMidnight } from '../test-support/msq-world'
import { $, app, doing, goAdmin, guardTeardown, press, topPick } from '../test-support/msq-guard-testkit'
import { loadWeek } from '../state/store'
import { CURWEEK } from '../engine/waves'
import { switchRoleInForce } from '../state/perms'
import { _resetTimeline, _timelineEntries, globalUndo, undoState } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { ACCT, give, name, note, third } from '../test-support/undo-access-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { await guardTeardown() })
it('Saber, one change undone and one access change standing: nothing he only looks at makes a step, ends the Redo or ends the Undo', async () => {
  await app('saber'); await topPick('u142'); await doing(() => { note(0, ''); note(1, ''); _resetTimeline(); installGlobalUndo() })
  await doing(() => { give(ACCT.ranger, 'u149', 'none'); name(ACCT.ranger, 'r1'); note(0, 'N'); globalUndo() })
  const was = _timelineEntries().length, seen: string[] = []
  const look = async (what: string, f: () => unknown, here = true) => {
    await f(); await doing(() => {})
    if (_timelineEntries().length !== was) seen.push(`${what}: a step was made (${_timelineEntries().slice(was).map(e => e.type).join(', ')})`)
    if (here && (!undoState().canRedo || undoState().undoLabel !== 'a settings change')) seen.push(`${what}: ${JSON.stringify(undoState())}`)
  }
  await look('nothing yet', () => {})
  const pages = ['editsched', 'viewsched', 'inputs', 'quals', 'logic', 'leavewar', 'help', 'admin']
  for (const p of pages) await look(`the page ${p}`, () => press($(`[data-page="${p}"]`), p))
  for (const c of ['Users', 'Squadrons', 'Data'] as const) await look(`Admin, ${c}`, () => goAdmin(c))
  const wk = CURWEEK
  await look('the page editsched', () => press($('[data-page="editsched"]'), 'editsched'))
  for (const w of ['20/07/2026', '06/07/2026', wk]) await look(`the week ${w}`, () => doing(() => loadWeek(w)))
  for (const u of ['u149', third.u150]) {
    await look(`${u} picked`, () => topPick(u), false)
    for (const p of pages) await look(`the page ${p} on ${u}`, () => press($(`[data-page="${p}"]`), p), false)
    await look('142 again', () => topPick('u142'))
  }
  await look('the member view', () => doing(() => { switchRoleInForce('main') }), false)
  await look('the admin view again', () => doing(() => { switchRoleInForce('admin') }))
  await look('midnight', () => doing(() => { pastMidnight() }))
  expect(seen, seen.join('\n')).toEqual([])
}, 60000)
