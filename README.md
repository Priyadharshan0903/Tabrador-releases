<p align="center">
  <img src="tabrador.svg" width="96" height="96" alt="Tabrador's logo, a dog" />
</p>

<h1 align="center">Tabrador</h1>

<p align="center">
  A fast, lightweight database viewer for PostgreSQL and MongoDB.<br />
  A native app for Mac and Linux, not a web page in a window.
</p>

<p align="center">
  <a href="https://github.com/Priyadharshan0903/Tabrador-releases/releases/latest"><strong>Download the latest version</strong></a>
</p>

> **An early version.** Try it on a copy of your database first, and keep production read only.

## What it does

- **Browse and edit.** Filter and sort rows, follow linked rows, and edit in place. You review every change before it is saved.
- **Query.** An editor for SQL and for MongoDB's commands, with autocomplete, query plans, history and export to CSV, JSON and Excel.
- **Connect your way.** Directly, or through SSH, Kubernetes, AWS SSM and Docker.
- **Stay safe.** Production opens read only until you unlock it, and columns with private values can be hidden.
- **Ask AI, if you want it.** Use a model of your choice to write queries. Nothing goes to a model unless you connect one.

It works with PostgreSQL 13 and newer and MongoDB 5 and newer. It connects to databases that are already running and never installs one.

## Install on a Mac

You need Apple silicon and macOS 15 or later.

1. Download the `.dmg` from the [latest release](https://github.com/Priyadharshan0903/Tabrador-releases/releases/latest), open it, and drag **Tabrador** into **Applications**.
2. Open Tabrador. macOS refuses at first, because the app isn't signed with an Apple Developer ID or notarized.
3. If you trust the download, open **System Settings > Privacy & Security** and click **Open Anyway**. [Apple explains this step](https://support.apple.com/en-us/102445).

## Install on Linux

You need a 64-bit Intel or AMD computer with a Vulkan driver.

**Ubuntu 24.04, Debian 13 or later:** download the `.deb`, then run this in its folder:

```sh
sudo apt install ./Tabrador-*-linux-x86_64.deb
```

**Other systems with glibc 2.39 or later, such as Fedora 40:** download the `.tar.gz`, then run:

```sh
mkdir -p ~/.local
tar -xzf Tabrador-*-linux-x86_64.tar.gz -C ~/.local --strip-components=1
```

Log out and in again if `tabrador` or its icon doesn't show up.

The Linux version is newer than the Mac one. For now it keeps passwords only until you quit, and its shortcuts use the Super key.

## Update

Tabrador doesn't update itself. **Settings > Check for updates** opens the downloads. Install the new version over the old one, and your connections and settings stay.

## Check a download

Each release has a `SHA256SUMS.txt`. In the folder with your download, run `sha256sum --check --ignore-missing SHA256SUMS.txt` on Linux, or `shasum -a 256` with the file's name on a Mac, and compare.

## Licenses

The licenses of the open source software in Tabrador come with every download: in `Tabrador.app/Contents/Resources` on a Mac and in `share/doc/tabrador` on Linux.
