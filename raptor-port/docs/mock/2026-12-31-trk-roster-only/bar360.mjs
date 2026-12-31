// How wide the closed crew box may be before the Tracker's bar takes a third row, in Chrome (chat 713, 31 Dec 26). Run as draw.mjs.
import { world, go, sleep, finishWalk } from './lib.mjs'
const s = await world('d'), { page } = s
for (const W of [360, 375, 390, 402]) {
  await page.setViewportSize({ width: W, height: 800 }); if (W === 360) { await go(s, 'tracker'); await sleep(1500) }
  await sleep(200)
  console.log(W, JSON.stringify(await page.evaluate(() => {
    const e = document.querySelector('#activeSel'), h = () => Math.round(document.querySelector('#page-tracker header').getBoundingClientRect().height), own = e.getBoundingClientRect().width, was = h(); let most = 0
    for (let w = 50; w <= 180; w++) { e.style.cssText = `width:${w}px!important;max-width:none!important`; if (h() <= 70) most = w }
    e.style.cssText = ''; const c = document.createElement('canvas').getContext('2d'); c.font = '12px ' + getComputedStyle(document.querySelector('.controls label')).fontFamily
    return { own, was, most, words: ['RECON · arch', 'TALISMAN · arch', 'FOURTEENLETTER · arch'].map(x => Math.round(c.measureText(x).width)) }
  })))
}
await s.browser.close(); await finishWalk(0)
