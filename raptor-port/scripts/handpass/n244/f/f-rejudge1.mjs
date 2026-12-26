// f-rejudge1 v2 - walker F: f-s1 v1's 48 presses re-judged from its printed lines (.tmp/n244-f/f-s1.out - the run's
// JSON was never written: f-s1 v1 stopped on a missing semicolon AFTER the 48 presses and its two verdict rows). The
// white judged as f-jump v2 does (the app's near-white, every channel >= 235); every other test as f-jump v1's.
import { readFileSync } from 'node:fs'
console.log('f-rejudge1 v2')
const txt = readFileSync(new URL('../../../../.tmp/n244-f/f-s1.out', import.meta.url), 'utf8')
const re = /^\s+\[(.+?)\] (.+?) -> (\w+): \w+ cur=(\S+) find="(.*?)" nomatch=(\d+) ppl="(.*?)" rows=(\d+) lit=(\S*) litSeq=(\S*) white=(\S*) col=(\S*) head=(\S+) line=(\S+) y=(\d+)\/(\d+) grey-before=(\S+) \| on page: (.*?) \| on Users before: (.*)$/
const out = []
for (const ln of txt.split('\n')) { const m = ln.match(re); if (m) out.push({ label: m[1], page: m[2], k: m[3], cur: m[4], find: m[5], nomatch: +m[6], ppl: m[7], rows: +m[8], lit: m[9], litSeq: m[10].split('>').filter(Boolean), white: m[11].split('>').filter(Boolean), col: m[12].split('>').filter(Boolean), head: +m[13], line: +m[14], y: +m[15], max: +m[16], greyBefore: m[17], onPage: m[18], onUsers: m[19] }) }
const judge = o => {
  const why = []
  if (o.cur !== 'admin') why.push('cur')
  if (o.find !== '') why.push('find')
  if (o.nomatch) why.push('nomatch')
  if (!/People · 59/.test(o.ppl)) why.push('whole')
  if (o.lit !== o.k || o.litSeq.at(-1) !== o.k) why.push('lit')
  if (!o.white.includes(o.k)) why.push('whitemark')
  if (!o.col.some(c => c.split('.').every(v => +v >= 235))) why.push('painted')
  const atLine = Math.abs(o.head - o.line) <= 2, atEnd = o.y >= o.max - 1 && o.head >= o.line - 2 && o.head < 730
  if (!(atLine || atEnd)) why.push('place')
  if (o.greyBefore !== 'false' || /grey/.test(o.onPage)) why.push('grey on page')
  return why
}
const by = {}
for (const o of out) { by[o.label] ||= { n: 0, ok: 0, bad: [] }; by[o.label].n++; const w = judge(o); if (!w.length) by[o.label].ok++; else by[o.label].bad.push(`${o.page}/${o.k}: ${w.join(',')}`) }
console.log('lines read', out.length)
console.log(JSON.stringify(by, null, 1))
const place = {}
for (const o of out) { place[o.k] ||= new Set(); place[o.k].add(`head ${o.head} (line ${o.line}) page ${o.y}/${o.max}`) }
console.log(JSON.stringify(Object.fromEntries(Object.entries(place).map(([k, v]) => [k, [...v]]))))
const users = {}
for (const o of out) users[o.label] = o.onUsers
console.log('jumps on Users with each search', JSON.stringify(users, null, 1))
console.log('peak painted colour of the white', [...new Set(out.map(o => o.col.sort((a, b) => b.split('.').reduce((x, v) => x + +v, 0) - a.split('.').reduce((x, v) => x + +v, 0))[0]))].join(' | '))
