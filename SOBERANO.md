# Sovereign Fork — Turcopoles (`preceptor-os/turcopoles`)

Controlled sovereign fork of [FrigadeHQ/yogurt](https://github.com/FrigadeHQ/yogurt) under the **MIT License**.

The `main` branch is anchored on upstream tag `v0.3.126` (commit `c8240fe9d02d4edf8d50da77e64aee464ad70f91`; reference AppImage SHA-256 `159758a7066e23a674535001378f3e5ba8071c94773858acb247d1f8c0c30761`). Upstream development branches are not mirrored automatically — upstream changes enter strictly by explicit review.

## Turcopoles Identity

This distribution is named **Turcopoles** (the light cavalry of the Order), integrated into the **Preceptor OS** ecosystem. The emblem is the **Beaucéant** (`#13161D`, `#E7EDF4`, `#C81D2A`).

- **Application ID:** `so.turcopoles.app`
- **Linux executable:** `turcopoles` (launcher resolves `turcopoles-bin`)
- **Profile directory:** `Turcopoles` (`TURCOPOLES_USER_DATA` supported; legacy `YOGURT_USER_DATA` / `yogurt.db` migration preserved)
- **Canonical repository & release endpoint:** `https://github.com/preceptor-os/turcopoles`
- **Upstream isolation:** Packaged builds never pull updates from FrigadeHQ. Official releases and update feeds (`latest-linux.yml`, `latest-mac.yml`, `latest.yml`) are served exclusively from `https://github.com/preceptor-os/turcopoles/releases`.

The MIT License and upstream copyright attribution to Frigade are preserved in [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

## Local Sync Helper

`scripts/sync-installed.sh` synchronizes a local checkout (`TURCOPOLES_FORK`, default `$HOME/.local/src/turcopoles`) against `TURCOPOLES_REMOTE` / `TURCOPOLES_BRANCH` (default `origin` / `main`), rebuilds the Linux AppImage only when runtime code changes, and installs it to `TURCOPOLES_INSTALL` (default `$HOME/.local/share/turcopoles`) only while no Turcopoles window is running.
