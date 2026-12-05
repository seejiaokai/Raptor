// p0-inject - the trial shapes U6's Pass 0 measures, each a function run IN THE PAGE (page.evaluate), never written into
// src. Each returns what it measured. Shapes: the list under "Users" (decision 2's place, drawn as the questions kit's
// drawJumps draws it), a fifth entry, the column held under the top bar (R3), the desktop's top row stuck (answer A,
// D3102), the phone's wrapper (decision 6), the root's stopping pad (R5), and the Admin card's clipping lifted by
// `overflow: clip` (decision 6, last point).

/* the four jumps' groups, read from the page's own headings (hidden ones too: Users may not be the page open) */
export function readGroups() {
  const txt = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const num = s => (s.match(/·\s*(\d+)/) || [0, '0'])[1]
  const g = [{ key: 'people', word: 'People', short: 'People', n: num(txt(document.querySelector('#page-admin .od-head .adm-sub'))) }]
  for (const [key, word, short] of [['outgoing', 'Outgoing', 'Outgoing'], ['incoming', 'Incoming', 'Incoming'], ['others', 'From other squadrons', 'Others']]) {
    const b = document.querySelector(`#page-admin button.od-fold[data-group="${key}"]`)
    if (b) g.push({ key, word, short, n: num(txt(b)) })
  }
  return g
}

/* the list under "Users" in the left column (desktop) — the kit's look: 28px lines, 12px, the counts in one column */
export function addList(groups) {
  document.getElementById('p0Jumps')?.remove()
  const card = [...document.querySelectorAll('#page-admin .adm-rail button.adm-cat')].find(b => /^\s*Users/.test(b.textContent))
  card.style.flexWrap = 'wrap'
  const list = document.createElement('span'); list.id = 'p0Jumps'
  list.style.cssText = 'flex:1 1 100%;display:grid;gap:2px;margin:8px 0 0 36px'
  for (const g of groups) {
    const j = document.createElement('span'); j.dataset.jump = g.key
    j.style.cssText = 'display:flex;justify-content:space-between;align-items:center;height:28px;box-sizing:border-box;padding:0 9px;border-radius:7px;font-size:12px;font-weight:600;border:1px solid transparent;color:var(--ink-2)'
    const a = document.createElement('span'); a.textContent = g.word
    const c = document.createElement('span'); c.textContent = g.n; c.style.cssText = 'font-variant-numeric:tabular-nums;opacity:.7'
    j.append(a, c); list.appendChild(j)
  }
  card.appendChild(list)
  return Math.round(list.getBoundingClientRect().height)
}
/* a fifth entry of today's size (the bell section's "Display" — never built in U6, decision 4: measured only) */
export function addFifth() {
  if (document.getElementById('p0Fifth')) return
  const data = [...document.querySelectorAll('#page-admin .adm-rail button.adm-cat')].find(b => /^\s*Data/.test(b.textContent))
  const c = data.cloneNode(true); c.id = 'p0Fifth'; c.querySelector('.adm-cat-l').textContent = 'Display'; c.querySelector('.adm-cat-s').textContent = 'Colours'
  data.after(c)
}
/* the column held under the top bar (R3): sticky at the gap it has at rest, scrolling inside itself only when taller
   than the room */
export function railSticky() {
  const rail = document.querySelector('#page-admin .adm-rail')
  const gap = rail.getBoundingClientRect().top - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 0) + window.scrollY
  rail.style.position = 'sticky'; rail.style.top = `calc(var(--topbar-h) + ${Math.round(gap)}px)`; rail.style.alignSelf = 'flex-start'
  rail.style.maxHeight = `calc(100vh - var(--topbar-h) - ${Math.round(gap)}px - 8px)`; rail.style.overflowY = 'auto'
  return Math.round(gap)
}
export function railBox() {
  const rail = document.querySelector('#page-admin .adm-rail'), r = rail.getBoundingClientRect()
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 0
  const pane = document.querySelector('#page-admin .adm-pane').getBoundingClientRect()
  return { top: Math.round(r.top + window.scrollY), h: Math.round(rail.scrollHeight), shownH: Math.round(r.height), bar: Math.round(bar * 10) / 10,
    room: Math.round(innerHeight - bar - (r.top + window.scrollY - bar)), ih: innerHeight, paneH: Math.round(pane.height), scrolls: rail.scrollHeight > rail.clientHeight + 1 }
}

