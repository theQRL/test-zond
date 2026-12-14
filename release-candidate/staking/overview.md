---
layout: doc
outline: deep
title: "Staking Overview"
description: "How staking works on QRL 2.0 RC1 and what you need before you start"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

QRL 2.0 is a proof-of-stake network. Validators lock up QRL as a deposit, run validator software alongside a full node, and earn rewards for proposing and attesting to blocks. Validators that go offline lose rewards, and validators that sign conflicting messages can be slashed.

::: warning Private networks
The published Docker images for [private networks](/release-candidate/install/private-network) aren't updated for RC1 yet (see [RC1 Quick Resources](/release-candidate/get-started#rc1-quick-resources)), and `deposit submit` can't send deposits through them. Until they are, stake on RC1 with a node built from `main`, as described in the Install and Running guides. With images built from `main`, the full staking flow also works on a private network.
:::

## What you need

- **A synced node.** A running and fully synced `gqrl` execution node and `beacon-chain` consensus node. Follow the [Install](/release-candidate/install) and Running guides first ([Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac), [Windows](/release-candidate/running/windows)).
- **40,000 QRL per validator**, plus a small amount for transaction fees, held in a QRL 2.0 account you control (for example, one created with the [QRL Web3 Wallet](/release-candidate/usage/web3-wallet)). On RC1, see [Test QRL for stakers](/release-candidate/usage/getting-zond#test-qrl-for-stakers).
- **A withdrawal address.** A `Q`-prefixed QRL 2.0 address that will receive your rewards and, after exiting, your stake. **This cannot be changed after the deposit is made.**
- **The `deposit` and `validator` binaries** built from `qrysm` (covered in [Validator Keys](/release-candidate/staking/validator-keys)).
- A machine that can stay online 24/7 with a stable internet connection.

::: tip Running a staking node?
Send the startup log from your `gqrl` and `beacon-chain` nodes and the address to fund to [support@theqrl.org](mailto:support@theqrl.org) to receive test QRL for your deposit.
:::

## Key parameters

These are the current consensus parameters used by `qrysm` (mainnet preset):

| Parameter | Value |
| --- | --- |
| Deposit per validator (maximum effective balance) | 40,000 QRL |
| Minimum deposit accepted by the deposit contract | 2,000 QRL |
| Ejection balance (validator is exited below this) | 20,000 QRL |
| Slot time | 60 seconds |
| Slots per epoch | 128 (about 2 hours 8 minutes per epoch) |
| Minimum active time before a voluntary exit | 16 epochs (about 34 hours) |
| Delay between exit and withdrawability | 16 epochs (about 34 hours) |

The deposit tooling generates deposits for the full 40,000 QRL. A validator's effective balance is capped at 40,000 QRL; anything above that is automatically paid out to the withdrawal address.

## Post-quantum validator keys

Validators on QRL 2.0 sign with **ML-DSA-87** (FIPS 204), not BLS. Two things follow from that:

- **No BLS-style signature aggregation.** Aggregated attestations carry a list of individual ML-DSA-87 signatures rather than one combined signature, and keys and signatures are much larger than on Ethereum.
- **Hash-onion RANDAO.** ML-DSA-87 signatures are not unique, so they can't be used for randomness as on Ethereum. Instead, each deposit commits to the top of a SHA-512 hash chain (the `randao_commitment` in your deposit data), and every block a validator proposes reveals the next layer down. The default chain allows 2<sup>20</sup> (about one million) block proposals per validator, so it does not need to be managed in practice.

## The validator lifecycle

1. **[Generate keys](/release-candidate/staking/validator-keys).** Create validator keystores and a deposit data file with the `deposit` tool, setting your withdrawal address.
2. **[Make the deposit](/release-candidate/staking/deposit).** Send 40,000 QRL per validator to the deposit contract using the deposit data file.
3. **Wait for activation.** The beacon chain only processes deposits once they are 512 execution blocks old and have passed an execution-data voting period of 4 epochs. With 60-second slots, expect activation to take roughly a day.
4. **[Run the validator client](/release-candidate/staking/running-validator).** Import your keystores into the `validator` client and keep it running alongside your node. You can start it before activation; it will wait.
5. **[Exit and withdraw](/release-candidate/staking/exits-withdrawals).** When you want to stop validating, submit a voluntary exit. Your balance is then paid to your withdrawal address automatically.

::: warning Keep your keys safe
Your validator keystores, keystore password and the mnemonic printed during key generation give control of your validator. Store the mnemonic offline. Never run the same validator keys on two machines at the same time; doing so can get your validator slashed.
:::
