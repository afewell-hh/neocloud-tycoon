# Returning to Hall 01

Open [the offline practice report](reconnect.html) in a browser. Start at the close of month 3. Compare two possible outcomes one hour later. In both, the fleet earned another $1,849.60. Only the paid outcome has a new receipt. The period since last close and the period since service began have different cash changes because the expense was already paid at close. Neither gives a bank balance without opening cash.

The optional timeline explains the credit for one host. Rates, outcomes and timestamps are fictional. This is a delayed-payment exercise separate from the campaign’s same-month settlement. It uses an in-memory model and static examples. There is no server, personal account, background processing or write into a game save.

## Reproduce

Run from the repository root with Node. Rebuild fixtures with `node scenarios/company-time/reconnect.cjs > docs/discovery/reconnect-data.js`. Run `node --test test/*.test.cjs scenarios/001/*.test.js` for the model and fixture comparison. The optional offline browser suite needs playwright-core and Chromium. Set CHROME_BIN to the browser executable and run `node --test docs/discovery/reconnect-ui.test.cjs`.

Before integrating into the campaign, ask an operator how much cash moved since close, how much Kite owes, and what they would need to know to spend it. Keep simulated answers separate from human evidence.
