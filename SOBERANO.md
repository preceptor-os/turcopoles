# Sovereign Fork — Turcopoles (`preceptor-os/turcopoles`)

Controlled sovereign fork of [FrigadeHQ/yogurt](https://github.com/FrigadeHQ/yogurt) under the **MIT License**.

The `main` branch is anchored on upstream tag `v0.3.109` (commit `c04c56a8a9abbaf59c936634066f0123c5e3046e`; reference AppImage SHA-256 `4d6690c7df7853eec4928423d4e7d92f9a55d44079ee63905aaf5ca6698dfcfa`). Upstream development branches are not mirrored automatically — upstream changes enter strictly by explicit review.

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
