import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

// See also: package:almalakya_mobile/core/utils/amount_formatter.dart (formatIqd / English numerals for IQD).

// ─────────────────────────────────────────────────────────────────────────────
// OwnerTextStyles
//
// Exact text-style spec from the design JSON "text_styles" section.
//   Cairo (primary font)  → titles, headlines, numbers
//   Tajawal (secondary)   → body, labels, supporting text
//
// Each method accepts an optional [color] so callers can override without
// creating a new style from scratch.
// ─────────────────────────────────────────────────────────────────────────────
class OwnerTextStyles {
  OwnerTextStyles._();

  // ── Cairo styles ──────────────────────────────────────────────────────────

  /// headline_large — Cairo 32 w700 h1.2
  static TextStyle headlineLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.2,
        color: color,
      );

  /// headline_medium — Cairo 26 w600 h1.25
  static TextStyle headlineMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 26,
        fontWeight: FontWeight.w600,
        height: 1.25,
        color: color,
      );

  /// title_large — Cairo 22 w600 h1.3
  static TextStyle titleLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 22,
        fontWeight: FontWeight.w600,
        height: 1.3,
        color: color,
      );

  /// title_medium — Cairo 17 w600 h1.35
  static TextStyle titleMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 17,
        fontWeight: FontWeight.w600,
        height: 1.35,
        color: color,
      );

  // ── Tajawal styles ────────────────────────────────────────────────────────

  /// body_large — Tajawal 16 w400 h1.5
  static TextStyle bodyLarge({Color? color}) => GoogleFonts.tajawal(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.5,
        color: color,
      );

  /// body_medium — Tajawal 14 w400 h1.45
  static TextStyle bodyMedium({Color? color}) => GoogleFonts.tajawal(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.45,
        color: color,
      );

  /// body_small — Tajawal 12 w400 h1.4
  static TextStyle bodySmall({Color? color}) => GoogleFonts.tajawal(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.4,
        color: color,
      );

  /// label_large — Tajawal 14 w600 h1.3
  static TextStyle labelLarge({Color? color}) => GoogleFonts.tajawal(
        fontSize: 14,
        fontWeight: FontWeight.w600,
        height: 1.3,
        color: color,
      );

  /// label_medium — Tajawal 12 w600 h1.3
  static TextStyle labelMedium({Color? color}) => GoogleFonts.tajawal(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        height: 1.3,
        color: color,
      );

  /// label_small — Tajawal 10 w600 h1.2
  static TextStyle labelSmall({Color? color}) => GoogleFonts.tajawal(
        fontSize: 10,
        fontWeight: FontWeight.w600,
        height: 1.2,
        color: color,
      );

  // ── Convenience: Material TextTheme mapping ────────────────────────────────
  /// Build a Material [TextTheme] pre-coloured for [textColor].
  static TextTheme textTheme({required Color textColor, required Color secondaryColor}) =>
      TextTheme(
        displayLarge:  headlineLarge(color: textColor),
        displayMedium: headlineMedium(color: textColor),
        headlineLarge: headlineLarge(color: textColor),
        headlineMedium:headlineMedium(color: textColor),
        titleLarge:    titleLarge(color: textColor),
        titleMedium:   titleMedium(color: textColor),
        bodyLarge:     bodyLarge(color: textColor),
        bodyMedium:    bodyMedium(color: textColor),
        bodySmall:     bodySmall(color: secondaryColor),
        labelLarge:    labelLarge(color: textColor),
        labelMedium:   labelMedium(color: secondaryColor),
        labelSmall:    labelSmall(color: secondaryColor),
      );
}
