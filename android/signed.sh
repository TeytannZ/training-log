#!/usr/bin/env bash
# Fails unless the app is signed with the key of this SHA-256 fingerprint: android/signed.sh <apk> <fingerprint>
set -euo pipefail
WANTED="$(tr -d ':[:space:]' <<<"$2" | tr '[:upper:]' '[:lower:]')"
TOOL="$(find "$ANDROID_HOME/build-tools" -name apksigner | sort -V | tail -1)"
FOUND="$("$TOOL" verify --print-certs "$1" | sed -n 's/.*certificate SHA-256 digest: //p' | sort -u)"
[ -n "$WANTED" ] && [ "$FOUND" = "$WANTED" ] && echo "Signed with our key" || { echo "Signed with another key: $FOUND"; exit 1; }
