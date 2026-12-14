---
layout: doc
outline: deep
title: "QRL 2.0 dApp Example"
description: "Run the QRL Testnet Workbench, an example dApp that connects to the QRL Web3 Wallet."
---


# {{ $frontmatter.title}}

{{ $frontmatter.description}}

The [dapp-example](https://github.com/theQRL/dapp-example) repository is a small web app you run locally. It shows how a dApp works with QRL 2.0:

- It finds installed wallets through EIP-6963 and connects to the [QRL Web3 Wallet](/release-candidate/usage/web3-wallet) through EIP-1193.
- It reads chain state (chain ID, block height, balances) from an RPC endpoint you configure.
- It sends QRL transfers that you review in the app and approve in the wallet.
- It deploys a test QRC-20 token (WBT), then mints, transfers and checks balances of it.

## Requirements

- [Git](https://git-scm.com/) and [Node.js](https://nodejs.org/) 22.12 or later on the Node 22 line.
- The [QRL Web3 Wallet](/release-candidate/usage/web3-wallet) v1.0.1 or later, which has RC1 built in, in a Chromium-based browser.
- Some test QRL in your wallet account for transfers and deployments, from the [faucet](/release-candidate/usage/getting-zond).

## Set up

Clone the repository and create your settings file:

```bash
git clone https://github.com/theQRL/dapp-example.git
cd dapp-example
cp .env.example .env.local
```

Edit `.env.local` to point the app at your own RC1 node (it needs CORS enabled, see [Using your own node or a private network](#using-your-own-node-or-a-private-network)):

```ini
VITE_QRL_RPC_URL=http://127.0.0.1:8545
VITE_QRL_CHAIN_ID=32382
VITE_QRL_EXPLORER_URL=
```

`VITE_QRL_EXPLORER_URL` is optional and can stay empty. Don't put private keys or other secrets in this file: Vite builds these values into the page.

Install the dependencies and start the app:

```bash
npm ci
npm run dev
```

Open `http://localhost:5173` in the browser where the wallet is installed. The app always uses port `5173`, so it won't start if something else is already using it.

::: tip Settings in the app
You can also enter an RPC URL and chain ID in the app's **Network** panel and click **Save settings**. Saved settings are kept in the browser and take precedence over `.env.local`.
:::

## Use the app

1. **Network:** click **Check RPC** to confirm the app can reach the RPC endpoint and that the chain ID matches.
2. **Wallet:** the QRL Web3 Wallet appears under **Injected wallet**. Click **Connect wallet**. The wallet opens a **Connect with Wallet** request: check the account is selected, scroll down and click **Yes**. The app then shows your account and balance. The wallet must be on the same network as the app (for RC1, the built-in **QRL v2.0 RC1 Testnet** chain).
3. **Transfer:** enter a recipient address and an amount in QRL, click **Review transfer**, check the details and gas limit, then click **Request wallet approval**. The wallet opens a **Transfer QRL** request: scroll down and click **Yes**. The app shows the transaction hash; once it's in a block (usually within a minute), click **Check receipt** to see **Confirmed in block** and the block number.

Every transaction the app sends works the same way: review it in the app, click **Request wallet approval**, then approve it in the wallet with **Yes**.

### Deploy and use a test token

The **QRC-20 tokens** panel works with any QRC-20 token contract, and can deploy a test token for you:

1. Expand **Deploy a test token**, click **Review deployment**, then **Request wallet approval**, and approve the deployment in the wallet. The new token starts with no supply, and your account is its only minter.
2. Once the transaction is in a block, click **Check receipt**. The app shows **Token deployed in block** with the new contract address, and loads the token (**Workbench Test Token (WBT)**).
3. To mint, choose **Mint** under **Action**, enter your own address as **Token recipient** and an amount as **Token amount**, click **Review token action**, then approve it as before. Check the receipt once it's in a block.
4. To send some WBT, choose **Transfer** under **Action**, enter another address and an amount, and approve it the same way.
5. Click **Check token balance** to see the balance of the connected account, or enter another address under **Balance address** first to see that one's.

To see the token in the wallet too, import it with its contract address (see [Add a token](/release-candidate/usage/web3-wallet#add-a-token)).

The token's source is in [`contracts/WorkbenchToken.hyp`](https://github.com/theQRL/dapp-example/blob/main/contracts/WorkbenchToken.hyp); expand **View the contract source** to read it in the app. It's a test contract: see the repository's README for its known limitations.

## Using your own node or a private network

The app reads from the RPC endpoint directly in the browser, so the endpoint must accept requests from the app's page (CORS). To allow this on your own node, add this flag to the `gqrl` command from the Running guide for [Linux](/release-candidate/running/linux), [Mac](/release-candidate/running/mac) or [Windows](/release-candidate/running/windows), and set `VITE_QRL_RPC_URL=http://127.0.0.1:8545`:

```bash
--http.corsdomain=http://localhost:5173
```

Point the wallet at the same node (see [Connect to RC1](/release-candidate/usage/web3-wallet#connect-to-rc1)).

For a [private network](/release-candidate/install/private-network), use the address from `kurtosis port print local-testnet el-1-gqrl-qrysm rpc`, with `http://` in front, and chain ID `3151908`, and [add the network to the wallet](/release-candidate/usage/web3-wallet#private-networks) as a custom chain. The Kurtosis package already starts `gqrl` with CORS enabled. When you switch the wallet to another chain, click **Connect wallet** again and approve the new request with **Yes**.

::: info Replaces the earlier example
This example replaces [zond-web3-wallet-dapp-example](https://github.com/theQRL/zond-web3-wallet-dapp-example), which predates the Zond → QRL 2.0 rename and can't connect to the current wallet.
:::
