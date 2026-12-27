// e-b242 v1 (walker E's copy of the build's b-242.mjs: outputs into walker E's folders, measure-drawn.json read from .tmp/n244-e; 4 Dec 26) - chat 242's build of the U6 card answers (D3166, D3169, D3222), its pictures and its drawing check (D1494).
// An Opus 5.5 builder, 4 Dec 26. The kit is chat 235's `../2026-12-03-msq-s2-u6-cards2/k-lib.mjs` (untouched), pointed
// at a build by K_DIST / K_BUNDLE; the worlds are its own (D:/wt/u6-worlds-c0e4c9cf6). Every set-up is a press.
//   node docs/mock/2026-12-04-msq-s2-u6c-build/b-242.mjs drawn   (K_DIST = the frozen U6 build the card was drawn on)
//   node docs/mock/2026-12-04-msq-s2-u6c-build/b-242.mjs built   (K_DIST = this branch's build)
//   node docs/mock/2026-12-04-msq-s2-u6c-build/b-242.mjs compare (the two measures: every difference over 2px)
//   node docs/mock/2026-12-04-msq-s2-u6c-build/b-242.mjs others  (K_DIST = this branch's build: cards 75, 81, 82)
// `drawn` re-makes card 84's A exactly as k-84.mjs drew it (its `draw`, copied whole below) on the frozen build and
// measures it; `built` measures this branch's page in the same world; both at his PC (Chromium started at 2.5 - his 125%
// at twice the size, 1536x730) and his iPhone (WebKit 402x874 x3). Every place is measured from the fold's own button.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, press, sleep, say, unmark, ring, postOut, sgToday, foldUnit, lit, pick, rest, adminCat, TMP } from './e-klib.mjs'

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../docs/img/handpass/2026-12-04-msq-s2-u6c/e/E1-drawcheck'); const MEAS = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../.tmp/n244-e')
const MODE = process.argv[2] || 'built'
const TODAY = sgToday()
const POST = '2027-07-16'

