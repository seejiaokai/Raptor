// What the steps share: a man placed, the strip read as names, PASS / FAIL lines.
import { log, vis, strip, pic, signIn, board } from './lib.mjs'
export const B = '#schedBoard', W3 = '#eWeek .day[data-day="3"]'
const MN = process.argv[2] === 'main'   // main is only the 'before': where it differs is no verdict
export const tally = { pass: 0, fail: 0 }
export function check(ok, what, saw) { ok ? tally.pass++ : tally.fail++; log(`  ${ok ? (MN ? 'main: same' : 'PASS') : (MN ? 'main: DIFFERS' : 'FAIL')} ${what} | saw: ${typeof saw === 'string' ? saw : JSON.stringify(saw)}`); return ok }
export function done(name) { log(`= ${name}: ${tally.pass} pass, ${tally.fail} fail`); tally.pass = tally.fail = 0 }
// callsigns by the puck's own text, from whichever surface is asked
const callsigns = (p, root) => p.evaluate(r => {
  const el = [...document.querySelectorAll(r + ' .availpuck')].find(e => e.getBoundingClientRect().width > 0)
  const o = {}
  for (const x of el?.querySelectorAll('.ap-grid [data-person]') || []) {
    const t = x.innerText.replace(/\s+/g, ' ').trim().replace(/^[A-Z]{1,2}\d?\s(?=[A-Z][a-z])/, '').replace(/\s\S{1,2}$/, '')
    if (!o[x.dataset.person]) o[x.dataset.person] = t
  }
  return o
}, root)
// { waves: [{ h, n, names }], all: [names], ok } — names = everyone the wave line counts
export async function read(p, root = B) {
  const rows = await strip(p, root), cs = await callsigns(p, root)
  if (!rows) return null
  const uniq = r => [...new Set(r.names)].map(i => cs[i] || i)
  const allRow = rows.find(r => /all day/i.test(r.h) && r !== rows[0])
  const all = allRow ? uniq(allRow) : []
  const waves = rows.filter(r => /can fly/i.test(r.h)).map(r => ({ h: r.h.toLowerCase(), n: +/· (\d+) can fly/i.exec(r.h)[1], own: uniq(r).sort(), names: [...uniq(r), ...all].sort() }))
  // every count printed must be the count of the names it stands for, no man twice
  const bad = waves.filter(w => w.n !== w.names.length && !(w.n === 0)).map(w => `${w.h}: ${w.names.length} names`)
  if (allRow && +/(\d+)$/.exec(allRow.h)[1] !== all.length) bad.push('all day count')
  return { waves, all: all.sort(), bad }
}
export const where = (st, cs) => st.waves.map((w, i) => w.names.includes(cs) ? i + 1 : 0).filter(Boolean).join(',') || 'none'
export async function place(s, slot, cs) {
  const p = s.p, el = vis(p, `#sbBoard [data-slot="${slot}"]`)
  await el.scrollIntoViewIfNeeded(); await el.click(); await p.waitForTimeout(250)
  await vis(p, `#sbRoster [data-person]:has-text("${cs}")`).click(); await p.waitForTimeout(400)
  const got = await vis(p, `#sbBoard [data-slot="${slot}"]`).innerText()
  if (!got.includes(cs)) throw new Error(`${cs} did not land in ${slot}: ${got}`)
}
export async function addWave(s, di, kind) {
  await vis(s.p, `#sbBoard [data-wvadd="${di}"]`).click(); await s.p.waitForTimeout(250)
  await vis(s.p, `.wavemenu [data-wmkind="${kind}"]`).click(); await s.p.waitForTimeout(450)
}
export async function press(s, sel) { const e = vis(s.p, sel); await e.scrollIntoViewIfNeeded(); await e.click(); await s.p.waitForTimeout(400) }
// the day's flying boxes, as they read on the board
export const boxes = p => p.evaluate(() => {
  const o = {}
  for (const e of document.querySelectorAll('#sbBoard [data-bfld^="ff:"]')) { const [, k, f] = /^ff:(.*)\.(\w+)$/.exec(e.dataset.bfld); (o[k] ||= {})[f] = e.value ?? e.innerText }
  const it = [...document.querySelectorAll('#sbBoard [data-itline]')].map(e => e.dataset.itline + ' ' + e.innerText.trim())
  return { lines: Object.entries(o).map(([k, v]) => `${k} ${v.cs} R${v.rl} B${v.br} ${v.to}-${v.ld}`), it }
})
export async function reload(s, di = 3) { await signIn(s); await board(s, di) }
export { log, pic, vis }
// a row's own CX, by its button and the box it raises
export async function cx(s, key, on) {
  await press(s, `#sbBoard [data-lcx="${key}"]`)
  await press(s, on ? '#cxSave' : '#cxUn')
  const lit = await vis(s.p, `#sbBoard [data-lcx="${key}"]`).evaluate(e => e.classList.contains('on'))
  if (lit !== on) throw new Error(`CX on ${key} did not ${on ? 'take' : 'lift'}`)
}
// who sits in a line: callsigns
export const crew = (p, pre) => p.evaluate(k => [...document.querySelectorAll(`#sbBoard [data-slot^="${k}"]`)].map(e => (e.innerText.match(/[A-Z][a-z]+/) || [''])[0]).filter(Boolean), pre)
