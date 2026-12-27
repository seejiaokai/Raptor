// pc1-table - one line a size and zoom from pc1-measure's facts files: the window, the font drawn, the row's width and
// look, the jumps as drawn (words, count shown or not), each jump's box, the gaps the brief names, the button's width
// and the Add form's place.   node docs/mock/2026-12-03-msq-s2-u6-passC1/pc1-table.mjs   (from raptor-port/)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
const HERE = dirname(fileURLToPath(import.meta.url))
const lines = []
for (const f of readdirSync(HERE).filter(f => f.endsWith('-facts.json')).sort()) {
  const x = JSON.parse(readFileSync(resolve(HERE, f), 'utf8'))
  const r = x.rest, a = x.add
  const rows = [...new Set(r.jumps.map(j => j.top))].length
  lines.push([
    f.replace('-facts.json', ''), `${x.window.w}x${x.window.h}@${x.window.dpr}`, x.font.drawn.join('/'),
    `row ${r.row.w} look ${r.look} (${rows} line${rows > 1 ? 's' : ''}, ${r.row.h} high)`,
    r.jumps.map(j => `${j.words}${j.count ? ' ' + j.count : ''}${j.wordsFit ? '' : ' (OVERRUNS)'} ${j.w}`).join(' | '),
    `search>row ${r.gapFindRow}, row>button ${r.gapRowBtn}, button ${r.btn.w}x${r.btn.h}, button>first line ${r.gapFootFirst}, form open: row>form ${a.gapRowAdd}, page wider than the window ${r.pageWide}`,
  ].join('  ·  '))
}
writeFileSync(resolve(HERE, 'pc1-table.txt'), lines.join('\n') + '\n')
console.log(lines.join('\n'))
