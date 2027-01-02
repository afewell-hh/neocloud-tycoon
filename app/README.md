# Build NeoCloud Tycoon

Use Node 24. Starting in the Tycoon checkout, the commands below take Studio source from two commits in a sibling Learning repo. Both commits must be available locally. The Astro app and the earlier operator exercises have separate release pins. Keep both commits available even when their histories share a branch. The Tycoon builder itself needs only source files. It never reads Git or a deployed site.

```bash
set -eu
learning=../neocloud-tycoon-learning
work=$(mktemp -d)
mkdir "$work/astro" "$work/companion"
astro=$(node -p "require('./app/release.json').astro")
companion=$(node -p "require('./app/release.json').companion")
git -C "$learning" archive "$astro" | tar -xf - -C "$work/astro"
git -C "$learning" archive "$companion" | tar -xf - -C "$work/companion"
(cd "$work/astro" && npm ci && npm run check)
node --test test/*.test.cjs scenarios/001/*.test.js
node scripts/check-source-build.cjs "$work/astro/dist" "$work/companion"
site=$(node scripts/build-site.cjs "$work/astro/dist" "$work/companion")
mkdir "$work/web"
ln -s "$site" "$work/web/neocloud-tycoon"
printf 'Build directory for browser checks: %s\n' "$work"
python3 -m http.server 4321 --bind 127.0.0.1 --directory "$work/web"
```

