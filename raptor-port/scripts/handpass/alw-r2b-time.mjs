/* [AL-LOOK] his answers' build — walker B (r2b), the emptied time: T1 (F22+A18), T2 (F23+A19), T3 (F24+F25).
   Every state by the app's controls: typed boxes emptied with Ctrl+A / Delete, men taken off by right-click (desktop),
   the four sign-offs + Publish / Publish AL (a refused press is pressed for real), the board's door, View-only's picker.
   ALW_SIZE=D (Chromium 1536x864) or P (WebKit 402x874; the T2 man-off staging is skipped on P — no right-click).
   ALW_URL=http://localhost:4839/ ALW_OUT=<pics> ALW_TAG=r2b ALW_SCR=<scratch> node scripts/handpass/alw-r2b-time.mjs */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const SZ = process.env.ALW_SIZE || 'D'
L.log('alw-r2b-time', SZ, L.URL_)
if (process.env.ALW_DPR) L.SIZES[SZ].opts = { ...L.SIZES[SZ].opts, deviceScaleFactor: +process.env.ALW_DPR }
const { b, ctx, p } = await L.world(SZ)
const OUTS = {}
const dump = () => writeFileSync(path.join(SCR, `r2b-time-${SZ}.json`), JSON.stringify(OUTS, null, 1))
/* one time box, read: its words, classes, mark, every line it draws (own decoration, ::before, ::after), its box and its row's */
const box = (sel) => p.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null
  const cs = getComputedStyle(e), bf = getComputedStyle(e, '::before'), af = getComputedStyle(e, '::after'), r = e.getBoundingClientRect()
  const row = e.closest('.pl-row, .fline, .acrow, tr, .sb-row, [class*=row]'); const rr = row && row.getBoundingClientRect()
  const pe = ps => ps.content && ps.content !== 'none' && ps.content !== 'normal' ? { c: ps.content, w: ps.width, h: ps.height, deco: ps.textDecorationLine + ' ' + ps.textDecorationStyle + ' ' + ps.textDecorationThickness + ' ' + ps.textDecorationColor, bd: ps.borderBottomWidth + ' ' + ps.borderBottomStyle + ' ' + ps.borderBottomColor, bg: ps.backgroundColor, bgi: ps.backgroundImage.slice(0, 80) } : null
  return {
    text: (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim(), tag: e.tagName.toLowerCase(), cls: String(e.className),
    alc: e.getAttribute('data-alc'), aln: e.getAttribute('data-aln'), alo: e.getAttribute('data-alo'),
    color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, decoColor: cs.textDecorationColor, thick: cs.textDecorationThickness, off: cs.textUnderlineOffset, indent: cs.textIndent,
    outline: cs.outlineStyle === 'none' ? '' : cs.outlineWidth + ' ' + cs.outlineStyle + ' ' + cs.outlineColor + ' off ' + cs.outlineOffset,
    shadow: cs.boxShadow === 'none' ? '' : cs.boxShadow, border: cs.borderBottomWidth + ' ' + cs.borderBottomStyle + ' ' + cs.borderBottomColor, bgi: cs.backgroundImage === 'none' ? '' : cs.backgroundImage.slice(0, 120),
    before: pe(bf), after: pe(af),
    box: [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(2), +r.height.toFixed(2)], rowH: rr ? +rr.height.toFixed(2) : null,
    title: e.getAttribute('title') || '', aria: e.getAttribute('aria-label') || '',
  }
}, sel)
const sh = o => o ? `"${o.text}" ${o.cls.split(' ').filter(c => /tg|al|miss|red/.test(c)).join('.')} al=${o.alc || ''}${o.aln ? ' n' + o.aln : ''}${o.alo ? ' old' : ''} col=${o.color} deco=${o.deco}/${o.thick}/${o.decoColor} off=${o.off} outl=${o.outline} sh=${o.shadow} bgi=${o.bgi} bef=${JSON.stringify(o.before)} aft=${JSON.stringify(o.after)} box=${o.box} rowH=${o.rowH}` : 'NONE'
async function crop(sel, name, pad = 30) {
  const l = p.locator(sel).filter({ visible: true }).first(); if (!(await l.count())) return 'no ' + sel
  await l.scrollIntoViewIfNeeded().catch(() => {}); await L.wait(p, 150)
  const bb = await l.boundingBox(); if (!bb) return 'nobox'
  const vw = p.viewportSize(); const clip = { x: Math.max(0, bb.x - pad * 3), y: Math.max(0, bb.y - pad) }
  clip.width = Math.min(vw.width - clip.x, bb.width + pad * 6); clip.height = Math.min(vw.height - clip.y, bb.height + pad * 2)
  const file = path.join(L.OUT, `${L.TAG}-T-${SZ}-${name}.png`); await p.screenshot({ path: file, clip }); return path.basename(file)
}
async function ariaOf(sel) { const l = p.locator(sel).filter({ visible: true }).first(); if (!(await l.count())) return null; return { own: await l.ariaSnapshot().catch(e => 'ERR ' + e.message), row: (await l.locator('xpath=ancestor::*[contains(@class,"pl-row") or contains(@class,"fline") or contains(@class,"acrow")][1]').ariaSnapshot().catch(() => null)) } }
const tsel = (key, root = '#eWeek') => `${root} [data-txt="${key}"]`
const signEnabled = async (di) => { const out = []; for (const k of ['cur', 'sked', 'plan', 'appr']) { const sel = p.locator(`#eWeek select[data-sign="${k}"][data-signday="${di}"]`).first(); if (!(await sel.count())) { out.push(k + ':none'); continue } if (await sel.isDisabled()) { out.push(k + ':disabled'); continue } const v = await sel.evaluate(s => { const o = [...s.options].filter(o => o.value); return (o[1 % o.length] || o[0] || {}).value }); if (v) { await sel.selectOption(v); await L.wait(p, 200); out.push(k + ':' + v) } } return out }
const pressPub = async (di) => { await L.weekDay(p, di); const sg = await signEnabled(di); L.log('sign boxes', sg.join(' ')); const bt = p.locator(`#eWeek [data-alpub="${di}"]`).first(); await bt.scrollIntoViewIfNeeded(); const bb = await bt.boundingBox(); const lab = await bt.evaluate(e => e.textContent.trim() + (e.getAttribute('aria-disabled') ? ' (greyed)' : '')); if (p.size === 'D') await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 900); return { pressed: lab, signs: sg, st: await L.dayState(p, di), note: await L.note(p) } }

