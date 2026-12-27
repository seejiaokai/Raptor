// wd-sum — print a lot's results.json compactly: node wd-sum.mjs <results.json> [idRegex]
import { readFileSync } from 'node:fs'
const [, , f, re] = process.argv
const rs = JSON.parse(readFileSync(f, 'utf8')).results.filter(r => !re || new RegExp(re).test(r.id))
for (const r of rs) {
  console.log(`[${r.verdict}] ${r.id}`)
  const s = r.saw
  if (s && typeof s === 'object') for (const [k, v] of Object.entries(s)) console.log('   ', k, JSON.stringify(v && typeof v === 'object' && 'row' in v ? { tab: v.tab, page: v.page, box: v.box, view: v.viewTaken, n: v.people, row: v.row, empty: v.empty, grid: v.gridShown } : v).slice(0, 420))
  else console.log('   ', JSON.stringify(s).slice(0, 420))
}
