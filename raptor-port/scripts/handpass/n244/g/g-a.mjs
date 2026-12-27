// g-a v1 - walker G: G1 (F16 the old store still reads everywhere), G9 (F47 a stored none inside a fold), G2 (F17, F18,
// A7's first part: the existing sheet on Outlaw's stored none, date ahead). World: the OLD build's store (oldnone2.json),
// laid into the NEW build. Saber (master admin). Every press at the part's middle.
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say("g-a v2 (ONLY=g2 runs G2 alone)")
const s = await G.open('oldnone2')
const P = s.page
await G.signIn(s, 'ad')
const pages = await P.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].map(a => a.dataset.page + '=' + a.textContent.trim()))
say('pages', pages.join(' '))
if (process.env.ONLY !== "g2") {
// ---- G1: every page reads
const seen = {}
await G.users(s)
seen.users142 = G.compact(await G.map(s)); seen.outlawTag = await G.tagOf(s, 'casper'); seen.widgetTag = await G.tagOf(s, 'gizmo'); seen.cometTag = await G.tagOf(s, 'beams')
say('users142', seen.users142, seen.outlawTag, seen.widgetTag, seen.cometTag)
await G.shot(s, 'G1-1-users142-top')
// the Outgoing part brought to the screen
const og = await G.boxOf(s, '#accOutHead')
if (og) { await P.locator('#accOutHead').scrollIntoViewIfNeeded(); await sleep(400); const b = await G.boxOf(s, '#accOutList') || og; await G.shot(s, 'G1-2-users142-outgoing', { x: 0, y: Math.max(0, (await G.boxOf(s, '#accOutHead')).y - 10), w: 1536, h: Math.min(460, (b.h || 40) + 80) }) }
// G9: 149's fold from 142
const f = await G.openFold(s, 149)
if (f) { await sleep(500); seen.fold149 = await G.foldRead(s, f); seen.falconFoldTag = await G.tagOf(s, 'fal9'); say('fold149', J(seen.fold149)); const fb = await G.boxOf(s, `#page-admin [data-fold="${f}"]`); await G.shot(s, 'G9-1-fold149-from142', { x: 0, y: fb.y - 6, w: 1536, h: 600 }) }
await G.adminCat(s, 'Squadrons'); await sleep(600)
seen.squadrons = await P.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /\d+ (people|person)/.test(e.textContent)).map(e => e.parentElement.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))
say('squadrons', seen.squadrons); await G.shot(s, 'G1-3-squadrons')
// Leave War grid: the four men's rows and their posting days
await G.lw(s)
seen.lwRows = await P.evaluate(() => ['casper', 'beams', 'gizmo'].map(id => { const r = document.querySelector(`[data-testid="person-${id}"]`); return id + ':' + (r ? (r.getBoundingClientRect().width > 1 ? 'shown' : 'hidden') + ' ' + r.textContent.trim() : 'no row') }))
say('lw rows', seen.lwRows); await G.shot(s, 'G1-4-lw-142')
for (const pg of ['quals', 'editsched', 'viewsched']) {
  if (!pages.some(p => p.startsWith(pg + '='))) continue
  await G.go(s, pg); await sleep(1200); await G.shot(s, `G1-5-${pg}`)
  seen[pg] = await P.evaluate(() => ['Outlaw', 'Comet', 'Widget'].map(cs => cs + ':' + [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.textContent.trim() === cs && e.getBoundingClientRect().width > 1).length))
  say(pg, seen[pg])
}
// 149's own page (Falcon), then reload and look again
await G.pick(s, 149); await G.users(s)
seen.users149 = G.compact(await G.map(s)); seen.falconOwnTag = await G.tagOf(s, 'fal9'); say('users149', seen.users149, seen.falconOwnTag)
if (await G.boxOf(s, '#accOutHead')) { await P.locator('#accOutHead').scrollIntoViewIfNeeded(); await sleep(400); const h = await G.boxOf(s, '#accOutHead'); await G.shot(s, 'G9-2-users149-own-outgoing', { x: 0, y: h.y - 10, w: 1536, h: 200 }) }
await P.reload(); await sleep(2500)
if (await G.boxOf(s, '#luser')) await G.signIn(s, 'ad')
await G.users(s); seen.afterReload = G.compact(await G.map(s)); say('after reload', seen.afterReload)
G.row('G1 / F16 the old store still reads', s.errs.length ? 'FAIL' : 'CHECK', { seen, errs: s.errs }, ['G1-1-users142-top.png', 'G1-2-users142-outgoing.png', 'G1-3-squadrons.png', 'G1-4-lw-142.png'])
G.row('G9 / F47 stored none in a fold', 'CHECK', { fold: seen.fold149, falconFoldTag: seen.falconFoldTag, falconOwnTag: seen.falconOwnTag }, ['G9-1-fold149-from142.png', 'G9-2-users149-own-outgoing.png'])
}
// ---- G2: Outlaw's existing sheet (142)
if (process.env.ONLY !== 'g2') await G.pick(s, 142)
const d = await G.dayOf(s, 'Outlaw', '2027-01-20')
const kind = await G.sheetOpen(s)
const g2 = { kind, open: await G.sheet(s, 'exist') }
say('G2 open', J(g2)); await G.shot(s, 'G2-1-outlaw-sheet-none', await G.sheetBox(s))
// move PO from to 27 Jan 27
await G.pickDate(s, TT('postout-date'), '2027-01-27')
g2.afterMove = await G.sheet(s, 'exist'); say('G2 after move', J(g2.afterMove)); await G.shot(s, 'G2-2-date-moved-refused', await G.sheetBox(s))
// L16: the same refused date again
await G.pickDate(s, TT('postout-date'), '2027-01-27')
g2.sameAgain = await G.sheet(s, 'exist'); say('G2 same again', J(g2.sameAgain)); await G.shot(s, 'G2-3-same-date-again', await G.sheetBox(s))
// the standing date picked
await G.pickDate(s, TT('postout-date'), '2027-01-20')
g2.standing = await G.sheet(s, 'exist'); say('G2 standing', J(g2.standing)); await G.shot(s, 'G2-4-standing-date-picked', await G.sheetBox(s))
// back to a refused date so the sentence shows, then F18: Overseas tapped
await G.pickDate(s, TT('postout-date'), '2027-01-27')
g2.refusedAgain = await G.sheet(s, 'exist')
await G.pressAt(s, TT('postout-overseas'), 900)
g2.overseas = await G.sheet(s, 'exist'); say('G2 overseas', J(g2.overseas)); await G.shot(s, 'G2-5-overseas-picked', await G.sheetBox(s))
await G.pressAt(s, TT('postout-overseas'), 900)
g2.overseas2 = await G.sheet(s, 'exist'); say('G2 overseas again', J(g2.overseas2)); await G.shot(s, 'G2-6-overseas-tapped-again', await G.sheetBox(s))
// close (its own X) and reopen
await G.pressAt(s, TT('postout-cancel'), 700)
const reopened = await G.dayOf(s, 'Outlaw', '2027-01-20')
g2.reopen = { kind: await G.sheetOpen(s), sheet: await G.sheet(s, 'exist') }; say('G2 reopen', J(g2.reopen)); await G.shot(s, 'G2-7-reopened', await G.sheetBox(s))
// keys on the lit chip (S6): Space then Enter
await P.focus(TT('postout-overseas')).catch(() => {}); await P.keyboard.press('Space'); await sleep(500); await P.keyboard.press('Enter'); await sleep(500)
g2.keys = await G.sheet(s, 'exist'); say('G2 keys', J(g2.keys))
await G.pressAt(s, TT('postout-cancel'), 700)
// reload: the saved posting
await P.reload(); await sleep(2500); if (await G.boxOf(s, '#luser')) await G.signIn(s, 'ad')
await G.users(s)
g2.tagAfterReload = await G.tagOf(s, 'casper'); say('G2 tag after reload', g2.tagAfterReload)
await G.dayOf(s, 'Outlaw', '2027-01-20'); g2.reload = { kind: await G.sheetOpen(s), sheet: await G.sheet(s, 'exist') }; say('G2 after reload', J(g2.reload)); await G.shot(s, 'G2-8-after-reload', await G.sheetBox(s))
G.row('G2 / F17 F18 A7(first) Outlaw stored none', 'CHECK', g2, ['G2-1-outlaw-sheet-none.png', 'G2-2-date-moved-refused.png', 'G2-3-same-date-again.png', 'G2-4-standing-date-picked.png', 'G2-5-overseas-picked.png', 'G2-6-overseas-tapped-again.png', 'G2-7-reopened.png', 'G2-8-after-reload.png'])
say('errs', s.errs)
G.dump('g-a.json')
await G.done(s); await G.closeAll()
