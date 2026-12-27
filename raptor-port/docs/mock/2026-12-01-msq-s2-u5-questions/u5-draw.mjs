// u5-draw - U5's questions 56-61 (and the folded empty block) drawn on the running app (chat 230, 1 Dec 26).
// Brief: the host's u5-draw-brief.md; the questions: docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md "Waits for him".
// Worlds (u5-world.mjs, u5-stage.mjs, all made by presses): out3, out2, self (see u5-stage). Each frame set is a fresh
// context, Kestrel (149's admin) signed in on 149's Admin → Users (q00: Saber on 142's). Real presses first (a fold
// opened, a row opened, View picked, a Filter tick, a search set through the box's own input event); then ONE drawing
// (u5-build.mjs): U5's groups made of the app's own nodes, app nodes hidden by display:none; then the mark (the kit's
// teal dashed ring), the listing saved beside each picture, the picture, its crop.
// node docs/mock/2026-12-01-msq-s2-u5-questions/u5-draw.mjs [d|p|d,p] [q56,q57,q58,q59,q60,q61,q00]   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, OUT, shot, foldUnit, foldSel, rowSel, lineBtn, pidOf, pick } from './u5-lib.mjs'
import { setVal, mark } from './u5-draw-lib.mjs'
import { build, listing, stash, keepOpen, keepNoMatch } from './u5-build.mjs'
say('u5-draw v1')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const DEV = (process.argv[2] || 'd,p').split(',')
const QS = (process.argv[3] || 'q56,q57,q58,q59,q60,q61,q00').split(',')
const LOG = []

/* the bar's foot, then a frame: scroll the region's top under the bar; the crop the region (bottom kept when too tall) */
async function frame(w, topSel, bottomSel, ctx = 0, anchor = "foot") {
  return w.page.evaluate(([topSel, bottomSel, ctx, anchor]) => {
    const vis = s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); if (r.height <= 0) return false; for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).display === 'none') return false; return true })
    const barFoot = () => { let bar = 0; for (const x of [innerWidth / 2, 20]) { let e = document.elementFromPoint(x, 2); while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { bar = Math.max(bar, e.getBoundingClientRect().bottom); break } e = e.parentElement } } return bar }
    const T = vis(topSel)[0], B = vis(bottomSel).pop()
    if (!T || !B) return { err: 'no ' + (!T ? topSel : bottomSel) }
    const bar = barFoot()
    const room = innerHeight - bar - 16
    /* the crop: the whole region in page coordinates, however tall (a full-page clip) */
    const sec = document.querySelector('#admUsers').getBoundingClientRect()
    const y = T.getBoundingClientRect().top - ctx + scrollY, yb = B.getBoundingClientRect().bottom + 12 + scrollY
    /* the whole picture: the region under the bar when it fits, else its foot (the group asked about) in view */
    const cut = yb - y > room
    window.scrollTo(0, (cut && anchor !== "top" ? yb - room : y) - (bar + 8))
    return { x: Math.round(sec.left + scrollX - 18), y: Math.round(y), w: Math.round(sec.width + 36), h: Math.round(yb - y), cut, bar: Math.round(bar), vh: innerHeight }
  }, [topSel, bottomSel, ctx, anchor])
}
async function pics(w, name, topSel, bottomSel, ctx = 0, anchor = "foot") {
  const hiddenOk = await w.page.evaluate(() => [...document.querySelectorAll('[data-u5-hidden]')].every(e => getComputedStyle(e).display === 'none'))
  if (!hiddenOk) throw new Error('premise lost before ' + name)
  /* the mouse off the page: a row it rests on lights its name (the hover look), which no picture should carry */
  if (!w.phone) await w.page.mouse.move(8, (w.page.viewportSize().height) - 8)
  const c = await frame(w, topSel, bottomSel, ctx, anchor)
  if (c.err) throw new Error(name + ': ' + c.err)
  await sleep(300)
  const lst = await w.page.evaluate(listing)
  writeFileSync(resolve(OUT, name + '.txt'), lst.join('\n') + '\n')
  await shot(w, name)
  /* the top bar stays put: at the page's top it stands above the crop, never over it */
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  await w.page.screenshot({ path: resolve(OUT, name + '-crop.png'), scale: 'device', fullPage: true, clip: { x: c.x, y: c.y, width: c.w, height: c.h } })
  /* the full-page capture must not have redrawn the page under the drawing */
  const still = await w.page.evaluate(() => document.querySelectorAll('[data-u5-drawn]').length)
  if (!still) throw new Error('drawing lost in the crop of ' + name)
  FACT('pic.' + name, { clip: c })
  LOG.push({ name, clip: c, listing: lst })
}
async function session(stateName, dev, fn, user = 'ad9', sq = null) {
  const w = await world({ phone: dev === 'p', state: st(stateName) })
  try {
    await signIn(w, user)
    if (sq) await pick(w, sq)
    await users(w)
    await w.page.evaluate(() => document.activeElement?.blur?.())
    await fn(w)
  } finally { if (w.errs.length) say('  ERRS', JSON.stringify(w.errs)); FACT(`errs.${dev}.${stateName}`, w.errs); await close(w) }
}
/* the rows the block needs live only while their folds are open: open each by a press, keep clones, fold it again */
async function prep(w) {
  const units = {}
  for (const n of [142, 150]) { units[n] = await foldUnit(w, n); await tap(w, foldSel(units[n]), 700) }
  const mako = await pidOf(w, 'Mako')
  FACT('stash', await w.page.evaluate(stash, ['stiff', 'bane', 'prowler', mako]))
  for (const n of [142, 150]) await tap(w, foldSel(units[n]), 500)
  return { mako, units }
}
const BLOCK = (M, o = {}) => ({ id: 'other', label: 'From other squadrons · 4', open: o.open ?? true,
  rows: o.rows ?? [{ pid: 'prowler', chip: '142' }, { pid: 'stiff', chip: '142' }],
  view: o.view === null ? null : (o.view ?? { label: 'View only · 2 people', open: false, rows: [{ pid: M, chip: '150' }, { pid: 'bane', chip: '142' }] }) })
