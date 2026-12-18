/* walker B — prints a saved read (b-read-<state>.json) compactly: one mark a line. node alw-b-show.mjs <file> [page] */
import { readFileSync } from 'node:fs'
const [file, only] = process.argv.slice(2)
const r = JSON.parse(readFileSync(file, 'utf8'))
const hex = c => { const m = String(c).match(/\d+/g); return m ? '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') : c }
for (const pg of ['edit', 'board', 'viewDefault', 'viewOther']) {
  if (only && pg !== only) continue
  const list = r[pg]; if (!list) continue
  console.log(`== ${pg} (${list.length})  key: ${JSON.stringify((r[pg + 'Key'] || r[pg.replace(/Default|Other/, '') + 'Key'] || {}).text || (pg === 'viewDefault' ? (r.viewDefaultKey || {}).text : pg === 'viewOther' ? (r.viewOtherKey || {}).text : ''))}`)
  for (const m of list) {
    const af = m.after ? `after[${m.after.c} ${m.after.w}x${m.after.h} bg${hex(m.after.bg)} bd:${m.after.bd.split(' ')[0]} ${hex(m.after.bd.replace(/^\S+ /, ''))} col${hex(m.after.col)}]` : ''
    console.log(`  ${m.kind.padEnd(14)} ${String(m.key).padEnd(22)} ${String(m.st).padEnd(7)} col${hex(m.color)} ${m.deco.padEnd(17)} ${m.outline ? 'OUTLINE ' + m.outline : ''} ${m.bgi ? 'BGI ' + m.bgi.slice(0, 30) : ''} ${af} "${m.text.replace(/\n/g, '/')}" ${m.box.join(',')}`)
  }
}
if (r.viewPicker) console.log('viewPicker', r.viewPicker, 'other', r.viewOtherName)
