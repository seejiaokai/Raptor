// Step 13, the rest of ordinary editing, no change of week, at each size: In-time lines, a name dragged, + Row and Auto sort on the board, a wave's title.
// After each press the day is read as shown and again after a reload: anything drawn late or wrong differs.
import * as L from './lib.mjs'
const D6 = '#eWeek .day[data-day="6"]:not(.peek) '
const words = p => p.evaluate(s => [...document.querySelectorAll(s + '[data-txt],' + s + '[data-itline],' + s + '[data-slot]')].map(e => (e.dataset.txt || e.dataset.itline || e.dataset.slot) + '=' + e.innerText.replace(/\s+/g, ' ').trim()), D6)
const model = p => p.evaluate(() => { const d = window.DAYS[6]; return JSON.stringify([d.waves.map(w => [w.label, w.intimes]), d.dutyWaves?.map(b => b.rows.map(r => [r.role, r.str, r.end, r.id])), d.sims.oft.map(r => [r.label, r.str, r.p])]) })
async function run(w) {
  const c = await L.open({ w, h: 874, phone: w < 600, state: process.env.STATE }), { p } = c, id = 's13-edit-' + w, bad = [], done = [], pics = []
  const vis = s => p.locator(s).filter({ visible: true }).first(), press = async s => { const b = vis(s); await b.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); if (c.phone) await b.tap({ timeout: 5000 }); else await b.click({ timeout: 5000 }); await p.waitForTimeout(250) }
  const step = async (t, want) => { await p.waitForTimeout(350); const g = await want(); done.push(t); if (g !== true) bad.push(`${t}: ${g}`) }
  const its = () => p.evaluate(s => [...document.querySelectorAll(s + '[data-itline]')].map(e => e.innerText.replace(/\u00a0/g, ' ').trim()).join(' | '), D6)
  const eq = (a, b) => a === b || `reads "${a}", not "${b}"`
  try {
    await L.park(p, 6); await press(D6 + '[data-itadd="6|0"]')
    const l0 = L.box(p, '[data-itline="6|0|0"]', 6); await L.type(c, l0, 'VL IN TIME 0900'); const held = await L.held(p); if (held !== '6|0|0') bad.push('the caret is in ' + held)
    await p.keyboard.press('Shift+Enter'); await p.keyboard.type('WX/NOTAM 0930'); await press(D6 + '[data-txt="gr:6.0.rmks"]')
    await step('two In-time lines', async () => eq(await its(), 'VL IN TIME 09:00 | WX/NOTAM 09:30'))
    await L.type(c, L.box(p, '[data-itline="6|0|1"]', 6), 'WX/NOTAM 0945'); await press(D6 + '[data-txt="gr:6.0.rmks"]')
    await step('the second line changed', async () => eq(await its(), 'VL IN TIME 09:00 | WX/NOTAM 09:45'))
    await L.type(c, L.box(p, '[data-itline="6|0|0"]', 6), ''); await press(D6 + '[data-txt="gr:6.0.rmks"]')
    await step('the first line emptied', async () => eq(await its(), 'WX/NOTAM 09:45')); pics.push(await L.pic(p, id + '-lines'))
    await press('#undoBtn'); await step('Undo', async () => eq(await its(), 'VL IN TIME 09:00 | WX/NOTAM 09:45'))
    // a name dragged with the remark beside it just typed
    await L.type(c, L.box(p, '[data-txt="dr:6.0.0.rmks"]', 6), 'KEYS WITH SDO')
    const mid = async s => { const b = await p.locator(D6 + s).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
    await p.locator(D6 + '[data-fill="g:6.0.+"]').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(700)
    const a = await mid('[data-slot="d:6.0.0"]'); let z = await mid('[data-fill="g:6.0.+"]')
    if (c.phone) { const t = (type, q) => c.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1], id: 1 }] : [] }); await t('touchStart', a); await p.waitForTimeout(600); await t('touchMove', [a[0] + 4, a[1] + 8]); await p.waitForTimeout(120); z = await mid('[data-fill="g:6.0.+"]'); for (let i = 1; i <= 10; i++) { await t('touchMove', [a[0] + (z[0] - a[0]) * i / 10, a[1] + (z[1] - a[1]) * i / 10]); await p.waitForTimeout(25) } await t('touchEnd') }
    else { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(a[0] + 8, a[1] + 8, { steps: 3 }); await p.waitForTimeout(100); z = await mid('[data-fill="g:6.0.+"]'); await p.mouse.move(...z, { steps: 12 }); await p.waitForTimeout(100); await p.mouse.up() }
    await p.waitForTimeout(500); await press(D6 + '[data-txt="dn:6.1"]')
    await step('Dash dragged to the ground event, the remark kept', async () => { const v = await words(p); return (v.includes('dr:6.0.0.rmks=KEYS WITH SDO') && v.some(x => /^g:6\.0.*=Dash/.test(x)) && !v.some(x => /^d:6\.0\.0=Dash/.test(x))) || v.filter(x => /^(g:|d:|dr:6.0.0.rmks)/.test(x)).join(' ') }); pics.push(await L.pic(p, id + '-dragged'))
    // the board: a sim row added above in time, sorted while its start is still held
    await press(D6 + '[data-sbday="6"]'); await p.waitForTimeout(400); await press('#schedBoard [data-sradd="6.oft"]')
    for (const [k, v] of [['sr:6.oft.1.label', 'EP-6'], ['sr:6.oft.1.end', '0715'], ['sr:6.oft.1.str', '0600']]) { await L.type(c, p.locator(`#schedBoard [data-bfld="${k}"]`).first(), v); await p.waitForTimeout(300) }
    await press('#schedBoard [data-sortsec="s.6.oft"]'); await step('Auto sort with the start held', async () => eq(await p.evaluate(() => window.DAYS[6].sims.oft.map(r => r.label + ' ' + r.str).join()), 'EP-6 06:00,EP-4 08:00')); pics.push(await L.pic(p, id + '-sorted'))
    await step('the board shows it', async () => eq(await p.locator('#schedBoard [data-bfld="sr:6.oft.0.str"]').first().inputValue(), '06:00'))
    await press('#sbDone'); await p.waitForTimeout(300); await L.park(p, 6)
    await L.type(c, L.box(p, '[data-txt="wl:6.0"]', 6), 'WAVE 7'); await press(D6 + '[data-txt="gr:6.0.rmks"]'); await step('the wave renamed', async () => eq(await L.seen(p, '[data-txt="wl:6.0"]', 6), 'WAVE 7'))
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(500)
    const v1 = await words(p), m1 = await model(p); await L.signin(p); await L.park(p, 6); const v2 = await words(p), m2 = await model(p)
    if (m1 !== m2) bad.push('the reload holds something else'); const d = v1.filter((x, i) => x !== v2[i]); if (d.length || v1.length !== v2.length) bad.push('shown before the reload and not after: ' + d.slice(0, 4).join(', '))
    L.say(id, !bad.length && !p.errs.length, `${done.length} edits (${done.join(', ')}), then a reload: ${bad.join('; ') || 'each as typed, ' + v1.length + ' boxes read the same after the reload'} ${p.errs[0] || ''}`, pics.join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED after ' + done.at(-1) + ': ' + String(e).slice(0, 240) + ' ' + bad.join('; '), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
await Promise.all([402, 1536, 1229].map(run))
