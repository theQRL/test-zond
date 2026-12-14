---
layout: doc
outline: deep
title: "QRL 2.0 Web3 Wallet"
description: "A wallet for creating accounts, importing accounts and sending transactions over the QRL 2.0 blockchain."

---


# {{ $frontmatter.title}}

A wallet for creating accounts, importing accounts and sending transactions over the QRL 2.0 blockchain. This is an extension for Chromium-based web browsers (Chrome, Brave, Edge, Vivaldi) for performing operations on the QRL 2.0 blockchain. Since v1.0.1, the RC1 testnet is built in (see [Connect to RC1](#connect-to-rc1)). It also supports custom chains, QRC-20 tokens, and connects to dApps via EIP-1193 / EIP-6963.

::: info
Chromium-based browsers only. Firefox is not currently supported. The extension is for QRL 2.0 and is not suitable for the current QRL 1.0 Mainnet.
:::

### Install

1. Open the [latest release](https://github.com/theQRL/qrl-web3-wallet/releases/latest) page.
2. Under **Assets**, download `qrl-web3-wallet-chrome-vX.Y.Z.zip`.
3. Unzip the file. You'll get a folder named `qrl-web3-wallet-chrome-vX.Y.Z/`.
4. Open your browser and navigate to `chrome://extensions`.
5. Toggle **Developer mode** on (top-right).
6. Click **Load unpacked** and select the **unzipped folder** from step 3 (not the `.zip` file).
7. Pin the QRL Web3 Wallet icon in your toolbar for easy access.

::: warning
Only download the extension from the official [theQRL/qrl-web3-wallet releases](https://github.com/theQRL/qrl-web3-wallet/releases) page. Never install it from a third-party mirror.
:::

### Upgrade from an earlier version

Chrome treats an unpacked extension loaded from a different folder as a different extension, with its own empty storage. If you load the new release's folder next to the old one, you get a second wallet with no accounts in it. To upgrade, either:

- **Keep your accounts:** replace the contents of the folder you loaded the old version from with the files from the new release's folder, then click the reload icon on the wallet's card in `chrome://extensions`. Don't remove the old extension first: removing it deletes its accounts.
- **Start fresh:** load the new release's folder as a new extension, then import your account from its recovery details (see [Create an account](#create-an-account)). Remove the old extension once you've confirmed the new one has your account.

Either way, make sure you have your account's recovery details before you start.

### Create an account

The first time you open the wallet, set a password, then create an account. The wallet offers your recovery details as a download named `Secret Mnemonic Phrases.json`, which contains the account's address, its **hex seed** (`0x` followed by 102 hex characters) and its mnemonic phrase. Store it offline: anyone with the hex seed or mnemonic controls the account. The hex seed is also what the [deposit tool](/release-candidate/staking/deposit#create-a-seed-file-for-the-funding-account) needs to pay for validator deposits.

### Connect to RC1

From v1.0.1, the wallet comes with RC1 built in as **QRL v2.0 RC1 Testnet** (chain ID `32382`), connected to the [public RPC endpoint](/release-candidate/connect#public-rpc-endpoint), and uses it by default. There's nothing to set up. To check, click the chain button at the top (to the right of your account address): **QRL v2.0 RC1 Testnet** should be the active chain. If it's listed under **Other chains** instead (for example after an upgrade), click its connect button (the signal icon).

To use your own node instead, edit the built-in chain: click the chain button, then the pencil icon on the active chain (or the **⋮** menu then **Edit chain** if it's under **Other chains**). Under **RPC URLs**, click **+**, enter `http://127.0.0.1:8545` and click **Add**, then click the **Default URL** button (the star) next to it, scroll down and click **Edit chain** to save. The active chain then shows `http://127.0.0.1:8545`. To switch back to the public endpoint, click the star next to it instead. The `gqrl` command in the Running guide for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) or [Windows](/release-candidate/running/windows) already enables HTTP-RPC on `127.0.0.1:8545`, and the wallet doesn't need `--http.corsdomain`. Adding RC1 again as a separate chain doesn't work: chain IDs must be unique.

::: tip Added RC1 as a custom chain in v1.0.0?
An RC1 chain you added yourself (chain ID `32382`) is kept when you upgrade, and takes the place of the built-in one, so **QRL v2.0 RC1 Testnet** doesn't appear. To get the built-in chain, delete yours: make another chain active if yours is, then on its **⋮** menu under **Other chains**, click **Delete chain**, then **Yes**. **QRL v2.0 RC1 Testnet** then appears under **Other chains**; click its connect button (the signal icon) to use it.
:::

#### Private networks

To use a [private network](/release-candidate/install/private-network), add it as a custom chain:

1. Click the chain button at the top (to the right of your account address), then **Add a custom blockchain**.
2. Fill in:

   | Field | Value |
   | --- | --- |
   | Chain name | Any name, for example `Local testnet` |
   | Chain ID | `3151908` |
   | RPC URLs | The address from `kurtosis port print local-testnet el-1-gqrl-qrysm rpc`, with `http://` in front (click **+** to add it) |
   | Currency name / Symbol | `QRL` / `QRL` |
   | Decimals | `18` |

3. Click **Add chain**. The chain appears under **Other chains**; click its connect button (the signal icon) to make it the active chain.

The RPC port changes every time the network is restarted. Chain IDs must be unique, so when it changes, edit the existing chain (the pencil icon on the active chain) instead of adding it again.

::: info
The fiat value shown next to balances is based on the QRL market price, also on test networks.
:::

### Send QRL

Click **Send Quanta**, enter the recipient's `Q` address and the amount, choose a gas fee (Low, Market, Aggressive or Advanced, see [Gas and Fees](/release-candidate/usage/gas-and-fees)) and click **Send QRL**. The transaction is sent as soon as you click, with no separate confirmation step, so check the address and amount first. Its status appears under **Transaction History**, changing from "Pending" to "Confirmed" once it's in a block.

While a transaction is pending, it has **Speed Up** and **Cancel** buttons, in the list and on its details page (click the transaction). Both replace it with a new transaction that uses the same nonce, so only one of them can be included:

- **Speed Up** sends the same transaction again with a higher fee (at least 10% more). The original then shows "Replaced", and the new one is pending.
- **Cancel** sends 0 QRL to your own address with a higher fee. The transaction shows "Cancelled" straight away, but that only means the cancel was sent. If the original is included instead, its status changes to "Confirmed" after the next block, and the transfer has gone through. Check the status after the next block before relying on a cancel.

RC1 makes a block every 60 seconds, so a pending transaction is usually included within a minute, which leaves little time to use either.

### Add a token

To show a QRC-20 token's balance, scroll to **Tokens**, click **Import token**, paste the token's contract address, click **Fetch token details**, check the name, symbol and decimals, then click **Import**.

To send a token, click the **⋮** next to it under **Tokens**, then **Send** and its symbol (for example **Send WBT**). The form works like **Send Quanta**. Token transactions also show in **Transaction History**.

### Build from source

To build the extension yourself, or for development instructions, follow the README: https://github.com/theQRL/qrl-web3-wallet
