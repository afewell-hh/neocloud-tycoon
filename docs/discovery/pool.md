# One held worker in the company board

[Campaign #43](https://github.com/afewell-hh/neocloud-tycoon/issues/43) uses [Studio #34](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/34) in a later practice fleet. Lark has moved to server-17. Its old server-09 has eight GPUs. Only the scoped access result is simulated in detail. Operations owns routine clearance, including all other checks. Neither delegation nor personal practice changes the duration. The CEO can delegate after inspecting records.

The first case needs a two-hour recheck. The second needs four hours of support. The last passes immediately. Each starts from a new hold at hour zero. Times on the supplied request records are evidence timestamps. Pressing the team signoff button advances the scenario clock by the displayed hours and reports successful clearance. This simplified example always resolves by then. No background clock, actual service, collections or leaderboard credit.

The fixed buyer pays $5 per GPU-hour until hour six. The flexible buyer pays $4 for each GPU-hour for six hours from release. Assume no other demand through hour ten. Gross bookings ignore costs. A delay over 1.2 hours makes the flexible offer larger. Neither offer is a market estimate. Keep the signed Kite contract, account and Lumen save out of the calculation.

## Reproduce

Use the same local environment as [the Lark desk](turnover.md), including the Studio repository. Run these commands from the Tycoon root.

```sh
node --test test/*.test.cjs scenarios/001/*.test.js
node docs/discovery/pool-build.cjs
node --test docs/discovery/pool-ui.test.cjs
```

Serve the generated directory locally. Set ROUTE_URL to its home URL including the trailing slash to run the route, return, market, turnover and pool browser suites against one integrated copy. Test the homepage, both turnover links and the company panel after Kite settlement. Close and reopen to check the report. Reload to verify a fresh practice state and an intact campaign invitation. The expected distribution diff from a7d92e4 is home, campaign.js, dashboard.js, the two turnover HTML pages, market/index.html, market/desk.js and five files in pool/. Revert the single Pages commit to remove the shift. No data migration.

The leasing desk keeps inputs inert until the forecast is rendered and handlers are bound. The slow-load regression holds its script during a campaign visit. Verify the controls cannot accept a commitment during that interval. Returning home also holds the CEO button disabled until its click handler is installed.
