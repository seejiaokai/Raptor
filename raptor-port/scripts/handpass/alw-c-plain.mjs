/* [AL-LOOK] walker C — the plain-user round (§7.0a): Fable C3 + Astra A01. A scheduler's everyday amendment on Wednesday
   (day 2), start to finish, every control that opens or closes pressed (its Close, its ✕, Escape on a desktop, a tap
   outside, its own toggle), then every other place that shows the result: the board, the bell, the Amendments box, the
   day details, the plans menu's list, the CSV and the PDF, and View-only Sched as the member.
   ALW_SIZE=P|D node scripts/handpass/alw-c-plain.mjs */
import { L, keyGeo, visText } from './alw-c-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SIZE = process.env.ALW_SIZE || 'P'
const SCR = process.env.ALW_SCR
const DI = 2
const TAG = `C3-${SIZE}`
L.log('alw-c-plain v1', SIZE, L.URL_)
const { b, ctx, p } = await L.world(SIZE)
const step = async (id, fn) => { try { return await fn() } catch (e) { L.check(id, 'NOT WALKED', 'the step could not act', String(e.message).slice(0, 300)); await L.pic(p, `${id}-notwalked`).catch(() => {}); return null } }
const sig = () => p.evaluate(() => [...document.querySelectorAll('button, [role=tab], a')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }).map(e => (e.id || '') + '|' + (e.getAttribute('aria-label') || '') + '|' + (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30)))
const tap = async (sel, name) => L.tapPic(p, sel, name)
/* open a window by its opener; find what it added (the buttons now shown that were not before); close it by `how` */
async function openClose(id, openerSel, ways) {
  const out = []
  for (const how of ways) {
    const before = new Set(await sig())
    await L.weekDay(p, DI).catch(() => {})
    const op = p.locator(openerSel).filter({ visible: true }).first()
    if (!(await op.count())) { out.push([how, 'NO OPENER']); continue }
    await op.scrollIntoViewIfNeeded()
    const [pa] = await tap(openerSel, `${id}-open-${how}`)
    const added = (await sig()).filter(s => !before.has(s))
    if (!added.length) { out.push([how, 'nothing opened']); continue }
    /* the window's own box: the union of the added buttons' fixed / absolute ancestor */
    const box = await p.evaluate(added => {
      const btns = [...document.querySelectorAll('button, [role=tab], a')].filter(e => e.getBoundingClientRect().width > 0)
      const mine = btns.filter(e => added.includes((e.id || '') + '|' + (e.getAttribute('aria-label') || '') + '|' + (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30)))
      let host = null
      for (let q = mine[0]; q && q !== document.body; q = q.parentElement) { const cs = getComputedStyle(q); if (cs.position === 'fixed' || cs.position === 'absolute' || q.getAttribute('role') === 'dialog') { host = q; if (cs.position === 'fixed' || q.getAttribute('role') === 'dialog') break } }
      const r = (host || mine[0]).getBoundingClientRect()
      return { box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], cls: host ? String(host.className).split(' ')[0] : '', text: host ? host.innerText.replace(/\s+/g, ' ').trim().slice(0, 200) : '' }
    }, added)
    let did = ''
    if (how === 'close' || how === 'x') {
      const want = how === 'close' ? /^(Close|Done|OK)$/i : /^(✕|×|x)$/i
      const c = await p.evaluate(([added, src]) => { const re = new RegExp(src[0], src[1]); const e = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0).find(e => added.includes((e.id || '') + '|' + (e.getAttribute('aria-label') || '') + '|' + (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30)) && (re.test((e.innerText || '').trim()) || re.test(e.getAttribute('aria-label') || ''))); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, (e.innerText || e.getAttribute('aria-label') || '').trim()] }, [added, [want.source, want.flags]])
      if (!c) { out.push([how, 'no such control in it', added.slice(0, 8)]); await p.keyboard.press('Escape').catch(() => {}); continue }
      if (SIZE === 'D') await p.mouse.click(c[0], c[1]); else await p.touchscreen.tap(c[0], c[1])
      did = 'pressed ' + c[2]
    } else if (how === 'escape') { await p.keyboard.press('Escape'); did = 'Escape' }
    else if (how === 'toggle') { const o2 = p.locator(openerSel).filter({ visible: true }).first(); const bb = await o2.boundingBox(); if (SIZE === 'D') await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); did = 'pressed its opener again' }
    else if (how === 'outside') {
      const pt = await p.evaluate(bx => { const vw = innerWidth, vh = innerHeight
        const cands = [[8, vh - 8], [vw - 8, vh - 8], [8, Math.round(vh / 2)], [vw - 8, Math.round(vh / 2)], [Math.round(vw / 2), vh - 8]]
        for (const [x, y] of cands) { if (x >= bx[0] && x <= bx[0] + bx[2] && y >= bx[1] && y <= bx[1] + bx[3]) continue; const e = document.elementFromPoint(x, y); if (e && !e.closest('button,a,input,select,textarea,[contenteditable],.seat,.rpuck,[data-fill]')) return [x, y, String(e.className).slice(0, 30)] }
        return null }, box.box)
      if (!pt) { out.push([how, 'no plain point outside']); await p.keyboard.press('Escape').catch(() => {}); continue }
      if (SIZE === 'D') await p.mouse.click(pt[0], pt[1]); else await p.touchscreen.tap(pt[0], pt[1])
      did = 'tapped outside at ' + pt.join(',')
    }
    await L.wait(p, 80); const a1 = await L.pic(p, `${id}-closed-${how}-tap`)
    await L.wait(p, 600); const a2 = await L.pic(p, `${id}-closed-${how}-settled`)
    const still = (await sig()).filter(s => added.includes(s))
    out.push([how, did, still.length ? 'STILL OPEN: ' + still.slice(0, 4).join(' ; ') : 'closed', box.cls + ' ' + box.text.slice(0, 80), [pa, a1, a2].join(' ')])
    if (still.length) { await p.keyboard.press('Escape').catch(() => {}); await L.wait(p, 300) }
  }
  const bad = out.filter(o => !/^closed$/.test(o[2] || '') )
  L.check(id, out.length && bad.every(o => /no such control|no plain point|NO OPENER/.test(o[1] || '')) && out.some(o => o[2] === 'closed') ? true : bad.length ? false : 'NOT WALKED', `opens, and closes by each of its ways (${ways.join(', ')})`, out)
  return out
}

