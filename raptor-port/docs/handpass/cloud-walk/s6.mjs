// Step 6: Edit Schedule's week, a phone at 402 (folded and open), a second plan, a published day and its amendment
// Usage: s6.mjs branch|main week|phone|plan|publish
import { open, board, editsched, signIn, strip, BR, MAIN } from './lib.mjs'
import { log, pic, read, where, place, addWave, press, vis, check, done, B, W3 } from './kit.mjs'
import { type } from './lib.mjs'
const [, , which = 'branch', part = 'week'] = process.argv
log(`# step 6 ${part} (${which}) v1`)
const s = await open(which === 'main' ? MAIN : BR, { phone: part === 'phone' }); const p = s.p
if (s.phone) log(`  webkit ${s.ver}, ${await p.evaluate(() => innerWidth)} wide`)
const V = 'Vandal'
const exp = async (root, want, what, name) => {
  const st = await read(p, root); check(!!st && where(st, V) === want && !st.bad.length, `${what}: ${V} in ${want}`, st ? where(st, V) + (st.bad.length ? ' COUNTS ' + st.bad : ', counts agree') : 'no strip')
  if (name) await pic(s, `6-${which}-${part}-${name}`, `${root} .availpuck .ap-grp >> nth=1`)
  return st
}
const wk = k => `${W3} [data-txt="ff:3.2.0.${k}"]`, bd = k => `#sbBoard [data-bfld="ff:3.2.0.${k}"]`
// a box on the week is words on the page until pressed: press it, type, press outside
const typeWeek = async (k, v) => {
  const e = vis(p, wk(k)); await e.scrollIntoViewIfNeeded(); await e.click(); await p.waitForTimeout(100)
  await e.fill(v); await e.evaluate(x => x.blur()); await p.waitForTimeout(400)
}
const toBoard = async () => { await press(s, '#eWeek [data-sbday="3"]'); await p.waitForSelector('#sbBoard') }
const signAll = async () => { for (const k of ['cur', 'sked', 'plan', 'appr']) { await vis(p, `#schedBoard [data-sign="${k}"]`).selectOption({ index: 1 }); await p.waitForTimeout(250) } }
await board(s, 3); await addWave(s, 3, 'avalon'); await place(s, '3.2.0.0.p', V)

if (part === 'week' || part === 'phone') {
  await type(s, bd('br'), '18:45'); const b0 = await exp(B, '1,2', 'the board, B 18:45', 'board')
  await press(s, '#sbDone'); const w0 = await exp(W3, '1,2', 'the week shows the same', 'week-1845')
  check(JSON.stringify(b0) === JSON.stringify(w0), 'board and week: every name and count the same', 'compared')
  await typeWeek('br', '16:00'); await exp(W3, '1', 'typed on the week, B 16:00', 'week-1600')
  await typeWeek('rl', '14:00'); await exp(W3, 'none', 'typed on the week, R 14:00', 'week-r1400')
  await press(s, '#undoBtn'); await exp(W3, '1', 'the page\'s own Undo'); await press(s, '#redoBtn'); await exp(W3, 'none', 'Redo'); await press(s, '#undoBtn')
  // folded: the header's own counts of those not free all day
  const full = await exp(W3, '1', 'open')
  await press(s, `${W3} [data-avtog="3"]`); const head = (await strip(p, W3))[0].h; const want = full.waves.map(w => w.own.length)
  const nums = [...head.matchAll(/\+(\d+)/g)].map(m => +m[1])
  check(JSON.stringify(nums) === JSON.stringify(want.filter(n => n)) && head.toLowerCase().includes(`${full.all.length} all day`), 'folded: its counts are the open strip\'s', head); await pic(s, `6-${which}-${part}-folded`, `${W3} .availpuck`)
  await typeWeek('br', '18:45'); const h2 = (await strip(p, W3))[0].h
  check(/\+(\d+) 1st wave|\+(\d+)/.test(h2) && h2 !== head, 'folded: the count moves as B is typed (he joins the 2nd wave)', h2); await pic(s, `6-${which}-${part}-folded-1845`, `${W3} .availpuck`)
  await press(s, `${W3} [data-avtog="3"]`); const w1 = await exp(W3, '1,2', 'opened again', 'week-open-again')
  check(JSON.stringify(w1) === JSON.stringify(w0), 'the strip as it first read', 'compared')
  await signIn(s); await editsched(s); const w2 = await exp(W3, '1,2', 'after a reload')
  check(JSON.stringify(w2) === JSON.stringify(w0), 'after a reload the same, name for name', 'compared')
} else if (part === 'plan') {
  await type(s, bd('br'), '18:45'); await exp(B, '1,2', 'Plan A, B 18:45')
  await press(s, '#schedBoard [data-planmenu="3"]'); await press(s, '[data-plandup]')
  log('  now on: ' + (await vis(p, '#schedBoard [data-planmenu="3"]').innerText()))
  await type(s, bd('br'), '16:00'); await exp(B, '1', 'Plan B, B 16:00', 'plan-b')
  await press(s, '#schedBoard [data-planmenu="3"]'); await pic(s, `6-${which}-plan-menu`); await press(s, '.wavemenu [data-plansel]')
  log('  now on: ' + (await vis(p, '#schedBoard [data-planmenu="3"]').innerText()))
  await exp(B, '1,2', 'back on Plan A, B 18:45', 'plan-a-again')
  await press(s, '#schedBoard [data-planmenu="3"]'); await press(s, '.wavemenu [data-plansel]'); await exp(B, '1', 'Plan B again, B 16:00')
  await press(s, '#sbDone'); await exp(W3, '1', 'the week, on Plan B', 'plan-b-week')
  await signIn(s); await editsched(s); await exp(W3, '1', 'after a reload, still Plan B')
} else {
  await type(s, bd('br'), '18:45'); await exp(B, '1,2', 'draft, B 18:45')
  await signAll(); await press(s, '#schedBoard [data-beak="3"]'); await p.waitForTimeout(500)
  log('  chip: ' + await vis(p, '#schedBoard .verchip').innerText())
  await exp(B, '1,2', 'published', 'published')
  await type(s, bd('br'), '16:00'); await exp(B, '1', 'a change waiting on the published day, B 16:00', 'pending')
  await press(s, '#schedBoard [data-planmenu="3"]')
  if (await vis(p, '[data-planpv]').count()) {
    await press(s, '[data-planpv]'); const pv = await read(p, B)
    log('  a look at the published version: ' + (pv ? pv.waves.map(w => w.h).join(' | ') + ` Vandal in ${where(pv, V)}` : 'no Available crew panel')); await pic(s, `6-${which}-publish-look`)
    const back = vis(p, '#schedBoard button:has-text("Back to live")'); if (await back.count()) { await back.click(); await p.waitForTimeout(400) }
  }
  await exp(B, '1', 'back on the working copy')
  await signAll(); await press(s, '#schedBoard [data-alpub="3"]'); await p.waitForTimeout(500)
  log('  chip: ' + await vis(p, '#schedBoard .verchip').innerText())
  await exp(B, '1', 'amendment out, B 16:00', 'al1')
  await press(s, '#sbDone'); await exp(W3, '1', 'the week after the amendment', 'al1-week')
  await signIn(s); await editsched(s); await exp(W3, '1', 'after a reload')
  // View-only Sched carries no such panel
  await press(s, '#topnav [data-page="viewsched"]'); log('  View-only Sched has ' + await p.locator('#vWeek .availpuck').count() + ' Available crew panels')
}
done(`step 6 ${part} ${which}`)
await s.b.close()
