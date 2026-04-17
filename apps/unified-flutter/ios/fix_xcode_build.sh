#!/bin/bash

# Fix Xcode build issues by cleaning and rebuilding

echo "=== Setting up environment ==="
eval "$(/opt/homebrew/bin/brew shellenv zsh)"
export LC_ALL=en_US.UTF-8
export LANG=en_US.UTF-8

cd "$(dirname "$0")"

echo ""
echo "=== Cleaning Flutter build ==="
cd ..
flutter clean

echo ""
echo "=== Getting Flutter dependencies ==="
flutter pub get

echo ""
echo "=== Cleaning CocoaPods ==="
cd ios
rm -rf Pods Podfile.lock

echo ""
echo "=== Reinstalling CocoaPods dependencies ==="
pod install

echo ""
echo "=== Verifying files exist ==="
if [ -f "Pods/Target Support Files/Pods-Runner/Pods-Runner-frameworks.sh" ]; then
    echo "✓ Pods-Runner-frameworks.sh exists"
else
    echo "✗ Pods-Runner-frameworks.sh missing"
fi

if [ -f "Pods/Target Support Files/Pods-Runner/Pods-Runner-resources.sh" ]; then
    echo "✓ Pods-Runner-resources.sh exists"
else
    echo "✗ Pods-Runner-resources.sh missing"
fi

echo ""
echo "=== Fix complete! ==="
echo ""
echo "Next steps:"
echo "1. Close Xcode if it's open"
echo "2. Open the workspace:"
echo "   open Runner.xcworkspace"
echo "3. Clean build folder in Xcode: Product > Clean Build Folder (Shift+Cmd+K)"
echo "4. Try building again: Product > Build (Cmd+B)"
