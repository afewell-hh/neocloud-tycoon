# Can we sign off on the GPU fabric?

**Northstar Compute · Engineering · 12 minutes · Paper exercise**

Sales asks, “The virtual lab stayed reachable. Can we start billing?” The customer contracted for 32 servers with eight GPUs each. Acceptance requires the physical fabric to sustain the agreed collective throughput across all 256 GPUs after one uplink fails. Billing starts only after acceptance.

A collective is an operation that the GPUs perform together. A single pair of hosts can still exchange packets even if the slowest participants hold up the whole job.

## Examine the evidence

The following observations are fictional. The virtual NX-OS lab uses Cisco Nexus 9300v switches and two test hosts on different leaves.

| Observation | Before the event | After one virtual uplink goes down |
| --- | --- | --- |
| Next hops for the remote host's prefix | Spine A and spine B | Spine B |
| Probes between the two hosts | 20 of 20 returned | 20 of 20 returned |
| GPU collective throughput | Unmeasured | Unmeasured |

The second probe batch started 30 seconds after the event. No probes ran during the transition.

[Cisco's Nexus 9000v 10.6(x) guide](https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/n9000v-9300v-9500v/cisco-nexus-9000v-9300v-9500v-guide-release-106x/m-overview.html) explains that the virtual switches model control-plane behavior and forward traffic in software. They do not reproduce a specific physical switch's forwarding chip or its throughput.

## Write the handoff

Give sales and the test lead a four-line decision memo. Use one observation per claim.

1. What did the virtual rehearsal establish?
2. Which claim about the transition remains untested? What about the workload?
3. Would you reserve physical test time? Specify what you need to agree on before the test and which evidence to collect.
4. Can billing begin? What evidence or approval changes that answer?

<details>
<summary>After writing your memo, open a second case</summary>

The test lead sends a physical report from all 256 GPUs. The customer requires each of three one-minute intervals after the agreed recovery period to reach at least 100% of the target. The report shows 112%, 89% and 108%. The uplink stayed down throughout. Sales points to the 103% average. Write your verdict and one sentence explaining whether the result identifies the cause.

The team repeats the physical test on day 6. All three intervals reach exactly 100%. The customer signs on day 7. What passed, and which day starts billing?

</details>

<details>
<summary>Self-assessment for both cases</summary>

- **Scope.** The virtual route retained one next hop. The sampled host pair was reachable after the event. The gap in sampling leaves any interruption or packet loss during the transition unknown.
- **Physical evidence.** Reserve an isolated, authorized test environment matching the intended switches, links, host adapters and software versions. Agree on the collective, message sizes, placement, metric, target, recovery allowance, intervals and pass rule. Record a healthy baseline and a full-scale trial with the agreed single uplink unavailable. Retain timestamped workload results, link state, counters and recovery evidence. Ask the test lead to confirm restoration.
- **Business decision.** Hold billing until the physical evidence meets the contract and the customer accepts. The virtual results alone leave performance unknown.
- **Transfer.** The physical run fails the per-interval rule because 89% falls short. The average cannot override it. These measurements alone cannot distinguish a fabric bottleneck from a slow host or another cause. The repeat meets the inclusive threshold on day 6. The signature starts billing on day 7.

Score one point per item. If you missed one, revise that part of the memo and explain which evidence changed your decision.

</details>
