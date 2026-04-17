import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';

/// Stagger animation builder for lists
class StaggerAnimation extends StatelessWidget {
  final int index;
  final Widget child;
  final int baseDelay;
  final int maxDelay;
  final Duration duration;
  final Curve curve;
  final Axis direction;

  const StaggerAnimation({
    super.key,
    required this.index,
    required this.child,
    this.baseDelay = 100,
    this.maxDelay = 500,
    this.duration = AppAnimations.medium,
    this.curve = AppAnimations.smoothOut,
    this.direction = Axis.vertical,
  });

  @override
  Widget build(BuildContext context) {
    final delay = AppAnimations.staggerDelayWithMax(
      index,
      baseDelay: baseDelay,
      maxDelay: maxDelay,
    );

    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.0, end: 1.0),
      duration: duration + Duration(milliseconds: delay),
      curve: curve,
      builder: (context, value, child) {
        final slideValue = direction == Axis.vertical
            ? Offset(0, (1 - value) * 0.1)
            : Offset((1 - value) * 0.1, 0);

        return Transform.translate(
          offset: Offset(slideValue.dx * 50, slideValue.dy * 50),
          child: Opacity(
            opacity: value,
            child: child,
          ),
        );
      },
      child: child,
    );
  }
}

/// Stagger list builder
class StaggerList extends StatelessWidget {
  final List<Widget> children;
  final int baseDelay;
  final int maxDelay;
  final Duration duration;
  final Curve curve;
  final Axis direction;
  final CrossAxisAlignment crossAxisAlignment;
  final MainAxisAlignment mainAxisAlignment;

  const StaggerList({
    super.key,
    required this.children,
    this.baseDelay = 100,
    this.maxDelay = 500,
    this.duration = AppAnimations.medium,
    this.curve = AppAnimations.smoothOut,
    this.direction = Axis.vertical,
    this.crossAxisAlignment = CrossAxisAlignment.start,
    this.mainAxisAlignment = MainAxisAlignment.start,
  });

  @override
  Widget build(BuildContext context) {
    if (direction == Axis.vertical) {
      return Column(
        crossAxisAlignment: crossAxisAlignment,
        mainAxisAlignment: mainAxisAlignment,
        children: children.asMap().entries.map((entry) {
          return StaggerAnimation(
            index: entry.key,
            baseDelay: baseDelay,
            maxDelay: maxDelay,
            duration: duration,
            curve: curve,
            direction: direction,
            child: entry.value,
          );
        }).toList(),
      );
    } else {
      return Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: mainAxisAlignment,
        children: children.asMap().entries.map((entry) {
          return StaggerAnimation(
            index: entry.key,
            baseDelay: baseDelay,
            maxDelay: maxDelay,
            duration: duration,
            curve: curve,
            direction: direction,
            child: entry.value,
          );
        }).toList(),
      );
    }
  }
}

/// Stagger grid builder
class StaggerGrid extends StatelessWidget {
  final List<Widget> children;
  final int crossAxisCount;
  final int baseDelay;
  final int maxDelay;
  final Duration duration;
  final Curve curve;
  final double mainAxisSpacing;
  final double crossAxisSpacing;
  final double childAspectRatio;

  const StaggerGrid({
    super.key,
    required this.children,
    this.crossAxisCount = 2,
    this.baseDelay = 100,
    this.maxDelay = 500,
    this.duration = AppAnimations.medium,
    this.curve = AppAnimations.smoothOut,
    this.mainAxisSpacing = 8.0,
    this.crossAxisSpacing = 8.0,
    this.childAspectRatio = 1.0,
  });

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: crossAxisCount,
        mainAxisSpacing: mainAxisSpacing,
        crossAxisSpacing: crossAxisSpacing,
        childAspectRatio: childAspectRatio,
      ),
      itemCount: children.length,
      itemBuilder: (context, index) {
        return StaggerAnimation(
          index: index,
          baseDelay: baseDelay,
          maxDelay: maxDelay,
          duration: duration,
          curve: curve,
          child: children[index],
        );
      },
    );
  }
}
