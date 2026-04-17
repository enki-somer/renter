import 'dart:ui' show ImageFilter;

import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../../domain/models/owner_building.dart';
import '../../../domain/models/owner_financial_summary.dart';
import '../../providers/owner_providers.dart';
import '../../screens/building_payments_screen.dart';
import '../owner_notification_panel.dart';
import '../warm_ripple_card.dart';

// ─────────────────────────────────────────────────────────────────────────────
// Design-token constants (aligned with premium_overview_tab)
// ─────────────────────────────────────────────────────────────────────────────
class _DC {
  static const primary = Color(0xFF4F46E5);
  static const background = Color(0xFFF8FAFC);
  static const surface = Color(0xFFFFFFFF);
  static const primaryText = Color(0xFF0F172A);
  static const secondText = Color(0xFF64748B);
  static const error = Color(0xFFEF4444);
  static const success = Color(0xFF10B981);
  static const divider = Color(0xFFE2E8F0);
  static const tealAccent = Color(0xFF059669);

  static const sm = 8.0;
  static const md = 16.0;
  static const lg = 24.0;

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
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
    );

TextStyle _tajawal({
  double size = 14,
  FontWeight weight = FontWeight.w400,
  Color? color,
  double height = 1.45,
}) =>
    GoogleFonts.tajawal(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
    );

/// Portfolio / buildings share screen — layout matches [PremiumOverviewTab].
class MyBuildingsTab extends ConsumerStatefulWidget {
  const MyBuildingsTab({super.key});

  @override
  ConsumerState<MyBuildingsTab> createState() => _MyBuildingsTabState();
}

class _MyBuildingsTabState extends ConsumerState<MyBuildingsTab> {
  final ScrollController _scroll = ScrollController();
  final TextEditingController _searchController = TextEditingController();

  static final _dashboardKey = DashboardParams();

