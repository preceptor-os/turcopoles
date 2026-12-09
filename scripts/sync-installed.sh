#!/bin/bash
# Synchronizes the local Turcopoles AppImage with the configured sovereign remote/branch.
# Never pulls from FrigadeHQ. Never replaces the AppImage while the application is open.
set -euo pipefail

FORK="${TURCOPOLES_FORK:-${HOME}/.local/src/turcopoles}"
INSTALL="${TURCOPOLES_INSTALL:-${HOME}/.local/share/turcopoles}"
REMOTE="${TURCOPOLES_REMOTE:-origin}"
BRANCH="${TURCOPOLES_BRANCH:-main}"
STAMP="${INSTALL}/.installed-commit"
PENDING="${INSTALL}/.pending-commit"
APPIMAGE="${INSTALL}/Turcopoles-linux-x86_64.AppImage"
LOCK="${INSTALL}/.sync.lock"

mkdir -p "$INSTALL"
exec 9>"$LOCK"
if ! flock -n 9; then
  echo "sync already in progress"
  exit 0
fi

cd "$FORK"
unset CARGO_TARGET_DIR

echo "$(date -Is) fetching ${REMOTE}/${BRANCH}"
git fetch "$REMOTE" "$BRANCH"

if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "local working tree has uncommitted changes; skipping sync"
  exit 0
fi

local_head="$(git rev-parse HEAD)"
remote_head="$(git rev-parse "${REMOTE}/${BRANCH}")"

if [[ "$local_head" != "$remote_head" ]]; then
  if git merge-base --is-ancestor "$local_head" "$remote_head"; then
    git merge --ff-only "${REMOTE}/${BRANCH}"
    local_head="$(git rev-parse HEAD)"
  elif git merge-base --is-ancestor "$remote_head" "$local_head"; then
    echo "local commits are ahead of ${REMOTE}/${BRANCH}; keeping currently published build"
    exit 0
  else
    echo "local branch diverged from ${REMOTE}/${BRANCH}; refusing automatic merge" >&2
    exit 1
  fi
fi

installed="$(cat "$STAMP" 2>/dev/null || true)"
if [[ "$local_head" == "$installed" ]]; then
  echo "installed AppImage already matches $local_head"
  exit 0
fi

packaged_changed=0
if [[ -z "$installed" ]]; then
  packaged_changed=1
elif git -C "$FORK" diff --name-only "$installed" "$local_head" | grep -qE '^(app/(src|resources|native|build|scripts)/|app/package.json|app/electron-builder.yml|packages/|package.json|pnpm-lock.yaml)'; then
  packaged_changed=1
fi
if [[ "$packaged_changed" == 0 ]]; then
  printf '%s\n' "$local_head" > "$STAMP"
  rm -f "$PENDING"
  echo "no packaged runtime files changed; keeping current AppImage for $local_head"
  exit 0
fi

if pgrep -f -- "${APPIMAGE}" >/dev/null 2>&1; then
  printf '%s\n' "$local_head" > "$PENDING"
  echo "Turcopoles is currently running; deferring $local_head until window closes"
  exit 0
fi

cd "$FORK/app"
need_native=0
if [[ ! -x resources/bin/turcopoles-audio || ! -x resources/bin/turcopoles-system || ! -x resources/bin/turcopoles-mcp || ! -e resources/bin/libturcopoles-bigalloc.so ]]; then
  need_native=1
elif [[ -n "$installed" ]] && git -C "$FORK" diff --name-only "$installed" "$local_head" | grep -qE '^(app/native/|app/scripts/native)'; then
  need_native=1
elif [[ -z "$installed" ]]; then
  need_native=1
fi
if [[ "$need_native" == 1 ]]; then
  echo "rebuilding native helpers"
  TURCOPOLES_NO_WHISPER=1 node scripts/native.mjs
fi
echo "packaging $local_head"
../node_modules/.bin/electron-vite build
../node_modules/.bin/electron-builder --linux AppImage --publish never
cp -f dist/Turcopoles-linux-x86_64.AppImage "${APPIMAGE}.next"
mv -f "${APPIMAGE}.next" "$APPIMAGE"
printf '%s\n' "$local_head" > "$STAMP"
rm -f "$PENDING"
echo "installed $local_head"
