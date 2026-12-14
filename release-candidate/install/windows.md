---
layout: doc
outline: deep
title: "Windows Install"
description: "This page contains instructions for installing QRL 2.0 RC1 on Windows."

---


# {{ $frontmatter.title}}

{{ $frontmatter.description}}

::: info NOTES
Tested with Go 1.26.12 and MinGW-w64 GCC on Windows 11 x64 (on a PC and in a Hyper-V VM), and on Windows 11 24H2 ARM64 with amd64 builds running under x64 emulation.
You can build under WSL for Windows if you wish: follow the [Linux instructions](/release-candidate/install/linux).
:::

## Install prerequisites

- [Git for Windows](https://git-scm.com/download/win)
- [Golang for Windows](https://golang.org/dl/) 1.26: `1.26.5` or a later 1.26.x release (required by both `go-qrl` and `qrysm`). Go 1.27 isn't supported yet, as `qrysm` doesn't build with it. If the download page's featured version is 1.27 or newer, choose a 1.26.x installer from the stable versions listed further down.
- A GCC compiler: `choco install mingw` if using the [Chocolatey](https://chocolatey.org/) package manager, [TDM-GCC](https://jmeubank.github.io/tdm-gcc/) or see [MinGW-w64](https://www.mingw-w64.org/) for more options. Install it to a folder without spaces in its path, such as `C:\mingw64`: the build fails if the GCC folder has a space in it (see [Troubleshooting](#troubleshooting)). If you install GCC from a zip file, add its `bin` folder (for example `C:\mingw64\bin`) to your `PATH`, then open a new Command Prompt.

Zip packages work as well as installers: in testing, the Go `.zip` extracted to `C:\go`, a [WinLibs](https://winlibs.com/) GCC zip extracted to `C:\mingw64` and MinGit (Git for Windows' zip) extracted to `C:\MinGit` built everything, with `C:\go\bin;C:\mingw64\bin;C:\MinGit\cmd` added to `PATH`.

## Check the toolchain

Run the commands on this page in Command Prompt. Check that Go and GCC are installed and that Go can use GCC:

```cmd
go version
gcc --version
go env CGO_ENABLED
```

`go version` should show `go1.26.` followed by `5` or later, `gcc --version` should print the GCC version, and `go env CGO_ENABLED` must print `1`. If it prints `0`, Go can't find GCC: check that GCC's `bin` folder is on your `PATH` and open a new Command Prompt.

## Setup the environment

Make your QRL 2.0 directory. This is where the QRL 2.0 RC1 repos, binaries, and data will be held. This guide uses `C:\qrl-rc1`; if you use another folder, remember it, as the [Running](/release-candidate/running/windows) page runs everything from it.

```cmd
mkdir C:\qrl-rc1
cd /d C:\qrl-rc1
```

Clone the go-qrl and qrysm GitHub repositories inside of the `qrl-rc1` directory, which we'll build from.

```cmd
git clone https://github.com/theQRL/go-qrl.git
git clone https://github.com/theQRL/qrysm.git
```

## Build QRL 2.0 binaries

### gqrl (Execution Layer)

gqrl is the official Golang execution layer implementation of the QRL 2.0 protocol.

```cmd
cd go-qrl
go build -o ..\gqrl.exe .\cmd\gqrl
cd ..
```

### Qrysm (Consensus Engine)

Qrysm is a Golang implementation of the QRL 2.0 Consensus specification, developed by The QRL and based on the Prysmatic Labs implementation of the Eth2 consensus specification.

```cmd
cd qrysm
go build -o ..\qrysmctl.exe .\cmd\qrysmctl
go build -o ..\beacon-chain.exe .\cmd\beacon-chain
go build -o ..\validator.exe .\cmd\validator
cd ..
```

### Check the build

The first build downloads Go modules and prints many `go: downloading` lines. Each `go build` returns to the prompt without a message when it succeeds. With a fast connection on a 16-core machine, all four builds took about 4 minutes; expect longer on smaller machines.

Check that the four programs are there and that `gqrl.exe` runs:

```cmd
dir *.exe
gqrl.exe version
```

You should see `gqrl.exe`, `qrysmctl.exe`, `beacon-chain.exe` and `validator.exe`, and `gqrl.exe version` should show `Version: 0.4.0-rc.1`.

## Next steps

After building the binaries, you'll want to run them, so head to our [Running](/release-candidate/running/windows) page.

## Troubleshooting

While the instructions above are tested on fresh OS installs, there will be a variety of system configurations that may cause issues.

### `ld.exe: cannot find ...` when building

```
ld.exe: cannot find C:/Program: No such file or directory
collect2.exe: error: ld returned 1 exit status
```

GCC is installed in a folder whose path contains a space. The build needs GCC's linker, which can't handle spaces in GCC's own install path. Move or reinstall GCC to a folder without spaces, such as `C:\mingw64`, update your `PATH`, and build again. Mapping the folder to a drive letter with `subst` doesn't help. The `qrl-rc1` folder itself can have spaces in its path.

### `C compiler "gcc" not found` or `cgo` errors when building

Go can't find GCC, so `go env CGO_ENABLED` prints `0`. Add GCC's `bin` folder to your `PATH` (installing from a zip file doesn't do this), open a new Command Prompt and check again with `gcc --version` and `go env CGO_ENABLED` (see [Check the toolchain](#check-the-toolchain)).

### `git clone` fails with `RPC failed` or `early EOF`

```
error: RPC failed; curl 56 Recv failure: Connection was reset
fatal: early EOF
```

The connection to GitHub was interrupted. Delete the partly cloned folder if one was created, then run the same `git clone` command again.

### `--version` shows `Qrysm/Unknown/Local build`

This is expected: `beacon-chain.exe --version` and `validator.exe --version` only show a version when the build sets one, and the `go build` commands above don't. To see which `qrysm` commit you built, run `git -C qrysm log -1` from your `qrl-rc1` directory. `gqrl.exe version` isn't affected.

If you encounter any other problems (or the solutions don't work for you), please [open an issue](https://github.com/theQRL/test-zond/issues).
