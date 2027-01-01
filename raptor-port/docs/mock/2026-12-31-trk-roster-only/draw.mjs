// The Tracker's students are the app's people (his D4900): the pictures put to him before the build (D1625).
// Drawn on the real running app, reached through its own controls, phone (402 x 874, WebKit, touch) and desktop:
//   add      + Add as it opens             today: the typed box and OK        proposed: both hidden, Cancel alone
//   nomatch  a search that matches nobody  today: "OK adds them as a new…"    proposed: one line, nothing to add
//   chips    the Students card             today: a pencil on each name       proposed: the pencils hidden
//   empty    nobody to offer (a squadron just made, nobody in it)
//                                          today: "Student callsign:" box     proposed: the app's plain message, OK
// "Today" is the app as it draws itself. "Proposed" only hides app parts (display:none) or changes one line's words.
// Run: see lib.mjs. The words are the two constants below.
import { writeFileSync } from 'node:fs'
import { world, vis, hit, go, sleep, OUT, finishWalk } from './lib.mjs'

const W_NOMATCH = 'No aircrew on the roster match “Zzyx”.'
const W_EMPTY = 'There are no aircrew on the squadron roster. An admin can add them on Admin → Users.'
const COURSE = '27ABSG', NEW_SQN = '151', HOW_MANY = 6

const CSS = `
.mkq { outline: 2px solid #ff2d95 !important; outline-offset: 2px !important; }
.mkq-tag { position: fixed; z-index: 2147483647; background: #ff2d95; color: #fff; font: 700 11px/16px system-ui, sans-serif; padding: 0 5px; border-radius: 8px; pointer-events: none; white-space: nowrap; }
.toast, .toasts, #toast, #toastEl { display: none !important; }`

