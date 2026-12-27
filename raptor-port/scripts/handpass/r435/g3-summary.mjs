// g3-summary v1 — prints every lot's rows (verdict, id, a short of what was seen) from the results.json files in the output folder
import { readdirSync, readFileSync, existsSync } from 'node:fs'
const ROOT = 'D:/raptor-work/435/walks/g3/'
const only = process.argv[2] || ''
const w = Number(process.argv[3] || 260)
for (const lot of readdirSync(ROOT).filter(x => /^t\d\d-[dp]$/.test(x) && x.includes(only)).sort()) {
  const f = ROOT + lot + '/results.json'
  if (!existsSync(f)) { console.log('##', lot, 'NO results.json'); continue }
  const j = JSON.parse(readFileSync(f, 'utf8'))
  console.log('##', lot, j.at)
  for (const r of j.results) console.log(`[${r.verdict}] ${r.id} :: ${JSON.stringify(r.saw).slice(0, w)}${r.pics && r.pics.length ? ' PICS ' + r.pics.length : ''}`)
}
