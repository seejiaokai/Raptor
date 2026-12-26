// h-check - each saved world laid by layWorld into a FRESH context of the frozen build (Chromium desktop and WebKit
// phone, the first context of a freshly launched WebKit included - the trap layWorld exists for) and read: every
// heading and fold on Admin -> Users, the jumps (desktop list / phone row, probes left out), and Admin -> Squadrons.
// Reads only; presses only the sign-in, the squadron pick and the Admin entries.
// H_DIST=<frozen build> node scripts/handpass/n235/host/h-check.mjs   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, adminCat, pick, sleep, say, FACT, close, closeAll, TMP, shot, BUNDLE } from './h-lib.mjs'
say('h-check v1', BUNDLE)
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const read = w => w.page.evaluate(() => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  return {
    heads: [...document.querySelectorAll('#page-admin #admUsers h4.adm-sub, #page-admin [data-fold], #accArchToggle')].filter(shown).map(t),
    jumpsD: [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].filter(shown).map(b => b.dataset.jump + ':' + t(b) + (b.classList.contains('on') ? '*' : '') + (b.classList.contains('off') ? '(grey)' : '')),
    jumpsP: [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(shown).map(b => b.dataset.jump + ':' + t(b) + (b.classList.contains('on') ? '*' : '') + (b.classList.contains('off') ? '(grey)' : '')),
    noMatch: [...document.querySelectorAll('#page-admin .adm-note, #accNoMatch')].filter(shown).map(t).filter(s => /Nobody/.test(s)),
  }
})
const sq = w => w.page.evaluate(() => (document.querySelector('#sqList')?.innerText || '').replace(/\s+/g, ' ').trim())
const out = []
const cases = [
  // [world, who, squadron to pick or null, what the scenarios assume]
  ['world', 'ad2', null, '142 People 61; no Outgoing or Incoming'],
  ['jump142', 'ad2', null, '142 People 59, Outgoing 1 (Cinch), Incoming 1 (Basher), From other squadrons 1 (Kestrel, View only)'],
  ['cards', 'ad2', null, '142 as jump142, with "149 . 9 people" folded'],
  ['cards', 'ad9', null, '149 People 9, Incoming 1 (Heron 14 Dec)'],
  ['cards', 'mako', null, '150 People 0, Outgoing 1 (Mako 4 Jan)'],
  ['cards', 'ad', 'sq', 'Squadrons: 149 counts 9 today'],
]
for (const phone of [true, false]) {
  for (const [wn, who, extra, assume] of cases) {
    const w = await world({ phone, state: st(wn) })
    try {
      await signIn(w, who)
      if (extra === 'sq') { await adminCat(w, 'Squadrons'); await sleep(800); const s = await sq(w); FACT(`${phone ? 'P' : 'D'}.${wn}.${who}.squadrons`, s); out.push({ phone, wn, who, assume, squadrons: s }) }
      else {
        await users(w); await sleep(1200)
        const r = await read(w)
        FACT(`${phone ? 'P' : 'D'}.${wn}.${who}`, r)
        out.push({ phone, wn, who, assume, ...r })
        await shot(w, `check-${phone ? 'p' : 'd'}-${wn}-${who}`)
      }
      FACT('errs', w.errs)
    } finally { await close(w) }
  }
  await closeAll()
}
writeFileSync(resolve(TMP, 'check.json'), JSON.stringify(out, null, 1))
say('done')
