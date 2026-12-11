I read an exported copy of commit 3e7857abd.

**Result: one MEDIUM finding and three LOW findings. No HIGH finding.** I found no ordinary sign-in route that admits an unlisted account. The main concern is that the build check can report success without proving its empty-configuration claim.

This was a blind, read-only review. I read the supplied brief first, the patch, changed files, approved design and relevant callers. I did not read another reviewer’s report or the removed handoff block. No files were changed.

**1. MEDIUM — The empty-configuration build check proves less than it claims**

Location: [powerapps-build-check.mjs:161](D:/raptor-work/329/copy-t2/raptor-port/scripts/powerapps-build-check.mjs:161).

The check claims that a Power Apps build without the private configuration contains two empty digests and therefore admits nobody. It actually checks only that **the two planted digests are absent**. A different, nonempty configured digest would escape that test.

**Proof run:** I executed the actual checking script with build output and filesystem operations supplied in memory. The ordinary builds matched, the configured Power Apps output contained both expected digests, and the empty-configuration output contained an unrelated 64-character digest. The script reported `POWER APPS BUILD CHECK OK`; an assertion requiring rejection failed.

This demonstrates a hole in the checker, **not an admission vulnerability in the current app**. The current digest generator appears to return empty values correctly.

**Exact fix:**

1. At lines 67–82, add an expected-digests argument to the build helper and an inline Vite plugin whose `configResolved` hook captures `define.__TALON_PA_TRIAL__`.
2. Parse that resolved value and check both fields explicitly. The empty-configuration build must resolve exactly to `{ admin: '', member: '' }`; the configured build must resolve to the expected pair.
3. At lines 161–166, require that positive assertion as well as the existing output searches.
4. Add a checker regression in which the empty build resolves an unrelated valid digest. It must fail.
5. Retain a separate matcher test showing that two empty digests admit nobody. Absence of the planted strings alone is not that proof.

**2. LOW — A second startup caller stops waiting before sign-in finishes**

Location: [signin.ts:141](D:/raptor-work/329/copy-t2/raptor-port/src/powerapps/signin.ts:141).

`startPaSignIn()` promises to resolve after sign-in leaves its waiting state. A second call during that wait instead returns an already-resolved promise.

**Proof run:** With the Microsoft answer left pending, I called startup twice. After the promise queue drained:

- State was still `waiting`.
- The first caller remained pending.
- The second caller had resolved.
- Only one Microsoft request had been made.

That second caller could proceed to first paint before the promised outcome. I found **no current ordinary startup path that calls it twice**; React StrictMode does not itself rerun this startup function. This is a repeated-call contract defect, not a demonstrated normal-load failure.

**Exact fix:**

1. Before the existing early return at line 142, add:
   ```ts
   if (state === 'waiting')
     return new Promise<void>(resolve => settled.push(resolve))
   ```
2. Leave completed states returning an already-resolved promise.
3. Test two startup callers against success, refusal, rejection and timeout. Both must settle at the same terminal transition, with one request and at most one session reset.

**3. LOW — The fallback recovery page offers a Retry that does nothing**

Locations: [PaGate.tsx:40](D:/raptor-work/329/copy-t2/raptor-port/src/powerapps/PaGate.tsx:40) and [signin.ts:152](D:/raptor-work/329/copy-t2/raptor-port/src/powerapps/signin.ts:152).

The gate deliberately displays the Retry page whenever there is no session and the state is not `refused`. Its stated purpose includes recovery from an unforeseen loss of the session.

However, Retry accepts only `noanswer`. In `idle`, or in `in` after a session has disappeared, the visible, enabled button cannot start a request.

**Proof run:** Starting in `idle`, with a request counter installed, I invoked the button’s handler. State remained `idle` and the request count remained zero. The assertion expecting a new request failed. The `in` case follows the same rejecting condition.

I found no ordinary production route that currently loses the session this way. This is nevertheless a concrete mismatch in the fallback’s advertised recovery. The design itself contains the tension: it specifies both “Retry only from noanswer” and a working fallback for other sessionless states.

**Exact fix, preserving the promised recovery:**