/* a picture cut to a box (viewport coordinates) into this folder; a whole-page span where `full` */
async function snap(s, name, clip, full = false) {
  if (!s.phone) { await s.page.mouse.move(2, 400); await sleep(250) }
  const opt = { path: resolve(HERE, name + '.png'), scale: 'device', ...(full ? { fullPage: true } : {}) }
  if (clip) opt.clip = { x: Math.max(0, clip.x), y: Math.max(0, clip.y), width: clip.w, height: clip.h }
  await s.page.screenshot(opt)
  say('  picture', name + '.png')
}
const ownRead = s => s.page.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const grp = id => { const g = document.getElementById(id); if (!g) return null; const c = g.cloneNode(true); c.querySelectorAll('.acc-row').forEach(r => r.remove()); return { shell: c.outerHTML, rows: [...g.querySelectorAll('.acc-row[data-person]')].map(r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), sub: t(r.querySelector('.acc-sub')), tag: r.querySelector('.od-po')?.outerHTML || null })) } }
  const ph = document.getElementById('accPeopleHead')
  const people = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].map(r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), tag: t(r.querySelector('.od-po')) }))
  return { peopleHead: ph ? ph.outerHTML : null, people, outgoing: grp('accOutgoing'), incoming: grp('accIncoming') }
})
async function openFold(s, num) {
  const u = await foldUnit(s, num)
  const isOpen = await s.page.evaluate(u => [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].some(b => b.getBoundingClientRect().width > 1 && b.getAttribute('aria-expanded') === 'true'), u)
  if (!isOpen) await press(s, `#page-admin [data-fold="${u}"]`, 900)
  return u
}
async function bringUnderBand(s, sel, gap = 10) {
  for (let i = 0; i < 3; i++) {
    const m = await s.page.evaluate(sel => {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().height > 0)
      const band = Math.max(0, ...['#accTop', '#page-admin .od-jumps'].map(q => document.querySelector(q)).filter(x => x && x.getBoundingClientRect().height > 0).map(x => x.getBoundingClientRect().bottom))
      return e ? { y: e.getBoundingClientRect().top, band } : null
    }, sel)
    if (!m) return
    await s.page.evaluate(d => window.scrollBy(0, d), Math.round(m.y - m.band - gap)); await sleep(500)
  }
}
/* THE DRAWING (k-84.mjs's `draw`, copied whole - card 84's A as he answered it) */
function draw([u, own, leaving, arriving]) {
  const list = document.querySelector(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"]`)
  const shellSrc = own?.outgoing?.shell || own?.incoming?.shell
  if (!list || !shellSrc || !own?.peopleHead) return { ok: false, why: 'missing', list: !!list }
  const mk = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; e.removeAttribute('id'); e.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); e.removeAttribute('data-testid'); return e }
  const setHead = (h, word, n) => { const tgt = h.querySelector('button') || h; [...tgt.childNodes].filter(x => x.nodeType === 3).forEach(x => x.remove()); tgt.appendChild(document.createTextNode(`${word} · ${n}`)); h.classList.add('k84-h'); h.dataset.u = u }
  const name = r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim()
  const rows = [...list.querySelectorAll('.acc-row[data-person]')]
  const L = rows.filter(r => leaving.includes(name(r))), A = rows.filter(r => arriving.includes(name(r)))
  const tagged = []
  for (const r of L) { const tag = own.outgoing?.rows.find(x => x.cs === name(r))?.tag; const sub = r.querySelector('.od-ssub'); if (tag && sub) { sub.insertBefore(mk(tag), sub.querySelector('.acc-tag.you') || null); tagged.push(name(r) + ': ' + mk(tag).textContent) } }
  for (const r of A) { const tag = own.incoming?.rows.find(x => x.cs === name(r))?.tag; const old = r.querySelector('.od-ssub .od-po'); if (old && tag) { tagged.push(name(r) + ': ' + old.textContent + ' -> ' + mk(tag).textContent); old.replaceWith(mk(tag)) } }
  const staying = rows.filter(r => !L.includes(r) && !A.includes(r))
  const grp = (word, n, h4html, rowsIn, key, shell = shellSrc) => {
    const g = mk(shell); g.classList.add('k84-g'); g.dataset.u = u; g.dataset.k = key
    let h = g.querySelector('h4'); if (h4html) { const nh = mk(h4html); nh.removeAttribute('tabindex'); h.replaceWith(nh); h = nh }
    setHead(h, word, n)
    const l2 = list.cloneNode(false); l2.removeAttribute('id'); g.querySelector('.acc-list').replaceWith(l2); rowsIn.forEach(r => l2.appendChild(r)); return g
  }
  const gP = grp('People', staying.length, own.peopleHead, staying, 'people')
  list.replaceWith(gP)
  let last = gP
  if (L.length) { const g = grp('Outgoing', L.length, null, L, 'outgoing', own.outgoing?.shell || shellSrc); last.after(g); last = g }
  if (A.length) { const g = grp('Incoming', A.length, null, A, 'incoming', own.incoming?.shell || shellSrc); last.after(g); last = g }
  return { ok: true, people: staying.length, staying: staying.map(name), leaving: L.map(name), arriving: A.map(name), tagged }
}
/* EVERY PART OF 149'S OPENED FOLD, MEASURED FROM THE FOLD'S BUTTON: the headings inside it (by their words), each row (by
   callsign), each tag, the next fold's button - place, size, and the words' look */
const measure = (s, u) => s.page.evaluate(u => {
  const btn = [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].find(b => b.getBoundingClientRect().width > 1)
  const box = btn.closest('.od-arch'), o = btn.getBoundingClientRect()
  const at = e => { const r = e.getBoundingClientRect(); return { x: +(r.left - o.left).toFixed(1), y: +(r.top - o.top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) } }
  const look = e => { const c = getComputedStyle(e); return { size: c.fontSize, weight: c.fontWeight, spacing: c.letterSpacing, color: c.color, upper: c.textTransform } }
  const parts = {}
  parts['fold button'] = { ...at(btn), ...look(btn), text: btn.textContent.trim() }
  for (const h of box.querySelectorAll('h4')) { const t = h.textContent.replace(/[▾▸]/g, '').replace(/\s+/g, ' ').trim(); parts['heading ' + t.split(' ·')[0]] = { ...at(h), ...look(h.querySelector('button') || h), text: t } }
  for (const r of box.querySelectorAll('.acc-row[data-person]')) {
    const cs = r.querySelector('.acc-name').childNodes[0].textContent.trim()
    parts['row ' + cs] = { ...at(r), text: r.querySelector('.acc-sub')?.textContent.replace(/\s+/g, ' ').trim() }
    parts['name ' + cs] = { ...at(r.querySelector('.acc-name')), ...look(r.querySelector('.acc-name')) }
    const t = r.querySelector('.od-po'); if (t) parts['tag ' + cs] = { ...at(t), ...look(t), text: t.textContent.trim() }
  }
  const next = box.nextElementSibling?.querySelector('[data-fold]'); if (next) parts['next fold'] = { ...at(next), text: next.textContent.trim() }
  return parts
}, u)

