import * as K from '../kr-d-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, pressAt, vis } = K
const J = x => JSON.stringify(x)
const s = await K.open('wb3', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
await K.pick(s, 149); await sleep(900)
say('picked', J((await observe(page)).unit))
await K.go(s, 'inputs'); await sleep(800)
await pressAt(s, await tagBtn(page, '^List$', 'list'), 800)
await pressAt(s, '#inNew', 900)
say('persons149', J(await page.evaluate(() => [...document.querySelectorAll('#inpEditPerson option')].map(o => o.textContent).slice(0, 6))))
await page.selectOption('#inpEditPerson', { index: 1 })
await pressAt(s, await tagBtn(page, '^14$', 'd14'), 400)
await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('wb 149 filing', { delay: 20 })
await pressAt(s, await tagBtn(page, '^Add$', 'add'), 1500)
if (await vis(s, 'button:has-text("No document")').count()) await pressAt(s, await tagBtn(page, '^No document$', 'nodoc'), 1800)
const o0 = await observe(page)
say('set-up', J({ unit: o0.unit, page: o0.page, band: o0.band, undo: await page.evaluate(() => ['undoBtn', 'redoBtn'].map(i => i + ':' + document.getElementById(i).disabled)) }))
await K.shot(s, 'w34b-0-setup')
const win = () => page.evaluate(() => { const e = document.getElementById('inpEditRmk'); return e && e.getBoundingClientRect().width > 1 ? 'OPEN v=' + e.value : 'closed' })
const reopen = async () => { if ((await win()) === 'closed') { await pressAt(s, '#inNew', 900); await pressAt(s, await tagBtn(page, '^14$', 'd14'), 300); await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('wb W34 words', { delay: 20 }) } else { await pressAt(s, '#inpEditRmk', 200) } }
const results = []
async function door(name, act, { keepWin = true } = {}) {
  await reopen()
  await act()
  await sleep(1600)
  const o = await observe(page); const w = await win()
  const pic = await K.shot(s, 'w34b-' + name)
  const nt = await page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); const cs = getComputedStyle(t); return { text: t.textContent.replace(/\s+/g, ' ').trim(), vis: r.width > 1 && cs.opacity !== '0' && cs.visibility !== 'hidden', box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] } })
  say('DOOR', name, J({ unit: o.unit, page: o.page, win: w, toast: nt, band: o.band.length, retryTop: o.retry.map(r => r.top), focus: o.focus, badge: o.badge }))
  results.push({ name, unit: o.unit, page: o.page, win: w, toast: nt, focus: o.focus, pic })
}
await reopen()
say('window', await win())
await door('1-schedules-pick142', async () => { await K.pick(s, 142) })
const lines = async () => { if (!(await vis(s, '.bell-list').count())) await pressAt(s, '#notifyBell', 800); return page.evaluate(() => [...document.querySelectorAll('.bl-line, .bell-list .bl-scroll > *')].filter(e => e.getBoundingClientRect().width > 1).map((e, i) => { e.setAttribute('data-wbl', String(i)); return i + ': ' + e.className + ' | ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 70) })) }
say('lines', J(await lines()))
await K.shot(s, 'w34b-lines')
await door('2-bell-line-142', async () => { const l = await lines(); say('  lines now', J(l)); const idx = l.findIndex(x => /You were added/.test(x)); say('  idx', idx); await pressAt(s, `[data-wbl="${idx}"]`, 700) })
await door('3-lit-bell-press', async () => { if (await vis(s, '.bell-list').count()) await pressAt(s, '#notifyBell', 500); await pressAt(s, '#notifyBell', 700) })
await pressAt(s, '#notifyBell', 400)
say('still on', J((await observe(page)).unit))
await door('4-undo', async () => { await pressAt(s, '#undoBtn', 700) })
say('RESULTS', J(results))
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
