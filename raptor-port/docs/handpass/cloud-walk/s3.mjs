// Step 3: every line of All changes in turn, twice, in list order or in reverse. v1
// node s3.mjs <new|main> <board|edit|view> <1229|ph|wk> <admin|member> <list|rev>
import fs from 'node:fs'
import { browser, flush } from './lib.mjs'
import { ready, hist, list, pressLine, line, say, sleep, go, board, pic } from './press.mjs'
const [build, where, size, who, order] = process.argv.slice(2), tag = [build, where, size, who, order].join('-')
const b = await browser(size === 'wk' ? 'webkit' : 'chrome')
const page = await ready(b, build, size === '1229' ? { w: 1229, h: 800, who } : { w: 402, h: 874, phone: true, who })
await go(page, where === 'view' ? 'viewsched' : 'editsched'); if (where === 'board') await board(page, 2)
await hist(page, { day: where === 'board' ? 'Wed' : 'Week', view: 'Everything' })
let L = await list(page); if (order === 'rev') L = L.reverse()
say(`step 3 ${tag}: ${L.length} lines that can be pressed`); await pic(page, `s3-${tag}-open`)
const out = []
for (const pass of [1, 2]) for (const [n, l] of L.entries()) {
  const r = await pressLine(page, l.i, { name: build === 'new' && pass === 1 ? `s3-${tag}-${String(n).padStart(2, '0')}` : null })
  if (build === 'new' && pass === 2 && !['WHOLE', 'START'].includes(r.verdict)) r.pic = await pic(page, `s3-${tag}-${String(n).padStart(2, '0')}-second`)
  out.push({ pass, n, key: l.key, words: r.words, v: r.verdict, moved: r.moved, cuts: r.cuts, box: r.box, view: r.view, covers: r.covers, f: r.f, title: r.title, bubTitle: r.bubTitle, bubBox: r.bubBox, winMoved: r.winMoved, note: r.note, cls: r.cls, pic: r.pic })
  say(line(`${pass}.${n} ${l.key}`, r))
}
fs.writeFileSync('/tmp/s3-' + tag + '.json', JSON.stringify(out))
say('page errors', page.errs); flush('s3 ' + tag); await b.close()
