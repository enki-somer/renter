import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';
import 'package:almalakya_mobile/core/theme/app_shadows.dart';

/// Standard surface card with shadow and border
class AppCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final EdgeInsetsGeometry? margin;
  final VoidCallback? onTap;
  final Color? color;
  final double? borderRadius;

  const AppCard({
    super.key,
    required this.child,
    this.padding,
    this.margin,
    this.onTap,
    this.color,
    this.borderRadius,
  });

  @override
  Widget build(BuildContext context) {
    final effectiveColor = color ?? AppColors.lightSurface;
    final effectiveRadius = borderRadius ?? AppRadius.lg;
    final effectivePadding = padding ?? EdgeInsets.all(AppSpacing.lg);
    final effectiveMargin = margin ?? EdgeInsets.only(bottom: AppSpacing.md);

    Widget card = Container(
      padding: effectivePadding,
      margin: effectiveMargin,
      decoration: BoxDecoration(
        color: effectiveColor,
        borderRadius: BorderRadius.circular(effectiveRadius),
        border: Border.all(
          color: AppColors.lightDivider.withValues(alpha: 0.3),
          width: 1,
        ),
        boxShadow: AppShadows.card,
      ),
      child: child,
    );

    if (onTap != null) {
      return InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(effectiveRadius),
        child: card,
      );
    }

    return card;
  }
}
