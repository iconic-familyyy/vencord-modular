#!/usr/bin/env bash
# Builds Vencord (web) with the ModuleLoader plugin and every module in moduleLoader/modules.
# usage: scripts/build.sh <path-to-a-Vencord-checkout> [owner/repo]
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
VC="$(cd "$1" && pwd)"
REPO="${2:-}"

rm -rf "$VC/src/userplugins/moduleLoader" "$VC/src/userplugins/pbanHelper"
mkdir -p "$VC/src/userplugins"
cp -r "$HERE/moduleLoader" "$VC/src/userplugins/moduleLoader"
rm -rf "$VC/src/userplugins/moduleLoader/dist-modules" "$VC/src/userplugins/moduleLoader/bundledModules.ts"

cd "$VC"
pnpm install --frozen-lockfile
node src/userplugins/moduleLoader/build-modules.mjs   # -> dist-modules/*.module.js + bundledModules.ts
pnpm buildWeb                                         # -> dist/Vencord.user.js, dist/extension-chrome.zip, ...
pnpm build --standalone --disable-updater             # -> dist/patcher.js, preload.js, renderer.js, renderer.css (Discord desktop)
if [ -n "$REPO" ]; then node "$HERE/scripts/patch-userscript.mjs" dist/Vencord.user.js "$REPO"; fi
