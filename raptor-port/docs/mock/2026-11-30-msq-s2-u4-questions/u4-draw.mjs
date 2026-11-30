// u4-draw - U4's four questions drawn on the running app (chat 224, 30 Nov 26). Brief: the host's u4-draw-brief.md;
// the questions: docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md "Waits for him" Q1-Q4.
// Worlds (u4-world.mjs, u4-stage.mjs, all made by presses): world.json (base), wait.json (Nova and Blaze asked 149 for
// access), arch.json (Kestrel archived Merlin of 149). Each frame set is a fresh context, Kestrel (149's admin) signed
// in, Admin → Users of 149. A box's value is set through its own input event (the phone never zooms).
// TODAY frames: the running app, nothing injected. REC frames: ONE transform each - app nodes hidden with
// display:none (never removed), the page's own "Nobody matches." (#accNoMatch) cloned where the page-level line stands,
// the place marked with the teal dashed outline on the element (a "New" tag only on the cloned line).
// node docs/mock/2026-11-30-msq-s2-u4-questions/u4-draw.mjs [d|p] [q1,q2,q3,q4]   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, shot, foldUnit, foldSel } from './u4-lib.mjs'
import { setVal, outline, hide, cloneAt, mark, clearDrawn } from './u4-draw-lib.mjs'
say('u4-draw v1')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const DEV = (process.argv[2] || 'd,p').split(',')
const QS = (process.argv[3] || 'q1,q2,q3,q4').split(',')
const LOG = []

/* the parts of the page, by the app's own markup (u4-tree) */
const WAITING = ['#admUsers > h4.adm-sub', '#admWaiting', '#admNoWaiting']
const PEOPLE = ['#admUsers > .od-head', '#accShowing', '#admUsers > [data-testid="acc-groups"]']
const ARCH = ['#accArchived']
/* every rule of the page, the Add form's own rule kept when asked */
const hideRules = (w, keepForm) => w.page.evaluate(keepForm => {
  let n = 0
  for (const h of document.querySelectorAll('#admUsers > hr.adm-sep')) {
    if (keepForm && h.previousElementSibling?.id === 'accAddBlock') continue
    h.dataset.u4Hidden = '1'; h.style.setProperty('display', 'none', 'important'); n++
  }
  return n
}, keepForm)
/* a squadron fold with no row showing (no match) hides, as D2647 has it */
const hideEmptyFolds = w => w.page.evaluate(() => {
  const out = []
  for (const f of document.querySelectorAll('#admUsers [data-testid="acc-folds"] > .od-arch')) {
    const rows = [...f.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 0)
    if (!rows.length) { f.dataset.u4Hidden = '1'; f.style.setProperty('display', 'none', 'important'); out.push(f.querySelector('[data-fold]')?.textContent.trim()) }
  }
  return out
})
/* the premise of a drawn frame, asserted before its picture */
const drawnOk = w => w.page.evaluate(() => ({
  hidden: [...document.querySelectorAll('[data-u4-hidden]')].every(e => getComputedStyle(e).display === 'none'),
  clones: document.querySelectorAll('[data-u4-drawn]').length,
}))

