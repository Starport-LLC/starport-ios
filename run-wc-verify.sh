#!/usr/bin/env bash
# run-wc-verify.sh — install the freshly built APK on the Android emulator and
# run the WalletConnect on-device verification over CDP.
#
#   ./run-wc-verify.sh
#
# Prereq: emulator "starport_test" running; APK already built (npm run apk).
set -euo pipefail
cd "$(dirname "$0")"

export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export ANDROID_HOME=/opt/android-sdk
export ANDROID_SDK_ROOT=/opt/android-sdk
ADB="$ANDROID_HOME/platform-tools/adb"
APK="android/app/build/outputs/apk/debug/app-debug.apk"

echo "==> installing $APK"
"$ADB" install -r "$APK" >/dev/null

echo "==> clearing app data (fresh wallet state)"
"$ADB" shell pm clear io.starport.mobile >/dev/null || true

echo "==> launching"
"$ADB" shell am start -n io.starport.mobile/.MainActivity >/dev/null
sleep 6

PID="$("$ADB" shell pidof io.starport.mobile | tr -d '\r')"
echo "==> app pid $PID"
"$ADB" forward tcp:9222 "localabstract:webview_devtools_remote_${PID}" >/dev/null
sleep 3

echo "==> running CDP verification"
node test/wc-emulator-verify.mjs
