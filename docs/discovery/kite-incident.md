# One missed move at Northstar

[Decision #23](https://github.com/afewell-hh/neocloud-tycoon/issues/23) · Proposed story guidance and offline examples. Start with what Northstar promised Kite. Offer each role a choice only where its action could change the outcome. The two experiences can happen at different times.

| Story | Engineering | CEO |
| --- | --- | --- |
| First 32 servers | Read the installation handover, provision the tenant and prove access and isolation. | Fund the bid, weigh a launch guarantee or walk away. A contractor still has to deliver. |
| One host loses service | Trace the move and verify recovery. | See the credit in the operating report. Revisit coverage if a pattern develops. |
| A second hall | Qualify the additional capacity for its intended use. | Compare expansion with selling idle capacity under a different contract. |
| A managed service | Demonstrate rollout and recovery on the assigned fleet. | Build, license or stay wholesale. Account for displaced capacity. |

The last two rows are possibilities. A cable-reading lesson can remain engineering-only. A financing decision can remain CEO-only. The other desk can be simulated, including withholding acceptance when a condition fails. A solo player never has to complete both routes.

## What the player sees

**Engineer · move ticket 17.** The retired frontend port is dark, as planned. The spare is up but the attachment still selects the retired connection. Kite can reach 31 of 32 hosts. Follow the [worked handoff](https://github.com/afewell-hh/neocloud-tycoon-learning/issues/22), correct the authorized attachment and verify tenant service, including the required denials. A successful management probe alone leaves the ticket open.

**CEO · operating report.** “Kite lost access to server 17 for 15 minutes. Service is back. The other 31 servers kept earning. Kite’s next bill is $14.45 lower.” Let the player open the incident timeline, contract or invoice. No interrupt, quiz or repair authorization for routine covered work.

**CEO · possible later choice.** Does it pay to buy faster support next month? For illustration only, assume a fictional $300 monthly premium and identical, nonoverlapping one-host incidents at the initial rate. Compare a crew restoring service at minute 60 with verified restoration at minute 15. Each such improvement saves $43.35. Six improvements leave Northstar $39.90 worse off. Seven put it $3.45 ahead. Count only cases actually shortened by 45 minutes. If the team already recovers in 15 minutes the premium saves nothing on those cases. This is a sensitivity calculation, never a forecast, real quote, automatic charge or reason to manufacture more outages. Defer a playable bid until there is credible exposure and a meaningful tradeoff.

## What the game records

In the example the incident key is `kite-1/hall-01/m3/move-17` within one Northstar run. Keep the customer, affected asset, contract edition, service times and trusted evidence references with the incident. Record each actor and action separately. Solo campaigns remain independent. Preserve role-specific progression and standings.

1. At the first selling month's opening plus one hour, verified loss starts one host credit. A retired-port alert by itself has no financial effect. A support purchase could incur its own authorized cost once. It cannot certify restoration.
2. At verified restoration, stop the credit once. An engineer or simulated crew can supply the evidence. The fictional pilot assumes a crew restores service at one hour if necessary. This is a scenario rule. Never infer recovery on a real fabric from elapsed time. Lesson duration and replay do not set the incident clock in this example.
3. At $8.50 per billed GPU-hour × 8 GPUs × 85% billed share, exposure is $57.80 per hour. Fifteen minutes reduces the $1,350,208 gross bill to $1,350,193.55. Only settlement changes cash. This is rent before operating costs. Check the [reconnect example](reconnect.md) for expenses.
4. One completion can supply skill evidence. It cannot duplicate the service event, receipt or award. A future second participant could contribute to the same work order. Neither gets a second company payment.

Run `node --test test/kite-incident.test.cjs`. It compares independent role runs through the existing account, using trusted fictional facts and one stable ID per fact. It tests duplicate delivery of those IDs, an unrelated host, a false alarm and a second payment attempt. The current ledger checks the host on recovery. We reproduced a false recovery when a late report for an automatically relieved outage arrived during a new outage on the same host. An independent reviewer also found that a duplicate loss under a new ID could reopen a closed incident. The **test-only** lookup now requires one canonical loss ID and matches reports to the loss command in this one-outage pilot. It rejects the late report and accepts evidence for the second loss. Before runtime integration require trusted evidence and an atomic check of both loss and recovery by incident identity, even under new command IDs. Shared logins, concurrent contributors and multi-incident simulation are outside this decision.

**Review trigger.** If a player mistakes approval for repair or a report for an assignment, revise the presentation. If the CEO's decision never changes across plausible assumptions, keep the report. Revisit the coverage example when the contract, service model or economic inputs change.