await L.signIn(p)
/* ============ T1 on Friday (day 4): a desk's end, a flying TO, a CP end ============ */
const FRI = +(process.env.T1DAY || 0), FD = L.daySel(FRI)
await L.weekDay(p, FRI)
const toKey = await p.evaluate(d => { const e = [...document.querySelectorAll(`${d} [data-txt^="ff:"][data-txt$=".to"]`)].find(x => x.textContent.trim()); return e ? e.getAttribute('data-txt') : null }, FD)
L.log('Friday TO box', toKey)
const firstKey = (pre, suf) => p.evaluate(([d, pre, suf]) => { const e = [...document.querySelectorAll(`${d} [data-txt^="${pre}"][data-txt$="${suf}"]`)].find(x => x.textContent.trim()); return e ? e.getAttribute('data-txt') : null }, [FD, pre, suf])
const keys = [await firstKey('dr:', '.end'), toKey, await firstKey('ap:', '.end')].filter(Boolean)
L.log('T1 day', FRI, 'keys', keys.join(' '))
const before = {}
for (const k of keys) before[k] = await box(tsel(k))
L.log('T1 before', JSON.stringify(Object.fromEntries(Object.entries(before).map(([k, v]) => [k, v && { t: v.text, box: v.box, rowH: v.rowH }]))))
for (const k of keys) OUTS['T1-before-pic-' + k] = await crop(tsel(k), 'T1-before-' + k.replace(/[:.]/g, '_'))
const pub = await L.publishDay(p, FRI)
L.check('T1-ORIG', pub.st.orig === true, 'Friday published', pub)
const after = {}
for (const k of keys) {
  await L.typeKey(p, k, '', { root: FD }); await L.wait(p, 300)
  after[k] = await box(tsel(k))
}
await L.wait(p, 600)
for (const k of keys) { after[k] = await box(tsel(k)); OUTS['T1-grey-' + k] = after[k]; OUTS['T1-grey-pic-' + k] = await crop(tsel(k), 'T1-grey-' + k.replace(/[:.]/g, '_')); L.log('T1 grey', k, sh(after[k])); L.log('   before box', before[k] && before[k].box, 'rowH', before[k] && before[k].rowH) }
OUTS.T1aria = {}; for (const k of keys) OUTS.T1aria[k] = await ariaOf(tsel(k))
L.log('T1 aria (F25)', JSON.stringify(OUTS.T1aria))
OUTS.T1state = await L.dayState(p, FRI)
const ref = await pressPub(FRI)
L.log('T1 refused press', JSON.stringify(ref))
OUTS.T1refused = ref
for (const k of keys) { const o = await box(tsel(k)); OUTS['T1-red-' + k] = o; OUTS['T1-red-pic-' + k] = await crop(tsel(k), 'T1-red-' + k.replace(/[:.]/g, '_')); L.log('T1 red', k, sh(o)) }
/* T3 on Friday (still waiting, red): the board, click in and out; View-only's working draft */
if (SZ === 'D') {
  await L.openBoard(p, FRI)
  OUTS.T3board = {}
  for (const k of keys) {
    const s = `#schedBoard [data-bfld="${k}"]`
    const o = await box(s); OUTS.T3board[k] = o; L.log('T3 board', k, sh(o))
    OUTS['T3-board-pic-' + k] = await crop(s, 'T3-board-' + k.replace(/[:.]/g, '_'))
  }
  const s0 = `#schedBoard [data-bfld="${keys[0]}"]`
  if (await p.locator(s0).filter({ visible: true }).count()) {
    await p.locator(s0).filter({ visible: true }).first().click(); await L.wait(p, 300)
    OUTS.T3boardFocused = await box(s0); OUTS['T3-board-focus-pic'] = await crop(s0, 'T3-board-focused'); L.log('T3 board focused', sh(OUTS.T3boardFocused))
    await p.locator('#schedBoard .sb-head, #schedBoard header').first().click({ position: { x: 5, y: 5 } }).catch(async () => { await p.evaluate(() => document.activeElement && document.activeElement.blur()) }); await L.wait(p, 400)
    OUTS.T3boardLeft = await box(s0); OUTS['T3-board-left-pic'] = await crop(s0, 'T3-board-left'); L.log('T3 board left', sh(OUTS.T3boardLeft))
    OUTS.T3boardAria = await ariaOf(s0)
  }
  await L.closeBoard(p)
}
await L.go(p, 'viewsched'); await L.weekDay(p, FRI, 'viewsched')
const vsel = `#vWeek select[data-vwork="${FRI}"]`
OUTS.T3viewPicker = await p.evaluate(s => { const e = document.querySelector(s); return e ? e.value + ' of ' + [...e.options].map(o => o.value).join('/') : null }, vsel)
for (const face of ['working', 'issued']) {
  if (OUTS.T3viewPicker) { await p.selectOption(vsel, face).catch(() => {}); await L.wait(p, 600) }
  for (const k of keys) { const o = await box(tsel(k, '#vWeek')); OUTS[`T3-view-${face}-${k}`] = o; OUTS[`T3-view-${face}-pic-${k}`] = await crop(tsel(k, '#vWeek'), `T3-view-${face}-${k.replace(/[:.]/g, '_')}`); L.log('T3 view', face, k, sh(o)) }
}
if (OUTS.T3viewPicker) await p.selectOption(vsel, OUTS.T3viewPicker.split(' ')[0]).catch(() => {})
await L.go(p, 'editsched'); await L.weekDay(p, FRI)
/* type each time back: the published value → no mark, no outline */
for (const k of keys) { if (before[k] && before[k].text) await L.typeKey(p, k, before[k].text.replace(':', ''), { root: FD }) }
await L.wait(p, 500)
for (const k of keys) { const o = await box(tsel(k)); OUTS['T1-back-' + k] = o; OUTS['T1-back-pic-' + k] = await crop(tsel(k), 'T1-back-' + k.replace(/[:.]/g, '_')); L.log('T1 typed back', k, sh(o)) }
/* and once more a different time on the desk → the ordinary waiting mark, 1px, no outline */
await L.typeKey(p, keys[0], '1745', { root: FD }); await L.wait(p, 400)
OUTS.T1other = await box(tsel(keys[0])); OUTS['T1-other-pic'] = await crop(tsel(keys[0]), 'T1-other-desk'); L.log('T1 other time', sh(OUTS.T1other))
dump()

