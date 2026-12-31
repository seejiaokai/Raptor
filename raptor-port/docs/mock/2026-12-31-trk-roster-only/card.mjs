// The Students card with each man's CAT (his ask, 31 Dec 26, on the picture of part 3): drawn on the running app.
//   now  the card as part 3 draws it (no pencils)      A  the same card, his puck in place of the dot and name
//   B    one line a student: a small ball with his slice lit, his puck, the ✕; the big ball gone
// On a phone A's pills stand two to a row (his ask, 31 Dec 26): two equal columns, less spare room inside each pill, every puck one width.
// TRK_N students (6), TRK_W the phone's width (402): the pictures then end in -<N> or -<N>-<W>. The puck is the app's own (window.puck, ui/html.ts), never a copy by eye. Run as draw.mjs (lib.mjs says how).
import { world, vis, hit, go, sleep, OUT, finishWalk } from './lib.mjs'

const CSS = `.toast, .toasts, #toast, #toastEl { display: none !important; }
.mk-tag { position: fixed; z-index: 2147483647; background: #ff2d95; color: #fff; font: 700 11px/16px system-ui, sans-serif; padding: 0 6px; border-radius: 8px; white-space: nowrap; }
.mk-cover { position: fixed; z-index: 2147483646; background: #0d1014; }
.mk-new .puck { flex: none; }
.mk-two { display: grid !important; grid-template-columns: 1fr 1fr; } .mk-two .chip { padding: 2px 4px !important; gap: 4px !important; min-width: 0; }
.mk-two .puck { flex: 1 1 0 !important; min-width: 0; width: auto !important; max-width: none !important; } .mk-two .chip b { min-width: var(--n); text-align: center; }
.mk-list { display: grid; gap: 4px 14px; margin-top: 2px; }
.mk-row { display: flex; align-items: center; gap: 7px; min-width: 0; }
.mk-row svg.mk-ring { width: 22px; height: 22px; flex: none; }
.mk-row .x { padding: 0 2px; color: var(--muted) !important; } .mk-row .x svg { width: 11px !important; height: 11px !important; vertical-align: -1px; }`

