import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:share_plus/share_plus.dart';

import '../../domain/models/owner_building.dart';
import '../../domain/models/owner_financial_summary.dart';
import '../providers/owner_providers.dart';
import '../widgets/owner_notification_panel.dart';
import '../widgets/tabs/insurance_deposits_tab.dart';
import '../widgets/warm_ripple_card.dart';
import '../widgets/tabs/premium_overview_period_sheet.dart';

// ─────────────────────────────────────────────────────────────────────────────
class _DC {
  static const primary = Color(0xFF4F46E5);
  static const secondary = Color(0xFF7C3AED);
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

TextStyle _cairo({
  double size = 14,
  FontWeight weight = FontWeight.w400,
  Color? color,
  double height = 1.35,
}) =>
    GoogleFonts.cairo(
        fontSize: size, fontWeight: weight, color: color, height: height);

TextStyle _tajawal({
  double size = 14,
  FontWeight weight = FontWeight.w400,
  Color? color,
  double height = 1.45,
}) =>
    GoogleFonts.tajawal(
        fontSize: size, fontWeight: weight, color: color, height: height);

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

/// Pie / legend row: absolute IQD drives the donut; [pctOfTotal] is share of the four-bucket total.
class _PieSlice {
  final String label;
  final double absoluteIqd;
  final double pctOfTotal;
  final Color color;

  const _PieSlice({
    required this.label,
    required this.absoluteIqd,
    required this.pctOfTotal,
    required this.color,
  });
}

/// Gross insurance deposited in [filter.date.year] (all months), optional building filter.
/// Ignores the selected month so the owner always sees year-to-date deposited total.
double _yearDepositedInsuranceIqd(
  OwnerFilterState filter,
  List<Map<String, dynamic>>? deposits,
) {
  if (deposits == null || deposits.isEmpty) return 0;

  final year = filter.date.year;
  final buildingId = filter.buildingId;

  var gross = 0.0;
  for (final d in deposits) {
    if (buildingId != null) {
      final b = d['building'];
      if (b is! Map) continue;
      if (b['id']?.toString() != buildingId) continue;
    }
    var raw = d['deposit_date']?.toString();
    if (raw == null || raw.isEmpty) {
      final rec = d['deposit_receipt'];
      if (rec is Map<String, dynamic>) {
        raw = rec['issued_date']?.toString();
      }
    }
    if (raw == null || raw.isEmpty) continue;
    DateTime dt;
    try {
      dt = DateTime.parse(raw).toLocal();
    } catch (_) {
      continue;
    }
    if (dt.year != year) continue;
    final a = d['insurance_amount'];
    if (a is num) gross += a.toDouble();
  }
  return gross;
}

// ─────────────────────────────────────────────────────────────────────────────
class FinancialReportScreen extends ConsumerStatefulWidget {
  const FinancialReportScreen({super.key});

  @override
  ConsumerState<FinancialReportScreen> createState() =>
      _FinancialReportScreenState();
}

class _FinancialReportScreenState extends ConsumerState<FinancialReportScreen> {
  final ScrollController _scroll = ScrollController();

  DashboardParams _params(OwnerFilterState f) => DashboardParams(
        month: f.date.month,
        year: f.date.year,
        buildingId: f.buildingId,
      );

