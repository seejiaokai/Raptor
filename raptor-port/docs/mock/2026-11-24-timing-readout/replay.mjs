// Reconstruct the 24 Nov 26 drawing (D2483) over the pre-readout app.
// From raptor-port with the browser booking preload, walk-scripts.md §10:
// DRAWCHECK_SPEC=scripts/drawcheck/specs/timing-readout.mjs DRAWCHECK_DIST=<4d2dcf32c9 dist> \
// DRAWCHECK_DRAWN_ON='Reconstruction on main at 4d2dcf32c9; original revision unknown' \
// DRAWCHECK_APPROVED=docs/mock/2026-11-24-timing-readout/img TIMING_DRAW_OUT=<new scratch folder> \
// node --import ./scripts/drawcheck/record.mjs docs/mock/2026-11-24-timing-readout/replay.mjs
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
import spec, { foldedWords } from '../../../scripts/drawcheck/specs/timing-readout.mjs'

const { TIMING_DRAW_OUT: out, DRAWCHECK_ORIGIN: origin = 'http://localhost:4197' } = process.env
if (!out || !process.env.DRAWCHECK_DIST) throw Error('Supply a new scratch folder and the pre-readout build.')
// Require a new directory. Even a mistaken path to the originals must never overwrite them.
mkdirSync(out)

// The gallery's example, with the punctuation in its pictures (the pasted text also gives the Edge version).
const sections = [
  ['startup', 'Start-up, from opening the address', [
    ['site', 'Site answered', 'at 0.3 s'],
    ['app', 'App loaded', 'at 0.8 s'],
    ['signin-shown', 'Sign-in shown', 'at 0.8 s'],
    ['week', 'Sign in pressed → week shown', 'took 1.7 s'],
  ]],
  ['pages', 'Pages opened, newest first', [
    ['view', 'View-only Sched', '0.9 s', 'opened before'],
    ['leave', 'Leave War', '1.1 s', 'first time · downloaded 137 KB'],
    ['edit', 'Edit Schedule', '0.8 s', 'first time'],
  ]],
  ['computer', 'This computer', [
    ['freezes', 'Brief freezes', '14 · 3.2 s in all'],
    ['longest', 'Longest freeze', '0.6 s'],
    ['files', 'App files used', '14 · 812 KB'],
    ['kept', 'Kept from an earlier visit', '0 of 14'],
    ['processor', 'Processor · memory', '4 cores · 8 GB or more'],
    ['screen', 'Screen · browser', '1366×768 · Edge'],
  ]],
]

// Use the old app's floating window, type, palette and buttons. The picture keeps the
// desktop's right gap on the phone. A space precedes each tag in addition to its margin.
const css = `
  #drawing-window {top:auto; bottom:16px; width:360px}
  @media (max-width:620px) {
    #drawing-window {left:auto; right:16px; bottom:12px; width:calc(100vw - 24px); margin:0}
  }
  #drawing-title-block {white-space:normal}
  #drawing-list {font-size:12px; color:var(--ink-2)}
  #drawing-list > div + div {margin-top:10px}
  #drawing-list .heading {color:var(--ink-3); font-size:10.5px; font-weight:800;
    letter-spacing:.06em; text-transform:uppercase; margin-bottom:4px}
  #drawing-list .reading {border-top:1px solid var(--edge); padding:3px 0;
    display:flex; justify-content:space-between; gap:12px}
  #drawing-list b {text-align:right; font-weight:700; font-variant-numeric:tabular-nums; color:var(--ink)}
  #drawing-list i {margin-left:6px; font-style:normal; color:var(--ink-3)}
  #drawing-list #drawing-week-row {margin-top:8px; border-top:1px dashed var(--edge-2)}
  #drawing-pill {position:fixed; bottom:12px; left:12px; z-index:409}
`
const part = name => `id="drawing-${name}"`
function row([id, label, value, tag]) {
  const note = tag ? `<i ${part(id + '-tag')}>${tag}</i>` : ''
  return `<div class="reading" ${part(id + '-row')}>
    <span><span ${part(id + '-label')}>${label}${tag ? ' ' : ''}</span>${note}</span>
    <b ${part(id + '-value')}>${value}</b></div>`
}
const list = sections.map(([id, title, rows]) =>
  `<div ${part(id)}><div class="heading" ${part(id + '-heading')}>${title}</div>${rows.map(row).join('')}</div>`
).join('')

function drawing(mode) {
  if (mode === 'folded') return `<button class="abtn" ${part('pill')}>Timing 0.9 s</button>`
  return `<div class="floatwin" ${part('window')}>
    <div class="win-bar" ${part('bar')}>
      <span class="win-grip" ${part('grip')}>&#10303;</span>
      <span class="win-ttl" ${part('title-block')}><span ${part('title')}>Timing</span><small ${part('subtitle')}>This computer only. Shown because the address ends in ?timing</small></span>
      <span class="win-tools"><button class="abtn" ${part('copy')}>${mode === 'copied' ? 'Copied' : 'Copy all'}</button></span>
      <button class="win-x" ${part('close')}>✕</button>
    </div>
    <div class="win-body" ${part('scroll-body')}><div ${part('list')}>${list}</div></div>
  </div>`
}

const browser = await chromium.launch(LAUNCH)
try {
  for (const phone of [false, true]) {
    const context = await browser.newContext({
      viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      deviceScaleFactor: phone ? 3 : 2, isMobile: phone, hasTouch: phone, timezoneId: 'Asia/Singapore',
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
    await page.clock.setFixedTime(new Date('2026-07-13T14:05:00+08:00'))
    await page.goto(origin + '/')
    await page.fill('#luser', 'ad')
    await page.fill('#lpass', 'a')
    await page.click('#loginForm button[type=submit]')
    await page.waitForSelector('#vWeek .day.today')
    await page.mouse.move(1, 1)
    await page.addStyleTag({ content: css })
    await page.evaluate(() => { document.body.appendChild(document.createElement('div')).id = 'drawing' })
    for (const mode of phone ? ['open', 'folded'] : ['open', 'folded', 'copied']) {
      await page.evaluate(async html => {
        document.getElementById('drawing').innerHTML = html
        await document.fonts.ready
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      }, drawing(mode))
      const name = (phone ? 'phone-' : 'desktop-') + mode
      // record.mjs saves the state's drawing metadata alongside its ordinary element measurements.
      if (mode === 'folded') {
        const state = spec.states.find(s => s.id === name)
        state.drawing.words = await page.locator('#drawing-pill').evaluate(foldedWords)
      }
      await page.screenshot({ path: join(out, name + '.png') })
      if (errors.length) throw Error(errors.join('\n'))
    }
    await context.close()
  }
} finally {
  await browser.close()
}
