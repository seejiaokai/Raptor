// c-draw v1 - the pictures for cards 70-73 (U6, the jumps on Admin -> Users), drawn on the RUNNING app: this branch's
// build (claude/msq-s2-u6q-235 at b764752c4, bundle index-CFbEj7j5.js) served on 4761, the staged world cards.json
// (c-world -> c-stage -> c-stage2: every step a press). The jumps are not built yet, so drawJumps (copied whole from
// docs/mock/2026-12-02-msq-s2-u6-questions/u6-draw.mjs v2) alters the page in the browser, and only there, as the approved
// drawings do; each card's choices are then drawn on top of it by `look` below - in the browser only, never in src.
//   70 - his iPhone (WebKit 402x874 x3) with Safari's page zoom at 150% and 200% (the viewport divided by the zoom, the
//        density times it - Pass 0's way), Hunter on 142: the row of jumps as the rule stands (words only, overrunning),
//        then three ways out: two rows (wrap), the row sliding sideways (slide), shorter words (short)
//   71 - Mako (150's admin and only man, posting out 4 Jan) on 150's page, desktop and phone: "People 0" with the line
//        gone (his ruling), the two column heads kept (keep) or gone too (gone); Mako's row under Outgoing in view
//   72 - Hunter on 142's page, desktop and phone: "149 - 10 people" as built (built) and "9 people" counted as of today
//        (today), then 149's fold opened (open) to show who it lists - Heron arriving 14 Dec among them
//   73 - Hunter, desktop, Admin -> Squadrons open after a real press: the list under "Users" (the answered way), ringed
// Desktop = his PC: Chromium STARTED at 2.5 (twice his 125%), window 1536x730 CSS px. Pictures sharp at 2x.
// node docs/mock/2026-12-03-msq-s2-u6-cards/c-draw.mjs [70,71,72,73]   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, adminCat, sleep, say, close, closeAll, TMP, OUT, shot, foldUnit, foldSel, tap } from './c-lib.mjs'
say('c-draw v1')
const WHICH = (process.argv[2] || '70,71,72,73').split(',')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const RING = '2px dashed #0D9488'

/* THE ONE DRAWING - copied whole from u6-draw.mjs v2 (see there): the list under "Users" on a desktop, the row of jumps
   under the search on a phone, both staying put */
