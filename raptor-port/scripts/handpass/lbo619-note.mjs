/* THE LEFT-OUT NOTE AND THE "BLOCKED:" LINE ON THE REAL BUILD, beside their approved drawings (chat 619, 28 Dec 26; D4491;
   docs/mock/2026-12-24-lookback-questions/img/q1-a-*.png and q1-none-*.png). Sat 18 Jul 26: Saber deletes Ranger through Admin → Users,
   drags the first eight men of SXO over 17–19 Jul, gives FO, reads the note, presses its Undo; then Ranger's 18–19 Jul alone.
   Desktop in Chromium at 1536, a phone in WebKit at 402 (a mouse's drag: the finger's own is the walkers').
   Run: HP_SHOTS=<folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/lbo619-note.mjs */
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from '@playwright/test'
import { finishWalk, launchWalk, walkAddress, walkPreview } from './walk-late.mjs'

const SHOTS = process.env.HP_SHOTS
if (!SHOTS) throw new Error('set HP_SHOTS')
mkdirSync(SHOTS, { recursive: true })
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const T = id => `[data-testid="${id}"]`
let bad = 0
const ok = (what, cond, said = '') => { if (!cond) bad++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${what}  ${said}`) }
const DAYS = ['2026-07-17', '2026-07-18', '2026-07-19']

async function run(tag, engine, size, only) {
  const browser = await launchWalk(walkPreview(), engine, { headless: true, ...(engine === chromium && existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}) })
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-07-18T09:00:00+08:00') })
  const p = await ctx.newPage(); p.setDefaultTimeout(15000)
  const errors = []
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  p.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
  const go = async page => {
    const tab = p.locator(`#topnav a[data-page="${page}"]:visible`)
    if (await tab.count()) await tab.first().click(); else { await p.click('#burger'); await p.waitForTimeout(400); await p.locator(`#drawer a[data-page="${page}"]`).first().click() }
    await p.waitForTimeout(900)
  }
  const pic = n => p.screenshot({ path: `${SHOTS}/${tag}-${n}.png` })
  const box = async id => p.locator(T(id)).first().boundingBox()
  const has = (id, d) => p.evaluate(([a, b]) => document.querySelector(`[data-testid="cell-${a}-${b}"]`)?.textContent?.trim() ?? '', [id, d])
  async function drag([id1, d1], [id2, d2]) {
    await p.locator(T(`cell-${id2}-${d1}`)).first().evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await p.waitForTimeout(500)
    const a = await box(`cell-${id1}-${d1}`), z = await box(`cell-${id2}-${d2}`)
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down()
    await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(600)
  }
  try {
    await p.goto(walkAddress(browser) + '/')
    await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
    await p.waitForSelector('#vWeek .day', { state: 'attached' }); await p.waitForTimeout(700)
    await go('admin')
    /* on a phone Admin opens on its list of sections: Users is a tap of its own */
    if (!(await p.locator('[data-acct="acus"] .acc-tap').isVisible())) { await p.getByText('Sign-in and roster').first().click(); await p.waitForTimeout(600) }
    await p.click('[data-acct="acus"] .acc-tap'); await p.waitForTimeout(400)
    await p.click('#accEdDel'); await p.waitForTimeout(800); await p.click('#accEdDel'); await p.waitForTimeout(1200)
    const gone = await p.evaluate(() => ({ d: !!window.PEOPLE.bane.deleted, f: window.PEOPLE.bane.deletedFrom }))
    ok(`${tag} Ranger deleted from 18 Jul`, gone.d && gone.f === DAYS[1], JSON.stringify(gone))
    await go('leavewar'); await p.waitForSelector(T(`cell-bane-${DAYS[0]}`), { state: 'attached', timeout: 30000 }); await p.waitForTimeout(1500)
    const ids = await p.evaluate(d => [...document.querySelectorAll(`[data-testid^="cell-"][data-testid$="-${d}"]`)].map(e => e.getAttribute('data-testid').slice(5, -11)), DAYS[0])
    const eight = ids.slice(0, 8)
    ok(`${tag} Ranger among the first eight`, eight.includes('bane'), eight.join(' '))
    const was = {}; for (const id of eight) was[id] = await Promise.all(DAYS.map(d => has(id, d)))
    await drag([eight[0], DAYS[0]], [eight[7], DAYS[2]])
    ok(`${tag} the drag window is up`, await p.locator(T('select-sheet')).isVisible(), await p.locator(T('sel-who')).textContent().catch(() => ''))
    await p.click(T('sel-oil')); await p.waitForTimeout(400); await p.fill(T('sel-oil-why'), 'Weekend exercise'); await pic('1-before-press')
    await p.click(T('sel-oil-give')); await p.waitForTimeout(700); await pic('2-note')
    const words = await p.locator(T('oil-left-words')).textContent().catch(() => '')
    ok(`${tag} the note`, words === 'OIL granted, except to Ranger on 18–19 Jul. Ranger was deleted from 18 Jul.', words)
    ok(`${tag} the window is gone`, !(await p.locator(T('select-sheet')).isVisible()))
    const look = await p.locator(T('oil-left-note')).evaluate(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { l: r.left, t: r.top, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, bg: s.backgroundColor, edge: s.border, font: s.fontSize, wrap: e.scrollWidth > e.clientWidth } }).catch(e => String(e))
    console.log(tag, 'note box', JSON.stringify(look))
    const now = {}; for (const id of eight) now[id] = await Promise.all(DAYS.map(d => has(id, d)))
    console.log(tag, 'cells', JSON.stringify(now))
    ok(`${tag} FO for the seven on all three days, Ranger's 17 Jul alone`, eight.every(id => id === 'bane' ? /FO/.test(now[id][0]) && !/FO/.test(now[id][1] + now[id][2]) : now[id].every(x => /FO/.test(x) || was[id].some(Boolean))))
    await p.click(T('oil-left-undo')); await p.waitForTimeout(700); await pic('3-undone')
    const after = {}; for (const id of eight) after[id] = await Promise.all(DAYS.map(d => has(id, d)))
    ok(`${tag} Undo takes all of it back`, JSON.stringify(after) === JSON.stringify(was), JSON.stringify(after))
    await drag(['bane', DAYS[1]], ['bane', DAYS[2]])
    await p.click(T('sel-oil')); await p.waitForTimeout(400); await p.fill(T('sel-oil-why'), 'Weekend exercise')
    const g0 = await box('sel-oil-give'); await p.click(T('sel-oil-give')); await p.waitForTimeout(600); await pic('4-blocked')
    const g1 = await box('sel-oil-give'), said = await p.locator(T('sel-blocked')).textContent().catch(() => '')
    ok(`${tag} his barred days alone`, said === 'Blocked: Ranger was deleted from 18 Jul. Nothing was saved. Pick only days before 18 Jul.', said)
    ok(`${tag} "Give FO" keeps its place`, Math.abs(g0.y - g1.y) < 1 && Math.abs(g0.x - g1.x) < 1, `${g0.x},${g0.y} → ${g1.x},${g1.y}`)
    ok(`${tag} no errors on the page`, !errors.length, errors.join(' | ').slice(0, 400))
  } catch (e) { bad++; console.log('STOPPED', tag, e.message.split('\n')[0]); await pic('stopped').catch(() => {}) }
  await browser.close()
}
const which = process.env.ONLY || 'desk,phone'
if (which.includes('desk')) await run('desk', chromium, { width: 1536, height: 864 })
if (which.includes('phone')) await run('phone', webkit, { width: 402, height: 874 })
console.log(bad ? `${bad} FAILED` : 'ALL PASS')
await finishWalk(bad ? 1 : 0)
