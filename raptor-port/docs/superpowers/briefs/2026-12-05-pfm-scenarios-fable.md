# Walk scenarios — [PAGES-FOLLOWS-MAIN] (blind designer: Fable)

Links in the local walk, all on ONE address (one browser store): **M** = the main build at `/Raptor/`,
**P1** = `/Raptor/pr/1/`, **P2** = `/Raptor/pr/2/`. "Fresh profile" = a browser profile with nothing saved.
Sign-in: `ad` / `a` (admin), `us` / `us` (member). Run each of 1–13 in Chromium AND WebKit, at the iPhone size
and a desktop's, unless it says otherwise. Ranked: most likely to find a fault first.

What I read: the brief, the patch, the full rows D3353, D3355, D3356, the job item, `dataspace.ts`,
`dataspace-boot.ts`, `storage/boot.ts`, `storage/browser.ts`, the Leave War's and the Tracker's key scans,
`pages.yml`, `pages-publish.mjs`, `vercel-ignore.mjs`, the triggers of `deploy.yml`.

Things I looked for and did not find (so no scenario spends time on them): no service worker, no
BroadcastChannel, no cookies, no web worker, no `localStorage.clear()` in the app itself, no listener for
another tab's writes in the app, no page address kept in the store, no `404.html` (a removed preview cannot
fall back to the main app). Scenario 13 checks the last of these live.

---

## 1. The store fills up: several previews' data beside the main link's (most likely real fault)

**Why first:** all links share ONE storage allowance in the browser (about 5 MB; the app's own notes call it
"a ~5 MB budget"). Every preview seeds a full copy of the demo data under its own name, and the code says a
preview's data "is never cleared" — not even when its pull request closes. So the third or fourth preview he
opens on his phone can fill the store, and then the MAIN link's saves fail too.

**Steps**
1. Fresh profile. Open M, sign in `ad`, make one edit on the schedule, wait for the save mark to settle.
   RECORD the store's size (characters used by keys not starting `space:`, and in total).
2. Open P1, sign in, let it settle. RECORD the size of `space:pr-1:` keys. Same for P2.
3. Keep going with more spaces until writes are refused: the walk's harness serves the P1 build again under
   further preview folders if it can; otherwise fill the remaining room by repeating real work in P1 and P2
   (add inputs, publish days, add Leave War rounds, Tracker entries) and RECORD how near the limit three
   links sit. In WebKit especially (its allowance is the smallest).
4. At the point a preview first shows "Not saved": go to M in the same browser, make one small schedule edit.
5. Reload M.

**EXPECTED:** M's edit saves and survives the reload exactly as on `main` today — "a preview never reads or
changes the main link's saved data" (D3356); a preview must not make the main link fail to save. If M shows
the "Not saved" band or loses the edit, that is a finding. In any case RECORD: the size of one seeded link,
how many links fit in Chromium and in WebKit, and what M shows when the store is full because of previews.
Also RECORD whether anything ever removes a closed preview's data (nothing in the code does).

**Could fail because:** the allowance is per address, not per link; the views only rename keys. A store-format
change on M ("the fold") also stops M's start outright when the store is too full to take its largest group.

## 2. One tab moved between the links — sign-in and "this tab" memory

