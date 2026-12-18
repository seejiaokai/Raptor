/* [AL-LOOK] answers' walk, walker A — S10 (F10 + A20 + A21 + A22 + A24): nothing else picks up the hidden words.
   The busy Wednesday, Edit Schedule (and View-only for the copy). Chromium desktop.
   (1) select the day and copy (the browser's own copy command) → what reaches the clipboard; (2) the browser's find for
   "changed" / "AL2" (window.find — the closest a script gets to Ctrl+F) → where it lands; (3) the search box for a
   marked man, for "changed" and "AL2" → which pucks light; tap a marked puck → which light; (4) hover titles;
   (5) the crew list, the changes window, the pending list; (6) a drag of a marked puck: the lifted copy's words.
   ALW_SIZE=D node scripts/handpass/alw-r2a-s10.mjs */
import { L } from './alw-r2a-lib.mjs'
const SCR = process.env.ALW_SCR
const DI = 2, day = L.daySel(DI)
const { b, ctx, p } = await L.world('D', `${SCR}/r2a-busy.json`)
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(L.URL_).origin })
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
/* (1) copy */
const copy = async (sel) => { await p.evaluate(sel => { const e = document.querySelector(sel); const s = getSelection(); s.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(e); s.addRange(r) }, sel); await p.keyboard.press('Control+C'); await L.wait(p, 200); const t = await p.evaluate(() => navigator.clipboard.readText()).catch(e => 'ERR ' + e.message); await p.evaluate(() => getSelection().removeAllRanges()); return t }
const cE = await copy(day)
const hitsE = (cE.match(/changed in AL\d+|waiting to go out as AL\d+|Empty, changed/g) || [])
L.check('S10-copy-edit', hitsE.length === 0 ? true : 'READING', 'Edit Schedule: the day selected and copied — do the hidden words come with it', { found: hitsE.length, sample: (cE.match(/.{0,30}(changed in AL\d+|waiting to go out as AL\d+).{0,10}/g) || []).slice(0, 5), len: cE.length })
await L.weekDay(p, DI, 'viewsched'); await p.selectOption(`#vWeek select[data-vwork="${DI}"]`, 'working'); await L.wait(p, 500)
const cV = await copy(L.daySel(DI, 'v'))
const hitsV = (cV.match(/changed in AL\d+|waiting to go out as AL\d+|Empty, changed/g) || [])
L.check('S10-copy-view', hitsV.length === 0 ? true : 'READING', 'View-only working: the day copied — do the hidden words come with it', { found: hitsV.length, sample: (cV.match(/.{0,30}(changed in AL\d+|waiting to go out as AL\d+).{0,10}/g) || []).slice(0, 5) })
/* (2) find in page */
await L.go(p, 'editsched'); await L.weekDay(p, DI)
for (const w of ['changed', 'AL2', 'waiting to go out']) {
  await p.evaluate(() => { getSelection().removeAllRanges(); window.scrollTo(0, 0) })
  const r = await p.evaluate(w => { const ok = window.find(w, false, false, true); const s = getSelection(); const n = s.anchorNode && (s.anchorNode.nodeType === 3 ? s.anchorNode.parentElement : s.anchorNode); const rr = s.rangeCount ? s.getRangeAt(0).getBoundingClientRect() : null; return { ok, inAlsr: !!(n && n.closest('.alsr')), where: n ? (n.className || n.tagName) + ' in ' + (n.closest('[data-slot],[data-fill],.dhead,.alkey,.dpend,.verchip') || {}).className : null, box: rr && [Math.round(rr.x), Math.round(rr.y), Math.round(rr.width), Math.round(rr.height)] } }, w)
  L.check('S10-find-' + w.replace(/\s+/g, '_'), r.inAlsr ? 'READING' : true, `the browser's find for "${w}": first match lands where`, r)
  if (r.inAlsr) await L.pic(p, `S10-find-${w.replace(/\s+/g, '_')}`, null)
}
await p.evaluate(() => getSelection().removeAllRanges())
/* (3) search box and tapping a marked puck */
const cls = () => p.evaluate(d => [...document.querySelectorAll(d + ' .puck[data-person]')].map(e => e.dataset.person + ':' + e.className), day)
const base = await cls()
const lit = async () => { const now = await cls(); return now.filter((x, i) => x !== base[i]).map(x => x.split(':')[0]) }
const sb = p.locator('#searchE').filter({ visible: true }).first()
L.log('search box shown', await sb.count())
const res = {}
for (const q of ['Blade', 'changed', 'AL2', 'Empty', 'waiting']) { if (!(await sb.count())) break; await sb.fill(q); await L.wait(p, 600); res[q] = await lit(); if (q === 'Blade') await L.pic(p, 'S10-search-Blade', `${day} .seat[data-slot="2.0.1.0.p"]`, 60); await sb.fill(''); await L.wait(p, 400) }
L.check('S10-search', res.Blade && res.Blade.length >= 1 && ['changed', 'AL2', 'Empty', 'waiting'].every(q => (res[q] || []).length === 0), 'the search finds Blade; "changed", "AL2", "Empty", "waiting" light nobody', res)
/* (4) titles */
const titles = await p.evaluate(d => [...document.querySelectorAll(d + ' [title]')].map(e => e.getAttribute('title')).filter(t => /changed in AL|waiting to go out as AL|Empty, changed/i.test(t)), day)
L.check('S10-titles', titles.length === 0, 'no hover title carries the spoken words', titles)
/* (5) crew list, pending list, changes window */
const crew = await p.evaluate(() => (document.querySelector('#eRoster') || {}).textContent || '')
const pend = p.locator(`#eWeek [data-pendlist="${DI}"]`).filter({ visible: true }).first()
let pl = ''
if (await pend.count()) { await pend.click(); await L.wait(p, 800); pl = await p.evaluate(() => [...document.querySelectorAll('.cw, .changes, [role="dialog"], .pl-list')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent).join(' ')); await L.pic(p, 'S10-changes-window', null); await p.keyboard.press('Escape'); await L.wait(p, 400) }
const leak = s => (s.match(/, changed in AL\d+|Empty, changed|changed, waiting to go out/g) || [])
L.check('S10-lists', leak(crew).length === 0 && leak(pl).length === 0 && pl.length > 0, 'the crew list and the changes window carry none of the spoken phrases', { crew: leak(crew), changes: leak(pl), changesLen: pl.length, changesSample: pl.slice(0, 300) })
/* (6) a drag of a marked puck: the lifted copy */
const src = p.locator(`${day} .seat[data-slot="2.0.1.0.p"] [data-person]`).first()
await src.scrollIntoViewIfNeeded()
const bx = await src.boundingBox()
const bodyKids0 = await p.evaluate(() => document.body.children.length)
await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down()
for (let i = 1; i <= 10; i++) { await p.mouse.move(bx.x + bx.width / 2 + i * 6, bx.y + bx.height / 2 + i * 9); await L.wait(p, 20) }
await L.wait(p, 150)
const ghost = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const cs = getComputedStyle(e); return (cs.position === 'fixed' || cs.position === 'absolute') && /Blade/.test(e.textContent) && e.getBoundingClientRect().width > 0 && !e.closest('section.day') }).map(e => ({ cls: String(e.className).slice(0, 40), text: e.textContent.slice(0, 80), alsr: e.querySelectorAll('.alsr').length, innerText: e.innerText.slice(0, 60) })))
await L.pic(p, 'S10-drag-lifted', null)
await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2, { steps: 6 }); await L.wait(p, 90); await p.mouse.up(); await L.wait(p, 600)
const after = await p.evaluate(d => { const s = document.querySelector(d + ' .seat[data-slot="2.0.1.0.p"]'); return { who: s.querySelector('[data-person]') && s.querySelector('[data-person]').dataset.person, words: [...s.querySelectorAll('.alsr')].map(e => e.textContent) } }, day)
const st = await L.dayState(p, DI)
L.check('S10-drag', ghost.every(g => g.alsr === 0 && !/changed in AL|waiting to go out/.test(g.text)) && ghost.length > 0, 'the lifted copy of a marked puck carries no hidden words', { ghost, backOnOwnSeat: after, pend: st.pend })
L.log('errors', JSON.stringify(p.errs))
await b.close()
