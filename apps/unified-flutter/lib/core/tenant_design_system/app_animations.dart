import 'package:flutter/material.dart';

/// Animation constants, curves, and utilities for iOS-style animations
class AppAnimations {
  AppAnimations._();

  // Duration constants
  static const Duration instant = Duration(milliseconds: 100);
  static const Duration fast = Duration(milliseconds: 200);
  static const Duration medium = Duration(milliseconds: 300);
  static const Duration slow = Duration(milliseconds: 500);
  static const Duration slower = Duration(milliseconds: 700);
  static const Duration slowest = Duration(milliseconds: 1000);

  // iOS-style curves
  static const Curve spring = Curves.easeOutBack;
  static const Curve springIn = Curves.easeInBack;
  static const Curve bounce = Curves.elasticOut;
  static const Curve bounceIn = Curves.elasticIn;
  static const Curve smooth = Curves.easeInOut;
  static const Curve smoothOut = Curves.easeOut;
  static const Curve smoothIn = Curves.easeIn;
  static const Curve emphasized = Curves.easeInOutCubic;

  // Custom iOS curves
  static const Curve iosEaseInOut = Curves.easeInOutCubic;
  static const Curve iosEaseOut = Curves.easeOutCubic;
  static const Curve iosEaseIn = Curves.easeInCubic;

  // Stagger utilities

  /// Calculate stagger delay for list items
  static int staggerDelay(int index, {int baseDelay = 100}) {
    return baseDelay * index;
  }

  /// Calculate stagger delay with max limit
  static int staggerDelayWithMax(
    int index, {
    int baseDelay = 100,
    int maxDelay = 500,
  }) {
    final delay = baseDelay * index;
    return delay > maxDelay ? maxDelay : delay;
  }

  /// Get duration for staggered animation
  static Duration staggerDuration(int index, {int baseDelay = 100}) {
    return Duration(milliseconds: staggerDelay(index, baseDelay: baseDelay));
  }

  // Scale animation values
  static const double scaleNormal = 1.0;
  static const double scalePressed = 0.96;
  static const double scalePressedHeavy = 0.92;
  static const double scaleExpanded = 1.05;

  // Opacity values
  static const double opacityFull = 1.0;
  static const double opacityHigh = 0.87;
  static const double opacityMedium = 0.6;
  static const double opacityLow = 0.38;
  static const double opacityDisabled = 0.25;
  static const double opacityInvisible = 0.0;

  // Offset values for slide animations
  static const Offset offsetUp = Offset(0, -0.1);
  static const Offset offsetDown = Offset(0, 0.1);
  static const Offset offsetLeft = Offset(-0.1, 0);
  static const Offset offsetRight = Offset(0.1, 0);
  static const Offset offsetCenter = Offset.zero;

  // Helper methods

  /// Create a curved animation from a controller
  static Animation<double> createCurvedAnimation(
    AnimationController controller, {
    Curve curve = Curves.easeOut,
  }) {
    return CurvedAnimation(parent: controller, curve: curve);
  }

  /// Create a tween animation
  static Animation<double> createTween(
    AnimationController controller, {
    required double begin,
    required double end,
    Curve curve = Curves.easeOut,
  }) {
    return Tween<double>(begin: begin, end: end).animate(
      CurvedAnimation(parent: controller, curve: curve),
    );
  }

  /// Create a scale animation
  static Animation<double> createScaleAnimation(
    AnimationController controller, {
    double begin = 0.0,
    double end = 1.0,
    Curve curve = spring,
  }) {
    return createTween(
      controller,
      begin: begin,
      end: end,
      curve: curve,
    );
  }

  /// Create a fade animation
  static Animation<double> createFadeAnimation(
    AnimationController controller, {
    double begin = 0.0,
    double end = 1.0,
    Curve curve = smoothOut,
  }) {
    return createTween(
      controller,
      begin: begin,
      end: end,
      curve: curve,
    );
  }

  /// Create a slide animation
  static Animation<Offset> createSlideAnimation(
    AnimationController controller, {
    required Offset begin,
    Offset end = Offset.zero,
    Curve curve = smoothOut,
  }) {
    return Tween<Offset>(begin: begin, end: end).animate(
      CurvedAnimation(parent: controller, curve: curve),
    );
  }

  // Predefined animation builders

  /// Spring scale animation for press states
  static Widget springScale({
    required Widget child,
    required bool isPressed,
    double scale = scalePressed,
    Duration duration = fast,
  }) {
    return AnimatedScale(
      scale: isPressed ? scale : scaleNormal,
      duration: duration,
      curve: spring,
      child: child,
    );
  }

  /// Fade in animation
  static Widget fadeIn({
    required Widget child,
    Duration duration = medium,
    Curve curve = smoothOut,
  }) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.0, end: 1.0),
      duration: duration,
      curve: curve,
      builder: (context, value, child) => Opacity(
        opacity: value,
        child: child,
      ),
      child: child,
    );
  }

  /// Slide up and fade in animation
  static Widget slideUpFadeIn({
    required Widget child,
    Duration duration = medium,
    Offset begin = offsetDown,
  }) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.0, end: 1.0),
      duration: duration,
      curve: smoothOut,
      builder: (context, value, child) => Transform.translate(
        offset: Offset(begin.dx * (1 - value), begin.dy * 50 * (1 - value)),
        child: Opacity(
          opacity: value,
          child: child,
        ),
      ),
      child: child,
    );
  }
}
