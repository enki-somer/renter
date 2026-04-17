# Restore Runner Scheme in Xcode

## Problem
Xcode doesn't show the Runner scheme - only "Create new" option.

## Solution

### Step 1: Close Xcode Completely
- Quit Xcode (Cmd+Q)
- Make sure it's fully closed

### Step 2: Regenerate Flutter Files
```bash
cd /Users/enki/tenant-ios/tenant-app/apps/flutter
flutter clean
flutter pub get
```

### Step 3: Reopen Xcode
```bash
open Runner.xcworkspace
```

### Step 4: Create/Select Runner Scheme

**Option A: If scheme appears**
- Click scheme dropdown (top toolbar)
- Select "Runner"

**Option B: If scheme still missing**
1. Product > Scheme > Manage Schemes...
2. Click "+" button
3. Select "Runner" target
4. Check "Shared" checkbox
5. Click "Close"
6. Select "Runner" from scheme dropdown

**Option C: Use Flutter to run (bypasses Xcode scheme)**
```bash
cd /Users/enki/tenant-ios/tenant-app/apps/flutter
flutter run
```

This will automatically build and run in simulator without needing Xcode scheme.

### Step 5: Verify Scheme is Shared

The scheme file should be at:
`Runner.xcodeproj/xcshareddata/xcschemes/Runner.xcscheme`

If it exists but Xcode doesn't see it, try:
1. Close Xcode
2. Delete: `rm -rf ~/Library/Developer/Xcode/DerivedData/Runner-*`
3. Reopen workspace

## Alternative: Run via Flutter CLI

You don't actually need Xcode scheme to run the app:

```bash
cd /Users/enki/tenant-ios/tenant-app/apps/flutter
flutter run
```

This will:
- Build the app
- Launch simulator
- Install and run the app

No Xcode scheme needed!
