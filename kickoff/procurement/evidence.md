# What would make these bids comparable?

[Play the paper decision](README.md) · [Planning check](check.cjs) · [Pinned catalog](https://github.com/afewell-hh/neocloud-economics/blob/d4b22fef3bd3d99e9da1bdfd9b3e03024ce42476/economy/releases/2026-12-21.1.json) · [Model](https://github.com/afewell-hh/neocloud-economics/blob/d4b22fef3bd3d99e9da1bdfd9b3e03024ce42476/economy/model.js)

## What the model bought

The first screen flattens a modeled switch price, a listing and allowances into similar-looking quotes. Use this as a controlled cost comparison. The first professional test is whether an operator can find exactly what is missing.

| Reference | Switches | Media allowance | Compute fabric | Whole purchase |
|---|---:|---:|---:|---:|
| Spectrum-X | 12 × $96,000 | $440,000 | $1,592,000 | $21,952,000 |
| OCP whitebox | 12 × $38,400 | $440,000 | $900,800 | $21,260,800 |
| InfiniBand XDR | 6 × $114,125 | $800,000 | $1,484,750 | $21,844,750 |

The Ethernet unit amounts are port-cost models. The XDR unit amount comes from a listing. Each design carries $20.36M of common costs including $19.2M of servers with adapters assumed included. Verify the actual adapter configuration per design. The whitebox saving against Spectrum-X is 60% on switches, 43.42% on compute fabric and 3.15% on the purchase. The XDR switch subtotal saves $467,250, then the higher media allowance consumes $360,000. Its remaining advantage is $107,250.

All three assume $75k monthly operations payroll, $12k monthly support and software, fixed non-server draw, common installation allowances and two commissioning months in the control. The slot overlay applies to all three. None of these inputs establishes an operator's actual hiring, deployment or ongoing support costs.

## Audit the routes before pricing optics

[NVIDIA’s B300 reference, Table 6](https://docs.nvidia.com/reference-architectures/hgx-ai-factory/network-logical-architecture/) lists 8 leaf and 4 spine switches in the 32-node dual-plane case. Its transceiver columns give 256 compute-side, 256 switch-side toward nodes and 512 between switches. Its two cable columns each give 512. Use the table's own counting conventions. The $440k allowance divided by those 1,024 transceiver entries leaves **$429.69 per entry before any cable cost** if all are charged to this line. This is a budget check, not a price. If the servers bundle host optics, change the denominator and document the inclusion. A fiber leg, a connector, a logical port and a pluggable module are different units.

The model names SN5600, not SN5610. [NVIDIA’s switch manual](https://docs.nvidia.com/nvidia-spectrum-4-sn5000-2u-switch-systems-hardware-user-manual.pdf) and [Celestica’s DS5000 overview](https://documentationportal.celestica.com/en/networking/ds5000/ds5000-system-overview) support investigating 64 × 800G designs. The generic whitebox scenario has no named supplier. [Q3400-RA](https://docs.nvidia.com/networking/display/q3200-ra-q3400-ra-xdr-800gb-s-infiniband-switch-systems-user-manual.pdf) has 144 logical XDR ports in 72 OSFP cages. Six units are a port-budget hypothesis. Reconcile rail assignment, uplink capacity and loss of a failure domain before comparing service. None of these sources verifies transaction prices, universal optics restrictions, comparable performance, fulfillment times or staff premiums.

For each option, trace **total → subsystem → route → both endpoints → dated evidence**. Hold a professional comparison open until material omissions have a bound or an explicit scenario assumption.

| Question | Evidence or calculation that resolves it |
|---|---|
| Will it work? | Same buyer workload, rail assignment, capacity, fault model and acceptance target. Record host adapter, NIC mode, OS and firmware versions, both ports, lane rate, breakout, reach, connector, power and link count. Keep training, tenant, storage and management separate. |
| What do we pay? | Each route uses integrated copper or optical cable assemblies counted once, or pluggables and cable legs with explicit quantities. Deduct documented inclusions. Add spares, patching, freight and qualification. Match support terms and identify who handles faults. Request the applicable supported-parts list and written exception policy for each stack. |
| What else changes? | Reconcile network OS, licenses, integration, testing, maintenance, replacement coverage and measured power against existing allowances. Charge incremental costs once. Preserve price type, currency, date, quantity tier, geography, validity, lead-time basis and rights. |
| Who can deliver? | Record experience required, available primary and relief hours, commissioning and on-call commitments, escalation and retest coverage. A hire has a start date and ramp. A specialist retainer has a scope and response time. A common employee cannot cover simultaneous exclusive shifts. |
| Is stock usable? | Require confirmed quantity for the entire critical path. A list of brands may share a chip, firmware dependency, optics bottleneck or allocation pool. An alternate needs qualification and a reserved lot. Show the buyer's latest acceptable date beside the evidence date. |

## Model the date before the discount

For a single-site exercise, advance each work package after its own prerequisites. Parallel branches finish at the latest prerequisite, sequential steps add time. The earliest test is the first booked slot after site readiness, receipt and installation of matched parts, software readiness and staff coverage. The acceptance date follows passing evidence and signature. Tie expenses to actual deposits, delivery, reservation, power-on and payroll dates. A blocked test buys no revenue.

- **Unconfirmed date** → request a commitment, reserve a substitute or show explicit scenarios. Unknown never silently becomes zero days.
- **Long-lead stress case** → a fictional 12-month allocation misses Kite’s M3 signature cutoff. Reject it for this bid or seek new terms. Do not extend the old rent projection through an expired contract, assume idle servers were fully paid for a year or stack a lost-revenue charge on top of omitted receipts.
- **Extension** → reprice holding costs, commitment dates, cash trough and service term. A fixed end loses volume. A fixed count of paid months moves receipts. Distinguish total procurement delay from commissioning after installation.
- **Missing specialists** → an unstaffed test stays unavailable until booked. Compare a later start against paying for qualified help. Charge both only if both actually occur. Apply the same rules to every vendor.

## What overturns a ranking?

1. Same terms, M3 priority and a 12% effective annual hurdle. Each $1/month paid at 36 month-ends from M1 costs $30.374754 in present value. An extra **$3,530.89/month** approximately erases XDR’s $107,250 advantage over Spectrum-X. At $4,000/month it trails by $14,249. The corresponding whitebox break-even is $22,755.74/month. These are decision thresholds, not wage estimates.
2. In the [paper bid](README.md), A on time leads B by $136,247.85. A net additional $136,248 of uncovered media payable today on A relative to B flips the ordering. Replace the modeled allowances when pricing complete bills of materials. Never add an entire quoted subtotal to the allowance.
3. With A on time worth $764,102, A late worth −$313,346 and B worth $627,854, the early probability needed to match B is (B − A late) / (A on time − A late). Use full precision. A final failed bid, unknown costs or changed terms require a new comparison. No probability estimate is supplied.

Run `node kickoff/procurement/check.cjs /path/to/pinned/neocloud-economics` against the [campaign revision](../campaign.md). It first verifies the source files, then checks the arithmetic. This exercise proposes inputs for a future supported export. Economics retains ownership of market observations and models. Tycoon owns the fictional promises, commitments, gates and consequences.
