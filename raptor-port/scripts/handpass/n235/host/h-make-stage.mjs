// h-make-stage - copies the kits' three world scripts whole into this folder, each pointed at h-lib.mjs (the frozen
// build, served inside the browser) and its pictures into .tmp/n235-host/pics; no press changed.
//   h-world.mjs  <- docs/mock/2026-12-02-msq-s2-u6-questions/u6-world.mjs  (writes world.json)
//   h-stage.mjs  <- docs/mock/2026-12-02-msq-s2-u6-questions/u6-stage.mjs  (writes jump142.json)
//   h-stage2.mjs <- docs/mock/2026-12-03-msq-s2-u6-cards/c-stage2.mjs       (writes cards.json)
// node scripts/handpass/n235/host/h-make-stage.mjs   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
const jobs = [
  ['docs/mock/2026-12-02-msq-s2-u6-questions/u6-world.mjs', 'h-world.mjs', "'./u6-lib.mjs'", null],
  ['docs/mock/2026-12-02-msq-s2-u6-questions/u6-stage.mjs', 'h-stage.mjs', "'./u6-lib.mjs'", '../../../.tmp/u6-draw/stage-'],
  ['docs/mock/2026-12-03-msq-s2-u6-cards/c-stage2.mjs', 'h-stage2.mjs', "'./c-lib.mjs'", '../../../.tmp/u6-cards/stage2-'],
]
for (const [from, to, lib, picPath] of jobs) {
  let s = readFileSync(from, 'utf8')
  if (!s.includes(lib)) throw new Error('no lib import in ' + from)
  s = s.split(lib).join("'./h-lib.mjs'")
  if (picPath) { if (!s.includes(picPath)) throw new Error('no pic path in ' + from); s = s.split(picPath).join(to.replace('.mjs', '') + '-') }
  s = `// ${to} - copied whole 3 Dec 26 (chat 235, U6's FULL check) from ${from}, pointed at h-lib.mjs (the frozen build); no press changed.\n` + s
  writeFileSync('scripts/handpass/n235/host/' + to, s)
  console.log('wrote', to)
}
