// q-s11 v1 - walker Q, the 375 phone (SE): J51's hundred - 41 Walk men added through "+ Add a person" (Hunter, a fresh
// jump142) until "People · 100"; the row of jumps read after every add (the look judged again with no resize); nothing
// cut, nothing wider than the screen. Each man: callsign "Walk" + two letters, initials, Pilot, the first CAT.
import { open, signIn, go, users, jumps, jstr, band, shot, say, J, closeAll, done, settle, sleep, tapAt, toTop, row, dump, boxOf, mark, noteNow, assertWhole } from './q-lib.mjs'
say('q-s11 v1')
const s = await open('jump142', { P: 'SE' }); const P = s.page
await signIn(s, 'ad2'); await go(s, 'admin'); await users(s); await assertWhole(s)
const look = () => P.evaluate(() => { const bs = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1); const t = b => [...b.querySelectorAll('*')].filter(n => n.children.length === 0 && n.getBoundingClientRect().width > 1).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim(); return { rows: new Set(bs.map(b => Math.round(b.getBoundingClientRect().top))).size, texts: bs.map(t), w: bs.map(b => Math.round(b.getBoundingClientRect().width * 10) / 10), cut: bs.filter(b => [...b.querySelectorAll('*'), b].some(n => n.scrollWidth > n.clientWidth + 1 && n.clientWidth > 0)).map(b => b.dataset.jump), wide: document.documentElement.scrollWidth > innerWidth + 1, head: document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim() } })
const seq = []
const L0 = await look(); seq.push({ n: 0, ...L0 }); await shot(s, 'J51h-SE-0-before', { x: 0, y: 0, w: 375, h: 260 })
await toTop(s); await tapAt(s, '#accAddOpen', null, 700)
const A = 'abcdefghijklmnopqrstuvwxyz'
for (let i = 0; i < 41; i++) {
  const cs = 'Walk' + A[Math.floor(i / 26)] + A[i % 26] + 'q'
  await tapAt(s, '#accAddCs', null, 100); await P.keyboard.type(cs, { delay: 5 })
  const ini = await P.evaluate(() => { const i = [...document.querySelectorAll('#accAddBlock input')].find(i => i.getBoundingClientRect().width > 1 && /ini/i.test((i.id || '') + (i.placeholder || '') + (i.getAttribute('aria-label') || ''))); i?.setAttribute('data-pw', 'ini'); return !!i })
  if (ini) { await tapAt(s, '[data-pw="ini"]', null, 50); await P.keyboard.type('W' + A[i % 26].toUpperCase()) }
  await P.locator('#accAddSeat').selectOption({ label: 'Pilot' }).catch(() => {})
  const cats = await P.evaluate(() => [...(document.querySelector('#accAddCat')?.options || [])].map(o => o.value)); if (cats.length > 1) await P.locator('#accAddCat').selectOption(cats[1]).catch(() => {})
  await P.evaluate(() => document.activeElement?.blur())
  const add = await mark(s, '#accAddBlock button', '^Add person$', 'add')
  if (!add) { say('no Add person button at', i); break }
  const ab = await boxOf(s, add); const vh = await P.evaluate(() => innerHeight)
  if (ab.y + ab.h > vh - 4) { await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), ab.y + ab.h - vh + 40); await settle(s) }
  await tapAt(s, add, null, 350)
  const L = await look(); seq.push({ n: i + 1, ...L })
  if (L.head && /People · (99|100)\b/.test(L.head)) await shot(s, `J51h-SE-${L.head.match(/\d+/)[0]}`, null, 'css')
  if (i % 10 === 0) say(i, L.head, L.texts.join('|'), L.w.join(','))
  await toTop(s)
}
const changes = seq.filter((x, i) => i === 0 || J([x.rows, x.texts.map(t => /\d/.test(t)), x.w]) !== J([seq[i - 1].rows, seq[i - 1].texts.map(t => /\d/.test(t)), seq[i - 1].w]))
await toTop(s); await shot(s, 'J51h-SE-after', { x: 0, y: 0, w: 375, h: 260 })
row('J51 SE (the hundred)', seq.some(x => x.cut.length || x.wide) ? 'FAIL' : 'RECORD', { last: seq.at(-1), changes: changes.map(x => `${x.n}: ${x.head} ${x.rows}rows ${x.texts.join('|')} w=${x.w.join(',')}`), errs: s.errs }, ['J51h-SE-0-before.png', 'J51h-SE-99.png', 'J51h-SE-100.png', 'J51h-SE-after.png'])
dump('q-s11.json'); await done(s); await closeAll()
