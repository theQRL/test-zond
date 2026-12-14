# Testing notes

Internal notes from testing. Not part of the published docs (`notes.md` is in `srcExclude` in `.vitepress/config.mjs`).

## Remove before release

Temporary additions in `.vitepress/config.mjs` for while the docs are being worked on:

- The "Network files not published yet" warning under **Download the network files** on the Linux, Mac and Windows Running pages: remove it once `testnet/rc1` is in go-qrl-metadata and the `curl` downloads work.
- `vite.server.allowedHosts`, which lets the dev server answer through the Cloudflare tunnel (test-zond.publicbits.dev).

## QRL Web3 Wallet v1.0.1: issues to report

Found on 12 December 2026 in Chromium on Ubuntu 26.04 (VM `qrl-rc1-kurtosis-test`), on the built-in **QRL v2.0 RC1 Testnet** chain (public RPC, and the same through a local proxy on `127.0.0.1:8545`). To report at https://github.com/theQRL/qrl-web3-wallet/issues.

### Cancel after Speed Up doesn't stop a token transfer

Steps: send WBT from the wallet with the Low fee right after a block, click **Speed Up** and confirm, then click **Cancel** on the new pending transaction and confirm. All within the 60-second slot.

- Tried twice with WBT transfers (50 WBT, then 10 WBT). Both times the node accepted all three transactions (the original, the speed-up and the cancel each returned a hash), but the next block included the sped-up transfer (priority fee 2.0e9 planck, gas limit 65000), and the cancel was dropped. Blocks 1246 and 1254.
- The same steps with a 0.001 QRL send worked once: the cancel (0 QRL to self, priority fee 2.2e9) was included in block 1251 and neither send was.
- The cause isn't known. The cancel had a higher fee than the sped-up transaction in the QRL case, and was sent 25–35 seconds before the block in the token cases.

### "Cancelled" is shown before the cancel is included

The transaction is marked "Cancelled" as soon as the cancel is sent. If the original (or sped-up) transaction is included instead, the status changes to "Confirmed" only after the next block. In the cases above the wallet showed "Cancelled" while 60 WBT actually went through. The wallet could show "Cancelling" (pending) until a block decides.

The docs now tell users to check the status after the next block before relying on a cancel ([web3-wallet.md](release-candidate/usage/web3-wallet.md#send-qrl)).

### Cancel dialog understates the fee

The **Cancel Transaction** dialog showed "New estimated gas fee 0.000042 QRL" (21000 gas at 2.0e9), but the cancel it sent used 2.2e9 (0.0000462 QRL). The **Speed Up** estimates matched what was sent.

### Token page shows an old balance after a send

After sending WBT, the token's own page (click the token, or **⋮** then **Send WBT**) still showed the balance from before the send (900 WBT when it was 850, and 850 when it was 840), also after closing and reopening the popup. The **Tokens** list on the main page was correct.

### Advanced gas defaults to a 21000 gas limit for token transfers

On the **Send WBT** form, **Advanced** fills in Max priority fee 1500000000, Max fee 1500000007 and Gas limit 21000. The preset options (Low/Market/Aggressive) sent the transfer with a 65000 limit, and it used 36,088 gas, so the Advanced default would probably fail with out of gas. Not tried.

### Built-in RC1 chain settings

- **QRNS Registry Address** is empty, so QRNS names in **Send to** can't resolve on RC1 (the field invites "Address or QRNS name"). Not tried.
- The block explorer URL is `https://www.theqrl.org/markets/`, which isn't an explorer.

## Contract example test (12 December 2026)

qrl-contract-example at 203e8899 (default branch `@theqrl/web3`), Node 22.24.0, `@theqrl/web3` 6.0.1, `@theqrl/hypc` 0.4.0, run in VM `qrl-rc1-kurtosis-test` (clone in `~/contract-example-rc1`) with the wallet test account.

- Private network (Kurtosis, RC1 builds, chain 3151908): deployed in block 16963, transfer in block 16967, balance 0 → 10000, `getcode.js` printed the bytecode.
- Public RC1: deployed `Qf4d6f1bd…50D5` in block 1695 (835,617 gas at 2.5e9), transfer in block 1697 (53,218 gas), balance 0 → 10000. Deploy took 84 seconds, the transfer 114 seconds, with 2 confirmations.
- The `@theqrl/web3` 6.0.1 "value 0x" error didn't come up: the scripts build the transaction themselves.
- Wallet import (v1.0.1, built-in RC1 chain): Fetch token details showed TOKEN123 / TOK, total supply 100, 18 decimals, balance 99.9999 TOK (rounded from 99.99999999999999). Imported; the token's menu has Send TOK and Hide Token. Not sent from the wallet (sending WBT was tested earlier).
- Not tested: `hexseed-from-address` (the README's way to get a seed from a node keystore).

## Not tested yet

- Wallet: the "start fresh" upgrade path (load a new folder, import the account again), Ledger, QRNS names, Chrome on Mac and Windows.
- dApp example: `npm run build`, `VITE_QRL_EXPLORER_URL`, running it on Mac or Windows.
- Needs the RC1 network files (still not published): syncing your own node to public RC1 as the Running guides describe, and staking on public RC1 (needs 40,000 QRL; the faucet gives 100). Staking itself was tested end to end on a private network with RC1 builds (deposit, activation, attesting, proposing, exit, `withdrawal_done`).
