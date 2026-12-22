---
layout: doc
outline: deep
title: "Exchange Integration"
description: "How to add QRL 2.0 RC1 to an exchange or custody platform: nodes, addresses, deposits, withdrawals and tokens, and what differs from an Ethereum integration"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

::: warning Draft / work in progress
This document is a draft and remains a work in progress. It is intended to give exchanges and custodians a clear picture of how QRL 2.0 works and where it differs from Ethereum so you can begin scoping and early testing, not to serve as a final mainnet specification. Parameters, APIs, tooling and recommendations on this page are still subject to change before mainnet.

RC1 is a test network: test QRL has no value, the network may be reset, and the values on this page are those of `gqrl` v0.4.0-rc.1 (commit `e5709759`), which the public RC1 network runs. The JSON-RPC behaviour described here was checked on 15 December 2026 against the public RC1 network and a local `gqrl --dev` chain built from the same commit. The Python and Go examples were run; the JavaScript example was not, and nothing here has been tested by an exchange. See [Not tested or not available yet](#not-tested-or-not-available-yet).
:::

QRL 2.0 is built from go-ethereum (`gqrl`) and Prysm (`qrysm`), so an exchange that already supports Ethereum will recognise the architecture: an execution node with a JSON-RPC API, a consensus node, account balances, nonces, an EIP-1559 fee market and proof-of-stake finality. The parts that differ are the ones a deposit and withdrawal system touches most: addresses, signatures, hashes, contract encoding and the time to finality. This page follows the usual outline of a chain's exchange guide and marks each place where Ethereum code or assumptions won't work unchanged.

## Network facts

| | QRL 2.0 RC1 |
| --- | --- |
| Chain ID and network ID | `32382` (`0x7e7e`) |
| Native asset | QRL (Quanta), 18 decimals. 1 QRL = 10<sup>9</sup> Shor = 10<sup>18</sup> planck (see [Units](/release-candidate/usage/gas-and-fees#units)) |
| Node software | `gqrl` (execution) and `qrysm` `beacon-chain` (consensus). There is one client of each kind |
| Block time | 60 seconds (one slot) |
| Epoch | 128 slots, about 2 hours 8 minutes |
| Finality | 256 to 383 blocks after a transaction's block: about 4 hours 16 minutes to 6 hours 23 minutes (see [Confirmations and finality](#confirmations-and-finality)) |
| Address | `Q` followed by 128 hex characters (64 bytes), with a mixed-case checksum |
| Block and transaction hashes | 64 bytes: `0x` followed by 128 hex characters |
| Signature scheme | ML-DSA-87 ([FIPS 204](https://nvlpubs.nist.gov/nistpubs/fips/NIST.FIPS.204.pdf), NIST security category 5). There is no ECDSA and no `ecrecover` |
| Transaction type | Type 2 (dynamic fee) only. A signed QRL transfer is about 7.3 KB |
| Block gas limit | 20,000,000, fixed. At most 952 plain transfers per block |
| Memo or destination tag | None. Use one deposit address per user |
| JSON-RPC | `qrl_` methods on port `8545` ([gqrl API](/release-candidate/api/gqrl)). There are no `eth_` methods |
| Beacon node API | `/qrl/v1/...` on port `3500` ([Beacon Node API](/release-candidate/api/beacon)) |
| Block explorer | [explorer.qrl.dev](https://explorer.qrl.dev/) |
| Test funds | [Faucet](/release-candidate/usage/getting-zond), 100 test QRL per request |

## What differs from an Ethereum integration

| Area | Ethereum | QRL 2.0 RC1 | What it means for you |
| --- | --- | --- | --- |
| RPC methods | `eth_*` | `qrl_*`, with the same method names and parameters otherwise | Stock Ethereum libraries (ethers, web3.js, go-ethereum's `ethclient`) and tools built on them don't work. Use `@theqrl/web3`, go-qrl's `qrlclient`, or plain JSON-RPC |
| Addresses | 20 bytes, `0x` prefix, EIP-55 checksum (Keccak-256) | 64 bytes, `Q` prefix, checksum computed with SHAKE-256 | New validation code and wider database columns (129 characters). `gqrl` rejects `0x` addresses |
| Hashes | 32 bytes | Block hashes, transaction hashes, state roots and log topics are 64 bytes | Wider columns (130 characters with `0x`) |
| Keys and signatures | secp256k1, 65-byte signature, sender recovered from the signature | ML-DSA-87: 2,592-byte public key and 4,627-byte signature, both carried in every transaction | New signing code. No BIP-32/BIP-44 derivation in the software libraries. Signing is randomised, so signing the same transaction twice gives two different transaction hashes |
| Transaction types | Legacy, access list, dynamic fee, blob, set-code | Dynamic fee (type 2) only | Always set `maxFeePerGas` and `maxPriorityFeePerGas` |
| Block time and finality | 12-second slots, 32-slot epochs, final in about 13 to 19 minutes | 60-second slots, 128-slot epochs, final in about 4.3 to 6.4 hours | Decide your crediting policy with these times in mind |
| State kept by a default node | 128 blocks, which reaches back past the `finalized` block | 128 blocks, which does **not** reach back to the `finalized` block | State queries at the `finalized` tag fail on a default node (see [State history](#state-history)) |
| Contract encoding | 32-byte words, selectors and topics from Keccak-256 | 64-byte words, selectors and topics from Keccak-512, `uint` means `uint512` | Ethereum's well-known constants, such as the ERC-20 `Transfer` topic, are different here (see [Tokens](#tokens)) |
| `SELFDESTRUCT` | Can send QRL-equivalent to any address without a call | The opcode doesn't exist in the QRVM (nor does `CALLCODE`) | One fewer way for a balance to change |
| Fees | EIP-1559 | EIP-1559 with the same rules (see [Gas and Fees](/release-candidate/usage/gas-and-fees)) | Fee estimation code carries over, with `qrl_` method names |
| Validator withdrawals and fee-recipient credits | Change balances without a transaction | The same | Handle them the way you do on Ethereum (see [Balance changes without a transaction](#balance-changes-without-a-transaction)) |

## If you already support QRL 1.0

QRL 2.0 needs a new integration. It has different node software, addresses, keys and APIs, and none of the QRL 1.0 wallet tooling works with it. `walletd-rest-proxy`, XMSS one-time signature (OTS) indices and slave keys have no equivalent: an ML-DSA-87 key can sign any number of transactions, so there is no index to track.

| QRL 1.0 | QRL 2.0 |
| --- | --- |
| Create a deposit address with `AddNewAddressWithSlaves` | Generate an ML-DSA-87 account in your own key service (see [Create accounts](#create-accounts)) |
| Send with `RelayTransferTxnBySlave` | Sign in your own signing service and send the signed bytes with `qrl_sendRawTransaction` (see [Withdrawals](#withdrawals)) |
| `GetHeight` | `qrl_blockNumber` |
| `GetBlock`, `GetBlockByNumber` | `qrl_getBlockByHash`, `qrl_getBlockByNumber` |
| `GetTransaction` | `qrl_getTransactionByHash` and `qrl_getTransactionReceipt` |
| `GetBalance` | `qrl_getBalance`, for reconciliation only. Find deposits by reading blocks (see [Deposits](#deposits)) |
| `IsValidAddress` | A check in your own code (see [Validate withdrawal addresses yourself](#validate-withdrawal-addresses-yourself)) |
| Amounts in Shor (1 QRL = 10<sup>9</sup>) | Amounts in planck (1 QRL = 10<sup>18</sup>), hex-encoded |
| Credit after a fixed number of confirmations | Credit when the block is final (see [Confirmations and finality](#confirmations-and-finality)) |

Don't carry QRL 1.0 addresses, keys or recovery phrases over to QRL 2.0 accounts, and keep the two networks apart in your ledger. Addresses on both start with `Q`, but a QRL 1.0 address is 79 characters long and a QRL 2.0 address is 129. How existing QRL 1.0 balances move to QRL 2.0 is not covered on this page.

## Run your own nodes

Run your own `gqrl` and `beacon-chain` pair, and keep at least two pairs so that one can be upgraded or resynced while the other serves. Build them with the Install guide for [Linux](/release-candidate/install/linux) and start them with the [Running](/release-candidate/running/linux) guide. A node used only for deposits and withdrawals needs no validator and holds no keys.

The [go-qrl README](https://github.com/theQRL/go-qrl#hardware-requirements) recommends a CPU with 4 or more cores, 16 GB of RAM and a fast SSD with 1 TB free. Those figures are for a long-running network. RC1 is a few thousand blocks old and needs far less today.

### RPC settings

The Running guides start `gqrl` with `--http.api=qrl,net` bound to `127.0.0.1`. For an integration you will usually want more:

| Flag | Why |
| --- | --- |
| `--http.api=qrl,net,web3,debug,txpool` | `debug` for tracing transfers made by contracts (see [Transfers made by contracts](#transfers-made-by-contracts)), `txpool` for inspecting your pending withdrawals. Leave both out if you don't use them |
| `--ws --ws.addr=127.0.0.1 --ws.port=8546 --ws.api=qrl,net` | `qrl_subscribe` (`newHeads`, `logs`), which is only available over WebSocket or IPC |
| `--rpc.txfeecap` | The node refuses to broadcast a transaction whose maximum fee is above 1 QRL (the default). See [Fees](#fees) |

Keep these ports on loopback or a private network. `debug` methods are expensive to run, and anyone who can reach the port can use them. Sign transactions in your own signing service and send them with `qrl_sendRawTransaction`; don't keep account keys on the node.

### State history

A `gqrl` node with default settings keeps account state (balances, nonces, contract storage) for the most recent 128 blocks, about two hours. Blocks, transactions, receipts and logs are kept for the whole chain and can be queried at any height.

On Ethereum the `finalized` block is inside that 128-block window. On RC1 it is 256 to 383 blocks behind the head, so on a default node:

- `qrl_getBalance`, `qrl_getTransactionCount`, `qrl_call` and `qrl_getCode` work at `latest` and for the last 128 blocks, but fail at `finalized` and usually at `safe` with `missing trie node ... state ... is not available`.
- `debug_traceBlockByNumber` and `debug_traceTransaction` work only for blocks in that window.
- `qrl_getBlockByNumber`, `qrl_getBlockReceipts`, `qrl_getTransactionReceipt` and `qrl_getLogs` work for any block, including `finalized`.

That is enough to run deposits and withdrawals if you read each block when it arrives and wait for finality before crediting, as described under [Deposits](#deposits). If you also want to read balances at the finalized block, reconcile balances at past heights, or trace old blocks, run an archive node as well.

### Archive node

An archive node keeps the state of every block. It needs the hash state scheme, chosen when the data directory is first initialised. `--gcmode=archive` on its own, with the default path scheme, does not keep old state.

```bash
./gqrl init --datadir=gqrldata --state.scheme=hash genesis.json
```

Then add these flags to the `gqrl` command from the Running guide (replacing `--syncmode` if it's already there):

```bash
  --syncmode=full \
  --state.scheme=hash \
  --gcmode=archive \
  --history.transactions=0
```

An existing data directory can't be converted: start a new one and sync from genesis. `--history.transactions=0` indexes every transaction by hash. The default indexes the most recent 2,350,000 blocks, which at 60-second blocks is about four and a half years.

### Health checks

Check both clients, as in [Checking Status](/release-candidate/usage/checking-status). For automated monitoring:

- The node is on the network you expect: `qrl_chainId` returns `0x7e7e`, and the `hash` of block `0x0` is the RC1 genesis hash below. Check both when your service starts and before each batch of credits or withdrawals.
- `qrl_syncing` is `false`, `net_peerCount` is above zero, and the `timestamp` of the `latest` block is no more than a few minutes old. A node with no peers also reports `qrl_syncing` as `false`, so check all three.
- The beacon node's `/qrl/v1/node/syncing` reports `is_syncing: false` and `el_offline: false`.
- The `finalized` block number keeps advancing by 128 about every two hours. If it stops, the network isn't finalising: pause crediting.
- Your nodes agree with each other on the hash of the same block number, and their `latest` and `finalized` blocks keep up with a source you don't run, such as the [block explorer](https://explorer.qrl.dev/).

The RC1 genesis block hash, which will change if the network is reset:

```
0x880e3f8219e3973925460db9301c8a7c5a749ba112bf53d2cf147753d9a95aab5b9daea6da1e87e9d55ec622db2e98bf71b6728e1b8a65585d7a59b93785b1e7
```

## Accounts and addresses

### Address format

An address is 64 bytes, written as an uppercase `Q` followed by 128 hex characters:

```
Q67C0Af686E1fF1B080a79b75865c65bF9Fbe89160ec564FE58814091B103DF35778E11642cEdb1CFd958d0b476f9e1EC494A33367615d2Af505C8ca866517269
```

It is the first 64 bytes of SHAKE-256 over the account's 3-byte descriptor followed by its ML-DSA-87 public key. Contract addresses have the same format.

The upper and lower case of the hex letters is a checksum, in the style of Ethereum's EIP-55 but computed differently:

1. Take the 128 hex characters in lower case, without the `Q`.
2. Hash that text (as ASCII) with SHAKE-256 and take 64 bytes of output, which is one 4-bit value for each hex character.
3. Write a letter (`a` to `f`) in upper case if its 4-bit value is 8 or more. Leave everything else as it is.

`gqrl` returns addresses in this form. The libraries have a function that produces it, though some of their other functions return lower case.

### Validate withdrawal addresses yourself

`gqrl` doesn't check the checksum. Its JSON-RPC accepts an address in any mix of upper and lower case, so a mistyped address goes through if you pass it straight to the node. It rejects only an address without the uppercase `Q` prefix (`cannot unmarshal hex string without Q prefix`) or of the wrong length (`hex string has length 40, want 128`).

Check every address a user enters before you store or use it:

- Accept `Q` followed by 128 hex characters that are all lower case or all upper case (no checksum to check), or mixed case that matches the checksum.
- Reject mixed case that doesn't match. One wrong character changes the expected case of about half the letters, so a typo is almost always caught.
- Reject `0x` addresses, 40-character addresses, and the `Z`-prefixed addresses of earlier test networks.
- Reject QRL 1.0 addresses. They also start with `Q` but are 79 characters long, so the length check catches them. Tell the user that the address belongs to QRL 1.0, as this is an easy mistake to make.

This Python function needs only the standard library, and gives the same results as `gqrl` for addresses taken from RC1:

```python
import hashlib
import re

def to_checksum_address(addr: str) -> str:
    """Return the mixed-case checksum form of a QRL 2.0 address."""
    if not re.fullmatch(r"Q[0-9a-fA-F]{128}", addr):
        raise ValueError("expected Q followed by 128 hex characters")
    lower = addr[1:].lower()
    digest = hashlib.shake_256(lower.encode("ascii")).hexdigest(64)
    return "Q" + "".join(
        c.upper() if c in "abcdef" and int(digest[i], 16) >= 8 else c
        for i, c in enumerate(lower)
    )

def is_valid_address(addr: str) -> bool:
    if not re.fullmatch(r"Q[0-9a-fA-F]{128}", addr):
        return False
    body = addr[1:]
    if body == body.lower() or body == body.upper():
        return True  # one case throughout: there is no checksum to check
    return addr == to_checksum_address(addr)
```

The libraries have the same check: `isValidAddress` and `toChecksumAddress` in [`@theqrl/wallet.js`](https://github.com/theQRL/wallet.js), `web3.utils.toChecksumAddress` in `@theqrl/web3`, `IsValidAddress` and `ToChecksumAddress` in [go-qrllib](https://github.com/theQRL/go-qrllib) (`wallet/common`), and `common.NewMixedcaseAddressFromString(...).ValidChecksum()` in go-qrl.

Store addresses in one form (the checksum form, or lower case) and compare them without regard to case. In log topics an address appears as 64 raw bytes in lower-case hex with a `0x` prefix, not in `Q` form.

### Create accounts

Each address has its own ML-DSA-87 key pair, generated from a 48-byte random seed. The seed is what you back up:

| Item | Size |
| --- | --- |
| Seed | 48 bytes |
| Hex seed (extended seed) | 51 bytes: the descriptor `0x010000` followed by the seed. Written as `0x` and 102 hex characters. This is what the libraries, the QRL Web3 Wallet and the `deposit` tool take |
| Mnemonic | 34 words, encoding the same 51 bytes. It has no built-in checksum |
| Public key | 2,592 bytes |
| Secret key | 4,896 bytes, derived from the seed. No need to store it |
| Signature | 4,627 bytes |

| Language | Library | Create an account |
| --- | --- | --- |
| Go | [go-qrl](https://github.com/theQRL/go-qrl) `crypto/pqcrypto/wallet`, or [go-qrllib](https://github.com/theQRL/go-qrllib) `wallet/ml_dsa_87` | `wallet.Generate(wallet.ML_DSA_87)`, `wallet.RestoreFromSeedHex(hexSeed)` |
| JavaScript | [`@theqrl/web3`](https://github.com/theQRL/web3.js) (not yet audited) | `web3.qrl.accounts.create()`, `web3.qrl.accounts.seedToAccount(hexSeed)` |
| JavaScript | [`@theqrl/wallet.js`](https://github.com/theQRL/wallet.js) | `MLDSA87.newWallet()`, `newWalletFromExtendedSeed(hexSeed)` |
| Rust | [rust-qrllib](https://github.com/theQRL/rust-qrllib) | Not covered here |
| Command line | `gqrl account new` | Writes an encrypted keystore file (AES-256-GCM, Argon2id) under the data directory |

::: warning No hierarchical derivation
The software libraries have no equivalent of BIP-32 or BIP-44: there is no standard way to derive many addresses from one master seed, and no extended public key that lets an online server create deposit addresses without the secrets. Plan for one of these:

- Generate a random seed for each deposit address in your key service and store it encrypted. Deposit addresses can be created in batches ahead of time and handed out as needed.
- Derive each 48-byte seed from a master secret and an index with a key derivation function of your choice. This is your own scheme: document it, and test recovery, because no QRL wallet will reproduce it from the master secret.

The [Ledger app](https://github.com/theQRL/ledger-app-qrl-v2) does derive keys from the device's recovery phrase, at the path `m/44'/238'/account'/change/index`, but those accounts can only be restored on a Ledger device.
:::

There is no memo or destination tag, so give each user their own deposit address, as on Ethereum.

## Deposits

The approach is the one used for Ethereum: read every block in order, record transfers to your deposit addresses, and credit them once the block is final.

### Read blocks in order

Keep a cursor of the last block you processed, with its hash. For each new block number:

1. Fetch the block with its transactions: `qrl_getBlockByNumber` with `true` as the second parameter.
2. Check that its `parentHash` is the hash you stored for the previous block. If it isn't, the chain has reorganised (see [Reorganisations](#reorganisations)).
3. Fetch the block's receipts in one call with `qrl_getBlockReceipts`.
4. Record candidate deposits, with the block number and block hash, as described in the next sections.

```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"qrl_getBlockByNumber","params":["0x6a1",true],"id":1}' \
  http://127.0.0.1:8545
```

Poll once or twice a minute, or subscribe to `newHeads` over WebSocket and use polling to fill any gaps after a reconnect. Read each block while it is among the latest 128 if you trace it, because a default node can't trace older blocks (see [State history](#state-history)).

### QRL sent directly

A transaction sends QRL straight to one of your addresses when:

- its `to` is your address and its `value` is above zero, and
- its receipt has `"status": "0x1"`.

Always check the status. A failed transaction is still included in the block with its `to` and `value` unchanged, but moves no QRL. On a local test chain, a 3 QRL transfer to a contract that rejected it appeared in the block with `"value": "0x29a2241af62c0000"` and a receipt with `"status": "0x0"`, and the recipient's balance stayed at zero.

Amounts are in planck, hex-encoded. Keep them as integers wider than 64 bits (18.5 QRL is already too large for an unsigned 64-bit number) and convert to QRL only for display.

### Transfers made by contracts

A contract can send QRL to your address while it runs, for example a multi-signature wallet or a payment splitter paying out. Such a transfer has no transaction of its own: the transaction's `to` is the contract, and nothing in the block or its receipts names your address. You find it by tracing the block, which needs the `debug` API:

```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"debug_traceBlockByNumber","params":["0x1b",{"tracer":"callTracer"}],"id":1}' \
  http://127.0.0.1:8545
```

The result has one call tree per transaction. This one is from a local test chain, shortened: a transaction sent 2 QRL to a contract, which passed it on to another address.

```json
{
  "txHash": "0xc912b38b…7bcc17d3",
  "result": {
    "type": "CALL",
    "from": "QC527B5c5…8Fe7ca1",
    "to": "Q911164A9…335d4f1",
    "value": "0x1bc16d674ec80000",
    "calls": [
      {
        "type": "CALL",
        "from": "Q911164A9…335d4f1",
        "to": "Q22222222…2222222",
        "value": "0x1bc16d674ec80000"
      }
    ]
  }
}
```

Walk each tree, including nested `calls`, and record a deposit for every call where:

- `to` is one of your addresses and `value` is above zero,
- `type` is `CALL` (a `DELEGATECALL` or `STATICCALL` moves no QRL), and
- neither the call nor any call above it in the tree has an `error` field. When a call fails, everything beneath it is undone.

A transaction that fails as a whole shows `"error": "execution reverted"` at the top of its tree.

Many exchanges choose to credit only direct transfers and say so on their deposit page. If you do that, you don't need tracing or the `debug` API, but QRL sent to you by a contract still arrives at the address, and you will need a manual process for it.

The QRVM has no `SELFDESTRUCT` opcode, so the Ethereum case of QRL being forced into an address by a contract destroying itself doesn't arise.

### Token transfers

Token deposits are found in logs. See [Tokens](#tokens) for the topic values, which differ from Ethereum's.

### Balance changes without a transaction

Three things change an address's balance without any transaction, call or log:

- **Validator withdrawals.** Staking rewards and returned stakes are credited by the protocol to the validator's withdrawal address. They are listed in each block's `withdrawals` field, up to 16 per block, with the `amount` in Shor (multiply by 10<sup>9</sup> for planck). Almost every RC1 block has some.
- **Priority fees.** The priority fees of a block's transactions are credited to the block's `miner` address, which is the fee recipient set by the validator that proposed it.
- **Genesis allocations.** Balances set in the genesis block.

A scanner that only follows transactions never sees these, so the balance of such an address won't equal the sum of its transfers. The simplest rule is not to use a deposit address or hot wallet as a validator withdrawal address or fee recipient. If you stake, send those payments to a separate address and account for them from the `withdrawals` list.

### Confirmations and finality

The execution node tracks three blocks, which you can ask for by tag wherever a block number is accepted:

| Tag | Meaning | Distance behind the head on RC1 |
| --- | --- | --- |
| `latest` | The newest block. It can still be replaced | 0 |
| `safe` | The newest justified checkpoint: validators with two thirds of the stake have voted for it, but it isn't final yet | 128 to 255 blocks (2 h 8 min to 4 h 15 min) |
| `finalized` | The newest finalised checkpoint. Reverting it would need at least one third of all staked QRL to be slashed | 256 to 383 blocks (4 h 16 min to 6 h 23 min) |

Finality works as on Ethereum, but an epoch is 128 slots of 60 seconds instead of 32 slots of 12 seconds, so it takes about twenty times longer. Checkpoints are the first block of each epoch, and both tags move forward one epoch at a time, at the end of each epoch. When this was checked, the head was block 5585, `safe` was 5376 and `finalized` was 5248. A deposit waits longest when its block comes just after a checkpoint.

```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"qrl_getBlockByNumber","params":["finalized",false],"id":1}' \
  http://127.0.0.1:8545
```

Credit a deposit when both of these are true:

- the `finalized` block's number is at or above the deposit's block number, and
- the block your node now returns for the deposit's block number has the hash you recorded.

Use the tag, not a count of blocks: if the network stops finalising, a fixed count keeps crediting while the tag correctly stops.

Crediting earlier than `finalized`, at `safe` or after a number of blocks, is a risk decision for you to make. The protocol gives no guarantee before finality, and RC1 has too little history to suggest a number. You can show a deposit as pending as soon as it is in a block.

The beacon node reports the same checkpoints at `/qrl/v1/beacon/states/head/finality_checkpoints`, which you can use as a second check. The `root` it gives is the 32-byte root of a beacon block, not a 64-byte execution block hash, so it never equals a hash you stored for a deposit. To compare the two, fetch `/qrl/v1/beacon/blocks/{root}` with the finalized `root` and read `data.message.body.execution_payload`: its `block_number` and `block_hash` are those of the block `gqrl` returns for `finalized`.

The beacon node's event stream at `/qrl/v1/events` has `finalized_checkpoint` and `chain_reorg` topics (see the [Beacon Node API](/release-candidate/api/beacon)).

::: info Parameters may change
Consensus parameters such as the slot time and epoch length may change before mainnet. Read them from your node (`/qrl/v1/config/spec`) instead of hard-coding them.
:::

### Credit each deposit once

Give every deposit a key that your database enforces as unique, so that a restart or a second scanner can't credit it twice:

| Deposit | Key |
| --- | --- |
| QRL sent directly | Block hash and transaction hash |
| QRL sent by a contract | Block hash, transaction hash and the position of the call in the call tree |
| Token | Block hash, transaction hash and `logIndex` |

If you trace blocks, the call at the top of each tree is the direct transfer you already found in the block, so record it once, not as two deposits.

Mark the deposit as credited in the same database transaction that raises the user's balance. Store the number and hash of the `finalized` block you relied on with it, so that you can show later why the deposit was credited.

### Reorganisations

Blocks newer than `finalized` can be replaced. When the `parentHash` check fails, step your cursor back until the stored hash matches the chain again, delete the candidate deposits recorded from the blocks you stepped over, and read the new blocks from there. Because nothing is credited before finality, no credited deposit is affected. Log subscriptions report a replaced log again with `"removed": true`.

## Withdrawals

A withdrawal is a type 2 transaction from one of your hot wallet addresses, signed in your own signing service and sent to a node with `qrl_sendRawTransaction`.

### Record and check each withdrawal

Give each withdrawal an ID in your own database before you build its transaction, and tie the ID to one sending address and one nonce. A retry then finds the transaction that already exists and sends it again, instead of paying twice. A [replacement](#replace-a-stuck-transaction) keeps the same ID and nonce. Give an ID a new nonce only when a different transaction that used the old one, such as a cancellation, is final. Store the signed bytes, the transaction hash, the receipt's block number and hash, and whether that block is final under the same ID.

Run address generation, signing and broadcasting with separate permissions, and keep signing keys off the RPC nodes and anything that faces the web. Before it signs, the signing service should check for itself that:

- the recipient is a [valid address](#validate-withdrawal-addresses-yourself) and is the one approved for this withdrawal,
- the amount, in planck, is the approved amount,
- the sender is the hot wallet you expect, and the nonce is the one assigned to this withdrawal,
- the chain ID is the network you mean to pay on, and
- `gas` × `maxFeePerGas` is within your own limit.

### Transaction fields

| Field | Value |
| --- | --- |
| `chainId` | `32382` on RC1. It is part of what is signed, so a transaction signed for one network is rejected on another (`invalid chain id for signer`) |
| `nonce` | The sender's next nonce (see [Nonces](#nonces)) |
| `to` | The recipient, after [validating it](#validate-withdrawal-addresses-yourself) |
| `value` | The amount in planck |
| `gas` | `21000` for a transfer to an ordinary account |
| `maxPriorityFeePerGas`, `maxFeePerGas` | See [Fees](#fees) |
| `data`, `accessList` | Empty for a transfer |

A transfer to a contract address runs the contract's code and needs more than 21,000 gas. On a local test chain, a transfer to a small forwarding contract was estimated at 33,646. Use `qrl_getCode` to tell whether the recipient is a contract (it returns `0x` for an ordinary account), then either get the limit from `qrl_estimateGas` or don't allow withdrawals to contracts.

### Fees

Fees follow EIP-1559, as explained in [Gas and Fees](/release-candidate/usage/gas-and-fees). A common way to set them:

- `maxPriorityFeePerGas`: the result of `qrl_maxPriorityFeePerGas`.
- `maxFeePerGas`: twice the `baseFeePerGas` of the latest block, plus the priority fee. The base fee can rise by at most 12.5% a block, so this stays valid through five full blocks in a row.

On RC1 the base fee is 7 planck, because blocks are nearly empty. `qrl_maxPriorityFeePerGas` follows what recent transactions paid: it returned 1 Shor on 12 December 2026 and 2.5 Shor on 15 December. At 2.5 Shor a transfer costs 0.0000525 QRL. `qrl_feeHistory` gives the base fee and priority fees of recent blocks if you want to compute your own.

By default a node refuses to broadcast a transaction whose `gas` × `maxFeePerGas` is more than 1 QRL, with `tx fee (2.10 quanta) exceeds the configured cap (1.00 quanta)`. This protects against a mistake in fee code. `--rpc.txfeecap` changes the limit.

### Nonces

Each sending address has a nonce that starts at 0 and goes up by one with every transaction. Transactions from an address are included strictly in nonce order.

- Keep the next nonce for each hot wallet in your own database, and give them out one at a time. `qrl_getTransactionCount` with the `pending` tag counts only the transactions that node has in its pool, so it's a check, not a source of truth, when you use more than one node.
- A transaction with a nonce that skips ahead is accepted and given a hash, but it waits in the node's queue until the missing nonce arrives, and is dropped after 3 hours if it doesn't.
- A node guarantees room for 16 pending transactions from one address, and may drop the rest when its pool is busy. With one block a minute, a hot wallet that sends more than that per minute should spread withdrawals over several addresses.
- A block holds at most 952 plain transfers (20,000,000 gas ÷ 21,000).

### Sign offline

Signing needs only the hex seed and the transaction fields. It makes no network calls, so it can run on a machine with no connection to the internet.

::: warning Signing the same transaction twice gives two different hashes
ML-DSA-87 signing is randomised. The transaction hash is the Keccak-512 hash of the whole signed transaction, including the signature, so if you sign the same fields again you get a different, equally valid transaction with a different hash. On Ethereum the hash would be the same.

Store the signed bytes and their hash when you sign. To retry a broadcast, send those same bytes again. Never sign again to retry: only one of the copies can be included, because they share a nonce, but you would be watching for the wrong hash.
:::

This Go function builds and signs a transfer with [go-qrl](https://github.com/theQRL/go-qrl). It was run against `gqrl` v0.4.0-rc.1 (get the matching library with `go get github.com/theQRL/go-qrl@e57097591fde`):

```go
import (
	"math/big"

	"github.com/theQRL/go-qrl/common"
	"github.com/theQRL/go-qrl/core/types"
	"github.com/theQRL/go-qrl/crypto/pqcrypto/wallet"
)

// signTransfer returns the signed transaction bytes and the transaction hash.
// hexSeed is the sender's hex seed. Amounts are in planck.
func signTransfer(hexSeed string, chainID *big.Int, nonce uint64, to common.Address,
	value, maxPriorityFee, maxFee *big.Int) ([]byte, common.Hash512, error) {

	w, err := wallet.RestoreFromSeedHex(hexSeed)
	if err != nil {
		return nil, common.Hash512{}, err
	}
	tx := types.NewTx(&types.DynamicFeeTx{
		ChainID:   chainID,
		Nonce:     nonce,
		GasTipCap: maxPriorityFee,
		GasFeeCap: maxFee,
		Gas:       21000,
		To:        &to,
		Value:     value,
	})
	signed, err := types.SignTx(tx, types.NewZondSigner(chainID), w)
	if err != nil {
		return nil, common.Hash512{}, err
	}
	raw, err := signed.MarshalBinary()
	return raw, signed.Hash(), err
}
```

The result for a plain transfer is 7,320 bytes. Send it as a `0x` hex string with `qrl_sendRawTransaction`, or decode it with `UnmarshalBinary` and pass it to `SendTransaction` in go-qrl's `qrlclient` package, which is the counterpart of go-ethereum's `ethclient`.

In JavaScript, `@theqrl/web3` does the same. This example follows the library's source and was not run for this page:

```js
const { Web3 } = require('@theqrl/web3')
const web3 = new Web3('http://127.0.0.1:8545')

const signed = await web3.qrl.accounts.signTransaction({
  type: '0x2',
  chainId: 32382,
  nonce,
  to,
  value,                 // planck
  gas: 21000,
  maxPriorityFeePerGas,
  maxFeePerGas,
}, hexSeed)

// Store signed.rawTransaction and signed.transactionHash, then:
await web3.qrl.sendSignedTransaction(signed.rawTransaction)
```

The [contract example](/release-candidate/usage/contract-example) shows `@theqrl/web3` in use, including the versions that match RC1.

### Broadcast and track

`qrl_sendRawTransaction` returns the transaction hash once the node has accepted the transaction into its pool. Sending to more than one of your nodes is harmless. Common errors:

| Error | Meaning |
| --- | --- |
| `nonce too low: next nonce 1, tx nonce 0` | A transaction with this nonce is already in a block. Also returned when you send a transaction again after it was included |
| `insufficient funds for gas * price + value` | The sender can't cover the amount plus the maximum fee |
| `invalid sender: invalid chain id for signer: have 32382 want 1337` | Signed for a different network |
| `replacement transaction underpriced` | Same nonce as a pending transaction, without a high enough fee increase |
| `tx fee (...) exceeds the configured cap` | Above the node's fee cap (see [Fees](#fees)) |

Then poll `qrl_getTransactionReceipt` with the hash. It returns `null` until the transaction is in a block. When it returns a receipt, check that `status` is `0x1`, and treat the withdrawal as complete once the receipt's block is [finalised](#confirmations-and-finality) with the same block hash. A receipt can disappear again if its block is reorganised away; the transaction then normally returns to the pool and is included in a later block.

### Replace a stuck transaction

A transaction with a `maxFeePerGas` below the current base fee, or a priority fee too low to be chosen, stays pending. To replace it, sign a new transaction with the same nonce and raise both `maxFeePerGas` and `maxPriorityFeePerGas` by at least 10%. Raising only one is rejected as `replacement transaction underpriced`. To cancel instead, use the same nonce for a transfer of 0 QRL to your own address.

Only one of the two is included, and it may be the original, so follow both hashes until one has a receipt. With a block every minute there is usually little time to replace anything: a transaction with a reasonable fee is in the next block.

## Tokens

Fungible tokens on QRL 2.0 work like ERC-20 tokens: a contract keeps the balances, `transfer(to, amount)` moves them, and each move emits a `Transfer` event. The QRL Web3 Wallet calls them QRC-20 tokens, and the [qrl-contracts](https://github.com/theQRL/qrl-contracts) library's implementation is named `SQRCTF1`. The encoding is not Ethereum's:

- Values are encoded in 64-byte words, not 32-byte words.
- A function selector is the first 4 bytes of the **Keccak-512** hash of the function signature. An event's first topic is the whole 64-byte Keccak-512 hash of the event signature.
- In Hyperion, `uint` means `uint512`. `uint256` also exists. The type is part of the signature, so two tokens that differ only in this have different selectors and topics.

Both kinds are in use on RC1:

| | Amounts as `uint256` | Amounts as `uint` (`uint512`) |
| --- | --- | --- |
| Used by | The QRL Web3 Wallet's QRC-20 interface, and `SQRCTF1` in qrl-contracts | `MyToken` in [qrl-contract-example](https://github.com/theQRL/qrl-contract-example) |
| `Transfer` topic | `0x766f17d7…955e11f3` | `0xbd46bde1…491e8326` |
| `transfer` selector | `0xc230b8c8` | `0xede414bd` |
| `balanceOf(address)` selector | `0xc8dde194` | `0xc8dde194` |
| `decimals()` selector | `0x8f4754a3` | `0x8f4754a3` |

The two event signatures and their `Transfer` topics in full:

```
Transfer(address,address,uint256)
0x766f17d7f3585df8241b0d988a1e5492239287630b228ad28614ce01de12edef63548eb62ed02d641c68a3a9b53298b3c98bd6e8882544d1c8c90f73955e11f3

Transfer(address,address,uint512)
0xbd46bde12bd6e7d2c6bbba11c01d939c03d8925fdbcf463eafb7cad6d2f3a1ba5898f409355d693be4df3e7a21d75b53d3a08d3ed23ec01e0c2edc07491e8326
```

Take each token's interface (ABI) from its issuer and compute the values from it, or let `@theqrl/web3` or go-qrl's `abigen` do so. Don't reuse constants from Ethereum.

### Token deposits

A `Transfer` log has three topics and one data word:

```json
{
  "address": "Qf4d6f1bdB275c7E6…E575e050D5",
  "topics": [
    "0xbd46bde12bd6e7d2…07491e8326",
    "0x67c0af686e1ff1b0…a866517269",
    "0xec598bb467926a48…3c2515080c"
  ],
  "data": "0x0000…2710",
  "blockNumber": "0x6a1",
  "transactionHash": "0xaca23945893e657f…a1ec7cee75",
  "logIndex": "0x0",
  "removed": false
}
```

- `address` is the token contract. Match it against the contracts you have listed, never against a name or symbol: anyone can deploy a token called anything.
- `topics[1]` is the sender and `topics[2]` the recipient, each as the 64 address bytes in lower-case hex.
- `data` is the amount in the token's smallest unit, as one 64-byte word.

Read the logs from the receipts you already fetch for each block, or ask for them with `qrl_getLogs`, filtering by contract address and topic:

```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"qrl_getLogs","params":[{"fromBlock":"0x6a1","toBlock":"0x6a1","address":"Qf4d6f1bdB275c7E65DC793e46417A8998C15Df4da624954c01A8c6FC780a167a553455a89D2E2C80EF4Af8DDb1f5236e29e4638fEC5eb9Be337bC3E575e050D5"}],"id":1}' \
  http://127.0.0.1:8545
```

Logs are only written by transactions that succeed, and they cover transfers made by other contracts too, so tokens need no tracing. Identify a token deposit by block hash, transaction hash and `logIndex`, as one transaction can contain several transfers. Apply the same [finality rule](#confirmations-and-finality) as for QRL.

As on Ethereum, a contract can emit a `Transfer` event without behaving like a normal token: it may take a fee from each transfer, change balances on its own, or be upgradeable. Review a token's contract before listing it, and compare `balanceOf` for your addresses with your own records. Reading `balanceOf` at the `finalized` block needs an [archive node](#archive-node).

### Token withdrawals

A token withdrawal is a transaction to the token contract, with `value` 0 and `data` set to the encoded `transfer(to, amount)` call: the 4-byte selector, the recipient as one 64-byte word and the amount as one 64-byte word, 132 bytes in all. Get the gas limit from `qrl_estimateGas`. The token transfers measured on RC1 used 36,088 and 53,218 gas. The sending address pays the fee in QRL.

Check the receipt's `status`, and check that it contains the `Transfer` log you expect, before marking the withdrawal as sent.

## Moving funds out of deposit addresses

Each deposit address is an ordinary account with its own key, so collecting deposits into your hot or cold wallet means signing a transaction from each address:

- **QRL:** send the balance less the fee. A transfer uses exactly 21,000 gas, so the fee is 21,000 × the gas price the transaction pays. Sending the whole balance to the last planck needs `maxFeePerGas` equal to `maxPriorityFeePerGas`, so that the price paid is known in advance. Otherwise a few planck stay behind.
- **Tokens:** the deposit address needs QRL to pay for its token transfer, so send it a little first, as you would on Ethereum.

At 1 Shor, moving QRL out of an address costs 0.000021 QRL. Decide the smallest deposit worth collecting from that.

Ethereum schemes that let a third party pay, such as `permit` and other signed-message approvals, depend on `ecrecover` and don't exist here. Deposit contracts that forward funds on their own are possible in principle, since the QRVM has `CREATE2`, but none is published, contract addresses are derived differently from Ethereum's, and it hasn't been tested.

## Staking

Running validators is separate from deposits and withdrawals, and nothing on this page requires it. If you offer staking, start with the [Staking Overview](/release-candidate/staking/overview). For accounting, the points that matter are:

- A validator needs 40,000 QRL, and its withdrawal address can't be changed after the deposit.
- Rewards and returned stakes arrive as [validator withdrawals](#balance-changes-without-a-transaction), not as transactions.
- Exiting takes time: a validator must be active for 16 epochs (about 34 hours) before it can exit, and waits a further 16 epochs after exiting before its stake is paid out (see [Exits & Withdrawals](/release-candidate/staking/exits-withdrawals)).

## Help

Questions and problems with an integration can go to [support@theqrl.org](mailto:support@theqrl.org) or the channels on the [Reporting](/reporting) page. Report anything on this page that doesn't match what your node does as a [bug](/reporting/bug).
