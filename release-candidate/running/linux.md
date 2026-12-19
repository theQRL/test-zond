---
layout: doc
outline: deep
title: "Running on Linux"
description: "This page contains instructions for running QRL 2.0 RC1 on Linux"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

All commands on this page are run from your QRL 2.0 directory (`~/qrl-rc1/`), where you copied the `gqrl` and `beacon-chain` binaries in the [Install](/release-candidate/install/linux) guide.

```bash
cd ~/qrl-rc1/
```

## Download the network files

Download the RC1 `genesis.json`, `genesis.ssz` and `config.yaml` files from the [go-qrl-metadata repository](https://github.com/theQRL/go-qrl-metadata/tree/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1):

::: code-group

```bash [curl]
curl -fLO https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/genesis.json
curl -fLO https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/genesis.ssz
curl -fLO https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/config.yaml
```

```bash [wget]
wget -O genesis.json https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/genesis.json
wget -O genesis.ssz https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/genesis.ssz
wget -O config.yaml https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/config.yaml
```

:::

| File | Used by | Contents |
| --- | --- | --- |
| `genesis.json` | `gqrl` | Execution layer genesis block |
| `genesis.ssz` | `beacon-chain` | Consensus layer genesis state |
| `config.yaml` | `beacon-chain`, `validator` | Consensus layer network configuration |

These SHA-256 hashes are for the pinned RC1 files above:

| File | SHA-256 |
| --- | --- |
| `genesis.json` | `2f1700ea0449ec7cd20f17e51e313d294ff8444647dd5750f40847bebd77ca6d` |
| `genesis.ssz` | `31a2ad5063d746cfa17c2adf8f1b704553c434a66ff6b6357ccdf8cdcd5ae4b0` |
| `config.yaml` | `e45af503ce34f38fd8d0dbe305a3dba98012b50777c5ac13df8ee8fe1f683194` |

Verify all three downloads before initializing the node:

```bash
sha256sum -c <<'SHA256'
2f1700ea0449ec7cd20f17e51e313d294ff8444647dd5750f40847bebd77ca6d  genesis.json
31a2ad5063d746cfa17c2adf8f1b704553c434a66ff6b6357ccdf8cdcd5ae4b0  genesis.ssz
e45af503ce34f38fd8d0dbe305a3dba98012b50777c5ac13df8ee8fe1f683194  config.yaml
SHA256
```

Continue only if every file reports `OK`.

## Find your public IP address

Both clients advertise your public IP address to their peers. Save it in a variable for the commands below:

```bash
PUBLIC_IP=$(curl -s https://checkip.amazonaws.com)
echo $PUBLIC_IP
```

::: info
Shell variables only last for the current terminal session. If you run `gqrl` and `beacon-chain` in separate terminals or `screen` sessions, set `PUBLIC_IP` in each one, or replace `$PUBLIC_IP` with your IP address.
:::

## Initialise gqrl

Before the first run, initialise the `gqrl` data directory with the RC1 genesis block:

```bash
./gqrl init --datadir=gqrldata genesis.json
```

You only need to do this once. It ends with `Successfully wrote genesis state`.

## Run the Execution Engine (gqrl)

```bash
./gqrl \
  --datadir=gqrldata \
  --networkid=32382 \
  --syncmode=full \
  --bootnodes="qnode://4469aa113e5fed1360b3aa9f315abec090437671c95331d38c46bcbff9bc52302cf06b2a42c4454e631275591513c42fe339190b981f2f5690b4734df6915461@18.169.51.164:30303,qnode://7b288b6da35645e77ab2347e7c5fa51f476842759bca7b89eacc700ea43870bb1959578a954c4e7e23f73a1167aa2ab93ae31912e17f61c530004ca9c2f13204@18.132.18.181:30303,qnode://169af89c2dd818bd24930fdcbf7e9c608740d818328ec3b63175166d5b0445a0a96feed677315c77fb5c8f88a7a9461ba44d6283669a8aafed0bc464d877e7a6@3.8.147.97:30303" \
  --nat=extip:$PUBLIC_IP \
  --authrpc.addr=127.0.0.1 \
  --authrpc.port=8551 \
  --authrpc.jwtsecret=jwt.hex \
  --http \
  --http.addr=127.0.0.1 \
  --http.port=8545 \
  --http.api=qrl,net
```

On its first start, `gqrl` creates `jwt.hex`, the secret `beacon-chain` uses to authenticate to it. Start `gqrl` before `beacon-chain`.

## Run the Consensus Engine (Beacon Chain)

In a second terminal (or `screen` session), from the same directory:

```bash
./beacon-chain \
  --accept-terms-of-use \
  --datadir=beacondata \
  --genesis-state=genesis.ssz \
  --chain-config-file=config.yaml \
  --execution-endpoint=http://127.0.0.1:8551 \
  --jwt-secret=jwt.hex \
  --p2p-host-ip=$PUBLIC_IP \
  --bootstrap-node="qnr:-Iu4QO-ibmPcDAPvPFU68lJt_s9o8_36o8EMOwZRpZ8d4G8uEPrGAe8qzvdfrDVir5RMn4U1nE3UXek3lFC3bAnfW1aAgmlkgnY0gmlwhBKpM6SJc2VjcDI1NmsxoQMKhWp1vn1JXfDOufi9BZtAFHva6NKY-0xAI5UwljvrFoN0Y3CCMsiDdWRwgi7g" \
  --bootstrap-node="qnr:-Iu4QK85zujUqjYmlaXwylzsxIDlYLwyae_z8BThecK5DZ4RKP9Wri7ZNvOnmJUHZtF0SgJYdWS4ZkeGOtz7rXSCMzaAgmlkgnY0gmlwhBKEErWJc2VjcDI1NmsxoQOl9esw2nR6BPbcn2hGH4lYbbt_8jnqZtCmqUYZi_PprYN0Y3CCMsiDdWRwgi7g" \
  --bootstrap-node="qnr:-Iu4QHzYM6emKiDr9HmtKGgIY46xxupBbKVUNr0EVlHW5HhTf4z3NwXinPvLykZskfqmgp-OLTfoQZR55Pu685Nsav2AgmlkgnY0gmlwhAMIk2GJc2VjcDI1NmsxoQNNH9YaKLsBOpQcTG3zxTJO7r6O6vtP6I2OTRM1QlT7fYN0Y3CCMsiDdWRwgi7g" \
  --peer="qnr:-Iu4QO-ibmPcDAPvPFU68lJt_s9o8_36o8EMOwZRpZ8d4G8uEPrGAe8qzvdfrDVir5RMn4U1nE3UXek3lFC3bAnfW1aAgmlkgnY0gmlwhBKpM6SJc2VjcDI1NmsxoQMKhWp1vn1JXfDOufi9BZtAFHva6NKY-0xAI5UwljvrFoN0Y3CCMsiDdWRwgi7g" \
  --peer="qnr:-Iu4QK85zujUqjYmlaXwylzsxIDlYLwyae_z8BThecK5DZ4RKP9Wri7ZNvOnmJUHZtF0SgJYdWS4ZkeGOtz7rXSCMzaAgmlkgnY0gmlwhBKEErWJc2VjcDI1NmsxoQOl9esw2nR6BPbcn2hGH4lYbbt_8jnqZtCmqUYZi_PprYN0Y3CCMsiDdWRwgi7g" \
  --peer="qnr:-Iu4QHzYM6emKiDr9HmtKGgIY46xxupBbKVUNr0EVlHW5HhTf4z3NwXinPvLykZskfqmgp-OLTfoQZR55Pu685Nsav2AgmlkgnY0gmlwhAMIk2GJc2VjcDI1NmsxoQNNH9YaKLsBOpQcTG3zxTJO7r6O6vtP6I2OTRM1QlT7fYN0Y3CCMsiDdWRwgi7g" \
  --min-sync-peers=1
```

::: info TIP
You might want to save these to different files for easier reference (ie `1-gqrl.sh`, `2-beacon.sh`)
:::

## Network ports

Your node connects out to its peers without any changes to your firewall or router. To also accept incoming connections from other nodes, allow (and on a home network, forward to this machine) these ports:

| Port | Protocol | Used by |
| --- | --- | --- |
| `30303` | TCP and UDP | `gqrl` peer-to-peer |
| `13000` | TCP | `beacon-chain` peer-to-peer |
| `12000` | UDP | `beacon-chain` peer discovery |

::: warning Keep RPC ports private
The commands above bind the JSON-RPC (`8545`) and Engine API (`8551`) ports to `127.0.0.1`, so only programs on this machine can reach them. Don't open them to the internet.
:::

## Next steps

Once your node is running, check out the [Checking Status](/release-candidate/usage/checking-status) page to verify everything is syncing correctly.
