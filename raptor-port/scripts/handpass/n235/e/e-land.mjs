// e-land v1 - walker E: the re-walk's bell landing (fix round 1 must leave it where it was). jump142, his PC. Set-up by
// the app: Saber opens Kestrel's row under "▸ View only" in 142's "From other squadrons", picks Plan, Saves (a bell line
// for 142's admin). Then Hunter, scrolled to the page's foot, opens the bell and presses the line: the man ringed, whole
// in sight below the band, the lit jump the landing's. Pictures RW-LAND2-*.
import { open, signIn, signOut, users, lit, line, shot, say, J, closeAll, done, toTop, toFoot, settle, sleep, pressAt, bringAndPress, openRowInfo, row, dump, noteNow, assertWhole } from './e-lib.mjs'
say('e-land v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad'); await users(s); await assertWhole(s, { people: 'People · 59', n: 4 })
const Y = () => P.evaluate(() => Math.round(scrollY))
// open "▸ View only" if folded, then Kestrel's row
await toTop(s)
const vo = await P.evaluate(() => { const b = document.getElementById('accViewToggle'); return b ? b.getAttribute('aria-expanded') + ' ' + b.textContent.replace(/\s+/g, ' ').trim() : null })
say('view-only toggle', vo)
if (vo && vo.startsWith('false')) await bringAndPress(s, '#accViewToggle', 500)
const sel = await P.evaluate(() => { const r = [...document.querySelectorAll('#accViewList .acc-row[data-person], #accOtherList .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Kestrel'); if (!r) return null; r.setAttribute('data-ewr', 'k'); return '.acc-row[data-ewr="k"] .acc-tap' })
if (!sel) { say('no Kestrel row'); process.exit(3) }
await bringAndPress(s, sel, 600)
const o0 = await openRowInfo(s); say('opened', J(o0)); await shot(s, 'RW-LAND2-0-saber-row')
await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]', 300)
const save = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save$/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-ews', '1'); return true })
if (!save) { say('no Save'); process.exit(3) }
await bringAndPress(s, '[data-ews="1"]', 800)
say('saved; note', await noteNow(s), 'row', J(await openRowInfo(s)))
await signOut(s); await signIn(s, 'ad2'); await users(s)
await toTop(s); await toFoot(s)
const bellLines = () => P.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] button.bl-line')].filter(e => e.getBoundingClientRect().height > 1).map((e, i) => { e.setAttribute('data-ewbell', String(i)); return i + ': ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) }))
await pressAt(s, '#notifyBell', 600)
const lines = await bellLines(); say('Hunter bell', J(lines)); await shot(s, 'RW-LAND2-1-bell')
const i = lines.findIndex(l => /Kestrel/.test(l))
if (i < 0) { row('RW LAND pc', 'NOT WALKED', { lines }); process.exit(0) }
const y0 = await Y()
await pressAt(s, `[data-ewbell="${i}"]`, 0); await sleep(300); await settle(s); await sleep(400)
const r = await P.evaluate(() => { const ring = document.querySelector('#page-admin .acc-row.acc-ring'); const rr = ring?.getBoundingClientRect(); const cs = getComputedStyle(document.documentElement); const L = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0); return { page: window.CURPAGE, ring: ring?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null, ringTop: rr ? Math.round(rr.top) : null, ringBottom: rr ? Math.round(rr.bottom) : null, bandFoot: Math.round(L), vh: innerHeight, shadow: ring ? getComputedStyle(ring).boxShadow.slice(0, 50) : null, keys: document.activeElement?.id || document.activeElement?.tagName } })
const res = { line: lines[i], y0, y: await Y(), lit: (await lit(s)).join('+'), ...r }
say('LAND', J(res)); await shot(s, 'RW-LAND2-2-landed')
row('RW LAND pc', res.ring === 'Kestrel' && res.ringTop >= res.bandFoot - 1 && res.ringBottom <= res.vh + 1 ? 'PASS' : 'FAIL', res, ['RW-LAND2-1-bell.png', 'RW-LAND2-2-landed.png'])
say('errs', s.errs); dump('rw-land.json')
await done(s); await closeAll()
