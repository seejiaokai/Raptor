// p-c - walker P (chat 232, U5): sections C-E on the phone - U12, U13, U14, U15, U18, U19. ONLY=U12 runs a part.
// node scripts/handpass/n232/p/p-c.mjs (from raptor-port/)
import { fresh, as, H, rowIn, sqFold, rowInFold, tp, L, RI, cshot, typeIn, clearFind, groups, shot, tap, sleep, say, FACT, noteNow, lineBtn, close, peopleCount, foldsState, filterOpen, filterClose, showing, ticks, clearAll } from './p-walk.mjs'
import { closeAll, dump, loc } from './p-lib.mjs'
say('p-c v1')
const ONLY = (process.env.ONLY || 'U12,U13,U14,U15,U18,U19').split(',')
const on = id => ONLY.includes(id)
const OPEN = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) !== 'true') await tap(w, sel, 600) }
const SHUT = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) === 'true') await tap(w, sel, 600) }
/* the first drawn line under the top row, and its gap from the top row's foot (CSS px) */
const first = w => w.page.evaluate(() => {
  const top = document.querySelector('#accTop').getBoundingClientRect()
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  const c = [...document.querySelectorAll('#admUsers > *')].filter(e => e.id !== 'accTop' && shown(e) && e.getBoundingClientRect().top >= top.bottom - 1)
  c.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
  const e = c[0]; if (!e) return null
  const r = e.getBoundingClientRect()
  return { el: (e.id || e.tagName + '.' + e.className).slice(0, 40), words: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), gap: Math.round((r.top - top.bottom) * 10) / 10 }
})
/* typing as a finger does: tap the box, then letter by letter; clearing by deleting */
async function typ(w, s) { await typeIn(w, s) }
const S = async (w, tag) => { const r = { find: await w.page.inputValue('#accFind'), first: await first(w), people: await peopleCount(w), folds: await foldsState(w), g: await groups(w), open: (await RI(w, 'x'))?.pid ?? null, note: await noteNow(w) }; const l = await L(w, tag + '.L'); FACT(tag, r); return { ...r, L: l.b } }
const top0 = async w => { await w.page.evaluate(() => scrollTo(0, 0)); await sleep(250) }
async function tickBy(w, re) { await filterOpen(w); const b = w.page.locator('[data-ftick]').filter({ visible: true }).filter({ hasText: re }).first(); if (!(await b.count())) { say('  no tick', String(re)); return false } await tap(w, b, 500); return true }

