// The five messages of 26 Dec, drawn on the running app (chat 599). Each screen is reached by real presses; only the words
// (and the "deleted" tag) are laid in. ONLY=undo,bell,two,imp,del runs some.
import { mk, signIn, go, pickSqn, hit, vis, sleep, log, done, shot, world, box } from './lib.mjs'
import { readFileSync } from 'node:fs'
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const arrows = s => s.page.evaluate(() => ['undoBtn', 'redoBtn'].map(i => { const b = document.getElementById(i); return i + (b.getAttribute('aria-disabled') === 'true' || b.disabled ? ' GREY ' : ' lit ') + b.title }).join(' || '))
const toast = s => s.page.evaluate(() => document.getElementById('toastEl')?.innerText.trim() || '')
/* a dashed purple ring round what is new, on a still screen, just before the picture */
const ring = (s, sels, pad = 4) => s.page.evaluate(([sels, pad]) => {
  document.querySelectorAll('.mk-ring').forEach(x => x.remove())
  for (const q of sels) for (const e of document.querySelectorAll(q)) {
    const r = e.getBoundingClientRect(); if (!r.width) continue
    const d = document.createElement('div'); d.className = 'mk-ring'
    d.style.cssText = `position:fixed;z-index:2147483000;pointer-events:none;box-sizing:border-box;border:2px dashed #b98cff;border-radius:8px;left:${Math.max(1, r.left - pad)}px;top:${r.top - pad}px;width:${Math.min(innerWidth - 2, r.right + pad) - Math.max(1, r.left - pad)}px;height:${r.height + 2 * pad}px`
    document.body.appendChild(d)
  }
}, [sels, pad])
const over = s => s.page.evaluate(() => document.documentElement.scrollWidth > innerWidth ? 'SIDEWAYS' : 'fits')
async function scene(k, size, st, when, fn) {
  if (ONLY.length && !ONLY.includes(k)) return
  const s = await mk(size, st && world(st), when)
  try { log('==', k, size); await fn(s) } catch (e) { log('ERR', k, String(e).slice(0, 600)); await shot(s, 'err-' + k).catch(() => {}) }
  await s.ctx.close()
}

/* ---------- 1. Undo ---------- */
const users = async s => { await go(s, 'admin'); const u = s.page.locator('#page-admin').getByText('Users', { exact: true }).filter({ visible: true }).first(); if (await u.count()) await hit(s, u, 700) }
const find = async (s, t) => { await vis(s, 'input[placeholder="Find a callsign or sign-in"]').fill(t); await s.page.evaluate(() => document.activeElement?.blur()); await sleep(500) }
const openRow = async (s, n) => { await find(s, n); await hit(s, s.page.locator('.acc-row').filter({ has: s.page.locator('.acc-tap', { hasText: n }) }).filter({ visible: true }).first().locator('.acc-tap'), 500) }
const line = async (s, n, l) => { await openRow(s, n); await hit(s, `.acc-edit [data-line="${l}"]`, 300); await hit(s, '#accEdSave', 600); log(' ', n, l, '->', await toast(s), '|', await arrows(s)) }
const dayNote = async s => { await go(s, 'editsched'); await hit(s, '#eWeek [data-sbday="0"]', 900); const f = vis(s, '#schedBoard [data-bfld="dn:0.0"]'); await f.fill('EP: HYDRAULIC FAILURE'); await s.page.evaluate(() => document.activeElement?.blur()); await sleep(700); log('  note typed |', await arrows(s)); await hit(s, '#sbDone', 700) }
let amber = null   // the app's own amber note, as a grey Undo raises it
const say = (s, words) => s.page.evaluate(([css, w]) => { const t = document.getElementById('toastEl'); t.style.cssText = css.css; t.className = css.cls; t.removeAttribute('data-face'); t.textContent = w; t.style.border = '1px solid var(--adv)'; t.style.opacity = '1' }, [amber, words])
/* the screen made shorter so that the row and the note stand together, as in the pages he has seen */
async function short(s, name, H, words, sels) {
  await s.page.setViewportSize({ width: 402, height: H }); await sleep(300)
  if (words) await say(s, words)
  await sleep(150)
  await s.page.evaluate(() => { const e = [...document.querySelectorAll('.acc-edit [data-line]')].filter(x => x.getBoundingClientRect().height).pop(), t = document.getElementById('toastEl').getBoundingClientRect(); if (e) document.scrollingElement.scrollTop += e.getBoundingClientRect().bottom + 12 - t.top }); await sleep(250)
  await ring(s, sels); log('  ', name, JSON.stringify(await toast(s)), '|', await arrows(s), '|', await over(s)); await shot(s, name)
}
const L = { a: 'Can’t undo that, because you’ve changed access on 149 since. Ranger still has View of 149. Change it back on Admin → Users. Press Undo again for your older change: a day note.',
  b: 'Already undone. Hunter no longer has Plan of 149. Press Undo again for your older change: a day note.',
  c: 'Already undone. Hunter no longer has Plan of 149.' }
