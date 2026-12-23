# U6 plan red team — Astra (gpt-6-astra, high, read-only; 2 Dec 26, on e1b000dfe)

The plan needs four changes before building. Its overall approach is workable, and WALK is the right tier.

This is a read-only review of revision 1 against the supplied U5 code, rulings, drawings and checking instructions. I changed no files and ran no tests. The findings below concern the plan; they are not claims that an unbuilt U6 has already failed.

1. **Medium — the security read is excluded on a narrower basis than the standing rule allows.**

   **Where:** orchestrator decision 7; “For the readers”; the checking estimate.

   D1411’s recorded interpretation expressly includes changes to the accounts pages. U6 changes that page and draws its counts outside the panel that currently contains them. The plan instead calls the security reader only if Pass 0 first discovers a leak. That makes the independent read depend on the builder finding the problem it should independently check.

   **Concrete case:** Hunter opens Users, then switches to the member view or leaves Users. The page’s existing hiding rules do not automatically hide content drawn elsewhere in Admin’s column. An incorrectly connected jump list could remain visible or usable. Pass 0 recognises this risk, but the finished implementation still needs checking.

   **Change the plan:** first, retain WALK while adding a narrow, fresh security read under D1411. Second, give that reader the visibility and access cases for the new list: Users shown and hidden, member view and back, page exit and return, and the applicable admin roles. Third, require the finished-code tests to prove those transitions, rather than leaving them solely as Pass 0 questions. Include that read and any resulting fixes in the estimate.

2. **Medium — R7 does not completely define which instruction wins, or what happens when a bell destination has no jump.**

   **Where:** §3 R7 and R9; Pass A’s lit-jump rule; §7’s page tests; walk scenarios.

   A pressed jump must remain lit until manual scrolling, but a search must immediately stop a hidden group being lit. The plan states both without defining their priority.

   There is also a genuine missing destination: the existing bell landing can reach a man under his squadron’s fold after his Plan ends. R1 deliberately gives that fold no jump. R7’s instruction to light “the jump of the group it lands in” cannot be followed there. “View only” needs an explicit mapping to its parent too.

   **Concrete cases:** Hunter presses Outgoing, then searches for someone shown only in another group. A builder following the press-persistence sentence could leave greyed Outgoing lit. Separately, Kestrel opens a Plan-ended bell line for Hunter and reaches Hunter under 142’s fold; there is no 142 jump to light.

   **Change the plan:** first, state that visibility wins: a hidden or unavailable jump cannot remain current, and no matching jump means none lit. Second, list the bell mappings explicitly: the three own-person groups map to themselves; the other-squadrons block and its View-only subsection map to Others. For a destination without a jump, make no destination override and apply the ordinary visible-position rule. Third, say that a newer press or landing replaces an earlier one, and leaving Users cancels pending scrolling and highlighting. Fourth, add sequence tests and browser cases for these transitions, including two quick jump presses and a bell landing during a jump.

3. **Medium — question B promises behaviour that its pictures and rule do not yet specify.**

   **Where:** question B’s recommendation; R7; Pass A; the question’s pictures.

   The recommendation promises that the light steps through every remaining group near the foot. The pictures show only the final choice. They establish that Others can be lit at the end, but not where Outgoing and Incoming become current, what happens while scrolling back up, or which rule wins when a short page is already both at its top and its bottom.

   **Concrete case:** Hunter reaches the end of the illustrated long page, where several groups remain visible together. Different builders could reasonably implement different switching points. On Kestrel’s short page, an unconditional “last at the bottom” rule could light Others immediately, contradicting the stated People-at-the-top behaviour.

   **Change the plan:** first, keep the existing interim. Second, simplify the proposed alternative to a precise choice: retain the ordinary top-of-list rule until the actual scrollable page’s foot, then light the last live jump. Do not promise that every intervening jump will light. Third, specify that a page with no scrolling keeps the normal top rule, a search considers only live jumps, and a pressed jump retains its stated priority. Fourth, update the card and worked examples before presenting it. If stepping through each final group is still preferred, it needs its own defined switching points and illustrated intermediate states.

   Question B is genuinely open; I found no ruling settling this simultaneous-visibility case. Its current interim is safe to build.

4. **Medium — the checking plan needs stronger evidence for phone fit and smoothness.**

   **Where:** orchestrator decision 5; Passes 0 and C; §§7–9; walk scenarios.

   The supplied drawing setup selects WebKit, phone dimensions and picture density. Those settings do not themselves establish that Apple’s font is being used. Likewise, timing a complete scroll does not measure whether its frames are smooth, which D991 expressly requires.

   **Concrete case:** four labels fit in the test browser’s substitute font, so equal-width buttons pass, while the wider letters on the iPhone require the next layout. A scroll could also finish in the expected time while visibly stuttering because the whole Users page redraws repeatedly.

   **Change the plan:** first, require the evidence to identify the actual font used for the width checks; where Apple-font or device evidence is unavailable, report that limit explicitly. Second, measure the three layouts around their switching points, including after rotation and count changes. Third, add a measured scrolling-performance check on the long list and require updates only when the current group changes, rather than redrawing the page every frame. Fourth, make reduced motion explicit: immediate travel, a steady white heading, then removal without the fade. Finally, distinguish automated WebKit checks from physical iPhone keyboard, pinch and touch evidence in the closing report.

The five named readings are reasonable builder choices, with these boundaries:

| Reading | Assessment |
|---|---|
| **R2: list shown only while Users is open** | Fair; supported by the other Admin drawings. Check actual visibility, including the phone’s category screen. |
| **R5: browser controls travel time** | Fair; preserve native smooth scrolling and report measured behaviour against the film. |
| **R3: an overheight column scrolls internally** | Fair; needed to keep its last entry reachable. Check keyboard access as well as the mouse. |
| **R6: opening through a jump remembers the fold choice** | Fair as a named reading. Open only if closed; never turn a jump into a fold toggle. |
| **R10: focus stays on the jump** | Fair; supports repeated jumps. Keep the focused control visible and verify the subsequent Tab route. |

Question A also remains genuinely open. Its worked example is clear, pinning the desktop controls is a reasonable recommendation, and retaining the approved unpinned arrangement meanwhile is safe.

I found no further structural objection to orchestrator decisions 1–4, 6 and 8. Keeping one owner of the page’s choices is preferable to copying them into Admin’s column. The card-and-button arrangement can preserve the existing category checks, provided the category’s button retains its identity and a jump press cannot also activate the category. The dynamic category list is suitable for the later Display entry.

The sticky-layout checks cover the main risks: clipping, rounded edges, the Filter panel, other Admin pages, short screens, zoom and the existing landing scrolls. Those remain browser proof obligations, not results established by this review. Moving the drawing check into U6 is sound; leaving the permanent browser suite to U8 does not remove U6’s own walk.

The **18 hours building plus 7 checking** is a plausible provisional allowance, not yet a dependable total. Keep Pass 0’s stop and reassess after its measurements. Split Pass C into phone fit, then pinning and landing checks, so failures have a clear source. The revised checking allowance must include the specialist read, performance evidence and re-walks after fixes.

Rulings: none this session.

Plan ready to build after these changes: yes