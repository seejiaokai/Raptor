/* Walker A — W7 (F22, A15, A17): who sees the ✕. As Saber (admin) on Edit Schedule: hide Saber's own Conflict on day 0,
   sign the day's four sign-offs and Publish day (ORIG); then hide Ranger's Conflict and Publish the amendment (AL1).
   Then look, with no ✕ and no flag-again arrow expected, and the hidden lines struck: Saber on View-only Sched (the
   current version, and the ORIG picked in the version list), and Ranger (us, a member) on View-only Sched; and RECORD what
   Edit Schedule's working copy of the published day shows. R3W_PHONE=1 runs at 390×844. */
import { open, go, pic, freshOut, check, record, summary, DESK, PHONE } from './r3w-a-lib.mjs'
import { openList, readList, pressBtn, noteGone, toastNow, sleep } from './r3w-a-lib.mjs'
const PH = !!process.env.R3W_PHONE
console.log('r3w-a-w7 v1 —', PH ? 'phone' : 'desktop')
freshOut()
const { browser, page, errors } = await open(PH ? { vp: PHONE, phone: true } : { vp: DESK })
const E = '#eWeek .day[data-day="0"]'
await go(page, 'editsched'); await openList(page, 0)

async function hideLine(re, tag) {
  const L = await readList(page, 0); const l = L.lines.find(x => x.wdi === 0 && re.test(x.text) && x.btn === '✕')
  if (!l) return record(tag, 'no line ' + re)
  await noteGone(page)
  const r = await pressBtn(page, `${E} [data-woff="0.${l.ix}"]`, tag, { phone: PH })
  record(tag, `hid "${l.text.slice(0, 90)}" · note "${r.note}"`)
}
async function signAll() {
  const out = {}
  for (const role of ['cur', 'sked', 'plan', 'appr']) {
    const sel = page.locator(`#eWeek select[data-sign="${role}"][data-signday="0"]:visible`).first()
    if (!(await sel.count())) { out[role] = 'NO SELECT'; continue }
    const opts = await sel.locator('option').evaluateAll(os => os.map(o => o.value).filter(Boolean))
    await sel.selectOption(opts[0]); await sleep(300)
    out[role] = await sel.evaluate(s => s.options[s.selectedIndex]?.text || '')
  }
  return out
}
async function pressPub(attr, tag) {
  const b = page.locator(`#eWeek [${attr}="0"]:visible`).first()
  if (!(await b.count())) return { pressed: false, why: 'absent' }
  if (await b.isDisabled()) return { pressed: false, why: 'disabled: ' + (await b.getAttribute('title')) }
  const label = (await b.innerText()).trim()
  await b.evaluate(e => e.scrollIntoView({ block: 'center' })); await b.click(); await sleep(1000)
  const said = await toastNow(page)
  /* a question the publish raises is pictured and answered by its first go-ahead button */
  const dlg = page.locator('[role="dialog"]:visible, .modal:visible, .confirm:visible').first()
  let asked = null
  if (await dlg.count()) { asked = (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 240); await pic(page, tag + '-asked'); const go2 = dlg.locator('button').filter({ hasText: /^(Publish|Yes|Continue|OK)/ }).first(); if (await go2.count()) { await go2.click(); await sleep(1000) } }
  return { pressed: true, label, said, asked, after: await toastNow(page) }
}

await hideLine(/^Conflict Saber/, 'w7-hide-saber')
record('w7-sign', JSON.stringify(await signAll()))
const p1 = await pressPub('data-beak', 'w7-pub-orig')
record('w7-publish ORIG', JSON.stringify(p1))
await pic(page, 'w7-after-orig', page.locator(E).first())
await openList(page, 0)
await hideLine(/^Conflict Ranger/, 'w7-hide-ranger')
record('w7-sign2', JSON.stringify(await signAll()))
const p2 = await pressPub('data-alpub', 'w7-pub-al')
record('w7-publish AL', JSON.stringify(p2))
/* Edit Schedule's working copy of the published day */
await openList(page, 0)
let L = await readList(page, 0)
record('w7-edit published day', `Edit Schedule, day 0 after publishing: ${L.lines.filter(l => l.wdi === 0).length} lines, ✕ ${L.lines.filter(l => l.btn === '✕').length}, ↺ ${L.lines.filter(l => l.btn === '↺').length}; Saber/Ranger Conflicts ${JSON.stringify(L.lines.filter(l => l.code === 'Conflict' && /Saber|Ranger/.test(l.text)).map(l => [l.text.slice(0, 60), l.hid ? 'struck' : 'plain', l.btn]))}`)
await pic(page, 'w7-edit-published-day-list', page.locator(`${E} [data-dwbox="0"]`).first())

