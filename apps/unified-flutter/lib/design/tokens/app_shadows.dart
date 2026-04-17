import 'package:flutter/material.dart';
import 'app_colors.dart';

/// Shadow definitions for depth and elevation
class AppShadows {
  AppShadows._();

  /// Card shadow for surface elevation
  static List<BoxShadow> get card => [
        BoxShadow(
          color: AppColors.black.withOpacity(0.1),
          blurRadius: 10,
          offset: const Offset(0, 4),
          spreadRadius: 0,
        ),
      ];

  /// Subtle border shadow (for divider effect)
  static List<BoxShadow> get border => [
        BoxShadow(
          color: AppColors.divider.withOpacity(0.3),
          blurRadius: 1,
          offset: const Offset(0, 0),
          spreadRadius: 0,
        ),
      ];

  /// Elevated shadow for modals/overlays
  static List<BoxShadow> get elevated => [
        BoxShadow(
          color: AppColors.black.withOpacity(0.15),
          blurRadius: 20,
          offset: const Offset(0, 8),
          spreadRadius: 0,
        ),
      ];

  /// Glow shadow for accent elements
  static List<BoxShadow> glow(Color color) => [
        BoxShadow(
          color: color.withOpacity(0.3),
          blurRadius: 20,
          spreadRadius: 2,
          offset: const Offset(0, 0),
        ),
      ];
}
