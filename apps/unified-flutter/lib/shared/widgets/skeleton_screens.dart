import 'package:flutter/material.dart';

import 'package:almalakya_mobile/core/design_system/components/skeleton.dart';
import 'package:almalakya_mobile/core/design_system/components/skeleton_layouts.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Slivers for Dashboard: SectionHeader + StatsCards + SectionHeader + UnitCards.
List<Widget> skeletonDashboardSlivers(BuildContext context) {
  final width = MediaQuery.sizeOf(context).width;
  final hp = AppLayout.horizontalPadding(width);

  return [
    SliverToBoxAdapter(
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: hp),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SkeletonBox(width: 120, height: 28, borderRadius: AppRadius.mediumRadius),
            const SizedBox(height: AppSpacing.sm),
          ],
        ),
      ),
    ),
    SliverToBoxAdapter(
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: hp),
        child: SkeletonStatsCards(),
      ),
    ),
    SliverToBoxAdapter(child: SizedBox(height: AppSpacing.sectionGap)),
    SliverToBoxAdapter(
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: hp),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SkeletonBox(width: 80, height: 28, borderRadius: AppRadius.mediumRadius),
            const SizedBox(height: AppSpacing.sm),
          ],
        ),
      ),
    ),
    SliverPadding(
      padding: EdgeInsets.symmetric(horizontal: hp),
      sliver: SliverList(
        delegate: SliverChildBuilderDelegate(
          (context, index) => Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.sm),
            child: const SkeletonUnitCard(),
          ),
          childCount: 5,
        ),
      ),
    ),
    const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.lg)),
  ];
}

/// Slivers for Bills: Header + BillCards.
List<Widget> skeletonBillsSlivers(BuildContext context, {required double topPadding}) {
  return [
    SliverToBoxAdapter(
      child: Padding(
        padding: EdgeInsets.only(
          top: topPadding + AppSpacing.sm,
          left: AppSpacing.md,
          right: AppSpacing.md,
          bottom: AppSpacing.md,
        ),
        child: Align(
          alignment: Alignment.centerRight,
          child: SkeletonBox(width: 140, height: 28, borderRadius: AppRadius.mediumRadius),
        ),
      ),
    ),
    SliverPadding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      sliver: SliverList(
        delegate: SliverChildBuilderDelegate(
          (context, index) => Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.sm),
            child: const SkeletonBillCard(),
          ),
          childCount: 3,
        ),
      ),
    ),
    const SliverToBoxAdapter(child: SizedBox(height: 80)),
  ];
}

