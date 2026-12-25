/* The pictures (kit.mjs says how to run it, after stage.mjs). "-now" is the app untouched; "-new" has the one transform named beside it.
   The orange outline marks the place and takes no room: every marked box is asserted unmoved.
   The new warning's lines are worked out from the day's own rows (simLines), never typed in. */
import { world, LIB, SHOTS, FRI, sleep, check, record } from './kit.mjs'
let phone, size
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)

/* THE RULE AS DRAWN: two sessions on one sim whose hours overlap. A cancelled row and the AMT's BRIEF and DEBRIEF rows are left out, a row
   with no start too; an end nobody typed is the app's own assumed 90 minutes, said so. One end meeting the next start is no overlap */
const simLines = p => p.evaluate(D => {
  const mins = t => { const m = /^(\d\d):?(\d\d)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null }
  const hm = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`, out = []
  for (const kind of ['amt', 'oft']) {
    const rows = window.DAYS[D].sims[kind].map((r, i) => ({ r, i, s: mins(r.str), e: mins(r.end) ?? (mins(r.str) == null ? null : mins(r.str) + 90) }))
      .filter(x => !x.r.cx && x.s != null && !(kind === 'amt' && /^\s*BRIEF|DEBRIEF/i.test(x.r.label || ''))).sort((a, b) => a.s - b.s)
    const say = x => `${x.r.label ? `${kind.toUpperCase()} ${x.r.label}` : `this ${kind.toUpperCase()} row`} ${hm(x.s)}–${hm(x.e)}${mins(x.r.end) == null ? ' (end assumed)' : ''}`
    rows.forEach((a, n) => rows.slice(n + 1).forEach(b => { if (a.s < b.e && b.s < a.e) out.push({ msg: `Sim conflict: ${say(a)} & ${say(b)}`, keys: [a, b].map(x => `sr:${D}.${kind}.${x.i}`) }) }))
  }
  return out
}, FRI)

/* THE MARK AS DRAWN: a thin red edge on the start and end boxes of both sessions — the amber one the app puts round a flight's two equal
   times, in red. On the week, where a time has no box of its own and its digits start at the very edge, the line stands 1px clear of them.
   An end not typed keeps its own look. Returns how many boxes it reached on this screen */
const redTimes = (p, root, lines) => p.evaluate(([root, keys]) => {
  if (!document.getElementById('mock-css')) document.head.insertAdjacentHTML('beforeend', '<style id="mock-css">.mock-simtm{outline:1px solid var(--hard);outline-offset:1px;border-radius:3px}input.mock-simtm{outline:0;box-shadow:inset 0 0 0 1px var(--hard)!important;border-color:var(--hard)!important}</style>')
  let n = 0
  for (const k of keys) for (const f of ['str', 'end']) for (const e of document.querySelectorAll(`${root} [data-txt="${k}.${f}"],${root} [data-bfld="${k}.${f}"]`))
    if (e.getClientRects().length && (e.value ?? e.textContent).trim()) { e.classList.add('mock-simtm'); n++ }
  return n
}, [root, [...new Set(lines.flatMap(l => l.keys))]])

const msgHTML = m => m.replace('&', '&amp;').replace(/\d\d:\d\d–\d\d:\d\d/g, t => `<span style="white-space:nowrap">${t}</span>`)
/* orange outline on the elements asked for, each asserted unmoved */
const mark = (p, sels, off = 3) => p.evaluate(([sels, off]) => {
  document.querySelectorAll('[data-mk]').forEach(e => { e.style.outline = ''; e.style.outlineOffset = ''; e.removeAttribute('data-mk') })
  let n = 0
  for (const sel of sels) for (const e of document.querySelectorAll(sel)) {
    if (!e.getClientRects().length) continue
    const a = JSON.stringify(e.getBoundingClientRect()); e.style.outline = '2.5px solid #ff8a00'; e.style.outlineOffset = off + 'px'; e.dataset.mk = '1'
    if (JSON.stringify(e.getBoundingClientRect()) !== a) throw Error('the mark moved ' + sel); n++
  }
  return n
}, [sels, off])
/* the picture: the box round the elements asked for, brought clear of the bars at the top first */
async function clip(p, name, sels, { pad = 8, up = 150, foot = 0, want } = {}) {
  await p.mouse.move(2, 2); await p.evaluate(() => document.activeElement?.blur())
  await p.locator(sels[0] + ':visible').first().evaluate((e, up) => { e.scrollIntoView({ block: 'start', inline: 'nearest' }); let q = e.parentElement; while (q && q !== document.body) { if (q.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(q).overflowY)) { q.scrollTop -= up; return } q = q.parentElement } scrollBy(0, -up) }, up)
  await sleep(400)
  const r = await p.evaluate(sels => { const b = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()); return [Math.min(...b.map(x => x.left)), Math.min(...b.map(x => x.top)), Math.max(...b.map(x => x.right)), Math.max(...b.map(x => x.bottom))] }, sels)
  const v = p.viewportSize(), x = Math.max(0, r[0] - pad), y = Math.max(0, r[1] - pad), c = { x, y, width: Math.min(v.width, r[2] + pad) - x, height: Math.min(v.height, r[3] + pad + foot) - y }
  if (want) check(`${name} drawn part still there`, await p.locator(want + ':visible').count() > 0, true)
  check(`${name} whole`, r[3] + pad <= v.height + pad && r[1] >= 0, true)
  await p.screenshot({ path: `${SHOTS}/${name}-${size}.png`, clip: c }); record(name, c)
}

const DAY = `#eWeek .day[data-day="${FRI}"]`, TX = i => `${DAY} .pl-row:has([data-txt="sr:${FRI}.oft.${i}.str"])`
/* the day on Edit Schedule brought into view; Friday's open list built from Thursday's own open one */
async function week(p) {
  await LIB.go(p, 'editsched')
  await p.evaluate(d => { const e = document.querySelector(`#eWeek .day[data-day="${d}"]`); e.scrollIntoView({ block: 'start', inline: 'center' }) }, FRI); await sleep(700)
  check('Friday in view', await p.evaluate(d => { const r = document.querySelector(`#eWeek .day[data-day="${d}"]`).getBoundingClientRect(); return r.left >= -2 && r.right <= innerWidth + 2 }, FRI), true)
}
async function list(p, lines) {
  await p.evaluate(d => document.querySelector(`#eWeek .day[data-day="${d}"] [data-daywarn]`).click(), FRI - 1); await sleep(500)
  const src = await p.evaluate(d => { const b = document.querySelector(`#eWeek .day[data-day="${d}"] .dwbox.open`); return { box: b.outerHTML, row: b.querySelector('.witem.hard:not(.wtr)').outerHTML } }, FRI - 1)
  await p.evaluate(d => document.querySelector(`#eWeek .day[data-day="${d}"] [data-daywarn]`).click(), FRI - 1); await sleep(500); await week(p)
  return p.evaluate(([d, src, rows]) => {
    const day = document.querySelector(`#eWeek .day[data-day="${d}"]`), body = day.querySelector('.day-body')
    const t = document.createElement('div'); t.innerHTML = src.box; const box = t.firstElementChild; box.dataset.dwbox = d; box.classList.add('mock-new')
    const bar = box.querySelector('.daywarn'), n = rows.length; bar.className = 'daywarn hard'
    bar.querySelector('b').textContent = `⚠ ${n} issue${n > 1 ? 's' : ''}`; bar.querySelector('b').nextSibling.textContent = ` · ${n} warning${n > 1 ? 's' : ''}`
    const l = box.querySelector('.dwlist'); l.innerHTML = rows.map(() => src.row).join('')
    ;[...l.children].forEach((e, i) => { const w = e.querySelector('.wtx'), code = w.querySelector('.wcode'); code.textContent = 'Sim conflict'; w.innerHTML = code.outerHTML + '<b></b>' + rows[i] })
    day.querySelector('.mock-new')?.remove(); body.insertBefore(box, body.firstChild)
    return [bar.innerText.replace(/\s+/g, ' ').trim(), ...[...l.children].map(e => [e.innerText.replace(/\s+/g, ' ').trim(), Math.round(e.getBoundingClientRect().height)])]
  }, [FRI, src, lines.map(l => msgHTML(l.msg))])
}
const SCENES = {
  sim: async w => {
    const p = w.page; await week(p)
    check('no warning on Friday today', await p.locator(`${DAY} .dwbox`).count(), 0)
    check('two sessions marked', await mark(p, [TX(1), TX(2)], -1), 2)
    await clip(p, 'sim-sims-now', [`${DAY} .sec-sim .sub-h`, TX(0), TX(1), TX(2)]); await clip(p, 'sim-head-now', [`${DAY} .day-head`, `${DAY} .day-sign`], { foot: 56 })
    const L = await simLines(p); check('one line', L.map(l => l.msg), ['Sim conflict: OFT EP-6 14:00–15:30 & OFT EP-7 15:00–16:30'])
    record('list', await list(p, L)); await mark(p, [`${DAY} .mock-new .witem`]); await clip(p, 'sim-head-new', [`${DAY} .day-head`, `${DAY} .mock-new`], { want: `${DAY} .mock-new .witem` })
    check('four time boxes red', await redTimes(p, '#eWeek', L), 4); await mark(p, []); await clip(p, 'sim-sims-new', [`${DAY} .sec-sim .sub-h`, TX(0), TX(1), TX(2)], { want: `${DAY} .mock-simtm` })
  },
  board: async w => {
    const p = w.page; if (phone) return
    await LIB.board(p, FRI); await sleep(500)
    const S = '#schedBoard .sb-panel.simr', R = i => `${S} .sb-arow:has([data-bfld="sr:${FRI}.oft.${i}.str"])`
    const shot = async (name, want, rows = []) => {
      await p.mouse.move(2, 2); await p.evaluate(() => { document.activeElement?.blur(); const s = [...document.querySelectorAll('#schedBoard .sb-panel.simr')].find(e => e.getClientRects().length); s.scrollIntoView({ block: 'start' }); let q = s.parentElement; while (q && !(q.scrollTop > 0)) q = q.parentElement; if (q) q.scrollTop -= 8 }); await sleep(400)
      if (want) check(name + ' drawn part still there', await p.locator(want + ':visible').count() > 0, true)
      const b = await p.locator(S + ':visible').first().boundingBox(), l = await p.locator('#sbWarn:visible').first().boundingBox(), y = Math.min(b.y, l.y) - 6
      record(name, [b, l, y])
      /* a row runs on past the picture's right edge, so its orange box is laid over the part shown, whole on all four sides */
      await p.evaluate(rows => { for (const s of rows) { const r = [...document.querySelectorAll(s)].find(e => e.getClientRects().length).getBoundingClientRect(); document.body.insertAdjacentHTML('beforeend', `<div class="mock-over" style="position:fixed;z-index:99999;pointer-events:none;box-sizing:border-box;border:2.5px solid #ff8a00;left:${r.left}px;top:${r.top}px;width:${690 - r.left}px;height:${r.height}px"></div>`) } }, rows)
      check(name + ' rows marked', await p.locator('.mock-over').count(), rows.length)
      const n = await p.locator(`${S} .sb-note:visible`).first().boundingBox()
      await p.screenshot({ path: `${SHOTS}/${name}-list-desk.png`, clip: { x: l.x, y: l.y - 4, width: 1536 - l.x, height: Math.min(l.height, 100) + 8 } })
      await p.screenshot({ path: `${SHOTS}/${name}-sims-desk.png`, clip: { x: 6, y: b.y - 6, width: 690, height: n.y - b.y + 4 } }); await p.evaluate(() => document.querySelectorAll('.mock-over').forEach(e => e.remove()))
    }
    check('the board says none today', await p.locator('#sbWarn .wh:visible').innerText(), 'No conflicts flagged for Friday ✓')
    await mark(p, ['#sbWarn .wh'], -1); await shot('board-now', null, [R(1), R(2)])
    const L = await simLines(p); check('board time boxes red', await redTimes(p, '#schedBoard', L), 4)
    await p.evaluate(m => { const h = [...document.querySelectorAll('#sbWarn .wh')].find(e => e.getClientRects().length); h.className = 'wh hard'; h.innerHTML = '<span class="sbw-car">▸</span><b>⚠ 1 issue</b> · 1 warning'
      const l = h.parentElement.querySelector('.wln'); l.className = 'wln hard'; l.innerHTML = `<span class="wln-t">${m}</span><button class="wln-mute">✕</button>` }, msgHTML(L[0].msg))
    await mark(p, ['#sbWarn .wln'], -1); await shot('board-new', '#schedBoard .mock-simtm')
  },
  cases: async w => {
    const p = w.page; await week(p); const L = await simLines(p); record('case lines', L.map(l => l.msg)); record('list', await list(p, L))
    await clip(p, 'cases-new', [`${DAY} .mock-new`], { want: `${DAY} .mock-new .witem` })
  },
  logic: async w => {
    const p = w.page; await LIB.go(p, 'logic'); await sleep(500)
    const sec = await p.evaluate(() => {
      const c = [...document.querySelectorAll('[data-chk="simbrief"]')].find(e => e.getClientRects().length), hard = document.querySelector('[data-chk="doublebook"]'), n = hard.cloneNode(true)
      n.dataset.chk = 'mocksim'; n.querySelector('details')?.remove(); const nm = n.querySelector('.lgnm'); nm.lastChild.textContent = 'Sim conflict'
      n.querySelector('.lgwhy').textContent = 'Two sessions overlap on one sim, the OFT or the AMT. Touching end to end is not a conflict. An AMT\'s BRIEF and DEBRIEF rows are not counted.'
      c.parentElement.insertBefore(n, c); c.parentElement.id = 'mock-sec'; return c.parentElement.innerText
    }); record('logic', sec)
    await mark(p, ['[data-chk="mocksim"]'], -1); await clip(p, 'logic-new', ['#mock-sec'], { want: '[data-chk="mocksim"]' })
  },
  key: async w => {
    const p = w.page; await LIB.go(p, 'editsched'); await sleep(400)
    if (phone) { await p.locator('#editSchedMore').tap(); await sleep(300); await p.locator('#editSchedMoreInsights').tap() } else await p.locator('#insightBtn').click()
    await p.locator('#insightModal .insights-legend').waitFor(); await sleep(400)
    const row = await p.evaluate(() => { const r = [...document.querySelectorAll('#insightModal .mission-mix-row')].find(e => e.querySelector('.mix-standby')); r.id = 'mock-row'; r.nextElementSibling.id = 'mock-row2'; return [r.innerText.replace(/\s+/g, ' '), r.querySelector('.mix-standby').title, [...r.querySelectorAll('.mix-segments>span')].map(e => e.style.width)] }); record('his bar', row)
    const all = ['#insightModal .modal-head', '#insightModal .insights-legend', '#mock-row2']; const top = await p.evaluate(() => document.querySelector('#insightModal .insights-legend').getBoundingClientRect().top); record('legend top', top)
    await mark(p, ['#mock-row .track']); await clip(p, 'key-now', all, { up: 0 })
    const g = await p.evaluate(() => {
      document.head.insertAdjacentHTML('beforeend', '<style>.insights-legend .mix-standby:before{background:var(--ink-3)}</style>')
      const l = document.querySelector('#insightModal .insights-legend'), h = l.getBoundingClientRect().height, s = document.createElement('span'); s.className = 'mix-standby'; s.textContent = 'Standby that flew'; l.append(s)
      return { grew: l.getBoundingClientRect().height - h, dot: getComputedStyle(s, ':before').backgroundColor, bar: getComputedStyle(document.querySelector('#mock-row .mix-standby')).backgroundColor, right: s.getBoundingClientRect().right, room: l.getBoundingClientRect().right }
    }); record('key', g); check('one row, one colour', [g.grew, g.dot === g.bar, g.right < g.room], [0, true, true])
    await mark(p, ['#insightModal .insights-legend .mix-standby', '#mock-row .track']); await clip(p, 'key-new', all, { up: 0, want: '#insightModal .insights-legend .mix-standby' })
  },
}
export async function draw(B, isPhone) {
phone = isPhone; size = phone ? 'phone' : 'desk'
for (const [n, run] of Object.entries(SCENES)) {
  if (ONLY.length && !ONLY.includes(n)) continue
  const w = await world(B, { phone, state: { board: 'sim', logic: 'sim' }[n] || n })
  try { if (n !== 'key') check(`${n}: the world came back`, await w.page.evaluate(d => window.DAYS[d].sims.oft.length > 2, FRI), true); await run(w) } catch (e) { check(`${n} ran`, e.message.slice(0, 600), 'ran'); await w.page.screenshot({ path: `${SHOTS}/stopped-${n}-${size}.png` }).catch(() => {}) }
  check(`${n} errors`, w.errors, []); await w.ctx.close()
}
}
