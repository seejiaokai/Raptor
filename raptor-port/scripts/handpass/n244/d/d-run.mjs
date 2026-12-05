// n244 d-run v1 - walker D's step runner: each step on a freshly laid world, its own errors listed, a step filter ONLY
import * as L from './d-lib.mjs'
const { say } = L
export async function run(name, steps, world = 'cards') {
  const only = (process.env.ONLY || '').split(',').filter(Boolean)
  say(`== ${name} ==`, new Date().toISOString(), only.length ? 'ONLY ' + only.join(',') : 'all steps')
  for (const [id, fn] of Object.entries(steps)) {
    if (only.length && !only.includes(id)) continue
    say(`-- step ${id}`)
    const s = await L.open(typeof world === 'function' ? world(id) : world)
    try { await fn(s) } catch (e) { say('  STEP ERROR', id, String(e).slice(0, 400)); L.row(id, 'SCRIPT-ERROR', String(e).slice(0, 400)) }
    if (s.errs.length) L.row(id + ' errors', 'ERRORS', s.errs.join(' || '))
    await L.done(s)
  }
  L.dump(name + '-results.json')
  await L.closeAll()
}
