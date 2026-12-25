/* Walker A steps 1 and 2 typed on Edit Schedule's week, and step 13: open, folded, week, board, and the numbers */
import { open, board, nav } from './cw-lib.mjs'
import { addWave, seat, press, expectAt, check, tally, log, strip, heads, vis, pic, total } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard', W = '#eWeek'
const { browser, page, errs } = await open({ phone })
const say = () => page.evaluate(() => [...document.querySelectorAll('.toast,#toast')].filter(e => e.getBoundingClientRect().width).map(e => e.innerText).join('|'))
const typeWeek = async (key, val) => {
  const l = page.locator(`${W} [data-txt="${key}"]`).first(); await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })); await page.waitForTimeout(150)
  await l.click({ force: true }); await page.waitForTimeout(100); await page.keyboard.press('ControlOrMeta+a'); if (val) await page.keyboard.type(val); else await page.keyboard.press('Backspace')
  const c = page.locator(`${W} .day[data-day="3"] .sec-avail, ${W} .day[data-day="3"] h4`).first(); const box = await l.boundingBox()
  const at = await page.evaluate(([x, y]) => { for (let dy = 40; dy < 400; dy += 12) for (const s of [1, -1]) { const h = document.elementFromPoint(x, y + s * dy); if (h && h.closest('#eWeek') && !h.closest('[contenteditable],button,[data-slot],[data-drag],input,textarea,a,[data-txt],[data-person]')) return [x, y + s * dy, h.className] } return null }, [box.x + 4, box.y])
  if (at) await page.mouse.click(at[0], at[1]); else { await l.evaluate(e => e.blur()); log('  (blur)') }
  await page.waitForTimeout(350); log(`  week: typed "${val}" in ${key}; it reads "${await page.locator(`${W} [data-txt="${key}"]`).first().innerText()}"; note: ${await say()}`)
}
const flat = s => JSON.stringify(s.groups.map(g => [g.t, [...g.names].sort()]))
const agree = async (id, want) => {   // on the week now
  const wk = await strip(page, W, 3); await pic(page, `${T}13-${id}-week`, `${W} [data-avtog="3"]`)
  await vis(page, `${W} [data-sbday="3"]`).click(); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(350)
  const bd = await expectAt(page, `${T}13-${id}-board`, B, 3, want)
  check(`${T}13-${id}-agree`, flat(wk) === flat(bd), `the week: ${heads(wk)}`)
  await press(page, `${B} [data-avtog="3"]`, 'the strip heading, to fold it'); const fb = await strip(page, B, 3); await pic(page, `${T}13-${id}-board-folded`, `${B} [data-avtog="3"]`)
  const n = bd.groups.map(g => g.names.length), wantTxt = [`${n.at(-1)} ALL DAY`, ...['1ST', '2ND', '3RD', '4TH'].slice(0, n.length - 1).map((o, i) => n[i] ? `+${n[i]} ${/NIGHT/.test(bd.groups[i].t) ? 'NIGHT' : o + ' WAVE'}` : null).filter(Boolean)]
  check(`${T}13-${id}-folded`, fb.folded && wantTxt.every(t => fb.head.toUpperCase().includes(t)), `folded reads "${fb.head}"; wanted ${wantTxt.join(', ')}`)
  const free = await page.evaluate(() => [...document.querySelectorAll('#sbRoster *')].filter(e => !e.children.length && /· *\d+ *FREE/i.test(e.textContent)).map(e => e.textContent.trim())); const sum = free.filter(t => /pilot|wso/i.test(t)).reduce((a, t) => a + +t.match(/(\d+) *free/i)[1], 0)
  check(`${T}13-${id}-free`, !free.length ? false : sum === n.at(-1), `crew list "${free.join(', ')}" sums ${sum}; all day ${n.at(-1)}`)
  const cf = bd.groups.slice(0, -1).map((g, i) => [total(bd, i), g.names.length + n.at(-1)]); check(`${T}13-${id}-canfly`, cf.every(([a, b]) => a === b), `can fly / drawn plus all day ${JSON.stringify(cf)}`)
  await page.click('#sbDone'); await page.waitForTimeout(400); const wf = await strip(page, W, 3); await pic(page, `${T}13-${id}-week-folded`, `${W} [data-avtog="3"]`)
  check(`${T}13-${id}-week-folded`, wf.folded ? wf.head.toUpperCase() === fb.head.toUpperCase() : flat(wf) === flat(bd), `the week now ${wf.folded ? 'folded: ' + wf.head : 'open'}`)
  if (wf.folded) await press(page, `${W} [data-avtog="3"]`, 'the strip heading, to open it')
}
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone); const w = await addWave(page, 3, 'AVALON'), Q = `ff:${w}.0.br`, R = `ff:${w}.0.rl`
  await seat(page, `${w}.0.0.p`, 'Vandal'); await seat(page, `${w}.0.2.p`, 'Havoc'); await page.click('#sbDone'); await page.waitForTimeout(500)
  await typeWeek(Q, '15:00'); await expectAt(page, `${T}1w-b1500`, W, 3, { Vandal: '1', Havoc: '1' })
  await typeWeek(Q, '15:00'); await expectAt(page, `${T}1w-same`, W, 3, { Vandal: '1', Havoc: '1' })
  await agree('b1500', { Vandal: '1', Havoc: '1' })
  await typeWeek(Q, 'TBC'); await pic(page, `${T}2w-tbc-line`, `${W} [data-txt="${Q}"]`); const s = await strip(page, W, 3); log('  after TBC on the week', heads(s)); await pic(page, `${T}2w-tbc`, `${W} [data-avtog="3"]`)
  await typeWeek(Q, ''); await expectAt(page, `${T}2w-cleared`, W, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  await typeWeek(R, '15:00'); await expectAt(page, `${T}3w-r1500`, W, 3, { Vandal: '1', Havoc: '1' })
  await typeWeek(Q, '12:00'); await expectAt(page, `${T}3w-r1500-b1200`, W, 3, { Vandal: 'none', Havoc: 'none' })
  await agree('b1200', { Vandal: 'none', Havoc: 'none' })
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}07-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
