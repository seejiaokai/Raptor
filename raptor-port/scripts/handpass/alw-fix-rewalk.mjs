/* [AL-LOOK] the re-walk of the fixes (chat 229, 1 Dec 26): exactly what the walk's faults 1–3 and the fix list's
   items 1, 3, 6 and 8 touched, each in a fresh world, through the app's own controls (the shared driver alw-lib.mjs),
   one picture per check, cropped to the place. Run: ALW_URL=http://127.0.0.1:<port>/ ALW_OUT=<folder> ALW_TAG=fix-D
   node scripts/handpass/alw-fix-rewalk.mjs D   (or P, the phone in WebKit). Results: <folder>/<tag>-results.json */
import path from 'node:path'
import * as L from './alw-lib.mjs'

const size = process.argv[2] || 'D'
const MON = 0, LEMON = 'rgb(248, 243, 55)'
const dayRoot = page => `#${page}Week section.day[data-day="${MON}"]`
/* a reading that found nothing is a FAIL, never a third answer */
const check = (id, ok, ...rest) => L.check(id, !!ok, ...rest)

async function fresh(sz = size) { const w = await L.world(sz); await L.signIn(w.p); await L.go(w.p, 'editsched'); return w }
async function blur(p) { await p.evaluate(() => document.activeElement && document.activeElement.blur()); await L.wait(p, 700) }
async function typeOut(p, sel) {
  const e = p.locator(sel).filter({ visible: true }).first(); await e.scrollIntoViewIfNeeded(); await e.click()
  await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); await blur(p)
}
async function viewWorking(p) {
  await L.go(p, 'viewsched')
  await p.locator(`#vWeek select.dver[data-vwork="${MON}"]`).selectOption('working').catch(() => {}); await L.wait(p, 500)
}

/* WALK FAULT 1: a man taken off a cockpit seat, out as AL1, read on View-only Sched's issued face */
async function fault1() {
  /* the take-off is a drag on a phone, which WebKit's driver cannot do: the phone-sized Chromium (the driver's PC) */
  const { b, p } = await fresh(size === 'P' ? 'PC' : size)
  await L.publishDay(p, MON)
  const slot = await p.evaluate(r => [...document.querySelectorAll(`${r} .seat[data-slot$=".p"]`)].map(e => e.dataset.slot)
    .find(k => window.slotVal(k) && window.slotVal(k.replace(/\.p$/, '.w'))), dayRoot('e'))
  L.log('W1 take off', slot, await L.takeOff(p, slot))
  await L.publishAL(p, MON)
  await L.go(p, 'viewsched')
  const m = await p.evaluate(r => { const s = document.querySelector(`${r} .acrow .seat.algone[data-alc]`); if (!s) return null
    s.closest('.acrow').setAttribute('data-rw', 'w1')
    const a = s.getBoundingClientRect(), man = s.parentElement.querySelector('.seat .puck').getBoundingClientRect()
    return { w: a.width, right: a.right, manLeft: man.left, mark: getComputedStyle(s, '::after').content } }, dayRoot('v'))
  const pic = await L.pic(p, 'w1-view-issued-emptied-seat', '[data-rw="w1"]', 30)
  check('W1', !!m && m.w > 20 && m.manLeft >= m.right && m.mark === '"1"', 'the emptied seat a place of its own, its "1" clear of the man beside', m, pic)
  await b.close()
}