/* the Admin card's clipping: `clip` (or as today, `hidden`) — a stylesheet of its own, so the Filter panel's own rule
   (postout.css: visible while the panel is open) still wins over it as it wins today */
export function clipCard(mode) {
  let s = document.getElementById('p0Clip')
  /* (after the app's sheets, at the weight of postout.css's own Filter rule and only where it does not apply — so with the
     Filter panel open its `visible` still stands, exactly as today) */
  if (!s) { s = document.createElement('style'); s.id = 'p0Clip'; document.head.appendChild(s) }
  s.textContent = mode === 'clip' ? '#page-admin .adm-pane:not(:has(.od-fpanel)){overflow:clip}' : ''
  return getComputedStyle(document.querySelector('#page-admin .adm-pane')).overflow
}
/* answer A (D3102): on a desktop the top row #accTop sticks under the bar; its parent section#admUsers spans the page.
   `band` 'drawn' = the questions kit's card A (12 above and under the row, a hairline: 61 on his PC);
   'kept' = the row's place at rest kept (16 above it, as the card body's own padding), stuck 4px up under the bar so the
   band shows the same 61 */
export function stickTopDesk(band) {
  let s = document.getElementById('p0TopD')
  if (!s) { s = document.createElement('style'); s.id = 'p0TopD'; document.head.appendChild(s) }
  const base = '#page-admin #accTop{position:sticky;z-index:40;background:var(--panel);border-bottom:1px solid var(--edge);'
  s.textContent = band === 'off' ? '' : band === 'kept'
    ? base + 'top:calc(var(--topbar-h) - 4px);margin:-16px -16px 12px;padding:16px 16px 12px}'
    : base + 'top:var(--topbar-h);margin:-16px -16px 8px;padding:12px 16px}'
  const t = document.getElementById('accTop')
  return { pos: getComputedStyle(t).position, parent: t.parentElement.id, h: Math.round(t.getBoundingClientRect().height) }
}
/* the root's stopping pad (R5): the bar plus what is pinned, on the root element */
export function pad(px) {
  document.documentElement.style.scrollPaddingTop = px == null ? '' : px + 'px'
  return getComputedStyle(document.documentElement).scrollPaddingTop
}
/* where things stand: the bar's foot, the stuck part's box, a target's box */
export function stand(sel) {
  const bar = document.querySelector('#shell > .topbar, .topbar').getBoundingClientRect().bottom
  const box = s => { const e = typeof s === 'string' ? document.querySelector(s) : s; if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top * 10) / 10, bottom: Math.round(r.bottom * 10) / 10, h: Math.round(r.height * 10) / 10, w: Math.round(r.width * 10) / 10, left: Math.round(r.left * 10) / 10 } }
  return { y: Math.round(window.scrollY), max: Math.round(document.documentElement.scrollHeight - innerHeight), bar: Math.round(bar * 10) / 10, top: box('#accTop'), wrap: box('#p0Wrap'), target: sel ? box(sel) : null, active: document.activeElement?.id || document.activeElement?.className?.toString().slice(0, 40) || null }
}

/* decision 6's phone shape: #accTop keeps its id, class and place; inside it a new wrapper holds the search row and the
   jumps' row; at a phone's width #accTop is `display: contents` so the wrapper sticks as the section's own child.
   `rebuild` false = the naive shape (what is lost: the button's width, the 8 and the 12); true = rebuilt on the
   children (decision 6 b). `jumps` adds the row of four chips (the kit's look). */
