// k-day v1 - the cards that need the day to pass: 77, 78 and 84. The day passing is Playwright's clock moved with the page
// open (walker E's stand-in, named so on each card); every posting is made by presses on the Leave War's posting sheet.
//   77 - Kestrel (149's only admin) posts himself out of 149, Overseas Sqn, 16 Jul 27; the day moved to 16 Jul 27: the
//        posting waits (he is the last admin). Saber reads Admin -> Squadrons' 149 line and 142's fold of 149.
//   78 - Kestrel posts Harrier (149's pilot) out of 149 with no outcome picked, 16 Jul 27; the day moved: Hunter (142's
//        admin) opens "149" at the foot of 142's Users: as built, and with the tag 149's own page draws for Harrier copied
//        whole onto his fold row (drawn by script - not built). His PC and his iPhone (the phone lays the desk's world, the
//        clock installed at 16 Jul 27).
//   84 - Hunter on 142's Users, jump142; the day moved to 14 Dec 26 (Basher joins): "Incoming" leaves the list under Users
//        and the three entries below it move up.
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-day.mjs [77,78,84]   (from raptor-port/, under the checks lock)
import { writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, adminCat, pick, press, sleep, say, fact, ring, unmark, shot, boxOf, vis, heads, postOut, sgToday, moveDay, foldUnit, TMP } from './k-lib.mjs'
const WHICH = (process.argv[2] || '77,78,84').split(',')
const TODAY = sgToday()
const JUL16 = '2027-07-15T16:00:01Z' // 00:00:01 of 16 Jul 27 in Singapore
const union = bs => { bs = bs.filter(Boolean); const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y)); return { x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y } }
const rowBox = (s, cs, within) => s.page.evaluate(([cs, within]) => {
  const r = [...document.querySelectorAll(within + ' .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs && r.getBoundingClientRect().height > 1)
  if (!r) return null; const b = r.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, pid: r.dataset.person, text: r.textContent.replace(/\s+/g, ' ').trim() }
}, [cs, within])
async function openFold(s, num) {
  const u = await foldUnit(s, num)
  await press(s, `#page-admin [data-fold="${u}"]`, 900)
  return u
}
const sqLines = s => s.page.evaluate(() => (document.querySelector('#sqList')?.innerText || '').replace(/\n+/g, ' | '))

if (WHICH.includes('77')) {
  const s = await open('cards', { size: 'desk', clock: new Date() })
  try {
    await signIn(s, 'ad9')
    const po = await postOut(s, 'Kestrel', 'overseas', '2027-07-16', TODAY)
    await signOut(s)
    await moveDay(s, JUL16); await s.page.reload(); await s.page.waitForSelector('#luser'); await sleep(800)
    await signIn(s, 'ad9'); await pick(s, 149).catch(() => {}); await users(s); await sleep(900)
    const own = await rowBox(s, 'Kestrel', '[data-testid="acc-groups"]')
    say('  149 own heads', JSON.stringify(await heads(s)), 'Kestrel', JSON.stringify(own))
    if (own) { await s.page.evaluate(y => window.scrollBy(0, y - 260), own.y); await sleep(600) }
    const own2 = await rowBox(s, 'Kestrel', '[data-testid="acc-groups"]')
    if (own2) await ring(s, own2)
    await shot(s, 'held-source-149-d', own2 ? { x: own2.x - 20, y: own2.y - 120, w: own2.w + 40, h: own2.h + 200 } : null)
    await unmark(s); await signOut(s)
    await signIn(s, 'ad'); await adminCat(s, 'Squadrons'); await sleep(900)
    const sq = await sqLines(s)
    const list = await boxOf(s, '#sqList')
    /* 149's line: the smallest box in the list whose words start "149" and name its people */
    const line149 = await s.page.evaluate(() => {
      const es = [...document.querySelectorAll('#sqList *')].filter(e => { const t = e.textContent.trim(); const r = e.getBoundingClientRect(); return t.startsWith('149') && /people|person/.test(t) && r.height > 20 })
      es.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height)
      const e = es[0]; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }
    })
    if (line149) await ring(s, line149)
    await shot(s, 'held-squadrons-d', line149 ? { x: line149.x - 6, y: line149.y - 14, w: Math.min(line149.w, 620) + 12, h: line149.h + 28 } : null)
    await unmark(s)
    await pick(s, 142); await users(s); await sleep(900)
    const hs = await heads(s)
    await openFold(s, 149); await sleep(700)
    const fold = await boxOf(s, `#page-admin [data-fold="${await foldUnit(s, 149)}"]`)
    const k = await rowBox(s, 'Kestrel', '[data-testid="acc-folds"]')
    if (fold) { await s.page.evaluate(y => window.scrollBy(0, y - 140), fold.y); await sleep(600) }
    const fold2 = await boxOf(s, `#page-admin [data-fold="${await foldUnit(s, 149)}"]`)
    const k2 = await rowBox(s, 'Kestrel', '[data-testid="acc-folds"]')
    if (fold2) await ring(s, fold2)
    if (k2) await ring(s, k2)
    await shot(s, 'held-fold-142-d', fold2 ? { x: fold2.x - 20, y: fold2.y - 20, w: (k2 ? k2.w : 600) + 40, h: Math.min(600, (k2 ? k2.y + k2.h : fold2.y + 400) - fold2.y + 60) } : null)
    await unmark(s)
    fact('held', { world: 'cards', day: '16 Jul 27 (the clock moved - a stand-in)', posting: po, own149: own, squadrons: sq, heads142: hs, kestrelInFold: k, errs: s.errs })
  } finally { await done(s) }
}

