This is an exported copy of commit 495d8c09d of branch claude/m365-hosting-trial-264, made for a blind read; HANDOFF.md
and the earlier rounds' read reports and evidence sheet are removed on purpose. Do NOT look for any other reader's report.

# Code read — the sign-in Retry pressed while a save waits (D3456, 9 Dec 26)

Report what is MISSING or WRONG — a case the code does not handle — not style.

## The change under review
Commit 495d8c09d (its parent is 495d8c09d~1 — `git -C <this copy>` has only one commit, so read the files as they
stand; the "before" is described here). Power Apps build only (`raptor-port/src/powerapps/`). Files:
- `raptor-port/src/powerapps/signin.ts` — `retryPaSignIn`, `holdRetry`, new `wantsFreshPage`, new `oweReload`,
  `resetPaSignInForTests`
- `raptor-port/src/powerapps/PaGate.tsx` — the "Microsoft hasn't answered yet" page's Retry button
- tests `signin.test.ts`, `signin-reads.test.tsx`, `startup.test.tsx`
- the hook it uses: `raptor-port/src/storage/savewait.ts` (`onSavesLanded`, `saveWaiting`), and its other user
  `raptor-port/src/ui/logout.ts` (the sign-out's owed reload)

**Before:** on the "Microsoft hasn't answered yet" page, where a press of Retry must reload the page (state 'in' or
'idle' with nobody signed in, or 'noanswer' with Microsoft's library failed to download), a press while a save still
waited reloaded nothing (the app never reloads over an unsaved change) and showed the button busy for one round of
the loading claw (~1.3 s) reading "Asking Microsoft…" — though nothing was asked — then the button came back; the
person had to press again after the save landed.

**After (his ruling D3456):** (1) the press holds the button grey and unpressable for one claw round, still reading
"Retry"; "Asking Microsoft…" only while Microsoft is really asked (state 'waiting'); (2) the reload is owed, not
dropped: one listener through `onSavesLanded`, however often Retry is pressed; when the save lands, it reloads only if
nobody has signed in since, the sign-in still stands where only a fresh page helps, and no newer save waits; the
button is never held grey waiting for the save (a failed save lands only by the "Not saved" band's own Retry); (3) no
new words on screen; the normal (non-Power-Apps) build must stay byte-identical.

## Questions
1. Any order of events where the page reloads over an unsaved change, reloads with a person signed in, reloads twice,
   or never reloads although the save landed and nothing else changed? Think: presses before/after the save lands, a
   second save starting before the first lands, sign-in completing meanwhile, the state moving to 'waiting' or
   'noanswer' (library ok) meanwhile, the sign-out's own owed reload (`logout.ts`) registered at the same time, the
   listener's off-handle and `resetPaSignInForTests`.
2. Does `onSavesLanded` fire in every way a save can land (saver status, the last document write), and can it fire
   for a save that has not landed? Does the listener leak?
3. PaGate: can the button read "Asking Microsoft…" when nothing is asked, or be grey with no end, or be pressable
   while held? Is the grey legible (solid, not see-through), and does `aria-busy` tell the truth?
4. Anything the tests claim but do not prove — run them if you can (`cd raptor-port && npx vitest run src/powerapps`;
   `node_modules` may be missing in this copy — then read only, and say so).

## Not a finding (D56)
A problem living only in data already stored, where the code is right going forward, is not a finding (the whole store
is demo data). A finding is a concrete failure: steps, what goes wrong, cause (file, function), fix, and a test that
fails today.

## Rule pages (read before judging)
`.claude/rules/decisions/people-accounts.md` (sign-in), `.claude/rules/decisions/design.md` §Saving,
`raptor-port/CLAUDE.md` §Architecture rules, the design `raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md`.

## Report
Plain text, at most 800 words: findings numbered — severity, steps, what goes wrong, cause, fix, a failing test; then
"Checked and found sound:"; then what you could not check. The first line names your model and says you read an
exported copy of commit 495d8c09d.
