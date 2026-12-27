/* B48 — audit.js adapted for the React port: one check per defect the audit
   confirmed. Each prints WANT vs GOT.

   The original runs the whole battery inside one evaluate and then three more
   that read the DOM straight after a `go()` or a click. Three things stopped
   it here:

   · item 3 pinned the OFFER exemption — `Available fly` / `Available duty`
     clashed with nothing. Those types were removed and `Fly` became an
     ordinary commitment (owner, Aug 26), so `INPUTS.find(/^Available/)` came
     back undefined and the whole evaluate died on `off.person` before
     printing a single line. It is re-expressed below against the rule that
     replaced it: a personal input is invisible to the validator until a
     scheduler ACCEPTS it (docs/engine-rules.md §Accepting a personal input).
   · item 14 assigned `AIRKEY` as a bare window global; in the port that is
     module state in ui/pops.ts. The probe now opens the popup the way a user
     does — the wave's own Traffic button — which tests more, not less.
   · items 9, 12, 13 read the board / the Inputs page in the same tick as the
     nav or click that builds them. Split across the commit.

   Run: node probes/adapted/audit-async.cjs   (needs vite preview on 4173) */
const { chromium } = require('playwright')
/* the container's browser when it is there, Playwright's own otherwise (the repo's fallback — perf-port.cjs,
   playwright.config.ts): hard-wired to the container path, these probes could not run on the Windows desktop
   at all, which is how audit-async's stale step 3 went unnoticed (amendment re-test, 24 Sep 26) */
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const URL = process.env.PORT_URL || 'http://localhost:4173/'

