import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'design_colors.dart';

/// Full typography scale. Cairo for Arabic + English. NumericDisplay uses tabular figures.
abstract final class AppTypography {
  static TextStyle displayLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle displayMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 28,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle headlineLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 22,
        fontWeight: FontWeight.w600,
        height: 1.3,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle headlineMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        height: 1.4,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextSecondary,
      );

  static TextStyle titleLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 18,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle titleMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle titleSmall({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle subtitle({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0.1,
        color: color ?? DesignColors.lightTextSecondary,
      );

  static TextStyle bodyLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle bodyMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle bodySmall({Color? color}) => GoogleFonts.cairo(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
        color: color ?? DesignColors.lightTextSecondary,
      );

  static TextStyle caption({Color? color}) => GoogleFonts.cairo(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.3,
        letterSpacing: 0.2,
        color: color ?? DesignColors.lightTextSecondary,
      );

  static TextStyle overline({Color? color}) => GoogleFonts.cairo(
        fontSize: 10,
        fontWeight: FontWeight.w600,
        height: 1.4,
        letterSpacing: 0.5,
        color: color ?? DesignColors.lightTextSecondary,
      );

  /// Financial numbers: tabular figures, prominent weight.
  static TextStyle numericDisplay({Color? color}) => GoogleFonts.cairo(
        fontSize: 24,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: 0,
        fontFeatures: const [FontFeature.tabularFigures()],
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle numericDisplayLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: 0,
        fontFeatures: const [FontFeature.tabularFigures()],
        color: color ?? DesignColors.lightTextPrimary,
      );

  static TextStyle button({Color? color}) => GoogleFonts.cairo(
        fontSize: 16,
        fontWeight: FontWeight.w600,
        height: 1.2,
        letterSpacing: 0.5,
        color: color ?? DesignColors.lightOnPrimary,
      );

  static TextStyle inputLabel({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.4,
        color: color ?? DesignColors.lightTextSecondary,
      );

  static TextStyle inputHint({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        color: color ?? DesignColors.lightTextHint,
      );

  static TextStyle inputError({Color? color}) => GoogleFonts.cairo(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.3,
        color: color ?? DesignColors.lightDanger,
      );
}
