import * as L from './lib.mjs'
const [w, tag = 'now'] = process.argv.slice(2)
L.begin(`s18-${w}-${tag}`)
await L.base()
const V = '#eWeek [data-itline="0|0|0"]', B = '#schedBoard [data-itline="0|0|0"]'
const bd = p => p.evaluate(() => { const s = document.querySelector('#schedBoard'); return (s.querySelector('.sbday.on')?.innerText || s.innerText.slice(0, 11)).split(String.fromCharCode(10)).join(' ') + ' ' + [...s.querySelectorAll('[data-itline]')].slice(0, 2).map(e => e.innerText).join(' / ') })
const done = async p => { await L.at(p, '#sbDone').click(); await p.waitForTimeout(500) }
const desk = {
  chip: [V, p => L.at(p, '#page-editsched [data-wk="13/07/2026"]').click(), p => L.mon(p), /Jul 13/],
  prev: [V, p => L.at(p, '#weekPrev').click(), p => L.mon(p), /Jul 13/],
  boardday: [B, async p => { await L.at(p, '#schedBoard [data-sbtab="1"]').click() }, bd, /^Tue 21/, 1],
  boardweek: [B, async p => { await L.at(p, '#schedBoard [data-sbweek="-1"]').click() }, bd, /^Mon 13 09:40H/, 1],
  undo: [V, p => L.at(p, '#undoBtn').click(), p => L.lines(p), /05:40H/],
  logout: [V, p => L.at(p, '#logout').click(), p => p.locator('#luser').isVisible(), /true/],
}
const phone = {
  cal: [V, async p => { await L.at(p, '#page-editsched .filt-cal, #page-editsched .wk-cal').tap(); await p.waitForTimeout(450); await L.at(p, '[data-testid="wcal-day-2026-07-13"]').tap() }, p => L.mon(p), /Jul 13/],
  pboardday: [B, async p => { await L.at(p, '#sbPrevDay').tap() }, bd, /^Sun( Jul)? 19/, 1],
  plogout: [V, async p => { await L.at(p, '#burger').tap(); await p.waitForTimeout(400); await L.at(p, '#drawerLogout').tap() }, p => p.locator('#luser').isVisible(), /true/],
  pundo: [V, p => L.at(p, '#undoBtn').tap(), p => L.lines(p), /05:40H/],
}
const go = (n, [sel, press, read, want, brd], ph) => L.one(n, async p => {
  await L.toDate(p, '2026-07-20'); if (n.endsWith('undo')) { /* something of his own to take back first */ await L.type(p, '#eWeek [data-itline="0|0|1"]', 'RU IN TIME 0530'); await p.keyboard.press('Tab'); await p.waitForTimeout(400) }
  if (brd) { const d = L.at(p, '#eWeek [data-sbday="0"]'); if (ph) await d.tap(); else await d.click(); await p.waitForTimeout(600) }
  await L.type(p, sel, 'VL IN TIME 0500'); await L.pic(p, n + '-held'); await press(p); await p.waitForTimeout(900); const s = JSON.stringify(await read(p)); L.check(want.test(typeof (await read(p)) === 'string' ? await read(p) : s), 'one press did it', s); await L.pic(p, n + '-pressed')
  if (n.endsWith('logout')) { await L.login(p); await L.go(p, 'editsched') } if (brd) await done(p)
  const r = await L.both(p, n, { reloadToo: n === 'chip' || n.endsWith('logout') }); const undo = n.endsWith('undo')
  L.check(!r['13'].length && r.kept !== false && (undo ? true : L.itOnly(r['20']).length === 1 && r['20'][0].includes('VL IN TIME 05:00')), 'on 20 Jul alone', { 20: r['20'], 13: r['13'], h: undo ? r.h['20'] : '' })
}, { phone: !!ph })
if (w === 'member') await L.one('Ranger', async p => {
  L.log('   pages', await p.evaluate(() => [...document.querySelectorAll('#drawer [data-page]')].map(e => e.dataset.page))); const B0 = {}
  await L.toDate(p, '2026-07-20'); B0.a = await L.snap(p); const c = p.locator('#vWeek .day[data-day="0"]').getByText('05:40H').first(); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await c.tap(); await p.waitForTimeout(400); L.check(await L.caret(p) === 'none', 'no caret', await L.caret(p)); await L.pic(p, 'tapped')
  await p.keyboard.type('X'); await L.swipe(p, 'back'); L.log('   on', await L.mon(p)); await L.pic(p, 'crossed'); L.check(/Jul 13/.test(await L.mon(p)), 'the swipe crossed', await L.mon(p)); const s = () => p.evaluate(() => document.querySelector('#vWeek').innerText); const t13 = await s(); L.check(/09:40H/.test(t13) && !t13.includes('X IN TIME'), '13 Jul as it was', t13.match(/09:40H[^+]*/)?.[0].slice(0, 40))
  await L.swipe(p, 'on'); await L.swipe(p, 'on'); for (let i = 0; i < 7 && !/Jul 20/.test(await L.mon(p)); i++) await L.swipe(p, 'on'); L.log('   back on', await L.mon(p)); const d = L.diff(B0.a, await L.snap(p)); L.check(!d.length, '20 Jul unchanged', d); L.log('   changes clock there', await p.locator('#histBtn').filter({ visible: true }).count(), 'saved weeks', await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes('weeks/')))); L.log('   errors', p.errs)
}, { phone: true, who: 'user', page: null })
else if (desk[w]) await go(w, desk[w], 0); else await go(w, phone[w], 1)
await L.closeAll()
