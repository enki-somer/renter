import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/data/models/building.dart';
import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';

/// First screen when no building is selected: date picker, step-one intro, building list only.
/// No app bar; full app (tabs) is reachable after selecting a building.
class CollectorFirstScreen extends ConsumerStatefulWidget {
  const CollectorFirstScreen({super.key});

  @override
  ConsumerState<CollectorFirstScreen> createState() =>
      _CollectorFirstScreenState();
}

class _CollectorFirstScreenState extends ConsumerState<CollectorFirstScreen> {
  @override
  Widget build(BuildContext context) {
    final buildingsAsync = ref.watch(collectorBuildingsProvider);
    final month = ref.watch(collectorMonthProvider);
    final year = ref.watch(collectorYearProvider);
    final statsMap = ref.watch(perBuildingStatsProvider);
    final authState = ref.watch(authStateProvider);
    final user = authState.user;

    return Scaffold(
      body: Directionality(
        textDirection: TextDirection.rtl,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _ProfileHeaderBar(
              user: user,
              onProfileTap: () => context.push('/collector/profile'),
              onLogoutTap: () async {
                await ref.read(authStateProvider.notifier).logout();
                if (context.mounted) context.go('/login');
              },
            ),
            Expanded(
              child: buildingsAsync.when(
                data: (buildings) {
                  if (buildings.isEmpty) {
                    return RefreshIndicator(
                      onRefresh: () async {
                        // ignore: unused_result
                        ref.refresh(collectorBuildingsProvider);
                        // ignore: unused_result
                        ref.refresh(collectorDashboardProvider);
                      },
                      child: SingleChildScrollView(
                        physics: const AlwaysScrollableScrollPhysics(),
                        child: ConstrainedBox(
                          constraints: BoxConstraints(
                            minHeight: MediaQuery.of(context).size.height - 120,
                          ),
                          child: const Center(
                            child: DesignEmptyState(
                              icon: Icons.apartment_outlined,
                              title: 'لا توجد مباني معينة',
                            ),
                          ),
                        ),
                      ),
                    );
                  }
                  return ResponsiveLayout(
                    child: RefreshIndicator(
                      onRefresh: () async {
                        // ignore: unused_result
                        ref.refresh(collectorBuildingsProvider);
                        // ignore: unused_result
                        ref.refresh(collectorDashboardProvider);
                      },
                      child: CustomScrollView(
                        physics: const AlwaysScrollableScrollPhysics(),
                        slivers: [
                          SliverToBoxAdapter(
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: AppSpacing.md,
                                vertical: AppSpacing.sm,
                              ),
                              child: _DatePickerCard(
                                month: month,
                                year: year,
                                onMonthChanged: (m) => ref
                                    .read(collectorMonthProvider.notifier)
                                    .state = m,
                                onYearChanged: (y) => ref
                                    .read(collectorYearProvider.notifier)
                                    .state = y,
                              ),
                            ),
                          ),
                          const SliverToBoxAdapter(child: _IntroBlock()),
                          SliverToBoxAdapter(
                              child:
                                  SizedBox(height: AppSpacing.sectionGap)),
                          const SliverToBoxAdapter(
                              child: SectionHeader(title: 'المباني المخصصة')),
                          const SliverToBoxAdapter(
                              child: SizedBox(height: AppSpacing.sm)),
                          SliverList(
                            delegate: SliverChildBuilderDelegate(
                              (context, index) {
                                final building = buildings[index];
                                final stats = statsMap[building.id];
                                return Padding(
                                  padding: const EdgeInsets.only(
                                      bottom: AppSpacing.sm),
                                  child: _BuildingCard(
                                    building: building,
                                    stats: stats,
                                    onTap: () {
                                      ref
                                          .read(selectedBuildingIdProvider
                                              .notifier)
                                          .state = building.id;
                                      ref
                                          .read(selectedFloorIdProvider
                                              .notifier)
                                          .state = null;
                                      context.go('/collector/payments');
                                    },
                                  ),
                                );
                              },
                              childCount: buildings.length,
                            ),
                          ),
                          const SliverToBoxAdapter(
                              child: SizedBox(height: AppSpacing.lg)),
                        ],
                      ),
                    ),
                  );
                },
                loading: () => CustomScrollView(
                  slivers: skeletonFirstScreenSlivers(context),
                ),
                error: (err, _) => Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(err is ApiException ? err.message : err.toString(), textAlign: TextAlign.center),
                      const SizedBox(height: AppSpacing.md),
                      TextButton(
                        onPressed: () => ref.refresh(collectorBuildingsProvider),
                        child: const Text('إعادة المحاولة'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ProfileHeaderBar extends StatelessWidget {
  const _ProfileHeaderBar({
    required this.user,
    required this.onProfileTap,
    required this.onLogoutTap,
  });

  final User? user;
  final VoidCallback onProfileTap;
  final VoidCallback onLogoutTap;

  String _initials(User u) {
    final n = u.name?.trim();
    if (n != null && n.isNotEmpty) {
      final parts = n.split(RegExp(r'\s+'));
      if (parts.length >= 2) {
        return '${parts.first[0]}${parts.last[0]}'.toUpperCase();
      }
      return n.length >= 2 ? n.substring(0, 2).toUpperCase() : n.toUpperCase();
    }
    final e = u.email?.trim();
    if (e != null && e.isNotEmpty) return e.substring(0, 1).toUpperCase();
    return '?';
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final topPadding = MediaQuery.of(context).padding.top;
    final accentColor = isDark ? DesignColors.darkAccent : DesignColors.lightAccent;

    return Container(
      padding: EdgeInsets.only(
        top: topPadding,
        left: AppSpacing.md,
        right: AppSpacing.md,
        bottom: AppSpacing.sm,
      ),
      decoration: BoxDecoration(
        color: theme.scaffoldBackgroundColor,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          IconButton(
            onPressed: onLogoutTap,
            icon: const Icon(Icons.logout_rounded),
            style: IconButton.styleFrom(
              minimumSize: const Size(AppA11y.minTouchTarget, AppA11y.minTouchTarget),
              tapTargetSize: MaterialTapTargetSize.shrinkWrap,
            ),
          ),
          const Spacer(),
          Material(
            elevation: AppElevation.level1,
            shadowColor: DesignColors.shadowColor,
            borderRadius: AppRadius.pillRadius,
            color: accentColor.withValues(alpha: 0.2),
            child: InkWell(
              onTap: onProfileTap,
              borderRadius: AppRadius.pillRadius,
              child: Container(
                width: AppA11y.minTouchTarget,
                height: AppA11y.minTouchTarget,
                alignment: Alignment.center,
                child: user != null
                    ? Text(
                        _initials(user!),
                        style: theme.textTheme.titleMedium?.copyWith(
                          color: accentColor,
                          fontWeight: FontWeight.w600,
                        ),
                      )
                    : Icon(Icons.person_rounded, color: accentColor, size: 24),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Period filter: system tokens only. Label=caption, elevation=level1, mediumRadius, no border.
/// Entire card tappable; opens period sheet. See design_system/docs/PERIOD_SELECTION_REFINEMENT.md.
class _DatePickerCard extends StatelessWidget {
  const _DatePickerCard({
    required this.month,
    required this.year,
    required this.onMonthChanged,
    required this.onYearChanged,
  });

  final int month;
  final int year;
  final ValueChanged<int> onMonthChanged;
  final ValueChanged<int> onYearChanged;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;

    final labelColor = cs.onSurfaceVariant;
    final valueColor = cs.onSurface;

    return Semantics(
      label: 'فترة التحصيل، اختر الشهر والسنة',
      hint: 'اضغط لتغيير الشهر والسنة',
      button: true,
      child: Material(
        elevation: AppElevation.level1,
        shadowColor: DesignColors.shadowColor,
        borderRadius: AppRadius.mediumRadius,
        color: theme.cardTheme.color ?? theme.cardColor,
        child: InkWell(
          onTap: () => HeaderPeriodSelector.showSheet(
            context,
            month: month,
            year: year,
            onMonthChanged: onMonthChanged,
            onYearChanged: onYearChanged,
          ),
          borderRadius: AppRadius.mediumRadius,
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.md, // slightly more breathing room
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // Leading icon (one icon only, keep it consistent)
                Icon(
                  Icons.calendar_month_outlined,
                  size: 20,
                  color: cs.primary,
                ),
                const SizedBox(width: AppSpacing.sm),

                // Text stack: label + current value (stronger hierarchy)
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        'فترة التحصيل',
                        style: AppTypography.caption(color: labelColor),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: AppSpacing.xs),
                      Text(
                        // Format however your app formats month/year
                        '$month / $year',
                        style: theme.textTheme.titleMedium
                            ?.copyWith(color: valueColor),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),

                const SizedBox(width: AppSpacing.sm),

                // Clear affordance that it's changeable
                Icon(
                  Icons.chevron_left, // RTL-friendly “go into”
                  size: 22,
                  color: labelColor,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _IntroBlock extends StatelessWidget {
  const _IntroBlock();

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            'اختر مبنى للبدء في عملية التحصيل',
            style: theme.textTheme.bodyLarge,
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            'قم بالضغط على المبنى الذي تريد التحصيل منه',
            style: theme.textTheme.bodyMedium?.copyWith(
              color: theme.textTheme.bodySmall?.color,
            ),
          ),
        ],
      ),
    );
  }
}

class _BuildingCard extends StatelessWidget {
  final Building building;
  final BuildingStats? stats;
  final VoidCallback onTap;

  const _BuildingCard({
    required this.building,
    required this.stats,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final name = building.nameAr.isNotEmpty ? building.nameAr : building.id;
    final s = stats ??
        const BuildingStats(
          unitCount: 0,
          unpaidCount: 0,
          paidCount: 0,
          partialCount: 0,
          collected: 0,
          expected: 0,
          collectionRatePercent: 0,
        );
    final dangerColor =
        isDark ? DesignColors.darkDanger : DesignColors.lightDanger;
    final successColor =
        isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
    final infoColor = isDark ? DesignColors.darkInfo : DesignColors.lightInfo;
    final warningColor =
        isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
    final textColor =
        theme.textTheme.bodyLarge?.color ?? theme.colorScheme.onSurface;

    return Semantics(
      label: 'الدخول إلى مبنى $name',
      button: true,
      child: Container(
        decoration: BoxDecoration(
          color: theme.cardTheme.color,
          borderRadius: AppRadius.mediumRadius,
          border: Border.all(
            color: theme.dividerColor,
            width: 1,
          ),
          boxShadow: AppElevation.shadow(1, color: DesignColors.shadowColor),
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: onTap,
            borderRadius: AppRadius.mediumRadius,
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.md),
              child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                Icon(Icons.arrow_back, size: 24, color: textColor),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(name, style: theme.textTheme.titleMedium),
                      Text(
                        '${s.unitCount} وحدة',
                        style: theme.textTheme.bodySmall,
                      ),
                    ],
                  ),
                ),
                Icon(Icons.apartment_rounded, size: 28, color: dangerColor),
              ],
            ),
            const SizedBox(height: AppSpacing.md),
            Row(
              children: [
                Expanded(
                  child: _StatBlock(
                    label: 'غير مدفوع',
                    value: '${s.unpaidCount}',
                    valueColor: dangerColor,
                    backgroundColor: dangerColor.withValues(alpha: 0.2),
                    onTap: onTap,
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: _StatBlock(
                    label: 'مدفوع',
                    value: '${s.paidCount}',
                    valueColor: successColor,
                    backgroundColor: successColor.withValues(alpha: 0.2),
                    onTap: onTap,
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.sm),
            Row(
              children: [
                Expanded(
                  child: _StatBlock(
                    label: 'نسبة التحصيل',
                    value: '${s.collectionRatePercent.toStringAsFixed(1)}%',
                    valueColor: dangerColor,
                    backgroundColor: infoColor.withValues(alpha: 0.2),
                    onTap: onTap,
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: _StatBlock(
                    label: 'جزئي',
                    value: '${s.partialCount}',
                    valueColor: warningColor,
                    backgroundColor: warningColor.withValues(alpha: 0.2),
                    onTap: onTap,
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.md),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Directionality(
                  textDirection: TextDirection.ltr,
                  child: Text(
                    '${formatAmount(s.collected)} د.ع',
                    style: theme.textTheme.titleSmall
                        ?.copyWith(color: successColor),
                  ),
                ),
                Text('المحصل', style: theme.textTheme.bodySmall),
              ],
            ),
            const SizedBox(height: AppSpacing.xs),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Directionality(
                  textDirection: TextDirection.ltr,
                  child: Text(
                    '${formatAmount(s.expected)} د.ع',
                    style:
                        theme.textTheme.titleSmall?.copyWith(color: textColor),
                  ),
                ),
                Text('المتوقع', style: theme.textTheme.bodySmall),
              ],
            ),
          ],
        ),
            ),
          ),
        ),
      ),
    );
  }
}

class _StatBlock extends StatelessWidget {
  final String label;
  final String value;
  final Color valueColor;
  final Color backgroundColor;
  final VoidCallback onTap;

  const _StatBlock({
    required this.label,
    required this.value,
    required this.valueColor,
    required this.backgroundColor,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Material(
      color: backgroundColor,
      borderRadius: AppRadius.smallRadius,
      child: InkWell(
        onTap: onTap,
        borderRadius: AppRadius.smallRadius,
        child: Padding(
          padding: const EdgeInsets.symmetric(
            vertical: AppSpacing.sm,
            horizontal: AppSpacing.sm,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                label,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.textTheme.bodyLarge?.color,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: AppSpacing.xs),
              Text(
                value,
                style: theme.textTheme.titleMedium?.copyWith(
                  color: valueColor,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
