// u5-draw-d3081 - questions 57, 60 and 61 redrawn under his D3081 (1 Dec 26, "one place"): a man with a posting out set
// stands ONLY under Outgoing, a man arriving ONLY under Incoming, never in People as well; his row there is his FULL
// People row (sign-in, dots, badge, tag, "you"); People's count leaves him out, Outgoing counts him; a search finds him
// once. Same method as u5-draw.mjs (real presses first, then one drawing of the app's own nodes, the kit's ring), its
// frame / pics / session / prep copied from there. Names carry a "1" so the first drawings stay.
//   q57-{rec1,alt1}: out3 - People without Raven, Shrike, Merlin AND Heron (his post-in 14 Dec is ahead: D3081's
//     "a man arriving only under Incoming"), so "People · 6"; Outgoing by date / A to Z, full rows; Incoming Heron's
//     full row; the block as before.
//   q60-{rec1,alt1}: out2, "Pilots" ticked - People's pilots (Raven and Shrike are WSOs, so none leave the list), its
//     heading "People · 8", its Showing line "5 of 8" (People alone: 10 less Raven and Shrike; Hunter out by R3);
//     "▾ Outgoing · 2" with "Nobody matches." / nothing under it.
//   q61-{rec1,alt1}: out3, Outgoing folded by hand then "Rav" typed - People has no match, so it is not drawn at all
//     (U4's search rule: a group with no matching row loses heading, column heads and rule; "Nobody matches." only when
//     nothing on the page matches - and Raven matches, under Outgoing); Outgoing first under the top row (R7's 18px);
//     rec1 open on Raven's full row, alt1 folded.
// node docs/mock/2026-12-01-msq-s2-u5-questions/u5-draw-d3081.mjs [d|p|d,p] [q57,q60,q61]   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, OUT, shot, foldUnit, foldSel, pidOf } from './u5-lib.mjs'
import { setVal, mark } from './u5-draw-lib.mjs'
import { build, listing, stash, keepNoMatch } from './u5-build.mjs'
say('u5-draw-d3081 v1')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const DEV = (process.argv[2] || 'd,p').split(',')
const QS = (process.argv[3] || 'q57,q60,q61').split(',')
const LOG = []

async function frame(w, topSel, bottomSel, ctx = 0, anchor = 'foot') {
  return w.page.evaluate(([topSel, bottomSel, ctx, anchor]) => {
    const vis = s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); if (r.height <= 0) return false; for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).display === 'none') return false; return true })
    const barFoot = () => { let bar = 0; for (const x of [innerWidth / 2, 20]) { let e = document.elementFromPoint(x, 2); while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { bar = Math.max(bar, e.getBoundingClientRect().bottom); break } e = e.parentElement } } return bar }
    const T = vis(topSel)[0], B = vis(bottomSel).pop()
    if (!T || !B) return { err: 'no ' + (!T ? topSel : bottomSel) }
    const bar = barFoot()
    const room = innerHeight - bar - 16
    const sec = document.querySelector('#admUsers').getBoundingClientRect()
    const y = T.getBoundingClientRect().top - ctx + scrollY, yb = B.getBoundingClientRect().bottom + 12 + scrollY
    const cut = yb - y > room
    window.scrollTo(0, (cut && anchor !== 'top' ? yb - room : y) - (bar + 8))
    return { x: Math.round(sec.left + scrollX - 18), y: Math.round(y), w: Math.round(sec.width + 36), h: Math.round(yb - y), cut, bar: Math.round(bar), vh: innerHeight }
  }, [topSel, bottomSel, ctx, anchor])
}
async function pics(w, name, topSel, bottomSel, ctx = 0, anchor = 'foot') {
  const hiddenOk = await w.page.evaluate(() => [...document.querySelectorAll('[data-u5-hidden]')].every(e => getComputedStyle(e).display === 'none'))
  if (!hiddenOk) throw new Error('premise lost before ' + name)
  if (!w.phone) await w.page.mouse.move(8, (w.page.viewportSize().height) - 8)
  const c = await frame(w, topSel, bottomSel, ctx, anchor)
  if (c.err) throw new Error(name + ': ' + c.err)
  await sleep(300)
  const lst = await w.page.evaluate(listing)
  writeFileSync(resolve(OUT, name + '.txt'), lst.join('\n') + '\n')
  await shot(w, name)
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  await w.page.screenshot({ path: resolve(OUT, name + '-crop.png'), scale: 'device', fullPage: true, clip: { x: c.x, y: c.y, width: c.w, height: c.h } })
  const still = await w.page.evaluate(() => document.querySelectorAll('[data-u5-drawn]').length)
  if (!still) throw new Error('drawing lost in the crop of ' + name)
  FACT('pic.' + name, { clip: c })
  LOG.push({ name, clip: c, listing: lst })
}
async function session(stateName, dev, fn) {
  const w = await world({ phone: dev === 'p', state: st(stateName) })
  try {
    await signIn(w, 'ad9'); await users(w)
    await w.page.evaluate(() => document.activeElement?.blur?.())
    await fn(w)
  } finally { if (w.errs.length) say('  ERRS', JSON.stringify(w.errs)); FACT(`errs.${dev}.${stateName}`, w.errs); await close(w) }
}
async function prep(w) {
  const units = {}
  for (const n of [142, 150]) { units[n] = await foldUnit(w, n); await tap(w, foldSel(units[n]), 700) }
  const mako = await pidOf(w, 'Mako')
  FACT('stash', await w.page.evaluate(stash, ['stiff', 'bane', 'prowler', mako]))
  for (const n of [142, 150]) await tap(w, foldSel(units[n]), 500)
  return { mako }
}
const BLOCK = M => ({ id: 'other', label: 'From other squadrons · 4', open: true,
  rows: [{ pid: 'prowler', chip: '142' }, { pid: 'stiff', chip: '142' }],
  view: { label: 'View only · 2 people', open: false, rows: [{ pid: M, chip: '150' }, { pid: 'bane', chip: '142' }] } })
