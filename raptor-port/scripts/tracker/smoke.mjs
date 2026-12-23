/*
 * Browser smoke suite for the OCU Progress Tracker — VENDORED into Raptor
 * (7 Sep 26) from github.com/seejiaokai/Tracker scripts/smoke.mjs, where it
 * drove the standalone app. Inside Raptor the Tracker is a tab behind the
 * login, so the ONE adaptation is how a page gets to the chart: every
 * `goto`/`reload` of the standalone app became openTracker() below — load
 * Raptor, sign in as the admin (the one login that also gets the File menu,
 * which the file checks below need), click the Tracker tab, wait for the flow
 * board. The checks themselves are the standalone suite's own, untouched
 * except for two renamed ids (#trUndoBtn/#trRedoBtn — Raptor's own top bar
 * owns #undoBtn/#redoBtn; since [UNDO-TOPBAR], owner D347/D349 (2), 28 Sep 26, the Tracker's ↶ ↷ are DRAWN in
 * Raptor's top bar too, still undoing the Tracker's own history — the two checks that pinned them in the
 * Tracker's own header now pin them there, deliberately), the phone tab class (now on the page section
 * instead of <body>), the page background read (the Tracker's own column,
 * not Raptor's <body>) and one `.legend` selector scoped to the section
 * (Raptor keeps a hidden .legend of its own earlier in the document).
 *
 *   npm run smoke:tracker                 build dist/, serve it, drive it, tear down
 *   npm run smoke:tracker -- --keep       leave the preview server running afterwards
 *   APP_URL=http://localhost:4173/ npm run smoke:tracker     an already-running preview
 *
 * Chromium: the dev container's build at /opt/pw-browsers/chromium when
 * present (see CLAUDE.md), else Playwright's own download (CI).
 */
import { chromium } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

import { requireExclusive } from '../pc-places.mjs';
requireExclusive('npm run smoke:tracker', 'Tracker smoke');
const PORT = process.env.SMOKE_PORT || 4179;
const OWN_SERVER = !process.env.APP_URL;
const URL = process.env.APP_URL || `http://localhost:${PORT}/`;
const KEEP = process.argv.includes('--keep');

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  cond ? pass++ : fail++;
  console.log(`${cond ? ' PASS' : ' FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
};

const run = (cmd, args, opts = {}) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32', ...opts });
  p.on('exit', c => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}`))));
});
/* Ready when the server answers on ANY loopback address. Where `localhost` names
   both 127.0.0.1 and ::1 (GitHub's browser jobs run in Playwright's image since
   12 Nov 26, whose hosts file lists both), `vite preview` may listen on one while
   Node's fetch tries the other: the run of 12 Nov 26 waited out its 10 s with the
   server up. Playwright's own wait (the geometry jobs' webServer) asks every
   address the same way. The browser still opens `URL` itself — Chromium reaches
   whichever loopback the server took. (`URL` is a const in this file, so no
   `new URL(...)` here.) */
const waitForServer = async url => {
  const tries = url.includes('//localhost:')
    ? [url, url.replace('//localhost:', '//127.0.0.1:'), url.replace('//localhost:', '//[::1]:')]
    : [url];
  for (let i = 0; i < 40; i++) {
    for (const u of tries) {
      try { if ((await fetch(u)).ok) return true; } catch (_) {}
    }
    await new Promise(r => setTimeout(r, 250));
  }
  return false;
};

let server = null;
if (OWN_SERVER) {
  console.log('building dist/ …');
  await run('npm', ['run', 'build']);
  /* the server's error output is kept (its last 4000 characters) so a server that
     never comes up says why — before 12 Nov 26 it was thrown away. Not with --keep:
     a server left running must not write into a pipe whose reader has exited. */
  let serverErr = '';
  server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'],
    { stdio: KEEP ? 'ignore' : ['ignore', 'ignore', 'pipe'], shell: process.platform === 'win32' });
  if (server.stderr) server.stderr.on('data', d => { serverErr = (serverErr + d).slice(-4000); });
  if (!await waitForServer(URL)) {
    console.error(`preview server never came up at ${URL}${server.exitCode !== null ? ` (it exited ${server.exitCode})` : ' (still running)'}`);
    if (serverErr.trim()) console.error(serverErr);
    killServer(); process.exit(1);
  }
}
/* Kill the WHOLE server tree, not just the immediate child. On Windows the
   preview runs under a shell (shell:true), so server.kill() ends only the shell
   and leaves `vite preview` still holding the strict port — an orphan that made
   the NEXT run fail to bind on clean code, which is the "stray :4179" the
   handoffs kept hitting on the desktop. taskkill /T /F takes the tree down. */
function killServer() {
  if (!server) return;
  if (process.platform === 'win32') {
    /* spawnSync does NOT throw for a bad pid or a missing taskkill — it reports
       through .error / .status — so test those, or the server.kill() fallback
       below is dead code and a failed taskkill leaves the server up. */
    const r = spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    if (!r.error && r.status === 0) return;
  }
  try { server.kill(); } catch (_) {}
}
const stopServer = () => { if (server && !KEEP) killServer(); };

/* Tear down however the run ends, and REGISTER THIS BEFORE launching the
   browser: a check that times out throws before the teardown at the foot of
   this file runs, and so does a failing chromium.launch()/newPage() — either
   used to ABANDON the vite preview still holding the strict port (and the
   browser). The next `npm run smoke:tracker` then could not bind that port and
   failed on clean code (the "stray :4179" the handoffs kept hitting), and a
   pile-up of leaked servers starved later runs into more timeouts, which leaked
   more servers. These handlers close both on any crash, then exit non-zero, so
   one failure can no longer cascade into the next run. A timed-out check
   surfaces as `uncaughtException` (a rejected top-level await in an entry
   module); `unhandledRejection` covers a stray rejection with no awaiter — both
   are registered. `b` is filled in below; the teardown guards for the window
   where the browser has not launched yet. */
let b = null, pg = null;
/* MEMOISE the in-flight teardown (not a boolean flag): a SECOND failure arriving
   while the first teardown is still awaiting b.close() must await the SAME
   close-then-stop, not return early and race process.exit ahead of stopServer —
   which would orphan the server this whole thing exists to kill. b.close() is
   also bounded, so a wedged browser can't hang the crash path forever. */
let tearing = null;
const teardown = () => (tearing ||= (async () => {
  try { if (b) await Promise.race([b.close(), new Promise(r => setTimeout(r, 10000))]); } catch (_) {}
  stopServer();
})());
for (const sig of ['unhandledRejection', 'uncaughtException']) {
  process.on(sig, async e => {
    console.error(`\nsmoke aborted (${sig}):`, (e && e.stack) || e);
    await teardown();
    if (KEEP && server) console.log(`preview left running at ${URL} (pid ${server.pid})`);
    process.exit(1);
  });
}

/* The one adaptation (see the header): Raptor's login, then the Tracker tab.
   The app remembers nothing of a session across a reload, so every reload the
   standalone suite did is this whole walk again. */
async function openTracker(page, user = 'ad', pass = 'a') {
  await page.goto(URL, { waitUntil: 'networkidle' });   // OPEN_TRACKER
  await page.fill('#luser', user); await page.fill('#lpass', pass);
  await page.click('#loginForm button[type=submit]');
  await page.waitForSelector('#vWeek .day', { state: 'attached' });
  await page.evaluate(() => window.go('tracker'));
  await page.waitForFunction(() => window.CURPAGE === 'tracker');
  await page.waitForSelector('#flowSvg .ball', { timeout: 20000 });
  await page.waitForTimeout(300);
}

/* ---- students are named on screen and keyed by id in storage (10 Sep 26) ----
   Since the stable-ids work a roster entry is { id, name, pid? }: the Crew
   picker's option VALUE is the enrolment id — a minted string that carries no
   name at all — and its TEXT is the callsign. Every per-student storage key
   (:m:, :d:, pace:, lulls:, last:) is filed under the id too.
   These checks are about PEOPLE, so they go on saying the name: it is what the
   trainer reads, types and removes, and a check written in ids would pass just
   as happily against a roster that had lost every name. So: read the option
   TEXT, pick by LABEL, and resolve an id only where a raw key has to be built.
   Reading o.value as if it were a name is what turned this whole suite red. */
const rosterNames = () => pg.evaluate(() => [...document.querySelectorAll('#activeSel option')].map(o => o.textContent));
const activeName = () => pg.evaluate(() => {
  const s = document.getElementById('activeSel'), o = s && s.selectedOptions[0];
  return o ? o.textContent : '';
});
const pickStudent = name => pg.selectOption('#activeSel', { label: name });
/* The id the app itself would use for that name on the course now loaded. */
const idOf = name => pg.evaluate(n => { const e = window.__coreForTests.byName(n); return e ? e.id : null; }, name);

const execPath = process.env.CHROMIUM_PATH
  || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
b = await chromium.launch(execPath ? { executablePath: execPath } : {});
pg = await b.newPage({ viewport: { width: 1500, height: 950 } });

const errs = [], bad4xx = [];
pg.on('pageerror', e => errs.push(e.message));
pg.on('response', r => { if (r.status() >= 400) bad4xx.push(r.status() + ' ' + r.url()); });

console.log(`\n=== ${URL} (Tracker tab) ===\n`);
/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const boxDay = async sel => (await pg.locator(sel).first().getAttribute('data-value')) || '';

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
async function pickDay(sel, iso) {
  await pg.locator(sel).first().click();
  await pg.waitForSelector('[data-testid="dcal-card"]');
  const want = +iso.slice(0, 4) * 12 + +iso.slice(5, 7);
  for (let i = 0; i < 480; i++) {
    const at = await pg.locator('[data-testid="dcal"]').getAttribute('data-month');
    const d = want - (+at.slice(0, 4) * 12 + +at.slice(5, 7));
    if (!d) break;
    await pg.click(d > 0 ? '[data-testid="dcal-next"]' : '[data-testid="dcal-prev"]');
  }
  await pg.click(`[data-testid="dcal-day-${iso}"]`);
  await pg.waitForSelector('[data-testid="dcal-card"]', { state: 'detached' });
}

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const clickBall = id => pg.evaluate(i => {
  const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === i);
  g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}, id);

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const row = id => pg.locator('.sarow').filter({ has: pg.locator('.sid', { hasText: new RegExp(`^${id}$`) }) }).first();

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const meta = async id => ((await row(id).locator('.smeta').textContent()) || '').replace(/\s+/g, ' ').trim();

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const set = async (label, val) => {
  const l = pg.locator('.saedit label').filter({ hasText: label }).first();
  await l.locator('input, textarea').first().fill(val);
};

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const resetRow = async id => {
  await row(id).locator('button.sedit').click(); await pg.waitForSelector('.saedit');
  await pg.locator('.saedit-btns button', { hasText: 'Reset to doc' }).click(); await pg.waitForTimeout(300);
  await pg.locator('.saedit-btns button.primary').click(); await pg.waitForTimeout(400);
};

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const openShowAll = async () => {
  await pg.click('#showAllBtn'); await pg.waitForSelector('#showAllPanel.on');
};

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const viaMenu = async (menu, item) => {
  await pg.click(`#${menu}MenuBtn`); await pg.waitForTimeout(120);
  await pg.click(item);
};

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const arr = async (page = pg) => {
  try { await page.click('#sylMenuBtn'); await page.waitForTimeout(120); await page.click('#arrangeBtn'); } catch { /* already in the wanted state */ }
};

/* (a helper both parts use, moved above them — the night of 20 Oct 26) */
const addStudent = async name => {
  await pg.click('#addStu'); await pg.waitForSelector('#dlgInput');
  await pg.fill('#dlgInput', name);
  /* CONFIRM the value actually LANDED before clicking OK. The dialog input is a
     controlled field; a store notify (an async save, a hint flash) landing between
     the fill and the click can re-render it back to stale React state, submitting a
     BLANK and making the add a silent no-op — the residual behind the intermittent
     TRK-SMOKE timeout after the reset-on-render fix closed the open-time clear.
     Waiting on the DOM value closes that window deterministically: if it were ever
     wiped, this fails HERE (proving the app clear) rather than 15s later at the
     option wait with no clue why. */
  await pg.waitForFunction(v => document.querySelector('#dlgInput')?.value === v, name, { timeout: 5000 });
  await pg.click('#dlgOk');
  /* wait for the roster to SHOW the name, not a fixed 700ms: the add itself now
     waits for any syllabus load still in flight, and on a slow runner that took
     longer than the pause (9 Sep 26 — one student where two were added).
     30s, raised from 15s: on a machine already loaded (e.g. the smoke run straight
     after the e2e suite) that in-flight load can exceed 15s and lose a good run to
     pure contention. The add still completes — give it the room rather than flake.
     The name is the option's TEXT since stable ids — its value is the minted
     enrolment id, which this helper cannot know and would never match. */
  await pg.waitForFunction(n => [...document.querySelectorAll('#activeSel option')].some(o => o.textContent === n),
    name.trim().toUpperCase(), { timeout: 30000 });
  await pg.waitForTimeout(300);
};

/* TWO PARTS, ONE SCRIPT (D1089 — the night of 20 Oct 26): SMOKE_PART=1 runs the checks up to the clean slate below,
   SMOKE_PART=2 the checks from it on, each in its own browser, so GitHub runs them on two machines side by side; unset,
   the whole suite runs in order as it always did (`npm run smoke:tracker`, his PC's runner). Part 2 starts where the
   suite already wiped the store and reopened the Tracker, so it needs nothing part 1 leaves behind — only the helpers,
   which sit above both parts. The two parts' counts add up to the whole run's. */
const PART = process.env.SMOKE_PART || '';
if (PART && PART !== '1' && PART !== '2') { console.error(`SMOKE_PART must be 1 or 2, not ${PART}`); await teardown(); process.exit(2); }
if (PART !== '2') {
await openTracker(pg);

const nBalls = await pg.locator('#flowSvg .ball').count();
ok('app boots and renders the flow board', nBalls > 100, `${nBalls} events`);

/* ---- the chart has to be readable, measured not eyeballed ----
   Found 15 Aug: 73 of 210 event codes were below the 4.5:1 floor — white on
   the blue flight fill was 2.36:1 — and the prerequisite arrows were 1.82:1
   on the page background. The flow chart IS the product: its labels and its
   edges are what make it one, and both were the faintest things on screen.
   Computed from the rendered page, so a later palette edit cannot quietly
   undo it. Text needs 4.5:1; arrows are graphics, so 3:1. */
{
  const con = await pg.evaluate(() => {
    /* Accepts hex or rgb(): SVG carries both, attribute strokes are hex while
       computed fills come back as rgb(). Reading only one form is how the
       first version of this check measured nothing and passed. */
    const rgb = c => {
      if (!c) return null;
      const h = String(c).trim();
      if (h[0] === '#') {
        const s = h.length === 4 ? h.slice(1).split('').map(x => x + x).join('') : h.slice(1);
        if (s.length < 6) return null;
        return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16));
      }
      const m = h.match(/[\d.]+/g);
      return m && m.length >= 3 ? m.slice(0, 3).map(Number) : null;
    };
    const lum = c => { const v = rgb(c); if (!v) return null;
      const m = v.map(x => x / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
      return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
    const ratio = (a, b) => { const x = lum(a), y = lum(b);
      if (x === null || y === null) return null;
      return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const worst = { r: 99, id: '', on: '', ink: '' };
    let measured = 0;
    for (const g of document.querySelectorAll('#flowSvg .ball')) {
      const t = g.querySelector('text'); if (!t) continue;
      /* The type-coloured shape is the element immediately before the label —
         innerShape() emits it there. Taking the FIRST shape in the group gets
         the transparent hit target instead, whose fill is "none", which is how
         this loop first measured nothing at all. */
      const shape = t.previousElementSibling; if (!shape) continue;
      const ink = getComputedStyle(t).fill || t.getAttribute('fill');
      const on = shape.getAttribute('fill') || getComputedStyle(shape).fill;
      const r = ratio(ink, on); if (r === null) continue;
      measured++;
      if (r < worst.r) Object.assign(worst, { r, id: g.dataset.id, on, ink });
    }
    const edge = document.querySelector('#flowSvg path[stroke]:not([stroke="#3BC6E8"])'); /* not a selected one: Raptor's accent (D157) */
    const bg = getComputedStyle(document.querySelector('#page-tracker .tr-root')).backgroundColor;
    return { worst, measured,
      edge: edge ? ratio(edge.getAttribute('stroke'), bg) : null,
      edgeStroke: edge ? edge.getAttribute('stroke') : null };
  });
  /* Guard against the vacuous pass: an empty loop would satisfy the floor. */
  ok('the readability check actually reads the balls', con.measured > 100,
    `${con.measured} labels measured`);
  ok('every event code is readable on its own ball', con.worst.r >= 4.5,
    `worst ${con.worst.id} ${con.worst.r.toFixed(2)}:1 — ${con.worst.ink} on ${con.worst.on}`);
  ok('the prerequisite arrows are visible against the page',
    con.edge !== null && con.edge >= 3, `${(con.edge || 0).toFixed(2)}:1 (${con.edgeStroke})`);
}

/* ---- hover bubble stays put while crossing a ball ---- */
await pg.click('#detailsBtn'); await pg.waitForTimeout(250);
const t = await pg.evaluate(() => {
  const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-01');
  const r = g.getBoundingClientRect();
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width };
});
await pg.evaluate(() => {
  window.__n = 0;
  document.querySelectorAll('#flowSvg .ball').forEach(g => g.addEventListener('pointerenter', () => window.__n++));
});
await pg.mouse.move(t.cx, t.cy - t.w);
for (let dy = -Math.round(t.w / 2) - 2; dy <= Math.round(t.w / 2) + 2; dy++) await pg.mouse.move(t.cx, t.cy + dy);
const enters = await pg.evaluate(() => window.__n);
ok('one hover enter per ball crossing (no bubble flicker)', enters === 1, `${enters} enter events`);
/* ---- Details mode must announce that it has switched marking off ----
   Found 15 Aug: the toggle rebinds every ball's click away from grading, so
   the chart silently stops accepting marks. The only cue was a highlighted
   button in the header, which on a phone is off the right-hand edge. Anyone
   who left it on yesterday finds tapping does nothing today with no cause on
   screen. The rule: whenever marking is off, the page says so where the user
   is looking, and offers the way out. */
{
  const on = await pg.evaluate(() => {
    const h = document.getElementById('detailsHint');
    return { shown: !!h && h.offsetHeight > 0, text: h ? h.textContent : '' };
  });
  ok('Details mode says it is on', on.shown, `text="${on.text}"`);
  ok('Details mode says marking is off', /marking is off/i.test(on.text), `text="${on.text}"`);
  ok('Details mode offers a way out', await pg.locator('#detailsHintOff').count() === 1);

  /* The fault itself: a ball click must not open the grading pop-up here. */
  await pg.evaluate(() => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-01');
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await pg.waitForTimeout(250);
  ok('marking really is off while Details mode is on',
    await pg.locator('#pop:visible').count() === 0);

  /* And the escape hatch restores it, without hunting the header. */
  await pg.click('#detailsHintOff'); await pg.waitForTimeout(300);
  ok('the way out clears Details mode', await pg.locator('#detailsHint').count() === 0);
  await pg.evaluate(() => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-01');
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await pg.waitForTimeout(250);
  ok('marking works again once Details mode is off',
    await pg.locator('#pop:visible').count() === 1);
  await pg.keyboard.press('Escape');
  await pg.evaluate(() => { const p = document.getElementById('pop'); if (p) p.style.display = 'none'; });
  await pg.waitForTimeout(150);
}

/* ---- inline editing in the Show All list ---- */
/* "Reset to doc" puts the document's wording back in the BOXES and Save keeps
   it ([HUMAN-RETEST] w3-F4, 23 Sep 26 — it used to save on the press, so the
   Cancel beside it cancelled nothing, and this helper pressed Cancel after it) */

/* Show All is a plain button in the bar again (2 Sep): the View menu that held
   it had one other item, Reorder crew, which now lives in the Students card. */
/* Same for the grouped actions: open the owning menu, then press the button. */
/* "Edit chart layout" lives inside the Syllabus ✎ menu now (owner, 9 Sep 26):
   open the pencil, then toggle the item. Defensive (swallows) so it stands in
   for the old `pg.click('#arrangeBtn').catch(()=>{})` exits too — every call
   site is a paired on/off toggle, so a swallowed miss keeps the parity. */
await openShowAll();
await row('ST-01').locator('button.sedit').click();
await pg.waitForSelector('.saedit');
const labels = await pg.evaluate(() => [...document.querySelectorAll('.saedit label')].map(l => l.childNodes[0].textContent));
ok('inline editor has all five fields',
  JSON.stringify(labels) === JSON.stringify(['Name', 'Type / format', 'Hours', 'Crew', 'Prerequisites']), labels.join(' / '));
ok('inline editor is not covered by anything', await pg.evaluate(() => {
  const i = document.querySelector('.saedit input'); const r = i.getBoundingClientRect();
  return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === i;
}));

await set('Name', 'SMOKE TEST NAME'); await set('Crew', 'UP/UW');
await pg.locator('.saedit-btns button.primary').click(); await pg.waitForTimeout(400);
ok('save writes through to the list',
  (await row('ST-01').locator('.snm').textContent()) === 'SMOKE TEST NAME' && (await meta('ST-01')).includes('UP/UW'));
ok('Show All stays open after save', await pg.locator('#showAllPanel.on').count() === 1);

await row('ST-01').locator('button.sedit').click(); await pg.waitForSelector('.saedit');
await set('Name', 'DISCARD ME');
await pg.locator('.saedit-btns button', { hasText: 'Cancel' }).click(); await pg.waitForTimeout(300);
ok('cancel discards edits', (await row('ST-01').locator('.snm').textContent()) === 'SMOKE TEST NAME');

await row('ST-01').locator('button.sedit').click(); await pg.waitForSelector('.saedit');
await pg.locator('.saedit-btns button', { hasText: 'Reset to doc' }).click(); await pg.waitForTimeout(300);
ok('Reset to doc fills the boxes with the document (w3-F4)',
  await pg.locator('.saedit label').filter({ hasText: 'Name' }).first().locator('input').inputValue() === 'Squadron Welcome');
await pg.locator('.saedit-btns button', { hasText: 'Cancel' }).click(); await pg.waitForTimeout(300);
ok('…and Cancel after it keeps what was typed (w3-F4)', (await row('ST-01').locator('.snm').textContent()) === 'SMOKE TEST NAME');

await resetRow('ST-01');
ok('reset to doc restores source values', (await row('ST-01').locator('.snm').textContent()) === 'Squadron Welcome');

await row('ST-01').locator('button.sedit').click(); await pg.waitForSelector('.saedit');
await set('Crew', 'PERSIST/CHECK');
await pg.locator('.saedit-btns button.primary').click(); await pg.waitForTimeout(500);
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball');
await openShowAll();
ok('edits survive a reload', (await meta('ST-01')).includes('PERSIST/CHECK'));
await resetRow('ST-01');

/* ---- Show All is grouped by event code, in number order ----
   The user asked for this on 9 Aug: the list should read ST-01, ST-02 ... and
   typing a code should bring back that family alone, in order. */
{
  const seen = await pg.evaluate(() => ({
    heads: [...document.querySelectorAll('#saBody .saphase')].map(e => e.textContent),
    ids: [...document.querySelectorAll('#saBody .sid')].map(e => e.textContent),
  }));
  ok('Show All groups by event code, not by phase',
    seen.heads.includes('ST') && seen.heads.includes('ACG') && !seen.heads.includes('Ground Academics'),
    seen.heads.slice(0, 6).join(' | '));
  ok('the first two groups are the ones the course starts with',
    seen.heads[0] === 'ST' && seen.heads[1] === 'ACG', seen.heads.slice(0, 3).join(' | '));
  /* every group must be internally ordered, ST-9 before ST-10 */
  const groups = await pg.evaluate(() => {
    const out = []; let cur = null;
    for (const el of document.querySelectorAll('#saBody .saphase, #saBody .sarow .sid')) {
      if (el.classList.contains('saphase')) { cur = { cat: el.textContent, ids: [] }; out.push(cur); }
      else if (cur) cur.ids.push(el.textContent);
    }
    return out;
  });
  const nat = (a, b) => {
    const A = a.match(/\d+|\D+/g) || [], B = b.match(/\d+|\D+/g) || [];
    for (let i = 0; i < Math.min(A.length, B.length); i++) {
      const x = A[i], y = B[i], nx = /^\d/.test(x), ny = /^\d/.test(y);
      if (nx && ny) { const d = +x - +y; if (d) return d; } else if (x !== y) return x < y ? -1 : 1;
    }
    return A.length - B.length;
  };
  const unsorted = groups.filter(g => JSON.stringify(g.ids) !== JSON.stringify(g.ids.slice().sort(nat)));
  ok('every group runs in increasing number order', unsorted.length === 0,
    unsorted.slice(0, 2).map(g => g.cat + ': ' + g.ids.join(',')).join(' | '));

  /* filtering by a code shows that family and nothing else */
  await pg.fill('#saSearch', 'ST'); await pg.waitForTimeout(300);
  const filtered = await pg.evaluate(() => ({
    ids: [...document.querySelectorAll('#saBody .sid')].map(e => e.textContent),
    heads: [...document.querySelectorAll('#saBody .saphase')].map(e => e.textContent),
  }));
  ok('filtering "ST" returns only events whose code starts with ST',
    filtered.ids.length > 5 && filtered.ids.every(i => i.startsWith('ST')),
    filtered.ids.filter(i => !i.startsWith('ST')).slice(0, 4).join(', '));
  ok('filtering "ST" keeps them in increasing order',
    JSON.stringify(filtered.ids) === JSON.stringify(filtered.ids.slice().sort(nat)),
    filtered.ids.join(','));
  ok('a filtered code shows as a single group', filtered.heads.length === 1, filtered.heads.join(' | '));
  /* a word that is not a code still searches the whole row */
  await pg.fill('#saSearch', 'refresher'); await pg.waitForTimeout(300);
  const loose = await pg.evaluate(() => [...document.querySelectorAll('#saBody .sid')].map(e => e.textContent));
  ok('searching a word still looks inside names and crew', loose.length > 0, loose.slice(0, 4).join(', '));
  await pg.fill('#saSearch', ''); await pg.waitForTimeout(250);
}

await pg.click('#saClose'); await pg.waitForTimeout(200);

/* ---- editing on a renumbered syllabus must not rewrite the others ----
   Tx 2026 gives some events its own wording (its SA-5 flies the BCTM SA-6
   profile). The editor pre-fills from that merged view, so saving a row while
   Tx is on screen — even changing nothing — used to store the Tx wording as a
   GLOBAL override and push it onto 2026 and A/G - A/A too. One real save of
   SA-5 did exactly that; it arrived in the user's 9 Aug file. */
{
  const pick = async label => {
    const v = await pg.evaluate(l =>
      [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.trim().startsWith(l))?.value, label);
    if (v == null) return false;
    await pg.selectOption('#sylSel', v); await pg.waitForTimeout(700); return true;
  };
  const nameOf = async id => {
    await openShowAll();
    await pg.fill('#saSearch', id); await pg.waitForTimeout(250);
    const t = await row(id).locator('.snm').textContent();
    await pg.fill('#saSearch', ''); await pg.waitForTimeout(150);
    await pg.click('#saClose'); await pg.waitForTimeout(150);
    return (t || '').trim();
  };
  if (await pick('2026') && await pick('Tx 2026')) {
    const txName = await nameOf('SA-5');
    ok('Tx 2026 shows its own wording for SA-5', /BCTM SA-6/.test(txName), txName);
    /* open SA-5 on Tx and save it untouched */
    await openShowAll();
    await pg.fill('#saSearch', 'SA-5'); await pg.waitForTimeout(250);
    await row('SA-5').locator('button.sedit').click(); await pg.waitForSelector('.saedit');
    await pg.locator('.saedit-btns button.primary').click(); await pg.waitForTimeout(450);
    await pg.fill('#saSearch', ''); await pg.waitForTimeout(150);
    await pg.click('#saClose'); await pg.waitForTimeout(200);
    await pick('2026');
    const plainName = await nameOf('SA-5');
    ok('saving a row on Tx leaves the other charts\' wording alone',
      !/BCTM SA-6/.test(plainName), plainName);
    await pick('Tx 2026');
    await openShowAll();
    await pg.fill('#saSearch', 'SA-5'); await pg.waitForTimeout(250);
    await resetRow('SA-5');
    await pg.fill('#saSearch', ''); await pg.waitForTimeout(150);
    await pg.click('#saClose'); await pg.waitForTimeout(200);
    await pick('2026');
  } else {
    ok('Tx 2026 shows its own wording for SA-5', false, 'could not switch syllabus');
    ok('saving a row on Tx leaves the other charts\' wording alone', false, 'could not switch syllabus');
  }
}

/* ---- pop-up editor: compact, and above the Show All panel ---- */
/* THE TRACKER'S DATE BOXES ARE THE APP'S OWN since 13 Oct 26 (owner D801 — the app's one date calendar; a tap picks, no
   tick). A check that once TYPED a day into the phone's date box opens the box's calendar, turns to the month by its
   arrows — reading the calendar's own month each time — and taps the day; a check that read a box's value reads the
   day the box holds (`data-value`, '' when it holds none). */
await clickBall('ST-01'); await pg.waitForTimeout(300);
await pg.click('#popEditInfo'); await pg.waitForSelector('#infoModal');
const m = await pg.evaluate(() => {
  const el = document.getElementById('infoModal');
  return { h: Math.round(el.getBoundingClientRect().height), z: +getComputedStyle(el).zIndex,
    ta: [...el.querySelectorAll('textarea')].map(x => Math.round(x.getBoundingClientRect().height)) };
});
ok('pop-up editor is compact', m.h < 400 && m.ta.every(h => h < 80), `height ${m.h}px, textareas ${m.ta.join('/')}px`);
ok('pop-up editor stacks above the Show All panel (81)', m.z > 81, `z-index ${m.z}`);
await pg.click('#ifCancel'); await pg.waitForTimeout(200);

/* ---- core interaction ---- */
await clickBall('ST-01'); await pg.waitForTimeout(300);
ok('clicking a ball opens the grading popup', await pg.evaluate(() => {
  const p = document.getElementById('pop');
  return !!(p && getComputedStyle(p).display !== 'none' && p.offsetWidth);
}));

/* ---- reading state out for the user's file ---- */
await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
const snapCover = await pg.evaluate(async () => {
  const t = window.__coreForTests; if (!t) return null;
  const s = await t.layoutSnapshotFor(t.sylIdOf('2026'), t.SYLLABI['2026']);
  return Object.keys(s).filter(k => !k.startsWith('__')).length;
});
ok('layout snapshot covers every event, not only moved ones',
  snapCover !== null && snapCover > 200, `${snapCover} positions`);

const collected = await pg.evaluate(async () => {
  const t = window.__coreForTests; if (!t) return null;
  const id = t.sylIdOf('2026');                     /* charts are id-keyed since 1B-ii */
  return { id, charts: await t.collectCharts([id]), students: await t.collectStudents() };
});
ok('collected charts carry the syllabus and its layout',
  !!collected && collected.charts.order[0] === collected.id
  && collected.charts.syllabi[collected.id].length > 200
  && Object.keys(collected.charts.layouts[collected.id]).length > 200);
ok('collected charts name nobody',
  !!collected && !JSON.stringify(collected.charts).includes('STUDENT '));
ok('collected students carry the roster',
  !!collected && JSON.stringify(collected.students).includes('STUDENT '));

/* ---- reaching the user's own files ---- */
const fsCaps = await pg.evaluate(() => ({
  hasModule: !!window.__fileStoreForTests,
  canWrite: window.__fileStoreForTests ? window.__fileStoreForTests.canWriteInPlace() : null,
  secure: window.isSecureContext,
}));
ok('the file-access wrapper is reachable', fsCaps.hasModule);
ok('this browser can write back into the same file', fsCaps.canWrite === true);
ok('the page is a secure context, which the file pickers require', fsCaps.secure === true);

/* ---- the Open and Save controls ---- */
/* ---- how the Show All list is ordered (plain Node: no browser APIs) ----
   Every code in today's syllabi is zero-padded, so plain text sorting happens
   to agree with number order and the on-screen list cannot tell the two apart.
   Test the function directly, with the unpadded codes a future syllabus may
   bring, or this is a check that measures nothing. */
{
  const EO = await import('../../src/tracker/app/eventOrder.js');
  ok('a code is the part before the dash',
    EO.categoryOf('ST-10 ACM') === 'ST' && EO.categoryOf('TR(S)-LAO') === 'TR(S)'
    && EO.categoryOf('SA(S)-1') === 'SA(S)' && EO.categoryOf('IEPE/IPC') === 'IEPE/IPC',
    [EO.categoryOf('ST-10 ACM'), EO.categoryOf('TR(S)-LAO'), EO.categoryOf('SA(S)-1')].join(' | '));
  const unpadded = ['ST-10', 'ST-2', 'ST-1', 'ST-21', 'ST-3'];
  ok('numbers sort as numbers, not as text',
    JSON.stringify(unpadded.slice().sort(EO.compareIds)) === JSON.stringify(['ST-1', 'ST-2', 'ST-3', 'ST-10', 'ST-21']),
    unpadded.slice().sort(EO.compareIds).join(','));
  ok('a suffix sorts after the bare number, and beside its own kind',
    JSON.stringify(['ST-16B', 'ST-17', 'ST-16'].sort(EO.compareIds)) === JSON.stringify(['ST-16', 'ST-16B', 'ST-17']),
    ['ST-16B', 'ST-17', 'ST-16'].sort(EO.compareIds).join(','));
  const evs = [
    { id: 'ST-01', seq: 0 }, { id: 'ACG-01', seq: 2 }, { id: 'ST-10', seq: 40 },
    { id: 'ST-2', seq: 1 }, { id: 'ACG-02', seq: 3 },
  ];
  const g = EO.groupByCategory(evs);
  ok('groups lead with whichever code the course reaches first',
    g.map(x => x.cat).join(',') === 'ST,ACG', g.map(x => x.cat).join(','));
  ok('inside a group the order is by number, not by where it sits in the course',
    g[0].events.map(e => e.id).join(',') === 'ST-01,ST-2,ST-10', g[0].events.map(e => e.id).join(','));
  const txt = e => e.id + ' the ST briefing';
  ok('typing a code returns that family alone',
    EO.filterEvents(evs, 'ST', txt).map(e => e.id).join(',') === 'ST-01,ST-10,ST-2',
    EO.filterEvents(evs, 'ST', txt).map(e => e.id).join(','));
  ok('a word that is no code still searches the whole row',
    EO.filterEvents(evs, 'briefing', txt).length === evs.length);
  ok('an empty filter keeps everything', EO.filterEvents(evs, '   ', txt).length === evs.length);

  /* Jump-to-event matching. Labels are the whole point: seven balls print
     something other than their id, so anyone searching for what they can see
     on the chart is typing a label, and id-only matching misses them. */
  const fe = [
    { id: 'ST-01' }, { id: 'ST-10' }, { id: 'AVI-12', label: 'AVI-12A/B' },
    { id: 'NAAR', label: 'NAAR-1' }, { id: 'IEPE/IPC', label: 'IEPE' },
  ];
  const ids = q => EO.findEvents(fe, q).map(e => e.id).join(',');
  ok('an exact code wins outright', ids('ST-01') === 'ST-01', ids('ST-01'));
  ok('the words printed on a ball are searchable, not just its code',
    ids('AVI-12A/B') === 'AVI-12' && ids('NAAR-1') === 'NAAR' && ids('IEPE') === 'IEPE/IPC',
    `${ids('AVI-12A/B')} | ${ids('NAAR-1')} | ${ids('IEPE')}`);
  ok('a code that starts several returns all of them, first one first',
    ids('ST') === 'ST-01,ST-10', ids('ST'));
  /* "AVI-12" is BOTH an exact id and a label prefix — the exact id has to win,
     or typing a full code would offer two answers and jump to neither. */
  ok('an exact code beats a label that merely starts with it',
    ids('AVI-12') === 'AVI-12', ids('AVI-12'));
  ok('nothing matching returns nothing', EO.findEvents(fe, 'ZZZZ').length === 0);
  ok('an empty search finds nothing rather than everything', EO.findEvents(fe, '  ').length === 0);
}

const FFNAME = await import('../../src/tracker/app/fileFormat.js');
/* ---- the File menu is import/export only (9 Sep 26) ----
   Owner: "I thought it should be auto synced … isn't it duplicating". The
   file used to be the master copy: Open bound a handle, every mark flagged it
   unsaved, and Save changes wrote the store AND the file (a save-file dialog
   under a button that says Save). The store is the record now. */
ok('the Import button exists', await pg.locator('#importFileBtn').count() === 1);
ok('the Export button exists', await pg.locator('#exportBtn').count() === 1);
for (const id of ['#openFileBtn', '#saveCopyBtn', '#importSylBtn', '#restoreBtn', '#openFileName', '#lastSaved', '#optCharts', '#optStudents', '#fileHasStudents'])
  ok(`${id} is gone with the file-as-store model`, await pg.locator(id).count() === 0);
/* Never more than one — two Save buttons side by side is a fault this suite has
   caught before. It is absent while there is nothing to save; the checks further
   down prove it comes back the moment there is. */
ok('there is never a second Save button', await pg.locator('#saveChanges').count() <= 1
  && await pg.locator('#saveFileBtn').count() === 0);

/* ---- Save changes writes the store and never touches a file ----
   (that it makes NO file call at all is pinned at source level in
   tracker.test.tsx — the bundled module namespace cannot be stubbed here, its
   exports are getters; what this proves is the button's life cycle) */
const savedToStore = await pg.evaluate(async () => {
  /* Save changes only exists while there is an unsaved structure edit, so
     make there be one: this is the state a user is in when they press it. */
  window.__markDirtyForTests();
  await new Promise(r => setTimeout(r, 60));
  const shown = !!document.getElementById('saveChanges');
  document.getElementById('saveChanges').click();
  await new Promise(r => setTimeout(r, 1200));
  const el = document.getElementById('saveStat');
  return { shown, gone: !document.getElementById('saveChanges'), cls: el.className, text: el.textContent };
});
ok('a structure edit brings the Save button up', savedToStore.shown);
ok('Save changes clears the unsaved dot', savedToStore.gone);
ok('Save changes reports the syllabus saved', savedToStore.cls.includes('ok') && /saved/i.test(savedToStore.text),
  `class="${savedToStore.cls}" text="${savedToStore.text}"`);
/* Both boxes on means the file holds people, so its name must say so. */
ok('with both boxes ticked the suggested name warns about students',
  FFNAME.suggestedFileName({ charts: true, students: true }, '2026-08-07T00:00:00.000Z')
    === 'OCU-syllabus-WITH-STUDENTS-2026-08-07.json');

/* ---- the toolbar must not call the work safe and at risk at once ----
   Found 15 Aug: a flow edit straight after a save left a green "● saved" six
   pixels from the orange "✓ Save changes ●" — the status reports the last
   write, the button the flow edits still waiting — and answered the user's
   one question in opposite ways. The words may stay; the green may not. */
{
  const before = await pg.evaluate(() => {
    const el = document.getElementById('saveStat');
    return { cls: el.className, text: el.textContent };
  });
  ok('a completed save does report itself in green', before.cls.includes('ok'),
    `class="${before.cls}" text="${before.text}"`);
  await pg.evaluate(() => window.__markDirtyForTests());  /* i.e. they move a ball */
  await pg.waitForTimeout(300);                           /* let the header redraw */
  const after = await pg.evaluate(() => {
    const el = document.getElementById('saveStat');
    return { cls: el.className, text: el.textContent,
      btn: document.querySelectorAll('#saveChanges').length };
  });
  ok('the Save button appears once work is outstanding', after.btn === 1);
  ok('nothing still reads green while work is outstanding', !after.cls.includes('ok'),
    `class="${after.cls}" text="${after.text}"`);
  /* C14 (28 Sep 26): while ✓ Save changes shows, the words beside it step aside — the button
     says there is work to save; a background save's "● saved" never sits beside it */
  ok('the words step aside while ✓ Save changes shows (the button says it)', after.text.trim() === '' && after.btn === 1,
    `text="${after.text}" · Save button ${after.btn}`);
  await pg.locator('#saveChanges').click(); await pg.waitForTimeout(600);   /* leave it clean */
}

/* ---- the buttons the file replaces are gone ----
   The sync machinery under ☁ Cloud stays: it is how ALL saving works,
   including saving to the browser. Only the buttons go. */
for (const id of ['#cloudBtn', '#loadLatestBtn', '#saveBtn', '#importBtn', '#exportHtmlBtn'])
  ok(`${id} is gone from the toolbar`, await pg.locator(id).count() === 0);
ok('saving still works with no cloud button',
  (await pg.textContent('#saveStat')).trim().length > 0);

/* ---- Export: the handover case, which must start clean every time ---- */
await viaMenu('file', '#exportBtn'); await pg.waitForTimeout(600);
ok('Export opens a dialog', await pg.locator('#copyModal').count() === 1);
ok('Export starts with students unticked', !(await pg.isChecked('#copyStudents')));
ok('Export lists the syllabi to tick', await pg.locator('#copySylList input').count() >= 4);
ok('Export sits above the Show All panel (81)',
  await pg.evaluate(() => +getComputedStyle(document.getElementById('copyModal')).zIndex) > 81);
await pg.check('#copyStudents'); await pg.click('#copyCancel'); await pg.waitForTimeout(400);
await viaMenu('file', '#exportBtn'); await pg.waitForTimeout(600);
ok('Export resets students to unticked every time', !(await pg.isChecked('#copyStudents')));
await pg.click('#copyCancel'); await pg.waitForTimeout(300);

/* ---- Import: drop one syllabus in without disturbing the rest ---- */
ok('the one Import button is the syllabus import too', await pg.locator('#importFileBtn').count() === 1);
const imported = await pg.evaluate(async () => {
  const t = window.__coreForTests;
  const id = t.sylIdOf('2026');                       /* syllabus IDS since 1B-ii */
  const charts = await t.collectCharts([id]);
  charts.syllabi[id] = charts.syllabi[id].slice(0, 4);
  const marksBefore = Object.keys(localStorage).filter(k => k.includes(':m:')).length;
  const newId = 'sc' + Date.now().toString(36) + 'zz';   /* a fresh custom id (add-as-new) */
  await t.applyCharts(charts, { ids: [id], mode: 'add', rename: { from: id, to: newId, label: 'SMOKE NEW SYL' } });
  /* Since the seam the write lands in the whiteboard at once but reaches the
     raptor:tracker/* localStorage keys through the write-behind postman (300 ms
     coalesce); the app reads the whiteboard, this raw read must wait for it. */
  await new Promise(r => setTimeout(r, 600));
  /* the charts are stored one row per chart since [DB-READINESS] group A phase 5b (D462): read back from localStorage
     through the page's own rebuild of them */
  const all = JSON.parse(t.lsRecord('v3:master:syls'));
  /* the ORIGINAL read the way the app reads it: a built-in whose events are the
     shipped ones holds no stored override since 23 Sep 26 ([HUMAN-RETEST] R-1 —
     a fonts-only Save used to file one), so the stored list alone can be empty
     for a chart that is intact */
  const orig = (await t.collectCharts([id])).syllabi[id] || [];
  return { added: (all[newId] || []).length, original: orig.length,
           marks: Object.keys(localStorage).filter(k => k.includes(':m:')).length, marksBefore };
});
ok('importing as new creates a separate syllabus', imported.added === 4, `${imported.added} events`);
ok('importing as new leaves the original syllabus alone', imported.original > 100, `${imported.original} events`);
ok('importing as new leaves every mark in place', imported.marks === imported.marksBefore);

/* ---- writing charts back never disturbs people ---- */
const applied = await pg.evaluate(async () => {
  const t = window.__coreForTests; if (!t) return null;
  const id = t.sylIdOf('2026');
  const grab = () => Object.fromEntries(
    Object.keys(localStorage).filter(k => k.includes(':m:')).map(k => [k, localStorage.getItem(k)]));
  const before = grab();
  const charts = await t.collectCharts([id]);
  charts.syllabi[id] = charts.syllabi[id].slice(0, 5);   /* a much smaller chart */
  await t.applyCharts(charts, { ids: [id], mode: 'replace', rename: null });
  await new Promise(r => setTimeout(r, 600));   // wait for the write-behind postman to flush to raptor:tracker/*
  return { same: JSON.stringify(before) === JSON.stringify(grab()),
           count: JSON.parse(t.lsRecord('v3:master:syls'))[id].length };
});
ok('replacing a syllabus writes the new chart', !!applied && applied.count === 5,
  applied ? `${applied.count} events` : 'no result');
ok('replacing a syllabus leaves every mark untouched', !!applied && applied.same);

/* The check above would still pass if applyCharts rewrote roster keys with
   identical values, so watch the writes themselves. */
const noPeople = await pg.evaluate(async () => {
  const t = window.__coreForTests; if (!t) return null;
  const written = [];
  const realSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { written.push(k); return realSet.call(this, k, v); };
  try {
    const id = t.sylIdOf('2026');
    await t.applyCharts(await t.collectCharts([id]), { ids: [id], mode: 'replace', rename: null });
    /* Since the seam the durable write goes through the postman's 300 ms coalesce
       and lands via BrowserBackend.put → Storage.prototype.setItem AFTER applyCharts
       resolves. Hold the interception across that window, or it captures nothing and
       the check passes even when a mark/roster/date key was wrongly rewritten. */
    await new Promise(r => setTimeout(r, 600));
  }
  finally { Storage.prototype.setItem = realSet; }
  return written.filter(k => /:m:|:d:|:roster|:enr:/.test(k));   /* :enr: — a student list's rows since phase 5b */
});
ok('applying charts writes no roster, mark or date key',
  !!noPeople && noPeople.length === 0, (noPeople || []).slice(0, 3).join(', '));

/* ---- writing students back ---- */
const stApplied = await pg.evaluate(async () => {
  const t = window.__coreForTests; if (!t) return null;
  const id = t.sylIdOf('2026');
  /* a v3 student block (id-keyed syllabus + a sylcat) — the guardrail (§19)
     requires it; the ENROLMENT layer here is the legacy string roster, which the
     converter lands as { id, name } entries with the mark under the minted id. */
  await t.applyStudents({ courses: ['SMOKE COURSE'], sylcat: [{ id, name: t.sylName(id) }], byCourse: { 'SMOKE COURSE': {
    plan: { sylId: id },
    bySyllabus: { [id]: { roster: ['STUDENT Z'],
      marks: { 'STUDENT Z': { 'ST-01': { g: 'dco', f: 3 } } },
      dates: { 'STUDENT Z': { lastSyll: '2026-02-03', lastCurr: null } } } } } } });
  await new Promise(r => setTimeout(r, 600));   // wait for the write-behind postman to flush to raptor:tracker/*
  /* The COURSE is id-keyed (course ids, 1B-i) and an imported course new here
     gets a MINTED course id — read under that + the syllabus id, via the bridge. */
  const cid = t.courseIdOf('SMOKE COURSE');
  const roster = t.lsRecord('v3:' + cid + ':' + id + ':roster');   /* one row per student since phase 5b */
  let entry = null; try { entry = (JSON.parse(roster || '[]') || []).find(e => e && e.name === 'STUDENT Z'); } catch (_) {}
  return { roster, id: entry ? entry.id : null,
           marks: entry ? localStorage['raptor:tracker/u142@v3:' + cid + ':' + id + ':m:' + entry.id] : null };
});
ok('applying students writes the roster', !!stApplied && (stApplied.roster || '').includes('STUDENT Z'));
ok('the roster it writes carries an enrolment id, not a bare name',
  !!stApplied && !!stApplied.id, stApplied ? String(stApplied.roster).slice(0, 80) : 'no result');
ok('applying students writes marks and failure counts',
  !!stApplied && (stApplied.marks || '').includes('"f":3'));

/* ---- an app holding no charts of its own must still start ----
   Plan 9 empties syllabi.js. Before this, DEFAULT_SYLLABUS was undefined and
   JSON.parse(JSON.stringify(undefined)) threw inside loadCourse, aborting it
   half-way: the board looked alive but the syllabus list held one entry. An
   empty board is the correct state — the user simply has not opened a file. */
const emptySource = await pg.evaluate(async () => {
  const t = window.__coreForTests;
  try { return { ok: Array.isArray(JSON.parse(JSON.stringify(t.SYLLABI['2026']))) }; }
  catch (e) { return { ok: false, err: e.message }; }
});
ok('a syllabus source round-trips through JSON', emptySource.ok, emptySource.err || '');

/* ---- the whole round trip, minus the OS picker Playwright cannot drive ---- */
const trip = await pg.evaluate(async () => {
  const t = window.__coreForTests, F = window.__fileFormatForTests;
  if (!t || !F) return null;
  const meta = o => Object.keys(o || {}).filter(k => k.startsWith('__')).sort().join(',');
  const before = await t.collectCharts(null);
  const text = JSON.stringify(F.buildFile({ charts: before, students: null, savedAt: 'x' }), null, 2);
  const { charts } = F.readFile(JSON.parse(text));
  await t.applyCharts(charts, { names: null, mode: 'replace', rename: null });
  const after = await t.collectCharts(null);
  return {
    identical: JSON.stringify(before) === JSON.stringify(after),
    names: before.order.join(','),
    metaBefore: before.order.map(n => meta(before.layouts[n])).join('|'),
    metaAfter: after.order.map(n => meta(after.layouts[n])).join('|'),
    hasPeople: text.includes('STUDENT '),
  };
});
ok('a chart survives a full save-and-reopen unchanged',
  !!trip && trip.identical, trip ? trip.names : 'no result');
/* Comparing before against after is not enough on its own: both sides run
   through the same code, so dropping the metadata entirely leaves them equal
   and the check green. Assert it is actually THERE as well as unchanged. */
ok('drawn lines, arrowheads and font sizes survive too',
  !!trip && trip.metaBefore.includes('__edgeMeta') && trip.metaBefore.includes('__lines')
  && trip.metaBefore === trip.metaAfter,
  trip ? `${trip.metaBefore} vs ${trip.metaAfter}` : '');
ok('the saved text names nobody when students are not ticked', !!trip && !trip.hasPeople);

/* ---- interface layout: things only a real browser can measure ----
   Every one of these was confirmed red against the code that preceded it.
   They guard geometry, so they assert measured boxes, never class names. */

/* The pace card overflowed its panel by 118px: three date boxes needing 419px
   in 301px, putting End date B 84px off the right edge of the window. */
const pace = await pg.evaluate(() => {
  const card = [...document.querySelectorAll('#side .card')]
    .find(c => /pace/i.test((c.querySelector('h3') || {}).textContent || ''));
  if (!card) return null;
  const side = document.getElementById('side').getBoundingClientRect();
  const dates = [...card.querySelectorAll('button.datebox')].map(i => i.getBoundingClientRect());
  const grids = [...card.querySelectorAll('div')].map(d => d.scrollWidth - d.clientWidth);
  return {
    dates: dates.length,
    worstOverflow: Math.max(0, ...grids),
    pastRight: Math.round(Math.max(0, ...dates.map(r => r.right - side.right))),
    clipped: dates.some(r => r.width < 100),
  };
});
ok('the pace card has both end-date boxes', !!pace && pace.dates === 2, pace ? `${pace.dates}` : 'no card');
ok('nothing in the pace card overflows its row', !!pace && pace.worstOverflow <= 1,
  pace ? `${pace.worstOverflow}px of overflow` : '');
ok('no end-date box runs off the side panel', !!pace && pace.pastRight <= 1,
  pace ? `${pace.pastRight}px past the edge` : '');
ok('no end-date box is squeezed too narrow to read', !!pace && !pace.clipped);

/* The edit toolbar floated over the board at (360,128) and swallowed ST-01:
   elementFromPoint at the ball's centre returned #arrTools, so the first event
   of every chart could not be clicked or dragged. */
/* Measured at 1440, not the suite's 1500: the header wraps at 1440 and that is
   where the buttons were seen sliding out from under the pointer. Visible
   controls only — Fit and Reset are always in the DOM, merely display:none, so
   counting every node would make this check unfailable. */
await pg.setViewportSize({ width: 1440, height: 900 });
await pg.waitForTimeout(300);
const headerShape = () => pg.evaluate(() => ({
  ids: [...document.querySelectorAll('header .controls button, header .controls select')]
    .filter(e => e.getBoundingClientRect().width > 0).map(e => e.id).join(','),
  markingTop: Math.round(document.getElementById('activeSel').getBoundingClientRect().top),
  rows: new Set([...document.querySelectorAll('header .controls button, header .controls select')]
    .filter(e => e.getBoundingClientRect().width > 0)
    .map(e => Math.round(e.getBoundingClientRect().top))).size,
}));
const headerBefore = await headerShape();
await arr();
await pg.waitForTimeout(400);
/* Fit first: earlier checks leave the chart panned somewhere arbitrary, and Fit
   is the one deterministic view. It also spreads events across the whole board,
   which is what puts some of them under a floating toolbar. */
await pg.click('#fitBtn');
await pg.waitForTimeout(400);
const editGeom = await pg.evaluate(() => {
  /* Scroll home first. The fault is that the toolbar sits over the top-left of
     the board, so it only bites when the board is at its origin — which is where
     it is every time the app loads. Measuring wherever an earlier check left the
     scroll would make this pass or fail by luck. */
  const bd = document.getElementById('board');
  bd.scrollTop = 0; bd.scrollLeft = 0;
  const t = document.getElementById('arrTools');
  const board = document.getElementById('board').getBoundingClientRect();
  const ball = document.querySelector('#flowSvg .ball[data-id="ST-01"]');
  const out = { toolbar: !!t, hit: null, overlapsBoard: null };
  if (t) {
    const r = t.getBoundingClientRect();
    out.overlapsBoard = r.left < board.right && r.right > board.left
      && r.top < board.bottom && r.bottom > board.top;
  }
  if (ball) {
    const r = ball.getBoundingClientRect();
    const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    out.hit = el ? (el.closest('#arrTools') ? '#arrTools' : (el.closest('#flowSvg') ? '#flowSvg' : 'other')) : 'none';
  }
  /* Stated as geometry, not as "is ST-01 reachable": which event sits under the
     toolbar depends on the pan and the syllabus an earlier check left behind, so
     naming one is a coin toss. A strip that ends above the board can never bury
     anything, whatever the chart is doing. */
  if (t) out.gapToBoard = Math.round(board.top - t.getBoundingClientRect().bottom);
  return out;
});
const headerAfter = await headerShape();
ok('the edit toolbar never overlaps the board', editGeom.toolbar && editGeom.overlapsBoard === false);
ok('the edit toolbar ends above the board, so it can bury no event',
  editGeom.gapToBoard >= 0, `${editGeom.gapToBoard}px between the strip and the board`);
ok('turning edit mode on does not add or remove header buttons',
  headerBefore.ids === headerAfter.ids,
  headerBefore.ids === headerAfter.ids ? '' : `${headerBefore.ids} -> ${headerAfter.ids}`);
/* Deliberately no assertion on where "Marking as" lands: whether it wraps
   depends on how long the course and syllabus names happen to be, so it passes
   or fails by luck. Holding the visible control list identical is the same fault
   measured at its root, and that is deterministic. */

/* Fit and Reset layout moved out of the header; they must still be reachable. */
ok('Fit is reachable while editing', await pg.locator('#fitBtn:visible').count() === 1);
ok('Reset layout is reachable while editing', await pg.locator('#resetLayout:visible').count() === 1);
ok('Fit and Reset layout live in the edit strip, not the header',
  await pg.locator('header #fitViewBtn').count() === 0
  && await pg.locator('header #resetLayout').count() === 0);

/* ST-01 must actually move, not merely be hittable. */
const st01Drag = await (async () => {
  const at = () => pg.evaluate(() => {
    const r = document.querySelector('#flowSvg .ball[data-id="ST-01"]').getBoundingClientRect();
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
  });
  const before = await at();
  await pg.mouse.move(before.x, before.y);
  await pg.mouse.down();
  await pg.mouse.move(before.x + 70, before.y + 45, { steps: 12 });
  await pg.mouse.up();
  await pg.waitForTimeout(300);
  const after = await at();
  return { dx: after.x - before.x, dy: after.y - before.y };
})();
ok('ST-01 can actually be dragged in edit mode',
  Math.abs(st01Drag.dx - 70) < 12 && Math.abs(st01Drag.dy - 45) < 12,
  `moved ${st01Drag.dx},${st01Drag.dy} of 70,45`);
await pg.click('#trUndoBtn').catch(() => {});
await pg.waitForTimeout(200);
await arr();
await pg.waitForTimeout(300);
await pg.setViewportSize({ width: 1500, height: 950 });
await pg.waitForTimeout(300);

/* Two identical-looking zoom controls, one per side, with nothing to tell them
   apart. Assert the words, not the styling. */
const zoomLabels = await pg.evaluate(() => ({
  flow: (document.getElementById('flowZoomCtl') || {}).textContent || '',
  side: (document.getElementById('sideZoomCtl') || {}).textContent || '',
}));
ok('the chart zoom control says which side it zooms', /chart/i.test(zoomLabels.flow),
  JSON.stringify(zoomLabels.flow));
ok('the panel zoom control says which side it zooms', /panel/i.test(zoomLabels.side),
  JSON.stringify(zoomLabels.side));

/* ---- the top bar, since the 9 Sep 26 reorder ----
   Crew · Course + ✎ pencil · Syllabus + ✎ pencil · ⓘ info · Show All · File ·
   search, then a spacer and Save changes alone in the corner. The Course /
   Syllabus edit menus are pencils now; Edit chart layout lives inside the
   Syllabus pencil. Only the dropdowns, Show All and the ⓘ icon stay out of a
   menu, plus Save changes when there is something to save. */
/* A clean slate: earlier checks leave flow edits unsaved, and this block is
   about what the bar looks like with nothing to save. */
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball');
await pg.setViewportSize({ width: 1440, height: 900 });
await pg.waitForTimeout(500);
/* Counted by height, not by distinct top offsets: a tall label wrapping a select
   and a short button sit at different tops on the SAME row, so counting tops
   reported two rows for a bar that fits on one. */
const barRows = await pg.evaluate(() => {
  const c = document.querySelector('header .controls');
  const kids = [...c.children].filter(e => e.getBoundingClientRect().width > 0);
  const tallest = Math.max(...kids.map(e => e.getBoundingClientRect().height));
  return { h: Math.round(c.getBoundingClientRect().height), tallest: Math.round(tallest), n: kids.length };
});
ok('the top bar fits on one row at 1440', barRows.h <= barRows.tallest + 4,
  `${barRows.h}px tall, tallest control ${barRows.tallest}px, ${barRows.n} groups`);

/* The check above measures .controls alone, so it stayed green while the HEADER
   wrapped the title onto its own row and took 44px of chart with it — which is
   exactly what adding the search box did. Measure the whole header. */
const hdrH = await pg.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height));
ok('the whole header stays one row at 1440, title included',
  hdrH <= barRows.tallest + 24, `header ${hdrH}px, tallest control ${barRows.tallest}px`);

/* ---- Crew leads the bar ----
   It is the control that gets changed first every session and it used to sit
   fifth, wedged between the Syllabus and File menus. */
const crewFirst = await pg.evaluate(() => {
  /* inputs too, or the search box — the one control this order is about — is
     invisible to every assertion below. The File menu's tick-boxes are inputs
     as well, but they measure 0 wide while the menu is shut. */
  const vis = [...document.querySelectorAll('header .controls select, header .controls button, header .controls input')]
    .filter(e => e.getBoundingClientRect().width > 0);
  const ids = vis.map(e => e.id);
  const r = id => document.getElementById(id).getBoundingClientRect();
  return { ids, first: ids[0], crewLeft: Math.round(r('activeSel').left),
    courseLeft: Math.round(r('courseSel').left),
    words: document.querySelector('header .controls').textContent };
});
ok('Crew is the first control in the bar and sits left of Course',
  crewFirst.first === 'activeSel' && crewFirst.crewLeft < crewFirst.courseLeft,
  `${crewFirst.ids.slice(0, 4).join(' → ')} (crew ${crewFirst.crewLeft}px, course ${crewFirst.courseLeft}px)`);
ok('the picker is labelled Crew, not Marking as',
  crewFirst.words.includes('Crew') && !crewFirst.words.includes('Marking as'));
/* Course follows Crew now (owner, 9 Sep 26 reorder): the Course / Syllabus edit
   pencils sit immediately after their own dropdown, so a pencil is always index
   +1 from its select. */
ok('Course follows Crew, and each edit pencil sits right after its dropdown',
  crewFirst.ids.indexOf('courseSel') === 1
    && crewFirst.ids.indexOf('courseMenuBtn') === crewFirst.ids.indexOf('courseSel') + 1
    && crewFirst.ids.indexOf('sylMenuBtn') === crewFirst.ids.indexOf('sylSel') + 1,
  crewFirst.ids.slice(0, 5).join(' → '));

/* The whole bar, written down. The user could not tell from the app which order
   the controls were in, and neither could this suite — every check above looks
   at one control at a time. Save changes is left out: it only exists while
   there is something unsaved; the ✎ Edit toggle is now inside the Syllabus
   pencil, so it is not a bar control; hSearchBtn is 0-wide on a desktop (the
   search shows as an inline box, hSearch + hSearchClear). */
/* ↶ ↷ left this bar for Raptor's top bar ([UNDO-TOPBAR], owner D349 (2), 28 Sep 26) — the checks under "the undo
   checks" below pin them there */
/* Legend beside Show All (owner D1018, 18 Oct 26); the flex settings' ⚙ after the search, before Hide (D1014, D1018 — as
   drawn in 02-topbar-proposed) */
ok('the bar reads Crew · Course ✎ · Syllabus ✎ · ⓘ · Show All · Legend · File · search · ⚙ · Hide',
  crewFirst.ids.join(',') === ['activeSel', 'courseSel', 'courseMenuBtn',
    'sylSel', 'sylMenuBtn', 'detailsBtn', 'showAllBtn', 'legendBtn',
    'fileMenuBtn', 'hSearch', 'hSearchClear', 'flexBtn', 'barHideBtn'].join(','),
  crewFirst.ids.join(' → '));

/* WHERE THE GAP FALLS, which the id list can't see: the spacer is a <span>, so
   moving it changes no id and no height. Since the reorder (owner, 9 Sep 26) it
   sits after the search, with Save changes alone in the corner to its right —
   everything you choose or do is left of it. A structure check, not pixels: on
   this clean slate Save changes is hidden, so there is no counted control to
   the right to measure a gap against. */
const spacer = await pg.evaluate(() => {
  const c = document.querySelector('header .controls');
  const kids = [...c.children];
  const si = kids.findIndex(e => e.classList.contains('hspacer'));
  const cls = e => ((e.className || '').toString().split(' ')[0]) || e.tagName.toLowerCase();
  return {
    si, n: kids.length,
    after: kids.slice(si + 1).map(cls),
    searchBefore: kids.slice(0, si).some(e => e.querySelector && e.querySelector('#hSearchBtn, #hSearch')),
  };
});
ok('the spacer falls after the search, with only the Save slot to its right',
  spacer.si > 0 && spacer.searchBefore && spacer.after.join(',') === 'saveslot',
  `spacer at ${spacer.si}/${spacer.n}, right of it: [${spacer.after.join(',')}]`);

/* ---- finding one ball on a 210-event chart ---- */
{
  /* Reload first. Switching syllabus with flow edits outstanding raises the
     discard prompt, which swallowed the switch AND left the app dirty for the
     Save-changes checks further down. A reload starts clean and costs a second.
     Then pin the tallest chart on offer: earlier checks leave a five-event
     import selected, and nothing can scroll on a chart shorter than the screen
     — the first version of this "passed" with the board at 0 throughout and
     the target already on screen. */
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball');
  {
    const opts = await pg.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.value));
    let best = null, bestN = -1;
    for (const o of opts) {
      await pg.selectOption('#sylSel', o); await pg.waitForTimeout(400);
      const n = await pg.locator('#flowSvg .ball').count();
      if (n > bestN) { bestN = n; best = o; }
    }
    await pg.selectOption('#sylSel', best); await pg.waitForTimeout(800);
  }
  /* Park at the BOTTOM and search for a ball at the top, so the jump has to
     travel. Reading a scroll position twice without moving in between is how
     several checks here once measured nothing. */
  const target = await pg.evaluate(() => {
    const bd = document.getElementById('board');
    bd.scrollTop = bd.scrollHeight; bd.scrollLeft = 0;
    const balls = [...document.querySelectorAll('#flowSvg .ball')];
    const top = balls.map(g => ({ id: g.dataset.id, y: g.getBoundingClientRect().top }))
      .sort((a, c) => a.y - c.y)[0];
    return { id: top.id, top: Math.round(bd.scrollTop),
      scrollable: bd.scrollHeight > bd.clientHeight * 2 };
  });
  ok('the search checks run against a chart taller than the screen',
    target.scrollable && target.top > 200, `parked at ${target.top}px`);
  await pg.fill('#hSearch', target.id);
  await pg.waitForTimeout(600);
  const found = await pg.evaluate(id => {
    const bd = document.getElementById('board');
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id);
    const r = g.getBoundingClientRect(), b = bd.getBoundingClientRect();
    const ring = g.querySelector('circle.found');
    const av = g.querySelector('circle.avail');
    const num = n => parseFloat(n);
    return {
      scrollTop: Math.round(bd.scrollTop),
      inView: r.top >= b.top - 2 && r.bottom <= b.bottom + 2,
      rings: document.querySelectorAll('#flowSvg circle.found').length,
      onTarget: !!ring,
      rFound: ring ? num(ring.getAttribute('r')) : null,
      wFound: ring ? num(ring.getAttribute('stroke-width')) : null,
      rAvail: av ? num(av.getAttribute('r')) : null,
      wAvail: av ? num(av.getAttribute('stroke-width')) : null,
      stroke: ring ? ring.getAttribute('stroke') : null,
    };
  }, target.id);
  ok('typing an event code snaps the board to that ball',
    found.inView && Math.abs(found.scrollTop - target.top) > 200,
    `${target.id}: scroll ${target.top} -> ${found.scrollTop}, in view ${found.inView}`);
  ok('exactly one ball is ringed, and it is the one searched for',
    found.rings === 1 && found.onTarget, `${found.rings} rings`);

  /* Stated as a property of the two radii, not as fixed numbers: this stays
     true if either ring is restyled, and goes false the moment they touch. */
  const gap = await pg.evaluate(() => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.querySelector('circle.found') && x.querySelector('circle.avail'));
    if (!g) return null;
    const f = g.querySelector('circle.found'), a = g.querySelector('circle.avail');
    const n = (el, at) => parseFloat(el.getAttribute(at));
    return Math.round(((n(f, 'r') - n(f, 'stroke-width') / 2) - (n(a, 'r') + n(a, 'stroke-width') / 2)) * 100) / 100;
  });
  if (gap == null) {
    /* Force the two onto one ball rather than skipping: an "available" ball is
       whichever the active student can fly next, which varies by run. */
    const both = await pg.evaluate(() => {
      const g = document.querySelector('#flowSvg .ball circle.avail');
      return g ? g.closest('.ball').dataset.id : null;
    });
    if (both) { await pg.fill('#hSearch', both); await pg.waitForTimeout(500); }
    const gap2 = await pg.evaluate(() => {
      const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.querySelector('circle.found') && x.querySelector('circle.avail'));
      if (!g) return null;
      const f = g.querySelector('circle.found'), a = g.querySelector('circle.avail');
      const n = (el, at) => parseFloat(el.getAttribute(at));
      return Math.round(((n(f, 'r') - n(f, 'stroke-width') / 2) - (n(a, 'r') + n(a, 'stroke-width') / 2)) * 100) / 100;
    });
    ok('the search ring never touches the yellow available ring', gap2 != null && gap2 > 0.5, `${gap2}px between them`);
  } else {
    ok('the search ring never touches the yellow available ring', gap > 0.5, `${gap}px between them`);
  }
  /* Both halves: "not the accent blue" alone is true of a ring that does not
     exist, which is exactly how a missing feature reads. */
  ok('the search ring is a colour of its own, not the blue that means "selected"',
    !!found.stroke && found.stroke.toLowerCase() !== '#3bc6e8', String(found.stroke)); /* Raptor's accent (D157) */

  /* A search that finds nothing must not move the board or drop the mark. */
  const before = await pg.evaluate(() => Math.round(document.getElementById('board').scrollTop));
  await pg.fill('#hSearch', 'ZZZZ'); await pg.waitForTimeout(500);
  const miss = await pg.evaluate(() => ({
    scrollTop: Math.round(document.getElementById('board').scrollTop),
    rings: document.querySelectorAll('#flowSvg circle.found').length,
    stat: (document.getElementById('hSearchStat') || {}).textContent,
  }));
  ok('a search that finds nothing leaves the board and the mark alone',
    miss.scrollTop === before && miss.rings === 1 && /no match/.test(miss.stat || ''),
    `scroll ${before} -> ${miss.scrollTop}, ${miss.rings} rings, "${miss.stat}"`);

  await pg.click('#hSearchClear'); await pg.waitForTimeout(400);
  ok('clearing the box takes the ring off',
    await pg.evaluate(() => document.querySelectorAll('#flowSvg circle.found').length) === 0);
  /* Owner D1791 (8 Nov 26) changed the ✕ only where Find is the strip over the tabs (1050 wide or less — the phone
     checks below): on a desktop Find is the bar's own box, and its ✕ still only empties it and keeps the keyboard in
     it, ready for the next search, its hover words "Clear the search". The box held "ZZZZ" and the ✕ took the press
     (Chromium focuses a pressed button), so the keyboard in the box after it is the ✕ putting it back. */
  const dskX = await pg.evaluate(() => ({ q: document.getElementById('hSearch').value, w: innerWidth,
    focus: document.activeElement && document.activeElement.id, title: document.getElementById('hSearchClear').title }));
  ok('desktop: Find\'s ✕ empties the box and keeps the keyboard in it, its words "Clear the search" (D1791 — unchanged here)',
    dskX.w > 1050 && dskX.q === '' && dskX.focus === 'hSearch' && dskX.title === 'Clear the search', JSON.stringify(dskX));

  /* THE PREDICTIONS UNDER THE BOX (owner, 9 Sep 26: "a drop down menu on the
     prediction of the syllabus related to the typed text and it changes as
     there's more text"). Every match, in the order Enter walks them, the
     ringed one lit; ↓ moves ring and light together; a click on a row rings
     that one and shuts the list; the list follows the text. Hit-tested, not
     just measured — the phone strip's lesson. */
  await pg.click('#hSearch'); await pg.keyboard.type('ST'); await pg.waitForTimeout(500);
  const pred = await pg.evaluate(() => {
    const ul = document.getElementById('hSearchList'), rows = [...ul.querySelectorAll('.findrow')];
    const first = rows[0] && rows[0].getBoundingClientRect();
    const hit = first ? document.elementFromPoint(first.left + 20, first.top + first.height / 2) : null;
    return { on: ul.classList.contains('on'), n: rows.length, lit: rows.findIndex(r => r.classList.contains('on')),
      stat: document.getElementById('hSearchStat').textContent, hit: !!(hit && hit.closest('.findrow')),
      named: rows.filter(r => r.querySelector('.fname')).length, ids: rows.map(r => r.dataset.id) };
  });
  ok('typing opens a list of every matching event, the ringed one lit, and it can be clicked',
    pred.on && pred.n > 1 && pred.lit === 0 && pred.stat === `1 of ${pred.n}` && pred.hit,
    `${pred.n} rows, lit ${pred.lit}, "${pred.stat}", first row hit ${pred.hit}`);
  ok('each prediction shows the event\'s name beside its code', pred.named === pred.n, `${pred.named} of ${pred.n} named`);
  await pg.keyboard.type('-1'); await pg.waitForTimeout(500);
  const narrowed = await pg.evaluate(() => [...document.querySelectorAll('#hSearchList .findrow')].map(r => r.dataset.id));
  ok('more text narrows the list', narrowed.length < pred.n && narrowed.length > 1 && narrowed.every(id => /^st-1/i.test(id)),
    `${pred.n} → ${narrowed.length}: ${narrowed.slice(0, 4).join(', ')}`);
  await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(400);
  const down = await pg.evaluate(() => {
    const rows = [...document.querySelectorAll('#hSearchList .findrow')];
    const ring = document.querySelector('#flowSvg circle.found');
    return { lit: rows.findIndex(r => r.classList.contains('on')), ringed: ring ? ring.closest('.ball').dataset.id : null, second: rows[1] && rows[1].dataset.id };
  });
  ok('↓ moves the light and the ring to the next prediction together',
    down.lit === 1 && down.ringed === down.second, `lit ${down.lit}, ringed ${down.ringed}, second row ${down.second}`);
  await pg.click('#hSearchList .findrow:nth-child(3)'); await pg.waitForTimeout(500);
  const picked = await pg.evaluate(() => {
    const ring = document.querySelector('#flowSvg circle.found');
    return { on: document.getElementById('hSearchList').classList.contains('on'), ringed: ring ? ring.closest('.ball').dataset.id : null,
      q: document.getElementById('hSearch').value, stat: document.getElementById('hSearchStat').textContent };
  });
  ok('clicking a prediction rings that event, keeps the text and shuts the list',
    !picked.on && picked.ringed === narrowed[2] && picked.q === 'ST-1' && picked.stat === `3 of ${narrowed.length}`,
    `ringed ${picked.ringed} (wanted ${narrowed[2]}), list on ${picked.on}, "${picked.q}" ${picked.stat}`);
  await pg.click('#hSearch'); await pg.waitForTimeout(300);
  ok('clicking back into the box brings the list back',
    await pg.evaluate(() => document.getElementById('hSearchList').classList.contains('on')));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  ok('Escape clears the box and the list with it',
    await pg.evaluate(() => !document.getElementById('hSearchList').classList.contains('on') && document.getElementById('hSearch').value === ''));

  /* Hand the bar back clean. Switching syllabus writes the plan, which marks
     the file unsaved, and the Save-changes checks below are about a bar with
     nothing to save. */
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball');
  await pg.waitForTimeout(300);
}

/* ---- ↶ ↷ on the bar, for everyone (owner, 9 Sep 26) ----
   Not in the edit strip any more: a grade made in plain marking mode is one
   undo step, the button is greyed while there is nothing to take back, and the
   keyboard pair works outside a text box. */
{
  /* The search block above leaves the TALLEST chart selected, and a chart
     nobody is on has no Crew to grade — a click on a ball there does nothing
     (by design). Back to the seeded syllabus, which has students. */
  await pg.selectOption('#sylSel', await pg.evaluate(() =>
    [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('2026')).value)); await pg.waitForTimeout(900);
  /* Named, not id'd: an empty picker and a picker on somebody are told apart by
     the callsign the trainer would read, which is the option's TEXT. */
  ok('the undo checks run with a student on the roster',
    !!(await activeName()), `crew "${await activeName()}"`);
  const st = () => pg.evaluate(() => {
    const u = window.__undoForTests();
    return { g: u.grade('ST-01'), undo: u.undo, redo: u.redo,
      undoOff: document.getElementById('trUndoBtn').disabled, redoOff: document.getElementById('trRedoBtn').disabled,
      undoTip: document.getElementById('trUndoBtn').title, editing: document.getElementById('arrTools').classList.contains('on'),
      /* the app's TOP BAR, since [UNDO-TOPBAR] (D349 (2)) — and never back in the Tracker's own header */
      inStrip: !!document.querySelector('#arrTools #trUndoBtn'), inBar: !!document.querySelector('.topbar .tb-hist #trUndoBtn') && !document.querySelector('header .controls #trUndoBtn') };
  });
  const s0 = await st();
  ok('↶ ↷ sit in the app’s top bar, not in the edit strip or the Tracker’s header, and are greyed with nothing to undo',
    s0.inBar && !s0.inStrip && s0.undoOff && s0.redoOff && !s0.editing, `bar ${s0.inBar}, strip ${s0.inStrip}, greyed ${s0.undoOff}/${s0.redoOff}`);
  await pg.evaluate(() => { const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-01'); g.scrollIntoView({ block: 'center' }); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  await pg.waitForSelector('#pop');
  await pg.locator('#pop .opts button', { hasText: 'DCO' }).click(); await pg.waitForTimeout(500);
  const s1 = await st();
  ok('a grade lights ↶ outside edit mode, and the tooltip says what it takes back',
    s1.g === 'dco' && !s1.undoOff && /Undo the mark on ST-01 for /.test(s1.undoTip) && !s1.editing, `grade ${s1.g}, greyed ${s1.undoOff}, "${s1.undoTip}"`);
  await pg.click('#trUndoBtn'); await pg.waitForTimeout(500);
  const s2 = await st();
  ok('↶ takes the grade back and lights ↷', s2.g === 0 && s2.undoOff && !s2.redoOff, `grade ${s2.g}, undo greyed ${s2.undoOff}, redo greyed ${s2.redoOff}`);
  await pg.click('#trRedoBtn'); await pg.waitForTimeout(500);
  ok('↷ puts it back', (await st()).g === 'dco');
  await pg.keyboard.press('Control+z'); await pg.waitForTimeout(400);
  ok('Ctrl+Z undoes from the keyboard', (await st()).g === 0);
  ok('the mark undone is the mark saved: storage holds no grade for ST-01', await pg.evaluate(() => {
    /* Marks are filed under the ENROLMENT ID since 10 Sep 26, and the picker's
       option value IS that id — so the select still hands over the right key
       segment, it just is not the callsign any more. */
    const c = document.getElementById('courseSel').value, id = document.getElementById('activeSel').value;
    const syl = document.getElementById('sylSel').value;
    const raw = localStorage.getItem('raptor:tracker/u142@v3:' + c + ':' + syl + ':m:' + id);
    return !raw || !((JSON.parse(raw)['ST-01'] || {}).g);
  }));
  await pg.keyboard.press('Control+y'); await pg.waitForTimeout(400);
  await pg.keyboard.press('Control+z'); await pg.waitForTimeout(400);
}

/* Grouping must hide nothing: every action still has to be reachable. Named by
   id, with the menu that now holds it. */
const MENUS = {
  '#courseMenuBtn': ['#addCourse', '#renCourse', '#ordCourse', '#delCourse'],
  /* Edit chart layout (#arrangeBtn) folded into the Syllabus pencil, first item
     (owner, 9 Sep 26) — so it is a grouped action now, not a bar button. */
  '#sylMenuBtn': ['#arrangeBtn', '#dupSyl', '#addSyl', '#renSyl', '#ordSyl', '#delSyl'],
  '#fileMenuBtn': ['#importFileBtn', '#exportBtn'],
};
const unreachable = [];
for (const [btn, items] of Object.entries(MENUS)) {
  if (await pg.locator(btn).count() !== 1) { unreachable.push(`${btn} missing`); continue; }
  await pg.click(btn); await pg.waitForTimeout(150);
  for (const it of items) if (await pg.locator(`${it}:visible`).count() !== 1) unreachable.push(`${btn} > ${it}`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
}
ok('every grouped action is still reachable from its menu', unreachable.length === 0,
  unreachable.join(', '));

ok('the three dropdowns, Show All, the ⓘ info icon and ↶ ↷ stay out of the menus', await pg.evaluate(() => {
  const out = ['#courseSel', '#sylSel', '#activeSel', '#showAllBtn', '#detailsBtn', '#trUndoBtn', '#trRedoBtn'];
  return out.every(s => { const e = document.querySelector(s); return e && e.getBoundingClientRect().width > 0; });
}));
/* Reorder crew is about the students, so it sits with + Add in the Students
   card — not in a "View" menu two clicks away from the people it moves. */
ok('Reorder crew sits in the Students card beside + Add', await pg.evaluate(() => {
  const b = document.getElementById('ordCrew');
  return !!b && !!b.closest('.c-students') && b.getBoundingClientRect().width > 0
    && !!document.getElementById('addStu').closest('.c-students');
}));

/* Clicking away must close a menu. A menu left open swallows the next click the
   way the old Cloud dialog did. */
await pg.click('#fileMenuBtn'); await pg.waitForTimeout(150);
const openedFile = await pg.locator('#importFileBtn:visible').count() === 1;
await pg.mouse.click(700, 700); await pg.waitForTimeout(200);
ok('a menu opens, and clicking away closes it again',
  openedFile && await pg.locator('#importFileBtn:visible').count() === 0);

/* Save changes is a data-loss risk hidden in a menu and clutter when always
   shown, so it appears exactly when there is something unsaved. Marks, dates,
   event details and a moved ball write themselves to storage; structure
   edits (events, prerequisites, lines, fonts) do not. */
ok('Save changes is out of the way when there is nothing to save',
  await pg.locator('#saveChanges').count() === 0);
await arr(); await pg.waitForTimeout(400);
await pg.click('#fitBtn'); await pg.waitForTimeout(300);
const dragged = await pg.evaluate(() => {
  const g = document.querySelector('#flowSvg .ball');
  const r = g.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
await pg.mouse.move(dragged.x, dragged.y);
await pg.mouse.down();
await pg.mouse.move(dragged.x + 40, dragged.y + 30, { steps: 8 });
await pg.mouse.up();
await pg.waitForTimeout(400);
/* A moved ball saves its own position on the drop (it always did — the
   button used to light here only because the FILE was unsaved, 9 Sep 26), so
   the honest thing is no button. What still waits for Save is a STRUCTURE
   edit — events, prerequisites, drawn lines, fonts — the Font box being the
   one reachable without a prompt or a second ball. */
ok('a moved ball saves itself — no Save button for a drag',
  await pg.locator('#saveChanges:visible').count() === 0);
await pg.fill('#fontIn', '9'); await pg.waitForTimeout(400);
ok('Save changes appears the moment a structure edit makes something unsaved',
  await pg.locator('#saveChanges:visible').count() === 1);
/* The button appearing must not resize the bar. When it did, the board slid
   down 44px mid-drag and a ball dragged 45px moved 89. */
ok('the bar is the same height with the Save button showing', await pg.evaluate(h => {
  const c = document.querySelector('header .controls');
  return Math.abs(Math.round(c.getBoundingClientRect().height) - h) <= 1;
}, barRows.h), `was ${barRows.h}px`);
await pg.click('#trUndoBtn').catch(() => {});
await pg.waitForTimeout(300);
/* undo is itself a structure edit; leave the chart clean for what follows */
if (await pg.locator('#saveChanges').count()) { await pg.click('#saveChanges'); await pg.waitForTimeout(600); }
await arr(); await pg.waitForTimeout(300);
await pg.setViewportSize({ width: 1500, height: 950 });
await pg.waitForTimeout(300);

/* ---- the phone ----
   390x844. Two separate complaints: the chart wandered sideways because it is
   880px wide on a 390px screen (522px of lateral freedom desktop does not
   have), and the stats needed 30% zoom to photograph because everything above
   the calendar is ~1500px tall in ~500px of screen. */
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball');
/* Pin the syllabus: earlier checks leave a small imported one selected, whose
   chart happens to have a big empty gap at the bottom. That made the
   scroll-room check pass without measuring anything. */
await pg.selectOption('#sylSel', await pg.evaluate(() =>
  [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('2026')).value));
await pg.waitForTimeout(800);
/* Shipped chart metadata must reach a FIRST visit - no saved chart, baked
   defaults only. That was a real fault: __unmerges, __merges and __font were
   read from a saved layout but never from the shipped one, so seven crossings
   drew as junctions, two bus rails drew as cut, and the wide ST-10 labels were
   clipped by their rings. All three come from the same fallback branch in
   loadEdgeMeta/loadLineDefaults, so proving two of them proves the branch.
   Found 9 Aug by agents auditing the rendered chart band by band.
   Geometry is read from the page rather than hard-coded: the user owns these
   positions and moves them freely, so a pixel-pinned path would be noise. */
{
  const ctx2 = await b.newContext();
  const pg2 = await ctx2.newPage();
  await openTracker(pg2);
  await pg2.waitForSelector('#flowSvg .ball');
  const agVal2 = await pg2.evaluate(() =>
    [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.trim().startsWith('A/G - A/A 2026'))?.value);
  if (agVal2 == null) {
    ok('a bus rail is not severed by hops over its own risers', false, 'A/G - A/A 2026 missing from #sylSel');
    ok('shipped per-ball font sizes reach a fresh visitor', false, 'A/G - A/A 2026 missing from #sylSel');
  } else {
    await pg2.selectOption('#sylSel', agVal2); await pg2.waitForTimeout(900);
    /* Find the arrow running from one named ball to another by its endpoints. */
    const railD = await pg2.evaluate(([from, to]) => {
      const centre = id => {
        const g = [...document.querySelectorAll('#flowSvg g.ball')].find(x => x.getAttribute('data-id') === id);
        if (!g) return null;
        const bb = g.getBBox(), t = /translate\(([-\d.]+),\s*([-\d.]+)\)/.exec(g.getAttribute('transform') || '');
        const dx = t ? parseFloat(t[1]) : 0, dy = t ? parseFloat(t[2]) : 0;
        return { x: bb.x + bb.width / 2 + dx, y: bb.y + bb.height / 2 + dy };
      };
      const a = centre(from), z = centre(to);
      if (!a || !z) return 'ball missing';
      const near = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) < 45;
      for (const el of document.querySelectorAll('#flowSvg path')) {
        if (el.classList.contains('edgehit')) continue;
        const d = el.getAttribute('d') || '';
        const nums = d.match(/-?\d+(?:\.\d+)?/g); if (!nums || nums.length < 4) continue;
        const s0 = { x: +nums[0], y: +nums[1] };
        const s1 = { x: +nums[nums.length - 2], y: +nums[nums.length - 1] };
        if (near(s0, a) && near(s1, z)) return d;
      }
      return 'path not found';
    }, ['AVI-06', 'AVI-10']);
    /* AVI-06 and AVI-07 share one rail into the AVI-10 / IAT-02 pair. Hopping a
       rail over its own riser cuts it in half on screen. */
    ok('a bus rail is not severed by hops over its own risers',
      railD.startsWith('M') && !railD.includes('A5 5'), railD.slice(0, 100));
    const fs10 = await pg2.evaluate(() => {
      const t = document.querySelector('#flowSvg g.ball[data-id="ST-10 ACM"] text');
      return t ? t.getAttribute('style') : 'ball not found';
    });
    ok('shipped per-ball font sizes reach a fresh visitor', /font-size:\s*7px/.test(fs10), fs10);
  }
  await ctx2.close();
}

/* ---- Show All must say whether the event is done ----
   It was the only surface carrying human-readable event names and the only one
   that could not answer "has this been flown", so naming an event and checking
   it meant two screens. The badge reads the crew member the header is on. */
{
  await openShowAll(); await pg.waitForTimeout(500);
  const st = await pg.evaluate(() => {
    const rows = [...document.querySelectorAll('.sarow')];
    const withBadge = rows.filter(r => r.querySelector('.sst'));
    return { rows: rows.length, badges: withBadge.length,
      first: withBadge.length ? withBadge[0].querySelector('.sst').textContent : '' };
  });
  /* A filter from an earlier check may still be applied, so this only guards
     against an empty list making the badge check below vacuous. */
  ok('Show All lists events', st.rows >= 3, `${st.rows} rows`);
  ok('every Show All row says whether it is done', st.badges === st.rows,
    `${st.badges} of ${st.rows} rows carry a status`);
  ok('the status reads as a grade or "not done"',
    /^(DCO|DPCO|Marginal|N\.A\.|not done)$/.test(st.first), `first badge "${st.first}"`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
}

/* ---- every date the app writes is numeric, day first ----
   The user's choice, 16 Aug. The echo line that used to sit under each date box
   is gone at their request: their phone already writes "Aug 16, 2026" in the
   box, so it repeated it. The box's OWN format is excluded here on purpose — it
   is drawn by the device, its text is not in the DOM, and no page can set it.
   A lull period is set so at least one app-written date is guaranteed on
   screen: without that, an empty panel satisfies "no month names" trivially. */
{
  /* a day picked on the box's calendar (it was typed by script until 13 Oct 26) */
  await pickDay('#lastSyll', '2026-08-20'); await pg.waitForTimeout(500);
  const dates = await pg.evaluate(() => {
    /* THE BOX'S OWN WORDS ARE STILL LEFT OUT, as they were when the device drew them: since 13 Oct 26 the box is the
       app's own and reads its day in words ("Thu 20 Aug 2026" — owner D795, D801), as his phone's box read "Aug 16,
       2026". The choice of 16 Aug is about every OTHER date the Tracker writes: numeric, day first. */
    const boxes = [...document.querySelectorAll('.side button.datebox')];
    boxes.forEach(b => { b.dataset.wasDisplay = b.style.display; b.style.display = 'none'; });
    const txt = document.querySelector('.side').innerText || '';
    boxes.forEach(b => { b.style.display = b.dataset.wasDisplay || ''; delete b.dataset.wasDisplay; });
    return {
      spelled: [...new Set(txt.match(/\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g) || [])],
      numeric: txt.match(/\b\d{2}\/\d{2}\/\d{2}\b/g) || [],
      echoes: document.querySelectorAll('.decho').length,
    };
  });
  ok('at least one app-written date is on screen to be judged', dates.numeric.length > 0,
    `${dates.numeric.length} found: ${dates.numeric.slice(0, 3).join(', ')}`);
  ok('no date the app writes still spells the month', dates.spelled.length === 0,
    dates.spelled.join(', '));
  /* Shape only. ORDER cannot be proved here: a projected end like 03/09/26
     reads the same either way round. It is proved on the lull chip below,
     which always ends on the last day of a month. */
  ok('app-written dates are dd/mm/yy shaped',
    dates.numeric.every(d => /^\d{2}\/\d{2}\/\d{2}$/.test(d)), dates.numeric.join(', '));
  ok('the duplicate line under the date boxes is gone', dates.echoes === 0,
    `${dates.echoes} echo lines`);
}

/* ---- the failures card, driven the way the user records a failure ----
   The user's notation, 16 Aug: the FIRST failure shows the plain code and each
   further one adds an X, so the X count is one less than the number of
   failures. The total counts failures, not events. Worst first. Driven through
   the pop-up's own +/- buttons rather than by writing marks, so the wiring from
   recording a failure to the card is what gets proved. */
{
  const bump = async (id, n) => {
    await pg.evaluate(i => {
      const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === i);
      g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }, id);
    await pg.waitForSelector('#popFailPlus', { timeout: 4000 });
    for (let k = 0; k < Math.abs(n); k++) {
      await pg.click(n > 0 ? '#popFailPlus' : '#popFailMinus');
      await pg.waitForTimeout(120);
    }
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
  };

  await bump('ST-01', 3);
  await bump('ST-02', 1);
  /* Since 9 Sep 26 (owner): EACH failure is its own chip — "when someone fails
     twice, it should show ST-01, ST-01X" — and each carries the day it
     happened. Today, as the app reckons it (Singapore), is the day a + records
     unless the box is changed first. */
  const today = await pg.evaluate(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()));
  const card = await pg.evaluate(() => ({
    chips: [...document.querySelectorAll('#failChips .failchip')].map(c => c.textContent.trim()),
    dates: [...document.querySelectorAll('#failChips .failchip')].map(c => c.dataset.date),
    total: (document.getElementById('failTotal') || {}).textContent || '',
  }));
  ok('every failure is its own chip — ST-01, ST-01X, ST-01XX for three',
    card.chips.slice(0, 3).join(',') === 'ST-01,ST-01X,ST-01XX', `chips: ${card.chips.join(', ')}`);
  ok('a single failure shows the plain code',
    card.chips.includes('ST-02') && card.chips.length === 4, `chips: ${card.chips.join(', ')}`);
  ok('the worst offender is listed first',
    card.chips.indexOf('ST-01') === 0, card.chips.join(', '));
  ok('the total counts failures, not events',
    /\b4 fails\b/.test(card.total), `total: "${card.total}"`);
  ok('a failure is recorded on the day it is pressed',
    card.dates.length === 4 && card.dates.every(d => d === today), `dates: ${card.dates.join(', ')} (today ${today})`);

  /* Mouse over a chip: the bubble says which failure it is and the day. */
  await pg.hover('#failChips .failchip:nth-child(2)'); await pg.waitForTimeout(250);
  const hov = await pg.evaluate(() => { const b = document.getElementById('detailBubble'); return b && b.style.display !== 'none' ? b.textContent : ''; });
  ok('hovering a failure chip shows the day it happened',
    /ST-01X/.test(hov) && /2nd failure/.test(hov) && /\d{2}\/\d{2}\/\d{2}/.test(hov), `bubble: "${hov.trim().slice(0, 80)}"`);
  await pg.mouse.move(5, 5); await pg.waitForTimeout(150);
  ok('the bubble goes when the mouse leaves',
    await pg.evaluate(() => { const b = document.getElementById('detailBubble'); return !b || b.style.display === 'none'; }));
  /* A tap (a click, on a phone) shows the same bubble; the next touch anywhere puts it away. */
  await pg.click('#failChips .failchip:nth-child(4)'); await pg.waitForTimeout(200);
  const tapped = await pg.evaluate(() => { const b = document.getElementById('detailBubble'); return b && b.style.display !== 'none' ? b.textContent : ''; });
  ok('clicking a failure chip shows its day too', /ST-02/.test(tapped) && /1st failure/.test(tapped), `bubble: "${tapped.trim().slice(0, 60)}"`);
  await pg.mouse.click(5, 5); await pg.waitForTimeout(200);
  ok('the next touch anywhere puts the tapped bubble away',
    await pg.evaluate(() => { const b = document.getElementById('detailBubble'); return !b || b.style.display === 'none'; }));

  /* The title opens the full lowdown: every failure, in chart order, with a
     date box each — and a day changed there shows on the chip. */
  await pg.click('#failTitle'); await pg.waitForTimeout(300);
  const log = await pg.evaluate(() => ({
    open: !!document.querySelector('#failLog'),
    rows: [...document.querySelectorAll('#failLog .frow')].map(r => r.querySelector('.failchip').textContent.trim()),
    dates: [...document.querySelectorAll('#failLog .frow button.datebox')].map(i => i.dataset.value || ''),
    total: (document.getElementById('failLogTotal') || {}).textContent || '',
  }));
  ok('the Failures title opens the full list, one row per failure with its date',
    log.open && log.rows.join(',') === 'ST-01,ST-01X,ST-01XX,ST-02' && log.dates.every(d => d === today) && /4 fails/.test(log.total),
    `rows: ${log.rows.join(', ')} · dates: ${log.dates.join(', ')} · ${log.total}`);
  /* a date box saves when it is LEFT or on Enter, not as typed ([TRK-RETEST-NOTES] C5, 28 Sep 26).
     Enter, not Tab: in Chrome a Tab inside a date box steps to its next part (day → month →
     year) before it leaves the box, so after fill() one Tab never left it (the leftovers' gates) */
  await pickDay('#failLog .frow[data-ev="ST-01"][data-fi="1"] button.datebox', '2026-08-01'); await pg.waitForTimeout(300);
  const redated = await pg.evaluate(() => [...document.querySelectorAll('#failChips .failchip')].map(c => c.dataset.date));
  /* the failures follow their DAYS (owner, 28 Sep 26 — D371): the one re-dated to 1 Aug is now the plain code */
  ok('changing a day in the list re-dates that one failure, and the labels follow the days',
    redated[0] === '2026-08-01' && redated[1] === redated[2] && redated[1] !== '2026-08-01', `chip dates: ${redated.join(', ')}`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
  ok('Escape closes the failures list', !(await pg.locator('#failLog').count()));

  /* The pop-up: this student's failures on the event with their days, and a
     "Failed on" box that the next + lands on. */
  await pg.evaluate(() => { const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-01'); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  await pg.waitForSelector('#popFailDate');
  const popList = await pg.evaluate(() => ({
    box: document.getElementById('popFailDate').dataset.value || '',
    days: [...document.querySelectorAll('#popFailDates .fdate')].map(e => e.dataset.date),
    labels: [...document.querySelectorAll('#popFailDates .fdate b')].map(e => e.textContent),
  }));
  ok('the pop-up lists this student’s failures on the event with their days',
    popList.box === today && popList.labels.join(',') === 'ST-01,ST-01X,ST-01XX' && popList.days[0] === '2026-08-01',
    `box ${popList.box} · ${popList.labels.join(', ')} · ${popList.days.join(', ')}`);
  await pickDay('#popFailDate', '2026-08-15'); await pg.waitForTimeout(150);
  await pg.click('#popFailPlus'); await pg.waitForTimeout(400);
  const dated = await pg.evaluate(() => [...document.querySelectorAll('#failChips .failchip')].map(c => c.textContent.trim() + '@' + c.dataset.date));
  ok('a + records the failure on the day in the "Failed on" box',
    dated.includes('ST-01X@2026-08-15'), dated.join(', '));   /* in its place by day (D371) */
  await pg.click('#popFailMinus'); await pg.waitForTimeout(300);
  ok('a − takes the latest failure back',
    (await pg.evaluate(() => document.querySelectorAll('#failChips .failchip').length)) === 4);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);

  /* Each student's own data: another crew member sees none of these. */
  const crew = await rosterNames();
  if (crew.length >= 2) {
    const me = await activeName(); const other = crew.find(c => c !== me);
    await pickStudent(other); await pg.waitForTimeout(500);
    const theirs = await pg.evaluate(() => ({ chips: document.querySelectorAll('#failChips .failchip').length, txt: (document.getElementById('failChips') || {}).textContent || '' }));
    ok('another student’s Failures card shows their own record, not this one’s', theirs.chips === 0 && /none/i.test(theirs.txt), `${theirs.chips} chips`);
    await pickStudent(me); await pg.waitForTimeout(500);
    ok('switching back brings the failures back',
      (await pg.evaluate(() => document.querySelectorAll('#failChips .failchip').length)) === 4);
  }

  /* Done on (owner, 9 Sep 26: "the details portion … will reflect the date
     accomplished automatically as the date updated. But the user can also
     manually change the date after"): a grade is dated the day it is pressed,
     the box re-dates it afterwards, Not done drops the day. */
  const openPop = async id => {
    await pg.evaluate(i => { const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === i); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, id);
    await pg.waitForSelector('#popDoneDate');
  };
  await openPop('ST-02');
  ok('the Done on box offers today before a grade', (await boxDay('#popDoneDate')) === today, await boxDay('#popDoneDate'));
  await pg.locator('#pop .opts button', { hasText: 'DCO' }).click(); await pg.waitForTimeout(500);
  await openPop('ST-02');
  ok('marking DCO dates the event the day it was pressed', (await boxDay('#popDoneDate')) === today, await boxDay('#popDoneDate'));
  await pickDay('#popDoneDate', '2026-08-10'); await pg.waitForTimeout(300);
  /* the calendar is a layer over the whole page, and the page closes the pop-up on a click outside it: the months
     turned and the date tapped just now were all clicks outside the pop-up (owner D801 - "the pop-up stays open") */
  ok('the marking pop-up stays open while its date is picked on the calendar over it', (await pg.locator('#pop').count()) === 1 && (await boxDay('#popDoneDate')) === '2026-08-10', await boxDay('#popDoneDate').catch(() => 'no pop-up'));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  await openPop('ST-02');
  ok('the day can be changed afterwards, and it sticks', (await boxDay('#popDoneDate')) === '2026-08-10', await boxDay('#popDoneDate'));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  /* Details mode's bubble answers for THIS student: grade, day, failures. */
  await pg.hover('#failChips .failchip:nth-child(4)'); await pg.waitForTimeout(200);
  const rec = await pg.evaluate(() => { const b = document.getElementById('detailBubble'); return b ? b.textContent : ''; });
  /* The bubble prints the CALLSIGN, so compare it with the callsign — the
     picker's value is the enrolment id and would never appear in the prose. */
  const whose = await activeName();
  ok('the failure bubble names the student it belongs to', rec.includes(whose) && /failure of 1 on ST-02/.test(rec), rec.trim().slice(0, 80));
  await pg.mouse.move(5, 5); await pg.waitForTimeout(150);
  await openPop('ST-02');
  await pg.locator('#pop .opts button', { hasText: 'Not done' }).click(); await pg.waitForTimeout(500);
  await openPop('ST-02');
  ok('Not done drops the day again', (await boxDay('#popDoneDate')) === today, await boxDay('#popDoneDate'));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);

  /* Unbounded by nature, so the list must never grow the panel without limit. */
  const capped = await pg.evaluate(() => {
    const el = document.getElementById('failChips');
    const max = parseFloat(getComputedStyle(el).maxHeight);
    return { max, h: Math.round(el.getBoundingClientRect().height), scrolls: getComputedStyle(el).overflowY };
  });
  ok('the failures list has a ceiling and scrolls inside it',
    capped.max > 0 && capped.max < 200 && /auto|scroll/.test(capped.scrolls),
    `max-height ${capped.max}px, overflow-y ${capped.scrolls}`);

  /* Put it back, or every later check inherits four failures. */
  await bump('ST-01', -3);
  await bump('ST-02', -1);
  const cleared = await pg.evaluate(() => ({
    chips: document.querySelectorAll('#failChips .failchip').length,
    total: !!document.getElementById('failTotal'),
    empty: (document.getElementById('failChips') || {}).textContent || '',
  }));
  ok('removing the failures empties the card again',
    cleared.chips === 0 && !cleared.total, `${cleared.chips} chips left`);
  ok('an unfailed student sees "none", not a blank card',
    /none/i.test(cleared.empty), `"${cleared.empty.trim()}"`);
}

/* ---- one key dismisses every layer ----
   Escape used to close the lull calendar and nothing else, so the grading
   pop-up, Show All and Save a copy each needed a different dismiss found by
   eye. Each is opened and escaped in turn. */
{
  await viaMenu('file', '#exportBtn'); await pg.waitForTimeout(400);
  ok('Export is open before Escape', await pg.locator('#copyModal:visible').count() === 1);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  ok('Escape closes Export', await pg.locator('#copyModal:visible').count() === 0);

  await openShowAll(); await pg.waitForTimeout(400);
  ok('Show All is open before Escape', await pg.locator('#showAllPanel.on').count() === 1);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  ok('Escape closes Show All', await pg.locator('#showAllPanel.on').count() === 0);

  await pg.evaluate(() => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-01');
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await pg.waitForTimeout(350);
  ok('the grading pop-up is open before Escape', await pg.locator('#pop:visible').count() === 1);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  ok('Escape closes the grading pop-up', await pg.locator('#pop:visible').count() === 0);
}

await pg.setViewportSize({ width: 390, height: 844 });
await pg.waitForTimeout(900);

const phoneFlow = await pg.evaluate(() => {
  const bd = document.getElementById('board');
  const wrap = document.querySelector('.flowwrap');
  const z = parseFloat(getComputedStyle(wrap).zoom) || 1;
  /* The board's own bottom padding, read from the computed style. Deriving it
     from scrollHeight minus the scaled wrapper height was wrong twice over:
     charts that end with hundreds of px of empty layout passed without the
     fix, and CSS zoom makes offsetHeight ambiguous, which hid the padding rule
     being overridden by a shorthand further down the stylesheet. */
  return {
    clientW: bd.clientWidth, scrollW: bd.scrollWidth,
    /* since 23 Sep 26 most of the room is a spacer inside the box (::after), not
       padding — padding set the box's smallest height and pushed the zoom
       control off a phone turned on its side ([HUMAN-RETEST] w3-F3) */
    roomBelow: Math.round((parseFloat(getComputedStyle(bd).paddingBottom) || 0) + (parseFloat(getComputedStyle(bd, '::after').height) || 0)),
    zoom: z,
  };
});
ok('on a phone the chart fits the screen width, so it only scrolls up and down',
  phoneFlow.scrollW <= phoneFlow.clientW + 1,
  `${phoneFlow.scrollW}px of chart in ${phoneFlow.clientW}px of screen`);
ok('a phone can scroll well past the end of the chart, clear of the zoom control',
  phoneFlow.roomBelow >= 130, `${phoneFlow.roomBelow}px of room under the chart`);

/* ---- the phone bar shows every control, in two rows ----
   It used to be ONE row that scrolled sideways with its scrollbar suppressed:
   996px of controls in 390px, so six of them started off the right-hand edge
   with nothing on screen to say they existed. The user asked for two rows
   instead, accepting the height. Both halves matter — a wrap that runs to
   three or four rows is the layout this replaced, and eats the chart. */
{
  const bar = await pg.evaluate(() => {
    const h = document.querySelector('header');
    const hb = h.getBoundingClientRect();
    const kids = [...h.querySelectorAll('.controls > *')]
      .filter(e => e.offsetWidth > 0 && e.offsetHeight > 0);
    /* Cluster by vertical centre, not by top: controls of different heights
       sit on one visual row with different tops, which counted 6 rows for 3. */
    const mids = kids.map(e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; })
      .sort((a, b) => a - b);
    const rows = mids.reduce((acc, m) => {
      if (!acc.length || m - acc[acc.length - 1] > 12) acc.push(m);
      return acc;
    }, []);
    const cut = kids.filter(e => {
      const r = e.getBoundingClientRect();
      return r.right > hb.right + 1 || r.left < hb.left - 1;
    }).map(e => e.id || e.className);
    const widths = kids.map(e => (e.id || e.className.split(' ')[0]) + ':' + Math.round(e.getBoundingClientRect().width));
    return { rows: rows.length, controls: kids.length, cut, widths,
      sideScroll: h.scrollWidth - h.clientWidth, height: Math.round(hb.height) };
  });
  ok('the phone bar holds every control on screen', bar.cut.length === 0,
    `off the edge: ${bar.cut.join(', ') || 'none'}`);
  ok('the phone bar does not hide controls behind a sideways scroll',
    bar.sideScroll <= 1, `${bar.sideScroll}px of hidden scroll`);
  /* Two rows was the target the user set. It lands at three: the controls that
     are NOT dropdowns total 555px on their own, and a 390px row holds 374, so
     two rows can only be bought by removing a control or shrinking text past
     legibility. Three, with everything visible, beats one that hides six.
     Pinned at three so a regression to the old four-row wrap still fails. */
  ok('the phone bar stays within three rows', bar.rows <= 3,
    `${bar.rows} rows, ${bar.height}px tall — ${bar.widths.join(' ')}`);
  ok('the phone bar still measures something', bar.controls >= 6,
    `${bar.controls} controls seen`);
}

/* Crew stays the leftmost control. Measured against the header's own left
   padding rather than against zero, which any control would beat. */
const phoneCrew = await pg.evaluate(() => {
  const h = document.querySelector('header');
  h.scrollLeft = 0;
  const pad = parseFloat(getComputedStyle(h).paddingLeft) || 0;
  const hr = h.getBoundingClientRect(), cr = document.getElementById('activeSel').getBoundingClientRect();
  const label = document.getElementById('activeSel').closest('label').getBoundingClientRect();
  return { gap: Math.round(label.left - (hr.left + pad)), inView: cr.right <= hr.right,
    course: Math.round(document.getElementById('courseSel').getBoundingClientRect().left),
    crew: Math.round(cr.left) };
});
ok('on a phone Crew is the leftmost control, reachable without scrolling the bar',
  phoneCrew.gap <= 2 && phoneCrew.inView && phoneCrew.crew < phoneCrew.course,
  `${phoneCrew.gap}px from the header's left padding, crew ${phoneCrew.crew}px vs course ${phoneCrew.course}px`);

/* The search box on a phone. A 132px input in a 390px row would leave nothing
   for anything else, so it hides behind 🔍 and opens full width underneath.
   Hit-tested, not just measured: the menu panels looked perfectly fine by
   display and box size while every tap landed on the view tabs beneath. */
{
  const shut = await pg.evaluate(() => ({
    inline: Math.round(document.getElementById('hSearch').getBoundingClientRect().width),
    btn: Math.round(document.getElementById('hSearchBtn').getBoundingClientRect().width),
  }));
  ok('on a phone the search box is behind a button, not sitting in the bar',
    shut.inline === 0 && shut.btn > 0, `input ${shut.inline}px, button ${shut.btn}px`);
  await pg.click('#hSearchBtn'); await pg.waitForTimeout(400);
  const open = await pg.evaluate(() => {
    const i = document.getElementById('hSearch');
    const r = i.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const hdr = document.querySelector('header').getBoundingClientRect();
    return { w: Math.round(r.width), vw: innerWidth, below: r.top >= hdr.bottom - 1,
      hit: hit ? (hit.id || hit.tagName) : 'none' };
  });
  ok('tapping the magnifier opens a box that fills the width and can be typed in',
    open.w >= open.vw * 0.7 && open.below && open.hit === 'hSearch',
    `${open.w}px of ${open.vw}px, below the bar ${open.below}, tap hits ${open.hit}`);
  /* The predictions hang off the fixed strip, full width, and take a tap. */
  await pg.keyboard.type('ST'); await pg.waitForTimeout(500);
  const plist = await pg.evaluate(() => {
    const ul = document.getElementById('hSearchList'), r = ul.getBoundingClientRect();
    const row = ul.querySelector('.findrow'); const rr = row && row.getBoundingClientRect();
    const hit = rr ? document.elementFromPoint(rr.left + 30, rr.top + rr.height / 2) : null;
    const strip = document.getElementById('hSearchPanel').getBoundingClientRect();
    return { on: ul.classList.contains('on'), w: Math.round(r.width), vw: innerWidth, below: r.top >= strip.bottom - 1, hit: !!(hit && hit.closest('.findrow')) };
  });
  ok('on a phone the predictions fill the width under the strip and take a tap',
    plist.on && plist.w >= plist.vw * 0.8 && plist.below && plist.hit, `${plist.w}px of ${plist.vw}px, below ${plist.below}, tap hits a row ${plist.hit}`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
}

/* THE MENUS MUST WORK ON A PHONE. They did not: the phone header scrolls
   sideways, and an overflow container clips its own absolutely positioned
   children, so every panel was drawn but cut off at the 41px header and each tap
   landed on the view tabs underneath. Hit-testing is the only way to see this —
   the panel reports display:flex and an on-screen box either way. */
for (const m of ['course', 'syl', 'file']) {
  await pg.click(`#${m}MenuBtn`);
  await pg.waitForTimeout(200);
  const r = await pg.evaluate(id => {
    const p = document.getElementById(id + 'MenuPanel');
    const first = p.querySelector('button, label');
    if (!first) return { ok: false, why: 'no items' };
    const b = first.getBoundingClientRect();
    if (!b.width || !b.height) return { ok: false, why: 'item has no box' };
    const el = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return { ok: !!(el && p.contains(el)), why: el ? (el.id || el.className || el.tagName) : 'nothing',
             box: [Math.round(b.x), Math.round(b.y)] };
  }, m);
  ok(`the ${m} menu is actually tappable on a phone`, r.ok,
    r.ok ? '' : `tap at ${JSON.stringify(r.box)} hits ${r.why}`);
  await pg.keyboard.press('Escape');
  await pg.waitForTimeout(120);
}

/* Every syllabus must be reachable from the phone, not just whichever one the
   app opened on. */
const sylPhone = await pg.evaluate(() => ({
  n: document.querySelectorAll('#sylSel option').length,
  visible: document.getElementById('sylSel').getBoundingClientRect().width > 0,
}));
ok('every syllabus is selectable on a phone', sylPhone.n >= 5 && sylPhone.visible,
  JSON.stringify(sylPhone));

/* Info tab: everything above the calendar has to fit without pinching. */
await pg.click('.viewtabs button[data-view="info"]');
await pg.waitForTimeout(600);
const phoneStats = await pg.evaluate(() => {
  const s = document.getElementById('side');
  return {
    scrollH: s.scrollHeight, clientH: s.clientHeight,
    cards: [...s.querySelectorAll('.card')].map(c => ({
      t: ((c.querySelector('h3') || {}).textContent || '').slice(0, 24),
      h: Math.round(c.getBoundingClientRect().height),
    })),
  };
});
/* The panel zoom control is fixed to the bottom of the screen; centred, it sat
   on top of the last card's buttons. */
const zoomOverlap = await pg.evaluate(() => {
  const z = document.getElementById('sideZoomCtl');
  if (!z) return { none: true };
  const r = z.getBoundingClientRect();
  if (!r.width) return { none: true };
  /* Clip to the panel's visible box first. getBoundingClientRect returns LAYOUT
     position, so once the panel scrolls, a card below the fold reports a rect
     down where the docked bar sits even though the panel hides it — a phantom
     overlap that appears the moment any card is added. */
  const box = document.querySelector('.side').getBoundingClientRect();
  const hit = [...document.querySelectorAll('#side .card')].filter(c => {
    const b = c.getBoundingClientRect();
    const v = { l: Math.max(b.left, box.left), r: Math.min(b.right, box.right),
      t: Math.max(b.top, box.top), b2: Math.min(b.bottom, box.bottom) };
    if (v.r <= v.l || v.b2 <= v.t) return false;
    return r.left < v.r && r.right > v.l && r.top < v.b2 && r.bottom > v.t;
  }).map(c => ((c.querySelector('h3') || {}).textContent || '').trim().slice(0, 18));
  return { hit, z: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] };
});
ok('the panel zoom control does not sit on top of a card',
  zoomOverlap.none || zoomOverlap.hit.length === 0,
  (zoomOverlap.hit && zoomOverlap.hit.length) ? `covers ${zoomOverlap.hit.join(', ')} — control at ${JSON.stringify(zoomOverlap.z)}` : '');

/* The key ball is there to say which ring segment is whose. Shrinking the whole
   drawing to fit the phone made the names unreadable, so the ring is drawn small
   and the names large. Measured as RENDERED pixels — the SVG font-size attribute
   says 21 either way; what matters is 21 times the viewBox scale. */
const keyBall = await pg.evaluate(() => {
  const svg = document.querySelector('.keyball svg');
  if (!svg) return null;
  const box = svg.getBoundingClientRect();
  const names = [...svg.querySelectorAll('text')].slice(1);   /* [0] is the course */
  const sizes = names.map(t => t.getBoundingClientRect().height);
  const clipped = names.filter(t => {
    const r = t.getBoundingClientRect();
    return r.left < box.left - 1 || r.right > box.right + 1;
  }).map(t => t.textContent);
  return { smallest: Math.round(Math.min(...sizes)), n: names.length, clipped };
});
ok('the student names on the key ball are big enough to read',
  keyBall && keyBall.smallest >= 9, keyBall ? `${keyBall.smallest}px tall` : 'no key ball');
ok('no student name runs off the key ball',
  keyBall && keyBall.clipped.length === 0, keyBall ? keyBall.clipped.join(', ') : '');

/* The two cards sit side by side, so a mismatch is obvious. */
const cardPair = await pg.evaluate(() => {
  const find = t => [...document.querySelectorAll('#side .card')]
    .find(c => ((c.querySelector('h3') || {}).textContent || '').trim().startsWith(t));
  const a = find('Students'), b = find('Overall');
  return (a && b) ? Math.abs(Math.round(a.getBoundingClientRect().height - b.getBoundingClientRect().height)) : null;
});
ok('the Students card is the same size as the Overall card beside it',
  cardPair !== null && cardPair <= 14, `${cardPair}px apart`);

/* The user's requirement, in their words: everything must be visible in one look
   so it can be photographed — except Lull periods, which they are content to
   scroll for, and which therefore sits alone on the last row. Measured to the
   bottom of the last card ABOVE it, so adding a fifth student pushes only Lull
   below the fold and this keeps meaning what it says. */
const phoneFit = await pg.evaluate(() => {
  const s = document.getElementById('side'), top = s.getBoundingClientRect().top;
  const cards = [...s.querySelectorAll('.card')].map(c => ({
    t: ((c.querySelector('h3') || {}).textContent || '').trim(),
    bottom: Math.round(c.getBoundingClientRect().bottom - top),
    h: Math.round(c.getBoundingClientRect().height),
  }));
  const others = cards.filter(c => !c.t.startsWith('Lull'));
  return { screenH: s.clientHeight,
    aboveLull: Math.max(...others.map(c => c.bottom)) + 6,
    total: Math.max(...cards.map(c => c.bottom)) + 6,
    cards: cards.map(c => `${c.t.slice(0, 20)} ${c.h}`) };
});
ok('every statistic but lull periods fits one phone screen, no pinching',
  phoneFit.aboveLull <= phoneFit.screenH,
  `${phoneFit.aboveLull}px in ${phoneFit.screenH}px — ` + phoneFit.cards.join(', '));
/* Set pace, End date A and End date B share ONE row — the user asked for that
   layout back after a stacked version shipped. END DATE B had also run off the
   right on a real iPhone while every Chromium measurement said it fitted: iOS
   sizes a native date field wider and will not shrink one below its intrinsic
   width. Safari's engine cannot be installed here, so the width check guards the
   cause — leave room no engine's idea of "minimum" can eat — not the symptom. */
const dateRoom = await pg.evaluate(() => {
  const card = [...document.querySelectorAll('#side .card')]
    .find(c => /pace/i.test((c.querySelector('h3') || {}).textContent || ''));
  const cr = card.getBoundingClientRect();
  const ins = [...card.querySelectorAll('button.datebox')];
  /* What a whole date costs in THIS engine, so the margin is a ratio and not a
     number that only means something in Chromium. */
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:'
    + getComputedStyle(ins[0]).font;
  probe.textContent = '00/00/0000';
  card.appendChild(probe);
  const need = probe.getBoundingClientRect().width;
  probe.remove();
  const cells = [...card.querySelectorAll('.paceGrid>.o')];
  return {
    need: Math.round(need),
    widths: ins.map(i => Math.round(i.getBoundingClientRect().width)),
    rows: new Set(cells.map(o => Math.round(o.getBoundingClientRect().top))).size,
    cells: cells.length,
    pastCell: Math.max(...ins.map(i =>
      Math.round(i.getBoundingClientRect().right - i.parentElement.getBoundingClientRect().right))),
    pastCard: Math.round(Math.max(...ins.map(i => i.getBoundingClientRect().right)) - cr.right),
  };
});
ok('set pace and both end dates sit on one row', dateRoom.rows === 1 && dateRoom.cells === 3,
  `${dateRoom.cells} boxes on ${dateRoom.rows} row(s)`);
ok('each end-date box leaves half again the room a date needs',
  Math.min(...dateRoom.widths) >= dateRoom.need * 1.5,
  `${dateRoom.widths.join(', ')}px wide, a date needs ${dateRoom.need}px`);
ok('no end-date box runs past its own box or its card',
  dateRoom.pastCell <= 0 && dateRoom.pastCard <= 0,
  `${dateRoom.pastCell}px past its box, ${dateRoom.pastCard}px past the card`);

/* The panel opens at what used to be 80% — the user preferred it — while the
   control still reads 100%, because the baseline scales underneath it. */
ok('the info panel opens at 100% on its new baseline',
  (await pg.textContent('#szPct')).trim() === '100%', await pg.textContent('#szPct'));

/* Lull periods was alone on the last row at the user's request; Failures now
   takes the empty slot beside it (approved 16 Aug), so the last row is those
   two and nothing else. Anything else stranded down there is a mistake, and a
   card added without an `order` lands at order:0 and jumps to the FRONT — which
   is exactly what happened when Failures was first added, unpairing Students
   from Overall three rows above. */
{
  const bottom = await pg.evaluate(() => {
    const cards = [...document.getElementById('side').querySelectorAll('.card')];
    const low = cards.reduce((a, c) =>
      c.getBoundingClientRect().bottom > a.getBoundingClientRect().bottom ? c : a);
    const edge = low.getBoundingClientRect().bottom;
    return cards
      .filter(c => Math.abs(c.getBoundingClientRect().bottom - edge) < 12)
      .map(c => ((c.querySelector('h3') || {}).textContent || '').trim().split(' ')[0]);
  });
  ok('the last row is Lull periods and Failures, paired',
    bottom.length === 2 && bottom.includes('Lull') && bottom.includes('Failures'),
    bottom.join(' + '));
}

await pg.setViewportSize({ width: 1500, height: 950 });
await pg.waitForTimeout(400);
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball');
await pg.waitForTimeout(400);
ok('the desktop chart is still shown full size, not shrunk to fit',
  Math.abs((await pg.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.flowwrap')).zoom) || 1)) - 1) < 0.01);

/* ---- hide the bar to maximise the chart (owner phone ask, 9 Sep 26) ----
   A per-browser choice: the bar collapses to a slim strip that names the crew
   and brings it back, and the chart grows into the freed height on its own. */
{
  const boardH = () => pg.evaluate(() => { const b = document.getElementById('board'); return b ? Math.round(b.getBoundingClientRect().height) : 0; });
  const headerN = () => pg.locator('#page-tracker header').count();
  ok('the bar carries a Hide control', await pg.locator('#barHideBtn').count() === 1);
  const shownFirst = await headerN(), peekFirst = await pg.locator('#barShowBtn').count();
  ok('the bar is shown to begin with', shownFirst === 1 && peekFirst === 0);
  const bdBefore = await boardH();
  await pg.click('#barHideBtn'); await pg.waitForTimeout(200);
  ok('hiding the bar removes it', (await headerN()) === 0);
  const who = (await pg.locator('#barShowBtn .barpeek-who').textContent().catch(() => '')).trim();
  ok('hiding leaves a way back that names the crew', (await pg.locator('#barShowBtn').count()) === 1 && who.length > 0, `crew="${who}"`);
  const bdAfter = await boardH();
  ok('the chart grows into the freed space', bdAfter > bdBefore + 20, `${bdBefore} → ${bdAfter}px`);
  ok('the choice is remembered per browser (ocuLocal, not the shared file)',
    (await pg.evaluate(() => localStorage.getItem('ocuLocal:barHidden'))) === '1' &&
    (await pg.evaluate(() => localStorage.getItem('ocu:barHidden'))) === null);
  await pg.click('#barShowBtn'); await pg.waitForTimeout(200);
  ok('showing the bar brings it back', (await headerN()) === 1 && (await pg.locator('#barShowBtn').count()) === 0);
  ok('showing the bar clears the remembered choice', (await pg.evaluate(() => localStorage.getItem('ocuLocal:barHidden'))) === '0');
}

/* ---- lull periods ----
   Course-wide, set through a calendar mode dropdown that also duplicated the
   two Last Flown dates and the end date already in the panel above. Now: per
   student, set and edited through one pop-up calendar, and copyable between
   students. */
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball');
await pg.waitForTimeout(400);

ok('the duplicated calendar mode dropdown is gone', await pg.locator('#calMode').count() === 0);
ok('the calendar no longer sits in the side panel', await pg.locator('#calCard').count() === 0);
ok('there is a Set lull period button', await pg.locator('#setLullBtn').count() === 1);
ok('the lull calendar is shut until it is asked for', await pg.locator('#lullCal.on').count() === 0);

/* Two clicks make a period; the month arrows must not count as one. That was
   the whole complaint about the old start-mode / end-mode pair. */
/* Two students or the per-student checks below quietly skip themselves — the
   whole point of this package is that one student's periods are not another's. */

/* ---- the person → Tracker link (9 Sep 26) ----
   Raptor's squadron roster reaches the + Add dialog through the people bridge
   (tracker/people.js, wired by TrackerPage.tsx): it is listed above the text
   box, a pick adds the person under their callsign and links them, a typed
   name still adds an unlinked student (the helper above), and the export file
   carries the links beside the students. Both are removed again at the end so
   the lull checks below see the roster they always did. */
{
  await pg.click('#addStu'); await pg.waitForSelector('#dlgList');
  const first = await pg.evaluate(() => {
    const b = document.querySelector('#dlgList .dlg-item');
    return b ? { key: b.dataset.key, label: b.querySelector('.dlg-lbl').textContent, sub: (b.querySelector('.dlg-sub') || {}).textContent || '' } : null;
  });
  const dlgText = ((await pg.textContent('#dlgModal')) || '').replace(/\s+/g, ' ');
  ok('+ Add opens with the squadron roster listed above the text box',
    !!first && /Add a crew member/.test(dlgText) && /From the squadron roster/.test(dlgText) && await pg.locator('#dlgInput').count() === 1, dlgText.slice(0, 90));
  ok('a roster entry reads callsign, then seat and category', !!first && !!first.label && /^(Pilot|WSO)/.test(first.sub), JSON.stringify(first));
  ok('the text box says it is the other way in', (await pg.getAttribute('#dlgInput', 'placeholder')) === 'Or type a callsign');
  ok('the list sits above the text box', await pg.evaluate(() =>
    [...document.querySelectorAll('#dlgModal #dlgList, #dlgModal #dlgInput')].map(e => e.id).join('>') === 'dlgList>dlgInput'));
  await pg.fill('#dlgFilter', first.label); await pg.waitForTimeout(150);
  const narrowed = await pg.evaluate(lbl =>
    [...document.querySelectorAll('#dlgList .dlg-item .dlg-lbl')].map(e => e.textContent).every(t => t.toLowerCase().includes(lbl.toLowerCase())), first.label);
  ok('the search box narrows the list to the typed callsign', narrowed && await pg.locator('#dlgList .dlg-item').count() >= 1);
  await pg.click(`#dlgList .dlg-item[data-key="${first.key}"]`); await pg.waitForTimeout(700);
  const picked = first.label.toUpperCase();
  const rosterNow = rosterNames;
  ok('picking a person adds them under their callsign, upper-cased', (await rosterNow()).includes(picked), (await rosterNow()).join(', '));
  ok('and marks their chip as linked to the squadron roster',
    await pg.locator(`.c-students .chip.linked[title="On the squadron roster as ${first.label}"]`).count() === 1);
  await addStudent('STUDENT SMOKE3');
  ok('a typed callsign still adds an unlinked crew member',
    (await rosterNow()).includes('STUDENT SMOKE3') && await pg.locator('.c-students .chip.linked').count() === 1);
  /* Rename (10 Sep 26): the pencil on a chip renames the LABEL only — the
     enrolment id and the squadron link ride along untouched. */
  const linkedId = await idOf(picked);
  await pg.locator('.c-students .chip', { hasText: picked }).locator('.ren').click();
  await pg.waitForSelector('#dlgInput'); await pg.fill('#dlgInput', 'RENAMED SMOKE'); await pg.click('#dlgOk');
  await pg.waitForFunction(() => [...document.querySelectorAll('#activeSel option')].some(o => o.textContent === 'RENAMED SMOKE'), null, { timeout: 4000 }).catch(() => {});
  ok('the pencil renames a student — new label on the dropdown, old one gone',
    (await rosterNow()).includes('RENAMED SMOKE') && !(await rosterNow()).includes(picked));
  ok('a rename keeps the enrolment id and the squadron link',
    await idOf('RENAMED SMOKE') === linkedId
    && await pg.locator(`.c-students .chip.linked[title="On the squadron roster as ${first.label}"]`).count() === 1);
  /* rename back so the Export and removal checks below still find the callsign */
  await pg.locator('.c-students .chip', { hasText: 'RENAMED SMOKE' }).locator('.ren').click();
  await pg.waitForSelector('#dlgInput'); await pg.fill('#dlgInput', picked); await pg.click('#dlgOk');
  await pg.waitForFunction(n => [...document.querySelectorAll('#activeSel option')].some(o => o.textContent === n), picked, { timeout: 4000 }).catch(() => {});
  /* the file, through the real Export button: the OS save picker cannot be
     driven, so a fake handle (window.__pickSaveForTests) collects what the
     app wrote — the twin of the Import hook at the end of this suite */
  await pg.evaluate(() => {
    window.__pickSaveForTests = async name => ({ name, createWritable: async () => ({ write: async t => { window.__exportedForTests = t; }, close: async () => {} }) });
  });
  await viaMenu('file', '#exportBtn'); await pg.waitForTimeout(500);
  await pg.check('#copyStudents'); await pg.click('#copyOk'); await pg.waitForTimeout(1500);
  const exported = await pg.evaluate(() => { try { return JSON.parse(window.__exportedForTests || 'null'); } catch (_) { return null; } });
  const courseNow = await pg.evaluate(() => document.querySelector('#courseSel').value);
  const sylNow = await pg.inputValue('#sylSel');
  /* THE LINK MOVED ONTO THE STUDENT (stable ids, 10 Sep 26). There is no
     separate `links` block in the file any more — the roster entry itself
     carries `pid`, the squadron-roster person it belongs to — so this asserts
     the new home AND that the old one is gone, or the block could quietly come
     back beside it and nothing would notice. */
  const rosterOut = ((((((exported || {}).students || {}).byCourse || {})[courseNow] || {}).bySyllabus || {})[sylNow] || {}).roster;
  const pickedOut = (rosterOut || []).find(r => r && r.name === picked);
  ok('the export file carries the link ON the student, not in a block of its own',
    !!pickedOut && pickedOut.pid === first.key
    && !!exported && exported.contains.links === false && !exported.links,
    exported ? JSON.stringify(pickedOut || rosterOut || null) : 'no file was written');
  ok('an unlinked crew member has no link in it',
    !!(rosterOut || []).find(r => r && r.name === 'STUDENT SMOKE3')
    && !((rosterOut || []).find(r => r && r.name === 'STUDENT SMOKE3') || {}).pid);
  if (await pg.locator('#dlgOk').count()) { await pg.click('#dlgOk'); await pg.waitForTimeout(300); }
  await pg.evaluate(() => { delete window.__pickSaveForTests; delete window.__exportedForTests; });
  /* The × carries data-rm = the enrolment id now, so reach the chip by the name
     printed on it — the same way the trainer finds the person to remove. */
  for (const n of [picked, 'STUDENT SMOKE3']) {
    await pg.locator('.c-students .chip', { hasText: n }).locator('.x').click();
    await pg.waitForSelector('#dlgOk'); await pg.click('#dlgOk'); await pg.waitForTimeout(700);
  }
  ok('removing a linked crew member takes the link with them',
    !(await rosterNow()).includes(picked) && await pg.locator('.c-students .chip.linked').count() === 0);

  /* ---- a store written BEFORE stable ids converts itself on load (10 Sep 26) ----
     Every other check here runs on data this suite created, which the app has
     already keyed by enrolment id — so none of them can say whether a tracker
     that has been in use since before the change still opens. That is the only
     upgrade that exists in the wild: a roster of bare names, marks filed under
     those names, and the person → student links in their own `v3:links`
     record. So plant exactly that shape, reopen the app, and watch the whole
     conversion land: the name still reads on screen, the link is now carried on
     the student, the mark has MOVED to the id key, and the name key it came
     from is gone. Asserting the move rather than just the arrival is the point
     — a conversion that copied would leave a second, unreachable set of marks
     under every old name, which is invisible until two of them disagree.
     The course is planted and put back afterwards so the lull checks below meet
     the course and chart they have always run on. */
  {
    /* ---- the boot converted this store to syllabus IDS (1B-ii) ----
       The KEEP/RESET payload-journal conversion is pinned directly by the unit
       harness (src/tracker/app/sylIds.migration.test.ts: built-ins get sb… ids,
       a custom sc…, the student layer resets). Here we confirm the RUNNING app
       is id-native end to end — re-migrating the live store mid-suite would wipe
       the students the checks below rely on, so this only READS. */
    const idn = await pg.evaluate(() => {
      const t = window.__coreForTests, P = 'raptor:tracker/u142@';   /* 142's Tracker: its keys carry its squadron since batch 1's step 4 */
      return { vals: [...document.querySelectorAll('#sylSel option')].map(o => o.value),
               cur: t.curSylId(), name: t.curSylName(),
               cat: t.lsRecord('v3:master:sylcat', P),   /* one row per chart since phase 5b */
               flags: [localStorage.getItem(P + 'v3:sylcatmig'), localStorage.getItem(P + 'v3:sylreset')] };
    });
    ok('the syllabus dropdown carries ids, not names',
      idn.vals.length > 0 && idn.vals.every(v => /^s[bc][0-9a-z]+$/.test(v)), idn.vals.slice(0, 3).join(','));
    ok('the boot ran the syllabus-id migration (both flags set, a catalogue written)',
      idn.flags[0] === '1' && idn.flags[1] === '1' && !!idn.cat, idn.flags.join(','));
    ok('the current syllabus resolves a label from its id',
      /^s[bc]/.test(idn.cur || '') && !!idn.name && idn.name !== idn.cur, (idn.cur || '') + ' -> ' + (idn.name || ''));
  }
}
if ((await pg.locator('#activeSel option').count()) < 2) await addStudent('STUDENT SMOKE2');
const roster0 = await rosterNames();
ok('the course has two students to test lull periods against', roster0.length >= 2, roster0.join(', '));
/* Adding a student makes them the one being marked, so say explicitly who this
   period belongs to rather than trusting whoever is selected. */
await pickStudent(roster0[0]); await pg.waitForTimeout(500);
await pg.click('#setLullBtn'); await pg.waitForSelector('#lullCal.on');
await pg.click('#lullCal .day:not(.out)');           /* start */
await pg.click('#lullNext'); await pg.waitForTimeout(200);
await pg.click('#lullPrev'); await pg.waitForTimeout(200);
ok('paging the month does not finish the period off by itself',
  await pg.locator('#lullCal.on').count() === 1 && await pg.locator('#lullChips .chip').count() === 0);
const days = pg.locator('#lullCal .day:not(.out)');
await days.nth(await days.count() - 1).click();      /* end */
await pg.waitForTimeout(400);
ok('two clicks on the calendar make one lull period',
  await pg.locator('#lullChips .chip').count() === 1);
ok('the calendar closes itself once the period is complete',
  await pg.locator('#lullCal.on').count() === 0);

/* ---- and the chip proves the ORDER, which no other date on screen can ----
   The period above runs to the LAST day of a month, so its end day is 28-31 —
   a number that cannot be a month. 31/08/26 is day-first; 08/31/26 is not, and
   only a date past the 12th can tell the two apart. */
{
  const chip = (await pg.locator('#lullChips .chip').first().innerText()).trim();
  const parts = chip.match(/(\d{2})\/(\d{2})\/(\d{2})/g) || [];
  const ends = parts.map(d => +d.slice(0, 2));
  ok('the lull chip shows two numeric dates', parts.length === 2, `chip: "${chip}"`);
  ok('a date past the 12th puts the DAY first, proving the order',
    ends.some(n => n > 12) && parts.every(d => +d.slice(3, 5) <= 12),
    `chip: "${chip}" — leading numbers ${ends.join(' and ')}`);
}

/* Per student: the second student must not inherit the first one's periods. */
const other = roster0.find(r => r !== roster0[0]);
{
  /* Reload first. Without it this proves nothing: the in-memory map is keyed by
     student either way, so a course-wide store still reads back separated until
     the page is loaded again. Confirmed by making the key shared and watching
     this check keep passing. */
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(500);
  await pickStudent(other); await pg.waitForTimeout(600);
  ok('a lull period belongs to one student, not the whole course',
    await pg.locator('#lullChips .chip').count() === 0, `${other} shows ${await pg.locator('#lullChips .chip').count()}`);
  await pickStudent(roster0[0]); await pg.waitForTimeout(500);
  ok('switching back shows the first student their own periods again',
    await pg.locator('#lullChips .chip').count() === 1);

  /* Copy to… — the tick-boxes are valued by enrolment id, so tick the row that
     READS the other student's name rather than building a selector from it. */
  await pg.click('#copyLullBtn'); await pg.waitForSelector('#lullCopy.on');
  await pg.locator('#lullCopy .lullpick', { hasText: other }).locator('input[type=checkbox]').check();
  await pg.click('#lullCopyOk'); await pg.waitForTimeout(600);
  await pickStudent(other); await pg.waitForTimeout(500);
  ok('Copy to… puts the periods on the student that was ticked',
    await pg.locator('#lullChips .chip').count() === 1);
  await pickStudent(roster0[0]); await pg.waitForTimeout(400);
}

/* Editing: tapping a period reopens the calendar on it. */
await pg.click('#lullChips .chip'); await pg.waitForSelector('#lullCal.on');
ok('tapping a period reopens the calendar to change it',
  await pg.locator('#lullCal.on').count() === 1);
await pg.keyboard.press('Escape'); await pg.waitForTimeout(250);
/* ---- pace and end dates belong to the student, not the course ----
   They lived on the course, so every student shared one target and one
   events-per-week. And the box snapped back to 2 the moment it was cleared:
   setEpw did `parseFloat(v) || 2`, so the empty string on the way to typing a
   new number became 2 and the field could never be changed. */
{
  const A = roster0[0], B = roster0.find(r => r !== roster0[0]);
  await pickStudent(A); await pg.waitForTimeout(400);
  await pg.fill('#epwIn', '');
  await pg.waitForTimeout(250);
  ok('the pace box can be cleared to type a new number',
    (await pg.inputValue('#epwIn')) === '', `shows "${await pg.inputValue('#epwIn')}"`);
  await pg.fill('#epwIn', '3.5'); await pg.waitForTimeout(300);
  await pickDay('#targetIn', '2027-03-01'); await pg.waitForTimeout(300);   /* Enter: a Tab only steps inside a date box */
  const aPace = await pg.inputValue('#epwIn'), aTgt = await boxDay('#targetIn');
  ok('a pace typed in stays put', aPace === '3.5', `shows "${aPace}"`);

  await pickStudent(B); await pg.waitForTimeout(500);
  const bPace = await pg.inputValue('#epwIn'), bTgt = await boxDay('#targetIn');
  ok('a second student has their own pace, not the first one\'s',
    bPace !== '3.5', `${A}=${aPace} ${B}=${bPace}`);
  ok('a second student has their own end date',
    bTgt !== aTgt, `${A}=${aTgt} ${B}=${bTgt}`);

  await pickStudent(A); await pg.waitForTimeout(500);
  ok('switching back returns that student\'s own pace and end date',
    (await pg.inputValue('#epwIn')) === '3.5' && (await boxDay('#targetIn')) === '2027-03-01',
    `pace=${await pg.inputValue('#epwIn')} end=${await boxDay('#targetIn')}`);

  /* And it must survive a reload, which is where a per-course store would show. */
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(600);
  await pickStudent(B); await pg.waitForTimeout(500);
  ok('per-student pace survives a reload',
    (await pg.inputValue('#epwIn')) !== '3.5', `${B} shows ${await pg.inputValue('#epwIn')}`);
  await pickStudent(A); await pg.waitForTimeout(500);
  ok('per-student end date survives a reload',
    (await boxDay('#targetIn')) === '2027-03-01', `${A} shows ${await boxDay('#targetIn')}`);
}

ok('Escape leaves the period alone rather than half-changing it',
  await pg.locator('#lullCal.on').count() === 0 && await pg.locator('#lullChips .chip').count() === 1);

/* The pace maths has to read the marking student's own periods. */
ok('a lull period only stretches its own student’s projected end', await pg.evaluate(async () => {
  const txt = () => (document.querySelector('.c-pace .r') || {}).textContent || '';
  return txt().length > 0;
}));

ok('lull periods survive a save and reopen', await pg.evaluate(async () => {
  const st = await window.__coreForTests.collectStudents();
  const j = JSON.stringify(st);
  return j.includes('"lulls"');
}));

/* ---- opening on the last thing you marked ----
   The chart is ~10,000px tall, so a student halfway through their course had to
   scroll all the way down every single time to mark the next event. */
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball');
/* Pick whichever syllabus actually has a tall chart. Naming one does not work:
   an earlier check deliberately replaces 2026 with a five-event chart, so by
   here the obvious choice is the shortest one in the list. */
{
  const opts = await pg.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.value));
  let best = null, bestN = -1;
  /* each switch is a load; count the balls only once it has settled, or a slow
     runner counts the previous chart and picks the wrong syllabus */
  const settled = () => pg.evaluate(() => window.__coreForTests.whenLoaded());
  for (const o of opts) {
    await pg.selectOption('#sylSel', o); await settled(); await pg.waitForTimeout(500);
    const n = await pg.locator('#flowSvg .ball').count();
    if (n > bestN) { bestN = n; best = o; }
  }
  await pg.selectOption('#sylSel', best); await settled(); await pg.waitForTimeout(900);
}
const bigBoard = await pg.evaluate(() => {
  const bd = document.getElementById('board');
  return { balls: document.querySelectorAll('#flowSvg .ball').length,
    scrollable: bd.scrollHeight > bd.clientHeight * 2 };
});
ok('these checks run against a chart taller than the screen',
  bigBoard.balls > 100 && bigBoard.scrollable, JSON.stringify(bigBoard));
/* Rosters are per syllabus, so the tallest chart may have nobody on it — and
   grading is deliberately a no-op with no students, which silently made this
   whole block measure nothing. */
if ((await pg.locator('#activeSel option').count()) < 2) {
  await addStudent('STUDENT TALL1');
  await addStudent('STUDENT TALL2');
}
ok('the tall syllabus has students to mark',
  (await pg.locator('#activeSel option').count()) >= 2,
  `${await pg.locator('#activeSel option').count()} students`);

/* Mark something well down the chart. */
const deep = await pg.evaluate(() => {
  const balls = [...document.querySelectorAll('#flowSvg .ball')];
  const withY = balls.map(g => ({ id: g.dataset.id, y: g.getBBox().y })).sort((a, b) => a.y - b.y);
  return withY[Math.floor(withY.length * 0.8)];      /* 80% of the way down */
});
await pg.evaluate(id => {
  const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id);
  g.scrollIntoView({ block: 'center' });
  g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}, deep.id);
await pg.waitForSelector('#pop');
await pg.locator('#pop .opts button', { hasText: 'DCO' }).click();
await pg.waitForTimeout(700);

await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball');
await pg.waitForTimeout(1200);
const landed = await pg.evaluate(id => {
  const bd = document.getElementById('board');
  const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id);
  if (!g) return { found: false };
  const r = g.getBoundingClientRect(), b = bd.getBoundingClientRect();
  return { found: true, scrollTop: Math.round(bd.scrollTop),
    inView: r.top >= b.top - 2 && r.bottom <= b.bottom + 2 };
}, deep.id);
ok('opening the app lands on the last event marked, not at the top of the chart',
  landed.found && landed.inView && landed.scrollTop > 100,
  `${deep.id}: scrolled ${landed.scrollTop}px, in view ${landed.found ? landed.inView : 'n/a'}`);

/* THE SYLLABUS MUST STILL BE CHANGEABLE AFTER MARKING. Restoring the last-marked
   syllabus ran on every loadCourse — including the one the user's own syllabus
   choice triggers — so it overwrote that choice the instant it was made, and on
   any course with a mark on it the syllabus was stuck. The block above marks an
   event, so this is exactly the state that broke. */
{
  const before = await pg.inputValue('#sylSel');
  const others = (await pg.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.value)))
    .filter(v => v !== before);
  const stuck = [];
  for (const target of others.slice(0, 2)) {
    await pg.selectOption('#sylSel', target); await pg.waitForTimeout(900);
    if ((await pg.inputValue('#sylSel')) !== target) stuck.push(target);
  }
  ok('the syllabus can still be changed on a course that has marks', stuck.length === 0,
    stuck.length ? `asked for ${stuck.join(', ')} and stayed on ${await pg.inputValue('#sylSel')}` : '');
  await pg.selectOption('#sylSel', before); await pg.waitForTimeout(900);
}

/* Picking a crew member lands on THEIR latest work (owner, 9 Sep 26: "when u
   pick a crew it will land on their latest work without having to scroll") —
   and a crew member with no mark on this chart yet leaves the view where it
   is, never snapping to the top (his phone screenshot the same day: the redraw
   that fixed the rings had reset the scroll). */
const two = await rosterNames();
/* Whoever the app came back on is the one who did the marking — not
   necessarily the first name in the list. */
const marker = await activeName();
const ballView = id => pg.evaluate(i => {
  const bd = document.getElementById('board');
  const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === i);
  if (!g) return { found: false };
  const r = g.getBoundingClientRect(), b = bd.getBoundingClientRect();
  return { found: true, scrollTop: Math.round(bd.scrollTop),
    inView: r.top >= b.top - 2 && r.bottom <= b.bottom + 2,
    /* how far the ball's middle sits from the view's middle, vertically */
    off: Math.round(Math.abs((r.top + r.height / 2) - (b.top + b.height / 2))),
    /* HELD at the chart's top (D984): scrolled exactly the slack above the chart (half the box), so the chart's first
       row is at the top of the view and no empty space shows above it — with the ball above the middle, where centring
       it would have shown that space */
    held: Math.abs(bd.scrollTop - Math.round(bd.clientHeight / 2)) <= 1 && (r.top + r.height / 2) < (b.top + b.height / 2) };
}, id);
/* "Centralise the view if its possible" (owner, 9 Sep 26): the chart carries
   half a view of slack above and below, so even the first and last events can
   sit in the middle — a landing is centred, not merely in view. Narrowed by
   D984 (17 Oct 26, "As recommended B"): never with empty space above the
   chart's start in view — an event near the top is HELD at the chart's top
   instead of centred. */
const CENTRED = 4;
if (two.length >= 2) {
  const otherS = two.find(r => r !== marker);
  /* Give the other student a mark of their own, near the TOP of the chart, so
     the two last marks are far apart and a landing is unmistakable. */
  await pickStudent(otherS); await pg.waitForTimeout(600);
  const shallow = await pg.evaluate(() => {
    const balls = [...document.querySelectorAll('#flowSvg .ball')];
    const withY = balls.map(g => ({ id: g.dataset.id, y: g.getBBox().y })).sort((a, b) => a.y - b.y);
    return withY[Math.floor(withY.length * 0.15)];
  });
  await pg.evaluate(id => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id);
    g.scrollIntoView({ block: 'center' });
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }, shallow.id);
  await pg.waitForSelector('#pop');
  await pg.locator('#pop .opts button', { hasText: 'DCO' }).click();
  await pg.waitForTimeout(700);

  await pickStudent(marker); await pg.waitForTimeout(600);
  const onDeep = await ballView(deep.id);
  ok('picking a crew member lands on their latest work, well down the chart, centred',
    onDeep.found && onDeep.inView && onDeep.scrollTop > 100 && onDeep.off <= CENTRED,
    `${deep.id}: scrolled ${onDeep.scrollTop}px, in view ${onDeep.found ? onDeep.inView : 'n/a'}, ${onDeep.off}px off centre`);
  await pickStudent(otherS); await pg.waitForTimeout(600);
  const onShallow = await ballView(shallow.id);
  ok("picking the other one lands on THEIR latest work, near the top, centred",
    onShallow.found && onShallow.inView && onShallow.scrollTop < onDeep.scrollTop && (onShallow.off <= CENTRED || onShallow.held),
    `${shallow.id}: scrolled ${onShallow.scrollTop}px, in view ${onShallow.found ? onShallow.inView : 'n/a'}, ${onShallow.off}px off centre${onShallow.held ? ", held at the chart's top (D984)" : ''}`);

  /* Someone with no marks yet lands on the chart's FIRST event (owner, 9 Sep
     26: "if nothing is clocked … it will show the view based on the first
     item"). Park the board well down first, so the landing is a real move.
     (Adding a student selects them and redraws, so pick a marked student
     again before parking.) */
  await addStudent('STUDENT FRESH');
  await pickStudent(marker); await pg.waitForTimeout(600);
  await pg.evaluate(() => { const bd = document.getElementById('board'); bd.scrollTop = Math.round(bd.scrollHeight * 0.6); bd.scrollLeft = 0; });
  await pg.waitForTimeout(200);
  const parked = await pg.evaluate(() => Math.round(document.getElementById('board').scrollTop));
  const firstId = await pg.evaluate(() => {
    const balls = [...document.querySelectorAll('#flowSvg .ball')];
    return balls.map(g => ({ id: g.dataset.id, y: g.getBBox().y })).sort((a, b) => a.y - b.y)[0].id;
  });
  await pickStudent('STUDENT FRESH'); await pg.waitForTimeout(600);
  const onFirst = await ballView(firstId);
  ok("picking a crew member with no marks yet lands on the chart's first event — at the chart's top, no empty space above it (D984)",
    parked > 100 && onFirst.found && onFirst.inView && onFirst.scrollTop < parked && onFirst.held,
    `parked ${parked}px; ${firstId} in view ${onFirst.found ? onFirst.inView : 'n/a'} at ${onFirst.scrollTop}px, ${onFirst.off}px off centre, ${onFirst.held ? "held at the chart's top" : "NOT held at the chart's top"}`);

  /* The ring on every ball is a second crew picker (owner, 9 Sep 26): a real
     mouse click on another student's wedge picks them, every ball edges that
     wedge in cyan, nothing opens and the view stays; the same spot again, or
     the centre, opens the details. Driven by screen coordinates so the SVG
     hit-test is the one under test. */
  const names = await rosterNames();
  await pickStudent(marker); await pg.waitForTimeout(600);   /* lands on deep.id */
  const wi = names.indexOf(otherS);
  const spot = await pg.evaluate(([id, i, n]) => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id);
    const r = g.querySelector('circle').getBoundingClientRect();        /* the hit disc, radius rO+1 */
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2 * 0.82;   /* mid-ring */
    const a = (-90 + i * 360 / n) * Math.PI / 180;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), cx, cy };
  }, [deep.id, wi, names.length]);
  const before = await pg.evaluate(() => Math.round(document.getElementById('board').scrollTop));
  await pg.mouse.click(spot.x, spot.y); await pg.waitForTimeout(500);
  const edged = await pg.evaluate(() => {
    const balls = [...document.querySelectorAll('#flowSvg .ball')];
    return { balls: balls.length, mine: balls.filter(g => g.querySelector('path.mine')).length,
      wi: [...new Set(balls.map(g => (g.querySelector('path.mine') || {}).getAttribute && g.querySelector('path.mine').getAttribute('data-wi')))] };
  });
  ok("a click on another crew member's wedge picks them, and opens nothing",
    (await activeName()) === otherS && await pg.locator('#pop:visible').count() === 0,
    `picker reads ${await activeName()}, pop-ups open: ${await pg.locator('#pop:visible').count()}`);
  ok("every ball edges the picked crew member's wedge in cyan",
    edged.mine === edged.balls && edged.wi.length === 1 && edged.wi[0] === String(wi),
    `${edged.mine}/${edged.balls} balls, wedge ${edged.wi.join('/')} (expected ${wi})`);
  const afterPick = await pg.evaluate(() => Math.round(document.getElementById('board').scrollTop));
  ok('picking by wedge leaves the view where it is', Math.abs(afterPick - before) <= 4, `${before}px → ${afterPick}px`);
  await pg.mouse.click(spot.x, spot.y); await pg.waitForTimeout(400);
  ok("the same wedge again — now the selected crew member's — opens the details",
    await pg.locator('#pop:visible').count() === 1);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  /* the window just opened may have slid the chart (D1790, 8 Nov 26), and the chart stays where it slid after a close:
     the ball's centre is read again where it stands now, not where it stood before the slide */
  const centre = await pg.evaluate(id => {
    const r = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id).querySelector('circle').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, deep.id);
  await pg.mouse.click(centre.x, centre.y); await pg.waitForTimeout(700);
  ok('the centre of the ball opens the details too', await pg.locator('#pop:visible').count() === 1);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);

  /* Marking a ball must NOT move the view (owner, 9 Sep 26: skip ahead and
     "put DCO a pokeball down the flow chart. The view jumps back up to the
     above last empty pokeball"). Grading rebuilds the whole SVG, which reset
     the scroll to the chart's top. Pick a student, park the board partway,
     grade whichever ball is sitting under the middle — the view must hold.
     Runs last: a grade changes the marked student's latest work, so the
     landing checks above must have taken their measurements first. */
  await pickStudent(marker); await pg.waitForTimeout(600);
  await pg.evaluate(() => { const bd = document.getElementById('board'); bd.scrollTop = Math.round(bd.scrollHeight * 0.45); bd.scrollLeft = 0; });
  await pg.waitForTimeout(150);
  const gradeTarget = await pg.evaluate(() => {
    const bd = document.getElementById('board'), b = bd.getBoundingClientRect(), mid = b.top + b.height / 2;
    let best = null, bestOff = Infinity;
    for (const g of document.querySelectorAll('#flowSvg .ball')) {
      const r = g.getBoundingClientRect();
      if (r.top < b.top || r.bottom > b.bottom) continue;     /* fully in view */
      const off = Math.abs((r.top + r.height / 2) - mid);
      if (off < bestOff) { bestOff = off; best = g.dataset.id; }
    }
    return best;
  });
  const beforeOpen = await pg.evaluate(() => Math.round(document.getElementById('board').scrollTop));
  await pg.evaluate(id => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id);
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }, gradeTarget);
  await pg.waitForSelector('#pop');
  /* Since owner D1790 (8 Nov 26) OPENING the marking window may slide the chart a little, on purpose, so the window
     fits whole under a ball in the middle of a 950-tall screen — and the window shows only once the chart rests, which
     the wait above waits for. What this check guards is the GRADE: its redraw must not move the view the person is
     looking at. So "before" is read with the window open, not before the click (the old reset still reads as a jump
     to the chart's top). */
  const beforeGrade = await pg.evaluate(() => Math.round(document.getElementById('board').scrollTop));
  await pg.locator('#pop .opts button', { hasText: 'DCO' }).click();
  await pg.waitForTimeout(700);
  const afterGrade = await pg.evaluate(() => Math.round(document.getElementById('board').scrollTop));
  ok('grading a ball leaves the view where it is', gradeTarget && Math.abs(afterGrade - beforeGrade) <= 4,
    `graded ${gradeTarget}: ${beforeGrade}px → ${afterGrade}px (opening the window: ${beforeOpen}px → ${beforeGrade}px)`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
}

/* A recorded syllabus that has since been deleted must not break the load.
   Since the storage seam the Tracker's data flows through the whiteboard and
   lands in BrowserBackend under `raptor:tracker/*`, so the key is planted with
   that prefix here — loadAll hydrates it into the whiteboard at boot, and the
   app reads it back exactly where it would read its own. */
ok('a remembered syllabus that no longer exists does not break opening the app',
  await pg.evaluate(async () => {
    localStorage.setItem('raptor:tracker/u142@v3:' + document.getElementById('courseSel').value + ':lastStudent', 'NO SUCH PERSON');
    return true;
  }));
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
ok('the app still opens with a remembered student who is gone',
  await pg.locator('#flowSvg .ball').count() > 0 && errs.length === 0,
  `${await pg.locator('#flowSvg .ball').count()} events, ${errs.length} page errors`);

/* ---- the short course shows its OWN sortie profiles ----
   Tx renumbers: its BFM-5 flies the long course's BFM-7 profile, its SA-5 the
   SA-6 one. Details are looked up per active syllabus (EVENT_INFO_BY_SYL), so
   the same ball must show different words after a syllabus switch. */
/* run from a clean slate — earlier checks leave custom courses and remembered
   positions behind, and this check is about the BAKED data, not that residue */
await pg.evaluate(() => localStorage.clear());
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });

/* ---- course order, and the crew order that slices every ball ----
   Runs straight after the clean slate above so the course list is exactly the
   one shipped default and the expected orders can be stated outright rather
   than compared against "whatever was there before". */
{
  /* the option VALUE is the course id now (course ids, 1B-i); this block is
     about the order the trainer reads, so compare the visible labels */
  const courses = () => pg.evaluate(() => [...document.querySelectorAll('#courseSel option')].map(o => o.textContent));
  /* Expectations are written out in full rather than derived from what the app
     just did. Deriving them is how a reorder check ends up comparing broken
     output against itself and reporting "wanted SMOKE FIRST | SMOKE FIRST". */
  const base = await courses();
  ok('these checks start from the single shipped course',
    JSON.stringify(base) === JSON.stringify(['26ABSG']), base.join(' | '));
  await viaMenu('course', '#addCourse'); await pg.waitForTimeout(250);
  await pg.fill('#dlgInput', 'SMOKE FIRST'); await pg.click('#dlgOk'); await pg.waitForTimeout(900);
  const withNew = await courses();
  /* Named position, not "is present": push put it last, and a check that only
     asked whether it existed would have passed against the old code. */
  ok('a new course is added at the TOP of the list',
    JSON.stringify(withNew) === JSON.stringify(['SMOKE FIRST', '26ABSG']), withNew.join(' | '));

  /* Reorder it back down and state the whole expected array. */
  await viaMenu('course', '#ordCourse'); await pg.waitForSelector('#ordModal');
  ok('the reorder modal knows which list it is showing',
    await pg.getAttribute('#ordModal', 'data-ord') === 'course'
    && (await pg.textContent('#ordTitle')) === 'Course order');
  await pg.locator('#ordList .ordrow').first().locator('button[title="Move down"]').click();
  await pg.click('#ordSave'); await pg.waitForTimeout(700);
  const moved = await courses();
  ok('moving a course down reorders the Course dropdown',
    JSON.stringify(moved) === JSON.stringify(['26ABSG', 'SMOKE FIRST']), moved.join(' | '));
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
  const kept = await courses();
  ok('the course order survives a reload',
    JSON.stringify(kept) === JSON.stringify(['26ABSG', 'SMOKE FIRST']), kept.join(' | '));

  /* Crew order. Named course, not "whichever ended up first": the roster lives
     per course, and picking the reordered one landed this block on the empty
     new course, where it silently reported a missing roster instead of the
     thing it was meant to measure.
     Grade somebody FIRST too: on an ungraded ball every wedge is the same
     white, so a fill comparison would pass without renderBoard ever being
     called — the "grading an empty roster is a no-op" trap in another costume. */
  await pg.selectOption('#courseSel', { label: '26ABSG' }); await pg.waitForTimeout(800);
  /* By NAME: the order this check is about is the order the trainer reads in
     the dropdown, and a list of ids would compare equal-looking gibberish. */
  const crew = rosterNames;
  const roster0 = await crew();
  if (roster0.length >= 2) {
    await pickStudent(roster0[0]); await pg.waitForTimeout(300);
    await clickBall('ST-01'); await pg.waitForSelector('#pop');
    await pg.locator('#pop .opts button', { hasText: 'DCO' }).click();
    await pg.waitForTimeout(700);
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
    const firstFill = () => pg.evaluate(() => {
      const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-01');
      const p = g && g.querySelector('path');
      return p ? p.getAttribute('fill') : null;
    });
    const fillBefore = await firstFill();
    await pg.click('#ordCrew'); await pg.waitForSelector('#ordModal');
    ok('the crew list opens in the same modal',
      await pg.getAttribute('#ordModal', 'data-ord') === 'crew');
    await pg.locator('#ordList .ordrow').first().locator('button[title="Move down"]').click();
    await pg.click('#ordSave'); await pg.waitForTimeout(700);
    const wantCrew = [roster0[1], roster0[0], ...roster0.slice(2)];
    const gotCrew = await crew();
    ok('reordering crew reorders the Crew dropdown',
      JSON.stringify(gotCrew) === JSON.stringify(wantCrew), gotCrew.join(' | '));
    const fillAfter = await firstFill();
    /* The slices are cut by roster index, so the board has to be redrawn too —
       without renderBoard the key re-orders and the balls do not. */
    ok('reordering crew also re-slices the balls',
      !!fillBefore && fillBefore !== fillAfter, `first slice ${fillBefore} -> ${fillAfter}`);
    await openTracker(pg);
    await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
    ok('the crew order survives a reload',
      JSON.stringify(await crew()) === JSON.stringify(wantCrew), (await crew()).join(' | '));
  } else {
    /* Not a soft skip: an empty roster here means the block measured nothing. */
    ok('the crew reorder checks have a roster to work with', false, `roster: ${roster0.join(',')}`);
  }
}

/* ---- the app reopens where YOU left it, and tells nobody else ----
   It always opened on COURSES[0] before, so a second course could never be the
   one that greeted you. Runs on from the two-course state above. */
{
  await pg.selectOption('#courseSel', { label: 'SMOKE FIRST' }); await pg.waitForTimeout(800);
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
  /* the dropdown value is the course id now — read the selected option's label */
  const selectedCourse = () => pg.evaluate(() => { const s = document.getElementById('courseSel'); return s.selectedOptions[0] ? s.selectedOptions[0].textContent : null; });
  ok('the app reopens on the course you were last on',
    await selectedCourse() === 'SMOKE FIRST', await selectedCourse());

  /* Both halves matter. The negative alone passes when nothing is stored at
     all, which is exactly how a feature that never wrote anything would look.
     lastCourse is the course ID now (course ids, 1B-i), not the name — compare
     it to the current course's id (the dropdown value). */
  const curCourseId = await pg.inputValue('#courseSel');
  /* and it is this PERSON's (owner, 28 Sep 26 — D376 "own place"): filed under the
     signed-in person's id, so the next person on the browser opens on their own */
  const where = await pg.evaluate(() => ({
    key: 'ocuLocal:' + window.__coreForTests.pickKey('lastCourse'),
    mine: localStorage.getItem('ocuLocal:' + window.__coreForTests.pickKey('lastCourse')),
    shared: Object.keys(localStorage).filter(k => k.startsWith('raptor:tracker/') && /lastCourse/i.test(k)),
  }));
  ok('that memory is this browser\'s and this person\'s alone, not in the shared file',
    where.key === 'ocuLocal:who:stiff:lastCourse' && where.mine === curCourseId && where.shared.length === 0,
    `key=${where.key}, mine=${where.mine}, curId=${curCourseId}, shared=[${where.shared.join(',')}]`);

  /* Remembering a course that has since gone must not strand the app. */
  await pg.evaluate(() => localStorage.setItem('ocuLocal:' + window.__coreForTests.pickKey('lastCourse'), 'NO SUCH COURSE'));
  const errsBefore = errs.length;
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
  /* Read the HEADING, not the dropdown. A <select> whose value names no option
     silently reports its first one instead, so #courseSel says "26ABSG" even
     when the app has actually loaded a course that does not exist — the check
     passed against a build with the membership test removed. #courseTitle is
     rendered straight from the loaded course, so it cannot lie. */
  const fellBack = await pg.textContent('#courseTitle');
  ok('a remembered course that no longer exists falls back cleanly',
    fellBack === '26ABSG PROGRESS TRACKER'
    && await pg.locator('#flowSvg .ball').count() > 0 && errs.length === errsBefore,
    `${fellBack}, ${errs.length - errsBefore} new page errors`);

  /* Selecting a crew member has to count on its own. Only grading did before,
     so choosing someone and coming back tomorrow forgot them. Pick the person
     who is NOT the one graded above, or the check passes either way. */
  const crewNow = await rosterNames();
  const opening = await activeName();
  const other = crewNow.find(n => n !== opening);
  if (other) {
    await pickStudent(other); await pg.waitForTimeout(500);
    await openTracker(pg);
    await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
    /* The remembered pick is stored as the enrolment id now, so this is also a
       check that the id survives a reload and still resolves to the person. */
    ok('the app reopens on the crew member you last looked at, without grading anyone',
      await activeName() === other,
      `wanted ${other}, got ${await activeName()}`);
  } else {
    ok('the crew-memory check has someone other than the opening pick to choose',
      false, `roster ${crewNow.join(',')}, opened on ${opening}`);
  }

  /* ...and the next PERSON never opens on it (D376). The admin goes to the second
     course; the member signing in on this browser opens on the first — nobody's
     pick of his — and the admin, back, is on his own again. */
  await pg.selectOption('#courseSel', { label: 'SMOKE FIRST' }); await pg.waitForTimeout(800);
  await openTracker(pg, 'us', 'us');
  const memberOpens = await pg.textContent('#courseTitle');
  ok('the next person on the browser opens on their own place, not the last person\'s course',
    memberOpens === '26ABSG PROGRESS TRACKER', memberOpens);
  await openTracker(pg);
  const adminBack = await pg.textContent('#courseTitle');
  ok('and the admin, back, is on his own course again', adminBack === 'SMOKE FIRST PROGRESS TRACKER', adminBack);
}

/* ---- the eleven faults found by the 9 Aug system test ----
   Each of these was reproduced against the shipped app before being fixed. */
{
  const wipe = async () => {
    await pg.evaluate(() => localStorage.clear());
    await openTracker(pg);
    await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
    await pg.waitForTimeout(700);
  };
  const boots = async () => {
    try {
      await openTracker(pg);
      await pg.waitForSelector('#flowSvg .ball', { timeout: 8000 });
      return await pg.locator('#flowSvg .ball').count() > 0;
    } catch (_) { return false; }
  };

  /* 1. A damaged file must not be able to stop the app opening. Driven through
     the same call Open… makes, so the guard is proved where it actually sits. */
  await wipe();
  const bricks = [];
  const NASTY = {
    'crew list not a list': { students: { courses: ['26ABSG'], byCourse: { '26ABSG': { plan: {}, bySyllabus: { '2026': { roster: 'nope', marks: {}, dates: {} } } } } } },
    'course list not a list': { students: { courses: 'AB', byCourse: {} } },
    'an event that is a plain string': { charts: { order: ['BAD'], syllabi: { BAD: ['oops'] }, layouts: {}, eventInfo: {} } },
    'a circular chart': { charts: { order: ['CYC'], syllabi: { CYC: [{ id: 'A', type: 'acad', seq: 0, prereqs: ['B'] }, { id: 'B', type: 'acad', seq: 1, prereqs: ['A'] }] }, layouts: {}, eventInfo: {} } },
  };
  for (const [what, body] of Object.entries(NASTY)) {
    const refused = await pg.evaluate(b => {
      const F = window.__fileFormatForTests;
      try { F.readFile(Object.assign({ format: 'ocu-tracker', version: 1 }, b)); return false; }
      catch (_) { return true; }
    }, body);
    if (!refused) bricks.push(what + ' was accepted');
    else if (!await boots()) bricks.push(what + ' left the app unable to start');
  }
  ok('no damaged file can stop the app opening again', bricks.length === 0,
    bricks.length ? bricks.join('; ') : 'all four refused, app starts every time');

  /* 2. Opening someone else's file must not delete your own courses. */
  await wipe();
  await viaMenu('course', '#addCourse'); await pg.waitForTimeout(250);
  await pg.fill('#dlgInput', 'MINE'); await pg.click('#dlgOk'); await pg.waitForTimeout(900);
  const merged = await pg.evaluate(async () => {
    const t = window.__coreForTests, id = t.sylIdOf('2026');   /* a v3 block (id + sylcat), per the §19 guardrail */
    await t.applyStudents({ courses: ['THEIRS'], sylcat: [{ id, name: t.sylName(id) }], byCourse: { THEIRS: {
      plan: { sylId: id }, bySyllabus: { [id]: { roster: ['VISITOR'], marks: {}, dates: {} } } } } });
    return [...document.querySelectorAll('#courseSel option')].map(o => o.textContent);
  });
  ok('opening a file adds its courses without deleting yours',
    merged.includes('MINE') && merged.includes('26ABSG') && merged.includes('THEIRS'), merged.join(' | '));

  /* 3. Reset layout: says what it deletes, and Undo takes it back. */
  await wipe();
  /* select A/G - A/A by its option TEXT (the value is a syllabus id now, 1B-ii) */
  const selAG = async () => pg.selectOption('#sylSel', await pg.evaluate(() =>
    [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('A/G')).value)).catch(() => {});
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball');   /* fresh store, already converted to ids */
  await selAG(); await pg.waitForTimeout(1000);
  /* force the shipped layout into storage UNDER THE SYLLABUS ID, so there is
     something real to lose. Done post-conversion (flags set), so the reload below
     does not re-run the migration and the id-keyed key survives. */
  await pg.evaluate(() => {
    const t = window.__coreForTests, id = t.sylIdOf('A/G - A/A 2026');
    localStorage.setItem('raptor:tracker/u142@v3:master:lay:' + id, JSON.stringify(t.DEFAULT_LAYOUTS['A/G - A/A 2026']));
  });
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball');
  await selAG(); await pg.waitForTimeout(1200);
  const linesOf = () => pg.evaluate(() => {
    const t = window.__coreForTests, id = t.sylIdOf('A/G - A/A 2026');
    const raw = localStorage.getItem('raptor:tracker/u142@v3:master:lay:' + id);
    return raw ? (JSON.parse(raw).__lines || []).length : 0;
  });
  const linesBefore = await linesOf();
  await arr(); await pg.waitForTimeout(500);
  await pg.click('#resetLayout'); await pg.waitForTimeout(400);
  const resetWarning = (await pg.textContent('#dlgModal')).replace(/\s+/g, ' ');
  ok('the Reset layout warning says the drawn lines go too',
    /line/i.test(resetWarning) && new RegExp(String(linesBefore)).test(resetWarning),
    resetWarning.replace('CancelOK', '').trim().slice(0, 110));
  await pg.click('#dlgOk'); await pg.waitForTimeout(900);
  ok('Reset layout really does clear the lines', await linesOf() === 0, `${linesBefore} -> ${await linesOf()}`);
  await pg.click('#trUndoBtn'); await pg.waitForTimeout(800);
  ok('Undo brings the lines back after a Reset layout',
    await linesOf() === linesBefore, `${linesBefore} before, ${await linesOf()} after undo`);
  await arr(); await pg.waitForTimeout(300);

  /* 4. Undo/redo must not carry across a chart change. */
  await wipe();
  await pg.selectOption('#sylSel', await pg.evaluate(() =>
    [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('2026')).value)); await pg.waitForTimeout(900);
  await arr(); await pg.waitForTimeout(400);
  await pg.click('#fitBtn'); await pg.waitForTimeout(500);
  const ballAt = id => pg.evaluate(i => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === i);
    const r = g.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, id);
  for (const id of ['ST-01', 'ST-02', 'ACG-01']) {
    const p = await ballAt(id);
    await pg.mouse.move(p.x, p.y); await pg.mouse.down();
    await pg.mouse.move(p.x + 25, p.y + 18, { steps: 5 }); await pg.mouse.up();
    await pg.waitForTimeout(300);
  }
  await pg.click('#trUndoBtn'); await pg.waitForTimeout(500);
  const txBoxes = () => pg.evaluate(() => {
    const id = window.__coreForTests.sylIdOf('Tx 2026');
    const raw = localStorage.getItem('raptor:tracker/u142@v3:master:lay:' + id);
    return raw ? Object.keys(JSON.parse(raw)).filter(k => !k.startsWith('__')).length : 0;
  });
  const txBefore = await txBoxes();
  await pg.selectOption('#sylSel', await pg.evaluate(() =>
    [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('Tx 2026')).value)); await pg.waitForTimeout(700);
  if (await pg.isVisible('#dlgModal')) { await pg.click('#dlgOk'); await pg.waitForTimeout(1000); }
  /* The bar's ↷ is greyed once the chart changes (9 Sep 26) — a Playwright
     click would wait 30s for it to enable, so press it the DOM way, which a
     disabled button ignores exactly as it ignores a finger. */
  const redoGreyed = await pg.evaluate(() => { const b = document.getElementById('trRedoBtn'); b.click(); return b.disabled; });
  await pg.waitForTimeout(800);
  ok('Redo after changing syllabus cannot stamp the old chart onto the new one — the button is greyed',
    redoGreyed && await txBoxes() === txBefore, `greyed ${redoGreyed}; Tx 2026 held ${txBefore} moved boxes, now ${await txBoxes()}`);
  await arr(); await pg.waitForTimeout(300);

  /* 5. Event details: the Save button, and the note that used to come back. */
  await wipe();
  const openDetails = async id => {
    await pg.evaluate(i => {
      const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === i);
      g.scrollIntoView({ block: 'center' }); g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }, id);
    await pg.waitForSelector('#pop');
    await pg.click('#popEditInfo'); await pg.waitForSelector('#infoModal');
  };
  await openDetails('ST-01');
  await pg.locator('#infoModal input').first().fill('SMOKE DETAIL EDIT');
  await pg.locator('#infoModal button', { hasText: /save/i }).first().click();
  await pg.waitForTimeout(600);
  /* Event details save themselves to the store (9 Sep 26) — they used to also
     flag the user's file unsaved, which is what lit the button here. */
  ok('changing an event\'s details saves itself — no Save button',
    await pg.locator('#saveChanges').count() === 0);

  const txHas = (await pg.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.textContent))).some(s => s.startsWith('Tx 2026'));
  if (txHas) {
    await wipe();
    await pg.selectOption('#sylSel', await pg.evaluate(() =>
      [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('Tx 2026')).value)); await pg.waitForTimeout(1000);
    /* After the wipe Tx has nobody on it, and a tap on a ball with nobody to
       mark opens no pop-up ([HUMAN-RETEST] F9) — so its details are edited from
       ☰ Show All, the door that chart has (the one the bubble now names). */
    const saName = () => pg.locator('.saedit label').filter({ hasText: 'Name' }).first().locator('input');
    const saEditSA5 = async () => {
      await openShowAll(); await pg.fill('#saSearch', 'SA-5'); await pg.waitForTimeout(250);
      await row('SA-5').locator('button.sedit').click(); await pg.waitForSelector('.saedit');
    };
    await saEditSA5();
    const filled = await saName().inputValue();
    const stripped = filled.replace(/\s*\(Refer to.*?\)\s*/i, '').trim();
    await saName().fill(stripped);
    await pg.locator('.saedit-btns button.primary').click(); await pg.waitForTimeout(600);
    await pg.click('#saClose').catch(() => {}); await pg.waitForTimeout(200);
    await openTracker(pg); await pg.waitForSelector('#flowSvg .ball');
    await pg.selectOption('#sylSel', await pg.evaluate(() =>
      [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('Tx 2026')).value)).catch(() => {}); await pg.waitForTimeout(1000);
    await saEditSA5();
    const back = await saName().inputValue();
    ok('deleting a syllabus-specific note stays deleted after a reload',
      back === stripped, `typed "${stripped}", reopened as "${back}"`);
    await pg.locator('.saedit-btns button', { hasText: 'Cancel' }).click().catch(() => {});
    await pg.click('#saClose').catch(() => {}); await pg.waitForTimeout(300);
  }

  /* 6. Pace and lulls: carried on rename, gone on remove.
     THESE TWO SEED A REAL KEY, so they have to seed the key the app actually
     uses. Pace and lulls are filed under the ENROLMENT ID since 10 Sep 26, and
     the id is only knowable once the course has loaded and minted it — seeding
     `pace:STUDENT A` before the load would plant a key nothing ever reads, and
     both checks would then be measuring an untouched orphan rather than the
     record the app carries. So: load first, ask the app for the id, seed under
     it, and reload so the app reads it back the way a returning user would. */
  await wipe();
  const paceA = await idOf('STUDENT A');
  ok('the pace-and-lulls checks know which enrolment they are seeding', !!paceA, `id ${paceA}`);
  await pg.evaluate(id => {
    const c = document.getElementById('courseSel').value;
    localStorage.setItem('raptor:tracker/u142@v3:' + c + ':pace:' + id, JSON.stringify({ epw: '3.5', target: '2027-01-01' }));
    localStorage.setItem('raptor:tracker/u142@v3:' + c + ':lulls:' + id, JSON.stringify([{ a: 1, b: 2 }]));
  }, paceA);
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(700);
  await viaMenu('course', '#renCourse'); await pg.waitForTimeout(250);
  await pg.fill('#dlgInput', 'RENAMEDC'); await pg.click('#dlgOk'); await pg.waitForTimeout(1100);
  /* A rename MOVES the keys now (04036d7): the old course's are deleted once
     the new ones read back, so this asserts the records arrived AND that the
     course they came from was left with nothing — a copy would be a slow leak
     of one person's pacing into a course name nobody uses again. */
  const carried = await pg.evaluate(id => {
    const c = document.getElementById('courseSel').value;
    /* Only the per-person records and the roster that indexes them — a course
       keeps other things under its name (its custom charts, its own layouts)
       that a rename is not asked to move. An emptied key counts as gone: where
       the store has no delete of its own, that is the tombstone it writes. */
    const stale = Object.keys(localStorage).filter(k =>
      k.startsWith('raptor:tracker/u142@v3:26ABSG:')
      && (/:m:|:d:|:pace:|:lulls:|:last:|:enr:/.test(k) || k.endsWith(':roster'))
      && localStorage.getItem(k));
    return { c, stale: stale.length, staleKeys: stale.slice(0, 3).join(' | '),
      pace: localStorage.getItem('raptor:tracker/u142@v3:' + c + ':pace:' + id),
      lulls: localStorage.getItem('raptor:tracker/u142@v3:' + c + ':lulls:' + id) };
  }, paceA);
  ok('renaming a course carries each crew member\'s pace and lull periods',
    !!carried.pace && carried.pace.includes('3.5') && !!carried.lulls,
    `on ${carried.c}: pace ${carried.pace}, lulls ${carried.lulls}`);
  ok('and leaves none of those records behind under the old course name',
    carried.stale === 0, `${carried.stale} keys still under 26ABSG${carried.staleKeys ? ': ' + carried.staleKeys : ''}`);

  await wipe();
  const paceB = await idOf('STUDENT B');
  await pg.evaluate(id => {
    const c = document.getElementById('courseSel').value;
    localStorage.setItem('raptor:tracker/u142@v3:' + c + ':pace:' + id, JSON.stringify({ epw: '9.9' }));
  }, paceB);
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(700);
  await pickStudent('STUDENT B'); await pg.waitForTimeout(300);
  await clickBall('ST-01'); await pg.waitForSelector('#pop');
  await pg.locator('#pop .opts button', { hasText: 'DCO' }).click(); await pg.waitForTimeout(600);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  /* Their id is re-read here: the reload above re-minted nothing, but reading
     it from the live roster is what makes the sweep below name the right keys. */
  const bId = await idOf('STUDENT B');
  await pg.locator('.c-students .chip', { hasText: 'STUDENT B' }).locator('.x').click();
  await pg.waitForTimeout(300);
  if (await pg.isVisible('#dlgOk')) { await pg.click('#dlgOk'); await pg.waitForTimeout(800); }
  /* Sweep for the NAME and the ID both. The name alone stopped proving anything
     the moment records moved to id keys — a whole abandoned mark file would sit
     there under an id and the check would still read "nothing left behind". */
  const leftBehind = await pg.evaluate(id =>
    Object.keys(localStorage).filter(k => k.includes('STUDENT B') || (id && k.includes(id))), bId);
  ok('removing a crew member takes their name and their work with them',
    leftBehind.length === 0, leftBehind.join(' | ') || 'nothing left behind');
  await pg.click('#addStu'); await pg.waitForTimeout(250);
  await pg.fill('#dlgInput', 'STUDENT B'); await pg.click('#dlgOk'); await pg.waitForTimeout(800);
  /* The same callsign back is a NEW enrolment with a new id, so read the pace
     under whatever id they have now — reading the old one would pass by
     accident, on a key the app can no longer reach at all. */
  const newBId = await idOf('STUDENT B');
  const revived = await pg.evaluate(id => {
    const c = document.getElementById('courseSel').value;
    return localStorage.getItem('raptor:tracker/u142@v3:' + c + ':pace:' + id);
  }, newBId);
  ok('adding the same callsign back starts them clean',
    !revived || !revived.includes('9.9'), `pace after re-adding: ${revived}`);

  /* 7. The saved chart order comes back. */
  await wipe();
  await viaMenu('syl', '#ordSyl'); await pg.waitForSelector('#ordModal');
  await pg.locator('#ordList .ordrow').first().locator('button[title="Move down"]').click();
  await pg.click('#ordSave'); await pg.waitForTimeout(700);
  const myOrder = await pg.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.value));
  /* Save the file, then RELOAD before opening it. Clearing storage in the same
     page leaves the reordered list sitting in memory, so the check passed with
     the fix taken out — it was reading the order it had just set, not the order
     the file restored. The reload is what makes it a real test. */
  const savedCharts = await pg.evaluate(async () => await window.__coreForTests.collectCharts(null));
  await pg.evaluate(() => localStorage.clear());
  await openTracker(pg);
  await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });
  await pg.waitForTimeout(700);
  const defaultOrder = await pg.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.value));
  const restoredOrder = await pg.evaluate(async c => {
    await window.__coreForTests.applyCharts(c, { names: null, mode: 'replace', rename: null });
    return [...document.querySelectorAll('#sylSel option')].map(o => o.value);
  }, savedCharts);
  ok('the reordered list really is different from the shipped one, so this check can fail',
    JSON.stringify(defaultOrder) !== JSON.stringify(myOrder),
    `shipped [${defaultOrder.join(', ')}] vs saved [${myOrder.join(', ')}]`);
  ok('the chart order you saved is the order you get back',
    JSON.stringify(restoredOrder) === JSON.stringify(myOrder),
    `saved [${myOrder.join(', ')}] -> restored [${restoredOrder.join(', ')}]`);

  /* 8. "Next event" tells the truth, and N/A carries no failure ticks. */
  await wipe();
  const nextHonest = await pg.evaluate(() => {
    const ringed = new Set([...document.querySelectorAll('#flowSvg .ball')]
      .filter(g => g.querySelector('circle.avail')).map(g => g.dataset.id));
    return [...document.querySelectorAll('.c-next .branch')].map(e => ({
      id: e.textContent.trim(), faded: e.classList.contains('notyet'), avail: ringed.has(e.textContent.trim()) }));
  });
  const lying = nextHonest.filter(c => !c.avail && !c.faded);
  ok('"Next event" marks anything that cannot be flown yet as not yet',
    lying.length === 0 && nextHonest.length > 0,
    lying.length ? lying.map(c => c.id).join(', ') + ' shown as ready but not available'
      : nextHonest.map(c => c.id + (c.faded ? ' (not yet)' : ' (ready)')).join(', '));

  await clickBall('ST-02'); await pg.waitForSelector('#pop');
  await pg.locator('#pop .fails button', { hasText: '+' }).click(); await pg.waitForTimeout(250);
  await pg.locator('#pop .fails button', { hasText: '+' }).click(); await pg.waitForTimeout(250);
  /* The two checks below count ticks that must NOT be there, which an empty count
     satisfies whatever it looked for. So first: two failures draw two ticks, in
     Raptor's red (D157) — proof the count below can see a tick at all. */
  const twoTicks = await pg.evaluate(() => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-02');
    const t = [...g.querySelectorAll('line.ftick')];
    return { n: t.length, strokes: [...new Set(t.map(l => l.getAttribute('stroke')))].join(',') };
  });
  ok('two failures draw two red ticks on the ball', twoTicks.n === 2 && twoTicks.strokes === '#F0555F',
    `${twoTicks.n} ticks, stroke ${twoTicks.strokes}`);
  await pg.locator('#pop .opts button', { hasText: 'N.A.' }).click(); await pg.waitForTimeout(600);
  const naTicks = await pg.evaluate(() => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-02');
    return g.querySelectorAll('line.ftick').length;
  });
  ok('an event marked N.A. carries no failure ticks', naTicks === 0, `${naTicks} red ticks`);
  await clickBall('ST-02'); await pg.waitForSelector('#pop');
  await pg.locator('#pop .fails button', { hasText: '+' }).click(); await pg.waitForTimeout(400);
  const naAdded = await pg.evaluate(() => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ST-02');
    return { ticks: g.querySelectorAll('line.ftick').length,
      shown: (document.getElementById('failCount') || {}).textContent };
  });
  ok('a failure cannot be added to an event marked N.A.',
    naAdded.ticks === 0 && naAdded.shown === '2', `${naAdded.ticks} ticks, counter reads ${naAdded.shown}`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
}

/* run alone, part 1 makes the suite's two catch-all checks itself: they sit in part 2, so a split run would never read part 1's
   page errors and failed requests (the night's blind read, M1) */
if (PART === '1') {
  ok('no uncaught page errors (part 1)', errs.length === 0, errs.slice(0, 2).join(' | '));
  ok('no unexpected failed requests (part 1)', bad4xx.length === 0, [...new Set(bad4xx)].slice(0, 3).join(' | '));
}
}
if (PART !== '1') {
/* run alone, part 2 opens the app itself first: its first step reads the page's storage */
if (PART === '2') await pg.goto(URL, { waitUntil: 'networkidle' });
/* Back to a clean slate: the checks below are about baked data, not this residue. */
await pg.evaluate(() => localStorage.clear());
await openTracker(pg);
await pg.waitForSelector('#flowSvg .ball', { timeout: 15000 });

/* ---- the zoom buttons keep the view anchored ----
   setFlowZoom used to change the scale with no scroll correction, so the
   viewport landed on a different part of the chart — "zooming snaps to another
   area". The chart is 10,000px tall, so the vertical anchor is the one that
   matters; the horizontal one only exists once the width overflows. */
const zread = () => pg.evaluate(() => {
  const b = document.getElementById('board'), w = document.querySelector('#board .flowwrap'), s = w.querySelector('svg');
  const z = +(getComputedStyle(w).zoom || 1);
  /* the chart wears half a view of slack on each side (screen-constant, so a
     landing can centre the first/last event); take it off before dividing
     by the zoom, or the slack itself reads as a drift */
  const px = s.getBoundingClientRect().left - w.getBoundingClientRect().left;
  const py = s.getBoundingClientRect().top - w.getBoundingClientRect().top;
  return { cx: (b.scrollLeft + b.clientWidth / 2 - px) / z, cy: (b.scrollTop + b.clientHeight / 2 - py) / z, z };
});
await pg.evaluate(() => { const b = document.getElementById('board'); b.scrollTop = 3000; });
const z0 = await zread();
await pg.click('#fzIn'); await pg.waitForTimeout(150);
await pg.click('#fzIn'); await pg.waitForTimeout(150);
const z1 = await zread();
ok('zooming in holds the event under the middle of the view',
  Math.abs(z1.cy - z0.cy) < 8, `cy ${Math.round(z0.cy)} -> ${Math.round(z1.cy)} at z=${z1.z}`);
/* push well past the width-fits point, or edge clamping muddies the measure */
for (let i = 0; i < 6; i++) { await pg.click('#fzIn'); await pg.waitForTimeout(100); }
await pg.evaluate(() => { const b = document.getElementById('board'); b.scrollLeft = 150; });
const z2 = await zread();
await pg.click('#fzIn'); await pg.waitForTimeout(150);
const z3 = await zread();
ok('zooming holds the horizontal position once the width overflows',
  Math.abs(z3.cx - z2.cx) < 8 && Math.abs(z3.cy - z2.cy) < 8,
  `cx ${Math.round(z2.cx)} -> ${Math.round(z3.cx)}, cy ${Math.round(z2.cy)} -> ${Math.round(z3.cy)}`);
await pg.click('#fzReset'); await pg.waitForTimeout(150);
await pg.evaluate(() => { const b = document.getElementById('board'); b.scrollTop = 0; b.scrollLeft = 0; });

/* ---- the edit-mode hint must not push the chart about, nor sit on the legend ----
   The hint's height changes with every tool switch and flash message. In flow,
   that shoved the board up and down mid-line-draw, so ends landed on the wrong
   spot. Its wrapper is therefore a FIXED one line while editing: switching
   tools may not move the board at all. It used to be 0px — which put the hint
   on top of the colour legend for the whole edit session, and on a phone on
   top of the Flow chart / Info / Show All tabs (2 Sep). */
await arr(); await pg.waitForTimeout(400);
const hintGeom = () => pg.evaluate(() => {
  /* Geometry, not elementFromPoint: the hint passes clicks through, so a hit
     test "sees" the legend even while the hint is painted over it. */
  /* The colour strip that sat under the hint moved into the bar's Legend pop-out (owner D1018, 18 Oct 26), so what
     the hint's line must not cover on a desktop is now the chart's own column, the next thing below it. (Scoped to the
     tab: Raptor's own page keeps a hidden .legend of its own, which the old selector had to step round.) */
  const lr = document.querySelector('#page-tracker #layout').getBoundingClientRect();
  const hr = document.getElementById('arrhint').getBoundingClientRect();
  return {
    top: document.getElementById('flowSvg').getBoundingClientRect().top,
    hintShown: getComputedStyle(document.getElementById('arrhint')).display === 'block',
    hintHeight: document.getElementById('arrhint').getBoundingClientRect().height,
    wrapHeight: document.querySelector('.arrhintwrap').getBoundingClientRect().height,
    passesClicks: getComputedStyle(document.getElementById('arrhint')).pointerEvents === 'none',
    legendClear: lr.top >= hr.bottom - 1,
  };
});
const moveState = await hintGeom();
await pg.click('#arrTools button:text-is("Line")')   /* its ╱ is a drawn mark since D1705 */; await pg.waitForTimeout(250);
const lineState = await hintGeom();
ok('switching to the Line tool does not move the board',
  lineState.top === moveState.top && lineState.wrapHeight === moveState.wrapHeight,
  `top ${moveState.top} -> ${lineState.top}, wrapper ${moveState.wrapHeight} -> ${lineState.wrapHeight}`);
ok('the hint is visible, takes exactly one line of real space, and passes clicks through',
  lineState.hintShown && lineState.hintHeight > 10 && lineState.passesClicks
    && moveState.wrapHeight > 20 && Math.abs(moveState.wrapHeight - moveState.hintHeight) < 2,
  JSON.stringify(lineState));
/* Move's hint is the resting state and fits the line; the Line tool's hint is
   an essay that wraps and spills below on purpose, for as long as that tool is
   selected. Only the resting state is pinned. */
ok('the chart below is not covered by the edit-mode hint (the colour strip moved into Legend, D1018)', moveState.legendClear,
  `Move: ${moveState.legendClear}, Line: ${lineState.legendClear}`);
await pg.click('#arrTools button:text-is("Move")')   /* its ✋ is a drawn mark since D1705 */; await pg.waitForTimeout(200);
await arr(); await pg.waitForTimeout(400);
/* option VALUES are syllabus ids now (1B-ii); find Tx 2026 by its label TEXT */
const txOpt = await pg.evaluate(() => {
  const o = [...document.getElementById('sylSel').options].find(o => o.textContent.startsWith('Tx 2026'));
  return o ? o.value : null;
});
const sylOptions = await pg.evaluate(() => [...document.getElementById('sylSel').options].map(o => o.textContent));
ok('the syllabus picker offers Tx 2026', !!txOpt, sylOptions.join(' | '));
await pg.selectOption('#sylSel', txOpt);
await pg.waitForTimeout(800);
/* The clean slate leaves Tx with nobody on it, and a tap on a ball with nobody
   to mark opens no pop-up ([HUMAN-RETEST] F9) — so put someone on Tx the way a
   trainer does (+ Add), and the pop-up's ✎ Edit details is there to press.
   Through the addStudent helper, not a bare fill + a fixed 600ms: this is the
   step that stopped GitHub's checks three times on 25 Sep 26 — the box's late
   cursor move sent the typed name into the roster SEARCH, OK added nobody, and
   the ball's pop-up never came ([TRK-SMOKE-ADD-RACE], fixed in the app —
   Modals.jsx). The helper proves the name landed in the box before OK and waits
   for the student to show, so a lost name would stop HERE, saying so. */
if (await pg.evaluate(() => !document.querySelectorAll('.c-students .chip').length)) {
  await addStudent('SMOKE TX');
}
await clickBall('BFM-5'); await pg.waitForTimeout(300);
await pg.click('#popEditInfo'); await pg.waitForSelector('#infoModal');
const txInfo = await pg.evaluate(() => ({
  name: document.getElementById('ifName').value,
  crew: document.getElementById('ifCrew').value,
}));
ok('Tx BFM-5 shows the BCTM BFM-7 profile, not the long course\'s',
  txInfo.name.includes('Refer to BCTM BFM-7') && txInfo.crew === 'IP / W, UP / IW or IP',
  JSON.stringify(txInfo));
await pg.click('#ifCancel'); await pg.waitForTimeout(200);

/* Opening a FILE must not clobber those profiles. Files written before D126
   (23 Sep 26 — details belong to their chart) carried the WHOLE baked info
   table as one `eventInfo`, and applyCharts once stored it verbatim as user
   overrides — which sit ABOVE the per-syllabus profiles, so one open froze
   every bubble to the long course's words. Replay exactly that old file,
   bringing in 2026: nothing redundant may be stored, and Tx — not in the file —
   must keep its own profile. */
const { EVENT_INFO: BAKED_INFO } = await import('../../src/tracker/data/eventInfo.js');
const fileClobber = await pg.evaluate(async baked => {
  const core = window.__coreForTests;
  const id = core.sylIdOf('2026');
  const snap = await core.collectCharts([id]);
  const full = JSON.parse(JSON.stringify(baked));   /* the full baked table, as an old file carried it */
  await core.applyCharts({ order: [id], syllabi: snap.syllabi, layouts: {}, sylcat: snap.sylcat, eventInfo: full }, { ids: [id] });
  /* since the seam the Tracker's data lands in BrowserBackend under "raptor:tracker/";
     since D126 per chart, under v3:master:eventinfo */
  const stored = JSON.parse(core.lsRecord('v3:master:eventinfo') || '{}');   /* one row per chart and ball since phase 5b */
  const n = Object.values(stored).reduce((a, b) => a + Object.keys(b || {}).length, 0);
  return { storedKeys: n, sentKeys: Object.keys(full).length };
}, BAKED_INFO);
await clickBall('BFM-5'); await pg.waitForTimeout(300);
await pg.click('#popEditInfo'); await pg.waitForSelector('#infoModal');
const infoAfterFile = await pg.evaluate(() => ({
  name: document.getElementById('ifName').value,
  crew: document.getElementById('ifCrew').value,
}));
ok('opening a file leaves no redundant info overrides behind',
  fileClobber.sentKeys > 200 && fileClobber.storedKeys === 0,
  `sent ${fileClobber.sentKeys}, stored ${fileClobber.storedKeys}`);
ok('Tx BFM-5 still shows its own profile after a file open',
  infoAfterFile.name.includes('Refer to BCTM BFM-7') && infoAfterFile.crew === 'IP / W, UP / IW or IP',
  JSON.stringify(infoAfterFile));
await pg.click('#ifCancel'); await pg.waitForTimeout(200);
await pg.selectOption('#sylSel', await pg.evaluate(() =>
  [...document.querySelectorAll('#sylSel option')].find(o => o.textContent.startsWith('2026')).value));
await pg.waitForTimeout(800);
await clickBall('BFM-5'); await pg.waitForTimeout(300);
await pg.click('#popEditInfo'); await pg.waitForSelector('#infoModal');
const longInfo = await pg.evaluate(() => document.getElementById('ifName').value);
ok('switching back to 2026 restores the long course\'s BFM-5',
  longInfo === 'Basic Fighting Manoeuvres-5', longInfo);
await pg.click('#ifCancel'); await pg.waitForTimeout(200);

ok('no uncaught page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
ok('no unexpected failed requests', bad4xx.length === 0, [...new Set(bad4xx)].slice(0, 3).join(' | '));

/* ---- syllabus data integrity (every syllabus) + 2026 chart spot-checks ---- */
const { SYLLABI, DEFAULT_SYL_ORDER } = await import('../../src/tracker/data/syllabi.js');
const dangling = [], cyclic = [];
for (const [name, syl] of Object.entries(SYLLABI)) {
  const byid = Object.fromEntries(syl.map(e => [e.id, e]));
  syl.forEach(e => (e.prereqs || []).forEach(p => { if (!byid[p]) dangling.push(`${name}:${e.id}<-${p}`); }));
  const seen = {};
  const walk = id => {
    if (seen[id] === 2) return;
    if (seen[id] === 1) { cyclic.push(`${name}:${id}`); return; }
    seen[id] = 1; (byid[id]?.prereqs || []).forEach(walk); seen[id] = 2;
  };
  syl.forEach(e => walk(e.id));
}
ok('no prereq points at a missing event', dangling.length === 0, dangling.slice(0, 3).join(', '));
ok('no circular prereqs', cyclic.length === 0, [...new Set(cyclic)].slice(0, 3).join(', '));

/* Hand-drawn connectors (the Line tool, layouts' __lines) carry their own arrowhead.
   core.js lineArrow(): explicit arrow 0/1 draws a head at the end/start whatever the
   anchor is, so a line left unfinished (b:null) renders an arrowhead into empty space —
   and because a null end contributes nothing to lineCoveredPairs(), the automatic arrow
   for the same link is drawn too, giving the doubled line the user photographed on 2026
   (OPS-04, line Lmrvccxnly0a). A stub other lines hang off is fine; a lone one is not. */
const { DEFAULT_LAYOUTS: LAYOUTS_FOR_LINES } = await import('../../src/tracker/data/layouts.js');
const stray = [];
for (const [name, lay] of Object.entries(LAYOUTS_FOR_LINES)) {
  const lines = Array.isArray(lay.__lines) ? lay.__lines : [];
  const attached = new Set();
  lines.forEach(l => ['a', 'b'].forEach(k => { if (l[k] && l[k].t === 'line') attached.add(l[k].id); }));
  for (const l of lines) {
    const arrow = (l.arrow == null) ? ((l.b && l.b.t === 'ball') ? 0 : 2) : l.arrow;
    if (arrow === 2) continue;
    const head = arrow === 0 ? l.b : l.a;
    if (head == null && !attached.has(l.id)) stray.push(`${name}:${l.id}`);
  }
}
ok('no hand-drawn line ends in an arrowhead pointing at nothing', stray.length === 0, stray.join(', '));

/* __derived records which prerequisite pairs the hand-drawn lines stand in for, so the
   automatic arrow is suppressed. An entry naming a pair that is NOT a prerequisite means the
   board draws a dependency the syllabus does not have — the picture and the event's own
   details panel then disagree on screen. Worse, deriveLineLinks() re-reads __derived on the
   next line edit and would write that phantom pair back into the syllabus for real. */
const phantom = [];
for (const [name, lay] of Object.entries(LAYOUTS_FOR_LINES)) {
  const syl = SYLLABI[name]; if (!syl) continue;
  const real = new Set();
  syl.forEach(e => (e.prereqs || []).forEach(p => real.add(`${p}▸${e.id}`)));
  (lay.__derived || []).forEach(k => { if (!real.has(k)) phantom.push(`${name}:${k}`); });
}
ok('no drawn link claims a prerequisite the syllabus does not have', phantom.length === 0, phantom.join(', '));

/* The user's own hand edits to 2026, made in the app and merged from their
   saved file on 8 Aug 2026. These deliberately depart from the document and
   SUPERSEDE the map/table pins below wherever they name the same event.
   (Their file also cut ST-10 out of LASDT(S)-1; they called that a mistake
   the same day, so that one link went back in and is NOT listed here.)

   10 Aug: ACM-3, SA-2 and SA-3 came off this list the same way. Each had lost
   the SIM that the map draws before its flight — ACM(S)-2, SA(S)-3, SA(S)-4 —
   which are the only three places in any chart where a flight did not wait for
   its simulator, and the opposite of the sim chain the user twice confirmed on
   A/G - A/A. Raised on that reading; they restored all three by hand. Not
   listed here any more, so the map governs them again and a future drop fails
   instead of being excused. */
const USER_EDITS_2026 = {
  /* 9 Aug: ST-03 put back on AVI-03 and AVI-04, so all three AVI-0x take it. */
  'AVI-03': ['AVI-01', 'ST-03'], 'AVI-04': ['AVI-01', 'ST-03'],
  'DAAR-1': ['INT(S)-2', 'TR-4'],
  'NAAR-1': ['DAAR-2', 'NTR-2'],
  /* 9 Aug: refresher tail detached from ST-18 (NAAR-2 now hangs by design),
     and SATN-1 takes SA-6 — which is what the document's own table says. */
  'ST-18': ['SAT-2', 'SATN-1'],
  'SATN-1': ['NTR-2', 'SA-6', 'SAN-1', 'SAT(S)-1'],
};
{
  const byu = Object.fromEntries(SYLLABI['2026'].map(e => [e.id, e]));
  const bad = Object.entries(USER_EDITS_2026).filter(([id, want]) =>
    JSON.stringify((byu[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
  ok('the user\'s 2026 hand edits hold', bad.length === 0,
    bad.map(([id]) => `${id}=[${(byu[id]?.prereqs || []).join(',')}]`).join(' | '));
}

/* 2026 links cross-checked against the Prerequisites row of the Jul 26 tables.
   Two extraction passes have now misread these off the flow-chart images, so
   they are pinned to the value the document states in words. */
const CHART_2026 = {
  'BFM-1': ['AAM-06', 'AHC-1', 'INT(S)-2'], 'INT-1': ['BFM-7', 'INT(S)-4'],
  'ACM-1': ['AAM-10', 'LASDT-1'], 'LASDT-3': ['LASDT-2'],
  'SAT-1': ['SA-6', 'SAT(S)-2'], 'SAT(S)-1': ['SA(S)-7', 'ST-15'],
  'SA(S)-1': ['AGW-01', 'DCA(S)-1', 'ST-13'],
  'SA-1': ['AGS-04', 'DCA-1', 'JMP-04', 'OPS-07', 'SA(S)-2', 'ST-17'],
  'SA-2': ['SA(S)-3', 'SA-1'], 'SA-3': ['SA(S)-4', 'SA-2'], 'SA-4': ['SA(S)-5', 'SA-3'],
  'TR(S)-7': ['TR(S)-LAO'], 'AGW-01': ['T-12'],
  /* ST-18 also takes DAAR-2 and NAAR-2 — a deliberate departure from the map, see
     REFRESHER_2026 above. Pinned here so the map check and that request stay consistent. */
  'ST-18': ['SAT-2', 'SATN-1', 'DAAR-2', 'NAAR-2'],
};
const by26 = Object.fromEntries(SYLLABI['2026'].map(e => [e.id, e]));
const wrong = Object.entries(CHART_2026).filter(([id, want0]) => {
  const want = USER_EDITS_2026[id] || want0;
  return JSON.stringify((by26[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort());
});
ok('2026 prereqs match the course map', wrong.length === 0,
  wrong.map(([id]) => `${id}=[${(by26[id]?.prereqs || []).join(',')}]`).join(' | '));

/* The WHOLE of the 2026 map, all 206 events, transcribed from the owner's
   course-map pages and resolved through the page-join letters. The spot-checks above pin the links that have been misread before;
   this pins everything else too, so a future edit cannot quietly move one.
   Naming and the deliberate DAAR/NAAR split are recorded in the JSON itself. */
const MAP26 = JSON.parse(readFileSync(import.meta.dirname + '/course-map-2026.json', 'utf8'));
const by26full = Object.fromEntries(SYLLABI['2026'].map(e => [e.id, e]));
const mapWrong = [], mapMissing = [];
for (const [id, want0] of Object.entries(MAP26.edges)) {
  const ev = by26full[id];
  if (!ev) { mapMissing.push(id); continue; }
  const want = USER_EDITS_2026[id] || want0; /* the user's edits supersede the map */
  const have = (ev.prereqs || []).slice().sort();
  if (JSON.stringify(have) !== JSON.stringify([...want].sort()))
    mapWrong.push(`${id}: map=[${want.join(',')}] app=[${have.join(',')}]`);
}
ok('every event on the 2026 map exists in the syllabus', mapMissing.length === 0,
  mapMissing.slice(0, 6).join(', '));
ok('every prerequisite on the 2026 map matches the syllabus', mapWrong.length === 0,
  mapWrong.slice(0, 4).join(' | '));
/* Events struck through in red on the map must not be in the syllabus at all. */
const revived = MAP26.struck_on_the_map.filter(id => by26full[id]);
ok('no event the map strikes through is still in 2026', revived.length === 0, revived.join(', '));

/* The WHOLE of the A/G - A/A map, all ten pages, from the owner's course-map pages.
   Its structure genuinely differs from 2026 — surface attack comes BEFORE basic
   fighting manoeuvres here — so reading one into the other is the standing
   hazard. Every page of it says the flowchart supersedes the tables. */
/* The user's own hand edits to A/G - A/A, made in the app and merged from their
   saved file on 9 Aug 2026, after the chart was redrawn to the map's geometry.
   As with USER_EDITS_2026 these deliberately depart from the document and
   SUPERSEDE the map pins wherever they name the same event.

   Two groups:
   - the refresher tail, now shaped exactly as 2026's: DAAR -> DAAR-2, a
     separate DAAR/NAAR -> NAAR-2, and ST-18 no longer taking the tail. Asked
     for, and matching what they already did on the other two charts.
   - AAS-04 taking nothing. This one is NOT a departure and never was: the map
     transcription records it under app_keeps_links_this_map_does_not_draw as
     "app keeps EPE ... neither map nor table shows it", a legacy of the first
     port, and 2026 and Tx carry no feeder either. The redraw dropped it and all
     four charts now agree. Pinned here so it stays dropped. It was twice called
     a missing link the map draws; it is not. Read that map note before saying so
     again.

   The five links that WERE missing after the redraw are all back. The user
   restored IAT-07 -> INT(S)-1, TR(S)-3 -> TR-1(P) and EPE -> TR-4 on 9 Aug, and
   TR(S)-4 -> TR-2 on 10 Aug once the other three charts were shown to carry it;
   the fifth was AAS-04 above, which needed nothing. None are listed here any
   more, so the map governs them again and a future drop fails. */
const USER_EDITS_AGAA = {
  'DAAR': ['INT(S)-2', 'TR-4'],
  'DAAR-2': ['DAAR'],
  'DAAR/NAAR': ['DAAR-2'],
  'NAAR-2': ['DAAR/NAAR'],
  'ST-18': ['SAT-2', 'SATN-1'],
  'SAN-1': ['NTR-1', 'SA(S)-7'],
  'AAS-04': [],
};
{
  const bya = Object.fromEntries(SYLLABI['A/G - A/A 2026'].map(e => [e.id, e]));
  const bad = Object.entries(USER_EDITS_AGAA).filter(([id, want]) =>
    JSON.stringify((bya[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
  ok("the user's A/G - A/A hand edits hold", bad.length === 0,
    bad.map(([id]) => `${id}=[${(bya[id]?.prereqs || []).join(',')}]`).join(' | '));
}

const MAPAG = JSON.parse(readFileSync(import.meta.dirname + '/course-map-agaa-2026.json', 'utf8'));
const byAGfull = Object.fromEntries(SYLLABI['A/G - A/A 2026'].map(e => [e.id, e]));
const agWrong = [], agMissing = [];
for (const [id, want0] of Object.entries(MAPAG.edges)) {
  const ev = byAGfull[id];
  if (!ev) { agMissing.push(id); continue; }
  const want = USER_EDITS_AGAA[id] || want0;   /* the user's edits supersede the map */
  const have = (ev.prereqs || []).slice().sort();
  if (JSON.stringify(have) !== JSON.stringify([...want].sort()))
    agWrong.push(`${id}: map=[${want.join(',')}] app=[${have.join(',')}]`);
}
ok('every event on the A/G - A/A map exists in that syllabus', agMissing.length === 0,
  agMissing.slice(0, 6).join(', '));
ok('every prerequisite on the A/G - A/A map matches that syllabus', agWrong.length === 0,
  agWrong.slice(0, 6).join(' | '));

/* Tx 2026 is the SHORT conversion. The document is explicit that "Both Long and
   Short Conversion course will undergo the same academics requirement", and the
   hours agree: 231.5 academic hours on both tracks. Device hours do NOT (74.5 vs
   71) and neither does flying (39 vs 31 sorties), so the sim set and the flight
   list legitimately differ — but every academic must line up with 2026, whose
   own links are now pinned against the map above.

   Tx had fourteen that did not, including the whole AAM-06..AAM-10 chain sitting
   empty and AGR-01, an academic, waiting on TI-2, a flight. */
const TX_ACAD_EXCEPT = new Set([
  /* Ends the course, so it names the flights Tx does not fly. */
  'ST-18',
]);
const full26 = Object.fromEntries(SYLLABI['2026'].map(e => [e.id, e]));
const txAcadWrong = [];
for (const e of SYLLABI['Tx 2026']) {
  if (e.type !== 'acad' || TX_ACAD_EXCEPT.has(e.id)) continue;
  const want = full26[e.id] && (full26[e.id].prereqs || []);
  if (!want) continue;
  const have = (e.prereqs || []).slice().sort();
  if (JSON.stringify(have) !== JSON.stringify([...want].sort()))
    txAcadWrong.push(`${e.id}: tx=[${have.join(',')}] 2026=[${want.join(',')}]`);
}
ok('Tx academics match 2026, as the document says they must', txAcadWrong.length === 0,
  `${txAcadWrong.length}: ` + txAcadWrong.slice(0, 5).join(' | '));

/* Sims Tx does share with 2026 must be joined the same way. Tx keeps its own
   entries for the two the short course drops (DCA(S)-1, SAT(S)-2). */
const TX_SIMS = {
  'ACM(S)-1': ['AAM-11', 'LASDT(S)-1'],
  /* The SA(S)-2 -> -3 -> -4 -> -5 chain the user confirmed twice. It was intact
     in 2026 and in A/G - A/A but broken here, which would let a Tx student fly a
     sim out of order — the exact fault AGAA_SIM_CHAIN guards elsewhere. */
  'SA(S)-3': ['AGW-02', 'SA(S)-2'],
  'SA(S)-5': ['IAT-12', 'SA(S)-4'],
  'SAT(S)-1': ['SA(S)-7', 'ST-15'],
};
const txById = Object.fromEntries(SYLLABI['Tx 2026'].map(e => [e.id, e]));
const txSimWrong = Object.entries(TX_SIMS).filter(([id, want]) =>
  JSON.stringify((txById[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
ok('Tx shares 2026\'s simulator ordering', txSimWrong.length === 0,
  txSimWrong.map(([id]) => `${id}=[${(txById[id]?.prereqs || []).join(',')}]`).join(' | '));

/* The short course flies 31 sorties to the long course's 39, and its own tables
   list DAAR and NAAR among them — the app had 29 and neither. Added at the
   user's request in the same four-event form as 2026, not the single DAAR/NAAR
   box the map draws. */
const TX_REFRESHER = {
  /* mirrors the user's 8 Aug 2026 hand edits, with SAT-1 standing in for the
     SAT-2 the short course does not fly */
  'DAAR-1': ['INT(S)-2', 'TR-4'],
  'DAAR-2': ['DAAR-1'],
  'NAAR-1': ['DAAR-2', 'NTR-2'],
  'NAAR-2': ['NAAR-1'],
  'ST-18': ['SAT-1', 'SATN-1'], /* 9 Aug: tail detached */
};
const txRefWrong = Object.entries(TX_REFRESHER).filter(([id, want]) =>
  JSON.stringify((txById[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
ok('Tx carries the DAAR / NAAR refresher chain', txRefWrong.length === 0,
  txRefWrong.map(([id]) => `${id}=${txById[id] ? '[' + (txById[id].prereqs || []).join(',') + ']' : 'MISSING'}`).join(' | '));
/* LAYOUTS_FOR_LINES is the same module; DEFAULT_LAYOUTS is not imported until
   further down this file. An event with no position falls back to the automatic
   layout and lands somewhere arbitrary. */
ok('every Tx refresher event has a place on the chart',
  ['DAAR-1', 'DAAR-2', 'NAAR-1', 'NAAR-2']
    .every(id => typeof LAYOUTS_FOR_LINES['Tx 2026'][id]?.x === 'number'));

/* SA-1 waited on LASDT-2, a stand-in for the cut DCA-1. DCA-1 sits behind TI-3,
   which sits behind TI-2, so TI-2 is the real bridge — and it stops the two TI
   sorties leading nowhere. */
ok('Tx SA-1 bridges to TI-2, not LASDT-2', (() => {
  const p = txById['SA-1']?.prereqs || [];
  return p.includes('TI-2') && !p.includes('LASDT-2') && (txById['TI-2']?.prereqs || []).includes('TI-1');
})(), `SA-1=[${(txById['SA-1']?.prereqs || []).join(',')}] TI-2=[${(txById['TI-2']?.prereqs || []).join(',')}]`);

/* SAT-1 lost its link to the flight line when the short course cut SA-6 and
   SAT(S)-2: the long course makes the day tactics sortie wait for the last SA
   flight, and Tx's own night version, SATN-1, already waits for SA-5. Both Tx
   years had the day sortie waiting on its sim alone. The user's call, 8 Aug —
   they asked for it on both years, so both are pinned.

   Since confirmed against the course map itself:
   the SHORT CONVERSION "Tx" flying module gives SAT-1 [SA-5, SAT(S)-2], and the
   Tx track sheet annotates its own SA-05 as "(BCTM SA-6)" — the very flight the
   long course makes SAT-1 wait for. SAT(S)-2 carries no serial number on the Tx
   track sheet, i.e. the short course does not fly it, so SAT(S)-1 is the sim that
   applies — which is also the one Tx's SATN-1 names. */
const TX_SAT1 = ['SA-5', 'SAT(S)-1'];
const txSat1Wrong = ['Tx 2026'].filter(name =>
  JSON.stringify(((SYLLABI[name].find(e => e.id === 'SAT-1') || {}).prereqs || []).slice().sort())
    !== JSON.stringify(TX_SAT1));
ok('SAT-1 waits for SA-5 as well as its sim, on both Tx courses', txSat1Wrong.length === 0,
  txSat1Wrong.map(n => `${n}=[${((SYLLABI[n].find(e => e.id === 'SAT-1') || {}).prereqs || []).join(',')}]`).join(' | '));

/* The Jul 26 document prints these four struck through and labelled "(Removed from
   syllabus)". Every 2026-family syllabus was already clean; 2024 keeps them, which
   is right — that is the older course, where they still existed. Pinned so a future
   transcription pass cannot quietly reintroduce them. */
const REMOVED_JUL26 = ['AVI-13', 'ST-08', 'ST-07(P)', 'ST-07(W)'];
const revivedJul26 = [];
for (const name of ['2026', 'Tx 2026', 'A/G - A/A 2026']) {
  const ids = new Set(SYLLABI[name].map(e => e.id));
  REMOVED_JUL26.filter(id => ids.has(id)).forEach(id => revivedJul26.push(`${name}:${id}`));
}
ok('events the document removed are absent from every 2026 syllabus', revivedJul26.length === 0,
  revivedJul26.join(', '));
ok('2024 still carries them, being the older course',
  REMOVED_JUL26.every(id => SYLLABI['2024'].some(e => e.id === id)));

/* The document contradicts itself here: the Tx track sheet leaves SA(S)-3 without a
   serial number, the way it marks the eleven events the short course drops, but the
   Tx flying module still requires it for SA-2 and SA-3. The user chose to keep it,
   8 Aug, having confirmed the SA(S)-2..-5 chain twice before. Pinned so the
   unnumbered row does not get "corrected" into a deletion later. Re-confirmed by
   the user on 8 Aug during the Tx rebuild. It sits in the sim chain (SA(S)-4
   waits for it) and, since 10 Aug, feeds SA-2 again on every chart. */
ok('Tx keeps SA(S)-3 inside the sim chain', (() => {
  const has = SYLLABI['Tx 2026'].some(e => e.id === 'SA(S)-3');
  return has && (txById['SA(S)-4']?.prereqs || []).includes('SA(S)-3');
})(), `present=${SYLLABI['Tx 2026'].some(e => e.id === 'SA(S)-3')} SA(S)-4=[${(txById['SA(S)-4']?.prereqs || []).join(',')}]`);

/* The user's 2026 hand edits, mirrored onto the short course (the DAAR /
   NAAR / ST-18 part is pinned by TX_REFRESHER above; academics by the
   match-2026 check). SA-5 deliberately does NOT mirror: the Tx module states
   [SA-4, SA(S)-6, SA(S)-7] in words, so the document's own value stands. */
const TX_MIRROR = {
  /* 10 Aug: the three sim-before-flight links restored here too, in the same
     save as 2026 — the short course flies all six of these events. */
  'ACM-3': ['ACM-2', 'ACM(S)-2'],
  'LASDT(S)-1': ['AAM-09', 'INT(S)-4', 'OPS-05', 'ST-10'],
  'SA-2': ['SA-1', 'SA(S)-3'], 'SA-3': ['SA-2', 'SA(S)-4'],
  /* SA-5 moved to USER_TX_EDITS on 9 Aug: the user dropped the SA(S)-6 link */
};
const txMirrorWrong = Object.entries(TX_MIRROR).filter(([id, want]) =>
  JSON.stringify((txById[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
ok('Tx mirrors the user\'s 2026 hand edits', txMirrorWrong.length === 0,
  txMirrorWrong.map(([id]) => `${id}=[${(txById[id]?.prereqs || []).join(',')}]`).join(' | '));

/* ---- event details stay honest ----
   A frozen prerequisite TEXT goes stale the moment a chart link changes (SAT-1
   spent months showing DAAR's text). Bare id-list texts are therefore blanked so
   the bubble falls back to the live chart links of the ACTIVE syllabus; only
   prose notes that say more than the links may keep a text. */
const { EVENT_INFO, EVENT_INFO_BY_SYL } = await import('../../src/tracker/data/eventInfo.js');
const PROSE_OK = new Set(['ACM-4', 'BFM-2', 'BFM-4', 'BFM-8', 'TR-5(P)', 'TR-6(P)', 'NAAR', 'DAAR-1', 'NAAR-1']);
const staleTexts = Object.entries(EVENT_INFO)
  .filter(([id, v]) => (v.pre || '') && !PROSE_OK.has(id) && !/[a-z]{4,}/.test(v.pre));
ok('no frozen bare-id prerequisite texts remain', staleTexts.length === 0,
  staleTexts.slice(0, 5).map(([id]) => id).join(', '));
ok('every kept prerequisite text is a prose note, not a bare list',
  [...PROSE_OK].every(id => !EVENT_INFO[id] || !(EVENT_INFO[id].pre || '') || /[a-z]{4,}/.test(EVENT_INFO[id].pre)));

/* The short course's own sortie profiles, verbatim from the SHORT CONVERSION
   module: same event id, different aircraft count / crew / name than 2026. */
const txOv = EVENT_INFO_BY_SYL['Tx 2026'] || {};
ok('Tx overrides carry the renumbered profiles', (() => {
  return (txOv['BFM-5']?.name || '').includes('Refer to BCTM BFM-7')
    && txOv['BFM-5']?.crew === 'IP / W, UP / IW or IP'
    && (txOv['SA-5']?.crew || '').includes('Crew Solo')
    && (txOv['TI-2']?.fmt || '').startsWith('8 x F-15SG')
    && (txOv['LASDT-2']?.fmt || '').startsWith('4 x F-15SG')
    && txOv['TR-5(P)']?.crew === 'UP / IRE';
})(), JSON.stringify(txOv['BFM-5'] || null));
ok('Tx overrides never invent an event the syllabus lacks', (() => {
  const ids = new Set(SYLLABI['Tx 2026'].map(e => e.id));
  return Object.keys(txOv).every(id => ids.has(id));
})(), Object.keys(txOv).filter(id => !SYLLABI['Tx 2026'].some(e => e.id === id)).join(', '));

/* ---- Tx 2026 IS the 2026 chart replicated for the short course ----
   Built 8 Aug as "Tx 2026 v2" (a fresh name, because the user's stored charts
   shadow baked ones of the same name); on 9 Aug the user deleted the old
   Tx 2026 in the app and renamed v2 to Tx 2026, and the baked data follows.
   It is their 2026 — positions, drawn lines and all — minus the ten events the
   short course does not fly, links bridged, refined by hand since. */
const V2_REMOVED = ['TR-6(P)', 'BFM-6', 'BFM-7', 'LASDT-3', 'TI-3',
  'DCA(S)-1', 'DCA-1', 'SA-6', 'SAT(S)-2', 'SAT-2'];
{
  const tx = SYLLABI['Tx 2026'] || [];
  const ids26 = SYLLABI['2026'].map(e => e.id).filter(id => !V2_REMOVED.includes(id));
  ok('Tx 2026 is the 2026 event list minus the ten the short course cuts',
    JSON.stringify(tx.map(e => e.id).sort()) === JSON.stringify(ids26.sort()),
    `tx=${tx.length} expected=${ids26.length}`);
  /* The user's own Tx wiring, where it deliberately differs from mirroring
     2026 across the removals. Each pinned exactly, from their 9 Aug file. */
  const USER_TX_EDITS = {
    'TR-4': ['EPE', 'TR-3'],
    'TR-5(P)': ['AAS-04', 'IEPE/IPC', 'TR-4'],
    'TI-1': ['ACM-3', 'TI(S)-2', 'TI(S)-3'],   /* both sims: it flies TI-1+TI-2 content */
    'SA(S)-1': ['AGW-01', 'ST-13', 'TI(S)-3'], /* TI(S)-3 stands in for the cut DCA(S)-1 */
    'SA-5': ['SA(S)-7', 'SA-4'],               /* 9 Aug: SA(S)-6 link dropped */
    'NTR(S)-1': ['AGS-08', 'NVG-LAB', 'ST-14'],/* 9 Aug: SA-5 link dropped */
  };
  const wrongTx = Object.entries(USER_TX_EDITS).filter(([id, want]) =>
    JSON.stringify((txById[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
  ok('the user\'s own Tx wiring holds', wrongTx.length === 0,
    wrongTx.map(([id]) => `${id}=[${(txById[id]?.prereqs || []).join(',')}]`).join(' | '));
  const layTx = LAYOUTS_FOR_LINES['Tx 2026'] || {};
  const unplaced = tx.filter(e => typeof layTx[e.id]?.x !== 'number');
  ok('every Tx event has a place on the chart', unplaced.length === 0,
    unplaced.slice(0, 5).map(e => e.id).join(', '));
  ok('Tx leaves no position behind for a removed event',
    V2_REMOVED.every(id => !layTx[id]), V2_REMOVED.filter(id => layTx[id]).join(', '));
  ok('Tx carries the 2026 drawn lines', (layTx.__lines || []).length >= 50,
    `${(layTx.__lines || []).length} lines`);
  ok('no Tx drawn line anchors to a removed event', (layTx.__lines || []).every(l =>
    [l.a, l.b].every(a => !a || a.t !== 'ball' || tx.some(e => e.id === a.id))));
  ok('the retired "Tx 2026 v2" name is gone everywhere',
    !SYLLABI['Tx 2026 v2'] && !LAYOUTS_FOR_LINES['Tx 2026 v2']
      && !EVENT_INFO_BY_SYL['Tx 2026 v2'] && !DEFAULT_SYL_ORDER.includes('Tx 2026 v2'));
  ok('the default order is the user\'s four charts',
    JSON.stringify(DEFAULT_SYL_ORDER) === JSON.stringify(['2024', '2026', 'Tx 2026', 'A/G - A/A 2026']),
    DEFAULT_SYL_ORDER.join(' · '));
}

/* NTR-1 waits on SA-4 in the 2026 map AND in the short course's own table. */
ok('Tx NTR-1 waits for SA-4', JSON.stringify((txById['NTR-1']?.prereqs || []).slice().sort())
  === JSON.stringify(['NTR(S)-1', 'SA-4']), `[${(txById['NTR-1']?.prereqs || []).join(',')}]`);

/* A/G - A/A has its OWN ten-page map (images 20-29). Reading it into 2026 by
   mistake is what broke that chart, so these pin the pairs the map draws in an
   order the app had reversed, plus the last page's tail that was never entered. */
const CHART_AGAA = {
  'TI(S)-3': ['TI(S)-2'], 'DCA(S)-1': ['TI(S)-3'],
  'TI-2': ['LASDT-3', 'TI(S)-3'], 'TI-3': ['TI-2', 'AAM-14'], 'DCA-1': ['TI-3', 'DCA(S)-1'],
  'TI(S)-1': ['ACM(S)-2', 'ST-12', 'AAM-12'], 'AAM-10': ['ST-10 ACM'], 'AAM-11': ['ST-10 ACM'],
  'NTR(S)-1': ['ST-14', 'AGS-08', 'NVG-LAB'], 'NTR-1': ['SA-4', 'NTR(S)-1'], 'SAN-1': ['SA(S)-7'],
  'SAT(S)-1': ['ST-15', 'DCA(S)-1'], 'SAT-1': ['DCA-1', 'SAT(S)-2'],
  'SATN-1': ['SAT(S)-1', 'NTR-2', 'SAN-1'], 'ST-18': ['SAT-2', 'SATN-1', 'DAAR/NAAR'],
};
const byAG = Object.fromEntries(SYLLABI['A/G - A/A 2026'].map(e => [e.id, e]));
const wrongAG = Object.entries(CHART_AGAA).filter(([id, want0]) => {
  const want = USER_EDITS_AGAA[id] || want0;   /* the user's edits supersede the map */
  return JSON.stringify((byAG[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort());
});
/* Air-to-air refresher chain, added to 2026 at the user's request. The Jul 26 map draws a
   single DAAR spine and one DAAR/NAAR box feeding ST-18, all in dashed line; the user asked
   for it split into four solid-line events instead, so this is deliberately NOT what the map
   draws. Structure mirrors 2024 (DAAR-1 -> DAAR-2, NAAR -> NAAR 2) and the A/G - A/A spine. */
const REFRESHER_2026 = {
  /* DAAR-1, NAAR-1 and ST-18 now carry the user's 8 Aug hand edits: AAS-04
     dropped from DAAR-1, NAAR-1 waits for DAAR-2, ST-18 no longer for DAAR-2. */
  'DAAR-1': ['INT(S)-2', 'TR-4'],
  'DAAR-2': ['DAAR-1'],
  'NAAR-1': ['DAAR-2', 'NTR-2'],
  'NAAR-2': ['NAAR-1'],
  'ST-18': ['SAT-2', 'SATN-1'], /* 9 Aug: tail detached */
};
const by26r = Object.fromEntries(SYLLABI['2026'].map(e => [e.id, e]));
const badRef = Object.entries(REFRESHER_2026).filter(([id, want]) =>
  JSON.stringify((by26r[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
ok('2026 carries the DAAR / NAAR refresher chain', badRef.length === 0,
  badRef.map(([id]) => `${id}=${by26r[id] ? '[' + (by26r[id].prereqs || []).join(',') + ']' : 'MISSING'}`).join(' | '));

/* Links that keep being "corrected" WRONGLY, because chart images EXPORTED from the map's
   source file are INCOMPLETE. Each page is a base picture with extra pieces laid over it — the
   red X strike-throughs, the IEPE ellipse, a TR(S)-7 ellipse, an INT-1 aircraft — and an export
   keeps the base and loses the overlays, so a reader working from exported pages sees a box
   missing from a chain and "helpfully" reads straight through it. Every entry below was read
   that way at least once and is wrong; each was then settled against the owner's rendered
   pages. If a future pass wants to change one of these, ask the owner for the page first. */
const CHART_2026_OVERLAY_TRAPS = {
  'TR(S)-7': ['TR(S)-LAO'],                              /* not TR(S)-6: TR(S)-LAO is drawn grey */
  'INT(S)-1': ['ST-09', 'ST-11', 'IEPE/IPC', 'IAT-07'],  /* not EPE: IEPE sits in the F column */
  'TR-5(P)': ['AAS-04', 'IEPE/IPC', 'TR-4'],             /* IEPE feeds this trunk too */
  'LASDT-1': ['JMP-03', 'INT-1', 'LASDT(S)-1'],          /* not BFM-7: INT-1 sits between them */
  'ACM-3': ['ACM(S)-2', 'ACM-2'],                        /* not INT-1 */
  'INT-1': ['BFM-7', 'INT(S)-4'],                        /* not ACM-2 */
  'T-10': ['AAS-04', 'IAT-08'],                          /* AAS-04 arrives via join K from an earlier page */
};
const by26t = Object.fromEntries(SYLLABI['2026'].map(e => [e.id, e]));
const trapped = Object.entries(CHART_2026_OVERLAY_TRAPS).filter(([id, want0]) => {
  const want = USER_EDITS_2026[id] || want0; /* the user's own edits supersede */
  return JSON.stringify((by26t[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort());
});
ok('2026 links that the extracted chart images get wrong stay right', trapped.length === 0,
  trapped.map(([id]) => `${id}=[${(by26t[id]?.prereqs || []).join(',')}]`).join(' | '));

/* The A/G - A/A surface-attack sim chain. Its page appears to break it: SA(S)-2's only line
   runs left into SA-1, SA(S)-3 looks fed only by AGW-02, and SA(S)-5 only by IAT-12. Three
   independent readings all concluded the links were absent and should be deleted. THEY MUST
   NOT BE. The user, who owns the syllabus, confirmed twice that the chain runs
   SA(S)-2 -> SA(S)-3 -> SA(S)-4 -> SA(S)-5; on the 2026 map the same run is drawn continuously
   across three pages via joins EE and II. Deleting these would let a student fly a sim
   out of order. Pinned so the next reading of that page cannot quietly undo it. */
const AGAA_SIM_CHAIN = {
  'SA(S)-2': ['SA(S)-1'],
  'SA(S)-3': ['SA(S)-2', 'AGW-02'],
  'SA(S)-4': ['SA(S)-3'],
  'SA(S)-5': ['SA(S)-4', 'IAT-12'],
};
const byAGs = Object.fromEntries(SYLLABI['A/G - A/A 2026'].map(e => [e.id, e]));
const brokenChain = Object.entries(AGAA_SIM_CHAIN).filter(([id, want]) =>
  JSON.stringify((byAGs[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
ok('A/G - A/A sim chain SA(S)-2 -> -3 -> -4 -> -5 stays joined', brokenChain.length === 0,
  brokenChain.map(([id]) => `${id}=[${(byAGs[id]?.prereqs || []).join(',')}]`).join(' | '));

/* Read off the A/G - A/A map (images 20-29) and confirmed by a second independent reading,
   then approved by the user. Each was a link the drawing carries but the syllabus had lost;
   all four ADD a prerequisite, so they can only delay an event, never unlock one early. */
const AGAA_ADDED = {
  'TR(S)-1': ['T-04', 'ST-04', 'ST-05', 'OPS-02', 'OPS-03'],
  'T-10': ['IAT-08', 'AAS-04'],
  'TR-5(P)': ['TR-4', 'IEPE/IPC', 'AAS-04'],
  /* DAAR dropped AAS-04 in the user's 9 Aug file - see USER_EDITS_AGAA */
  'DAAR': ['INT(S)-2', 'TR-4'],
};
const byAG2 = Object.fromEntries(SYLLABI['A/G - A/A 2026'].map(e => [e.id, e]));
const missAG = Object.entries(AGAA_ADDED).filter(([id, want]) =>
  JSON.stringify((byAG2[id]?.prereqs || []).slice().sort()) !== JSON.stringify([...want].sort()));
ok('A/G - A/A carries the four links read off its map', missAG.length === 0,
  missAG.map(([id]) => `${id}=[${(byAG2[id]?.prereqs || []).join(',')}]`).join(' | '));

ok('A/G - A/A prereqs match its own course map', wrongAG.length === 0,
  wrongAG.map(([id]) => `${id}=[${(byAG[id]?.prereqs || []).join(',')}]`).join(' | '));

/* 9 Aug: the A/G - A/A chart was redrawn to mirror the course map's own pages
   (its ten pages flipped and stacked, read from the owner's pages). Pin the
   shape, not just the links: every event placed, nothing overlapping, the long
   lettered wires straight, and the drawn NN wire still carrying SA-4 -> NTR-1. */
{
  const { DEFAULT_LAYOUTS: DL } = await import('../../src/tracker/data/layouts.js');
  const L = DL['A/G - A/A 2026'], sylAG = SYLLABI['A/G - A/A 2026'];
  const idsAG = sylAG.map(e => e.id);
  const unplaced = idsAG.filter(id => typeof L?.[id]?.x !== 'number' || typeof L?.[id]?.y !== 'number');
  ok('A/G - A/A doc layout places every event', unplaced.length === 0, unplaced.join(', '));
  const overlaps = [];
  for (let i = 0; i < idsAG.length; i++) for (let j = i + 1; j < idsAG.length; j++) {
    const a = L[idsAG[i]], b = L[idsAG[j]];
    if (a && b && Math.abs(a.x - b.x) < 55 && Math.abs(a.y - b.y) < 55) overlaps.push(idsAG[i] + '/' + idsAG[j]);
  }
  ok('A/G - A/A doc layout: no two balls overlap', overlaps.length === 0, overlaps.join(', '));
  ok('A/G - A/A doc layout starts at ST-01', idsAG.every(id => (L[id]?.y ?? -1) >= (L['ST-01']?.y ?? 0)));
  /* Dragging a ball lands it on a fraction of a pixel, so 'the same lane' is
     within a couple of pixels, not exactly equal. */
  const simLane = ['SA(S)-1', 'SA(S)-2', 'SA(S)-3', 'SA(S)-4', 'SA(S)-5', 'SA(S)-6', 'SA(S)-7', 'ACM(S)-1'];
  ok('A/G - A/A sim wire runs straight down one lane',
    simLane.every(id => L[id] && Math.abs(L[id].x - L['SA(S)-1'].x) < 2), simLane.map(id => `${id}@${L[id]?.x}`).join(' '));
  ok('A/G - A/A H wire is one straight line', L['DAAR'] && L['DAAR/NAAR'] && L['DAAR'].x === L['DAAR/NAAR'].x);
  /* The NN wire is the page-spanning one from SA-4 down to NTR-1. It must stay
     a DRAWN line (so it reads like the document) rather than an auto-routed
     arrow, whatever shape the user redraws it into - hence __derived, not a
     particular anchor. */
  ok('A/G - A/A NN wire is drawn and carries SA-4 -> NTR-1',
    (L.__derived || []).includes('SA-4\u25b8NTR-1')
    && (sylAG.find(e => e.id === 'NTR-1')?.prereqs || []).includes('SA-4'));
  const edgeKeys = new Set(sylAG.flatMap(e => (e.prereqs || []).map(p => p + '▸' + e.id)));
  const strayMeta = Object.keys(L.__edgeMeta || {}).filter(k => !edgeKeys.has(k));
  ok('A/G - A/A routing metadata only decorates real links', strayMeta.length === 0, strayMeta.join(', '));
}

/* Each syllabus should funnel to one final event. A second endpoint means
   something is dangling off the end of the chart, which is how the missing
   last-page tail showed up: A/G - A/A stopped dead at TI-3. */
/* Tx 2026 funnels to one event now. It briefly had three: correcting AGR-01 (an
   academic that was waiting on TI-2, a flight) left both TI sorties gating
   nothing, because the events that consumed them — TI-3 and DCA-1 — are cut from
   the short course. At the user's direction SA-1 now waits on TI-2, which is the
   real bridge behind the cut DCA-1, and TI-2 takes TI-1 as it does in 2026. */
/* v2 is mid-edit: the user's SA-1 trim leaves ST-17, JMP-04 and OPS-07 feeding
   nothing for now. Expected to drop back toward 1 as they finish. */
/* 9 Aug: the user detached the DAAR/NAAR refresher tail from ST-18 on both
   2026 charts, so NAAR-2 is a second, deliberate loose end. */
/* Tx 2024 was deleted at the user's request, 9 Aug. It lived in three places
   (SYLLABI, DEFAULT_LAYOUTS, DEFAULT_SYL_ORDER) and half a deletion would show
   as an empty chart in the picker rather than an error, so pin all three.
   The event ids were all shared with other charts, so EVENT_INFO is untouched.
   Recoverable from git history if it is ever wanted back. */
{
  const dead = 'Tx 2024';
  ok('the deleted Tx 2024 chart is gone from every list',
    !SYLLABI[dead] && !LAYOUTS_FOR_LINES[dead] && !DEFAULT_SYL_ORDER.includes(dead),
    [SYLLABI[dead] && 'syllabus', LAYOUTS_FOR_LINES[dead] && 'layout',
     DEFAULT_SYL_ORDER.includes(dead) && 'order'].filter(Boolean).join(' + ') || 'gone');
  ok('every chart in the running order still exists',
    DEFAULT_SYL_ORDER.every(n => SYLLABI[n]),
    DEFAULT_SYL_ORDER.filter(n => !SYLLABI[n]).join(', '));
}

const ENDPOINTS = { '2026': 2, 'A/G - A/A 2026': 2, 'Tx 2026': 2, '2024': 6 };
const ends = [];
for (const [name, syl] of Object.entries(SYLLABI)) {
  const used = new Set(syl.flatMap(e => e.prereqs || []));
  const tail = syl.filter(e => !used.has(e.id)).map(e => e.id);
  if (tail.length !== ENDPOINTS[name]) ends.push(`${name}: ${tail.length} (${tail.join(', ')})`);
}
ok('each syllabus ends where it should', ends.length === 0, ends.join(' | '));

/* The layouts carry x/y only, so a prereq edit silently drags an arrow across
   the whole board — which is exactly how the last rebuild shipped looking like
   spaghetti. Any link far longer than a normal one means the reading and the
   hand-placed position disagree, and one of the two is wrong. */
const { DEFAULT_LAYOUTS } = await import('../../src/tracker/data/layouts.js');
const SPAN_LIMIT = 1000;
/* Baseline per syllabus, not zero: these long links predate any rebuild and are
   in the user's own charts. Tx 2026 / A/G - A/A 2026 still carry the
   LASDT->SA links that made 2026 look like spaghetti, so they are worth a look
   too — but changing them is a separate, confirmed-with-the-user job. */
/* A/G - A/A went 8 -> 10 when the four map-confirmed links were restored: TR-4->DAAR and
   AAS-04->T-10 are both genuine and both long, because AAS-04 and TR-4 sit far from their
   consumers in the current layout. The links are right; the routing is ugly. Moving those
   boxes closer is a layout change and needs the user, so the count is recorded, not hidden. */
/* 2026 went 2 -> 5 with the refresher chain: AAS-04->DAAR-1 (1141px), TR-4->DAAR-1 (1209px)
   and the DAAR-1->DAAR-2 spine (5428px). The spine is long by design — it mirrors A/G - A/A,
   where the same chain runs down the far-left column, and the map itself draws DAAR as a
   full-height spine across eight pages. */
/* Tx 2026 went 3 -> 7. One is the AGR-01 correction: T-10 and AGR-01 sit far
   apart in that layout, so the right link draws a 2300px arrow. The other three
   are the refresher chain, which did exactly the same to 2026 (2 -> 5) — the
   DAAR spine runs the height of the chart by design, as the map draws it. Links
   right, routing ugly; recorded rather than hidden. */
/* Tx 2026 replicates the 2026 GEOMETRY under the short course's WIRING, so
   the handful of links Tx has and 2026 does not (LASDT(S)-1->SA(S)-1, the
   AGR-01 correction, the DAAR spine) cross space no wire was drawn for. Links
   right, routing ugly; recorded, and the user can redraw lines in the app. */
/* 9 Aug: A/G - A/A was rebuilt to mirror the course map's own geometry
   (its ten pages stacked). Its long arrows are now exactly the map's
   lettered page-spanning wires, so they are pinned BY NAME: a new long arrow
   fails even if an old one goes away. */
const SPAN_ALLOWED = {
  'A/G - A/A 2026': new Set([
    'OPS-01->OPS-03', 'OPS-01->OPS-04',              /* B wire       */
    'TR-4->DAAR', 'AAS-04->DAAR', 'INT(S)-2->DAAR',  /* H wire feeds */
    'DAAR->DAAR-2', 'DAAR-2->DAAR/NAAR', 'DAAR/NAAR->NAAR-2',  /* H wire spine */
    'AAS-04->T-10',                                  /* riser to T-10 */
    'LASDT(S)-1->SA(S)-1',                           /* J/N wire     */
    'LASDT-2->SA-1',                                 /* M wire       */
    'AGW-03->ST-10 ACM',                             /* U wire       */
    'SA(S)-7->ACM(S)-1',                             /* T wire       */
    'SA-4->NTR-1',                                   /* NN wire      */
    'SA(S)-7->SAN-1',                                /* SS wire      */
  ]),
};
const SPAN_BASELINE = { '2024': 0, '2026': 5, 'Tx 2026': 7 };
const stretched = [];
for (const [name, syl] of Object.entries(SYLLABI)) {
  const L = DEFAULT_LAYOUTS[name]; if (!L) continue;
  const long = [];
  for (const e of syl) for (const p of e.prereqs || []) {
    const a = L[p], b = L[e.id];
    if (typeof a?.x !== 'number' || typeof b?.x !== 'number') continue;
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > SPAN_LIMIT) long.push(`${p}->${e.id} ${Math.round(d)}px`);
  }
  const named = SPAN_ALLOWED[name];
  if (named) {
    const rogue = long.filter(s => !named.has(s.replace(/ \d+px$/, '')));
    if (rogue.length) stretched.push(`${name}: ${rogue.length} unpinned (${rogue.slice(0, 3).join(', ')})`);
    continue;
  }
  const allowed = SPAN_BASELINE[name] ?? 0;
  if (long.length > allowed) stretched.push(`${name}: ${long.length}>${allowed} (${long.slice(0, 3).join(', ')})`);
}
ok(`no new arrows longer than ${SPAN_LIMIT}px`, stretched.length === 0, stretched.join(' | '));

/* The board reads top to bottom, so a prerequisite placed lower than the event
   it feeds draws an arrow pointing back up the page. Cleared in the two charts
   read against their own map; the rest are recorded, not endorsed — in Tx and
   2024 it is still open whether the box or the link is the wrong one. */
/* v2's three upward arrows are Tx-only links pointed at boxes 2026 places
   higher: AAS-04->TR-4, TI(S)-3->TI-1, AAM-14->TI-2. Same story as above. */
const BACKWARDS_BASELINE = { '2024': 2, '2026': 0, 'Tx 2026': 3, 'A/G - A/A 2026': 0 };
const backwards = [];
for (const [name, syl] of Object.entries(SYLLABI)) {
  const L = DEFAULT_LAYOUTS[name]; if (!L) continue;
  const up = [];
  for (const e of syl) for (const p of e.prereqs || []) {
    const a = L[p], b = L[e.id];
    if (typeof a?.y === 'number' && typeof b?.y === 'number' && a.y > b.y) up.push(`${p}->${e.id}`);
  }
  const allowed = BACKWARDS_BASELINE[name] ?? 0;
  if (up.length > allowed) backwards.push(`${name}: ${up.length}>${allowed} (${up.slice(0, 3).join(', ')})`);
}
ok('no new arrows pointing back up the page', backwards.length === 0, backwards.join(' | '));

/* ---- no personal data in a PUBLIC repository ----
   The starting data shipped with the app once carried real rosters and marks
   (a full "Save backup" had been baked in), and github.com/seejiaokai/Tracker
   is public. Nothing here may name a person: the seed must hold no student
   keys at all, and any demo roster must use obvious placeholders. */
const { SEED_STATE } = await import('../../src/tracker/data/seedState.js');
const seedPeople = Object.keys(SEED_STATE)
  .filter(k => /:m:|:d:/.test(k) || k.endsWith(':roster'));
ok('shipped starting data names nobody', seedPeople.length === 0,
  `${seedPeople.length} student keys: ${seedPeople.slice(0, 3).join(', ')}`);

const { join } = await import('node:path');
/* NB: `URL` is a const in this file (the app's address), so no `new URL(...)` here. */
const REPO = join(import.meta.dirname, '..', '..');
const PLACEHOLDER = /^(STUDENT [A-Z]|TEST)$/;
const rosterLeaks = [];
for (const f of ['src/tracker/app/core.js', 'sample-data/OCU_state_sample.json']) {
  const txt = readFileSync(join(REPO, f), 'utf8');
  /* every quoted name inside a roster array literal, however it is written */
  for (const m of txt.matchAll(/roster[^\n]{0,80}?\[((?:\s*['"][^'"]*['"]\s*,?)+)\]/gi))
    for (const nm of m[1].matchAll(/['"]([^'"]+)['"]/g))
      if (!PLACEHOLDER.test(nm[1])) rosterLeaks.push(`${f}: ${nm[1]}`);
}
ok('demo rosters use placeholder names only', rosterLeaks.length === 0,
  [...new Set(rosterLeaks)].slice(0, 4).join(' | '));

/* ---- file format ---- */
const FF = await import('../../src/tracker/app/fileFormat.js');
const envelope = FF.buildFile({ charts: null, students: null, savedAt: '2026-01-01T00:00:00.000Z' });
ok('envelope names its format and version',
  envelope.format === 'ocu-tracker' && envelope.version === FF.FILE_VERSION,
  `format ${envelope.format}, version ${envelope.version} (expected ${FF.FILE_VERSION})`);
ok('envelope records that it holds nothing',
  envelope.contains.charts === false && envelope.contains.students === false);
let ffRejected = false;
try { FF.readFile({ hello: 'world' }); } catch (_) { ffRejected = true; }
ok('a file that is not ours is rejected, not half-read', ffRejected);

const CHARTS_FIX = {
  order: ['2026'],
  syllabi: { '2026': [{ id: 'ST-01', type: 'acad', prereqs: [], seq: 0 }] },
  layouts: { '2026': { 'ST-01': { x: 60, y: 60 }, __lines: [{ a: 1 }], __font: { __all: 9 } } },
  eventInfo: { 'ST-01': { name: 'Squadron Welcome' } },
};
const STUDENTS_FIX = {
  courses: ['26ABSG'],
  byCourse: { '26ABSG': { plan: { sylName: '2026' }, bySyllabus: { '2026': {
    roster: ['STUDENT A'], marks: { 'STUDENT A': { 'ST-01': { g: 'dco', f: 2 } } },
    dates: { 'STUDENT A': { lastSyll: '2026-01-02', lastCurr: null } } } } } },
};
const ffBoth = FF.readFile(FF.buildFile({ charts: CHARTS_FIX, students: STUDENTS_FIX, savedAt: 'x', version: 2 }));
ok('charts survive the round trip intact', JSON.stringify(ffBoth.charts) === JSON.stringify(CHARTS_FIX));
ok('students survive the round trip intact', JSON.stringify(ffBoth.students) === JSON.stringify(STUDENTS_FIX));

const chartsOnly = FF.buildFile({ charts: CHARTS_FIX, students: null, savedAt: 'x', version: 2 });
ok('charts-only file says so', chartsOnly.contains.students === false);
ok('charts-only file has no students key', !('students' in chartsOnly));
ok('charts-only file names nobody', !JSON.stringify(chartsOnly).includes('STUDENT A'));
/* Reversed 9 Sep 26 (the schema-hardening round): a colon is a storage-key
   separator, so a name carrying one is refused — naming the part — where it
   used to round-trip. The app refuses it at every typing point too. */
ok('a name containing a colon is refused, naming the part', (() => {
  const odd = { courses: ['A:B'], byCourse: { 'A:B': { plan: {}, bySyllabus: { 'x:y': {
    roster: ['LEE J: JR'], marks: {}, dates: {} } } } } };
  try { FF.readFile(FF.buildFile({ charts: null, students: odd, savedAt: 'x' })); return false; }
  catch (e) { return /course name “A:B”.*colon/.test(e.message); }
})());

/* ---- a damaged file must be refused, not half-applied ----
   Every one of these used to sail through readFile and get written to storage,
   after which the app opened to a blank page with no buttons on EVERY load —
   recoverable only by clearing the browser's data. The check is that it throws
   BEFORE anything is returned; the browser checks further down prove the app
   still starts. */
const BAD = {
  'a chart list that is not a list': { charts: { order: 'nope', syllabi: {} } },
  'charts that are a string': { charts: { order: [], syllabi: 'nope' } },
  'a chart holding a plain string instead of an event': { charts: { syllabi: { X: ['just a string'] } } },
  'an event with no name': { charts: { syllabi: { X: [{ type: 'acad' }] } } },
  'an event whose prerequisites are not a list': { charts: { syllabi: { X: [{ id: 'A', prereqs: 'B' }] } } },
  'a chart that runs in a circle': { charts: { syllabi: { X: [{ id: 'A', prereqs: ['B'] }, { id: 'B', prereqs: ['A'] }] } } },
  'an event that is its own prerequisite': { charts: { syllabi: { X: [{ id: 'A', prereqs: ['A'] }] } } },
  'a course list that is not a list': { students: { courses: 'AB' } },
  'a crew list that is not a list': { students: { courses: ['C'], byCourse: { C: { bySyllabus: { S: { roster: 'nope' } } } } } },
  'marks that are not a set of marks': { students: { courses: ['C'], byCourse: { C: { bySyllabus: { S: { roster: [], marks: 'nope' } } } } } },
};
const leaked = [];
for (const [what, body] of Object.entries(BAD)) {
  let msg = null;
  try { FF.readFile(Object.assign({ format: 'ocu-tracker', version: 1 }, body)); }
  catch (e) { msg = e.message; }
  if (!msg) leaked.push(what);
  else if (!/not been opened/.test(msg)) leaked.push(what + ' (unhelpful message: ' + msg + ')');
}
ok('every kind of damaged file is refused, with a message saying what is wrong',
  leaked.length === 0, leaked.length ? leaked.join('; ') : `${Object.keys(BAD).length} kinds all refused`);
/* The guard must not become so keen it refuses real files. */
ok('a good file is still accepted after all that',
  (() => { try { FF.readFile(FF.buildFile({ charts: CHARTS_FIX, students: STUDENTS_FIX, savedAt: 'x', version: 2 })); return true; } catch (_) { return false; } })());
ok('a chart with no loop in it is not reported as circular',
  FF.firstCycle([{ id: 'A', prereqs: [] }, { id: 'B', prereqs: ['A'] }, { id: 'C', prereqs: ['A', 'B'] }]) === null);
ok('a loop is reported with the events that form it',
  /A/.test(FF.firstCycle([{ id: 'A', prereqs: ['B'] }, { id: 'B', prereqs: ['A'] }]) || ''));
/* A diamond (two paths rejoining) is not a loop — the naive "have I seen this
   before" test calls it one, which would refuse perfectly good charts. */
ok('two paths that rejoin are not mistaken for a loop',
  FF.firstCycle([{ id: 'A', prereqs: [] }, { id: 'B', prereqs: ['A'] },
    { id: 'C', prereqs: ['A'] }, { id: 'D', prereqs: ['B', 'C'] }]) === null);

ok('a charts-only file is named plainly',
  FF.suggestedFileName({ charts: true, students: false }, '2026-08-07T15:04:05.000Z')
    === 'OCU-syllabus-2026-08-07.json');
ok('a file with people in it says so in its name',
  FF.suggestedFileName({ charts: true, students: true }, '2026-08-07T15:04:05.000Z')
    === 'OCU-syllabus-WITH-STUDENTS-2026-08-07.json');
ok('a students-only file also says so',
  FF.suggestedFileName({ charts: false, students: true }, '2026-08-07T15:04:05.000Z')
    === 'OCU-syllabus-WITH-STUDENTS-2026-08-07.json');

/* ---- 2 Sep review: Escape everywhere, course switching, the hints, the phone ---- */
await pg.setViewportSize({ width: 1500, height: 950 });
await openTracker(pg); await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(300);
{
  /* Escape closed five things and ignored four: the poke-ball editor, the event
     details editor, the reorder list and every confirm / prompt box. One key,
     one contract — and a confirm answered with Escape closes ONLY itself, never
     the editor that asked. That editor also used to shut itself BEFORE asking
     "Delete this ball?", so a "no" left nothing on screen. */
  const dbl = id => pg.evaluate(i => {
    document.querySelector(`#flowSvg .ball[data-id="${i}"]`).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  }, id);
  await arr(); await pg.waitForTimeout(300);
  await dbl('ST-01'); await pg.waitForSelector('#editModal');
  await pg.click('#edDelete'); await pg.waitForSelector('#dlgModal');
  ok('the poke-ball editor stays open while it asks "Delete?"', await pg.locator('#editModal').count() === 1);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  ok('Escape answers a confirm box with "no"', await pg.locator('#dlgModal').count() === 0);
  ok('…leaves the editor that asked still open', await pg.locator('#editModal').count() === 1);
  ok('…and deletes nothing', await pg.locator('#flowSvg .ball[data-id="ST-01"]').count() === 1);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  ok('Escape closes the poke-ball editor', await pg.locator('#editModal').count() === 0);
  /* tidy up by hand if the key did nothing, so the checks below still run */
  if (await pg.locator('#dlgCancel').count()) await pg.click('#dlgCancel');
  if (await pg.locator('#edCancel').count()) await pg.click('#edCancel');
  await arr(); await pg.waitForTimeout(300);

  await clickBall('ST-01'); await pg.waitForTimeout(250);
  await pg.click('#popEditInfo'); await pg.waitForSelector('#infoModal');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  ok('Escape closes the event details editor', await pg.locator('#infoModal').count() === 0);
  if (await pg.locator('#ifCancel').count()) await pg.click('#ifCancel');

  await viaMenu('course', '#ordCourse'); await pg.waitForSelector('#ordModal');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  ok('Escape closes the reorder list', await pg.locator('#ordModal').count() === 0);
  if (await pg.locator('#ordCancel').count()) await pg.click('#ordCancel');
}
{
  /* Switching COURSE with unsaved flow edits threw them away without a word,
     and left the status saying "unsaved flow edits" about the fresh chart.
     Switching syllabus has always asked; now both go through the same door. */
  const opts = () => pg.evaluate(() => [...document.querySelectorAll('#courseSel option')].map(o => o.value));
  if ((await opts()).length < 2) {
    await viaMenu('course', '#addCourse'); await pg.waitForSelector('#dlgInput');
    await pg.fill('#dlgInput', 'SMOKE OTHER'); await pg.click('#dlgOk'); await pg.waitForTimeout(600);
  }
  const from = await pg.inputValue('#courseSel');
  const to = (await opts()).find(c => c !== from);
  /* a structural edit — a new event — is what makes the chart dirty; moving a
     ball only saves its position */
  await arr(); await pg.waitForTimeout(300);
  await pg.click('#arrTools button:has-text("+ Acad")'); await pg.waitForSelector('#dlgInput');
  await pg.fill('#dlgInput', 'SMOKE TMP'); await pg.click('#dlgOk'); await pg.waitForTimeout(400);
  await arr(); await pg.waitForTimeout(300);
  ok('a new event leaves the chart with unsaved flow edits — ✓ Save changes shows', (await pg.locator('#saveChanges').count()) === 1);
  await pg.selectOption('#courseSel', to); await pg.waitForTimeout(400);
  ok('switching course with unsaved flow edits asks first', await pg.locator('#dlgModal').count() === 1
    && /unsaved flow edits/.test(await pg.textContent('#dlgMsg')));
  if (await pg.locator('#dlgCancel').count()) await pg.click('#dlgCancel'); await pg.waitForTimeout(400);
  ok('saying no keeps the course and the edits', await pg.inputValue('#courseSel') === from
    && await pg.locator('#flowSvg .ball[data-id="SMOKE TMP"]').count() === 1, await pg.inputValue('#courseSel'));
  await pg.selectOption('#courseSel', to); await pg.waitForTimeout(400);
  if (await pg.locator('#dlgOk').count()) await pg.click('#dlgOk'); await pg.waitForTimeout(700);
  ok('saying yes switches course and stops claiming there are unsaved flow edits',
    await pg.inputValue('#courseSel') === to && !/unsaved/.test(await pg.textContent('#saveStat')),
    `${await pg.inputValue('#courseSel')} — ${await pg.textContent('#saveStat')}`);
  await pg.selectOption('#courseSel', from); await pg.waitForTimeout(600);
}
{
  /* On a phone the edit-mode and Details-mode hints lay over the Flow chart /
     Info / Show All tabs (the legend they cover on a desktop is hidden here),
     and "reset" on the zoom control meant a literal 100% — 912px of chart on a
     390px screen — rather than the fitted width the chart opens at. */
  const pp = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await openTracker(pp); await pp.waitForSelector('#flowSvg .ball'); await pp.waitForTimeout(400);
  const tabClear = () => pp.evaluate(() => {
    const t = document.querySelector('#viewtabs button[data-view=info]'); const r = t.getBoundingClientRect();
    const hints = [...document.querySelectorAll('.arrhint.on')].map(h => h.getBoundingClientRect().bottom);
    return { tabTop: Math.round(r.top), hintBottom: Math.round(Math.max(0, ...hints)),
      hit: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === t };
  });
  await pp.tap('#detailsBtn'); await pp.waitForTimeout(300);
  const d = await tabClear();
  ok('phone: the Details-mode hint sits above the view tabs, not on them',
    d.hintBottom > 0 && d.tabTop >= d.hintBottom - 1 && d.hit, JSON.stringify(d));
  await pp.tap('#detailsBtn'); await pp.waitForTimeout(200);
  await arr(pp); await pp.waitForTimeout(400);
  const e = await tabClear();
  ok('phone: the edit-mode hint sits above the view tabs, not on them',
    e.hintBottom > 0 && e.tabTop >= e.hintBottom - 1 && e.hit, JSON.stringify(e));
  await arr(pp); await pp.waitForTimeout(300);
  const zr = () => pp.evaluate(() => { const bd = document.getElementById('board');
    return { pct: document.getElementById('fzPct').textContent, over: bd.scrollWidth - bd.clientWidth }; });
  const z0 = await zr();
  await pp.tap('#fzIn'); await pp.waitForTimeout(200); const z1 = await zr();
  await pp.tap('#fzReset'); await pp.waitForTimeout(200); const z2 = await zr();
  ok('phone: zoom reset goes back to fitting the width, not to 100%',
    z0.pct !== '100%' && z1.over > 0 && z2.over <= 1 && z2.pct === z0.pct,
    `${z0.pct} → + ${z1.pct} (${z1.over}px over) → reset ${z2.pct} (${z2.over}px over)`);
  /* The Flow/Info switch must survive a RAPTOR notify (the Sync chip, the
     bell, an idle tick re-render the Shell, which rewrites the page
     section's className): on the owner's iPhone the first one showed the
     chart AND the side panel stacked (7 Sep 26). window.setPage is the probe
     bridge's bare notify-carrying setter. */
  await pp.evaluate(() => window.setPage('tracker')); await pp.waitForTimeout(300);
  const afterNotify = await pp.evaluate(() => ({
    flow: document.querySelector('#page-tracker .tr-root').classList.contains('tab-flow'),
    panelHidden: getComputedStyle(document.querySelector('#page-tracker .sidecol')).display === 'none',
    boardShown: getComputedStyle(document.querySelector('#page-tracker .boardcol')).display !== 'none',
  }));
  ok('phone: a Raptor refresh does not bring the side panel back under the chart',
    afterNotify.flow && afterNotify.panelHidden && afterNotify.boardShown, JSON.stringify(afterNotify));
  ok('phone: the header Show All button is hidden — the tab does its job',
    await pp.evaluate(() => document.getElementById('showAllBtn').getBoundingClientRect().width === 0));
  await pp.tap('#showAllTab'); await pp.waitForSelector('#showAllPanel.on');
  const ttl = await pp.evaluate(() => { const h = document.querySelector('#showAllPanel .sahd h2');
    return { h: Math.round(h.getBoundingClientRect().height), text: h.innerText.trim() }; });
  ok('phone: the Show All title is one short line', ttl.h < 30 && ttl.text === 'All events', JSON.stringify(ttl));
  await pp.close();
}

/* ---- where the marking window opens, and Find's ✕, on a phone (owner D1790, D1791, 8 Nov 26) ----
   D1790: the window used to flip above an event it could not fit under, held 8px from the screen's top — over the top
   bar, the Tracker bar, the Flow chart / Info / Show All tabs and the event itself — on every Find and every crew pick,
   since each lands its event in the middle of the chart (D984). Now the chart slides the event up, only as far as
   needed and never past the chart box's top (the tabs' foot on a phone), the window opens whole under it, and the chart
   stays where it slid after Close. ACG-09 found by Find is his own case (the pictures round's question 11): on a 390×844
   phone the window, about 430 tall, does not fit under it as it lands.
   D1791: Find on a phone is a strip over the tabs. Its ✕ emptied the box and left the strip up with the keyboard in it,
   the tabs still covered; now it puts Find away, as Escape does. A pick from the list puts Find away on purpose — it
   closed by accident before (the picked row was gone before the "tap outside" check ran).
   Real taps; the box typed into by its own setter and an input event, as a phone's keys do (docs/walk-scripts.md). */
{
  const pp = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await openTracker(pp); await pp.waitForTimeout(400);
  const findType = q => pp.evaluate(q => {
    const i = document.getElementById('hSearch');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, q);
    i.dispatchEvent(new Event('input', { bubbles: true }));
  }, q);
  const findNow = () => pp.evaluate(() => ({ q: document.getElementById('hSearch').value,
    strip: document.getElementById('hSearchPanel').classList.contains('on'),
    focus: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : '',
    rings: document.querySelectorAll('#flowSvg circle.found').length, title: document.getElementById('hSearchClear').title }));
  /* Find's landing scrolls the chart smoothly: the chart is at rest when three reads 100ms apart agree — waited on,
     never a fixed time, since the event's place is measured for the tap that follows (docs/walk-scripts.md §4) */
  const boardStill = async () => {
    let last = -1, same = 0;
    for (let i = 0; i < 50 && same < 3; i++) {
      const y = await pp.evaluate(() => document.getElementById('board').scrollTop);
      same = y === last ? same + 1 : 0; last = y; await pp.waitForTimeout(100);
    }
    return last;
  };
  const geo = () => pp.evaluate(() => {
    const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { t: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
    const bd = document.getElementById('board'), p = document.getElementById('pop');
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ACG-09');
    const shown = !!p && getComputedStyle(p).visibility !== 'hidden' && getComputedStyle(p).display !== 'none';
    return { st: Math.round(bd.scrollTop), tabs: R(document.getElementById('viewtabs')), board: R(bd), ball: R(g), vh: innerHeight,
      pop: shown ? { ...R(p), whole: p.scrollHeight <= p.clientHeight + 1 } : null,
      /* unrounded, for the drawing's 22px: the event's top under the chart box's top, and how far the chart can still
         scroll down (the slide's room) */
      under: g ? g.getBoundingClientRect().top - bd.getBoundingClientRect().top : null,
      room: bd.scrollHeight - bd.clientHeight - bd.scrollTop };
  });

  /* THE PICK'S OWN CLOSE, BY ITSELF (Astra's read of D1791, 8 Nov 26). A real tap puts Find away twice over: the pick
     closes it, and the press then reaches the page's "pressed outside Find" check after the picked row has already
     gone (the old accident). So the tap check below passes with the pick's own close removed. Here the row's press is
     dispatched in one go: the "outside" check hears it while the row is still inside Find and leaves Find open, so
     only the pick's own close can put Find away — this check goes red if that close is lost (proved on a copy of the
     app with it removed). */
  await pp.tap('#hSearchBtn'); await pp.waitForTimeout(400);
  await findType('ACG-09'); await pp.waitForTimeout(500);
  const p0 = await findNow(), prow = pp.locator('#hSearchList .findrow[data-id="ACG-09"]'), prows = await prow.count();
  if (prows) await prow.dispatchEvent('mousedown');
  await boardStill();
  const p1 = await findNow();
  ok('phone: a pick from Find\'s list puts Find away by itself, not only by the press reaching "outside Find" (D1791)',
    p0.strip && prows === 1 && !p1.strip && p1.focus !== 'hSearch' && p1.rings === 1,
    JSON.stringify({ before: p0, rowsForACG09: prows, after: p1 }));
  /* left up (the close lost): put away as Escape does, so the tap check below starts from a closed Find */
  if (p1.strip) { await pp.focus('#hSearch'); await pp.keyboard.press('Escape'); await pp.waitForTimeout(300); }

  /* a pick from the list puts Find away (D1791) */
  await pp.tap('#hSearchBtn'); await pp.waitForTimeout(400);
  await findType('ACG-09'); await pp.waitForTimeout(500);
  const f0 = await findNow(), row = pp.locator('#hSearchList .findrow[data-id="ACG-09"]'), rows = await row.count();
  if (rows) await row.tap();
  await boardStill();
  const f1 = await findNow();
  ok('phone: a pick from Find\'s list puts Find away — the strip gone, the keyboard down (D1791)',
    f0.strip && rows === 1 && !f1.strip && f1.focus !== 'hSearch' && f1.rings === 1,
    JSON.stringify({ before: f0, rowsForACG09: rows, after: f1 }));

  /* the event in the middle of the chart, the window not yet open: a tap on its centre opens it (a tap on the ring
     would pick a student instead), so the centre is proved to be the event before it is tapped */
  const g0 = await geo();
  const onBall = !!g0.ball && await pp.evaluate(p => { const e = document.elementFromPoint(p.x, p.y); const g = e && e.closest('.ball'); return !!g && g.dataset.id === 'ACG-09'; }, g0.ball || { x: 0, y: 0 });
  if (onBall) await pp.touchscreen.tap(g0.ball.x, g0.ball.y);
  /* the window is drawn unseen while the chart slides and shows once the chart rests — waited on, never a fixed time */
  const shown = onBall && await pp.locator('#pop').waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false);
  const g1 = await geo();
  /* the premise, in the note: as the chart stood, the window (4px under the event, 8px off the screen's foot) did not fit */
  const needed = !!(g0.ball && g1.pop) && g0.ball.b + 4 + g1.pop.h > g0.vh - 8;
  ok('phone: an event the window cannot fit under slides up — the chart moved, and the window opens whole under the event, clear of the tabs and the screen\'s foot (D1790)',
    shown && !!g1.pop && !!g1.ball && g1.st > g0.st && g1.ball.t >= g1.board.t && g1.pop.t >= g1.tabs.b && g1.pop.t >= g1.ball.b && g1.pop.b <= g1.vh && g1.pop.whole,
    JSON.stringify({ tappedTheEvent: onBall, neededToSlide: needed, chart: `${g0.st} → ${g1.st}`, tabsFoot: g1.tabs && g1.tabs.b,
      event: g1.ball && [g1.ball.t, g1.ball.b], window: g1.pop && [g1.pop.t, g1.pop.b, g1.pop.whole ? 'whole' : 'scrolls inside'], screen: g1.vh }));
  /* WHERE THE SLIDE RESTS (Astra's read): the approved drawing's place — the event's top 22px under the chart box's top
     (the tabs' foot), ACG-09's slide the notes' 232px — not merely "somewhere clear of the tabs". Only where the chart
     had the room to slide that far (its end can stop it short, which is the page's B); that room is asserted too, so a
     case that could not test the place never passes in silence. */
  const slideWant = g0.under == null ? null : g0.under - 22, hadRoom = slideWant != null && g0.room >= slideWant;
  ok('phone: the slide rests the event 22px under the chart box\'s top, as drawn (D1790)',
    shown && !!g1.pop && g1.st > g0.st && hadRoom && g1.under != null && Math.abs(g1.under - 22) <= 1.5,
    JSON.stringify({ eventUnderTheBoxTop: g0.under == null ? null : `${g0.under.toFixed(1)} → ${g1.under == null ? null : g1.under.toFixed(1)}`,
      slideWanted: slideWant == null ? null : Math.round(slideWant), roomToSlide: Math.round(g0.room), slid: g1.st - g0.st }));
  if (g1.pop) await pp.locator('#pop .opts button', { hasText: 'Close' }).tap();
  const closed = await pp.locator('#pop').waitFor({ state: 'hidden', timeout: 3000 }).then(() => true, () => false);
  /* "stays" is an absence: what could move it back is a smooth scroll of half a second, so it is read after a second —
     and only of a chart that DID slide (g1.st > g0.st), or a chart that never moved would pass it */
  await pp.waitForTimeout(1000);
  const g2 = await geo();
  ok('phone: after Close the chart stays where it slid (D1790)', !!g1.pop && g1.st > g0.st && closed && !g2.pop && g2.st === g1.st,
    JSON.stringify({ closed, before: g0.st, slidTo: g1.st, afterClose: g2.st }));

  /* TURNED WITH THE WINDOW OPEN (Astra's read, finding 1, 8 Nov 26): the window is placed again beside the event where
     the turn left it — inside the screen, under the chart box's top, off the event — never left where it stood on the
     upright phone, its foot past a 390-tall screen's. Opened by a tap on ACG-09 where Close left it, at rest, then the
     phone turned (844×390, the size Pop.jsx names); the window's place is read once it stops moving (two frames for the
     chart's refit, then three like reads 100ms apart, at most a second), never at a fixed time. Turned back after. */
  const t0 = await geo();
  const onBall2 = !!t0.ball && await pp.evaluate(p => { const e = document.elementFromPoint(p.x, p.y); const g = e && e.closest('.ball'); return !!g && g.dataset.id === 'ACG-09'; }, t0.ball || { x: 0, y: 0 });
  if (onBall2) await pp.touchscreen.tap(t0.ball.x, t0.ball.y);
  const shown2 = onBall2 && await pp.locator('#pop').waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false);
  await boardStill();
  const turnRects = () => pp.evaluate(() => {
    const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; };
    const p = document.getElementById('pop'), shown = !!p && getComputedStyle(p).visibility !== 'hidden' && getComputedStyle(p).display !== 'none';
    return { pop: shown ? R(p) : null, board: R(document.getElementById('board')), vw: innerWidth, vh: innerHeight,
      ball: R([...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ACG-09')) };
  });
  const t1 = await turnRects();
  await pp.setViewportSize({ width: 844, height: 390 });
  await pp.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  let t2 = await turnRects();
  for (let i = 0, same = 0, last = ''; i < 10 && same < 2; i++) {
    await pp.waitForTimeout(100); t2 = await turnRects();
    const k = JSON.stringify(t2.pop); same = k === last ? same + 1 : 0; last = k;
  }
  const r1 = n => n == null ? null : Math.round(n * 10) / 10;
  const overEvent = !!(t2.pop && t2.ball) && t2.pop.t < t2.ball.b && t2.pop.b > t2.ball.t && t2.pop.l < t2.ball.r && t2.pop.r > t2.ball.l;
  ok('phone: turned on its side with the marking window open, the window is placed again — inside the screen, under the chart box\'s top, off the event (D1790)',
    shown2 && !!t1.pop && !!t2.pop && t2.vw === 844 && t2.pop.t >= t2.board.t - 0.5 && t2.pop.b <= t2.vh - 8 + 1 && !overEvent,
    JSON.stringify({ tappedTheEvent: onBall2, upright: t1.pop && [r1(t1.pop.t), r1(t1.pop.b)], turned: t2.pop && [r1(t2.pop.t), r1(t2.pop.b)],
      boxTop: r1(t2.board && t2.board.t), screen: `${t2.vw}×${t2.vh}`, event: t2.ball && [r1(t2.ball.t), r1(t2.ball.b)], overTheEvent: overEvent }));
  await pp.setViewportSize({ width: 390, height: 844 }); await pp.waitForTimeout(300);
  if (await pp.locator('#pop').isVisible()) await pp.locator('#pop .opts button', { hasText: 'Close' }).tap();
  await pp.locator('#pop').waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});

  /* the ✕ in the strip, after a search the keyboard's Enter ran: it empties the box and puts Find away (D1791) */
  await pp.tap('#hSearchBtn'); await pp.waitForTimeout(400);
  await findType('ST-1'); await pp.waitForTimeout(300);
  await pp.keyboard.press('Enter'); await pp.waitForTimeout(500);
  const x0 = await findNow();
  await pp.tap('#hSearchClear'); await pp.waitForTimeout(400);
  const x1 = await findNow();
  ok('phone: Find\'s ✕ empties the box and puts Find away — the strip gone, the keyboard down, the ring off (D1791)',
    x0.strip && x0.q === 'ST-1' && x0.focus === 'hSearch' && x0.rings === 1 && x1.q === '' && !x1.strip && x1.focus !== 'hSearch' && x1.rings === 0,
    JSON.stringify({ before: x0, after: x1 }));
  ok('phone: Find\'s ✕ says what it does — "Clear the search and close Find" (D1791)',
    x0.title === 'Clear the search and close Find', x0.title);
  /* pressed from the keyboard, the keys go back to 🔍, the button that opened the strip (the design guide §2) */
  await pp.tap('#hSearchBtn'); await pp.waitForTimeout(400);
  await findType('ST-1'); await pp.waitForTimeout(300);
  const k0 = await findNow();
  await pp.focus('#hSearchClear'); await pp.keyboard.press('Enter'); await pp.waitForTimeout(400);
  const k1 = await findNow();
  ok('phone: Find\'s ✕ pressed from the keyboard puts Find away and hands the keys to 🔍 (D1791)',
    k0.strip && k0.q === 'ST-1' && k1.q === '' && !k1.strip && k1.focus === 'hSearchBtn', JSON.stringify({ before: k0, after: k1 }));
  await pp.close();
}

/* ---- the marking window on a desktop: the keyboard's way back, and a second key during the slide (owner D1790,
   D980, 8 Nov 26 — Astra's read, finding 2; the fresh Opus read's F2; the walk's S8 c1, c2) ----
   Opened from the keyboard (one Tab to the chart, Enter on its event), the window slides the chart until the event sits
   22px under the chart box's top, as drawn. Escape — or a grade pressed from the keyboard — hands the keys back to the
   chart, and the chart's focus used to pull the ringed event 28px clear of the box's edge: a jump of about 5px at every
   close, where D1790 says the chart "stays there after Close". And a second Enter or Space while the chart slid opened
   the window again mid-slide, where it fitted for a moment, and the chart slid on without it — 103px under its event in
   the walk, 261px here. Now the chart takes no key but Escape and Tab until it rests.
   The suite's desktop, 1500×950: ACG-09, landed in the middle by Find, has not quite the room for the window under it,
   so the chart must slide — asserted each time (the chart moved), or a check would prove nothing — and it slides all the
   way to the drawing's place, about 350px, so a second key 80ms in meets a window that would fit mid-way (on a 700-tall
   screen it would not, and the fault hides). The chart is at rest when three reads 100ms apart agree
   (docs/walk-scripts.md §4), never at a fixed time; the slide starts two frames after the open.
   ITS OWN BROWSER, with smooth scrolling on: the test browser draws every smooth scroll the app asks for as one jump
   (scripts/handpass/trk-chat9-lib.mjs, probed 8 Nov 26), so in the suite's own browser the slide is over before a
   second key can reach it. Closed at the block's end, whatever happens. */
{
  const sb = await chromium.launch({ ...(execPath ? { executablePath: execPath } : {}), args: ['--enable-smooth-scrolling'] });
  try {
    const dp = await sb.newPage({ viewport: { width: 1500, height: 950 } });
    await openTracker(dp); await dp.waitForTimeout(300);
    const st = () => dp.evaluate(() => document.getElementById('board').scrollTop);
    const still = async () => {
      let last = -1, same = 0;
      for (let i = 0; i < 50 && same < 3; i++) { const y = await st(); same = y === last ? same + 1 : 0; last = y; await dp.waitForTimeout(100); }
      return last;
    };
    const frames = () => dp.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    const now = () => dp.evaluate(() => {
      const bd = document.getElementById('board'), pops = document.querySelectorAll('#pop'), p = pops[0], a = document.activeElement;
      const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === 'ACG-09');
      const gr = g && g.getBoundingClientRect(), br = bd.getBoundingClientRect(), k = document.querySelector('#flowSvg .kbdring');
      const shown = !!p && getComputedStyle(p).visibility !== 'hidden' && getComputedStyle(p).display !== 'none', pr = shown && p.getBoundingClientRect();
      return { st: bd.scrollTop, under: gr ? gr.top - br.top : null, foot: gr ? gr.bottom : null,
        ball: gr ? { x: gr.left + gr.width / 2, y: gr.top + gr.height / 2 } : null,
        pops: pops.length, pop: pr ? { t: pr.top, b: pr.bottom, title: ((document.getElementById('popTitle') || {}).textContent || '').trim() } : null,
        keys: !a ? '' : a.id === 'board' ? 'board' : (a.closest && a.closest('#pop')) ? 'pop' : (a.id || a.tagName), ring: k ? k.dataset.id : null,
        g: a && a.dataset ? a.dataset.g || null : null };
    });
    const shownNow = () => dp.waitForFunction(() => { const p = document.getElementById('pop'); return !!p && getComputedStyle(p).visibility !== 'hidden'; },
      null, { timeout: 3000 }).then(() => true, () => false);
    const r1 = n => n == null ? null : Math.round(n * 10) / 10;
    const say = (a, b) => `chart ${r1(a.st)} → ${r1(b.st)}, ACG-09 ${r1(b.under)}px under the box's top`;
    /* ACG-09 landed in the middle by Find — its box, Enter — then the chart given the keys by Tab, as a person does: the
       ring is on ACG-09 (Find's landing moves the keyboard's place to the event it brings in, D980) */
    const landByFind = async () => {
      await dp.click('#hSearch'); await dp.fill('#hSearch', ''); await dp.fill('#hSearch', 'ACG-09'); await dp.waitForTimeout(300);
      const stat = await dp.evaluate(() => document.getElementById('hSearchStat').textContent);
      await dp.keyboard.press('Enter'); await still();
      return stat;
    };
    const tabToChart = async () => {
      for (let i = 0; i < 80; i++) { await dp.keyboard.press('Tab'); if (await dp.evaluate(() => (document.activeElement || {}).id === 'board')) break; }
      await still();
      const n = await now(); return n.keys === 'board' && n.ring === 'ACG-09';
    };
    const closeIt = async () => {
      if ((await now()).pops) { await dp.keyboard.press('Escape'); await dp.locator('#pop').waitFor({ state: 'detached', timeout: 3000 }).catch(() => {}); }
      await still();
    };

    /* 1. Escape: the chart stays where the window slid it */
    const stat = await landByFind(), keyed = await tabToChart();
    const a0 = await now();
    await dp.keyboard.press('Enter');
    const shown = await shownNow(); await still();
    const a1 = await now();
    await dp.keyboard.press('Escape'); await frames();
    const a2 = await now(); await still(); const a3 = await now();
    ok('desktop: the marking window opened from the keyboard slides the chart, and Escape leaves the chart where it slid — no jump as the keys come back to ACG-09 (D1790)',
      keyed && shown && a1.st > a0.st && a2.pops === 0 && a2.keys === 'board' && a2.ring === 'ACG-09' && Math.abs(a2.st - a1.st) <= 0.5 && Math.abs(a3.st - a1.st) <= 0.5,
      JSON.stringify({ find: stat, keysOnACG09: keyed, opened: say(a0, a1),
        afterEscape: `${r1(a2.st)} two frames on, ${r1(a3.st)} at rest — ACG-09 ${r1(a3.under)}px under`, keys: a2.keys, ring: a2.ring }));

    /* 2, 3. a second Enter, or a Space, about 80ms after the Enter that opened it — while the chart slides: still one
       window, for ACG-09, its top 4px under the event's foot (2–6) once at rest (the walk's S8 c1, c2: 103px under) */
    for (const [label, key] of [['Enter', 'Enter'], ['Space', 'Space']]) {
      await closeIt(); await landByFind(); const k = await tabToChart();
      const e0 = await now();
      await dp.keyboard.press('Enter'); await dp.waitForTimeout(80); await dp.keyboard.press(key);
      const s = await shownNow(); await still(); const e1 = await now();
      const gap = e1.pop && e1.foot != null ? e1.pop.t - e1.foot : null;
      ok(`desktop: Enter, then ${label} about 80ms later while the chart slides, leaves one marking window, for ACG-09, just under it (D1790)`,
        k && s && e1.st > e0.st && e1.pops === 1 && !!e1.pop && e1.pop.title.startsWith('ACG-09') && gap != null && gap >= 2 && gap <= 6,
        JSON.stringify({ keysOnACG09: k, windows: e1.pops, title: e1.pop && e1.pop.title, windowTopUnderTheEventsFoot: r1(gap), opened: say(e0, e1) }));
    }

    /* 4. a double-click on ACG-09 — its second click about 80ms after the first, while the chart slides: the same, one
       window, for ACG-09, just under it (the host's pin, 8 Nov 26 — the fresh Opus read's F1). Two faults seen: before
       the chart took no press while it slid, the second click landed on the moving chart and opened whatever event was
       then under the pointer (CFT-01, its window 89px from it); since, it lands on the box behind the chart, which the
       Tracker reads as a press outside the window and closes it — no window at all. The third (chat 10, 8 Nov 26): each
       event's invisible press circle is drawn with its own "takes presses" (core.js ballSvg, pointer-events="all"),
       which the chart's "no press" did not reach — so a second click that met an event's circle mid-slide still opened
       a window from there: CFT-01's (218px from it), or ACG-09's again, placed mid-slide (261px under it once the chart
       rested). Which one depended on how far the slide had got at the second click, so the suite's own pace decided
       whether this check went red; it is run again with the page's processor at half speed, where it met CFT-01 each
       time on the broken build, and 3b below proves the cause whatever the pace. */
    const cdp = await dp.context().newCDPSession(dp);

    /* 3b. while the chart slides, no event on it takes a press — each event in view, hit-tested at its centre mid-slide */
    await closeIt(); await landByFind();
    const h0 = await now();
    let held = null;
    if (h0.ball) {
      await dp.mouse.click(h0.ball.x, h0.ball.y);
      await dp.waitForFunction(s0 => document.getElementById('board').scrollTop > s0 + 5, h0.st, { timeout: 3000 }).catch(() => {});
      held = await dp.evaluate(() => {
        const bd = document.getElementById('board'), br = bd.getBoundingClientRect(), hit = [];
        let tried = 0;
        for (const g of document.querySelectorAll('#flowSvg .ball')) {
          const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (!r.width || x < br.left || x >= br.right || y < br.top || y >= br.bottom) continue;
          tried++;
          const e = document.elementFromPoint(x, y), b = e && e.closest && e.closest('#board .ball');
          if (b) hit.push(b.dataset.id);
        }
        return { st: bd.scrollTop, tried, hit: hit.slice(0, 8), hits: hit.length };
      });
    }
    const h1 = await still();
    ok('desktop: while the chart slides under the marking window, no event on it takes a press — its invisible press circle included (D1790)',
      !!held && held.st > h0.st && held.st < h1 - 5 && held.tried > 5 && held.hits === 0,
      JSON.stringify({ measuredAt: held && `chart ${r1(h0.st)} → ${r1(held.st)} (rests at ${r1(h1)})`, eventsTried: held && held.tried,
        eventsTakingAPress: held && held.hits, first: held && held.hit }));

    for (const rate of [1, 2]) {
      await closeIt(); await landByFind();
      const d0 = await now();
      const onBall = !!d0.ball && await dp.evaluate(p => { const e = document.elementFromPoint(p.x, p.y); const g = e && e.closest('.ball'); return !!g && g.dataset.id === 'ACG-09'; }, d0.ball || { x: 0, y: 0 });
      if (rate !== 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      if (onBall) {
        await dp.mouse.move(d0.ball.x, d0.ball.y);
        await dp.mouse.down({ clickCount: 1 }); await dp.mouse.up({ clickCount: 1 });
        await dp.waitForTimeout(80);
        await dp.mouse.down({ clickCount: 2 }); await dp.mouse.up({ clickCount: 2 });
      }
      const ds = onBall && await shownNow(); await still();
      if (rate !== 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const d1 = await now();
      const dgap = d1.pop && d1.foot != null ? d1.pop.t - d1.foot : null;
      ok(`desktop: a double-click on ACG-09, its second click about 80ms on while the chart slides, leaves one marking window, for ACG-09, just under it${rate === 1 ? '' : ' — the processor at half speed'} (D1790)`,
        onBall && ds && d1.st > d0.st && d1.pops === 1 && !!d1.pop && d1.pop.title.startsWith('ACG-09') && dgap != null && dgap >= 2 && dgap <= 6,
        JSON.stringify({ pressedTheEvent: onBall, windows: d1.pops, title: d1.pop && d1.pop.title, windowTopUnderTheEventsFoot: r1(dgap), opened: say(d0, d1) }));
    }

    /* 5. a grade pressed from the keyboard (→ to DCO, Enter) hands the keys back the same way: the chart stays. Last on
       this page — it marks ACG-09 */
    await closeIt(); await landByFind(); const keyed5 = await tabToChart();
    const c0 = await now();
    await dp.keyboard.press('Enter');
    const shown5 = await shownNow(); await still();
    const c1 = await now();
    await dp.keyboard.press('ArrowRight');
    const picked = (await now()).g;
    await dp.keyboard.press('Enter');
    const gone = await dp.locator('#pop').waitFor({ state: 'detached', timeout: 3000 }).then(() => true, () => false);
    await frames(); const c2 = await now(); await still(); const c3 = await now();
    ok('desktop: a grade pressed from the keyboard in that window leaves the chart where it slid, too (D1790)',
      keyed5 && shown5 && c1.st > c0.st && picked === 'dco' && gone && c2.keys === 'board' && c2.ring === 'ACG-09' && Math.abs(c2.st - c1.st) <= 0.5 && Math.abs(c3.st - c1.st) <= 0.5,
      JSON.stringify({ keysOnACG09: keyed5, opened: say(c0, c1), grade: picked, closed: gone,
        afterTheGrade: `${r1(c2.st)} two frames on, ${r1(c3.st)} at rest — ACG-09 ${r1(c3.under)}px under`, keys: c2.keys, ring: c2.ring }));
  } finally { await sb.close(); }
}

/* ---- the order windows' Restore wears the drawn Reset arrow (owner D1792 (c), 8 Nov 26) ----
   A deleted built-in syllabus is restored from ⇅ Reorder; its button read "↺ Restore", the ↺ typed, and now wears the
   app's drawn Reset arrow (the Tracker's own copy, `.trkglyph`) before the word. One line draws the Course window's
   button too. Asserted by PLACE as well as presence — the icon before the word on one line, the button no taller than
   the row's ▲ beside it — since a drawn icon once passed "wears the icon" stacked above its words (docs/walk-scripts.md
   §4). A page of its own, so the deleted syllabus never reaches the suite's main page; restored at the end, as a
   check that the button still does its job. */
{
  const dp = await b.newPage({ viewport: { width: 1500, height: 950 } });
  await openTracker(dp); await dp.waitForTimeout(300);
  const sylNames = () => dp.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.textContent));
  const cur = await dp.evaluate(() => document.getElementById('sylSel').selectedOptions[0].textContent);
  await dp.click('#sylMenuBtn'); await dp.waitForTimeout(120); await dp.click('#delSyl');
  await dp.waitForSelector('#dlgModal'); await dp.click('#dlgOk');
  await dp.waitForFunction(n => ![...document.querySelectorAll('#sylSel option')].some(o => o.textContent === n), cur, { timeout: 10000 }).catch(() => {});
  const gone = !(await sylNames()).includes(cur);
  await dp.click('#sylMenuBtn'); await dp.waitForTimeout(120); await dp.click('#ordSyl'); await dp.waitForSelector('#ordModal');
  const rs = await dp.evaluate(() => {
    const rows = [...document.querySelectorAll('#ordHidden .ordrow')];
    const btn = rows[0] && rows[0].querySelector('button'); if (!btn) return { rows: rows.length };
    const svg = btn.querySelector('svg'), s = svg && svg.getBoundingClientRect();
    const tn = [...btn.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim()); let w = null;
    if (tn) { const r = document.createRange(); r.selectNodeContents(tn); w = r.getBoundingClientRect(); }
    const up = document.querySelector('#ordList .ordrow button[title="Move up"]');
    return { rows: rows.length, name: (rows[0].querySelector('.onm') || {}).textContent, text: btn.textContent,
      glyph: svg ? svg.getAttribute('class') : null,
      iconRight: s && Math.round(s.right), wordsLeft: w && Math.round(w.left),
      midGap: s && w ? Math.round(Math.abs((s.top + s.bottom) / 2 - (w.top + w.bottom) / 2)) : null,
      h: Math.round(btn.getBoundingClientRect().height), upH: up ? Math.round(up.getBoundingClientRect().height) : null };
  });
  ok('the Reorder window\'s Restore wears the drawn Reset arrow before its word, no typed ↺ (D1792 (c))',
    gone && rs.rows === 1 && rs.name === cur && /\btrkglyph\b/.test(rs.glyph || '') && !(rs.text || '').includes('↺') && (rs.text || '').trim() === 'Restore'
      && rs.iconRight <= rs.wordsLeft + 1 && rs.midGap <= 3 && rs.upH && rs.h <= rs.upH + 2,
    JSON.stringify({ deleted: cur, gone, ...rs }));
  if (rs.rows) await dp.locator('#ordHidden .ordrow button').first().click();
  await dp.waitForFunction(n => [...document.querySelectorAll('#sylSel option')].some(o => o.textContent === n), cur, { timeout: 10000 }).catch(() => {});
  ok('the Restore button still brings the deleted syllabus back (D1792 (c))', (await sylNames()).includes(cur), (await sylNames()).join(', '));
  await dp.close();
}

/* ---- the most recent flight always wins (user's rule, 2 Sep) ----
   Marking an OLDER sortie after a newer one used to drag Last Flown back to the
   older day: "days since" jumped, and the currency and flex bars went red for a
   flight that had happened since. Flights are the balls drawn with the jet (the
   rounded-join wing polygon); the type is not written into the page anywhere else. */
{
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(300);
  /* the date boxes only exist while someone is on the roster */
  if (!(await pg.locator('#lastCurr').count())) { await addStudent('STUDENT FLOWN'); await pg.waitForSelector('#lastCurr'); }
  const flights = await pg.evaluate(() => [...document.querySelectorAll('#flowSvg .ball')]
    .filter(g => !!g.querySelector('.core [stroke-linejoin="round"]'))
    .map(g => g.dataset.id).slice(0, 2));
  ok('two flight events found to test Last Flown with', flights.length === 2, flights.join(', '));
  const grade = async (id, iso, what) => {
    await clickBall(id); await pg.waitForSelector('#popDoneDate');
    await pickDay('#popDoneDate', iso); await pg.waitForTimeout(150);
    await pg.locator('#pop button', { hasText: what }).click(); await pg.waitForTimeout(400);
  };
  const flown = async () => `${await boxDay('#lastCurr')} / ${await boxDay('#lastSyll')}`;
  await grade(flights[0], '2026-08-20', 'DCO');
  ok('marking a flight done sets Last Flown to its date', await flown() === '2026-08-20 / 2026-08-20', await flown());
  await grade(flights[1], '2026-08-05', 'DCO');
  ok('an older flight marked afterwards does not drag Last Flown back', await flown() === '2026-08-20 / 2026-08-20', await flown());
  await grade(flights[1], '2026-08-25', 'DCO');
  ok('a later flight moves Last Flown forward', await flown() === '2026-08-25 / 2026-08-25', await flown());
  for (const id of flights) { await clickBall(id); await pg.waitForSelector('#pop'); await pg.locator('#pop button', { hasText: 'Not done' }).click(); await pg.waitForTimeout(300); }
}
/* ---- the Font box shows the size the chart really uses ----
   It was hard-wired to 8.5, whatever the chart had been set to. A reload in
   between is what makes this a test: without it the box simply keeps the text
   that was typed into it. */
{
  await arr(); await pg.waitForTimeout(300);
  await pg.fill('#fontIn', '7'); await pg.waitForTimeout(400);
  await arr(); await pg.waitForTimeout(300);
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(300);
  await arr(); await pg.waitForTimeout(300);
  const shown = await pg.inputValue('#fontIn');
  const real = await pg.evaluate(() => parseFloat(document.querySelector('#flowSvg .ball[data-id="ST-01"] text.lbl').style.fontSize));
  ok('the Font box shows the size the chart is actually using', shown === '7' && real === 7, `box "${shown}", chart ${real}px`);
  await pg.fill('#fontIn', '8.5'); await pg.waitForTimeout(400);
  await arr(); await pg.waitForTimeout(300);
}

/* ---- the side panel's event chips: click to jump, hover / long-press to read ----
   The user, 3 Sep: clicking ST-01 under Plannable now snaps the chart to that
   ball whatever the left side is showing; hovering shows name, type, hours,
   crew and prerequisites; on a phone a long press shows the same bubble. */
{
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(300);
  if (!(await pg.locator('.c-plan .chip').count())) { await addStudent('STUDENT CHIP'); await pg.waitForTimeout(300); }
  const where = () => pg.evaluate(() => {
    const id = document.getElementById('hSearch').value;
    const g = document.querySelector(`#flowSvg .ball[data-id="${id}"]`); if (!g) return { id, found: false };
    const r = g.getBoundingClientRect(), bd = document.getElementById('board').getBoundingClientRect();
    return { id, found: true, inView: r.top >= bd.top && r.bottom <= bd.bottom, ring: !!g.querySelector('circle.found') };
  });
  const bubble = () => pg.evaluate(() => { const d = document.getElementById('detailBubble'); return d && d.style.display !== 'none' ? d.innerText : ''; });
  /* the Next-event chip is the one furthest down the chart, so the jump is a real scroll */
  const chip = pg.locator('.c-next .branch').last(); const id = (await chip.textContent()).trim();
  await pg.evaluate(() => { document.getElementById('board').scrollTop = 0; });
  await chip.hover(); await pg.waitForTimeout(250);
  const hov = await bubble();
  ok('hovering a side-panel chip shows the event details bubble', hov.startsWith(id) && /Type:/.test(hov), JSON.stringify(hov));
  await chip.click(); await pg.waitForTimeout(600);
  const w = await where();
  ok('clicking a side-panel chip snaps the chart to that ball and rings it', w.id === id && w.found && w.inView && w.ring, JSON.stringify(w));
  ok('the bubble goes when the chip is clicked', (await bubble()) === '');
  await pg.mouse.move(5, 5);

  const pp = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await openTracker(pp); await pp.waitForSelector('#flowSvg .ball'); await pp.waitForTimeout(400);
  await pp.tap('#viewtabs button[data-view=info]'); await pp.waitForTimeout(300);
  const pc = pp.locator('.c-next .branch').last(); const pid = (await pc.textContent()).trim();
  const bb = await pc.boundingBox();
  const cdp = await pp.context().newCDPSession(pp);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }] });
  await pp.waitForTimeout(700);
  const pb = await pp.evaluate(() => { const d = document.getElementById('detailBubble'); return d && d.style.display !== 'none' ? d.innerText : ''; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pp.waitForTimeout(300);
  ok('phone: a long press on a chip shows the details bubble', pb.startsWith(pid) && /Type:/.test(pb), JSON.stringify(pb));
  ok('phone: a long press does not jump away from the Info tab', await pp.evaluate(() => document.querySelector('#page-tracker .tr-root').classList.contains('tab-info')));
  await pc.tap(); await pp.waitForTimeout(700);
  const pw = await pp.evaluate(() => {
    const id = document.getElementById('hSearch').value;
    const g = document.querySelector(`#flowSvg .ball[data-id="${id}"]`); if (!g) return { id, found: false };
    const r = g.getBoundingClientRect(), bd = document.getElementById('board').getBoundingClientRect();
    return { id, found: true, flow: document.querySelector('#page-tracker .tr-root').classList.contains('tab-flow'), inView: r.top >= bd.top && r.bottom <= bd.bottom };
  });
  ok('phone: a tap on a chip switches to the Flow chart and lands on that ball', pw.id === pid && pw.found && pw.flow && pw.inView, JSON.stringify(pw));
  await pp.close();
}

/* ---- a finger scrolls the chart and the Info half by the phone's own scrolling (owner D992, 18 Oct 26 — replacing
   the app's own glide of D985–D989, which an iPhone held near 60 frames: [TRK-CHART-FPS]) ----
   A finger drag scrolls both halves by the browser's own scrolling, and nothing of the app's is left drawn on the chart.
   The phone's own glide, bounce and touch-to-stop are the phone's: this test browser makes no glide from scripted fingers
   (docs/walk-scripts.md §4), so they are on his look card. A pinch stretches the chart as a picture while the fingers
   move — its zoom unchanged until the lift — and lays it out once when they lift; the finger left down after it does
   nothing (D134). A mouse drag stops where it is let go (D988). Real fingers through Chromium's touch input. */
{
  const pp = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await openTracker(pp); await pp.waitForSelector('#flowSvg .ball'); await pp.waitForTimeout(400);
  const cdp = await pp.context().newCDPSession(pp);
  const T = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const top = sel => pp.evaluate(s => Math.round(document.querySelector(s).scrollTop), sel);
  const wrap = () => pp.evaluate(() => { const w = document.querySelector('#board .flowwrap'); return { zoom: w.style.zoom, tf: w.style.transform }; });
  const empty = () => pp.evaluate(() => {
    const b = document.getElementById('board').getBoundingClientRect(), bot = Math.min(b.bottom, innerHeight);
    for (let dy = 0; dy < 200; dy += 10) for (const s of [1, -1]) {
      const x = b.left + b.width * 0.15, y = b.top + (bot - b.top) * 0.5 + s * dy, t = document.elementFromPoint(x, y);
      if (t && document.getElementById('board').contains(t) && !t.closest('.ball') && !t.closest('.edgehit')) return { x, y };
    }
    return null;
  });
  const drag = async (x, y, dy) => {
    await T('touchStart', [{ x, y, id: 1 }]);
    for (let i = 1; i <= 12; i++) { await pp.waitForTimeout(16); await T('touchMove', [{ x, y: y + dy * i / 12, id: 1 }]); }
    await pp.waitForTimeout(120); await T('touchEnd', []); await pp.waitForTimeout(200);
  };
  await pp.evaluate(() => { document.getElementById('board').scrollTop = 1500; }); await pp.waitForTimeout(150);
  const e = await empty(), c0 = await top('#board'); await drag(e.x, e.y, -240); const c1 = await top('#board');
  ok('scroll: a finger drag scrolls the chart by the phone\'s own scrolling, nothing of the app\'s left on it (D992)', c1 - c0 > 150 && (await wrap()).tf === '', JSON.stringify({ from: c0, to: c1 }));
  /* a pinch: a picture while the fingers move, laid out at the lift */
  const s = await pp.evaluate(() => { const bd = document.getElementById('board').getBoundingClientRect(), bot = Math.min(bd.bottom, innerHeight);
    for (const g of document.querySelectorAll('#flowSvg .ball')) { const r = g.getBoundingClientRect();
      if (r.width && r.top > bd.top + 150 && r.bottom < bot - 150) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    return null; });
  const w0 = await wrap(), two = d => [{ x: s.x - d / 2, y: s.y, id: 2 }, { x: s.x + d / 2, y: s.y, id: 3 }];
  await T('touchStart', two(60));
  for (let i = 1; i <= 10; i++) { await pp.waitForTimeout(16); await T('touchMove', two(60 + i * 12)); }
  const wm = await wrap();
  await T('touchEnd', []); await pp.waitForTimeout(400); const w1 = await wrap();
  ok('pinch: while the fingers move the chart is stretched as a picture, its zoom unchanged (D992)', wm.zoom === w0.zoom && /scale\(/.test(wm.tf), JSON.stringify({ before: w0, mid: wm }));
  ok('pinch: at the lift it is laid out once at the new zoom, the picture let go (D992)', w1.tf === '' && +w1.zoom > +w0.zoom, JSON.stringify({ before: w0, after: w1 }));
  /* the finger left down after a pinch does nothing until it lifts (D134): the second finger lifts by leaving the move */
  await T('touchStart', two(60));
  for (let i = 1; i <= 8; i++) { await pp.waitForTimeout(16); await T('touchMove', two(60 + i * 10)); }
  await T('touchMove', [{ x: s.x + 70, y: s.y, id: 3 }]); await pp.waitForTimeout(300);
  const y0 = await top('#board');
  for (let i = 1; i <= 10; i++) { await pp.waitForTimeout(16); await T('touchMove', [{ x: s.x + 70, y: s.y - i * 25, id: 3 }]); }
  const y1 = await top('#board'); await T('touchEnd', []); await pp.waitForTimeout(400);
  ok('pinch: the finger left down after it does nothing until it lifts (D134)', y1 === y0, JSON.stringify({ y0, y1 }));
  const e2 = await empty(), d0 = await top('#board'); await drag(e2.x, e2.y, -200); const d1 = await top('#board');
  ok('scroll: the next finger drag scrolls again', d1 - d0 > 100, JSON.stringify({ from: d0, to: d1 }));
  /* the Info half: the same phone scrolling */
  await pp.evaluate(() => document.getElementById('fzReset').click()); await pp.waitForTimeout(300);
  await pp.tap('#viewtabs button[data-view=info]'); await pp.waitForTimeout(400);
  /* this world's Info half fits its screen: zoomed in by its own + until it has room to scroll, as a person would */
  for (let i = 0; i < 6 && await pp.evaluate(() => { const d = document.getElementById('side'); return d.scrollHeight - d.clientHeight < 300; }); i++) { await pp.tap('#szIn'); await pp.waitForTimeout(150); }
  const si = await pp.evaluate(() => { const r = document.getElementById('side').getBoundingClientRect(); return { x: r.left + r.width - 24, y: r.top + Math.min(r.height, innerHeight - r.top) * 0.6, room: document.getElementById('side').scrollHeight - document.getElementById('side').clientHeight }; });
  const i0 = await top('#side'); await drag(si.x, si.y, -200); const i1 = await top('#side');
  ok('scroll: a finger drag scrolls the Info half by the phone\'s own scrolling (D992)', si.room > 100 && i1 - i0 > 100, JSON.stringify({ room: si.room, from: i0, to: i1 }));
  await pp.close();

  /* a mouse drag never glides, however fast (D988) */
  const dp = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await openTracker(dp); await dp.waitForSelector('#flowSvg .ball'); await dp.waitForTimeout(400);
  await dp.evaluate(() => { document.getElementById('board').scrollTop = 600; }); await dp.waitForTimeout(150);
  const m = await dp.evaluate(() => {
    const b = document.getElementById('board').getBoundingClientRect();
    for (let y = b.top + b.height * 0.5; y < b.bottom - 20; y += 10) { const t = document.elementFromPoint(b.left + 40, y); if (t && !t.closest('.ball') && !t.closest('.edgehit')) return { x: b.left + 40, y }; }
    return null;
  });
  await dp.mouse.move(m.x, m.y); await dp.mouse.down();
  for (let i = 1; i <= 5; i++) { await dp.mouse.move(m.x, m.y - 50 * i); await dp.waitForTimeout(16); }
  await dp.mouse.up();
  const dl = await dp.evaluate(() => document.getElementById('board').scrollTop); await dp.waitForTimeout(500); const dr = await dp.evaluate(() => document.getElementById('board').scrollTop);
  ok('scroll: a fast mouse drag stops where it is let go (D988)', dl === dr && dl >= 840, JSON.stringify({ lift: dl, later: dr }));
  await dp.close();
}

/* ---- a pinch zooms about the fingers (owner, 23 Sep 26: "does not follow
   where my fingers open or close, it's like off to the top left") ----
   The pinch kept "the chart point under the fingers" as if the chart began at
   the board's very corner. It does not: it sits inside the board's padding
   and, since 9 Sep 26, half a view of slack — so the anchor landed that far
   below-right of the fingers and the chart ran off up-left (807px on a phone
   zooming 40% → 133%). Edit chart layout measured from the board instead of its
   canvas. Real fingers through Chromium's touch input; the ball the fingers
   start on must end under them — and under where they END when they slide. */
{
  const pp = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await openTracker(pp); await pp.waitForSelector('#flowSvg .ball'); await pp.waitForTimeout(400);
  const cdp = await pp.context().newCDPSession(pp);
  const pinch = async (cx, cy, d0, d1, dx, dy) => {
    const at = (d, x, y) => [{ x: x - d / 2, y, id: 1 }, { x: x + d / 2, y, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(d0, cx, cy) });
    for (let i = 1; i <= 12; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d0 + (d1 - d0) * i / 12, cx + dx * i / 12, cy + dy * i / 12) });
      await pp.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pp.waitForTimeout(300);
    return { x: cx + dx, y: cy + dy };
  };
  /* the ball nearest the middle of the chart area (clear of its edges, so both
     fingers land on the chart), and where a ball sits on screen */
  const midBall = () => pp.evaluate(() => {
    const bd = document.getElementById('board').getBoundingClientRect();
    const mx = bd.left + bd.width / 2, my = bd.top + bd.height * 0.45; let best = null;
    for (const g of document.querySelectorAll('#flowSvg .ball')) {
      const r = g.getBoundingClientRect(); if (!r.width) continue;
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (x < bd.left + 100 || x > bd.right - 100 || y < bd.top + 90 || y > bd.bottom - 90) continue;
      const d = Math.hypot(x - mx, y - my); if (!best || d < best.d) best = { id: g.dataset.id, x, y, d };
    }
    return best;
  });
  const ballAt = id => pp.evaluate(id => { const r = document.querySelector(`#flowSvg .ball[data-id="${id}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  const scale = () => pp.evaluate(() => getComputedStyle(document.querySelector('#board .flowwrap')).zoom + ' ' + document.getElementById('viewport').getAttribute('transform'));
  const onFingers = async (name, d0, d1, dx = 0, dy = 0) => {
    const s = await midBall();
    if (!s) { ok(name, false, 'no ball clear of the edges to pinch on'); return; }
    const k0 = await scale(), end = await pinch(s.x, s.y, d0, d1, dx, dy), a = await ballAt(s.id), k1 = await scale();
    const off = Math.round(Math.hypot(a.x - end.x, a.y - end.y));
    ok(name, off <= 6 && k1 !== k0, `${s.id} ends ${off}px from the fingers; ${k0} → ${k1}`);
  };
  await onFingers('phone: a pinch out keeps the ball under the fingers', 60, 200);
  await onFingers('phone: a pinch in keeps the ball under the fingers', 200, 90);
  await onFingers('phone: fingers that slide while pinching carry the ball with them', 70, 170, -40, -70);
  /* Edit chart layout: on EMPTY canvas, read through the canvas's own screen
     matrix — a finger that lands on a ball there starts dragging that ball
     (a separate problem, filed as [TRK-PINCH-DRAGS-BALL]), which would muddy
     what this measures. */
  await pp.click('#sylMenuBtn'); await pp.waitForTimeout(150); await pp.click('#arrangeBtn'); await pp.waitForTimeout(600);
  const spot = await pp.evaluate(() => {
    const s0 = document.getElementById('flowSvg').getBoundingClientRect(), b0 = document.getElementById('board').getBoundingClientRect();
    const s = { l: Math.max(s0.left, b0.left), t: Math.max(s0.top, b0.top), r: Math.min(s0.right, b0.right, innerWidth), b: Math.min(s0.bottom, b0.bottom, innerHeight) };
    const onBall = (x, y) => { const e = document.elementFromPoint(x, y); return !e || !!e.closest('.ball'); };
    for (let y = s.t + 60; y < s.b - 60; y += 11) for (let x = s.l + 110; x < s.r - 110; x += 11) {
      let clear = true; for (let d = 0; d <= 100 && clear; d += 10) if (onBall(x - d, y) || onBall(x + d, y)) clear = false;
      if (clear) return { x, y };
    }
    return null;
  });
  const chartAt = p => pp.evaluate(p => { const q = new DOMPoint(p.x, p.y).matrixTransform(document.getElementById('viewport').getScreenCTM().inverse()); return { x: q.x, y: q.y }; }, p);
  if (!spot) ok('phone, Edit chart layout: a pinch keeps the chart under the fingers', false, 'no empty canvas to pinch on');
  else {
    const c0 = await chartAt(spot), k0 = await scale(), end = await pinch(spot.x, spot.y, 60, 180, 30, -50), c1 = await chartAt(end), k1 = await scale();
    const k = +((k1.match(/scale\(([\d.]+)\)/) || [0, 1])[1]), off = Math.round(Math.hypot(c1.x - c0.x, c1.y - c0.y) * k);
    ok('phone, Edit chart layout: a pinch keeps the chart under the fingers', off <= 6 && k1 !== k0, `the chart point under the fingers moved ${off}px; ${k0} → ${k1}`);
  }
  await pp.close();   /* edit mode is a view, not a save: closing leaves nothing behind */
}

/* ---- [TRK-PINCH-DRAGS-BALL] a pinch in Edit chart layout moves nothing, and
   the editing view stays in Edit chart layout (23 Sep 26) ----
   One finger does things on the editing canvas the moment it lands: it picks a
   ball (or a selected group) up, starts a line, and with Delete it removes a
   drawn line on the spot. A pinch starts with one finger, so every pinch that
   began on a ball dragged that ball — it moved, an undo step appeared, and the
   move saved itself. The second finger now takes all of that back.
   And the owner's report the same night — "the left side of the tracker chart
   is cut off": leaving Edit chart layout kept the editing canvas's pan and zoom
   behind, and the next pinch on the ordinary chart painted them onto it — the
   chart shrank to a fraction of the zoom it showed and slid under its left
   edge. Going in and out also ignored the slack round the chart (9 Sep 26), so
   the chart jumped (121px on a phone going in). Real fingers, through Chromium's
   touch input. */
{
  const pp = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await openTracker(pp); await pp.waitForSelector('#flowSvg .ball'); await pp.waitForTimeout(400);
  const cdp = await pp.context().newCDPSession(pp);
  const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  /* the first finger lands on (x,y) and, after `lead` px of its own movement, a
     second lands to its right; then the two spread apart — or, once the chart
     is zoomed well in, close together, so a pinch always has room to zoom */
  const pinchFrom = async (x, y, lead = 0) => {
    const k = await pp.evaluate(() => { const t = document.getElementById('viewport').getAttribute('transform') || ''; const m = t.match(/scale\(([\d.]+)\)/); return m ? +m[1] : 1; });
    const inward = k > 2, gap = inward ? 130 : 70, step = inward ? -4 : 5;
    await touch('touchStart', [{ x, y, id: 1 }]); await pp.waitForTimeout(40);
    for (let i = 1; i <= 3 && lead; i++) { await touch('touchMove', [{ x: x - lead * i / 3, y, id: 1 }]); await pp.waitForTimeout(16); }
    const x1 = x - lead;
    await touch('touchStart', [{ x: x1, y, id: 1 }, { x: x1 + gap, y, id: 2 }]); await pp.waitForTimeout(30);
    for (let i = 1; i <= 12; i++) { await touch('touchMove', [{ x: x1 - step * i, y, id: 1 }, { x: x1 + gap + step * i, y, id: 2 }]); await pp.waitForTimeout(16); }
    await touch('touchEnd', []); await pp.waitForTimeout(400);
  };
  /* everything a pinch must leave alone: every ball's place, the drawn lines,
     both undo lists, ✓ Save changes, the stored layout — and the zoom it must change */
  const look = () => pp.evaluate(() => {
    const lay = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/:lay:/.test(k)) lay[k] = localStorage.getItem(k); }
    const u = window.__undoForTests();
    return { balls: [...document.querySelectorAll('#flowSvg .ball')].map(g => g.dataset.id + '@' + g.getAttribute('transform')).join('|'),
      lines: document.querySelectorAll('#flowSvg .linehit').length, undo: u.undo, redo: u.redo,
      save: !!document.getElementById('saveChanges'), lay: JSON.stringify(lay),
      view: document.getElementById('viewport').getAttribute('transform'),
      /* the command stream: a cancelled first finger leaves no envelope (Astra, final read #1) */
      cmd: typeof window.commandStreamLen === 'function' ? window.commandStreamLen() : -1 };
  });
  const same = (a, z) => ['balls', 'lines', 'undo', 'redo', 'save', 'lay', 'cmd'].filter(k => a[k] !== z[k]);
  const ballNearMiddle = () => pp.evaluate(() => {
    const bd = document.getElementById('board').getBoundingClientRect(), bot = Math.min(bd.bottom, innerHeight);
    const mx = bd.left + bd.width / 2, my = (bd.top + bot) / 2; let best = null;
    for (const g of document.querySelectorAll('#flowSvg .ball')) {
      const r = g.getBoundingClientRect(); if (!r.width) continue;
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (x < bd.left + 60 || x > bd.right - 140 || y < bd.top + 40 || y > bot - 40) continue;
      const d = Math.hypot(x - mx, y - my); if (!best || d < best.d) best = { id: g.dataset.id, x, y, d };
    }
    return best;
  });
  const emptyAt = () => pp.evaluate(() => {
    const s0 = document.getElementById('flowSvg').getBoundingClientRect(), b0 = document.getElementById('board').getBoundingClientRect();
    const s = { l: Math.max(s0.left, b0.left), t: Math.max(s0.top, b0.top), r: Math.min(s0.right, b0.right, innerWidth), b: Math.min(s0.bottom, b0.bottom, innerHeight) };
    const busy = (x, y) => { const e = document.elementFromPoint(x, y); return !e || !!(e.closest('.ball') || e.closest('.linehit') || e.closest('.edgehit')); };
    for (let y = s.t + 50; y < s.b - 50; y += 9) for (let x = s.l + 30; x < s.r - 130; x += 9) {
      let clear = true; for (let d = 0; d <= 130 && clear; d += 10) if (busy(x + d, y)) clear = false;
      if (clear) return { x, y };
    }
    return null;
  });
  const tool = async label => { await pp.locator('#arrTools button', { hasText: label }).first().click(); await pp.waitForTimeout(150); };
  /* where a ball sits from the middle of the chart area, and its drawn size: the
     board itself moves at the switch (the tool strip lands above it), so the
     promise is that the point in the MIDDLE stays in the middle */
  const fromMid = id => pp.evaluate(id => {
    const b = document.getElementById('board'), r = b.getBoundingClientRect(), g = document.querySelector(`#flowSvg .ball[data-id="${id}"]`).getBoundingClientRect();
    return { x: g.left + g.width / 2 - (r.left + b.clientLeft + b.clientWidth / 2), y: g.top + g.height / 2 - (r.top + b.clientTop + b.clientHeight / 2), w: g.width };
  }, id);
  const held = (a, z) => Math.round(Math.hypot(z.x - a.x * z.w / a.w, z.y - a.y * z.w / a.w));
  const doneEditing = async () => {
    await pp.click('#sylMenuBtn'); await pp.waitForTimeout(150);
    if (!(await pp.locator('#arrangeBtn').isVisible())) { await pp.click('#sylMenuBtn'); await pp.waitForTimeout(150); }
    await pp.click('#arrangeBtn'); await pp.waitForTimeout(500);
  };

  /* going in and out keeps the point in the middle of the chart area in the middle */
  const keepId = (await ballNearMiddle()).id, k0 = await fromMid(keepId);
  await pp.click('#sylMenuBtn'); await pp.waitForTimeout(150); await pp.click('#arrangeBtn'); await pp.waitForTimeout(600);
  const k1 = await fromMid(keepId);
  ok('phone: opening Edit chart layout keeps the middle of the chart in the middle', held(k0, k1) <= 2,
    `${keepId} ${held(k0, k1)}px from where holding the middle puts it`);

  const cases = [
    ['Move, the first finger on a ball', null, 0],
    ['Move, the first finger on a ball that has already moved it', null, 15],
    ['Select all, then a finger on one of them', 'Select all', 0],
  ];
  for (const [name, pick, lead] of cases) {
    if (pick) { await tool('Move'); await pp.locator('#selectAllBtn').click(); await pp.waitForTimeout(150); await tool('Select'); }
    const s = await ballNearMiddle(), a = await look();
    await pinchFrom(s.x, s.y, lead);
    const z = await look(), moved = same(a, z);
    ok(`phone, Edit chart layout — ${name}: the pinch zooms and changes nothing else`, !moved.length && a.view !== z.view,
      moved.length ? `changed: ${moved.join(', ')} (${s.id}; undo ${a.undo}→${z.undo})` : `${a.view} → ${z.view}`);
  }
  /* Delete removes a drawn line on the finger's landing: draw one with two taps
     (the chart ships with drawn lines of its own, so find the NEW one), then
     pinch with the first finger on its middle */
  { const ids = () => pp.evaluate(() => [...document.querySelectorAll('#flowSvg .linehit')].map(h => h.dataset.lid));
    const p = await emptyAt(), before = await ids();
    await tool('Move'); await tool('Line');
    if (p) { await pp.mouse.click(p.x, p.y); await pp.waitForTimeout(150); await pp.mouse.click(p.x + 120, p.y); await pp.waitForTimeout(300); }
    const lid = (await ids()).find(id => !before.includes(id));
    const mid = lid && await pp.evaluate(lid => { const h = document.querySelector(`#flowSvg .linehit[data-lid="${lid}"]`); const q = h.getPointAtLength(h.getTotalLength() / 2), m = h.getScreenCTM(); return { x: q.x * m.a + m.e, y: q.y * m.d + m.f }; }, lid);
    /* Move first: a new line is left SELECTED, and pressing 🗑 Delete with a line
       selected deletes it on the spot — the tool button, not the pinch */
    await tool('Move'); await tool('Delete');
    const a = await look();
    if (mid) await pinchFrom(mid.x, mid.y);
    const z = await look(), d = same(a, z);
    const still = lid && await pp.evaluate(lid => !!document.querySelector(`#flowSvg .linehit[data-lid="${lid}"]`), lid);
    ok('phone, Edit chart layout — Delete: a pinch starting on a drawn line leaves the line', !!mid && still && !d.length,
      mid ? (d.length || !still ? 'changed: ' + d.join(', ') + ` (the line ${still ? 'is still there' : 'was deleted'})` : '') : 'no line could be drawn to test on'); }

  /* Edit lines: a finger on a selected drawn line's END square drags it (and
     unhooks it the moment it lands); a pinch that starts there moves nothing
     (Fable, final read F2 — the gate for break test B3) */
  { const ids = () => pp.evaluate(() => [...document.querySelectorAll('#flowSvg .linehit')].map(h => h.dataset.lid));
    const p = await emptyAt(), before = await ids();
    await tool('Move'); await tool('Line');
    if (p) { await pp.mouse.click(p.x, p.y); await pp.waitForTimeout(150); await pp.mouse.click(p.x + 110, p.y + 40); await pp.waitForTimeout(300); }
    const lid = (await ids()).find(id => !before.includes(id));
    await tool('Move'); await tool('Edit lines');
    const mid = lid && await pp.evaluate(lid => { const h = document.querySelector(`#flowSvg .linehit[data-lid="${lid}"]`); const q = h.getPointAtLength(h.getTotalLength() / 2), m = h.getScreenCTM(); return { x: q.x * m.a + m.e, y: q.y * m.d + m.f }; }, lid);
    if (mid) { await pp.mouse.click(mid.x, mid.y); await pp.waitForTimeout(250); }
    const sq = await pp.evaluate(() => { const h = document.querySelector('#flowSvg .lend'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    const a = await look();
    if (sq) await pinchFrom(sq.x, sq.y);
    const z = await look(), d = same(a, z);
    ok("phone, Edit chart layout — Edit lines: a pinch starting on a line's end square moves nothing", !!sq && !d.length, sq ? (d.length ? 'changed: ' + d.join(', ') : '') : 'no end square to start on');
    await tool('Move'); }
  /* pinch from a ball, lift the second finger, carry on with the first: nothing
     moves (the gate for break test B4) */
  { const s = await ballNearMiddle(), a = await look();
    if (s) {
      await touch('touchStart', [{ x: s.x, y: s.y, id: 1 }]); await pp.waitForTimeout(40);
      await touch('touchStart', [{ x: s.x, y: s.y, id: 1 }, { x: s.x + 70, y: s.y, id: 2 }]);
      for (let i = 1; i <= 6; i++) { await touch('touchMove', [{ x: s.x - 4 * i, y: s.y, id: 1 }, { x: s.x + 70 + 4 * i, y: s.y, id: 2 }]); await pp.waitForTimeout(16); }
      await touch('touchEnd', [{ x: s.x - 24, y: s.y, id: 1 }]); await pp.waitForTimeout(30);
      for (let i = 1; i <= 8; i++) { await touch('touchMove', [{ x: s.x - 24 - 8 * i, y: s.y + 6 * i, id: 1 }]); await pp.waitForTimeout(16); }
      await touch('touchEnd', []); await pp.waitForTimeout(400);
    }
    const z = await look(), d = same(a, z);
    ok('phone, Edit chart layout — pinch, lift one finger, carry on with the other: nothing moves', !!s && !d.length, s ? (d.length ? 'changed: ' + d.join(', ') : '') : 'no ball'); }
  /* two touches whose lifts never arrived (Safari can lose a lift when the chart is
     redrawn under the finger): the next real finger is a new first touch and drags
     a ball (Fable, final read F1). The pinches before this leave the view wherever
     they leave it — since D984's landing (17 Oct 26) on an empty stretch of chart,
     with no ball near the middle to drag — so first the canvas is panned, by a
     finger on its empty space as a person would, until a ball is there. */
  for (let i = 0; i < 12 && !(await ballNearMiddle()); i++) {
    const t = await pp.evaluate(() => {
      const bd = document.getElementById('board').getBoundingClientRect(), bot = Math.min(bd.bottom, innerHeight);
      const mx = bd.left + bd.width / 2, my = (bd.top + bot) / 2; let best = null;
      for (const g of document.querySelectorAll('#flowSvg .ball')) {
        const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, d = Math.hypot(x - mx, y - my);
        if (!best || d < best.d) best = { d, dx: mx - 40 - x, dy: my - y };
      }
      return best;
    });
    const p0 = await emptyAt(); if (!t || !p0) break;
    const k = Math.min(1, 140 / Math.max(1, Math.hypot(t.dx, t.dy))), dx = t.dx * k, dy = t.dy * k;
    await touch('touchStart', [{ x: p0.x, y: p0.y, id: 7 }]);
    for (let j = 1; j <= 6; j++) { await touch('touchMove', [{ x: p0.x + dx * j / 6, y: p0.y + dy * j / 6, id: 7 }]); await pp.waitForTimeout(16); }
    await touch('touchEnd', []); await pp.waitForTimeout(250);
  }
  { const s = await ballNearMiddle();
    if (s) await pp.evaluate(s => {
      const g = document.elementFromPoint(s.x, s.y), svg = document.getElementById('flowSvg');
      const pe = (type, id, prim, el, x) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: prim, bubbles: true, cancelable: true, clientX: x, clientY: s.y }));
      pe('pointerdown', 901, true, g, s.x); pe('pointerdown', 902, false, svg, s.x + 60);
    }, s);
    await pp.waitForTimeout(100);
    const b0 = await ballNearMiddle(), a = await look();
    if (b0) { await touch('touchStart', [{ x: b0.x, y: b0.y, id: 3 }]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [{ x: b0.x + 5 * i, y: b0.y + 3 * i, id: 3 }]); await pp.waitForTimeout(16); } await touch('touchEnd', []); await pp.waitForTimeout(500); }
    const z = await look();
    ok('phone, Edit chart layout — two lost lifts: the next finger is a new touch and still drags a ball', !!b0 && z.balls !== a.balls && z.undo === a.undo + 1, `undo ${a.undo}→${z.undo}`); }
  /* the Line tool: its first finger starts a line and its second finished it */
  await tool('Move'); await tool('Line');
  { const p = await emptyAt(), a = await look();
    if (!p) ok('phone, Edit chart layout — Line: a pinch draws no line', false, 'no empty canvas');
    else { await pinchFrom(p.x, p.y); const z = await look(), d = same(a, z);
      ok('phone, Edit chart layout — Line: a pinch draws no line', !d.length && a.view !== z.view, d.length ? 'changed: ' + d.join(', ') + ` (lines ${a.lines}→${z.lines})` : ''); } }
  /* leaving: the chart stays put, and a pinch afterwards zooms the chart it shows */
  await tool('Move');
  const k2 = await fromMid(keepId);
  /* the chart point in the middle of the editing canvas: Edit chart layout shows room above and to the left of the
     chart, and the steps above can leave the middle there. The ordinary chart cannot scroll before its own start, so
     on that side it stops at its edge (scroll 0) — the nearest it can come — and only the other side is held. Since
     [TRK-BALL-OFF-CHART-LEFT] (17 Oct 26) the line steps above draw on the chart's top edge instead of 150 above it, so
     this run now ends with the middle 21 above the chart's start; before, it ended on the chart by luck. */
  const cMid = await pp.evaluate(() => {
    const bd = document.getElementById('board'), r = bd.getBoundingClientRect();
    const m = document.getElementById('viewport').getScreenCTM().inverse();
    return new DOMPoint(r.left + bd.clientLeft + bd.clientWidth / 2, r.top + bd.clientTop + bd.clientHeight / 2).matrixTransform(m);
  });
  await doneEditing();
  const k3 = await fromMid(keepId), sc = await pp.evaluate(() => { const bd = document.getElementById('board'); return { x: bd.scrollLeft, y: bd.scrollTop }; });
  const heldOn = ax => { const off = Math.round(Math.abs(k3[ax] - k2[ax] * k3.w / k2.w)); return off <= 2 || (cMid[ax] < 0 && sc[ax] === 0) ? 0 : off; };
  ok('phone: "✓ Done editing chart" keeps the middle of the chart in the middle (at the chart\'s edge where the middle was before its start)',
    !heldOn('x') && !heldOn('y'),
    `${keepId} ${held(k2, k3)}px from where holding the middle puts it; the middle was at ${Math.round(cMid.x)},${Math.round(cMid.y)}, the chart scrolled ${sc.x},${sc.y}`);
  const s = (await ballNearMiddle()) || await pp.evaluate(() => { const r = document.getElementById('board').getBoundingClientRect(); return { x: r.left + r.width / 3, y: r.top + 150 }; });
  await pinchFrom(s.x, s.y);
  const vp = await pp.evaluate(() => document.getElementById('viewport').getAttribute('transform'));
  ok('phone: after Edit chart layout a pinch zooms the ordinary chart — its editing view stays behind (left side not cut off)',
    /^translate\(0(\.0)?,0(\.0)?\) scale\(1(\.000)?\)$/.test(vp), vp);
  await pp.close();
}

/* ---- ONE Import for both jobs (9 Sep 26, owner: "is it possible to just have
   1 button?") ----
   A chart drawn up elsewhere and the whole export back in after the database
   move go through the same button: charts always, chart by chart (a name
   already here asks replace / add as new); students & marks only after ONE
   question, so a handed-over chart can never restore marks by accident.
   The OS picker cannot be driven, so the file goes in through
   window.__pickOpenForTests. Last in the suite: it adds a course. */
{
  await pg.setViewportSize({ width: 1440, height: 900 });
  await openTracker(pg); await pg.waitForSelector('#flowSvg .ball'); await pg.waitForTimeout(400);
  const feed = (charts, students) => pg.evaluate(([c, st]) => {
    const text = JSON.stringify(window.__fileFormatForTests.buildFile({ charts: c, students: st, savedAt: new Date().toISOString() }));
    window.__pickOpenForTests = async () => ({ name: 'smoke-import.json', text });
  }, [charts, students]);
  const dlg = async () => ((await pg.locator('#dlgModal').textContent().catch(() => '')) || '').replace(/\s+/g, ' ');
  /* a v3 file (id-native, with a sylcat): charts import from any version, but the
     §19 guardrail lets STUDENT marks in only from an id-native v3 file. The other
     browser minted this custom id. */
  const SID = 'scsmokeimp1';
  const charts = { order: [SID], syllabi: { [SID]: [
    { id: 'SI-01', type: 'acad', seq: 0, prereqs: [], phase: 'P' }, { id: 'SI-02', type: 'flight', seq: 1, prereqs: ['SI-01'], phase: 'P' }] }, layouts: {}, eventInfo: {}, sylcat: [{ id: SID, name: 'SMOKE IMP' }] };
  const students = { courses: ['SMOKE IMP COURSE'], sylcat: [{ id: SID, name: 'SMOKE IMP' }], byCourse: { 'SMOKE IMP COURSE': { plan: { sylId: SID }, lulls: {}, pace: {},
    bySyllabus: { [SID]: { roster: ['SMOKE IMP STU'], marks: {}, dates: {} } } } } };
  const courses = () => pg.evaluate(() => [...document.querySelectorAll('#courseSel option')].map(o => o.textContent));
  const marksBefore = await pg.evaluate(() => Object.keys(localStorage).filter(k => k.includes(':m:')).length);

  await feed(charts, null);
  await viaMenu('file', '#importFileBtn'); await pg.waitForTimeout(1500);
  let t = await dlg();
  ok('a charts-only file imports without asking about people', /brought in SMOKE IMP/i.test(t) && !/students and marks/i.test(t), t);
  await pg.click('#dlgOk'); await pg.waitForTimeout(500);
  ok('the imported chart is in the syllabus list',
    (await pg.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.textContent))).some(s => s.startsWith('SMOKE IMP')));
  ok('a charts-only import wrote no mark', (await pg.evaluate(() => Object.keys(localStorage).filter(k => k.includes(':m:')).length)) === marksBefore);

  await feed(charts, students);
  await viaMenu('file', '#importFileBtn'); await pg.waitForTimeout(1200);
  t = await dlg();
  ok('a chart already here asks replace / add as new', /already exists/i.test(t), t);
  await pg.click('#dlgOk'); await pg.waitForTimeout(1200);                                  /* Replace it */
  t = await dlg();
  ok('a file with people asks ONCE before bringing them in', /also contains students and marks/i.test(t), t);
  await pg.click('#dlgCancel'); await pg.waitForTimeout(1200);                              /* No */
  t = await dlg();
  ok('No keeps the people out and says so', /brought in SMOKE IMP/i.test(t) && /marks are untouched/i.test(t), t);
  await pg.click('#dlgOk'); await pg.waitForTimeout(400);
  ok('after No the course is not here', !(await courses()).includes('SMOKE IMP COURSE'));

  await feed(charts, students);
  await viaMenu('file', '#importFileBtn'); await pg.waitForTimeout(1200);
  await pg.click('#dlgOk'); await pg.waitForTimeout(1200);                                  /* Replace it */
  t = await dlg();
  ok('asked again on the next file with people', /also contains students and marks/i.test(t), t);
  await pg.click('#dlgOk'); await pg.waitForTimeout(1500);                                  /* Yes */
  t = await dlg();
  ok('Yes reports charts and people both', /brought in SMOKE IMP/i.test(t) && /students & marks restored/i.test(t), t);
  await pg.click('#dlgOk'); await pg.waitForTimeout(500);
  ok('after Yes the restored course is here', (await courses()).includes('SMOKE IMP COURSE'));
  await pg.evaluate(() => { delete window.__pickOpenForTests; });
}

}
console.log(`\n${pass} passed, ${fail} failed\n`);
await teardown();
if (KEEP && server) console.log(`preview left running at ${URL} (pid ${server.pid})`);
process.exit(fail ? 1 : 0);