/* WALK FAULT 2 and FIX 8: every store of one jet taken off by its chips, one area typed out; waiting, then out */
async function fault2() {
  const { b, p } = await fresh()
  await L.publishDay(p, MON)
  const jet = await p.evaluate(r => { const c = document.querySelector(`${r} .stchip.on[data-store]`); return c ? c.dataset.store.split('.').slice(0, 4).join('.') : null }, dayRoot('e'))
  for (let i = 0; i < 6; i++) { const c = p.locator(`#eWeek .stchip.on[data-store^="${jet}."]`).first(); if (!(await c.count())) break; await c.click(); await L.wait(p, 300) }
  const area = await p.evaluate(r => ([...document.querySelectorAll(`${r} .areacell[data-area]`)].find(x => x.textContent.trim()) || {}).dataset?.area, dayRoot('e'))
  await typeOut(p, `#eWeek .areacell[data-area="${area}"]`)
  const st = await p.evaluate(r => { const e = document.querySelector(`${r} .stgone`); if (!e) return null; e.closest('.rmkcell').setAttribute('data-rw', 'w2s')
    return { aln: e.getAttribute('data-aln'), style: getComputedStyle(e, '::after').borderBottomStyle } }, dayRoot('e'))
  let pic = await L.pic(p, 'w2-edit-stores-waiting', '[data-rw="w2s"]', 30)
  check('W2 Edit Schedule', st && st.aln === '1' && st.style === 'dotted', 'the stores\' place dotted while waiting', st, pic)
  await L.openBoard(p, MON)
  const bd = await p.evaluate(a => { const e = document.querySelector(`#schedBoard .areacell[data-area="${a}"]`); if (!e) return null; e.closest('.sb-area').setAttribute('data-rw', 'w2b')
    const s = getComputedStyle(e); return { aln: e.getAttribute('data-aln'), dash: getComputedStyle(e, '::before').content, line: s.textDecorationLine, style: s.textDecorationStyle, after: getComputedStyle(e, '::after').content } }, area)
  pic = await L.pic(p, 'w2-fix8-board-area-waiting', '[data-rw="w2b"]', 20)
  check('W2 / fix 8 the board', bd && bd.aln === '1' && bd.dash === '"—"' && bd.style === 'dotted' && ['none', 'normal'].includes(bd.after), 'the cleared area: one mark, the dash underlined dotted', bd, pic)
  await L.closeBoard(p)
  await viewWorking(p)
  const vw = await p.evaluate(r => [...document.querySelectorAll(`${r} :is(.stgone,.areacell:empty)[data-aln]`)].map((e, i) => { e.closest('.form-area,.rmkcell,.stores').setAttribute('data-rw', 'w2v' + i)
    return getComputedStyle(e, '::after').borderBottomStyle }), dayRoot('v'))
  pic = await L.pic(p, 'w2-view-working-area', '[data-rw="w2v1"]', 30)
  check('W2 View-only working', vw.length === 2 && vw.every(x => x === 'dotted'), 'the stores\' place and the area dotted on the working draft', vw, pic)
  await L.go(p, 'editsched'); await L.publishAL(p, MON)
  const out = await p.evaluate(r => { const e = document.querySelector(`${r} .stgone`); return e ? getComputedStyle(e, '::after').borderBottomStyle : null }, dayRoot('e'))
  pic = await L.pic(p, 'w2-edit-stores-out', '[data-rw="w2s"]', 30)
  check('W2 out', out === 'solid', 'once out, the newest: solid', out, pic)
  await b.close()
}

/* WALK FAULT 3: the first in-time line typed over on a published day */
async function fault3() {
  const { b, p } = await fresh()
  await L.publishDay(p, MON)
  const line = p.locator(`#eWeek ${dayRoot('e').slice(7)} .itline`).first()
  await line.scrollIntoViewIfNeeded(); await line.click(); await p.keyboard.press('Control+A')
  await p.keyboard.type('0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', { delay: 5 }); await p.keyboard.press('Tab'); await blur(p)
  const read = root => p.evaluate(root => { const blk = document.querySelector(root); if (!blk) return null; blk.setAttribute('data-rw', 'w3')
    const ls = [...blk.querySelectorAll(':scope > span:not(.reporting-feedback), .itline')]
    const look = e => { const s = getComputedStyle(e); return [s.textDecorationLine, s.textDecorationStyle, s.webkitTextFillColor].join(' ') }
    return { block: getComputedStyle(blk).textDecorationLine, lines: ls.map(look), bold: ls[0] && ls[0].querySelector('b') ? getComputedStyle(ls[0].querySelector('b')).webkitTextFillColor : null,
      others: [...blk.querySelectorAll('.itx,.reporting-feedback,.sb-grip')].map(e => getComputedStyle(e).textDecorationLine) } }, root)
  const ok = r => r && r.block === 'none' && r.lines.length === 2 && r.lines[0].startsWith('underline dotted') && r.lines[0].endsWith(LEMON) && r.bold === LEMON
    && r.lines[1].startsWith('none') && !r.lines[1].endsWith(LEMON) && r.others.every(x => x === 'none')
  let r = await read(`${dayRoot('e')} .intimes`); let pic = await L.pic(p, 'w3-edit-intimes', '[data-rw="w3"]', 16)
  check('W3 Edit Schedule', ok(r), 'only the changed line: its words in AL1 lemon, dotted; the other line, the ✕ and the note plain', r, pic)
  await p.evaluate(() => document.querySelector('[data-rw="w3"]').removeAttribute('data-rw'))
  await L.openBoard(p, MON)
  r = await read('#schedBoard .intimes'); pic = await L.pic(p, 'w3-board-intimes', '[data-rw="w3"]', 16)
  check('W3 the board', ok(r), 'the same on the board', r, pic)
  await L.closeBoard(p); await viewWorking(p)
  r = await read(`${dayRoot('v')} .intimes`); pic = await L.pic(p, 'w3-view-working-intimes', '[data-rw="w3"]', 16)
  check('W3 View-only working', ok(r), 'the same on the working draft', r, pic)
  await b.close()
}

