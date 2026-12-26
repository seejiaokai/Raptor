// The Signed line's drawing ([MSQ-S3-BELL] BL3; card T on his questions page; his D2731 Q7; the plan's §19.8 and the
// step-0 read's F9) — for his look, nothing built. On the frozen build, in a throwaway browser: Saber (142's master
// admin) signs PLANNED BY on 149's Monday 13 Jul beside Kestrel (149's admin), and the day is published. The picture
// "today" is the real app as it stands; the picture "drawn" is the same screen with the one change written into the
// page: the name read "Saber · 142" — plain letters, the app's own dot, as the box he signed in (D2655 D12, D2646).
// Desktop 1536x864 drawn at 2x; phone 402x874 (WebKit, an iPhone's engine) at 3x. Pictures to --out; the cut and
// marked ones are made by cut.mjs beside this.
//   cd raptor-port && node scripts/handpass/s3-signed/draw.mjs --dist D:/wt/a282-dist-7897f97c8 --out <folder>
import * as L from '../a282/a282-lib.mjs'
const { say, J } = L
L.lot('draw', 's3-signed draw v1')

const shots = {}
async function world(s, tag) {
  await L.gotoApp(s)
  await L.signIn(s, 'ad')
  await L.pick(s, '149')
  await L.go(s, 'editsched')
  await L.sleep(800)
  for (const [k, who] of [['cur', 'Kestrel'], ['sked', 'Kestrel'], ['plan', 'Saber'], ['appr', 'Kestrel']]) {
    const ok = await L.selectIn(s, `select[data-sign="${k}"][data-signday="0"]`, { label: who })
    await L.sleep(500)
    if (await L.shown(s, '#oilList, .oil-list')) say('  an OIL list opened at', k)
    say('  signed', k, who, ok)
  }
  /* the boxes signed, before publishing: today, then as approved in round 6 (D2655 D12) */
  await s.page.evaluate(() => { const b = [...document.querySelectorAll('label.sgn')].find(e => e.getBoundingClientRect().width > 1); if (b) b.scrollIntoView({ block: 'center' }) })
  await L.sleep(300)
  const bt = await L.shot(s, tag + '-boxes-today'); await drawIt(s); await L.sleep(200)
  const bd = await L.shot(s, tag + '-boxes-drawn'); const bb = await boxes(s)
  shots[tag + '-boxes'] = { today: bt, drawn: bd, bd: bb }
  /* the drawing taken off again before publishing: the box's own words come back with a fresh choice of the same name */
  await L.selectIn(s, 'select[data-sign="plan"][data-signday="0"]', { label: 'Saber' }); await L.sleep(400)
  const pub = await L.press(s, '.dbeak[data-beak="0"]', null, 1200)
  say('  publish pressed', pub)
  /* a confirm, if one asks */
  for (const sel of ['[data-testid="confirm-yes"]', '.cfm-yes']) {
    if (await L.shown(s, sel)) { await L.press(s, sel, null, 1200); say('  confirmed by', sel); break }
  }
  const line = await s.page.evaluate(() => [...document.querySelectorAll('.signedln')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  say('  signed lines', J(line))
  return line.length > 0
}
/* the one change, written into the page for the drawing: Saber's name in the Signed line reads "Saber · 142" */
const drawIt = s => s.page.evaluate(() => {
  let n = 0
  for (const el of document.querySelectorAll('.signedln .sl-n')) {
    const t = [...el.childNodes].find(c => c.nodeType === 3 && c.textContent.trim() === 'Saber')
    if (t) { t.textContent = 'Saber · 142'; el.setAttribute('data-drawn', '1'); n++ }
  }
  /* the box he signed in, as approved in round 6 (D2655 D12): its shown name reads the same */
  for (const v of document.querySelectorAll('label.sgn .v')) if (v.textContent.trim() === 'Saber') { v.textContent = 'Saber · 142'; v.closest('label').setAttribute('data-drawn', '1') }
  return n
})
const boxes = s => s.page.evaluate(() => {
  const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) } }
  const ln = [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)
  const nm = ln && [...ln.querySelectorAll('.sl-n')].find(e => /Saber/.test(e.textContent))
  const box = [...document.querySelectorAll('label.sgn')].find(e => e.getBoundingClientRect().width > 1 && /Saber/.test(e.textContent))
  const head = ln && (ln.closest('.day') || ln.parentElement)
  return { line: ln ? r(ln) : null, name: nm ? r(nm) : null, box: box ? r(box) : null, day: head ? r(head) : null, dpr: devicePixelRatio, vw: innerWidth }
})

for (const [tag, size] of [['d', { ...L.DESK, scale: 2 }], ['p', L.PHONE]]) {
  const p = await L.profile({ size })
  const s = await L.win(p)
  const ok = await world(s, tag)
  L.check(`${tag}: 149's Monday published with a Signed line`, ok, {})
  for (const pg of ['editsched', 'viewsched']) {
    await L.go(s, pg); await L.sleep(900)
    await s.page.evaluate(() => { const l = [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1); if (l) l.scrollIntoView({ block: 'center' }) })
    await L.sleep(400)
    const today = await L.shot(s, `${tag}-${pg}-today`)
    const bt = await boxes(s)
    const n = await drawIt(s)
    await L.sleep(200)
    const drawn = await L.shot(s, `${tag}-${pg}-drawn`)
    const bd = await boxes(s)
    shots[`${tag}-${pg}`] = { today, drawn, bt, bd, changed: n }
    say(' ', tag, pg, J(shots[`${tag}-${pg}`]))
    /* the hardest case for the slim line: three of the boxes that offer another squadron's men signed by three long
       142 callsigns of the demo roster (the CUR CK box offers the day's own men only) — does the line still fit? */
    if (pg === 'viewsched') {
      const fit = await s.page.evaluate(() => {
        const ln = [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1); if (!ln) return null
        const names = ['Sidewinder · 142', 'Talisman · 142', 'Wildcard · 142']
        ln.querySelectorAll('.sl-n').forEach((el, i) => { if (i === 0) return; const t = [...el.childNodes].find(c => c.nodeType === 3); if (t) t.textContent = names[i - 1] })
        const r = ln.getBoundingClientRect()
        return { h: Math.round(r.height), w: Math.round(r.width), scrollW: ln.scrollWidth, text: ln.textContent.replace(/\s+/g, ' ').trim() }
      })
      const worst = await L.shot(s, `${tag}-${pg}-long-names`)
      shots[`${tag}-${pg}-long`] = { worst, fit }
      say('  long names', J(fit))
    }
    /* a reload takes the drawing off; it may land on the sign-in card */
    await L.gotoApp(s); if (await L.shown(s, '#luser')) await L.signIn(s, 'ad'); await L.pick(s, '149')
  }
}
L.row('the pictures and their places', 'RECORD', shots)
await L.finish()
