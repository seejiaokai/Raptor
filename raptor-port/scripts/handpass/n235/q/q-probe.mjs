// q-probe v1 - walker Q: what each phone Admin page offers (texts of visible buttons, selects, inputs), to aim J03's taps
import { open, signIn, go, adminEntries, adminCat, say, J, closeAll, done, sleep, tapAt, mark, shot } from './q-lib.mjs'
say('q-probe v1')
const s = await open('jump142', { P: 'iP' })
await signIn(s, 'ad2'); await go(s, 'admin')
say('first screen', J(await adminEntries(s)))
const ctl = () => s.page.evaluate(() => [...document.querySelectorAll('#page-admin button, #page-admin select, #page-admin input, #page-admin summary, #page-admin [role=button], #page-admin [role=radio]')].filter(e => e.getBoundingClientRect().width > 1).map(e => `${e.tagName}${e.id ? '#' + e.id : ''}${e.className ? '.' + String(e.className).split(' ')[0] : ''}:${(e.textContent || e.value || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 30)}`))
for (const c of ['Squadrons', 'Squadron config', 'Data']) {
  await adminCat(s, c); await sleep(500)
  say(c, J(await ctl()))
  const pad = await s.page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return [cs.scrollPaddingTop, cs.getPropertyValue('--pin-band')] })
  say(c, 'pad', J(pad))
}
await done(s); await closeAll()
