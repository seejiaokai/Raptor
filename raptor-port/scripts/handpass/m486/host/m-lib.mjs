// m-lib v1 (chat 487, 20 Dec 26) - the walk of the four multi-squadron faults, the crew lists and the sign-off boxes
// (docs/handpass/2026-12-20-msq-faults-486.md; the steps: docs/superpowers/briefs/2026-12-20-msq-faults-486-scenarios-combined.md).
// The driver is l441/host/host-lib.mjs, unchanged: its settings (SC_ORIGIN, SC_DIST, SC_OUT, SC_RUN, ONLY, SC_KEEP) are this
// walk's too. Here: the crew lists, the sign-off boxes, the postings and the OIL list, each READ as drawn.
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { vis, hit, sleep, say, J, go, pick, mk } from '../../l441/host/host-lib.mjs'
export * from '../../l441/host/host-lib.mjs'

/* Wednesday 15 Jul 2026, 09:00 in Singapore, left running */
export const WED = Date.parse('2026-07-15T09:00:00+08:00')
export const DI = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 }
export const ISO = { mon: '2026-07-13', tue: '2026-07-14', wed: '2026-07-15', thu: '2026-07-16', fri: '2026-07-17', sat: '2026-07-18', sun: '2026-07-19' }
/* each walker's worlds in its own folder on D, never the project's */
const WORLDS = process.env.M_WORLDS || 'D:/raptor-work/487/worlds'
mkdirSync(WORLDS, { recursive: true })
export const saveWorld = async (s, n) => { writeFileSync(`${WORLDS}/${n}.json`, J(await s.ctx.storageState())); say('  world saved', n) }
export const world = n => JSON.parse(readFileSync(`${WORLDS}/${n}.json`, 'utf8'))
export const open = (o = {}) => mk({ clock: WED, ...o })

const drawn = `const drawn = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' }; const t = e => (e?.textContent || '').replace(/\\s+/g, ' ').trim()`
const read = (s, body, arg) => s.page.evaluate(new Function('arg', `${drawn}; ${body}`), arg)

/* THE CREW LIST AS DRAWN, on the page (eRoster) or the Board (sbRoster): its day, each section's heading and the names in it */
export const crew = (s, where = 'page') => read(s, `
  const root = [...document.querySelectorAll(arg)].find(drawn); if (!root) return null
  const names = el => [...el.querySelectorAll('.rpuck[data-person]')].filter(drawn).map(e => e.dataset.person)
  return { head: t(root.querySelector('.er-h')).slice(0, 80),
    sections: [...root.querySelectorAll('.rcol, .rall')].filter(drawn).map(e => ({ head: t(e.querySelector('.rh, .rh2')), names: names(e) })), all: names(root) }`,
where === 'board' ? '#sbRoster' : '#eRoster')
/* steps the list's own arrows until its day is the one wanted; says so when it cannot */
export async function crewDay(s, dow, where = 'page') {
  const root = where === 'board' ? '#sbRoster' : '#eRoster'
  const now = () => read(s, `const r = [...document.querySelectorAll(arg)].find(drawn); const m = r && t(r.querySelector('.er-h')).match(/\\b(MON|TUE|WED|THU|FRI|SAT|SUN)/i); return m ? m[1].toLowerCase() : null`, root)
  for (let i = 0; i < 8; i++) {
    const d = await now(); if (d === dow) return true
    if (d == null) { say('  crewDay: no day read in', root); return false }
    await hit(s, `${root} [data-crewstep="${DI[dow] > DI[d] ? 1 : -1}"]`, 350)
  }
  say('  crewDay: never reached', dow); return false
}
/* "AVAILABLE CREW" of a day: every heading, and the people drawn */
export const avail = (s, di) => read(s, `
  const h = [...document.querySelectorAll('[data-avtog="' + arg + '"]')].find(drawn); if (!h) return null
  const p = h.closest('.availpuck'); return { head: t(h), groups: [...p.querySelectorAll('.ap-grp')].map(t), names: [...p.querySelectorAll('[data-person]')].filter(drawn).map(e => e.dataset.person) }`, di)

/* A SIGN-OFF BOX: the names it offers, the one standing in it */
export const signSel = (role, di, where = 'page') => `${where === 'board' ? '#schedBoard' : '#eWeek'} select[data-sign="${role}"][data-signday="${di}"]`
export const ROLES = ['cur', 'sked', 'plan', 'appr']
export const box = (s, role, di, where) => read(s, `
  const all = [...document.querySelectorAll(arg)], x = all.find(e => e.closest('label') && drawn(e.closest('label'))) || all[0]; if (!x) return null
  return { offered: [...x.options].map(t).filter(Boolean), value: t(x.options[x.selectedIndex]), shown: t(x.closest('label')?.querySelector('.v')) }`, signSel(role, di, where))
export const boxes = async (s, di, where) => { const o = {}; for (const r of ROLES) o[r] = (await box(s, r, di, where))?.offered ?? null; return o }
export async function sign(s, role, di, label, where) {
  await s.page.locator(signSel(role, di, where)).first().selectOption({ label }); await sleep(900)
  return box(s, role, di, where)
}

/* THE LEAVE WAR: a person's day pressed, his posting sheet opened, its date set (chat 457's w3-h steps) */
export async function war(s, sq) { if (sq) await pick(s, sq); await go(s, 'leavewar'); await sleep(1100) }
export const cell = (pid, iso) => `[data-testid="cell-${pid}-${iso}"]`
export async function postSheet(s, pid, iso, kind = 'bid-postout') {
  const c = s.page.locator(cell(pid, iso)); await c.scrollIntoViewIfNeeded(); await hit(s, c, 800)
  if (await vis(s, '[data-testid="postout-sheet"]').count()) return 'standing'
  await hit(s, '[data-testid="bid-more"]', 600); await hit(s, `[data-testid="${kind}"]`, 800); return 'new'
}
/* every control drawn on the sheet or window in front, by its test id and words: read before pressing one for the first time */
export const controls = (s, re = '.') => read(s, `
  return [...document.querySelectorAll('[data-testid]')].filter(drawn).filter(b => new RegExp(arg).test(b.dataset.testid)).map(b => b.dataset.testid + '|' + t(b).slice(0, 110))`, re)

/* THE ONE OIL LIST AS DRAWN: its title, count, foot, the name held, its rows' words */
export const LIST = '[data-testid="win-oilday"]'
export const oil = s => read(s, `
  const w = [...document.querySelectorAll(arg)].find(drawn); if (!w) return null
  const q = id => t(w.querySelector('[data-testid="' + id + '"]'))
  return { title: t(w.querySelector('.win-ttl')), count: q('odl-count'), foot: q('odl-left'), held: q('odl-held'),
    ids: [...w.querySelectorAll('[data-testid]')].filter(drawn).map(e => e.dataset.testid + '|' + t(e).slice(0, 90)) }`, LIST)
/* THE BELL: lit or not, as both bars draw it */
export const bellNow = s => read(s, `return [...document.querySelectorAll('#notifyBell, #sbBell')].filter(drawn).map(b => ({ id: b.id, cls: b.className, label: b.getAttribute('aria-label') || b.title || '' }))`)
