// m-world v1 (chat 487) - the steps that make a world for the m486 walk: a new person, a Quals tick. Every one a press in the app.
import { vis, hit, sleep, say, J, go } from './m-lib.mjs'

/* ADMIN -> USERS: a new person (`signin` blank for none), with his post-in date. Returns his id */
export async function addPerson(s, { cs, ini, seat = 'Pilot', iso, signin = '' }) {
  const ids = () => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].map(e => e.dataset.person))
  const before = new Set(await ids())
  /* the form stays open after one is added, ready for the next */
  if (!(await vis(s, '#accAddCs').count())) await hit(s, '#accAddOpen', 500)
  await s.page.fill('#accAddCs', cs); await s.page.fill('#accAddIni', ini); await s.page.selectOption('#accAddSeat', { label: seat }); await sleep(150)
  if (await vis(s, '#accAddCat').count()) await s.page.selectOption('#accAddCat', { index: 1 })
  if (signin) await s.page.fill('#accAddName', signin)
  if (iso) { await hit(s, '#accAddPostIn', 500); await hit(s, `[data-testid="dcal-day-${iso}"]`, 400) }
  await hit(s, '#accAdd', 700)
  const id = (await ids()).find(x => !before.has(x)) || null
  say('  added', cs, iso || '', 'id', id)
  return id
}

/* QUALS: one tick of one person set on (the page's Edit button pressed on and off) */
export async function tickOn(s, cs, col) {
  await go(s, 'quals'); await sleep(700)
  const at = () => s.page.evaluate(([cs, col]) => {
    const tr = [...document.querySelectorAll('#qtbl tbody tr')].find(t => (t.querySelector('td')?.textContent || '').trim().startsWith(cs))
    const td = tr?.querySelector(`td[data-q$="|${col}"]`)
    return td ? { q: td.dataset.q, on: td.classList.contains('apt-on') } : null
  }, [cs, col])
  let c = await at(); if (!c) { say('  tickOn: no cell', cs, col); return null }
  if (!c.on) {
    const ed = await vis(s, '#qEdit').count(); if (ed) await hit(s, '#qEdit', 400)
    await hit(s, `#qtbl td[data-q="${c.q}"]`, 500); if (ed) await hit(s, vis(s, 'button').filter({ hasText: /^Done$/ }).first(), 500); c = await at()   // read after Done: while editing, the names stand in boxes
  }
  say('  tick', cs, col, J(c)); return c
}
