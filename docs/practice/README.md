# Lead and specialist agreement

Adapted from [Genaissance 7dd4ad3](https://github.com/afewell-hh/genaissance/tree/7dd4ad3b1d7fe6e0cde46a7ba13d9fcd2022f489/docs/agents). One local lead integrates work. A GitHub specialist advises on a specific question. Codex independently reviews the PR. No agent approves its own work.

## From a fresh clone

1. Open [lead transition #5](https://github.com/afewell-hh/neocloud-tycoon/issues/5), [practice verification #7](https://github.com/afewell-hh/neocloud-tycoon/issues/7) and the [current queue](https://github.com/afewell-hh/neocloud-tycoon/issues). Check actual branches, uncommitted changes, worktrees, Pages, active sessions and grants. Report identity, objective, holds, evidence and next action. Confirm prior lead release and owner activation before taking over. A proposal grants no work.
2. [PR #3](https://github.com/afewell-hh/neocloud-tycoon/pull/3) carries the founder campaign and research plan. While it is open, compare its current head with main and the deployed gh-pages tree. The early acceptance exercise is historical. Read the [product plan at the handoff](https://github.com/afewell-hh/neocloud-tycoon/blob/7d379f2cca3338dd4970675b2bef149f77796269/docs/discovery/README.md) and check for updates. Follow [discovery #4](https://github.com/afewell-hh/neocloud-tycoon/issues/4) before considering [build #2](https://github.com/afewell-hh/neocloud-tycoon/issues/2). Protect [public feedback #1](https://github.com/afewell-hh/neocloud-tycoon/issues/1) as an inbox.
3. Search open and closed issues, PRs, shared files and work keys. Claim a single active issue with outcome, authority, session, exact base and allowed writes, one writer, reviewer, budget, exclusions, counterexample, next review and stop condition. Resolve overlapping claims first. Keep the decision in the issue and durable changes in a PR. Close with evidence, gaps, owner and next trigger.
4. Apply one topic (campaign, simulation, discovery or practice) and one state. Intake needs triage, proposed needs authority, active has a named writer, review awaits evidence or decision, blocked names a dependency and owner. Close completed work with a disposition. Recheck reopened work. The [queue](https://github.com/afewell-hh/neocloud-tycoon/actions/workflows/queue.yml) runs on issue changes, daily and on demand. It flags missing labels, shared structured keys and multiple active claims. Inspect older free-text claims manually. The queue cannot authorize work, contact anyone or run models.

## Decide whether to convene a panel

At an owner request, changed evidence, failed check or milestone, compare the current player goal, delivery state, research edition, operating constraints and audience evidence. Routine corrections usually need one author and independent review. For a new direction, ask a planner for the smallest useful test, then a different reader for a competing explanation before revealing the preferred answer. Add an operator or engineer only for a distinct uncertainty. A simulated view is a hypothesis. Keep human evidence, founder judgment, calculations and model output separate. Record dissent, actual usage when known, excluded work and what would change the decision.

For major features, progress from primary research through alternatives, design and a short specification to independent failing examples, implementation by one authorized writer, exact-revision review and verification of the resulting player path. Preserve the baseline. Never infer audience demand from passing tests. Reconsider what to drop when a time estimate slips. Preserve hard limits across retries. Keep raw participant records and commercial data private. Economics owns its model and data. Send no upstream work without authorization.

## Request one bounded opinion

Only after this workflow is active on the default branch and a hosted call is explicitly allowed on the named issue, the owner account can post a **new** comment on an open issue. Start with exactly this first line, then ask one question using public inputs. The lead checks the available subscription budget and the issue before posting. The login alone cannot prove authorization.

```text
@claude role:steward
Read issue #5 and report the next permitted action and one hold. One advisory reply only. Stop if evidence is missing.
```

| Role | Decision |
|---|---|
| planner | What player outcome deserves the next test, and what can wait? |
| operator | Does the plan survive staffing, timing and cash constraints? |
| engineer | What does the evidence actually prove under failure? |
| designer | What voluntary decision has a visible consequence? |
| evaluator | Does the study distinguish learning, interest and return? |
| challenger | What counterexample could reverse the recommendation? |
| steward | Which scope, owner, version and remaining grant apply? |
| reviewer | What expected result, reproduction or missing check matters? |

The [router](../../scripts/agent-role.cjs) uses fixed contracts. Unknown roles, multiple mentions, quoted requests, issue openings and assignments, edits, closed work and reruns cannot request a role. PR conversations, inline comments and submitted review bodies have a separate owner-only route starting with `@claude ` and a question, without a role command. It is advisory. Give the PR revision and require the reviewer to state what was actually inspected. The router reads policy on the default branch. Never assume a default-branch checkout contains the proposed files.

## Evidence before reliance

- Verify a selected role in the run summary **and** an actual relevant issue reply. No API-key fallback. If disconnected, skipped, out of allowance or unanswered, record the gap. Never silently replay. Tools are restricted but process rules cannot establish effective app permissions. Use only sanitized public inputs.
- Codex PR review is independent of Actions. Check the bot summary or review against the full current head, findings, open threads and follow-up commits. An earlier head, reaction or passing CI alone is insufficient. If review is missing, record it. A fresh local reviewer may evaluate a bounded question under its own grant. Label that substitution explicitly.
- Run `node --test test/*.test.cjs scenarios/001/*.test.js` and `git diff --check`. Run `node scripts/lead-queue.cjs` with authenticated GitHub CLI for a local summary. The workflow tests do not cover the full game. For founder changes also follow kickoff/README.md on the campaign branch, including pinned Economics checks and narrow-screen browser paths. Distinguish the live control from the proposed intro.
- On initial setup, verify a real run on the merged default branch, the first daily summary and a fresh-clone handoff. A lead should be able to locate the next permitted task without an oral recap. If it fails, record the first gap on #5. Revisit after the first milestone and preserve any independent review findings. No automatic engagement enrollment, hosted dispatch, telemetry, approval, merge or publication.