/* ============ T2 (F23 + A19): an emptied time on a row with nobody on it, gone out, then a man added ============ */
if (SZ === 'D') {
  for (const [di, older] of [[2, true], [3, false]]) {
    const D = L.daySel(di)
    await L.weekDay(p, di)
    /* find a ground row with people and both times; take its men off by right-click (in the draft, before publishing) */
    const rows = await p.evaluate(d => [...document.querySelectorAll(`${d} [data-txt^="gr:"][data-txt$=".end"]`)].map(e => e.getAttribute('data-txt')), D)
    const gk = rows[0]; const gbase = gk.replace(/\.end$/, ''); const gi = gbase.split('.')[1]
    const men = await p.evaluate(([d, di, gi]) => [...document.querySelectorAll(`${d} .seat[data-slot^="g:${di}.${gi}"]`)].filter(s => s.querySelector('[data-person]')).map(s => s.getAttribute('data-slot')), [D, di, gi])
    L.log('T2 day', di, 'ground row', gbase, 'men', men.join(' '), 'times', JSON.stringify([await box(tsel(gbase + '.str')), await box(tsel(gbase + '.end'))].map(o => o && o.text)))
    for (let i = men.length - 1; i >= 0; i--) L.log('  off', men[i], await L.takeOff(p, men[i]))
    const left = await p.evaluate(([d, di, gi]) => [...document.querySelectorAll(`${d} .seat[data-slot^="g:${di}.${gi}"]`)].filter(s => s.querySelector('[data-person]')).length, [D, di, gi])
    L.check('T2-empty-row-' + di, left === 0, 'ground row has nobody on it before publishing', left)
    const pb = await L.publishDay(p, di); L.check('T2-orig-' + di, pb.st.orig === true, 'day published', pb)
    await L.typeKey(p, gbase + '.end', '', { root: D }); await L.wait(p, 400)
    const ek = tsel(gbase + '.end')
    OUTS[`T2-${di}-wait`] = await box(ek); OUTS[`T2-${di}-wait-pic`] = await crop(ek, `T2-${di}-a-waiting-no-outline`); L.log('T2', di, 'waiting', sh(OUTS[`T2-${di}-wait`]))
    const a1 = await pressPub(di); L.log('T2', di, 'AL1 press', JSON.stringify(a1)); L.check('T2-AL1-' + di, a1.st.als.length === 1, 'AL1 allowed with an empty end on a row with nobody (A19)', a1)
    await L.weekDay(p, di)
    OUTS[`T2-${di}-new`] = await box(ek); OUTS[`T2-${di}-new-pic`] = await crop(ek, `T2-${di}-b-newest`); L.log('T2', di, 'newest', sh(OUTS[`T2-${di}-new`]))
    if (older) {
      await L.typeKey(p, 'ap:2.0.str', '0750', { root: D })
      const a2 = await pressPub(di); L.check('T2-AL2-' + di, a2.st.als.length === 2, 'AL2 out (unrelated CP start)', a2)
      await L.weekDay(p, di)
      OUTS[`T2-${di}-old`] = await box(ek); OUTS[`T2-${di}-old-pic`] = await crop(ek, `T2-${di}-c-older`); L.log('T2', di, 'older', sh(OUTS[`T2-${di}-old`]))
    }
    /* add a man to that row: arm its "+ add" and press a free man */
    const added = await L.putAny(p, `${D} [data-fill="g:${di}.${gi}.+"]`)
    L.log('T2', di, 'added', added)
    await L.wait(p, 500)
    OUTS[`T2-${di}-manOn`] = await box(ek); OUTS[`T2-${di}-manOn-pic`] = await crop(ek, `T2-${di}-d-man-added-grey`); L.log('T2', di, 'man on (grey?)', sh(OUTS[`T2-${di}-manOn`]))
    const rf = await pressPub(di); L.log('T2', di, 'refused?', JSON.stringify(rf)); OUTS[`T2-${di}-refused`] = rf
    await L.weekDay(p, di)
    OUTS[`T2-${di}-red`] = await box(ek); OUTS[`T2-${di}-red-pic`] = await crop(ek, `T2-${di}-e-red`); L.log('T2', di, 'red', sh(OUTS[`T2-${di}-red`]))
    await L.go(p, 'viewsched'); await L.weekDay(p, di, 'viewsched')
    const vs = `#vWeek select[data-vwork="${di}"]`
    for (const face of ['working', 'issued']) {
      await p.selectOption(vs, face).catch(() => {}); await L.wait(p, 600)
      const o = await box(tsel(gbase + '.end', '#vWeek')); OUTS[`T2-${di}-view-${face}`] = o; OUTS[`T2-${di}-view-${face}-pic`] = await crop(tsel(gbase + '.end', '#vWeek'), `T2-${di}-f-view-${face}`); L.log('T2', di, 'view', face, sh(o))
    }
    await L.go(p, 'editsched')
    dump()
  }
}
L.log('errors', JSON.stringify(p.errs)); OUTS.errs = p.errs; dump()
await b.close()