async function neutral(w) {
  const h = w.page.locator('#admUsers h4.adm-sub').filter({ visible: true }).first()
  if (w.phone) await h.tap(); else await h.click()
  await sleep(300)
}
/* scroll the top row under the app's top bar, then the crop: the top row down to the last part shown */
async function frame(w) {
  await w.page.evaluate(() => {
    const top = document.querySelector('#accTop').getBoundingClientRect().top
    let bar = 0
    for (const x of [innerWidth / 2, 20]) {
      let e = document.elementFromPoint(x, 2)
      while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { bar = Math.max(bar, e.getBoundingClientRect().bottom); break } e = e.parentElement }
    }
    window.scrollBy(0, top - (bar + 14))
  })
  await sleep(400)
  return w.page.evaluate(() => {
    const sec = document.querySelector('#admUsers').getBoundingClientRect()
    const top = document.querySelector('#accTop').getBoundingClientRect().top
    let bottom = top
    for (const c of document.querySelector('#admUsers').children) { const r = c.getBoundingClientRect(); if (r.height > 0 && getComputedStyle(c).display !== 'none') bottom = Math.max(bottom, r.bottom) }
    const bar = (() => { let e = document.elementFromPoint(innerWidth / 2, 2); while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return e.getBoundingClientRect().bottom; e = e.parentElement } return 0 })()
    const y = Math.max(bar + 2, top - 8)
    return { x: Math.round(sec.left - 4), y: Math.round(y), w: Math.round(sec.width + 8), h: Math.round(Math.min(innerHeight - 8, bottom + 10) - y), fullBottom: Math.round(bottom), vh: innerHeight, scale: visualViewport?.scale ?? 1 }
  })
}
async function pic(w, name, kind) {
  const c = await frame(w)
  if (kind !== 'today') { const ok = await drawnOk(w); if (!ok.hidden) throw new Error('premise lost before ' + name) }
  const file = await shot(w, name, c)
  const o = await outline(w)
  FACT(`pic.${name}`, { clip: c, outline: o })
  LOG.push({ name: file, kind, clip: c, outline: o })
  return file
}
async function session(stateName, dev, fn) {
  const w = await world({ phone: dev === 'p', state: st(stateName) })
  try {
    await signIn(w, 'ad9'); await users(w)
    await w.page.evaluate(() => document.activeElement?.blur?.())
    FACT('session', { dev, state: stateName, bar: await w.page.evaluate(() => document.querySelector('.topbar .mark, .drawer-sqn .mark')?.textContent?.trim() ?? null), scale: await w.page.evaluate(() => visualViewport?.scale ?? 1) })
    await fn(w)
  } finally { if (w.errs.length) say('  ERRS', JSON.stringify(w.errs)); FACT(`errs.${dev}.${stateName}`, w.errs); await close(w) }
}
const nobodyAt = async (w, anchor) => { const r = await cloneAt(w, '#accNoMatch', anchor, 'after'); FACT('clone', r); if (!r.ok) throw new Error('clone failed ' + anchor); return r }

