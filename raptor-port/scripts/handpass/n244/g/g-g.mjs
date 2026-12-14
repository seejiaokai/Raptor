// g-g v1 - walker G, "if time": F98 - the Leave War and Admin -> Users printed (Chromium's print look, emulated print media,
// and a PDF made by the browser) with the old store's stored nones (Outlaw, Widget ahead; Comet passed), Cinch's Overseas,
// plus a SANS (Ridge) and a Delete (Ranger) posting ahead made by presses. WebKit's print is not drivable here.
import * as G from './g-lib.mjs'
import { resolve } from 'node:path'
const { say, sleep, TT, J } = G
say('g-g v1')
const s = await G.open('oldnone2'); await G.signIn(s, 'ad'); const o = {}
const post = async (cs, outcome, iso) => { await G.oneDay(s, cs, '2026-12-10'); if (outcome !== 'overseas') await G.pressAt(s, TT('po-' + outcome), 500); await G.pickDate(s, TT('po-date'), iso); await G.pressAt(s, TT('po-confirm'), 900); if (await G.boxOf(s, TT('po-delete-go'))) await G.pressAt(s, TT('po-delete-go'), 900); if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(300) } }
await post('Ridge', 'sans', '2027-01-12'); await post('Ranger', 'delete', '2027-01-14')
await G.users(s); o.users = G.compact(await G.map(s)).slice(0, 500)
await s.page.emulateMedia({ media: 'print' }); await sleep(600)
await G.shot(s, 'F98-1-users-print-media')
await s.page.pdf({ path: resolve(G.TMP, 'F98-users.pdf'), printBackground: true }).then(() => o.usersPdf = 'made').catch(e => o.usersPdf = String(e).slice(0, 120))
await s.page.emulateMedia({ media: 'screen' })
await G.lw(s); await G.period(s, '2027-01-12'); await sleep(800)
await s.page.emulateMedia({ media: 'print' }); await sleep(600)
await G.shot(s, 'F98-2-leavewar-print-media')
await s.page.pdf({ path: resolve(G.TMP, 'F98-leavewar.pdf'), printBackground: true, landscape: true }).then(() => o.lwPdf = 'made').catch(e => o.lwPdf = String(e).slice(0, 120))
await s.page.emulateMedia({ media: 'screen' })
G.row('F98 print (if time)', 'CHECK', { ...o, errs: s.errs }, ['F98-1-users-print-media.png', 'F98-2-leavewar-print-media.png'])
G.dump('g-g.json')
await G.done(s); await G.closeAll()
