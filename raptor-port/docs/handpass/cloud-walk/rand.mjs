// Steps 13 and 14: a seeded run of ordinary editing (WEEKS=0) or of any order of typing, changes of week, Undo, Redo, the board and
// View-only (WEEKS=1), beside a model of what each week should hold. After every press the week in view is read whole against it.
import * as L from './lib.mjs'
const S = process.env.STATE, SECS = +(process.env.SECS || 50), WEEKS = process.env.WEEKS === '1', ENG = process.env.ENG || 'chrome'
const D6 = '#eWeek .day[data-day="6"]:not(.peek) ', two = n => String(n).padStart(2, '0')
const K = {   // key: a new value and how it shows
  'dr:6.0.0.str': r => time(r, 6, 11), 'dr:6.0.0.end': r => time(r, 15, 20), 'dr:6.0.0.rmks': r => word(r), 'dn:6.0': r => word(r) || ['NOTE', 'NOTE'], 'dn:6.1': r => word(r) || ['NOTE', 'NOTE'], 'gr:6.0.prog': r => word(r) || ['ITEM', 'ITEM'],
  'gr:6.0.rmks': r => word(r), 'sr:6.oft.0.str': r => time(r, 6, 8), 'sr:6.oft.0.rmks': r => word(r), 'ff:6.0.0.to': r => time(r, 12, 13), 'pn:6': r => word(r), 'gn:6': r => word(r), 'fr:6.0.0.0': r => word(r),
}
const time = (r, a, b) => { const h = a + Math.floor(r() * (b - a)), m = 5 * Math.floor(r() * 12); return [two(h) + two(m), two(h) + ':' + two(m)] }
const word = r => { const w = ['', 'ALPHA', 'BRAVO TWO', 'CHARLIE', 'DELTA 4', 'ECHO'][Math.floor(r() * 6)]; return w && [w, w] }
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const blank = v => /^([—–-]|No notes yet\.|Remarks)?$/i.test(v || '') ? '' : v
async function run(seed, w) {
  const id = `${WEEKS ? 's14' : 's13'}-${ENG === 'webkit' ? 'webkit-' : ''}${w}-seed${seed}`, r = rng(seed * 7919 + w), c = await L.open({ w, h: 874, phone: w < 600, state: S, engine: ENG }), { p } = c
  const M = {}, undo = [], redo = [], log = []; let at = L.WK.now, hold = null, board = false, n = 0, checks = 0
  const vis = s => p.locator(s).filter({ visible: true }).first(), press = async s => { const b = typeof s === 'string' ? vis(s) : s; if (c.phone) await b.tap({ timeout: 4000 }); else await b.click({ timeout: 4000 }) }
  const shown = () => p.evaluate(([ks, onBoard]) => Object.fromEntries(ks.map(k => { const e = document.querySelector(onBoard ? `#schedBoard [data-bfld="${k}"]` : `#eWeek .day[data-day="6"]:not(.peek) [data-txt="${k}"]`); return [k, e ? (e.value ?? e.innerText).replace(/\u00a0/g, ' ').trim() : 'MISSING'] })), [Object.keys(K), board])
  const commit = () => { if (!hold) return; const { k, show, wk } = hold; if (show !== null && M[wk][k] !== show) { undo.push({ wk, k, a: M[wk][k], b: show }); M[wk][k] = show; redo.length = 0 } hold = null }
  const put = (u, v) => { M[u.wk][u.k] = u[v]; at = u.wk }
  const check = async () => {
    await p.waitForTimeout(260); checks++
    const wk = await L.week(p), s = await shown(), bad = []
    if (wk !== at) bad.push(`the week is ${wk}, not ${at}`); else for (const k of Object.keys(K)) if (!(hold && hold.k === k) && blank(board && /^\d{4}$/.test(s[k]) ? s[k].slice(0, 2) + ':' + s[k].slice(2) : s[k]) !== M[at][k]) bad.push(`${k} reads "${s[k]}", not "${M[at][k]}"`)
    const h = await L.held(p); if (hold && h !== hold.k) bad.push(`the caret is in ${h || 'nothing'}, not ${hold.k}`)
    if (p.errs.length) bad.push(p.errs[0]); return bad
  }
  const act = {
    async type() {
      const ks = Object.keys(K), k = ks[Math.floor(r() * ks.length)], v = K[k](r) || ['', ''], b = board ? p.locator(`#schedBoard [data-bfld="${k}"]`).first() : L.box(p, `[data-txt="${k}"]`, 6), way = r()
      log.push(`type ${k}=${v[0]}${way < .12 ? ' then Escape' : way < .2 ? ' as 99' : ''}`)
      if (!hold || hold.k !== k) commit()
      await b.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); /* clear of lead A's 0.6 s */ await press(b); await p.waitForTimeout(100)
      hold = { k, wk: at, show: v[1] }
      await p.keyboard.press('ControlOrMeta+A')
      const isT = /str|end|\.to$/.test(k)
      if (way < .12) { await p.keyboard.type('ZZ'); await p.keyboard.press('Escape'); hold = null; await p.waitForTimeout(80); if (await L.held(p)) await p.evaluate(() => 0); board && await p.evaluate(() => 0); const h = await L.held(p); if (h === k) hold = { k, wk: at, show: null } }
      else if (way < .2 && isT) { await p.keyboard.type('99'); hold.show = null }
      else if (v[0] === '') await p.keyboard.press('Delete'); else await p.keyboard.type(v[0])
    },
    async leave() { log.push('leave the box'); commit(); if (await L.held(p)) { await p.evaluate(() => document.activeElement.blur()) } },
    async undo() { const s = board ? '#sbUndo' : '#undoBtn'; if (await vis(s).isDisabled()) return act.leave(); log.push('Undo'); commit(); await press(s); const u = undo.pop(); if (u) { put(u, 'a'); redo.push(u) } await p.waitForTimeout(250) },
    async redo() { const s = board ? '#sbRedo' : '#redoBtn'; if (!redo.length || (hold && hold.show !== null && hold.show !== M[hold.wk][hold.k]) || await vis(s).isDisabled()) return act.leave(); /* the app keeps Redo lit past a new change elsewhere (lead D, main too): the model redoes only straight after an Undo */ log.push('Redo'); commit(); await press(s); const u = redo.pop(); put(u, 'b'); undo.push(u); await p.waitForTimeout(250) },
    async sort() { if (!board) return act.type(); if (c.phone || await vis('#sbSortAll').isDisabled()) return act.type(); log.push('Sort all'); commit(); await press('#sbSortAll'); await p.waitForTimeout(250); await p.getByRole('button', { name: 'Sort all', exact: true }).last().click(); await p.waitForTimeout(300) },
    async cross() {
      if (!WEEKS) return act.type()
      const to = at === L.WK.now ? L.WK.next : L.WK.now, ways = board ? ['bweek'] : c.phone ? (c.cdp ? ['swipe', 'cal'] : ['cal']) : ['btn', 'cal', 'date'], how = ways[Math.floor(r() * ways.length)]
      log.push(`${how} to ${to}`); commit()
      if (how === 'swipe') { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(150); if (to === L.WK.next) await L.swipe(c, 'next', 150); else { for (let k = 0; k < 12 && await p.evaluate(() => { const w = document.getElementById('eWeek'); return Math.abs(w.querySelector('.day[data-day="0"]').getBoundingClientRect().left) > 40 }); k++) { await L.finger(p, c.cdp, L.line(80, 230, 6, 150), 8); await p.waitForTimeout(550) } await L.swipe(c, 'prev', 150) } }
      else if (how === 'btn') await press(`#page-editsched [data-wk="${to}"]`)
      else if (how === 'bweek') { if (c.phone) { await p.evaluate(() => 0); await press(to === L.WK.next ? '#sbNextDay' : '#sbPrevDay'); for (let i = 0; i < 9 && !(await L.week(p) === to && await p.evaluate(() => window.SBDAY) === 6); i++) { await press(await L.week(p) === to ? '#sbNextDay' : to === L.WK.next ? '#sbNextDay' : '#sbPrevDay'); await p.waitForTimeout(200) } } else await press(`#schedBoard [data-sbweek="${to === L.WK.next ? 1 : -1}"]`) }
      else { await press('#page-editsched .wk-cal, #page-editsched .filt-cal'); await p.waitForTimeout(200); await press(`[data-testid="wcal-day-${to === L.WK.next ? '2026-07-22' : '2026-07-15'}"]`) }
      at = to; await p.waitForTimeout(400); if (!board) await L.park(p, 6)
    },
    async board() { log.push(board ? 'Done' : 'open the board'); commit(); if (board) { await press('#sbDone'); board = false } else { await press(D6 + '[data-sbday="6"]'); board = true } await p.waitForTimeout(400); if (!board) await L.park(p, 6) },
    async view() { if (board) return act.type(); log.push('View-only and back'); commit(); await p.evaluate(() => { document.activeElement?.blur?.(); window.go('viewsched') }); await p.waitForTimeout(400); await L.goEdit(p); await L.park(p, 6) },
  }
  const mix = WEEKS ? ['type', 'type', 'type', 'cross', 'cross', 'cross', 'undo', 'undo', 'redo', 'board', 'view'] : ['type', 'type', 'type', 'type', 'type', 'undo', 'redo', 'board', 'sort']
  try {
    if (process.env.TRACE) await p.evaluate(() => {   // the page's own record of presses, carets and boxes drawn again
      window.__ev = []; const nm = e => e && e.dataset ? (e.dataset.bfld || e.dataset.txt || e.id || e.className || e.tagName) : String(e && e.nodeName), t = () => Math.round(performance.now())
      for (const k of ['pointerdown', 'pointerup', 'pointercancel', 'touchend', 'mousedown', 'click', 'focusin', 'focusout', 'change', 'scroll']) window.addEventListener(k, e => window.__ev.push(t() + ' ' + k + ' ' + nm(e.target)), true)
      new MutationObserver(ms => { for (const m of ms) { const y = [...m.addedNodes].find(q => q.outerHTML), z = [...m.removedNodes].find(q => q.outerHTML); if (y && z && z.classList?.contains('sb-sec')) { const a = z.outerHTML, b = y.outerHTML; let i = 0; while (i < a.length && a[i] === b[i]) i++; window.__ev.push('     was …' + a.slice(Math.max(0, i - 60), i + 60) + '   now …' + b.slice(Math.max(0, i - 10), i + 60)) } for (const x of m.removedNodes) if (x.querySelectorAll) { const n = [x, ...x.querySelectorAll('[data-bfld],[data-txt]')].filter(b => b.dataset?.bfld || b.dataset?.txt).length; if (n) window.__ev.push(t() + ' redrawn ' + nm(x) + ' with ' + n + ' boxes') } } }).observe(document.body, { childList: true, subtree: true })
    })
    for (const wk of [L.WK.next, L.WK.now]) { await p.evaluate(v => window.loadWeek(v), wk); await p.waitForTimeout(300); const s = await shown(); M[wk] = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, blank(v)])) }
    await L.park(p, 6)
    const t0 = Date.now(); let bad = []
    while (Date.now() - t0 < SECS * 1000 && !bad.length) { const a = mix[Math.floor(r() * mix.length)]; const from = at; await act[a](); n++; if (at !== from && !board && /undo|redo/.test(a)) await L.park(p, 6); bad = await check() }
    if (bad.length && process.env.TRACE) console.log(id, (await p.evaluate(() => window.__ev.slice(-45))).join('\n   '))
    commit(); const pc = await L.pic(p, id)
    if (!bad.length) { await p.evaluate(() => document.activeElement?.blur?.()); board = false; await p.waitForTimeout(400); await L.signin(p); for (const wk of [L.WK.next, L.WK.now]) { at = wk; await p.evaluate(v => window.loadWeek(v), wk); await p.waitForTimeout(300); bad.push(...(await check()).map(x => 'after a reload, ' + wk + ': ' + x)) } }
    L.say(id, !bad.length, `${n} presses, ${checks} whole readings, ${undo.length} saved steps standing; ${bad.length ? bad.slice(0, 4).join('; ') + ' <- ' + log.slice(-8).join(' > ') : 'every reading and the reload as the model says'}`, pc)
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 220).replace(/\s+/g, ' ') + ' <- ' + log.slice(-6).join(' > '), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
const runs = (process.env.RUNS || '1:402,1:1536,1:1229').split(',').map(x => x.split(':').map(Number))
await Promise.all(runs.map(([s, w]) => run(s, w)))
