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

Tools and services for RC1:

| Resource | Where to find it |
| --- | --- |
| Node software (`gqrl`, `qrysm`) | [Install guides](/release-candidate/install), built from `main` |
| Network files (`genesis.json`, `genesis.ssz`, `config.yaml`) | [Pinned RC1 metadata](https://github.com/theQRL/go-qrl-metadata/tree/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1); verify the checksums in the Running guide for your OS |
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

### Client compatibility on RC1

| Node setup | `gqrl` format | RC1 deposit tool and `@theqrl/web3` 6.x |
| --- | --- | --- |
| Public RC1 node built with the [Install guides](/release-candidate/install) | 0.4.0-rc.1, 64-byte transaction and block hashes | Compatible |
| Private network using the currently published `qrledger/go-qrl:stable` image | 0.3.x, 32-byte transaction and block hashes | Incompatible; do not use it for RC1 deposit or Web3 examples |

Run `gqrl version` (or `gqrl.exe version` on Windows) to check a node binary before using the [staking deposit guide](/release-candidate/staking/deposit). A successful `curl` request to an older private network does not establish compatibility with the RC1 wallet and deposit tools.

### Signature schemes

QRL 2.0 accounts and validators sign with **ML-DSA-87**, the NIST-standardised (FIPS 204) lattice-based, stateless signature scheme. Being stateless, an ML-DSA-87 account can sign an unlimited number of transactions.

*   **ML-DSA-87 (Stateless):** Used for all QRL 2.0 transactions and for staking validators. This is the only scheme currently accepted for transaction signing by `gqrl`.
*   **XMSS (Stateful):** The hash-based scheme used by QRL 1.0. It is not used for new QRL 2.0 accounts.
*   **SPHINCS+-256s (Stateless, hash-based):** Implemented in the QRL cryptographic libraries but not yet enabled for wallets.

### Addresses

QRL 2.0 addresses are 64 bytes and are written with a `Q` prefix followed by 128 hex characters, e.g. `Q738a3bdb...45a7a7`. Older pre-release material may still show the legacy `Z`-prefixed, 20-byte address format, which is no longer valid.
