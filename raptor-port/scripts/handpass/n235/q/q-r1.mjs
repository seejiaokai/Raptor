// q-r1 v1 - walker Q: what moved the page in J37's "stuck" pass (SE -911, SE150 +3690)? Filter opened while stuck at
// 1200, the panel scrolled inside itself to its end, "Master admin" ticked, "Clear all" pressed, Filter pressed to close:
// scrollY, page height and the pictures after each press. PROFILES env (default SE150,SE).
import { open, signIn, go, users, shot, say, J, closeAll, done, settle, sleep, tapAt, scrollToY, frames, mark, boxOf, lit, jstr, jumps } from './q-lib.mjs'
say('q-r1 v1')
for (const PR of (process.env.PROFILES || 'SE150,SE').split(',')) {
  const s = await open('jump142', { P: PR }); const P = s.page
  await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
  const st = async tag => { const r = await P.evaluate(() => ({ underBand: (() => { const cs = getComputedStyle(document.documentElement); const ln = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0); const items = [...document.querySelectorAll('#admUsers .acc-row[data-person], #admUsers .od-head, #admUsers h4.od-ghead, #admUsers [data-fold], #admUsers #accNoMatch')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 1 && r.bottom > ln && r.top < innerHeight }).slice(0, 3); return items.map(e => Math.round(e.getBoundingClientRect().top) + ':' + (e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || e.textContent.replace(/\s+/g, ' ').trim().slice(0, 24))).join(' | ') })(), y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight), panel: !!document.querySelector('#accFilterPanel'), filter: document.querySelector('#accFilter')?.textContent.replace(/\s+/g, ' ').trim(), active: (document.activeElement?.id || document.activeElement?.className || '').toString().slice(0, 30) })); r.lit = (await lit(s)).join('+'); say(PR, tag, J(r)); return r }
  const steps = []
  for (const rep of [1, 2]) {
    await scrollToY(s, 1200); steps.push(['start' + rep, await st('start')])
    await tapAt(s, '#accFilter', `R1-${PR}-${rep}-a-open`, 600); steps.push(['open', await st('open')])
    await P.evaluate(() => { const e = document.querySelector('#accFilterPanel'); e.scrollTo({ top: e.scrollHeight, behavior: 'instant' }) }); await frames(s, 3)
    await P.evaluate(() => { const ts = [...document.querySelectorAll('#accFilterPanel button, #accFilterPanel label')].filter(t => t.getBoundingClientRect().width > 1 && !/Clear all/.test(t.textContent)); ts.at(-1)?.setAttribute('data-pw', 'lastTick') })
    await tapAt(s, '[data-pw="lastTick"]', `R1-${PR}-${rep}-b-tick`, 600); steps.push(['tick', await st('tick')])
    const ca = await mark(s, '#accFilterPanel button', 'Clear all', 'ca'); const cb = await boxOf(s, ca); say('clear all box', J(cb))
    await tapAt(s, ca, `R1-${PR}-${rep}-c-clear`, 600); steps.push(['clear', await st('clear')])
    await tapAt(s, '#accFilter', `R1-${PR}-${rep}-d-close`, 600); steps.push(['close', await st('close')])
  }
  say('STEPS', PR, J(steps)); say('errs', J(s.errs))
  await done(s)
}
await closeAll()