const FULL = pid => ({ pid, face: 'full' })
const SEARCH_HIDE = ['#admUsers > hr.adm-sep', '#admUsers > .od-head', '#admUsers > [data-testid="acc-groups"]', '#accShowing', '#admUsers [data-testid="acc-folds"] > .od-arch']
const LAST = '#admUsers [data-testid="acc-folds"] > .od-arch'

for (const d of DEV) {
  if (QS.includes('q57')) {
    for (const [k, order] of [['rec1', ['rav9', 'shr9', 'mer9']], ['alt1', ['mer9', 'rav9', 'shr9']]]) {
      await session('out3', d, async w => {
        const { mako } = await prep(w)
        FACT('q57.build', await w.page.evaluate(build, { leavePeople: ['prowler', 'rav9', 'shr9', 'mer9', 'her9'], peopleCount: ['10', '6'],
          groups: [{ id: 'out', label: 'Outgoing · 3', open: true, rows: order.map(FULL) },
            { id: 'in', label: 'Incoming · 1', open: true, rows: [FULL('her9')] }, BLOCK(mako)] }))
        await mark(w, '#u5g-out')
        await pics(w, `q57-${k}-${d}`, '[data-u5-people]', LAST, 12)
      })
    }
  }
  if (QS.includes('q60')) {
    for (const k of ['rec1', 'alt1']) {
      await session('out2', d, async w => {
        const { mako } = await prep(w)
        await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Personnel"]', 500)
        FACT('q60.nomatch', await w.page.evaluate(keepNoMatch))
        await tap(w, '[data-ftick="seat:Personnel"]', 400); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#accFilter', 400)
        FACT('q60.filter', await w.page.evaluate(() => document.querySelector('#accFilter').textContent.trim()))
        FACT('q60.showing.app', await w.page.evaluate(() => document.querySelector('#accShowing')?.textContent.trim()))
        FACT('q60.build', await w.page.evaluate(build, { leavePeople: ['prowler', 'rav9', 'shr9'], peopleCount: ['10', '8'], showing: ['6 of 11', '5 of 8'],
          groups: [{ id: 'out', label: 'Outgoing · 2', open: true, noMatch: k === 'rec1', rows: [] }, BLOCK(mako)] }))
        await mark(w, '#u5g-out'); await mark(w, '#accFilter')
        await pics(w, `q60-${k}-${d}`, '#accTop', LAST, 12, 'top')
      })
    }
  }
  if (QS.includes('q61')) {
    for (const k of ['rec1', 'alt1']) {
      await session('out3', d, async w => {
        await prep(w)
        await setVal(w, '#accFind', 'Rav')
        FACT('q61.app', await w.page.evaluate(() => ({ people: [...document.querySelectorAll('#admUsers [data-testid="acc-groups"] .acc-row')].map(r => r.dataset.person), nobody: !!document.querySelector('#accNoMatch') })))
        FACT('q61.build', await w.page.evaluate(build, { leavePeople: ['prowler', 'rav9'], firstGap: 'out', hide: SEARCH_HIDE,
          groups: [k === 'rec1' ? { id: 'out', label: 'Outgoing · 3', open: true, rows: [FULL('rav9')] } : { id: 'out', label: 'Outgoing · 3', open: false }] }))
        await mark(w, '#u5g-out')
        await pics(w, `q61-${k}-${d}`, '#accTop', '#u5g-out', 12)
      })
    }
  }
}
writeFileSync(resolve(TMP, `draw-log-d3081-${DEV.join('')}-${QS.join('')}.json`), JSON.stringify(LOG, null, 1))
await closeAll()
