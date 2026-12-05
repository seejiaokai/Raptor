// e-s2 v1 - walker E at PC200 (Chromium started at 2.5, window 768x365 - the phone's layout): J08 (his own scroll or a
// nested control during the run), J16 (the keys and the pointer), J40 (Tab into the stuck row, a jump held), J41 (Tab down
// the rows). Hunter, jump142. The jumps are the phone's row (.od-jumps > button.od-jump), pressed at their own middles.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, sleep, pressAt, boxOf, wheel, frames, recStart, recStop, recSum, row, dump } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J08,J16,J40,J41').split(',')
say('e-s2 v1', ONLY)
const s = await open('jump142', { dz: 2 }); const P = s.page
await signIn(s, 'ad2'); await users(s)
const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
const Y = () => P.evaluate(() => Math.round(scrollY))
const keysAt = () => P.evaluate(() => { const a = document.activeElement; return a?.dataset?.jump ? 'jump:' + a.dataset.jump : (a?.id || (a?.closest('[id$="Head"]') ? a.closest('[id$="Head"]').id + '>' + a.tagName : '') || (a?.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim()) || (a?.tagName + ':' + (a?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24))) })
const L0 = await line(s); say('line', L0.line, 'max', L0.max, 'vh', L0.vh)
const out = {}

if (ONLY.includes('J08')) {
  out.J08 = {}
  // (a) a wheel notch up mid-run; (b) Page Up mid-run
  for (const [id, act] of [['a-wheel-up', async () => { await P.mouse.move(380, 300); await P.mouse.wheel(0, -100) }], ['b-pageup', async () => { await P.keyboard.press('PageUp') }]]) {
    await toTop(s); await recStart(s)
    await pressAt(s, JS('others'), 0); await sleep(300)
    const yk = await Y(); await act(); await settle(s); await sleep(1900)
    const r = recSum(await recStop(s)); const L = await line(s)
    out.J08[id] = { yAtAct: yk, y: L.y, max: L.max, litSeq: r.litSeq, whiteSeq: r.whiteSeq.filter(Boolean), litNow: (await lit(s)).join('+'), keys: await keysAt() }
    await shot(s, `J08-pc200-${id}`)
  }
  // (e) nested controls during a settled hold: a wheel over the open Filter panel; arrows in the search box; Space on Filter
  await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1700)
  const e = { lit0: (await lit(s)).join('+'), y0: await Y() }
  await pressAt(s, '#accFilter', 500)
  const fp = await P.evaluate(() => { const p = [...document.querySelectorAll('.acc-filter-panel, #accFilterPanel, [data-testid="filter-panel"], .od-filter')].find(e => e.getBoundingClientRect().height > 1); if (!p) return null; const r = p.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 80), h: Math.round(r.height), sh: p.scrollHeight, ch: p.clientHeight, cls: p.className } })
  e.panel = fp
  if (fp) { await P.mouse.move(fp.x, fp.y); await P.mouse.wheel(0, 100); await sleep(300); await settle(s); e.afterPanelWheel = { y: await Y(), lit: (await lit(s)).join('+') }; await shot(s, `J08-pc200-e-panel-wheel`) }
  await P.keyboard.press('Escape'); await sleep(300)
  e.keysAfterEscape = await keysAt()
  await P.keyboard.press('Space'); await sleep(400); e.afterSpaceOnFilter = { y: await Y(), lit: (await lit(s)).join('+'), panelOpen: !!(await P.evaluate(() => [...document.querySelectorAll('.acc-filter-panel, #accFilterPanel, [data-testid="filter-panel"], .od-filter')].find(e => e.getBoundingClientRect().height > 1))) }
  await P.keyboard.press('Escape'); await sleep(300)
  await pressAt(s, '#accFind', 200)
  for (const k of ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight']) await P.keyboard.press(k)
  await settle(s); e.afterArrows = { y: await Y(), lit: (await lit(s)).join('+') }
  await shot(s, 'J08-pc200-e-arrows')
  out.J08.e = e
  // (f) the reading's case: at the end, press Incoming and turn the wheel within 120 ms (nothing can move); then after rest
  await toFoot(s)
  const f = {}
  await pressAt(s, JS('others'), 0); await settle(s); await sleep(1700)
  await pressAt(s, JS('incoming'), 0); await sleep(60); await P.mouse.move(380, 300); await P.mouse.wheel(0, 100); await sleep(500); await settle(s)
  f.early = { y: await Y(), lit: (await lit(s)).join('+') }; await shot(s, 'J08-pc200-f-early-wheel')
  await pressAt(s, JS('others'), 0); await settle(s); await sleep(1700)
  await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1700); await P.mouse.move(380, 300); await P.mouse.wheel(0, 100); await sleep(500); await settle(s)
  f.late = { y: await Y(), lit: (await lit(s)).join('+') }; await shot(s, 'J08-pc200-f-late-wheel')
  out.J08.f = f
  say('J08', J(out.J08))
  const ab = ['a-wheel-up', 'b-pageup'].map(k => out.J08[k])
  row('J08 (a)(b) PC200', ab.every(x => x.litNow !== 'others' && !x.whiteSeq.includes('others')) ? 'PASS' : 'FAIL', { a: out.J08['a-wheel-up'], b: out.J08['b-pageup'] }, ['J08-pc200-a-wheel-up.png', 'J08-pc200-b-pageup.png'])
  row('J08 (e) PC200', e.afterArrows.lit === 'incoming' && (!e.afterPanelWheel || e.afterPanelWheel.lit === 'incoming') ? 'PASS' : 'FAIL', e, ['J08-pc200-e-panel-wheel.png', 'J08-pc200-e-arrows.png'])
  row('J08 (f) PC200', 'SHOW HIM', f, ['J08-pc200-f-early-wheel.png', 'J08-pc200-f-late-wheel.png'])
  row('J08 (d) PC200', 'NOT WALKED', 'the scrollbar drag: headless Chromium draws no scrollbar to grab at this size (not tried)')
}

