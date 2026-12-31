# Build NeoCloud Tycoon

Use Node 24. Starting in the Tycoon checkout, the commands below take Studio source from two commits in a sibling Learning repo. Both commits must be available locally. The Astro app and the earlier operator exercises currently live on separate branches. A normal fetch of the Learning repository supplies both. The Tycoon builder itself needs only source files. It never reads Git or a deployed site.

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
python3 -m http.server 4321 --bind 127.0.0.1 --directory "$work/web"
```

Open [the local game](http://127.0.0.1:4321/neocloud-tycoon/). Use a fresh temporary directory each time. For an offline rebuild, cache npm dependencies first and use `npm ci --offline`. To run browser verification in another Bash shell with playwright-core and Chrome available, set ROUTE_URL to the local game URL including the final slash, CHROME_BIN to Chrome and STUDIO_DIR to the Learning repository with both historical commits. The older offline comparison test requires that repository. The site build has no such dependency.

```bash
export ROUTE_URL=http://127.0.0.1:4321/neocloud-tycoon/
node --test --test-concurrency=3 docs/discovery/{route,return,market,turnover,pool,kite-first,growth,order}-ui.test.cjs
# From the extracted Astro directory
npm run browser -- "${ROUTE_URL}engineering/"
```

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
