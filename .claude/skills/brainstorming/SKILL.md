---
name: brainstorming
description: "Use when a job is big or its shape is unclear: a new feature, screen or behaviour whose design is not settled, or an ask that could mean different things. Explores user intent, requirements and design before implementation. A small, clear ask goes straight to building, with anything new or changed on screen still drawn and shown first."
---

# Brainstorming Ideas Into Designs

Help turn ideas into fully formed designs and specs through natural collaborative dialogue.

Start by understanding the current project context, then ask questions in small rounds to refine the idea. Once you understand what you're building, present the design and get user approval.

## When his approval comes first

When the job is big or its shape is unclear, present a design and get his approval before writing code or starting an implementation skill (D4390). Building on an unapproved shape is how work gets thrown away.

A small, clear ask goes to building without that approval. At any size:

- Anything new he will see, or any visual change, is drawn and shown to him before it is built (D1625, D541).
- If the ask could mean two different things, ask him first.
- Every plan, read or approval another ruling requires still stands.

How much process a job gets, a written spec and plan included, is set by risk in `raptor-port/CLAUDE.md` §How to work here, "Match the process to the risk". "Small" here does not replace that test.

## A Small Ask Still Gets a Look

Simple asks are where an unexamined assumption costs the most. Before building one, check what it touches and what you are assuming. If that turns up a choice that is his, the ask is not clear yet: put the choice to him.

## Checklist

For a job that needs a design approved first, create a task for each of these items and complete them in order. Steps 6 to 9 apply only where the risk test above calls for a written spec and plan; otherwise build once the design is approved.

1. **Explore project context** — check files, docs, recent commits
2. **Offer the visual companion just-in-time** — NOT upfront. The first time a question would genuinely be clearer shown than described, offer it then (its own message); on approval its browser tab opens for you. If no visual question ever arises, never offer it. When the choice itself is about layout, size or placement, the first round of options is visual — options described in words get answered with a sketch. See the Visual Companion section below.
3. **Ask clarifying questions** — in small rounds, each with your recommendation and, about a screen, a picture (D541, D853); understand purpose/constraints/success criteria
4. **Propose 2-3 approaches** — with trade-offs and your recommendation
5. **Present design** — in sections scaled to their complexity, get user approval after each section
6. **Write design doc** — save to `raptor-port/docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md` and commit
7. **Spec self-review** — quick inline check for placeholders, contradictions, ambiguity, scope (see below)
8. **User reviews written spec** — ask user to review the spec file before proceeding
9. **Transition to implementation** — invoke writing-plans skill to create implementation plan

## Process Flow

```dot
digraph brainstorming {
    "Explore project context" [shape=box];
    "Big, or shape unclear?" [shape=diamond];
    "Build it (anything new or changed on screen is drawn and shown first)" [shape=doublecircle];
    "Ask clarifying questions" [shape=box];
    "Propose 2-3 approaches" [shape=box];
    "Present design sections" [shape=box];
    "User approves design?" [shape=diamond];
    "Risk calls for a written spec and plan?" [shape=diamond];
    "Write design doc" [shape=box];
    "Spec self-review\n(fix inline)" [shape=box];
    "User reviews spec?" [shape=diamond];
    "Invoke writing-plans skill" [shape=doublecircle];

    "Explore project context" -> "Big, or shape unclear?";
    "Big, or shape unclear?" -> "Build it (anything new or changed on screen is drawn and shown first)" [label="no"];
    "Big, or shape unclear?" -> "Ask clarifying questions" [label="yes"];
    "Ask clarifying questions" -> "Propose 2-3 approaches";
    "Propose 2-3 approaches" -> "Present design sections";
    "Present design sections" -> "User approves design?";
    "User approves design?" -> "Present design sections" [label="no, revise"];
    "User approves design?" -> "Risk calls for a written spec and plan?" [label="yes"];
    "Risk calls for a written spec and plan?" -> "Build it (anything new or changed on screen is drawn and shown first)" [label="no"];
    "Risk calls for a written spec and plan?" -> "Write design doc" [label="yes"];
    "Write design doc" -> "Spec self-review\n(fix inline)";
    "Spec self-review\n(fix inline)" -> "User reviews spec?";
    "User reviews spec?" -> "Write design doc" [label="changes requested"];
    "User reviews spec?" -> "Invoke writing-plans skill" [label="approved"];
}
```

