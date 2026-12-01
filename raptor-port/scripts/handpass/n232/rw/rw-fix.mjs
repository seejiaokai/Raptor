// rw-fix - one-off: points the copied walk scripts at the re-walk's port, bundle and folders (chat 232 U5 re-walk).
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const H = dirname(fileURLToPath(import.meta.url))
const ed = (f, pairs) => { let s = readFileSync(resolve(H, f), 'utf8'); for (const [a, b] of pairs) { if (!s.includes(a)) console.log('MISSING in', f, ':', a); s = s.split(a).join(b) } writeFileSync(resolve(H, f), s); console.log('ok', f) }
ed('e-lib.mjs', [
  ["'http://localhost:4783'", "'http://localhost:4785'"],
  ["export const BUNDLE = 'index-B7GzD9Y1.js'", "export const BUNDLE = 'index-BgsJKOC5.js'"],
  ["process.env.E_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-02-msq-s2-u5/e')", "process.env.E_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-02-msq-s2-u5/rw/d')"],
  ["resolve(ROOT, '.tmp/n232-e')", "resolve(ROOT, '.tmp/n232-rw/d')"],
  ["'e-lib v1 (2 Dec 26, walker E of U5, bundle index-B7GzD9Y1.js at :4783, copied from chat 230 u5-lib)'", "'rw e-lib (2 Dec 26, U5 RE-WALK desktop, bundle index-BgsJKOC5.js at :4785, copied from walker E e-lib)'"],
])
ed('q-lib.mjs', [
  ["'http://localhost:4784'", "'http://localhost:4785'"],
  ["export const BUNDLE = 'index-B7GzD9Y1.js'", "export const BUNDLE = 'index-BgsJKOC5.js'"],
  ["process.env.Q_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-02-msq-s2-u5/q')", "process.env.Q_OUT || resolve(ROOT, 'docs/img/handpass/2026-12-02-msq-s2-u5/rw/p')"],
  ["resolve(ROOT, '.tmp/n232-q')", "resolve(ROOT, '.tmp/n232-rw/p')"],
  ["'q-lib v1 (2 Dec 26, U5 walk Q, bundle index-B7GzD9Y1.js at :4784)'", "'rw q-lib (2 Dec 26, U5 RE-WALK phone, bundle index-BgsJKOC5.js at :4785, copied from walker Q q-lib)'"],
])
for (const f of ['e-day.mjs', 'e-u39.mjs']) ed(f, [["const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/e/'", "const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/rw/d/'"]])
ed('e-day.mjs', [["'.tmp/n232-e/u30-pre.json'", "'.tmp/n232-rw/d/u30-pre.json'"]])
