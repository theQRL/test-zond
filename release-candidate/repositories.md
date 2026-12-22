---
layout: doc
outline: deep
---

# Useful Links

## Development related

- GitHub: https://www.github.com/theQRL/
- GitHub Discussions: https://github.com/orgs/theQRL/discussions
- Block explorer (QRL v2.0 RC1): https://explorer.qrl.dev/

## QRL 2.0 repositories

### Nodes & network

- [go-qrl](https://github.com/theQRL/go-qrl): `gqrl`, the execution layer client
- [qrysm](https://github.com/theQRL/qrysm): consensus layer beacon node, validator client, `qrysmctl` and local private network scripts
- [go-qrl-metadata](https://github.com/theQRL/go-qrl-metadata): network `genesis.json`, `genesis.ssz` and `config.yaml` files
- [qrl-package](https://github.com/theQRL/qrl-package): Kurtosis package for private QRL 2.0 networks
- [qrl-genesis-generator](https://github.com/theQRL/qrl-genesis-generator): EL/CL genesis generation for private networks
- [qblocks](https://github.com/theQRL/qblocks): block indexer, a QRL 2.0 fork of TrueBlocks (the `qrlb` command)

### Smart contracts

- [hyperion](https://github.com/theQRL/hyperion): Hyperion smart contract language and compiler
- [hypc-js](https://github.com/theQRL/hypc-js): JavaScript bindings for the Hyperion compiler (`@theqrl/hypc`)
- [hypc-bin](https://github.com/theQRL/hypc-bin): verified Hyperion compiler builds that `@theqrl/hypc` downloads
- [korythos](https://github.com/theQRL/korythos): smart contract development tool, similar to Hardhat (`@theqrl/korythos`, see the [Korythos](/release-candidate/usage/korythos) page)
- [qrvmone](https://github.com/theQRL/qrvmone): Quantum Resistant Virtual Machine (QRVM) implementation
- [qrvmc](https://github.com/theQRL/qrvmc): QRVMC, the interface between QRVM implementations and QRL clients
- [qrl-contracts](https://github.com/theQRL/qrl-contracts): Hyperion contract library (token standards and utilities, ported from OpenZeppelin)

### Wallets & libraries

- [qrl-web3-wallet](https://github.com/theQRL/qrl-web3-wallet): browser extension wallet
- [zond-gateway](https://github.com/theQRL/zond-gateway): Zond Gateway (formerly Zond Wallet), a desktop address book and signing gateway (Linux, Mac and Windows) that stores no keys and works with Latch for offline signing
- [latch](https://github.com/theQRL/latch): offline transaction signing on a dedicated phone (PWA, iOS and Android, prerelease)
- [qrl-wallet-provider](https://github.com/theQRL/qrl-wallet-provider): EIP-1193 / EIP-6963 provider for dApps
- [web3.js](https://github.com/theQRL/web3.js): QRL JSON-RPC client library (`@theqrl/web3`)
- [wallet.js](https://github.com/theQRL/wallet.js): JavaScript wallet library (`@theqrl/wallet.js`): ML-DSA-87 keys, addresses and mnemonics
- [qrypto.js](https://github.com/theQRL/qrypto.js): JavaScript ML-DSA-87 and Dilithium5 signature libraries (`@theqrl/mldsa87`, `@theqrl/dilithium5`)
- [qrljs-monorepo](https://github.com/theQRL/qrljs-monorepo): JavaScript transactions, blocks, state and QRVM execution (`@theqrl/tx`, `@theqrl/vm` and related packages)
- [go-qrllib](https://github.com/theQRL/go-qrllib): Go post-quantum cryptography library (ML-DSA-87, XMSS, SPHINCS+)
- [js-qrl-cryptography](https://github.com/theQRL/js-qrl-cryptography): JavaScript cryptography library
- [hexseed-from-address](https://github.com/theQRL/hexseed-from-address): command-line tool that gets an address's hexseed from a `gqrl` keystore file
- [ledger-app-qrl-v2](https://github.com/theQRL/ledger-app-qrl-v2): QRL 2.0 Ledger hardware wallet app

### Examples

- [qrl-contract-example](https://github.com/theQRL/qrl-contract-example): deploy and call a token contract with `@theqrl/web3` and `@theqrl/hypc` (see the [contract example](/release-candidate/usage/contract-example) page)
- [dapp-example](https://github.com/theQRL/dapp-example): QRL Testnet Workbench, a dApp that connects to the browser extension wallet, sends transfers and deploys a test token (see the [dApp example](/release-candidate/usage/dapp-example) page)
- [zond-web3-wallet-dapp-example](https://github.com/theQRL/zond-web3-wallet-dapp-example): the earlier dApp example (outdated, replaced by `dapp-example`)

## Community / Social

- Discord: https://www.theqrl.org/discord
- Telegram: https://www.theqrl.org/telegram
- Reddit: https://www.theqrl.org/qrl

## Social

- X/Twitter: https://www.x.com/QRLedger
- Our blog: https://www.theqrl.org/blog
- Discord: https://www.theqrl.org/discord
- Telegram: https://www.theqrl.org/telegram
- QRL 2.0 Roadmap: https://www.theqrl.org/roadmap/#project-zond