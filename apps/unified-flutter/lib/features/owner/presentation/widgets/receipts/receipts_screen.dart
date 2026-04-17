import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';
import 'package:almalakya_mobile/shared/widgets/shimmer_loading.dart';

import '../../../domain/models/owner_building.dart';
import '../../../domain/models/owner_receipt.dart';
import '../../providers/owner_providers.dart';
import '../../screens/receipt_view_screen.dart';
import '../owner_building_filter_sheet.dart';
import '../owner_hero_sub_stat.dart';
import '../owner_month_strip.dart';
import '../owner_tab_design.dart';
import '../warm_ripple_card.dart';
import 'receipt_bottom_sheet.dart';
import 'receipt_card.dart';
import 'receipt_group_header.dart';

/// Collection receipts: expense-style chrome, ripple KPI, grouped receipt list.
class ReceiptsScreen extends ConsumerStatefulWidget {
  const ReceiptsScreen({super.key});

  @override
  ConsumerState<ReceiptsScreen> createState() => _ReceiptsScreenState();
}

class _ReceiptsScreenState extends ConsumerState<ReceiptsScreen> {
  final ScrollController _scroll = ScrollController();
  final ScrollController _monthScroll = ScrollController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_monthScroll.hasClients) {
        _monthScroll.jumpTo(_monthScroll.position.maxScrollExtent);
      }
    });
  }

  @override
  void dispose() {
    _scroll.dispose();
    _monthScroll.dispose();
    super.dispose();
  }

  Map<String, List<OwnerReceipt>> _groupReceiptsByDate(
      List<OwnerReceipt> receipts) {
    final grouped = <String, List<OwnerReceipt>>{};
    for (final receipt in receipts) {
      try {
        final date = DateTime.parse(receipt.issuedDate);
        final dateKey =
            '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
        grouped.putIfAbsent(dateKey, () => []).add(receipt);
      } catch (_) {
        grouped.putIfAbsent('unknown', () => []).add(receipt);
      }
    }
    final sortedKeys = grouped.keys.toList()..sort((a, b) => b.compareTo(a));
    return {for (final k in sortedKeys) k: grouped[k]!};
  }

  void _handlePrint(OwnerReceipt receipt) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (context) => ReceiptViewScreen(
          receiptType: 'collection',
          receipt: receipt,
        ),
      ),
    );
  }

  void _handleDetails(OwnerReceipt receipt) {
    ReceiptBottomSheet.show(context, receipt);
  }

  void _showBuildingFilter(List<OwnerBuilding> buildings, String? selectedId) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: OwnerTabDesign.surface,
      shape: const RoundedRectangleBorder(
        borderRadius:
            BorderRadius.vertical(top: Radius.circular(OwnerTabDesign.rLg)),
      ),
      builder: (_) => Directionality(
        textDirection: TextDirection.rtl,
        child: OwnerBuildingFilterSheet(
          buildings: buildings,
          selectedBuildingId: selectedId,
          onSelect: (id) {
            ref.read(ownerFilterProvider.notifier).setBuildingId(id);
            Navigator.of(context).pop();
          },
        ),
      ),
    );
  }

  OwnerBuilding? _selectedBuilding(
    List<OwnerBuilding> buildings,
    String? buildingId,
  ) {
    if (buildingId == null) return null;
    for (final b in buildings) {
      if (b.building.id == buildingId) return b;
    }
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final filterState = ref.watch(ownerFilterProvider);
    final month = filterState.date.month;
    final year = filterState.date.year;
    final buildingId = filterState.buildingId;

    final receiptsAsync = ref.watch(
      ownerReceiptsProvider(
        ReceiptsParams(month: month, year: year, buildingId: buildingId),
      ),
    );

    final dashboardAsync = ref.watch(
      ownerDashboardProvider(DashboardParams(month: month, year: year)),
    );

    final buildings = dashboardAsync.valueOrNull?.buildings ?? [];
    final selectedBuilding = _selectedBuilding(buildings, buildingId);

    return Scaffold(
      backgroundColor: OwnerTabDesign.background,
      body: SafeArea(
        bottom: false,
        child: receiptsAsync.when(
          loading: () => RefreshIndicator(
            color: OwnerTabDesign.accentReceipts,
            onRefresh: () async {
              ref.invalidate(ownerReceiptsProvider);
              ref.invalidate(ownerDashboardProvider);
            },
            child: CustomScrollView(
              controller: _scroll,
              physics: const AlwaysScrollableScrollPhysics(),
              slivers: [
                SliverToBoxAdapter(child: _buildTopBar(buildings, buildingId)),
                SliverToBoxAdapter(
                  child: _buildHeroCard(
                    totalAmount: 0,
                    totalOwnerShare: 0,
                    receiptCount: 0,
                    isLoading: true,
                    buildingName: selectedBuilding?.building.nameAr,
                  ),
                ),
                SliverToBoxAdapter(
                  child: OwnerMonthStrip(
                    scrollController: _monthScroll,
                    selectedMonth: month,
                    selectedYear: year,
                    accentColor: OwnerTabDesign.accentReceipts,
                    onMonthSelected: (item) {
                      ref.read(ownerFilterProvider.notifier).setDate(
                            DateTime(item.year, item.month),
                          );
                    },
                  ),
                ),
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(
                    OwnerTabDesign.lg,
                    OwnerTabDesign.lg,
                    OwnerTabDesign.lg,
                    100,
                  ),
                  sliver: SliverList(
                    delegate: SliverChildBuilderDelegate(
                      (context, index) => ShimmerReceiptCard(index: index),
                      childCount: 5,
                    ),
                  ),
                ),
              ],
            ),
          ),
          error: (error, stack) => RefreshIndicator(
            color: OwnerTabDesign.accentReceipts,
            onRefresh: () async {
              ref.invalidate(ownerReceiptsProvider);
              ref.invalidate(ownerDashboardProvider);
            },
            child: CustomScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              slivers: [
                SliverToBoxAdapter(child: _buildTopBar(buildings, buildingId)),
                SliverFillRemaining(
                  hasScrollBody: false,
                  child: Center(
                    child: Padding(
                      padding: const EdgeInsets.all(OwnerTabDesign.lg),
                      child: Text(
                        'خطأ في تحميل الإيصالات: $error',
                        textAlign: TextAlign.center,
                        style: ownerTabTajawal(
                          size: 14,
                          color: OwnerTabDesign.accentReceipts,
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          data: (receipts) {
            final totalAmount = receipts.fold<double>(
              0.0,
              (sum, r) => sum + r.amount,
            );
            final totalOwnerShare = receipts.fold<double>(
              0.0,
              (sum, r) => sum + (r.ownerShare ?? 0.0),
            );

            return RefreshIndicator(
              color: OwnerTabDesign.accentReceipts,
              onRefresh: () async {
                ref.invalidate(ownerReceiptsProvider);
                ref.invalidate(ownerDashboardProvider);
                await ref.read(
                  ownerReceiptsProvider(
                    ReceiptsParams(
                        month: month, year: year, buildingId: buildingId),
                  ).future,
                );
              },
              child: CustomScrollView(
                controller: _scroll,
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverToBoxAdapter(
                      child: _buildTopBar(buildings, buildingId)),
                  SliverToBoxAdapter(
                    child: _buildHeroCard(
                      totalAmount: totalAmount,
                      totalOwnerShare: totalOwnerShare,
                      receiptCount: receipts.length,
                      isLoading: false,
                      buildingName: selectedBuilding?.building.nameAr,
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: OwnerMonthStrip(
                      scrollController: _monthScroll,
                      selectedMonth: month,
                      selectedYear: year,
                      accentColor: OwnerTabDesign.accentReceipts,
                      onMonthSelected: (item) {
                        ref.read(ownerFilterProvider.notifier).setDate(
                              DateTime(item.year, item.month),
                            );
                      },
                    ),
                  ),
                  if (receipts.isEmpty)
                    SliverFillRemaining(
                      hasScrollBody: false,
                      child: Padding(
                        padding: const EdgeInsets.only(bottom: 120),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const EmptyStateWidget(
                              title: 'لا توجد إيصالات',
                              semanticIcon: AppIcon.receipts,
                            ),
                            const SizedBox(height: OwnerTabDesign.sm),
                            Text(
                              'جرّب تغيير الشهر أو العقار',
                              style: ownerTabTajawal(
                                size: 12,
                                color: OwnerTabDesign.secondText,
                              ),
                            ),
                          ],
                        ),
                      ),
                    )
                  else
                    SliverPadding(
                      padding: const EdgeInsets.fromLTRB(
                        OwnerTabDesign.lg,
                        OwnerTabDesign.md,
                        OwnerTabDesign.lg,
                        100,
                      ),
                      sliver: _buildGroupedReceiptsSliver(receipts),
                    ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildTopBar(
      List<OwnerBuilding> buildings, String? selectedBuildingId) {
    final hasFilter = selectedBuildingId != null;
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        OwnerTabDesign.lg,
        OwnerTabDesign.md,
        OwnerTabDesign.lg,
        OwnerTabDesign.md,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          const SizedBox(width: 44),
          Text(
            'الإيصالات',
            style: ownerTabCairo(
              size: 20,
              weight: FontWeight.w700,
              color: OwnerTabDesign.primaryText,
              height: 1.3,
            ),
          ),
          GestureDetector(
            onTap: () => _showBuildingFilter(buildings, selectedBuildingId),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: hasFilter
                    ? OwnerTabDesign.accentReceipts.withOpacity(0.10)
                    : OwnerTabDesign.surface,
                borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                border: Border.all(
                  color: hasFilter
                      ? OwnerTabDesign.accentReceipts
                      : OwnerTabDesign.divider,
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.04),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Icon(
                    Icons.tune_rounded,
                    color: hasFilter
                        ? OwnerTabDesign.accentReceipts
                        : OwnerTabDesign.secondText,
                    size: 20,
                  ),
                  if (hasFilter)
                    Positioned(
                      top: 9,
                      left: 9,
                      child: Container(
                        width: 7,
                        height: 7,
                        decoration: const BoxDecoration(
                          color: OwnerTabDesign.accentReceipts,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeroCard({
    required double totalAmount,
    required double totalOwnerShare,
    required int receiptCount,
    required bool isLoading,
    String? buildingName,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: OwnerTabDesign.lg),
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(OwnerTabDesign.rLg),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF10B981).withValues(alpha: 0.22),
              blurRadius: 24,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: WarmRippleCard(
          height: 210,
          borderRadius: BorderRadius.circular(OwnerTabDesign.rLg),
          palette: WarmRipplePalette.emeraldTeal,
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: OwnerTabDesign.xl,
              vertical: OwnerTabDesign.lg,
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: OwnerTabDesign.md,
                    vertical: OwnerTabDesign.xs,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(9999),
                  ),
                  child: Text(
                    buildingName != null
                        ? '$buildingName · $receiptCount إيصال'
                        : 'جميع العقارات · $receiptCount إيصال',
                    style: ownerTabTajawal(
                      size: 11,
                      weight: FontWeight.w600,
                      color: Colors.white,
                      height: 1.2,
                    ),
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'إجمالي التحصيل',
                  style: ownerTabCairo(
                    size: 14,
                    weight: FontWeight.w600,
                    color: Colors.white.withOpacity(0.85),
                    height: 1.3,
                  ),
                ),
                const SizedBox(height: 6),
                isLoading
                    ? Container(
                        width: 130,
                        height: 36,
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.15),
                          borderRadius:
                              BorderRadius.circular(OwnerTabDesign.rSm),
                        ),
                      )
                    : Text(
                        formatIqd(totalAmount),
                        style: ownerTabCairo(
                          size: 28,
                          weight: FontWeight.w800,
                          color: Colors.white,
                          height: 1.2,
                        ),
                      ),
                const SizedBox(height: 12),
                Divider(
                  color: Colors.white.withOpacity(0.15),
                  indent: 40,
                  endIndent: 40,
                  height: 1,
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    OwnerHeroSubStat(
                      label: 'حصة المالك',
                      value: isLoading ? '' : formatIqd(totalOwnerShare),
                      isLoading: isLoading,
                    ),
                    Container(
                      height: 28,
                      width: 1,
                      color: Colors.white.withOpacity(0.20),
                      margin: const EdgeInsets.symmetric(
                          horizontal: OwnerTabDesign.lg),
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        Text(
                          'عدد الإيصالات',
                          style: ownerTabTajawal(
                            size: 10,
                            weight: FontWeight.w600,
                            color: Colors.white.withOpacity(0.70),
                          ),
                        ),
                        const SizedBox(height: 2),
                        isLoading
                            ? Container(
                                width: 80,
                                height: 20,
                                decoration: BoxDecoration(
                                  color: Colors.white.withOpacity(0.15),
                                  borderRadius:
                                      BorderRadius.circular(OwnerTabDesign.rSm),
                                ),
                              )
                            : Text(
                                '$receiptCount',
                                style: ownerTabCairo(
                                  size: 15,
                                  weight: FontWeight.w600,
                                  color: Colors.white,
                                ),
                              ),
                      ],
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

  Widget _buildGroupedReceiptsSliver(List<OwnerReceipt> receipts) {
    final grouped = _groupReceiptsByDate(receipts);
    final dateKeys = grouped.keys.toList();
    final itemCount = dateKeys.fold<int>(
      0,
      (sum, key) => sum + 1 + grouped[key]!.length,
    );

    return SliverList(
      delegate: SliverChildBuilderDelegate(
        (context, index) {
          var current = 0;
          for (final dateKey in dateKeys) {
            final dateReceipts = grouped[dateKey]!;
            if (index == current) {
              try {
                final date = DateTime.parse('$dateKey 00:00:00');
                return ReceiptGroupHeader(
                    date: date, count: dateReceipts.length);
              } catch (_) {
                return const SizedBox.shrink();
              }
            }
            current++;
            for (var i = 0; i < dateReceipts.length; i++) {
              if (index == current) {
                final receipt = dateReceipts[i];
                return ReceiptCard(
                  receipt: receipt,
                  index: i,
                  accentColor: OwnerTabDesign.accentReceipts,
                  onPrint: () => _handlePrint(receipt),
                  onDetails: () => _handleDetails(receipt),
                );
              }
              current++;
            }
          }
          return const SizedBox.shrink();
        },
        childCount: itemCount,
      ),
    );
  }
}
