import 'package:flutter/material.dart';
import 'dart:io' show Platform;
import 'app_colors.dart';

/// Owner dashboard: KPI gradients and motion tokens (single extension of core palette).
class AppOwnerExtensions {
  AppOwnerExtensions._();

  static const List<Color> profitGradientColors = [
    Color(0xFF10B981),
    Color(0xFF059669),
  ];

  static const List<Color> lossGradientColors = [
    Color(0xFFF59E0B),
    Color(0xFFD97706),
  ];

  static const List<Color> collectionsGradientColors = [
    Color(0xFF34D399),
    Color(0xFF10B981),
  ];

  static const List<Color> expensesGradientColors = [
    Color(0xFFEF4444),
    Color(0xFFDC2626),
  ];

  static const List<Color> areaGradientColors = [
    Color(0xFFA855F7),
    Color(0xFF9333EA),
  ];

  static const List<Color> neutralGradientColors = [
    Color(0xFF3B82F6),
    Color(0xFF2563EB),
  ];

  static const List<Color> occupancyGradientColors = [
    Color(0xFF06B6D4),
    Color(0xFF0891B2),
  ];

  static LinearGradient profitGradient({
    AlignmentGeometry begin = Alignment.topLeft,
    AlignmentGeometry end = Alignment.bottomRight,
  }) =>
      LinearGradient(begin: begin, end: end, colors: profitGradientColors);

  static LinearGradient lossGradient({
    AlignmentGeometry begin = Alignment.topLeft,
    AlignmentGeometry end = Alignment.bottomRight,
  }) =>
      LinearGradient(begin: begin, end: end, colors: lossGradientColors);

  static LinearGradient collectionsGradient({
    AlignmentGeometry begin = Alignment.topLeft,
    AlignmentGeometry end = Alignment.bottomRight,
  }) =>
      LinearGradient(begin: begin, end: end, colors: collectionsGradientColors);

  static LinearGradient expensesGradient({
    AlignmentGeometry begin = Alignment.topLeft,
    AlignmentGeometry end = Alignment.bottomRight,
  }) =>
      LinearGradient(begin: begin, end: end, colors: expensesGradientColors);

  static LinearGradient areaGradient({
    AlignmentGeometry begin = Alignment.topLeft,
    AlignmentGeometry end = Alignment.bottomRight,
  }) =>
      LinearGradient(begin: begin, end: end, colors: areaGradientColors);

  static LinearGradient neutralGradient({
    AlignmentGeometry begin = Alignment.topLeft,
    AlignmentGeometry end = Alignment.bottomRight,
  }) =>
      LinearGradient(begin: begin, end: end, colors: neutralGradientColors);

  static LinearGradient occupancyGradient({
    AlignmentGeometry begin = Alignment.topLeft,
    AlignmentGeometry end = Alignment.bottomRight,
  }) =>
      LinearGradient(begin: begin, end: end, colors: occupancyGradientColors);

  static const Curve smoothCurve = Curves.easeOutExpo;
  static const Curve standardCurve = Curves.fastOutSlowIn;
  static const Curve bounceCurve = Curves.elasticOut;

  static Curve get springCurve =>
      Platform.isIOS ? Curves.easeOutBack : Curves.easeOut;

  static const Duration durationFast = Duration(milliseconds: 200);
  static const Duration durationNormal = Duration(milliseconds: 300);
  static const Duration durationSlow = Duration(milliseconds: 500);
  static const Duration durationCountUp = Duration(milliseconds: 3500);

  static const double iconSm = 20.0;
  static const double iconMd = 24.0;
  static const double iconLg = 32.0;
  static const double iconXl = 48.0;

  static List<BoxShadow> cardShadow({Color? color}) => [
        BoxShadow(
          color: (color ?? AppColors.black).withValues(alpha: 0.1),
          blurRadius: 10,
          offset: const Offset(0, 4),
        ),
      ];

  static List<BoxShadow> glowShadow({required Color color}) => [
        BoxShadow(
          color: color.withValues(alpha: 0.3),
          blurRadius: 20,
          spreadRadius: 2,
        ),
      ];
}