**When the job gets a written plan, the terminal state is invoking writing-plans.** Do NOT invoke frontend-design, mcp-builder, or any other implementation skill. The ONLY skill you invoke after brainstorming is writing-plans.

## The Process

**Understanding the idea:**

- Check out the current project state first (files, docs, recent commits)
- Before asking detailed questions, assess scope: if the request describes multiple independent subsystems (e.g., "build a platform with chat, file storage, billing, and analytics"), flag this immediately. Don't spend questions refining details of a project that needs to be decomposed first.
- If the project is too large for a single spec, help the user decompose into sub-projects: what are the independent pieces, how do they relate, what order should they be built? Then brainstorm the first sub-project through the normal design flow. Each sub-project gets its own spec → plan → implementation cycle.
- For appropriately-scoped projects, ask questions in small rounds to refine the idea (D541)
- Prefer multiple choice questions when possible, but open-ended is fine too
- Each question is one decision, numbered, with your recommendation and, about a screen, a picture with the place marked (D541, D853, D2920). Hold a question back until the answer it depends on is in
- Focus on understanding: purpose, constraints, success criteria
- An ask that says "every", "all" or "everywhere" is a list you have not written yet: enumerate it in the exploration first, and put the count and the list into the scope question
- A rule that arrives as corrections to what you built is usually one simpler rule the person already holds. After the second correction to the same rule, stop patching and restate the WHOLE rule as a small decision table (what counts, both sides of the boundary, what is exempt) for one confirmation. A list of rules they are "just reinforcing" is an audit before it is a build: for each, where it is enforced, whether a user can actually reach it, and the test that pins it — then build only what is missing or unreachable

**Exploring approaches:**

- Propose 2-3 different approaches with trade-offs
- Present options conversationally with your recommendation and reasoning
- Lead with your recommended option and explain why
- YAGNI ruthlessly - remove unnecessary features from every approach and design

**Presenting the design:**

- Once you believe you understand what you're building, present the design
- Scale each section to its complexity: a few sentences if straightforward, up to 200-300 words if nuanced
- Ask after each section whether it looks right so far
- Cover: architecture, components, data flow, error handling, testing
- Be ready to go back and clarify if something doesn't make sense

**Design for isolation and clarity:**

- Break the system into smaller units that each have one clear purpose, communicate through well-defined interfaces, and can be understood and tested independently
- For each unit, you should be able to answer: what does it do, how do you use it, and what does it depend on?
- Can someone understand what a unit does without reading its internals? Can you change the internals without breaking consumers? If not, the boundaries need work.
- Smaller, well-bounded units are also easier for you to work with - you reason better about code you can hold in context at once, and your edits are more reliable when files are focused. When a file grows large, that's often a signal that it's doing too much.

**Working in existing codebases:**

