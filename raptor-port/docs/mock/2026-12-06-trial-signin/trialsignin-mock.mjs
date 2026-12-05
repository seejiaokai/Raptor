/* THE HOSTING TRIAL'S SIGN-IN PAGES, DRAWN ON THE REAL APP (6 Dec 26) — for his look before anything is built (D1625).
   The design: docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md §1, §5, §8. The words: words.md beside
   this file.

   What is real and what is drawn in:
   - p1, p2 (and p2's busy Retry): the real sign-in page of the normal build, its own TALON mark kept; the sign-in card,
     the "Training · Availability…" line and the build note HIDDEN (display:none, never removed — the app owns them), and
     a new card appended in their place, built from the suspended screen's own markup (AccessScreen.tsx) and only the
     classes the app already has: login-card acc-card, acc-h, acc-p, go. No style is added to the page.
   - q2: the REAL "Your access is suspended" screen, reached through the app's own controls (the admin suspends Ranger's
     account on Admin → Users, then Ranger signs in). Today's frame rings its Sign out; option A's frame hides it.
   - q1: the REAL start-up claw (index.html #bootclaw), held on screen by holding back the app's script; motion is set to
     "reduce", so the claw is drawn whole and still (the app's own look for a reader who asked for less motion). Option B
     appends one line under it in the app's existing "Still loading…" style (class pgclaw-still) — no new rule.

   Run: serve the normal build on 4191 (`npx vite preview --port 4191 --strictPort`), then
   `node docs/mock/2026-12-06-trial-signin/trialsignin-mock.mjs` from raptor-port/ (with ONLY=new, only the pictures
   added for Q3 B / C and Q2's revised option A: p1-q3b-phone, p1-q3c-phone, q2-a2-phone, q2-a2-compare). */
import { chromium, webkit } from 'playwright'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = process.env.BASE || 'http://localhost:4191'
// the repo's browser fallback, as playwright.config.ts does
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

/* his iPhone's own size (the mock-up method: 402 x 874, WebKit, touch, 3x — never a near size typed by hand) and his PC
   (1536 x 864 at 125%) */
const PHONE = {
  viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
}
const DESK = { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 }

// ---- the words (words.md carries the reasons) ----
const P1 = {
  h: 'This account isn’t on the list',
  p: [
    'TALON opens only for the Microsoft accounts on its list. There’s nothing to press or wait for here.',
    'TALON has no sign-out of its own here. To use another account, sign out of Microsoft at the top of the screen or in the Power Apps app’s menu, then sign in with that account.',
  ],
}
const P2 = {
  h: 'Microsoft hasn’t answered yet',
  p: [
    'TALON asked Microsoft who’s signed in and has had no answer. That’s usually a slow connection.',
    'Retry asks again. If Microsoft still doesn’t answer, close TALON and open it again.',
  ],
  btn: 'Retry',
  busy: 'Asking Microsoft…',
}
const Q1B = 'Asking Microsoft who’s signed in…'
/* Q3's options B and C for page 1 (words-fable-2.md §1, the second Fable review): line 1 changes, line 2 as P1 */
const P1_Q3B = { h: P1.h, p: ['This is a trial of TALON, and only two Microsoft test accounts are on its list. There’s nothing to press or wait for here.', P1.p[1]] }
const P1_Q3C = { h: P1.h, p: ['TALON opens only for the Microsoft accounts on its list. No other account can be added, so there’s nothing to press or wait for here.', P1.p[1]] }

const problems = []
const check = (ok, what) => { if (!ok) problems.push(what); console.log((ok ? 'ok   ' : 'FAIL ') + what) }

