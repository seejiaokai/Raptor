// f-j77 v1 - walker F: the F77 lead pinned down. Saber on 142's Users at its top presses "From other squadrons", then
// at about 120 ms + 120 ms opens the squadron menu and picks 149 - every frame's scroll position, lit jump and white
// printed from the jump's press on; then the same pick with no jump before it (the control), and with the jump left
// to settle first (the second control). `cards`, his PC.
import * as L from './f-lib.mjs'
const { say, J } = L
say('f-j77 v1')
const fr = rec => { const out = []; for (const f of rec.frames) { const k = `${f[1]}|${f[2]}|${f[3]}`; if (!out.length || out.at(-1).k !== k) out.push({ k, t: f[0] }) } return out.map(x => `${x.t}:${x.k}`).join('  ') }
async function menuRow(s, n) { await L.pressAt(s, '#sqnMenuBtn', 120); await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (r) r.setAttribute('data-fw', 'p' + num) }, n); await L.pressAt(s, `.sqm-row[data-fw="p${n}"]`, 0) }
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad'); await L.users(s); await L.assertWhole(s)
  for (const [tag, jumpFirst, waitAfterJump] of [['1 jump then pick mid-glide', true, 120], ['2 control: no jump', false, 0], ['3 control: jump settled, then pick', true, 2500]]) {
    if (!/142/.test(await s.page.evaluate(() => document.querySelector('#sqnMenuBtn').textContent))) { await menuRow(s, 142); await L.settle(s); await L.sleep(1500) }
    await L.toTop(s)
    await L.recStart(s)
    if (jumpFirst) { await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="others"]', 0); await L.sleep(waitAfterJump) }
    await menuRow(s, 149)
    await L.settle(s); await L.sleep(1600)
    const rec = await L.recStop(s); const l = await L.line(s)
    await L.shot(s, `F77-j-${tag.slice(0, 1)}-rest`)
    say(`(${tag}) at rest: sqn ${await s.page.evaluate(() => document.querySelector('#sqnMenuBtn').textContent.trim())} lit ${J(await L.lit(s))} y ${l.y}/${l.max} heads ${J(Object.fromEntries(Object.entries(l.heads).map(([a, b]) => [a, b.top])))} line ${l.line}`)
    say('   frames', fr(rec))
  }
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
