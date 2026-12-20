import { walk, heavy, status, note, census, wait, lines, until, node, caseRoot } from './trial.mjs'
const c = 'E2'
const hist = () => lines(`${caseRoot(c)}/record/history.jsonl`)
const passed = () => hist().filter(l => /"passed":true/.test(l)).length
async function held() {
  const r = await node('A', c, 'poll', ['scripts/gatelock.mjs', 'status', '--json'], { quiet: true })
  try { const j = JSON.parse(r.out.join('')); return j.tickets?.length || 0 } catch { return -1 }
}
// e16 with one browser, as the plan has it (closefail = close the only browser, then exit 1).
const runs = [
  ['e16', 'D', 'closefail', 5, { one: true }], ['e17', 'D', 'fail', 5, {}],
  ['e18a', 'D', 'reject', 5, {}], ['e18b', 'D', 'unhandled', 5, {}]
]
const after = new Set(['e4', 'e10', 'e14b', 'e18b'])
const table = []
for (const [id, eng, ending, secs, o] of runs) {
  const before = passed()
  const extra = o.mode === 'direct' || o.one ? (o.mode ? ['mode=direct'] : []) : ['count=2']
  const r = await walk('A', c, id, [eng, ending, String(secs), ...extra], { WALK_BROWSERS: 2 }, { quiet: true })
  const ended = Date.now()
  const free = await until(async () => (await held()) === 0, 20000, 500)
  const freeS = free ? ((Date.now() - ended) / 1000).toFixed(1) : '>20'
  const errs = r.out.filter(l => /Error|error|TRIAL|closed|ignored/.test(l) && !/PICTURE/.test(l)).slice(0, 3).map(l => l.slice(0, 160))
  const cen = census(c, 'after ' + id).filter(p => /chrome|headless|WebKitWeb|Playwright/i.test(p.Name)).length
  const row = `${id} ${eng} ${ending}${o.mode ? ' direct' : ''}: exit ${r.code}, passed +${passed() - before}, free in ${freeS} s, browsers left ${cen}; ${errs.join(' / ')}`
  table.push(row); note(c, row)
  if (after.has(id)) {
    const t = Date.now()
    const h = await heavy('A', c, 'heavy-after-' + id, 'pcA — after ' + id, 2, 0, [], { quiet: true })
    note(c, `heavy after ${id}: exit ${h.code} in ${((Date.now() - t) / 1000).toFixed(1)} s; ${h.out.filter(l => /START|Waiting|released/.test(l)).map(l => l.slice(0, 90)).join(' / ')}`)
  }
}
note(c, 'E1 TABLE\n' + table.join('\n'))