if (ONLY.includes('J16')) {
  out.J16 = {}
  // Tab through every jump from the search; Enter on Incoming, Space on Outgoing, Space on People - the keys' landing
  const st = () => P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { keys: a?.dataset?.jump ? 'jump:' + a.dataset.jump : ((a?.closest('[id$="Head"]')?.id ? a.closest('[id$="Head"]').id + '>' : '') + (a?.id || a?.tagName)), ring: getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth, top: Math.round(r.top), bottom: Math.round(r.bottom), y: Math.round(scrollY), folds: ['accOutHead', 'accInHead', 'accOtherHead'].map(id => document.querySelector(`#${id} [aria-expanded]`)?.getAttribute('aria-expanded')).join(','), lit: [...document.querySelectorAll('.od-jumps > button.od-jump.on')].map(b => b.dataset.jump).join('+') } })
  const keyed = []
  for (const [k, key] of [['incoming', 'Enter'], ['outgoing', 'Space'], ['people', 'Space']]) {
    await toTop(s); await pressAt(s, '#accFind', 200)
    for (let i = 0; i < 8; i++) { await P.keyboard.press('Tab'); await sleep(120); if ((await keysAt()) === 'jump:' + k) break }
    const at = await st()
    await P.keyboard.press(key); await settle(s); await sleep(1700)
    const after = await st(); await shot(s, `J16-pc200-${k}-${key}`)
    await P.keyboard.press('Tab'); await sleep(250); const next = await st()
    keyed.push({ k, key, at, after, next })
  }
  out.J16.keyed = keyed
  // the mouse: Incoming pressed from the top, then Space, Space; and People from the foot, then Space, Space
  const mouse = []
  for (const [k, from] of [['incoming', 'top'], ['people', 'foot']]) {
    await toTop(s); if (from === 'foot') await toFoot(s)
    await pressAt(s, JS(k), 0); await settle(s); await sleep(1700)
    const a = await st(); await P.keyboard.press('Space'); await settle(s); await sleep(300); const b = await st(); await shot(s, `J16-pc200-mouse-${k}-1-space`)
    await P.keyboard.press('Space'); await settle(s); await sleep(300); const c = await st(); await shot(s, `J16-pc200-mouse-${k}-2-space`)
    mouse.push({ k, from, a, b, c })
  }
  out.J16.mouse = mouse
  // grey jumps: hun typed, Tab onto them
  await toTop(s); await pressAt(s, '#accFind', 200); await P.keyboard.type('hun', { delay: 40 }); await sleep(500)
  const grey = []; for (let i = 0; i < 5; i++) { await P.keyboard.press('Tab'); await sleep(120); grey.push(await keysAt()) }
  const greyJumps = await P.evaluate(() => [...document.querySelectorAll('.od-jumps > button.od-jump')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump + (b.classList.contains('off') ? '(grey)' : '') + (b.classList.contains('on') ? '*' : '')))
  await shot(s, 'J16-pc200-grey-tab')
  await pressAt(s, '#accFind', 150); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(500)
  out.J16.grey = { stops: grey, jumps: greyJumps }
  say('J16', J(out.J16))
  const folded = mouse.some(m => [m.b, m.c].some(x => /false/.test(x.folds)))
  const peoplePaged = mouse.find(m => m.k === 'people'); const pages = peoplePaged && peoplePaged.b.y > peoplePaged.a.y
  row('J16 mouse then Space PC200', !folded && pages ? 'PASS' : 'FAIL', mouse, mouse.flatMap(m => [`J16-pc200-mouse-${m.k}-1-space.png`, `J16-pc200-mouse-${m.k}-2-space.png`]))
  row('J16 keys PC200', 'RECORD', keyed, keyed.map(x => `J16-pc200-${x.k}-${x.key}.png`))
  row('J16 grey jumps PC200 (SHOW HIM)', 'SHOW HIM', out.J16.grey, ['J16-pc200-grey-tab.png'])
}