await L.signIn(p)
/* 0 — Wednesday's Original, through the four sign-offs and "Publish day" */
const pub = await step(`${TAG}-0`, () => L.publishDay(p, DI))
L.check(`${TAG}-0`, !!pub && pub.st.orig === true, 'Wednesday published (Original)', pub)
await L.weekDay(p, DI)
const ed = L.daySel(DI)
const keys = await p.evaluate(s => [...document.querySelectorAll(s + ' [data-txt]')].map(e => e.getAttribute('data-txt') + '=' + e.textContent.trim().slice(0, 12)), ed)
L.log('Wed boxes:', keys.slice(0, 80).join(' | '))
const tkey = (keys.find(k => /^ff:2\.0\.0\.to=\d\d:\d\d/.test(k)) || keys.find(k => /\.str=\d\d:\d\d/.test(k))).split('=')
L.log('time box', tkey)
/* 1 — change a time: tap it, type */
await step(`${TAG}-1`, async () => {
  await p.locator(`${ed} [data-txt="${tkey[0]}"]`).scrollIntoViewIfNeeded()
  await tap(`${ed} [data-txt="${tkey[0]}"]`, `${TAG}-1-time`)
  let [h, m] = tkey[1].split(':').map(Number); m = (m + 10) % 60; const nv = String(h).padStart(2, '0') + String(m).padStart(2, '0')
  await L.typeKey(p, tkey[0], nv)
  const mk = (await L.marks(p, ed)).filter(x => x.key === tkey[0])
  L.check(`${TAG}-1`, mk.length === 1 && mk[0].st === 'wait1' && /dotted/.test(mk[0].deco) && mk[0].color === 'rgb(248, 243, 55)', 'the changed time turns lemon with a dotted line at once', mk)
  await L.pic(p, `${TAG}-1-time-waiting`, `${ed} [data-txt="${tkey[0]}"]`, 50)
})
/* 2 — put a man on (a programme row's "+ add", then the crew list) */
await step(`${TAG}-2`, async () => {
  const fill = await p.evaluate(s => { const e = [...document.querySelectorAll(s + ' [data-fill^="a:2."]')].find(x => x.getBoundingClientRect().width > 0); return e && e.getAttribute('data-fill') }, ed)
  const before = await p.evaluate(s => [...document.querySelectorAll(s + ' .seat[data-slot]')].map(x => x.getAttribute('data-slot') + '=' + (x.querySelector('[data-person]') || { getAttribute: () => '' }).getAttribute('data-person')), ed)
  const r = await L.put(p, `[data-fill="${fill}"]`, ['krait', 'pike', 'vinci', 'spanner', 'torque', 'gizmo'])
  const after = await p.evaluate(s => [...document.querySelectorAll(s + ' .seat[data-slot]')].map(x => x.getAttribute('data-slot') + '=' + (x.querySelector('[data-person]') || { getAttribute: () => '' }).getAttribute('data-person')), ed)
  const added = after.filter(x => !before.includes(x))
  L.log('put', fill, r, 'added', added)
  const mk = (await L.marks(p, ed)).filter(x => x.kind === 'puck' && added.some(a => a.startsWith(x.key + '=')))
  L.check(`${TAG}-2`, added.length ? (mk.length === 1 && mk[0].st === 'wait1' && mk[0].after && mk[0].after.c === '"1"' && /dotted/.test(mk[0].after.bd)) : 'NOT WALKED', 'a man put on wears a hollow dotted "1"', { fill, r, added, mk })
  if (added.length) await L.pic(p, `${TAG}-2-puck-waiting`, `${ed} .seat[data-slot="${added[0].split('=')[0]}"]`, 30)
})
/* 3 — a remark typed */
await step(`${TAG}-3`, async () => {
  const rk = keys.map(k => k.split('=')[0]).find(k => /^ap:2\.\d+\.rmks$/.test(k))
  await L.typeKey(p, rk, 'BRIEF IN RM 2')
  const mk = (await L.marks(p, ed)).filter(x => x.key === rk)
  L.check(`${TAG}-3`, mk.length === 1 && mk[0].st === 'wait1' && /dotted/.test(mk[0].deco), 'the remark wears the waiting mark', mk)
  await L.pic(p, `${TAG}-3-remark-waiting`, `${ed} [data-txt="${rk}"]`, 40)
})
const k0 = await keyGeo(p, ed)
L.check(`${TAG}-key-waiting`, !!k0 && /AL1 waiting/i.test(k0.text), 'the key reads "Changed in AL1 waiting"', k0 && k0.text)
await L.pic(p, `${TAG}-key-waiting`, `${ed} .alkey`, 60)
/* 4 — the pending list (the day head's "N pending" pill) */
const pendSel = `${ed} button:has-text("pending")`
await step(`${TAG}-4`, () => openClose(`${TAG}-4-pending`, pendSel, SIZE === 'D' ? ['toggle', 'outside', 'escape'] : ['toggle', 'outside']))
/* 5 — the Changes window (the top bar's clock), both tabs */
await step(`${TAG}-5`, async () => {
  await tap('#histBtn', `${TAG}-5-changes`)
  const tabs = await p.evaluate(() => [...document.querySelectorAll('[role=tab], .tab, button')].filter(e => e.getBoundingClientRect().width > 0 && /^(This week|Day|Week|All|Mine|Changes|Amendments|History|Published|Edits)/i.test((e.innerText || '').trim())).map(e => (e.innerText || '').trim().slice(0, 30)))
  L.log('changes window tabs?', tabs)
  const txt = await p.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog], .modal, .histwin, .hist, .sheet')].find(e => e.getBoundingClientRect().width > 0); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 600) : null })
  L.log('changes window text:', txt)
  for (const t of tabs.slice(0, 3)) { const l = p.locator('button, [role=tab]').filter({ hasText: t }).filter({ visible: true }).first(); if (await l.count()) { await l.click(); await L.wait(p, 400); await L.pic(p, `${TAG}-5-tab-${t.replace(/\W+/g, '_').slice(0, 12)}`) } }
  await p.keyboard.press('Escape').catch(() => {}); await L.wait(p, 400)
})
await step(`${TAG}-5b`, () => openClose(`${TAG}-5-changes`, '#histBtn', SIZE === 'D' ? ['close', 'x', 'escape', 'outside'] : ['close', 'x', 'outside']))
/* 6 — the day details (ⓘ) */
await step(`${TAG}-6`, () => openClose(`${TAG}-6-dayinfo`, `${ed} [data-dayinfo="${DI}"]`, SIZE === 'D' ? ['close', 'x', 'escape', 'outside'] : ['close', 'x', 'outside']))
/* 7 — the four sign-offs and "Publish AL1"; the publish button before and after signing */
await step(`${TAG}-7`, async () => {
  await L.weekDay(p, DI)
  const pb0 = await p.evaluate(s => { const e = document.querySelector(s + ' [data-alpub]'); if (!e) return null; const c = getComputedStyle(e); return { t: e.innerText.trim(), dis: e.disabled, color: c.color, bg: c.backgroundColor, deco: c.textDecorationLine } }, ed)
  await L.signAll(p, DI, 1)
  const pb1 = await p.evaluate(s => { const e = document.querySelector(s + ' [data-alpub]'); if (!e) return null; const c = getComputedStyle(e); return { t: e.innerText.trim(), dis: e.disabled, color: c.color, bg: c.backgroundColor, deco: c.textDecorationLine } }, ed)
  await L.pic(p, `${TAG}-7-signed-publish-button`, `${ed} [data-alpub]`, 60)
  const PALS = ['rgb(248, 243, 55)']
  L.check(`${TAG}-7-button`, !!pb0 && !!pb1 && /Publish AL1/.test(pb0.t) && /Publish AL1/.test(pb1.t) && !PALS.includes(pb1.bg) && !PALS.includes(pb1.color) && pb1.deco === 'none', '"Publish AL1" keeps its words and its ordinary look, before and after signing (D3017)', { before: pb0, after: pb1 })
  const [x1, x2] = await tap(`${ed} [data-alpub="${DI}"]`, `${TAG}-7-publish`)
  const st = await L.dayState(p, DI); const n = await L.note(p)
  L.check(`${TAG}-7`, st.als.length === 1 && /AL1/.test(n), 'AL1 went out; the note names AL1', { st, note: n, pics: [x1, x2] })
})
/* 8 — the marks after publishing */
await step(`${TAG}-8`, async () => {
  await L.weekDay(p, DI)
  const mk = (await L.marks(p, ed)).filter(x => !['key', 'keyentry'].includes(x.kind) && !/verchip/.test(x.kind))
  const bad = mk.filter(x => x.st && (!/^new1$/.test(x.st) || (x.kind === 'puck' ? !(x.after && x.after.c === '"1"' && x.after.bg === 'rgb(248, 243, 55)') : !/underline solid/.test(x.deco))))
  L.check(`${TAG}-8`, mk.filter(x => x.st).length >= 2 && !bad.length, 'every change now AL1 newest: solid line / solid "1"', { n: mk.length, bad, all: mk.map(x => x.key + ' ' + x.st + ' ' + x.deco + ' ' + (x.after ? x.after.c + ' ' + x.after.bg : '')) })
  const k = await keyGeo(p, ed)
  L.check(`${TAG}-8-key`, !!k && k.ents.length === 1 && /^AL1$/i.test(k.ents[0].t) && /underline solid/.test(k.ents[0].deco), 'the key reads "Changed in AL1", AL1 underlined', k && { text: k.text, ents: k.ents })
  const lab = await p.evaluate(s => [...document.querySelectorAll(s + ' .verchip')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const c = getComputedStyle(e); return e.innerText.trim() + ' ' + c.color + ' on ' + c.backgroundColor + ' ' + c.textDecorationLine }), ed)
  L.check(`${TAG}-8-labels`, lab.length > 0 && lab.every(l => /^AL1 /.test(l) && /none$/.test(l)), 'the day tag and Signed tag keep "AL1", not underlined', lab)
  await L.pic(p, `${TAG}-8-dayhead`, `${ed} .alkey`, SIZE === 'P' ? 130 : 160)
  await L.pic(p, `${TAG}-8-time-out`, `${ed} [data-txt="${tkey[0]}"]`, 50)
})
/* 9 — Undo, Redo (the top bar's own buttons) */
await step(`${TAG}-9`, async () => {
  const [u1] = await tap('#undoBtn', `${TAG}-9-undo`)
  const su = await L.dayState(p, DI); const ku = await keyGeo(p, ed); const nu = await L.note(p)
  const [r1] = await tap('#redoBtn', `${TAG}-9-redo`)
  const sr = await L.dayState(p, DI); const kr = await keyGeo(p, ed); const nr = await L.note(p)
  L.check(`${TAG}-9`, su.als.length === 0 && /AL1 waiting/i.test((ku || {}).text || '') && sr.als.length === 1 && /^Changed in AL1$/i.test((kr || {}).text || ''), 'Undo takes the publish back (AL1 waiting again); Redo puts it out again', { undo: { st: su, key: ku && ku.text, note: nu }, redo: { st: sr, key: kr && kr.text, note: nr } })
})
/* 10 — every other place: the plans menu's list, the day details list, the Amendments box, the bell, the board */
await step(`${TAG}-10a`, async () => {
  await L.weekDay(p, DI)
  await tap(`${ed} [data-planmenu="${DI}"]`, `${TAG}-10a-plansmenu`)
  const items = await visText(p, '.wavemenu [data-planpv]')
  L.check(`${TAG}-10a`, items.some(t => /^AL1/.test(t)) && items.some(t => /^Original/.test(t)), 'the plans menu lists the Original and AL1', items)
  await L.pic(p, `${TAG}-10a-plansmenu-list`, '.wavemenu', 10)
  await tap(`${ed} [data-planmenu="${DI}"]`, `${TAG}-10a-plansmenu-close`)
})
await step(`${TAG}-10b`, async () => {
  await L.weekDay(p, DI)
  await tap(`${ed} [data-dayinfo="${DI}"]`, `${TAG}-10b-dayinfo`)
  const t = await p.evaluate(() => { const d = [...document.querySelectorAll('.airpop, [role=dialog], .modal, .dayinfo, .dinfo, .sheet, .pop')].filter(e => e.getBoundingClientRect().width > 0).pop(); if (!d) return null; return { text: d.innerText.replace(/\s+/g, ' ').slice(0, 500), chips: [...d.querySelectorAll('*')].filter(e => /^AL\d+$/.test((e.innerText || '').trim()) && e.children.length === 0).map(e => { const c = getComputedStyle(e); return e.innerText.trim() + ' ' + c.color + ' on ' + c.backgroundColor + ' ' + c.textDecorationLine }) } })
  L.check(`${TAG}-10b`, !!t && /AL1/.test(t.text) && t.chips.every(c => /none$/.test(c)), 'the day details list AL1, its tag not underlined', t)
  await L.pic(p, `${TAG}-10b-dayinfo-list`)
  await p.keyboard.press('Escape').catch(() => {}); await L.wait(p, 400)
  const still = await p.evaluate(() => [...document.querySelectorAll('.airpop, [role=dialog]')].filter(e => e.getBoundingClientRect().width > 0).length)
  if (still) { const c = p.locator('.airpop button, [role=dialog] button').filter({ hasText: /Close|✕/ }).filter({ visible: true }).first(); if (await c.count()) { await c.click(); await L.wait(p, 400) } }
})
await step(`${TAG}-10c`, async () => {
  await p.evaluate(() => window.scrollTo(0, 0)); await L.wait(p, 300)
  const ab = await p.evaluate(() => { const els = [...document.querySelectorAll('*')].filter(e => e.children.length < 6 && /items?[\s ]*\S[\s ]*appr/.test(e.innerText || '') && e.getBoundingClientRect().width > 0); const e = els.sort((a, b) => a.innerText.length - b.innerText.length)[0]; if (!e) return null; const tags = [...e.querySelectorAll('*')].filter(x => /^AL\d+$/.test((x.innerText || '').trim())).map(x => { const c = getComputedStyle(x); return x.innerText.trim() + ' ' + c.color + ' on ' + c.backgroundColor + ' ' + c.textDecorationLine }); const r = e.getBoundingClientRect(); return { text: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 120), tags, box: [r.x, r.y, r.width, r.height] } })
  L.check(`${TAG}-10c`, ab ? (/AL1/.test(ab.text) && ab.tags.every(t => /none$/.test(t))) : (SIZE === 'P' ? 'NOT WALKED' : false), 'the Amendments box names AL1, its tag in colour, not underlined', ab)
  if (ab) { await p.evaluate(y => window.scrollTo(0, Math.max(0, y + window.scrollY - 100)), ab.box[1]); await L.wait(p, 300); await L.pic(p, `${TAG}-10c-amendments-box`) }
})
/* the bell: what it opens is found by the words it adds to the screen */
const shownText = () => p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.children.length) continue; const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden') { const t = (e.textContent || '').trim(); if (t) out.push(t.slice(0, 80)) } } return out })
await step(`${TAG}-10d`, async () => {
  const res = []
  for (const how of SIZE === 'D' ? ['toggle', 'escape', 'outside'] : ['toggle', 'outside']) {
    const before = new Set(await shownText())
    const [a] = await tap('#notifyBell', `${TAG}-10d-bell-open-${how}`)
    const added = (await shownText()).filter(t => !before.has(t))
    if (how === 'toggle') { const bb = await p.locator('#notifyBell').boundingBox(); if (SIZE === 'D') await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2) }
    else if (how === 'escape') await p.keyboard.press('Escape')
    else { const vw = p.viewportSize(); if (SIZE === 'D') await p.mouse.click(8, vw.height - 8); else await p.touchscreen.tap(8, vw.height - 8) }
    await L.wait(p, 80); const c1 = await L.pic(p, `${TAG}-10d-bell-closed-${how}-tap`); await L.wait(p, 600); const c2 = await L.pic(p, `${TAG}-10d-bell-closed-${how}-settled`)
    const left = (await shownText()).filter(t => added.includes(t))
    res.push([how, 'opened ' + added.length + ' words: ' + added.slice(0, 8).join(' | '), left.length ? 'STILL SHOWN: ' + left.slice(0, 4).join(' | ') : 'closed', [a, c1, c2].join(' ')])
    if (left.length) { await p.keyboard.press('Escape').catch(() => {}); await L.wait(p, 300) }
  }
  L.check(`${TAG}-10d`, res.every(r => r[2] === 'closed') && res.some(r => !/opened 0/.test(r[1])), 'the bell opens, and closes by each of its ways', res)
  const al = res.map(r => r[1]).join(' ')
  L.check(`${TAG}-10d-words`, 'READING', 'the bell\'s lines after publishing (do they still say "AL1")', al)
})
await step(`${TAG}-10e`, async () => {
  await L.weekDay(p, DI)
  const [o1, o2] = await tap(`${ed} [data-sbday="${DI}"]`, `${TAG}-10e-board-open`)
  const up = await L.boardUp(p)
  const mk = (await L.marks(p, '#schedBoard')).filter(x => x.st && !['key', 'keyentry'].includes(x.kind) && !/verchip/.test(x.kind))
  const k = await keyGeo(p, '#schedBoard')
  L.check(`${TAG}-10e`, up && mk.length >= 2 && mk.every(x => x.st === 'new1') && !!k && /^Changed in AL1$/i.test(k.text), 'the board: AL1 newest on each change, its key', { up, marks: mk.map(x => x.key + ' ' + x.st + ' ' + x.deco + ' ' + (x.after ? x.after.c : '')), key: k && k.text })
  await L.pic(p, `${TAG}-10e-board-key`, '#schedBoard .alkey', 30)
  const done = '#schedBoard button:has-text("Done")'
  await tap(done, `${TAG}-10e-board-done`)
  L.check(`${TAG}-10e-close`, !(await L.boardUp(p)), 'the board closes by its ✓ Done', '')
})
/* 11 — CSV and PDF */
await step(`${TAG}-11a`, async () => {
  if (SIZE !== 'D') { L.check(`${TAG}-11a`, 'NOT WALKED', 'the CSV on the phone (WebKit download not read here; desktop walks it)', ''); return }
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.locator('#exportSched').filter({ visible: true }).first().click()])
  const f = path.join(SCR, `c-${SIZE}-export.csv`); await dl.saveAs(f)
  const { readFileSync } = await import('node:fs'); const csv = readFileSync(f, 'utf8')
  const wed = csv.split(/\r?\n/).filter(l => /15[/ -]?0?7|Wed/i.test(l)).slice(0, 6)
  const odd = csv.split(/\r?\n/).filter(l => /AL1 waiting|data-al|Changed at|goes out as|undefined|\[object/i.test(l)).slice(0, 5)
  L.check(`${TAG}-11a`, csv.length > 100 && !odd.length, 'the CSV carries no amendment marks or stray words', { bytes: csv.length, file: f, odd, sample: wed })
})
await step(`${TAG}-11b`, async () => {
  const before = ctx.pages().length
  const popP = ctx.waitForEvent('page', { timeout: 6000 }).catch(() => null)
  await p.locator('#exportPdf').filter({ visible: true }).first().click(); await L.wait(p, 1500)
  const pop = await popP
  const printed = 0
  let txt = null, shot = null
  if (pop) { await pop.waitForLoadState().catch(() => {}); txt = await pop.evaluate(() => document.body.innerText.slice(0, 2000)).catch(() => null); shot = path.join(L.OUT, `c-${TAG}-11b-pdf-window.png`); await pop.screenshot({ path: shot, fullPage: false }).catch(() => {}) }
  /* the print page itself: the page as the print stylesheet draws it (what the PDF holds), the changed time read there */
  const tgt = pop || p
  await tgt.emulateMedia({ media: 'print' })
  await L.wait(tgt, 600)
  const pr = await tgt.evaluate(k => { const els = [...document.querySelectorAll('[data-alc],[data-aln],.algone,.alkey')].filter(e => e.getBoundingClientRect().width > 0); return { shown: els.length, sample: els.slice(0, 8).map(e => { const c = getComputedStyle(e), a = getComputedStyle(e, '::after'); return (e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.className).toString().slice(0, 24) + ' ' + c.color + ' ' + c.textDecorationLine + ' ' + (a.content !== 'none' ? 'after ' + a.content : '') }), text: document.body.innerText.slice(0, 1500) } }, tkey[0])
  const pshot = path.join(L.OUT, `c-${TAG}-11b-print-media.png`); await tgt.screenshot({ path: pshot, fullPage: false })
  await tgt.emulateMedia({ media: 'screen' })
  const odd = (pr.text.match(/AL1 waiting|Changed at|goes out as|undefined/gi) || [])
  L.check(`${TAG}-11b`, 'READING', 'the PDF (print) page: what marks it draws', { popup: !!pop, odd, marksDrawnInPrint: pr.shown, sample: pr.sample, shot, pshot })
  if (pop) await pop.close().catch(() => {})
})
/* 12 — the member's View-only Sched */
await step(`${TAG}-12`, async () => {
  await L.signOut(p); await L.signIn(p, 'us', 'us')
  await L.weekDay(p, DI, 'viewsched')
  const vd = L.daySel(DI, 'v')
  const mk = (await L.marks(p, vd)).filter(x => x.st && !['key', 'keyentry'].includes(x.kind) && !/verchip/.test(x.kind))
  const k = await keyGeo(p, vd)
  const pick = await p.locator(`#vWeek select[data-vwork="${DI}"]`).filter({ visible: true }).count()
  const signed = await visText(p, `${vd} .signedln`)
  L.check(`${TAG}-12`, mk.length >= 2 && mk.every(x => x.st === 'new1') && !!k && /^Changed in AL1$/i.test(k.text) && !pick, 'the member sees the issued AL1: each change newest, its key and signers, no working-draft picker', { marks: mk.map(x => x.key + ' ' + x.st + ' ' + x.deco + ' ' + (x.after ? x.after.c : '')), key: k && k.text, picker: pick, signed })
  await L.pic(p, `${TAG}-12-member-dayhead`, `${vd} .alkey`, SIZE === 'P' ? 140 : 160)
  await L.pic(p, `${TAG}-12-member-time`, `${vd} [data-txt="${tkey[0]}"]`, 60)
})
L.log('errors:', JSON.stringify(p.errs))
L.check(`${TAG}-errors`, p.errs.length === 0, 'no page error, console error or 4xx', p.errs)
L.saveResults(process.env.ALW_RES)
await b.close()
