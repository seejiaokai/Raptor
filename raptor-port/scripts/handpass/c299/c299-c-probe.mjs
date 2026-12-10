// c299-c-probe v2 (Walker C) — the phone's member-view switch there and back. --size p
import { L, mk, SIZE, topbar } from './c299-c-setup.mjs'
L.lot('probe-' + SIZE, 'v2')
const { s } = await mk()
await L.as(s, 'ad')
const tg = async name => { await L.press(s, '#burger', name && name + '-menu', 700); const t = await s.page.evaluate(() => document.getElementById('drawerRole')?.textContent); L.say('  drawerRole text:', t); await L.press(s, '#drawerRole', name, 1000) }
await tg('to-member')
L.say('  after to-member', await L.where(s), await topbar(s), 'bell', await L.bellSel(s))
await L.shot(s, 'member-home')
await tg('to-admin')
L.say('  after to-admin', await L.where(s), await topbar(s), 'bell', await L.bellSel(s))
await L.shot(s, 'admin-home')
await L.go(s, 'admin'); L.say('  admin', await L.where(s))
await L.shot(s, 'admin-page')
await L.finish()
