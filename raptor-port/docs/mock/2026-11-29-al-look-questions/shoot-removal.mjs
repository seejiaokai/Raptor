/* His idea of 29 Nov 26 (chat 221), drawn: a man taken off a duty desk and a deleted remark keep a mark where they were —
   a dotted line in the amendment's colour while waiting, a solid one while it is the newest out, a small dot in its colour
   once a later amendment is out. Reads the three stores stage-removal.mjs saved (Tuesday: AL1 takes Cinch off the first
   duty desk and deletes the remark "1B: BFM-3"; AL2 changes one programme time). Phone, Edit Schedule. Each "today" frame
   is the app as it draws itself; each drawn frame adds ONE transform: the colours try-out's own rules (his pick) plus the
   emptied-place rules below, on the place the change emptied. Nothing here builds. Run from raptor-port/:
     GW_URL=http://localhost:4817/ GW_STATE=<scratch> node docs/mock/2026-11-29-al-look-questions/shoot-removal.mjs */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync, mkdirSync } from 'node:fs'
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const HERE = path.dirname(fileURLToPath(import.meta.url))
const IMG = path.join(HERE, 'img'); mkdirSync(IMG, { recursive: true })
const TRY = path.join(HERE, '../2026-11-26-al-colours/src')
const LOOKS_CSS = readFileSync(path.join(TRY, 'looks.css'), 'utf8')
const LOOKS_JS = readFileSync(path.join(TRY, 'looks.js'), 'utf8')
const DI = 1, DESK = 'd:1.0.1', RMK = 'fr:1.0.0.0'
const MODE = process.env.MODE || 'draw'   // 'look' only pictures today's rows and prints their markup

/* THE EMPTIED-PLACE RULES (the proposal): .q-gone sits where the name or words were; its kind by class */
const GONE_CSS = `
.q-gone{display:inline-block;position:relative;width:34px;height:1em;vertical-align:baseline;pointer-events:none}
.q-gone.w::after,.q-gone.n::after{content:'';position:absolute;left:0;right:0;bottom:-1px;border-bottom:1.5px solid var(--qc)}
.q-gone.w::after{border-bottom-style:dotted}
.q-gone.o{width:9px}
.q-gone.o::after{content:'';position:absolute;left:2px;top:50%;width:5px;height:5px;margin-top:-2px;border-radius:50%;background:var(--qc);box-shadow:0 0 0 1px #0B0D10}
`

async function world(state) {
  const w = await K.world('p', path.join(K.STATE, state + '.json')); const p = w.p
  /* a plain sign-in: the kit's own step met "Your access is suspended" on these stores (not seen with this one) */
  await p.goto(K.URL_); await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 20000 }); await K.wait(p, 800)
  await p.addStyleTag({ content: K.MARK_CSS })
  await K.weekDay(p, w.sz, DI)
  return w
}
/* the desk row (the row holding the desk's other seat) and the remark's place */
const find = p => p.evaluate(([di, desk, rmk]) => {
  const day = [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"]`)].find(e => e.getBoundingClientRect().width)
  /* the emptied desk's own people box (its key d:1.0.1 is the SXO desk, the row under SDO) */
  const seat = [...day.querySelectorAll(`[data-fill="${desk}.+"]`)].find(e => e.getBoundingClientRect().width)
  const row = seat && seat.closest('.pl-row')
  if (seat) seat.setAttribute('data-qppl', '1')
  const r = [...day.querySelectorAll(`[data-txt="${rmk}"]`)].find(e => e.getBoundingClientRect().width)
  if (row) row.setAttribute('data-qrow', 'desk')
  if (r) r.setAttribute('data-qrmk', '1')
  return { seats: seat ? [...row.querySelectorAll('[data-slot]')].map(e => e.getAttribute('data-slot') + ' ' + e.className + ' ' + (e.getAttribute('data-alc') || e.getAttribute('data-aln') || '-')) : null,
    rowHTML: row ? row.outerHTML.replace(/\s+/g, ' ').slice(0, 900) : null, rmk: r ? { cls: r.className, alc: r.getAttribute('data-alc'), aln: r.getAttribute('data-aln'), text: r.textContent } : null }
}, [DI, DESK, RMK])
async function clipOf(p, sel) {
  await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await K.wait(p, 400)
  return p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); const day = document.querySelector('#eWeek section.day[data-day="1"]').getBoundingClientRect()
    const x0 = Math.max(0, day.left); return { x: Math.round(x0), y: Math.max(0, Math.round(r.top) - 30), width: Math.round(Math.min(innerWidth - x0, day.width)), height: Math.round(r.height + 60) } }, sel)
}
async function snap(p, clip, name) { await K.placeTags(p); await p.evaluate(() => { const t = document.getElementById('toastEl'); if (t) t.style.visibility = 'hidden' }); await p.screenshot({ path: path.join(IMG, name + '.png'), clip }); K.log('picture', name, JSON.stringify(clip)) }

for (const [state, kind, al] of [['rm-wait', 'w', 1], ['rm-new', 'n', 1], ['rm-old', 'o', 1]]) {
  const w = await world(state); const p = w.p
  const f = await find(p); K.fact('removal', 'phone ' + state, 'today', f)
  if (!f.seats || !f.rmk) throw new Error('row or remark not found in ' + state)
  const cd = await clipOf(p, '[data-qrow="desk"]'); await snap(p, cd, `rm-desk-${state}-today`)
  /* the waiting store kept the desk change but not the deleted remark (its words came back on reload): no remark frame there */
  const rmkOk = !f.rmk.text.trim()
  const cr = rmkOk ? await clipOf(p, '[data-qrmk="1"]') : null
  if (rmkOk) await snap(p, cr, `rm-rmk-${state}-today`)
  if (MODE !== 'look') {
    await p.addStyleTag({ content: LOOKS_CSS + GONE_CSS }); await p.addScriptTag({ content: LOOKS_JS })
    await p.evaluate(([di, kind, al]) => {
      const day = document.querySelector(`#eWeek section.day[data-day="${di}"]`)
      window.ALX.palette(window.ALX.HIS); window.ALX.look(document.documentElement, { look: 'c', puck: 'mix' }); window.ALX.underline(day, '3')
      const col = getComputedStyle(document.documentElement).getPropertyValue('--alx' + al).trim()
      const mk = () => { const s = document.createElement('span'); s.className = 'q-gone ' + kind; s.style.setProperty('--qc', col); return s }
      /* the desk: where Cinch's seat was, after the seat left on the row */
      const ppl = day.querySelector('[data-qppl="1"]')
      if (!ppl.querySelector('.seat')) ppl.insertAdjacentElement('afterbegin', mk())   // only once Cinch is gone from it
      /* the remark: inside its own emptied place; the app's own "AL1" tag or hint words are hidden there, never removed */
      const r = day.querySelector('[data-qrmk="1"]'); if (r && !r.textContent.trim()) { r.classList.add('q-hide-after'); r.appendChild(mk()) }
    }, [DI, kind, al])
    await p.addStyleTag({ content: '.q-hide-after::after{content:none !important}' })
    await p.evaluate(() => document.querySelector('[data-qrow="desk"]').scrollIntoView({ block: 'center' })); await K.wait(p, 300)
    await snap(p, cd, `rm-desk-${state}-a`)
    if (rmkOk) { await p.evaluate(() => document.querySelector('[data-qrmk="1"]').scrollIntoView({ block: 'center' })); await K.wait(p, 300); await snap(p, cr, `rm-rmk-${state}-a`) }
  }
  if (p.errs.length) K.log('ERRORS', state, p.errs.join(' | '))
  await w.b.close()
}
