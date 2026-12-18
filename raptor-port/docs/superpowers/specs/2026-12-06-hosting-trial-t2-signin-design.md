# Hosting trial T2 — sign-in by Microsoft, in the Power Apps build only: the design (6 Dec 26)

**For:** the builder of T2 on `claude/m365-hosting-trial-264`, its code readers and the security reader (D1411).
**Written by:** a fresh, blind Fable designer; no source file changed. **The contract:** the plan
`../plans/2026-12-04-m365-hosting-trial.md` §1 T2 (a)–(h); his D3365 (who each test account is), D3366, D3076, D1532,
D1635, D223. **Read before building:** `.claude/rules/decisions/people-accounts.md`, `design.md` §The name TALON and the
access screens and §Saving, `DECISIONS.md` "A reading".

Everything below is in the Power Apps build only. Every change in a file the normal build also uses sits behind the
literal `import.meta.env.MODE === 'powerapps'`, written out in place; `npm run check:powerapps-build -- --baseline
<list>` must still say the normal build is byte for byte unchanged after T2.

## 0. What was read in Microsoft's library (1.6.0), because the design rests on it

- `getContext()` (`dist/app/ContextProvider.js`) sends one call, `AppLifecycle` / `getContext`, through a bridge and
  **keeps the answer for the life of the page once it has one**. A second call after a good answer returns the kept
  answer at once, with no new message to the player.
- The bridge (`dist/internal/plugins/DefaultPowerAppsBridge.js`) posts one opening message to `window.parent` with the
  target `'*'`, handing over a message port, **once per page**, and holds every call in a queue until the parent
  answers on that port. **There is no time limit anywhere.** With no parent that answers (the app opened outside the
  player, a player that is slow, a parent that missed the opening message) the promise never settles — it neither
  resolves nor throws.
- A call can also **hang after the bridge is up**: an answer with status `0` drops the call without resolving or
  rejecting it. Any status other than `0` or `1` rejects, with the player's own arguments (not an `Error`).
- The answer's `user` holds `fullName`, `objectId`, `systemUserId`, `tenantId`, `userPrincipalName` — **all optional**.
- The answer is not signed and the sender is not checked: whatever page frames the bundle can answer.

Three consequences used below: (1) the app must run its own clock; (2) a Retry inside the page can pick up an answer
that is merely late, but can never repair a lost opening message — only a reload re-sends that; (3) an answer that came
but carries no ids will come back the same on every Retry, so Retry is the wrong page for it.

## 1. The flow, state by state

### New and changed files

