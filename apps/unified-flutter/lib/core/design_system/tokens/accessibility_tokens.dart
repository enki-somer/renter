/// Accessibility: contrast WCAG AA, min touch 44pt, text scaling, screen reader.
abstract final class AppA11y {
  /// Minimum touch target size (logical pixels)
  static const double minTouchTarget = 44;

  /// Minimum contrast ratio for normal text (WCAG AA)
  static const double minContrastRatio = 4.5;

  /// Minimum contrast ratio for large text
  static const double minContrastRatioLarge = 3;
}