;(async () => {
  const b = await chromium.launch(require('fs').existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } })
  const p = await ctx.newPage(); p.setDefaultTimeout(15000)
  /* a page exception is a defect and fails the run; console noise is printed
     for the record only — the browser asks any Vite app for /favicon.ico and
     logs the 404 itself, which is not the app's doing */
  const errs = [], noise = []
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message))
  p.on('console', m => { if (m.type() === 'error') noise.push('CONSOLE ' + m.text()) })
  let pass = 0, fail = 0
  const T = (n, got, want) => {
    const ok = String(got) === String(want); ok ? pass++ : fail++
    console.log(`${ok ? ' ok  ' : 'FAIL '} ${n.padEnd(56)} want ${want} · got ${got}`)
  }
  await p.goto(URL)
  await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a')
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { state: 'attached' })
  await p.evaluate(() => go('editsched')); await p.waitForTimeout(800)

  /* the engine battery — nothing here reads the DOM, so it stays in one
     evaluate exactly as the original wrote it */
  const R = await p.evaluate(() => {
    const out = {}
    const wipe = di => {
      const d = DAYS[di]
      ;(d.waves || []).forEach(w => w.formations.forEach(f => f.aircraft.forEach(a => { a.p = ''; a.w = '' })))
      ;['amt', 'oft'].forEach(k => ((d.sims || {})[k] || []).forEach(o => { o.p = ''; o.w = ''; o.who = ''; o.pax = []; o.more = [] }))
      ;(d.dutywaves || []).forEach(dw => dw.rows.forEach(r => { r.id = ''; r.more = [] }))
      ;(d.ground || []).forEach(g => { g.who = ''; g.more = [] })
      ;(d.allhands || []).forEach(x => { x.who = ''; x.more = [] })
    }
    const W = id => validate().all.filter(x => (x.who || []).includes(id))
    const pilot = n => Object.keys(PEOPLE).filter(x => PEOPLE[x].seat === 'FCP' && !PEOPLE[x].special
      && PEOPLE[x].quals && PEOPLE[x].quals.scDay && PEOPLE[x].quals.scNight)[n || 0]

    /* 1 · winOverlap no longer manufactures hits */
    wipe(0); addWave(0, 'sc'); afterSchedMutate()
    {
      const d = DAYS[0], w = d.waves.find(x => x.kind === 'sc'), gi = d.waves.indexOf(w)
      const AM = w.formations[0], id = pilot(0)
      const dw = (d.dutywaves || [])[0] && d.dutywaves[0].rows[0]
      if (dw) { dw.id = id; dw.str = '19:00'; dw.end = '08:00' }   // starts 6h AFTER the shift ends
      afterSchedMutate()
      const k = `0.${gi}.0.${AM.aircraft.findIndex(a => !a.spare)}.p`
      out.i1 = slotBar(id, k) || 'CLEAR'
      if (dw) dw.id = ''
      afterSchedMutate()
    }
    /* 1b · but a genuine roll into tomorrow still bars */
    wipe(0); wipe(1); addWave(0, 'sc'); afterSchedMutate()
    {
      const d = DAYS[0], w = d.waves.find(x => x.kind === 'sc'), gi = d.waves.indexOf(w)
      const N = w.formations[1]; N.to = '19:00'; N.ld = '07:00'    // rolls past midnight
      const id = pilot(0)
      const fw = DAYS[1].waves.find(x => !isStandalone(x)), ff = fw.formations[0]
      ff.to = '05:00'; ff.ld = '06:00'; ff.aircraft[0].p = id      // tomorrow, inside the tail
      afterSchedMutate()
      const k = `0.${gi}.1.${N.aircraft.findIndex(a => !a.spare)}.p`
      out.i1b = /inside this shift/.test(slotBar(id, k)) ? 'BAR' : 'clear'
      ff.aircraft[0].p = ''; afterSchedMutate()
    }
    /* 2 · NO_BRIEF can fire */
    wipe(1)
    {
      const d = DAYS[1], fw = d.waves.find(x => !isStandalone(x)), ff = fw.formations[0], id = pilot(0)
      ff.to = '13:00'; ff.ld = '14:30'; ff.aircraft[0].p = id
      const g = (d.ground || [])[0]; if (g) { g.who = PEOPLE[id].cs; g.str = '11:00'; g.end = '12:00' }
      afterSchedMutate()
      out.i2 = W(id).some(x => x.code === 'NO_BRIEF') ? 'NO_BRIEF' : 'nothing'
      if (g) g.who = ''; ff.aircraft[0].p = ''; afterSchedMutate()
    }
    /* 3 (re-expressed TWICE) · The reference exempted "Available fly" as an
       OFFER. That became "a personal input is not the issued programme until a
       scheduler accepts it" — and on 10 Aug 26 the owner reversed THAT too:
       every input counts from the moment it is typed. So the assertion is
       inverted rather than dropped; what it still guards is that planting a
       man through his own input is never silent. */
    wipe(0)
    {
      const d = DAYS[0], fw = d.waves.find(x => !isStandalone(x)), ff = fw.formations[0]
      /* activity inputs AUTO-LAND on the ground now (Aug 26), so the seed has no
         UN-accepted one — take the first personal input covering the day and put
         it back to raw, restoring this check's precondition (a submitted-but-not-
         yet-actioned input the plant clashes with). */
      const inp = INPUTS.find(i => isPersonal(i.type) && inputCoversDate(i, d.dt) && PEOPLE[i.person])
      /* unacceptInput PARKS the input dormant now (acc 'r' — owner, 26 Aug 26:
         a deliberate removal flags nothing until re-accepted), so it no longer
         restores this check's precondition on its own. The subject here is a
         RAW, never-actioned input — submitted, not yet accepted OR removed —
         so the park is cleared after the row comes off, which is exactly the
         state a freshly filed input is in. (Found when this step went red in
         the 26 Aug 26 bug-pass probe re-run; the dormant silence it tripped
         over is the intended rule, pinned in scshift-inputs.test.ts.) */
      if (inp && inp.acc) { unacceptInput(0, inp); delete inp.acc; afterSchedMutate() }
      if (!inp) { out.i3 = 'no personal input in the seed' } else {
        ff.aircraft[0].p = inp.person; afterSchedMutate()
        out.i3type = inp.type
        out.i3 = (chipOf(0, inp.person) || 'none') + '/' + (sevOf(0, inp.person) || 'none')
        acceptInput(0, inp, 'g'); afterSchedMutate()
        out.i3seen = (d.ground || []).some(g => g.src === inp.iid) ? 'on the programme' : 'nowhere'   // the row is filed under the input's id since 13 Sep 26 (ARCH-STACK 1A), no longer its content key
        unacceptInput(0, inp); delete inp.acc; ff.aircraft[0].p = ''; afterSchedMutate()
      }
    }
    /* 4 · a sim crossing midnight is a real window */
    wipe(0)
    {
      const d = DAYS[0], s0 = (d.sims.oft || [])[0], id = pilot(0)
      s0.str = '2300'; s0.end = '0100'; s0.p = id
      const dr = (d.dutywaves || [])[0] && d.dutywaves[0].rows[0]
      if (dr) { dr.id = id; dr.str = '2330'; dr.end = '0030' }
      afterSchedMutate()
      const ev = (collectEvents()[0].events.find(e => e.kind === 'sim' && e.id === id) || {})
      out.i4win = `${ev.s}-${ev.e}`
      out.i4 = W(id).some(x => x.code === 'DOUBLE_BOOK') ? 'DOUBLE_BOOK' : 'nothing'
      s0.p = ''; if (dr) dr.id = ''; afterSchedMutate()
    }
    /* 5 · a body dropped under a sim row counts */
    wipe(0)
    {
      const d = DAYS[0], s0 = (d.sims.oft || [])[0], id = pilot(1)
      s0.str = '1300'; s0.end = '1430'; s0.more = [id]
      const dr = (d.dutywaves || [])[0] && d.dutywaves[0].rows[0]
      if (dr) { dr.id = id; dr.str = '1300'; dr.end = '1430' }
      afterSchedMutate()
      out.i5 = W(id).some(x => x.code === 'DOUBLE_BOOK') ? 'DOUBLE_BOOK' : 'nothing'
      s0.more = []; if (dr) dr.id = ''; afterSchedMutate()
    }
    /* 6 · a desk duty BEARS crew rest (owner, 21 Aug 26 — this flipped: the
       original recording pinned "measured off flying, not off a desk", and
       the owner overruled it — an Ops-O ending late must bar the morning.
       The scenario is unchanged; the expected answers inverted, and the
       engine and the picker must agree on the NEW rule the same way they
       had to agree on the old one). */
    wipe(0); wipe(1); addWave(1, 'sc'); afterSchedMutate()
    {
      const d0 = DAYS[0], id = pilot(0)
      const fw = d0.waves.find(x => !isStandalone(x)), ff = fw.formations[0]
      ff.to = '08:00'; ff.ld = '10:00'; ff.aircraft[0].p = id      // rest-bearing end 12:00
      const dr = (d0.dutywaves || [])[0] && d0.dutywaves[0].rows[0]
      if (dr) { dr.id = id; dr.str = '1800'; dr.end = '2359' }     // a desk, not a cockpit
      const w = DAYS[1].waves.find(x => x.kind === 'sc'), AM = w.formations[0]
      AM.aircraft[AM.aircraft.findIndex(a => !a.spare)].p = id
      afterSchedMutate()
      out.i6 = W(id).some(x => x.code === 'CREW_REST') ? 'CREW_REST' : 'none'
      out.i6b = restClear(1, id) == null ? 'clear' : 'barred'
      ff.aircraft[0].p = ''; if (dr) dr.id = ''
      AM.aircraft[AM.aircraft.findIndex(a => !a.spare)].p = ''
      afterSchedMutate()
    }
    /* 7 · one man listed twice on a row is one commitment */
    wipe(0)
    {
      const id = pilot(0); fillSlot('d:0.0.0.+', id); fillSlot('d:0.0.0.+', id); afterSchedMutate()
      /* scope to THIS day: activity inputs auto-land now, so pilot(0) may carry
         a real clash on another day (a flight + his own accepted appointment) —
         that is not what this scenario is about. */
      out.i7 = W(id).some(x => x.code === 'DOUBLE_BOOK' && x.di === 0) ? 'DOUBLE_BOOK' : 'none'
      const r = DAYS[0].dutywaves[0].rows[0]; r.id = ''; r.more = []; afterSchedMutate()
    }
    /* 8 · sim seats obey the seat rules */
    {
      const wso = Object.keys(PEOPLE).find(x => PEOPLE[x].seat === 'RCP' && !PEOPLE[x].special)
      out.i8a = slotRules('s:0.oft.0.p').seat || 'null'
      out.i8b = /front seat/.test(slotBar(wso, 's:0.oft.0.p')) ? 'BAR' : 'clear'
      out.i8c = slotRules('s:0.oft.0.pax.1').seat || 'null'
    }
    /* 11 · the free count excludes men on leave */
    {
      disarmSlot()
      const di = 1, d = DAYS[di], off = dayOff(d)
      const host = document.createElement('div'); host.innerHTML = paletteHTML(di, { head: false })
      const free = [...host.querySelectorAll('.rcol')].map(c => +(c.querySelector('.rh').textContent.match(/(\d+) free/) || [])[1])
      out.i11a = [...host.querySelectorAll('.rpuck[data-person]')]
        .filter(e => off.has(e.dataset.person) && !e.classList.contains('no')).length
      out.i11b = free.length && free.every(n => isFinite(n)) ? 'ok' : 'bad'
    }
    /* 15 · undo puts down an armed slot */
    {
      const before = DAYS[0].waves.length
      addWave(0, 'fly'); afterSchedMutate()
      const gi = DAYS[0].waves.length - 1
      armSlot(`0.${gi}.0.0.p`)
      undo()   // [GLOBAL-UNDO] production path — globalUndo; its restore epilogue drops the armed slot
      out.i15a = ARM ? 'still armed' : 'disarmed'
      out.i15b = DAYS[0].waves.length <= before ? 'gone' : 'still there'
    }
    return out
  })
  T('1 · overnight duty does not bar the 07-13 shift', R.i1, 'CLEAR')
  T('1b · tomorrow inside the night tail DOES bar', R.i1b, 'BAR')
  T('2 · a meeting inside the brief window raises NO_BRIEF', R.i2, 'NO_BRIEF')
  console.log(`   3 · subject input type: ${R.i3type || '-'}`)
  T('3 · an un-accepted personal input clashes at once (owner, 10 Aug 26)', R.i3, 'C/hard')
  T('3 · and accepting it puts it on the programme', R.i3seen, 'on the programme')
  T('4 · a 2300-0100 sim is stored rolled, not inverted', R.i4win, '1380-1500')
  T('4 · and it clashes with the duty inside it', R.i4, 'DOUBLE_BOOK')
  T('5 · a sim extra is seen by the engine', R.i5, 'DOUBLE_BOOK')
  T('6 · a late desk duty raises the crew-rest breach (owner, 21 Aug 26)', R.i6, 'CREW_REST')
  T('6 · and the picker agrees with the engine', R.i6b, 'barred')
  T('7 · a man on a row twice does not clash with himself', R.i7, 'none')
  T('8 · slotRules reads a sim front seat', R.i8a, 'p')
  T('8 · a WSO is barred from it', R.i8b, 'BAR')
  T('8 · but not from a pax place', R.i8c, 'null')
  T('11 · nobody on leave is drawn as available', R.i11a, 0)
  T('11 · and the free counts are numbers', R.i11b, 'ok')
  T('15 · undo disarms', R.i15a, 'disarmed')
  T('15 · and the wave really went', R.i15b, 'gone')

  /* ---- 13 · deletion preserves live attribution and immutable issuance ---
     A current AL is frozen snap/diff, not a fabricated legacy keys array.
     This isolated note-only day uses the actual controls and has no timing
     stages to invalidate publication. Notes retain positional canonical
     addresses; their stored rid is an object-identity check, not a new grammar. */
  {
    const nc = await b.newContext({ viewport: { width: 1600, height: 1000 } })
    const np = await nc.newPage(); np.setDefaultTimeout(15000)
    np.on('pageerror', e => errs.push('NOTE PAGEERR ' + e.message))
    await np.goto(URL); await np.fill('#luser', 'ad'); await np.fill('#lpass', 'a')
    await np.click('#loginForm button[type=submit]')
    await np.waitForFunction(() => typeof window.loadWeek === 'function')
    // During the held sign-in (D3951), loadWeek can exist before the page buttons. Wait for the signed-in week.
    await np.waitForSelector('#vWeek .day', { state: 'attached' })
    await np.evaluate(() => { loadWeek('04/01/2027'); go('editsched'); openScheduler(0) })
    await np.locator('#sbBoard [data-nadd="0"]').waitFor({ state: 'visible' })
    T('13 · note fixture starts with no flight stages or notes',
      await np.evaluate(() => DAYS[0].waves.length + DAYS[0].notes.length), 0)
    const text = async (ix, value) => {
      const el = np.locator(`#sbBoard [data-bfld="dn:0.${ix}"]`)
      await el.fill(value); await el.blur()
      await np.waitForFunction(([i,v]) => DAYS[0].notes[i]?.t === v, [ix,value])
    }
    for (const [ix,value] of ['ALPHA','BRAVO','CHARLIE'].entries()) {
      await np.click('#sbBoard [data-nadd="0"]'); await text(ix,value)
    }
    const publish = async () => {
      const before = await np.evaluate(() => dayCurVer(0))
      for (const role of ['cur','sked','plan','appr']) {
        const el = np.locator(`#schedBoard select[data-sign="${role}"][data-signday="0"]`)
        const options = await el.locator('option').evaluateAll(os => os.map(o => o.value).filter(Boolean))
        if (!options.length) throw new Error('No eligible signature for ' + role)
        await el.selectOption(options[0])
      }
      await np.locator('#schedBoard [data-beak="0"], #schedBoard [data-alpub="0"]').first().click()
      await np.waitForFunction(was => dayCurVer(0) !== was, before)
    }
    const read = () => np.evaluate(() => ({
      notes: JSON.parse(JSON.stringify(DAYS[0].notes)), changes: { ...SCHED.changes },
      pending: { ...SCHED.pending }, issue: JSON.stringify(SCHED.als.find(a => a.di === 0 && a.seq === 1)),
      cells: [...document.querySelectorAll('#sbBoard [data-bfld^="dn:"]')].map(e => ({ text: e.value, alc: e.dataset.alc || '' })),
    }))
    await publish(); await text(2,'CHARLIE EDIT'); await publish()
    const issued = await read(), charlieId = issued.notes[2].rid
    T('13 · a complete current-format AL1 exists', !!issued.issue && !!JSON.parse(issued.issue).snap && Array.isArray(JSON.parse(issued.issue).diff), true)
    T('13 · the actual CHARLIE edit was issued as AL1', issued.cells[2].alc, 1)
    await np.click('#sbBoard [data-ndel="0.0"]')
    await np.waitForFunction(() => DAYS[0].notes.length === 2)
    const deleted = await read()
    console.log('   13 · actual post-delete marks ' + JSON.stringify({ changes: deleted.changes, pending: deleted.pending }))
    T('13 · the AL mark follows the row it marked', deleted.cells[1].alc, 1)
    T('13 · BRAVO did not inherit CHARLIE amendment', deleted.cells[0].alc, '')
    T('13 · and no mark is left on the dead address', deleted.changes['dn:0.2'] || 'gone', 'gone')
    T('13 · surviving notes keep their order', deleted.notes.map(n => n.t).join('|'), 'BRAVO|CHARLIE EDIT')
    T('13 · CHARLIE remains the same note object', deleted.notes[1].rid, charlieId)
    T('13 · the complete issued AL1 remains frozen', deleted.issue, issued.issue)
    T('13 · deletion is pending against the issued day',
      await np.locator('#schedBoard [data-pendlist="0"]').first().innerText().then(s => parseInt(s,10) > 0), true)
    await np.click('#sbUndo'); await np.waitForFunction(() => DAYS[0].notes.length === 3)
    const undone = await read()
    T('13 · Undo restores the live note order', undone.notes.map(n => n.t).join('|'), 'ALPHA|BRAVO|CHARLIE EDIT')
    T('13 · Undo restores CHARLIE attribution', undone.cells[2].alc, 1)
    T('13 · Undo keeps AL1 frozen', undone.issue, issued.issue)
    await np.click('#sbRedo'); await np.waitForFunction(() => DAYS[0].notes.length === 2)
    const redone = await read()
    T('13 · Redo restores deletion and CHARLIE identity', JSON.stringify(redone.notes), JSON.stringify(deleted.notes))
    T('13 · Redo keeps AL1 frozen', redone.issue, issued.issue)
    await np.click('#schedBoard [data-planmenu="0"]')
    const preview = await np.locator('[data-planpv]:visible').evaluateAll(es => es.map(e => ({ key: e.dataset.planpv,
      label: [...e.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join('').trim() })))
    const al1Door = preview.find(x => x.label === 'AL1')
    if (!al1Door) throw new Error('Actual AL1 preview door missing')
    await np.locator(`[data-planpv="${al1Door.key}"]:visible`).click()
    await np.waitForFunction(() => document.querySelectorAll('#sbBoard [data-bfld^="dn:"]').length === 3)
    T('13 · AL1 preview still shows its original note ordering',
      await np.locator('#sbBoard [data-bfld^="dn:"]').evaluateAll(es => es.map(e => e.value).join('|')), 'ALPHA|BRAVO|CHARLIE EDIT')
    T('13 · the issued preview cannot edit those notes',
      await np.locator('#sbBoard [data-bfld^="dn:"]').evaluateAll(es => es.every(e => e.disabled)), true)
    await np.click('#schedBoard [data-planmenu="0"]'); await np.click('[data-plangolive="0"]:visible')
    await np.waitForFunction(() => document.querySelectorAll('#sbBoard [data-bfld^="dn:"]').length === 2)
    T('13 · returning from preview keeps the live deletion', (await read()).notes.map(n => n.t).join('|'), 'BRAVO|CHARLIE EDIT')
    await publish()
    T('13 · deletion issues AL2 without rewriting AL1', await np.evaluate(() => SCHED.als.find(a => a.di === 0 && a.seq === 2)?.snap.d.notes.map(n => n.t).join('|')), 'BRAVO|CHARLIE EDIT')
    T('13 · AL2 issuance keeps the complete AL1 frozen', (await read()).issue, issued.issue)
    await nc.close()
  }

  /* ---- 9 · the board's day tab puts down the armed slot ------------------ */
  await p.evaluate(() => openScheduler(0)); await p.waitForTimeout(400)
  {
    const armed = await p.evaluate(() => {
      const cell = document.querySelector('#sbBoard [data-slot]')
      if (!cell) return null
      armSlot(cell.dataset.slot); return cell.dataset.slot
    })
    await p.waitForTimeout(300)
    if (!armed) { T('9 · a board slot exists to arm', 'none found', 'found') } else {
      await p.click('[data-sbtab="3"]'); await p.waitForTimeout(500)
      const still = await p.evaluate(() => (ARM ? ARM.key : 'null'))
      console.log(`   9 · armed ${armed}, then switched to day 3`)
      T('9 · changing day puts the armed slot down', still, 'null')
    }
  }
  await p.evaluate(() => closeScheduler()); await p.waitForTimeout(400)

  /* ---- 12 · undo on the Inputs page redraws the table -------------------- */
  await p.evaluate(() => go('inputs')); await p.waitForTimeout(600)
  await p.click('#inListBtn') // D580: the probe drives the secondary List.
  /* the table now opens on a today → +2-months window (owner, Aug 5) and this
     item's contract is "the table follows the MODEL" — so widen the window
     first, or the Jul 13 row it adds is filtered out and the count is a
     statement about the window instead */
  await p.click('#inRangeBtn'); await p.waitForTimeout(200)
  await p.click('#inRangeAll'); await p.waitForTimeout(300)
  {
    /* RE-POINTED 10 Oct 26 (owner D718, D723): the List's rows are counted by the rows themselves — the delete cross
       they were counted by is gone from every row; a row opens the input's window. */
    const rows = () => p.evaluate(() => document.querySelectorAll('#inBody tr[data-iid]').length)
    const n0 = await p.evaluate(() => INPUTS.length), r0 = await rows()
    const marker = 'audit Inputs scope / Undo'
    const filters = () => p.evaluate(() => ({ page: CURPAGE, range: document.querySelector('#inRangeBtn')?.textContent,
      person: document.querySelector('#inFPerson')?.value, type: document.querySelector('#inFType')?.value,
      search: document.querySelector('#inFSearch')?.value }))
    const f0 = await filters()
    const added = await p.evaluate(remarks => {
      // Supported localhost bridge invokes the SAME Inputs-scoped writer as
      // the production form. It assigns iid through the normal write funnel.
      fileInput({ person: 'bane', date: 'Jan 1', yr: 2027, allday: true, type: 'Personal', remarks })
      return { id: INPUTS.find(i => i.remarks === remarks)?.iid, scope: lastEnvelope()?.scope }
    }, marker)
    await p.waitForFunction(want => document.querySelectorAll('#inBody tr[data-iid]').length === want, r0 + 1)
    const r1 = await rows()
    const matching = () => p.locator('#inBody tr').filter({ hasText: marker }).count()
    T('12 · the input has a stable id', !!added.id, true)
    T('12 · the command owns the Inputs screen', added.scope?.module, 'inputs')
    T('12 · exactly the matching row appears', await matching(), 1)
    await p.evaluate(() => undo())
    await p.waitForFunction(want => CURPAGE === 'inputs' && document.querySelectorAll('#inBody tr[data-iid]').length === want, r0)
    const n2 = await p.evaluate(() => INPUTS.length), r2 = await rows()
    console.log(`   12 · inputs ${n0}/${r0} → ${n0 + 1}/${r1} → ${n2}/${r2}`)
    T('12 · the added row really appears', r1, r0 + 1)
    T('12 · undo takes it back out of the model', n2, n0)
    /* RE-POINTED 8 Oct 26 (the Inputs / SANS calendar job's bug check) — owner D654, D655: one input filed for
       several people is ONE row of the List (a row an ENTRY), and that row carries no delete cross — it opens the
       window. So the List follows the model's entries, counted by its rows (`tr[data-iid]`), not by its crosses:
       the demo's four-man meeting is one row. The check asked for one row a record and read 40 against 44. */
    const entryRows = () => p.evaluate(() => document.querySelectorAll('#inBody tr[data-iid]').length)
    /* RE-POINTED 12 Dec 26 ([PROBES-ADAPTED-RED]) — owner D2132, D2197: the List is the page's OWN squadron's — every
       input touching it and every input naming the signed-in man — so a second squadron's inputs (the demo's 149:
       Heron's local leave, Gannet's appointment) are rightly not rows here. The model counted is the List's own
       (inputsPageRows, the probe bridge), never every squadron's INPUTS; one row an entry is still the contract. */
    const entryCount = () => p.evaluate(() => { const m = inputsPageRows().filter(i => !isSansAvail(i.type)); return m.filter(i => !i.grp).length + new Set(m.filter(i => i.grp).map(i => i.grp)).size })
    T('12 · and the Inputs list follows its model: one row an entry', await entryRows(), await entryCount())
    T('12 · Undo removed the same stable id', await p.evaluate(id => INPUTS.some(i => i.iid === id), added.id), false)
    T('12 · Undo removed the matching row', await matching(), 0)
    T('12 · Undo kept page, All range and filters', JSON.stringify(await filters()), JSON.stringify(f0))
    await p.evaluate(() => redo())
    await p.waitForFunction(want => document.querySelectorAll('#inBody tr[data-iid]').length === want, r1)
    T('12 · Redo restores the same stable id', await p.evaluate(id => INPUTS.some(i => i.iid === id), added.id), true)
    T('12 · Redo restores exactly the matching row', await matching(), 1)
    T('12 · Redo keeps page, All range and filters', JSON.stringify(await filters()), JSON.stringify(f0))
    /* RE-POINTED the same day — owner D620: SANS availability is filed on the SANS calendar only, which has NO list.
       The check used to add the two modes' list rows together; the SANS tab now shows its month and no list at all. */
    T('12 · after Redo the list is one row an entry again', await entryRows(), await entryCount())
    await p.click('#inSansMode')
    await p.waitForSelector('[data-testid="sanscal"]')
    T('12 · the SANS tab shows its month and no list', await p.evaluate(() => { const t = document.querySelector('#intbl'); return !!document.querySelector('[data-testid="sanscal"]') && !(t && t.getClientRects().length) }), true)
    await p.click('#inMemberMode')
  }

  /* ---- 14 · a traffic edit earns a history step and an amendment mark ---- */
  await p.evaluate(() => go('editsched')); await p.waitForTimeout(700)
  {
    const h0 = await p.evaluate(() => { SCHED.pending = {}; return HIST.ix })
    await p.click('#eWeek [data-air]'); await p.waitForTimeout(400)
    await p.click('#airAdd'); await p.waitForTimeout(400)
    const r = await p.evaluate(() => ({
      hist: HIST.ix, keys: Object.keys(SCHED.pending).filter(k => /^tr:/.test(k)).join(','),
    }))
    console.log(`   14 · traffic add — history ${h0} → ${r.hist} · key ${r.keys || 'NONE'}`)
    T('14 · a traffic add is undoable', r.hist > h0 ? 'stepped' : 'no step', 'stepped')
    T('14 · and lands in the next AL as a tr: key', r.keys ? 'marked' : 'NONE', 'marked')
  }

  console.log(errs.length ? '\nRUNTIME ERRORS:\n' + errs.join('\n') : '\nno runtime errors')
  if (noise.length) console.log('console (not asserted): ' + noise.join(' | '))
  console.log(`\n${pass} passed · ${fail} failed`)
  await b.close(); console.log('audit-async done')
  process.exit(fail || errs.length ? 1 : 0)
})().catch(e => { console.log('ERR', e.message); process.exit(1) })
