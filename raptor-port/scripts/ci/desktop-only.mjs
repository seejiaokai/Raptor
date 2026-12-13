import * as playwright from 'playwright'
import * as test from '@playwright/test'

// D3993. A walk can choose a phone inside a helper regardless of its command line.
// The two imports can share browser types, and a page can arrive by event and by return.
const guarded = new WeakSet()
function once(target, install) {
  if (target && !guarded.has(target)) {
    guarded.add(target)
    install(target)
  }
  return target
}

function refuse(reason) {
  throw new Error('phone walks stay on the PC (D3993): ' + reason)
}
function checkWidth(viewport) {
  if (viewport?.width < 1000) refuse('viewport width ' + viewport.width + ' is under 1000 px')
}
function checkOptions(options) {
  if (options?.isMobile === true) refuse('isMobile: true')
  if (options?.hasTouch === true) refuse('hasTouch: true')
  checkWidth(options?.viewport)
}

function guardPage(page) {
  return once(page, p => {
    const resize = p.setViewportSize
    p.setViewportSize = async size => {
      checkWidth(size)
      return resize.call(p, size)
    }
  })
}
function guardContext(context) {
  return once(context, ctx => {
    // Persistent contexts may open with a tab already present. Popups arrive by event.
    ctx.on?.('page', guardPage)
    ctx.pages?.().forEach(guardPage)
    const open = ctx.newPage
    ctx.newPage = async (...args) => guardPage(await open.apply(ctx, args))
  })
}
function guardBrowser(browser) {
  return once(browser, b => {
    for (const [method, guard] of [['newContext', guardContext], ['newPage', guardPage]]) {
      const open = b[method]
      b[method] = async (...args) => {
        checkOptions(args[0])
        return guard(await open.apply(b, args))
      }
    }
  })
}

export function desktopOnly(pw) {
  once(pw.webkit, engine => {
    for (const method of ['launch', 'launchPersistentContext']) {
      engine[method] = async () => refuse('webkit.' + method)
    }
  })
  for (const type of [pw.chromium, pw.firefox]) {
    once(type, engine => {
      const launch = engine.launch, persistent = engine.launchPersistentContext
      engine.launch = async (...args) => guardBrowser(await launch.apply(engine, args))
      engine.launchPersistentContext = async (dir, options) => {
        checkOptions(options)
        return guardContext(await persistent.call(engine, dir, options))
      }
    })
  }
}

desktopOnly(playwright)
desktopOnly(test)
