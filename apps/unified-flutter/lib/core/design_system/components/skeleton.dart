import 'dart:io';

import 'package:flutter/material.dart';
import 'package:shimmer/shimmer.dart';

import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Wraps child with shimmer animation. Respects MediaQuery.disableAnimations.
class SkeletonShimmer extends StatelessWidget {
  const SkeletonShimmer({
    super.key,
    required this.child,
  });

  final Widget child;

  static (Color base, Color highlight) _colors(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final base = isDark ? DesignColors.darkNeutral200 : DesignColors.lightNeutral200;
    final highlight = isDark ? DesignColors.darkNeutral300 : DesignColors.lightNeutral100;
    return (base, highlight);
  }

  @override
  Widget build(BuildContext context) {
    final disableAnimations = MediaQuery.disableAnimationsOf(context);
    final (base, highlight) = _colors(context);

    if (disableAnimations) {
      return ColoredBox(color: base, child: child);
    }

    return Shimmer.fromColors(
      baseColor: base,
      highlightColor: highlight,
      period: const Duration(milliseconds: 1300),
      child: child,
    );
  }
}

/// Rectangle skeleton placeholder.
class SkeletonBox extends StatelessWidget {
  const SkeletonBox({
    super.key,
    required this.width,
    required this.height,
    this.borderRadius,
  });

  final double width;
  final double height;
  final BorderRadius? borderRadius;

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final radius = borderRadius ?? BorderRadius.circular(isIOS ? 12 : AppRadius.large);

    return SkeletonShimmer(
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: Theme.of(context).brightness == Brightness.dark
              ? DesignColors.darkNeutral200
              : DesignColors.lightNeutral200,
          borderRadius: radius,
        ),
      ),
    );
  }
}

/// Circular skeleton placeholder for avatars/icons.
class SkeletonCircle extends StatelessWidget {
  const SkeletonCircle({
    super.key,
    required this.size,
  });

  final double size;

  @override
  Widget build(BuildContext context) {
    return SkeletonShimmer(
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: Theme.of(context).brightness == Brightness.dark
              ? DesignColors.darkNeutral200
              : DesignColors.lightNeutral200,
          shape: BoxShape.circle,
        ),
      ),
    );
  }
}

/// Single-line text skeleton with configurable width factor (0.0–1.0).
class SkeletonText extends StatelessWidget {
  const SkeletonText({
    super.key,
    this.width,
    this.widthFactor = 0.7,
    this.height = 14,
    this.borderRadius,
  });

  final double? width;
  final double widthFactor;
  final double height;
  final BorderRadius? borderRadius;

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final radius = borderRadius ?? BorderRadius.circular(isIOS ? 6 : 8);

    if (width != null) {
      return SkeletonBox(
        width: width!,
        height: height,
        borderRadius: radius,
      );
    }

    return LayoutBuilder(
      builder: (context, constraints) {
        final maxW = constraints.maxWidth;
        final w = maxW.isFinite ? maxW * widthFactor : 120.0;
        return SkeletonBox(
          width: w.toDouble(),
          height: height,
          borderRadius: radius,
        );
      },
    );
  }
}
