// e-hair v1 - walker E: J34 at PC200 (the phone's layout) - where is the hairline drawn once stuck? Reads ::before and
// ::after of the pinned parts (#accTop, .od-topwrap, .od-jumps and their parents) and their border-bottom, at rest and
// stuck; a picture of the band's foot each time. Hunter, jump142.
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, row, dump, boxOf } from './e-lib.mjs'
say('e-hair v1')
const s = await open('jump142', { dz: 2 }); const P = s.page
await signIn(s, 'ad2'); await users(s)
const read = () => P.evaluate(() => {
  const els = [...new Set(['#accTop', '.od-topwrap', '.od-jumps'].map(q => document.querySelector(q)).filter(Boolean).flatMap(e => [e, e.parentElement]))]
  return els.map(e => { const a = getComputedStyle(e, '::after'), b = getComputedStyle(e, '::before'), c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { el: e.id || e.className.slice(0, 30), top: Math.round(r.top), bottom: Math.round(r.bottom), stuck: e.getAttribute('data-stuck'), after: a.content !== 'none' ? `${a.height} ${a.backgroundColor} op${a.opacity} @${a.bottom}` : 'none', before: b.content !== 'none' ? `${b.height} ${b.backgroundColor} op${b.opacity}` : 'none', borderB: c.borderBottomWidth + ' ' + c.borderBottomColor, shadow: c.boxShadow.slice(0, 40) } })
})
await toTop(s); const a = await read(); const wb = await boxOf(s, '.od-topwrap'); await shot(s, 'J34h-pc200-rest-band', { x: 0, y: 0, w: 768, h: (wb?.y ?? 0) + (wb?.h ?? 150) + 20 })
await toY(s, 1500); const b = await read(); const wb2 = await boxOf(s, '.od-topwrap'); await shot(s, 'J34h-pc200-stuck-band', { x: 0, y: 0, w: 768, h: (wb2?.y ?? 0) + (wb2?.h ?? 150) + 20 })
say('HAIR', J({ rest: a, stuck: b }))
row('J34 pc200 hairline', 'RECORD', { rest: a, stuck: b }, ['J34h-pc200-rest-band.png', 'J34h-pc200-stuck-band.png'])
dump('hair.json'); await done(s); await closeAll()