| File | New / changed | What it holds |
|---|---|---|
| `src/powerapps/identity.ts` | new, pure, no browser or React import | `identityKey(tenantId, objectId)` (the one canonical string, §2), `digestHex(text)` (SHA-256 by the browser's own `crypto.subtle`), `trialDigests()` (the two digests the build wrote in), `matchTrial(hex)` → `'admin' \| 'member' \| null` |
| `src/powerapps/signin.ts` | new | the sign-in's one state machine, the session making, the seams the tests replace |
| `src/powerapps/PaGate.tsx` | new | the two pages (§5); reads the state machine, draws nothing while it waits |
| `src/powerapps/vite-plugin.ts` | changed (Power Apps build's plugin only) | its `config` hook reads the private file and hands the two digests to the bundle (§2) |
| `src/vite-env.d.ts` | changed (types only) | declares the one build constant |
| `src/main.tsx` | changed, two lines behind the mode test | starts the ask at once; holds the first paint until the sign-in has settled |
| `src/ui/App.tsx` | changed, one expression | no session → `PaGate` in this build, the sign-in card in every other |
| `src/ui/Shell.tsx`, `src/ui/Drawer.tsx`, `src/ui/AccessScreen.tsx`, `src/ui/logout.ts` | changed | §3 |
| `scripts/powerapps-build-check.mjs`, T4's publish script | changed | §2, §7 |

`src/state/accounts.ts`, `auth.ts`, `store.ts`, `perms.ts` and `Login.tsx` are **not changed**. The new path uses what
they already export: `accountById`, `sessionFor`, `resetSession`, `setPage`, `takeReopen`, `notify`.

### The state machine (`signin.ts`)

One module-level record, never React state (StrictMode runs effects twice; the machine must not):
`{ state: 'idle' | 'waiting' | 'in' | 'refused' | 'noanswer', attempt: number }`, and one constant
`PA_ANSWER_MAX_MS = 10_000`.

- `primePaAnswer()` — called at the very top of `boot()` in `main.tsx`, **in place of** today's
  `void loadPowerAppsApp()`: loads the library and calls `getContext()` at once, keeping the promise (with a no-op
  `catch` attached so a rejection is never an unhandled one). The ask is on its way while storage boots.
- `startPaSignIn(): Promise<void>` — called in `boot()` **after** `bootApp(...)` has returned (the accounts and people
  are loaded; matching before that would read the seeded list, not this browser's own). It sets `attempt = 1`,
  `state = 'waiting'`, starts the 10 s clock **now** — from the moment the app is otherwise ready, so a slow boot never
  eats the person's ten seconds — and attaches to the primed promise. It resolves when the state first leaves
  `'waiting'`; it never rejects. `boot()` awaits it before `createRoot(...).render(...)`. A second call while the
  state is still `'waiting'` starts nothing new: it resolves with the first, on the same outcome; once the outcome is
  known a call resolves at once. *(Added 10 Dec 26, as built: a second caller was once answered at once, before the
  outcome — Astra's read, 9 Dec 26, finding 2.)*
- `retryPaSignIn()` — from `'noanswer'`: `attempt += 1`, `state = 'waiting'`, a fresh 10 s clock, a **new**
  `getContext()` call, `notify()`. From `'idle'`, or `'in'` with no session (the fallback page below, standing for a
  session lost by a route nobody foresaw): it reloads the page, which asks Microsoft from the start — the library keeps
  its first answer for the life of the page, so asking again there would change nothing — and never while a save still
  waits. With a session in use, from `'refused'`, or while an attempt is already `'waiting'`, it does nothing: none of
  the three is ever replaced. *(Corrected 9 Dec 26, as built: this line read "only from `'noanswer'`", which left the
  fallback page's Retry with nothing to do — T2's code reads, 7 Dec 26, and Astra's read, 9 Dec 26, finding 3.)*
  From `'noanswer'` where Microsoft's library itself did not download, it reloads the page too, never while a save
  still waits, and never asks again on that page: a browser keeps a failed file failed for the life of the page. No
  fresh fetch of the file is made first — in this build the player refuses the app's own fetches, as for the
  failed-download Retry (§4; `ui/pageload.tsx`, T3 (a)); whether the player's reload alone brings the file back on an
  iPhone is the walk's to answer. The same page, words and button. *(Added 10 Dec 26 — the round-2 Opus read,
  finding 1.)* A press that cannot reload because a save still waits shows the button's own busy look for one round
  of the claw, about 1.3 s, then the button comes back (D1636) *(added 10 Dec 26 — the round-3 Opus read, finding 2)*.
  *(Changed 9 Dec 26 by his D3456: for that round the button is grey and unpressable and still reads "Retry", with no
  new words; "Asking Microsoft…" shows only while Microsoft is asked. One press is enough: the reload it could not
  make is owed, and the page reloads by itself the moment the save lands — if nobody has signed in since, the sign-in
  still stands where only a fresh page helps, and no newer save waits. The button is never left grey waiting for the
  save.)*
- A fault of the app's own, on any way out of `'waiting'` — while an answer or a refusal is handled, when the clock
  runs out, or in telling the screen of the outcome, even after the session is made — always ends the same way for the
  current attempt: any session cleared, the state `'noanswer'` (never left at `'in'` or `'refused'`), one fixed console
  line. Every way out tells the screen first and lets the waiting start-up go last, so start-up never goes on with a
  session a fault then clears. *(Added 10 Dec 26 — the round-2 security read, finding 2; made true of every way out
  after Astra's round-3 read, finding 1.)* No step of that recovery can stop the next: the attempt is checked first,
  and the console line may itself fail without holding anything up *(added 10 Dec 26 — the round-4 reads, Astra 1,
  Opus 3)*. If the busy round's end cannot be told to the screen, it is told once more a moment later *(Opus 5)*.
- Every answer, rejection and clock is tagged with the attempt it belongs to. The one guard, first line of each
  handler: **`if (tag !== attempt || state !== 'waiting') return`** — so an answer that lands after either page, after
  the session is made, or for an attempt a Retry has replaced, does nothing at all (contract (d)).

What each event does while `'waiting'` for the current attempt:

| Event | Result |
|---|---|
| answer, ids present, digest on the list, account usable | the session is made (below) → `'in'` |
| answer, digest on the list, account not usable (§2, (b)) | an `off` session is made → `'in'` (the app then draws its own suspended screen) |
| answer, digest not on the list, **or** no usable tenant id / object id in it | `'refused'` |
| the promise rejects, or the library fails to load, or `crypto.subtle` is missing or throws | `'noanswer'`, at once — no reason to sit out the clock |
| 10 s pass | `'noanswer'` |

**Making the session** — the same four steps the sign-in card runs, in the same order (`Login.tsx` `submit`):
`resetSession(sessionFor(result))` → `const back = takeReopen()` → `if (back && result.kind === 'ok') setPage(back)` →
`notify()`. `result` is the existing `SignIn` shape, `{ kind: 'ok', account }` or `{ kind: 'off', name }`, built by a
small function in `signin.ts` from `accountById` (§2) — never by `signIn(name, password)`: that one matches on the
renameable sign-in name and checks the seeded password, both of which the contract rules out.

### What the person sees, moment by moment

1. **The loading claw** (index.html, D1605), exactly as on every start. Because `boot()` awaits `startPaSignIn()`
   before the first render, the claw simply stays until the sign-in has settled. Usual case: the player answers in
   well under a second and the wait is invisible. Worst case: the claw runs for the boot plus 10 s. **There is no
   third new surface** — the waiting state is the claw the app already has (its screen-reader label is already "TALON
   is loading"). Q1 puts this to him.
2. Then one of: **the app** (his first page, or the page a Retry of a failed download asked for, §4); **the app's own
   suspended screen** (§2, (b)); **"not on the list"** (§5.1); **"Microsoft did not answer"** with Retry (§5.2).
3. **Retry pressed:** the page stays, its button busy and not pressable, for up to 10 s; then the app, or the same
   page again. If the first answer was only late, the library has kept it by then and Retry gets in at once.

`App.tsx`: `if (!SESSION) return import.meta.env.MODE === 'powerapps' ? <PaGate /> : <Login />`. `PaGate` draws
`'refused'` → §5.1; anything else with no session → §5.2 (so a session lost by any route nobody foresaw lands on a
page with a way forward, never on a blank screen or the password card). The password card is not in this build at
all — the check script confirms `loginForm` is absent from `dist-powerapps` (contract (d), "no fallback").

Not applicable here, said so nobody looks for it: D2205's "a sign-in waits for the last person's pending save" — this
sign-in happens once, on a fresh page, before anyone has changed anything.

## 2. The identity match

### The digest

- **Canonical string** (one function, `identityKey`, used by the build and by the running app — never written twice):
  each id trimmed, lower-cased, any surrounding `{}` removed; each must then be a plain GUID
  (`8-4-4-4-12` hex) or the function returns `null`; the string is
  `talon-hosting-trial/v1|<tenant id>|<object id>`.
- **Algorithm:** SHA-256, lower-case hex, 64 characters, not shortened. In the browser `crypto.subtle.digest`; at build
  time `node:crypto`. A unit test pins that both give the same hex for the example file's made-up ids.
- **Salt: none that is secret, on purpose.** The bundle is public, so anything in it is public; a "secret" salt there
  would be theatre. The fixed prefix only keeps these digests from matching some other table of hashed ids. What
  makes the digest one-way in practice is the object id itself: a random id far too large to guess. The tenant id is
  not secret (it can be looked up from a domain name) — the digest stops the bundle *stating* it, nothing more.
- **Only the pair is ever used.** `fullName` and `userPrincipalName` are never read, shown, logged or stored;
  `systemUserId` and `app.environmentId` are not read either. The two raw ids live only inside the one function call
  that digests them. Nothing of the answer is written to storage or to the console (a rejection logs one fixed line,
  never the player's arguments).

### From the private file to the bundle, with no id reaching the bundle or git

- The private file stays as T0 made it: `raptor-port/.env.powerapps.local`, ignored by git, names `PA_TENANT_ID`,
  `PA_ADMIN_OBJECT_ID`, `PA_MEMBER_OBJECT_ID` (and `PA_ENVIRONMENT_ID`, not used by T2). **No name may start with
  `VITE_`** — Vite copies every `VITE_` value into `import.meta.env`, and `main.tsx` hands that whole object to the
  boot policy, so a `VITE_` name would publish its value (already measured, and already refused by
  `private-files.test.ts`).
- In the Power Apps build's own plugin (`powerAppsPage()`, loaded only when `mode === 'powerapps'`), the `config`
  hook calls Vite's `loadEnv(mode, <the merged config's envDir>, 'PA_')` — in the hook, not in `vite.config.ts`'s
  callback, so the check script's throwaway env folder is honoured — computes the two digests with `identityKey` and
  `node:crypto`, and returns `define: { __TALON_PA_TRIAL__: JSON.stringify({ admin: '<hex>', member: '<hex>' }) }`.
  The raw values never leave that hook. `loadEnv` with the `PA_` prefix only *reads* for the config; what the client
  may see is still governed by `envPrefix`, which stays `VITE_`.
- An id that is missing or not GUID-shaped leaves its digest as `''` (matches nobody) and the build prints one line
  such as "trial accounts set: 1 of 2" — a count, never a value. The build still succeeds, so GitHub's run and the
  check script, which have no private file, keep working: a build made without the file lets **nobody** in.
- T4's publish script refuses to publish unless it can itself compute both digests from the private file and find both
  in `dist-powerapps`, and finds none of the three raw ids there.
- The bundle reads the constant in one place, itself behind the mode test:
  `import.meta.env.MODE === 'powerapps' ? __TALON_PA_TRIAL__ : { admin: '', member: '' }`. The normal build never
  defines the constant and never reaches the line.
- The build writes no source map today (checked in `vite.config.ts`); the check script already searches every output
  file for the planted values and stays the proof.

### From a digest to a person

The account ids and their expected people are public demo facts already in the source, so they are code, not build
input: `admin → { account: 'acad', person: 'stiff' }` (Saber, the demo's master admin), `member → { account: 'acus',
person: 'bane' }` (Ranger). Then, with `a = accountById(account)`:

| Contract (b) case | Test | Result |
|---|---|---|
| account missing or deleted | `!a` | `{ kind: 'off', name }` |
| person mismatch | `a.pid !== person` | `off` |
| switched off / suspended, by hand or by a posting out on its date | `!a.on` | `off` |
| person archived | `PEOPLE[a.pid].archived` | `off` |
| person deleted or gone | `!PEOPLE[a.pid]` or `.deleted` | `off` |
| none of these | | `{ kind: 'ok', account: a }` |

`name` is the account's own sign-in name when the account exists, else the seeded one for that slot (`ad` / `us`) —
it feeds the existing screen's "Signed in as" line and nothing else. Every result goes through `sessionFor` and
`resetSession`, so there is never a session carrying a person the account does not hold (no ghost). After that the
app's own standing check (`App.tsx`'s `sessionNow()` effect) keeps working unchanged: an account suspended while he
is in the app turns his session off on the next repaint, as today.

**Why `off`, never the "Request access" form, for these cases.** See §5.3 and §9.1.

### What this protects, and what it does not — to be said in these words in the code's header and the trial report

- **It protects** two things only: the public bundle does not state the test tenant's id or the two accounts' ids;
  and a person who opens the trial app with any other Microsoft account is shown a page, not the demo.
- **It is a trial convenience, not security.** The answer comes from the surrounding page with no proof of who sent
  it; the ids are not secrets (anyone in the tenant can read an object id); and the whole app runs in the browser,
  where a person with the developer tools can make himself anyone. What stands behind the page is made-up demo data
  that lives in that one browser — someone who gets past it reaches a fresh copy of the demo on his own machine and
  nothing of anyone else's.
- **At the database step none of this is the lock:** identity comes from the data service's own token and the
  database's roles (the move plan's point 26; the builder adds that line there, D201).

## 3. Every Sign out the app shows, and how each goes

`grep logOut src` finds three callers of the one logout, and no other way to end a session:

| # | Where | File | In this build |
|---|---|---|---|
| 1 | the top bar's "Logout" (`#logout`) | `src/ui/Shell.tsx` (the button after Insights) | `{import.meta.env.MODE === 'powerapps' ? null : <button …/>}` |
| 2 | the phone menu's "Logout" (`#drawerLogout`) | `src/ui/Drawer.tsx` | the whole `drawer-row` that holds it, the same way — no empty row left |
| 3 | the access screens' "Sign out" (`#accOut`) — one constant used by the suspended, waiting and request cards | `src/ui/AccessScreen.tsx` | the constant becomes `null` the same way |
| belt | the logout itself | `src/ui/logout.ts`, first line of `logOut()` | `if (import.meta.env.MODE === 'powerapps') return false` |

The belt is there because a hidden button is not a rule: were any caller missed or added later, ending the session in
this build would hand the person straight back to the sign-in, which would sign him in again — the loop the contract
names. With the belt, `logOut()` does nothing here: no Tracker question, no session change, no reload.

**What replaces it:** Microsoft's own sign-out in the player's header (T4 keeps the header shown) or, on the phone, in
the Power Apps app's own menu. The top bar's name badge, the member-view switch (D292) and the phone menu's "Signed
in as Saber · Admin" line stay as they are.

**The Tracker's unsaved question.** Save / Discard / Stay is asked only from inside `logOut()` (`trackerMayLogOut`),
so in this build it is never reached. Nothing is built in its place: the only guard left for an unsaved chart edit is
the browser's own "Leave site?" (the Tracker's `beforeunload`), which a frame inside another site's page may not be
allowed to show and which iPhones largely ignore. That is the walk's to find out (§6) and a platform flag if it
fails (D1551) — not something to paper over here.

**Words left that speak of signing out** (not changed; listed for the report): the bell and toast line "You have been
deleted by your posting out — please sign out" (`leavewar/sync.ts`) can still be reached in theory and names a button
this build does not have; "This sign-in already has an account — sign out and in again" (`accounts.ts`) sits on the
request form, which this build never shows.

## 4. The page to reopen after a Retry of a failed download (D1635)

Two different Retries exist now; keep them apart in code names and in the report: **the failed-download Retry**
(`pagedownload.ts`, T3 (a)) reloads the app and leaves a note of the page; **the sign-in Retry** (§5.2) asks
Microsoft again — except where asking again on the same page cannot help (Microsoft's library did not download, or
the page stands for a session lost some other way), where it too reloads the page, leaving any note as it is (§1,
`retryPaSignIn()`; corrected 10 Dec 26 — this line read "only asks Microsoft again").

After the failed-download Retry's reload, this sign-in runs. `takeReopen()` is called **inside the session-making
step, once per made session**, exactly as the sign-in card does:

- session `ok` → the note is read and thrown away; the Leave War or the Tracker opens instead of the first page;
- session `off` → read and thrown away, not used (the access screens keep their own first screen, as today);
- `'refused'` → read and thrown away (nothing more can happen on this page);
- `'noanswer'` → **not touched**: he may press the sign-in Retry and get in, and the page must still reopen then. The
  note's own ten-minute age bounds it.
- a fault of the app's own after the note was read (§1) → the note is **written back exactly as it was**, its age
  still running from when it was written, so the Retry that then gets in opens the page, once. A note this same page
  wrote is never kept. *(Added 10 Dec 26 — Astra's round-4 read, finding 3: the note was spent before the outcome
  stood, and the page was lost.)*

Whether the note survives a reload inside the player's frame at all — it sits in the frame's session storage, which an
iPhone may wipe — is the walk's to answer; if not, the first page opens, as the code already allows.

## 5. The pages — purpose, who meets them, the facts each must carry

Not final words. The words are drafted by Opus and adjusted by a fresh Fable (D2441), drawn first and put to him
(D1625). Both new pages are in the sign-in card's look (the claw and "TALON", one card) using classes the app already
has — `login`, `login-wrap`, `login-card acc-card`, `acc-h`, `acc-p`, `go` — because **a new rule in the shared
stylesheet would change the normal build**. Both carry the failed-save / "Not kept" band (`<SaveBand screen />`), as
the sign-in and access screens do (D1657, D1901) — in the trial that band is the first sign of a frame that keeps
nothing.

### 5.1 "Not on the list" — a page of its own, not the existing access screen

- **Purpose:** tell a person the trial does not know that he is turned away, and that nothing is wrong with his
  device or his connection.
- **Who meets it, when** — *a colleague (someone with another account in the test tenant) is sent the link and opens
  it.* Also: either of his own two accounts on a build made without the private file (a builder's mistake the publish
  script should already have stopped); and the rare answer from Microsoft that carries no ids.
- **Facts it must carry:** this is TALON; his Microsoft account is not one this trial is set up for; there is nothing
  to press and nothing to wait for; to use a different account he signs out of Microsoft at the top of the page (the
  player's own header) — the app has no sign-out of its own here. It must **not** show his name or address (never
  read), must **not** say "try again", and must **not** offer a request.
- **What he can do:** nothing in the app. No button.
- **Why not the existing access screen.** For a person on no list that screen is "Request access": a form, then
  "Waiting for an admin". In the trial every browser holds its own copy of the demo (contract (g)), so a request
  typed there is saved only in the stranger's own browser, where no admin will ever see it — the pass would promise
  an approval that cannot come. It would also need a sign-in name for the request, and the only one on offer is his
  Microsoft address, which the contract says is never read. And his ruling is "any other Microsoft account gets a
  page saying it is not on the list" (D3365). **Named clash (D90):** D293 (standing) sends a signed-in person on no
  list to "Request access"; D3365 (6 Dec 26, the trial only) is the later and is followed in this build; D293 stands
  untouched in every other build.

### 5.2 "Microsoft did not answer" — with Retry

- **Purpose:** say the app could not find out who he is *yet* — never that he is not allowed.
- **Who meets it, when** — *his member account (Ranger) opens the app on his iPhone on a weak signal: the claw runs,
  ten seconds pass with no answer.* Also: the bundle opened outside the player (nobody to answer — this is how the
  walk forces the page); a player that answers with an error.
- **Facts it must carry:** TALON asked Microsoft who is signed in and has had no answer; that is usually a slow
  connection; Retry asks again; nothing was opened, so nothing is lost; if Retry keeps failing, close the app and open
  it again (the one step that restarts the conversation with the player, §0).
- **What he can do:** Retry. While it waits: the button busy and unpressable, up to 10 s, then the app or this page
  again. Retry may be pressed any number of times.
- A late answer does **not** swap the page under his finger (contract (d)); it is kept by Microsoft's library, so his
  next Retry gets in at once.

### 5.3 The app's own "Your access is suspended" screen — existing, minus its Sign out

- **Purpose here:** the account *is* one of the two, but this browser's copy of the demo says it cannot be used
  (contract (b)).
- **Who meets it, when** — *he opens both test accounts in one browser profile instead of two; as Saber he suspends
  Ranger's account on Admin → Users; he then signs in to Microsoft as the member account and opens the app.* Each
  account in its own profile, as the set-up says, the member has no way to cause any of (b) himself.
- **What it shows:** the screen as built — "Your access is suspended", "Signed in as …", the "ask an admin" line —
  without Sign out (§3). No new words.
- **Its limit, said honestly:** for a *deleted* account or a person mismatch the words are close, not exact
  ("suspended"); and the way back is the admin account in that same browser enabling it — or, if it was the admin's
  own account, clearing that profile's saved data for the app. Q2 puts leaving it so to him.

### 5.4 While waiting

The loading claw, nothing else (§1). No words, no new picture. Q1.

## 6. The tests

Unit tests, `src/powerapps/signin.test.ts` and `identity.test.ts`, with the ask, the digest list and the clock
replaced through seams (fake timers; made-up all-zero ids only, as in `.env.powerapps.example`):

**(a) the match**
1. The admin pair's digest opens a session `user: 'acad'`, `pid: 'stiff'`, role admin; the member pair's, `acus` /
   `bane`, role member.
2. The right object id with another tenant id is refused; the right tenant with another object id is refused; the two
   ids swapped are refused.
3. The same pair in capitals, with spaces or in `{}` still matches; an id that is not a GUID is refused.
4. An answer whose `fullName` and `userPrincipalName` are an admin's but whose ids are unknown is refused; the same
   ids with any name get in — the names are never read (the test hands them over as getters that throw).
5. The account renamed on Admin → Users (`ad` → anything) still gets in: the match is the account id.
6. `identityKey` + the browser digest and `identityKey` + `node:crypto` give the same hex for the example ids.
7. With no digests built in (`''`, `''`), nobody matches — not even an answer with empty ids.

**(b) no ghost** — each lands on role `off`, `pid: null`, and `App` draws the suspended screen:
8. account deleted · 9. account switched off by hand · 10. account suspended by a posting out · 11. person archived ·
12. person deleted · 13. the account relinked to another person (mismatch). 14. An account suspended *after* a good
sign-in turns the session off on the next repaint (the existing check still runs in this path).

**(c) the one session path**
15. A good answer calls `resetSession` exactly once with what `sessionFor` gives; a view state left set beforehand
    (page, selection) is cleared; `ME` is the account's person.
16. `signIn(name, password)` is never called in this path (spy).

**(d) two pages, late and stale answers**
17. No answer for 10 s → `'noanswer'`; at 9.9 s still waiting.
18. The answer arrives at 11 s → still `'noanswer'`, no session.
19. Retry, then the answer → in. Retry, no answer for 10 s → `'noanswer'` again.
20. Attempt 1's answer arrives while attempt 2 waits → ignored; attempt 2's own answer → in.
21. An unknown account → `'refused'`; a known account's answer arriving after that changes nothing.
22. A rejection → `'noanswer'` at once; the library failing to load → `'noanswer'`; `crypto.subtle` missing →
    `'noanswer'`; an answer with no `user`, or no ids → `'refused'`.
23. A second answer after the session is made changes nothing (no second `resetSession`).
24. `PaGate` with `'refused'` shows no Retry; with `'noanswer'` shows Retry; neither shows a username or password
    box; with no session and any other state it shows the Retry page.
25. `startPaSignIn()` resolves on every one of the outcomes above and never rejects.

**(e) Sign out** — rendered with the mode stubbed to `powerapps` and again without:
26. the top bar has no `#logout` · 27. the phone menu has no `#drawerLogout` and no empty row · 28. the suspended
screen has no `#accOut` · 29. `logOut()` returns `false`, asks the Tracker nothing, leaves the session, calls no
reload · 30. in the normal mode all three buttons are there and `logOut()` behaves as today.

**(f) the page to reopen**
31. A fresh note + a good answer → the Leave War (and the Tracker) opens; the note is gone.
32. A fresh note + an `off` result → the note is gone, the page is not used.
33. A fresh note + `'noanswer'` → the note is still there; Retry then a good answer → the page opens.
34. A note older than ten minutes, or one written by this same page, opens the first page.

**The build** (`scripts/powerapps-build-check.mjs`, extended; its planted values made GUID-shaped so digests are made):
35. the normal build is identical to the baseline; 36. no planted id is in either build; 37. the planted ids'
digests are in the Power Apps build and not in the normal one; 38. `loginForm` is not in the Power Apps build;
39. a Power Apps build with no private file has two empty digests.

**What only the walk can check** (inside the real player, and first on his PC with a stand-in parent page that
frames `dist-powerapps` and answers the library's port — a test page under `e2e/`, never in the bundle):
- each of his two accounts opens as the right person, in its own profile, on the PC and on his iPhone, both link
  forms; how long the claw really stays;
- the bundle opened outside the player shows the Retry page after 10 s; opened twenty times in the player, how often
  the Retry page appears at all (a lost opening message would show here — see §7);
- a third account of the test tenant gets "not on the list";
- no Sign out anywhere, at desktop and phone widths, and nothing looks missing where each was;
- Microsoft's own sign-out, then signing in as the other account in the same profile: the app opens as the other
  person with nothing of the first left on screen — and with the **same** demo data (it is one browser);
- the Tracker with an unsaved chart edit: Microsoft's sign-out, closing the tab, the player's Back — is "Leave
  site?" asked, is the edit lost;
- a real failed-download Retry: the Leave War reopens after the reload, on the PC and the iPhone;
- every reload the app makes itself: the sign-in answers after each;
- the session left overnight, then tapped;
- the drawing check of both pages against the approved drawings (D1494).

## 7. Risks, and what the security reader should look at (D1411)

1. **Any route to a session without a digest match.** Read every writer of the session in the Power Apps bundle:
   `resetSession`, `setSession`, `refreshAccess`, `setEffectiveRole`. The password card and `signIn` must be
   unreachable; `PaGate` must be the only thing drawn with no session.
2. **The probe bridge.** `main.tsx` installs it on `localhost`, where it can set the signed-in person. The published
   app is never on `localhost`, but Microsoft's local player is. The trial does not use it; say so in the report, or
   (recommended, if the check still shows the normal build unchanged) never install it in this build.
3. **An id leaking.** The plugin hook is the only code that holds the raw ids: no `console`, no thrown message, no
   file written, no `VITE_` name, nothing in `power.config.json` beyond what T0 already keeps out of git. In the
   running app: nothing of the answer logged, stored, put on `window` or in an error.
4. **The digest's worth.** Confirm the reasoning in §2: reversal rests on the object id being unguessable; the tenant
   id is only kept from being stated.
5. **The unauthenticated answer.** Any page can frame the public bundle and answer as either account if it knows the
   pair. Accepted and said (§2). The reader checks only that nothing *beyond the demo* is reachable that way — no
   token, no real data, no call to Microsoft's services.
6. **A stale person after a switch of Microsoft account without a reload.** The library keeps its first answer for
   the life of the page, and so does the app. If the player ever swapped accounts inside a living frame, the app
   would not notice. Believed impossible (sign-out leaves the page); the walk confirms.
7. **A lost opening message.** If the player ever misses the library's one opening message, no in-page Retry can
   recover and the person is told to close and reopen. If the walk sees this happen even once, change the sign-in
   Retry to reload the frame — a small change, and the reopen note (§4) already survives it.
8. **Holding the first paint.** The app draws nothing for up to 10 s under the claw on the worst connection. If the
   iPhone look finds that too bare, the fix is words under the claw after a few seconds (Q1), not an earlier paint.
9. **A third surface by accident.** `PaGate` must return nothing while `'waiting'` on the first attempt — it is never
   mounted then, but a later refactor could mount it early.
10. **The normal build.** Three shared files get an in-place mode test around JSX, one gets an early return, `App.tsx`
    a conditional, `main.tsx` two lines. Each is the kind the bundler has been measured to fold away; the baseline
    check is the proof, run before any walk.
11. **Two worlds read as one.** Results under Saber are a master admin's, not an ordinary admin's (contract (h)); the
    two accounts never see each other's changes (contract (g)). Both belong in the report's first lines.

## 8. For his decision — two questions, both small

**Answered 7 Dec 26, "all as recommended" (to chat 307), with Q3 from the look page (page 1's first line):** Q1 A,
the claw alone (D3381); Q2 A, today's suspended screen with only Sign out gone (D3382); Q3 A, page 1's words as drawn
(D3383). The readings below were put to him on the look page; he named none wrong (D3383). Each is held by a test
naming its ruling (§6).

**Q1 — What should show while the app waits for Microsoft?**
*When it happens:* every time either account opens the app. Almost always the wait is under a second; on a weak
signal on his iPhone it can last up to about ten seconds before the "Microsoft did not answer" page appears.
*Example:* his member account (Ranger) opens the app on the iPhone in a hangar with one bar of signal.
- **A (recommended):** the blue loading claw the app already shows on every start, and nothing else. Nothing new to
  draw or approve; on a normal connection he sees no difference from today.
- **B:** the claw, and after about three seconds one line under it saying the app is checking with Microsoft. Kinder
  on a slow phone; one more thing to draw and word.

**Q2 — One of his two accounts opens the app, but in that browser its TALON account has been suspended or deleted.
What should it see?**
*When it happens:* only if both test accounts are used in one browser profile and the admin account suspends or
deletes the member there — or the admin does it to his own. With one profile per account, as set up, it should not
come up.
*Example:* in one browser, as Saber, he suspends Ranger on Admin → Users; he then signs in to Microsoft as the member
account and opens the app.
- **A (recommended):** the screen the app already has — "Your access is suspended" — without its Sign out button. No
  new page. Its words fit a suspended account exactly and a deleted one only roughly.
- **B:** the new "not on the list" page for all of these too. One page fewer to think about, but it would tell an
  account that *is* on the list that it is not.

**Readings — the builder's and this design's, not his rules, to be named as readings wherever he approves the
pages:**
- *"Nobody else gets in" (D3365)* is read as covering one of his own two accounts whose TALON account is unusable in
  that browser — it is kept out as well (Q2 asks how it is told).
- *"A page saying it is not on the list" (D3365)* is read as a page with no button and no way to ask for access. The
  other way: a page that lets the person ask. This design takes the first because a request in the trial reaches
  nobody (§5.1).
- *Hiding "every Sign out"* is read as hiding the buttons only: the phone menu's "Signed in as Saber · Admin" line
  and the suspended screen's "Signed in as …" line stay.

## 9. Where this design departs from the plan's contract, and why

1. **(b) "→ the existing access screen"** is narrowed to the access screen's **suspended** state only, never its
   "Request access" form — a request in the trial is saved where no admin can see it and would need the Microsoft
   address the contract forbids reading (§5.1, §5.3).
2. *(Narrowed 7 Dec 26 by his D3386: an EMPTY answer — none at all — goes to Retry, since the library keeps only a
   non-empty answer; what follows holds for an answer naming a user with no ids.)* **An answer that arrives but carries
   no ids** goes to "not on the list", not to Retry. The contract names only
   "no answer"; the library keeps its answer, so Retry would return the same empty one for ever (§0).
3. **A rejection** goes to the Retry page at once rather than after the 10 s. The contract speaks only of the clock;
   waiting it out tells the person nothing more.
4. **The 10 s run from the moment the app is otherwise ready**, not from the first instant of the load, and the ask is
   sent earlier than that. A slow phone gets the whole ten seconds for Microsoft alone.
5. **The waiting state is the existing claw with the first paint held**, so "whatever shows while waiting" is not a
   new surface (Q1). The contract expected one to be drawn.
6. **A belt in the logout itself**, beyond hiding the three buttons (§3). The contract asks only that they be hidden.
7. **The bundle carries two digests and no account ids of its own**; which digest is Saber's and which Ranger's is
   fixed in the code. The contract says "to a stable Raptor account id and its expected person" — met, with less for
   the build to get wrong.
8. **The sign-in Retry waits again inside the page, as the contract says** — but the library read shows that cannot
   repair a lost opening message (§7.7). Kept as contracted; the walk decides whether it must become a reload.