Open [the local game](http://127.0.0.1:4321/neocloud-tycoon/). Use a fresh temporary directory each time. For an offline rebuild, cache npm dependencies first and use `npm ci --offline`.

## Reproduce a release in one command

From the repository root, run `python3 scripts/verify-preview.py ../neocloud-tycoon-learning` with `CHROME_BIN` exported as the Chrome or Chromium executable path. Use Python 3.9+, Git, tar and Node 24 with npm. The optional `--offline` flag uses your existing npm cache. Use a trusted clone. This command builds and runs code from the release revisions.

The command exports each pinned commit separately into a temporary directory, checks for the expected sources before installing packages, builds Astro, checks the game and its manifest, then serves the assembled files on an ephemeral loopback port for the browser checks below. It ignores a pre-existing `ROUTE_URL` and removes its temporary build when done. It leaves Pages and both checkouts untouched.

Run `python3 -B test/verify_preview_test.py` for an offline test of the export step. It checks a working copy with local changes, a missing input and a tree identifier that looks like a commit.

The fast Tycoon CI job exercises Node tests with sample inputs. A bad companion revision can pass those tests. Include the full local run in a release review. A combined Learning checkout can also be tested separately as a candidate, but using it for both pinned inputs can hide a missing file.

## Check the current game

Keep the server running. In a second Bash shell at the Tycoon source root, set `work` to the build directory created above and `CHROME_BIN` to your Chrome executable. Reuse the locked Playwright dependency installed during the Astro build.

```bash
set -eu
export NODE_PATH="${work:?Set work to the build directory}/astro/node_modules"
export CHROME_PATH="${CHROME_BIN:?Set CHROME_BIN to the Chrome executable}"
export CHROME_BIN
export ROUTE_URL=http://127.0.0.1:4321/neocloud-tycoon/
node --test --test-concurrency=2 docs/discovery/{route,return,market,turnover,pool,kite-first,growth,order,turnaround,attachment,telemetry,panel,report,rollback,retire}-ui.test.cjs
(cd "$work/astro" && npm run browser -- "${ROUTE_URL}engineering/")
```

These checks can run from a Tycoon source archive. Keep `ROUTE_URL` set, including the trailing slash. To verify a deployment, substitute its full project URL. Without this variable, several tests select older local builds. Report the URL and results separately from historical checks on [the release plan](https://github.com/afewell-hh/neocloud-tycoon/issues/14).

## Compare the historical market exercise

Use the same browser setup in a full Tycoon checkout with the old `gh-pages` history available. This separate test rebuilds the earlier CEO market from a pinned Pages commit and local patches. It opens a local file even when `ROUTE_URL` is set. No Learning Git history is needed.

```bash
git cat-file -e 'f6a3b8f23cfae4eacf4d6341e6d475024ce4bef0^{commit}' &&
  node --test docs/discovery/market-history.test.cjs
```

If the commit is missing, use a full clone that includes the Pages branch. A source archive alone cannot run this comparison. Keep a missing historical result explicit in the review record.

## Where to edit

- [inputs.json](inputs.json) maps ordinary files directly to output paths. Start with [the home page](site/index.html). Some inputs still come from the original, human-readable discovery exercises. The founder and historic practice paths intentionally share files. Do not update an old patch file to change the current game.
- [Supply](modules/supply.cjs) composes the ready-hall rules, controls, financial handoff and campaign choices. The older standalone reservation page remains available in its own edition. [Duty desk](modules/duty/render.cjs) embeds an editable HTML report and the existing payment data for offline use.
- Studio builds the engineering path. Its companion inputs supply the move and clearance exercises. The single game-specific return link on the move page is inserted during assembly.
- [release.json](release.json) identifies the inputs and reviewed output fingerprint list. The separate files under releases contain hashes, never content. File checks bind the bytes used. Verify the source commits independently before packaging.

## Making a change

Change the owning source. Update asset version queries where necessary for browser caches. For new lessons update the Astro pin and build that checkout. Generate a **candidate** using `node scripts/build-site.cjs DIST COMPANION --manifest` and redirect stdout to a new JSON file outside this checkout. Review paths and actual content changes against the previous manifest and release. Keep old editions. Add the reviewed candidate to releases, select its basename without the extension in release.json and rerun the normal build plus checks. The release test checks the exact campaign paths allowed to differ from the baseline. The CEO return edition changes the home page, guide, campaign styles, role prompt, invitation and ready-hall scripts. Revise that boundary deliberately when the next approved change alters campaign files.

No command here deploys. Verify a clean staging tree and independent review before a separate authorized Pages update. For rollback, rebuild the previous source and pins or restore the verified previous tree with a forward commit. Never rewrite release history.

## Origin of the parity edition

Tycoon adae4a9 with Studio d666bea and companion 64f848e reproduces all 101 files of Pages f72c365. Keep that source revision available as an independent comparison. The static game consists of plain editable HTML, CSS, JS and SVG. Earlier work scattered these between base campaign 5c1a0b7, founder f010638, reservation 9c2182c, later patches, discovery sources and the integrated site. Recovered their effective source here, including the combined navigation and campaign changes. No old deployment, patch chain or unpushed revision is needed for the build.

## Returning to a ready-hall order

In the CEO route, select **Buy a ready hall** and opt in before choosing the reservation. Storage begins only when the 32 servers are purchased. On the home screen, compare the Hall 01 order with any saved Hall 02 invitation. Each belongs to a separate run. Check its stage, bank balance and next decision before choosing one. You can also return through Kite and choose CEO again. Continue or discard the order. Opening Hall 02 retires the slot. The later Lumen invitation and engineering records are independent.

The [replay checks](../test/order-recovery.test.cjs) use the campaign's order and ledger rules. One local slot records a fresh purchase identifier, edition, reservation, original market outcome, buying instruction and ordered decisions. It holds no authoritative cash or phase. The [browser checks](../docs/discovery/order-ui.test.cjs) cover interrupted writes, competing tabs and disposal. The optional slot requires browser storage, Web Locks and randomUUID on HTTPS or localhost. A fresh unsaved run remains available. Clearing browser data loses the save. These unverified local decisions are suitable only for unranked play. No server sync, offline company clock or verified eligibility.

## Lumen’s purchase deadline

The [growth exercise](../docs/discovery/growth/index.html) uses a supplied Hall 01 settlement. It compares the bank balance with funds available for a specific supplier deadline. A cleared advance creates a service obligation even during a hold. Releasing the hold adds no second receipt. Keep this offer separate from the campaign’s post-funding advance. The [calculation checks](../test/growth.test.cjs) and [browser walkthrough](../docs/discovery/growth-ui.test.cjs) cover this case. Version the growth assets together when updating the HTML, script or styles.

## First service bill

The pilot moves from a funded advance to a hypothetical operating period. Keep the purchase decision, assumed delivery, accepted service, new receivable and collection visible separately. Only a new receipt increases cash. Changing the plan or accepted usage starts a new comparison. Rebuild and recheck the browser walkthrough when the terms change.

## Unused service

At 24,000 accepted GPU-hours, Lumen has $30,000 of service left. Compare the existing carry term with a separately agreed refund. Keep the same $0 invoice in both examples. A promise to refund changes what Northstar owes. Only the bank debit changes cash. The board comparison reuses the noon target as a hypothetical benchmark. No term in this practice changes a saved agreement.

## Return to Northstar

After Kite confirms training, the growth dialog offers a maintenance ticket and the Lumen funding rehearsal. The ticket asks about a separate image worker. A support draft cannot create a service credit. Returning opens the player's own saved state, even after direct practice. The Lumen cash summary uses the supplied bank, distinguishes a refund or receivable from a bank transfer, and never updates the campaign. The staged browser checks exercise both routes in sequence and compare all browser storage before and after.

## Compare a late receipt with an on-time repayment

[CEO loan practice](https://afewell-hh.github.io/neocloud-tycoon/principal/) uses a separate fictional period, independent of the Lumen purchase and the player's saved company. After Kite confirms training, open Growth plans and choose **Compare loan payments**. The same exercise follows the Lumen cash breakdown. The direct link grants no campaign progress.

The two leases bring in $397,120 and $175,200. With $250,000 opening cash and $400,000 operating costs, the company has $422,320 before partner settlement. A $525,000 loan payment is due in full on day 15. Moving the same $210,240 receipt between days 12 and 20 preserves total income but changes whether the scheduled payment can clear. After a miss, record the late payment separately. There is no automatic catch-up, interest or late fee in this case.

Keep the day 15 ledger entry visible even after repayment. Compare [the model tests](../test/principal.test.cjs) and [the two browser entry routes](../docs/discovery/growth-ui.test.cjs). The earlier offline forecast in #28 remains a separate experiment.