async function lookView(tag) {
  await go(page, 'viewsched')
  await openList(page, 0, '#vWeek')
  const V = await readList(page, 0, '#vWeek')
  const hidden = V.lines.filter(l => l.hid)
  const buttons = await page.evaluate(() => document.querySelectorAll('#vWeek .day[data-day="0"] [data-woff], #vWeek .day[data-day="0"] .witem-mute').length)
  const ver = await page.evaluate(() => { const s = document.querySelector('#vWeek .day[data-day="0"] select.dver'); return s ? { picked: s.options[s.selectedIndex].text, all: [...s.options].map(o => o.text) } : null })
  check(tag + ' no ✕ / ↺', buttons === 0 && V.lines.length > 0, `${V.lines.length} lines drawn, buttons ${buttons}`)
  record(tag + ' struck', `version ${JSON.stringify(ver)} · bar "${V.bar}" · struck lines ${JSON.stringify(hidden.map(l => [l.text.slice(0, 70), l.struck, l.lineTitle]))}`)
  await pic(page, tag + '-list', page.locator('#vWeek .day[data-day="0"] [data-dwbox="0"]').first())
  return { V, ver }
}
const cur = await lookView('w7-saber-view-current')
check('w7-saber-view-current hidden lines struck', cur.V.lines.filter(l => l.hid && l.code === 'Conflict').length >= 2, 'both Conflicts struck on the current version')
/* the ORIG, picked in the version list */
const vs = page.locator('#vWeek .day[data-day="0"] select.dver').first()
if (await vs.count()) {
  const opts = await vs.locator('option').evaluateAll(os => os.map(o => ({ v: o.value, t: o.text })))
  const orig = opts.find(o => /ORIG/i.test(o.t) && !/working/i.test(o.t))
  record('w7-versions', JSON.stringify(opts))
  if (orig) {
    await vs.selectOption(orig.v); await sleep(800)
    await openList(page, 0, '#vWeek')
    const V = await readList(page, 0, '#vWeek')
    const buttons = await page.evaluate(() => document.querySelectorAll('#vWeek .day[data-day="0"] [data-woff]').length)
    check('w7-old-version no ✕ / ↺', buttons === 0 && V.lines.length > 0, `ORIG picked: ${V.lines.length} lines, buttons ${buttons}`)
    record('w7-old-version struck', `ORIG: Conflicts ${JSON.stringify(V.lines.filter(l => l.code === 'Conflict').map(l => [l.text.slice(0, 60), l.hid ? 'struck' : 'plain']))}`)
    await pic(page, 'w7-old-version-list', page.locator('#vWeek .day[data-day="0"] [data-dwbox="0"]').first())
  } else record('w7-old-version', 'no ORIG entry in the version list')
} else record('w7-versions', 'no version list on View-only day 0')

/* an old version: Edit Schedule's plans selector (the day head's "Live working copy ▾"), the ORIG looked at */
{
  await go(page, 'editsched')
  const m = page.locator(`${E} [data-planmenu="0"]:visible`).first()
  if (await m.count()) {
    await m.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await m.click(); await sleep(450)
    const vs = await page.evaluate(() => [...document.querySelectorAll('[data-planpv]')].filter(e => e.offsetParent !== null).map(e => ({ ver: e.dataset.planpv, label: e.innerText.replace(/\s+/g, ' ').trim() })))
    record('w7-plans menu', JSON.stringify(vs))
    await pic(page, 'w7-plans-menu')
    const v = vs.find(x => /^Original|ORIG/.test(x.label))
    if (v) {
      await page.locator(`[data-planpv="${v.ver}"]:visible`).first().click(); await sleep(700)
      await openList(page, 0)
      const V = await readList(page, 0)
      const buttons = await page.evaluate(() => document.querySelectorAll('#eWeek .day[data-day="0"] [data-woff]').length)
      const bar = await page.evaluate(() => (document.querySelector('#eWeek .day[data-day="0"] .dprev-bar')?.innerText || '').replace(/\s+/g, ' ').trim())
      check('w7-old-version no ✕ / ↺', buttons === 0 && V.lines.length > 0, `look at "${v.label}" (bar "${bar}"): ${V.lines.length} lines, buttons ${buttons}`)
      record('w7-old-version struck', `ORIG: Conflicts ${JSON.stringify(V.lines.filter(l => l.code === 'Conflict').map(l => [l.text.slice(0, 60), l.hid ? 'struck' : 'plain']))}`)
      await pic(page, 'w7-old-version-list', page.locator(`${E} [data-dwbox="0"]`).first())
      const back = page.locator(`${E} [data-golive="0"]:visible`).first(); if (await back.count()) { await back.click(); await sleep(500) }
    } else { record('w7-old-version', 'no ORIG in the plans menu'); await page.keyboard.press('Escape') }
  } else record('w7-old-version', 'no plans selector on day 0')
}
/* Ranger, a member: sign out and in within this tab */
await page.keyboard.press('Escape')
if (await page.locator('#logout').isVisible().catch(() => false)) await page.locator('#logout').click()
else { await page.locator('#burger').click(); await sleep(400); await page.locator('#drawerLogout').click() }
await sleep(600)
if (!(await page.locator('#luser').isVisible().catch(() => false))) { const c = page.getByRole('button', { name: /^(Logout|Sign out|Yes|Confirm|OK)/ }); if (await c.count()) { await c.first().click(); await sleep(500) } }
await page.waitForSelector('#luser', { timeout: 8000 })
await page.fill('#luser', 'us'); await page.fill('#lpass', 'us'); await page.click('#loginForm button[type=submit]')
await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(700)
record('w7-member', `signed in: ${JSON.stringify(await page.evaluate(() => ({ me: window.ME && (window.ME.cs || window.ME.id), page: window.CURPAGE })))}; Edit Schedule tab shown ${await page.locator('text=Edit Schedule').first().isVisible().catch(() => false)}`)
await lookView('w7-member-view')
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
