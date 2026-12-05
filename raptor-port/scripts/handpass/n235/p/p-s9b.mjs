// p-s9b v1 - walker P: J29 again on its side (874x402, a keyboard) - the keys put on the Users entry first, then Tab
// through the column, the page's place and each ring against the column's edges read at every stop; J07's (a)-(i) again
// after a bell landing holds a group (Saber gives Kestrel Plan of 142, Hunter taps the line: "From other squadrons" held).
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, rowSel, openRowInfo, mark, boxOf, row, dump, typeFind, clearFind, noteNow } from './p-lib.mjs'
say('p-s9b v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
let s, P, Y
if (want('j29')) {
  s = await open('jump142', { w: 874, h: 402 }); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
  await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
  const stop = () => P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const c = a.closest('.adm-nav, .adm-rail, aside'); const cr = c?.getBoundingClientRect(); const ring = getComputedStyle(a).outlineWidth + ' ' + getComputedStyle(a).outlineOffset; return { f: (a.dataset.jump || a.id || a.textContent.replace(/\s+/g, ' ').trim().slice(0, 18)) + (a.classList.contains('off') ? '(grey)' : ''), y: Math.round(scrollY), inCol: !!c, colTop: c?.scrollTop, edge: cr ? Math.round(Math.min(r.left - cr.left, cr.right - r.right, r.top - cr.top, cr.bottom - r.bottom)) : null, ring } })
  const run = async tag => { await P.evaluate(() => { const u = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /^\s*Users/.test(b.textContent)); u?.focus() }); const seq = [await stop()]; for (let i = 0; i < 9; i++) { await P.keyboard.press('Tab'); await sleep(220); seq.push(await stop()); if (!seq.at(-1).inCol) break } return seq }
  await scrollToY(s, 1500)
  const a = await run('plain'); await shot(s, 'J29-b-plain', null, 'css')
  await tapAt(s, '#accFind', null, 200); await P.keyboard.type('hun'); await sleep(400)
  const b = await run('hun'); await shot(s, 'J29-b-hun', null, 'css')
  row('J29 P (SIDE, Tab through the column)', a.filter(x => x.inCol).every(x => x.y === a[0].y && x.edge >= 0) ? 'PASS' : 'FAIL', { plain: a, withHun: b }, ['J29-b-plain.png', 'J29-b-hun.png'])
  row('J29 P (SHOW HIM: grey jumps still stopped on)', 'SHOW HIM', b.map(x => x.f), ['J29-b-hun.png'])
  say('errs', J(s.errs)); await done(s)
}
if (want('j07b')) {
  s = await open('world'); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
  await signIn(s, 'ad'); await go(s, 'admin'); await users(s)
  const f = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); b?.setAttribute('data-pwf', '149'); return b?.getAttribute('aria-expanded') })
  if (f !== 'true') await bringAndTap(s, '[data-pwf="149"]', null, 600)
  await bringAndTap(s, await rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'), null, 700)
  await bringAndTap(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]', null, 400)
  await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'), null, 900)
  await tapAt(s, '#burger', null, 700); await tapAt(s, '#drawerLogout', null, 900); await P.waitForSelector('#luser:visible'); s.who = null
  await signIn(s, 'ad2')
  const land = async () => { await tapAt(s, '.bellbtn, #notifyBell', null, 700); const sel = await mark(s, '.bl-line', 'Kestrel', 'bl'); await tapAt(s, sel, null, 900); await settle(s); await sleep(400); return (await lit(s)).join('+') }
  const cases = {
    a: async () => { await P.touchscreen.tap(385, 820); await sleep(500) },
    b: async () => { const r = await rowSel(s, 'Kestrel'); const bx = await boxOf(s, r); say('  row in sight?', bx && Math.round(bx.y)); if (bx && bx.y > 140 && bx.y < 840) await tapAt(s, r, null, 600) }, // the ringed row, in sight (world has no Basher)
    c: async () => { await tapAt(s, '#accFind', null, 500) },
    d: async () => { await tapAt(s, '#accFilter', null, 500) },
    h: async () => { await typeFind(s, 'kes') },
    i: async () => { await P.evaluate(() => window.scrollBy({ top: -300, behavior: 'instant' })); await frames(s, 4); await settle(s); await sleep(200) },
  }
  const out = []
  for (const [c, fn] of Object.entries(cases)) {
    const l0 = await land(); const y0 = await Y()
    await fn(); const y1 = await Y()
    out.push({ c, landedLit: l0, y0, moved: y1 - y0, litAfter: (await lit(s)).join('+') })
    await shot(s, `J07-bell-${c}`, null, 'css')
    if (await openRowInfo(s)) await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'), null, 500)
    if (await boxOf(s, '#accFilterPanel')) await tapAt(s, '#accFilter', null, 400)
    if (await P.evaluate(() => document.querySelector('#accFind')?.value)) await clearFind(s)
    await P.evaluate(() => document.activeElement?.blur())
  }
  say('J07b', J(out))
  row('J07 P (after a bell landing hold)', out.filter(x => x.c !== 'i').every(x => x.landedLit === 'others' && x.litAfter === 'others') ? 'PASS' : 'FAIL', out, out.map(x => `J07-bell-${x.c}.png`))
  say('errs', J(s.errs)); await done(s)
}
dump('s9b' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json'); await closeAll()
