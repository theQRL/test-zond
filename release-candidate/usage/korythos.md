---
layout: doc
outline: deep
title: "Korythos"
description: "Set up Korythos, a smart contract development tool for QRL 2.0, and send a transaction on RC1 with it"
---


# {{ $frontmatter.title}}

{{ $frontmatter.description}}

[Korythos](https://github.com/theQRL/korythos) is a smart contract development tool for QRL 2.0, similar to Hardhat for Ethereum. It compiles [Hyperion](https://github.com/theQRL/hyperion) contracts, runs tests on a development chain built into the tool, and runs the same tests and scripts against a `gqrl` node. It's published on npm as [`@theqrl/korythos`](https://www.npmjs.com/package/@theqrl/korythos).

This guide takes you from an empty folder to a transaction sent on RC1. It takes about ten minutes, in four steps that each prove a little more:

1. Install Korythos and run a test with no network at all.
2. Read from RC1.
3. Show your account and its balance.
4. Send a transaction from it.

## Requirements

- [Node.js](https://nodejs.org/) 22.12 or later (check with `node --version`) and a terminal.
- For steps 2 to 4: your own RC1 node, synced, with its JSON-RPC on `http://127.0.0.1:8545`. The `gqrl` command in the Running guide for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) or [Windows](/release-candidate/running/windows) already serves it there. If the node is on another machine, see [Connect](/release-candidate/connect#from-another-machine).
- For steps 3 and 4: the hex seed of a testnet account, and some test QRL in it from the [faucet](/release-candidate/usage/getting-zond).

Step 1 needs neither a node nor an account, and step 2 needs no account.

The guide uses these network values:

| | QRL 2.0 RC1 |
| --- | --- |
| RPC address | `http://127.0.0.1:8545` (your own node) |
| Chain ID | `32382` (`0x7e7e`) |

## Step 1: Install, and run with no network

Make a folder and install Korythos into it:

```bash
mkdir korythos-smoke
cd korythos-smoke
npm init -y
npm install @theqrl/korythos
```

Create a file named `korythos.config.js` with this in it:

```js
// The seed is read from the environment, so that it is never in a file.
const seed = process.env.QRL_ACCOUNT_SEED;

module.exports = {
  defaultNetwork: "korythosqrvm",
  networks: {
    // The chain inside Korythos itself: no node and no network needed.
    korythosqrvm: {
      accounts: [{ address: "Q" + "01".repeat(64), balance: "1000" }],
    },
    // The QRL v2.0 RC1 testnet, through your own node.
    rc1: {
      url: "http://127.0.0.1:8545",
      chainId: 32382,
      accounts: seed === undefined ? [] : [seed],
    },
  },
};
```

Create a folder named `test`, and in it a file named `a.js`:

```js
const assert = require("assert");

it("runs on the published package", async function () {
  assert.strictEqual(await network.provider.send("qrl_chainId"), "0x539");
});
```

Run it:

```bash
npx korythos test --no-compile test/a.js
```

You should see `1 passing`. This ran on `korythosqrvm`, the development chain that is built into Korythos (chain ID 1337, which is `0x539`). Nothing left your machine.

`--no-compile` is used throughout this guide because none of these tests has a contract to compile.

## Step 2: Read from RC1

Create `test/rc1.js`:

```js
const assert = require("assert");

it("talks to the RC1 testnet", async function () {
  assert.strictEqual(await network.provider.send("qrl_chainId"), "0x7e7e");
  const block = await network.provider.send("qrl_blockNumber");
  assert.ok(parseInt(block, 16) > 0);
  console.log("      block", parseInt(block, 16));
});
```

Run it against RC1:

```bash
npx korythos test --no-compile --network rc1 test/rc1.js
```

You should see the current block number and `1 passing`. This only reads, so it needs no account.

## Step 3: Your account and its balance

Korythos signs with the hex seed of your account: `0x` followed by 102 hex characters (51 bytes: 3 that say what kind of account it is, and 48 that are the secret).

::: warning Use a testnet-only seed
Never put the seed of an account that holds real funds into a development tool.
:::

If you already have a testnet account, use its seed. For an account made in the QRL Web3 Wallet, it's the **Hex Seed** in the `Secret Mnemonic Phrases.json` file the wallet offered when you [created the account](/release-candidate/usage/web3-wallet#create-an-account). If you don't have an account, make a seed:

```bash
node -e "console.log('0x010000' + require('crypto').randomBytes(48).toString('hex'))"
```

Keep what it prints to yourself, and keep a copy: it is the only way into the account.

Give the seed to Korythos through the environment. It isn't written to any file, and it lasts until you close the terminal:

::: code-group

```bash [Linux / Mac]
export QRL_ACCOUNT_SEED=0x0100...
```

```powershell [Windows (PowerShell)]
$env:QRL_ACCOUNT_SEED = "0x0100..."
```

:::

Create `test/rc1-account.js`:

```js
const assert = require("assert");

it("shows the account and its balance", async function () {
  const [address] = await network.provider.send("qrl_accounts");
  assert.ok(address, "set QRL_ACCOUNT_SEED first");

  const balance = await network.provider.send("qrl_getBalance", [address, "latest"]);
  console.log("      address", address);
  console.log("      balance", BigInt(balance).toString(), "planck");
});
```

Run it:

```bash
npx korythos test --no-compile --network rc1 test/rc1-account.js
```

It prints the address of your account (`Q` followed by 128 hex characters) and its balance in planck (see [Units](/release-candidate/usage/gas-and-fees#units)).

If the balance is `0`, give that address to the [faucet](/release-candidate/usage/getting-zond), wait for the faucet's transaction to be in a block, and run the test again.

## Step 4: Send a transaction

Create `test/rc1-send.js`:

```js
const assert = require("assert");

it("sends a transaction on the RC1 testnet", async function () {
  this.timeout(180000);

  const [address] = await network.provider.send("qrl_accounts");
  assert.ok(address, "set QRL_ACCOUNT_SEED first");

  // The smallest amount there is, from the account to itself: only the
  // fee is spent.
  const hash = await network.provider.send("qrl_sendTransaction", [
    { from: address, to: address, value: "0x1" },
  ]);
  console.log("      transaction", hash);

  // Wait until it is in a block.
  let receipt = null;
  while (receipt === null) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    receipt = await network.provider.send("qrl_getTransactionReceipt", [hash]);
  }

  console.log("      block", parseInt(receipt.blockNumber, 16));
  assert.strictEqual(receipt.status, "0x1");
});
```

Run it:

```bash
npx korythos test --no-compile --network rc1 test/rc1-send.js
```

It prints the hash of the transaction, then the block it went into, then `1 passing`. A block arrives every 60 seconds on RC1, so the wait is usually under a minute.

Korythos signed the transaction on your machine and sent only the signed transaction to the node: the seed never leaves your machine.

## If something goes wrong

| Message | Cause and fix |
| --- | --- |
| `set QRL_ACCOUNT_SEED first` | The seed isn't set in this terminal. Set it as in [step 3](#step-3-your-account-and-its-balance). It has to be set again in every new terminal |
| `insufficient funds for transfer` | The account has no test QRL, or not enough for the fee. Fund the address that step 3 prints from the [faucet](/release-candidate/usage/getting-zond), and check the balance again before sending |
| `BDLR8` `There's one or more errors in your config file`, naming `networks.rc1.accounts.0` and `51-byte QRL extended seed hex string` | The seed isn't `0x` followed by 102 hex characters. Check that nothing was cut off when it was copied, and that there's no space or line break at its end. Korythos shows `<redacted>` in place of the seed, on purpose |
| `BDLR102` `Transaction is of another chain` | A transaction named a chain ID other than `32382`. Leave `chainId` out of the transaction, or set it to `32382` |
| A timeout, or `BDLR109` `Cannot connect to the network` | Korythos can't reach the node. Check that your node is running and that the address in `korythos.config.js` is right, then try the command below |
| `Expected values to be strictly equal`, with `'0x539'` and `'0x7e7e'`, in step 2 | The test ran on the built-in chain. Add `--network rc1` to the command |

To check that the node answers, run this from a terminal. The `result` should be `0x7e7e`:

::: code-group

```bash [Linux / Mac]
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","id":1,"method":"qrl_chainId","params":[]}' \
  http://127.0.0.1:8545
```

```cmd [Windows]
curl -X POST -H "Content-Type: application/json" ^
  --data "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"qrl_chainId\",\"params\":[]}" ^
  http://127.0.0.1:8545
```

:::

## Where to go from here

Contracts are written in Hyperion (`.hyp` files in a `contracts` folder, see [Writing contracts](/release-candidate/usage/contract-example#writing-contracts)) and compiled with:

```bash
npx korythos compile
```

Leave out `--no-compile` once you have contracts.

To use `@theqrl/web3` in your scripts and tests, install the plugin:

```bash
npm install @theqrl/korythos-web3 @theqrl/web3
```

Then load it at the top of `korythos.config.js`:

```js
usePlugin("@theqrl/korythos-web3");
```

Packages, source and documentation:

- [`@theqrl/korythos`](https://www.npmjs.com/package/@theqrl/korythos) and [`@theqrl/korythos-web3`](https://www.npmjs.com/package/@theqrl/korythos-web3) on npm
- [theQRL/korythos](https://github.com/theQRL/korythos) on GitHub, with a tutorial, guides and an error code reference in its [`docs`](https://github.com/theQRL/korythos/tree/main/docs) folder
