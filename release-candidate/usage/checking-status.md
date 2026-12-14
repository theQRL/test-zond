---
layout: doc
outline: deep
title: "Checking Status"
description: "How to check the status of your QRL 2.0 node"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

::: tip First run
It can take several minutes, occasionally longer, for blocks to start arriving on the first run.
:::

::: tip Compare with the public endpoint
To see how far behind your node is, run the block height command below against the [public RPC endpoint](/release-candidate/connect#public-rpc-endpoint), `https://rc1-rpc.qrl.dev:8545`, and compare the two numbers.
:::

::: info Private network (Kurtosis)
The commands below use `http://127.0.0.1:8545`, the default for a node you run yourself. On a [private network](/release-candidate/install/private-network), each node's RPC is published on a random port. Print it with `kurtosis port print local-testnet el-1-gqrl-qrysm rpc` and use that address instead. A healthy private network shows `qrl_syncing` as `false` and a peer count of `0x1` (the other execution node).
:::

## Get the current block height

Query the execution engine for the latest block number:

::: code-group

```bash [Linux / Mac]
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"qrl_blockNumber","params":[],"id":1}' \
  http://127.0.0.1:8545
```

```cmd [Windows]
curl -X POST -H "Content-Type: application/json" ^
  --data "{\"jsonrpc\":\"2.0\",\"method\":\"qrl_blockNumber\",\"params\":[],\"id\":1}" ^
  http://127.0.0.1:8545
```

:::

The response will contain a hex-encoded block number:

```json
{"jsonrpc":"2.0","id":1,"result":"0x1a4"}
```

## Check sync status

Query whether the node is still syncing with the network:

::: code-group

```bash [Linux / Mac]
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"qrl_syncing","params":[],"id":1}' \
  http://127.0.0.1:8545
```

```cmd [Windows]
curl -X POST -H "Content-Type: application/json" ^
  --data "{\"jsonrpc\":\"2.0\",\"method\":\"qrl_syncing\",\"params\":[],\"id\":1}" ^
  http://127.0.0.1:8545
```

:::

If the node is fully synced, the response will be:

```json
{"jsonrpc":"2.0","id":1,"result":false}
```

::: warning
A node that hasn't found any peers yet also returns `false`, while it sits at block `0x0`. Check the [block height](#get-the-current-block-height) and [connected peers](#check-connected-peers) too: a synced node has a recent block number and at least one peer.
:::

If the node is still syncing, the response will include progress details:

```json
{"jsonrpc":"2.0","id":1,"result":{"startingBlock":"0x0","currentBlock":"0x1a4","highestBlock":"0x300"}}
```

## Check connected peers

Query the number of peers connected to your node:

::: code-group

```bash [Linux / Mac]
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"net_peerCount","params":[],"id":1}' \
  http://127.0.0.1:8545
```

```cmd [Windows]
curl -X POST -H "Content-Type: application/json" ^
  --data "{\"jsonrpc\":\"2.0\",\"method\":\"net_peerCount\",\"params\":[],\"id\":1}" ^
  http://127.0.0.1:8545
```

:::

The response will contain a hex-encoded peer count:

```json
{"jsonrpc":"2.0","id":1,"result":"0x2"}
```

## Check the beacon node

Query the beacon node's REST API (port `3500` by default) for its sync status:

```bash
curl http://127.0.0.1:3500/qrl/v1/node/syncing
```

When the beacon node is caught up with the network and connected to `gqrl`, `is_syncing` and `el_offline` are both `false` and `sync_distance` is `0`:

```json
{"data":{"head_slot":"158","sync_distance":"0","is_syncing":false,"is_optimistic":false,"el_offline":false}}
```

If `el_offline` is `true`, the beacon node can't reach `gqrl`: check that `gqrl` is running and that both use the same `jwt.hex` file.

To see how many peers the beacon node is connected to:

```bash
curl http://127.0.0.1:3500/qrl/v1/node/peer_count
```
