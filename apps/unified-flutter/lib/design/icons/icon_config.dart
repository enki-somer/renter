import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'dart:io';

/// Icon provider types available in the app.
enum IconProvider {
  /// Material Design icons (classic)
  material,
  
  /// Material Symbols (modern, recommended)
  materialSymbols,
  
  /// Cupertino icons (iOS native feel)
  cupertino,
}

/// Platform mode for icon selection.
enum PlatformMode {
  /// Automatically detect platform and use appropriate icons
  automatic,
  
  /// Force iOS style icons regardless of platform
  forceIOS,
  
  /// Force Android/Material style icons regardless of platform
  forceAndroid,
}

/// Icon style variants (for Material Symbols).
enum IconStyle {
  /// Outlined style
  outline,
  
  /// Filled style
  filled,
  
  /// Rounded style
  rounded,
}

/// Centralized icon configuration.
/// 
/// HOW TO CHANGE ICONS GLOBALLY:
/// 
/// To change the icon pack for the entire app:
/// 1. Modify IconConfig.instance.iconProvider below
///    - IconProvider.materialSymbols (modern Material - recommended)
///    - IconProvider.cupertino (iOS native)
///    - IconProvider.material (classic Material)
/// 
/// To force a platform style:
/// - IconConfig.instance.platformMode = PlatformMode.forceIOS
/// - IconConfig.instance.platformMode = PlatformMode.forceAndroid
/// - IconConfig.instance.platformMode = PlatformMode.automatic (default)
/// 
/// All icons will update automatically without editing UI code.
/// 
/// Future: This can be connected to remote config for dynamic switching.
class IconConfig {
  /// Singleton instance
  static final IconConfig instance = IconConfig._();
  
  IconConfig._();
  
  /// Current icon provider
  /// Change this value to switch icon pack globally
  IconProvider iconProvider = IconProvider.materialSymbols;
  
  /// Platform mode for icon selection
  PlatformMode platformMode = PlatformMode.automatic;
  
  /// Icon style (for Material Symbols)
  IconStyle style = IconStyle.outline;
  
  /// Default icon size
  double defaultSize = 24.0;
  
  /// Size scale multiplier
  double sizeScale = 1.0;
  
  /// Resolves the actual icon provider based on platform and configuration.
  /// 
  /// Returns the provider that should be used for rendering icons.
  IconProvider resolveProvider(BuildContext? context) {
    // If platform mode is forced, use that
    if (platformMode == PlatformMode.forceIOS) {
      return IconProvider.cupertino;
    }
    if (platformMode == PlatformMode.forceAndroid) {
      return IconProvider.materialSymbols;
    }
    
    // Automatic mode: detect platform
    if (platformMode == PlatformMode.automatic) {
      // Use Theme.of(context) if available, otherwise fallback to Platform
      if (context != null) {
        final platform = Theme.of(context).platform;
        if (platform == TargetPlatform.iOS || platform == TargetPlatform.macOS) {
          return IconProvider.cupertino;
        }
      } else {
        if (Platform.isIOS || Platform.isMacOS) {
          return IconProvider.cupertino;
        }
      }
    }
    
    // Default to configured provider (Material Symbols for Android/other)
    return iconProvider;
  }
}
