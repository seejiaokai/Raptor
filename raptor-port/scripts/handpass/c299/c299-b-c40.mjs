// c299-b-c40 v1 (Walker B) — C40 again: the Data page's clean-ups need a period; choose one that enables the button, press, read the question, confirm;
// then reload and read Display's colours.
import * as W from './c299-b-lib2.mjs'
W.lot('c40b', 'v1')
const { s } = await W.world(W.DESK, { sqn150: false })
await W.display(s); await W.saveColour(s, 149, 120, null, 'c40-save149')
await W.saveColour(s, 142, 280)
const before = await W.rowColours(s)
await W.adminCat(s, 'Data'); await W.sleep(600)
const opts = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin select')].filter(e => e.getBoundingClientRect().width > 1).map(e => ({ id: e.id, opts: [...e.options].map(o => o.value + '=' + o.textContent.trim()) })))
W.row('C40-selects', 'RECORD', opts)
const selIds = opts.map(o => o.id)
let idx = 0
for (const sid of selIds) {
  idx++
  const sel = s.page.locator(`#${sid}`)
  const options = opts.find(o => o.id === sid).opts
  const pick = 'before=Anything older than a date'
  await sel.selectOption('before').catch(() => {})
  await W.sleep(400)
  const dbx = await s.page.evaluate(i => { const b = [...document.querySelectorAll('#admData .datebox, #admData button.datebox, #admData [class*="datebox"]')].filter(e => e.getBoundingClientRect().width > 1 && e.tagName === 'BUTTON')[i]; if (!b) return null; b.setAttribute('data-c299b-dbx', '1'); return b.className }, idx - 1)
  if (dbx) {
    await W.press(s, '[data-c299b-dbx="1"]', `c40b-${idx}-datebox`, 700)
    const day = await s.page.evaluate(() => { const d = [...document.querySelectorAll('button, td, [role="gridcell"]')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().top > 100 && /^(15|20|10)$/.test(e.textContent.trim()) && !e.disabled)[0]; if (!d) return null; d.setAttribute('data-c299b-day', '1'); return d.tagName })
    W.row(`C40-${idx}-day`, 'RECORD', { dbx, day })
    if (day) await W.press(s, '[data-c299b-day="1"]', `c40b-${idx}-day`, 700)
    await s.page.evaluate(() => document.querySelectorAll('[data-c299b-dbx],[data-c299b-day]').forEach(e => { e.removeAttribute('data-c299b-dbx'); e.removeAttribute('data-c299b-day') }))
  }
  const btnText = idx === 1 ? 'Clear old clutter…' : 'Clear edit history…'
  const info = await s.page.evaluate(t => { const b = [...document.querySelectorAll('#page-admin button')].find(x => x.textContent.trim() === t && x.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-c299b-clr', '1'); return { disabled: b.disabled } }, btnText)
  W.row(`C40-${idx}-ready`, 'RECORD', { picked: pick, button: btnText, info })
  await W.shot(s, `c40b-${idx}-ready`)
  if (info && !info.disabled) {
    await W.press(s, '[data-c299b-clr="1"]', `c40b-${idx}-pressed`, 800)
    const dlg = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role="dialog"], [class*="confirm"], [class*="modal"], [class*="card"]')].filter(e => e.getBoundingClientRect().width > 1 && /sure|permanent|remove|clear|delete/i.test(e.textContent)).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 220)).slice(0, 3))
    W.row(`C40-${idx}-question`, 'RECORD', { dialog: dlg, note: await W.note(s) })
    const conf = await s.page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.getBoundingClientRect().width > 1 && /^(yes|clear|delete|remove|confirm)/i.test(x.textContent.trim()) && !/^Clear (old clutter|edit history)…$/.test(x.textContent.trim())); const b = bs[0]; if (!b) return null; b.setAttribute('data-c299b-ok', '1'); return b.textContent.trim() })
    if (conf) { await W.press(s, '[data-c299b-ok="1"]', `c40b-${idx}-confirmed`, 1000); W.row(`C40-${idx}-confirmed`, 'RECORD', { with: conf, note: await W.note(s), notes: await s.page.evaluate(() => (window.__a282notes || []).slice(-3)) }) }
    else { W.row(`C40-${idx}-no-confirm-button`, 'RECORD', { where: 'no Yes/Clear button found' }); await s.page.keyboard.press('Escape') }
    await s.page.evaluate(() => document.querySelectorAll('[data-c299b-clr],[data-c299b-ok]').forEach(e => { e.removeAttribute('data-c299b-clr'); e.removeAttribute('data-c299b-ok') }))
    await W.sleep(500)
  }
}
await s.page.reload(); await s.page.waitForSelector('#luser, #page-admin, #vWeek .day', { timeout: 30000 }); await W.sleep(700)
if (await W.shown(s, '#luser')) await W.signIn(s, 'ad')
await W.display(s); await W.shot(s, 'c40b-display-after')
const after = await W.rowColours(s)
W.row('C40-colours-after', 'RECORD', { survived149: after['149'].text === before['149'].text, survived142: after['142'].text === before['142'].text, before: [before['149'].text, before['142'].text], after: [after['149'].text, after['142'].text] })
await W.finish()
