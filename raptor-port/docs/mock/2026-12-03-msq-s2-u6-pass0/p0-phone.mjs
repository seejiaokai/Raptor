// p0-phone - U6 Pass 0's phone measures (WebKit), on the build of claude/msq-s2-u6-232 served on 4756, the questions
// kit's staged world jump142 (Hunter on his own 142). Every shape is injected into the page (p0-inject.mjs), never src.
//   T  the top row before decision 6's shape and after it: naive `display: contents`, then rebuilt on the children
//      (decision 6 b), with and without the jumps' row; the Add form closed and open
//   S  the pinned part sticking down the whole page (#accTop display:contents, the wrapper sticky), the card's clipping
//      as today and lifted by `overflow: clip`; the head "‹ USERS" at rest; nothing of the list in the strip (D1518)
//   F  the Filter panel opened while the rows are pinned, against the room under the search row (R8)
//   P  the root's pad and the heading's margin honoured by scrollIntoView and by focus() (R5)
//   K  the keys' lift with the rows pinned (a stand-in keyboard - the visual viewport replaced, kbscroll.ts's own
//      reading of it): can a box of the Add form end under the pinned rows with the keys up? (R5)
//   R  a tap on a button: does a focus ring show after it (R10)
//   N  the font the page drew
// node docs/mock/2026-12-03-msq-s2-u6-pass0/p0-phone.mjs <phone|se> <zoom> [T,S,F,P,K,R,N]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, DRAWTMP, shot } from './p0-lib.mjs'
import * as I from './p0-inject.mjs'
const SIZE = process.argv[2] || 'phone', ZOOM = +(process.argv[3] || 1)
const DO = (process.argv[4] || 'T,S,F,P,K,R,N').split(',')
const st = n => JSON.parse(readFileSync(resolve(DRAWTMP, n + '.json'), 'utf8'))
const ev = (w, f, a) => w.page.evaluate(f, a)
const TAG = `${SIZE}-z${Math.round(ZOOM * 100)}`
const frames = (w, n = 4) => w.page.evaluate(n => new Promise(r => { const f = k => (k ? requestAnimationFrame(() => f(k - 1)) : r()); f(n) }), n)
async function fresh() {
  const w = await world({ size: SIZE, zoom: ZOOM, state: st('jump142') })
  await signIn(w, 'ad2'); await users(w)
  return w
}
const pinned = async (w, groups) => { await ev(w, I.clipCard, 'clip'); return ev(w, I.phoneShape, { pin: true, rebuild: true, jumps: true, groups, lit: 'people' }) }
const toY = async (w, y) => { await w.page.evaluate(y => window.scrollTo(0, y), y); await frames(w) }

if (DO.includes('T')) {
  const w = await fresh()
  try {
    const groups = await ev(w, I.readGroups)
    const before = await ev(w, I.topRow)
    await shot(w, `t-${TAG}-before`)
    await tap(w, '#accAddOpen', 600); const beforeAdd = await ev(w, I.topRow); await shot(w, `t-${TAG}-before-add`); await tap(w, '#accAddCancel', 500)
    await w.page.evaluate(() => window.scrollTo(0, 0))
    await ev(w, I.phoneShape, { pin: false, rebuild: false, jumps: false, groups }); const naive = await ev(w, I.topRow)
    await shot(w, `t-${TAG}-naive`)
    await ev(w, I.phoneShape, { pin: false, rebuild: true, jumps: false, groups }); const rebuilt = await ev(w, I.topRow)
    await tap(w, '#accAddOpen', 600); const rebuiltAdd = await ev(w, I.topRow); await tap(w, '#accAddCancel', 500)
    await w.page.evaluate(() => window.scrollTo(0, 0))
    await ev(w, I.phoneShape, { pin: true, rebuild: true, jumps: true, groups, lit: 'people' }); const withJumps = await ev(w, I.topRow)
    await shot(w, `t-${TAG}-shape-jumps`)
    await tap(w, '#accAddOpen', 600); const withJumpsAdd = await ev(w, I.topRow); await shot(w, `t-${TAG}-shape-jumps-add`); await tap(w, '#accAddCancel', 500)
    FACT(`${TAG}.T`, { before, beforeAdd, naive, rebuilt, rebuiltAdd, withJumps, withJumpsAdd })
  } finally { await close(w) }
}

