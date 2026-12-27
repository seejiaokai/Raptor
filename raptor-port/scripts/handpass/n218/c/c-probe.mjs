// c-probe v1 - walker C's first look at the present screen: Admin -> Users, the add form, an add, the new man's row.
import { world, signIn, adminCat, openAdd, form, fillPerson, shot, say, sleep, tap, roster, close, closeAll, noteNow, loc } from './c-lib.mjs'
say('c-probe v1')
for (const phone of [false, true]) {
  const w = await world({ phone })
  await signIn(w, 'ad')
  await adminCat(w, 'Users')
  const head = await w.page.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
    const pa = document.querySelector('#page-admin')
    return {
      buttons: [...pa.querySelectorAll('button, input, select')].filter(vis).slice(0, 40).map(b => `${b.tagName}#${b.id}.${b.className}|${(b.textContent || b.placeholder || '').trim().slice(0, 30)}`),
    }
  })
  say('HEAD', head)
  await shot(w, 'probe-users')
  await openAdd(w)
  say('FORM', await form(w))
  const fhtml = await w.page.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button')].map(e => `${e.tagName}#${e.id}|${e.getAttribute('aria-label') || ''}|${(e.textContent || '').trim().slice(0, 30)}`))
  say('FORM CONTROLS', fhtml)
  await shot(w, 'probe-form')
  await fillPerson(w, { cs: 'Probex' + (phone ? 'p' : 'd') })
  await tap(w, '#accAdd', 400)
  say('AFTER ADD note', await noteNow(w), await form(w))
  await shot(w, 'probe-added')
  await sleep(5000)
  const r = await roster(w); say('ROSTER', r.map(x => x.name).join(','))
  const pid = r.find(x => x.name && x.name.startsWith('Probex'))?.pid
  say('new pid', pid)
  if (pid) {
    const txt = await w.page.locator(`[data-person="${pid}"]`).first().innerText()
    say('ROW TEXT', txt.replace(/\s+/g, ' '))
    await tap(w, w.page.locator(`[data-person="${pid}"] .acc-tap`).first(), 700)
    say('ROW OPEN', (await w.page.locator(`[data-person="${pid}"]`).first().innerText()).replace(/\s+/g, ' ').slice(0, 600))
    await shot(w, 'probe-rowopen')
  }
  say('errs', w.errs)
  await close(w)
}
await closeAll()