if (ONLY.includes('J40')) {
  // mid-list with People held: press the stuck search, Tab onto Filter and the jumps, Shift+Tab back - y read each stop
  await toTop(s); await toY(s, 1200); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1700)
  await toY(s, 1500); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1700)
  const y0 = await Y(), lit0 = (await lit(s)).join('+')
  await pressAt(s, '#accFind', 250)
  const steps = [{ k: 'press search', keys: await keysAt(), y: await Y() }]
  for (const k of ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) { await P.keyboard.press(k); await sleep(250); await settle(s); steps.push({ k, keys: await keysAt(), y: await Y(), lit: (await lit(s)).join('+') }) }
  await shot(s, 'J40-pc200-held')
  const onStuck = steps.filter(x => /^(accFind|accFilter)$|^jump:/.test(x.keys))
  const r = { y0, lit0, steps }
  say('J40', J(r))
  row('J40 PC200 (People held)', onStuck.every(x => x.y === y0) && steps.every(x => !x.lit || x.lit === lit0) ? 'PASS' : 'FAIL', r, ['J40-pc200-held.png', 'RW-F2-pc200-a-tab-down.png'])
}

if (ONLY.includes('J41')) {
  await toTop(s); await toY(s, 1200)
  // start from the first row under the band: press the search, Tab past the jumps into the list
  await pressAt(s, '#accFind', 200)
  const L = await line(s)
  const seen = []; const hidden = []
  for (let i = 0; i < 70; i++) {
    await P.keyboard.press('Tab'); await sleep(110); await frames(s, 2)
    const f = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const cs = getComputedStyle(document.documentElement); const L = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0); return { k: a?.dataset?.jump ? 'jump:' + a.dataset.jump : (a.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || a.id || a.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)), top: Math.round(r.top), bottom: Math.round(r.bottom), L: Math.round(L), vh: innerHeight, pinned: !!a.closest('#accTop, .od-topwrap, .od-jumps'), ring: getComputedStyle(a).outlineStyle } })
    seen.push(`${f.k}@${f.top}`)
    if (!f.pinned && (f.top < f.L - 1 || f.bottom > f.vh + 1)) { hidden.push(f); await shot(s, `J41-pc200-hidden-${hidden.length}`) }
    if (/^accArchToggle$|Archived/.test(f.k)) break
  }
  await shot(s, 'J41-pc200-last')
  say('J41', J({ L: L.line, n: seen.length, hidden, seen: seen.slice(0, 80) }))
  row('J41 PC200', hidden.length ? 'FAIL' : 'PASS', { stops: seen.length, hidden, first: seen.slice(0, 6), last: seen.slice(-4) }, ['J41-pc200-last.png', ...hidden.map((h, i) => `J41-pc200-hidden-${i + 1}.png`)])
}
say('errs', s.errs); dump('s2.json')
await done(s); await closeAll()
