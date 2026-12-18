# Astra, read of an exported copy of commit cd834433a

Five findings. The change needs fixes before approval.

1. **A test can borrow another test’s required warning.**  
   In one file, put `it('counts', …)` inside two different describes. Give only the first test the comment `D512 — ask him before changing`. A register entry citing `counts` passes, and D512 owes no page line, although the second cited test carries neither requirement. Both tests can run and pass, so the runner guard does not close this hole.  
   **Cause:** [held-by-tests.mjs:755](D:/raptor-work/318/read-astra/raptor-port/scripts/held-by-tests.mjs:755) chooses the matching declaration with the fewest missing requirements.  
   **Fix:** require every matching declaration to carry both requirements. Change [the duplicate-title test](D:/raptor-work/318/read-astra/raptor-port/scripts/held-by-tests.test.mjs:591), which currently endorses this failure; add a positive case where both declarations carry them. Reproduced without writing files.

2. **Valid escapes in a title can make a correct entry fail.**  
   A source title `D512 - ask\x20him before changing` contains the required words when JavaScript reads it, but `carries` reports them missing. Likewise, `\u0044512 - ask him before changing` is rejected for lacking D512. The register correctly retains these titles in their source spelling.  
   **Cause:** [held-by-tests.mjs:752](D:/raptor-work/318/read-astra/raptor-port/scripts/held-by-tests.mjs:752) searches the raw title without decoding escapes.  
   **Fix:** preserve raw spelling for finding the declaration, then decode literal escapes before checking its number and words. Share the runner guard’s escape-reading logic without evaluating interpolation expressions. Add both examples as passing tests. Reproduced.

3. **Some malformed marks disappear silently.**  
   `1. Held under D3380: D512` and `### Held under D3380: D512` both produce no entry and no error. With D512 still stated on its page, the malformed mark therefore escapes the promised loud failure.  
   **Cause:** [held-by-tests.mjs:697](D:/raptor-work/318/read-astra/raptor-port/scripts/held-by-tests.mjs:697) misses numbered-list prefixes; line 712 consumes headings before checking for attempted marks.  
   **Fix:** recognise these attempted forms outside fences and reject them, while still accepting only the prescribed standalone form. Add negative tests for both, including a case where the ruling remains on its page. Reproduced.

4. **The shipping wording presents readings as settled rulings.**  
   [shipping.md:18](D:/raptor-work/318/read-astra/.claude/rules/shipping.md:18) states that a notes-only chat merges once at its close without the qualification that D3430 explicitly calls this an unchecked agent reading. Lines 29–30 similarly omit D3431’s qualification about interpreting the short messages together. A future chat receives these as direct instructions from him.  
   **Fix:** mark both passages “the agent’s reading”, as their full rows do. Also retain D3430’s trial-ending instruction: report the catch-ups at the week’s end so he decides whether to keep or drop the trial.

5. **The required shipping instructions still give the opposite merge rule.**  
   During the trial, a chat preparing a separate notes merge is directed by [shipping.md:19](D:/raptor-work/318/read-astra/.claude/rules/shipping.md:19) to open the detailed steps. Those [steps still say to merge notes once green](D:/raptor-work/318/read-astra/raptor-port/docs/shipping-steps.md:16), without the trial restriction.  
   **Fix:** qualify that instruction with a pointer to D3430’s dated trial, including the notes-only-chat reading. This removes the contradictory instruction without duplicating the full rule.

Checks: 15 selected non-writing tests passed, plus eight regression probes. CRLF comments, adjacent tests, ordinary apostrophe escapes, template titles, look-only rulings and the older built-test line behaved as expected in those probes. The real register check passed. Full self-tests were not run because they create files.

Tidiness: share the escape decoder when fixing finding 2. No files changed. Walk: not applicable.

Rulings: none this session.