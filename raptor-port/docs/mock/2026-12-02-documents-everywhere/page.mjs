// 2 Dec 26, chat 234 — builds the one look page for his D3048 (the one Document button): each place, today beside the new
// design, phone and desktop, from img/ (today, draw-docs.mjs) and img-one/ (the design, draw-one.mjs). Writes page/index.html
// and copies the pictures flat into page/ (t- today, n- new), ready to publish as an Artifact with its files.
// Run from this folder: node page.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(HERE, 'page')
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true })
const files = []
const pic = (dir, pre, name) => {
  const src = path.join(HERE, dir, name)
  if (!fs.existsSync(src)) return null
  const dst = pre + name
  if (!files.includes(dst)) { fs.copyFileSync(src, path.join(OUT, dst)); files.push(dst) }
  return dst
}

/* the places — each a key of the pictures (without the -phone/-desktop end), what happens there, and what changes */
const PLACES = [
  { id: 'p1', title: 'Inputs page — an input’s own window', key: '01-inputs-window', when: 'A scheduler (Saber) opens Cutter’s leave on the Inputs page to check it or add his approval letter. Happens every time a leave is filed with its paper.', change: 'The Document section above Remarks goes. One button sits at the end of the Remarks row: “1 file” or “3 files”. A tap opens the viewer.' },
  { id: 'p2', title: 'Inputs page — a medical entry’s window', key: '04b-medical-window', when: 'Saber opens Dash’s ATT C to add the clinic’s certificate. A few times a week.', change: 'The same: the Document section goes, the button joins the Remarks row.' },
  { id: 'p3', title: 'Leave War — a day already held by leave filed on the Inputs page', key: '05a-war-inputs-leave', when: 'Saber taps Cutter’s day on the Leave War grid, where Cutter already has leave filed on the Inputs page. Happens whenever the grid is worked.', change: 'The held line’s file names become one view-only button, “3 files”, that opens the viewer. The window’s own Document button (for a new request) is already the one button today.' },
  { id: 'p4', title: 'Leave War — an approved leave, the scheduler’s window', key: '05c-war-approved-admin', when: 'Saber opens Cutter’s approved leave on the grid to change it or check its paper.', change: 'The file names and “Add” on their own line go. The one button sits beside Remarks, on the same line as “till 23 Dec”.' },
  { id: 'p5', title: 'Leave War — a member’s own approved leave', key: '05d-war-approved-member-own', when: 'Ranger, a member, taps his own approved leave on his phone to add his leave-app approval. The most common use of all.', change: 'The same one button beside Remarks; the window loses its second line.' },
  { id: 'p6', title: 'Leave War — a member’s own pending request', key: '05e-war-pending-member-own', when: 'Ranger taps a request he placed that is still waiting for approval.', change: 'The same one button beside Remarks.' },
  { id: 'p7', title: 'Leave War — a member looks at another man’s leave', key: '05f-war-other-mans-leave-member', when: 'Ranger taps Cutter’s leave on the grid. He may look, not change.', change: 'The file names become one view-only button. The viewer it opens has no Add file or Remove file for him.' },
  { id: 'p8', title: 'Leave War — the day’s list, a pending request', key: '06a-war-daylist-bid', when: 'Saber opens a day holding an OIL award and Cutter’s pending request, to approve it.', change: 'The same one button beside Remarks.' },
  { id: 'p9', title: 'Leave War — the day’s list, leave filed on the Inputs page', key: '06b-war-daylist-input', when: 'The same day list, where the leave came from the Inputs page and can only be read here.', change: 'The file names become one view-only button.' },
]
const VIEWERS = [
  { key: '09-viewer-three', cap: 'Opened from the Inputs page’s list, three files' },
  { key: '09-viewer-three-page2', cap: 'The same, after the › arrow: file 2 of 3' },
  { key: '09-viewer-long', cap: 'One file: no arrows' },
  { key: '09-viewer-from-approvals-three', cap: 'Opened from Approvals (a request, so no “Edit input”)' },
  { key: '09-viewer-from-medical-three', cap: 'Opened from a Medical card' },
]
const SAME = [
  { key: '02-inputs-list-three', cap: 'Inputs page, the list: the paperclip' },
  { key: '03-inputs-calendar-day-three', cap: 'Inputs page, a calendar day’s card: the paperclip' },
  { key: '07-war-approvals-three', cap: 'Leave War, Approvals: the paperclip with its count' },
  { key: '08-war-person-window-admin-whole', cap: 'Leave War, a person’s window: a paperclip on each leave' },
  { key: '04-medical-card-three-plain', cap: 'Medical page, a card: its own drawing and count (kept, D966)' },
]

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const fig = (src, cap, cls = '') => src ? `<figure class="${cls}"><button class="zoom" type="button" aria-label="Zoom in: ${esc(cap)}"><img src="${src}" alt="${esc(cap)}" loading="lazy"></button><figcaption>${esc(cap)}</figcaption></figure>` : `<figure class="${cls} missing"><figcaption>${esc(cap)} — no picture</figcaption></figure>`
const pair = (key, dev, n) => `<div class="pair">
  ${fig(pic('img', 't-', `${key}-${n}-${dev}.png`), `Today — ${n === 'three' ? 'three files' : 'one file, long name'}`, 'today')}
  ${fig(pic('img-one', 'n-', `${key}-${n}-${dev}.png`), `New — ${n === 'three' ? '“3 files”' : '“1 file”'}`, 'new')}
</div>`

let body = ''
for (const P of PLACES) {
  body += `<section class="place" id="${P.id}">
  <h3>${esc(P.title)}</h3>
  <p class="when"><b>When:</b> ${esc(P.when)}</p>
  <p class="change"><b>What changes:</b> ${esc(P.change)}</p>
  <div class="dev"><h4>iPhone</h4>${pair(P.key, 'phone', 'three')}${pair(P.key, 'phone', 'long')}</div>
  <div class="dev"><h4>Desktop</h4>${pair(P.key, 'desktop', 'three')}${pair(P.key, 'desktop', 'long')}</div>
</section>`
}
let viewer = ''
for (const dev of ['phone', 'desktop']) {
  viewer += `<div class="dev"><h4>${dev === 'phone' ? 'iPhone' : 'Desktop'}</h4>`
  for (const V of VIEWERS) viewer += `<div class="pair">${fig(pic('img', 't-', `${V.key}-${dev}.png`), 'Today — ' + V.cap, 'today')}${fig(pic('img-one', 'n-', `${V.key}-${dev}.png`), 'New — ' + V.cap, 'new')}</div>`
  viewer += `</div>`
}
let same = '<div class="grid">'
for (const S of SAME) same += fig(pic('img', 't-', `${S.key}-phone.png`), S.cap + ' (iPhone)') + fig(pic('img', 't-', `${S.key}-desktop.png`), S.cap + ' (desktop)')
same += '</div>'

const tpl = fs.readFileSync(path.join(HERE, 'page-template.html'), 'utf8')
fs.writeFileSync(path.join(OUT, 'index.html'), tpl.replace('<!--PLACES-->', body).replace('<!--VIEWER-->', viewer).replace('<!--SAME-->', same))
fs.writeFileSync(path.join(OUT, 'files.json'), JSON.stringify(files))
console.log('page written,', files.length, 'pictures')
