---
layout: doc
outline: deep
title: "Linux Install"
description: "This page contains instructions for installing QRL 2.0 RC1 on Linux"
---


# {{ $frontmatter.title}}

{{ $frontmatter.description}}

::: info NOTES
Tested on Ubuntu 26.04 LTS
:::

## Install prerequisites  

**Ubuntu 26.04**

```bash
sudo apt install build-essential git curl screen
```

### Install gobrew

```bash
curl -sL https://raw.githubusercontent.com/kevincobain2000/gobrew/master/git.io.sh | bash
```

::: info TIP
Be sure to add the installation path to your `~/.bashrc` as instructed at the end and `source ~/.bashrc` or start a new terminal session.
:::

## Setup the environment

Make your QRL 2.0 directory. This is where the QRL 2.0 RC1 repos, binaries, and data will be held.

```bash
mkdir ~/qrl-rc1/ && cd ~/qrl-rc1/
```

Clone the go-qrl and qrysm GitHub repositories inside of the `~/qrl-rc1/` directory, which we'll build from.

```bash
git clone https://github.com/theQRL/go-qrl.git
git clone https://github.com/theQRL/qrysm.git
```

## Build QRL 2.0 binaries

First, make sure you're using Go 1.26: `1.26.5` or a later 1.26.x release (required by both `go-qrl` and `qrysm`). Go 1.27 isn't supported yet, as `qrysm` doesn't build with it. The `@latest` suffix selects the newest 1.26.x patch release:

```bash
gobrew use 1.26@latest
go version
```

### gqrl (Execution Layer)

gqrl is the official Golang execution layer implementation of the QRL 2.0 protocol.

``` bash
cd go-qrl/
make gqrl
cp build/bin/gqrl ../
cd ..
```
### Qrysm (Consensus Engine)

Qrysm is a Golang implementation of the QRL 2.0 Consensus specification, developed by The QRL and based on the Prysmatic Labs implementation of the Eth2 consensus specification.

```bash
cd qrysm
go build -o=../qrysmctl ./cmd/qrysmctl
go build -o=../beacon-chain ./cmd/beacon-chain
go build -o=../validator ./cmd/validator
cd ..
```

## Next steps

After building the binaries, you'll want to run them, so head to our [Running](/release-candidate/running/linux) page.

## Troubleshooting

While the instructions above are tested on fresh OS installs, there will be a variety of system configurations that may cause issues.

If you encounter any other problems (or the solutions don't work for you), please [open an issue](https://github.com/theQRL/test-zond/issues).