function drawJumps(opt) {
  const $ = (s, r = document) => r.querySelector(s)
  const shown = e => !!e && e.getBoundingClientRect().height > 1
  const txt = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const num = s => (s.match(/·\s*(\d+)/) || [0, '0'])[1]
  const RING = '2px dashed #0D9488'
  const barH = Math.round($('#shell > .topbar').getBoundingClientRect().bottom)
  let groups = opt.groups
  if (!groups) {
    groups = [{ key: 'people', word: 'People', short: 'People', n: num(txt($('#page-admin .od-head .adm-sub'))) }]
    for (const [key, word, short] of [['outgoing', 'Outgoing', 'Outgoing'], ['incoming', 'Incoming', 'Incoming'], ['others', 'From other squadrons', 'Others']]) {
      const b = $(`#page-admin button[data-group="${key}"]`)
      if (shown(b)) groups.push({ key, word, short, n: num(txt(b)) })
    }
  }
  const probe = document.createElement('button'); probe.className = 'fchip on'; probe.style.position = 'absolute'; probe.style.visibility = 'hidden'
  $('#page-admin .adm-pane-body').appendChild(probe)
  const on = getComputedStyle(probe); const ON = { bg: on.backgroundColor, bd: on.borderTopColor, fg: on.color }
  probe.remove()
  const pane = $('#page-admin .adm-pane'); pane.style.overflow = 'visible'
  const panel = getComputedStyle(pane).backgroundColor
  const edge = getComputedStyle(pane).borderTopColor
  const out = { groups, barH }
  document.getElementById('u6Jumps')?.remove()
  if (!opt.phone) {
    const rail = $('#page-admin .adm-rail')
    rail.style.position = 'sticky'; rail.style.top = (barH + 18) + 'px'; rail.style.alignSelf = 'flex-start'
    const card = $(opt.card || '#page-admin .adm-cat.on'); card.style.flexWrap = 'wrap'
    const list = document.createElement('span'); list.id = 'u6Jumps'
    list.style.cssText = 'flex:1 1 100%;display:grid;gap:2px;margin:8px 0 0 36px'
    for (const g of groups) {
      const lit = g.key === opt.lit
      const j = document.createElement('span'); j.dataset.jump = g.key
      j.style.cssText = `display:flex;justify-content:space-between;align-items:center;height:28px;box-sizing:border-box;padding:0 9px;border-radius:7px;font-size:12px;font-weight:600;border:1px solid ${lit ? ON.bd : 'transparent'};background:${lit ? ON.bg : 'transparent'};color:${lit ? ON.fg : 'var(--ink-2)'}`
      const a = document.createElement('span'); a.textContent = g.word
      const c = document.createElement('span'); c.textContent = g.n; c.style.cssText = 'font-variant-numeric:tabular-nums;opacity:' + (lit ? '1' : '.7')
      j.append(a, c); list.appendChild(j)
      if (opt.ring === 'lit' && lit) { j.style.outline = RING; j.style.outlineOffset = '4px' }
    }
    card.appendChild(list)
    if (opt.ring === 'jumps') { list.style.outline = RING; list.style.outlineOffset = '5px' }
    out.listH = Math.round(list.getBoundingClientRect().height + 8)
    out.railH = Math.round(rail.getBoundingClientRect().height)
  } else {
    const top = $('#accTop'), find = $('#accTop .od-findrow') || $('#u6Pin .od-findrow')
    const row = document.createElement('div'); row.id = 'u6Jumps'
    row.style.cssText = 'display:flex;gap:6px;width:100%;margin-top:8px'
    for (const g of groups) {
      const lit = g.key === opt.lit
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fchip' + (lit ? ' on' : ''); b.dataset.jump = g.key
      b.style.cssText = 'flex:1 1 0;min-width:0;height:28px;padding:0 2px;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap'
      const a = document.createElement('span'); a.textContent = g.short
      const c = document.createElement('span'); c.textContent = g.n; c.style.opacity = '.6'
      b.append(a, c); row.appendChild(b)
      if (opt.ring === 'lit' && lit) { b.style.outline = RING; b.style.outlineOffset = '3px' }
    }
    let pin = document.getElementById('u6Pin')
    if (!pin) {
      const pad = parseFloat(getComputedStyle($('#page-admin .adm-pane-body')).paddingLeft) || 16
      pin = document.createElement('div'); pin.id = 'u6Pin'
      pin.style.cssText = `flex:1 1 100%;position:sticky;top:${barH}px;z-index:40;background:${panel};margin:-${pad}px -${pad}px 0;padding:${pad}px ${pad}px 8px;border-bottom:1px solid ${edge}`
      top.style.overflow = 'visible'
      top.parentElement.insertBefore(pin, top)
      pin.append(find)
      top.style.marginTop = '8px'
    }
    pin.append(row)
    if (opt.ring === 'jumps') { row.style.outline = RING; row.style.outlineOffset = '4px' }
    out.widths = [...row.children].map(b => Math.round(b.getBoundingClientRect().width))
    out.fits = [...row.children].map(b => b.scrollWidth <= b.clientWidth + 1)
    out.band = Math.round(pin.getBoundingClientRect().height)
  }
  return out
}

/* CARD 70's LOOKS - the phone's row of jumps (after drawJumps), in the browser only. Every look carries on from the
   rule's third look (the counts left out of the buttons - the headings keep them) and keeps drawJumps' chip as it is
   (its 2px sides - Pass 0's fit measured the same way):
   over  - as the rule stands: each jump as wide as its word, one row - it runs past the card's edge (nothing clips it)
   wrap  - each as wide as its word, the row wrapping onto as many rows as it needs, each row filled
   slide - each as wide as its word, one row that slides sideways under his finger; the row's right edge faded where
           more lies beyond
   short - shorter words (Out, In), one row */
function look(k) {
  const row = document.getElementById('u6Jumps'), pin = document.getElementById('u6Pin')
  const bs = [...row.children]
  const words = { people: 'People', outgoing: 'Out', incoming: 'In', others: 'Others' }
  for (const b of bs) { b.style.flex = '0 0 auto'; b.children[1].style.display = 'none' }
  if (k === 'short') for (const b of bs) b.children[0].textContent = words[b.dataset.jump]
  if (k === 'slide') for (const b of bs) b.style.padding = '0 8px'
  /* two rows of two, equal halves; the counts come back where every label with its count fits its half (R4's own
     first step, applied to the half) */
  if (k === 'wrap') {
    row.style.display = 'grid'; row.style.gridTemplateColumns = '1fr 1fr'; row.style.gap = '6px'
    for (const b of bs) { b.style.flex = ''; b.style.width = '100%'; b.children[1].style.display = '' }
    if (bs.some(b => b.scrollWidth > b.clientWidth + 1)) for (const b of bs) b.children[1].style.display = 'none'
  }
  if (k === 'slide') {
    row.style.overflowX = 'auto'; row.style.scrollbarWidth = 'none'; row.style.flexWrap = 'nowrap'
    const css = document.createElement('style'); css.textContent = '#u6Jumps::-webkit-scrollbar{display:none}'; document.head.append(css)
    row.style.maskImage = row.style.webkitMaskImage = 'linear-gradient(to right, #000 calc(100% - 28px), transparent)'
  }
  const r = row.getBoundingClientRect(), card = document.querySelector('#page-admin .adm-pane').getBoundingClientRect()
  const last = bs[bs.length - 1].getBoundingClientRect()
  return { look: k, rowW: Math.round(r.width), rowH: Math.round(r.height), pinH: Math.round(pin.getBoundingClientRect().height),
    pinFoot: Math.round(pin.getBoundingClientRect().bottom), vh: innerHeight, vw: innerWidth,
    lastRight: Math.round(last.right), cardRight: Math.round(card.right), overruns: Math.round(last.right - r.right),
    scrollW: row.scrollWidth, widths: bs.map(b => Math.round(b.getBoundingClientRect().width)),
    words: bs.map(b => b.textContent.replace(/\s+/g, ' ').trim()) }
}

