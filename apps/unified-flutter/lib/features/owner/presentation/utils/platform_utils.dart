import 'dart:io' show Platform;
import 'package:flutter/material.dart';

import 'package:haptic_feedback/haptic_feedback.dart';
import 'dart:ui' show ImageFilter;

/// Platform-specific utilities for iOS and Android adaptations
class PlatformUtils {
  PlatformUtils._();

  /// Check if running on iOS
  static bool get isIOS => Platform.isIOS;

  /// Check if running on Android
  static bool get isAndroid => Platform.isAndroid;

  /// Trigger haptic feedback based on platform
  static Future<void> lightImpact() async {
    if (await Haptics.canVibrate()) {
      await Haptics.vibrate(HapticsType.light);
    }
  }

  static Future<void> mediumImpact() async {
    if (await Haptics.canVibrate()) {
      await Haptics.vibrate(HapticsType.medium);
    }
  }

  static Future<void> heavyImpact() async {
    if (await Haptics.canVibrate()) {
      await Haptics.vibrate(HapticsType.heavy);
    }
  }

  static Future<void> selectionClick() async {
    if (await Haptics.canVibrate()) {
      await Haptics.vibrate(HapticsType.selection);
    }
  }

  static Future<void> success() async {
    if (await Haptics.canVibrate()) {
      await Haptics.vibrate(HapticsType.success);
    }
  }

  static Future<void> warning() async {
    if (await Haptics.canVibrate()) {
      await Haptics.vibrate(HapticsType.warning);
    }
  }

  static Future<void> error() async {
    if (await Haptics.canVibrate()) {
      await Haptics.vibrate(HapticsType.error);
    }
  }

  /// Get platform-specific elevation
  static double getElevation(double baseElevation) {
    return isAndroid ? baseElevation : 0.0;
  }

  /// Get platform-specific blur sigma
  static double getBlurSigma(double baseBlur) {
    return isIOS ? baseBlur : 0.0;
  }

  /// Get platform-specific animation curve
  static Curve get defaultCurve {
    return isIOS ? Curves.easeOutBack : Curves.fastOutSlowIn;
  }

  /// Get platform-specific animation duration
  static Duration get defaultDuration {
    return isIOS
        ? const Duration(milliseconds: 350)
        : const Duration(milliseconds: 300);
  }

  /// Create platform-adaptive card decoration
  static BoxDecoration cardDecoration({
    required Color backgroundColor,
    Color? borderColor,
    double borderRadius = 16.0,
    List<BoxShadow>? shadows,
  }) {
    return BoxDecoration(
      color: backgroundColor,
      borderRadius: BorderRadius.circular(borderRadius),
      border: borderColor != null
          ? Border.all(color: borderColor, width: isIOS ? 0.5 : 1.0)
          : null,
      boxShadow: shadows ??
          (isAndroid
              ? [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.1),
                    blurRadius: 8,
                    offset: const Offset(0, 2),
                  ),
                ]
              : [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ]),
    );
  }

  /// Create platform-adaptive blur effect
  static Widget applyBlur({
    required Widget child,
    double sigma = 10.0,
  }) {
    if (isIOS) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: sigma, sigmaY: sigma),
          child: child,
        ),
      );
    }
    return child;
  }
}


