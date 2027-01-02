# NeoCloud Tycoon

[Play the development preview](https://afewell-hh.github.io/neocloud-tycoon/) · [Engineering path](https://afewell-hh.github.io/neocloud-tycoon/engineering/) · [Release plan](https://github.com/afewell-hh/neocloud-tycoon/issues/14)

Build Northstar Compute, starting with an empty hall and a 32-server order from Kite Robotics. As CEO, weigh delivery risk against the cash you need to keep the business running. As engineer, follow the installation handover and restore tenant access after a server move. A signed contract, an invoice and a payment are three different events.

NeoCloud Tycoon is the company-building game within [Geniverse](https://github.com/afewell-hh/geniverse), the broader AI economy digital twin initiative. Hedgehog supports this work. The public preview uses fictional terms and simulated evidence. Browser practice carries no professional credential. This repository has no license yet. Keep personal data, real contracts, playtest records and client material out of issues and commits.

### Run the current game

Use the [build and browser guide](app/README.md) to assemble the site. Opening an individual HTML file under `app/site` leaves out generated assets and engineering lessons. [The release record](app/release.json) identifies the exact two [Learning](https://github.com/afewell-hh/neocloud-tycoon-learning) revisions used by the build. Pages is published separately.

For a complete local check, export `CHROME_BIN` to your browser executable and run the command below with Node 24, npm, Git, tar, Python 3.9+ and a trusted full Learning clone. Add `--offline` with a warmed npm cache.

```sh
python3 scripts/verify-preview.py ../neocloud-tycoon-learning
```

### Earlier experiment · Northstar Compute

Open [the acceptance window](scenarios/001/index.html) in a browser from a local checkout. Keep model.js alongside it. No install, account, server, telemetry or API key is required. GitHub's file view shows source code.

Sales wants to invoice a 256-GPU cluster. What can the virtual network rehearsal prove? Should the CEO pay to move a physical test forward? Choose a role and commit to a decision before reading the comparison. For a deeper engineering exercise, [write a four-line handoff](scenarios/001/engineering.md).

**Status** · Historical teaching prototype. All reports, prices, contracts and the company are fictional. No lab was run. Feedback is scripted. Human learning, usability and real-world economics remain unverified.

### Work in this repository

- [Charter and evidence map](docs/charter.md) connects each goal to a decision and a way to tell if it worked.
- [Agent instructions](AGENTS.md) define who plans, builds, challenges and accepts a change.
- [Pilot protocol](docs/pilot.md) defines the first evaluation. [Field intake](.github/ISSUE_TEMPLATE/field-case.md) turns the next live question into a bounded issue.

The historical pilot alone needs no packages. Run its checks with `node --test scenarios/001/*.test.js`. Keep participant records private.
