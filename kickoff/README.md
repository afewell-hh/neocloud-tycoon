# First rent · Founding review

[Open on a phone](https://afewell-hh.github.io/neocloud-tycoon/) · [Campaign and cash checks](campaign.md) · [Review #1](https://github.com/afewell-hh/neocloud-tycoon/issues/1) · [Proposed playable #2](https://github.com/afewell-hh/neocloud-tycoon/issues/2)

Open a **NeoCloud Economics** panel at build selection, test booking, first receipt or service planning. The breakdown stays in the game. Current research opens separately with its own assumptions. [Trace a number or route feedback](feedback.md).

**New planning exercise · [The last test slot](procurement/README.md)** — Compare cash against delivery risk, [audit the fabric budget](procurement/evidence.md) and [review the proposed playtest](procurement/study.md). The live preview still uses the original assumptions.

You start with enough money to put a fleet on the floor and very little room to be wrong. Buy the equipment, watch it sit dark, and decide whether to trust a contractor or fix a delivery problem yourself. When the first million arrives, your buyer wants a managed service. Come back to find out whether they will commit enough money to justify hiring a team, or whether renting the same machines wholesale is the better business.

**Stage 0.** The browser tells a branching story from fixed examples. It has no persistent company, free-form AI, live lab, telemetry or market feed. Reload to reset. The earlier [daily exercise](../scenarios/001/) has its own $2 rate and contract. Never mix its evidence or rates into this monthly campaign.

## Before the first order

[Phone opening](frames/welcome.png) · [Desktop opening](frames/welcome-desktop.png) · [Live control](https://afewell-hh.github.io/neocloud-tycoon/)

Open site/index.html from this branch for the proposed introduction. One illustrated screen shows the ambition to grow a leading neocloud. Start First Rent opens the original empty hall with no purchase or clock advance. Restart returns straight to the hall. Reload returns to the introduction and clears progress. The campus illustration shows an ambition. This preview covers the first chapter only.

## Five frames · one company

| Empty hall | Purchase | Blocker | First rent | Next choice |
|---|---|---|---|---|
| ![Start as Northstar with $25M](frames/opening.png) | ![Review order before cash moves](frames/order.png) | ![Work order or delegation](frames/blocker.png) | ![Rent, net change and project value](frames/receipt.png) | ![Negotiate or stay wholesale](frames/decision.png) |

Decline before spending to retain all $25M. Request a flexible start and Kite will reopen the bid on its original terms. The standard slot is included. Priority gives an earlier attempt. Waiting after buying priority forfeits the fee.

## One work order

**CEO brief · WO-01.** Month 2, priority Spectrum-X. Your $2,044,098.73 is supporting 256 installed GPUs and no rent. A failed switch could cut Kite off. Delegate to Relay Works at the included price or take the job. A month’s gross receipt of $1,350,208 is at stake.

**Engineer · WO-01.** Predict the effect of losing A. Both tenant links terminate there. Normal access and isolation pass, A loss fails, B loss passes. Move link two to B and rerun all four. Revision 2 passes. Report the remaining training requirement separately. An absent or obsolete report means hold. This generic exercise makes no vendor qualification claim.

**Scripted advisor.** “Hold billing. INV-01 needs a signed acceptance. A full month of rent is $1,350,208. Check switch loss first. Network access alone cannot prove training performance.” Advice cannot approve, post or spend.

| Priority path | Evidence / state change | Bank cash |
|---|---|---:|
| Preview → order | 32 servers ordered. Equipment and priority paid once | $2,798,000.00 |
| Installation → WO-01 | Two commissioning months. Access unresolved | $2,044,098.73 |
| WO-01 → ready | Current access evidence plus separate simulated 256-GPU test under uplink loss after recovery. Each one-minute window ≥100% of target. 112/89/108 fails even with a 103% mean. 100/100/100 passes | unchanged |
| Ready → ACC-01 | Matching signature at M2 close after both reports. M3 service authorized | unchanged |
| M3 → INV-01 | Service delivered, expenses paid, one invoice outstanding | $1,642,779.20 |
| INV-01 → settled | Collection once. Exclusive fleet stays with Kite | $2,992,987.20 |

## Smallest useful test

One unbriefed phone user, five minutes. Before purchase ask who they are, what they own, what they can do, why timing matters and what balance they expect after the order. Record first hesitation and help privately. After settlement ask why cash can rise while value falls. Observe whether they open Kite’s next request voluntarily. Stop and revise on confusion or a forced engineering detour. Separately have an engineer predict the outage and explain what remains unknown. After 24–72 hours test an unseen fault, a legitimate pass and a different end-date clause before offering hints. One run guides iteration. It cannot establish learning or demand.

**Review outcome.** A fresh Codex GPT-6 reviewer challenged the timing cutoff, double settlement under a new action ID, a penny discrepancy and premature platform scope. [Ticket #2](https://github.com/afewell-hh/neocloud-tycoon/issues/2) carries the corrections. This was a same-family planning review. No human playtest has run. The reversible choices are company names, example hardware, contract terms and an offline first build. The owner decides whether to fund the first playable with existing agent time. Estimate 3–5 focused agent-days plus 20–30 minutes of owner observation. No new spend planned.

## Reproduce

Open site/index.html offline. From the repo root run the following with a separately obtained Economics checkout at d4b22fef3bd3d99e9da1bdfd9b3e03024ce42476.

```sh
node kickoff/replay.cjs /path/to/pinned/neocloud-economics
node --test scenarios/001/*.test.js
# Optional browser check with playwright-core and Chromium available
CHROME_BIN=/path/to/chromium node --test kickoff/storyboard.test.cjs
```

The replay check refuses another revision or digest before loading, then compares every figure in site/figures.js. Append --write after the path only to regenerate the example file. Set SHOTS to an existing directory to capture storyboard frames. The browser test covers three sizes, three plans, two roles and three schedules. It exercises the preview. Save integrity, acceptance validation and idempotent settlement belong to the proposed simulation.