function watch(page, label) {
  page.on('pageerror', e => problems.push(`${label} page error: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') console.log(`  (${label} console) ${m.text()}`) })
  page.on('response', r => { if (r.status() >= 400) console.log(`  (${label} http ${r.status()}) ${r.url()}`) })
}

/* sign in without typing: on an emulated phone a focused box under 16px zooms the page, and every later picture comes
   out zoomed (the mock-up method's trap) — so the value is set through the box's own input event and the form submitted */
async function signIn(page, user, pass) {
  await page.waitForSelector('#loginForm')
  await page.evaluate(([u, p]) => {
    const set = (sel, v) => {
      const el = document.querySelector(sel)
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
    set('#luser', u); set('#lpass', p)
    document.querySelector('#loginForm').requestSubmit()
  }, [user, pass])
  await page.waitForTimeout(600)
}

/* the start-up claw gone (it fades after the app draws), and the passing note hidden: the test WebKit on this PC cannot
   store documents, so the app's "Couldn't save that document" note rises on load — a test-browser artefact, not part
   of these screens (the mock-up method: hide transient notes) */
async function settle(page) {
  await page.waitForSelector('#bootclaw', { state: 'detached', timeout: 15000 }).catch(() => {})
  await page.evaluate(() => { const t = document.getElementById('toastEl'); if (t) t.style.display = 'none' })
  check(await page.locator('#bootclaw').count() === 0, 'the start-up claw has gone before the picture')
}

/* the new card in place of the sign-in card: the sign-in screen's other parts hidden, never removed */
async function injectCard(page, spec, busy = false) {
  await page.waitForSelector('#loginForm', { state: 'attached' })
  await settle(page)
  await page.evaluate(([spec, busy]) => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur()
    for (const sel of ['.lb-sub', '#loginForm', '.login-build']) {
      const el = document.querySelector(sel); if (el) el.style.display = 'none'
    }
    document.querySelector('#mockCard')?.remove()
    const card = document.createElement('div')
    card.className = 'login-card acc-card'
    card.id = 'mockCard'
    const h = document.createElement('h2'); h.className = 'acc-h'; h.textContent = spec.h; card.appendChild(h)
    for (const t of spec.p) { const p = document.createElement('p'); p.className = 'acc-p'; p.textContent = t; card.appendChild(p) }
    if (spec.btn) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.id = 'mockRetry'
      b.textContent = busy ? spec.busy : spec.btn
      if (busy) { b.disabled = true; b.setAttribute('aria-busy', 'true') }
      card.appendChild(b)
    }
    document.querySelector('.login-wrap').appendChild(card)
  }, [spec, busy])
}

async function measureCard(page, label) {
  const m = await page.evaluate(() => {
    const card = document.querySelector('#mockCard').getBoundingClientRect()
    const mark = document.querySelector('.lb-mark').getBoundingClientRect()
    const b = document.querySelector('#mockRetry')
    const br = b ? b.getBoundingClientRect() : null
    const lines = b ? Math.round(b.getBoundingClientRect().height) : null
    const ps = [...document.querySelectorAll('#mockCard .acc-p')].map(p => Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight)))
    return {
      card: { top: Math.round(card.top), bottom: Math.round(card.bottom), left: Math.round(card.left), right: Math.round(card.right) },
      markBottom: Math.round(mark.bottom), btnInCard: br ? (br.left >= card.left && br.right <= card.right) : null, btnHeight: lines,
      pLines: ps, vw: innerWidth, vh: innerHeight, overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }
  })
  console.log(`  ${label}:`, JSON.stringify(m))
  check(!m.overflow, `${label}: no sideways scroll`)
  check(m.card.bottom <= m.vh, `${label}: the card ends on the first screen (bottom ${m.card.bottom} of ${m.vh})`)
  if (m.btnInCard !== null) check(m.btnInCard, `${label}: Retry sits inside the card`)
  return m
}

async function drawNewPages(browserType, ctxOpts, suffix) {
  const browser = await browserType.launch({ headless: true, ...(browserType === chromium ? launchOptions : {}) })
  const ctx = await browser.newContext(ctxOpts)
  const page = await ctx.newPage(); watch(page, suffix)
  await page.goto(BASE + '/')
  await injectCard(page, P1)
  check(await page.locator('#mockCard .go').count() === 0, `p1-${suffix}: no button on "not on the list"`)
  await measureCard(page, `p1-${suffix}`)
  await page.screenshot({ path: join(HERE, `p1-${suffix}.png`) })
  await injectCard(page, P2)
  await measureCard(page, `p2-${suffix}`)
  await page.screenshot({ path: join(HERE, `p2-${suffix}.png`) })
  if (suffix === 'phone') {
    await injectCard(page, P2, true)
    check(await page.locator('#mockRetry[disabled]').count() === 1, 'p2-busy: Retry is not pressable while it waits')
    await measureCard(page, 'p2-busy-phone')
    await page.screenshot({ path: join(HERE, 'p2-busy-phone.png') })
  }
  await browser.close()
}

/* the admin suspends Ranger's account on Admin → Users, then Ranger signs in: the real suspended screen */
async function reachSuspended(page) {
  await page.goto(BASE + '/')
  await signIn(page, 'ad', 'a')
  await page.evaluate(() => window.go('admin')); await page.waitForTimeout(500)
  // on a phone Admin opens on its list of sections: Users first
  const users = page.getByText('Sign-in and roster', { exact: true })
  if (await users.count() && await users.first().isVisible()) { await users.first().click(); await page.waitForTimeout(400) }
  // the app keeps hidden copies of its lists: the first VISIBLE row is the one pressed
  const row = page.locator('[data-acct="acus"] .acc-tap >> visible=true')
  if (await row.count() === 0) await page.screenshot({ path: join(HERE, '_debug-admin.png') })
  await row.first().scrollIntoViewIfNeeded(); await row.first().click(); await page.waitForTimeout(300)
  await page.locator('#accEdOnOff >> visible=true').first().click(); await page.waitForTimeout(400)
  // sign out through the app's own control (on a phone the side menu's)
  const out = page.locator('#logout')
  if (await out.count() && await out.first().isVisible()) await out.first().click()
  else { await page.click('#burger'); await page.waitForTimeout(300); await page.click('#drawerLogout') }
  await page.waitForTimeout(500)
  await signIn(page, 'us', 'us')
  check(await page.locator('#accessOff').count() === 1, 'q2: the real "Your access is suspended" screen is up for Ranger')
}

/* Q2: the real suspended screen, today and without its Sign out (option A) */
async function drawQ2() {
  const browser = await webkit.launch({ headless: true })
  const ctx = await browser.newContext(PHONE)
  const page = await ctx.newPage(); watch(page, 'q2')
  await reachSuspended(page)
  const words = await page.locator('#accessOff .acc-card').innerText()
  console.log('  q2 today words:', JSON.stringify(words))
  const clipOf = async () => page.evaluate(() => {
    const r = document.querySelector('#accessOff .login-wrap').getBoundingClientRect()
    const top = Math.max(0, Math.floor(r.top - 24)), bottom = Math.min(innerHeight, Math.ceil(r.bottom + 40))
    return { x: 0, y: top, width: innerWidth, height: bottom - top }
  })
  await settle(page)
  // today: the Sign out ringed on the element itself (an outline takes no room) and named by a tag laid over the still page
  const before = await page.evaluate(() => JSON.stringify(document.querySelector('#accOut').getBoundingClientRect()))
  await page.evaluate(() => {
    const b = document.querySelector('#accOut')
    b.style.outline = '2.5px solid #F5B942'; b.style.outlineOffset = '4px'
    const r = b.getBoundingClientRect()
    const tag = document.createElement('div'); tag.id = 'mockTag'
    tag.textContent = 'Goes in the trial'
    Object.assign(tag.style, { position: 'fixed', zIndex: 9999, left: `${r.left + r.width / 2}px`, top: `${r.bottom + 12}px`,
      transform: 'translateX(-50%)', background: '#F5B942', color: '#111', font: '700 12px/1 system-ui, sans-serif',
      padding: '5px 9px', borderRadius: '6px', whiteSpace: 'nowrap' })
    document.body.appendChild(tag)
  })
  const after = await page.evaluate(() => JSON.stringify(document.querySelector('#accOut').getBoundingClientRect()))
  check(before === after, 'q2: the ring leaves the Sign out button exactly where it was')
  const clip = await clipOf()
  const tagBottom = await page.evaluate(() => document.querySelector('#mockTag').getBoundingClientRect().bottom)
  check(tagBottom <= clip.y + clip.height, 'q2: the tag is inside the cropped picture')
  const today = await page.screenshot({ clip })
  // option A: the same screen with its Sign out hidden, nothing else touched
  await page.evaluate(() => {
    document.querySelector('#mockTag').remove()
    const b = document.querySelector('#accOut'); b.style.outline = ''; b.style.display = 'none'
  })
  check(!(await page.locator('#accOut').isVisible()), 'q2 option A: no Sign out on the screen')
  const optA = await page.screenshot({ clip })
  await page.screenshot({ path: join(HERE, 'q2-a-phone-alone.png') })
  await browser.close()
  return { today, optA, clip }
}

/* Q1: the real start-up claw. Holding the app's script back stalls the browser's picture-taking, so instead the app loads,
   and the claw's own markup — read from the served page itself — is put back over it: its rules stay in the page's head
   after the app takes the element away, so it is drawn by the app's own rules, as at every start. */
async function drawQ1() {
  const html = await (await fetch(BASE + '/')).text()
  const start = html.indexOf('<div id="bootclaw"')
  const end = html.indexOf('<div id="root"', start)
  const claw = html.slice(start, end).trim()
  check(start > 0 && claw.endsWith('</div>'), 'q1: the claw’s markup read from the served page')
  const browser = await webkit.launch({ headless: true })
  const ctx = await browser.newContext({ ...PHONE, reducedMotion: 'reduce' })
  const page = await ctx.newPage(); watch(page, 'q1')
  await page.goto(BASE + '/')
  await page.waitForSelector('#loginForm', { state: 'attached' })
  await page.waitForTimeout(600)
  await settle(page)
  await page.evaluate(m => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur()
    document.querySelector('#bootclaw')?.remove()
    document.body.insertAdjacentHTML('beforeend', m)
  }, claw)
  await page.waitForTimeout(300)
  check(await page.locator('#bootclaw').isVisible(), 'q1: the start-up claw is on screen')
  await page.screenshot({ path: join(HERE, 'q1-a-phone.png') })
  await page.evaluate(t => {
    const still = document.createElement('div'); still.className = 'pgclaw-still'; still.textContent = t
    document.querySelector('#bootclaw').appendChild(still)
  }, Q1B)
  const m = await page.evaluate(() => {
    const s = document.querySelector('#bootclaw .pgclaw-still')
    const cs = getComputedStyle(s)
    const mk = document.querySelector('#bootclaw .mk').getBoundingClientRect()
    return { lines: Math.round(s.getBoundingClientRect().height / parseFloat(cs.lineHeight)), color: cs.color, size: cs.fontSize,
      gapUnderClaw: Math.round(s.getBoundingClientRect().top - mk.bottom) }
  })
  console.log('  q1 B line:', JSON.stringify(m))
  check(m.lines === 1, 'q1 B: the line is one line at his iPhone’s width')
  check(m.size === '13px', 'q1 B: the line takes the "Still loading…" rule (13px, grey)')
  await page.screenshot({ path: join(HERE, 'q1-b-phone.png') })
  await browser.close()
}

/* today beside option A, numbered, at the phone's own 3x */
async function composeQ2({ today, optA, clip }) {
  const browser = await chromium.launch({ headless: true, ...launchOptions })
  const w = clip.width, h = clip.height
  const page = await browser.newPage({ viewport: { width: w * 2 + 72, height: h + 70 }, deviceScaleFactor: 3 })
  const src = b => `data:image/png;base64,${b.toString('base64')}`
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#05070a;font:600 14px system-ui,sans-serif;color:#E6EBF0">
    <div style="display:flex;gap:24px;padding:16px 24px">
      <figure style="margin:0"><figcaption style="margin:0 0 10px">1 · Today: the real screen</figcaption>
        <img src="${src(today)}" style="width:${w}px;height:${h}px;display:block;border:1px solid #2a323c;border-radius:6px"></figure>
      <figure style="margin:0"><figcaption style="margin:0 0 10px">2 · Option A, in the trial: no Sign out</figcaption>
        <img src="${src(optA)}" style="width:${w}px;height:${h}px;display:block;border:1px solid #2a323c;border-radius:6px"></figure>
    </div></body></html>`)
  await page.waitForTimeout(200)
  await page.screenshot({ path: join(HERE, 'q2-a-phone.png'), fullPage: true })
  await browser.close()
}

/* Q3's options B and C: page 1 on his iPhone with line 1 changed */
async function drawQ3() {
  const browser = await webkit.launch({ headless: true })
  const ctx = await browser.newContext(PHONE)
  const page = await ctx.newPage(); watch(page, 'q3')
  await page.goto(BASE + '/')
  for (const [spec, name] of [[P1_Q3B, 'p1-q3b-phone'], [P1_Q3C, 'p1-q3c-phone']]) {
    await injectCard(page, spec)
    check(await page.locator('#mockCard .go').count() === 0, `${name}: no button on "not on the list"`)
    await measureCard(page, name)
    await page.screenshot({ path: join(HERE, `${name}.png`) })
  }
  await browser.close()
}

/* Q2 option A, revised (words-fable-2.md §2, the smallest fix): the real suspended screen with "Signed in as …" and
   Sign out hidden (never removed), and page 1's line 2, word for word, added where Sign out stood, in the card's own
   acc-p class. No style is added to the page. */
async function drawQ2A2() {
  const browser = await webkit.launch({ headless: true })
  const ctx = await browser.newContext(PHONE)
  const page = await ctx.newPage(); watch(page, 'q2a2')
  await reachSuspended(page)
  await settle(page)
  const spanOf = async () => page.evaluate(() => {
    const r = document.querySelector('#accessOff .login-wrap').getBoundingClientRect()
    return { top: Math.max(0, Math.floor(r.top - 24)), bottom: Math.min(innerHeight, Math.ceil(r.bottom + 40)) }
  })
  const s1 = await spanOf()
  const todayFull = await page.screenshot()
  await page.evaluate(line2 => {
    const card = document.querySelector('#accessOff .acc-card')
    card.querySelector('.acc-who').style.display = 'none'
    const out = card.querySelector('#accOut'); out.style.display = 'none'
    const p = document.createElement('p'); p.className = 'acc-p'; p.id = 'mockLine2'; p.textContent = line2
    card.insertBefore(p, out)
  }, P1.p[1])
  await page.waitForTimeout(200)
  const words = await page.locator('#accessOff .acc-card').innerText()
  console.log('  q2 A2 words:', JSON.stringify(words))
  check(!(await page.locator('#accOut').isVisible()), 'q2 A2: no Sign out on the screen')
  check(!(await page.locator('#accessOff .acc-who').isVisible()), 'q2 A2: no "Signed in as" line')
  check(words.includes('Your access is suspended') && words.includes('Ask an admin to enable it when you’re back.') && words.includes(P1.p[1]),
    'q2 A2: the heading, the ask line and page 1’s line 2 are all on the card')
  const m = await page.evaluate(() => {
    const card = document.querySelector('#accessOff .acc-card').getBoundingClientRect()
    const p = document.querySelector('#mockLine2'); const pr = p.getBoundingClientRect()
    return { cardBottom: Math.round(card.bottom), pInCard: pr.left >= card.left && pr.right <= card.right && pr.bottom <= card.bottom,
      lines: Math.round(pr.height / parseFloat(getComputedStyle(p).lineHeight)), vh: innerHeight,
      overflow: document.documentElement.scrollWidth > innerWidth + 1 }
  })
  console.log('  q2 A2:', JSON.stringify(m))
  check(m.pInCard, 'q2 A2: the added line sits inside the card')
  check(!m.overflow, 'q2 A2: no sideways scroll')
  check(m.cardBottom <= m.vh, `q2 A2: the card ends on the first screen (bottom ${m.cardBottom} of ${m.vh})`)
  await page.screenshot({ path: join(HERE, 'q2-a2-phone.png') })
  const s2 = await spanOf()
  // one clip for both pictures, tall enough for the taller card
  const top = Math.min(s1.top, s2.top), bottom = Math.max(s1.bottom, s2.bottom)
  const clip = { x: 0, y: top, width: PHONE.viewport.width, height: bottom - top }
  const revised = await page.screenshot({ clip })
  await browser.close()
  return { todayFull, revised, clip }
}

/* today beside the revised option A, labelled in plain words, at the phone's own 3x; today's is its full picture
   (taken before the change) seen through a window of the same clip */
async function composeQ2A2({ todayFull, revised, clip }) {
  const browser = await chromium.launch({ headless: true, ...launchOptions })
  const w = clip.width, h = clip.height
  const page = await browser.newPage({ viewport: { width: w * 2 + 72, height: h + 70 }, deviceScaleFactor: 3 })
  const src = b => `data:image/png;base64,${b.toString('base64')}`
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#05070a;font:600 14px system-ui,sans-serif;color:#E6EBF0">
    <div style="display:flex;gap:24px;padding:16px 24px">
      <figure style="margin:0"><figcaption style="margin:0 0 10px">Today</figcaption>
        <div style="width:${w}px;height:${h}px;overflow:hidden;border:1px solid #2a323c;border-radius:6px">
          <img src="${src(todayFull)}" style="width:${PHONE.viewport.width}px;height:${PHONE.viewport.height}px;display:block;margin-top:-${clip.y}px"></div></figure>
      <figure style="margin:0"><figcaption style="margin:0 0 10px">In the trial</figcaption>
        <img src="${src(revised)}" style="width:${w}px;height:${h}px;display:block;border:1px solid #2a323c;border-radius:6px"></figure>
    </div></body></html>`)
  await page.waitForTimeout(200)
  await page.screenshot({ path: join(HERE, 'q2-a2-compare.png'), fullPage: true })
  await browser.close()
}

/* ONLY=new draws only the pictures added for Q3 B / C and Q2's revised option A, the earlier ones left untouched */
if (process.env.ONLY !== 'new') {
  await drawNewPages(webkit, PHONE, 'phone')
  await drawNewPages(chromium, DESK, 'desktop')
  await composeQ2(await drawQ2())
  await drawQ1()
}
await drawQ3()
await composeQ2A2(await drawQ2A2())
console.log(problems.length ? `\n${problems.length} PROBLEM(S):\n- ${problems.join('\n- ')}` : '\nall checks passed')
process.exitCode = problems.length ? 1 : 0
