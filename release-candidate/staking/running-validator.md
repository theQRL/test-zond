---
layout: doc
outline: deep
title: "Running a Validator"
description: "Import your validator keys and run the Qrysm validator client on QRL 2.0 RC1"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

The validator client connects to your beacon node over gRPC (port `4000` by default) and signs blocks and attestations with your validator keys. It runs alongside `gqrl` and `beacon-chain`, so you'll have three processes running.

```
gqrl  <── Engine API ──>  beacon-chain  <── gRPC :4000 ──>  validator
```

## Before you start

- `gqrl` and `beacon-chain` are running and synced (see Running for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) or [Windows](/release-candidate/running/windows)).
- You have built the `validator` binary (see the Install guide for your OS) and generated a `validator_keys` folder ([Validator Keys](/release-candidate/staking/validator-keys)).
- `config.yaml` from the Running guide is in your QRL 2.0 directory.

## Import your keys

Import the keystores into a validator wallet. If the wallet directory doesn't exist yet, it will be created.

::: code-group

```bash [Linux / Mac]
./validator accounts import \
  --keys-dir=validator_keys \
  --wallet-dir=validator_wallet \
  --accept-terms-of-use
```

```cmd [Windows]
validator.exe accounts import ^
  --keys-dir=validator_keys ^
  --wallet-dir=validator_wallet ^
  --accept-terms-of-use
```

:::

You'll be prompted for:

1. A new **wallet password** (entered twice), which protects the validator wallet. The validator client needs it every time it starts.
2. Your **keystore password**, the one you set when generating keys.

The import also logs `Running on QRL Mainnet`, because the command doesn't take a network config. You can ignore it: the wallet isn't tied to a network.

To confirm the import, list the accounts in the wallet. It asks for the wallet password:

```bash
./validator accounts list --wallet-dir=validator_wallet --accept-terms-of-use
```

## Save the wallet password

So the validator client can start without prompting, save your wallet password to a file that only your user can read:

::: code-group

```bash [Linux / Mac]
# Type the wallet password, press Enter, then Ctrl+D
cat > wallet-password.txt
chmod 600 wallet-password.txt
```

```cmd [Windows]
notepad wallet-password.txt
```

:::

## Run the validator client

Replace `Q...` with the address that should receive transaction fees from blocks your validators propose. This can be the same as your withdrawal address.

::: code-group

```bash [Linux / Mac]
./validator \
  --datadir=validatordata \
  --wallet-dir=validator_wallet \
  --wallet-password-file=wallet-password.txt \
  --chain-config-file=config.yaml \
  --beacon-rpc-provider=127.0.0.1:4000 \
  --suggested-fee-recipient=Q... \
  --graffiti="my-qrl-validator" \
  --accept-terms-of-use
```

```cmd [Windows]
validator.exe ^
  --datadir=validatordata ^
  --wallet-dir=validator_wallet ^
  --wallet-password-file=wallet-password.txt ^
  --chain-config-file=config.yaml ^
  --beacon-rpc-provider=127.0.0.1:4000 ^
  --suggested-fee-recipient=Q... ^
  --graffiti="my-qrl-validator" ^
  --accept-terms-of-use
```

:::

| Flag | Description |
| --- | --- |
| `--datadir` | Where the validator stores its database, including slashing protection history |
| `--wallet-dir` | The wallet you imported your keys into |
| `--wallet-password-file` | File containing the wallet password |
| `--chain-config-file` | The network `config.yaml`, the same file used by `beacon-chain` |
| `--beacon-rpc-provider` | Beacon node gRPC endpoint (default `127.0.0.1:4000`) |
| `--beacon-rest-api-provider` | Not in the command above. The validator client also uses the beacon node's REST API, by default `http://127.0.0.1:3500`. Set this if your beacon node's REST API is elsewhere |
| `--suggested-fee-recipient` | Address that receives transaction fees (priority fees) from blocks you propose. An all-lowercase address works but logs a "not a checksum QRL address" warning; the warning shows the checksummed form, which you can use instead. |
| `--graffiti` | Optional text included in blocks you propose |

::: info TIP
As with the node, you might want to save this to a script for easier reference (e.g. `3-validator.sh` or `3-validator.bat`).
:::

Until your deposit is processed and the validator is activated, the client will log that it is waiting for activation. That's expected.

::: danger Never run the same keys twice
Do not import the same validator keys into more than one running validator client, and do not delete `--datadir` when moving to a new machine without carrying over its slashing protection history. Running duplicate keys can get your validator slashed.
:::

## Check your validator's status

Query your beacon node's REST API (port `3500` by default) with your validator's public key (the `pubkey` value from your `deposit_data-*.json` file, which already starts with `0x`) or its validator index:

::: code-group

```bash [Linux / Mac]
VALIDATOR_ID='0x...' # Your full validator pubkey, or use its numeric index
curl "http://localhost:3500/qrl/v1/beacon/states/head/validators/$VALIDATOR_ID"
```

```cmd [Windows]
set VALIDATOR_ID=0x...
curl.exe "http://localhost:3500/qrl/v1/beacon/states/head/validators/%VALIDATOR_ID%"
```

:::

Until the beacon chain has processed your deposit, this returns `Unknown validator`. That's expected for the first hours after depositing (see [After submitting](/release-candidate/staking/deposit#after-submitting)). After that, the `status` field moves through these stages:

| Status | Meaning |
| --- | --- |
| `pending_initialized` | Deposit seen by the beacon chain; waiting to be eligible for activation |
| `pending_queued` | In the activation queue |
| `active_ongoing` | Active and validating |
| `active_exiting` | Voluntary exit submitted; still validating until the exit epoch |
| `exited_unslashed` | Exited; waiting until the balance is withdrawable |
| `withdrawal_possible` / `withdrawal_done` | Balance is being or has been paid to the withdrawal address |

See the [Beacon Node API](/release-candidate/api/beacon) for other endpoints, such as validator balances.

Next: [Exits & Withdrawals](/release-candidate/staking/exits-withdrawals).