  @override
  void dispose() {
    _scroll.dispose();
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final dashboardAsync = ref.watch(ownerDashboardProvider(_dashboardKey));
    final unreadCountAsync = ref.watch(unreadCountProvider);
    final unreadCount = unreadCountAsync.valueOrNull ?? 0;

    return Scaffold(
      backgroundColor: _DC.background,
      body: SafeArea(
        bottom: false,
        child: dashboardAsync.when(
          data: (dashboard) {
            final buildings = _filterBySearch(
              dashboard.buildings,
              _searchController.text,
            );
            return RefreshIndicator(
              color: _DC.primary,
              onRefresh: () async {
                ref.invalidate(ownerDashboardProvider(_dashboardKey));
                await ref.read(ownerDashboardProvider(_dashboardKey).future);
              },
              child: CustomScrollView(
                controller: _scroll,
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverToBoxAdapter(
                    child: _buildTopBar(context, unreadCount),
                  ),
                  SliverToBoxAdapter(child: _buildSearchField()),
                  SliverToBoxAdapter(
                    child: _buildHeroCard(dashboard.financialSummary, dashboard.buildings),
                  ),
                  SliverToBoxAdapter(
                    child: _buildBuildingSectionHeader(buildings.length),
                  ),
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(_DC.lg, 0, _DC.lg, 0),
                    sliver: SliverList(
                      delegate: SliverChildBuilderDelegate(
                        (context, index) {
                          final b = buildings[index];
                          return Padding(
                            padding: const EdgeInsets.only(bottom: _DC.md),
                            child: _BuildingShareCard(
                              data: b,
                              portfolioExpenseShare:
                                  dashboard.financialSummary.totalExpensesShare,
                              portfolioAreaOwned:
                                  dashboard.financialSummary.totalAreaOwned,
                            ),
                          );
                        },
                        childCount: buildings.length,
                      ),
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: SizedBox(
                      height: _bottomContentPadding(context),
                    ),
                  ),
                ],
              ),
            );
          },
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (e, _) => Center(
            child: Padding(
              padding: const EdgeInsets.all(_DC.lg),
              child: Text(
                'تعذر تحميل البيانات',
                style: _cairo(size: 16, weight: FontWeight.w600, color: _DC.error),
                textAlign: TextAlign.center,
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Space below scroll content so the last card clears the Rive bottom bar + home indicator.
  double _bottomContentPadding(BuildContext context) {
    final safe = MediaQuery.paddingOf(context).bottom;
    // OwnerRiveTabBar: SafeArea + ~56–64px bar + margins (~8+24)
    return safe + 100;
  }

  List<OwnerBuilding> _filterBySearch(List<OwnerBuilding> all, String query) {
    var list = List<OwnerBuilding>.from(all);
    final q = query.trim().toLowerCase();
    if (q.isEmpty) return list;
    return list.where((b) {
      final name = b.building.nameAr.toLowerCase();
      final addr = (b.building.addressAr ?? '').toLowerCase();
      return name.contains(q) || addr.contains(q);
    }).toList();
  }

  Widget _buildTopBar(BuildContext context, int unreadCount) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, _DC.md),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          const SizedBox(width: 44),
          Text(
            'محفظة الحصص العقارية',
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

  Widget _buildSearchField() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, 0, _DC.lg, _DC.md),
      child: TextField(
        controller: _searchController,
        onChanged: (_) => setState(() {}),
        textAlign: TextAlign.right,
        decoration: InputDecoration(
          hintText: 'بحث في العقارات المملوكة...',
          hintStyle: _tajawal(size: 14, color: _DC.secondText),
          prefixIcon: const Icon(Icons.search_rounded, color: _DC.secondText),
          filled: true,
          fillColor: _DC.surface,
          contentPadding: const EdgeInsets.symmetric(
            horizontal: _DC.md,
            vertical: _DC.sm,
          ),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(_DC.rMd),
            borderSide: const BorderSide(color: _DC.divider),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(_DC.rMd),
            borderSide: const BorderSide(color: _DC.divider),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(_DC.rMd),
            borderSide: const BorderSide(color: _DC.primary, width: 1.5),
          ),
        ),
      ),
    );
  }

  Widget _buildHeroCard(OwnerFinancialSummary summary, List<OwnerBuilding> allBuildings) {
    // TODO: bind all values from summary + buildings when API is final
    final totalArea = summary.totalAreaOwned;
    final n = allBuildings.length;
    double occ = 0;
    var totalUnits = 0;
    var occupiedSum = 0;
    for (final b in allBuildings) {
      totalUnits += b.totalUnits;
      occupiedSum += b.occupiedUnits;
    }
    if (totalUnits > 0) {
      occ = occupiedSum / totalUnits;
    }

    final rent = summary.totalCollectionsShare;
    final exp = summary.totalExpensesShare;
    final net = summary.netAmount;

    final rentStr = _formatMoney(rent);
    final expStr = _formatMoney(exp);
    final netStr = _formatMoney(net);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: _DC.lg),
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(_DC.rLg),
          boxShadow: [
            BoxShadow(
              color: _DC.tealAccent.withOpacity(0.15),
              blurRadius: 24,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: WarmRippleCard(
          height: 200,
          borderRadius: BorderRadius.circular(_DC.rLg),
          palette: WarmRipplePalette.emeraldTeal,
          child: Padding(
            padding: const EdgeInsets.all(_DC.lg),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: _HeroTopStat(
                        label: 'متوسط الإشغال',
                        value: '${(occ * 100).toStringAsFixed(0)}%',
                      ),
                    ),
                    Expanded(
                      child: _HeroTopStat(
                        label: 'عدد العقارات',
                        value: '$n',
                      ),
                    ),
                    Expanded(
                      child: _HeroTopStat(
                        label: 'إجمالي مساحة الحصص',
                        value: '${_formatNum(totalArea)} م²',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: _DC.md),
                Divider(
                  color: Colors.white.withOpacity(0.2),
                  height: 1,
                  thickness: 1,
                  indent: 0,
                  endIndent: 0,
                ),
                const SizedBox(height: _DC.md),
                Row(
                  children: [
                    Expanded(
                      child: _FrostChip(
                        label: 'إيرادات حصتك',
                        value: rentStr,
                        valueColor: Colors.white,
                      ),
                    ),
                    const SizedBox(width: _DC.sm),
                    Expanded(
                      child: _FrostChip(
                        label: 'المصاريف على حصتك',
                        value: expStr,
                        valueColor: const Color(0xFFFF8A80),
                      ),
                    ),
                    const SizedBox(width: _DC.sm),
                    Expanded(
                      child: _FrostChip(
                        label: 'رصيدك الصافي',
                        value: netStr,
                        valueColor: Colors.white,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildBuildingSectionHeader(int count) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(_DC.lg, _DC.md, _DC.lg, _DC.sm),
      child: Align(
        alignment: AlignmentDirectional.centerStart,
        child: Text(
          'عقاراتي ($count عقار)',
          style: _cairo(size: 17, weight: FontWeight.w600, color: _DC.primaryText),
        ),
      ),
    );
  }

  String _formatMoney(double v) => formatIqd(v);

  String _formatNum(double v) {
    if (v == v.roundToDouble()) {
      return v.toStringAsFixed(0);
    }
    return v.toStringAsFixed(1);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-widgets (same style as premium_overview_tab privates)
// ─────────────────────────────────────────────────────────────────────────────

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
              left: -4,
              top: -4,
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: const BoxDecoration(
                  color: _DC.error,
                  shape: BoxShape.circle,
                ),
                child: Text(
                  '$badgeCount',
                  style: _tajawal(size: 9, weight: FontWeight.w700, color: Colors.white),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _HeroTopStat extends StatelessWidget {
  final String label;
  final String value;

  const _HeroTopStat({
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 2),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            label,
            style: _tajawal(
              size: 10,
              weight: FontWeight.w600,
              color: Colors.white.withOpacity(0.75),
              height: 1.15,
            ),
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: _cairo(
              size: 17,
              weight: FontWeight.w700,
              color: Colors.white,
              height: 1.15,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}

class _FrostChip extends StatelessWidget {
  final String label;
  final String value;
  final Color valueColor;

  const _FrostChip({
    required this.label,
    required this.value,
    required this.valueColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      constraints: const BoxConstraints(minHeight: 52),
      padding: const EdgeInsets.symmetric(horizontal: _DC.sm, vertical: _DC.sm),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.12),
        borderRadius: BorderRadius.circular(_DC.rSm),
        border: Border.all(color: Colors.white.withOpacity(0.2)),
      ),
      alignment: Alignment.center,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        mainAxisAlignment: MainAxisAlignment.center,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            label,
            style: _tajawal(
              size: 9,
              weight: FontWeight.w600,
              color: Colors.white.withOpacity(0.8),
              height: 1.2,
            ),
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: _cairo(size: 11, weight: FontWeight.w700, color: valueColor, height: 1.2),
            textAlign: TextAlign.center,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}

class _BuildingShareCard extends StatelessWidget {
  final OwnerBuilding data;
  final double portfolioExpenseShare;
  final double portfolioAreaOwned;

  const _BuildingShareCard({
    required this.data,
    required this.portfolioExpenseShare,
    required this.portfolioAreaOwned,
  });

  String _money(double v) => formatIqd(v);

  @override
  Widget build(BuildContext context) {
    final b = data.building;
    final totalArea = b.totalAreaSqm ?? 0;
    final sharePct = data.sharePercentage;
    final income = data.totalIncome ?? 0;

    // TODO: per-building expense from API; proportional estimate by owned area
    double expenseAlloc = 0;
    if (portfolioAreaOwned > 0) {
      expenseAlloc = portfolioExpenseShare * (data.ownerAreaSqm / portfolioAreaOwned);
    }
    final netEst = income - expenseAlloc;

    final occ = data.totalUnits > 0 ? data.occupiedUnits / data.totalUnits : 0.0;

    const glassBorder = Color(0xFF94A3B8);
    const borderW = 0.5;
    final outerR = BorderRadius.circular(_DC.rLg);
    final innerR = BorderRadius.circular(_DC.rLg - borderW);

    return Container(
      decoration: BoxDecoration(
        borderRadius: outerR,
        border: Border.all(
          width: borderW,
          color: glassBorder.withOpacity(0.28),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 20,
            offset: const Offset(0, 6),
            spreadRadius: -1,
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: innerR,
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
          child: ColoredBox(
            color: Colors.white.withOpacity(0.52),
            child: Padding(
              padding: const EdgeInsets.all(_DC.md),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                mainAxisSize: MainAxisSize.min,
                children: [
                    Text(
                      b.nameAr,
                      style: _cairo(size: 16, weight: FontWeight.w700, color: _DC.primaryText),
                      textAlign: TextAlign.end,
                    ),
                    if (b.addressAr != null && b.addressAr!.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: _DC.sm, vertical: 2),
                        decoration: BoxDecoration(
                          color: _DC.background,
                          borderRadius: BorderRadius.circular(_DC.rSm),
                        ),
                        child: Text(
                          b.addressAr!,
                          style: _tajawal(size: 11, color: _DC.secondText),
                          textAlign: TextAlign.end,
                        ),
                      ),
                    ],
                    const SizedBox(height: _DC.sm),
                    Text(
                      'حصة: ${_fmtArea(data.ownerAreaSqm)}م² من ${_fmtArea(totalArea)}م² (${sharePct.toStringAsFixed(0)}%)',
                      style: _tajawal(size: 12, weight: FontWeight.w600, color: _DC.primary),
                      textAlign: TextAlign.end,
                    ),
                    const SizedBox(height: _DC.sm),
                    Row(
                      children: [
                        Text(
                          '${data.occupiedUnits}/${data.totalUnits} وحدة',
                          style: _tajawal(size: 10, color: _DC.secondText),
                        ),
                        const Spacer(),
                        Text(
                          'الإشغال',
                          style: _tajawal(size: 10, weight: FontWeight.w600, color: _DC.secondText),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: occ.clamp(0.0, 1.0),
                        minHeight: 6,
                        backgroundColor: _DC.divider,
                        color: const Color(0xFF14B8A6),
                      ),
                    ),
                    const SizedBox(height: _DC.md),
                    Row(
                      children: [
                        Expanded(
                          child: _MiniMetric(
                            label: 'صافي تقديري',
                            value: _money(netEst),
                            accent: _DC.primary,
                          ),
                        ),
                        const SizedBox(width: _DC.sm),
                        Expanded(
                          child: _MiniMetric(
                            label: 'المصاريف على حصتك',
                            value: _money(expenseAlloc),
                            accent: _DC.error,
                          ),
                        ),
                        const SizedBox(width: _DC.sm),
                        Expanded(
                          child: _MiniMetric(
                            label: 'إيرادات حصتك',
                            value: _money(income),
                            accent: _DC.success,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: _DC.md),
                    SizedBox(
                      width: double.infinity,
                      child: OutlinedButton.icon(
                        onPressed: () {
                          Navigator.of(context).push(
                            MaterialPageRoute(
                              builder: (_) => BuildingPaymentsScreen(
                                buildingId: b.id,
                                buildingName: b.nameAr,
                              ),
                            ),
                          );
                        },
                        icon: Icon(
                          Icons.payments_outlined,
                          size: 18,
                          color: _DC.primary,
                        ),
                        label: Text(
                          'مدفوعات المستأجرين',
                          style: _cairo(
                            size: 13,
                            weight: FontWeight.w600,
                            color: _DC.primary,
                          ),
                        ),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: _DC.primary,
                          side: BorderSide(
                            color: _DC.primary.withOpacity(0.45),
                            width: 1,
                          ),
                          padding: const EdgeInsets.symmetric(
                            horizontal: _DC.md,
                            vertical: 10,
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(_DC.rSm),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
    );
  }

  String _fmtArea(double v) {
    if (v == v.roundToDouble()) return v.toStringAsFixed(0);
    return v.toStringAsFixed(1);
  }
}

class _MiniMetric extends StatelessWidget {
  final String label;
  final String value;
  final Color accent;

  const _MiniMetric({
    required this.label,
    required this.value,
    required this.accent,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(_DC.sm),
      decoration: BoxDecoration(
        color: accent.withOpacity(0.08),
        borderRadius: BorderRadius.circular(_DC.rSm),
        border: Border.all(color: accent.withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Text(
            label,
            style: _tajawal(size: 9, weight: FontWeight.w600, color: _DC.secondText),
            textAlign: TextAlign.end,
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: _cairo(size: 11, weight: FontWeight.w700, color: _DC.primaryText),
            textAlign: TextAlign.end,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}