const OUT3 = order => ({ id: 'out', label: 'Outgoing · 3', open: true, rows: order.map(pid => ({ pid })) })
const IN1 = (o = {}) => ({ id: 'in', label: 'Incoming · 1', open: true, rows: [{ pid: 'her9', open: !!o.open }] })
const LEAVE = ['prowler']
const SEARCH_HIDE = ['#admUsers > hr.adm-sep', '#admUsers > .od-head', '#admUsers > [data-testid="acc-groups"]', '#accShowing', '#admUsers [data-testid="acc-folds"] > .od-arch']
const LAST = '#admUsers [data-testid="acc-folds"] > .od-arch'

for (const d of DEV) {
  /* ---- 57: the order inside Outgoing (out3) ---- */
  if (QS.includes('q57')) {
    for (const [k, order] of [['rec', ['rav9', 'shr9', 'mer9']], ['alt', ['mer9', 'rav9', 'shr9']]]) {
      await session('out3', d, async w => {
        const { mako } = await prep(w)
        FACT('q57.build', await w.page.evaluate(build, { leavePeople: LEAVE, groups: [OUT3(order), IN1(), BLOCK(mako)] }))
        await mark(w, '#u5g-out')
        await pics(w, `q57-${k}-${d}`, '#admUsers [data-testid="acc-groups"] .acc-row[data-person="shr9"]', LAST, 16)
      })
    }
  }
  /* ---- 56: a press on an Incoming row (out3; Heron restored with a post-in date of 14 Dec) ---- */
  if (QS.includes('q56')) {
    await session('out3', d, async w => {
      const { mako } = await prep(w)
      await tap(w, rowSel('her9'), 800)
      FACT('q56.kept', await w.page.evaluate(keepOpen))
      await tap(w, rowSel('her9'), 800)
      FACT('q56.closed', await w.page.evaluate(() => !document.querySelector('#admUsers .acc-edit')))
      FACT('q56.rec.build', await w.page.evaluate(build, { leavePeople: LEAVE, groups: [OUT3(['rav9', 'shr9', 'mer9']), IN1({ open: true }), BLOCK(mako)] }))
      await mark(w, '#u5g-in'); await mark(w, '#admUsers [data-testid="acc-groups"] .acc-row[data-person="her9"]')
      await pics(w, `q56-rec-${d}`, '#admUsers [data-testid="acc-groups"] .acc-row[data-person="her9"]', '#u5g-in', 16)
    })
    await session('out3', d, async w => {
      const { mako } = await prep(w)
      await tap(w, rowSel('her9'), 800)
      FACT('q56.alt.open', await w.page.evaluate(() => document.querySelector('#admUsers .acc-edit')?.closest('.acc-row')?.dataset.person))
      FACT('q56.alt.build', await w.page.evaluate(build, { leavePeople: LEAVE, groups: [OUT3(['rav9', 'shr9', 'mer9']), IN1(), BLOCK(mako)] }))
      await mark(w, '#u5g-in'); await mark(w, '#admUsers [data-testid="acc-groups"] .acc-row[data-person="her9"]')
      await pics(w, `q56-alt-${d}`, '#admUsers [data-testid="acc-groups"] .acc-row[data-person="her9"]', '#u5g-in', 16)
    })
  }
  /* ---- 58: the face of an Outgoing row for a man with a sign-in, an admin, himself (self: Osprey 11 Jan, Kestrel 18 Jan) ---- */
  if (QS.includes('q58')) {
    for (const [k, face] of [['rec', 'drawn'], ['alt', 'full']]) {
      await session('self', d, async w => {
        const { mako } = await prep(w)
        FACT('q58.build', await w.page.evaluate(build, { leavePeople: LEAVE, groups: [{ id: 'out', label: 'Outgoing · 2', open: true, rows: [{ pid: 'osp9', face }, { pid: 'kes9', face }] }, BLOCK(mako)] }))
        await mark(w, '#u5g-out')
        await pics(w, `q58-${k}-${d}`, '#admUsers [data-testid="acc-groups"] .acc-row[data-person="kes9"]', LAST, 16)
      })
    }
  }
  /* ---- 59: a Plan or View holder's open row while searching (out3; Hunter opened in "▾ 142", View picked, not saved) ---- */
  if (QS.includes('q59')) {
    const openHunter = async w => {
      const r = await prep(w)
      await tap(w, foldSel(r.units[142]), 800)
      await tap(w, rowSel('prowler', r.units[142]), 800)
      await tap(w, lineBtn(149, 'view'), 500)
      FACT('q59.kept', await w.page.evaluate(keepOpen))
      return r
    }
    await session('out3', d, async w => {
      const { mako } = await openHunter(w)
      await setVal(w, '#accFind', 'Hun')
      FACT('q59.rec.build', await w.page.evaluate(build, { leavePeople: LEAVE, firstGap: 'other', hide: SEARCH_HIDE,
        groups: [BLOCK(mako, { rows: [{ pid: 'prowler', open: true, chip: '142' }], view: null })] }))
      await mark(w, '#u5g-other')
      await pics(w, `q59-rec-${d}`, '#accTop', '#u5g-other', 12)
      /* the search cleared: the app itself brings his row back open under "▾ 142"; the groups drawn above it */
      await w.page.evaluate(() => { document.querySelectorAll('[data-u5-drawn]').forEach(e => e.remove()); document.querySelectorAll('[data-u5-hidden]').forEach(e => { e.style.removeProperty('display'); delete e.dataset.u5Hidden }); document.querySelectorAll('[style*="outline"]').forEach(e => { e.style.removeProperty('outline'); e.style.removeProperty('outline-offset') }) })
      await setVal(w, '#accFind', '')
      FACT('q59.rec2.build', await w.page.evaluate(build, { leavePeople: LEAVE, groups: [OUT3(['rav9', 'shr9', 'mer9']), IN1(), BLOCK(mako)] }))
      const sel = '#admUsers [data-testid="acc-folds"] .acc-row[data-person="prowler"]'
      await mark(w, sel)
      await pics(w, `q59-rec2-${d}`, sel, sel, 110)
    })
    await session('out3', d, async w => {
      const { mako } = await openHunter(w)
      await setVal(w, '#accFind', 'Hun')
      FACT('q59.alt.build', await w.page.evaluate(build, { leavePeople: LEAVE, firstGap: 'other', hide: SEARCH_HIDE,
        groups: [BLOCK(mako, { rows: [{ pid: 'prowler', chip: '142' }], view: null })] }))
      await mark(w, '#u5g-other')
      await pics(w, `q59-alt-${d}`, '#accTop', '#u5g-other', 12)
    })
  }
  /* ---- 60: a Filter tick that empties Outgoing, no search (out2: Raven and Shrike, both WSOs; "Pilots" ticked) ---- */
  if (QS.includes('q60')) {
    for (const k of ['rec', 'alt']) {
      await session('out2', d, async w => {
        const { mako } = await prep(w)
        /* People's own "Nobody matches." is on the page only while People is empty: Personnel (149 has none) shows it */
        await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Personnel"]', 500)
        FACT('q60.nomatch', await w.page.evaluate(keepNoMatch))
        await tap(w, '[data-ftick="seat:Personnel"]', 400); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#accFilter', 400)
        FACT('q60.filter', await w.page.evaluate(() => document.querySelector('#accFilter').textContent.trim()))
        FACT('q60.build', await w.page.evaluate(build, { leavePeople: LEAVE, showing: ['6 of 11', '5 of 10'],
          groups: [{ id: 'out', label: 'Outgoing · 2', open: true, noMatch: k === 'rec', rows: [] }, BLOCK(mako)] }))
        await mark(w, '#u5g-out'); await mark(w, '#accFilter')
        await pics(w, `q60-${k}-${d}`, '#accTop', LAST, 12, 'top')
      })
    }
  }
  /* ---- 61: a heading he folded by hand, then "Rav" typed (out3) ---- */
  if (QS.includes('q61')) {
    for (const k of ['rec', 'alt']) {
      await session('out3', d, async w => {
        await prep(w)
        await setVal(w, '#accFind', 'Rav')
        FACT('q61.build', await w.page.evaluate(build, { leavePeople: LEAVE, hide: ['#admUsers > hr.adm-sep', '#admUsers [data-testid="acc-folds"] > .od-arch'],
          groups: [k === 'rec' ? { id: 'out', label: 'Outgoing · 3', open: true, rows: [{ pid: 'rav9' }] } : { id: 'out', label: 'Outgoing · 3', open: false }] }))
        await mark(w, '#u5g-out')
        await pics(w, `q61-${k}-${d}`, '#accTop', '#u5g-out', 12)
      })
    }
  }
  /* ---- no question: "▸ From other squadrons" folded with nobody in it (142's page, Saber) ---- */
  if (QS.includes('q00')) {
    await session('out3', d, async w => {
      FACT('q00.build', await w.page.evaluate(build, { groups: [{ id: 'other', label: 'From other squadrons', open: false }] }))
      await mark(w, '#u5g-other')
      await pics(w, `q00-empty-fold-${d}`, '#admUsers [data-testid="acc-groups"] .acc-row:last-child', LAST, 16)
    }, 'ad', 142)
  }
}
writeFileSync(resolve(TMP, `draw-log-${DEV.join('')}-${QS.join('')}.json`), JSON.stringify(LOG, null, 1))
await closeAll()
