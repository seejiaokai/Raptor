// p-probe2 v1 - walker P: what holds the phone's pinned rows (their elements and positions), and the drawn font by width
import { open, signIn, go, users, shot, say, J, closeAll, done, settle } from './p-lib.mjs'
say('p-probe2 v1')
const s = await open('jump142')
await signIn(s, 'ad2')
await go(s, 'admin')
await users(s)
const r = await s.page.evaluate(() => {
  const chain = []; let e = document.querySelector('#accFind')
  while (e && e !== document.body) { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); chain.push(`${e.tagName}#${e.id}.${String(e.className).slice(0, 40)} pos=${c.position} top=${c.top} y=${Math.round(r.top)} h=${Math.round(r.height)} smt=${c.scrollMarginTop}`); e = e.parentElement }
  const j = document.querySelector('.od-jumps'); const jc = []; let f = j
  while (f && f !== document.body && jc.length < 4) { const c = getComputedStyle(f); jc.push(`${f.tagName}#${f.id}.${String(f.className).slice(0, 40)} pos=${c.position} top=${c.top}`); f = f.parentElement }
  const cv = document.createElement('canvas').getContext('2d')
  const w = fam => { cv.font = '16px ' + fam; return cv.measureText('Hunter Outgoing Incoming WMQ').width }
  return { chain, jc, widths: { arial: w('Arial'), sans: w('sans-serif'), inter: w('"Inter Tight", sans-serif'), times: w('"Times New Roman"'), segoe: w('"Segoe UI"'), helv: w('Helvetica') } }
})
say(J(r, null, 1))
await shot(s, 'probe-users-top', null, 'css')
await done(s); await closeAll()