/// Slivers for Expenses: Search + filters + upload button + ExpenseCards.
List<Widget> skeletonExpensesSlivers(BuildContext context, {required double topPadding}) {
  return [
    SliverToBoxAdapter(
      child: Padding(
        padding: EdgeInsets.only(
          top: topPadding + AppSpacing.sm,
          left: AppSpacing.md,
          right: AppSpacing.md,
          bottom: AppSpacing.sm,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SkeletonBox(width: 100, height: 24, borderRadius: AppRadius.smallRadius),
            const SizedBox(height: AppSpacing.md),
            SkeletonBox(
              width: double.infinity,
              height: 48,
              borderRadius: AppRadius.mediumRadius,
            ),
            const SizedBox(height: AppSpacing.md),
            SizedBox(
              height: 36,
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: List.generate(
                    4,
                    (_) => Padding(
                      padding: const EdgeInsets.only(left: AppSpacing.sm),
                      child: SkeletonBox(
                        width: 90,
                        height: 36,
                        borderRadius: AppRadius.pillRadius,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    ),
    SliverPadding(
      padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.sm, AppSpacing.md, AppSpacing.md),
      sliver: SliverList(
        delegate: SliverChildBuilderDelegate(
          (context, index) => Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.sm),
            child: const SkeletonExpenseCard(),
          ),
          childCount: 3,
        ),
      ),
    ),
    const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.xl)),
  ];
}

/// Slivers for Payments: Building header + floor dropdown + search + filter chips + UnitCards.
List<Widget> skeletonPaymentsSlivers(BuildContext context) {
  return [
    SliverToBoxAdapter(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.sm, AppSpacing.md, 0),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SkeletonBox(width: 120, height: 22, borderRadius: AppRadius.smallRadius),
                  const SizedBox(height: AppSpacing.xs),
                  SkeletonBox(width: 80, height: 16, borderRadius: AppRadius.smallRadius),
                ],
              ),
            ),
            SkeletonBox(width: 16, height: 16, borderRadius: BorderRadius.circular(4)),
          ],
        ),
      ),
    ),
    SliverToBoxAdapter(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.sm, AppSpacing.md, AppSpacing.sm),
        child: SkeletonBox(
          width: double.infinity,
          height: 56,
          borderRadius: AppRadius.mediumRadius,
        ),
      ),
    ),
    SliverToBoxAdapter(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.sm, AppSpacing.md, AppSpacing.md),
        child: SkeletonBox(
          width: double.infinity,
          height: 56,
          borderRadius: AppRadius.mediumRadius,
        ),
      ),
    ),
    SliverToBoxAdapter(
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
        child: Row(
          children: List.generate(
            3,
            (_) => Padding(
              padding: const EdgeInsets.only(left: AppSpacing.sm),
              child: SkeletonBox(
                width: 70,
                height: 36,
                borderRadius: AppRadius.pillRadius,
              ),
            ),
          ),
        ),
      ),
    ),
    SliverPadding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      sliver: SliverList(
        delegate: SliverChildBuilderDelegate(
          (context, index) => Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.sm),
            child: const SkeletonUnitCard(),
          ),
          childCount: 5,
        ),
      ),
    ),
    const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.xl)),
  ];
}

/// Slivers for Tenants Portal: ComplaintCards.
List<Widget> skeletonTenantsPortalSlivers(BuildContext context) {
  return [
    SliverToBoxAdapter(child: SizedBox(height: AppSpacing.sm)),
    SliverPadding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      sliver: SliverList(
        delegate: SliverChildBuilderDelegate(
          (context, index) => Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.sm),
            child: const SkeletonComplaintCard(),
          ),
          childCount: 5,
        ),
      ),
    ),
    const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.xl)),
  ];
}

/// Widget for Notifications screen: ListView of NotificationTiles.
Widget skeletonNotificationsContent(BuildContext context) {
  return ListView.separated(
    padding: const EdgeInsets.all(AppSpacing.md),
    physics: const NeverScrollableScrollPhysics(),
    itemCount: 6,
    separatorBuilder: (_, __) => const SizedBox(height: AppSpacing.sm),
    itemBuilder: (_, __) => const SkeletonNotificationTile(),
  );
}

/// Slivers for First screen: DatePicker + intro + BuildingCards.
List<Widget> skeletonFirstScreenSlivers(BuildContext context) {
  return [
    SliverToBoxAdapter(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
        child: SkeletonBox(
          width: double.infinity,
          height: 56,
          borderRadius: AppRadius.mediumRadius,
        ),
      ),
    ),
    SliverToBoxAdapter(child: _SkeletonIntroBlock()),
    SliverToBoxAdapter(child: SizedBox(height: AppSpacing.sectionGap)),
    SliverToBoxAdapter(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
        child: SkeletonBox(width: 120, height: 24, borderRadius: AppRadius.smallRadius),
      ),
    ),
    SliverToBoxAdapter(child: SizedBox(height: AppSpacing.sm)),
    SliverPadding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      sliver: SliverList(
        delegate: SliverChildBuilderDelegate(
          (context, index) => Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.sm),
            child: const SkeletonBuildingCard(),
          ),
          childCount: 4,
        ),
      ),
    ),
    const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.lg)),
  ];
}

class _SkeletonIntroBlock extends StatelessWidget {
  const _SkeletonIntroBlock();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SkeletonBox(width: 220, height: 20, borderRadius: AppRadius.smallRadius),
          const SizedBox(height: AppSpacing.xs),
          SkeletonBox(width: 280, height: 16, borderRadius: AppRadius.smallRadius),
        ],
      ),
    );
  }
}
