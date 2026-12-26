// w3-h v1: helpers of group w3 (chat 457) on top of w3-lib
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { vis, sleep, say, J, shot, hit, go, pick, signIn, signOut, noteNow, waitNote, users, curPage, TMP } from './w3-lib.mjs'
export * from './w3-lib.mjs'
export const STATE = TMP + '/w3-state.json'
export async function save(s) { writeFileSync(STATE, JSON.stringify(await s.ctx.storageState())); say('  world saved') }
export const load = () => JSON.parse(readFileSync(STATE, 'utf8'))
/* the war of a squadron: Saber picks it, opens Leave War */
export async function lw(s, sq) { if (sq) await pick(s, sq); await go(s, 'leavewar'); await sleep(1200) }
export async function openPost(s, pid, iso, kind = 'bid-postout') {
  const c = s.page.locator(`[data-testid="cell-${pid}-${iso}"]`)
  await c.scrollIntoViewIfNeeded(); await c.click(); await sleep(800)
  if (await s.page.locator('[data-testid="postout-sheet"]:visible').count()) return 'existing'
  await hit(s, '[data-testid="bid-more"]', 600)
  await hit(s, `[data-testid="${kind}"]`, 800)
}
export async function setDate(s, iso) {
  await hit(s, '[data-testid="po-date"], [data-testid="pi-date"]', 600)
  await hit(s, `[data-testid="dcal-day-${iso}"]`, 700)
}
export const sheetText = s => s.page.evaluate(() => {
  const t = document.querySelector('[data-testid="po-title"]')
  const root = t ? t.closest('[role=dialog], .bid-sheet, [class*=sheet], [class*=win], div') : null
  const ids = [...document.querySelectorAll('[data-testid]')].filter(b => b.getBoundingClientRect().width > 1 && /^(po-|postout|postin|pi-|bid-undo|undo)/.test(b.dataset.testid)).map(b => b.dataset.testid + '|' + b.textContent.trim().slice(0, 120))
  return ids
})
export async function closeSheet(s) { for (const sel of ['[data-testid="bid-cancel"]', '[data-testid="po-close"]']) { if (await vis(s, sel).count()) { await hit(s, sel, 500); return } } await s.page.keyboard.press('Escape'); await sleep(400) }
export const rowsText = (s, sel) => s.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)), sel)
export const bell = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 220)))
