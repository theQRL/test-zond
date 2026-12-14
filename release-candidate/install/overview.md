---
layout: doc
outline: deep
title: "Installation overview"
description: "An overview of installing QRL 2.0 RC1"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

A QRL 2.0 node runs two programs side by side, both built from source:

| Binary | Repository | Role |
| --- | --- | --- |
| `gqrl` | [go-qrl](https://github.com/theQRL/go-qrl) | Execution layer: transactions, accounts and smart contracts |
| `beacon-chain` | [qrysm](https://github.com/theQRL/qrysm) | Consensus layer: proof-of-stake and block finality |

The install guides also build `validator` and `qrysmctl` from `qrysm`. You only need `validator`, together with the `deposit` tool, if you want to [stake](/release-candidate/staking/overview).

## Steps

1. **Install** the prerequisites and build the binaries for your OS: [Linux](/release-candidate/install/linux), [Mac](/release-candidate/install/mac) or [Windows](/release-candidate/install/windows). Both repositories need Go 1.26.
2. **Run** your node on RC1 with the Running guide for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) or [Windows](/release-candidate/running/windows).
3. **Check** that it's syncing with [Checking Status](/release-candidate/usage/checking-status).

To experiment without joining RC1, you can instead start a self-contained [private network](/release-candidate/install/private-network) with Docker and Kurtosis.

See [RC1 Quick Resources](/release-candidate/get-started#rc1-quick-resources) for which parts of RC1 are available yet.
