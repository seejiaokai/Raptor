// u6-draw - the pictures for U6's two questions (the jumps on Admin -> Users), drawn on the RUNNING app: the build of
// claude/msq-s2-u6-232 (U5 merged) served on 4756, the staged world jump142 (u6-stage.mjs), Hunter - 142's admin - signed
// in on his own 142. The app has no jumps yet, so ONE function below (drawJumps) alters the page in the browser, and only
// there, to show them as the approved drawings do (s2-02, s2-03, j6-p-mid): the list under "Users" in Admin's left column,
// the column staying put; on a phone the row of jump buttons under the search, both rows staying under the top bar. Every
// count is read from the page's own headings; the jump buttons are the app's own filter chip (.fchip / .fchip.on).
//   q1 - a desktop, halfway down 142's people:  alt = as approved (the search has scrolled away)
//                                               rec = the top row (search, Filter, + Add a person) stays under the top bar
//        q1-ctx-p = the phone as approved, for comparison (its search already stays)
//   q2 - the page's very end, reached by his own scroll: rec = the last group's jump lit; alt = "People" still lit
// node docs/mock/2026-12-02-msq-s2-u6-questions/u6-draw.mjs [d|p|d,p]   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, sleep, say, close, closeAll, TMP, OUT, shot } from './u6-lib.mjs'
say('u6-draw v1')
const WHICH = (process.argv[2] || 'd,p').split(',')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))

/* THE ONE DRAWING - runs in the page. opt: { phone, lit ('people'|'outgoing'|'incoming'|'others'), pinTop (desktop: the
   top row stays too), ring ('jumps'|'lit'|'top'|null) } */
function drawJumps(opt) {
  const $ = (s, r = document) => r.querySelector(s)
  const shown = e => !!e && e.getBoundingClientRect().height > 1
  const txt = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const num = s => (s.match(/·\s*(\d+)/) || [0, '0'])[1]
  const RING = '2px dashed #0D9488'
  const barH = Math.round($('#shell > .topbar').getBoundingClientRect().bottom)
  /* the groups on the page, read from its own headings */
  const groups = [{ key: 'people', word: 'People', short: 'People', n: num(txt($('#page-admin .od-head .adm-sub'))) }]
  for (const [key, word, short] of [['outgoing', 'Outgoing', 'Outgoing'], ['incoming', 'Incoming', 'Incoming'], ['others', 'From other squadrons', 'Others']]) {
    const b = $(`#page-admin button[data-group="${key}"]`)
    if (shown(b)) groups.push({ key, word, short, n: num(txt(b)) })
  }
  /* the lit look: the app's own chip, read from a real one */
  const probe = document.createElement('button'); probe.className = 'fchip on'; probe.style.position = 'absolute'; probe.style.visibility = 'hidden'
  $('#admUsers').appendChild(probe)
  const on = getComputedStyle(probe); const ON = { bg: on.backgroundColor, bd: on.borderTopColor, fg: on.color }
  probe.remove()
  const pane = $('#page-admin .adm-pane'); pane.style.overflow = 'visible'
  const panel = getComputedStyle(pane).backgroundColor
  const edge = getComputedStyle(pane).borderTopColor
  const out = { groups, barH }
  if (!opt.phone) {
    /* the left column stays put; the list under "Users" */
    const rail = $('#page-admin .adm-rail')
    rail.style.position = 'sticky'; rail.style.top = (barH + 18) + 'px'; rail.style.alignSelf = 'flex-start'
    const card = $('#page-admin .adm-cat.on'); card.style.flexWrap = 'wrap'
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
    if (opt.pinTop) {
      const top = $('#accTop')
      top.style.cssText += `;position:sticky;top:${barH}px;z-index:40;background:${panel};margin:-16px -16px 8px;padding:12px 16px;border-bottom:1px solid ${edge}`
      if (opt.ring === 'top') { top.style.outline = RING; top.style.outlineOffset = '-4px' }
    }
  } else {
    /* the phone: the row of jumps under the search, sharing its width; both rows stay under the top bar */
    const top = $('#accTop'), find = $('#accTop .od-findrow')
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
    const pad = parseFloat(getComputedStyle($('#page-admin .adm-pane-body')).paddingLeft) || 16
    const pin = document.createElement('div'); pin.id = 'u6Pin'
    pin.style.cssText = `flex:1 1 100%;position:sticky;top:${barH}px;z-index:40;background:${panel};margin:-${pad}px -${pad}px 0;padding:${pad}px ${pad}px 8px;border-bottom:1px solid ${edge}`
    top.style.overflow = 'visible'
    top.parentElement.insertBefore(pin, top)
    pin.append(find, row)
    top.style.marginTop = '8px'
    if (opt.ring === 'jumps') { row.style.outline = RING; row.style.outlineOffset = '4px' }
    out.widths = [...row.children].map(b => Math.round(b.getBoundingClientRect().width))
    out.fits = [...row.children].map(b => b.scrollWidth <= b.clientWidth + 1)
  }
  return out
}

