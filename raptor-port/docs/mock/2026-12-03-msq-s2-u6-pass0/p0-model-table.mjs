// p0-model-table - prints the model read (model-read.test.ts.txt, run from src while measuring) as a table.
// node docs/mock/2026-12-03-msq-s2-u6-pass0/p0-model-table.mjs <json>   (from raptor-port/)
import { readFileSync } from 'node:fs'
const a = JSON.parse(readFileSync(process.argv[2] || '.tmp/p0-model.json', 'utf8'))
for (const r of a) {
  console.log(`search ${JSON.stringify(r.q)} · tick ${r.f} · "People · ${r.headPeople}" · nobody ${r.nobody}`)
  for (const k of ['people', 'outgoing', 'incoming', 'others', 'viewonly']) console.log('   ' + k.padEnd(9) + JSON.stringify(r[k]))
}
