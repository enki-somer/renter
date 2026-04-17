#!/bin/bash

# Setup script for Homebrew and CocoaPods
# Run this script manually as it requires sudo access

echo "=== Setting up Homebrew PATH ==="
echo 'eval "$(/opt/homebrew/bin/brew shellenv zsh)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv zsh)"

echo ""
echo "=== Fixing Homebrew permissions ==="
sudo chown -R $(whoami) /Users/$(whoami)/Library/Caches/Homebrew /opt/homebrew /opt/homebrew/Cellar /opt/homebrew/Frameworks /opt/homebrew/bin /opt/homebrew/etc /opt/homebrew/etc/bash_completion.d /opt/homebrew/include /opt/homebrew/lib /opt/homebrew/opt /opt/homebrew/sbin /opt/homebrew/share /opt/homebrew/share/doc /opt/homebrew/share/man /opt/homebrew/share/man/man1 /opt/homebrew/share/zsh /opt/homebrew/share/zsh/site-functions /opt/homebrew/var/homebrew/linked /opt/homebrew/var/homebrew/locks

chmod u+w /Users/$(whoami)/Library/Caches/Homebrew /opt/homebrew /opt/homebrew/Cellar /opt/homebrew/Frameworks /opt/homebrew/bin /opt/homebrew/etc /opt/homebrew/etc/bash_completion.d /opt/homebrew/include /opt/homebrew/lib /opt/homebrew/opt /opt/homebrew/sbin /opt/homebrew/share /opt/homebrew/share/doc /opt/homebrew/share/man /opt/homebrew/share/man/man1 /opt/homebrew/share/zsh /opt/homebrew/share/zsh/site-functions /opt/homebrew/var/homebrew/linked /opt/homebrew/var/homebrew/locks

echo ""
echo "=== Installing CocoaPods ==="
brew install cocoapods

if [ $? -eq 0 ]; then
    echo "✓ CocoaPods installed successfully"
    echo ""
    echo "=== Installing iOS dependencies ==="
    cd "$(dirname "$0")"
    pod install
    
    if [ $? -eq 0 ]; then
        echo "✓ Pods installed successfully"
        echo ""
        echo "=== Setup complete! ==="
        echo ""
        echo "You can now open the project in Xcode:"
        echo "  open Runner.xcworkspace"
        echo ""
        echo "Or run from Flutter:"
        echo "  cd ../.."
        echo "  flutter run"
    else
        echo "✗ Failed to install pods"
        echo "Make sure you've run 'flutter pub get' first"
        exit 1
    fi
else
    echo "✗ Failed to install CocoaPods"
    exit 1
fi
