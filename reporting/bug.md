---
outline: deep
---

# Reporting a bug/error

Found something broken while testing QRL 2.0 RC1? Report it on the GitHub issue tracker of the component it affects, using the table below. Search that tracker's existing issues first: if someone has already reported it, add a 👍 reaction and any details they missed instead of opening a new issue.

::: danger Security vulnerabilities
**Don't open a public issue for a security problem.** Report it privately to `security@theqrl.org`, or see [theqrl.org/security-report](https://theqrl.org/security-report/) for how to disclose it and the PGP key to encrypt your report with.
:::

## Where to report

| What's wrong | Where to report it |
| --- | --- |
| `gqrl`: building it, syncing, peers, JSON-RPC responses | [go-qrl issues](https://github.com/theQRL/go-qrl/issues) |
| `beacon-chain`, `validator` or `qrysmctl`: building them, syncing, validator duties, exits | [qrysm issues](https://github.com/theQRL/qrysm/issues) |
| The `deposit` tool: generating validator keys or submitting deposits | [qrysm issues](https://github.com/theQRL/qrysm/issues) |
| RC1 network files (`genesis.json`, `genesis.ssz`, `config.yaml`) | [go-qrl-metadata issues](https://github.com/theQRL/go-qrl-metadata/issues) |
| Private network: `start_local_testnet.sh` | [qrysm issues](https://github.com/theQRL/qrysm/issues) |
| Private network: the Kurtosis package | [qrl-package issues](https://github.com/theQRL/qrl-package/issues) |
| Private network: genesis generation | [qrl-genesis-generator issues](https://github.com/theQRL/qrl-genesis-generator/issues) |
| QRL Web3 Wallet extension | [qrl-web3-wallet issues](https://github.com/theQRL/qrl-web3-wallet/issues) |
| Latch (offline signing app) | [latch issues](https://github.com/theQRL/latch/issues) |
| A dApp can't find or talk to the wallet (`window.qrl`, EIP-6963) | [qrl-wallet-provider issues](https://github.com/theQRL/qrl-wallet-provider/issues) |
| `@theqrl/web3` | [web3.js issues](https://github.com/theQRL/web3.js/issues) |
| The Hyperion compiler | [hyperion issues](https://github.com/theQRL/hyperion/issues) |
| `@theqrl/hypc` (the JavaScript compiler package) | [hypc-js issues](https://github.com/theQRL/hypc-js/issues) |
| The [dApp example](/release-candidate/usage/dapp-example) (QRL Testnet Workbench) | [dapp-example issues](https://github.com/theQRL/dapp-example/issues) |
| The [contract example](/release-candidate/usage/contract-example) | [qrl-contract-example issues](https://github.com/theQRL/qrl-contract-example/issues) |
| The [faucet](https://testnet-faucet.zond.com/) or the [public RPC endpoint](/release-candidate/connect#public-rpc-endpoint) | The #testnet channel on [Discord](https://theqrl.org/discord) (these services have no public issue tracker) |
| This documentation: wrong, unclear or missing steps | [test-zond issues](https://github.com/theQRL/test-zond/issues) |

If you can't tell which component is at fault, or aren't sure it's a bug, ask in [GitHub Discussions](https://github.com/orgs/theQRL/discussions) or the #testnet channel on [Discord](https://theqrl.org/discord). You can also open the issue where you think it belongs; it can be moved if it's in the wrong place.

[Getting Started](/release-candidate/get-started#rc1-status) lists the RC1 components that aren't available yet or are known to be out of date.

## What to include

A report that someone else can reproduce gets fixed faster. Include:

- **What you were doing.** The guide and step you were following, and the exact command you ran.
- **What you expected, and what happened instead.**
- **The error and the log lines around it, as text** (not screenshots). The Running guides print the logs in the terminal where `gqrl` and `beacon-chain` run; copy the lines from just before the error to just after it.
- **Your versions:**
  - `gqrl`: the output of `./gqrl version` (it includes the commit).
  - Qrysm: built with the Install guides, `beacon-chain` and `validator` report their version as `Unknown/Local build`, so give the commit you built from instead. From your `qrl-rc1` directory, run `git -C qrysm rev-parse HEAD`.
  - Go: the output of `go version`.
  - Your operating system and version, and your CPU architecture (x64 or ARM64).
- **Which network.** The RC1 network, or a [private network](/release-candidate/install/private-network) (and how you started it).
- For sync or peer problems: the output of the [Checking Status](/release-candidate/usage/checking-status) commands.
- For validator problems: the validator's index or public key.
- For wallet problems: the wallet version (shown on your browser's extensions page), your browser and its version.

::: warning Keep your secrets out of reports
Logs and files can contain secrets. Never post a mnemonic, hex seed, seed file, wallet or keystore password, `Secret Mnemonic Phrases.json`, keystore files, or `jwt.hex`. Validator public keys, addresses and transaction hashes are fine to share.
:::