/* FIX 1: on the board, a Ground row's end time typed out on a published day */
async function fix1() {
  const { b, p } = await fresh()
  await L.publishDay(p, MON)
  await L.openBoard(p, MON)
  const sel = `#schedBoard input[data-bfld="gr:${MON}.0.end"]`
  await typeOut(p, sel)
  const m = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.closest('.sb-row,.sbrow,div').setAttribute('data-rw', 'f1')
    const c = getComputedStyle(e); return { aln: e.getAttribute('data-aln'), miss: e.classList.contains('tg-miss'), bg: c.backgroundImage.slice(0, 40), shadow: c.boxShadow } }, sel)
  const pic = await L.pic(p, 'fix1-board-empty-end-time', '[data-rw="f1"]', 24)
  check('fix 1', m && m.aln === '1' && m.miss && /repeating-linear/.test(m.bg) && /inset/.test(m.shadow), 'the outline kept, the dotted line inside it', m, pic)
  await b.close()
}

/* FIX 3 and FIX 6: a sim's label typed out and one of two stores taken off, out as AL1; then another change out as AL2 */
async function fix3and6() {
  const { b, p } = await fresh()
  await L.publishDay(p, MON)
  await L.openBoard(p, MON)
  const key = await p.evaluate(() => ([...document.querySelectorAll('#schedBoard textarea.ain[placeholder][data-bfld]')].find(e => e.value.trim()) || {}).dataset?.bfld)
  await typeOut(p, `#schedBoard [data-bfld="${key}"]`)
  await L.closeBoard(p)
  const jet = await p.evaluate(r => { const c = [...document.querySelectorAll(`${r} .rmkcell`)].find(x => x.querySelectorAll('.stchip.on').length >= 2); return c ? c.querySelector('.stchip.on').dataset.store : null }, dayRoot('e'))
  await p.locator(`#eWeek .stchip.on[data-store="${jet}"]`).first().click(); await L.wait(p, 400)
  await L.publishAL(p, MON)
  await L.typeKey(p, `gr:${MON}.0.str`, '0915'); await blur(p)
  await L.publishAL(p, MON)
  await L.openBoard(p, MON)
  const m3 = await p.evaluate(k => { const e = document.querySelector(`#schedBoard [data-bfld="${k}"]`); if (!e) return null; e.setAttribute('data-rw', 'f3')
    return { alo: e.getAttribute('data-alo'), shown: e.matches(':placeholder-shown'), bg: getComputedStyle(e).backgroundImage.slice(0, 30) } }, key)
  let pic = await L.pic(p, 'fix3-board-hinted-label-older', '[data-rw="f3"]', 30)
  check('fix 3', m3 && m3.alo === '1' && m3.shown && /radial/.test(m3.bg), 'the emptied hinted label: its hint, and the older dot', m3, pic)
  await L.closeBoard(p)
  const m6 = await p.evaluate(r => { const c = document.querySelector(`${r} .rmkcell[data-alo]`); if (!c) return null; c.setAttribute('data-rw', 'f6')
    const ch = c.querySelector('.stchip'); const s = getComputedStyle(ch); return { color: s.color, edge: s.borderTopColor } }, dayRoot('e'))
  pic = await L.pic(p, 'fix6-edit-stores-older', '[data-rw="f6"]', 30)
  check('fix 6', m6 && m6.color === LEMON && m6.edge !== LEMON, 'an older stores change: the chip\'s words in AL1 lemon, its own edge', m6, pic)
  await b.close()
}

