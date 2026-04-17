import 'package:flutter/material.dart';

/// Elevation 0–5. Layered ambient + key light shadows. Light from top-left.
abstract final class AppElevation {
  static const double level0 = 0;
  static const double level1 = 1;
  static const double level2 = 2;
  static const double level3 = 4;
  static const double level4 = 8;
  static const double level5 = 12;

  static List<BoxShadow> shadow(int level, {Color? color}) {
    final c = color ?? const Color(0x1A000000);
    switch (level) {
      case 0:
        return const [];
      case 1:
        return [
          const BoxShadow(color: Color(0x0A000000), blurRadius: 2, offset: Offset(0, 1)),
          BoxShadow(color: c, blurRadius: 4, offset: const Offset(0, 2)),
        ];
      case 2:
        return [
          const BoxShadow(color: Color(0x0C000000), blurRadius: 4, offset: Offset(0, 2)),
          BoxShadow(color: c, blurRadius: 8, offset: const Offset(0, 4)),
        ];
      case 3:
        return [
          const BoxShadow(color: Color(0x0D000000), blurRadius: 8, offset: Offset(0, 4)),
          BoxShadow(color: c, blurRadius: 16, offset: const Offset(0, 8)),
        ];
      case 4:
        return [
          const BoxShadow(color: Color(0x0E000000), blurRadius: 12, offset: Offset(0, 6)),
          BoxShadow(color: c, blurRadius: 24, offset: const Offset(0, 12)),
        ];
      case 5:
        return [
          const BoxShadow(color: Color(0x10000000), blurRadius: 16, offset: Offset(0, 8)),
          BoxShadow(color: c, blurRadius: 32, offset: const Offset(0, 20)),
        ];
      default:
        return shadow(2, color: color);
    }
  }

  /// Colored glow for primary/danger card semantics.
  static List<BoxShadow> coloredShadow(Color base, {int level = 2}) {
    final glow = base.withValues(alpha: 0.25);
    final ambient = base.withValues(alpha: 0.08);
    switch (level) {
      case 1:
        return [
          BoxShadow(color: ambient, blurRadius: 8, offset: const Offset(0, 2)),
          BoxShadow(color: glow, blurRadius: 12, offset: const Offset(0, 4)),
        ];
      case 2:
        return [
          BoxShadow(color: ambient, blurRadius: 12, offset: const Offset(0, 4)),
          BoxShadow(color: glow, blurRadius: 20, offset: const Offset(0, 8)),
        ];
      case 3:
        return [
          BoxShadow(color: ambient, blurRadius: 16, offset: const Offset(0, 6)),
          BoxShadow(color: glow, blurRadius: 28, offset: const Offset(0, 12)),
        ];
      default:
        return coloredShadow(base, level: 2);
    }
  }
}
