#!/usr/bin/env bash
# Runs on the owner's Linux PC. Everything it makes stays in ~/Testing/training-log. Nothing is installed in the system.
#   setup   makes the free Firebase project (setup.mjs)
#   try     opens the app on this PC only, at http://localhost:4173, with the real server, and makes you the owner after you signed in
#   owner   only the last part of that
#   key     makes the key that signs the Android app, in ~/Keys/training-log (once, never replaced), and lets that app sign in
#   close   before the release: nobody can sign in at http://localhost any more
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
  close) tool close ;;
  key)
    KEYS="$HOME/Keys/training-log"
    [ -e "$KEYS/training-log.p12" ] || "$CODE/android/key.sh" "$KEYS" >/dev/null
    prints="$("$CODE/android/key.sh" "$KEYS" show)"
    # Two words on purpose
    # shellcheck disable=SC2086
    (tool android $prints)
    echo "  The key is in $KEYS. Keep that folder, and never send it to anyone"
    echo "RESULT, public: $prints" ;;
  clean) if [ -d "$TOOL_HOME" ]; then tool leave; else echo "RESULT: there was no sign-in on this computer"; fi ;;
  try)
    cd "$CODE"; echo "  Getting the app ready. This takes a minute"; npm ci --silent; npm run --silent build >/dev/null
    node node_modules/vite/bin/vite.js preview --port 4173 --strictPort >/dev/null 2>&1 & app=$!
    trap 'kill "$app" 2>/dev/null || true' EXIT
    sleep 2; kill -0 "$app" 2>/dev/null || { echo "RESULT: NOT DONE. Something else already uses http://localhost:4173"; exit 1; }
    echo; echo "1. Open http://localhost:4173 in your browser and sign in with your own Google account."
    echo "   When it says that your request arrived, come back here."
    until read -rp "2. Press Enter here to become the owner: " && (tool owner); do echo; done
    echo; echo "3. The app opens by itself in half a minute, or tap the big button. Try it."
    read -rp "4. When you are finished, press Enter here to close it: "
    echo "RESULT: closed. Tell Claude what you saw" ;;
  *) echo "Use: setup, try, owner, key, close or clean"; exit 1 ;;
esac
