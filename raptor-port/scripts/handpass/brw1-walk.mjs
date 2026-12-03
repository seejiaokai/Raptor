/* [PLAN-BANNER-IN-USE] D3175 walk, walker W1 (4 Dec 26). SIZE=P402|P375|D1536|D<w>x<h>  ONLY=comma list of steps.
   Steps: s1 s5 s6 plain member s6b s9 s2 sweep s3 s4 s9b s7. Writes through the app's own controls; the Edit Schedule /
   board saved-plan banner only through the test bridge window.setDayPreview (said on every such line). */
const W = await import('./brw1-lib.mjs')
const { L, T, log } = W
console.log('brw1-walk v6', process.env.SIZE, process.env.ONLY || 'all')
const SZ = process.env.SIZE || 'D1536'
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null
const on = k => !ONLY || ONLY.has(k)
const size = SZ === 'P402' ? 'P' : SZ === 'P375' ? 'P375' : SZ === 'D1536' ? 'D' : (() => { const [w, h] = SZ.slice(1).split('x').map(Number); return { w, h } })()
const { b, ctx, p } = await W.world(size)
const phone = !!p.phone
const R = (id, v, what, seen, pics) => W.res(p, id, v, what, seen, pics)
const VIEW = 'View-only Sched'

const EXP_VIEW = (a, u) => `Viewing ${a} — read-only. ${u} is the working copy.`
const EXP_EDIT = (a, u) => `← Back to live copy Viewing ${a} — read-only. ${u} is your working copy. Switch to ${a} to make it your working copy. Switch to this plan`
const EXP_WORK = 'Viewing Working draft — not issued · the issued schedule is AL2'

/* the judge: what the brief's rules say, read off the measure */
function judge(m, exp) {
  const bad = []
  if (!m.shown) return ['no banner']
  if (exp && m.tc !== exp && m.text !== exp) bad.push('words: "' + m.tc + '"')
  if (exp && m.tc === exp && m.text !== exp) bad.push('(note) innerText (what a copy gives) differs from the words: "' + m.text + '"')
  const lineW = m.txt ? m.txt.w : 0
  for (const s of m.sents) if (s.rows.length > 1 && s.w < lineW - 2) bad.push('sentence split though it fits: "' + s.t + '" rows ' + s.rows.length)
  for (const s of m.sents) if (s.rows.length > 1 && s.w >= lineW - 2) bad.push('(note) sentence wraps inside itself — wider than the line: "' + s.t.slice(0, 30) + '"')
  if (m.rowStarts.some(w => /^(—|-|read-only\.?)$/.test(w))) bad.push('a row starts with the dash / read-only: ' + JSON.stringify(m.rowStarts))
  if (m.splitWords.length) bad.push('words broken across rows: ' + m.splitWords.join(','))
  if (m.eye) { if (m.eyeAlone) bad.push('eye alone on a row'); const off = m.eyeVsInk != null ? m.eyeVsInk : m.eyeVsFirst; if (Math.abs(off) > 2.5) bad.push('eye off the first line by ' + off + ' (ink) / ' + m.eyeVsFirst + ' (line)') }
  if (m.hscroll) bad.push('page scrolls sideways ' + m.hscroll)
  if (m.barPastDayRight) bad.push('bar past its day column')
  if (m.clipped) bad.push('words clipped')
  if (m.btns.some(x => x.overlapsText)) bad.push('a button over the words')
  if (m.maxGap > m.spaceW * 1.7 + 1) bad.push('wide gap ' + m.maxGap + ' at ' + m.gapAt + ' (space ' + m.spaceW + ')')
  return bad
}
const verdict = bad => bad.filter(x => !x.startsWith('(note)')).length ? 'FAIL' : 'PASS'
const brief = m => m.shown ? { text: m.text, txtLines: m.txtLines, sents: m.sents.map(s => s.rows.length + 'r@' + s.top + ' w' + s.w), rowStarts: m.rowStarts, eyeVsFirst: m.eyeVsFirst, eyeVsInk: m.eyeVsInk, eyeAlone: m.eyeAlone, btns: m.btns.map(x => x.t + '@' + x.y + '/' + x.x + (x.overlapsText ? ' OVER' : '')), order: m.order, bar: m.bar.w + 'x' + m.bar.h, day: m.day && m.day.w, maxGap: m.maxGap, space: m.spaceW, hscroll: m.hscroll, lineH: m.lineH, fs: m.fontSize, border: m.border, color: m.color } : { shown: false }

