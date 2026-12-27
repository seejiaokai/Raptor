// sc-probe v1 (chat A278's helper, 5 Dec 26) - the host's own short run of the routes the D3315 walk starts from
// (walk-scripts.md §1, §2): each route driven once and read, so the walk's controls come from a passing run, never
// from the source. Run on any frozen build; on the build BEFORE D3315 its carried ticks are the calibration's
// "known changed" side. Writes no verdicts - only what each route showed.
// SC_ORIGIN=… SC_DIST=… node scripts/handpass/n278/sc-probe.mjs [ONLY=…]   (from raptor-port/)
import { mk, done, closeAll, signIn, users, adminCat, pick, hit, vis, sleep, say, J, state, stStr, tick, find, blur, bellTap, bellLines, rowTap, openRow, lineBtn, filterOpen, panelOpen, badge, curPage, go, want, W, shot, noteNow, waitNote, recStart, recStop, map, compact, offered } from './sc-lib.mjs'
say('sc-probe v1')
const narrow = async s => { await tick(s, 'seat:WSOs'); await find(s, 'r'); await blur(s); await sleep(300); return state(s) }

for (const phone of [false, true]) {
  const D = phone ? 'P' : 'D'
  if (want(D + '1')) {
    const s = await mk({ phone, state: W('lines') })
    try {
      await signIn(s, 'saber'); await users(s)
      say(D + '1 142 narrowed:', stStr(await narrow(s)))
      await recStart(s)
      await pick(s, 149, { name: D + '1-pick' })
      const log = await recStop(s)
      say(D + '1 after pick:', stStr(await state(s)), 'frames', log.length, J(log.slice(0, 6)))
      say(D + '1 offered:', J(await offered(s)))
    } finally { await done(s) }
  }
  if (want(D + '2')) {
    const s = await mk({ phone, state: W('lines') })
    try {
      await signIn(s, 'hunter'); await users(s)
      say(D + '2 Hunter 142 narrowed:', stStr(await narrow(s)))
      const t = await bellTap(s, /Raven/)
      say(D + '2 bell tapped:', t, '->', stStr(await state(s)))
    } finally { await done(s) }
  }
  if (want(D + '3')) {
    const s = await mk({ phone, state: W('lines') })
    try {
      await signIn(s, 'saber'); await users(s)
      await pick(s, 149); await users(s)
      await find(s, 'Hunt'); await blur(s)
      say(D + '3 149 searched Hunt:', stStr(await state(s)))
      const pid = await rowTap(s, 'Hunter', 'p')
      say(D + '3 row', pid, J(await openRow(s)))
      if (await vis(s, '#accEdEditOn').count()) { await hit(s, '#accEdEditOn', 1500); say(D + '3 after Edit on:', stStr(await state(s))) } else say(D + '3 no Edit on')
    } finally { await done(s) }
  }
  if (want(D + '4')) {
    const s = await mk({ phone, state: W('lines') })
    try {
      await signIn(s, 'saber'); await users(s)
      await narrow(s)
      const pid = await rowTap(s, 'Raven', 'f').catch(() => null)
      /* a 142 WSO's row found by "r": open it, change the role box if offered, then pick */
      const r = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 1).map(e => (e.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim()))
      say(D + '4 rows found:', J(r.slice(0, 8)))
      const cs = r.find(x => x && x !== 'Saber')
      await rowTap(s, cs, 'p')
      const o = await openRow(s); say(D + '4 open row', J(o))
      const onOff = vis(s, '#accEdOnOff')
      if (await onOff.count()) { await hit(s, onOff.first(), 300); say(D + '4 toggled on/off; unsaved', J((await openRow(s))?.unsaved)) }
      await pick(s, 149)
      say(D + '4 after pick with a changed row:', stStr(await state(s)), 'note', await noteNow(s))
    } finally { await done(s) }
  }
  if (want(D + '5')) {
    const s = await mk({ phone, state: W('lines') })
    try {
      await signIn(s, 'saber'); await users(s)
      await pick(s, 149); await users(s); await narrow(s)
      say(D + '5 149 narrowed:', stStr(await state(s)), 'badge', await badge(s))
      if (phone) { say(D + '5 phone: member switch in the drawer?', await s.page.evaluate(() => [...document.querySelectorAll('#drawerNav button, #drawerNav a')].map(b => (b.id || '') + ':' + b.textContent.trim()).slice(0, 30))) }
      else {
        await hit(s, '#roleBadge', 1200); say(D + '5 member view:', await curPage(s), await badge(s), 'bar', J(await state(s).then(x => x.bar)))
        await hit(s, '#roleBadge', 1200); say(D + '5 back:', await curPage(s), await badge(s))
        if (await curPage(s) !== 'admin') await users(s)
        say(D + '5 Users after:', stStr(await state(s)))
      }
    } finally { await done(s) }
  }
  if (want(D + '6')) {
    const s = await mk({ phone, state: W('lines') })
    try {
      await signIn(s, 'saber'); await users(s)
      await narrow(s); await filterOpen(s)
      say(D + '6 panel open:', await panelOpen(s))
      await pick(s, 149)
      say(D + '6 after pick:', stStr(await state(s)))
      await shot(s, D + '6-after')
    } finally { await done(s) }
  }
  if (want(D + '7')) {
    const s = await mk({ phone, state: W('lines') })
    try {
      await signIn(s, 'saber'); await users(s); await narrow(s)
      await adminCat(s, 'Squadrons')
      await pick(s, 149)
      await users(s)
      say(D + '7 pick under Squadrons, back to Users:', stStr(await state(s)))
      say(D + '7 Saber bell', J(await bellLines(s)))
    } finally { await done(s) }
  }
}
await closeAll()
