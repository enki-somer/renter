import 'package:flutter/material.dart';
import 'dart:io' show Platform;
import 'app_colors.dart';

/// Typography hierarchy for premium fintech UI
/// Big amounts, medium titles, small meta
class AppTextStyles {
  AppTextStyles._();

  /// Platform-adaptive font family
  static String get fontFamily {
    if (Platform.isIOS) {
      return 'SF Pro Display';
    } else {
      return 'Roboto';
    }
  }

  // ============================================================================
  // AMOUNT STYLES (Big)
  // ============================================================================

  /// Large amount display (for hero cards)
  static TextStyle get amountLarge => TextStyle(
        fontSize: 32,
        fontWeight: FontWeight.bold,
        color: AppColors.textPrimary,
        letterSpacing: -0.5,
        height: 1.0,
        fontFamily: fontFamily,
      );

  /// Medium amount (for receipt cards)
  static TextStyle get amountMedium => TextStyle(
        fontSize: 24,
        fontWeight: FontWeight.bold,
        color: AppColors.emerald,
        letterSpacing: -0.5,
        height: 1.0,
        fontFamily: fontFamily,
      );

  /// Small amount (for secondary amounts)
  static TextStyle get amountSmall => TextStyle(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        color: AppColors.textPrimary,
        letterSpacing: -0.3,
        height: 1.0,
        fontFamily: fontFamily,
      );

  // ============================================================================
  // TITLE STYLES (Medium)
  // ============================================================================

  /// Large title (for screen headers)
  static TextStyle get titleLarge => TextStyle(
        fontSize: 20,
        fontWeight: FontWeight.w700,
        color: AppColors.textPrimary,
        height: 1.2,
        fontFamily: fontFamily,
      );

  /// Medium title (for card titles)
  static TextStyle get titleMedium => TextStyle(
        fontSize: 16,
        fontWeight: FontWeight.w600,
        color: AppColors.textPrimary,
        height: 1.2,
        fontFamily: fontFamily,
      );

  /// Small title (for section headers)
  static TextStyle get titleSmall => TextStyle(
        fontSize: 14,
        fontWeight: FontWeight.w600,
        color: AppColors.textPrimary,
        height: 1.2,
        fontFamily: fontFamily,
      );

  // ============================================================================
  // BODY STYLES (Regular)
  // ============================================================================

  /// Large body text
  static TextStyle get bodyLarge => TextStyle(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        color: AppColors.textPrimary,
        height: 1.4,
        fontFamily: fontFamily,
      );

  /// Medium body text
  static TextStyle get bodyMedium => TextStyle(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        color: AppColors.textPrimary,
        height: 1.4,
        fontFamily: fontFamily,
      );

  /// Small body text
  static TextStyle get bodySmall => TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        color: AppColors.textPrimary,
        height: 1.4,
        fontFamily: fontFamily,
      );

  // ============================================================================
  // META STYLES (Small)
  // ============================================================================

  /// Meta text (for dates, labels, secondary info)
  static TextStyle get meta => TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        color: AppColors.textSecondary,
        height: 1.3,
        fontFamily: fontFamily,
      );

  /// Meta text small (for very small labels)
  static TextStyle get metaSmall => TextStyle(
        fontSize: 10,
        fontWeight: FontWeight.w400,
        color: AppColors.textTertiary,
        height: 1.3,
        fontFamily: fontFamily,
      );

  // ============================================================================
  // LABEL STYLES (For buttons, chips)
  // ============================================================================

  /// Label large (for primary buttons)
  static TextStyle get labelLarge => TextStyle(
        fontSize: 14,
        fontWeight: FontWeight.w600,
        color: AppColors.white,
        height: 1.2,
        fontFamily: fontFamily,
      );

  /// Label medium (for secondary buttons)
  static TextStyle get labelMedium => TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        color: AppColors.textPrimary,
        height: 1.2,
        fontFamily: fontFamily,
      );

  /// Label small (for small buttons/chips)
  static TextStyle get labelSmall => TextStyle(
        fontSize: 10,
        fontWeight: FontWeight.w500,
        color: AppColors.textSecondary,
        height: 1.2,
        fontFamily: fontFamily,
      );
}