if (MODE === 'drawn' || MODE === 'built') {
  const facts = { mode: MODE, dist: process.env.K_DIST, day: TODAY, read: {} }
  const s = await open('cards', { size: 'desk', clock: new Date() })
  let saved, own
  try {
    await signIn(s, 'ad9')
    facts.posted = await postOut(s, 'Harrier', null, POST, TODAY)
    await users(s); await sleep(1000)
    own = await ownRead(s)
    await signOut(s)
    saved = await s.ctx.storageState(); writeFileSync(resolve(TMP, `world242-${MODE}.json`), JSON.stringify(saved))
    await signIn(s, 'ad2'); await users(s); await sleep(1000)
    const u149 = await openFold(s, 149)
    await bringUnderBand(s, `#page-admin [data-fold="${u149}"]`)
    if (MODE === 'drawn') facts.read.drew = await s.page.evaluate(draw, [u149, own, ['Harrier'], ['Heron']])
    facts.read.desk = await measure(s, u149)
    const span = await s.page.evaluate(u => {
      const b = [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].find(x => x.getBoundingClientRect().width > 1)
      const box = b.closest('.od-arch').getBoundingClientRect(), L = document.querySelector('#page-admin [data-testid="acc-folds"]').getBoundingClientRect()
      return { x: L.left - 20 + scrollX, y: box.top + scrollY - 16, w: L.width + 40, h: box.height + 32 }
    }, u149)
    await snap(s, MODE === 'built' ? 'c84-build-d' : '../../../../../../../.tmp/n244-e/E1/c84-redrawn-d', span, true)
    facts.span = span
    facts.errsDesk = s.errs
  } finally { await done(s) }
  const p = await open(saved, { size: 'phone', clock: new Date() })
  try {
    await signIn(p, 'ad2'); await users(p); await sleep(1000)
    const u149 = await openFold(p, 149)
    await bringUnderBand(p, `#page-admin [data-fold="${u149}"]`)
    if (MODE === 'drawn') { await p.page.evaluate(draw, [u149, own, ['Harrier'], ['Heron']]); await bringUnderBand(p, `#page-admin [data-fold="${u149}"]`) }
    facts.read.phone = await measure(p, u149)
    await snap(p, MODE === 'built' ? 'c84-build-p' : '../../../../../../../.tmp/n244-e/E1/c84-redrawn-p', { x: 0, y: 0, w: 402, h: 874 })
    facts.errsPhone = p.errs
  } finally { await done(p) }
  await closeAll()
  writeFileSync(resolve(MEAS, `measure-${MODE}.json`), JSON.stringify(facts, null, 1))
}

if (MODE === 'compare') {
  const D = JSON.parse(readFileSync(resolve(MEAS, 'measure-drawn.json'), 'utf8')).read
  const B = JSON.parse(readFileSync(resolve(MEAS, 'measure-built.json'), 'utf8')).read
  const out = []
  for (const dev of ['desk', 'phone']) {
    const d = D[dev], b = B[dev]
    for (const k of new Set([...Object.keys(d), ...Object.keys(b)])) {
      if (!d[k] || !b[k]) { out.push({ dev, part: k, what: d[k] ? 'in the drawing, not built' : 'built, not in the drawing' }); continue }
      for (const f of ['x', 'y', 'w', 'h']) if (Math.abs(d[k][f] - b[k][f]) > 2) out.push({ dev, part: k, what: f, drawn: d[k][f], built: b[k][f] })
      for (const f of ['size', 'weight', 'spacing', 'color', 'upper', 'text']) if (d[k][f] !== undefined && d[k][f] !== b[k][f]) out.push({ dev, part: k, what: f, drawn: d[k][f], built: b[k][f] })
    }
  }
  writeFileSync(resolve(MEAS, 'drawcheck.json'), JSON.stringify(out, null, 1))
  say('differences', out.length); for (const x of out) say(' ', JSON.stringify(x))
}

