#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p JustRight.app/Contents/MacOS JustRight.app/Contents/Resources
cp desktop/Info.plist JustRight.app/Contents/Info.plist
cp desktop/Studio.icns JustRight.app/Contents/Resources/Studio.icns
swiftc -target arm64-apple-macos13.0 -O desktop/main.swift -o JustRight.app/Contents/MacOS/JustRight
codesign --force --sign - JustRight.app
