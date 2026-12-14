---
layout: doc
outline: deep
title: "Acquiring Test QRL"
description: "How to acquire test QRL"
---


# {{ $frontmatter.title}}

{{ $frontmatter.description}}

## Faucet

The [QRL 2.0 RC1 Testnet Faucet](https://testnet-faucet.zond.com/) sends **100 test QRL** per request.

1. Copy your account's address from the [QRL Web3 Wallet](/release-candidate/usage/web3-wallet) (or another QRL 2.0 wallet). RC1 addresses are 129 characters long: `Q` followed by 128 hex characters.
2. Open https://testnet-faucet.zond.com/, paste the address into **Wallet address** and click **Request 100 QRL**.

The faucet shows **Sent 100 QRL to** your address with the transaction hash, and your balance updates once that transaction is in a block, usually within a minute. After each claim the faucet shows a short **Cooldown** countdown before it accepts the next request, from anyone.

## Test QRL for stakers

A validator deposit is 40,000 QRL, far more than the faucet hands out. If you're running a node to [stake on RC1](/release-candidate/staking/overview), email [support@theqrl.org](mailto:support@theqrl.org) with:

- The startup log from your `gqrl` and `beacon-chain` nodes, showing they're running on RC1.
- The `Q`-prefixed QRL 2.0 address that should receive the test QRL.

::: tip Local development
If you are running a [private network](/release-candidate/install/private-network), you don't need test QRL from anyone: the accounts listed under `prefunded_accounts` in `network_params.yaml` are funded at genesis, and you can add your own address there before starting the network.
:::
