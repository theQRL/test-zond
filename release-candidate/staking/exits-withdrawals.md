---
layout: doc
outline: deep
title: "Exits & Withdrawals"
description: "Voluntarily exit a validator and receive your stake on QRL 2.0 RC1"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

## Withdrawals

Withdrawals are automatic. There is no withdrawal transaction to send. The beacon chain continuously sweeps through validators and pays out to each validator's **withdrawal address** (the `--execution-address` set when generating keys):

- **Partial withdrawals.** While a validator is active, any balance above 40,000 QRL (i.e. rewards) is paid to the withdrawal address.
- **Full withdrawals.** Once a validator has exited and become withdrawable, its entire balance is paid to the withdrawal address.

Each block processes up to 16 withdrawals, so it can take some time for the sweep to reach your validator.

::: warning
The withdrawal address is fixed in the deposit and cannot be changed. Make sure you control it.
:::

## Voluntary exit

A voluntary exit permanently stops a validator. Once exited, it cannot be reactivated; to validate again you need to make a new deposit with new keys.

Requirements:

- The validator must have been active for at least **16 epochs** (about 34 hours).
- Your beacon node must be running and synced.

Run the exit from the machine with your validator wallet:

::: code-group

```bash [Linux / Mac]
./validator accounts voluntary-exit \
  --wallet-dir=validator_wallet \
  --wallet-password-file=wallet-password.txt \
  --beacon-rpc-provider=127.0.0.1:4000 \
  --accept-terms-of-use
```

```cmd [Windows]
validator.exe accounts voluntary-exit ^
  --wallet-dir=validator_wallet ^
  --wallet-password-file=wallet-password.txt ^
  --beacon-rpc-provider=127.0.0.1:4000 ^
  --accept-terms-of-use
```

:::

You'll be asked to:

1. Choose which validator(s) to exit from a menu. Use the arrow keys and Enter to pick an account or **All accounts**, then **Done selecting** if you picked accounts one by one. To skip the menu, pass `--public-keys=<pubkey1>,<pubkey2>` or `--exit-all`.
2. Answer `Y` to confirm.
3. Type the phrase `Exit my validator`. The prompt asks for "a phrase found at the above URL" and links to Prysm's documentation, which qrysm is based on, but this is the phrase it expects.

It finishes with `Voluntary exit was successful for the accounts listed`. The command also logs `Running on QRL Mainnet` and a note that it will be replaced by `qrysmctl validator exit` in the future. You can ignore both.

### What happens after you exit

1. Your validator status changes to `active_exiting`. **Keep the validator client running** until the exit epoch is reached, or you'll be penalised for missed duties.
2. Once exited (`exited_unslashed`), your validator becomes withdrawable after a further **16 epochs** (about 34 hours).
3. The withdrawal sweep then pays your full balance to the withdrawal address (`withdrawal_done`).

You can follow these stages with the status query in [Running a Validator](/release-candidate/staking/running-validator#check-your-validator-s-status).

## Low balance ejection

If a validator's effective balance falls to **20,000 QRL** or below (for example, from extended downtime or slashing), it is automatically exited by the protocol, and its remaining balance is withdrawn as above.
