import 'package:flutter/material.dart';

/// Extended color palette and gradient utilities
class AppColors {
  AppColors._();

  // Semantic colors (iOS-style)
  static const Color success = Color(0xFF34C759);
  static const Color warning = Color(0xFFFF9500);
  static const Color error = Color(0xFFFF3B30);
  static const Color info = Color(0xFF007AFF);

  // Extended palette
  static const Color blue = Color(0xFF007AFF);
  static const Color green = Color(0xFF34C759);
  static const Color indigo = Color(0xFF5856D6);
  static const Color orange = Color(0xFFFF9500);
  static const Color pink = Color(0xFFFF2D55);
  static const Color purple = Color(0xFFAF52DE);
  static const Color red = Color(0xFFFF3B30);
  static const Color teal = Color(0xFF5AC8FA);
  static const Color yellow = Color(0xFFFFCC00);

  // Neutral colors
  static const Color black = Color(0xFF000000);
  static const Color white = Color(0xFFFFFFFF);
  static const Color gray = Color(0xFF8E8E93);
  static const Color grayLight = Color(0xFFC7C7CC);
  static const Color grayDark = Color(0xFF636366);

  // Gradient builders

  /// Primary gradient with 3-stop system (lighter → base → darker)
  static LinearGradient primaryGradient(Color base) {
    return LinearGradient(
      begin: Alignment.topLeft,
      end: Alignment.bottomRight,
      colors: [
        Color.lerp(base, Colors.white, 0.3)!,
        base,
        _darken(base, 0.2),
      ],
      stops: const [0.0, 0.5, 1.0],
    );
  }

  /// Card gradient with adjustable opacity (subtle background)
  static LinearGradient cardGradient(
    Color base, {
    double opacity = 0.1,
  }) {
    // Clamp opacity to ensure it never exceeds 1.0 when multiplied
    final clampedOpacity = opacity.clamp(0.0, 0.555); // 0.555 * 1.8 = 0.999
    return LinearGradient(
      begin: Alignment.topLeft,
      end: Alignment.bottomRight,
      colors: [
        base.withOpacity((clampedOpacity * 1.8).clamp(0.0, 1.0)),
        base.withOpacity(clampedOpacity.clamp(0.0, 1.0)),
        base.withOpacity((clampedOpacity * 0.5).clamp(0.0, 1.0)),
      ],
      stops: const [0.0, 0.5, 1.0],
    );
  }

  /// Shimmer gradient for loading states
  static LinearGradient shimmerGradient({
    required Color baseColor,
    required Color highlightColor,
  }) {
    return LinearGradient(
      begin: Alignment.centerLeft,
      end: Alignment.centerRight,
      colors: [
        baseColor,
        highlightColor,
        baseColor,
      ],
      stops: const [0.0, 0.5, 1.0],
    );
  }

  /// Glass morphism colors for blur effects
  static Color glassMorphismLight(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return isDark
        ? Colors.white.withOpacity(0.15)
        : Colors.white.withOpacity(0.2);
  }

  static Color glassMorphismDark(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return isDark
        ? Colors.black.withOpacity(0.3)
        : Colors.black.withOpacity(0.1);
  }

  /// Status colors with opacity
  static Color successLight = success.withOpacity(0.15);
  static Color warningLight = warning.withOpacity(0.15);
  static Color errorLight = error.withOpacity(0.15);
  static Color infoLight = info.withOpacity(0.15);

  // Helper methods

  /// Darken a color by a percentage
  static Color _darken(Color color, double amount) {
    assert(amount >= 0 && amount <= 1);
    final hsl = HSLColor.fromColor(color);
    final hslDark = hsl.withLightness((hsl.lightness - amount).clamp(0.0, 1.0));
    return hslDark.toColor();
  }

  /// Lighten a color by a percentage
  static Color lighten(Color color, double amount) {
    assert(amount >= 0 && amount <= 1);
    final hsl = HSLColor.fromColor(color);
    final hslLight = hsl.withLightness((hsl.lightness + amount).clamp(0.0, 1.0));
    return hslLight.toColor();
  }

  /// Get color with opacity
  static Color withOpacity(Color color, double opacity) {
    return color.withOpacity(opacity);
  }

  /// Surface color helper (theme-aware)
  static Color surface(BuildContext context) {
    return Theme.of(context).colorScheme.surface;
  }

  /// Background color helper (theme-aware)
  static Color background(BuildContext context) {
    return Theme.of(context).scaffoldBackgroundColor;
  }

  /// Primary color helper (theme-aware)
  static Color primary(BuildContext context) {
    return Theme.of(context).primaryColor;
  }

  /// Text color helper (theme-aware)
  static Color text(BuildContext context) {
    return Theme.of(context).textTheme.bodyLarge?.color ?? Colors.black;
  }
}
