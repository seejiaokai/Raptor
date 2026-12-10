/* X16 (Fable D16 = Astra D10) — an emptied box beside a removed line: two marks told apart, waiting, newest, older.
   Run: SZ=P | SZ=D node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x16 v1', SZ)
const N = s => `X16-${SZ}-${s}`
const W0 = ['1 X AWACS / NORTH / FL300 / 0800H - 1200H']
const { b, p } = await W.fresh(SZ)
W.log('wave0', await W.setLines(p, '#eWeek', W.DI, 0, W0))
await W.original(p)
await W.openAir(p, '#eWeek', W.DI, W.GI)
await W.typeLine(p, 1, '')          // the helo's words erased, its box kept
await W.pressX(p, 2)                 // the tanker removed
await W.closeAir(p)
W.log('saved', JSON.stringify(await W.traffic(p, W.DI, W.GI)))
/* the emptied box's own mark, as painted on the box (its ::after / decoration), and the gap dot */
const emptied = () => p.evaluate(() => {
  const b = [...document.querySelectorAll('#airBody [data-airi]')].find(b => b.value === '')
  if (!b) { const v = [...document.querySelectorAll('#airBody .airview > div:not(.trgone)')].find(d => d.textContent.trim() === ''); if (!v) return null; const s = v.querySelector('span[data-alc],span[data-aln]'); const t = s || v; const cs = getComputedStyle(t), af = getComputedStyle(t, '::after'), r = t.getBoundingClientRect(); return { list: 'read', h: v.getBoundingClientRect().height, cls: t.className, attrs: [...t.attributes].map(a => a.name + '=' + a.value).join(' '), deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, bgi: cs.backgroundImage.slice(0, 120), after: af.content !== 'none' ? { c: af.content, w: af.width, h: af.height, bg: af.backgroundColor, bd: af.borderBottomStyle + ' ' + af.borderBottomWidth + ' ' + af.borderBottomColor, br: af.borderRadius, sh: af.boxShadow } : null, rect: [r.x, r.y, r.width, r.height] } }
  const cs = getComputedStyle(b), af = getComputedStyle(b, '::after'), r = b.getBoundingClientRect()
  return { list: 'typing', cls: b.className, attrs: [...b.attributes].filter(a => /^data-al|title|class/.test(a.name)).map(a => a.name + '=' + a.value).join(' '), deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, bgi: cs.backgroundImage.slice(0, 160), bgs: cs.backgroundSize + ' ' + cs.backgroundPosition, after: af.content !== 'none' ? af.content : null, rect: [r.x, r.y, r.width, r.height] }
})
async function read(where, root, stage) {
  await W.openAir(p, root, W.DI, W.GI)
  const d = await W.dots(p), e = await emptied()
  await W.airPic(p, N(`${stage}-${where}`))
  if (e) await W.close(p, N(`${stage}-${where}-close`), { x: e.rect[0] - 30, y: e.rect[1] - 4, w: 200, h: (d.list === 'typing' ? 70 : 50) }, 2)
  W.log(`X16 ${stage} ${where}: ${W.dotsShort(d)}`); W.log(`X16 ${stage} ${where} emptied: ${JSON.stringify(e)}`)
  const dot = d.ds[0]
  const res = { order: d.order, dot: dot ? `${dot.waiting ? 'waiting' : 'out'} AL${dot.seq} bg ${dot.bg}` : 'NONE', emptied: e ? `${e.attrs || ''} ${e.cls} ${e.bgi || ''} after:${JSON.stringify(e.after)}` : 'NONE' }
  await W.closeAir(p); return res
}
const out = {}
out.waitingES = await read('editsched', '#eWeek', '1-waiting')
await W.weekDay(p, W.DI, 'viewsched'); await W.viewWork(p, W.DI, true)
out.waitingVO = await read('view-working', '#vWeek', '1-waiting'); await W.viewWork(p, W.DI, false)
await W.go(p, 'editsched'); await W.weekDay(p, W.DI)
W.log('AL1', JSON.stringify(await W.publishAL(p, W.DI)))
out.newestES = await read('editsched', '#eWeek', '2-newest')
await W.weekDay(p, W.DI, 'viewsched'); out.newestVO = await read('view-issued', '#vWeek', '2-newest')
await W.go(p, 'editsched'); await W.weekDay(p, W.DI)
W.log('elsewhere', await W.setLines(p, '#eWeek', W.DI, 0, ['1 X AWACS / NORTH / FL320 / 0800H - 1200H']))
W.log('AL2', JSON.stringify(await W.publishAL(p, W.DI)))
out.olderES = await read('editsched', '#eWeek', '3-older')
await W.weekDay(p, W.DI, 'viewsched'); out.olderVO = await read('view-issued', '#vWeek', '3-older')
for (const [k, v] of Object.entries(out)) W.log(`X16 ${SZ} ${k}: ${JSON.stringify(v)}`)
W.log('errs', JSON.stringify(p.errs)); await b.close()