for (const d of DEV) {
  /* ---- Q1: Waiting for access while he searches, two requests waiting ---- */
  if (QS.includes('q1')) {
    await session('wait', d, async w => {
      FACT('q1.requests', await w.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim())))
      await setVal(w, '#accFind', 'Viper'); await neutral(w)
      await pic(w, `q1-today-${d}-nobody`, 'today')
      /* the line under Waiting's own rule (rule A kept): placed straight under the list it sat on the list's edge */
      await nobodyAt(w, '#admWaiting + hr.adm-sep')
      FACT('q1.hide', [await hide(w, PEOPLE), await hideEmptyFolds(w)])
      FACT('q1.mark', [await mark(w, '#admWaiting'), await mark(w, '[data-u4-drawn]', { tag: 'New' })])
      await pic(w, `q1-rec-${d}-nobody`, 'rec')
      await clearDrawn(w)
      await setVal(w, '#accFind', 'Osprey'); await neutral(w)
      await pic(w, `q1-today-${d}-osprey`, 'today')
      FACT('q1.hide.osprey', await hideEmptyFolds(w))
      FACT('q1.mark.osprey', await mark(w, '#admWaiting'))
      await pic(w, `q1-rec-${d}-osprey`, 'rec')
    })
  }
  /* ---- Q2: the Archived fold while he searches (Merlin archived by Kestrel) ---- */
  if (QS.includes('q2')) {
    await session('arch', d, async w => {
      await setVal(w, '#accFind', 'Osprey'); await neutral(w)
      await pic(w, `q2-today-${d}-osprey`, 'today')
      /* answer A: the fold shows only when an archived man matches */
      FACT('q2.A.osprey', [await hide(w, [...WAITING, ...ARCH]), await hideRules(w, false), await hideEmptyFolds(w)])
      FACT('q2.A.osprey.mark', await mark(w, '#admUsers > [data-testid="acc-groups"]'))
      await pic(w, `q2-recA-${d}-osprey`, 'recA')
      await clearDrawn(w)
      /* answer B: the fold kept, closed, whenever 149 has an archived man */
      FACT('q2.B.osprey', [await hide(w, WAITING), await hideRules(w, false), await hideEmptyFolds(w)])
      FACT('q2.B.osprey.mark', await mark(w, '#accArchived'))
      await pic(w, `q2-recB-${d}-osprey`, 'recB')
      await clearDrawn(w)
      await setVal(w, '#accFind', 'Merlin'); await neutral(w)
      await pic(w, `q2-today-${d}-merlin`, 'today')
      FACT('q2.A.merlin', [await hide(w, [...WAITING, ...PEOPLE]), await hideRules(w, false), await hideEmptyFolds(w)])
      FACT('q2.A.merlin.mark', await mark(w, '#accArchived'))
      await pic(w, `q2-recA-${d}-merlin`, 'recA')
      await clearDrawn(w)
      await setVal(w, '#accFind', 'Viper'); await neutral(w)
      await pic(w, `q2-today-${d}-nobody`, 'today')
      await nobodyAt(w, '#accTop')
      FACT('q2.B.nobody', [await hide(w, [...WAITING, ...PEOPLE]), await hideRules(w, false), await hideEmptyFolds(w)])
      /* one mark only: the line and the fold stand 0px apart, and two rings would run into each other */
      FACT('q2.B.nobody.mark', await mark(w, '#accArchived'))
      await pic(w, `q2-recB-${d}-nobody`, 'recB')
      await clearDrawn(w)
      /* answer A with nothing matching: the drawn case of s2-07, for the pair */
      await nobodyAt(w, '#accTop')
      FACT('q2.A.nobody', [await hide(w, [...WAITING, ...PEOPLE, ...ARCH]), await hideRules(w, false), await hideEmptyFolds(w)])
      FACT('q2.A.nobody.mark', await mark(w, '[data-u4-drawn]', { tag: 'New' }))
      await pic(w, `q2-recA-${d}-nobody`, 'recA')
    })
  }
  /* ---- Q3: People's own lines when People has nothing to show (Filter: Pilots) ---- */
  if (QS.includes('q3')) {
    await session('world', d, async w => {
      /* the Filter panel covers the headings: it is closed by its own button, then a heading is tapped */
      await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#accFilter', 400); await neutral(w)
      FACT('q3.filter', await w.page.evaluate(() => document.querySelector('#accFilter').textContent.trim()))
      await setVal(w, '#accFind', 'Ranger'); await neutral(w)
      await pic(w, `q3-today-${d}-a`, 'today')
      FACT('q3.a.hide', [await hide(w, [...WAITING, ...PEOPLE]), await hideRules(w, false), await hideEmptyFolds(w)])
      FACT('q3.a.mark', [await mark(w, '#accFilter'), await mark(w, '#admUsers [data-testid="acc-folds"] > .od-arch:not([data-u4-hidden])')])
      await pic(w, `q3-rec-${d}-a`, 'rec')
      await clearDrawn(w)
      await setVal(w, '#accFind', '')
      const u = await foldUnit(w, 142); await tap(w, foldSel(u), 700); await neutral(w)
      await pic(w, `q3-today-${d}-b-pilots`, 'today')
      /* the brief's (b) premise - 149 with nobody left once the tick is on - is reached by Personnel, not Pilots */
      await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Pilots"]', 400); await tap(w, '[data-ftick="seat:Personnel"]', 500); await tap(w, '#accFilter', 400); await neutral(w)
      FACT('q3.filter.b', await w.page.evaluate(() => [...document.querySelectorAll('[data-ftick].on, #accFilter')].map(e => e.textContent.trim())))
      await pic(w, `q3-today-${d}-b-personnel`, 'today')
    })
  }
  /* ---- Q4: "+ Add a person" open while he searches ---- */
  if (QS.includes('q4')) {
    await session('world', d, async w => {
      await tap(w, '#accAddOpen', 700)
      await setVal(w, '#accAddCs', 'Viper')
      await setVal(w, '#accFind', 'Viper'); await neutral(w)
      FACT('q4.cs', await w.page.inputValue('#accAddCs'))
      await pic(w, `q4-today-${d}-nobody`, 'today')
      await nobodyAt(w, '#accAddBlock + hr.adm-sep')
      FACT('q4.hide', [await hide(w, [...WAITING, ...PEOPLE]), await hideRules(w, true), await hideEmptyFolds(w)])
      FACT('q4.mark', [await mark(w, '#accAddBlock'), await mark(w, '[data-u4-drawn]', { tag: 'New' })])
      await pic(w, `q4-rec-${d}-nobody`, 'rec')
      await clearDrawn(w)
      await setVal(w, '#accFind', 'Osprey'); await neutral(w)
      await pic(w, `q4-today-${d}-osprey`, 'today')
      FACT('q4.hide.osprey', [await hide(w, WAITING), await hideRules(w, true), await hideEmptyFolds(w)])
      FACT('q4.mark.osprey', await mark(w, '#accAddBlock'))
      await pic(w, `q4-rec-${d}-osprey`, 'rec')
      await clearDrawn(w)
      await setVal(w, '#accFind', ''); FACT('q4.cleared.cs', await w.page.inputValue('#accAddCs'))
    })
  }
}
writeFileSync(resolve(TMP, `draw-log-${DEV.join('')}-${QS.join('')}.json`), JSON.stringify(LOG, null, 1))
await closeAll()
