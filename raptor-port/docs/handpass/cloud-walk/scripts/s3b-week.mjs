// Step 3: a line pressed at once after the week is changed there and back; and step 11: a line struck off, a line deleted, then their changes pressed.
// usage: s3b-week <new|main> <edit|view|board> <state>
import { start, show, hist, go1, row, pic, sleep, lines } from './kit.mjs'
const [, , build, pg, state] = process.argv, T = `s3b-${build}-${pg}`
const p = await start({ build, w: 1229, h: 800, state }); await show(p, pg, 2); await hist(p, 'Week')
const chips = () => p.evaluate(() => [...document.querySelectorAll('button,[data-sbweek]')].filter(e => e.offsetHeight && /^Jul (06|13|20)/.test(e.textContent.trim())).map(e => e.textContent.trim().slice(0, 8) + ':' + (e.id || e.className) + JSON.stringify(e.dataset)))
console.log('week chips', JSON.stringify(await chips()))
const weekTo = async t => p.evaluate(t => { const e = [...document.querySelectorAll('button,[data-sbweek]')].find(e => e.offsetHeight && e.textContent.trim().startsWith(t)); if (e) { e.click(); return true } return false }, t)
const boardWeek = async dir => { for (let i = 0; i < 7; i++) { await p.click(dir > 0 ? '#schedBoard [data-sbweek]:last-of-type, #sbNextDay' : '#sbPrevDay').catch(() => {}); await sleep(60) } }
for (const [re, pause] of [[/^gr:2.*rmks/, 120], [/^dn:3/, 120], [/^dr:1.*rmks/, 400], [/^fr:0/, 400]]) {
  let ok
  if (pg === 'board') { const n = await p.locator('#schedBoard [data-sbweek]').count(); const g = await p.$$eval('#schedBoard [data-sbweek]', es => es.map(e => e.dataset.sbweek + '=' + e.innerText + (e.title || e.getAttribute('aria-label') || ''))); console.log('  board week chips', n, g.join(' ')); if (!n) break; await p.locator('#schedBoard [data-sbweek]').last().click(); await sleep(700); await p.locator('#schedBoard [data-sbweek]').first().click(); ok = true }
  else { ok = await weekTo('Jul 20'); await sleep(700); ok = ok && await weekTo('Jul 13') }
  await sleep(pause); let n = (await lines(p)).length, head = await p.locator('.chgwin .win-ttl').innerText().catch(() => 'closed')
  if (!n) { await hist(p, 'Week'); n = (await lines(p)).length }
  console.log('  changed', ok, 'window', head.replace(/\s+/g, ' '), 'lines', n); await row(p, `after the week, ${pause}ms`, await go1(p, re, 1900), `${T}-${String(re).slice(2, 4)}`, true)
}
if (pg === 'board') {
  if (!/Wednesday/.test(await p.locator('#schedBoard .sb-top').innerText())) await p.evaluate(() => window.openScheduler(2)); await sleep(300); await hist(p, 'Wed')
  try {
    await go1(p, /^fr:2/, 900); const y = (await p.locator('#sbBoard [data-bfld="fr:2.1.1.1"]').boundingBox()).y
    await p.locator('#sbBoard button:visible', { hasText: /^CX$/ }).evaluateAll((bs, y) => bs.sort((a, c) => Math.abs(a.getBoundingClientRect().top - y) - Math.abs(c.getBoundingClientRect().top - y))[0].click(), y); await sleep(300)
    await p.locator('#cxPop button', { hasText: 'Cancel line' }).click(); await sleep(500); console.log('lines after CX', (await lines(p)).slice(0, 2).map(l => l.t).join(' // '))
    await row(p, 'struck off, its remark pressed', await go1(p, /^fr:2/), `${T}-cx`, true)
  } catch (e) { console.log('CX NOT DONE', String(e).slice(0, 150)); await pic(p, `${T}-cx-notdone`) }
  try {
    const n = (await lines(p)).length; await p.locator('#sbBoard [data-ldel="2.1.1.1"]').click(); await sleep(500); const now = await lines(p); await pic(p, `${T}-deleted`); console.log('deleted; lines', n, '>', now.length, 'open', now.slice(0, 3).map(l => l.k + ' ' + l.t).join(' // '))
    for (const i of [0, 1, 2]) { await p.evaluate(() => window.__w.reset()); await p.locator('.chgwin button.cw-l').nth(i).click(); await sleep(1500); await row(p, 'after the delete, line ' + i, await p.evaluate(() => window.__w.read()), `${T}-del${i}`, true); console.log('   note', await p.evaluate(() => { const n = document.getElementById('toastEl'); return n && n.style.opacity !== '0' ? n.innerText : '' })) }
  } catch (e) { console.log('delete NOT DONE', String(e).slice(0, 150)); await pic(p, `${T}-delete-notdone`) }
}
console.log('# errors', p.errs.join(';')); await p.b.close()
