#!/usr/bin/env bash
# Starts a made-up phone on one of GitHub's machines. Only Google's own tools.
set -euo pipefail
LEVEL="${1:-36}"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules >/dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
IMAGE="system-images;android-$LEVEL;google_apis;x86_64"
yes | sdkmanager --install platform-tools emulator "$IMAGE" >/dev/null 2>&1 || sdkmanager --install platform-tools emulator "$IMAGE"
echo no | avdmanager create avd --force -n phone -k "$IMAGE" -d pixel_6 >/dev/null
nohup emulator -avd phone -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 >emulator.log 2>&1 &
timeout 240 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done'
adb root >/dev/null; adb wait-for-device
for s in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global $s 0; done
adb shell settings put system user_rotation 0
adb shell getprop ro.build.version.release
