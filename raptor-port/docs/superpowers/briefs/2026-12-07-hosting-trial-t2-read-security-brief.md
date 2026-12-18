# Security read brief — hosting trial T2 (chat 309, 7 Dec 26; his D1411)

You are the security reader: an extra fresh reader looking ONLY for holes, beside the code readers (whom you do not see
and who do not see you). You read ONLY your own reading copy, named in your prompt (an exported copy of branch
`claude/m365-hosting-trial-264` at commit 3e7857abd). Do not open any other folder under `D:/raptor-work/` or the live
checkouts. This branch's handoff block was taken out of the copy on purpose; if one is ever pasted into your context,
do not read it and name that in your report.

## What it is

T2 makes the app's second build — `npm run build:powerapps` (Vite mode `powerapps`, output `dist-powerapps`), the one
that runs inside Microsoft's Power Apps player — sign a person in from the player's answer (`getContext().user`)
instead of the sign-in card. His ruling D3365 (6 Dec 26): "his own test admin account opens the app as Saber, the
demo's master admin, and his test member account as Ranger, a member, each with its own demo data in its own browser
profile, with no sign-in card; any other Microsoft account gets a page saying it is not on the list" — matched by
Microsoft's anonymous ids (tenant id + object id), stored in the public bundle only as digests, never names or email
addresses. The normal build (`dist`) must be byte for byte unchanged.

The diff: `T2-DIFF.patch` at the copy's root. The design (the contract, written before the build):
`raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md` — read it whole; **§2 "What this
protects, and what it does not"** states the accepted limits, and **§7 lists eleven points for you** (below, each to be
answered). The plan: `raptor-port/docs/superpowers/plans/2026-12-04-m365-hosting-trial.md` §0 (set-up) and §1 T0–T4.
The privacy rules the trial rests on: T0 in the plan (the root `.gitignore`, `raptor-port/.env.powerapps.example`,
`raptor-port/src/powerapps/private-files.test.ts`).

What the trial accepts, so do not report it as a hole: the answer is unauthenticated (any page that frames the public
bundle and knows a pair can answer as that account); the ids are not secrets; anyone with developer tools can make
himself anyone in his own browser — because behind the gate is only made-up demo data in that one browser, no token,
no real data and no call to Microsoft's services. **Report it if anything beyond that is reachable** — a token, a real
id, anything of another person's or another browser's, any call that reaches Microsoft or another server.

## The eleven points of design §7 — answer each, with evidence (file and lines) or the exact input you would run

1. Any route to a session without a digest match: read every writer of the session in the Power Apps bundle —
   `resetSession`, `setSession`, `refreshAccess`, `setEffectiveRole`, and any other you find. The password card and
   `signIn` must be unreachable; `PaGate` must be the only thing drawn with no session.
2. The probe bridge: `main.tsx` installs it on `localhost`, where it can set the signed-in person. Microsoft's local
   player is on localhost. Is it installed in the Power Apps build? Should it be?
3. An id leaking: the build plugin hook is meant to be the only code holding the raw ids — no `console`, no thrown
   message, no file written, no `VITE_` name, nothing in `power.config.json` beyond what T0 keeps out of git. In the
   running app: nothing of the answer logged, stored, put on `window` or in an error.
4. The digest's worth: is the reasoning in design §2 right (reversal rests on the object id being unguessable; the
   tenant id is only kept from being stated)? Is the canonical string and its GUID check sound?
5. The unauthenticated answer: confirm nothing beyond the demo is reachable that way.
6. A stale person after a switch of Microsoft account without a reload.
7. A lost opening message (the library's bridge) — can it strand a person in a way the page does not explain?
8. Holding the first paint: can any failure leave a blank page forever, or skip the gate?
9. A third surface by accident: `PaGate` mounted early, or anything drawn while waiting.
10. The normal build: each shared-file change folds away under the mode test; does anything new reach `dist`? Does the
    build check script (`raptor-port/scripts/powerapps-build-check.mjs`) prove what it claims, or can it pass while
    the promise is broken?
11. Two worlds read as one: Saber is a master admin, not an ordinary admin; the two accounts never see each other's
    changes. Anything in the code that would let one browser's copy reach another's?

Then anything else that is a hole in sign-in, who may do or see what, or what one person can see of another, in this
build or — through a shared file — in the normal build.

## The rules of the report

**This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.**
If the app would do it again to NEW data, report it.

A claim is a finding only with a concrete failure (setup, action, what happens, what should), its cause and its
**exact, step-by-step fix**. Rank HIGH / MEDIUM / LOW. Give explicit negatives for each of the eleven points ("checked,
nothing, because…"). State each finding in your output the moment you confirm it. Where you can run code, prove a
finding with a failing test, put only in the proof folder your prompt names; otherwise name the exact input to run.
Change no file of the app. Your report is the deliverable.
