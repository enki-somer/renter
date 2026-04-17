import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../../domain/models/owner_building.dart';
import '../../../domain/models/owner_financial_summary.dart';
import '../../providers/owner_providers.dart';
import '../owner_notification_panel.dart';
import '../warm_ripple_card.dart';
import 'premium_overview_period_sheet.dart';

// ─────────────────────────────────────────────────────────────────────────────
class _DC {
  static const primary = Color(0xFF4F46E5);
  static const accent = Color(0xFFF59E0B);
  static const background = Color(0xFFF8FAFC);
  static const surface = Color(0xFFFFFFFF);
  static const primaryText = Color(0xFF0F172A);
  static const secondText = Color(0xFF64748B);
  static const error = Color(0xFFEF4444);
  static const success = Color(0xFF10B981);
  static const divider = Color(0xFFE2E8F0);

  static const xs = 4.0;
  static const sm = 8.0;
  static const md = 16.0;
  static const lg = 24.0;
  static const xl = 32.0;

  static const rSm = 8.0;
  static const rMd = 16.0;
  static const rLg = 24.0;
}

TextStyle _cairo(
        {double size = 14,
        FontWeight weight = FontWeight.w400,
        Color? color,
        double height = 1.35}) =>
    GoogleFonts.cairo(
        fontSize: size, fontWeight: weight, color: color, height: height);

TextStyle _tajawal(
        {double size = 14,
        FontWeight weight = FontWeight.w400,
        Color? color,
        double height = 1.45}) =>
    GoogleFonts.tajawal(
        fontSize: size, fontWeight: weight, color: color, height: height);

class PremiumOverviewTab extends ConsumerStatefulWidget {
  final VoidCallback? onNavigateToBuildings;

  const PremiumOverviewTab({
    super.key,
    this.onNavigateToBuildings,
  });

  @override
  ConsumerState<PremiumOverviewTab> createState() => _PremiumOverviewTabState();
}

class _PremiumOverviewTabState extends ConsumerState<PremiumOverviewTab> {
  final ScrollController _scroll = ScrollController();

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  DashboardParams _params(OwnerFilterState f) => DashboardParams(
        month: f.date.month,
        year: f.date.year,
        buildingId: f.buildingId,
      );

  Future<void> _onRefresh() async {
    final f = ref.read(ownerFilterProvider);
    final p = _params(f);
    ref.invalidate(ownerDashboardProvider(p));
    ref.invalidate(ownerNetTrendProvider);
    await ref.read(ownerDashboardProvider(p).future);
  }

  /// Clears the Rive bottom tab bar + home indicator (see my_buildings_tab).
  double _bottomTabClearance(BuildContext context) {
    final safe = MediaQuery.paddingOf(context).bottom;
    return safe + 100;
  }

