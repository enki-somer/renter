import 'package:flutter/material.dart';
import 'package:shimmer/shimmer.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'dart:io';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';

/// Modern skeleton loading widget with platform-specific optimizations
/// Follows iOS Cupertino and Android Material Design 3 best practices
class ShimmerLoading extends StatelessWidget {
  final double width;
  final double height;
  final BorderRadius? borderRadius;
  final ShimmerShape shape;
  final Color? baseColor;
  final Color? highlightColor;
  final Duration? period;
  final int? index; // For staggered animations

  const ShimmerLoading({
    super.key,
    required this.width,
    required this.height,
    this.borderRadius,
    this.shape = ShimmerShape.rectangle,
    this.baseColor,
    this.highlightColor,
    this.period,
    this.index,
  });

  const ShimmerLoading.circular({
    super.key,
    required double size,
    this.baseColor,
    this.highlightColor,
    this.period,
    this.index,
  })  : width = size,
        height = size,
        borderRadius = null,
        shape = ShimmerShape.circle;

  const ShimmerLoading.rectangle({
    super.key,
    required this.width,
    required this.height,
    this.borderRadius,
    this.baseColor,
    this.highlightColor,
    this.period,
    this.index,
  }) : shape = ShimmerShape.rectangle;

  /// Text line skeleton with varying width
  const ShimmerLoading.text({
    super.key,
    required this.width,
    this.height = 16.0,
    this.borderRadius,
    this.baseColor,
    this.highlightColor,
    this.period,
    this.index,
  }) : shape = ShimmerShape.rectangle;

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final mediaQuery = MediaQuery.of(context);
    final reducedMotion = mediaQuery.disableAnimations;

    // Platform-specific colors following iOS/Android best practices
    final effectiveBaseColor = baseColor ??
        (isDark
            ? Colors.grey[800]!
            : (isIOS ? Colors.grey[200]! : Colors.grey[300]!));

    final effectiveHighlightColor = highlightColor ??
        (isDark
            ? (isIOS ? Colors.grey[700]! : Colors.grey[600]!)
            : (isIOS ? Colors.grey[50]! : Colors.grey[100]!));

    // Platform-specific border radius
    final defaultRadius = isIOS ? AppRadius.md : AppRadius.lg;
    final effectiveRadius = borderRadius ??
        (shape == ShimmerShape.circle
            ? null
            : BorderRadius.circular(defaultRadius));

    // Optimized animation period (1200ms iOS standard, reduced motion support)
    final effectivePeriod = period ??
        (reducedMotion
            ? const Duration(milliseconds: 2000)
            : const Duration(milliseconds: 1200));

    // Staggered delay for list items
    final delay =
        index != null ? Duration(milliseconds: index! * 50) : Duration.zero;

    Widget shimmerWidget = Shimmer.fromColors(
      baseColor: effectiveBaseColor,
      highlightColor: effectiveHighlightColor,
      period: effectivePeriod,
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: effectiveBaseColor,
          borderRadius: effectiveRadius,
          shape: shape == ShimmerShape.circle
              ? BoxShape.circle
              : BoxShape.rectangle,
        ),
      ),
    );

    // Add fade-in animation for first appearance
    if (index != null && !reducedMotion) {
      shimmerWidget = shimmerWidget
          .animate()
          .fadeIn(delay: delay, duration: 300.ms)
          .slideY(begin: 0.04, end: 0, delay: delay, duration: 300.ms);
    }

    // Performance optimization: isolate repaints
    return RepaintBoundary(child: shimmerWidget);
  }
}

enum ShimmerShape {
  rectangle,
  circle,
}

/// List tile skeleton for list items
class ShimmerListTile extends StatelessWidget {
  final double? height;
  final EdgeInsetsGeometry? padding;
  final int? index;

  const ShimmerListTile({
    super.key,
    this.height,
    this.padding,
    this.index,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final defaultRadius = isIOS ? AppRadius.md : AppRadius.lg;

    return RepaintBoundary(
      child: Container(
        height: height ?? 80,
        padding: padding ??
            EdgeInsets.symmetric(
              horizontal: AppSpacing.lg,
              vertical: AppSpacing.md,
            ),
        child: Row(
          children: [
            // Leading icon/avatar
            ShimmerLoading.circular(
              size: 48,
              index: index,
            ),
            SizedBox(width: AppSpacing.md),
            // Content
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  ShimmerLoading.text(
                    width: double.infinity,
                    height: 16,
                    borderRadius: BorderRadius.circular(defaultRadius),
                    index: index,
                  ),
                  SizedBox(height: AppSpacing.sm),
                  ShimmerLoading.text(
                    width: 150,
                    height: 14,
                    borderRadius: BorderRadius.circular(defaultRadius),
                    index: index,
                  ),
                ],
              ),
            ),
            SizedBox(width: AppSpacing.md),
            // Trailing action
            ShimmerLoading.rectangle(
              width: 60,
              height: 32,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
          ],
        ),
      ),
    );
  }
}