await scene('undo', 'p', null, undefined, async s => {   // the app's own amber note
  await signIn(s, 'ad', 'a'); await users(s); await vis(s, '#undoBtn').tap({ force: true }); await sleep(400)
  amber = await s.page.evaluate(() => { const t = document.getElementById('toastEl'); return { css: t.style.cssText, cls: t.className } }); log('amber', await toast(s), JSON.stringify(amber))
})
await scene('undo', 'p', null, undefined, async s => {   // (a), its first press
  await signIn(s, 'ad', 'a'); await dayNote(s); await users(s); await line(s, 'Ranger', 'view')
  await pickSqn(s, 149); await users(s); await line(s, 'Osprey', 'view')
  await pickSqn(s, 142); await users(s); await openRow(s, 'Ranger'); await sleep(4000); await short(s, '1a-first', 330, L.a, ['#toastEl'])
})
await scene('undo', 'p', null, undefined, async s => {   // (a), the press after it: the app's own words for the older change
  await signIn(s, 'ad', 'a'); await users(s); await line(s, 'Ranger', 'view'); await sleep(1500); await s.page.reload(); await sleep(1500); s.drawer = false
  if (await s.page.locator('#luser').isVisible().catch(() => false)) await signIn(s, 'ad', 'a')
  await dayNote(s); await users(s); await find(s, 'Ranger'); await sleep(4000); await vis(s, '#undoBtn').tap({ force: true }); await sleep(400); await short(s, '1a-second', 280, null, [])
})
for (const [n, older, H] of [['1b-nothing', true, 310], ['1c-grey', false, 186]]) await scene('undo', 'p', null, undefined, async s => {
  await signIn(s, 'ad', 'a'); if (older) await dayNote(s); await users(s); await line(s, 'Hunter', 'plan')
  await pickSqn(s, 149); await users(s); await line(s, 'Hunter', 'none')
  await pickSqn(s, 142); await users(s); await openRow(s, 'Hunter'); await sleep(4000)
  if (!older) await s.page.evaluate(() => { const g = document.getElementById('redoBtn'), u = document.getElementById('undoBtn'); u.className = g.className; if (g.disabled) u.disabled = true; if (g.getAttribute('aria-disabled')) u.setAttribute('aria-disabled', 'true') })
  await short(s, n, H, older ? L.b : L.c, older ? ['#toastEl'] : ['#toastEl', '#undoBtn'])
})
await scene('undo', 'd', null, undefined, async s => {   // on a desktop the grey arrow says it under the resting mouse
  await signIn(s, 'ad', 'a'); await users(s); log(await arrows(s))
  await s.page.evaluate(w => { const u = document.getElementById('undoBtn').getBoundingClientRect(), d = document.createElement('div'); d.id = 'mkTip'; d.textContent = w; d.style.cssText = `position:fixed;z-index:9999;left:${u.left - 170}px;top:${u.bottom + 12}px;width:390px;box-sizing:border-box;background:#1b2027;border:1px solid #39424d;border-radius:8px;padding:9px 13px;color:#f4f6fa;font:400 13px/1.45 'Segoe UI',system-ui,sans-serif`; document.body.appendChild(d) }, L.c)
  await ring(s, ['#undoBtn', '#mkTip']); const u = await box(s, '#mkTip'); await shot(s, '1c-grey', { x: u.x - 20, y: 0, w: u.w + 40, h: u.y + u.h + 14 })
})