/* CARDS 82, 75 AND 81 ON THIS BRANCH'S BUILD */
if (MODE === 'others') {
  const facts = {}
  /* 82 (D3169): Hunter types "cinc" in Users, then Squadrons - the four under Users; Incoming pressed */
  {
    const s = await open('jump142', { size: 'desk' })
    try {
      await signIn(s, 'ad2'); await users(s); await sleep(900)
      await s.page.fill('#accFind', 'cinc'); await sleep(600)
      facts.c82 = { onUsers: await lit(s) }
      await adminCat(s, 'Squadrons'); await sleep(600)
      facts.c82.onSquadrons = await lit(s)
      const col = await s.page.evaluate(() => { const r = document.querySelector('.adm-jumps').closest('.adm-catcard').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
      await ring(s, col)
      await snap(s, 'c82-build-d', { x: col.x - 20, y: col.y - 20, w: col.w + 40, h: col.h + 40 })
      await unmark(s)
      await press(s, '.adm-jumps [data-jump="incoming"]', 1600); await rest(s)
      facts.c82.afterPress = { page: await s.page.evaluate(() => document.querySelector('#admUsers.on') ? 'users' : 'other'), search: await s.page.inputValue('#accFind'), lit: await lit(s),
        inHeadTop: await s.page.evaluate(() => document.getElementById('accInHead')?.getBoundingClientRect().top ?? null) }
      await snap(s, 'c82-build-pressed-d', { x: 0, y: 0, w: 1536, h: 730 })
      facts.c82.errs = s.errs
    } finally { await done(s) }
  }
  /* 75 (D3222): Saber at 142's end, Incoming pressed, then 149 picked */
  {
    const s = await open('cards', { size: 'desk' })
    try {
      await signIn(s, 'ad'); await users(s); await sleep(900)
      await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await rest(s)
      await press(s, '.adm-jumps [data-jump="incoming"]', 1600); await rest(s)
      facts.c75 = { at142: { lit: await lit(s), y: await s.page.evaluate(() => Math.round(scrollY)) } }
      await pick(s, 149); await rest(s); await sleep(800)
      facts.c75.after149 = { lit: await lit(s), y: await s.page.evaluate(() => Math.round(scrollY)), page: await s.page.evaluate(() => window.CURPAGE) }
      await snap(s, 'c75-build-d', { x: 0, y: 0, w: 1536, h: 730 })
      facts.c75.errs = s.errs
    } finally { await done(s) }
  }
  /* 81 (D3222): Hunter, a row half under the band pressed - his PC, then his iPhone */
  for (const size of ['desk', 'phone']) {
    const s = await open('jump142', { size })
    try {
      await signIn(s, 'ad2'); await users(s); await sleep(900)
      const m = await s.page.evaluate(() => { const r = document.documentElement.style; return (parseFloat(r.getPropertyValue('--topbar-h')) || 0) + (parseFloat(r.getPropertyValue('--pin-band')) || 0) })
      let hit = null
      for (let to = 1400; to < 3000 && !hit; to += 29) {
        await s.page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), to); await rest(s)
        hit = await s.page.evaluate(pin => {
          const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => { const q = r.getBoundingClientRect(), n = r.querySelector('.acc-name').getBoundingClientRect(); return q.height > 1 && n.top < pin - 6 && n.top > pin - 30 && q.bottom > pin + 16 })
          if (!r) return null
          /* (pressed on its own button's part below the band — the row's middle is its dots) */
          const q = r.querySelector('.acc-main').getBoundingClientRect(); return { pid: r.dataset.person, cs: r.querySelector('.acc-name').childNodes[0].textContent.trim(), bottom: q.bottom, name: r.querySelector('.acc-name').getBoundingClientRect().top, x: q.left + 60 }
        }, m)
      }
      if (!hit) { facts['c81-' + size] = { hit: null }; continue }
      const y0 = await s.page.evaluate(() => scrollY)
      await snap(s, `c81-before-${size === 'desk' ? 'd' : 'p'}`, size === 'desk' ? { x: 560, y: 0, w: 976, h: 520 } : { x: 0, y: 0, w: 402, h: 520 })
      if (s.phone) await s.page.touchscreen.tap(hit.x, hit.bottom - 6); else await s.page.mouse.click(hit.x, hit.bottom - 6)
      await s.page.waitForSelector(`#page-admin .acc-row.od-row-on[data-person="${hit.pid}"]`); await rest(s); await sleep(300)
      const after = await s.page.evaluate(pid => document.querySelector(`#page-admin .acc-row.od-row-on[data-person="${pid}"] .acc-name`).getBoundingClientRect().top, hit.pid)
      const y1 = await s.page.evaluate(() => scrollY)
      facts['c81-' + size] = { cs: hit.cs, pinFoot: m, nameBefore: hit.name, nameAfter: after, pageMoved: +(y0 - y1).toFixed(1), errs: s.errs }
      const row = await s.page.evaluate(pid => { const r = document.querySelector(`#page-admin .acc-row.od-row-on[data-person="${pid}"] .acc-main`).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, hit.pid)
      await ring(s, row)
      await snap(s, `c81-build-${size === 'desk' ? 'd' : 'p'}`, size === 'desk' ? { x: 560, y: 0, w: 976, h: 520 } : { x: 0, y: 0, w: 402, h: 520 })
      await unmark(s)
    } finally { await done(s) }
  }
  await closeAll()
  writeFileSync(resolve(MEAS, 'others.json'), JSON.stringify(facts, null, 1))
  say(JSON.stringify(facts))
}
