import { appendFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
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

// A script may catch a refusal and carry on. Keep the reason with the pictures
// and fail the process even if the walk later chooses a successful exit.
let refused = false
process.on('exit', () => {
  if (refused) process.exitCode = 4
})
function recordRefusal(reason) {
  if (!refused) console.error('a phone part was refused on GitHub — walk it on the PC (D3993)')
  refused = true
  const shots = process.env.HP_SHOTS
  if (shots) {
    mkdirSync(shots, { recursive: true })
    appendFileSync(join(shots, 'PHONE-REFUSED.txt'), reason + '\n')
  }
}

// With no emulated viewport the launch window determines the app's CSS width.
function windowCssWidth(args = []) {
  let width, scale = 1
  for (const arg of args) {
    const size = /^--window-size=(\d+),\d+$/.exec(arg)
    const factor = /^--force-device-scale-factor=(.+)$/.exec(arg)
    if (size) width = Number(size[1])
    if (factor && Number(factor[1]) > 0) scale = Number(factor[1])
  }
  return width == null ? undefined : width / scale
}

export function desktopOnly(pw, onRefusal = recordRefusal) {
  function refuse(reason) {
    onRefusal(reason)
    throw new Error('phone walks stay on the PC (D3993): ' + reason)
  }
  function checkWidth(width) {
    if (width <= 820) refuse('viewport width ' + width + ' CSS px')
  }
  function checkOptions(options, windowWidth) {
    if (options?.isMobile === true) refuse('isMobile: true')
    if (options?.hasTouch === true) refuse('hasTouch: true')
    checkWidth(options?.viewport === null ? windowWidth : options?.viewport?.width)
  }

  function guardPage(page) {
    return once(page, p => {
      const resize = p.setViewportSize
      p.setViewportSize = async size => {
        checkWidth(size?.width)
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
  function guardBrowser(browser, windowWidth) {
    return once(browser, b => {
      for (const [method, guard] of [['newContext', guardContext], ['newPage', guardPage]]) {
        const open = b[method]
        b[method] = async (...args) => {
          checkOptions(args[0], windowWidth)
          return guard(await open.apply(b, args))
        }
      }
    })
  }

  once(pw.webkit, engine => {
    for (const method of ['launch', 'launchPersistentContext']) {
      engine[method] = async () => refuse('webkit.' + method)
    }
  })
  for (const type of [pw.chromium, pw.firefox]) {
    once(type, engine => {
      const launch = engine.launch, persistent = engine.launchPersistentContext
      engine.launch = async (...args) => {
        const width = windowCssWidth(args[0]?.args)
        return guardBrowser(await launch.apply(engine, args), width)
      }
      engine.launchPersistentContext = async (dir, options) => {
        checkOptions(options, windowCssWidth(options?.args))
        return guardContext(await persistent.call(engine, dir, options))
      }
    })
  }
}

desktopOnly(playwright)
desktopOnly(test)