const facts = {}
async function one(sz) {
  const s = await world(sz)
  const { page } = s
  const note = (k, v) => { (facts[sz] = facts[sz] || {})[k] = v }
  await page.addStyleTag({ content: CSS })

  // marks: [selector, number, side]; hides: selectors; words: [selector, text]
  const dress = o => page.evaluate(({ marks = [], hides = [], words = [], only }) => {
    const seen = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    for (const h of hides) {
      const els = [...document.querySelectorAll(h)].filter(seen)
      if (!els.length) throw new Error('nothing to hide: ' + h)
      els.forEach(e => { e.dataset.mqHid = '1'; e.style.setProperty('display', 'none', 'important') })
    }
    for (const [q, t] of words) {
      const e = document.querySelector(q)
      if (!e || !seen(e)) throw new Error('no words at ' + q)
      const n = [...e.childNodes].filter(x => x.nodeType === 3)
      e.mqOld = n.map(x => [x, x.nodeValue])
      n.forEach((x, i) => { x.nodeValue = i ? '' : t })
      if (e.textContent !== t) throw new Error('words did not take: ' + e.textContent)
      e.dataset.mqWords = '1'
    }
    if (only) {
      const r = [...document.querySelectorAll(only)].filter(seen)[0].getBoundingClientRect()
      for (const [x, y, w, h] of [[0, 0, innerWidth, r.top], [0, r.bottom, innerWidth, innerHeight], [0, r.top, r.left, r.height], [r.right, r.top, innerWidth, r.height]]) {
        const c = document.createElement('div'); c.className = 'mkq-cover'
        c.style.cssText = `position:fixed;z-index:2147483646;background:#0d1014;left:${x}px;top:${y}px;width:${w}px;height:${h}px`
        document.body.appendChild(c)
      }
    }
    for (const [q, label, side] of marks) {
      const all = [...document.querySelectorAll(q)].filter(seen), e = all[0]
      if (!e) throw new Error('nothing to mark: ' + q)
      const a = e.getBoundingClientRect()
      if (side !== 'title') e.classList.add('mkq')
      const b = e.getBoundingClientRect()
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.width - b.width) + Math.abs(a.height - b.height) > 0.5) throw new Error('the mark moved ' + q)
      if (side === 'card') all.forEach(x => x !== document.querySelector(only) && x.classList.add('mkq'))
      const t = document.createElement('span')
      t.className = 'mkq-tag'; t.textContent = label
      document.body.appendChild(t)
      const w = t.offsetWidth, h = t.offsetHeight
      const k = side === 'card' && [...document.querySelectorAll(only)].filter(seen)[0].getBoundingClientRect()
      const at = {
        card: [k.left, k.top - h - 6], title: [b.left - 14, Math.max(0, b.top - h - 18)],
        above: [b.right - w, b.top - h - 6], left: [b.left - w - 8, b.top + b.height / 2 - h / 2],
        right: [b.right + 8, b.top + b.height / 2 - h / 2], below: [b.right - w, b.bottom + 6], in: [b.right - w - 6, b.bottom - h - 6],
      }[side]
      t.style.left = at[0] + 'px'; t.style.top = at[1] + 'px'
      const r = t.getBoundingClientRect()
      if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) throw new Error('tag off the screen: ' + label)
    }
  }, o)
  const undress = () => page.evaluate(() => {
    document.querySelectorAll('.mkq-tag, .mkq-cover').forEach(e => e.remove())
    document.querySelectorAll('.mkq').forEach(e => e.classList.remove('mkq'))
    document.querySelectorAll('[data-mq-hid]').forEach(e => { e.style.removeProperty('display'); delete e.dataset.mqHid })
    document.querySelectorAll('[data-mq-words]').forEach(e => { e.mqOld.forEach(([n, v]) => { n.nodeValue = v }); delete e.dataset.mqWords })
  })
  // the phone: the whole screen; the desktop: the part itself with some of the page round it
  const shot = async (name, sel, pad = 46) => {
    await sleep(150)
    let clip
    if (sel === '.c-students') { const r = await vis(s, sel).first().boundingBox(); clip = { x: r.x - 8, y: r.y - 30, width: r.width + 16, height: r.height + 38 } }
    else if (!s.phone) {
      const r = await vis(s, sel).first().boundingBox()
      const x = Math.max(0, r.x - pad), y = Math.max(0, r.y - pad)
      clip = { x, y, width: Math.min(1536, r.x + r.width + pad) - x, height: Math.min(864, r.y + r.height + pad) - y }
    }
    
    await page.screenshot({ path: `${OUT}/${name}-${sz}.png`, ...(clip ? { clip } : {}) })
    const b = await vis(s, sel).first().boundingBox()
    note(name, `${Math.round(b.width)} x ${Math.round(b.height)}`)
  }
  const setVal = (q, v) => page.evaluate(([q, v]) => {
    const e = document.querySelector(q)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v)
    e.dispatchEvent(new Event('input', { bubbles: true }))
  }, [q, v])
  const info = async () => { if (s.phone) await hit(s, '#page-tracker [data-view="info"]', 700) }
  const text = q => page.evaluate(q => (document.querySelector(q)?.textContent || '').trim(), q)

  try {
    // a course of its own, so every student on it is picked from the roster
    await go(s, 'tracker'); await sleep(2200)
    await hit(s, '#courseMenuBtn'); await hit(s, '#addCourse')
    await setVal('#dlgInput', COURSE); await hit(s, '#dlgOk', 1500)
    if (await page.evaluate(() => document.querySelector('#courseSel').selectedOptions[0].text) !== COURSE) throw new Error('the course was not made')
    await info()

    await hit(s, '#addStu', 700)
    note('windowTitle', await text('#dlgMsg'))
    await dress({ marks: [['#dlgInput', '1 This box goes', 'in'], ['#dlgOk', '2 OK goes', 'below']] })
    await shot('add-today', '#dlgModal'); await undress()
    await dress({ hides: ['#dlgInput', '#dlgOk'], marks: [['#dlgCancel', '3 Cancel stays', 'left']] })
    await shot('add-new', '#dlgModal'); await undress()

    await setVal('#dlgFilter', 'Zzyx'); await sleep(350)
    note('nomatchToday', await text('#dlgList .dlg-none'))
    await dress({ marks: [['#dlgList', '4 These words go', 'in'], ['#dlgOk', '2 OK goes', 'below']] })
    await shot('nomatch-today', '#dlgModal'); await undress()
    await dress({ hides: ['#dlgInput', '#dlgOk'], words: [['#dlgList .dlg-none', W_NOMATCH]], marks: [['#dlgList', '5 New words', 'in']] })
    await shot('nomatch-new', '#dlgModal'); await undress()
    await hit(s, '#dlgCancel', 500)

    // six men tapped in, each through the window
    for (let i = 0; i < HOW_MANY; i++) { await hit(s, '#addStu', 500); await hit(s, vis(s, '#dlgList .dlg-item').nth(i), 700) }
    const chips = await vis(s, '.c-students .chip').evaluateAll(e => e.map(x => x.textContent.trim()))
    note('chips', chips.join(' | '))
    if (chips.length !== HOW_MANY) throw new Error('students on the card: ' + chips.length)
    note('pencils', await vis(s, '.c-students .ren').count())
    if (s.phone) await page.touchscreen.tap(200, 20); else await page.mouse.move(700, 700)
    await dress({ only: '.c-students', marks: [['.c-students .ren', '6 Pencil goes, on every name', 'card']] })
    note('chipRowsToday', await page.evaluate(() => new Set([...document.querySelectorAll('.c-students .chip')].map(e => Math.round(e.getBoundingClientRect().top))).size))
    await shot('chips-today', '.c-students', 14); await undress()
    await dress({ only: '.c-students', hides: ['.c-students .ren'], marks: [['.c-students h3', '6 No pencils', 'title']] })
    note('chipRowsNew', await page.evaluate(() => new Set([...document.querySelectorAll('.c-students .chip')].map(e => Math.round(e.getBoundingClientRect().top))).size))
    await shot('chips-new', '.c-students', 14); await undress()

    // a squadron just made, nobody in it yet
    await go(s, 'admin')
    await hit(s, '.adm-cat:has-text("Squadrons")', 600); await hit(s, '#sqNew', 500)
    await setVal('#sqNewNum', NEW_SQN); await page.selectOption('#sqNewAdmin', { label: 'Hunter · 142' }); await sleep(200)
    await hit(s, '#sqNewSave', 900)
    if (s.phone) { await hit(s, '#burger', 600); await hit(s, '#drawerSqnBtn', 500); await hit(s, `#drawerSqnList .sqm-row:has-text("${NEW_SQN}")`, 1200) }
    else { await hit(s, '#sqnMenuBtn', 500); await hit(s, `#sqnMenu .sqm-row:has-text("${NEW_SQN}")`, 1200) }
    if (s.phone && await vis(s, '#drawer [data-page="tracker"]').count()) await hit(s, '#drawer [data-page="tracker"]', 1500)
    else await go(s, 'tracker')
    await sleep(1800)
    await page.screenshot({ path: `${OUT}/new-sqn-${sz}.png` })
    if (!await vis(s, '#courseSel').count() || !await page.evaluate(() => document.querySelector('#courseSel')?.options.length)) {
      note('newSqnTracker', (await text('#page-tracker h2')) || 'no course box')
      await hit(s, vis(s, '#page-tracker button').filter({ hasText: /add (a )?course/i }).first(), 500)
      await setVal('#dlgInput', COURSE); await hit(s, '#dlgOk', 1500)
    }
    await info()
    await hit(s, '#addStu', 600)
    note('emptyToday', await text('#dlgMsg'))
    await dress({ marks: [['#dlgInput', '7 This box goes', 'in']] })
    await shot('empty-today', '#dlgModal'); await undress()
    await dress({ hides: ['.dlg-date', '#dlgInput', '#dlgCancel', '.c-students .ren'], words: [['#dlgMsg', W_EMPTY]], marks: [['#dlgMsg', '8 New message', 'above']] })
    await shot('empty-new', '#dlgModal'); await undress()
    await hit(s, '#dlgCancel', 300)
  } catch (e) {
    note('FAILED', e.message.slice(0, 300)); process.exitCode = 1
    await page.screenshot({ path: `${OUT}/FAILED-${sz}.png` })
  }
  note('errors', s.errs.join(' ; ') || 'none')
  await s.browser.close()
}
await Promise.all((process.env.TRK_SIZES || 'd,p').split(',').map(one))
writeFileSync(`${OUT}/facts-${Object.keys(facts).join('')}.json`, JSON.stringify(facts, null, 1))
console.log(JSON.stringify(facts, null, 1))
await finishWalk(process.exitCode || 0)
