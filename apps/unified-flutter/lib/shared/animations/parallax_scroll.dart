import 'package:flutter/material.dart';
import 'dart:ui';

ScrollPosition _effectiveScrollPosition(
  BuildContext context,
  ScrollController? scrollController,
) {
  if (scrollController != null && scrollController.hasClients) {
    return scrollController.position;
  }
  return Scrollable.of(context).position;
}

/// Parallax scroll effect for headers and backgrounds
class ParallaxScroll extends StatelessWidget {
  final Widget child;
  final double factor;
  final ScrollController? scrollController;

  const ParallaxScroll({
    super.key,
    required this.child,
    this.factor = 0.3,
    this.scrollController,
  });

  @override
  Widget build(BuildContext context) {
    final pos = _effectiveScrollPosition(context, scrollController);
    return AnimatedBuilder(
      animation: pos,
      builder: (context, child) {
        final offset = pos.pixels;
        return Transform.translate(
          offset: Offset(0, offset * factor),
          child: child,
        );
      },
      child: child,
    );
  }
}

/// Fade on scroll effect
class FadeOnScroll extends StatelessWidget {
  final Widget child;
  final double fadeStart;
  final double fadeEnd;
  final ScrollController? scrollController;

  const FadeOnScroll({
    super.key,
    required this.child,
    this.fadeStart = 0.0,
    this.fadeEnd = 100.0,
    this.scrollController,
  });

  @override
  Widget build(BuildContext context) {
    final pos = _effectiveScrollPosition(context, scrollController);
    return AnimatedBuilder(
      animation: pos,
      builder: (context, child) {
        final offset = pos.pixels;
        double opacity = 1.0;
        if (offset >= fadeStart && offset <= fadeEnd) {
          opacity = 1.0 - ((offset - fadeStart) / (fadeEnd - fadeStart));
        } else if (offset > fadeEnd) {
          opacity = 0.0;
        }
        return Opacity(
          opacity: opacity.clamp(0.0, 1.0),
          child: child,
        );
      },
      child: child,
    );
  }
}

/// Scale on scroll effect
class ScaleOnScroll extends StatelessWidget {
  final Widget child;
  final double minScale;
  final double maxScale;
  final double scaleStart;
  final double scaleEnd;
  final ScrollController? scrollController;

  const ScaleOnScroll({
    super.key,
    required this.child,
    this.minScale = 0.8,
    this.maxScale = 1.0,
    this.scaleStart = 0.0,
    this.scaleEnd = 100.0,
    this.scrollController,
  });

  @override
  Widget build(BuildContext context) {
    final pos = _effectiveScrollPosition(context, scrollController);
    return AnimatedBuilder(
      animation: pos,
      builder: (context, child) {
        final offset = pos.pixels;
        double scale = maxScale;
        if (offset >= scaleStart && offset <= scaleEnd) {
          final progress = (offset - scaleStart) / (scaleEnd - scaleStart);
          scale = maxScale - (progress * (maxScale - minScale));
        } else if (offset > scaleEnd) {
          scale = minScale;
        }
        return Transform.scale(
          scale: scale.clamp(minScale, maxScale),
          child: child,
        );
      },
      child: child,
    );
  }
}

/// Blur on scroll effect
class BlurOnScroll extends StatelessWidget {
  final Widget child;
  final double maxBlur;
  final double blurStart;
  final double blurEnd;
  final ScrollController? scrollController;

  const BlurOnScroll({
    super.key,
    required this.child,
    this.maxBlur = 10.0,
    this.blurStart = 0.0,
    this.blurEnd = 100.0,
    this.scrollController,
  });

  @override
  Widget build(BuildContext context) {
    final pos = _effectiveScrollPosition(context, scrollController);
    return AnimatedBuilder(
      animation: pos,
      builder: (context, child) {
        final offset = pos.pixels;
        double blur = 0.0;
        if (offset >= blurStart && offset <= blurEnd) {
          final progress = (offset - blurStart) / (blurEnd - blurStart);
          blur = progress * maxBlur;
        } else if (offset > blurEnd) {
          blur = maxBlur;
        }
        return BackdropFilter(
          filter: ImageFilter.blur(
            sigmaX: blur,
            sigmaY: blur,
          ),
          child: child,
        );
      },
      child: child,
    );
  }
}
