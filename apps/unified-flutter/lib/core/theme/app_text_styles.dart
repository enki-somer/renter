import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'app_colors.dart';

/// Typography system using Cairo font for Arabic text
class AppTextStyles {
  // Display styles (Titles)
  static TextStyle displayLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.2,
        color: color ?? AppColors.lightTextPrimary,
      );

  static TextStyle displayMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 28,
        fontWeight: FontWeight.w700,
        height: 1.2,
        color: color ?? AppColors.lightTextPrimary,
      );

  // Headline styles (Subtitles)
  static TextStyle headlineLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        height: 1.4,
        color: color ?? AppColors.lightTextSecondary,
      );

  static TextStyle headlineMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.4,
        color: color ?? AppColors.lightTextSecondary,
      );

  // Body styles (Labels, inputs)
  static TextStyle bodyLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.5,
        color: color ?? AppColors.lightTextPrimary,
      );

  static TextStyle bodyMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.5,
        color: color ?? AppColors.lightTextPrimary,
      );

  static TextStyle bodySmall({Color? color}) => GoogleFonts.cairo(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.5,
        color: color ?? AppColors.lightTextSecondary,
      );

  // Label styles (Field labels)
  static TextStyle labelLarge({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.5,
        color: color ?? AppColors.lightTextPrimary,
      );

  static TextStyle labelMedium({Color? color}) => GoogleFonts.cairo(
        fontSize: 12,
        fontWeight: FontWeight.w500,
        height: 1.5,
        color: color ?? AppColors.lightTextSecondary,
      );

  // Button styles
  static TextStyle button({Color? color}) => GoogleFonts.cairo(
        fontSize: 16,
        fontWeight: FontWeight.w600,
        height: 1.2,
        letterSpacing: 0.5,
        color: color ?? AppColors.lightOnPrimary,
      );

  // Caption styles (Error messages)
  static TextStyle caption({Color? color}) => GoogleFonts.cairo(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.3,
        color: color ?? AppColors.lightError,
      );

  // Input field specific styles
  static TextStyle inputText({Color? color}) => GoogleFonts.cairo(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.5,
        color: color ?? AppColors.lightTextPrimary,
      );

  static TextStyle inputLabel({Color? color, bool focused = false}) =>
      GoogleFonts.cairo(
        fontSize: focused ? 12 : 16,
        fontWeight: FontWeight.w500,
        height: 1.4,
        color: color ??
            (focused
                ? AppColors.inputFocusBorder
                : AppColors.lightTextSecondary),
      );

  static TextStyle inputHint({Color? color}) => GoogleFonts.cairo(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        color: color ?? AppColors.lightTextHint,
      );

  static TextStyle inputError({Color? color}) => GoogleFonts.cairo(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.3,
        color: color ?? AppColors.lightError,
      );
}
