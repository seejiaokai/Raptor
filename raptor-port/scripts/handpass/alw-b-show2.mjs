/* walker B — prints a deep read (b-look-<name>-<size>.json), one page: node alw-b-show2.mjs <file> <page> [filter] */
import { readFileSync } from 'node:fs'
const [file, page, filt] = process.argv.slice(2)
const r = JSON.parse(readFileSync(file, 'utf8'))
const hex = c => String(c).replace(/rgba?\(([^)]+)\)/g, (_, v) => { const m = v.split(',').map(s => s.trim()); const h = '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join(''); return m[3] != null ? h + '/' + m[3] : h })
const pg = r[page]; if (!pg) { console.log('no page', page, Object.keys(r)); process.exit(0) }
console.log(`== ${r.name} ${r.size} ${page}: ${pg.rows.length} rows · key: ${pg.key && pg.key.text} · entries ${pg.key ? pg.key.entries.map(e => e.t + ' ' + hex(e.color) + ' ' + e.deco).join(' | ') : ''}`)
for (const m of pg.rows) {
  const line = `${m.cls.slice(0, 26).padEnd(26)} ${String(m.key).padEnd(18)} ${m.st.padEnd(6)} c${hex(m.color)} ${hex(m.deco).replace(/ off\S+/, '').replace('none solid ', '-').padEnd(30)} ${m.outline ? 'OL ' + hex(m.outline) : ''} ${m.border.startsWith('none') ? '' : 'BD ' + hex(m.border)} ${m.bgi ? 'BGI ' + hex(m.bgi).slice(0, 60) : ''} ${m.before ? 'B4[' + hex(JSON.stringify(m.before)).slice(0, 150) + ']' : ''} ${m.after ? 'AF[' + hex(JSON.stringify(m.after)).slice(0, 170) + ']' : ''} "${m.text}" ${m.ph ? 'ph:' + m.ph : ''} ${m.box.join(',')}`
  if (!filt || line.includes(filt)) console.log(line)
}
