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

### RC1 status

This table shows the status of each RC1 component. Guides that depend on a component that isn't available yet say so and link here.

| Component | Status | Notes |
| --- | --- | --- |
| `gqrl` and `qrysm` | Available | Built from the `main` branches, see the [Install](/release-candidate/install) guides |
| RC1 network files (`genesis.json`, `genesis.ssz`, `config.yaml`) | Not yet published | The Running guides download them from [go-qrl-metadata](https://github.com/theQRL/go-qrl-metadata). Until they're published, the downloads fail with a 404 error |
| Public bootnodes | Available | Listed in the Running guides |
| Public RPC endpoint | Available | `https://rc1-rpc.qrl.dev:8545`, see [Connect](/release-candidate/connect#public-rpc-endpoint) |
| Docker images for [private networks](/release-candidate/install/private-network) | Not yet updated for RC1 | The published images run `gqrl` 0.3.3, which the RC1 `deposit` tool and `@theqrl/web3` 6.x can't use. `start_local_testnet.sh` also needs a workaround, see the private network page |
| [QRL Web3 Wallet](/release-candidate/usage/web3-wallet) | Available (v1.0.1) | RC1 is built in and used by default. Upgrading from v1.0.0? See [Upgrade from an earlier version](/release-candidate/usage/web3-wallet#upgrade-from-an-earlier-version) |
| [Faucet](https://testnet-faucet.zond.com/) | Available | 100 QRL per request, see [Acquiring Test QRL](/release-candidate/usage/getting-zond) |
| Block explorer | Available | [explorer.qrl.dev](https://explorer.qrl.dev/): blocks, transactions, addresses, tokens, validators, deposits and withdrawals on the RC1 Testnet |
| Block indexer | Early release (build from source) | [qblocks](https://github.com/theQRL/qblocks), a QRL 2.0 fork of TrueBlocks. Its `qrlb` command reads blocks, transactions and traces, and builds a local index of where addresses appear. Indexing needs your own archive node with the `debug` RPC methods, which the public RPC endpoint doesn't serve. Tested by its developers on a private network only |
| Desktop wallet ([Zond Gateway](https://github.com/theQRL/zond-gateway)) | Available (v0.1.0) | Formerly Zond Wallet. An address book and signing gateway for Linux, Mac and Windows that stores no keys and works with Latch for offline signing. Uses the RC1 Testnet by default. Not yet covered by these docs |
| Offline signing ([Latch](https://github.com/theQRL/latch)) | Prerelease, for review | Signs transactions on a phone kept offline, exchanging them with an online wallet by QR code or file. Has a **QRL v2.0 RC1 Testnet** preset. Use disposable keys for testing |
| [Contract example](/release-candidate/usage/contract-example) | Available | [qrl-contract-example](https://github.com/theQRL/qrl-contract-example), updated for RC1. Tested on public RC1 and a private network |
| [dApp example](/release-candidate/usage/dapp-example) | Available | The new [dapp-example](https://github.com/theQRL/dapp-example) (QRL Testnet Workbench) |

### Signature schemes

QRL 2.0 accounts and validators sign with **ML-DSA-87**, the NIST-standardised (FIPS 204) lattice-based, stateless signature scheme. Being stateless, an ML-DSA-87 account can sign an unlimited number of transactions.

*   **ML-DSA-87 (Stateless):** Used for all QRL 2.0 transactions and for staking validators. This is the only scheme currently accepted for transaction signing by `gqrl`.
*   **XMSS (Stateful):** The hash-based scheme used by QRL 1.0. In QRL 2.0 it is retained only to verify ownership when migrating funds from QRL 1.0; it is not used for new QRL 2.0 accounts.
*   **SPHINCS+-256s (Stateless, hash-based):** Implemented in the QRL cryptographic libraries but not yet enabled for wallets.

### Addresses

QRL 2.0 addresses are 64 bytes and are written with a `Q` prefix followed by 128 hex characters, e.g. `Q738a3bdb...45a7a7`. Older pre-release material may still show the legacy `Z`-prefixed, 20-byte address format, which is no longer valid.