export function phoneShape(opt) {
  const top = document.getElementById('accTop')
  let wrap = document.getElementById('p0Wrap')
  if (!wrap) {
    wrap = document.createElement('div'); wrap.id = 'p0Wrap'
    top.prepend(wrap); wrap.append(top.querySelector('.od-findrow'))
  }
  document.getElementById('p0Row')?.remove()
  if (opt.jumps) {
    const row = document.createElement('div'); row.id = 'p0Row'
    row.style.cssText = 'display:flex;gap:6px;width:100%;margin-top:8px'
    for (const g of opt.groups) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fchip' + (g.key === opt.lit ? ' on' : ''); b.dataset.jump = g.key
      b.style.cssText = 'flex:1 1 0;min-width:0;height:28px;padding:0 2px;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap'
      const a = document.createElement('span'); a.textContent = g.short
      const c = document.createElement('span'); c.textContent = g.n; c.style.opacity = '.6'
      b.append(a, c); row.appendChild(b)
    }
    wrap.append(row)
  }
  let s = document.getElementById('p0Shape')
  if (!s) { s = document.createElement('style'); s.id = 'p0Shape'; document.head.appendChild(s) }
  const pin = opt.pin ? '#page-admin #p0Wrap{position:sticky;top:var(--topbar-h);z-index:40;background:var(--panel);margin:-16px -16px 0;padding:16px 16px 0;border-bottom:1px solid var(--edge)}#page-admin #p0Wrap > :last-child{margin-bottom:8px}' : ''
  const rebuilt = opt.rebuild
    ? '#page-admin #accTop > .od-addbtn{display:block;width:100%;margin:8px 0 12px}#page-admin #accTop > #p0Wrap:last-child{margin-bottom:12px}'
    : ''
  s.textContent = opt.off ? '' : `@media (max-width:820px){#page-admin #accTop{display:contents}${pin}${rebuilt}}@media (min-width:821px){#page-admin #p0Wrap{display:contents}}`
  return { topDisplay: getComputedStyle(top).display, wrapPos: getComputedStyle(wrap).position }
}
/* the phone's top row measured: the search row, the button, the gaps, the first line under it, the Add form */
export function topRow() {
  const b = s => { const e = document.querySelector(s); if (!e || e.getBoundingClientRect().height < 1) return null; const r = e.getBoundingClientRect(); return { top: Math.round((r.top + window.scrollY) * 10) / 10, bottom: Math.round((r.bottom + window.scrollY) * 10) / 10, left: Math.round(r.left * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } }
  const find = b('#page-admin .od-findrow'), btn = b('#accAddOpen'), add = b('#accAddBlock'), wait = b('#accWaitHead'), head = b('#page-admin .adm-pane-head'), body = b('#page-admin .adm-pane-body'), wrap = b('#p0Wrap'), row = b('#p0Row')
  const first = wait || b('#page-admin .od-head')
  const foot = btn || row || find
  return { find, btn, add, wait, head, body, wrap, row,
    gapFindBtn: find && btn ? Math.round((btn.top - (row || find).bottom) * 10) / 10 : null,
    gapFootFirst: foot && first && !add ? Math.round((first.top - foot.bottom) * 10) / 10 : null,
    gapFootAdd: add ? Math.round((add.top - (row || find).bottom) * 10) / 10 : null }
}
/* nothing of the list behind, beside or above the pinned part: a grid of points from the bar's foot to the pinned part's
   foot, each must land in the bar, the pinned part or the card's own head/fill — never a row */
export function leakProbe() {
  const bar = document.querySelector('#shell > .topbar, .topbar').getBoundingClientRect()
  const wrap = document.getElementById('p0Wrap') || document.getElementById('accTop')
  const w = wrap.getBoundingClientRect()
  const bad = []
  const xs = [w.left + 1, w.left + w.width / 2, w.right - 1, 2, innerWidth - 2]
  for (let y = bar.bottom - 0.5; y <= w.bottom + 0.4; y += 1) for (const x of xs) {
    const e = document.elementFromPoint(x, y)
    if (!e) continue
    if (e.closest('.topbar') || wrap.contains(e) || e === wrap) continue
    const row = e.closest('.acc-row, .od-grp, .od-head, .acc-list, #accWaitHead, .od-arch')
    if (row) bad.push({ x: Math.round(x), y: Math.round(y * 10) / 10, at: (e.id || e.className || e.tagName).toString().slice(0, 40) })
  }
  return { barFoot: Math.round(bar.bottom * 10) / 10, top: Math.round(w.top * 10) / 10, bottom: Math.round(w.bottom * 10) / 10, gap: Math.round((w.top - bar.bottom) * 10) / 10, bad: bad.slice(0, 8), nBad: bad.length }
}
