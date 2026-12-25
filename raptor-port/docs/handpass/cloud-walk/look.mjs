import { open, done, toGrid, grid, pic, say } from './lib.mjs'
const o = await open({ w: 1536 })
say('date', await o.page.evaluate(() => new Date().toString()))
await toGrid(o, null); say(await grid(o.page)); await pic(o, '00-look-lw-top')
await toGrid(o, 700); say(await grid(o.page)); await pic(o, '00-look-lw-700')
say(await o.page.evaluate(() => ({ h: document.documentElement.scrollHeight, months: [...document.querySelectorAll('[data-testid^="month-"]')].slice(0, 13).map(b => b.dataset.testid + ':' + b.className), tabs: [...document.querySelectorAll('[data-testid^="lw-tab"],[data-testid="oil-tracker"]')].map(b => b.dataset.testid) })))
say('errors', o.errs); await done()
