---
layout: doc
outline: deep
title: "Getting Started"
description: "General information on QRL 2.0 Release Candidate 1 (RC1)"

---

# {{ $frontmatter.title}}


{{ $frontmatter.description}}

**Key Features of QRL 2.0 RC1:**

*   **Post-Quantum Security:** Protect your applications from quantum attacks.
*   **EVM Friendly:** Familiar EVM patterns carry over, so existing smart contracts need only small changes, such as the `pragma` line.
*   **Web3-Ready:** Build the next generation of decentralized applications with confidence.
*   **Developer-Friendly:** Utilize your existing skills and favorite tools to create quantum-safe solutions.

You can run a node on the public RC1 network (see Install and Running for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) or [Windows](/release-candidate/running/windows)), or launch a fully contained [private network](/release-candidate/install/private-network) for local development, providing a hands-on experience with post-quantum secure blockchain technology.

### RC1 Quick Resources

Where to find the tools and services for RC1. Caveats are noted only where they'll affect you.

| Resource | Where to find it |
| --- | --- |
| Node software (`gqrl`, `qrysm`) | [Install guides](/release-candidate/install), built from `main` |
| Network files (`genesis.json`, `genesis.ssz`, `config.yaml`) | [go-qrl-metadata](https://github.com/theQRL/go-qrl-metadata). **Not yet published:** downloads fail with a 404 until they are |
| Public bootnodes | Running guides for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) and [Windows](/release-candidate/running/windows) |
| Faucet | [testnet-faucet.zond.com](https://testnet-faucet.zond.com/), see [Acquiring Test QRL](/release-candidate/usage/getting-zond) |
| Block explorer | [explorer.qrl.dev](https://explorer.qrl.dev/) |
| Browser wallet | [QRL Web3 Wallet](/release-candidate/usage/web3-wallet) |
| Desktop wallet | [Zond Gateway](https://github.com/theQRL/zond-gateway) (Linux, Mac and Windows) |
| Offline signing | [Latch](https://github.com/theQRL/latch). Prerelease: use disposable keys |
| Block indexer | [qblocks](https://github.com/theQRL/qblocks). Early release, build from source; needs your own archive node |
| Private network | [Private network guide](/release-candidate/install/private-network). **The published Docker images aren't updated for RC1 yet** (they run `gqrl` 0.3.3) |
| Contract example | [qrl-contract-example](https://github.com/theQRL/qrl-contract-example), see the [guide](/release-candidate/usage/contract-example) |
| dApp example | [dapp-example](https://github.com/theQRL/dapp-example), see the [guide](/release-candidate/usage/dapp-example) |

### Signature schemes

QRL 2.0 accounts and validators sign with **ML-DSA-87**, the NIST-standardised (FIPS 204) lattice-based, stateless signature scheme. Being stateless, an ML-DSA-87 account can sign an unlimited number of transactions.

*   **ML-DSA-87 (Stateless):** Used for all QRL 2.0 transactions and for staking validators. This is the only scheme currently accepted for transaction signing by `gqrl`.
*   **XMSS (Stateful):** The hash-based scheme used by QRL 1.0. In QRL 2.0 it is retained only to verify ownership when migrating funds from QRL 1.0; it is not used for new QRL 2.0 accounts.
*   **SPHINCS+-256s (Stateless, hash-based):** Implemented in the QRL cryptographic libraries but not yet enabled for wallets.

### Addresses

QRL 2.0 addresses are 64 bytes and are written with a `Q` prefix followed by 128 hex characters, e.g. `Q738a3bdb...45a7a7`. Older pre-release material may still show the legacy `Z`-prefixed, 20-byte address format, which is no longer valid.
