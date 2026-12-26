/* THE LOOK AT "AFFECTS SCHEDULE · EVERYTHING" on the built app, beside the approved drawing DR2 (D4295) — step 7 of
   [DRAFT-COUNT-HANDOVER], 25 Dec 26. A phone 402 wide and a desktop 1229 wide, as drawn, and a phone 320 wide. Every line in
   the window is made here by the app's own controls — a CAT on Quals, a note on the Inputs calendar, a typed start — then
   the window is opened by its own buttons and its choice pressed. Pictures at 2x, as the drawing's.
   WALK_PORT=auto HP_SHOTS=<folder on D> node scripts/handpass/changes-view-look.mjs */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { walkPreview, launchWalk, walkAddress, finishWalk } from './walk-late.mjs'

const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const SHOTS = process.env.HP_SHOTS
if (!SHOTS) throw Error('HP_SHOTS is not set: the pictures go to a folder on D')
mkdirSync(SHOTS, { recursive: true })

const browser = await launchWalk(walkPreview(), chromium, { headless: true, ...(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}) })
const BASE = walkAddress(browser)
const out = [], errors = []
let bad = 0
const say = (ok, what) => { out.push(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) bad++; console.log(out.at(-1)) }

for (const [name, width, height] of [['402', 402, 874], ['1229', 1229, 800], ['320', 320, 640]]) {
  const phone = width < 620
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, ...(phone ? { hasTouch: true, isMobile: true } : {}) })
  await ctx.clock.install({ time: new Date(2026, 6, 13, 9, 12) })
  const page = await ctx.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', e => errors.push(`${name} PAGEERROR ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`${name} ${m.text()}`) })
  page.on('response', r => { if (r.status() >= 400) errors.push(`${name} HTTP ${r.status()} ${r.url()}`) })
  const signIn = async who => {
    await page.goto(BASE + '/')
    await page.fill('#luser', who); await page.fill('#lpass', who === 'ad' ? 'a' : 'us')
    await page.click('#loginForm button[type=submit]')
    await page.waitForSelector('#vWeek .day', { state: 'attached' })
  }
  const go = async p => { await page.evaluate(x => window.go(x), p); await page.waitForFunction(x => window.CURPAGE === x, p); await page.waitForTimeout(400) }
  const win = page.locator('.chgwin:not([hidden])')
  const pic = async id => { await page.waitForTimeout(250); await win.screenshot({ path: join(SHOTS, `${id}-${name}.png`) }) }
  const read = () => page.evaluate(() => {
    const w = document.querySelector('.chgwin'), wr = w.getBoundingClientRect()
    const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.x - wr.x, r.y - wr.y, r.width, r.height].map(n => +n.toFixed(1)) }
    const chips = [...w.querySelectorAll('.cw-view button')]
    return {
      on: chips.filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.textContent).join(),
      all: w.querySelectorAll('.win-tab')[1]?.querySelector('.c')?.textContent, small: w.querySelector('.win-ttl small')?.textContent,
      body: w.querySelector('.cw-body')?.textContent.replace(/\s+/g, ' ').trim(),
      focus: document.activeElement?.textContent, over: w.querySelector('.cw-body').scrollWidth - w.querySelector('.cw-body').clientWidth,
      boxes: { win: [wr.width, wr.height], days: box(w.querySelector('.cw-days')), view: box(w.querySelector('.cw-view')), chips: chips.map(box), group: box(w.querySelector('.cw-grp')), body: box(w.querySelector('.cw-body')), show: box(w.querySelector('.cw-none button')) },
      row: w.querySelector('.cw-body > *') ? Math.round(w.querySelector('.cw-body').getBoundingClientRect().height) : 0,
    }
  })
  const measures = {}
  try {
    await signIn('ad')
    await go('quals')
    await page.locator('#qEdit').click(); await page.locator('[data-lvl="dj"]').first().selectOption('B'); await page.locator('#qSave').click()
    await go('inputs')
    const cal = page.locator('#inCalBtn'); if (await cal.isVisible().catch(() => false)) await cal.click()
    await page.locator('[data-icday="2026-07-14"]').press('Enter')
    await page.getByRole('button', { name: '+ Note' }).click()
    await page.locator('.ic-newnote input').fill('Room 2'); await page.locator('.ic-newnote input').press('Enter')
    await page.waitForTimeout(300); await page.keyboard.press('Escape')
    await go('editsched')
    await page.evaluate(() => { window.txtSet('ap:0.0.str', '07:40'); window.afterSchedMutate() })
    await page.locator('#histBtn:visible').first().click()
    await win.locator('.win-tab').nth(1).click()
    if (!phone) { await win.locator('.cw-day').last().focus(); await page.keyboard.press('Tab') }
    let r = await read(); measures.edit = r.boxes
    say(r.on === 'Affects schedule', `${name} Edit Schedule starts on "Affects schedule"`)
    say(r.all === '2' && r.small === '2 entries this week' && !r.body.includes('Room 2'), `${name} it holds the start and the CAT, not the note: tab ${r.all}, "${r.small}"`)
    if (!phone) say(r.focus === 'Affects schedule', `${name} Tab from the last day reaches the choice`)
    say(r.over <= 0, `${name} nothing runs past the window's side`)
    await pic('edit')
    if (phone) await win.locator('.cw-view button').nth(1).tap(); else await page.keyboard.press('ArrowRight')
    r = await read(); measures.every = r.boxes
    say(r.on === 'Everything' && r.all === '3' && r.small === '3 entries this week' && r.body.includes('Room 2'), `${name} "Everything" adds the note: tab ${r.all}`)
    if (!phone) say(r.focus === 'Everything', `${name} the arrow moved the keys with it`)
    await pic('every')
    if (phone) {
      await win.locator('.win-hide').click(); await page.waitForTimeout(200)
      say((await win.textContent()).includes('3 entries'), `${name} the slim bar counts the view shown`)
      await pic('bar'); await win.locator('.cw-barbtn').click()
    }
    await win.locator('.win-x').click(); await page.locator('#histBtn:visible').first().click(); await win.locator('.win-tab').nth(1).click()
    r = await read(); say(r.on === 'Affects schedule', `${name} closed and opened again: "Affects schedule"`)
    await win.locator('.cw-day').nth(2).click()
    r = await read(); measures.empty = r.boxes
    say(r.body === 'No changes on Tuesday affect the schedule. Show everything', `${name} Tuesday: "${r.body}"`)
    await pic('empty')
    await win.locator('.cw-none button').click()
    r = await read(); say(r.on === 'Everything' && r.all === '1' && r.focus === 'Everything', `${name} "Show everything" switches, the keys on it`)
    await pic('empty-pressed')
    await win.locator('.win-x').click()
    await page.locator('#eWeek [data-sbday="0"]:visible').first().click()
    await page.locator('#sbHist:visible').click(); await win.locator('.win-tab').nth(1).click()
    r = await read(); say(r.on === 'Affects schedule' && r.all === '2', `${name} the Scheduler Board, Monday: "${r.on}", ${r.all}`)
    await pic('board')
    await signIn('us'); await go('viewsched')
    await page.locator('#vWeek [data-chgday="0"]:visible').first().click(); await win.locator('.win-tab').nth(1).click()
    r = await read(); say(r.on === 'Everything' && r.all === '2', `${name} a member on View-only Sched, Monday: "${r.on}", ${r.all}`)
    await pic('view')
    await win.locator('.cw-view button').first().click()
    r = await read(); say(r.on === 'Affects schedule', `${name} and he may switch it`)
  } catch (e) {
    say(false, `${name} stopped: ${String(e.message).split('\n').slice(0, 6).join(' | ')}`)
    await page.screenshot({ path: join(SHOTS, `stopped-${name}.png`) }).catch(() => {})
  }
  out.push(`${name} measures ${JSON.stringify(measures)}`)
  await ctx.close()
}
say(!errors.length, `no page error, console error or failed request${errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''}`)
writeFileSync(join(SHOTS, 'result.txt'), out.join('\n') + '\n')
await finishWalk(bad ? 1 : 0)
