import { status, note, census, walk, wait, lines, caseRoot, node } from './trial.mjs'
const at = async iso => { const ms = Date.parse(iso) - Date.now(); if (ms > 0) await wait(ms) }
const summary = async (copy, c, tag) => {
  const r = await node(copy, c, tag, ['scripts/gatelock.mjs', 'status', '--json'], { quiet: true })
  const j = JSON.parse(r.out.join(''))
  const s = `held=${j.held} kind=${j.kind} tickets=${(j.tickets || []).map(t => t.places + '@' + new Date(t.last).toISOString().slice(11, 19)).join(',')} ports=${(j.ports || []).map(p => p.port).join(',')}`
  note(c, `${tag}: ${s}`); return j
}

await summary('A', 'P1', 'P1 refused-walk booking after 15 min')
await at('2026-12-17T01:29:40Z'); await summary('B', 'X', 'X after (a)(b) 15 min')
const q = () => lines(`${caseRoot('X')}/events.log`).filter(l => / queued /.test(l))
note('X', 'queued heavy events so far: ' + q().join(' / '))
await at('2026-12-17T01:30:52Z'); await summary('B', 'X', 'X after (c) after 15 min 16 s')
await wait(8000)
note('X', 'queued heavy events: ' + q().join(' / '))
note('X', 'queued heavy log: ' + lines(`${caseRoot('X')}/logs/x1-queued-heavy.txt`).slice(-4).join(' / '))
census('X', 'X3')
const r = await walk('A', 'X', 'x3-reuse', ['D', 'finish', '4'], { WALK_BROWSERS: 1 }, { quiet: true })
note('X', `reuse walk exit ${r.code}; ${r.out.filter(l => /GRANTED|WAIT/.test(l)).join(' / ')}`)
await summary('B', 'X', 'X end')
