#!/usr/bin/env bash
# Makes the key that signs the Android app, into the folder given. Only this computer ever sees it.
# Android installs an update only if it is signed with the same key, so it is made once and never replaced.
# What it prints is public: the key's two fingerprints. With "show" it only prints those of the key that is there.
set -euo pipefail
umask 077
DIR="${1:?say in which folder}"
print() { openssl pkcs12 -in "$DIR/training-log.p12" -passin "file:$DIR/for-github.txt" -nokeys -clcerts | openssl x509 -noout -fingerprint "-$1" | cut -d= -f2 | tr -d ':'; }
if [ "${2:-}" = show ]; then echo "$(print sha1) $(print sha256)"; exit; fi
[ ! -e "$DIR/training-log.p12" ] || { echo "RESULT: NOT DONE. There is a key in $DIR already. It was left as it is"; exit 1; }
mkdir -p "$DIR"; chmod 700 "$DIR"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
openssl rand -hex 24 >"$WORK/password"
# 30 years. Android wants the same key for as long as the app lives
openssl req -x509 -newkey rsa:4096 -sha256 -days 10950 -noenc -subj "/CN=Training Log" -keyout "$WORK/key" -out "$WORK/certificate" 2>/dev/null
openssl pkcs12 -export -name training-log -inkey "$WORK/key" -in "$WORK/certificate" -passout "file:$WORK/password" -out "$WORK/training-log.p12"
{ cat "$WORK/password"; base64 -w0 "$WORK/training-log.p12"; echo; } >"$DIR/for-github.txt"
cat >"$DIR/READ-ME.txt" <<T
This folder is the signing key of the Training Log app for Android.
KEEP IT, on this computer and on a USB stick. Without it, nobody can update the app on a phone again.
NEVER send it to anyone, not even in a chat with Claude. Whoever has it can make a false update.
training-log.p12   the key
for-github.txt     its password in the first line, and the key again as text. This is what GitHub needs
T
# Last, so that a run that broke off can be repeated
mv "$WORK/training-log.p12" "$DIR/training-log.p12"
echo "RESULT: the key is in $DIR. Its public fingerprints:"
echo "$(print sha1) $(print sha256)"
