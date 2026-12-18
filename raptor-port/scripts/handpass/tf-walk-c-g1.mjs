/* [TRAFFIC-FROZEN] walker C, group 1 — the OTHER windows a frozen face opens (Fable F2–F6; Astra 15, 17, 18, 19).
   On each face of Monday (after the fixture: ORIG, AL1 out, five changes waiting) every opener is pressed once; what
   opened, what it says, and whether anything was written is recorded. Faces: View-only issued (admin), View-only working
   draft (admin), Edit Schedule live (control), Edit Schedule's look at the Original, the Scheduler Board's look at the
   Original, the board live (control), then View-only issued as the member Ranger (signed in after the writes). */
import { openWorld, go, picDir, readAir, press, pressAt, floaters, newFloaters, snap, signIn, resetLog, log } from './tf-walk-c-lib.mjs'
import { buildFixture } from './tf-walk-c-fix.mjs'
const VER = 'tf-walk-c-g1 v3'
const size = process.argv[2] || 'D'
const dir = picDir('g1-' + size)
const LOG = `${dir}/log.txt`
resetLog(LOG, VER + ' ' + size + ' ' + new Date().toISOString())
const w = await openWorld(size, 'a'); const { page } = w
const fx = await buildFixture(page, size, s => log(LOG, '  fixture: ' + s))
log(LOG, 'fixture ' + JSON.stringify(fx))
let n = 0
const pic = async (name) => { const f = `${dir}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); return f.split('/').pop() }

const scope = (root) => root === '#schedBoard' ? page.locator('#schedBoard') : page.locator(`${root} section.day`).first()
async function closeAll(opened = []) {
  if ((await readAir(page)).open) { await press(page, page.locator('#airClose'), size); return }
  if (!opened.length) return
  // the opened window's own close (its ✕), else ONE Escape — never more: a spare Escape closes the board itself
  const x = page.locator('#dayPop [aria-label="Close"]:visible, .availwin button.x:visible, .availwin [aria-label="Close"]:visible, #inpEditPop [aria-label="Close"]:visible').first()
  if (await x.count()) { try { await press(page, x, size); return } catch {} }
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
}

async function tryOpener(face, root, name, sel, { textMatch = null } = {}) {
  let loc = scope(root).locator(sel)
  if (textMatch) loc = scope(root).locator(sel, { hasText: textMatch })
  const cnt = await loc.count()
  let vis = null
  for (let i = 0; i < cnt; i++) if (await loc.nth(i).isVisible()) { vis = loc.nth(i); break }
  if (!vis) { log(LOG, `  ${face} · ${name}: NOT DRAWN (${cnt} in markup, none shown)`); return { name, drawn: false } }
  const before = await floaters(page), s0 = await snap(page)
  const arm0 = await page.evaluate(() => window.ARM && window.ARM.key)
  const quick = size === 'P' ? `${dir}/${String(++n).padStart(2, '0')}-${face}-${name}-tap.png` : null
  await press(page, vis, size, { shotAfter: quick })
  await page.waitForTimeout(300)
  const after = await floaters(page)
  const opened = newFloaters(before, after)
  const air = await readAir(page)
  const arm = await page.evaluate(() => window.ARM && window.ARM.key)
  const p = await pic(`${face}-${name}`)
  await closeAll(opened)
  await page.waitForTimeout(250)
  const s1 = await snap(page)
  const wrote = s0 !== s1
  log(LOG, `  ${face} · ${name}: pressed. opened=${JSON.stringify(opened.map(o => o.key + ' «' + o.text.slice(0, 160) + '»'))}` +
    (air.open ? ` AIR=${JSON.stringify({ t: air.title, read: air.readLines, inputs: air.inputs, x: air.rowX, add: air.addRow, done: air.done })}` : '') +
    ` armed=${arm || 'none'}(was ${arm0 || 'none'}) wrote=${wrote} pics=${quick ? quick.split('/').pop() + ',' : ''}${p}`)
  if (wrote) log(LOG, `    WRITE: before ${s0.length}b after ${s1.length}b`)
  return { name, drawn: true, opened, air, arm, wrote }
}

const OPENERS = [
  ['traffic', '[data-air="0|0"]'],
  ['count', '.oilcount[data-oilday="0"]'],
  ['dayinfo', 'button[data-dayinfo="0"], [data-dayinfo="0"]'],
  ['input-label', '[data-inpedit]'],
  ['input-row-title', '.pl-row .ntx'],
  ['sans-card', '.sanscard'],
  ['stores-C', '[data-stcfg]'],
  ['stores-chip', '[data-store], .stchip'],
  ['in-time', '[data-itadd]'],
  ['wave-grip', '[data-move]'],
  ['seat-puck', '.puck[data-person="glass"]'],
  ['warnbar', '.daywarn'],
]
async function face(name, root) {
  log(LOG, `FACE ${name}`)
  log(LOG, `  head: ${await page.evaluate(r => (document.querySelector(r + ' section.day') || {}).innerText?.split('\n').slice(0, 6).join(' | '), root)}`)
  log(LOG, `  picture: ${await pic(name + '-face')}`)
  for (const [nm, sel] of OPENERS) {
    try { await tryOpener(name, root, nm, sel) } catch (e) { log(LOG, `  ${name} · ${nm}: ERROR ${String(e.message).split('\n')[0]}`); await closeAll() }
  }
  // a warning line, after opening the list
  try {
    const bar = scope(root).locator('.daywarn').first()
    let li = scope(root).locator('.witem[data-wdi]').first()
    if (!(await li.count() && await li.isVisible()) && await bar.isVisible()) await press(page, bar, size)
    li = scope(root).locator('.witem[data-wdi]').first()
    if (await li.count() && await li.isVisible()) {
      const s0 = await snap(page)
      await press(page, li, size)
      const p = await pic(name + '-warning-line')
      log(LOG, `  ${name} · warning line: pressed "${(await li.innerText()).replace(/\s+/g, ' ').slice(0, 90)}" wrote=${s0 !== await snap(page)} pic=${p}`)
      await tryOpener(name, root, 'warning-hide-x', '.witem-mute')
    } else log(LOG, `  ${name} · warning line: list did not show a line (bar shown: ${await bar.isVisible()})`)
  } catch (e) { log(LOG, `  ${name} · warning line: ERROR ${String(e.message).split('\n')[0]}`) }
}

// View-only Sched, issued
await go(page, 'viewsched')
await face('VI-admin', '#vWeek')
// View-only, working draft
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 1 }); await page.waitForTimeout(500)
await face('VW-admin', '#vWeek')
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 0 }); await page.waitForTimeout(500)
// Edit Schedule live (control)
await go(page, 'editsched')
await face('EL-live', '#eWeek')
// Edit Schedule's look at the Original
await press(page, page.locator('#eWeek [data-planmenu="0"]').first(), size)
await press(page, page.locator('button:visible', { hasText: /^Original/ }).first(), size)
await face('ELOOK-orig', '#eWeek')
// back to live
const back = page.locator('#eWeek [data-golive="0"]').first()
if (await back.isVisible()) await press(page, back, size)
// the board, live (control), then its look at the Original
await press(page, page.locator('#eWeek [data-sbday="0"]:visible').first(), size)
await page.waitForSelector('#schedBoard', { timeout: 8000 })
await page.waitForTimeout(600)
await face('BL-live', '#schedBoard')
await press(page, page.locator('#schedBoard [data-planmenu="0"]:visible').first(), size)
await pic('board-planmenu')
await press(page, page.locator('button:visible', { hasText: /^Original/ }).first(), size)
await face('BLOOK-orig', '#schedBoard')
log(LOG, 'errors so far: ' + JSON.stringify(w.errors))
// sign out, sign in as Ranger (a member), View-only issued
const lo = page.locator('button:visible', { hasText: /^(Logout|Sign out)$/ }).first()
if (await page.locator('#schedBoard').count()) { const dn = page.locator('#schedBoard button:visible', { hasText: /Done/ }).first(); if (await dn.count()) await press(page, dn, size) }
if (await lo.count()) await press(page, lo, size)
else { // phone: the side menu holds it
  const menu = page.locator('button[aria-label*="enu"]:visible, .hamb:visible, #menuBtn:visible').first()
  if (await menu.count()) { await press(page, menu, size); await pic('phone-menu'); const lo2 = page.locator('button:visible, a:visible', { hasText: /^(Logout|Sign out)$/ }).first(); if (await lo2.count()) await press(page, lo2, size) }
}
await signIn(page, 'm')
await go(page, 'viewsched').catch(() => {})
await face('VI-member', '#vWeek')
log(LOG, 'errors: ' + JSON.stringify(w.errors))
await w.browser.close()
