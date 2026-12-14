---
layout: doc
outline: deep
title: "Validator Keys"
description: "Generate ML-DSA-87 validator keystores and deposit data for QRL 2.0 RC1"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

Validator keys are generated with the `deposit` tool from the [qrysm](https://github.com/theQRL/qrysm) repository (`cmd/staking-deposit-cli`). It produces:

- One encrypted **keystore** file per validator (`keystore-m_<derivation path>-<timestamp>.json`), which you import into the validator client.
- A **deposit data** file (`deposit_data-<timestamp>.json`) containing each validator's public key, withdrawal address, deposit amount, RANDAO commitment and signature, which is used to make the deposit.

::: tip Generate keys offline
For anything beyond testing, generate your keys on a machine that is not connected to the internet, then copy only the `validator_keys` folder to your validator machine.
:::

## Build the deposit tool

From the same QRL 2.0 directory you used in the [Install](/release-candidate/install) guide (where `qrysm` is cloned):

::: code-group

```bash [Linux / Mac]
cd qrysm
go build -o=../deposit ./cmd/staking-deposit-cli/deposit
cd ..
```

```cmd [Windows]
cd qrysm
go build -o ..\deposit.exe .\cmd\staking-deposit-cli\deposit
cd ..
```

:::

If you haven't built the `validator` binary yet, build it too (see the Install guide for your OS).

## Generate new keys

Replace `Q...` with your withdrawal address (a `Q`-prefixed QRL 2.0 address you control) and set `--num-validators` to the number of validators you want to run.

::: code-group

```bash [Linux / Mac]
./deposit new-seed \
  --num-validators=1 \
  --chain-name=dev \
  --execution-address=Q... \
  --folder=validator_keys
```

```cmd [Windows]
deposit.exe new-seed ^
  --num-validators=1 ^
  --chain-name=dev ^
  --execution-address=Q... ^
  --folder=validator_keys
```

:::

You will be asked to create and re-enter a **keystore password**. This encrypts the keystore files, and you'll need it when importing them into the validator client.

Key generation can take a while. When it finishes, the tool prints your seed and a **mnemonic**:

```
Please note down your ML-DSA-87 seed:  ...
Mnemonic:  ...
```

::: danger Write down your mnemonic
The mnemonic is the only way to regenerate your validator keys. Write it down and store it offline. Anyone with the mnemonic can recreate your validator signing keys.
:::

### Options

| Flag | Description | Default |
| --- | --- | --- |
| `--num-validators` | Number of validators to generate keys for (required) | |
| `--execution-address` | Withdrawal address that receives rewards and the withdrawn stake (required). **Cannot be changed later.** | |
| `--chain-name` | Network to generate deposits for: `testnet`, `betanet`, `mainnet` or `dev`. Use `dev` for RC1 (see below). | `testnet` (`betanet` for `existing-seed`) |
| `--folder` | Output folder | `validator_keys` |
| `--validator-start-index` | Index of the first key to derive from the seed | `0` |
| `--mnemonic` | Use an existing mnemonic instead of generating a new one | |
| `--keystore-password-file` | Read the keystore password from a file instead of prompting | |
| `--lightkdf` | Faster, lower-memory keystore encryption (weaker; testing only) | `false` |

::: info Chain name
Use `--chain-name=dev` for RC1. Deposits are signed with the network's genesis fork version, and RC1's `config.yaml` sets `GENESIS_FORK_VERSION: 0x10000038`, which is the `dev` fork version in the deposit tool. The `testnet` and `betanet` settings, which are the defaults for `new-seed` and `existing-seed`, use a different fork version (`0x20000089`): deposits generated with it would be sent to the deposit contract but never credited by the RC1 beacon chain. Always pass `--chain-name` explicitly.

A [private network](/release-candidate/install/private-network) started with Kurtosis uses the same fork version, so `--chain-name=dev` is also correct there.
:::

## Recover or add validators from a mnemonic

To regenerate keys you already deposited for, or to add more validators from the same mnemonic, pass `--mnemonic` to `new-seed`. Keys are derived by index, so use `--validator-start-index` to skip keys you already have. For example, if you created 2 validators and want 3 more:

```bash
./deposit new-seed \
  --mnemonic="word1 word2 ..." \
  --validator-start-index=2 \
  --num-validators=3 \
  --chain-name=dev \
  --execution-address=Q... \
  --folder=validator_keys_2
```

::: warning
Passing your mnemonic on the command line can leave it in your shell history. Clear your history afterwards, or run this on an offline machine.
:::

Use a **new, empty folder** each time you generate keys. The deposit tool submits the first `deposit_data-*.json` file it finds in a folder, so mixing several runs in one folder can lead to the wrong deposits being sent.

## Generate keys from an existing wallet seed

If you want to derive validator keys from an existing ML-DSA-87 wallet's extended hex seed (for example, from the [QRL Web3 Wallet](/release-candidate/usage/web3-wallet)), use `existing-seed`:

```bash
./deposit existing-seed \
  --extended-seed=<extended hex seed> \
  --num-validators=1 \
  --chain-name=dev \
  --execution-address=Q... \
  --folder=validator_keys
```

The extended seed is 102 hex characters (an optional `0x` prefix is accepted) and must belong to an ML-DSA-87 wallet.

## Check the output

Your `validator_keys` folder should now contain:

```
validator_keys/
├── deposit_data-1765432100.json
└── keystore-m_..._0-1765432100.json   (one per validator)
```

Next: [Make the deposit](/release-candidate/staking/deposit).