if (DO.includes('S')) {
  for (const clip of ['hidden', 'clip']) {
    const w = await fresh()
    try {
      const groups = await ev(w, I.readGroups)
      await ev(w, I.clipCard, clip)
      await ev(w, I.phoneShape, { pin: true, rebuild: true, jumps: true, groups, lit: 'people' })
      await toY(w, 0)
      const rest = await ev(w, I.leakProbe)
      const head = await w.page.evaluate(() => { const h = document.querySelector('#page-admin .adm-pane-head').getBoundingClientRect(), w = document.getElementById('p0Wrap').getBoundingClientRect(), b = document.querySelector('#page-admin .adm-back').getBoundingClientRect(); const at = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { headBottom: Math.round(h.bottom * 10) / 10, wrapTop: Math.round(w.top * 10) / 10, backHit: !!at && !!at.closest('.adm-back') } })
      if (clip === 'clip') await shot(w, `s-${TAG}-rest`)
      const max = await w.page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
      await toY(w, Math.round(max / 2)); const mid = await ev(w, I.leakProbe)
      if (clip === 'clip') await shot(w, `s-${TAG}-mid`)
      await toY(w, max); const end = await ev(w, I.leakProbe)
      if (clip === 'clip') await shot(w, `s-${TAG}-end`)
      const corner = await w.page.evaluate(() => getComputedStyle(document.querySelector('#page-admin .adm-pane')).borderTopLeftRadius)
      FACT(`${TAG}.S.${clip}`, { overflow: await w.page.evaluate(() => getComputedStyle(document.querySelector('#page-admin .adm-pane')).overflow), rest, head, mid, end, band: Math.round((mid.bottom - mid.top) * 10) / 10, corner })
    } finally { await close(w) }
  }
}

if (DO.includes('F')) {
  const w = await fresh()
  try {
    const groups = await ev(w, I.readGroups)
    await pinned(w, groups)
    const max = await w.page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    await toY(w, Math.round(max / 2))
    await tap(w, '#accFilter', 600)
    const f = await w.page.evaluate(() => {
      const p = document.querySelector('#page-admin .od-fpanel'), r = p.getBoundingClientRect(), row = document.querySelector('#page-admin .od-findrow').getBoundingClientRect()
      const chips = p.querySelectorAll('.fchip').length, last = [...p.querySelectorAll('button')].pop().getBoundingClientRect()
      return { ih: innerHeight, rowBottom: Math.round(row.bottom), top: Math.round(r.top), h: Math.round(r.height), bottom: Math.round(r.bottom), room: Math.round(innerHeight - r.top), over: Math.round(r.bottom - innerHeight), chips, lastBtnBottom: Math.round(last.bottom), cats: [...p.querySelectorAll('.od-fgrp')].map(g => g.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)) }
    })
    await shot(w, `f-${TAG}-filter-pinned`)
    FACT(`${TAG}.F`, f)
  } finally { await close(w) }
}

if (DO.includes('P')) {
  const w = await fresh()
  try {
    const groups = await ev(w, I.readGroups)
    await pinned(w, groups)
    const max = await w.page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    await toY(w, Math.round(max / 2))
    const foot = await w.page.evaluate(() => Math.round(document.getElementById('p0Wrap').getBoundingClientRect().bottom * 10) / 10)
    const out = {}
    for (const padded of [false, true]) {
      await ev(w, I.pad, padded ? foot : null)
      /* (a target that can reach the top: a row a third of the way down People, as a heading in the page's middle would —
         Outgoing itself is among the last groups, which cannot reach the top on 142: the nav report §3) */
      const tsel = await w.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')]; const e = r[Math.floor(r.length / 3)]; e.style.scrollMarginTop = '8px'; return `#page-admin .acc-row[data-person="${e.dataset.person}"]` })
      await toY(w, 0)
      await w.page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), tsel); await frames(w, 6)
      const head = await w.page.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top * 10) / 10, tsel)
      /* a row's button brought under the pinned rows, then focus() */
      const sel = await w.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')]; return `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${r[Math.floor(r.length / 2)].dataset.person}"] .acc-tap` })
      await w.page.evaluate(s => { const e = document.querySelector(s); const f = document.querySelector('.topbar').getBoundingClientRect().bottom + document.getElementById('p0Wrap').getBoundingClientRect().height; window.scrollBy(0, e.getBoundingClientRect().top - f + 30) }, sel); await frames(w)
      const under = await w.page.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top * 10) / 10, sel)
      await w.page.evaluate(s => document.querySelector(s).focus(), sel); await frames(w, 6)
      const afterFocus = await w.page.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top * 10) / 10, sel)
      out[padded ? 'pad' : 'nopad'] = { pad: await w.page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop), headTop: head, wantHead: padded ? foot + 8 : 8, rowUnder: under, rowAfterFocus: afterFocus }
      await w.page.evaluate(() => document.activeElement?.blur())
    }
    FACT(`${TAG}.P`, { foot, ...out })
  } finally { await close(w) }
}

