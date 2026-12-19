---
layout: doc
outline: deep
title: "Running on Windows"
description: "This page contains instructions for running QRL 2.0 RC1 on Windows"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

All commands on this page are run in Command Prompt from your QRL 2.0 directory (`qrl-rc1`), where you built `gqrl.exe` and `beacon-chain.exe` in the [Install](/release-candidate/install/windows) guide. They use Command Prompt syntax (`^` to continue a line, `set` and `%PUBLIC_IP%`), which doesn't work in PowerShell.

## Download the network files

Download the RC1 `genesis.json`, `genesis.ssz` and `config.yaml` files from the [go-qrl-metadata repository](https://github.com/theQRL/go-qrl-metadata/tree/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1):

```cmd
powershell.exe -NoProfile -Command Invoke-WebRequest -ErrorAction Stop -Uri https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/genesis.json -OutFile genesis.json
powershell.exe -NoProfile -Command Invoke-WebRequest -ErrorAction Stop -Uri https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/genesis.ssz -OutFile genesis.ssz
powershell.exe -NoProfile -Command Invoke-WebRequest -ErrorAction Stop -Uri https://raw.githubusercontent.com/theQRL/go-qrl-metadata/91e7f6f7f9b985f633415db445179bf5377e2172/testnet/rc1/config.yaml -OutFile config.yaml
```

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

In Command Prompt, check the hashes before initializing the node:

```cmd
certutil -hashfile genesis.json SHA256
certutil -hashfile genesis.ssz SHA256
certutil -hashfile config.yaml SHA256
```

Compare each output with the table above. Do not continue if any value differs.

Check that all three files are there with `dir genesis.json genesis.ssz config.yaml`. A failed download prints an error; do not continue unless every file matches its checksum.

## Find your public IP address

Both clients advertise your public IP address to their peers. Look it up and save it in a variable for the commands below, then print it to check:

```cmd
for /f %i in ('curl.exe -s https://checkip.amazonaws.com') do set PUBLIC_IP=%i
echo %PUBLIC_IP%
```

You can also set it by hand, for example `set PUBLIC_IP=203.0.113.10`.

::: info
Variables set with `set` only last for the current Command Prompt window. If you run `gqrl.exe` and `beacon-chain.exe` in separate windows, set `PUBLIC_IP` in each one, or replace `%PUBLIC_IP%` with your IP address.
:::

## Initialise gqrl

Before the first run, initialise the `gqrl` data directory with the RC1 genesis block:

```cmd
gqrl.exe init --datadir=gqrldata genesis.json
```

You only need to do this once. It ends with `Successfully wrote genesis state`.

## Run the Execution Engine (gqrl)

```cmd
gqrl.exe ^
  --datadir=gqrldata ^
  --networkid=32382 ^
  --syncmode=full ^
  --bootnodes="qnode://4469aa113e5fed1360b3aa9f315abec090437671c95331d38c46bcbff9bc52302cf06b2a42c4454e631275591513c42fe339190b981f2f5690b4734df6915461@18.169.51.164:30303,qnode://7b288b6da35645e77ab2347e7c5fa51f476842759bca7b89eacc700ea43870bb1959578a954c4e7e23f73a1167aa2ab93ae31912e17f61c530004ca9c2f13204@18.132.18.181:30303,qnode://169af89c2dd818bd24930fdcbf7e9c608740d818328ec3b63175166d5b0445a0a96feed677315c77fb5c8f88a7a9461ba44d6283669a8aafed0bc464d877e7a6@3.8.147.97:30303" ^
  --nat=extip:%PUBLIC_IP% ^
  --authrpc.addr=127.0.0.1 ^
  --authrpc.port=8551 ^
  --authrpc.jwtsecret=jwt.hex ^
  --http ^
  --http.addr=127.0.0.1 ^
  --http.port=8545 ^
  --http.api=qrl,net
```

On its first start, `gqrl.exe` creates `jwt.hex`, the secret `beacon-chain.exe` uses to authenticate to it. Start `gqrl.exe` first, and wait until `jwt.hex` is in your `qrl-rc1` folder (about 10 seconds) before you start `beacon-chain.exe`.

## Run the Consensus Engine (Beacon Chain)

In a second Command Prompt window, from the same directory:

```cmd
beacon-chain.exe ^
  --accept-terms-of-use ^
  --datadir=beacondata ^
  --genesis-state=genesis.ssz ^
  --chain-config-file=config.yaml ^
  --execution-endpoint=http://127.0.0.1:8551 ^
  --jwt-secret=jwt.hex ^
  --p2p-host-ip=%PUBLIC_IP% ^
  --bootstrap-node="qnr:-Iu4QO-ibmPcDAPvPFU68lJt_s9o8_36o8EMOwZRpZ8d4G8uEPrGAe8qzvdfrDVir5RMn4U1nE3UXek3lFC3bAnfW1aAgmlkgnY0gmlwhBKpM6SJc2VjcDI1NmsxoQMKhWp1vn1JXfDOufi9BZtAFHva6NKY-0xAI5UwljvrFoN0Y3CCMsiDdWRwgi7g" ^
  --bootstrap-node="qnr:-Iu4QK85zujUqjYmlaXwylzsxIDlYLwyae_z8BThecK5DZ4RKP9Wri7ZNvOnmJUHZtF0SgJYdWS4ZkeGOtz7rXSCMzaAgmlkgnY0gmlwhBKEErWJc2VjcDI1NmsxoQOl9esw2nR6BPbcn2hGH4lYbbt_8jnqZtCmqUYZi_PprYN0Y3CCMsiDdWRwgi7g" ^
  --bootstrap-node="qnr:-Iu4QHzYM6emKiDr9HmtKGgIY46xxupBbKVUNr0EVlHW5HhTf4z3NwXinPvLykZskfqmgp-OLTfoQZR55Pu685Nsav2AgmlkgnY0gmlwhAMIk2GJc2VjcDI1NmsxoQNNH9YaKLsBOpQcTG3zxTJO7r6O6vtP6I2OTRM1QlT7fYN0Y3CCMsiDdWRwgi7g" ^
  --peer="qnr:-Iu4QO-ibmPcDAPvPFU68lJt_s9o8_36o8EMOwZRpZ8d4G8uEPrGAe8qzvdfrDVir5RMn4U1nE3UXek3lFC3bAnfW1aAgmlkgnY0gmlwhBKpM6SJc2VjcDI1NmsxoQMKhWp1vn1JXfDOufi9BZtAFHva6NKY-0xAI5UwljvrFoN0Y3CCMsiDdWRwgi7g" ^
  --peer="qnr:-Iu4QK85zujUqjYmlaXwylzsxIDlYLwyae_z8BThecK5DZ4RKP9Wri7ZNvOnmJUHZtF0SgJYdWS4ZkeGOtz7rXSCMzaAgmlkgnY0gmlwhBKEErWJc2VjcDI1NmsxoQOl9esw2nR6BPbcn2hGH4lYbbt_8jnqZtCmqUYZi_PprYN0Y3CCMsiDdWRwgi7g" ^
  --peer="qnr:-Iu4QHzYM6emKiDr9HmtKGgIY46xxupBbKVUNr0EVlHW5HhTf4z3NwXinPvLykZskfqmgp-OLTfoQZR55Pu685Nsav2AgmlkgnY0gmlwhAMIk2GJc2VjcDI1NmsxoQNNH9YaKLsBOpQcTG3zxTJO7r6O6vtP6I2OTRM1QlT7fYN0Y3CCMsiDdWRwgi7g" ^
  --min-sync-peers=1
```

::: info TIP
You might want to save these to different `.bat` files for easier reference (ie `1-gqrl.bat`, `2-beacon.bat`). At the top of each file, go to your `qrl-rc1` folder and look up your IP address. In a `.bat` file, write `%%i` where the command prompt uses `%i`:

```cmd
cd /d C:\qrl-rc1
for /f %%i in ('curl.exe -s https://checkip.amazonaws.com') do set PUBLIC_IP=%%i
```

In `2-beacon.bat`, add these lines before `beacon-chain.exe` so it waits for `gqrl.exe` to create `jwt.hex`:

```cmd
:waitjwt
if not exist jwt.hex (ping -n 3 127.0.0.1 >nul & goto waitjwt)
```
:::

## Keep the node windows running

Don't click inside the Command Prompt windows running `gqrl.exe` and `beacon-chain.exe`. A click can start a text selection (QuickEdit mode), which pauses the program as soon as it next writes to the window, and a paused `beacon-chain.exe` stops syncing. If a window's title starts with **Select**, press **Esc** to let it continue.

The most reliable way to avoid this is to send each program's output to a log file instead of the window, by adding `>> gqrl.log 2>&1` (or `>> beacon.log 2>&1`) to the end of the command's last line:

```cmd
  --http.api=qrl,net >> gqrl.log 2>&1
```

Then follow the log in another window, where clicking can't pause the node:

```cmd
powershell -Command "Get-Content gqrl.log -Wait -Tail 20"
```

You can also turn off QuickEdit: right-click the window's title bar, choose **Defaults**, and on the **Options** tab clear **QuickEdit Mode**. This applies to Command Prompt windows you open afterwards, but in testing it didn't always stay off after a restart. If Command Prompt opens in Windows Terminal (the default on recent Windows 11 versions), the title bar has no **Defaults** menu, so use log files instead.

## What to expect while syncing

When you start a new node, some messages look like problems but are normal:

| Program | Message | Why |
| --- | --- | --- |
| `gqrl.exe` | `Head block is not reachable`, `Zero trie root hash!`, `Failed to load snapshot` | Printed on the first start with a new data directory. |
| `gqrl.exe` | `No consensus updates received from a beacon client yet` | `beacon-chain.exe` isn't running yet, or hasn't connected yet. |
| `gqrl.exe` | `Forkchoice requested sync to new head`, `Looking for peers` | Normal while catching up. |
| `beacon-chain.exe` | `Could not connect to execution endpoint` … `actively refused` | `beacon-chain.exe` was started before `gqrl.exe`. It keeps retrying and connects once `gqrl.exe` is running. |
| `beacon-chain.exe` | `Waiting for enough suitable peers before syncing required=1 suitable=0` | Printed once and not updated, even after syncing starts. |
| `beacon-chain.exe` | `Execution client is not syncing`, `Beacon node is not respecting the follow distance` | Printed until `gqrl.exe` catches up. |
| `beacon-chain.exe` | `Falling back to historical headers and logs sync` | Printed after a restart while `gqrl.exe` catches up. It stops by itself. |
| `beacon-chain.exe` | `IP address is not accessible` … `13000` … `i/o timeout` | Other nodes can't connect to you, because port `13000` isn't open to incoming connections (see [Network ports](#network-ports)), for example behind a router or in a VM using NAT, such as Hyper-V's Default Switch. Your node still syncs through its outgoing connections. |

`beacon-chain.exe` also warns that no fee recipient is set and that its gRPC connection is insecure. Neither matters unless you run a [validator](/release-candidate/staking/running-validator).

If the beacon chain syncs very slowly (a few dozen slots a minute; [Checking Status](/release-candidate/usage/checking-status) shows how to see its head slot), stop both programs with **Ctrl+C**, `beacon-chain.exe` first, and start them again in the usual order to connect to a fresh set of peers. In testing, a restart took the sync from about 25 to several hundred slots a minute.

## Network ports

Your node connects out to its peers without any changes to your firewall or router. If Windows Defender Firewall asks whether to allow `gqrl.exe` or `beacon-chain.exe` to communicate on networks, choose **Allow**. To also accept incoming connections from other nodes, allow (and on a home network, forward to this machine) these ports:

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
