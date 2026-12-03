// q-s10 v1 - walker Q, SE200 (375 phone at 200%, one to a row): J45 (every road stops at one line) - a jump, "+ Add a
// person", Quals' "+ Add person" opener, a cleared search with a row open, the keys' lift (stand-in keys), each at rest
// pictured with the pinned rows' foot; the same jump and Add with the "Not saved" band present (?savefail, a stand-in);
// the bell's reach at this size. Saber, cards (142).
import { open, signIn, go, users, adminCat, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, sleep, tapAt, scrollToY, toTop, toFoot, frames, row, dump, boxOf, openRowInfo, typeFind, clearFind, curPage, mark } from './q-lib.mjs'
say('q-s10 v1')
let s, P
async function findBox(kind, a, b) {
  return P.evaluate(([kind, a, b]) => {
    let e = null
    if (kind === 'row') { const rows = [...document.querySelectorAll((b || '#page-admin') + ' .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1); const r = rows.find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === a); e = r?.querySelector('.acc-tap .acc-name') || r?.querySelector('.acc-tap') }
    if (kind === 'btn') e = [...document.querySelectorAll(b)].find(x => x.getBoundingClientRect().width > 1 && new RegExp(a).test(x.textContent.replace(/\s+/g, ' ').trim()))
    if (kind === 'sel') e = [...document.querySelectorAll(a)].find(x => x.getBoundingClientRect().width > 1)
    if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: Math.min(r.height, 40) }
  }, [kind, a, b])
}
async function bringPress(kind, a, b, name = null, ms = 600) {
  for (let i = 0; i < 60; i++) {
    const bx = await findBox(kind, a, b); if (!bx) { say('  bringPress: not drawn', kind, a); return null }
    const [vh, ln] = await P.evaluate(() => { const cs = getComputedStyle(document.documentElement); return [innerHeight, (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) + 8] })
    if (bx.y >= ln && bx.y + bx.h <= vh - 4) return tapAt(s, bx, name, ms)
    await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), bx.y < ln ? bx.y - ln - 20 : Math.min(600, bx.y + bx.h - vh + 60)); await settle(s)
  }
  return null
}
const foot = async () => { const b = await band(s); return b.top?.b }
const out = []
for (const sf of ['', '?savefail']) {
  s = await open('cards', { P: 'SE200', suffix: sf }); P = s.page
  await signIn(s, 'ad'); await go(s, 'admin'); await users(s)
  const tag = sf ? 'failband' : 'plain'
  if (sf) { // make the "Not saved" band show: a real change saved (Outlaw's Role), refused by the switch
    await scrollToY(s, 1500); await bringPress('row', 'Outlaw', null, null, 700)
    await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const sl = [...ed.querySelectorAll('select')].find(x => x.getBoundingClientRect().width > 1 && x.options.length > 1); sl?.setAttribute('data-pw', 'chg') })
    const o = await P.evaluate(() => { const sl = document.querySelector('[data-pw="chg"]'); return sl ? [sl.value, ...[...sl.options].map(o => o.value)] : null }); if (o) await P.locator('[data-pw="chg"]').selectOption(o.slice(1).find(v => v !== o[0]))
    await bringPress('btn', '^Save', '#page-admin .acc-edit button', null, 1500); await settle(s)
    out.push({ tag, road: 'set-up', bar: (await band(s)).bar })
  }
  // 1. a jump (Incoming) from the top
  await toTop(s); await tapAt(s, '.od-jumps > button.od-jump[data-jump="incoming"]', null, 0); await settle(s); await sleep(300)
  { const ln = await line(s); out.push({ tag, road: 'jump Incoming', target: ln.heads.incoming?.top, foot: await foot(), line: ln.line, bar: (await band(s)).bar }); await shot(s, `J45-SE200-${tag}-1-jump`, null, 'css') }
  // 2. "+ Add a person" (it scrolled away: the page brought to its top by a hand first)
  await toTop(s); await bringPress('sel', '#accAddOpen', null, null, 700); await settle(s)
  { const f = await boxOf(s, '#accAddBlock'); out.push({ tag, road: '+ Add a person', target: f && Math.round(f.y), foot: await foot(), y: await P.evaluate(() => Math.round(scrollY)), focus: await P.evaluate(() => document.activeElement?.id) }); await shot(s, `J45-SE200-${tag}-2-add`, null, 'css') }
  await P.evaluate(() => document.activeElement?.blur()); await bringPress('btn', '^Cancel$', '#accAddBlock button', null, 500)
  if (!sf) {
    // 3. a cleared search with a row open (Outlaw)
    await scrollToY(s, 1500); await bringPress('row', 'Outlaw', null, null, 700)
    await toTop(s); await typeFind(s, 'outl'); await P.keyboard.press('Backspace'); for (let i = 0; i < 4; i++) await P.keyboard.press('Backspace'); await frames(s, 2); await settle(s); await sleep(300)
    { const o = await openRowInfo(s); out.push({ tag, road: 'cleared search, row open', target: o?.top, foot: await foot(), y: await P.evaluate(() => Math.round(scrollY)) }); await shot(s, `J45-SE200-${tag}-3-cleared-search`, null, 'css') }
    await P.evaluate(() => document.activeElement?.blur()); if (await openRowInfo(s)) await bringPress('btn', '^Cancel$', '#page-admin .acc-edit button', null, 500)
    // 4. the keys' lift (stand-in keys 130 high): Add's sign-in box placed low, tapped, keys up
    await P.evaluate(() => { class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } } const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f })
    await toTop(s); await bringPress('sel', '#accAddOpen', null, null, 700)
    { const b = await boxOf(s, '#accAddName'); await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), b.y - 280); await settle(s) }
    await tapAt(s, '#accAddName', null, 200); await P.evaluate(() => { const v = window.__vv; v.height = innerHeight - 130; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }); await frames(s, 12); await settle(s)
    { const b = await boxOf(s, '#accAddName'); out.push({ tag, road: "keys' lift (Add's sign-in)", target: b && Math.round(b.y), foot: await foot(), keysTop: (await P.evaluate(() => innerHeight)) - 130 }); await shot(s, `J45-SE200-${tag}-4-keys-lift`, null, 'css') }
    await P.evaluate(() => { document.activeElement?.blur(); const v = window.__vv; v.height = innerHeight; v.dispatchEvent(new Event('resize')) }); await toTop(s); await bringPress('btn', '^Cancel$', '#accAddBlock button', null, 500)
    // 5. Quals' "+ Add person" opener
    await go(s, 'quals'); await sleep(700)
    const qa = await boxOf(s, '#qAddToggle')
    if (qa) { await tapAt(s, '#qAddToggle', `J45-SE200-${tag}-5-quals-opener`, 900); await settle(s); const f = await boxOf(s, '#accAddBlock'); out.push({ tag, road: "Quals' + Add person", page: await curPage(s), target: f && Math.round(f.y), foot: await foot(), y: await P.evaluate(() => Math.round(scrollY)) }) }
    // the bell's reach at this size
    const bell = await boxOf(s, '#notifyBell'); out.push({ tag, road: 'bell (reach)', bell: bell && { x: Math.round(bell.x), w: Math.round(bell.w) }, vw: await P.evaluate(() => innerWidth), barScrolls: await P.evaluate(() => { const t = document.querySelector('.topbar'); return t ? [t.scrollWidth, t.clientWidth, getComputedStyle(t).overflowX] : null }) })
  }
  await done(s)
}
say('J45', J(out))
row('J45 SE200', 'RECORD', out, ['J45-SE200-plain-1-jump.png', 'J45-SE200-plain-2-add.png', 'J45-SE200-plain-3-cleared-search.png', 'J45-SE200-plain-4-keys-lift.png', 'J45-SE200-plain-5-quals-opener-tap.png', 'J45-SE200-plain-5-quals-opener.png', 'J45-SE200-failband-1-jump.png', 'J45-SE200-failband-2-add.png'])
dump('q-s10.json'); await closeAll()
