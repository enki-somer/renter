import 'dart:io';
import 'package:flutter/material.dart';

/// Platform-specific UI utilities for iOS and Android
class MobileUIUtils {
  /// Check if running on iOS
  static bool get isIOS => Platform.isIOS;

  /// Check if running on Android
  static bool get isAndroid => Platform.isAndroid;

  /// Get platform-specific border radius
  /// iOS: 8/12/16px, Android: 8/12/16dp
  static double getBorderRadius(String size) {
    switch (size) {
      case 'sm':
        return 8.0;
      case 'md':
        return 12.0;
      case 'lg':
        return 16.0;
      case 'full':
        return 9999.0; // Full circle
      default:
        return 12.0;
    }
  }

  /// Get platform-specific elevation/shadows
  /// iOS: Subtle shadows, Android: Material elevation
  static List<BoxShadow> getElevation(int level) {
    if (isAndroid) {
      // Material 3 elevation
      switch (level) {
        case 0:
          return [];
        case 1:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.3),
              blurRadius: 2,
              offset: const Offset(0, 1),
            ),
          ];
        case 2:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 3,
              offset: const Offset(0, 1),
            ),
            BoxShadow(
              color: Colors.black.withOpacity(0.14),
              blurRadius: 2,
              offset: const Offset(0, 2),
            ),
            BoxShadow(
              color: Colors.black.withOpacity(0.12),
              blurRadius: 1,
              offset: const Offset(0, 5),
            ),
          ];
        case 3:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 3,
              offset: const Offset(0, 3),
            ),
            BoxShadow(
              color: Colors.black.withOpacity(0.14),
              blurRadius: 4,
              offset: const Offset(0, 3),
            ),
            BoxShadow(
              color: Colors.black.withOpacity(0.12),
              blurRadius: 1,
              offset: const Offset(0, 8),
            ),
          ];
        case 4:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
            BoxShadow(
              color: Colors.black.withOpacity(0.14),
              blurRadius: 5,
              offset: const Offset(0, 4),
            ),
            BoxShadow(
              color: Colors.black.withOpacity(0.12),
              blurRadius: 1,
              offset: const Offset(0, 10),
            ),
          ];
        default:
          return [];
      }
    } else {
      // iOS subtle shadows
      switch (level) {
        case 0:
          return [];
        case 1:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.12),
              blurRadius: 3,
              offset: const Offset(0, 1),
            ),
          ];
        case 2:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.15),
              blurRadius: 6,
              offset: const Offset(0, 2),
            ),
          ];
        case 3:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ];
        case 4:
          return [
            BoxShadow(
              color: Colors.black.withOpacity(0.25),
              blurRadius: 16,
              offset: const Offset(0, 8),
            ),
          ];
        default:
          return [];
      }
    }
  }

  /// Get platform-specific touch target size
  /// iOS: 44px, Android: 48dp
  static double getTouchTargetSize() {
    return isIOS ? 44.0 : 48.0;
  }

  /// Get safe area padding
  static EdgeInsets getSafeAreaPadding(BuildContext context, {
    bool top = false,
    bool bottom = false,
    bool left = false,
    bool right = false,
  }) {
    final padding = MediaQuery.of(context).padding;
    return EdgeInsets.only(
      top: top ? padding.top : 0,
      bottom: bottom ? padding.bottom : 0,
      left: left ? padding.left : 0,
      right: right ? padding.right : 0,
    );
  }

  /// Get platform-specific text style
  static TextStyle getTypography({
    required BuildContext context,
    String variant = 'body',
    double? fontSize,
    FontWeight? fontWeight,
    Color? color,
  }) {
    final baseStyle = Theme.of(context).textTheme.bodyMedium ?? const TextStyle();
    
    if (isIOS) {
      // SF Pro-like typography
      double size = fontSize ?? (variant == 'title' ? 28.0 : variant == 'subtitle' ? 17.0 : 17.0);
      double height = variant == 'title' ? 34.0 : variant == 'subtitle' ? 22.0 : 22.0;
      
      return baseStyle.copyWith(
        fontSize: size,
        height: height / size,
        fontWeight: fontWeight ?? (variant == 'title' ? FontWeight.w600 : FontWeight.w400),
        color: color,
      );
    } else {
      // Roboto typography (Material)
      double size = fontSize ?? (variant == 'title' ? 24.0 : variant == 'subtitle' ? 16.0 : 14.0);
      double height = variant == 'title' ? 32.0 : variant == 'subtitle' ? 24.0 : 20.0;
      
      return baseStyle.copyWith(
        fontSize: size,
        height: height / size,
        fontWeight: fontWeight ?? (variant == 'title' ? FontWeight.w500 : FontWeight.w400),
        color: color,
      );
    }
  }
}
