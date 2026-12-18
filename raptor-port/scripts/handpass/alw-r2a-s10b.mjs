/* [AL-LOOK] walker A — S10b: the copy, the find and the search reads of S10 redone with calibrated reads.
   Copy: the selection's own text (what the browser puts on the clipboard as plain text) and a real mouse drag-select
   over one row followed by Ctrl+C. Find: window.find, then the selection's text and where it sits. Search: the
   classes a hit and a miss get, printed, then the count of hits. ALW_SIZE=D */
import { L } from './alw-r2a-lib.mjs'
const SCR = process.env.ALW_SCR
const DI = 2, day = L.daySel(DI)
const { b, ctx, p } = await L.world('D', `${SCR}/r2a-busy.json`)
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(L.URL_).origin })
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
/* copy: the selection's text */
const selText = sel => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); const s = getSelection(); s.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(e); s.addRange(r); const t = s.toString(); return t }, sel)
const row = `${day} .acrow:has(.seat[data-slot="2.0.1.0.p"])`
const t1 = await selText(row)
L.log('selection text of the RU row:', JSON.stringify(t1.slice(0, 200)))
await p.keyboard.press('Control+C'); await L.wait(p, 200)
const clip1 = await p.evaluate(() => navigator.clipboard.readText()).catch(e => 'ERR ' + e.message)
L.log('clipboard after Ctrl+C:', JSON.stringify(clip1.slice(0, 200)))
await p.evaluate(() => getSelection().removeAllRanges())
/* a real mouse drag-select over the row's remarks to the pilot (from the RMKS box leftwards) */
const rb = await p.locator(row).first().boundingBox()
await p.mouse.move(rb.x + rb.width - 5, rb.y + 4); await p.mouse.down(); await p.mouse.move(rb.x + 5, rb.y + rb.height - 4, { steps: 8 }); await p.mouse.up()
const t2 = await p.evaluate(() => getSelection().toString())
await p.keyboard.press('Control+C'); await L.wait(p, 200)
const clip2 = await p.evaluate(() => navigator.clipboard.readText()).catch(e => 'ERR ' + e.message)
L.log('mouse-selected text:', JSON.stringify(t2.slice(0, 200)), '| clipboard:', JSON.stringify(clip2.slice(0, 200)))
await p.evaluate(() => getSelection().removeAllRanges())
const has = s => /changed in AL\d|waiting to go out as AL\d|Empty, changed/.test(s)
L.check('S10-copy', has(t1) || has(clip1) || has(t2) || has(clip2) ? 'READING' : true, 'copying a marked row: do the hidden words come with it (selection text and clipboard)', { selectionText: t1.slice(0, 160), clipboard: clip1.slice(0, 160), mouseSel: t2.slice(0, 160), mouseClip: clip2.slice(0, 160) })
/* find */
for (const w of ['waiting to go out as AL3', 'changed in AL2']) {
  await p.evaluate(() => { getSelection().removeAllRanges() })
  const r = await p.evaluate(w => { const ok = window.find(w, true, false, true, false, false, false); const s = getSelection(); const t = s.toString(); let n = s.rangeCount ? s.getRangeAt(0).startContainer : null; if (n && n.nodeType === 3) n = n.parentElement; const rr = s.rangeCount ? s.getRangeAt(0).getBoundingClientRect() : null; return { ok, sel: t, inAlsr: !!(n && n.closest && n.closest('.alsr')), owner: n && n.closest ? ((n.closest('[data-slot]') || {}).dataset || {}).slot || (n.closest('[data-fill]') || {}).dataset?.fill || n.className : null, box: rr && [Math.round(rr.x), Math.round(rr.y), Math.round(rr.width), Math.round(rr.height)], scrollY: Math.round(scrollY) } }, w)
  L.check('S10-find-' + w.replace(/\s+/g, '_'), r.inAlsr ? 'READING' : true, `the browser's find for "${w}"`, r)
  await L.pic(p, `S10b-find-${w.replace(/\s+/g, '_')}`, null)
}
await p.evaluate(() => getSelection().removeAllRanges())
/* search */
const sb = p.locator('#searchE').filter({ visible: true }).first()
const classesOf = () => p.evaluate(d => Object.fromEntries([...document.querySelectorAll(d + ' .seat[data-slot] .puck[data-person]')].map(e => [e.closest('.seat').dataset.slot, e.className + ' |op ' + getComputedStyle(e).opacity + ' |seat ' + e.closest('.seat').className])), day)
const c0 = await classesOf()
await sb.fill('Blade'); await L.wait(p, 700)
const c1 = await classesOf()
L.log('Blade search — Blade seat:', c1['2.0.1.0.p'], '| Ace seat:', c1['2.0.0.0.p'], '| before:', c0['2.0.1.0.p'])
const sig = c => { const m = {}; for (const [k, v] of Object.entries(c)) (m[v.replace(/^puck\s*/, '').split('|')[0].trim() + '|' + v.split('|op ')[1].split(' ')[0]] ||= []).push(k); return m }
L.log('groups for "Blade":', JSON.stringify(sig(c1)))
const res = {}
for (const q of ['changed', 'AL2', 'Empty', 'waiting']) { await sb.fill(q); await L.wait(p, 700); res[q] = sig(await classesOf()) }
await sb.fill(''); await L.wait(p, 400)
L.log('groups per query:', JSON.stringify(res))
L.log('errors', JSON.stringify(p.errs))
await b.close()
