// v3 — makes one change of each kind on every day, by the app's own controls (clicks and keys only), and saves the browser's store
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { writeFileSync } from 'node:fs'
const { browser, context, page } = await open()
const made = []
const sel = k => `#eWeek .day:not(.peek) :is([data-bfld="${k}"],[data-txt="${k}"])`
async function type(k, words) {
  const l = page.locator(sel(k)).first()
  if (!await l.count()) { say('no box', k); return }
  await l.scrollIntoViewIfNeeded(); await l.click(); await page.keyboard.press('Control+a'); await page.keyboard.type(words)
  await page.keyboard.press('Tab'); await page.waitForTimeout(60)
  const now = await page.locator(sel(k)).first().evaluate(e => e.value ?? e.textContent)
  made.push([k, words]); if (!now.includes(words.slice(0, 4))) say('CHECK', k, 'typed', words, 'reads', now)
}
try {
  await saber(page); await nav(page, 'editsched')
  // Friday and Sunday get a flying wave of their own, from the board
  for (const di of [4, 5, 6]) {
    await page.locator(`#eWeek [data-sbday="${di}"]`).first().click(); await page.waitForSelector('#sbBoard')
    await page.click(`#sbBoard [data-wvadd="${di}"]`); await page.locator('.wavemenu .wm-row button').first().click(); await page.waitForTimeout(200)
    await page.click('#sbDone'); await page.waitForTimeout(200)
  }
  const has = await page.evaluate(() => [...document.querySelectorAll('#eWeek .day:not(.peek)')].map(d => [...d.querySelectorAll('[data-bfld],[data-txt]')].map(e => e.dataset.bfld || e.dataset.txt)))
  for (let di = 0; di < 7; di++) {
    const ks = has[di], last = re => ks.filter(k => re.test(k)).at(-1), mid = re => { const a = ks.filter(k => re.test(k)); return a[a.length >> 1] }
    await type(`dn:${di}.0`, 'NOTE NINE BRING FORM')
    for (const [k, w] of [[ks.find(k => /^ap:.*rmks/.test(k)), 'HALL B'], [ks.find(k => /^ap:.*str/.test(k)), '06:10'], [ks.find(k => /^ff:.*cs/.test(k)), 'KITE'], [last(/^ff:.*\.to/), '13:05'],
      [ks.find(k => /^fr:/.test(k)), 'LEAD REMARK'], [last(/^fr:/), 'LAST JET REMARK'], [ks.find(k => /^dr:.*rmks/.test(k)), 'KEYS WITH OPS'], [last(/^dr:.*role/), 'DESK NINE'], [last(/^sr:.*rmks/), 'SIM BAY 2'],
      [last(/^gr:.*rmks/), 'ROOM 4'], [mid(/^gr:.*prog/), 'GROUND NAME']]) if (k) await type(k, w)
    // the In-time line
    const it = page.locator(`#eWeek .day[data-day="${di}"]:not(.peek) [data-itline]`).first()
    if (await it.count()) { await it.scrollIntoViewIfNeeded(); await it.click(); await page.keyboard.press('Control+a'); await page.keyboard.type('IN TIME 0555'); await page.keyboard.press('Tab'); made.push([`it:${di}.0`, '05:55']) } else say('no in-time line on', di)
    // an input's remark at the day's foot
    const nt = page.locator(`#eWeek .day[data-day="${di}"]:not(.peek) .ntx.inpt`).last()
    if (await nt.count()) { await nt.scrollIntoViewIfNeeded(); await nt.click(); await page.keyboard.press('Control+a'); await page.keyboard.type('INPUT REMARK'); await page.keyboard.press('Tab'); made.push([`input ${di}`, 'INPUT REMARK']) } else say('no input on', di)
    await page.waitForTimeout(80)
  }
  // men: arm a seat, press a puck in the crew list; a cancelled jet, from the board
  for (let di = 0; di < 7; di++) {
    const seat = page.locator(`#eWeek .day[data-day="${di}"]:not(.peek) [data-slot^="${di}."][data-slot$=".p"]`).last()
    if (await seat.count()) {
      const slot = await seat.getAttribute('data-slot'); await seat.scrollIntoViewIfNeeded(); await seat.click(); await page.waitForTimeout(200)
      const man = page.locator('#roster [data-person="nomad"], .ros-rail [data-person="nomad"]').first()
      if (await man.count()) { await man.click({ force: true }); await page.waitForTimeout(200) } else say('no crew list puck')
      say('man', di, slot, (await page.locator(`#eWeek [data-slot="${slot}"]`).first().innerText()).replaceAll('\n', ' ')); made.push([slot, 'Nomad'])
    }
    await page.keyboard.press('Escape')
    await page.locator(`#eWeek [data-sbday="${di}"]`).first().click(); await page.waitForSelector('#sbBoard')
    const cx = page.locator('#sbBoard [data-lcx]').nth(di < 4 ? 1 : 0)
    if (await cx.count()) { const k = await cx.getAttribute('data-lcx'); await cx.click(); await page.fill('#cxReason', 'WX'); await page.click('#cxSave'); await page.waitForTimeout(150); made.push(['cx ' + k, 'CX DUE WX']) } else say('no CX', di)
    await page.click('#sbDone'); await page.waitForTimeout(200)
  }
  await page.click('#histBtn'); await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
  await page.locator('.chgwin .cw-view button', { hasText: 'Everything' }).click(); await page.waitForTimeout(300)
  const lines = await page.evaluate(() => [...document.querySelectorAll('.chgwin .cw-l')].map(e => (e.tagName === 'BUTTON' ? '' : '(still) ') + (e.dataset.cwkey || '') + ' = ' + e.innerText.split('\n').join(' | ')))
  say(lines.length + ' lines'); lines.forEach(l => say(l))
  await page.screenshot({ path: pic('01-window-opens-edit-1229') })
  await page.waitForTimeout(1500)
  await context.storageState({ path: SCR + '/state.json' }); writeFileSync(SCR + '/made.json', JSON.stringify(made))
  say('errors', page.errs)
} catch (e) { say('STOPPED', String(e).slice(0, 600)); await page.screenshot({ path: SCR + '/stop.png' }) } finally { await browser.close() }
