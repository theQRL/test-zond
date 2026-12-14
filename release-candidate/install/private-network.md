---
layout: doc
outline: deep
title: "Private Network Install"
description: "This page contains instructions for running QRL 2.0 RC1 using Kurtosis as a standalone private network"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

The QRL [`qrysm`](https://github.com/theqrl/qrysm) package contains scripts that allow for running a small local private network using Kurtosis. With the default `network_params.yaml` this script will launch 2 beacon nodes, 2 validator clients and 2 gqrl execution clients, with validator signing handled by a `clef` remote signer.

 This setup can be useful for testing and development.


 ## Installation

1. Install [Docker](https://docs.docker.com/get-docker/). Verify that Docker has been successfully installed by running `sudo docker run hello-world`.

   On Linux, add your user to the `docker` group (`sudo usermod -aG docker $USER`, then log out and back in) so that Kurtosis can run without `sudo`.

1. Install [Kurtosis](https://docs.kurtosis.com/install/). Verify that Kurtosis has been successfully installed by running `kurtosis version` which should display the version.

   ::: warning Don't run Kurtosis with sudo
   Run `kurtosis` as your normal user. If it is ever run as root, it leaves a root-owned `/tmp/go-graphviz` directory behind, and later runs as your user fail with `panic: open /tmp/go-graphviz/...: permission denied`. Fix this with `sudo rm -rf /tmp/go-graphviz`.
   :::

1. Install [yq](https://github.com/mikefarah/yq). If you are on Ubuntu, you can install `yq` by running `snap install yq`.

1. Download the QRL qrysm Package using GitHub. `git clone https://github.com/theQRL/qrysm`. The startup scripts and Kurtosis configuration files can be found in `qrysm/scripts/local_testnet` directory.

1. _(Optional)_ Install [Bazel](https://bazel.build/install) if you want to build your own Qrysm Docker images instead of using the published ones (see [CLI options](#cli-options)).

### Apple Silicon and other ARM64 machines

Some of the published images are only built for `linux/amd64`: `qrledger/go-qrl:stable`, `qrledger/go-qrl:alltools-stable` (used by the `clef` signer) and `qrledger/qrysm:qrl-genesis-generator-latest`. On an ARM64 machine, starting the network fails with `no matching manifest for linux/arm64`.

To work around this, make sure Docker can run amd64 images (on Mac, turn on **Use Rosetta for x86_64/amd64 emulation** in Docker Desktop's settings; on ARM64 Linux, install `qemu-user-static` or enable Rosetta in your VM), then pull those images for amd64 before starting the network:

```bash
docker pull --platform linux/amd64 qrledger/go-qrl:stable
docker pull --platform linux/amd64 qrledger/go-qrl:alltools-stable
docker pull --platform linux/amd64 qrledger/qrysm:qrl-genesis-generator-latest
```

Kurtosis then uses the locally cached images. The `beacon-chain` and `validator` images are multi-arch and need no extra steps.

## Building and Running



Running `qrysm/scripts/local_testnet/start_local_testnet.sh` will pull the published `qrledger/go-qrl` and `qrledger/qrysm` Docker images, generate the genesis information using the [qrl-genesis-generator](https://github.com/theQRL/qrl-genesis-generator) and bootstrap everything together using the `qrl-package` Kurtosis package. The script pins a commit of a fork, `github.com/cyyber/qrl-package`, rather than [`theQRL/qrl-package`](https://github.com/theQRL/qrl-package).

:::details Private Network Architecture 

```
                  ========================================
                  =      PRIVATE NETWORK ARCHITECTURE      =
                  ========================================
      Validator Stack 1                      Validator Stack 2
+--------------------------+           +--------------------------+
|     vc-1-gqrl-qrysm      |           |     vc-2-gqrl-qrysm      |
|    (Validator Client)    |           |    (Validator Client)    |
+--------------------------+           +--------------------------+
             |                                      |
             v [1]                                  v [1]
+--------------------------+           +--------------------------+
|     cl-1-qrysm-gqrl      |  <----->  |     cl-2-qrysm-gqrl      |
|     (Consensus Node)     |    [3]    |     (Consensus Node)     |
+--------------------------+           +--------------------------+
             ^ |                                  ^ |
             | | [2]                              | | [2]
             | v                                  | v
+--------------------------+           +--------------------------+
|     el-1-gqrl-qrysm      |  <----->  |     el-2-gqrl-qrysm      |
|     (Execution Node)     |    [4]    |     (Execution Node)     |
+--------------------------+           +--------------------------+
LEGEND:
[1] Validator API: Validator Client connects to its Consensus Node.
[2] Engine API:    Consensus and Execution nodes are bidirectionally linked.
[3] Consensus P2P: Consensus nodes connect to each other to agree on chain state.
[4] Execution P2P: Execution nodes connect to each other to gossip transactions.
--------------------------------------------------------------------
```
:::

:::info Configuration Options
This script will reference the configuration options declared in `qrysm/scripts/local_testnet/network_params.yaml`. For a full reference to all configuration options and additional functions see the [Kurtosis guide](/release-candidate/usage/kurtosis).
:::


To start the private network, from the Qrysm root repository:

```bash
cd ./scripts/local_testnet
./start_local_testnet.sh
```
You will see a list of services running and "Started!" at the end. The private network is running and blocks are syncing.

::: warning Known issue: beacon nodes fail to start (December 2026)
`start_local_testnet.sh` pins an older `qrl-package` commit that passes a `--contract-deployment-block` flag the current `qrledger/qrysm:beacon-chain-latest` image no longer accepts. The beacon nodes exit straight away and the script fails with `Unsuccessful ports check ... port 3500`, and `kurtosis service logs local-testnet cl-1-qrysm-gqrl` shows `flag provided but not defined: -contract-deployment-block`.

Until the pin in `qrysm` is updated, start the network with the current `qrl-package` and the same `network_params.yaml` instead (from `scripts/local_testnet`):

```bash
kurtosis enclave rm -f local-testnet
kurtosis run --enclave local-testnet github.com/theQRL/qrl-package --args-file network_params.yaml
```
:::


To view all running services:

```bash
kurtosis enclave inspect local-testnet
```

To view the logs:

```bash
kurtosis service logs local-testnet $SERVICE_NAME
```

Each service's ports are published on random ports of your machine, shown in the `inspect` output. To print one, for example the JSON-RPC endpoint of the first execution node:

```bash
kurtosis port print local-testnet el-1-gqrl-qrysm rpc
```

Use that address in place of `127.0.0.1:8545` in the [Checking Status](/release-candidate/usage/checking-status) commands. The first beacon node's REST API is `kurtosis port print local-testnet cl-1-qrysm-gqrl http`, and its gRPC endpoint (for a validator client's `--beacon-rpc-provider`) is `kurtosis port print local-testnet cl-1-qrysm-gqrl rpc`.

To get the network's `config.yaml` and genesis files, for example for a validator client's `--chain-config-file`:

```bash
kurtosis files download local-testnet el_cl_genesis_data ./network-config
```

::: info Staking on a private network
The [staking guides](/release-candidate/staking/overview) need `gqrl` 0.4.0-rc.1, which the published images don't have yet (see [RC1 Quick Resources](/release-candidate/get-started#rc1-quick-resources)). With `gqrl` and `qrysm` images built from `main`, the full flow works against a private network: generate keys with `--chain-name=dev`, submit the deposit to the `el-1-gqrl-qrysm` RPC port, and run the validator client with the downloaded `config.yaml`, `--beacon-rpc-provider` set to the `cl-1-qrysm-gqrl` `rpc` port and `--beacon-rest-api-provider` set to its `http` port.
:::

:::info
Kurtosis also comes with a web UI which can be opened with `kurtosis web`. With Kurtosis 1.15.2, its enclave pages fail with `Unexpected Application Error! Cannot read properties of undefined (reading 'number')`; use the `kurtosis` commands above instead.
:::

Some network parameters can be varied by modifying the `network_params.yaml` file. The full configuration reference for kurtosis is specified [here](https://github.com/theQRL/qrl-package?tab=readme-ov-file#configuration).


## Stopping the private network

To stop the private network, from the Qrysm root repository:

```bash
cd ./scripts/local_testnet
./stop_local_testnet.sh
```

This will dump the enclave logs to `scripts/local_testnet/logs/local-testnet/`, stop all running docker services, destroy the local enclave and stop the Kurtosis engine. Once complete you will see "Local testnet stopped.". 


## CLI options

The script comes with some CLI options, which can be viewed with `./start_local_testnet.sh -h`.

| Option | Description | Default |
| --- | --- | --- |
| `-e` | Enclave name | `local-testnet` |
| `-b` | Build Qrysm Docker images locally (requires Bazel) | `false` |
| `-n` | Kurtosis network params file path | `./network_params.yaml` |
| `-p` | Enable builder proposals | |
| `-c` | CI mode, run without additional services like Grafana and explorer | |
| `-k` | Keep the existing enclave instead of destroying it before starting | |
| `-h` | Show help | |

By default the script uses the published Docker images. To build and use your own Qrysm images from your local checkout (for example, after making changes to Qrysm), run:

```bash
./start_local_testnet.sh -b true
```

Then point `cl_image` / `vc_image` in `network_params.yaml` at the locally built images (`theqrl-dev/qrysm-beacon-chain:latest` and `theqrl-dev/qrysm-validator:latest`).


