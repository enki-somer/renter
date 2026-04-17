import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/features/owner/domain/models/lease_cancellation_refund_item.dart';
import 'package:almalakya_mobile/features/owner/domain/models/owner_building.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';
import 'package:almalakya_mobile/shared/widgets/shimmer_loading.dart';

import '../providers/owner_providers.dart';
import '../widgets/owner_building_filter_sheet.dart';
import '../widgets/owner_tab_design.dart';
import 'lease_refund_detail_screen.dart';

/// All-time lease cancellation refunds for the owner (mobile-friendly list).
/// Implemented as [ConsumerWidget] (not [ConsumerStatefulWidget]) to avoid
/// runtime constructor / `createState` issues when opened from routes.
class LeaseRefundDeductionScreen extends ConsumerWidget {
  const LeaseRefundDeductionScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final filterState = ref.watch(ownerFilterProvider);
    final buildingId = filterState.buildingId;

    final dashboardAsync = ref.watch(
      ownerDashboardProvider(DashboardParams(
        month: filterState.date.month,
        year: filterState.date.year,
      )),
    );

    final refundsAsync = ref.watch(
      ownerLeaseCancellationRefundsProvider(buildingId),
    );

    final buildings = dashboardAsync.valueOrNull?.buildings ?? [];
    final selectedBuilding = _leaseRefundSelectedBuilding(buildings, buildingId);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: OwnerTabDesign.background,
        body: SafeArea(
          child: refundsAsync.when(
            loading: () => RefreshIndicator(
              color: OwnerTabDesign.accentExpense,
              onRefresh: () async {
                ref.invalidate(
                  ownerLeaseCancellationRefundsProvider(buildingId),
                );
                ref.invalidate(ownerDashboardProvider);
              },
              child: CustomScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverToBoxAdapter(
                    child: _leaseRefundBuildTopBar(
                      context,
                      ref,
                      buildings,
                      buildingId,
                    ),
                  ),
                  SliverPadding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: OwnerTabDesign.lg,
                      vertical: OwnerTabDesign.md,
                    ),
                    sliver: SliverList(
                      delegate: SliverChildBuilderDelegate(
                        (context, index) => Padding(
                          padding: const EdgeInsets.only(bottom: OwnerTabDesign.md),
                          child: ShimmerLoading.rectangle(
                            width: double.infinity,
                            height: 112,
                            borderRadius:
                                BorderRadius.circular(OwnerTabDesign.rMd),
                          ),
                        ),
                        childCount: 6,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            error: (e, _) => RefreshIndicator(
              color: OwnerTabDesign.accentExpense,
              onRefresh: () async {
                ref.invalidate(
                  ownerLeaseCancellationRefundsProvider(buildingId),
                );
              },
              child: CustomScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverToBoxAdapter(
                    child: _leaseRefundBuildTopBar(
                      context,
                      ref,
                      buildings,
                      buildingId,
                    ),
                  ),
                  SliverFillRemaining(
                    hasScrollBody: false,
                    child: Center(
                      child: Padding(
                        padding: const EdgeInsets.all(OwnerTabDesign.lg),
                        child: Text(
                          'خطأ في التحميل: $e',
                          textAlign: TextAlign.center,
                          style: ownerTabTajawal(
                            size: 14,
                            color: OwnerTabDesign.accentExpense,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            data: (List<LeaseCancellationRefundItem> items) {
              final totalOwner = items.fold<double>(
                0,
                (s, r) => s + r.ownerShareDeducted,
              );
              final totalRefund = items.fold<double>(
                0,
                (s, r) => s + r.totalRefundAmount,
              );

              return RefreshIndicator(
                color: OwnerTabDesign.accentExpense,
                onRefresh: () async {
                  ref.invalidate(
                    ownerLeaseCancellationRefundsProvider(buildingId),
                  );
                  ref.invalidate(ownerDashboardProvider);
                  await ref.read(
                    ownerLeaseCancellationRefundsProvider(buildingId).future,
                  );
                },
                child: CustomScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  slivers: [
                    SliverToBoxAdapter(
                      child: _leaseRefundBuildTopBar(
                        context,
                        ref,
                        buildings,
                        buildingId,
                      ),
                    ),
                    SliverToBoxAdapter(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: OwnerTabDesign.lg,
                        ),
                        child: _SummaryStrip(
                          count: items.length,
                          totalRefund: totalRefund,
                          totalOwnerShare: totalOwner,
                          buildingLabel: selectedBuilding?.building.nameAr,
                        ),
                      ),
                    ),
                    const SliverToBoxAdapter(
                      child: SizedBox(height: OwnerTabDesign.md),
                    ),
                    if (items.isEmpty)
                      EmptyStateWidget(
                        useSliver: true,
                        icon: Icons.history_rounded,
                        title: 'لا توجد عقود مفسوخة',
                        subtitle:
                            'ستظهر هنا جميع استردادات فسخ العقود عند حدوثها.',
                      )
                    else
                      SliverPadding(
                        padding: const EdgeInsets.fromLTRB(
                          OwnerTabDesign.lg,
                          0,
                          OwnerTabDesign.lg,
                          100,
                        ),
                        sliver: SliverList.separated(
                          itemCount: items.length,
                          separatorBuilder: (_, __) =>
                              const SizedBox(height: OwnerTabDesign.sm),
                          itemBuilder: (context, index) {
                            final item = items[index];
                            return _RefundListTile(
                              item: item,
                              formatDate: _leaseRefundFormatDate,
                              onTap: () {
                                Navigator.of(context).push<void>(
                                  MaterialPageRoute<void>(
                                    builder: (context) =>
                                        LeaseRefundDeductionDetailScreen(
                                      item: item,
                                    ),
                                  ),
                                );
                              },
                            );
                          },
                        ),
                      ),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

String _leaseRefundFormatDate(String? iso) {
  if (iso == null || iso.isEmpty) return '—';
  try {
    return DateFormat.yMMMMd('ar').format(DateTime.parse(iso));
  } catch (_) {
    return iso;
  }
}

OwnerBuilding? _leaseRefundSelectedBuilding(
  List<OwnerBuilding> buildings,
  String? buildingId,
) {
  if (buildingId == null) return null;
  for (final b in buildings) {
    if (b.building.id == buildingId) return b;
  }
  return null;
}

void _leaseRefundShowBuildingFilter(
  BuildContext context,
  WidgetRef ref,
  List<OwnerBuilding> buildings,
  String? selectedId,
) {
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

Widget _leaseRefundBuildTopBar(
  BuildContext context,
  WidgetRef ref,
  List<OwnerBuilding> buildings,
  String? selectedBuildingId,
) {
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
          GestureDetector(
            onTap: () => _leaseRefundShowBuildingFilter(
              context,
              ref,
              buildings,
              selectedBuildingId,
            ),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: hasFilter
                    ? OwnerTabDesign.accentExpense.withOpacity(0.10)
                    : OwnerTabDesign.surface,
                borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                border: Border.all(
                  color: hasFilter
                      ? OwnerTabDesign.accentExpense
                      : OwnerTabDesign.divider,
                ),
              ),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Icon(
                    Icons.tune_rounded,
                    color: hasFilter
                        ? OwnerTabDesign.accentExpense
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
                          color: OwnerTabDesign.accentExpense,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
          Text(
            'العقود المفسوخة',
            style: ownerTabCairo(
              size: 20,
              weight: FontWeight.w700,
              color: OwnerTabDesign.primaryText,
              height: 1.3,
            ),
          ),
          GestureDetector(
            onTap: () => Navigator.of(context).maybePop(),
            child: Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: OwnerTabDesign.surface,
                borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                border: Border.all(color: OwnerTabDesign.divider),
              ),
              alignment: Alignment.center,
              child: Directionality(
                textDirection: TextDirection.ltr,
                child: Icon(
                  Icons.arrow_back_rounded,
                  size: 22,
                  color: OwnerTabDesign.primaryText,
                ),
              ),
            ),
          ),
        ],
      ),
    );
}

class _SummaryStrip extends StatelessWidget {
  final int count;
  final double totalRefund;
  final double totalOwnerShare;
  final String? buildingLabel;

  const _SummaryStrip({
    required this.count,
    required this.totalRefund,
    required this.totalOwnerShare,
    this.buildingLabel,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(OwnerTabDesign.md),
      decoration: BoxDecoration(
        color: OwnerTabDesign.surface,
        borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
        border: Border.all(color: OwnerTabDesign.divider),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            buildingLabel != null
                ? '$buildingLabel · $count عملية'
                : 'جميع العقارات · $count عملية',
            style: ownerTabTajawal(
              size: 12,
              weight: FontWeight.w600,
              color: OwnerTabDesign.secondText,
            ),
          ),
          const SizedBox(height: OwnerTabDesign.sm),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'إجمالي المسترد',
                      style: ownerTabTajawal(size: 11, color: OwnerTabDesign.secondText),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${formatIqdValue(totalRefund)} د.ع',
                      style: ownerTabCairo(
                        size: 16,
                        weight: FontWeight.w800,
                        color: OwnerTabDesign.primaryText,
                      ),
                    ),
                  ],
                ),
              ),
              Container(width: 1, height: 36, color: OwnerTabDesign.divider),
              const SizedBox(width: OwnerTabDesign.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'مجموع خصم حصتك',
                      style: ownerTabTajawal(size: 11, color: OwnerTabDesign.secondText),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${formatIqdValue(totalOwnerShare)} د.ع',
                      style: ownerTabCairo(
                        size: 16,
                        weight: FontWeight.w800,
                        color: OwnerTabDesign.accentExpense,
                      ),
                    ),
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

class _RefundListTile extends StatelessWidget {
  final LeaseCancellationRefundItem item;
  final String Function(String?) formatDate;
  final VoidCallback onTap;

  const _RefundListTile({
    required this.item,
    required this.formatDate,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final building = item.buildingNameAr ?? '—';
    final renter = item.renterName ?? '—';
    final unit = item.unitNumber ?? '—';
    final hasReceipt = item.receiptNumber != null &&
        item.receiptNumber!.isNotEmpty;

    return Material(
      color: OwnerTabDesign.surface,
      borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
        child: Ink(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
            border: Border.all(color: OwnerTabDesign.divider),
          ),
          child: Padding(
            padding: const EdgeInsets.all(OwnerTabDesign.md),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        building,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: ownerTabCairo(
                          size: 15,
                          weight: FontWeight.w700,
                          color: OwnerTabDesign.primaryText,
                        ),
                      ),
                    ),
                    if (hasReceipt)
                      Icon(
                        Icons.receipt_long_rounded,
                        size: 18,
                        color: OwnerTabDesign.accentReceipts,
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(
                  'وحدة $unit · $renter',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: ownerTabTajawal(
                    size: 13,
                    color: OwnerTabDesign.secondText,
                  ),
                ),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      formatDate(item.cancellationDate),
                      style: ownerTabTajawal(
                        size: 12,
                        color: OwnerTabDesign.secondText,
                      ),
                    ),
                    Text(
                      '${formatIqdValue(item.totalRefundAmount)} د.ع',
                      style: ownerTabCairo(
                        size: 14,
                        weight: FontWeight.w700,
                        color: OwnerTabDesign.primaryText,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    'خصم حصتك: ${formatIqdValue(item.ownerShareDeducted)} د.ع',
                    style: ownerTabTajawal(
                      size: 12,
                      weight: FontWeight.w600,
                      color: OwnerTabDesign.accentExpense,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
