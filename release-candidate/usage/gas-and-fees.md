---
layout: doc
outline: deep
title: "Gas and Fees"
description: "How transaction fees are calculated on QRL 2.0 RC1, what common operations cost, and how this differs from Ethereum"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

::: warning Not final
The gas costs on this page are those of `gqrl` v0.4.0-rc.1, which the public RC1 network runs. They are release-candidate values and may change before mainnet. The current RC1 values were checked against the public RC1 network on 15 December 2026.
:::

## Units

| Unit | Planck | QRL | Ethereum equivalent |
| --- | --- | --- | --- |
| planck | 1 | 10<sup>-18</sup> | wei |
| Shor | 10<sup>9</sup> | 10<sup>-9</sup> | gwei |
| QRL (Quanta) | 10<sup>18</sup> | 1 | ether |

Gas prices are usually quoted in Shor. RPC methods such as `qrl_gasPrice` return amounts in planck, hex-encoded.

## How a fee is calculated

**Gas** measures how much work a transaction does. A plain QRL transfer always uses 21,000 gas, whatever the network conditions. **Gas price** is what you pay per unit of gas. The fee is the two multiplied together:

```
fee = gas used × (base fee + priority fee)
```

- **Base fee:** set by the network for each block, and burned (no one receives it). It rises when blocks are more than half full and falls when they are less than half full, by up to 12.5% per block.
- **Priority fee** (tip): set by you, and paid to the validator that proposes the block. A higher tip gets a transaction included sooner when blocks are busy.
- **Max fee:** the highest gas price you will accept. If the base fee rises above it, the transaction waits. You never pay more than base fee + priority fee.
- **Gas limit:** the most gas the transaction may use. Unused gas isn't charged. If the transaction runs out of gas it fails, and the gas it used is still paid.

For example, a QRL transfer at a 2 Shor gas price costs 21,000 × 2 Shor = 42,000 Shor = 0.000042 QRL.

The [QRL Web3 Wallet](/release-candidate/usage/web3-wallet)'s **Low**, **Market** and **Aggressive** options set these values for you. **Advanced** lets you enter them yourself.

## Current values on RC1

| Value | RC1 (15 December 2026) |
| --- | --- |
| Base fee | 7 planck (effectively zero, as blocks are nearly empty) |
| Suggested priority fee | 2.5 Shor (`qrl_maxPriorityFeePerGas`). The node works it out from the tips paid in recent blocks, so it changes over time |
| Block gas limit | 20,000,000 (fixed by the protocol) |

To check the current values yourself, ask your node for the suggested gas price (base fee plus suggested priority fee):

::: code-group

```bash [Linux / Mac]
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"qrl_gasPrice","params":[],"id":1}' \
  http://127.0.0.1:8545
```

```cmd [Windows]
curl -X POST -H "Content-Type: application/json" ^
  --data "{\"jsonrpc\":\"2.0\",\"method\":\"qrl_gasPrice\",\"params\":[],\"id\":1}" ^
  http://127.0.0.1:8545
```

:::

The result is in planck. For example, `0x9502f907` is 2,500,000,007 planck: a 7 planck base fee plus a 2.5 Shor priority fee.

To estimate the gas a particular transaction will use, call `qrl_estimateGas` (`web3.qrl.estimateGas` in `@theqrl/web3`). Wallets do this for you.

## Typical costs

| Operation | Gas | QRL at 1 Shor | QRL at 2 Shor |
| --- | --- | --- | --- |
| QRL transfer | 21,000 | 0.000021 | 0.000042 |
| Token transfer to an address that already holds the token | about 36,000 | 0.000036 | 0.000072 |
| Token transfer to an address that has never held the token | about 53,000 | 0.000053 | 0.000106 |
| ML-DSA-87 signature check in a contract | about 245,000 + contract logic | 0.000245 | 0.00049 |
| XMSS signature check in a contract (tree height 10) | about 365,000 + contract logic | 0.000365 | 0.00073 |

The token transfer rows were measured with a test token on `gqrl` v0.4.0-rc.1. The first transfer to an address costs more because it creates a new balance entry in the token's storage.