/* ---------- 2. The reminder ---------- */
const NOW = 'You can’t sign in from that day. '
const bell = (n, u, p, when, name, what, fromHtml) => scene('bell', 'p', 'post', when, async s => {
  await signIn(s, u, p); await hit(s, '#notifyBell', 900)
  log(await s.page.evaluate(([name, what, html]) => {
    let list = document.querySelector('[data-testid="bell-list"]'); if (html) list.innerHTML = html
    const l = list.querySelector('.bl-line'), c = html ? l : l.cloneNode(true)
    c.classList.add('unread', 'mk-l'); c.querySelector('.bl-name').textContent = name; c.querySelector('.bl-day')?.remove(); c.querySelector('.bl-what').textContent = what
    const age = [...c.querySelectorAll('*')].find(e => !e.children.length && /^[0-9]+ (d|h|min)$/.test(e.textContent)); age.textContent = '8 h'
    if (!html) l.parentElement.insertBefore(c, l)
    const m = document.querySelector('.bl-allread, [data-testid="bell-allread"]'); return [list.innerText, m ? '' : 'no mark-all found'].join('|')
  }, [name, what, fromHtml]))
  if (!bellHtml) bellHtml = await s.page.evaluate(() => { const c = document.querySelector('[data-testid="bell-list"]').cloneNode(true); const l = c.querySelectorAll('.bl-line'); l[1].remove(); return c.innerHTML })
  await ring(s, ['.mk-l'], -3); const b = await box(s, n.startsWith('2a') ? '[data-testid="bell-list"]' : '.mk-l'); log(await over(s)); await shot(s, n, n.startsWith('2a') ? { x: 0, y: 0, w: 402, h: b.y + b.h + 8 } : { x: b.x, y: b.y - 3, w: b.w, h: b.h + 6 })
})
let bellHtml = null
await bell('2a-two-weeks', 'recon', 'x', '2026-09-30T08:05:00+08:00', 'You’re posted out from Wed 14 Oct.', NOW + 'Before then, save screenshots of any data you need, such as your leave and Tracker progress.')
await bell('2b-day-before', 'recon', 'x', '2026-10-13T08:05:00+08:00', 'You’re posted out from tomorrow, Wed 14 Oct.', NOW + 'Today, save screenshots of any data you need, such as your leave and Tracker progress.')
await bell('2c-no-course', 'hex', 'hex', '2026-09-30T08:05:00+08:00', 'You’re posted out from Wed 14 Oct.', NOW + 'Before then, save screenshots of any data you need, such as your leave.', bellHtml)

