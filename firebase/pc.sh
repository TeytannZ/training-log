#!/usr/bin/env bash
# Runs on the owner's Linux PC. Everything it makes stays in ~/Testing/training-log. Nothing is installed in the system.
#   setup   makes the free Firebase project (setup.mjs)
#   try     opens the app on this PC only, at http://localhost:4173, with the real server
#   owner   makes you the owner, after you signed in to the app once
#   clean   signs this PC out of Google's tool. The folder is then deleted by the block that called this
set -euo pipefail
ROOT="$HOME/Testing/training-log"
CODE="$(cd "$(dirname "$0")/.." && pwd)"
[ "$CODE" = "$ROOT/code" ] || { echo "RESULT: NOT DONE. This must be in $ROOT/code"; exit 1; }
export npm_config_cache="$ROOT/npm-cache" TOOL_HOME="$ROOT/google-tool" npm_config_update_notifier=false npm_config_fund=false npm_config_audit=false
NODE=v24.24.0
fits() { command -v node >/dev/null && command -v npm >/dev/null && node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)'; }
if ! fits; then
  export PATH="$ROOT/node/bin:$PATH"
  if ! fits; then
    case "$(uname -m)" in x86_64) cpu=x64 ;; aarch64) cpu=arm64 ;; *) echo "RESULT: NOT DONE. Unknown processor"; exit 1 ;; esac
    file="node-$NODE-linux-$cpu.tar.xz"
    echo "  Downloading Node from nodejs.org, only into this folder"
    curl -fsSL "https://nodejs.org/dist/$NODE/$file" -o "$ROOT/$file"
    curl -fsSL "https://nodejs.org/dist/$NODE/SHASUMS256.txt" | grep " $file\$" | (cd "$ROOT" && sha256sum --check --quiet)
    mkdir -p "$ROOT/node" && tar xJf "$ROOT/$file" -C "$ROOT/node" --strip-components=1 && rm "$ROOT/$file"
  fi
fi
tool() { cd "$CODE/firebase"; [ -f node_modules/.package-lock.json ] || { echo "  Getting Google's tool. This takes a few minutes"; npm ci --silent; }; node setup.mjs "$@"; }
case "${1:-}" in
  setup) tool ;;
  owner) tool owner ;;
  clean) [ -d "$TOOL_HOME" ] && tool leave || echo "  There was no sign-in" ;;
  try)
    cd "$CODE"; echo "  Getting the app ready. This takes a minute"; npm ci --silent; npm run --silent build >/dev/null
    echo; echo "RESULT: open http://localhost:4173 in your browser. Press Ctrl+C here to stop."
    npx vite preview --port 4173 --strictPort >/dev/null ;;
  *) echo "Use: setup, try, owner or clean"; exit 1 ;;
esac
