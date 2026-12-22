---
layout: doc
outline: deep
title: "QRL 2.0 smart contract example"
description: "Create a simple contract to run on a local private network and add to the web3 wallet"

---


# {{ $frontmatter.title}}

{{ $frontmatter.description}}

### Guide

Follow the README in the [qrl-contract-example](https://github.com/theQRL/qrl-contract-example) repository. It compiles a Hyperion token contract (`MyToken`), deploys it with `node 1-deploy.js`, transfers some of the token with `node 2-onchain-call.js` and reads a balance with `node 3-offchain-call.js`.

The example uses `@theqrl/web3` 6.x and `@theqrl/hypc` 0.4.x, and needs Node.js 22.12 or newer. It was tested on 12 December 2026 against the public RC1 network and a private network: all three scripts worked as the README describes.

Before you start:

- In `config.json`, set `provider` to your own node, `http://localhost:8545` (see [Install](/release-candidate/install)).
- `hexseed` is the ML-DSA-87 hex seed of the account that deploys the contract: `0x` followed by 102 hex characters. If you made the account in the QRL Web3 Wallet, it's the **Hex Seed** in the `Secret Mnemonic Phrases.json` file the wallet offered when you [created the account](/release-candidate/usage/web3-wallet#create-an-account). `config.json` keeps the seed in plain text, so use an account made for testing.
- The account needs test QRL for gas (see [Acquiring Test QRL](/release-candidate/usage/getting-zond)). Deploying used 835,617 gas, about 0.002 QRL, and the transfer about 0.0001 QRL. See [Gas and Fees](/release-candidate/usage/gas-and-fees) for how fees are calculated.

What to expect:

- On public RC1, a block arrives every 60 seconds, so with the default 2 confirmations each of `1-deploy.js` and `2-onchain-call.js` takes one to two minutes.
- The token is `TOKEN123` (`TOK`) with 18 decimals, and the deploying account receives all 100 tokens.
- `2-onchain-call.js` sends 10000 of the token's smallest unit (0.00000000000001 `TOK`) to an address written in the script (`receiverAccAddress`), and `3-offchain-call.js` prints that address's balance, which goes from `0` to `10000`. To send to your own address, change `receiverAccAddress` in `2-onchain-call.js` and `accAddress` in `3-offchain-call.js`.
- To see the token in the wallet, [import it](/release-candidate/usage/web3-wallet#add-a-token) with the contract address `1-deploy.js` printed. The wallet shows the name `TOKEN123`, symbol `TOK`, total supply 100 and 18 decimals. After the transfer, the deploying account's balance shows as `99.9999 TOK`, because the wallet rounds to four decimal places.

### Writing contracts

QRL 2.0 smart contracts are written in [Hyperion](https://github.com/theQRL/hyperion), a contract-oriented language for the Quantum Resistant Virtual Machine (QRVM). Hyperion source files use the `.hyp` extension and a `pragma hyperion` directive:

```solidity
// SPDX-License-Identifier: MIT
pragma hyperion >=0.4.0;

contract HelloWorld {
    function helloWorld() external pure returns (string memory) {
        return "Hello, World!";
    }
}
```

The compiler is available as JavaScript bindings via [`@theqrl/hypc`](https://github.com/theQRL/hypc-js) (`npm install @theqrl/hypc`, Node.js 22.12+), and contracts can be deployed and called with the QRL [`web3.js`](https://github.com/theQRL/web3.js) library (`@theqrl/web3`, not yet audited).

For a project setup that compiles contracts and runs tests on a built-in development chain or against your node, see [Korythos](/release-candidate/usage/korythos).

::: warning Matching versions
`@theqrl/web3` 6.x (the current `latest` on npm) expects the 64-byte block and transaction hashes of `gqrl` 0.4.0-rc.1, built from `main`. It can't be used with a [private network](/release-candidate/install/private-network) started from the published Docker images, which run `gqrl` 0.3.3 (see [RC1 Quick Resources](/release-candidate/get-started#rc1-quick-resources)): calls fail with `expected a valid result.parentHash (bytes64)`. Older `@theqrl/web3` releases use the legacy `web3.zond` API and don't accept ML-DSA-87 seeds. Compiling with `@theqrl/hypc` works either way.

The example's own scripts aren't affected by the next issue, because they build each transaction themselves. It matters when you write your own: in `@theqrl/web3` 6.0.1, sending a contract method call without a `value` fails with `cannot unmarshal hex string "0x" into Go struct field TransactionArgs.value`. Pass `value: 0` explicitly, for example `contract.methods.transfer(to, amount).send({ from, value: 0 })`.
:::