if (DO.includes('K')) {
  const w = await fresh()
  try {
    const groups = await ev(w, I.readGroups)
    await pinned(w, groups)
    await tap(w, '#accAddOpen', 700)
    await w.page.evaluate(() => document.activeElement?.blur())
    /* the stand-in keyboard (scripts/handpass/am/b3-03-keyboard.mjs's way): window.visualViewport replaced; kbscroll.ts
       reads it afresh at the next focus (its `follow`) */
    await w.page.evaluate(() => {
      class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } }
      const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f
    })
    const KB = Math.round(336 / ZOOM)
    const keys = async (up) => { await w.page.evaluate(([h, up]) => { const v = window.__vv; v.height = up ? innerHeight - h : innerHeight; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, [KB, up]); await frames(w, 8); await sleep(150); await frames(w, 4) }
    const where = s => w.page.evaluate(([s, KB]) => { const e = document.querySelector(s).getBoundingClientRect(), f = document.getElementById('p0Wrap').getBoundingClientRect().bottom; return { top: Math.round(e.top * 10) / 10, bottom: Math.round(e.bottom * 10) / 10, pinnedFoot: Math.round(f * 10) / 10, keysTop: innerHeight - KB, under: e.top < f - 0.5, y: Math.round(scrollY) } }, [s, KB])
    const out = {}
    /* A: the Sign-in box low, in the keys' way: tapped, the keys up */
    await w.page.evaluate(KB => { const e = document.querySelector('#accAddName'); window.scrollBy(0, e.getBoundingClientRect().bottom - (innerHeight - KB / 2)) }, KB); await frames(w)
    out.lowBefore = await where('#accAddName')
    await w.page.focus('#accAddName'); await keys(true)
    out.lowAfter = await where('#accAddName')
    await w.page.evaluate(() => document.activeElement?.blur()); await keys(false)
    /* B: the Callsign box under the pinned rows (as Safari's own pan or the keys' "next" arrow can leave it), focused, the keys up */
    /* (against the STUCK foot — the bar's foot plus the pinned part's height — not where the part stands at rest) */
    await w.page.evaluate(() => { const e = document.querySelector('#accAddCs'); const f = document.querySelector('.topbar').getBoundingClientRect().bottom + document.getElementById('p0Wrap').getBoundingClientRect().height; window.scrollBy(0, e.getBoundingClientRect().top - f + 30) }); await frames(w)
    out.hiddenBefore = await where('#accAddCs')
    await w.page.evaluate(() => document.querySelector('#accAddCs').focus({ preventScroll: true })); await keys(true)
    out.hiddenAfter = await where('#accAddCs')
    await shot(w, `k-${TAG}-hidden-keys-up`)
    await w.page.evaluate(() => document.activeElement?.blur()); await keys(false)
    /* A2: an opened row's first box mid-list, brought low into the keys' way, tapped, the keys up */
    await tap(w, '#accAddCancel', 500)
    const rsel = await w.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')]; return `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${r[Math.floor(r.length / 2)].dataset.person}"]` })
    await w.page.locator(rsel + ' .acc-tap').scrollIntoViewIfNeeded(); await w.page.locator(rsel + ' .acc-tap').tap(); await sleep(500)
    const bsel = rsel + ' .acc-edit input:not([type=hidden])'
    if (await w.page.locator(bsel).count()) {
      await w.page.evaluate(([s, KB]) => { const e = document.querySelector(s); window.scrollBy(0, e.getBoundingClientRect().bottom - (innerHeight - KB / 2)) }, [bsel, KB]); await frames(w)
      out.rowBefore = await where(bsel)
      await w.page.evaluate(s => document.querySelector(s).focus({ preventScroll: true }), bsel); await keys(true)
      out.rowAfter = await where(bsel)
      await shot(w, `k-${TAG}-row-keys-up`)
    } else out.row = 'no box in the opened row'
    FACT(`${TAG}.K`, { KB, ...out })
  } finally { await close(w) }
}

if (DO.includes('R')) {
  const w = await fresh()
  try {
    const out = {}
    for (const sel of ['#page-admin button.od-fold[data-group="outgoing"]', '#accFilter']) {
      const b = await w.page.locator(sel).boundingBox()
      await w.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await frames(w, 4)
      out[sel] = await w.page.evaluate(s => { const e = document.querySelector(s), a = document.activeElement; return { focused: a === e, active: a?.id || a?.tagName, focusVisible: e.matches(':focus-visible'), outline: getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth } }, sel)
      await w.page.keyboard.press('Escape').catch(() => {}); await frames(w)
    }
    FACT(`${TAG}.R`, out)
  } finally { await close(w) }
}

if (DO.includes('N')) {
  const w = await fresh()
  try {
    /* the width of one line of words in the page's own font, beside the same words in each candidate followed by a
       monospace fallback: the candidate whose width equals the page's is the font drawn; one equal to monospace alone is
       not on this machine */
    FACT(`${TAG}.N`, await w.page.evaluate(() => {
      const fam = getComputedStyle(document.querySelector('#page-admin .od-head .adm-sub')).fontFamily
      const wid = f => { const s = document.createElement('span'); s.textContent = 'Incoming 10 · From other squadrons · People 59'; s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:600 13px ${f}`; document.body.appendChild(s); const x = Math.round(s.getBoundingClientRect().width * 10) / 10; s.remove(); return x }
      const out = { family: fam, page: wid(fam), monospace: wid('monospace') }
      for (const [k, f] of [['interTight', '"Inter Tight"'], ['systemUi', 'system-ui'], ['sansSerif', 'sans-serif'], ['segoeUi', '"Segoe UI"'], ['arial', 'Arial'], ['helvetica', 'Helvetica'], ['sfPro', '"SF Pro Text"'], ['appleSystem', '-apple-system']]) out[k] = wid(`${f}, monospace`)
      out.ua = navigator.userAgent.slice(0, 120)
      return out
    }))
  } finally { await close(w) }
}
await closeAll()
say('done', TAG, DO.join(','))
