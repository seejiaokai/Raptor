/* a7: every way out, one change made */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
const change = async k => { await k.type('event-text', 'camp') }
const state = async k => `tab ${await k.p.evaluate(() => document.querySelector('[data-testid="month-strip"] .on, [data-testid="month-strip"] [aria-pressed="true"], [data-testid="month-strip"] [aria-current]')?.textContent)} | VIEW ${await k.L('war-picker').evaluate(e => e.selectedOptions[0].textContent).catch(() => '-')} | user ${await k.p.evaluate(() => document.querySelector('#roleBadge')?.textContent?.trim())} | squadron ${await k.p.evaluate(() => document.querySelector('#sqnMenuBtn')?.innerText?.replace(/\s+/g, ' '))}`
/* the way; Keep editing; the way; Escape; the way, a press beside; the way; Discard */
const through = async (k, H, name, way) => {
  const at = await state(k); await way(); await k.pic(name + '-asked'); const q = await H.snap(name); if (q === 'NO QUESTION') { k.say('!! no question at', name); return }
  k.say('   grid meanwhile', await k.grid(), '| same place', (await state(k)) === at)
  await H.keep(); k.say('   kept: keys', await k.keys(), '| up', await k.up()); await H.ev('   kept')
  await way(); await H.snap('   again'); await k.key('Escape', 400); k.say('   Escape: keys', await k.keys(), '| up', await k.up()); await H.ev('   Escape')
  await way(); const b = await k.L('discard-card').boundingBox(), y = b.y > 120 ? b.y - 30 : b.y + b.height + 30; await k.raw(b.x + b.width / 2, y); await k.wait(400); k.say('   a press beside the question:', await k.up())
  await H.drop(name + '-discarded', 900); await H.snap('   Discard'); k.say('   then', await state(k), '| grid', await k.grid())
}
const group = (name, S, ways, prep) => [name, S, async k => { const H = h(k); await (prep || (() => k.camp()))(k, H)
  for (const [n, way, after] of ways(k, H)) { if (!(await k.up()).includes('event-sheet')) { await k.open(14); await change(k) } try { await through(k, H, n, way) } catch (e) { k.say('!! way stopped', n, String(e).slice(0, 200)); await k.pic('way-stopped') } if (after) await after() ; for (let i = 0; i < 3 && (await k.up()).length && !(await k.up()).includes('event-sheet'); i++) await k.key('Escape') }
}]
const jobs = [
  group('a7a1', 'P', k => [['x', () => k.press('event-cancel', 500)], ['escape', () => k.key('Escape', 500)], ['gridday', () => k.poke('cell-ammo-2026-07-15', 600)], ['view', () => k.poke('war-picker', 600)], ['month', () => k.poke('month-MAR', 800), () => k.press('month-JUL', 1000)]]),
  group('a7a2', 'P', k => [['gear', () => k.poke('settings-open', 700), async () => { for (let i = 0; i < 2; i++) await k.key('Escape') }], ['approvals', () => k.poke('lw-tab-approvals', 800), async () => { await k.press('lw-tab-grid', 900); await k.press('month-JUL', 900) }], ['menu', () => k.poke('#burger', 700), async () => { if (await k.has('#drawer [data-page="leavewar"]')) await k.press('#drawer [data-page="leavewar"]', 900) }], ['bell', () => k.poke('#notifyBell', 700), async () => { await k.key('Escape') }]]),
  ['a7a-undo', 'P', async k => { const H = h(k); await k.camp(); await k.make(15, 'Visit', 'free'); await k.open(14); await change(k); await H.arrows('before'); await through(k, H, 'undo', () => k.press('#undoBtn', 500)); k.say('note', await k.note()); await H.arrows('after')
    await k.open(14); await change(k); await through(k, H, 'redo', () => k.press('#redoBtn', 500)); k.say('note', await k.note()); await H.arrows('after') }],
  ['a7a-desk', 'D', async k => { const H = h(k); await k.camp()
    for (const [n, way] of [['x', () => k.press('event-cancel', 500)], ['escape', () => k.key('Escape', 500)], ['grid', () => k.poke('cell-ammo-2026-07-15', 500)], ['topbar', () => k.poke('#topnav [data-page="inputs"]', 500)], ['view', () => k.poke('war-picker', 500)]]) { await k.open(14); await change(k); await through(k, H, n, way) }
    await k.open(14); await change(k); await k.key('Enter'); await H.snap('Enter in Name'); await H.ev('Enter'); k.say('grid', await k.grid()); await H.arrows('Enter')
    const t = []; for (let i = 0; i < 25; i++) { await k.key('Tab', 60); t.push(await k.keys()) } k.say('25 Tabs', t); await k.pic('tabs'); await H.snap('after Tabs')
  }],
  ['a7b', 'P', async k => { const H = h(k); await k.war(null); await H.view('JAN - DEC 27'); await k.press('month-JAN', 1000); await k.press('event-0-2027-01-12', 900); await k.press('event-other', 300); await k.type('event-text', 'Trip'); await k.press('event-tag-free', 300); await k.press('event-apply', 900); k.say('Jan 27', await k.grid('2027-01')); await H.view('JAN - DEC 26'); await k.press('month-JUL', 1000); await k.press('event-0-2026-07-14', 900); await k.press('event-other', 300); await k.type('event-text', 'Camp')
    const way = () => k.press('#undoBtn', 700); await way(); await k.pic('asked'); await H.snap('Undo'); k.say(await state(k)); await H.keep(); await H.ev('kept'); k.say(await state(k), 'keys', await k.keys()); await way(); await k.key('Escape', 400); await H.ev('Escape'); await way(); await H.drop('discarded', 1200); await H.snap('Discard'); k.say(await state(k), 'note', await k.note()); k.say('Jan 27', await k.grid('2027-01')); await H.arrows('end') }],
  ['a7d', 'P', async k => { const H = h(k); await k.camp(); await k.press('cell-ammo-2026-07-22', 900); await k.pic('bid'); await k.press('bid-LL', 900); k.say(await k.up(), await k.note()); for (let i = 0; i < 2 && await k.has('bid-LL'); i++) await k.key('Escape'); await H.arrows('bid'); k.say('cell', await k.text('cell-ammo-2026-07-22')); await k.pic('bid-made'); await k.open(14); await change(k); await k.press('#undoBtn', 900, 'undo'); await H.snap('Undo of the leave'); await H.ev('event'); k.say('cell', await k.text('cell-ammo-2026-07-22')); k.say('note', await k.note()); await H.arrows('end') }],
]
for (const S of ['P', 'L']) {
  const P = S === 'P'
  jobs.push(['a7c-logout', S, async k => { const H = h(k); await k.camp(); await k.away(); const way = async () => { if (P) { if (!await k.has('#drawerLogout')) await k.press('#burger', 600); await k.press('#drawerLogout', 800) } else await k.press('#logout', 800) }; await cway(k, H, 'logout', way) ; k.say('signed out?', await k.has('#luser')); await k.p.fill('#luser', 'ad').catch(() => {}) }])
  jobs.push(['a7c-149', S, async k => { const H = h(k); await k.camp(); await k.away(); const way = async () => { if (P) { if (!await k.has('#drawerSqnBtn')) await k.press('#burger', 600); if (!await k.has('#drawerSqnList .sqm-row:has-text("149")')) await k.press('#drawerSqnBtn', 500); await k.press('#drawerSqnList .sqm-row:has-text("149")', 900) } else { if (!await k.has('#sqnMenu .sqm-row:has-text("149")')) await k.press('#sqnMenuBtn', 500); await k.press('#sqnMenu .sqm-row:has-text("149")', 900) } }; await cway(k, H, '149', way) }])
  jobs.push(['a7c-member', S, async k => { const H = h(k); await k.camp(); await k.away(); const way = async () => { if (P) { if (!await k.has('#drawerRole')) await k.press('#burger', 600); await k.press('#drawerRole', 900) } else await k.press('#roleBadge', 900) }; await cway(k, H, 'member', way) }])
  jobs.push(['a7c-quiet', S, async k => { const H = h(k); await k.camp(); await k.away(); await k.page('quals'); await H.snap('Quals'); await k.press('#notifyBell', 700, 'bell'); await H.snap('bell'); k.say('bell list', await k.has('bell-list')); await k.press('#notifyBell', 600); if (await k.has('bell-list')) await k.key('Escape'); await H.snap('bell shut'); await k.page('leavewar'); await H.snap('back'); await H.ev('back'); await k.pic('back') }])
}
/* a way out from another page: kept, Escape, a press beside, Discard */
async function cway(k, H, name, way) {
  await way(); await k.pic(name + '-asked'); await H.snap(name); k.say(await state(k)); await H.keep(); k.say('   kept: keys', await k.keys(), await k.up(), await state(k)); await k.pic('kept'); await H.ev('   kept')
  await way(); await H.snap('   again'); await k.key('Escape', 500); k.say('   Escape: keys', await k.keys(), await k.up()); await H.ev('   Escape'); await way(); const b = await k.L('discard-card').boundingBox(); await k.raw(b.x + b.width / 2, b.y + b.height + 40); await k.wait(400); k.say('   beside:', await k.up()); await H.drop(name + '-discarded', 1500); await H.snap('   Discard'); k.say('   then', await state(k))
}
await run(jobs)
