// A busy published Wednesday: AL1 and AL2 out, AL3 waiting, each with changes and deletions, all through the app's own
// controls (alw-lib). Then pictures of the day, phone and desktop: as built (A), with no deletion marks (B), and with
// marks only for people taken off (C). B and C are drawn by taking the marks off the deleted places on the page.
// Run from raptor-port/, against a served build: ALW_URL=http://localhost:<port>/ ALW_OUT=<a scratch folder> node docs/mock/2026-12-01-al-look-readings/busy.mjs
import * as L from '../../../scripts/handpass/alw-lib.mjs'
import { writeFileSync } from 'node:fs'
const OUTD = process.env.ALW_OUT
const WED = 2
const day = L.daySel(WED)
const { b, ctx, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched')
await L.publishDay(p, WED)

const find = () => p.evaluate(d => {
  const R = document.querySelector(d)
  const seats = [...R.querySelectorAll('.acrow .seat[data-slot]')].filter(s => s.querySelector('[data-person]')).map(s => s.dataset.slot)
  const rmks = [...R.querySelectorAll('[data-txt^="fr:"]')].filter(e => (e.value ?? e.textContent).trim()).map(e => e.dataset.txt)
  const jets = [...new Set([...R.querySelectorAll('.stchip.on[data-store]')].map(c => c.dataset.store.split('.').slice(0, 4).join('.')))]
  const areas = [...R.querySelectorAll('.areacell[data-area]')].filter(e => e.textContent.trim()).map(e => e.dataset.area)
  const tos = [...R.querySelectorAll('[data-txt$=".to"]')].filter(e => e.textContent.trim()).map(e => e.dataset.txt)
  const lds = [...R.querySelectorAll('[data-txt$=".ld"]')].filter(e => e.textContent.trim()).map(e => e.dataset.txt)
  const msns = [...R.querySelectorAll('[data-txt$=".msn"]')].filter(e => e.textContent.trim()).map(e => e.dataset.txt)
  return { seats, rmks, jets, areas, tos, lds, msns }
}, day)
const blur = async () => { await p.evaluate(() => document.activeElement && document.activeElement.blur()); await L.wait(p, 600) }
const typeOut = async sel => { const e = p.locator(`${day} ${sel}`).filter({ visible: true }).first(); await e.scrollIntoViewIfNeeded(); await e.click(); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); await blur() }
const storesOff = async jet => { for (let i = 0; i < 6; i++) { const c = p.locator(`${day} .stchip.on[data-store^="${jet}."]`).first(); if (!(await c.count())) break; await c.click(); await L.wait(p, 300) } }
const log = (...a) => L.log(...a)

let f = await find(); log('found', JSON.stringify(f))
// AL1: a take-off moved, one man swapped for another, one man taken off, a remark deleted, a jet's stores all off, an area cleared
log('AL1 to', await L.typeKey(p, f.tos[0], '10:20'))
log('AL1 swap off', await L.takeOff(p, f.seats[1])); log('AL1 swap on', await L.putAny(p, `${day} .seat[data-slot="${f.seats[1]}"]`))
log('AL1 off', await L.takeOff(p, f.seats[2]))
log('AL1 rmk', await L.typeKey(p, f.rmks[0], ''))
await storesOff(f.jets[0])
if (f.areas[0]) await typeOut(`.areacell[data-area="${f.areas[0]}"]`)
log('AL1', JSON.stringify(await L.publishAL(p, WED)))
// AL2: a mission renamed, a landing moved, a remark changed, another man taken off
f = await find(); log('found2', JSON.stringify(f))
log('AL2 msn', await L.typeKey(p, f.msns[1] || f.msns[0], 'BFM'))
log('AL2 ld', await L.typeKey(p, f.lds[f.lds.length - 1], '14:30'))
log('AL2 rmk', await L.typeKey(p, f.rmks[1] || f.rmks[0], 'RED AIR 2'))
log('AL2 off', await L.takeOff(p, f.seats[f.seats.length - 1]))
log('AL2', JSON.stringify(await L.publishAL(p, WED)))
// AL3 waiting: a take-off typed, a remark deleted
f = await find()
log('AL3 to', await L.typeKey(p, f.tos[f.tos.length - 1], '13:05'))
log('AL3 rmk', await L.typeKey(p, f.rmks[f.rmks.length - 1], ''))
log('state', JSON.stringify(await L.dayState(p, WED)))
const st = await ctx.storageState(); writeFileSync(`${OUTD}/state.json`, JSON.stringify(st))
await b.close()

// strip the marks off deleted places, as B (all) or C (keep people taken off) would draw them
const strip = (pg, keepPeople) => pg.evaluate(keep => {
  const A = ['data-alc', 'data-aln', 'data-alo']
  const clear = e => A.forEach(a => e.removeAttribute(a))
  document.querySelectorAll('.stgone').forEach(e => e.remove())
  if (!keep) {
    document.querySelectorAll('.algone').forEach(e => { if (e.classList.contains('seat') || e.classList.contains('addz') || e.classList.contains('sb-slot')) { clear(e); e.classList.remove('algone') } else e.remove() })
    /* a cockpit seat a man was taken off: the empty seat itself carries the number */
    document.querySelectorAll('.seat:is([data-alc],[data-aln],[data-alo])').forEach(e => { if (!e.querySelector('[data-person]')) clear(e) })
  }
  for (const e of document.querySelectorAll('[data-alc],[data-aln],[data-alo]')) {
    if (e.classList.contains('seat') || e.classList.contains('algone') || e.closest('.alkey,.verchip,.al-tag,.dip-al')) continue
    const v = (e.value != null && e.tagName !== 'BUTTON') ? e.value : e.textContent
    if (!String(v || '').trim() || e.classList.contains('alemp') || e.classList.contains('alhemp')) clear(e)
  }
}, keepPeople)

for (const size of ['PC', 'D']) {
  const w = await L.world(size, `${OUTD}/state.json`)
  await L.signIn(w.p); await L.go(w.p, 'editsched'); await L.weekDay(w.p, WED); await L.wait(w.p, 4500)
  const shoot = async tag => {
    /* the app's top bar stays put over the page; a picture of the whole day scrolls under it, so it is hidden for the picture */
    await w.p.evaluate(d => { const D = document.querySelector(d); for (const e of document.querySelectorAll('body *')) { if (D.contains(e) || e.contains(D)) continue; const ps = getComputedStyle(e).position; if (ps === 'fixed' || ps === 'sticky') e.style.visibility = 'hidden' } }, day)
    const el = w.p.locator(day).first(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${OUTD}/busy-${size}-${tag}.png` }) }
  await shoot('A')
  await strip(w.p, true); await shoot('C')
  await L.go(w.p, 'viewsched'); await L.go(w.p, 'editsched'); await L.weekDay(w.p, WED); await L.wait(w.p, 800)
  await strip(w.p, false); await shoot('B')
  log(size, 'errors', JSON.stringify(w.p.errs))
  await w.b.close()
}
console.log('done')