async function lookView(di, val) {
  await L.weekDay(p, di, 'viewsched')
  const dv = p.locator(`#vWeek select[data-dver="${di}"]`).first()
  const opts = await dv.evaluate(s => [...s.options].map(o => [o.value, o.textContent]))
  const o = val === 'live' ? opts.find(x => x[0] === 'live') : opts.find(x => x[0] === 'd:' + val)
  await dv.selectOption(o[0]); await L.wait(p, 700)
  return opts
}
async function viewTraffic(di, gi = 0) {
  const r = await T.openAir(p, `#vWeek section.day[data-day="${di}"] [data-air="${di}|${gi}"]`)
  await T.closeAir(p)
  return r.open ? r.lines : 'not open ' + JSON.stringify(r)
}
async function rename(id, name) {
  await L.weekDay(p, W.UNP, 'editsched')
  await T.planMenu(p, W.UNP)
  await p.locator(`.wavemenu [data-planedit="${id}"]`).filter({ visible: true }).first().click(); await L.wait(p, 600)
  const box = p.locator('#draftsModal .tpl-name').first()
  await box.click(); await p.keyboard.press('Control+A'); await p.keyboard.type(name, { delay: 5 }); await L.wait(p, 200)
  const typed = await box.inputValue()
  await p.locator('#draftsModal button').filter({ hasText: /^Done$/ }).first().click(); await L.wait(p, 600)
  if (await p.locator('#draftsModal').isVisible().catch(() => false)) { const t = await p.locator('#draftsModal').innerText(); await p.screenshot({ path: W.OUT + '/rename-stuck-' + p.size + '-' + name.replace(/[^a-z0-9]/gi, '') + '.png' }); log('RENAME WINDOW STILL OPEN after Done:', t.replace(/\s+/g, ' ')); await p.locator('#draftsClose').click().catch(() => {}); await L.wait(p, 500) }
  const pl = await W.drafts(p)
  log('rename', id, JSON.stringify(name), '-> box held', JSON.stringify(typed), 'plans', pl)
  return { typed, plans: pl }
}
async function bannerStep(id, sel, headSel, exp, what) {
  const pic = await W.shot(p, id, what, sel, headSel)
  const m = await W.measure(p, sel)
  const bad = judge(m, exp)
  R(id, verdict(bad), what, { ...brief(m), problems: bad }, pic)
  return { m, pic, bad }
}

await L.signIn(p, 'ad', 'a')
const { plans } = await W.makePlans(p)
const A = plans.find(x => !x.live).id, B = plans.find(x => x.live).id
const needPub = ['s5', 's6', 'plain', 'member', 's6b'].some(on)
if (needPub) log('fixture AL2 Monday', await T.fixtureAL2(p, W.PUB))