const SCENES = [
  { name: 'q1-alt', dev: 'd', at: 'mid', opt: { lit: 'people', ring: 'jumps' } },
  { name: 'q1-rec', dev: 'd', at: 'mid', opt: { lit: 'people', pinTop: true, ring: 'top' } },
  { name: 'q1-ctx', dev: 'p', at: 'mid', opt: { lit: 'people', ring: 'jumps' } },
  { name: 'q2-rec', dev: 'd', at: 'end', opt: { lit: 'others', ring: 'lit' } },
  { name: 'q2-alt', dev: 'd', at: 'end', opt: { lit: 'people', ring: 'lit' } },
  { name: 'q2-rec', dev: 'p', at: 'end', opt: { lit: 'others', ring: 'lit' } },
  { name: 'q2-alt', dev: 'p', at: 'end', opt: { lit: 'people', ring: 'lit' } },
  /* the page from its top, for the brief's builder: the built page with the jumps drawn */
  { name: 'q0-top', dev: 'd', at: 'top', opt: { lit: 'people', ring: null } },
  { name: 'q0-top', dev: 'p', at: 'top', opt: { lit: 'people', ring: null } },
]
for (const s of SCENES) {
  if (!WHICH.includes(s.dev)) continue
  const phone = s.dev === 'p'
  const w = await world({ phone, state: st('jump142') })
  try {
    await signIn(w, 'ad2')
    await users(w)
    await sleep(600)
    const fact = await w.page.evaluate(drawJumps, { ...s.opt, phone })
    await sleep(200)
    const y = await w.page.evaluate(at => {
      const max = document.documentElement.scrollHeight - innerHeight
      const to = at === 'end' ? max : at === 'mid' ? Math.round(max * 0.45) : 0
      window.scrollTo(0, to); return { to, max, vh: innerHeight }
    }, s.at)
    await sleep(500)
    const name = `${s.name}-${s.dev}`
    await shot(w, name)
    /* the crop: the Admin page's own width on a desktop, under the top bar; the phone's screen whole */
    const clip = await w.page.evaluate(() => {
      const r = document.querySelector('#page-admin .adm-inner').getBoundingClientRect()
      const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom
      return { x: Math.round(r.left), y: 0, w: Math.round(r.width), h: Math.min(innerHeight, Math.round(Math.max(bar + 40, Math.min(innerHeight, r.bottom)))) }
    })
    await shot(w, name + '-crop', phone ? null : clip)
    const read = await w.page.evaluate(() => {
      const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
      const seen = [...document.querySelectorAll('#page-admin h4.adm-sub, #page-admin [data-fold], #accArchToggle, #accTop, #u6Jumps')].map(e => { const r = e.getBoundingClientRect(); return r.height > 1 && r.bottom > 0 && r.top < innerHeight ? `${e.id || t(e).slice(0, 40)}@${Math.round(r.top)}` : null }).filter(Boolean)
      return { seen, jumps: [...document.querySelectorAll('#u6Jumps [data-jump]')].map(j => t(j)) }
    })
    writeFileSync(resolve(OUT, name + '.txt'), JSON.stringify({ scene: s, scroll: y, fact, read, errs: w.errs }, null, 1))
    say('  drew', name, JSON.stringify(y), JSON.stringify(fact.groups.map(g => g.short + ' ' + g.n)), JSON.stringify(fact.widths || ''), JSON.stringify(fact.fits || ''))
  } finally { await close(w) }
}
await closeAll()
