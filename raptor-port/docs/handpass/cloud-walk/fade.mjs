// The return's first frames are dim: is that the page's own fade, with no zoom too, and on main?
import { open, done, toGrid, say, sleep, vis, nav, NEW, OLD } from './lib.mjs'
for (const [name, base] of [['new', NEW], ['main', OLD]]) {
  const o = await open({ base, w: 1440, h: 900 }), { page } = o; await toGrid(o, 700, 'DEC'); await nav(o, 'inputs'); await sleep(2000)
  await page.evaluate(() => { window.__op = []; const t0 = performance.now(); const f = () => { const p = document.querySelector('#page-leavewar'); if (window.CURPAGE === 'leavewar') window.__op.push([Math.round(performance.now() - t0), +(+getComputedStyle(p).opacity).toFixed(2)]); if (performance.now() - t0 < 1200) requestAnimationFrame(f) }; requestAnimationFrame(f) })
  await vis(page, '#topnav [data-page="leavewar"]').click(); await sleep(1400); say(`FADE ${name}, no zoom: [ms, opacity]`, await page.evaluate(() => [...window.__op.slice(0, 8), window.__op.at(-1), document.querySelector('#page-leavewar').getAnimations().length]))
  say('sign-in small line', await page.evaluate(() => 0)); await page.evaluate(() => document.querySelector('#logout').click()).catch(() => {}); await page.waitForSelector('#loginForm'); say(await page.evaluate(() => document.body.innerText.slice(0, 300))); await o.ctx.close()
}
await done()
