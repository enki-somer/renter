import 'package:flutter/material.dart';
import 'app_colors.dart';

/// Elevation shadows for cards and overlays (light theme)
class AppShadows {
  AppShadows._();

  static List<BoxShadow> get card => [
        BoxShadow(
          color: AppColors.shadowLight,
          blurRadius: 10,
          offset: const Offset(0, 4),
          spreadRadius: 0,
        ),
      ];

  static List<BoxShadow> get border => [
        BoxShadow(
          color: AppColors.lightDivider.withValues(alpha: 0.3),
          blurRadius: 1,
          offset: Offset.zero,
          spreadRadius: 0,
        ),
      ];

  static List<BoxShadow> get elevated => [
        BoxShadow(
          color: AppColors.shadowMedium,
          blurRadius: 20,
          offset: const Offset(0, 8),
          spreadRadius: 0,
        ),
      ];

  static List<BoxShadow> glow(Color color) => [
        BoxShadow(
          color: color.withValues(alpha: 0.3),
          blurRadius: 20,
          spreadRadius: 2,
          offset: Offset.zero,
        ),
      ];
}
