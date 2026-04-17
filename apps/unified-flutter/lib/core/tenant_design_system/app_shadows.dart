import 'package:flutter/material.dart';

/// Elevation-based shadow system for iOS-style depth
class AppShadows {
  AppShadows._();

  // Base shadow opacities
  static const double _lightOpacity = 0.08;
  static const double _mediumOpacity = 0.12;
  static const double _heavyOpacity = 0.16;
  static const double _coloredOpacity = 0.2;

  /// Small elevation shadow - for buttons, small cards
  static List<BoxShadow> small(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return [
      BoxShadow(
        color: Colors.black.withOpacity(isDark ? _lightOpacity * 0.5 : _lightOpacity),
        blurRadius: 12,
        offset: const Offset(0, 4),
        spreadRadius: 0,
      ),
    ];
  }

  /// Medium elevation shadow - for cards, modals
  static List<BoxShadow> medium(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return [
      BoxShadow(
        color: Colors.black.withOpacity(isDark ? _mediumOpacity * 0.5 : _mediumOpacity),
        blurRadius: 24,
        offset: const Offset(0, 8),
        spreadRadius: 0,
      ),
    ];
  }

  /// Large elevation shadow - for bottom sheets, dialogs
  static List<BoxShadow> large(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return [
      BoxShadow(
        color: Colors.black.withOpacity(isDark ? _heavyOpacity * 0.5 : _heavyOpacity),
        blurRadius: 32,
        offset: const Offset(0, 12),
        spreadRadius: 0,
      ),
    ];
  }

  /// Extra large elevation shadow - for floating action buttons
  static List<BoxShadow> xlarge(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return [
      BoxShadow(
        color: Colors.black.withOpacity(isDark ? 0.2 : 0.24),
        blurRadius: 40,
        offset: const Offset(0, 16),
        spreadRadius: 0,
      ),
    ];
  }

  /// Colored shadow for brand-colored components
  static List<BoxShadow> colored(Color color, {double opacity = _coloredOpacity}) {
    return [
      BoxShadow(
        color: color.withOpacity(opacity),
        blurRadius: 8,
        offset: const Offset(0, 3),
        spreadRadius: 0,
      ),
    ];
  }

  /// Colored shadow with larger elevation
  static List<BoxShadow> coloredLarge(Color color, {double opacity = _coloredOpacity}) {
    return [
      BoxShadow(
        color: color.withOpacity(opacity),
        blurRadius: 16,
        offset: const Offset(0, 6),
        spreadRadius: 0,
      ),
    ];
  }

  /// Inner shadow effect (for pressed states)
  static List<BoxShadow> inner(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return [
      BoxShadow(
        color: Colors.black.withOpacity(isDark ? 0.2 : 0.15),
        blurRadius: 8,
        offset: const Offset(0, 2),
        spreadRadius: -2,
      ),
    ];
  }

  /// No shadow
  static List<BoxShadow> none = const [];

  /// iOS-specific subtle shadow
  static List<BoxShadow> ios(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return [
      BoxShadow(
        color: Colors.black.withOpacity(isDark ? 0.02 : 0.04),
        blurRadius: 10,
        offset: const Offset(0, 2),
        spreadRadius: 0,
      ),
    ];
  }
}