if (WHICH.includes('78')) {
  const s = await open('cards', { size: 'desk', clock: new Date() })
  let saved = null, tagText = null, tagHtml = null
  try {
    await signIn(s, 'ad9')
    const po = await postOut(s, 'Harrier', null, '2027-07-16', TODAY)
    await signOut(s)
    await moveDay(s, JUL16); await s.page.reload(); await s.page.waitForSelector('#luser'); await sleep(800)
    await signIn(s, 'ad9'); await users(s); await sleep(900)
    const own = await rowBox(s, 'Harrier', '[data-testid="acc-groups"]')
    const tag = await s.page.evaluate(pid => { const t = document.querySelector(`[data-testid="po-tag-${pid}"]`); return t ? { text: t.textContent, html: t.outerHTML, cls: t.className } : null }, own?.pid)
    tagText = tag?.text; tagHtml = tag?.html
    say('  149 own heads', JSON.stringify(await heads(s)), 'Harrier', JSON.stringify(own), 'tag', JSON.stringify(tag))
    if (own) { await s.page.evaluate(y => window.scrollBy(0, y - 260), own.y); await sleep(600) }
    const own2 = await rowBox(s, 'Harrier', '[data-testid="acc-groups"]')
    if (own2) await ring(s, own2)
    await shot(s, 'c76-source-149-d', own2 ? { x: own2.x - 20, y: own2.y - 120, w: own2.w + 40, h: own2.h + 200 } : null)
    await unmark(s); await signOut(s)
    saved = await s.ctx.storageState(); writeFileSync(resolve(TMP, 'world78.json'), JSON.stringify(saved))
    await signIn(s, 'ad2'); await users(s); await sleep(900)
    const hs = await heads(s)
    const u = await openFold(s, 149); await sleep(700)
    const fold = await boxOf(s, `#page-admin [data-fold="${u}"]`)
    if (fold) { await s.page.evaluate(y => window.scrollBy(0, y - 140), fold.y); await sleep(600) }
    const f2 = await boxOf(s, `#page-admin [data-fold="${u}"]`)
    const h = await rowBox(s, 'Harrier', '[data-testid="acc-folds"]')
    const names = await s.page.evaluate(u => [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row[data-person] .acc-name`)].map(e => e.childNodes[0]?.textContent?.trim()), u)
    const clip = f2 && h ? { x: f2.x - 20, y: f2.y - 20, w: (h ? h.w : 600) + 40, h: h.y + h.h - f2.y + 140 } : null
    await ring(s, f2); if (h) await ring(s, h)
    await shot(s, 'c76-asbuilt-d', clip)
    await unmark(s)
    /* the recommended look: the tag his own squadron's page draws, copied whole onto his fold row */
    const put = await s.page.evaluate(([pid, html]) => {
      const row = document.querySelector(`#page-admin [data-testid="acc-folds"] .acc-row[data-person="${pid}"]`)
      const sub = row?.querySelector('.od-ssub'); if (!sub || !html) return false
      const t = document.createElement('template'); t.innerHTML = html.trim(); const tag = t.content.firstChild
      const you = sub.querySelector('.acc-tag.you'); sub.insertBefore(tag, you || null); return true
    }, [h?.pid, tagHtml])
    const h2 = await rowBox(s, 'Harrier', '[data-testid="acc-folds"]')
    await ring(s, f2); if (h2) await ring(s, h2)
    await shot(s, 'c76-rec-d', clip)
    await unmark(s)
    fact('c76-d', { world: 'cards', day: '16 Jul 27 (the clock moved - a stand-in)', posting: po, own149: own, tag, heads142: hs, foldNames: names, harrierInFold: h, injected: put, errs: s.errs })
  } finally { await done(s) }
  /* his iPhone: the desk's world, the clock at 16 Jul 27 */
  const p = await open(saved, { size: 'phone', clock: new Date(JUL16) })
  try {
    await signIn(p, 'ad2'); await users(p); await sleep(900)
    const u = await openFold(p, 149); await sleep(700)
    const h = await rowBox(p, 'Harrier', '[data-testid="acc-folds"]')
    if (h) { await p.page.evaluate(y => window.scrollBy(0, y - 360), h.y); await sleep(700) }
    const f2 = await boxOf(p, `#page-admin [data-fold="${u}"]`)
    const h1 = await rowBox(p, 'Harrier', '[data-testid="acc-folds"]')
    if (h1) await ring(p, h1)
    await shot(p, 'c76-asbuilt-p', { x: 0, y: 0, w: 402, h: 620 }, 0)
    await unmark(p)
    await p.page.evaluate(([pid, html]) => {
      const row = document.querySelector(`#page-admin [data-testid="acc-folds"] .acc-row[data-person="${pid}"]`)
      const sub = row?.querySelector('.od-ssub'); if (!sub || !html) return false
      const t = document.createElement('template'); t.innerHTML = html.trim(); sub.insertBefore(t.content.firstChild, sub.querySelector('.acc-tag.you') || null); return true
    }, [h1?.pid, tagHtml])
    const h3 = await rowBox(p, 'Harrier', '[data-testid="acc-folds"]')
    if (h3) await ring(p, h3)
    await shot(p, 'c76-rec-p', { x: 0, y: 0, w: 402, h: 620 }, 0)
    await unmark(p)
    fact('c76-p', { fold: f2, harrier: h1, after: h3, errs: p.errs })
  } finally { await done(p) }
}

if (WHICH.includes('84')) {
  const s = await open('jump142', { size: 'desk', clock: new Date() })
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(900)
    const ents = async () => union(await Promise.all(['Squadrons', 'Squadron config', 'Data'].map(l => s.page.evaluate(l => { const e = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim().startsWith(l)); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, l))))
    const col = await boxOf(s, '#page-admin .adm-cats, #page-admin nav, #page-admin .adm-side')
    const a = await ents()
    const clip = { x: 300, y: 90, w: 480, h: 640 }
    await ring(s, a)
    await shot(s, 'moved-before-d', clip, 0)
    await unmark(s)
    await moveDay(s, '2026-12-13T16:00:01Z')
    const b = await ents()
    await ring(s, b)
    await shot(s, 'moved-after-d', clip, 0)
    await unmark(s)
    fact('moved', { world: 'jump142', who: 'Hunter', day: '14 Dec 26 (the clock moved - a stand-in)', before: a, after: b, moved: Math.round(a.y - b.y), col, heads: await heads(s), errs: s.errs })
  } finally { await done(s) }
}
await closeAll()
