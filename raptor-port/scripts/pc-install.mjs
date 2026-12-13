// Recognise unbooked installs in the shell guard, even before npm ci.
import { existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

export function npmJob(args, cwd = process.cwd()) {
  let command, prefix, script
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--') break
    if (/^(?:-g|--global(?:=true)?|--location=global)$/.test(a)) return
    if (a === '--prefix' || a === '-C') prefix = args[++i]
    else if (a.startsWith('--prefix=')) prefix = a.slice(9)
    else if (/^(?:--(?:fetch-retries|fetch-retry-factor|fetch-retry-mintimeout|fetch-retry-maxtimeout|fetch-timeout|workspace|registry|cache|userconfig|loglevel|location|omit|include|tag)|-w)$/.test(a)) i++
    else if (!a.startsWith('-')) {
      if (command) script ??= a
      else command = a
    }
  }
  if (/^(?:ci|ic|clean-install|install-clean|isntall-clean)$/.test(command)) command = 'ci'
  else if (/^(?:add|i|in|ins|inst|insta|instal|install|isnt|isnta|isntal|isntall)$/.test(command)) command = 'install'
  else if (/^(?:run|run-script)$/.test(command) && /^(?:build|build:powerapps)$/.test(script)) command = 'build'
  else return
  return { command, prefix: prefix ? resolve(cwd,prefix) : undefined }
}

export function npmInstall(args, cwd) {
  const job = npmJob(args, cwd)
  if (job?.command !== 'build') return job
}

export function targetsPackage(cwd, prefix, port) {
  // --prefix selects the directory itself. Otherwise npm stops at the
  // first package or node_modules on the way up, even for a nested project.
  for (let dir = resolve(prefix || cwd); ; dir = dirname(dir)) {
    if (relative(dir,port) === '') return true
    if (prefix || dirname(dir) === dir || existsSync(join(dir,'package.json')) ||
        existsSync(join(dir,'node_modules'))) return false
  }
}
