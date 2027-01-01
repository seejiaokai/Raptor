/* [TRK-PALETTE-ASK] break tests (bug-check order §8.4) — 26 Sep 26.
   For every place the palette is wired, put ONE old colour back, run the
   palette pin (src/tracker/trk-palette.test.ts) and record which named test
   went red; then restore the file byte for byte. A break that turns nothing
   red means that place has no test, by proof. Run from raptor-port/:
     node scripts/handpass/trk-palette-breaks.mjs */
import { readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { stopIfNotRun } from '../pc-door.mjs'
process.env.PC_BREAK_RUN = '1'   // a slow test file of this list is not sent away while the line is broken (D4851)

const BREAKS = [
  ['tracker.css: the sim token back to the old yellow', 'src/tracker/tracker.css', '--sim:#E5A83B;', '--sim:#ffe000;'],
  ['tracker.css: the page background back to the old one', 'src/tracker/tracker.css', '--bg:#0B0D10;', '--bg:#0f1115;'],
  ['core.js: a CFT/IAT/EPT ball drawn in the old purple', 'src/tracker/app/core.js', "device: '#B24DEA' };", "device: '#b063ff' };"],
  ['core.js: the failure ticks back to the old red', 'src/tracker/app/core.js', "fail: '#F0555F'", "fail: '#ff2b2b'"],
  ['core.js: the Marginal wedge back to the old green', 'src/tracker/app/core.js', "marg: '#57C97A'", "marg: '#27d64a'"],
  ['core.js: the selected-student edge back to the old accent', 'src/tracker/app/core.js', "accent: '#3BC6E8'", "accent: '#36c2ff'"],
  ['tracker.css: a picked find row back to the old dark teal', 'src/tracker/tracker.css', '.findrow.on{background:var(--on)}', '.findrow.on{background:#16384a}'],
  ['tracker.css: the code on a ball printed in muted grey', 'src/tracker/tracker.css', 'fill:var(--bg);pointer-events:none}', 'fill:var(--muted);pointer-events:none}'],
  ['tracker.css: the failure chip rule back to one class', 'src/tracker/tracker.css', '.chip.failchip{border', '.failchip{border'],
  ['Legend.jsx: the Sim swatch hard-coded in the old yellow', 'src/tracker/components/Legend.jsx', "background: 'var(--sim)'", "background: '#ffe000'"],
  ['ShowAllPanel.jsx: a grade badge\'s dark text back to the old ink', 'src/tracker/components/ShowAllPanel.jsx', "'var(--bg)'", "'#10131a'"],
  ['Pop.jsx: the pop-up divider back to the old hairline', 'src/tracker/components/Pop.jsx', "borderTop: '1px dashed var(--line)'", "borderTop: '1px dashed #262c38'"],
  ['tracker.css: the bubble\'s divider named in a Tracker colour it cannot see', 'src/tracker/tracker.css', 'border-top:1px dashed var(--edge,#2A313A)}', 'border-top:1px dashed var(--line,#2A313A)}'],
  ['Modals.jsx: the editor calls a sim "yellow" again', 'src/tracker/components/Modals.jsx', 'Sim (amber)', 'Sim (yellow)'],
  /* after Fable's and Astra's reads: breaks that use ANOTHER CURRENT colour, not a retired one */
  ['Legend.jsx: the Sim swatch painted in the Test token', 'src/tracker/components/Legend.jsx', "background: 'var(--sim)'", "background: 'var(--test)'"],
  ['Pop.jsx: the DPCO dot painted in the Marginal token', 'src/tracker/components/Pop.jsx', "popGrade('dpco')}><span className=\"dot\" style={{ background: 'var(--dpco)' }}", "popGrade('dpco')}><span className=\"dot\" style={{ background: 'var(--marg)' }}"],
  ['tracker.css: the unsaved Save changes washed in an orange Raptor does not use', 'src/tracker/tracker.css', 'background:rgba(229,168,59,.16)', 'background:rgba(255,152,0,.16)'],
  ['tracker.css: the bubble falls back to a colour that is not Raptor\'s', 'src/tracker/tracker.css', 'background:var(--panel,#14181D)', 'background:var(--panel,#101010)'],
  ['tracker.css: tick boxes back to the browser\'s own colour', 'src/tracker/tracker.css', 'input[type=checkbox]{accent-color:var(--accent)}', 'input[type=checkbox]{accent-color:auto}'],
  ['SidePanel.jsx: the lull calendar\'s start day back to the old teal', 'src/tracker/components/SidePanel.jsx', "cols.push('var(--on)')", "cols.push('#16584a')"],
  ['scheduler.css: RAPTOR\'s amber changes and the Tracker is left behind', 'src/ui/scheduler/00-foundation-login.css', '--adv:#E5A83B;', '--adv:#E0A030;'],
]

const rows = []
for (const [what, file, from, to] of BREAKS) {
  const orig = readFileSync(file, 'utf8')
  const n = orig.split(from).length - 1
  if (n < 1) { rows.push({ what, red: null, note: `anchor not found in ${file}` }); continue }
  writeFileSync(file, orig.replace(from, to))
  let r
  try {
    r = spawnSync('npx', ['vitest', 'run', 'src/tracker/trk-palette.test.ts'], { encoding: 'utf8', shell: true })
    const out = (r.stdout || '') + (r.stderr || '')
    const failed = [...new Set([...out.matchAll(/(?:×|✗|FAIL)\s+.*?trk-palette\.test\.ts\s*>\s*(.+?)(?:\s+\d+ms)?$/gm)].map(m => m[1].trim()))]
    rows.push({ what, red: r.status !== 0, failed })
  } finally { writeFileSync(file, orig) }
  stopIfNotRun(r)
  const back = readFileSync(file, 'utf8') === orig
  if (!back) { console.error('RESTORE FAILED: ' + file); process.exit(2) }
  const last = rows[rows.length - 1]
  console.log(`${last.red ? ' RED ' : ' ---- GREEN (no test caught it)'}  ${what}${last.failed && last.failed.length ? '\n        → ' + last.failed.join('\n        → ') : ''}`)
}
writeFileSync('docs/handpass/parts/trk-palette/trk-palette-breaks.json', JSON.stringify(rows, null, 2))
const missed = rows.filter(r => !r.red)
console.log(`\n${rows.length - missed.length} of ${rows.length} breaks turned a named test red`)
process.exit(missed.length ? 1 : 0)