/// Card skeleton matching app card layouts
class ShimmerCard extends StatelessWidget {
  final double? height;
  final EdgeInsetsGeometry? margin;
  final EdgeInsetsGeometry? padding;
  final int? index;
  final bool showHeader;
  final bool showFooter;

  const ShimmerCard({
    super.key,
    this.height,
    this.margin,
    this.padding,
    this.index,
    this.showHeader = true,
    this.showFooter = false,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final defaultRadius = isIOS ? AppRadius.md : AppRadius.lg;

    return RepaintBoundary(
      child: Container(
        height: height ?? 120,
        margin: margin ??
            EdgeInsets.symmetric(
              horizontal: AppSpacing.lg,
              vertical: AppSpacing.md,
            ),
        padding: padding ?? EdgeInsets.all(AppSpacing.lg),
        decoration: BoxDecoration(
          color: AppColors.lightSurface,
          borderRadius: BorderRadius.circular(defaultRadius),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (showHeader) ...[
              Row(
                children: [
                  ShimmerLoading.circular(
                    size: 40,
                    index: index,
                  ),
                  SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        ShimmerLoading.text(
                          width: double.infinity,
                          height: 18,
                          borderRadius: BorderRadius.circular(defaultRadius),
                          index: index,
                        ),
                        SizedBox(height: AppSpacing.xs),
                        ShimmerLoading.text(
                          width: 120,
                          height: 14,
                          borderRadius: BorderRadius.circular(defaultRadius),
                          index: index,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              SizedBox(height: AppSpacing.md),
            ],
            // Main content
            ShimmerLoading.text(
              width: double.infinity,
              height: 16,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
            SizedBox(height: AppSpacing.sm),
            ShimmerLoading.text(
              width: 200,
              height: 16,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
            SizedBox(height: AppSpacing.sm),
            ShimmerLoading.text(
              width: 150,
              height: 16,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
            if (showFooter) ...[
              const Spacer(),
              Row(
                children: [
                  Expanded(
                    child: ShimmerLoading.rectangle(
                      width: double.infinity,
                      height: 40,
                      borderRadius: BorderRadius.circular(defaultRadius),
                      index: index,
                    ),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// Grid skeleton for grid layouts
class ShimmerGrid extends StatelessWidget {
  final int crossAxisCount;
  final double childAspectRatio;
  final double mainAxisSpacing;
  final double crossAxisSpacing;
  final int itemCount;
  final Widget Function(BuildContext, int)? itemBuilder;

  const ShimmerGrid({
    super.key,
    this.crossAxisCount = 2,
    this.childAspectRatio = 1.5,
    this.mainAxisSpacing = AppSpacing.md,
    this.crossAxisSpacing = AppSpacing.md,
    this.itemCount = 4,
    this.itemBuilder,
  });

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: crossAxisCount,
        childAspectRatio: childAspectRatio,
        mainAxisSpacing: mainAxisSpacing,
        crossAxisSpacing: crossAxisSpacing,
      ),
      itemCount: itemCount,
      itemBuilder: itemBuilder ??
          (context, index) => ShimmerCard(
                index: index,
                height: null,
                margin: EdgeInsets.zero,
              ),
    );
  }
}

/// Receipt card skeleton matching ReceiptCard layout
class ShimmerReceiptCard extends StatelessWidget {
  final int? index;

  const ShimmerReceiptCard({
    super.key,
    this.index,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final defaultRadius = isIOS ? AppRadius.md : AppRadius.lg;

    return RepaintBoundary(
      child: Container(
        margin: EdgeInsets.only(bottom: AppSpacing.md),
        padding: EdgeInsets.all(AppSpacing.lg),
        decoration: BoxDecoration(
          color: AppColors.lightSurface,
          borderRadius: BorderRadius.circular(defaultRadius),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header: Icon + receipt number + date
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Row(
                    children: [
                      ShimmerLoading.circular(
                        size: 18,
                        index: index,
                      ),
                      SizedBox(width: AppSpacing.sm),
                      Expanded(
                        child: ShimmerLoading.text(
                          width: double.infinity,
                          height: 16,
                          borderRadius: BorderRadius.circular(defaultRadius),
                          index: index,
                        ),
                      ),
                    ],
                  ),
                ),
                ShimmerLoading.text(
                  width: 100,
                  height: 14,
                  borderRadius: BorderRadius.circular(defaultRadius),
                  index: index,
                ),
              ],
            ),
            SizedBox(height: AppSpacing.md),
            // Amount section
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ShimmerLoading.text(
                  width: 180,
                  height: 28,
                  borderRadius: BorderRadius.circular(defaultRadius),
                  index: index,
                ),
                SizedBox(height: AppSpacing.xs),
                ShimmerLoading.text(
                  width: 120,
                  height: 14,
                  borderRadius: BorderRadius.circular(defaultRadius),
                  index: index,
                ),
              ],
            ),
            SizedBox(height: AppSpacing.md),
            // Details container
            Container(
              padding: EdgeInsets.all(AppSpacing.md),
              decoration: BoxDecoration(
                color: AppColors.logoContainerBackground,
                borderRadius: BorderRadius.circular(AppRadius.sm),
              ),
              child: Column(
                children: List.generate(
                  3,
                  (i) => Padding(
                    padding: EdgeInsets.only(
                      bottom: i < 2 ? AppSpacing.sm : 0,
                    ),
                    child: Row(
                      children: [
                        ShimmerLoading.circular(
                          size: 16,
                          index: index,
                        ),
                        SizedBox(width: AppSpacing.sm),
                        Expanded(
                          child: ShimmerLoading.text(
                            width: double.infinity,
                            height: 14,
                            borderRadius: BorderRadius.circular(defaultRadius),
                            index: index,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            SizedBox(height: AppSpacing.md),
            // Action buttons
            Row(
              children: [
                Expanded(
                  child: ShimmerLoading.rectangle(
                    width: double.infinity,
                    height: 44,
                    borderRadius: BorderRadius.circular(defaultRadius),
                    index: index,
                  ),
                ),
                SizedBox(width: AppSpacing.md),
                Expanded(
                  child: ShimmerLoading.rectangle(
                    width: double.infinity,
                    height: 44,
                    borderRadius: BorderRadius.circular(defaultRadius),
                    index: index,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// Financial summary card skeleton
class ShimmerFinancialCard extends StatelessWidget {
  final int? index;

  const ShimmerFinancialCard({
    super.key,
    this.index,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final defaultRadius = isIOS ? AppRadius.md : AppRadius.lg;

    return RepaintBoundary(
      child: Container(
        padding: EdgeInsets.all(AppSpacing.lg),
        decoration: BoxDecoration(
          color: AppColors.lightSurface,
          borderRadius: BorderRadius.circular(defaultRadius),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: ShimmerLoading.text(
                    width: double.infinity,
                    height: 14,
                    borderRadius: BorderRadius.circular(defaultRadius),
                    index: index,
                  ),
                ),
                ShimmerLoading.circular(
                  size: 24,
                  index: index,
                ),
              ],
            ),
            SizedBox(height: AppSpacing.md),
            ShimmerLoading.text(
              width: 120,
              height: 20,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
          ],
        ),
      ),
    );
  }
}

/// Profit wallet skeleton matching AnimatedProfitWallet layout
class ShimmerProfitWallet extends StatelessWidget {
  final int? index;

  const ShimmerProfitWallet({
    super.key,
    this.index,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final defaultRadius = isIOS ? AppRadius.md : AppRadius.lg;

    return RepaintBoundary(
      child: Container(
        margin: EdgeInsets.symmetric(
          horizontal: AppSpacing.md,
          vertical: AppSpacing.sm,
        ),
        padding: EdgeInsets.symmetric(
          horizontal: AppSpacing.lg,
          vertical: AppSpacing.xl,
        ),
        decoration: BoxDecoration(
          color: AppColors.lightSurface,
          borderRadius: BorderRadius.circular(AppRadius.xl),
        ),
        child: Column(
          children: [
            // Label
            ShimmerLoading.text(
              width: 200,
              height: 16,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
            SizedBox(height: AppSpacing.md),
            // Amount
            ShimmerLoading.text(
              width: 180,
              height: 36,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
          ],
        ),
      ),
    );
  }
}

/// Financial metric card skeleton matching FinancialMetricCard layout
class ShimmerFinancialMetricCard extends StatelessWidget {
  final int? index;
  final bool showProgress;

  const ShimmerFinancialMetricCard({
    super.key,
    this.index,
    this.showProgress = false,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final defaultRadius = isIOS ? AppRadius.md : AppRadius.lg;

    return RepaintBoundary(
      child: Container(
        margin: EdgeInsets.symmetric(horizontal: AppSpacing.md),
        padding: EdgeInsets.all(AppSpacing.md),
        decoration: BoxDecoration(
          color: AppColors.lightSurface,
          borderRadius: BorderRadius.circular(AppRadius.lg),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header: Title and Icon
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: ShimmerLoading.text(
                    width: double.infinity,
                    height: 14,
                    borderRadius: BorderRadius.circular(defaultRadius),
                    index: index,
                  ),
                ),
                SizedBox(width: AppSpacing.sm),
                ShimmerLoading.circular(
                  size: 32,
                  index: index,
                ),
              ],
            ),
            SizedBox(height: AppSpacing.md),
            // Value
            ShimmerLoading.text(
              width: 140,
              height: 24,
              borderRadius: BorderRadius.circular(defaultRadius),
              index: index,
            ),
            if (showProgress) ...[
              SizedBox(height: AppSpacing.md),
              ShimmerLoading.rectangle(
                width: double.infinity,
                height: 6,
                borderRadius: BorderRadius.circular(AppRadius.full),
                index: index,
              ),
            ],
          ],
        ),
      ),
    );
  }
}
