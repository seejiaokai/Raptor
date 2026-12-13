// Recognise unbooked installs in the shell guard, even before npm ci.
import { existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

// The guard and the npm preload must skip the same option values, both
// before the command and between "run" and its script name.
export function npmCommand(args) {
  let command, prefix, script, at, global = false
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--') break
    if (/^(?:-g|--global(?:=true)?|--location=global)$/.test(a)) global = true
    if (a === '--prefix' || a === '-C') prefix = args[++i]
    else if (a.startsWith('--prefix=')) prefix = a.slice(9)
    else if (/^(?:--(?:maxsockets|fetch-retries|fetch-retry-factor|fetch-retry-mintimeout|fetch-retry-maxtimeout|fetch-timeout|workspace|registry|cache|userconfig|loglevel|location|omit|include|tag)|-w)$/.test(a)) i++
    else if (!a.startsWith('-')) {
      if (!command) { command = a; at = i }
      else if (!script && (command === 'run' || command === 'run-script')) { script = a; at = i }
    }
  }
  if (/^(?:ci|ic|clean-install|install-clean|isntall-clean)$/.test(command)) command = 'ci'
  else if (/^(?:add|i|in|ins|inst|insta|instal|install|isnt|isnta|isntal|isntall)$/.test(command)) command = 'install'
  return { command, script, at, prefix, global }
}

export function npmJob(args, cwd = process.cwd()) {
  let { command, script, prefix, global } = npmCommand(args)
  if (global) return
  if (script === 'build' || script === 'build:powerapps') command = 'build'
  else if (command !== 'ci' && command !== 'install') return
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
