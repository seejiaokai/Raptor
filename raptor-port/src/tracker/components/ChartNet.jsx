import React from 'react';
import * as core from '../app/core.js';

/* THE LAST NET ON THE PAGE ([TRK-EVENTS-LIST-UNCHECKED]). The side panel and the windows work things out from the chart as
   they are drawn, and one that fails there takes React's whole page with it: a blank app, at every opening. Inside this
   net a part that fails draws nothing, and is tried again at the next change (`at`, the store's version), so the bar, the
   chart and the menus that replace it stay in reach. A window that fails is shut as well (`win`, its id in core.js
   TRK_WINDOWS): left open and drawing nothing, it took Escape and stood in the way of the next one. Each has a net of its own. The chart's own net is core.js renderBoard. */
export default class ChartNet extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { if (this.props.win) core.shutWindow(this.props.win); }
  componentDidUpdate(was) { if (this.state.failed && was.at !== this.props.at) this.setState({ failed: false }); }
  render() { return this.state.failed ? null : this.props.children; }
}
