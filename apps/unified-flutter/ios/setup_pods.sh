#!/bin/bash

# Setup script for iOS CocoaPods installation
# This script installs CocoaPods compatible with Ruby 2.6

echo "Installing CocoaPods 1.11.3 (compatible with Ruby 2.6)..."
sudo gem install cocoapods -v 1.11.3

if [ $? -eq 0 ]; then
    echo "✓ CocoaPods installed successfully"
    echo ""
    echo "Installing iOS dependencies..."
    pod install
    
    if [ $? -eq 0 ]; then
        echo "✓ Pods installed successfully"
        echo ""
        echo "You can now open the project in Xcode:"
        echo "  open Runner.xcworkspace"
    else
        echo "✗ Failed to install pods"
        exit 1
    fi
else
    echo "✗ Failed to install CocoaPods"
    echo ""
    echo "Alternative: Install Homebrew first, then install CocoaPods via Homebrew:"
    echo "  /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo "  brew install cocoapods"
    exit 1
fi
