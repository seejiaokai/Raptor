// c-probe3 v1 - the present screen's controls: Filter, a row's editor, Request access, Waiting, Give access, Undo.
import * as L from './c-lib.mjs'
const { world, signIn, signOut, adminCat, shot, say, sleep, tap, close, closeAll, noteNow } = L
say('c-probe3 v1')
const ctl = (w, scope) => w.page.evaluate(scope => [...document.querySelectorAll(scope + ' button, ' + scope + ' input, ' + scope + ' select, ' + scope + ' a, ' + scope + ' [role=checkbox]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(e => `${e.tagName}#${e.id}.${String(e.className).slice(0, 30)}[${e.getAttribute('data-testid') || e.getAttribute('aria-label') || ''}]|${(e.textContent || e.value || e.placeholder || '').trim().slice(0, 40)}`), scope)
const w = await world({})
/* Request access from the card */
say('CARD', await ctl(w, 'body'))
await shot(w, 'p3-card')
const req = w.page.getByText(/request access/i).first()
if (await req.count()) { await req.click(); await sleep(800); say('REQ FORM', await ctl(w, 'body')); await shot(w, 'p3-req') }
await w.page.goto(L.ORIGIN + '/'); await w.page.waitForSelector('#luser')
await signIn(w, 'ad')
await adminCat(w, 'Users')
await tap(w, '#accFilter', 600)
say('FILTER', await ctl(w, '#page-admin'))
await shot(w, 'p3-filter')
await w.page.keyboard.press('Escape'); await sleep(400)
await tap(w, w.page.locator('[data-person="bane"] .acc-tap').first(), 700)
say('ROW', await ctl(w, '[data-person="bane"]'))
await shot(w, 'p3-row')
await tap(w, '#accEdCancel', 400)
say('UNDO', await ctl(w, '.topbar'))
say('ARCH', await ctl(w, '#accArchived'))
say('WAIT', await w.page.locator('#admWaiting, #admNoWaiting').first().innerText().catch(() => 'none'))
say('errs', w.errs)
await close(w); await closeAll()
