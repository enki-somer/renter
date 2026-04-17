import 'spacing_tokens.dart';

/// Breakpoints: mobile < 600, tablet 600–840, desktop > 840.
abstract final class AppBreakpoint {
  static const double mobile = 600;
  static const double tablet = 840;
  static const double desktop = 1200;
}

/// Max content width and horizontal padding per breakpoint.
abstract final class AppLayout {
  static double maxContentWidth(double width) {
    if (width >= AppBreakpoint.desktop) return AppBreakpoint.desktop;
    if (width >= AppBreakpoint.tablet) return AppBreakpoint.tablet;
    return width;
  }

  static double horizontalPadding(double width) {
    if (width >= AppBreakpoint.desktop) return AppSpacing.xl;
    if (width >= AppBreakpoint.tablet) return AppSpacing.lg;
    return AppSpacing.md;
  }
}