if (on('U12')) {
  const w = await fresh('world', 'ad9')
  try {
    await S(w, 'U12.0')
    await typ(w, 'rang'); await top0(w); await S(w, 'U12.1'); await shot(w, 'U12-1-rang')
    await tp(w, H.vo, 'U12-2-fold-vo', 700); await S(w, 'U12.2.folded')
    await tp(w, H.vo, 'U12-2-open-vo', 700); await S(w, 'U12.2.opened')
    await clearFind(w); await S(w, 'U12.2.cleared'); await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U12-2-cleared')
    await OPEN(w, H.vo)
    await typ(w, 'hun'); await top0(w); await S(w, 'U12.3.hun'); await shot(w, 'U12-3-hun')
    await clearFind(w); await S(w, 'U12.3.cleared')
    await SHUT(w, H.oth)
    await typ(w, 'rang'); await top0(w); await S(w, 'U12.4.rang'); await shot(w, 'U12-4-rang')
    await clearFind(w); await S(w, 'U12.4.cleared')
    await OPEN(w, H.oth); await SHUT(w, H.vo)
    await typ(w, 'ger'); await top0(w); await S(w, 'U12.5.ger'); await shot(w, 'U12-5-ger')
    await clearFind(w)
    await typ(w, 'rang'); await tap(w, H.vo, 600); await S(w, 'U12.6.rang-folded')
    await w.page.locator('#accFind').tap(); await w.page.keyboard.press('End'); await w.page.keyboard.type('e', { delay: 30 }); await sleep(600)
    await top0(w); await S(w, 'U12.6.range'); await shot(w, 'U12-6-range')
    await clearFind(w)
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U13')) {
  const w = await fresh('world', 'ad9')
  try {
    for (const [k, s] of [['1', 'hun'], ['2', 'sab'], ['3', 'nt'], ['4', 'er'], ['5a', 'HUN'], ['5b', ' hun ']]) {
      await typ(w, s); await top0(w); await S(w, `U13.${k}`); await shot(w, `U13-${k}-${s.trim()}`)
      if (k === '4' || k === '3') { await w.page.locator('[data-testid="acc-folds"]').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, `U13-${k}-${s.trim()}-142`) }
      await clearFind(w)
    }
    const f142 = await sqFold(w, 142); await OPEN(w, f142)
    FACT('U13.5.142-has', await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.textContent.trim()).filter(n => /^(Hunter|Saber|Ranger)/.test(n))))
    await SHUT(w, f142)
    /* 7: Kestrel gives Mako Plan of 149 */
    const f150 = await sqFold(w, 150); await OPEN(w, f150)
    const mk = await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].find(r => /^Mako/.test(r.textContent.trim()))?.dataset.person)
    await tap(w, await rowInFold(w, mk, 150), 700); await tap(w, lineBtn(149, 'plan'), 400); await tap(w, '#accEdSave', 1000)
    await typ(w, 'mako'); await top0(w); await S(w, 'U13.7.mako'); await shot(w, 'U13-7-mako')
    await clearFind(w)
    await tap(w, rowIn(mk, 'oth'), 700); await tap(w, lineBtn(149, 'none'), 400); await tap(w, '#accEdSave', 1000)
    FACT('U13.7.back', await groups(w))
    await as(w, 'mako')
    await typ(w, 'hun'); await top0(w); await S(w, 'U13.6.mako-hun'); await shot(w, 'U13-6-150-hun')
    await clearFind(w)
    await as(w, 'ad', 142)
    await typ(w, 'hun'); await top0(w); await S(w, 'U13.7.142-hun'); await shot(w, 'U13-7-142-hun')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