  @override
  Widget build(BuildContext context) {
    final filter = ref.watch(ownerFilterProvider);
    final params = _params(filter);
    final dashboardAsync = ref.watch(ownerDashboardProvider(params));
    final unreadAsync = ref.watch(unreadCountProvider);
    final trendAsync = ref.watch(ownerNetTrendProvider);

    return Scaffold(
      backgroundColor: _DC.background,
      body: SafeArea(
        bottom: false,
        child: RefreshIndicator(
          color: _DC.primary,
          onRefresh: _onRefresh,
          child: dashboardAsync.when(
            data: (dashboard) {
              return CustomScrollView(
                controller: _scroll,
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverToBoxAdapter(
                    child: _buildTopBar(
                      context,
                      unreadCount: unreadAsync.valueOrNull ?? 0,
                      filter: filter,
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: _buildHeroCard(
                      context,
                      summary: dashboard.financialSummary,
                      buildings: dashboard.buildings,
                      filter: filter,
                    ),
                  ),
                  SliverToBoxAdapter(
                      child: _buildBuildingChips(
                          context, dashboard.buildings, filter)),
                  SliverToBoxAdapter(
                    child: _buildStatGrid(dashboard.financialSummary),
                  ),
                  SliverToBoxAdapter(
                    child: _buildMonthlyChart(context, trendAsync),
                  ),
                  SliverToBoxAdapter(
                    child: _buildBuildingContribution(
                      context,
                      buildings: dashboard.buildings,
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: SizedBox(height: _bottomTabClearance(context)),
                  ),
                ],
              );
            },
            loading: () => ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              children: const [
                SizedBox(height: 120),
                Center(child: CircularProgressIndicator(color: _DC.primary)),
              ],
            ),
            error: (e, _) => ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              children: [
                Padding(
                  padding: const EdgeInsets.all(_DC.lg),
                  child: Text(
                    'تعذر تحميل لوحة المالك',
                    textAlign: TextAlign.center,
                    style: _cairo(
                        size: 16, weight: FontWeight.w600, color: _DC.error),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTopBar(
    BuildContext context, {
    required int unreadCount,
    required OwnerFilterState filter,
  }) {
    final periodLabel =
        '${_monthNameAr(filter.date.month)} ${filter.date.year}';

    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, _DC.md),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          const SizedBox(width: 44),
          Expanded(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'لوحة المالك',
                  textAlign: TextAlign.center,
                  style: _cairo(
                      size: 22,
                      weight: FontWeight.w700,
                      color: _DC.primaryText,
                      height: 1.3),
                ),
                const SizedBox(height: 4),
                Text(
                  periodLabel,
                  textAlign: TextAlign.center,
                  style: _tajawal(
                      size: 12, weight: FontWeight.w600, color: _DC.secondText),
                ),
              ],
            ),
          ),
          _BorderedIconButton(
            icon: Icons.notifications_none_rounded,
            badgeCount: unreadCount,
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => const OwnerNotificationPanel(),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildHeroCard(
    BuildContext context, {
    required OwnerFinancialSummary summary,
    required List<OwnerBuilding> buildings,
    required OwnerFilterState filter,
  }) {
    final net = summary.netAmount;
    final netStr = formatIqd(net);

    OwnerBuilding? selected;
    if (filter.buildingId != null) {
      for (final b in buildings) {
        if (b.building.id == filter.buildingId) {
          selected = b;
          break;
        }
      }
    }

    final sharePct = selected?.sharePercentage;
    final showSharePill = filter.buildingId != null && sharePct != null;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: _DC.lg),
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(_DC.rLg),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF4F46E5).withOpacity(0.15),
              blurRadius: 24,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: WarmRippleCard(
          height: showSharePill ? 220 : 190,
          borderRadius: BorderRadius.circular(_DC.rLg),
          child: Padding(
            padding: const EdgeInsets.all(_DC.xl),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                if (showSharePill) ...[
                  Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: _DC.md, vertical: _DC.xs),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(9999),
                    ),
                    child: Text(
                      'حصة الملكية: ${sharePct.toStringAsFixed(0)}%',
                      style: _tajawal(
                          size: 10,
                          weight: FontWeight.w600,
                          color: Colors.white,
                          height: 1.2),
                    ),
                  ),
                  const SizedBox(height: _DC.sm),
                ],
                Text(
                  'الرصيد النهائي',
                  style: _cairo(
                    size: 17,
                    weight: FontWeight.w600,
                    color: Colors.white.withOpacity(0.80),
                    height: 1.35,
                  ),
                ),
                const SizedBox(height: _DC.sm),
                Text(
                  netStr,
                  style: _cairo(
                    size: 32,
                    weight: FontWeight.w800,
                    color: Colors.white,
                    height: 1.2,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  bool _isCurrentCalendarMonth(DateTime d) {
    final n = DateTime.now();
    return d.year == n.year && d.month == n.month;
  }

  void _resetMonthToCurrent() {
    final n = DateTime.now();
    ref
        .read(ownerFilterProvider.notifier)
        .setDate(DateTime(n.year, n.month, 1));
    final f = ref.read(ownerFilterProvider);
    final p = _params(f);
    ref.invalidate(ownerDashboardProvider(p));
    ref.invalidate(ownerNetTrendProvider);
  }

  Widget _buildBuildingChips(
    BuildContext context,
    List<OwnerBuilding> buildings,
    OwnerFilterState filter,
  ) {
    final showMonthReset = !_isCurrentCalendarMonth(filter.date);

    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.lg, _DC.lg, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'اختر العقار',
            style: _tajawal(
                size: 14, weight: FontWeight.w600, color: _DC.primaryText),
          ),
          const SizedBox(height: _DC.sm),
          if (showMonthReset)
            TextButton.icon(
              onPressed: _resetMonthToCurrent,
              icon: const Icon(Icons.restart_alt_rounded,
                  size: 20, color: _DC.primary),
              label: Text(
                'العودة للشهر الحالي',
                style: _tajawal(
                    size: 13, weight: FontWeight.w600, color: _DC.primary),
              ),
              style: TextButton.styleFrom(
                padding:
                    const EdgeInsets.symmetric(horizontal: _DC.xs, vertical: 0),
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                alignment: AlignmentDirectional.centerStart,
              ),
            ),
          if (showMonthReset) const SizedBox(height: _DC.sm),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.only(bottom: _DC.sm),
            child: Row(
              children: [
                _PeriodFilterIconButton(
                  onTap: () => showPremiumOverviewPeriodSheet(context, ref),
                ),
                const SizedBox(width: _DC.sm),
                _FilterChip(
                  label: 'جميع العقارات',
                  selected: filter.buildingId == null,
                  onTap: () {
                    ref.read(ownerFilterProvider.notifier).setBuildingId(null);
                  },
                ),
                const SizedBox(width: _DC.sm),
                ...buildings.map(
                  (b) => Padding(
                    padding: const EdgeInsets.only(left: _DC.sm),
                    child: _FilterChip(
                      label: b.building.nameAr,
                      selected: filter.buildingId == b.building.id,
                      onTap: () {
                        ref
                            .read(ownerFilterProvider.notifier)
                            .setBuildingId(b.building.id);
                      },
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatGrid(OwnerFinancialSummary summary) {
    final col = summary.totalCollectionsShare;
    final exp = summary.totalExpensesShare;
    final net = summary.netAmount;
    final stl = summary.settlementsThisPeriod;
    final cancelRef = summary.cancellationRefundsShare;
    final cancelRs = summary.cancellationRefundsRentServicesShare;
    final cancelIns = summary.cancellationRefundsInsuranceShare;
    String? refundSubtitle;
    if (cancelRef > 0) {
      if (cancelRs > 0 && cancelIns > 0) {
        refundSubtitle =
            'إيجار وخدمات: ${formatIqdValue(cancelRs)} · تأمين: ${formatIqdValue(cancelIns)}';
      } else if (cancelRs > 0) {
        refundSubtitle = 'يُخصم من حصة التحصيل (إيجار وخدمات)';
      } else if (cancelIns > 0) {
        refundSubtitle = 'يُخصم من حصة التأمين';
      }
    }

    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: _StatCard(
                  icon: Icons.payments_rounded,
                  iconColor: _DC.success,
                  label: 'إيرادات حصتك',
                  value: formatIqdValue(col),
                  unit: 'IQD',
                ),
              ),
              const SizedBox(width: _DC.md),
              Expanded(
                child: _StatCard(
                  icon: Icons.output_rounded,
                  iconColor: _DC.error,
                  label: 'المصاريف على حصتك',
                  value: formatIqdValue(exp),
                  unit: 'IQD',
                ),
              ),
            ],
          ),
          if (cancelRef > 0) ...[
            const SizedBox(height: _DC.md),
            SizedBox(
              width: double.infinity,
              child: _StatCard(
                icon: Icons.undo_rounded,
                iconColor: _DC.accent,
                label: 'استرداد فسخ عقد (حصتك)',
                value: formatIqdValue(cancelRef),
                unit: 'IQD',
                subtitle: refundSubtitle,
              ),
            ),
          ],
          const SizedBox(height: _DC.md),
          Row(
            children: [
              Expanded(
                child: _StatCard(
                  icon: Icons.trending_up_rounded,
                  iconColor: _DC.primary,
                  label: 'رصيدك الصافي',
                  value: formatIqdValue(net),
                  unit: 'IQD',
                ),
              ),
              const SizedBox(width: _DC.md),
              Expanded(
                child: _StatCard(
                  icon: Icons.hourglass_empty_rounded,
                  iconColor: _DC.accent,
                  label: 'تسوية السلف',
                  value: formatIqdValue(stl),
                  unit: 'IQD',
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMonthlyChart(
      BuildContext context, AsyncValue<List<OwnerNetTrendPoint>> trendAsync) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, 0),
      child: trendAsync.when(
        data: (points) => _MonthlyChartCard(points: points),
        loading: () => const SizedBox(
          height: 220,
          child: Center(child: CircularProgressIndicator(color: _DC.primary)),
        ),
        error: (_, __) => const SizedBox.shrink(),
      ),
    );
  }

  Widget _buildBuildingContribution(
    BuildContext context, {
    required List<OwnerBuilding> buildings,
  }) {
    final ranked = List<OwnerBuilding>.from(buildings);
    ranked.sort((a, b) {
      final c = b.periodRentOutstanding.compareTo(a.periodRentOutstanding);
      if (c != 0) return c;
      return b.periodRentExpected.compareTo(a.periodRentExpected);
    });

    final items = <_RankItem>[];
    for (var i = 0; i < ranked.length; i++) {
      final b = ranked[i];
      final exp = b.periodRentExpected;
      final coll = b.periodRentCollected;
      final out = b.periodRentOutstanding;
      final share = b.sharePercentage;
      final collectionProgress = exp > 0 ? (coll / exp).clamp(0.0, 1.0) : 0.0;
      items.add(
        _RankItem(
          rank: '${i + 1}',
          name: b.building.nameAr,
          shareLabel: 'حصة ${share.toStringAsFixed(0)}%',
          expectedIqd: exp,
          collectedIqd: coll,
          outstandingIqd: out,
          collectionProgress: collectionProgress,
        ),
      );
    }

    const title = 'مساهمة العقارات';

    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                title,
                style: _cairo(
                    size: 17, weight: FontWeight.w600, color: _DC.primaryText),
              ),
              TextButton(
                onPressed: () => widget.onNavigateToBuildings?.call(),
                style: TextButton.styleFrom(
                  foregroundColor: _DC.primary,
                  padding: EdgeInsets.zero,
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
                child: Text(
                  'التفاصيل',
                  style: _tajawal(
                      size: 14, weight: FontWeight.w600, color: _DC.primary),
                ),
              ),
            ],
          ),
          const SizedBox(height: _DC.sm),
          if (items.isEmpty)
            Align(
              alignment: AlignmentDirectional.centerStart,
              child: Text(
                'لا توجد عقارات',
                style: _tajawal(size: 13, color: _DC.secondText),
                textAlign: TextAlign.right,
              ),
            )
          else
            Container(
              decoration: BoxDecoration(
                color: _DC.surface,
                borderRadius: BorderRadius.circular(_DC.rLg),
                border: Border.all(color: _DC.divider),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              padding: const EdgeInsets.all(_DC.md),
              child: Column(
                children: [
                  for (int i = 0; i < items.length; i++) ...[
                    _BuildingRankRow(item: items[i]),
                    if (i < items.length - 1)
                      Divider(color: _DC.divider, height: 1),
                  ],
                ],
              ),
            ),
        ],
      ),
    );
  }
}

String _monthNameAr(int m) {
  const names = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ];
  return names[m - 1];
}

/// Month/year filter — placed beside «جميع العقارات», away from the Rive hamburger.
class _PeriodFilterIconButton extends StatelessWidget {
  final VoidCallback onTap;

  const _PeriodFilterIconButton({required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: _DC.surface,
      borderRadius: BorderRadius.circular(_DC.rMd),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(_DC.rMd),
        child: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(_DC.rMd),
            border: Border.all(color: _DC.divider),
          ),
          alignment: Alignment.center,
          child: const Icon(Icons.filter_list_rounded,
              color: _DC.primaryText, size: 22),
        ),
      ),
    );
  }
}

class _BorderedIconButton extends StatelessWidget {
  final IconData icon;
  final int badgeCount;
  final VoidCallback? onTap;

  const _BorderedIconButton({
    required this.icon,
    this.badgeCount = 0,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: _DC.surface,
              borderRadius: BorderRadius.circular(_DC.rMd),
              border: Border.all(color: _DC.divider),
            ),
            child: Icon(icon, color: _DC.primaryText, size: 22),
          ),
          if (badgeCount > 0)
            Positioned(
              right: -4,
              top: -4,
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: const BoxDecoration(
                  color: _DC.error,
                  shape: BoxShape.circle,
                ),
                child: Text(
                  '$badgeCount',
                  style: _tajawal(
                      size: 9, weight: FontWeight.w700, color: Colors.white),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _FilterChip({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding:
            const EdgeInsets.symmetric(horizontal: _DC.md, vertical: _DC.sm),
        decoration: BoxDecoration(
          color: selected ? _DC.primary : _DC.surface,
          borderRadius: BorderRadius.circular(_DC.rSm),
          border: Border.all(
            color: selected ? _DC.primary : _DC.divider,
          ),
        ),
        child: Text(
          label,
          style: _tajawal(
            size: 13,
            weight: FontWeight.w600,
            color: selected ? Colors.white : _DC.primaryText,
          ),
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final String label;
  final String value;
  final String unit;
  final String? subtitle;

  const _StatCard({
    required this.icon,
    required this.iconColor,
    required this.label,
    required this.value,
    this.unit = '',
    this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(_DC.md),
      decoration: BoxDecoration(
        color: _DC.surface,
        borderRadius: BorderRadius.circular(_DC.rMd),
        border: Border.all(color: _DC.divider),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: iconColor.withOpacity(0.10),
              borderRadius: BorderRadius.circular(_DC.rSm),
            ),
            child: Icon(icon, color: iconColor, size: 20),
          ),
          const SizedBox(height: _DC.sm),
          Text(
            label,
            style: _tajawal(
                size: 11, weight: FontWeight.w600, color: _DC.secondText),
            textAlign: TextAlign.right,
          ),
          const SizedBox(height: 4),
          Text.rich(
            TextSpan(
              children: [
                TextSpan(
                  text: value,
                  style: _cairo(
                      size: 18,
                      weight: FontWeight.w700,
                      color: _DC.primaryText),
                ),
                if (unit.isNotEmpty)
                  TextSpan(
                    text: '  $unit',
                    style: _tajawal(
                        size: 11,
                        weight: FontWeight.w400,
                        color: _DC.secondText),
                  ),
              ],
            ),
            textAlign: TextAlign.right,
          ),
          if (subtitle != null && subtitle!.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              subtitle!,
              style: _tajawal(
                  size: 10, weight: FontWeight.w500, color: _DC.secondText),
              textAlign: TextAlign.right,
            ),
          ],
        ],
      ),
    );
  }
}

class _MonthlyChartCard extends StatelessWidget {
  const _MonthlyChartCard({required this.points});

  final List<OwnerNetTrendPoint> points;

  @override
  Widget build(BuildContext context) {
    if (points.isEmpty) {
      return const SizedBox.shrink();
    }

    final data = points.map((p) => p.netAmount).toList();
    final labels = points.map((p) => _monthNameAr(p.month)).toList();

    double minVal = data.reduce((a, b) => a < b ? a : b);
    double maxVal = data.reduce((a, b) => a > b ? a : b);
    if (maxVal <= minVal) maxVal = minVal + 1;
    // always keep 0 in the visible range so the baseline is visible
    if (minVal > 0) minVal = 0;
    if (maxVal < 0) maxVal = 0;
    final span = maxVal - minVal;
    final pad = span * 0.15;
    final minY = minVal - pad;
    final maxY = maxVal + pad;
    final hasNegative = minVal < 0;

    String trendLabel;
    bool trendIsNegative = false;
    if (data.length >= 2) {
      final a = data[data.length - 2];
      final b = data[data.length - 1];
      if (a == 0 && b == 0) {
        trendLabel = '0% عن الشهر السابق';
      } else if (a == 0) {
        trendLabel = '—';
      } else {
        final pct = ((b - a) / a) * 100;
        trendIsNegative = pct < 0;
        final sign = pct >= 0 ? '+' : '';
        trendLabel = '$sign${pct.toStringAsFixed(0)}% عن الشهر السابق';
      }
    } else {
      trendLabel = '—';
    }

    return Container(
      decoration: BoxDecoration(
        color: _DC.surface,
        borderRadius: BorderRadius.circular(_DC.rLg),
        border: Border.all(color: _DC.divider),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      padding: const EdgeInsets.all(_DC.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'ملخص الأداء الشهري',
                style: _cairo(
                    size: 17, weight: FontWeight.w600, color: _DC.primaryText),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                    horizontal: _DC.sm, vertical: _DC.xs),
                decoration: BoxDecoration(
                  color: (trendIsNegative ? _DC.error : _DC.success)
                      .withOpacity(0.10),
                  borderRadius: BorderRadius.circular(_DC.rMd),
                ),
                child: Text(
                  trendLabel,
                  style: _tajawal(
                    size: 11,
                    weight: FontWeight.w600,
                    color: trendIsNegative ? _DC.error : _DC.success,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: _DC.md),
          SizedBox(
            height: 180,
            child: LineChart(
              LineChartData(
                clipData: const FlClipData.all(),
                gridData: FlGridData(
                  show: true,
                  drawVerticalLine: false,
                  horizontalInterval: (maxY - minY) > 0 ? (maxY - minY) / 4 : 1,
                  getDrawingHorizontalLine: (_) => FlLine(
                    color: _DC.divider,
                    strokeWidth: 1,
                  ),
                ),
                extraLinesData: hasNegative
                    ? ExtraLinesData(
                        horizontalLines: [
                          HorizontalLine(
                            y: 0,
                            color: _DC.secondText.withOpacity(0.4),
                            strokeWidth: 1,
                            dashArray: [4, 4],
                          ),
                        ],
                      )
                    : null,
                titlesData: FlTitlesData(
                  leftTitles: const AxisTitles(
                      sideTitles: SideTitles(showTitles: false)),
                  rightTitles: const AxisTitles(
                      sideTitles: SideTitles(showTitles: false)),
                  topTitles: const AxisTitles(
                      sideTitles: SideTitles(showTitles: false)),
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      reservedSize: 28,
                      interval: 1.0,
                      getTitlesWidget: (value, _) {
                        final idx = value.toInt();
                        if (idx < 0 || idx >= labels.length)
                          return const SizedBox.shrink();
                        if (data.length > 6 && idx.isOdd)
                          return const SizedBox.shrink();
                        return Text(
                          labels[idx],
                          style: _tajawal(size: 10, color: _DC.secondText),
                          textAlign: TextAlign.center,
                        );
                      },
                    ),
                  ),
                ),
                borderData: FlBorderData(show: false),
                lineBarsData: [
                  LineChartBarData(
                    spots: [
                      for (int i = 0; i < data.length; i++)
                        FlSpot(i.toDouble(), data[i]),
                    ],
                    isCurved: true,
                    curveSmoothness: 0.35,
                    color: _DC.primary,
                    barWidth: 2.5,
                    dotData: FlDotData(
                      show: true,
                      getDotPainter: (spot, _, __, ___) => FlDotCirclePainter(
                        radius: 4,
                        color: _DC.primary,
                        strokeColor: Colors.white,
                        strokeWidth: 1.5,
                      ),
                    ),
                    belowBarData: BarAreaData(
                      show: true,
                      color: _DC.primary.withOpacity(0.15),
                      cutOffY: 0,
                      applyCutOffY: hasNegative,
                    ),
                  ),
                ],
                minX: 0,
                maxX: (data.length - 1).toDouble(),
                minY: minY,
                maxY: maxY,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _BuildingRankRow extends StatelessWidget {
  final _RankItem item;

  const _BuildingRankRow({required this.item});

  @override
  Widget build(BuildContext context) {
    final progress =
        item.expectedIqd > 0 ? item.collectionProgress.clamp(0.0, 1.0) : 0.0;
    final pctLabel = item.expectedIqd > 0
        ? '${(item.collectionProgress * 100).round()}%'
        : '—';

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: _DC.sm),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              color: _DC.primary.withOpacity(0.10),
              borderRadius: BorderRadius.circular(_DC.rSm),
            ),
            alignment: Alignment.center,
            child: Text(
              item.rank,
              style:
                  _cairo(size: 14, weight: FontWeight.w700, color: _DC.primary),
            ),
          ),
          const SizedBox(width: _DC.sm),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.name,
                  style: _cairo(
                      size: 14,
                      weight: FontWeight.w600,
                      color: _DC.primaryText),
                  textAlign: TextAlign.right,
                ),
                Text(
                  item.shareLabel,
                  style: _tajawal(size: 11, color: _DC.secondText),
                  textAlign: TextAlign.right,
                ),
                const SizedBox(height: 4),
                Text(
                  'محصّل ${formatIqdValue(item.collectedIqd)}  ·  متبقي ${formatIqdValue(item.outstandingIqd)}',
                  style: _tajawal(
                      size: 11,
                      weight: FontWeight.w500,
                      color: _DC.primaryText),
                  textAlign: TextAlign.right,
                ),
              ],
            ),
          ),
          const SizedBox(width: _DC.sm),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                pctLabel,
                style: _cairo(
                    size: 13, weight: FontWeight.w700, color: _DC.primaryText),
                textAlign: TextAlign.right,
              ),
              const SizedBox(height: 4),
              SizedBox(
                width: 80,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(
                    value: item.expectedIqd > 0 ? progress : 0,
                    backgroundColor: _DC.divider,
                    color: _DC.primary,
                    minHeight: 5,
                  ),
                ),
              ),
              const SizedBox(height: 2),
              Text(
                'من المستحق',
                style: _tajawal(
                    size: 9, weight: FontWeight.w600, color: _DC.secondText),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _RankItem {
  final String rank;
  final String name;
  final String shareLabel;
  final double expectedIqd;
  final double collectedIqd;
  final double outstandingIqd;
  final double collectionProgress;

  const _RankItem({
    required this.rank,
    required this.name,
    required this.shareLabel,
    required this.expectedIqd,
    required this.collectedIqd,
    required this.outstandingIqd,
    required this.collectionProgress,
  });
}