The signature-check rows include the cost of sending the public key and signature as transaction data (see [below](#sending-keys-and-signatures-as-data)), but not the 21,000 base cost of the transaction.

## Precompiled contracts

Precompiled contracts are built into the node at fixed addresses. Hyperion contracts call them through builtin functions. A "word" here is 64 bytes, the QRVM word size.

| Address | Function | Hyperion builtin | Gas |
| --- | --- | --- | --- |
| `0x01` | Deposit data root | `depositroot` | 18,000 |
| `0x02` | SHA-256 | `sha256` | 60 + 12 per word |
| `0x03` | ML-DSA-87 signature verification | `mldsa87verify` | 125,000 |
| `0x04` | Identity (data copy) | none | 15 + 3 per word |
| `0x05` | Modular exponentiation | none | Depends on input sizes |
| `0x06` | SHAKE256, 64-byte output | `shake256` | 240 + 48 per word |
| `0x07` | XMSS signature verification | `xmssverify` | 96 × (3,279 + 4 × tree height) + 60 + 12 × ⌈(128 + message length) / 64⌉ |

- **ML-DSA-87** costs a flat 125,000 gas. The full amount is charged even when the input is malformed. Hyperion's `mldsa87verify` returns `false` without calling the precompile if the public key or signature has the wrong length, or the context is longer than 255 bytes.
- **XMSS** is priced for the slowest possible verification, so the tree height makes little difference: about 316,000 gas at height 4, 319,000 at height 10 and 326,000 at height 30.
- **SHAKE256** of a 2,592-byte ML-DSA-87 public key costs 2,208 gas.

### Sending keys and signatures as data

Post-quantum keys and signatures are large, and transaction data costs 16 gas per non-zero byte (4 per zero byte). Sending them often costs about as much as verifying them:

| Scheme | Public key | Signature | Approximate data cost |
| --- | --- | --- | --- |
| ML-DSA-87 | 2,592 bytes | 4,627 bytes | about 116,500 gas (with the 64-byte message hash) |
| XMSS (height 10) | 67 bytes | 2,500 bytes | about 41,600 gas |

A transaction that calls the precompile directly costs about 262,000 gas for ML-DSA-87 and about 381,000 gas for XMSS (tree height 10, 32-byte message), including the 21,000 base cost. The exact figure varies by a few hundred gas with the number of zero bytes in the key and signature.

::: tip Storing public keys
Storing a 2,592-byte public key in contract storage takes 42 storage slots (41 for the key and one for its length), and reading it back costs more than sending it as data. A common pattern is to store only a hash of the key (`shake256` or `keccak512`) and have callers send the key with each call. The contract hashes the key it receives and compares the two hashes.
:::

## Differences from Ethereum

The fee market works as on Ethereum ([EIP-1559](https://eips.ethereum.org/EIPS/eip-1559)): the base fee is burned, the priority fee goes to the block proposer, and the base fee changes by up to 12.5% per block. Many costs are the same as on Ethereum, for example the 21,000 base cost of a transaction, 53,000 to create a contract, 20,000 to set a storage slot, cold and warm access costs (2,600 / 2,100 / 100), the refund cap of one fifth of gas used and the 24,576-byte contract size limit.

These differ:

| | QRL 2.0 RC1 | Ethereum |
| --- | --- | --- |
| Units | planck, Shor, QRL | wei, gwei, ether (same powers of ten) |
| VM word | 64 bytes | 32 bytes |
| Per-word costs (memory, copying, `KECCAK256`, SHA-256, identity) | Charged per 64-byte word, so about half as much per byte. Memory's quadratic term also grows more slowly | Charged per 32-byte word |
| Storage slots | 64-byte key and value, at the same price per slot | 32-byte key and value |
| Addresses | 64 bytes, so each address in transaction data costs up to 1,024 gas | 20 bytes |
| `KECCAK512` opcode (`0x21`) | 60 + 12 per word | Not available |
| Transaction types | Dynamic-fee (type 2) only. Every transaction sets a max fee and a priority fee | Also legacy, access list, blob and set-code transactions |
| Transaction signature | ML-DSA-87: 4,627-byte signature plus 2,592-byte public key in every transaction, not charged as gas | ECDSA: 65 bytes |
| Transaction data | 16 gas per non-zero byte, 4 per zero byte | The same, plus a higher minimum charge for data-heavy transactions since the Pectra upgrade ([EIP-7623](https://eips.ethereum.org/EIPS/eip-7623)) |
| Block gas limit | Fixed at 20,000,000: `gqrl` builds every block with this limit and rejects blocks above it. On a private network, `genesis_gaslimit` sets only the genesis block's limit | No protocol maximum: validators vote it up or down, and it is well above 20,000,000 |
| Blobs | None | Blob transactions with their own blob fee |
| Precompiled contracts | `0x01`–`0x07` as listed [above](#precompiled-contracts) | A different set: `ecrecover`, SHA-256, RIPEMD-160, identity, modular exponentiation, BN254, BLAKE2f, KZG point evaluation, BLS12-381 and secp256r1 (P-256) |

::: warning Porting contracts from Ethereum
Only SHA-256 (`0x02`), identity (`0x04`) and modular exponentiation (`0x05`) are at the same addresses as on Ethereum. `0x01`, `0x03`, `0x06` and `0x07` do something else on QRL, and there is no `ecrecover`. Signature checks built on `ecrecover`, such as ERC-20 `permit` or EIP-712 signed messages, have to be rewritten with `mldsa87verify`.
:::