/* U14: the start - the block folded by hand, "▸ 142" open, Hunter's row there, View picked, not saved */
async function start14(w) {
  if (await w.page.inputValue('#accFind')) await clearFind(w)
  if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
  await SHUT(w, H.oth)
  const f142 = await sqFold(w, 142); await OPEN(w, f142)
  await tap(w, await rowInFold(w, 'prowler', 142), 700); await tap(w, lineBtn(149, 'view'), 400)
  const r = await RI(w, 'start')
  return r?.pid === 'prowler' && r.in !== 'accOtherList'
}
if (on('U14')) {
  const w = await fresh('world', 'ad9')
  try {
    FACT('U14.start1', await start14(w))
    await typ(w, 'hun'); await top0(w); await S(w, 'U14.1'); await RI(w, 'U14.1.row'); await shot(w, 'U14-1-hun')
    /* 2: clear - picture as it lands, before any scroll */
    const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.press('Control+A').catch(() => {}); await w.page.keyboard.press('Backspace'); await sleep(60)
    await shot(w, 'U14-2-cleared-as-lands'); await sleep(600)
    FACT('U14.2.scroll', await w.page.evaluate(() => scrollY))
    await shot(w, 'U14-2-cleared-settled')
    await S(w, 'U14.2'); await RI(w, 'U14.2.row')
    const sight = await w.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!e) return null; const r = e.closest('.acc-row').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight } })
    FACT('U14.2.sight', sight)
    /* 3 */
    FACT('U14.start3', await start14(w)); await typ(w, 'nt'); await top0(w); await S(w, 'U14.3'); await shot(w, 'U14-3-nt')
    /* 4: Save in the block */
    FACT('U14.start4', await start14(w)); await typ(w, 'hun')
    await tp(w, '#accEdSave', 'U14-4-save', 1000); await S(w, 'U14.4.saved')
    await clearFind(w); await S(w, 'U14.4.cleared')
    await OPEN(w, H.oth); await OPEN(w, H.vo); await tap(w, rowIn('prowler', 'vo'), 700); await tap(w, lineBtn(149, 'plan'), 400); await tap(w, '#accEdSave', 1000)
    FACT('U14.4.putback', await groups(w))
    /* 5: Cancel */
    FACT('U14.start5', await start14(w)); await typ(w, 'hun'); await tp(w, '#accEdCancel', 'U14-5-cancel', 700); await S(w, 'U14.5')
    await clearFind(w); await S(w, 'U14.5.cleared')
    /* 6: his row's own top line */
    FACT('U14.start6', await start14(w)); await typ(w, 'hun'); await tp(w, rowIn('prowler', 'oth'), 'U14-6-own-line', 700); await S(w, 'U14.6')
    await clearFind(w); await S(w, 'U14.6.cleared')
    /* 7: fold the block */
    FACT('U14.start7', await start14(w)); await typ(w, 'hun'); await tp(w, H.oth, 'U14-7-fold-block', 700); await S(w, 'U14.7')
    await clearFind(w); await S(w, 'U14.7.cleared')
    /* 8: hunz, then delete the z */
    FACT('U14.start8', await start14(w)); await typ(w, 'hunz'); await top0(w); await S(w, 'U14.8.hunz'); await shot(w, 'U14-8-hunz')
    await w.page.keyboard.press('Backspace'); await sleep(600); await top0(w); await S(w, 'U14.8.hun'); await RI(w, 'U14.8.row'); await shot(w, 'U14-8-hun-again')
    await clearFind(w); await S(w, 'U14.8.cleared'); await RI(w, 'U14.8.cleared.row')
    /* 9: open Hunter in the block itself */
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
    await OPEN(w, H.oth); await tap(w, rowIn('prowler', 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await typ(w, 'hun'); await S(w, 'U14.9.hun'); await RI(w, 'U14.9.row')
    await clearFind(w); await S(w, 'U14.9.cleared'); await RI(w, 'U14.9.cleared.row')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U14-9-cleared')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U15')) {
  const w = await fresh('world', 'ad9')
  try {
    const st = async () => { if (await w.page.inputValue('#accFind')) await clearFind(w); if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500); await SHUT(w, H.vo); const f = await sqFold(w, 142); await OPEN(w, f); await tap(w, await rowInFold(w, 'bane', 142), 700); await tap(w, lineBtn(149, 'none'), 400); return (await RI(w, 'x'))?.lines }
    FACT('U15.start1', await st())
    await typ(w, 'rang'); await top0(w); await S(w, 'U15.1'); await RI(w, 'U15.1.row'); await shot(w, 'U15-1-rang')
    await clearFind(w); await S(w, 'U15.1.cleared'); await RI(w, 'U15.1.cleared.row')
    await typ(w, 'ger'); await top0(w); await S(w, 'U15.2'); await RI(w, 'U15.2.row'); await shot(w, 'U15-2-ger')
    await w.page.locator('[data-testid="acc-folds"]').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U15-2-ger-142')
    await clearFind(w); await tap(w, '#accEdCancel', 500)
    FACT('U15.3.start', await start14(w)); await typ(w, 'nt'); await top0(w); await S(w, 'U15.3'); await shot(w, 'U15-3-nt')
    await clearFind(w); await tap(w, '#accEdCancel', 500)
    await S(w, 'U15.4.end')
    await as(w, 'ad9')
    await OPEN(w, H.vo); FACT('U15.4.rights', await groups(w))
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U18')) {
  const w = await fresh('world', 'ad9')
  try {
    await filterOpen(w); FACT('U18.ticks', await ticks(w)); await shot(w, 'U18-0-filter-panel')
    await tickBy(w, /WSO/); await filterClose(w)
    await top0(w)
    FACT('U18.1', { showing: await showing(w), filter: await w.page.locator('#accFilter').innerText(), people: await peopleCount(w), g: await groups(w) })
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U18-1-block', ['#accOthers'])
    await OPEN(w, H.vo); await L(w, 'U18.1.vo-open'); await cshot(w, 'U18-1-block-vo-open', ['#accOthers'])
    const nm = async tag => FACT(tag, await w.page.evaluate(() => [...document.querySelectorAll('#admUsers .od-gnomatch, #admUsers #accNoMatch, #admUsers .acc-empty, #admUsers p')].filter(e => e.getBoundingClientRect().height > 1 && /Nobody matches/.test(e.textContent)).map(e => { const r = e.getBoundingClientRect(); const h = e.parentElement.querySelector('h4, .od-head') ; const hr = (e.closest('.od-grp, #accList, .acc-list')?.querySelector('h4') || e.previousElementSibling)?.getBoundingClientRect(); const c = getComputedStyle(e); return { cls: e.className || e.id, top: Math.round(r.top + scrollY), gapAbove: hr ? Math.round(r.top - hr.bottom) : null, color: c.color, size: c.fontSize, x: Math.round(r.left) } })))
    await nm('U18.4.149')
    await as(w, 'mako')
    await tickBy(w, /WSO/); await filterClose(w); await top0(w)
    FACT('U18.2', { showing: await showing(w), filter: await w.page.locator('#accFilter').innerText(), people: await peopleCount(w), g: await groups(w) })
    await L(w, 'U18.2.L'); await shot(w, 'U18-2-150-wsos')
    await nm('U18.4.150')
    await as(w, 'ad', 142)
    for (const re of [/WSO/, /Personnel/]) { await tickBy(w, re); await filterClose(w); FACT('U18.3.' + re.source, { g: await groups(w), filter: await w.page.locator('#accFilter').innerText() }); await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U18-3-142-' + re.source, ['#accOthers']); await clearAll(w) }
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U19')) {
  const w = await fresh('world', 'ad9')
  try {
    const R = async tag => FACT(tag, { showing: await showing(w), filter: await w.page.locator('#accFilter').innerText(), people: await w.page.evaluate(() => [...document.querySelectorAll('#accList .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.textContent.trim())), g: await groups(w), ticks: (await ticks(w)).filter(t => t.endsWith('*')) })
    await tickBy(w, /Pilot/); await filterClose(w); await R('U19.1.pilots'); await top0(w); await shot(w, 'U19-1-pilots')
    await tickBy(w, /WSO/); await filterClose(w); await R('U19.1.pilots+wsos')
    await tickBy(w, /^\s*Admin\s*$/); await filterClose(w); await R('U19.2.+admin'); await top0(w); await shot(w, 'U19-2-admin')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U19-2-admin-block', ['#accOthers'])
    await clearAll(w)
    await tickBy(w, /Plans 149/); await filterClose(w); await R('U19.3.plans149'); await top0(w); await shot(w, 'U19-3-plans149')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U19-3-plans149-block', ['#accOthers'])
    await clearAll(w)
    await tickBy(w, /Pilot/); await filterClose(w); await typ(w, 'osprey'); await R('U19.4.pilots+osprey'); await top0(w); await shot(w, 'U19-4-pilots-osprey')
    await clearFind(w); await clearAll(w)
    /* 5: every choice offered */
    await filterOpen(w)
    FACT('U19.5.choices', await w.page.evaluate(() => [...document.querySelectorAll('#accFilterPanel [data-ftick]')].map(b => b.dataset.ftick + '=' + b.textContent.replace(/\s+/g, ' ').trim())))
    await shot(w, 'U19-5-panel')
    await w.page.evaluate(() => { const p = document.querySelector('#accFilterPanel'); if (p) p.scrollTop = p.scrollHeight }); await sleep(300); await shot(w, 'U19-5-panel-foot')
    await filterClose(w)
    /* 6: Clear on the Showing line, and Clear all, each alone */
    await tickBy(w, /Pilot/); await filterClose(w); await R('U19.6.ticked')
    const cl = w.page.locator('#accShowing button, #accShowing a').filter({ visible: true }).first()
    if (await cl.count()) { await tp(w, cl, 'U19-6-showing-clear', 700); await R('U19.6.after-showing-clear') } else FACT('U19.6', 'no Clear on the Showing line')
    await tickBy(w, /Pilot/); await tickBy(w, /WSO/)
    const ca = w.page.locator('#accFilterPanel button').filter({ visible: true }).filter({ hasText: /Clear all/ }).first()
    await tp(w, ca, 'U19-6-clear-all', 700); await filterClose(w); await R('U19.6.after-clear-all')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}
await closeAll()
dump('p-c.json')