1. Import the live `SESSION` binding into the sign-in module.
2. Replace line 153 with a guard that permits `idle`, `noanswer` and `in` **only when no session exists**:
   ```ts
   if (SESSION ||
       !['idle', 'noanswer', 'in'].includes(state)) return
   ```
3. Keep the existing fresh attempt, request, clock and notification.
4. Add click tests for the sessionless `idle` and `in` pages. Also prove that an active session, `refused`, and an already-waiting attempt cannot be replaced.
5. Align the design’s “only from noanswer” sentence with the chosen recovery behaviour.

**4. LOW — The retained library preload leaves a rejected promise unhandled**

Location: [main.tsx:37](D:/raptor-work/329/copy-t2/raptor-port/src/main.tsx:37).

Startup still calls `void loadPowerAppsApp()` before the new priming operation loads the same library. Priming handles rejection of its own promise; the earlier discarded promise has no rejection handler.

The approved design explicitly says priming replaces this old preload. The preload predates T2, but its removal was part of this integration.

**Proof run:** I executed the preload statement alongside the actual sign-in machine with the library loader rejecting. Sign-in reached `noanswer`, but the process also received an unhandled rejection. The assertion requiring zero unhandled rejections failed.

I did not demonstrate a lockout: the handled request still reaches Retry.

**Exact fix:**

1. Remove the library-loader import at line 22 and the standalone preload at line 40.
2. Keep the priming call at line 43 as the single startup request.
3. Rewrite the preceding comment to describe that operation.
4. Test library-load rejection through startup: Retry must appear and no unhandled rejection may escape.
5. Repeat the ordinary-build byte comparison after this shared-file change.

**Coverage, starting with the specialised surfaces**

These are the production objects, doors and action orders I traced. “No defect found” below means source inspection unless a proof run is expressly named above.

| Priority and surface | Setup and action | Required visible result or working gesture; disproof |
|---|---|---|
| 1. Tracker’s unsaved chart and Microsoft’s external account switch | Make an unsaved chart edit, then leave or change accounts through the player | The existing departure protection must behave correctly. Losing the edit without its promised protection would disprove it. **Real-player check still required.** |
| 2. Failed-download Retry, separately for Leave War and Tracker | Leave a fresh tab-local reopen note, reload, then resolve sign-in through each outcome | Success reopens that page; suspension/refusal consumes the note without opening it; no-answer retains it for sign-in Retry. I found no misplaced consumption. |
| 3. Account suspension, deletion and posting outcomes | Disable/delete the mapped account or archive/delete its person before sign-in; also reconcile a changed account during use | The existing suspended screen replaces the working app, without Sign out. Account changes flow through the existing session reconciliation. No missing T2 call site found. |
| 4. Refused identity | Return an unknown pair, malformed pair or missing IDs | The refusal card appears, with no access-request form or sign-in Retry. No alternative session writer found for this route. |
| 5. No-answer and Retry | Reject, time out, retry, then deliver an earlier answer before or after the new answer | The current attempt alone wins; Retry becomes busy; an old answer cannot replace the page or session. No stale-answer defect found. Finding 3 concerns other fallback states. |
| 6. First paint and repeated startup | Delay Microsoft while storage boots; call startup again while waiting | The claw remains until the awaited outcome. Ordinary ordering is correct; finding 2 covers the second caller. |
| 7. Desktop, phone menu and access screens | Inspect each Sign out location as admin, member and suspended account | Sign out is absent; identity lines remain. The shared logout operation also returns before its Tracker question or session reset. No missing button guard found. |
| 8. Member view and account-role changes | Switch an admin into member view and back; reconcile changed account rights | This changes effective rights without changing Microsoft identity. The existing restricted-page and editing-state resets remain connected. No new defect found. |
| 9. Overlays and downstream state | Replace a working session with a suspended one while dialogs or the board are open | The app’s session branch removes the shell and sibling overlays; session reset clears the associated editing state and updates Leave War and Tracker. No missing T2 reset found. |
| 10. Build configuration and ordinary output | Build configured and empty Power Apps variants, plus ordinary variants and a pre-change baseline | Only digests reach Power Apps; ordinary output remains identical. Finding 1 limits the checker’s proof. Actual builds were not available here. |