/* a ring drawn over an element's box, outside it (a marker of its own, so a faded or scrolling box cannot hide it) */
function mark(sel) {
  const e = document.querySelector(sel); if (!e) return
  const r = e.getBoundingClientRect()
  const m = document.createElement('div'); m.id = 'c70Mark'
  m.style.cssText = `position:fixed;left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px;border:2px dashed #0D9488;border-radius:8px;box-sizing:border-box;pointer-events:none;z-index:9999`
  document.body.append(m)
}
const ring = (w, sel, off = 3) => w.page.evaluate(([sel, RING, off]) => { const e = document.querySelector(sel); if (e) { e.style.outline = RING; e.style.outlineOffset = off + 'px' } }, [sel, RING, off])
const clipAround = (w, sels, padY = 16) => w.page.evaluate(([sels, padY]) => {
  const inner = document.querySelector('#page-admin .adm-inner').getBoundingClientRect()
  let top = Infinity, bot = -Infinity
  for (const s of sels) { const e = document.querySelector(s); if (!e) continue; const r = e.getBoundingClientRect(); top = Math.min(top, r.top); bot = Math.max(bot, r.bottom) }
  return { x: Math.round(inner.left), y: Math.round(Math.max(0, top - padY)), w: Math.round(inner.width), h: Math.round(Math.min(innerHeight, bot + padY) - Math.max(0, top - padY)) }
}, [sels, padY])
const fact = (name, o) => writeFileSync(resolve(OUT, name + '.txt'), JSON.stringify(o, null, 1))

