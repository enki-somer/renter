import 'package:flutter/material.dart';

/// Animation duration and curves. Refined, executive-level motion.
abstract final class AppMotion {
  static const Duration instant = Duration(milliseconds: 50);
  static const Duration fast = Duration(milliseconds: 150);
  static const Duration normal = Duration(milliseconds: 250);
  static const Duration slow = Duration(milliseconds: 400);
  static const Duration xSlow = Duration(milliseconds: 600);
  static const Duration pageTransition = Duration(milliseconds: 350);

  static const Curve curve = Curves.easeInOutCubic;
  static const Curve spring = Curves.elasticOut;
  static const Curve emphasized = Curves.easeOutCubic;
  static const Curve decelerate = Curves.decelerate;

  /// Stagger delay for list entrance animations.
  static Duration staggerDelay(int index, {int base = 50}) =>
      Duration(milliseconds: base * index);

  /// Standard page route transition builder.
  static PageRouteBuilder<T> pageTransitionBuilder<T>({
    required Widget page,
    Duration duration = pageTransition,
  }) =>
      PageRouteBuilder<T>(
        pageBuilder: (_, __, ___) => page,
        transitionDuration: duration,
        transitionsBuilder: (context, animation, secondaryAnimation, child) =>
            FadeTransition(
              opacity: CurvedAnimation(
                parent: animation,
                curve: emphasized,
              ),
              child: SlideTransition(
                position: Tween<Offset>(
                  begin: const Offset(0, 0.03),
                  end: Offset.zero,
                ).animate(CurvedAnimation(
                  parent: animation,
                  curve: emphasized,
                )),
                child: child,
              ),
            ),
      );
}
