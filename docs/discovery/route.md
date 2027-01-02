# Two supply decisions, one company

[Decision #35](https://github.com/afewell-hh/neocloud-tycoon/issues/35) · In-memory unranked campaign. The standalone practices remain independent. The engineering catalog, individual learning records and rewards do not fund this company.

CEO starts with a sourcing choice. The custom route retains its design, acceptance and working capital rules. On the ready route a full first payment unlocks the Hall 02 slot decision. Both roles in this handover use the same fictional contract. The operator can check the evidence or rely on a simulated report. The $24M whole-term assumption is never deposited. The optional $500k fee is paid on top of equipment. Choosing a different supplier does not refund it.

The ready route starts selling in M3 after signoff at M2 close. At hour 730 the service credit reduces Kite’s invoice by $14.45 and $401,319.53 leaves the bank for operations. One hour later $1,350,193.55 arrives and $1,849.60 remains unbilled. Only then can the CEO reserve another slot. Choosing the $2.4M deposit reduces bank cash now and offsets the next equipment bill once. Lumen’s existing pitch and planning code reads that balance and the $1M floor. No new Lumen deployment or income is implied.

## Reproduce

Use a checkout containing published commit f6a3b8f23cfae4eacf4d6341e6d475024ce4bef0. Run from the source root.

```sh
node docs/discovery/route-build.cjs
node --test test/*.test.cjs scenarios/001/*.test.js
node --test docs/discovery/route-ui.test.cjs
```

The first command prints a new static preview directory. The builder pins all 70 published inputs, applies a patch against that exact distribution and compiles the ready hall from the same reserve.html template and runner as direct practice. The runner uses a shadow root to keep local styles and controls separate. No frame, remote script, saved state or cross-page transfer. The original direct practice file stays as published. Keep the preview commit available until the campaign source and Studio builds are consolidated.

The browser suite needs playwright-core and CHROME_BIN. Set ROUTE_URL to check an already staged home. Revert the single Pages update after checking later releases to roll back. Rerun both builds if the receipt model, reservation, cash floor or Lumen terms change.
