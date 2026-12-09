Claude Opus 5.5 (claude-opus-5-5) — a fresh, blind read of an exported copy of commit 495d8c09d. No other report, HANDOFF.md or anything outside the copy was opened. Tests NOT run: raptor-port/node_modules is missing in the copy; read only.

FINDINGS — none MEDIUM or HIGH. I found no order of events that reloads over an unsaved change, reloads with someone signed in, reloads twice, or fails to reload once the save lands with nothing else changed. Three LOW items:

1. LOW, test gap — the held grey is not held by a test. signin-reads.test.tsx checks only style.background !== '', not the solid grey D3456 asks for (--edge-2 background, --ink-2 words, filter none), and never checks aria-busy (absent while held, true only while asking). A later edit could make it see-through or set aria-busy while held and stay green. Fix: assert those three style values and aria-busy in the held and asking states. Today's code passes it; it is a guard, not a catch.

2. LOW, test gap — the (e2) tests use a pretend saver that tells listeners on every set(). The real saver (postman.ts) tells them only on a change, and reads 'failed' throughout an in-flight retry. The real path 'failed' → (still 'failed') → 'saved', or → 'unsaved' → 'saving' → 'saved', is untested. Traced by hand, it fires the owed reload once, at 'saved'. Fix: one (e2) case over a real Postman whose putMany fails once then succeeds; the reload count goes 0 → 1.

3. LOW, dead code — the saveWaiting() check inside oweReload's listener can never be true: onSavesLanded calls it only when nothing waits and nothing is 'saving'. "No newer save waits" is enforced by savewait.ts, not that line. Harmless; optionally drop it or say so in the comment.

CHECKED AND FOUND SOUND
- Unsaved change: the immediate reload needs saveWaiting() false; the owed one needs the saver at 'saved' and no document write counted. Not new: a press during an in-flight save ('saving') reloads at once, as the unload guard, the failed-page Retry and sign-out read it.
- Signed in: retryPaSignIn returns if anyone is signed in; the owed listener checks again when it fires. From any fresh-page state ('in'/'idle' with nobody in, 'noanswer' with the library failed) nothing in the app can make a session, so "signed in since" is reachable only by a test calling resetSession. If the state moves to 'waiting' first, the owed reload is correctly dropped.
- Twice: one listener, kept in owedReload; repeat presses return early. A press after the save lands cancels it, then reloads once. The listener's off-handle runs before the reload, and owedReload is cleared. logout.ts's owed reload cannot coexist: logOut returns false at once in this build. resetPaSignInForTests stops the listener, clears the held timer and restores the reload.
- Never reloads: every way a save lands reaches the listener: the saver turning 'saved', the last document write confirmed, refused or warned about (uncountWrite), and a new document boot clearing the count. savewait.test.ts covers the document cases. It never fires while anything waits. No leak per press; at most one listener lingers while a save never lands, matching the band's never-reload-over-a-failed-save contract.
- PaGate: "Asking Microsoft…" only in 'waiting', which only a real ask sets. Held and 'waiting' never coincide. Unpressable while held (disabled, and holdRetry returns early). The grey always ends (timer, and a re-tell after 250 ms if the redraw faults), never waiting on the save. Solid and legible: #39424D under #B6C0CB, about 5.5:1. filter:none also beats the :active brightness(.88). No global disabled opacity reaches it (tracker.css is scoped). aria-busy is true only while asking — truthful. No new words; HELD_LOOK and signin.ts are Power Apps-only by dynamic import.

COULD NOT CHECK
- Running the tests (no node_modules).
- Whether the normal build is byte-identical (needs a build).
- Whether the player's content rules let the inline style through. React sets it through the style object, normally allowed; the trial walk should confirm the grey shows in the player.
- Legibility on his iPhone.
- Keyboard focus dropping when the button disables — not new (it was already disabled while asking).
