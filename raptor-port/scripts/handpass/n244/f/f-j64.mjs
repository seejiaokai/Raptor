// f-j64 v1 - walker F: the F64 lead pinned down (V2 of f-s2b): Rune's row open, "run" typed, away to Squadron config,
// Incoming pressed at its middle - every frame's scroll position, lit jump and white heading printed, pictures at
// 150 ms, 450 ms, 900 ms and at rest. Hunter, `cards`, his PC.
import * as L from './f-lib.mjs'
import { toPage } from './f-jump.mjs'
const { say, J } = L
say('f-j64 v1')
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
  await L.bringAndPress(s, await L.rowSel(s, 'Rune'), 600)
  const r0 = await L.openRowInfo(s)
  await L.typeFind(s, 'run')
  await L.shot(s, 'F64-j-1-row-open-run-typed')
  await toPage(s, 'Squadron config')
  await L.recStart(s)
  const t0 = Date.now()
  await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="incoming"]', 0)
  for (const ms of [150, 450, 900]) { const w = ms - (Date.now() - t0); if (w > 0) await L.sleep(w); await L.shot(s, `F64-j-2-at-${ms}ms`) }
  await L.settle(s); await L.sleep(1600)
  const rec = await L.recStop(s)
  await L.shot(s, 'F64-j-3-rest')
  const seq = []
  for (const f of rec.frames) { const k = `${f[1]}|${f[2]}|${f[3]}`; if (!seq.length || seq.at(-1).k !== k) seq.push({ k, t: f[0] }) }
  say('row before', J(r0 && { name: r0.name, top: r0.top }))
  say('frames (t ms | scrollY | lit | white):', seq.map(x => `${x.t}:${x.k}`).join('  '))
  say('at rest', J({ lit: await L.lit(s), line: await L.line(s), row: await L.openRowInfo(s) }))
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
