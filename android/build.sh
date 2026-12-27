#!/usr/bin/env bash
# Builds the real app, signed: android/build.sh <key file> <its password> <folder for the result>
# The page must be there already (npm run android:page).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$(realpath -m "$3")"
KEY_FILE="$(realpath "$1")" KEY_PASSWORD="$2" "$HERE/gradlew" -p "$HERE" --console=plain -q assembleRelease
node "$HERE/facts.mjs" "$HERE/app/build/outputs/apk/release" "$OUT"
