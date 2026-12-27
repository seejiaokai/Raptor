import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, allText, pageHas, toast, openInputWindow, inputsList } from './we-common.mjs'
const KINDS = (process.env.KINDS || 'A,B,C,D,E,F').split(',')
const DESTS = (process.env.DESTS || '149').split(',').map(x => x === 'badge' ? x : Number(x))
const J = JSON.stringify
const R = []
async function dutyTpl(s) {
  if (await K.curPage(s) !== 'admin') { await K.go(s, 'admin'); await sleep(500) }
  await K.adminCat(s, 'Squadron config'); await sleep(500)
  await pressAt(s, '#admDutyTpl', 800)
}
const tm = s => s.page.evaluate(() => [...document.querySelectorAll('.modal input.tm')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value).slice(0, 3))
async function setup(s, k) {
  const { page } = s
  if (k === 'A') { await openInputWindow(s, 'Dentist we-a'); return 'Input window, remarks typed' }
  if (k === 'B') {
    await K.users(s)
    const sel = await K.rowSel(s, 'Ranger'); if (!sel) return 'NO ROW'
    await K.bringAndPress(s, sel, 800)
    const info = await K.openRowInfo(s); say('   row open', J(info))
    // press an unpressed line/role button in the open row
    const b = await page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const bs = [...ed.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1); return bs.map(b => (b.dataset.line || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20) + '|' + b.getAttribute('aria-pressed')) })
    say('   row buttons', J(b))
    const tgt = await page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const bb = [...ed.querySelectorAll('button[aria-pressed="false"]')].filter(b => b.getBoundingClientRect().width > 1)[0]; if (!bb) return null; bb.setAttribute('data-we', 'chg'); return bb.textContent.replace(/\s+/g, ' ').trim() })
    say('   change button', tgt)
    if (tgt) await K.bringAndPress(s, 'button[data-we="chg"]', 600)
    say('   row after change', J(await K.openRowInfo(s)))
    return 'Users row Ranger opened, ' + (tgt ? 'pressed ' + tgt : 'no change control found')
  }
  if (k === 'C') {
    await K.go(s, 'leavewar'); await sleep(4000)
    await pressAt(s, '[data-testid="open-chip"]', 1200)
    await pressAt(s, '[data-testid="od-month-2026-12"]', 600)
    return 'Leave War bidding sheet opened, a month box pressed'
  }
  if (k === 'D') {
    await K.go(s, 'tracker'); await sleep(4000)
    await pressAt(s, '#addStu', 900)
    return 'Tracker + Add window opened'
  }
  if (k === 'E') {
    await dutyTpl(s); await pressAt(s, '.modal input.tm', 200); await page.keyboard.type('0730', { delay: 40 })
    return 'Duty templates, start box typed 0730 (focused): ' + J(await tm(s))
  }
  if (k === 'F') {
    await K.go(s, 'logic'); await page.waitForSelector('#lgEdit', { state: 'visible', timeout: 15000 }).catch(() => {}); await sleep(500)
    await pressAt(s, '#lgEdit', 2000)
    await page.evaluate(() => { const b = [...document.querySelectorAll('#page-logic input:not([type=checkbox])')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'lgSearch')[0]; b.setAttribute('data-wdb', '1') })
    await pressAt(s, '[data-wdb="1"]', 200); await page.keyboard.press('Control+A'); await page.keyboard.type('11h', { delay: 40 })
    return 'Logic edit mode, first value typed 11h'
  }
}
async function after(s, k) {
  const { page } = s
  const o = {}
  if (k === 'A') o.inputBox = await page.evaluate(() => [...document.querySelectorAll('#inpEditRmk')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value))
  if (k === 'F') o.lgEditMode = await page.evaluate(() => { const d = document.getElementById('lgDone'); return !!d && d.getBoundingClientRect().width > 1 })
  o.anyWindow = await page.evaluate(() => [...document.querySelectorAll('.floatwin,.modal,[role=dialog]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.className.toString().slice(0, 30)))
  return o
}
for (const dest of DESTS) for (const k of KINDS) {
  const s = await K.open('base'); const { page } = s
  await K.signIn(s, 'ad2')
  say(`=== W9 kind ${k} -> ${dest}`)
  const what = await setup(s, k)
  say('set-up:', what, J(await state(s)))
  await K.shot(s, `we-w9d-${k}-${dest}-1-open`)
  const clock = new Date().toISOString()
  const badgeBefore = await page.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim())
  let pk = dest === 'badge' ? await pressAt(s, '#roleBadge', 300) : await K.pick(s, dest)
  await sleep(1500)
  let first = await state(s)
  if (dest === 'badge') { first.badge = badgeBefore + ' -> ' + (await page.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim())); say('BADGE', first.badge) }
  if (dest === 'badge' ? first.badge.split(' -> ')[0] === first.badge.split(' -> ')[1] : (!pk || !first.unit.startsWith(String(dest)))) { say('FIRST PRESS DID NOT PICK; state:', J(first)); await K.shot(s, `we-w9d-${k}-${dest}-1b-firstpress`); pk = await (dest === "badge" ? pressAt(s, "#roleBadge", 300) : K.pick(s, dest)); await sleep(1500) } else first = null
  const st = await state(s); const af = await after(s, k)
  say('AFTER', J(st), J(af))
  await K.shot(s, `we-w9d-${k}-${dest}-2-after`)
  const rec = { k, dest, what, firstPress: first, st, af }
  // checks of what was stored, per kind
  if (k === 'E') {
    if (dest === 149) { await dutyTpl(s); rec.t149 = await tm(s); await pressAt(s, '.modal .abtn.primary', 500) }
    await K.pick(s, 142); await sleep(800); await dutyTpl(s); rec.t142 = await tm(s); await K.shot(s, `we-w9d-${k}-${dest}-3-142-templates`); await pressAt(s, '.modal .abtn.primary', 500)
  }
  if (k === 'F') {
    await K.pick(s, 142); await sleep(800); await K.go(s, 'logic'); await sleep(900)
    rec.logic142 = await page.evaluate(() => [...document.querySelectorAll('#page-logic input:not([type=checkbox])')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'lgSearch').map(b => b.value).slice(0, 3))
    rec.edit142 = await page.evaluate(() => { const d = document.getElementById('lgDone'); return !!d && d.getBoundingClientRect().width > 1 })
    rec.has11h142 = await pageHas(s, '11h'); rec.vals142 = await page.evaluate(() => document.querySelector('#page-logic').innerText.slice(0, 200).replace(/\s+/g, ' '))
    await K.shot(s, `we-w9d-${k}-${dest}-3-142-logic`)
  }
  if (k === 'B') {
    await K.pick(s, 142); await sleep(900); await K.users(s)
    const sel = await K.rowSel(s, 'Ranger'); await K.bringAndPress(s, sel, 800)
    rec.row142 = await K.openRowInfo(s); await K.shot(s, `we-w9d-B-${dest}-3-row142`)
  }
  if (k === 'C') {
    await K.pick(s, 142); await sleep(900); await K.go(s, 'leavewar'); await sleep(3500)
    rec.chip142 = await page.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent.trim()); rec.sheetOpen = await page.evaluate(() => !!document.querySelector('.bidsheet')); await K.shot(s, `we-w9d-C-${dest}-3-lw142`)
  }
  if (k === 'D') {
    await K.pick(s, 142); await sleep(900); rec.dlg142 = await page.evaluate(() => !![...document.querySelectorAll('#dlgModal')].find(b => b.getBoundingClientRect().width > 1)); await K.shot(s, `we-w9d-D-${dest}-3-tr142`)
  }
  if (k === 'A') {
    for (const sq of [149, 142]) { await K.pick(s, sq); await sleep(900); await inputsList(s); rec['has' + sq] = await pageHas(s, 'we-a'); await K.shot(s, `we-w9d-A-${dest}-3-list-${sq}`) }
  }
  say('REC', J(rec)); R.push(rec)
  say('errs', J(s.errs))
  await K.done(s)
}
await K.closeAll()
say('ALL', J(R))
