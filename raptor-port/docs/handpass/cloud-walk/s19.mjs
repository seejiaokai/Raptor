import * as L from './lib.mjs'
const w = process.argv[2]
L.begin('s19-' + w)
const B = await L.base(), WK = { 'Jul 6': '6', 'Jul 13': '13', 'Jul 20': '20', 'Jul 27': '27' }
const phone = w === 'phone', exp = { 6: {}, 13: {}, 20: {}, 27: {} }
const wk = async p => WK[(await L.mon(p)).match(/Jul \d+/)?.[0]]
const bare = o => Object.fromEntries(Object.entries(o).filter(([k]) => !/^day\d/.test(k)))
const board = async (p, di = 0) => { const d = L.at(p, `#eWeek [data-sbday="${di}"]`); if (phone) await d.tap(); else await d.click(); await p.waitForTimeout(600) }
const back0 = async p => { for (let i = 0; i < 9 && !(await p.evaluate(() => document.elementFromPoint(200, 150)?.closest('.day')?.dataset.day === '0')); i++) await L.swipe(p, 'back') }
const on6 = async p => { for (let i = 0; i < 9 && !(await p.evaluate(() => document.elementFromPoint(200, 150)?.closest('.day')?.dataset.day === '6')); i++) await L.swipe(p, 'on') }
/* what is typed, where, and how the week is then left */
const T = (n, k) => ({ it: [`#eWeek [data-itline="0|0|0"]`, 'it 0|0|0', `VL IN TIME 050${n % 10}`, `VL IN TIME 05:0${n % 10}`], fr: ['#eWeek [data-txt="fr:0.0.0.0"]', 'fr:0.0.0.0', `REMARK ${n}`, `REMARK ${n}`], ap: ['#eWeek [data-txt="ap:0.0.prog"]', 'ap:0.0.prog', `ITEM ${n}`, `ITEM ${n}`], rm: ['#eWeek [data-txt="dr:0.0.0.rmks"]', 'dr:0.0.0.rmks', `DUTY ${n}`, `DUTY ${n}`], dn: ['#eWeek [data-txt="dn:0.0"]', 'dn:0.0', `NOTE ${n}`, `NOTE ${n}`], sun: ['#eWeek [data-txt="dr:6.0.0.end"]', 'dr:6.0.0.end', `19${10 + n}`, `19:${10 + n}`] })[k]
const D = {
  chip: d => p => L.at(p, `#page-editsched [data-wk="${d}/07/2026"]`).click(), cal: iso => p => L.toDate(p, iso), prev: p => L.at(p, '#weekPrev').click(),
  peek: async p => { await p.mouse.move(700, 600); for (let i = 0; i < 60 && (await p.evaluate(() => document.querySelector('#eWeek .day.peek').getBoundingClientRect().left)) > 750; i++) { await p.keyboard.down('Shift'); await p.mouse.wheel(0, 200); await p.keyboard.up('Shift'); await p.waitForTimeout(20) } await L.still(p); const s = await p.evaluate(() => { for (let y = 250; y < 800; y += 10) for (let x = 300; x < 1100; x += 20) if (document.elementFromPoint(x, y)?.closest('.day.peek')) return [x + 15, y + 8] }); await p.mouse.click(...s) },
  boardweek: n => async p => { await board(p); await L.at(p, `#schedBoard [data-sbweek="${n}"]`).click(); await p.waitForTimeout(600); await L.at(p, '#sbDone').click() }, page: async p => { await L.go(p, 'quals'); await L.go(p, 'editsched'); await L.toDate(p, '2026-07-13') },
  sb: p => L.swipe(p, 'back'), so: async p => { await on6(p); await L.swipe(p, 'on') }, pboard: async p => { await board(p); await L.at(p, '#sbPrevDay').tap(); await p.waitForTimeout(700); await L.at(p, '#sbDone').tap() }, undo: async p => { await L.at(p, '#undoBtn').tap(); await p.waitForTimeout(500); await L.swipe(p, 'back') },
}
const plan = phone ? [['it', D.so, '13'], ['it', D.sb, '20'], ['fr', D.cal('2026-07-20'), '13'], ['fr', D.pboard, '20'], ['ap', D.so, '13'], ['dn', D.sb, '20'], ['rm', D.page, '13'], ['it', D.cal('2026-07-20'), '13'], ['ap', D.sb, '20'], ['sun', D.so, '13'], ['rm', D.undo, '20', 'undone'], ['dn', D.sb, '13']]
  : [['it', D.chip(20), '13'], ['it', D.prev, '20'], ['fr', D.peek, '13'], ['fr', D.boardweek(-1), '20'], ['ap', D.boardweek(1), '13'], ['dn', D.chip(13), '20'], ['rm', D.page, '13'], ['it', D.cal('2026-07-20'), '13'], ['ap', D.chip(13), '20'], ['rm', D.chip(20), '13'], ['dn', D.prev, '20'], ['it', D.peek, '13']]
await L.one('ten and more changes of week, ' + w, async p => {
  let n = 0; for (const [k, leave, on, undone] of plan) { n++
    if ((await wk(p)) !== on) await L.toDate(p, `2026-07-${on}`); if (phone) { if (k === 'sun') await on6(p); else await back0(p) }
    const [sel, key, words, saved] = T(n, k); await L.type(p, sel, words); await leave(p); await p.waitForTimeout(700); await L.still(p); if (!undone) exp[on][key] = saved
    const now = await wk(p), d = L.diff({ ...bare(B[now]), ...exp[now] }, bare(await L.snap(p))); L.check(!d.length, `${n}. ${words} typed on ${on} Jul, now on ${now} Jul: the screen is right`, d); if (n % 4 === 0 || d.length) await L.pic(p, 'after-' + n) }
  for (const pass of ['on screen', 'after a reload']) { if (pass !== 'on screen') await L.reload(p); for (const x of ['6', '13', '20', '27']) { await L.toDate(p, `2026-07-${x.padStart(2, '0')}`); const d = L.diff({ ...bare(B[x]), ...exp[x] }, bare(await L.snap(p))); L.check(!d.length, `${pass}: every box of ${x} Jul's week as typed (${Object.keys(exp[x]).length} changed)`, d); await L.pic(p, `${pass.split(' ').pop()}-${x}`) } }
  L.log('   13 Jul holds', exp[13], '20 Jul holds', exp[20], 'errors', p.errs)
}, { phone })
await L.closeAll()
