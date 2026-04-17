import 'package:flutter/material.dart';
import 'design_colors.dart';

/// Gradient definitions for buttons, cards, overlays, and shimmer.
abstract final class AppGradients {
  static const LinearGradient primaryGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      DesignColors.gradientPrimaryStart,
      DesignColors.gradientPrimaryEnd,
    ],
  );

  static const LinearGradient successGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      DesignColors.gradientSuccessStart,
      DesignColors.gradientSuccessEnd,
    ],
  );

  static const LinearGradient dangerGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      DesignColors.gradientDangerStart,
      DesignColors.gradientDangerEnd,
    ],
  );

  static LinearGradient cardShimmer(bool isDark) => LinearGradient(
        begin: const Alignment(-1.2, 0),
        end: const Alignment(1.2, 0),
        colors: isDark
            ? [
                DesignColors.gradientShimmerDark,
                DesignColors.gradientShimmerMid,
                DesignColors.gradientShimmerDark,
              ]
            : [
                DesignColors.gradientShimmerLight,
                DesignColors.gradientShimmerMid,
                DesignColors.gradientShimmerLight,
              ],
      );

  static const LinearGradient headerOverlay = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [
      Colors.transparent,
      Color(0x1F000000),
    ],
  );

  static const LinearGradient headerOverlayDark = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [
      Colors.transparent,
      Color(0x33000000),
    ],
  );
}
