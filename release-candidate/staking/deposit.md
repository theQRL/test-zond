---
layout: doc
outline: deep
title: "Making the Deposit"
description: "Submit your validator deposits to the QRL 2.0 deposit contract"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

The `deposit submit` command reads the `deposit_data-*.json` file from your validator keys folder and sends one deposit transaction per validator to the deposit contract, through your local `gqrl` node.

## Before you start

- Your `gqrl` node is running with HTTP-RPC enabled (`--http`) and is fully synced. See [Checking Status](/release-candidate/usage/checking-status).
- You have generated keys and a deposit data file. See [Validator Keys](/release-candidate/staking/validator-keys).
- The funding account holds **40,000 QRL per validator** plus enough for transaction fees (see [Test QRL for stakers](/release-candidate/usage/getting-zond#test-qrl-for-stakers)).
- Your `gqrl` node and `deposit` tool use the RC1 transaction format. **Do not use the currently published `qrledger/go-qrl:stable` Docker image for this flow:** it runs `gqrl` 0.3.x and rejects the 64-byte transaction hashes produced by the RC1 deposit tool. Use the source-built RC1 node from the [Install](/release-candidate/install) guide. Check its version before proceeding:

  ```bash
  ./gqrl version
  ```

  On Windows use `gqrl.exe version`. The output should identify `0.4.0-rc.1` or a later compatible RC1 build. If it reports `0.3.x`, stop; deposits fail with `hex string has length 64, want 128 for common.Hash512`.

::: danger Deposits cannot be reversed
Deposited QRL is locked until the validator exits. Double-check the withdrawal address in your deposit data before sending, and run `submit` **only once** per deposit data file. Running it again sends the deposits again.
:::

## Create a seed file for the funding account

The deposit transactions are signed by the account that pays for them. `submit` reads that account's **extended hex seed** from a file:

- 102 hex characters (the ML-DSA-87 extended seed)
- **without** a `0x` prefix
- nothing else in the file except an optional trailing newline

The QRL Web3 Wallet shows the hex seed with a `0x` prefix; remove those two characters when creating the file.

::: code-group

```bash [Linux / Mac]
# Paste the seed without 0x, then press Ctrl+D
cat > funding-seed.txt
chmod 600 funding-seed.txt
```

```cmd [Windows]
notepad funding-seed.txt
```

:::

::: warning
This file gives full control of the funding account. Delete it as soon as your deposits have been submitted.
:::

## Check the deposit data

Open your `deposit_data-*.json` file and confirm, for each validator:

- `withdrawal_recipient` is your intended withdrawal address. It is written as hex with a `0x` prefix instead of `Q`, and in lowercase, so `Q738A3b…` appears as `0x738a3b…`. Compare the characters after the prefix, ignoring upper and lower case.
- `amount` is `40000000000000` (40,000 QRL)

## Submit the deposits

::: code-group

```bash [Linux / Mac]
./deposit submit \
  --validator-keys-dir=validator_keys \
  --seed-file=funding-seed.txt \
  --http-web3provider=http://localhost:8545
```

```cmd [Windows]
deposit.exe submit ^
  --validator-keys-dir=validator_keys ^
  --seed-file=funding-seed.txt ^
  --http-web3provider=http://localhost:8545
```

:::

The tool shows the total amount, deposit contract address, and number of validators, then asks you to confirm with `Y`. It sends each deposit separately, waiting a few seconds between transactions. **Its final success message does not mean that every deposit was sent.**

Deposits with an amount outside the allowed range (2,000 to 40,000 QRL) are skipped with an error instead of being sent.

::: danger Verify each deposit separately
The tool can print `Successfully sent all validator deposits!` and exit normally **even if some or all deposits failed**. For each validator, look for a `Deposit sent for validator` log line with a transaction hash. An `Unable to send transaction to contract: deposit data index: N` line means the tool did not receive a successful response; the transaction may still have been accepted. Before retrying, check the funding account's transactions on an explorer or through your node. Retrying an accepted deposit can lock a second 40,000 QRL.
:::

For each printed transaction hash, fetch its receipt from your local node:

::: code-group

```bash [Linux / Mac]
TX_HASH='0x...'
curl -sS http://127.0.0.1:8545 \
  -H 'Content-Type: application/json' \
  --data "{\"jsonrpc\":\"2.0\",\"method\":\"qrl_getTransactionReceipt\",\"params\":[\"$TX_HASH\"],\"id\":1}"
```

```powershell [Windows PowerShell]
$txHash = '0x...'
$body = @{ jsonrpc = '2.0'; method = 'qrl_getTransactionReceipt'; params = @($txHash); id = 1 } | ConvertTo-Json -Compress
Invoke-RestMethod -Uri 'http://127.0.0.1:8545' -Method Post -ContentType 'application/json' -Body $body
```

:::

Replace `0x...` with the full hash from the log (`0x` plus 128 hexadecimal characters). A `null` result means the transaction has no receipt yet; check again after the node advances. Require `status: "0x1"` and compare `to` with `DEPOSIT_CONTRACT_ADDRESS` in the pinned RC1 `config.yaml` (`Q` followed by 64 `42` pairs). A failed receipt or an unexpected recipient needs investigation before you rely on that validator deposit. The Beacon chain's validator status is the final check that the deposit was processed and activated.

### Options

| Flag | Description | Default |
| --- | --- | --- |
| `--validator-keys-dir` | Folder containing the `deposit_data-*.json` file | `validator_keys` |
| `--seed-file` | File containing the funding account's extended hex seed (required) | |
| `--http-web3provider` | `gqrl` HTTP-RPC endpoint | `http://localhost:8545` |
| `--deposit-contract` | Deposit contract address | The network's deposit contract (`Q4242…4242`) |
| `--deposit-delay-seconds` | Delay between deposit transactions | `5` |
| `--skip-deposit-confirmation` | Don't ask for confirmation before sending | `false` |

::: info Deposit contract address
The default `--deposit-contract` must match `DEPOSIT_CONTRACT_ADDRESS` in the network's `config.yaml`. Only override it if the RC1 network configuration specifies a different address.
:::

## After submitting

1. Delete the seed file:

   ::: code-group

   ```bash [Linux / Mac]
   rm funding-seed.txt
   ```

   ```cmd [Windows]
   del funding-seed.txt
   ```

   :::

2. Wait for activation. The beacon chain processes a deposit once it is 512 execution blocks old and has passed an execution-data voting period of 4 epochs, then the validator enters the activation queue. With 60-second slots this typically takes around a day.

3. In the meantime, [set up and start your validator client](/release-candidate/staking/running-validator) so it's ready as soon as your validator is activated.