/* THE FIX READS' CASE A: line 1 typed over and out as AL1, then line 2 typed over and out as AL2 — line 1 keeps AL1's
   lemon words with no line (older), line 2 AL2's orange words with the solid line; Edit Schedule and the board */
async function caseA() {
  const { b, p } = await fresh()
  await L.publishDay(p, MON)
  const over = async (i, text) => { const line = p.locator(`#eWeek ${dayRoot('e').slice(7)} .itline`).nth(i)
    await line.scrollIntoViewIfNeeded(); await line.click(); await p.keyboard.press('Control+A')
    await p.keyboard.type(text, { delay: 5 }); await p.keyboard.press('Tab'); await blur(p) }
  await over(0, '0945H: FIRST WAVE VL IN TIME + WX/NOTAMS'); await L.publishAL(p, MON)
  await over(1, '1015H: SECOND LINE CHANGED'); await L.publishAL(p, MON)
  const read = root => p.evaluate(root => { const blk = document.querySelector(root); if (!blk) return null; blk.setAttribute('data-rw', 'ca')
    return [...blk.querySelectorAll(':scope > span:not(.reporting-feedback), .itline')].map(e => { const s = getComputedStyle(e)
      return { alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), line: s.textDecorationLine, fill: s.webkitTextFillColor } }) }, root)
  const ok = r => r && r.length === 2 && r[0].alc === '1' && r[0].alo === '1' && r[0].line === 'none' && r[0].fill === LEMON
    && r[1].alc === '2' && !r[1].alo && r[1].line.startsWith('underline') && r[1].fill !== LEMON
  let r = await read(`${dayRoot('e')} .intimes`); let pic = await L.pic(p, 'caseA-edit-intimes', '[data-rw="ca"]', 16)
  check('case A Edit Schedule', ok(r), 'line 1 AL1\'s lemon, older, no line; line 2 AL2, newest, lined', r, pic)
  await p.evaluate(() => document.querySelector('[data-rw="ca"]').removeAttribute('data-rw'))
  await L.openBoard(p, MON)
  r = await read('#schedBoard .intimes'); pic = await L.pic(p, 'caseA-board-intimes', '[data-rw="ca"]', 16)
  check('case A the board', ok(r), 'the same on the board', r, pic)
  await b.close()
}

/* THE FIX READS' CASE B: a sim row with a typed crew name, its label typed out while the day is a draft, the day
   published, then only its red flag set — the blank label wears no emptied mark (board, View-only's working draft);
   another hinted label typed out beside it still does */