**Steps**
1. Fresh profile. Open M, sign in as `ad`. Open the Leave War page.
2. In the SAME tab, type P1's address. RECORD: sign-in card or already signed in?
3. Sign in to P1 as `us` (member). Go back to M in the same tab (type the address, then also try the
   browser's Back button — WebKit may bring the page back from its memory without reloading).
4. On M: who is signed in? Which page opens? Sign out on M. Go to P1: still signed in as `us`?
5. Sign out on P1, go to M and P2.

**EXPECTED:** each link has its own sign-in state: signing in or out on one never signs the other in or out,
and never changes WHO the other is signed in as (D3356 — own saved data; the tab's sessionStorage is shared by
all three links in one tab, so it must be kept apart too). M behaves "as on `main` today" (RECORD what `main`
does on a reload first, and compare). After Back in WebKit, the page shown must be the link in the address
bar, working on that link's data.

**Could fail because:** sessionStorage survives same-tab navigation across the links; anything kept only for
the tab (who is signed in, the page to reopen) is the one place a preview and M truly share a live store.

## 3. Edits on each side stay on their side (the core promise), through a reload

**Steps**
1. Fresh profile. Open M, sign in `ad`. On Edit Schedule change one named thing on a named day (e.g. move a
   person onto a line) and file one input for a named member. Wait for the save to settle.
2. Open P1 (new tab). EXPECTED on arrival: the demo data as on a new phone — M's edit and input NOT there.
3. In P1 make a DIFFERENT edit on the same day and delete a demo input. Publish that day in P1.
4. Open P2: neither M's nor P1's changes; the day not published.
5. Reload all three tabs. Close the browser, reopen, open all three.

**EXPECTED:** M shows only M's edit, the day unpublished, the demo input still there; P1 only P1's; P2
untouched demo data (D3356: "a preview never reads or changes the main link's saved data on his phone, nor
another preview's"). The published record and any OIL it awards exist only in P1.

**Could fail because:** any key written before the views are installed, or by a path that kept its own
reference to the real store, lands in M's data.

## 4. The Leave War on both sides, including its per-person view choices

**Steps**
1. M, signed in `ad`: open the Leave War, enter a bid / approve a leave for a named person; on the phone size
   open the manning counts; switch off "approve what I enter" if shown.
2. P1, signed in `ad`: open the Leave War. RECORD the starting state. Make a different bid; leave the counts
   and the approve switch as they come.
3. Reload both. Then P2.

**EXPECTED:** each link's Leave War shows only its own bids and approvals; the counts fold and the approve
switch chosen on M are NOT carried into P1 or P2 (they start as on a new phone), and P1's choices never change
M's (D3356). M: "as on `main` today".

**Could fail because:** the Leave War reads and lists its own keys (`leavewar:…`, `lw:…`) straight from the
browser's store with its own scan, outside the main store's code.

## 5. The Tracker on both sides

**Steps**
1. M: open the Tracker, mark one event for a named student, hide the Tracker's bar (a view choice), pick a crew
   for a course. Wait for its corner save mark.
2. P1: open the Tracker. RECORD what it shows on arrival. Mark a different event; reload.
3. Back to M, reload, open the Tracker. Then P2.

**EXPECTED:** M's Tracker shows M's mark and choices only; P1's shows P1's only; P2 demo data (D3356). The
Tracker's save corner reads as on `main` today on M.

**Could fail because:** the Tracker is older code with its own key families (`ocu:…`, `raptor:tracker/…`) and
its own sweeps of the store by the start of the key.

## 6. Documents (kept in the browser's database, not the key store)

**Steps**
1. M, `ad`: add a PDF to the documents drawer; open it in the viewer.
2. P1: open the documents drawer. EXPECTED: M's document is not listed.
3. P1: add a different PDF, with the SAME file name as M's but different content. Open it.
4. M: reload, open its document — it must be M's content. Delete M's document.
5. P1: reload, open its document — still there, still P1's content. P2: none.

**EXPECTED:** each link lists, opens and deletes only its own documents (D3356); a tile never opens an empty or
wrong file (the list of documents and the file itself are kept in two different stores and must agree per
link).

**Could fail because:** the file is in indexedDB and its tile in the key store; if only one of the two were
kept apart, a tile would open the other link's file or nothing. WebKit's indexedDB is the less forgiving one.

## 7. Two tabs at once — a page left open while the other link writes

**Steps**
1. Open M in tab A and P1 in tab B, both signed in `ad`, both on the same day of Edit Schedule.
2. In tab B make five edits and publish. Do not reload tab A.
3. In tab A make one edit, then Undo it, then Redo. Open another page and come back. Now reload A.
4. Repeat with roles swapped (A = P1 left open while M writes), and with P1 and P2.
5. Then two tabs of the SAME link (P1 and P1): edit in one, reload the other. Do the same with two tabs of M
   on the `main` build and compare.

**EXPECTED:** the open page never shows, saves or undoes anything of the other link; no warning band, no
"saved by another…" message, no extra reload caused by the other link's writes (D3356; M "as on `main`
today"). Two tabs of the same preview behave exactly as two tabs of M do today — RECORD both, they must agree.

**Could fail because:** the browser tells every tab of the address about every other tab's write, with the
real (renamed) key; and the view caches its list of keys, refreshed only when the store's total count changes
— one key removed and one added by another tab of the same preview leaves the count the same.

## 8. A failed save on one link, the test switches, and Retry

**Steps**
1. Open P1 with `?savefail`, sign in, make an edit: the "Not saved" band shows. Press Retry.
2. Without closing it, open M normally in another tab: make an edit. EXPECTED: saves normally, no band.
3. Open M with `?savefail`, edit; in P1 (without the switch now) edit: P1 saves normally.
4. Open P1 with `?nostore`: the "Not kept" band; make edits; open M and P1 without the switch.
5. Open P1 with `?fresh=1`, make edits, set a panel width; open M.

**EXPECTED:** each switch touches only the tab it is on, as on `main` today (D1666, D1901 as stated in
`storage/boot.ts`); a `?nostore` or `?fresh=1` preview writes no record into M's data or its own space; M's
panel width and other view choices are untouched by a `?fresh=1` preview (D3356).

**Could fail because:** those switches leave "the few view choices" on the real browser store by design — on a
preview that store must still be the preview's own view.

## 9. Admin → Data: every control that clears or wipes

**Steps**
1. M and P1 both hold work (from scenario 3). In P1, `ad`: Admin → Data → "Clear old data" (wipe, with a date
   that covers the edited day) and then "Clear edit history…". Reload P1.
2. Open M: its edits, its history page and its inputs.
3. Now the other way: in M run the same two controls; open P1 and P2.
4. Any "Reset…" control on the Admin pages (e.g. "Reset to standard order"): press in P1, look in M.

**EXPECTED:** a clear or reset on one link removes only that link's data; the other links keep every edit and
their change history (D3356). On M the controls behave as on `main` today.

**Could fail because:** a wipe walks the store and removes by key family; any removal that walks "every key"
instead of the view would cross.

## 10. View choices kept per browser

**Steps**
1. M, desktop size: drag the schedule's side panel wider; expand the Inputs calendar's month; (phone size) the
   Leave War counts open. Reload M — all kept, as on `main` today.
2. Open P1: RECORD each — EXPECTED the defaults of a new phone, not M's choices.
3. In P1 set the panel to a different width; reload M.

**EXPECTED:** each link keeps its own view choices (D3356 — "its own saved data"; these sit outside the main
store, written straight to the browser by `ui/board.ts`, `ui/InputsCal.tsx`, the Leave War). M's stay as set.

**Could fail because:** these are written through `window.localStorage` directly, a different spelling from
the rest of the app, by code that runs outside the store's own layer.

## 11. A page's download fails on a preview, Retry reopens it — and the other link is not sent there

**Steps**
1. Open P1, sign in. Block the Leave War page's files (the harness cuts those requests), tap Leave War: the
   failed-download screen. Unblock, press Retry.
2. EXPECTED: P1 reloads at `/Raptor/pr/1/` and reopens the Leave War, on P1's data — the retry fetches the
   file list and files from under `/Raptor/pr/1/`, not from `/Raptor/` (RECORD the addresses fetched).
3. Repeat step 1 but, instead of Retry, type M's address in the same tab within a minute. EXPECTED: M opens on
   its normal first page, not on the Leave War because P1 asked for it.
4. Same on M, then go to P1.

**EXPECTED source:** D1633 as written in `vite.config.ts` / `ui/pagedownload.ts` (Retry reopens that page), and
D3356 (the "page to reopen" note is kept for the tab, which all links share).

**Could fail because:** the reopen note lives in sessionStorage; and the build is now made with a fixed
address (`/Raptor/pr/<n>/`) where it used to be made address-free.

## 12. The main link is unchanged — the plain-user round on M after previews have been used

**Steps**
1. Before anything: on the `main` build (before this change) at `/Raptor/`, with a store already holding work,
   RECORD the first screen, the sign-in, the schedule, Inputs, the Leave War, the Tracker, the documents drawer.
2. Swap in this change's M build over the SAME store (as a merge would on his phone). Open M.
3. Then open P1 and P2, work in them (scenario 3), and return to M: sign in as `ad` and as `us`; open every
   page; edit, Undo, Redo, publish a day, file an input as the member, open a document, reload, sign out.
4. Time M's start (address typed to first screen) with 0, 1 and 2 seeded previews in the store; and time a
   brand-new preview's first start with M's full data present. iPhone size in WebKit matters most.

**EXPECTED:** step 2 — M opens on the work it already had, nothing reset, nobody signed out who would not be on
a normal update (as on `main` today; no setting = "nothing is installed"). Step 3 — identical to step 1's
record. Step 4 — RECORD the times; M's start should not grow noticeably with previews present, and a preview's
first start should be near a new phone's.

**Could fail because:** M's start reads every key in the store, the previews' thousands included, to pick out
its own; a preview's key list is rebuilt from the WHOLE store after each write if anything counts keys while
writing (the first seeding, a clear, a format change).

## 13. This pull request's live preview on GitHub (once published)

**Steps**
1. Before opening the preview: open https://seejiaokai.github.io/Raptor/ on the walk's browser, sign in, make
   one edit. Note which build it shows.
2. Open this pull request's preview link `…/Raptor/pr/<number>/` and the same address WITHOUT the last slash.
3. RECORD: does it load (no blank page, no missing icon, the Leave War and Tracker pages download)? Demo data,
   not step 1's edit? Edit there; reload.
4. Return to the main link: its edit still there, the preview's not.
5. Open `…/Raptor/pr/999999/` (no such preview) and `…/Raptor/pr/`.

**EXPECTED:** 2–4 as scenario 3 (D3356). The main link still shows what it showed before the preview was
published — the preview's publish must not have replaced or emptied it (`pages-publish.mjs`: "each publish
touches only its own slot"). Step 5: GitHub's own "not found" page — NOT the main app running at a preview's
address (it would be working on the main link's data while looking like a preview). RECORD what is shown.

**Could fail because:** the main link today is a build a chat put there by hand, made the old way; this is the
first time a second folder is laid beside it, and the first time the app is built for a fixed address.

---

## The publish step

## 14. A new push arrives; he opens the link — is it the new build?

**Steps:** push a visible change to the pull request (the walk's own second push). Watch the "GitHub link and
previews" run finish. Open the preview link at once, in a browser that had it open before, then again after a
hard reload, then after ten minutes. The preview's saved data from before the push is still there?

**EXPECTED:** once the run is green the link shows the new build ("rebuilt on each push", the workflow's
header), and the work he had saved in that preview is kept across the rebuild ("keeps it while the link
lives", `dataspace.ts`). RECORD how long after green the old build can still be served — the chat must not
send him a link that still shows the old build (his standing note: he once tested an old build).

**Could fail because:** GitHub serves the page with a ten-minute memory, and a run going green only means the
branch was pushed, not that GitHub has finished putting it out.

## 15. Two pull requests and a merge publishing at nearly the same time

**Steps:** with two pull requests open (or the test's stand-in repository, driven with real timing): push to
both within seconds, and have a merge to `main` finish its checks in the same minute. Then list what the
`gh-pages` branch holds, and open all three links.

**EXPECTED:** the root holds the new `main` build; `pr/<a>/` and `pr/<b>/` each hold their own newest build;
none is missing or holds another's files (`pages-publish.mjs`: the later push "is refused, and it starts again
from the branch as it now stands"). RECORD whether any run went red with "kept moving" after five tries.

**Could fail because:** the branch is rewritten as one commit every time; three writers plus retries with
short waits; a lost race shows only as a link silently missing.

## 16. A re-run of an older check on `main` after a newer merge is already live

**Steps:** merge A, let the main link publish A. Merge B, let it publish B. Now re-run the failed-or-passed
checks of merge A's run on `main` (the one re-run his D84 allows for a timed-out group). When it goes green,
open the main link.

**EXPECTED:** the main link still shows B — it "always shows `main`" (D3353). RECORD which build it shows.

**Could fail because:** the publish job builds the commit of the check run that just finished, whichever it
is; nothing compares it with what `main` is now. An old run finishing late would put an old build back.

## 17. A pull request closes — its preview goes, nothing else does; then the awkward closes

**Steps**
1. Close (or merge) a pull request that has a preview. EXPECTED: `pr/<n>/` is gone, the main link and every
   other preview unchanged; its address gives GitHub's "not found" (the workflow's header: "removed when it
   closes"). When it was the LAST preview, the main link still works after the `pr` folder itself disappears.
2. Reopen it. EXPECTED: its preview is published again.
3. A pull request that first changed the app (preview published), then was pushed so that its whole difference
   from `main` is notes only, then closed. RECORD: is its preview ever taken down? Is it rebuilt on that last
   push, or does it go on showing app changes the pull request no longer contains?
4. Push to a pull request and close it within the same half-minute. RECORD: is the preview left behind?

**EXPECTED for 3 and 4:** no preview of a closed pull request stays up (the header's "removed when it
closes"); RECORD exactly what happens.

**Could fail because:** the workflow skips notes-only pull requests entirely — the closing event included — so
a preview published earlier may never be removed; and the build and the take-down cancel each other.

## 18. The other open chats' pull requests, whose branches do not hold this change yet

**Steps:** after this merges, take an open pull request whose branch has NOT brought `main` in (no publish
script, no data-space code). Push an app change to it. Look at its checks and at `…/Raptor/pr/<its number>/`.

**EXPECTED:** it must NOT get a working preview link that runs on the main link's saved data (D3356). RECORD
what it gets instead: a red "GitHub link and previews" check on that pull request? Does that red block its
"merge live" (the shipping rule: nothing merges until the run on the last pushed commit is green)?

**Could fail because:** GitHub runs the NEW workflow against the OLD branch's code: the preview would be built
from code that ignores the data-space setting. Today only the missing publish script stops it going out — by
accident, not by a check.

## 19. A chat still putting a build on the link by hand

**Steps:** run one of the old hand-publish scripts (`raptor-port/docs/handpass/*-pages-check.mjs`) or its push
the way a chat that has not read the new rule would, against the stand-in repository. Then list the branch.

**EXPECTED:** the script refuses, or is gone ("a chat never pushes gh-pages by hand any more" —
`pages-publish.mjs`, D3353). RECORD whether it still runs and whether it wipes every `pr/` folder and replaces
the main link with unmerged work.

**Could fail because:** the rule is only words; the old script and the habit (other chats' notes) are still
there, and its force-push replaces the whole branch.

## 20. Vercel builds `main` only — the ways a `main` build could be skipped by mistake

**Steps (run the ignore script with the settings Vercel gives):** (a) a push to a branch named `main-fix` and
one named `claude/main`; (b) a push to `main` after app changes; (c) a redeploy of `main` started from
Vercel's own screen (no branch name given); (d) the branch name given with other letter case or spaces.

**EXPECTED:** (a) skipped; (b) builds; (c) builds — "an unknown builds" (the script's own header, D2032:
"a wrong skip leaves the live app stale"); (d) RECORD. Source: D3355.

**Could fail because:** the branch test is the first thing read now; any surprise in the name Vercel gives for
`main` would stop the live app updating with no error anywhere.

---

### Not designed for, on purpose
- A new preview opening on demo data rather than the main link's data: intended (the brief).
- Data already stored under old names: his D56.
- A scheduler who is not an admin: not a case (D785).
