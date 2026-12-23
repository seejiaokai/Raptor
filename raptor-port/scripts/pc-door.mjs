// THE PC'S ONE DOOR ([PC-DOOR], his D4430, 23 Dec 26): who may have the whole PC, the line, the record, the words.
// The design: docs/superpowers/plans/2026-12-23-pc-door-plan.md. Node's own modules only: the guard and a fresh
// checkout's install both load this file.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

// ---- reading a command's words (shared with the guard, .claude/hooks/push-guard.mjs) --------------------------------
// options that take a value (so the value is not a test file), for npm, vitest and playwright
export const VALUED = /^(--project|--grep|-g|--grep-invert|--reporter|--workers|-j|--config|-c|--retries|--repeat-each|--shard|--timeout|--output|-t|--testNamePattern|--dir|--root|--environment|--pool|--bail|--maxWorkers|--minWorkers|--exclude|--testTimeout|--outputFile|--max-failures|--prefix|-C|--workspace|-w)$/;
/** Words naming test files: not options, not an option's value, not a number, not a whole folder. */
export function files(w, from) {
  const out = [];
  for (let j = from; j < w.length; j++) {
    const x = w[j];
    if (x === '--') continue;
    if (x.startsWith('-')) { if (VALUED.test(x)) j++; continue; }
    const f = x.replace(/^\.[\\/]/, '');
    if (/^\d+$/.test(f) || /[\\/]$/.test(f) || /^((raptor-port[\\/])?(src|e2e)|\.|)$/.test(f)) continue;
    out.push(x);
  }
  return out;
}

// Ignore quoted examples (including the disposable scripts in the tests).
export const launches = source => /\.launch(?:Server|PersistentContext)?\s*\(/.test(
  String(source).replace(/'(?:\\.|[^'\\\r\n])*'|"(?:\\.|[^"\\\r\n])*"/g,'""'))
// Follow local helpers too (for example itflow/capture -> lib).
export function opensBrowser(file, seen = new Set()) {
  if (seen.has(file)) return false
  seen.add(file)
  let source
  try { source = readFileSync(file, 'utf8') } catch { return false }
  if (launches(source)) return true
  for (const [, name] of source.matchAll(/(?:\bfrom\s*|\b(?:import|require)\s*\(?\s*)['"](\.{1,2}\/[^'"]+\.[cm]?[jt]s)['"]/g))
    if (opensBrowser(resolve(dirname(file),name),seen)) return true
  return false
}
