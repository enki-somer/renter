import 'dart:io';
import 'package:flutter/material.dart';

/// Platform detection and adaptive utilities
class PlatformAdaptive {
  /// Check if running on iOS
  static bool get isIOS => Platform.isIOS;

  /// Check if running on Android
  static bool get isAndroid => Platform.isAndroid;

  /// Get platform-appropriate animation duration
  /// iOS: 250ms, Android: 200ms
  static Duration get transitionDuration {
    return isIOS
        ? const Duration(milliseconds: 250)
        : const Duration(milliseconds: 200);
  }

  /// Get platform-appropriate animation curve
  /// iOS: easeInOutCubic (softer), Android: easeInOutCubicEmphasized (Material)
  static Curve get transitionCurve {
    return isIOS ? Curves.easeInOutCubic : Curves.easeInOutCubicEmphasized;
  }

  /// Get platform-appropriate card elevation
  /// iOS: 1 (subtle), Android: 2-3 (Material)
  static double get cardElevation {
    return isIOS ? 1.0 : 2.0;
  }

  /// Get platform-appropriate button elevation
  /// iOS: 0-1, Android: 2-8
  static double get buttonElevation {
    return isIOS ? 1.0 : 2.0;
  }

  /// Get platform-appropriate scroll physics
  static ScrollPhysics get scrollPhysics {
    return isIOS
        ? const BouncingScrollPhysics()
        : const ClampingScrollPhysics();
  }

  /// Get short animation duration for micro-interactions
  static Duration get shortDuration {
    return isIOS
        ? const Duration(milliseconds: 200)
        : const Duration(milliseconds: 150);
  }

  /// Get medium animation duration
  static Duration get mediumDuration {
    return isIOS
        ? const Duration(milliseconds: 300)
        : const Duration(milliseconds: 250);
  }

  /// Get long animation duration
  static Duration get longDuration {
    return isIOS
        ? const Duration(milliseconds: 400)
        : const Duration(milliseconds: 350);
  }
}

/// Extension on BuildContext for easy platform checks
extension PlatformContext on BuildContext {
  bool get isIOS => PlatformAdaptive.isIOS;
  bool get isAndroid => PlatformAdaptive.isAndroid;
}
