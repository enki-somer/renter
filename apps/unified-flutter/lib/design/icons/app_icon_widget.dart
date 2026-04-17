import 'package:flutter/material.dart';
import 'app_icon.dart';
import 'icon_config.dart';
import 'icon_registry.dart';

/// Centralized icon widget that renders icons based on semantic AppIcon.
/// 
/// This is the ONLY widget that should be used for displaying icons in the app.
/// It automatically resolves the correct icon provider based on platform and config,
/// applies theme colors, and handles sizing.
/// 
/// Example:
/// ```dart
/// AppIconWidget(AppIcon.home)
/// AppIconWidget(AppIcon.settings, size: 32, color: Colors.blue)
/// ```
class AppIconWidget extends StatelessWidget {
  /// Semantic icon key
  final AppIcon icon;
  
  /// Icon size (defaults to IconConfig.defaultSize)
  final double? size;
  
  /// Icon color (defaults to Theme.iconTheme.color)
  final Color? color;
  
  /// Semantic label for accessibility
  final String? semanticLabel;
  
  const AppIconWidget(
    this.icon, {
    super.key,
    this.size,
    this.color,
    this.semanticLabel,
  });
  
  @override
  Widget build(BuildContext context) {
    final config = IconConfig.instance;
    final provider = config.resolveProvider(context);
    final iconData = IconRegistry.getIcon(icon, provider);
    
    final effectiveSize = (size ?? config.defaultSize) * config.sizeScale;
    final theme = Theme.of(context);
    final effectiveColor = color ?? theme.iconTheme.color;
    
    final iconWidget = Icon(
      iconData,
      size: effectiveSize,
      color: effectiveColor,
    );
    
    // Wrap in Semantics if label provided
    if (semanticLabel != null) {
      return Semantics(
        label: semanticLabel,
        child: iconWidget,
      );
    }
    
    return iconWidget;
  }
}