const N = +(process.env.TRK_N || 6), W = +(process.env.TRK_W || 402), END = (N === 6 ? '' : '-' + N) + (W === 402 ? '' : '-' + W)
async function one(sz) {
  const s = await world(sz), { page } = s, out = {}
  if (s.phone && W !== 402) await page.setViewportSize({ width: W, height: 874 })
  await page.addStyleTag({ content: CSS })
  const setVal = (q, v) => page.evaluate(([q, v]) => {
    const e = document.querySelector(q)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v)
    e.dispatchEvent(new Event('input', { bubbles: true }))
  }, [q, v])
  const draw = way => page.evaluate(way => {
    const seen = e => e.getBoundingClientRect().width > 0
    const card = [...document.querySelectorAll('.c-students')].filter(seen)[0]
    const chips = card.querySelector('.chips'), ball = card.querySelector('.keyball')
    const ids = Object.keys(window.PEOPLE)
    const men = [...chips.querySelectorAll('.chip')].map(c => {
      const name = [...c.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim()
      const id = ids.find(i => String(window.PEOPLE[i].cs).toUpperCase() === name && !window.PEOPLE[i].archived)
      if (!id) throw new Error('no person for ' + name)
      return { name, id, x: c.querySelector('.x').cloneNode(true) }
    })
    card.querySelectorAll('.ren').forEach(e => { e.style.display = 'none' })
    const active = card.closest('#page-tracker').querySelector('#activeSel').selectedOptions[0].text
    if (way === 'A') {
      const box = chips.cloneNode(false); box.classList.add('mk-new')
      if (card.getBoundingClientRect().width <= 260) { box.classList.add('mk-two'); box.style.setProperty('--n', men.length > 9 ? '2ch' : '1ch') }
      men.forEach((m, i) => {
        const c = document.createElement('span'); c.className = 'chip'
        c.innerHTML = `<b>${i + 1}</b> ${window.puck(m.id, false, true, false)} `; c.append(m.x); box.append(c)
      })
      chips.style.display = 'none'; chips.after(box)
    }
    if (way === 'B') {
      const list = document.createElement('div'); list.className = 'mk-new mk-list'
      const wide = card.getBoundingClientRect().width > 260
      if (wide) { list.style.gridTemplateColumns = '1fr 1fr'; list.style.gridTemplateRows = `repeat(${Math.ceil(men.length / 2)}, auto)`; list.style.gridAutoFlow = 'column' }
      const n = men.length, st = 360 / n, P = (r, a) => [11 + r * Math.cos(a * Math.PI / 180), 11 + r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(2)).join(' ')
      men.forEach((m, i) => {
        const segs = men.map((_, k) => {
          const a = -90 + k * st - st / 2, b = a + st, on = k === i
          return `<path d="M${P(10.4, a)} A10.4 10.4 0 0 1 ${P(10.4, b)} L${P(5.6, b)} A5.6 5.6 0 0 0 ${P(5.6, a)}Z" fill="${on ? (m.name === active ? '#38c6e8' : '#fff') : '#39424f'}" stroke="#1a1f27" stroke-width="1"/>`
        }).join('')
        const r = document.createElement('div'); r.className = 'mk-row'
        r.innerHTML = `<svg class="mk-ring" viewBox="0 0 22 22">${segs}</svg>${window.puck(m.id, false, true, false)}`
        r.append(m.x); list.append(r)
      })
      chips.style.display = 'none'; ball.style.display = 'none'; chips.after(list)
    }
    const p = card.querySelector('.mk-new .puck')
    const cross = [...card.querySelectorAll('.x svg')].filter(seen)[0].getBoundingClientRect().width.toFixed(1)
    const cut = [...card.querySelectorAll('.mk-new .puck .nm')].filter(n => n.scrollWidth > n.clientWidth).map(n => n.textContent)
    const rows = new Set([...card.querySelectorAll('.mk-new .puck')].map(q => Math.round(q.getBoundingClientRect().top))).size, wide = [...new Set([...card.querySelectorAll('.mk-new .puck')].map(q => q.getBoundingClientRect().width.toFixed(1)))].join('/')
    return { active, cross, rows, wide, cut: cut.join(), h: Math.round(card.getBoundingClientRect().height), w: Math.round(card.getBoundingClientRect().width), puck: p ? `${Math.round(p.getBoundingClientRect().width)}x${Math.round(p.getBoundingClientRect().height)} ${getComputedStyle(p).backgroundColor}` : '', spill: card.scrollWidth - card.clientWidth }
  }, way)
  const clear = () => page.evaluate(() => {
    document.querySelectorAll('.mk-new, .mk-tag, .mk-cover').forEach(e => e.remove())
    document.querySelectorAll('.c-students .chips, .c-students .keyball, .c-students .ren').forEach(e => { e.style.display = '' })
  })
  const label = words => page.evaluate(words => {
    const r = [...document.querySelectorAll('.c-students')].filter(e => e.getBoundingClientRect().width)[0].getBoundingClientRect()
    for (const [x, y, w, h] of [[0, 0, innerWidth, r.top], [0, r.bottom, innerWidth, innerHeight], [0, r.top, r.left, r.height], [r.right, r.top, innerWidth, r.height]]) {
      const c = document.createElement('div'); c.className = 'mk-cover'
      Object.assign(c.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); document.body.append(c)
    }
    const t = document.createElement('span'); t.className = 'mk-tag'; t.textContent = words
    Object.assign(t.style, { left: r.left + 'px', top: r.top - 22 + 'px' }); document.body.append(t)
    return { x: r.x - 8, y: r.y - 28, width: r.width + 16, height: r.height + 36 }
  }, words)
  try {
    await go(s, 'tracker'); await sleep(2200)
    await hit(s, '#courseMenuBtn'); await hit(s, '#addCourse')
    await setVal('#dlgInput', '27ABSG'); await hit(s, '#dlgOk', 1500)
    if (s.phone) await hit(s, '#page-tracker [data-view="info"]', 700)
    for (let i = 0; i < N; i++) { await hit(s, '#addStu', 450); await hit(s, vis(s, '#dlgList .dlg-item').nth(i), 600) }
    if (!s.phone) await page.mouse.move(900, 700)
    for (const [way, words] of [['now', 'Now: names only'], ['A', 'A: pucks, ball stays'], ['B', 'B: names once']]) {
      out[way] = await draw(way)
      await sleep(150)
      if (way === 'B' && !s.phone) {
        const r = await vis(s, '.c-students').first().boundingBox()
        await page.screenshot({ path: `${OUT}/card-B-chart${END}.png`, clip: { x: 330, y: 108, width: 1536 - 330, height: Math.max(420, r.height + 60) } })
      }
      const clip = await label(words)
      await page.screenshot({ path: `${OUT}/card-${way}-${sz}${END}.png`, clip })
      await clear()
    }
  } catch (e) { out.FAILED = e.message.slice(0, 300); process.exitCode = 1; await page.screenshot({ path: `${OUT}/FAILED-${sz}.png` }) }
  out.errors = s.errs.join(' ; ') || 'none'
  console.log(sz, JSON.stringify(out, null, 1))
  await s.browser.close()
}
await Promise.all((process.env.TRK_SIZES || 'd,p').split(',').map(one))
await finishWalk(process.exitCode || 0)