/* ---- S1 admin ---- */
if (on('s1')) {
  p._scen = 's1'
  const opts = await lookView(W.UNP, A); log('picker', opts)
  await bannerStep('s1-admin', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW('Plan A', 'Plan B'), 'admin-planA')
  const tr = await viewTraffic(W.UNP); R('s1-admin-traffic', tr && tr.includes && tr.includes('PLAN A ONE') ? 'PASS' : 'FAIL', 'the day shows Plan A traffic while looking', tr)
  await lookView(W.UNP, 'live')
  const m2 = await W.measure(p, W.vbar(6)); const pic2 = await W.shot(p, 's1', 'admin-planB-gone', W.vbar(6), W.vday(6) + ' .day-head')
  R('s1-admin-B', !m2.shown ? 'PASS' : 'FAIL', 'Plan B picked: banner gone', brief(m2), pic2)
  await lookView(W.UNP, A)
  const m3 = await W.measure(p, W.vbar(6)); const pic3 = await W.shot(p, 's1', 'admin-planA-again', W.vbar(6), W.vday(6) + ' .day-head')
  R('s1-admin-again', m3.shown && m3.text === EXP_VIEW('Plan A', 'Plan B') ? 'PASS' : 'FAIL', 'Plan A again: banner back', brief(m3), pic3)
  const wr = await W.drafts(p); R('s1-admin-nochange', wr.find(x => x.live).id === B ? 'PASS' : 'FAIL', 'look changed nothing: Plan B still live', wr)
  await lookView(W.UNP, 'live')
}
/* ---- S5 admin ---- */
async function s5(role) {
  p._scen = 's5'
  await L.weekDay(p, W.PUB, 'viewsched')
  const pv = p.locator(`#vWeek select[data-vwork="${W.PUB}"]`).first()
  const popts = await pv.evaluate(s => [...s.options].map(o => [o.value, o.textContent]))
  log('vwork', role, popts)
  const trIss = await viewTraffic(W.PUB)
  await pv.selectOption('working'); await L.wait(p, 700)
  const sel = W.vbar(0)
  const r = await bannerStep('s5-' + role, sel, W.vday(0) + ' .day-head', EXP_WORK, role + '-working')
  const m = r.m
  const amber = m.shown && /dashed/.test(m.border)
  R('s5-' + role + '-look', m.shown && !m.eye && m.btns.length === 0 && amber ? 'PASS' : 'FAIL', 'no eye, no button, dashed border; colour', { eye: m.eye, btns: m.btns.length, border: m.border, color: m.color, cls: m.cls }, r.pic)
  const trW = await viewTraffic(W.PUB)
  await pv.selectOption('issued'); await L.wait(p, 700)
  const m2 = await W.measure(p, sel); const pic2 = await W.shot(p, 's5', role + '-issued-back', sel, W.vday(0) + ' .day-head')
  const trI2 = await viewTraffic(W.PUB)
  R('s5-' + role + '-back', !m2.shown && JSON.stringify(trI2) === JSON.stringify(trIss) ? 'PASS' : 'FAIL', 'back to AL2 as issued: banner gone, issued traffic back', { shown: m2.shown, issued: trIss, working: trW, after: trI2 }, pic2)
}
if (on('s5')) await s5('admin')
/* ---- S6: the published day's version doors on View-only ---- */
async function s6(role) {
  p._scen = 's6'
  await L.weekDay(p, W.PUB, 'viewsched')
  const day = W.vday(0)
  const ctrls = await p.evaluate(sel => {
    const d = document.querySelector(sel)
    return [...d.querySelectorAll('.day-head *, .alkey *, [class*="sl"] *')].filter(e => /^(AL\d|Original|ORIG)/.test((e.textContent || '').trim()) && e.children.length === 0 && e.getBoundingClientRect().width > 0)
      .map(e => ({ tag: e.tagName, cls: e.className, txt: e.textContent.trim(), attrs: [...e.attributes].map(a => a.name).join(' ') }))
  }, day)
  log('s6 controls', role, ctrls)
  const sels = [`${day} .day-head .verchip`, `${day} .signedln .verchip`, `${day} .alkey .alk[data-alc="1"]`, `${day} .alkey .alk[data-alc="2"]`, `${day} .day-head .dinfobtn`]
  /* the Signed line's own AL tag */
  const sl = await p.evaluate(sel => { const d = document.querySelector(sel); const h = [...d.querySelectorAll('.sl-h')][0]; if (!h) return null; const row = h.parentElement; return row.outerHTML.slice(0, 600) }, day)
  log('signed row', sl)
  for (const s of sels) {
    const el = p.locator(s).filter({ visible: true }).first()
    if (!(await el.count())) { R('s6-' + role, 'RECORDED', 'no control ' + s, ''); continue }
    const before = await p.evaluate(() => document.querySelectorAll('.modal, [role=dialog]').length)
    await el.evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 300)
    const bb = await el.boundingBox()
    const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + e.className + ' "' + (e.textContent || '').trim().slice(0, 20) + '"' : null }, [bb.x + bb.width / 2, bb.y + bb.height / 2])
    log('s6 press', s, 'point lands on', hit)
    if (phone) await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
    await L.wait(p, 700)
    const after = await p.evaluate(() => ({ modals: [...document.querySelectorAll('.modal, [role=dialog], .wavemenu, .popover, .tip')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300)), bars: [...document.querySelectorAll('#vWeek .dprev-bar')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.innerText.replace(/\s+/g, ' ')), page: window.CURPAGE }))
    const pic = await W.shot(p, 's6', role + '-press-' + s.replace(/[^a-z0-9]+/gi, '_').slice(-30), after.bars.length ? W.vbar(0) : day, day + ' .day-head')
    const pic2 = after.modals.length ? (await p.screenshot({ path: `${W.OUT}/s6-${p.size}-${role}-${s.replace(/[^a-z0-9]+/gi, '_').slice(-20)}-full.png` }), `s6-${p.size}-${role}-${s.replace(/[^a-z0-9]+/gi, '_').slice(-20)}-full.png`) : null
    R('s6-' + role, 'RECORDED', 'pressed ' + s, after, [pic, pic2])
    if (after.bars.some(t => /Viewing the issued/.test(t))) { await bannerStep('s6-' + role + '-issuedlook', W.vbar(0), day + ' .day-head', null, role + '-issued-look') }
    await p.keyboard.press('Escape'); await L.wait(p, 300)
    const x = p.locator('.modal .x, .modal [aria-label=Close]').filter({ visible: true }).first(); if (await x.count()) { await x.click(); await L.wait(p, 300) }
  }
}
if (on('s6')) await s6('admin')
/* ---- plain-user round (View-only Sched): the day's drop-down by keyboard; the banner clear of the Signed / Changed in lines ---- */
async function plain(role) {
  p._scen = 'plain'
  await L.weekDay(p, W.UNP, 'viewsched')
  const dv = p.locator(`#vWeek select[data-dver="${W.UNP}"]`).first()
  const seq = []
  for (let i = 0; i < 3; i++) { await dv.click().catch(e => seq.push('click fail ' + e.message.slice(0, 60))); await L.wait(p, 300); await p.keyboard.press('Escape'); await L.wait(p, 250); seq.push(await dv.inputValue()) }
  await dv.focus(); await L.wait(p, 150)
  const f1 = await p.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-dver'))
  if (!phone) { await p.keyboard.press('ArrowUp'); await L.wait(p, 600); seq.push('after ArrowUp: ' + await dv.inputValue()) }
  const mA = await W.measure(p, W.vbar(6))
  if (!phone) { await p.keyboard.press('ArrowDown'); await L.wait(p, 600); seq.push('after ArrowDown: ' + await dv.inputValue()) }
  const mB = await W.measure(p, W.vbar(6))
  await p.keyboard.press('Escape'); await L.wait(p, 300)
  const pic = await W.shot(p, 'plain', role + '-dropdown-after', W.vday(6) + ' .day-head', null)
  R('plain-' + role + '-dropdown', 'RECORDED', 'drop-down opened/closed 3x, focus, arrows', { seq, focused: f1, bannerAfterUp: mA.shown && mA.text, bannerAfterDown: mB.shown }, pic)
  /* Signed / Changed in lines on the published day, with the Working draft banner showing */
  await L.weekDay(p, W.PUB, 'viewsched')
  const pv = p.locator(`#vWeek select[data-vwork="${W.PUB}"]`).first()
  const geo = async () => p.evaluate(sel => { const d = document.querySelector(sel); const g = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { y: Math.round(r.top), b: Math.round(r.bottom), x: Math.round(r.left), r: Math.round(r.right), t: e.innerText.replace(/\s+/g, ' ').slice(0, 120) } }; const sl = d.querySelector('.sl-h'); return { signed: g(sl && sl.closest('div')), key: g(d.querySelector('.alkey')), bar: g([...d.querySelectorAll('.dprev-bar')].find(e => e.getBoundingClientRect().width > 0)), head: g(d.querySelector('.day-head')) } }, W.vday(0))
  const g0 = await geo()
  await pv.selectOption('working'); await L.wait(p, 700)
  const g1 = await geo()
  const ov = (a, c) => a && c && !(a.b <= c.y || a.y >= c.b || a.r <= c.x || a.x >= c.r)
  const pic2 = await W.shot(p, 'plain', role + '-signed-key-with-banner', W.vday(0) + ' .alkey', W.vday(0) + ' .day-head')
  R('plain-' + role + '-lines', g1.bar && g1.signed && g1.key && !ov(g1.bar, g1.signed) && !ov(g1.bar, g1.key) ? 'PASS' : 'FAIL', 'banner clear of the Signed and Changed in lines (texts recorded before / with)', { before: g0, with: g1 }, pic2)
  await pv.selectOption('issued'); await L.wait(p, 500)
}
if (on('plain')) await plain('admin')

