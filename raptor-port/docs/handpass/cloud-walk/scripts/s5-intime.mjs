// Step 5: the board, Wednesday, WAVE 1's In-time line, from in sight, from the foot, from the top: the ring's top and left whole, the wave's title in sight.
// usage: s5-intime <new|main> <w> <h> <state>
import { start, show, hist, go1, row, pic, sleep } from './kit.mjs'
const [, , build, w, h, state] = process.argv
const p = await start({ build, w: +w, h: +h, state }); await show(p, 'board', 2); await hist(p, 'Wed')
const B = '#schedBoard .sb-boardwrap'
const look = () => p.evaluate(() => {
  const el = window.__w.el; if (!el) return 'no ring'
  const b = el.getBoundingClientRect(), hit = (x, y) => { const e = document.elementFromPoint(x, y); let held = null; for (let q = e; q && !q.contains(el); q = q.parentElement) if (/fixed|sticky/.test(getComputedStyle(q).position)) held = q; return !!e && !held }
  const top = []; for (let x = b.left - 2; x < b.left + 240; x += 6) top.push(hit(x, b.top - 2)); const left = []; for (let y = b.top - 2; y <= b.bottom + 2; y += 3) left.push(hit(b.left - 2, y))
  const t = el.closest('.sb-go').querySelector('.sb-go-h'), q = t.getBoundingClientRect(), wrap = document.querySelector('#schedBoard .sb-boardwrap').getBoundingClientRect()
  return { ringTop: top.every(Boolean), ringLeft: left.every(Boolean), clip: b.left - 3 >= wrap.left && b.top - 3 >= wrap.top, title: t.innerText.split('\n')[0], titleBox: [q.left, q.top, q.right, q.bottom].map(Math.round), titleSeen: hit(q.left + 40, q.top + 4) && hit(q.left + 40, q.bottom - 4) && q.top >= wrap.top }
})
for (const from of ['in sight', 'foot', 'top', 'just under the bar', 'half off the foot']) {
  await p.evaluate(from => {
    const B = document.querySelector('#schedBoard .sb-boardwrap'), el = B.querySelector('.intimes'), b = el.getBoundingClientRect(), r = B.getBoundingClientRect()
    const y = { foot: B.scrollHeight, top: 0, 'in sight': B.scrollTop + b.top - r.top - 200, 'just under the bar': B.scrollTop + b.top - r.top - 1, 'half off the foot': B.scrollTop + b.top - r.bottom + b.height / 2 }[from]
    B.scrollTo({ top: y, behavior: 'instant' })
  }, from); await sleep(120)
  const y0 = await p.evaluate(s => document.querySelector(s).scrollTop, B)
  const r = await go1(p, /^it:2/); const v = await look(); const y1 = await p.evaluate(s => document.querySelector(s).scrollTop, B)
  await row(p, `${w} from ${from} (${Math.round(y0)} > ${Math.round(y1)})`, r, `s5-${build}-${w}-${from.replaceAll(' ', '-')}`, true); console.log('   ', JSON.stringify(v))
}
console.log('# errors', p.errs.join(';')); await p.b.close()
