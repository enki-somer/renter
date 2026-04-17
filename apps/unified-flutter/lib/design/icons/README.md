# Centralized Icon System

This directory contains the centralized icon management system for the Flutter app.

## Overview

The icon system provides a single source of truth for all icons in the app. Icons are defined semantically (by meaning) rather than by appearance, allowing you to change the entire icon pack globally without editing UI code.

## Architecture

- **`app_icon.dart`**: Defines semantic icon enum (`AppIcon`) with all available icons
- **`icon_config.dart`**: Configuration singleton (`IconConfig`) for global icon settings
- **`icon_registry.dart`**: Maps semantic icons to actual `IconData` for each provider
- **`app_icon_widget.dart`**: Public widget (`AppIconWidget`) for rendering icons

## How to Change Icons Globally

### Change Icon Pack

To change the icon pack for the entire app:

1. Open `lib/design/icons/icon_config.dart`
2. Modify `IconConfig.instance.iconProvider`:
   ```dart
   IconConfig.instance.iconProvider = IconProvider.materialSymbols; // Modern Material (recommended)
   IconConfig.instance.iconProvider = IconProvider.cupertino;        // iOS native
   IconConfig.instance.iconProvider = IconProvider.material;         // Classic Material
   ```

All icons across the app will update automatically.

### Force Platform Style

To force a specific platform style regardless of device:

```dart
IconConfig.instance.platformMode = PlatformMode.forceIOS;      // Force iOS style
IconConfig.instance.platformMode = PlatformMode.forceAndroid;   // Force Android style
IconConfig.instance.platformMode = PlatformMode.automatic;     // Auto-detect (default)
```

### Adjust Icon Size

```dart
IconConfig.instance.defaultSize = 24.0;  // Default icon size
IconConfig.instance.sizeScale = 1.0;     // Size multiplier
```

## Usage in Code

### Basic Usage

```dart
import 'package:tenant_app/design/icons/app_icon.dart';
import 'package:tenant_app/design/icons/app_icon_widget.dart';

// Simple icon
AppIconWidget(AppIcon.home)

// With custom size and color
AppIconWidget(
  AppIcon.settings,
  size: 32,
  color: Colors.blue,
)

// With accessibility label
AppIconWidget(
  AppIcon.search,
  semanticLabel: 'Search',
)
```

### In IconButton

```dart
IconButton(
  icon: AppIconWidget(AppIcon.close),
  onPressed: () {},
)
```

### In PlatformIconButton

```dart
PlatformIconButton(
  icon: AppIcon.share,
  onPressed: () {},
)
```

## Available Icons

See `app_icon.dart` for the complete list of semantic icons. Icons are organized by category:

- **Navigation**: `home`, `buildings`, `receipts`, `expenses`, `activity`, `insurances`, `overview`
- **Actions**: `add`, `edit`, `delete`, `save`, `cancel`, `share`, `print`, `close`, `back`, `forward`, `more`
- **Content**: `wallet`, `money`, `calendar`, `person`, `notifications`, `settings`, `search`, `filter`, `info`, `error`
- **Status**: `check`, `checkCircle`, `warning`
- **UI Controls**: `expandMore`, `expandLess`, `chevronLeft`, `chevronRight`, `arrowDown`, `arrowUp`

## Adding New Icons

1. Add the semantic icon to `AppIcon` enum in `app_icon.dart`
2. Add mappings for all providers in `icon_registry.dart`:
   - `_materialIcons`
   - `_cupertinoIcons`
   - `_materialSymbolsIcons`
3. Use the new icon: `AppIconWidget(AppIcon.yourNewIcon)`

## Future Enhancements

- Remote config integration for dynamic icon pack switching
- Custom icon packs (SVG-based)
- Icon animation support
- Icon size presets (small, medium, large, xlarge)
