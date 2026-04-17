import 'package:flutter/material.dart';

/// Consistent border radius scale for iOS-style components
class AppRadius {
  AppRadius._();

  // Radius scale
  static const double xs = 8.0;
  static const double sm = 12.0;
  static const double md = 16.0;
  static const double lg = 20.0;
  static const double xl = 24.0;
  static const double xxl = 32.0;

  // Component-specific radius
  static const double button = 12.0;
  static const double buttonLarge = 16.0;
  static const double card = 16.0;
  static const double cardLarge = 20.0;
  static const double sheet = 24.0;
  static const double dialog = 20.0;
  static const double badge = 8.0;
  static const double chip = 20.0;

  // Platform-specific helpers
  static BorderRadius cardRadius(bool isIOS) => BorderRadius.circular(
        isIOS ? md : lg,
      );

  static BorderRadius cardRadiusLarge(bool isIOS) => BorderRadius.circular(
        isIOS ? lg : xl,
      );

  static BorderRadius buttonRadius(bool isIOS) => BorderRadius.circular(
        isIOS ? button : buttonLarge,
      );

  static BorderRadius sheetRadius() => const BorderRadius.only(
        topLeft: Radius.circular(sheet),
        topRight: Radius.circular(sheet),
      );

  static BorderRadius dialogRadius() => BorderRadius.circular(dialog);

  static BorderRadius badgeRadius() => BorderRadius.circular(badge);

  static BorderRadius chipRadius() => BorderRadius.circular(chip);

  // Convenience getters
  static BorderRadius get xsAll => BorderRadius.circular(xs);
  static BorderRadius get smAll => BorderRadius.circular(sm);
  static BorderRadius get mdAll => BorderRadius.circular(md);
  static BorderRadius get lgAll => BorderRadius.circular(lg);
  static BorderRadius get xlAll => BorderRadius.circular(xl);
  static BorderRadius get xxlAll => BorderRadius.circular(xxl);

  // Top only
  static BorderRadius get xsTop => BorderRadius.only(
        topLeft: Radius.circular(xs),
        topRight: Radius.circular(xs),
      );
  static BorderRadius get smTop => BorderRadius.only(
        topLeft: Radius.circular(sm),
        topRight: Radius.circular(sm),
      );
  static BorderRadius get mdTop => BorderRadius.only(
        topLeft: Radius.circular(md),
        topRight: Radius.circular(md),
      );
  static BorderRadius get lgTop => BorderRadius.only(
        topLeft: Radius.circular(lg),
        topRight: Radius.circular(lg),
      );
}