/* ---------------- 70: the phone's row of jumps, zoomed ---------------- */
if (WHICH.includes('70')) {
  for (const zoom of [1.5, 2]) {
    for (const k of ['over', 'wrap', 'slide', 'short']) {
      const w = await world({ size: 'phone', zoom, state: st('cards') })
      try {
        await signIn(w, 'ad2'); await users(w); await sleep(600)
        const d = await w.page.evaluate(drawJumps, { phone: true, lit: 'people', ring: null })
        const l = await w.page.evaluate(look, k)
        await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
        await w.page.evaluate(mark, '#u6Jumps')
        const name = `c70-${k}-z${zoom * 100}`
        /* the crop: the card's search row, the jumps and "+ Add a person" - the bar left out (at these zooms its right
           end runs off the screen today, which is not this question) */
        const c = await w.page.evaluate(() => { const p = document.getElementById('u6Pin').getBoundingClientRect(); const a = document.getElementById('accAddOpen')?.getBoundingClientRect(); return { top: Math.round(p.top), foot: Math.round(a ? a.bottom : p.bottom) } })
        const clip = { x: 0, y: Math.max(0, c.top - 6), w: l.vw, h: Math.min(l.vh, c.foot + 14) - Math.max(0, c.top - 6) }
        await shot(w, name, clip)
        /* the list scrolled to its middle, the whole screen - what the pinned rows leave him to read */
        let mid = null
        {
          await w.page.evaluate(() => { const m = document.getElementById('c70Mark'); if (m) m.remove(); window.scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) * 0.45)) })
          await sleep(400)
          await w.page.evaluate(mark, '#u6Jumps')
          mid = await w.page.evaluate(() => { const p = document.getElementById('u6Pin').getBoundingClientRect(); return { pinTop: Math.round(p.top), pinFoot: Math.round(p.bottom), vh: innerHeight, left: innerHeight - Math.round(p.bottom), share: Math.round(p.bottom / innerHeight * 100) + '%' } })
          await shot(w, name + '-mid')
        }
        fact(name, { zoom, drawn: d, look: l, clip, mid, errs: w.errs })
        say('  drew', name, JSON.stringify(l), JSON.stringify(mid))
      } finally { await close(w) }
    }
  }
  /* the slide, part-way: the row slid to its end by a finger's drag (Outgoing, Incoming, Others in view) */
  for (const zoom of [2]) {
    const w = await world({ size: 'phone', zoom, state: st('cards') })
    try {
      await signIn(w, 'ad2'); await users(w); await sleep(600)
      await w.page.evaluate(drawJumps, { phone: true, lit: 'people', ring: null })
      await w.page.evaluate(look, 'slide')
      await w.page.evaluate(() => { const r = document.getElementById('u6Jumps'); r.scrollLeft = r.scrollWidth; r.style.maskImage = r.style.webkitMaskImage = 'linear-gradient(to left, #000 calc(100% - 28px), transparent)' })
      await sleep(300)
      await w.page.evaluate(mark, '#u6Jumps')
      const l = await w.page.evaluate(() => { const p = document.getElementById('u6Pin').getBoundingClientRect(); const a = document.getElementById('accAddOpen')?.getBoundingClientRect(); const r = document.getElementById('u6Jumps'); return { pinTop: Math.round(p.top), foot: Math.round(a ? a.bottom : p.bottom), vw: innerWidth, vh: innerHeight, scrollLeft: r.scrollLeft, inView: [...r.children].filter(b => { const x = b.getBoundingClientRect(); const R = r.getBoundingClientRect(); return x.left >= R.left - 1 && x.right <= R.right + 1 }).map(b => b.textContent) } })
      const name = `c70-slid-z${zoom * 100}`
      await shot(w, name, { x: 0, y: Math.max(0, l.pinTop - 6), w: l.vw, h: Math.min(l.vh, l.foot + 14) - Math.max(0, l.pinTop - 6) })
      fact(name, { zoom, l, errs: w.errs })
      say('  drew', name, JSON.stringify(l))
    } finally { await close(w) }
  }
}

/* ---------------- 71: "People 0" with nobody in it ---------------- */
if (WHICH.includes('71')) {
  for (const phone of [false, true]) {
    for (const k of ['asbuilt', 'keep', 'gone']) {
      const w = await world({ size: phone ? 'phone' : 'desk', state: st('cards') })
      try {
        await signIn(w, 'mako'); await users(w); await sleep(800)
        const r = await w.page.evaluate(k => {
          const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
          const list = document.querySelector('#page-admin #accList')
          const line = list?.querySelector('#accNoMatch'), cols = list?.querySelector('.od-cols')
          if (k !== 'asbuilt' && line) line.remove()
          /* (gone: People's list box itself goes - with nothing in it, nothing of it is drawn, its gap neither) */
          if (k === 'gone' && list) list.remove()
          const out = document.querySelector('#page-admin button[data-group="outgoing"]')
          return { head: t(document.querySelector('#page-admin .od-head .adm-sub')), line: !!line, cols: !!cols, out: t(out),
            outTop: Math.round(out?.getBoundingClientRect().top ?? -1) }
        }, k)
        await sleep(200)
        /* scroll so People's heading sits a little under the bar; ring People's heading down to the top of Outgoing */
        await w.page.evaluate(() => { const h = document.querySelector('#page-admin .od-head'); const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom; window.scrollBy(0, h.getBoundingClientRect().top - bar - 70) })
        await sleep(300)
        await w.page.evaluate(RING => {
          const h = document.querySelector('#page-admin .od-head').getBoundingClientRect()
          const o = document.querySelector('#page-admin button[data-group="outgoing"]').getBoundingClientRect()
          const m = document.createElement('div')
          m.style.cssText = `position:absolute;left:${h.left - 6 + scrollX}px;top:${h.top - 5 + scrollY}px;width:${document.querySelector('#page-admin .adm-pane-body').getBoundingClientRect().right - h.left - 4}px;height:${o.top - h.top + 1}px;border:${RING};border-radius:6px;pointer-events:none;z-index:50`
          document.body.append(m)
        }, RING)
        const name = `c71-${k}-${phone ? 'p' : 'd'}`
        const clip = phone
          ? await w.page.evaluate(() => { const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom; const o = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.closest('[data-group-list="outgoing"], .od-moving') || true); const out = document.querySelector('#page-admin button[data-group="outgoing"]').getBoundingClientRect(); return { x: 0, y: Math.round(bar), w: innerWidth, h: Math.round(out.bottom + 90 - bar) } })
          : await clipAround(w, ['#page-admin .od-head', '#page-admin button[data-group="outgoing"]'], 70)
        if (!phone) clip.h += 40
        await shot(w, name, clip)
        fact(name, { k, phone, r, clip, errs: w.errs })
        say('  drew', name, JSON.stringify(r))
      } finally { await close(w) }
    }
  }
}

