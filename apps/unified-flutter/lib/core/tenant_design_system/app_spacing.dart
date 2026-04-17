import 'package:flutter/material.dart';

/// iOS-aligned spacing system based on 8pt grid
/// Provides consistent spacing throughout the app
class AppSpacing {
  AppSpacing._();

  // Base 8pt grid system
  static const double xs = 4.0;
  static const double sm = 8.0;
  static const double md = 16.0;
  static const double lg = 24.0;
  static const double xl = 32.0;
  static const double xxl = 40.0;
  static const double xxxl = 48.0;

  // Card spacing
  static const double cardPaddingMobile = 20.0;
  static const double cardPaddingTablet = 24.0;
  static const double cardMargin = 16.0;
  static const double cardMarginCompact = 12.0;

  // Section spacing
  static const double sectionSpacing = 32.0;
  static const double sectionSpacingCompact = 24.0;
  static const double sectionSpacingLarge = 40.0;

  // Screen padding
  static const double screenPadding = 16.0;
  static const double screenPaddingLarge = 20.0;

  // List item spacing
  static const double listItemSpacing = 12.0;
  static const double listItemSpacingCompact = 8.0;

  // Icon spacing
  static const double iconSpacing = 12.0;
  static const double iconSpacingSmall = 8.0;
  static const double iconSpacingLarge = 16.0;

  // Bottom navigation spacing
  static const double bottomNavHeight = 80.0;
  static const double bottomNavPadding = 16.0;

  // Helper methods
  static EdgeInsets cardPadding(bool isIOS) => EdgeInsets.all(
        isIOS ? cardPaddingMobile : cardPaddingTablet,
      );

  static EdgeInsets screenPaddingAll() => const EdgeInsets.all(screenPadding);

  static EdgeInsets screenPaddingHorizontal() => const EdgeInsets.symmetric(
        horizontal: screenPadding,
      );

  static EdgeInsets screenPaddingVertical() => const EdgeInsets.symmetric(
        vertical: screenPadding,
      );

  static EdgeInsets sectionPaddingAll() => const EdgeInsets.all(sectionSpacing);

  static SizedBox verticalSpace(double height) => SizedBox(height: height);

  static SizedBox horizontalSpace(double width) => SizedBox(width: width);

  // Convenience getters for common spacings
  static Widget get vXs => verticalSpace(xs);
  static Widget get vSm => verticalSpace(sm);
  static Widget get vMd => verticalSpace(md);
  static Widget get vLg => verticalSpace(lg);
  static Widget get vXl => verticalSpace(xl);
  static Widget get vXxl => verticalSpace(xxl);

  static Widget get hXs => horizontalSpace(xs);
  static Widget get hSm => horizontalSpace(sm);
  static Widget get hMd => horizontalSpace(md);
  static Widget get hLg => horizontalSpace(lg);
  static Widget get hXl => horizontalSpace(xl);
  static Widget get hXxl => horizontalSpace(xxl);
}
