/* walker A — the results files summed: one line per check, grouped by scenario id (first word) */
import { readFileSync, readdirSync } from 'node:fs'
const dir = 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/tfa'
const files = process.argv.slice(2)
const rows = []
for (const f of files) for (const r of JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))) rows.push({ f, ...r })
const by = {}
for (const r of rows) { const k = r.id.split(' ')[0] + ' ' + (r.id.split(' ')[1] || ''); (by[k] = by[k] || []).push(r) }
for (const [k, rs] of Object.entries(by)) {
  const c = rs.reduce((a, r) => (a[r.res] = (a[r.res] || 0) + 1, a), {})
  console.log(k.padEnd(10), JSON.stringify(c))
  for (const r of rs.filter(r => r.res !== 'PASS')) console.log('   ', r.res, r.id, '|', r.what, '|', String(r.seen).slice(0, 300), '|', r.pic)
}
