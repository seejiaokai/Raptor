/* The speed check's two verdicts that a missing or unmoved page could fake ([CHECKS-ON-GITHUB] fix round 2, Astra 7 of
   the code read of 12 Dec 26), kept apart from probes/perf-port.cjs so they are tested without a browser
   (scripts/ci/probes-gate.test.mjs, in deploy.yml's build job). Until then a board that never drew read as -1 nodes,
   under any ceiling, and the scroll check passed when the week never left Monday (0 -> 0 "held"): the speed check
   became a gate on every pull request on 12 Dec 26, so either would have let a broken page through as green. */

/* The surface's node count against its ceiling: 'yes', or why not. A surface not found (-1) or drawn empty is no pass. */
function ceilingHolds(nodes, cap) {
  if (!(nodes > 0)) return `no (the surface was not found or drew nothing: ${nodes} nodes)`
  return nodes <= cap ? 'yes' : `no (${nodes} nodes)`
}

/* The week's scroll across an edit: 'held' only if it first moved away from Monday and stayed where it was. */
function scrollHeld(before, after) {
  if (!(before > 0)) return `never moved (scrollLeft ${before}) — the check proves nothing`
  return after === before ? 'held' : `lost(${after})`
}

module.exports = { ceilingHolds, scrollHeld }
