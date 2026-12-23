// g1-f4 v2 (chat 436, 16 Dec 26) — the host's reproduction of G1 F4 (sign-out "Discard" leaves him signed in) on the
// FIRST question as well as after Keep editing, one size per run (--size=d|p), over g1-lib (never edits it).
// Run: node g1-f4.mjs --out D:/raptor-work/436/f4 --dist D:/raptor-work/435/build-b6b3e8a9e9 --size=d
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, row, T } = G
console.log('g1-f4 v2'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`f4-${sz}`, 'g1-f4 v2')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const phone = s.phone
async function logoutPress(tag) {
  if (phone) { if (!(await G.shown(s, '#drawerLogout'))) await press(s, '#burger', null, 600); return press(s, '#drawerLogout', tag, 900) }
  return press(s, '#logout', tag, 900)
}
const question = () => s.page.evaluate(() => {
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && getComputedStyle(e).visibility !== 'hidden' }
  const hit = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.children.length < 6 && /Discard what you typed/i.test(e.textContent)).pop()
  if (!hit) return null
  let box = hit; for (let i = 0; i < 4 && box.parentElement && box.querySelectorAll('button').length < 2; i++) box = box.parentElement
  return { text: box.innerText.replace(/\s+/g, ' ').slice(0, 300), buttons: [...box.querySelectorAll('button')].filter(vis).map(b => b.textContent.trim()) }
})
async function pressQ(re, tag) {
  const b = await s.page.evaluate(src => { const rx = new RegExp(src, 'i'); const e = [...document.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && rx.test(b.textContent.trim()) }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, re)
  if (!b) { say('  no button', re); return null }
  return press(s, b, tag, 900)
}
const where = () => s.page.evaluate(() => ({ login: !!(document.getElementById('luser') && document.getElementById('luser').getBoundingClientRect().width > 1), picker: !!document.querySelector('[data-testid="bid-picker"]'), remarks: (document.querySelector('[data-testid="bid-remarks"]') || {}).value ?? null }))

await G.signInWar(s, 'us')
await G.place(s, 5, { remark: 'Wedding', files: ['a1'], tag: N('w5') })
await G.swapTo(s, 'ad'); await G.refuse(s, 5, N('s5')); await G.swapTo(s, 'us')

async function attempt(label, { file, keepFirst, words = true }) {
  await G.openDay(s, 5, N(`${label}-open`)); if (words) { await G.setRemarks(s, 'Dentist new'); await G.blurRemarks(s) }
  say('  before logout', J(await where())); await shot(s, N(`${label}-typed`))
  if (file) await G.attach(s, 'a2')
  await logoutPress(N(`${label}-logout1`))
  let q = await question()
  if (keepFirst && q) { await pressQ('Keep editing', N(`${label}-keep`)); await logoutPress(N(`${label}-logout2`)); q = await question() }
  await shot(s, N(`${label}-question`))
  await pressQ('^Discard', N(`${label}-discard`))
  await sleep(1500); const w15 = await where(); await shot(s, N(`${label}-after-1500`))
  await sleep(4500); const w60 = await where(); await shot(s, N(`${label}-after-6000`))
  row(N(`${label}: Discard on the sign-out question finishes the sign-out`), w15.login || w60.login ? 'PASS' : 'FAIL', { q, at1500: w15, at6000: w60 })
  if (!w60.login) { await logoutPress(N(`${label}-logout-again`)); await sleep(1500); const w = await where(); say('  logout again ->', J(w), 'question', J(await question())); if (!w.login) await G.signOut(s) }
  await G.signInWar(s, 'us')
}
await attempt('A-first-words+file', { file: true, keepFirst: false })
await attempt('B-first-words-only', { file: false, keepFirst: false })
await attempt('C-keep-then-discard', { file: true, keepFirst: true })
await attempt('D-window-open-nothing-typed', { file: false, keepFirst: false, words: false })
await G.finish()
