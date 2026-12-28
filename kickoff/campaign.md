# First rent · Campaign 01

**Illustrative monthly scenario v0.1** · USD · [Try the storyboard](https://afewell-hh.github.io/neocloud-tycoon/) · [Reproduction](replay.cjs)

Northstar starts with $25M of equity, no debt and an empty hall. One 32 × 8 B300-class build uses 540 kW peak IT of 1,000 kW reserved. The selling month models 616.5 kW at the facility meter including overhead. These are distinct measures. The 85% billing assumption also drives modeled usage here. No activity was measured.

**Kite’s fictional offer.** Exclusive use of all 256 GPUs through M36, 730 hours per average month, 85% billable or 158,848 GPU-hours. Initial $8.50 net (reserved 8.50, haircut 0), then down 10% every 12 operating months. No resale or tax. Pay equipment and optional $250,000 nonrefundable priority fee at order. Pay site and operating costs during commissioning. Pass [WO-01](README.md#one-work-order) and obtain matching signature by the close of M2 for M3 rent or M3 for M4 rent. A slip loses one selling month. A final miss ends the bid without revenue. Invoice after service, expense before settlement, collect in that same month. No second sale.

## Reference and overlay

The separate [Economics model](https://github.com/afewell-hh/neocloud-economics/tree/d4b22fef3bd3d99e9da1bdfd9b3e03024ce42476/economy) starts at $7 less 10%, or $6.30. Two commissioning months, fixed M36 end and a 12% annual hurdle. All quotes share operating and timing assumptions. Differences reflect estimated purchase cost alone.

| Plan | Purchase | Cash after purchase | 36-month cost | Net present value |
|---|---:|---:|---:|---:|
| Spectrum-X | $21,952,000 | $3,048,000 | $36,350,765 | −$8,072,683 |
| InfiniBand | $21,844,750 | $3,155,250 | $36,243,515 | −$7,965,433 |
| OCP whitebox | $21,260,800 | $3,739,200 | $35,659,565 | −$7,381,483 |

Spectrum-X includes $19.2M servers, $80k freight, $1.592M fabric with media, $360k frontend, $240k fit-out and $480k storage. Reference cash closes at $2,671,049.37 in M1 and $2,294,098.73 in M2. M3 receives $1,000,742.40, adds $599,422.87 and closes at $2,893,521.60 despite a $46,224.19 accounting loss. Zero NPV requires about $8.2545 initially. Delaying only the whitebox supplier to M4 reverses its $691,200 advantage to a $101,248 disadvantage (−$8,173,931 NPV). Timing is a scenario variable for every supplier.

| Fictional Spectrum-X case | First rent | First close after rent | Project NPV |
|---|---:|---:|---:|
| M3 control, no fee | $1,350,208 | $3,242,987.20 | +$1,014,102 |
| M4 included | $1,350,208 | $2,866,036.56 | −$63,346 |
| M3 priority | $1,350,208 | $2,992,987.20 | +$764,102 |
| M4 priority slip | $1,350,208 | $2,616,036.56 | −$313,346 |

**Decision reversal.** Restrict the comparison to M3 or M4. A certain month is worth $1,077,447.85 before the fee. The fee needs more than 23.203 percentage points of incremental success probability (rounded). At 25 points above zero, paying beats waiting by $19,362 but still leaves expected NPV near −$43,984. The project needs about 29.1% absolute M3 probability to beat declining at zero. No measured odds exist. If both slots can fail, price that third outcome separately.

**Cents.** Keep model precision through the forecast. Round cumulative positive cash half-up at each posting, then difference balances for integer cents. Two $376,950.635 expenses post as $376,950.63 then $376,950.64. At $401,319.5315 modeled monthly service cost, the M3 increase posts as $948,888.47 and the delayed M4 increase as $948,888.46. Keep the fee separate. A preview of a future balance never posts cash.

**Dependency.** Snapshot 2026-12-21.1, pinned revision and both SHA-256 digests in the check above. Only selected calculated examples are included. Before wider reuse, settle rights, immutable release paths, units, corrections and separate checksums for service and portfolio models with the Economics owners. The [moving manifest](https://afewell-hh.github.io/neocloud-economics/release.json) alone cannot guarantee them. No game imports changing remote code. No integration agreement is implied.