/* ---------------- 72: the other squadrons' headings on Admin -> Users ---------------- */
if (WHICH.includes('72')) {
  for (const phone of [false, true]) {
    for (const k of ['built', 'today', 'open']) {
      const w = await world({ size: phone ? 'phone' : 'desk', state: st('cards') })
      try {
        await signIn(w, 'ad2'); await users(w); await sleep(800)
        const u = await foldUnit(w, 149)
        if (k === 'open') { await tap(w, foldSel(u), 900) }
        const r = await w.page.evaluate(([u, k]) => {
          const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
          const b = document.querySelector(`#page-admin [data-fold="${u}"]`)
          const before = t(b)
          if (k === 'today') b.textContent = b.textContent.replace(/10 people/, '9 people')
          const rows = [...(b.parentElement.querySelectorAll('.acc-row[data-person]'))].map(r => t(r))
          return { before, after: t(b), rows, folds: [...document.querySelectorAll('#page-admin [data-fold]')].map(t) }
        }, [u, k])
        /* bring the fold to the middle of the screen */
        await w.page.evaluate(u => { const b = document.querySelector(`#page-admin [data-fold="${u}"]`); const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom; window.scrollBy(0, b.getBoundingClientRect().top - bar - (k => k)(120)) }, u)
        await sleep(300)
        if (k === 'open') {
          /* ring Heron's row in the opened fold */
          await w.page.evaluate(([u, RING]) => { const r = [...document.querySelectorAll(`#page-admin [data-unit="${u}"] .acc-row[data-person]`)].find(r => /Heron/.test(r.textContent)); if (r) { r.style.outline = RING; r.style.outlineOffset = '2px' } }, [u, RING])
          await ring(w, `#page-admin [data-fold="${u}"]`, 3)
        } else await ring(w, `#page-admin [data-fold="${u}"]`, 3)
        const name = `c72-${k}-${phone ? 'p' : 'd'}`
        const clip = await w.page.evaluate(([u, phone, k]) => {
          const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom
          const b = document.querySelector(`#page-admin [data-fold="${u}"]`).getBoundingClientRect()
          /* (on a desktop the Users card's own width: at the page's foot the left column has scrolled away) */
          const inner = document.querySelector('#page-admin .adm-pane').getBoundingClientRect()
          const y = Math.max(bar, b.top - 110), h = Math.min(innerHeight - y, k === 'open' ? innerHeight : 240)
          return phone ? { x: 0, y: Math.round(y), w: innerWidth, h: Math.round(h) } : { x: Math.round(inner.left), y: Math.round(y), w: Math.round(inner.width), h: Math.round(h) }
        }, [u, phone, k])
        await shot(w, name, clip)
        fact(name, { k, phone, r, clip, errs: w.errs })
        say('  drew', name, JSON.stringify(r).slice(0, 400))
      } finally { await close(w) }
    }
  }
}

/* ---------------- 73: the spoken name - the list under "Users" with Squadrons open ---------------- */
if (WHICH.includes('73')) {
  const w = await world({ size: 'desk', state: st('cards') })
  try {
    await signIn(w, 'ad2'); await users(w); await sleep(800)
    const d = await w.page.evaluate(drawJumps, { phone: false, lit: 'people', ring: null })
    await w.page.evaluate(() => document.getElementById('u6Jumps')?.remove())
    await w.page.locator('#page-admin button.adm-cat').nth(1).click(); await sleep(900)
    const open = await w.page.evaluate(() => document.querySelector('#page-admin .adm-pane-head h3')?.textContent)
    await w.page.evaluate(drawJumps, { lit: null, ring: 'jumps', phone: false, groups: d.groups, card: '#page-admin button.adm-cat' })
    await sleep(300)
    const name = 'c73-squadrons-d'
    const clip = await w.page.evaluate(() => { const r = document.querySelector('#page-admin .adm-inner').getBoundingClientRect(); const rail = document.querySelector('#page-admin .adm-rail').getBoundingClientRect(); return { x: Math.round(r.left), y: 0, w: Math.round(r.width), h: Math.round(Math.min(innerHeight, rail.bottom + 24)) } })
    await shot(w, name, clip)
    fact(name, { open, groups: d.groups, clip, errs: w.errs })
    say('  drew', name, open)
  } finally { await close(w) }
}
await closeAll()