- Explore the current structure before proposing changes. Follow existing patterns. Before recommending a new record, list or screen, find how the product already enters the same fact and say so in the answer ("today this is done by …"); a new mechanism needs the reason the existing one cannot carry it.
- Where existing code has problems that affect the work (e.g., a file that's grown too large, unclear boundaries, tangled responsibilities), include targeted improvements as part of the design - the way a good developer improves code they're working in.
- Don't propose unrelated refactoring. Stay focused on what serves the current goal.
- **Reuse is where hidden bugs live — hunt the traps before designing.** When the design reuses an existing interaction or engine core on a new surface, or applies one look or behaviour to many existing places, add a trap-hunt exploration: every trap, each with the existing defence (and where it is) or "must build". For one recipe worn by many hosts, list per host what already owns the same property or slot, where any inherited value comes from and WHEN it is present, which passes repaint after the change and in what order, and where two input paths (mouse and touch) build things differently. The list goes into the spec as build constraints.
- Before proposing a visual device (a glow, a halo, a blur, a sticky part), search the stylesheets and their comments for it — the codebase may already record that it was tried and failed.
- A design that reverses an existing rule lists the tests and comments that pin the OLD rule; otherwise the build ships both rules at once.

## After the Design

**Documentation:**

- Write the validated design (spec) to `raptor-port/docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`
  - (User preferences for spec location override this default)
- Use elements-of-style:writing-clearly-and-concisely skill if available
- Commit the design document to git

**Spec Self-Review:**
After writing the spec document, look at it with fresh eyes:

1. **Placeholder scan:** Any "TBD", "TODO", incomplete sections, or vague requirements? Fix them.
2. **Internal consistency:** Do any sections contradict each other? Does the architecture match the feature descriptions?
3. **Scope check:** Is this focused enough for a single implementation plan, or does it need decomposition?
4. **Ambiguity check:** Could any requirement be interpreted two different ways? If so, pick one and make it explicit.

Fix any issues inline. No need to re-review — just fix and move on.

**User Review Gate:**
After the spec review loop passes, ask the user to review the written spec before proceeding:

> "Spec written and committed to `<path>`. Please review it and let me know if you want to make any changes before we start writing out the implementation plan."

Wait for the user's response. If they request changes, make them and re-run the spec review loop. Only proceed once the user approves.

**Implementation:**

- Invoke the writing-plans skill to create a detailed implementation plan
- Do NOT invoke any other skill. writing-plans is the next step.

## Visual Companion

A browser-based companion for showing mockups, diagrams, and visual options during brainstorming. Available as a tool — not a mode. Accepting the companion means it's available for questions that benefit from visual treatment; it does NOT mean every question goes through the browser.

**Offering the companion (just-in-time):** Do NOT offer it upfront. Wait until a question would genuinely be clearer shown than told — a real mockup / layout / diagram question, not merely a UI *topic*. The first time that happens, offer it then, as its own message:
> "This next part might be easier if I show you — I can put together mockups, diagrams, and comparisons in a browser tab as we go. It's still new and can be token-intensive. Want me to? I'll open it for you."

**This offer MUST be its own message.** Only the offer — no clarifying question, summary, or other content. Wait for the user's response. If they accept, start the server with `--open` so their browser opens to the first screen automatically. If they decline, go on without the companion and don't offer it again unless they raise it; a question or proposal about a screen still carries its marked picture, sent in the chat (D853). One exception: when the visual question IS the design section awaiting approval, "show me a picture first" can be one of that question's answers instead of a separate message.

**Prefer drawing the options on the real running app** whenever it can be driven — and always when the companion cannot open a browser (a remote or phone session). Use a local or preview build with throwaway data, never production: load it, reach the real state by real actions, inject the proposed change into the page, screenshot it at the widths the app ships, and SEND the images. With no safe build to drive, rebuild the captured real markup and styles as an isolated mock instead. A hand-drawn comp is the last resort.
- Build from the product's own components — its class names, cloned from an existing element of the same kind — not just its colour variables: borrowed colours alone read as a different product, and the reviewer ends up judging the noise.
- Give every injected node a class name the app has never used (a `mock-` prefix): the host stylesheet styles anything it recognises.
- A layout cost you mention (a row's height, how many days fit) is read off the rendered page, never estimated — a guessed cost puts a false price on the options.
- Motion and feel (a drag, an animation, a timing) cannot be approved from a still: build a small touchable page from the captured real markup and styles, variants behind an on-page switch, and send the link.
- Before sending any mock, tap each of its controls the way the user will.
- The approved picture becomes the build's contract.
- If the user says they attached an image and none arrived, say so in your first reply and continue from their words.
- The method in full, and the trap each line of it came from: `mockups-on-the-real-app.md` in this directory — read it before making any mock-up of a screen that already exists.

**Per-question decision:** Even after the user accepts, decide FOR EACH QUESTION whether to use the browser or the terminal. The test: **would the user understand this better by seeing it than reading it?**

- **Use the browser** for content that IS visual — mockups, wireframes, layout comparisons, architecture diagrams, side-by-side visual designs
- **Use the terminal** for content that is text — requirements questions, conceptual choices, tradeoff lists, A/B/C/D text options, scope decisions

A question about a UI topic is not automatically a visual question. "What does personality mean in this context?" is a conceptual question — use the terminal. "Which wizard layout works better?" is a visual question — use the browser.

If they agree to the companion, read the detailed guide before proceeding:
`visual-companion.md` in this directory
