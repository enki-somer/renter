import 'package:flutter/material.dart';

import 'package:almalakya_mobile/core/design_system/components/skeleton.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Three FinancialCard-shaped stat boxes in a Row (Dashboard).
class SkeletonStatsCards extends StatelessWidget {
  const SkeletonStatsCards({super.key});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: LayoutBuilder(
            builder: (context, constraints) => SkeletonBox(
              width: constraints.maxWidth,
              height: 100,
              borderRadius: AppRadius.largeRadius,
            ),
          ),
        ),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: LayoutBuilder(
            builder: (context, constraints) => SkeletonBox(
              width: constraints.maxWidth,
              height: 100,
              borderRadius: AppRadius.largeRadius,
            ),
          ),
        ),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: LayoutBuilder(
            builder: (context, constraints) => SkeletonBox(
              width: constraints.maxWidth,
              height: 100,
              borderRadius: AppRadius.largeRadius,
            ),
          ),
        ),
      ],
    );
  }
}

/// Unit card skeleton: avatar + lines + action area (Dashboard, Payments).
class SkeletonUnitCard extends StatelessWidget {
  const SkeletonUnitCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: AppSpacing.listItemPadding,
      decoration: BoxDecoration(
        color: Theme.of(context).cardTheme.color ?? Theme.of(context).colorScheme.surface,
        borderRadius: AppRadius.mediumRadius,
        border: Border.all(
          color: Theme.of(context).dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
        boxShadow: AppElevation.shadow(1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              const SkeletonCircle(size: 40),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SkeletonText(widthFactor: 0.85, height: 16),
                    const SizedBox(height: AppSpacing.xs),
                    const SkeletonText(widthFactor: 0.5, height: 12),
                  ],
                ),
              ),
              SkeletonBox(width: 60, height: 24, borderRadius: AppRadius.pillRadius),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              SkeletonBox(width: 80, height: 32, borderRadius: AppRadius.mediumRadius),
              const SizedBox(width: AppSpacing.sm),
              SkeletonBox(width: 80, height: 32, borderRadius: AppRadius.mediumRadius),
            ],
          ),
        ],
      ),
    );
  }
}

/// Bill card skeleton: icon, title, amount, date, recipients.
class SkeletonBillCard extends StatelessWidget {
  const SkeletonBillCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: Theme.of(context).cardTheme.color ?? Theme.of(context).colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: Theme.of(context).dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
        boxShadow: AppElevation.shadow(1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SkeletonCircle(size: 32),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SkeletonText(width: 120, height: 16),
                    const SizedBox(height: AppSpacing.xs),
                    const SkeletonText(width: 80, height: 14),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          const SkeletonText(width: 100, height: 20),
          const SizedBox(height: AppSpacing.xs),
          const SkeletonText(width: 140, height: 12),
        ],
      ),
    );
  }
}

/// Expense card skeleton: image area + title + amount + status.
class SkeletonExpenseCard extends StatelessWidget {
  const SkeletonExpenseCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: Theme.of(context).colorScheme.outline.withValues(alpha: 0.12),
          width: 1,
        ),
        boxShadow: [
          BoxShadow(
            color: DesignColors.shadowColor,
            blurRadius: 6,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SkeletonBox(
                width: 44,
                height: 44,
                borderRadius: AppRadius.mediumRadius,
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SkeletonText(width: 140, height: 16),
                    const SizedBox(height: AppSpacing.xs),
                    const SkeletonText(width: 80, height: 14),
                    const SizedBox(height: AppSpacing.xs),
                    const SkeletonText(width: 60, height: 12),
                  ],
                ),
              ),
              SkeletonBox(width: 70, height: 24, borderRadius: AppRadius.smallRadius),
            ],
          ),
        ],
      ),
    );
  }
}

/// Building card skeleton: icon + name + stats row (First screen).
class SkeletonBuildingCard extends StatelessWidget {
  const SkeletonBuildingCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: Theme.of(context).cardTheme.color,
        borderRadius: AppRadius.mediumRadius,
        border: Border.all(
          color: Theme.of(context).dividerColor,
          width: 1,
        ),
        boxShadow: AppElevation.shadow(1, color: DesignColors.shadowColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              SkeletonBox(width: 24, height: 24, borderRadius: AppRadius.smallRadius),
              const SizedBox(width: AppSpacing.sm),
              const Expanded(
                child: SkeletonText(widthFactor: 0.6, height: 18),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: LayoutBuilder(
                  builder: (context, constraints) => SkeletonBox(
                    width: constraints.maxWidth,
                    height: 36,
                    borderRadius: AppRadius.smallRadius,
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: LayoutBuilder(
                  builder: (context, constraints) => SkeletonBox(
                    width: constraints.maxWidth,
                    height: 36,
                    borderRadius: AppRadius.smallRadius,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/// Notification tile skeleton: leading icon + 2 lines + trailing.
class SkeletonNotificationTile extends StatelessWidget {
  const SkeletonNotificationTile({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerHighest.withValues(alpha: 0.5),
        borderRadius: AppRadius.mediumRadius,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SkeletonBox(
                width: 40,
                height: 24,
                borderRadius: AppRadius.smallRadius,
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SkeletonText(widthFactor: 0.9, height: 16),
                    const SizedBox(height: AppSpacing.xs),
                    const SkeletonText(widthFactor: 0.6, height: 12),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/// Complaint card skeleton: title + body snippet + action.
class SkeletonComplaintCard extends StatelessWidget {
  const SkeletonComplaintCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: AppSpacing.cardPadding,
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: Theme.of(context).dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
        boxShadow: AppElevation.shadow(1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Expanded(
                child: SkeletonText(widthFactor: 0.85, height: 18),
              ),
              const SizedBox(width: AppSpacing.sm),
              SkeletonBox(width: 70, height: 24, borderRadius: AppRadius.smallRadius),
            ],
          ),
          const SizedBox(height: AppSpacing.xs),
          const SkeletonText(widthFactor: 0.5, height: 12),
          const SizedBox(height: AppSpacing.sm),
          Row(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              SkeletonBox(width: 100, height: 36, borderRadius: AppRadius.mediumRadius),
            ],
          ),
        ],
      ),
    );
  }
}
