---
layout: doc
outline: deep
title: "Connect"
description: "Connect to the QRL 2.0 RC1 network, and connect tools to your node"

---


# {{ $frontmatter.title}}

{{ $frontmatter.description}}

## Connecting your node to the network

Your node finds its peers through the bootnodes in the Running guide for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) or [Windows](/release-candidate/running/windows), and connects out to them without any changes to your firewall or router. To also accept incoming connections from other nodes, open the peer-to-peer ports listed under **Network ports** in those guides (`30303` for `gqrl`, `13000` and `12000` for `beacon-chain`).

## Public RPC endpoint

To use RC1 without running a node, point your tools at the public `gqrl` JSON-RPC endpoint:

- **RPC URL:** `https://rc1-rpc.qrl.dev:8545`
- **Chain ID:** `32382`

```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"qrl_blockNumber","params":[],"id":1}' \
  https://rc1-rpc.qrl.dev:8545
```

It serves the `qrl`, `net`, `web3` and `rpc` methods. It holds no accounts, so transactions must be signed before they're sent (the [QRL Web3 Wallet](/release-candidate/usage/web3-wallet) and `@theqrl/web3` do this for you).

::: info Web pages
The endpoint accepts requests from web pages on any site (it sends CORS headers), so dApps and browser-based tools such as the [gqrl API](/release-candidate/api/gqrl) page can call it directly.
:::

## Connecting tools to your node

With the commands in the Running guides, your node serves these endpoints on `127.0.0.1` only:

| Endpoint | Address | Used by |
| --- | --- | --- |
| `gqrl` JSON-RPC | `http://127.0.0.1:8545` | [QRL Web3 Wallet](/release-candidate/usage/web3-wallet), `@theqrl/web3`, the `deposit` tool, [Checking Status](/release-candidate/usage/checking-status), [gqrl API](/release-candidate/api/gqrl) |
| Beacon node REST API | `http://127.0.0.1:3500` | The `validator` client, [Checking Status](/release-candidate/usage/checking-status), [Beacon Node API](/release-candidate/api/beacon) |
| Beacon node gRPC | `127.0.0.1:4000` | The `validator` client |
| Engine API | `http://127.0.0.1:8551` | `beacon-chain` only (authenticated with `jwt.hex`) |

Tools running on the same machine as the node can use these addresses directly.

### From another machine

Don't open the RPC ports to the internet. To use your node from another computer, for example with the wallet on your laptop, forward the port over SSH instead:

```bash
ssh -N -L 8545:127.0.0.1:8545 user@your-node
```

While that runs, `http://127.0.0.1:8545` on your computer reaches the node's JSON-RPC. Forward `3500` the same way for the beacon node's REST API.

### Private networks

A [private network](/release-candidate/install/private-network) started with Kurtosis publishes each endpoint on a random port instead. The private network page shows how to find them with `kurtosis port print`.
