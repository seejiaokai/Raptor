/* walker B — one line per marked thing across saved reads: node alw-b-cmp.mjs <page> <file1> <file2> ... (page may be
   "look1-edit" etc.; a file:page pair overrides the page for that file) */
import { readFileSync } from 'node:fs'
const [page, ...files] = process.argv.slice(2)
const hex = c => String(c).replace(/rgba?\(([^)]+)\)/g, (_, v) => { const m = v.split(',').map(s => s.trim()); return '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') + (m[3] != null ? '/' + m[3] : '') })
const short = m => {
  if (!m) return '·'
  const deco = m.deco.split(' ')
  const line = deco[0] === 'none' ? 'noline' : deco[1]
  let s = `${m.st || 'plain'} ${hex(m.color)} ${line}`
  if (m.after && /\d|"\s*"/.test(m.after.c)) s += ` AF${m.after.c.replace(/"/g, '')}:${parseFloat(m.after.w).toFixed(0)}x${parseFloat(m.after.h).toFixed(0)}:${m.after.bb.split(' ')[0]}/${m.after.bt.split(' ')[0]}:bg${hex(m.after.bg)}`
  if (m.bgi) s += ' BGI'
  if (m.border && !m.border.startsWith('none') && /dotted/.test(m.border)) s += ' BD:' + hex(m.border)
  return s
}
const reads = files.map(f => { const [fn, pg] = f.split('::'); const r = JSON.parse(readFileSync(fn, 'utf8')); const P = r[pg || page]; return { name: r.name + (pg ? ':' + pg : ''), rows: P ? P.rows : [], key: P && P.key ? P.key.text : null } })
const ids = []; const idOf = (m, i) => (m.key || m.cls.split('.').slice(0, 2).join('.')) + (m.key ? '' : '@' + m.box[1])
for (const r of reads) { const seen = {}; for (const m of r.rows) { if (!m.st && !/stchip|itline|airbtn/.test(m.cls)) continue; let id = m.key || m.cls.split('.').slice(0, 3).join('.'); seen[id] = (seen[id] || 0) + 1; id += '#' + seen[id]; m._id = id; if (!ids.includes(id)) ids.push(id) } }
console.log('KEY LINES', reads.map(r => r.name + ': ' + r.key).join(' | '))
for (const id of ids) console.log(id.padEnd(30), reads.map(r => short(r.rows.find(m => m._id === id)).padEnd(46)).join(' | '), '"' + ((reads.map(r => r.rows.find(m => m._id === id)).find(Boolean) || {}).text || '').slice(0, 24) + '"')
