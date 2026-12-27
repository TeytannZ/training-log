#!/usr/bin/env bash
# Starts a made-up phone on one of GitHub's machines. Only Google's own tools.
set -euo pipefail
LEVEL="${1:-36}"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
# Its two tools don't agree by themselves on where phones are kept
export ANDROID_AVD_HOME="$HOME/.android/avd"; mkdir -p "$ANDROID_AVD_HOME"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules >/dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
IMAGE="system-images;android-$LEVEL;google_apis;x86_64"
sdkmanager --install platform-tools emulator "$IMAGE" < <(yes 2>/dev/null) >sdk.log 2>&1 || { tail -20 sdk.log; exit 1; }
echo no | avdmanager create avd --force -n phone -k "$IMAGE" -d pixel_6 >/dev/null
nohup emulator -avd phone -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 >emulator.log 2>&1 &
PHONE=$!
ready() { [ "$(timeout 10 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; }
for _ in $(seq 120); do
  ready && break
  kill -0 "$PHONE" 2>/dev/null || break
  sleep 2
done
ready || { echo "The phone did not start:"; tail -40 emulator.log; exit 1; }
# Right after the start the connection may break once or twice
for _ in $(seq 10); do adb root >/dev/null 2>&1 && adb wait-for-device && [ "$(adb shell id -u | tr -d '\r')" = 0 ] && break; sleep 3; done
for s in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global $s 0; done
adb shell settings put system user_rotation 0
adb shell getprop ro.build.version.release