/* ---------- 3. Two Recons ---------- */
const relabel = s => s.page.evaluate(() => {
  const tag = small => `<span class="mk-del" style="color:var(--muted);font-weight:500${small ? ';font-size:.92em' : ''}"> · deleted</span>`
  for (const c of document.querySelectorAll('.chips .chip')) for (const t of [...c.childNodes]) if (t.nodeType === 3 && t.data.includes('RECON 1')) { const w = document.createElement('span'); w.innerHTML = 'RECON' + tag(1); w.style.color = 'var(--muted)'; w.className = 'mk-name'; t.replaceWith(w) }
  for (const o of document.querySelectorAll('#activeSel option')) if (o.textContent === 'RECON 1') o.textContent = 'RECON · deleted'
  for (const t of document.querySelectorAll('.keyball text')) if (t.textContent === 'RECON 1') { t.removeAttribute('textLength'); t.textContent = 'RECON'; const y = +t.getAttribute('y'), n = t.cloneNode(); t.setAttribute('y', y - 13); n.setAttribute('y', y + 0.5); t.classList.add('mk-top'); n.setAttribute('font-size', 12); n.setAttribute('font-weight', 500); n.textContent = 'deleted'; n.style.fill = 'var(--muted)'; n.classList.add('mk-ball'); t.after(n) }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const hit = []; while (w.nextNode()) if (w.currentNode.data.includes('RECON 1')) hit.push(w.currentNode)
  for (const t of hit) t.data = t.data.replace('RECON 1', 'RECON · deleted')
  return hit.map(t => (t.parentElement.id || t.parentElement.className || t.parentElement.tagName) + ': ' + t.data)
})
await scene('two', 'p', 'two', '2026-08-12T10:30:00+08:00', async s => {
  const P = s.page; await signIn(s, 'ad2', 'a2'); await go(s, 'tracker'); await sleep(2500)
  await P.selectOption('#courseSel', { label: '25ABSG' }); await sleep(900); await P.selectOption('#activeSel', { label: 'RECON 1' }); await sleep(900)
  await shot(s, '3-flow'); await hit(s, P.locator('.evt, [data-ev], [data-id="ST-01"]').filter({ visible: true }).first(), 700).catch(e => log('no ball', String(e).slice(0, 100)))
  log('places', JSON.stringify(await relabel(s))); await shot(s, '3-pop')
  const p = await box(s, '#pop'); if (p) { await ring(s, ['#popTitle'], 3); await shot(s, '3c-pop', { x: p.x, y: p.y, w: p.w, h: Math.min(p.h, 150) }, 8) }
  await P.keyboard.press('Escape'); await sleep(400); await hit(s, P.locator('button[data-view]').filter({ hasText: 'Info' }).first(), 900)
  await P.evaluate(() => { const c = document.querySelector('.c-students'); c.scrollIntoView({ block: 'start' }) }); await sleep(400)
  log('places', JSON.stringify(await relabel(s))); await shot(s, '3-info-whole'); await P.evaluate(() => { const a = document.querySelector('.mk-top').getBoundingClientRect(), b = document.querySelector('.mk-ball').getBoundingClientRect(), d = document.createElement('div'); d.id = 'mkBoth'; d.style.cssText = `position:fixed;pointer-events:none;left:${a.left}px;top:${a.top + 3}px;width:${a.width}px;height:${b.bottom - a.top - 4}px`; document.body.appendChild(d) }); await ring(s, ['.mk-name', '#mkBoth'], 4)
  const b = await box(s, '.c-students'); await shot(s, '3a-crew', { x: b.x, y: b.y, w: b.w, h: b.h }, 6)
  /* his iPhone's own list over the Crew box (drawn: no test browser pictures it) */
  await P.addStyleTag({ content: '#activeSel,#courseSel,#sylSel{-webkit-appearance:none!important;appearance:none!important;font-family:-apple-system,"Segoe UI",Arial,sans-serif!important}' }); await sleep(200)
  await P.evaluate(() => { const e = document.querySelector('#activeSel'); window.mkOpts = [...e.options].map(o => o.textContent); e.selectedOptions[0].textContent = 'RECON · del'; e.style.color = 'var(--muted)' })
  log('crew box', await P.evaluate(() => { const e = document.querySelector('#activeSel'), c = getComputedStyle(e), x = document.createElement('canvas').getContext('2d'); x.font = c.font; return [e.clientWidth, c.paddingLeft, c.paddingRight, c.fontSize, Math.round(x.measureText('RECON · del').width), Math.round(e.getBoundingClientRect().width)] }))
  const sel = await P.evaluate(() => {
    document.querySelectorAll('.mk-ring').forEach(x => x.remove())
    const at = document.querySelector('#activeSel').getBoundingClientRect(), d = document.createElement('div'); d.id = 'mkIos'
    d.style.cssText = `position:fixed;z-index:9999;left:${Math.max(8, at.left)}px;top:${at.bottom + 6}px;min-width:230px;background:#252528;border-radius:13px;box-shadow:0 12px 40px rgba(0,0,0,.6);overflow:hidden;font:400 17px/22px -apple-system,'Segoe UI',Arial,sans-serif;color:#fff`
    d.innerHTML = [...document.querySelectorAll('#activeSel option')].map((o, i) => ({ selected: o.selected, textContent: window.mkOpts[i] })).map((o, i) => `<div class="mk-o" style="display:flex;gap:10px;padding:10px 16px 10px 14px;${i ? 'border-top:.5px solid #46464a' : ''}"><i style="width:16px;font-style:normal">${o.selected ? '✓' : ''}</i><span${o.textContent.includes('deleted') ? ' class="mk-od"' : ''}>${o.textContent}</span></div>`).join('')
    document.body.appendChild(d); const r = d.getBoundingClientRect(); return { x: 0, y: Math.max(0, at.top - 10), w: r.right + 10, h: r.bottom - at.top + 20 }
  })
  await ring(s, ['.mk-od', '#activeSel'], 3); await shot(s, '3b-list', sel)
})

