#!/usr/bin/env bash
set -euo pipefail

PREVIOUS_APK="previous-release/app-release.apk"
CURRENT_APK="android/app/build/outputs/apk/release/app-release.apk"
PACKAGE="ir.khoms.app"

test -s "$PREVIOUS_APK"
test -s "$CURRENT_APK"

adb install "$PREVIOUS_APK"
adb shell dumpsys package "$PACKAGE" | grep -F 'versionName=2.38.87'

adb install -r "$CURRENT_APK"
adb shell am start -W -n "$PACKAGE/.MainActivity"
adb shell dumpsys package "$PACKAGE" | grep -F 'versionName=2.38.177'

sleep 10
APP_PID="$(adb shell pidof "$PACKAGE" | tr -d '\r' | tr -d ' ')"
if [[ -z "$APP_PID" ]]; then
  APP_PID="$(adb shell ps -A | awk -v pkg="$PACKAGE" '$NF == pkg { print $2; exit }' | tr -d '\r')"
fi

if [[ -z "$APP_PID" ]]; then
  adb logcat -d -t 2500 > /tmp/khoms-logcat.txt
  tail -n 250 /tmp/khoms-logcat.txt
  echo "Application process did not stay alive after launch" >&2
  exit 1
fi

adb logcat -d --pid="$APP_PID" -t 2500 > /tmp/khoms-logcat.txt
if grep -E 'FATAL EXCEPTION|Fatal signal' /tmp/khoms-logcat.txt; then
  echo "Fatal application error detected in logcat" >&2
  exit 1
fi
adb shell ps -A | grep -F "$PACKAGE"
echo "Android upgrade/install/launch smoke test: PASS"
