# Will a second hall fit after Kite pays?

For #47. This fictional exercise replays a complete ready-hall case, keeping the user’s campaign balance and saved invitation separate. Open it from the preview after both engineering handoffs or from the development gallery.

## Expected decisions

| Scenario at noon | Cash available after equipment | Margin over both reserves |
| --- | ---: | ---: |
| Cash or signed promise | $960,874.02 | −$139,125.98 |
| 80% application below the minimum | $960,874.02 | −$139,125.98 |
| Advance cleared at 11:50 | $1,110,874.02 | +$10,874.02 |
| Same receipt after noon | $960,874.02 | −$139,125.98 |
| Timely advance, $10,500 extra work | $1,100,374.02 | +$374.02 |
| Timely advance, $11,000 extra work | $1,099,874.02 | −$125.98 |

The preceding release supplies the ready-hall order, payment, expense, minimum cash and Lumen quote. The example assumes no earlier deposit or slot credit. Compare mutually exclusive plans from the same starting position. The $5M loan minimum applies to principal. The $150,000 advance is unrestricted and creates a service credit. These fictional terms cannot support claims about normal financing or expected demand. No order is posted. A loan that clears a minimum would still need approval and actual disbursement. Hold if required facts are missing. Treat financing costs, escrow and operator obligations separately before integrating any executable purchase.

## Evidence and limitations

A hosted operator challenged the loan and counting the prior receipt twice. Independent arithmetic and two rounds of synthetic readers tested the paths. The first readers wanted to explore the cost of installation. The second saw a bar that looked complete when funds were just short. Replace the bar with an explicit result and coverage percentage. Test both sides of the cutoff. These judgments do not measure human comprehension.

## Reproduction

Use a full clone including gh-pages. Build the [pinned](growth-release.json) Studio revision with Node 24, npm ci and npm run check. Set KITE_STUDIO_DIST to the absolute dist path. Run node docs/discovery/growth-build.cjs and serve its output at /neocloud-tycoon/. Run node --test test/*.test.cjs scenarios/001/*.test.js. For the hosted browser suite, provide playwright-core, CHROME_BIN and ROUTE_URL ending in a slash. In Bash run `node --test --test-concurrency=3 docs/discovery/{route,return,market,turnover,pool,kite-first,growth}-ui.test.cjs`. Run the Studio browser suite against the engineering subdirectory. The release assembly depends on the frozen baseline, so fetch that exact commit before a rebuild. Roll back by republishing the previous verified tree with a forward commit.