  Future<void> _onRefresh(DashboardParams params) async {
    ref.invalidate(ownerDashboardProvider(params));
    ref.invalidate(ownerNetTrendProvider);
    ref.invalidate(unreadCountProvider);
    ref.invalidate(ownerInsuranceDepositsProvider);
    await ref.read(ownerDashboardProvider(params).future);
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final filter = ref.watch(ownerFilterProvider);
    final params = _params(filter);
    final dashboardAsync = ref.watch(ownerDashboardProvider(params));
    final depositsAsync = ref.watch(ownerInsuranceDepositsProvider);
    final unreadAsync = ref.watch(unreadCountProvider);
    final trendAsync = ref.watch(ownerNetTrendProvider);

    return Scaffold(
      backgroundColor: _DC.background,
      body: SafeArea(
        bottom: false,
        child: dashboardAsync.when(
          data: (dashboard) {
            final insuranceYearIqd = _yearDepositedInsuranceIqd(
              filter,
              depositsAsync.valueOrNull,
            );
            return RefreshIndicator(
              color: _DC.primary,
              onRefresh: () => _onRefresh(params),
              child: CustomScrollView(
                controller: _scroll,
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverToBoxAdapter(
                    child: _buildTopBar(
                      unreadCount: unreadAsync.valueOrNull ?? 0,
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: _buildHeroCard(
                      summary: dashboard.financialSummary,
                      buildings: dashboard.buildings,
                      filter: filter,
                      trendAsync: trendAsync,
                      displayedInsuranceIqd: insuranceYearIqd,
                    ),
                  ),
                  SliverToBoxAdapter(child: _buildMonthFilter(filter)),
                  SliverToBoxAdapter(
                    child: _buildBuildingChips(dashboard.buildings, filter),
                  ),
                  SliverToBoxAdapter(
                    child: _buildStatGrid(dashboard.financialSummary),
                  ),
                  SliverToBoxAdapter(
                    child: _buildAnalyticsCard(
                      dashboard.financialSummary,
                      insuranceSliceIqd: insuranceYearIqd,
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: _buildExportRow(
                      filter: filter,
                      summary: dashboard.financialSummary,
                      insuranceYearTotalIqd: insuranceYearIqd,
                    ),
                  ),
                  const SliverToBoxAdapter(child: SizedBox(height: _DC.xl)),
                ],
              ),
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
                  'تعذر تحميل تقرير المالك',
                  textAlign: TextAlign.center,
                  style: _cairo(
                      size: 16, weight: FontWeight.w600, color: _DC.error),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTopBar({required int unreadCount}) {
    final canPop = Navigator.of(context).canPop();

    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, _DC.md),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          GestureDetector(
            onTap: () {
              if (canPop) {
                Navigator.of(context).maybePop();
              }
            },
            child: Icon(
              canPop ? Icons.arrow_back_rounded : Icons.menu_rounded,
              size: 28,
              color: _DC.primaryText,
            ),
          ),
          Text(
            'التقارير المالية',
            style: _cairo(
              size: 22,
              weight: FontWeight.w700,
              color: _DC.primaryText,
              height: 1.3,
            ),
          ),
          _BorderedIconButton(
            icon: Icons.notifications_none_rounded,
            badgeCount: unreadCount,
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute<void>(
                  builder: (_) => const OwnerNotificationPanel(),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildHeroCard({
    required OwnerFinancialSummary summary,
    required List<OwnerBuilding> buildings,
    required OwnerFilterState filter,
    required AsyncValue<List<OwnerNetTrendPoint>> trendAsync,
    required double displayedInsuranceIqd,
  }) {
    final netStr = formatIqd(summary.netAmount);
    final rentStr = formatIqd(summary.totalCollectionsShare);
    final expStr = formatIqd(summary.totalExpensesShare);
    final insStr = formatIqd(displayedInsuranceIqd);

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
    final y = filter.date.year;
    final insScopeLabel = filter.buildingId == null
        ? 'عام $y · جميع العقارات'
        : 'عام $y · ${selected?.building.nameAr ?? 'هذا العقار'}';

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: _DC.lg),
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(_DC.rLg),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF4F46E5).withOpacity(0.18),
              blurRadius: 24,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: WarmRippleCard(
          palette: WarmRipplePalette.nightSlate,
          height: showSharePill ? 390 : 360,
          borderRadius: BorderRadius.circular(_DC.rLg),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, _DC.md),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.start,
              mainAxisSize: MainAxisSize.max,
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
                        height: 1.2,
                      ),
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
                FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Text(
                    netStr,
                    style: _cairo(
                      size: 32,
                      weight: FontWeight.w800,
                      color: Colors.white,
                      height: 1.2,
                    ),
                    maxLines: 1,
                    textAlign: TextAlign.center,
                  ),
                ),
                const SizedBox(height: _DC.sm),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Flexible(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            'إيرادات حصتك',
                            style: _tajawal(
                              size: 10,
                              weight: FontWeight.w600,
                              color: Colors.white.withOpacity(0.70),
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            rentStr,
                            style: _cairo(
                              size: 15,
                              weight: FontWeight.w700,
                              color: Colors.white,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                    Container(
                      width: 1,
                      height: 28,
                      margin: const EdgeInsets.symmetric(horizontal: _DC.md),
                      color: Colors.white.withOpacity(0.25),
                    ),
                    Flexible(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            'المصاريف على حصتك',
                            style: _tajawal(
                              size: 10,
                              weight: FontWeight.w600,
                              color: Colors.white.withOpacity(0.70),
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            expStr,
                            style: _cairo(
                              size: 15,
                              weight: FontWeight.w700,
                              color: const Color(0xFFFF8A80),
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: _DC.sm),
                Material(
                  color: Colors.white.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(_DC.rSm),
                  child: InkWell(
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute<void>(
                          builder: (context) => InsuranceDepositsTab(
                            onBack: () => Navigator.of(context).pop(),
                            initialBuildingId: filter.buildingId,
                          ),
                        ),
                      );
                    },
                    borderRadius: BorderRadius.circular(_DC.rSm),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: _DC.md,
                        vertical: _DC.sm,
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  'إجمالي التأمين المودع',
                                  style: _tajawal(
                                    size: 10,
                                    weight: FontWeight.w600,
                                    color: Colors.white.withOpacity(0.75),
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  insScopeLabel,
                                  style: _tajawal(
                                    size: 9,
                                    weight: FontWeight.w500,
                                    color: Colors.white.withOpacity(0.55),
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: _DC.sm),
                          Text(
                            insStr,
                            style: _cairo(
                              size: 14,
                              weight: FontWeight.w700,
                              color: const Color(0xFFC7D2FE),
                            ),
                          ),
                          Icon(
                            Icons.chevron_left_rounded,
                            size: 20,
                            color: Colors.white.withOpacity(0.65),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: _DC.sm),
                Expanded(
                  child: trendAsync.when(
                    data: (points) {
                      if (points.isEmpty) {
                        return const SizedBox.shrink();
                      }
                      final data = points.map((p) => p.netAmount).toList();
                      final labels =
                          points.map((p) => _monthNameAr(p.month)).toList();
                      return _HeroLineChart(data: data, labels: labels);
                    },
                    loading: () => const Center(
                      child: SizedBox(
                        width: 24,
                        height: 24,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white54,
                        ),
                      ),
                    ),
                    error: (_, __) => const SizedBox.shrink(),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildMonthFilter(OwnerFilterState filter) {
    final y = filter.date.year;

    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.lg, _DC.lg, 0),
      child: Column(
        // RTL: start = visual right (see docs/rtl-stat-cards-building-payments.md)
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Material(
                color: _DC.surface,
                borderRadius: BorderRadius.circular(_DC.rMd),
                child: InkWell(
                  onTap: () => showPremiumOverviewPeriodSheet(context, ref),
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
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'تصفية حسب الشهر',
                    style: _tajawal(
                      size: 14,
                      weight: FontWeight.w600,
                      color: _DC.primaryText,
                    ),
                  ),
                  Text(
                    '$y',
                    style: _tajawal(
                        size: 12,
                        weight: FontWeight.w600,
                        color: _DC.secondText),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: _DC.sm),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            reverse: true,
            padding: const EdgeInsets.only(bottom: _DC.sm),
            child: Row(
              children: List.generate(12, (i) {
                final isSelected = i == filter.date.month - 1;
                return Padding(
                  padding: EdgeInsets.only(left: i == 11 ? 0 : _DC.sm),
                  child: GestureDetector(
                    onTap: () {
                      ref.read(ownerFilterProvider.notifier).setDate(
                            DateTime(filter.date.year, i + 1, 1),
                          );
                    },
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 180),
                      padding: const EdgeInsets.symmetric(
                        horizontal: _DC.md,
                        vertical: _DC.sm,
                      ),
                      decoration: BoxDecoration(
                        color: isSelected ? _DC.primary : _DC.surface,
                        borderRadius: BorderRadius.circular(_DC.rSm),
                        border: Border.all(
                          color: isSelected ? _DC.primary : _DC.divider,
                        ),
                      ),
                      child: Text(
                        _monthNameAr(i + 1),
                        style: _tajawal(
                          size: 13,
                          weight: FontWeight.w600,
                          color: isSelected ? Colors.white : _DC.primaryText,
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBuildingChips(
      List<OwnerBuilding> buildings, OwnerFilterState filter) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'اختر العقار',
            style: _tajawal(
              size: 14,
              weight: FontWeight.w600,
              color: _DC.primaryText,
            ),
          ),
          const SizedBox(height: _DC.sm),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            reverse: true,
            padding: const EdgeInsets.only(bottom: _DC.sm),
            child: Row(
              children: [
                _BuildingFilterChip(
                  label: 'الكل',
                  icon: null,
                  selected: filter.buildingId == null,
                  onTap: () {
                    ref.read(ownerFilterProvider.notifier).setBuildingId(null);
                  },
                ),
                const SizedBox(width: _DC.sm),
                ...buildings.map(
                  (b) => Padding(
                    padding: const EdgeInsets.only(left: _DC.sm),
                    child: _BuildingFilterChip(
                      label: b.building.nameAr,
                      icon: Icons.apartment_rounded,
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

  List<_PieSlice> _pieSlicesFromSummary(
    OwnerFinancialSummary s, {
    required double insuranceSliceIqd,
  }) {
    final inc = s.totalCollectionsShare;
    final exp = s.totalExpensesShare;
    final slf = s.settlementsThisPeriod;
    final ins = insuranceSliceIqd;
    final total = inc + exp + slf + ins;
    if (total <= 0) {
      return [];
    }
    double pct(double v) => (v / total) * 100.0;
    return [
      _PieSlice(
        label: 'إيرادات',
        absoluteIqd: inc,
        pctOfTotal: pct(inc),
        color: _DC.success,
      ),
      _PieSlice(
        label: 'مصاريف',
        absoluteIqd: exp,
        pctOfTotal: pct(exp),
        color: _DC.error,
      ),
      _PieSlice(
        label: 'سلف',
        absoluteIqd: slf,
        pctOfTotal: pct(slf),
        color: _DC.accent,
      ),
      _PieSlice(
        label: 'تأمين',
        absoluteIqd: ins,
        pctOfTotal: pct(ins),
        color: _DC.primary,
      ),
    ];
  }

  Widget _buildAnalyticsCard(
    OwnerFinancialSummary summary, {
    required double insuranceSliceIqd,
  }) {
    final slices = _pieSlicesFromSummary(
      summary,
      insuranceSliceIqd: insuranceSliceIqd,
    );

    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, 0),
      child: Container(
        decoration: BoxDecoration(
          color: _DC.surface,
          borderRadius: BorderRadius.circular(_DC.rLg),
          border: Border.all(color: _DC.divider),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF0000000D),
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
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                const Icon(Icons.donut_large_rounded,
                    color: _DC.secondary, size: 22),
                Text(
                  'توزيع المكونات المالية',
                  style: _cairo(
                    size: 17,
                    weight: FontWeight.w600,
                    color: _DC.primaryText,
                  ),
                ),
              ],
            ),
            const SizedBox(height: _DC.lg),
            if (slices.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: _DC.lg),
                child: Text(
                  'لا بيانات كافية لهذا التوزيع',
                  style: _tajawal(size: 13, color: _DC.secondText),
                ),
              )
            else
              Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Expanded(
                    child: Column(
                      children:
                          slices.map((s) => _AnalyticsRow(slice: s)).toList(),
                    ),
                  ),
                  const SizedBox(width: _DC.lg),
                  SizedBox(
                    width: 120,
                    height: 120,
                    child: _DonutPieChart(slices: slices),
                  ),
                ],
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildExportRow({
    required OwnerFilterState filter,
    required OwnerFinancialSummary summary,
    required double insuranceYearTotalIqd,
  }) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, 0),
      child: Align(
        alignment: AlignmentDirectional.centerEnd,
        child: OutlinedButton.icon(
          onPressed: () =>
              _exportReport(filter, summary, insuranceYearTotalIqd),
          icon: const Icon(Icons.file_download_rounded, size: 16),
          label: Text(
            'تصدير التقارير',
            style: _tajawal(
              size: 12,
              weight: FontWeight.w600,
              color: _DC.primary,
            ),
          ),
          style: OutlinedButton.styleFrom(
            foregroundColor: _DC.primary,
            side: BorderSide(color: _DC.primary.withOpacity(0.5)),
            padding: const EdgeInsets.symmetric(
              horizontal: _DC.md,
              vertical: _DC.xs,
            ),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(_DC.rSm),
            ),
            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
            minimumSize: Size.zero,
          ),
        ),
      ),
    );
  }

  void _exportReport(
    OwnerFilterState filter,
    OwnerFinancialSummary s,
    double insuranceYearTotalIqd,
  ) {
    final m = _monthNameAr(filter.date.month);
    final y = filter.date.year;
    final buf = StringBuffer()
      ..writeln('تقرير المالك — $m $y')
      ..writeln('رصيدك الصافي: ${formatIqd(s.netAmount)}')
      ..writeln('إيرادات حصتك: ${formatIqd(s.totalCollectionsShare)}')
      ..writeln('المصاريف على حصتك: ${formatIqd(s.totalExpensesShare)}');
    if (s.cancellationRefundsShare > 0) {
      buf.writeln(
          'استرداد فسخ عقد (إجمالي حصتك): ${formatIqd(s.cancellationRefundsShare)}');
      if (s.cancellationRefundsRentServicesShare > 0) {
        buf.writeln(
            '  منها إيجار وخدمات (من حصة التحصيل): ${formatIqd(s.cancellationRefundsRentServicesShare)}');
      }
      if (s.cancellationRefundsInsuranceShare > 0) {
        buf.writeln(
            '  منها تأمين (من حصة التأمين): ${formatIqd(s.cancellationRefundsInsuranceShare)}');
      }
    }
    buf
      ..writeln('تسوية السلف: ${formatIqd(s.settlementsThisPeriod)}')
      ..writeln(
          'حصة التأمين (الشهر $m): ${formatIqd(s.insuranceCollectionsShare)}')
      ..writeln(
          'إجمالي التأمين المودع ($y): ${formatIqd(insuranceYearTotalIqd)}');
    Share.share(buf.toString(), subject: 'تقرير المالك');
  }
}

class _HeroLineChart extends StatelessWidget {
  final List<double> data;
  final List<String> labels;

  const _HeroLineChart({required this.data, required this.labels});

  @override
  Widget build(BuildContext context) {
    if (data.isEmpty) {
      return const SizedBox.shrink();
    }
    double minY = 0;
    double maxY = 1;
    for (final v in data) {
      if (v > maxY) maxY = v;
      if (v < minY) minY = v;
    }
    if (maxY <= minY) {
      maxY = minY + 1;
    }
    final span = maxY - minY;
    final pad = span * 0.12;
    minY = minY - pad;
    maxY = maxY + pad;

    final maxX = data.length > 1 ? (data.length - 1).toDouble() : 0.0;

    return SizedBox.expand(
      child: LineChart(
        LineChartData(
          gridData: const FlGridData(show: false),
          borderData: FlBorderData(show: false),
          minX: 0,
          maxX: maxX,
          minY: minY,
          maxY: maxY,
          titlesData: FlTitlesData(
            leftTitles:
                const AxisTitles(sideTitles: SideTitles(showTitles: false)),
            rightTitles:
                const AxisTitles(sideTitles: SideTitles(showTitles: false)),
            topTitles:
                const AxisTitles(sideTitles: SideTitles(showTitles: false)),
            bottomTitles: AxisTitles(
              sideTitles: SideTitles(
                showTitles: true,
                reservedSize: 24,
                interval: data.length > 1 ? 1 : null,
                getTitlesWidget: (value, _) {
                  final idx = value.round().clamp(0, labels.length - 1);
                  if (idx < 0 || idx >= labels.length) {
                    return const SizedBox.shrink();
                  }
                  return Text(
                    labels[idx],
                    style: _tajawal(
                      size: 9,
                      color: Colors.white.withOpacity(0.70),
                    ),
                    textAlign: TextAlign.center,
                  );
                },
              ),
            ),
          ),
          lineBarsData: [
            LineChartBarData(
              spots: [
                for (int i = 0; i < data.length; i++)
                  FlSpot(i.toDouble(), data[i]),
              ],
              isCurved: true,
              curveSmoothness: 0.35,
              color: Colors.white,
              barWidth: 2.5,
              dotData: const FlDotData(show: false),
              belowBarData: BarAreaData(
                show: true,
                color: Colors.white.withOpacity(0.18),
              ),
            ),
          ],
          lineTouchData: const LineTouchData(enabled: false),
        ),
      ),
    );
  }
}

class _DonutPieChart extends StatelessWidget {
  final List<_PieSlice> slices;

  const _DonutPieChart({required this.slices});

  @override
  Widget build(BuildContext context) {
    final valid = slices.where((s) => s.absoluteIqd > 0).toList();
    if (valid.isEmpty) {
      return const SizedBox.shrink();
    }

    return PieChart(
      PieChartData(
        pieTouchData: PieTouchData(enabled: false),
        startDegreeOffset: -90,
        centerSpaceRadius: 35,
        sectionsSpace: 2,
        sections: valid
            .map(
              (s) => PieChartSectionData(
                value: s.absoluteIqd,
                color: s.color,
                radius: 45,
                showTitle: false,
              ),
            )
            .toList(),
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
                    size: 9,
                    weight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _BuildingFilterChip extends StatelessWidget {
  final String label;
  final IconData? icon;
  final bool selected;
  final VoidCallback onTap;

  const _BuildingFilterChip({
    required this.label,
    required this.selected,
    required this.onTap,
    this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: const EdgeInsets.symmetric(
          horizontal: _DC.md,
          vertical: _DC.sm,
        ),
        decoration: BoxDecoration(
          color: selected ? _DC.primary : _DC.surface,
          borderRadius: BorderRadius.circular(_DC.rSm),
          border: Border.all(
            color: selected ? _DC.primary : _DC.divider,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[
              Icon(
                icon,
                size: 14,
                color: selected ? Colors.white : _DC.secondText,
              ),
              const SizedBox(width: 4),
            ],
            Text(
              label,
              style: _tajawal(
                size: 13,
                weight: FontWeight.w600,
                color: selected ? Colors.white : _DC.primaryText,
              ),
            ),
          ],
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
    // Screen is RTL: CrossAxisAlignment.start = visual right (see docs/rtl-stat-cards-building-payments.md).
    return Container(
      padding: const EdgeInsets.all(_DC.md),
      decoration: BoxDecoration(
        color: _DC.surface,
        borderRadius: BorderRadius.circular(_DC.rMd),
        border: Border.all(color: _DC.divider),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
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
              size: 11,
              weight: FontWeight.w600,
              color: _DC.secondText,
            ),
            textAlign: TextAlign.start,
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
                    color: _DC.primaryText,
                  ),
                ),
                if (unit.isNotEmpty)
                  TextSpan(
                    text: '  $unit',
                    style: _tajawal(
                      size: 11,
                      weight: FontWeight.w400,
                      color: _DC.secondText,
                    ),
                  ),
              ],
            ),
            textAlign: TextAlign.start,
          ),
          if (subtitle != null && subtitle!.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              subtitle!,
              style: _tajawal(
                size: 10,
                weight: FontWeight.w500,
                color: _DC.secondText,
              ),
              textAlign: TextAlign.start,
            ),
          ],
        ],
      ),
    );
  }
}

class _AnalyticsRow extends StatelessWidget {
  final _PieSlice slice;

  const _AnalyticsRow({required this.slice});

  @override
  Widget build(BuildContext context) {
    final p = slice.pctOfTotal.clamp(0.0, 100.0);
    return Padding(
      padding: const EdgeInsets.only(bottom: _DC.md),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '${p.toStringAsFixed(0)}%',
                style: _tajawal(
                  size: 11,
                  weight: FontWeight.w700,
                  color: slice.color,
                ),
              ),
              Text(
                slice.label,
                style: _tajawal(
                  size: 12,
                  weight: FontWeight.w600,
                  color: _DC.primaryText,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: p / 100.0,
              backgroundColor: _DC.divider,
              valueColor: AlwaysStoppedAnimation<Color>(slice.color),
              minHeight: 5,
            ),
          ),
        ],
      ),
    );
  }
}
