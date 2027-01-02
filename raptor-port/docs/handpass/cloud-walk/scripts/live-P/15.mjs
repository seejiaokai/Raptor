import { see, words, on, tap, write } from '../plain.mjs?3'
/* the grid slid sideways, as a finger slides it (WebKit here has no finger drag), then a day's place read off the heads */
const slide = async (k, by) => { k.out('slid', await k.p.evaluate(by => { const t = [...document.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 400 && /auto|scroll/.test(getComputedStyle(e).overflowX)).pop(); t.scrollLeft += by; return [t.className, t.scrollLeft] }, by)); await k.wait(500) }
export default async k => {
  await on(k, '✕', null); await slide(k, 290); await k.pic('slid')
  await on(k, 'SV', 'tap-sv'); await on(k, 'Edit', null); await k.raw(154, 627); await k.wait(300); await write(k, 'Nothing'); await on(k, 'Move…', 'sv-card'); k.out(await k.card()); await on(k, 'Discard and move', 'sv-discard-and-move')
}