/* ---- member ---- */
if (on('member')) {
  log('member sign-in lands on', await W.signOutIn(p, 'us', 'us'))
  if (await p.evaluate(() => window.CURPAGE) !== 'viewsched') await L.go(p, 'viewsched')
  p._scen = 's1'
  await lookView(W.UNP, A)
  await bannerStep('s1-member', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW('Plan A', 'Plan B'), 'member-planA')
  const tr = await viewTraffic(W.UNP); R('s1-member-traffic', tr && tr.includes && tr.includes('PLAN A ONE') ? 'PASS' : 'FAIL', 'member: Plan A traffic while looking', tr)
  await lookView(W.UNP, 'live')
  const m2 = await W.measure(p, W.vbar(6)); const pic2 = await W.shot(p, 's1', 'member-planB-gone', W.vbar(6), W.vday(6) + ' .day-head')
  R('s1-member-B', !m2.shown ? 'PASS' : 'FAIL', 'member: Plan B picked, banner gone', brief(m2), pic2)
  await lookView(W.UNP, A)
  const m3 = await W.measure(p, W.vbar(6)); const pic3 = await W.shot(p, 's1', 'member-planA-again', W.vbar(6), W.vday(6) + ' .day-head')
  R('s1-member-again', m3.shown && m3.text === EXP_VIEW('Plan A', 'Plan B') ? 'PASS' : 'FAIL', 'member: Plan A again, banner back', brief(m3), pic3)
  await lookView(W.UNP, 'live')
  await s5('member')
  await s6('member')
  await plain('member')
  log('admin back', await W.signOutIn(p, 'ad', 'a'))
}
/* ---- S6b: Edit Schedule's look at AL1 does not follow to View-only ---- */
if (on('s6b')) {
  p._scen = 's6b'
  await L.weekDay(p, W.PUB, 'editsched')
  log('look AL1', await T.lookAt(p, W.PUB, 'AL1'))
  const me = await W.measure(p, W.ebar(0)); const pe = await W.shot(p, 's6b', 'edit-al1-look', W.ebar(0), W.eday(0) + ' .day-head')
  R('s6b-edit-look', me.shown ? 'RECORDED' : 'FAIL', 'Edit Schedule look at AL1 (issued look)', brief(me), pe)
  if (me.shown) { const bad = judge(me, null); R('s6b-edit-look-rules', verdict(bad), 'issued look banner held to the rules', bad, pe) }
  await L.go(p, 'viewsched'); await L.weekDay(p, W.PUB, 'viewsched')
  const mv = await W.measure(p, W.vbar(0)); const pv = await W.shot(p, 's6b', 'view-after-al1-look', W.vbar(0), W.vday(0) + ' .day-head')
  const load = await p.evaluate(() => [...document.querySelectorAll('#vWeek *')].some(e => e.children.length === 0 && /Load onto/.test(e.textContent) && e.getBoundingClientRect().width > 0))
  R('s6b-view', !mv.shown && !load ? 'PASS' : 'FAIL', 'the look does not follow to View-only (no banner, no Load onto)', { banner: mv.shown && mv.text, load }, pv)
  await L.go(p, 'editsched'); log('back live', await T.backLive(p, W.PUB))
}
/* ---- S9: Edit Schedule (bridge) ---- */
if (on('s9')) {
  p._scen = 's9'
  await L.weekDay(p, W.UNP, 'editsched')
  const items = await T.planMenu(p, W.UNP); log('menu', items)
  await p.locator(`.wavemenu [data-plansel="${A}"]`).filter({ visible: true }).first().click(); await L.wait(p, 800)
  const d1 = await W.drafts(p); const mb = await W.measure(p, W.ebar(6)); const p1 = await W.shot(p, 's9', 'menu-pick-A-switches', W.eday(6) + ' .day-head', null)
  R('s9-menu-switch', d1.find(x => x.live).id === A && !mb.shown ? 'PASS' : 'FAIL', 'plans menu Plan A switches at once, no look', { plans: d1, banner: mb.shown }, p1)
  await T.planMenu(p, W.UNP); await p.locator(`.wavemenu [data-plansel="${B}"]`).filter({ visible: true }).first().click(); await L.wait(p, 800)
  log('back to B', await W.drafts(p))
  /* the plans selector's own eye, before the look */
  const selEye = () => p.evaluate(() => { const b = document.querySelector('#eWeek section.day[data-day="6"] .planselbtn'); if (!b) return null; const e = b.querySelector('.pveye'), t = b.querySelector('.psl'); const g = x => x && x.getBoundingClientRect(); return { html: b.innerText, eye: e ? { w: g(e).width, h: g(e).height, mid: Math.round((g(e).top + g(e).bottom) / 2 * 10) / 10 } : null, txtMid: t ? Math.round((g(t).top + g(t).bottom) / 2 * 10) / 10 : null, btnH: Math.round(g(b).height * 10) / 10 } })
  log('selector before look', await selEye())
  await p.evaluate(id => window.setDayPreview(6, 'd:' + id), A); await L.wait(p, 700)
  const se = await selEye(); log('selector during look', se)
  const r = await bannerStep('s9-edit', W.ebar(6), W.eday(6) + ' .day-head', EXP_EDIT('Plan A', 'Plan B'), 'bridge-planA')
  const m = r.m
  const ordOK = m.order[0] === 'BTN:← Back to live copy' && m.order[1] === 'EYE' && m.order[m.order.length - 1] === 'BTN:Switch to this plan'
  const txtTop = m.txt ? m.txt.y : 0, txtBot = m.txt ? m.txt.b : 0
  const btnRows = m.btns.map(x => x.b <= txtTop + 1 ? 'above' : x.y >= txtBot - 1 ? 'below' : 'beside')
  R('s9-edit-layout', ordOK ? (phone && btnRows.includes('beside') ? 'FAIL' : 'PASS') : 'FAIL', '(bridge) order Back, eye, words, Switch; buttons on own rows on phones', { order: m.order, btnRows }, r.pic)
  R('plain-selector-eye', se && se.eye ? (Math.abs(se.eye.mid - se.txtMid) <= 2 ? 'PASS' : 'FAIL') : 'RECORDED', 'eye in the plans selector button: size and on the text line', se, await W.shot(p, 'plain', 'selector-eye', W.eday(6) + ' .planselbtn', null, 20))
  await p.locator(`${W.ebar(6)} [data-draftgo]`).filter({ visible: true }).first().click(); await L.wait(p, 900)
  const d2 = await W.drafts(p); const m2 = await W.measure(p, W.ebar(6)); const p2 = await W.shot(p, 's9', 'after-switch', W.eday(6) + ' .day-head', null)
  R('s9-switch', d2.find(x => x.live).id === A && !m2.shown ? 'PASS' : 'FAIL', '(bridge) Switch to this plan: Plan A live, banner gone', { plans: d2, banner: m2.shown, note: await L.note(p) }, p2)
  await T.planMenu(p, W.UNP); await p.locator(`.wavemenu [data-plansel="${B}"]`).filter({ visible: true }).first().click(); await L.wait(p, 800)
  await p.evaluate(id => window.setDayPreview(6, 'd:' + id), A); await L.wait(p, 700)
  const m3 = await W.measure(p, W.ebar(6))
  await p.locator(`${W.ebar(6)} [data-golive]`).filter({ visible: true }).first().click(); await L.wait(p, 700)
  const d3 = await W.drafts(p); const m4 = await W.measure(p, W.ebar(6)); const p4 = await W.shot(p, 's9', 'after-back', W.eday(6) + ' .day-head', null)
  R('s9-back', m3.shown && !m4.shown && d3.find(x => x.live).id === B ? 'PASS' : 'FAIL', '(bridge) Back to live copy: banner gone, Plan B still live', { before: m3.shown, after: m4.shown, plans: d3 }, p4)
}
/* ---- S2: long name on the plan looked at ---- */
if (on('s2') || on('sweep')) {
  p._scen = 's2'
  const rn = await rename(A, 'Wet weather backup')
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  await bannerStep('s2', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW('Wet weather backup', 'Plan B'), 'wet-weather-backup')
  if (on('sweep') && !phone) {
    const rows = []
    for (let w = 1536; w >= 700; w -= 60) {
      await p.setViewportSize({ width: w, height: 864 }); await L.wait(p, 350)
      await p.locator(W.vbar(6)).first().scrollIntoViewIfNeeded().catch(() => {})
      const m = await W.measure(p, W.vbar(6)); const bad = judge(m, EXP_VIEW('Wet weather backup', 'Plan B'))
      const pic = await W.shot(p, 'sweep', 'w' + w, W.vbar(6), W.vday(6) + ' .day-head')
      rows.push({ w, bar: m.bar && m.bar.w, txtLines: m.txtLines, sents: m.sents && m.sents.map(s => s.rows.length), starts: m.rowStarts, bad, pic })
      log('sweep', w, JSON.stringify(rows[rows.length - 1]))
    }
    const anyBad = rows.filter(r => verdict(r.bad) === 'FAIL')
    R('s2-sweep', anyBad.length ? 'FAIL' : 'PASS', 'desktop 1536 -> 700 in steps of 60', rows.map(r => r.w + ':' + r.txtLines + 'L ' + JSON.stringify(r.sents) + (r.bad.length ? ' ' + r.bad.join(';') : '')), rows.map(r => r.pic))
    await p.setViewportSize({ width: 1536, height: 864 }); await L.wait(p, 400)
  }
}
/* ---- S3: long name on the working plan ---- */
if (on('s3')) {
  p._scen = 's3'
  const aName = (await W.drafts(p)).find(x => x.id === A).name
  const r1 = await rename(B, 'Afternoon recovery plan')
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  await bannerStep('s3', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW(aName, 'Afternoon recovery plan'), 'afternoon-recovery')
  const r2 = await rename(B, 'Wet weather backup with tanker')
  const bName = r2.plans.find(x => x.id === B).name
  R('s3-namebox', 'RECORDED', 'name box took', { typed: r2.typed, saved: bName })
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  await bannerStep('s3', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW(aName, bName), 'wet-tanker')
}
/* ---- S4: longest accepted / unbreakable / punctuation ---- */
if (on('s4')) {
  p._scen = 's4'
  const bName = (await W.drafts(p)).find(x => x.id === B).name
  const r1 = await rename(A, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  const aName = r1.plans.find(x => x.id === A).name
  R('s4-namebox', 'RECORDED', 'longest the name box accepts (typed 26 letters)', { typed: r1.typed, saved: aName, len: aName.length })
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  await bannerStep('s4', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW(aName, bName), 'unbreakable')
  const r2 = await rename(A, 'Wet & windy <backup>')
  const aName2 = r2.plans.find(x => x.id === A).name
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  await bannerStep('s4', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW(aName2, bName), 'punctuation')
  /* both unbreakable: the working plan too */
  const r3 = await rename(B, 'ZYXWVUTSRQPONMLKJIHGFEDCBA')
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  await bannerStep('s4', W.vbar(6), W.vday(6) + ' .day-head', EXP_VIEW(aName2, r3.plans.find(x => x.id === B).name), 'punct-plus-unbreakable-working')
  await rename(A, 'Plan A'); await rename(B, 'Plan B')
}
/* ---- S9b: the board, long names (bridge) ---- */
if (on('s9b')) {
  p._scen = 's9b'
  await rename(A, 'Wet weather backup'); await rename(B, 'Night surge alternate')
  await L.weekDay(p, W.UNP, 'editsched')
  await p.evaluate(id => window.setDayPreview(6, 'd:' + id), A); await L.wait(p, 700)
  await bannerStep('s9b-edit', W.ebar(6), W.eday(6) + ' .day-head', EXP_EDIT('Wet weather backup', 'Night surge alternate'), 'edit-longnames')
  await T.backLive(p, W.UNP)
  await L.openBoard(p, W.UNP)
  await p.evaluate(id => window.setDayPreview(6, 'd:' + id), A); await L.wait(p, 800)
  const r = await bannerStep('s9b-board', W.sbar, '#schedBoard .sb-head, #schedBoard header', EXP_EDIT('Wet weather backup', 'Night surge alternate'), 'board-longnames')
  const m = r.m
  const clip = m.btns.map(x => ({ t: x.t, inside: x.x >= m.bar.x - 0.5 && x.r <= m.bar.r + 0.5 }))
  const under = await p.evaluate(sel => { const bar = document.querySelector(sel); const bs = [...bar.querySelectorAll('button')]; const s = [...bar.querySelectorAll('.dprev-s')]; let hit = []; for (const b of bs) { const br = b.getBoundingClientRect(); for (const x of s) for (const r of x.getClientRects()) if (!(r.right <= br.left || r.left >= br.right || r.bottom <= br.top || r.top >= br.bottom)) hit.push(b.textContent.trim() + ' x ' + x.textContent.slice(0, 20)) } return hit }, W.sbar)
  R('s9b-board-btns', clip.every(c => c.inside) && !under.length ? 'PASS' : 'FAIL', '(bridge) no word under a button, no clipped button', { clip, under }, r.pic)
  await T.backLive(p, W.UNP)
  const mg = await W.measure(p, W.sbar); R('s9b-board-back', !mg.shown ? 'PASS' : 'FAIL', 'board Back: banner gone', brief(mg), await W.shot(p, 's9b', 'board-after-back', '#schedBoard .sb-head, #schedBoard header', null))
  await L.closeBoard(p)
}
/* ---- S7: banner with nothing to name ---- */
if (on('s7')) {
  p._scen = 's7'
  const pl = await W.drafts(p); const nA = pl.find(x => x.id === A).name
  /* (a) one tab: look at A on View-only, switch the working copy to A on Edit Schedule, come back */
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  await L.weekDay(p, W.UNP, 'editsched'); await T.planMenu(p, W.UNP); await p.locator(`.wavemenu [data-plansel="${A}"]`).filter({ visible: true }).first().click(); await L.wait(p, 800)
  await L.go(p, 'viewsched'); await L.weekDay(p, W.UNP, 'viewsched')
  const ma = await W.measure(p, W.vbar(6)); const pa = await W.shot(p, 's7', 'one-tab-after-switch', W.vbar(6), W.vday(6) + ' .day-head')
  const opts = await p.locator(`#vWeek select[data-dver="6"]`).first().evaluate(s => [...s.options].map(o => o.textContent + (o.selected ? '*' : '')))
  R('s7-onetab', 'RECORDED', 'View-only look at A, then A made working on Edit Schedule, back to View-only', { banner: brief(ma), picker: opts }, pa)
  /* restore B live */
  await L.weekDay(p, W.UNP, 'editsched'); await T.planMenu(p, W.UNP); await p.locator(`.wavemenu [data-plansel="${B}"]`).filter({ visible: true }).first().click(); await L.wait(p, 800)
  /* (b) two tabs of one browser: tab 1 looks at A; tab 2 switches A live; tab 1 reloaded */
  await L.go(p, 'viewsched'); await lookView(W.UNP, A)
  const p2 = await ctx.newPage(); await p2.goto(process.env.ALW_URL); await p2.waitForSelector('#vWeek .day, #eWeek .day, #luser', { state: 'attached', timeout: 30000 })
  if (await p2.locator('#luser').isVisible().catch(() => false)) { await p2.fill('#luser', 'ad'); await p2.fill('#lpass', 'a'); await p2.click('#loginForm button[type=submit]'); await p2.waitForSelector('#eWeek .day', { state: 'attached' }) }
  await p2.waitForTimeout(800); p2.size = p.size
  await p2.evaluate(() => window.go('editsched')); await p2.waitForTimeout(800)
  await p2.evaluate(() => { const d = document.querySelector('#eWeek .day[data-day="6"]'); d && d.scrollIntoView({ block: 'start' }) }); await p2.waitForTimeout(400)
  await p2.locator('#eWeek [data-planmenu="6"]').filter({ visible: true }).first().click(); await p2.waitForTimeout(500)
  await p2.locator(`.wavemenu [data-plansel="${A}"]`).filter({ visible: true }).first().click(); await p2.waitForTimeout(900)
  log('tab2 plans', await p2.evaluate(() => window.dayDrafts(6).map(t => t.name + (t.id === window.curDraftId(6) ? '*' : ''))))
  await p2.close()
  const mb0 = await W.measure(p, W.vbar(6)); const pb0 = await W.shot(p, 's7', 'two-tab-before-reload', W.vbar(6), W.vday(6) + ' .day-head')
  R('s7-twotab-noreload', 'RECORDED', 'tab 1 before reload', brief(mb0), pb0)
  await p.reload(); await p.waitForSelector('#vWeek .day, #eWeek .day, #luser', { state: 'attached', timeout: 30000 }); await L.wait(p, 900)
  if (await p.locator('#luser').isVisible().catch(() => false)) { log('s7: reload asked for sign-in again'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 }); await L.wait(p, 900) }
  if (await p.evaluate(() => window.CURPAGE) !== 'viewsched') await L.go(p, 'viewsched')
  await L.weekDay(p, W.UNP, 'viewsched')
  const mb = await W.measure(p, W.vbar(6)); const pb = await W.shot(p, 's7', 'two-tab-after-reload', W.vbar(6), W.vday(6) + ' .day-head')
  R('s7-twotab', 'RECORDED', 'tab 1 reloaded after tab 2 switched A live', { banner: brief(mb), live: await W.drafts(p) }, pb)
  /* (c) bridge: a look at the plan that IS the working copy */
  await L.weekDay(p, W.UNP, 'editsched')
  const live = (await W.drafts(p)).find(x => x.live)
  await p.evaluate(id => window.setDayPreview(6, 'd:' + id), live.id); await L.wait(p, 700)
  const mc = await W.measure(p, W.ebar(6)); const pc = await W.shot(p, 's7', 'bridge-look-at-live', W.ebar(6), W.eday(6) + ' .day-head')
  const gap = mc.shown ? judge(mc, null) : []
  R('s7-bridge', mc.shown ? verdict(gap) : 'RECORDED', '(bridge) setDayPreview on the live plan itself', { banner: brief(mc), problems: gap }, pc)
  if (mc.shown) await T.backLive(p, W.UNP)
}
log('ERRORS', p.errs)
await b.close()