async function caseB() {
  const { b, p } = await fresh()
  await L.openBoard(p, MON)
  const key = await p.evaluate(() => ([...document.querySelectorAll('#schedBoard textarea[data-bfld$=".label"]')].find(e => /EXT SQN/.test(e.value)) || {}).dataset?.bfld)
  await typeOut(p, `#schedBoard [data-bfld="${key}"]`)
  await L.closeBoard(p)
  await L.publishDay(p, MON)
  await L.openBoard(p, MON)
  const addr = key.replace(/^sr:/, '').replace(/\.label$/, '')
  await p.locator(`#schedBoard button[data-srflag="${addr}"]`).first().click(); await L.wait(p, 500)
  const other = await p.evaluate(() => ([...document.querySelectorAll('#schedBoard textarea.ain[placeholder][data-bfld]')].find(e => e.value.trim()) || {}).dataset?.bfld)
  await typeOut(p, `#schedBoard [data-bfld="${other}"]`)
  const m = await p.evaluate(([k, o]) => { const e = document.querySelector(`#schedBoard [data-bfld="${k}"]`), f = document.querySelector(`#schedBoard [data-bfld="${o}"]`)
    if (!e || !f) return null; e.closest('.sb-row,.sbrow,div').setAttribute('data-rw', 'cb')
    return { aln: e.getAttribute('data-aln'), shown: e.matches(':placeholder-shown'), bg: getComputedStyle(e).backgroundImage.slice(0, 30), cls: e.className,
      line: getComputedStyle(e).textDecorationLine, otherLine: getComputedStyle(f).textDecorationLine,
      otherAln: f.getAttribute('data-aln'), otherBg: getComputedStyle(f).backgroundImage.slice(0, 30) } }, [key, other])
  let pic = await L.pic(p, 'caseB-board-blank-label-flagged', '[data-rw="cb"]', 30)
  /* the hint itself is never underlined, the blank label's or the emptied one's (the fix reads' Fable finding 3) */
  check('case B the board', m && m.aln && m.shown && m.bg === 'none' && m.otherAln && /repeating-linear/.test(m.otherBg) && m.line === 'none' && m.otherLine === 'none',
    'the blank label, only its flag changed: its hint, no emptied mark; the label typed out beside it: the dotted mark; neither hint underlined', m, pic)
  await L.closeBoard(p)
  /* Edit Schedule's week (a fresh Fable's read of case B): the blank label's grey dash is plain; the label typed out
     beside it keeps its dotted underlined dash, the emptied place's look on a page typed in */
  const wk = await p.evaluate(([r, k, o]) => { const e = document.querySelector(`${r} [data-txt="${k}"]`), f = document.querySelector(`${r} [data-txt="${o}"]`)
    if (!e || !f) return null; (e.closest('.pl-row') || e.parentElement).setAttribute('data-rw', 'cbw')
    return { aln: e.getAttribute('data-aln'), never: e.classList.contains('alnemp'), line: getComputedStyle(e).textDecorationLine,
      otherAln: f.getAttribute('data-aln'), otherNever: f.classList.contains('alnemp'), otherLine: getComputedStyle(f).textDecorationLine } }, [dayRoot('e'), key, other])
  pic = await L.pic(p, 'caseB-edit-week-blank-label', '[data-rw="cbw"]', 30)
  check('case B Edit Schedule', wk && wk.aln && wk.never && wk.line === 'none' && wk.otherAln && !wk.otherNever && wk.otherLine === 'underline',
    'the blank label on the typed week: its dash plain; the label typed out: its dash underlined', wk, pic)
  await viewWorking(p)
  const v = await p.evaluate(r => { const t = [...document.querySelectorAll(`${r} .itxt`)].find(e => /SQN/.test(e.textContent || '')); if (!t) return null
    const row = t.closest('.pl-row'); row.setAttribute('data-rw', 'cbv'); const n = row.querySelector('.nm .ntx')
    return { aln: n.getAttribute('data-aln'), cls: n.className, after: getComputedStyle(n, '::after').content } }, dayRoot('v'))
  pic = await L.pic(p, 'caseB-view-working-blank-label', '[data-rw="cbv"]', 30)
  check('case B View-only working', v && v.aln && /alnemp/.test(v.cls) && ['none', 'normal'].includes(v.after), 'the blank label on the working draft: no emptied mark', v, pic)
  await b.close()
}

const only = process.argv[3] || ''   // a scenario's name to run alone, e.g. "fault 1"
for (const [name, fn] of [['fault 1', fault1], ['fault 2', fault2], ['fault 3', fault3], ['fix 1', fix1], ['fix 3 and 6', fix3and6], ['case A', caseA], ['case B', caseB]]) {
  if (only && name !== only) continue
  try { await fn() } catch (e) { check(name, false, 'the scenario ran to its end', String(e && e.message || e).slice(0, 300)) }
}
L.saveResults(path.join(L.OUT, `${L.TAG}-results.json`))
for (const r of L.results) console.log(r.res, r.id, '—', r.what, r.pic || '')