/* ---------- 4. The Import question ---------- */
await scene('imp', 'p', 'gone', '2026-08-12T10:30:00+08:00', async s => {
  const P = s.page, W = 'D:/raptor-work/599/draw2/shoot/world/'
  const f = JSON.parse(readFileSync(W + 'first-export.json', 'utf8')); f.students = JSON.parse(readFileSync(W + 'backup.json', 'utf8')).students
  const txt = () => P.evaluate(() => document.querySelector('#dlgModal')?.innerText || '')
  const dlg = async (n, find, put) => {
    log('  today', JSON.stringify(await txt()))
    log('  put', await P.evaluate(([a, b]) => { const w = document.createTreeWalker(document.querySelector('#dlgModal'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode, i = t.data.indexOf(a); if (i < 0) continue; const r = t.splitText(i + a.length), m = document.createElement('span'); m.className = 'mk-new'; m.textContent = b; r.before(m); return true } return false }, [find, put]))
    const b = await P.evaluate(() => { const e = document.querySelector('#dlgModal'); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
    /* one ring a line of the new words */
    await P.evaluate(() => { document.querySelectorAll('.mk-ring').forEach(x => x.remove()); for (const m of document.querySelectorAll('.mk-new')) { const rs = [...m.getClientRects()].filter(r => r.width > 6); for (const r of rs) { const d = document.createElement('div'); d.className = 'mk-ring'; d.style.cssText = `position:fixed;z-index:2147483000;pointer-events:none;border-bottom:2px dashed #b98cff;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.appendChild(d) } } })
    await shot(s, n, b, 8); await P.evaluate(() => { document.querySelectorAll('.mk-ring,.mk-new').forEach(x => x.remove()) })
  }
  await signIn(s, 'ad2', 'a2'); await go(s, 'tracker'); await sleep(2500)
  await P.evaluate(t => { window.__pickOpenForTests = async () => ({ name: 'b.json', text: t }) }, JSON.stringify(f))
  await shot(s, '4-trk'); if (!(await vis(s, '#fileMenuBtn').count())) await hit(s, '#barShowBtn', 500)
  await hit(s, '#fileMenuBtn', 500); await hit(s, '#importFileBtn', 900); log('  first', JSON.stringify(await txt())); await hit(s, '#dlgOk', 1200)
  await dlg('4a-ask', 'students and marks.', ' It was made on Mon 3 Aug.'); await hit(s, '#dlgOk', 1500)
  await dlg('4b-done', 'It is saved.', '\n\nNot brought in, deleted since the backup was made: RECON (26ABSG).'); await hit(s, '#dlgOk', 700)
  for (const c of ['26ABSG', '25ABSG']) { await P.selectOption('#courseSel', { label: c }); await sleep(900); log('  after the import,', c, await P.locator('#activeSel option').allTextContents()) }
})

/* ---------- 5. The Delete question ---------- */
await scene('del', 'p', 'trk1', '2026-08-12T09:00:00+08:00', async s => {
  const P = s.page; await signIn(s, 'ad2', 'a2'); await users(s); await find(s, 'Recon'); await hit(s, '[data-person="prism"] .acc-tap', 700); await hit(s, '#accEdDel', 500)
  await P.evaluate(() => { const n = document.getElementById('accEdDelNote'), c = n.cloneNode(true); c.id = 'mkDel'; c.textContent = 'On the Tracker he leaves 26ABSG (1 event to do) and stays on 25ABSG (finished). To keep him on both, archive him instead.'; n.after(c); c.scrollIntoView({ block: 'center' }) }); await sleep(400)
  await ring(s, ['#mkDel'], 3); await shot(s, '5-whole')
  const r = await P.evaluate(() => { const a = document.getElementById('accEdSave').getBoundingClientRect(), n = document.getElementById('mkDel').getBoundingClientRect(); return { x: 0, y: a.top - 12, w: 402, h: n.bottom - a.top + 26 } }); await shot(s, '5a-admin', r)
})
await scene('del', 'p', 'trk1', '2026-08-12T09:00:00+08:00', async s => {
  const P = s.page, W = 'On the Tracker he leaves 26ABSG (1 event to do) unless he finishes it by then, and stays on 25ABSG (finished). To keep him on both, pick Overseas Sqn instead. It archives him.'
  const put = sel => P.evaluate(([sel, w]) => { const n = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width), m = document.createElement('span'); m.className = 'mk-new'; m.style.cssText = 'display:block;margin-top:7px'; m.textContent = w; n.appendChild(m); return n.innerText }, [sel, W])
  await signIn(s, 'ad2', 'a2'); await go(s, 'leavewar'); await hit(s, '[data-testid="month-OCT"]', 900)
  await hit(s, '[data-testid="cell-prism-2026-10-14"]', 600); await hit(s, '[data-testid="bid-more"]'); await hit(s, '[data-testid="bid-postout"]', 600); await hit(s, '[data-testid="po-delete"]', 500)
  log(await put('.po-line')); await sleep(300); await ring(s, ['.mk-new'], 3); await shot(s, '5b-new', await box(s, '.bidsheet'), 6)
  await P.evaluate(() => document.querySelectorAll('.mk-new,.mk-ring').forEach(x => x.remove())); await hit(s, '[data-testid="po-overseas"]', 400); await hit(s, '[data-testid="po-confirm"]', 900); await sleep(1500)
  await hit(s, '[data-testid="cell-prism-2026-10-15"]', 700); await hit(s, '[data-testid="postout-delete"]', 600)
  log(await put('[data-testid="postout-delete-ask"] .askcard-sub')); await sleep(300); await ring(s, ['.mk-new'], 3); await shot(s, '5-card-whole'); await shot(s, '5c-saved', await box(s, '.bidsheet'), 6)
})
await done()