The session-writer search covered the Microsoft sign-in, ordinary password sign-in, account reconciliation, logout, effective-role switch and development probe. The Power Apps startup excludes the probe even on localhost. I found no additional production session-creation door left reachable by this change.

**Explicit checks and limits**

- **Identity and digest path:** I found no name/email matching, raw-ID logging or raw-ID insertion in the inspected production path. Tenant and object IDs share one canonicalisation function; empty digests do not match. These client-side checks remain the agreed trial mechanism, not a server-enforced security boundary.
- **Timing and answers:** Attempt and state guards also run after asynchronous hashing. I found no path for an expired answer to create a session. The ten seconds begin after application boot, as the approved design specifies.
- **StrictMode and mounting:** The sign-in machine lives outside React, and the ordinary boot awaits it before rendering. No duplicate sign-in from StrictMode was found.
- **Thrown startup steps:** Awaited startup failures reach the existing startup-error handler, which dismisses the claw. Finding 4 is the discarded promise outside that handling. The sign-in timer does not bound storage boot or downloading the sign-in module.
- **Reopen note:** I checked success, suspension, malformed/unknown identity, no-answer, expiry, invalid content, denied storage and a note written by the same still-open page. No T2 defect found.
- **Session endings and postings:** The Leave War’s “please sign out” wording remains despite the hidden button. The approved design already identifies this limitation; I have not filed it as a newly discovered departure.
- **Every shared-file change:** I checked the mode branches in startup, app selection, shell, drawer, access screen and logout, plus the declaration change. I found no clear ordinary-mode behavioural leak. **Byte-for-byte equality remains unverified** without actual builds and a pre-T2 baseline. The optional baseline argument matters: equality between two current ordinary builds does not prove equality with pre-T2 output.
- **Build order:** The checker’s “both orders” wording is broader than its evidence. It does not compare matched, identically configured outputs from both build orders.

**The four requested readings**

| Reading | Assessment |
|---|---|
| An unusable account belonging to either approved tester is also kept out | **Supported.** It receives the suspended screen, not the working app. |
| “Not on the list” means no button and no access request | **Supported for the refusal card.** Its shared failed-save band can still contain a save Retry. Whether “no button” includes that exceptional band is the owner’s interpretation; the design explicitly retains the band. |
| Hiding every Sign out preserves the identity lines | **Supported** at the inspected desktop, phone and access-screen locations. |
| An answer without usable IDs means refusal rather than Retry | **Supported.** Missing or malformed identifiers take that route. |

Additional meanings made concrete by the code:

- “Saber” and “Ranger” mean fixed demo account/person links; their current usable account records supply names and rights. The code does not permanently force the original role.
- “Posted out” does not mean every posting outcome denies access. Suspension, archive and deletion matter; outcomes that preserve access retain their established behaviour.
- Separate demo worlds depend on separate browser profiles. Changing Microsoft accounts within the same browser does not create a separate data store.
- “Retry asks again” means another library call. As the approved design explains, it cannot repair a lost opening handshake; reopening remains necessary in that case.

**Tidiness notes — filed, not fixed**

- **Duplication:** The extra preload is finding 4. The new gate also repeats existing sign-in branding markup; any shared helper must preserve ordinary-build parity.
- **Naming and placement:** The injected no-session component is an unusual arrangement, but its placement and comment explain the build-isolation reason. No separate naming defect found.
- **Comments against code:** The fallback’s “way forward” promise, startup’s settlement promise, and the checker’s empty-digest proof overstate the current behaviour. Findings 1–3 identify the mismatches.

**Validation:** Four deliberately failing proof assertions ran against source evaluated in memory with mocked dependencies. They were not a Vite build, the project test suite or a browser walk. This export had neither installed dependencies nor built output. No app or document file was changed; nothing was committed or pushed.

**Walk: NOT DONE.** Real-player account switching, unsaved Tracker departure, phone behaviour and ordinary-build byte parity remain unverified by this read.

**Rulings: none this session.**