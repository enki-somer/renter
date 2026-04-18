import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';
import 'package:almalakya_mobile/shared/widgets/shimmer_loading.dart';

import '../../../domain/models/owner_building.dart';
import '../../providers/owner_providers.dart';
import '../../screens/receipt_view_screen.dart';
import '../owner_building_filter_sheet.dart';
import '../owner_tab_design.dart';

/// Insurance deposits — building filter only; no legacy dashboard header.
class InsuranceDepositsTab extends ConsumerStatefulWidget {
  const InsuranceDepositsTab({
    super.key,
    required this.onBack,
    this.initialBuildingId,
  });

  final VoidCallback onBack;
  /// When set (e.g. opened from financial report), pre-select this building filter.
  final String? initialBuildingId;

  @override
  ConsumerState<InsuranceDepositsTab> createState() =>
      _InsuranceDepositsTabState();
}

class _InsuranceDepositsTabState extends ConsumerState<InsuranceDepositsTab> {
  static const Color _accentInsurance = Color(0xFF7C3AED);

  String? _selectedBuildingId;

  @override
  void initState() {
    super.initState();
    _selectedBuildingId = widget.initialBuildingId;
  }

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: 'دينار',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  String _formatDate(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '—';
    try {
      final date = DateTime.parse(dateStr);
      return DateFormat.yMMMMd('ar').format(date);
    } catch (_) {
      return dateStr;
    }
  }

  String? _depositBuildingId(Map<String, dynamic> deposit) {
    final b = deposit['building'];
    if (b is Map<String, dynamic>) {
      return b['id']?.toString();
    }
    return null;
  }

  List<Map<String, dynamic>> _filterByBuilding(
    List<Map<String, dynamic>> deposits,
  ) {
    if (_selectedBuildingId == null) return deposits;
    return deposits
        .where((d) => _depositBuildingId(d) == _selectedBuildingId)
        .toList();
  }

  void _showBuildingFilter(List<OwnerBuilding> buildings) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: OwnerTabDesign.surface,
      shape: const RoundedRectangleBorder(
        borderRadius:
            BorderRadius.vertical(top: Radius.circular(OwnerTabDesign.rLg)),
      ),
      builder: (_) => Directionality(
        textDirection: ui.TextDirection.rtl,
        child: OwnerBuildingFilterSheet(
          buildings: buildings,
          selectedBuildingId: _selectedBuildingId,
          onSelect: (id) {
            setState(() => _selectedBuildingId = id);
            Navigator.of(context).pop();
          },
        ),
      ),
    );
  }

  Widget _buildTopBar(List<OwnerBuilding> buildings) {
    final hasFilter = _selectedBuildingId != null;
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
            onTap: () => _showBuildingFilter(buildings),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: hasFilter
                    ? _accentInsurance.withOpacity(0.10)
                    : OwnerTabDesign.surface,
                borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                border: Border.all(
                  color: hasFilter
                      ? _accentInsurance
                      : OwnerTabDesign.divider,
                ),
              ),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Icon(
                    Icons.tune_rounded,
                    color: hasFilter
                        ? _accentInsurance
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
                          color: _accentInsurance,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
          Text(
            'إيداعات التأمين',
            style: ownerTabCairo(
              size: 20,
              weight: FontWeight.w700,
              color: OwnerTabDesign.primaryText,
              height: 1.3,
            ),
          ),
          GestureDetector(
            onTap: widget.onBack,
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
                textDirection: ui.TextDirection.ltr,
                child: const Icon(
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

  Widget _buildSummaryStrip(int count, double totalIqd, String? buildingHint) {
    return Container(
      margin: const EdgeInsets.fromLTRB(
        OwnerTabDesign.lg,
        0,
        OwnerTabDesign.lg,
        OwnerTabDesign.md,
      ),
      padding: const EdgeInsets.all(OwnerTabDesign.md),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            _accentInsurance,
            _accentInsurance.withOpacity(0.85),
          ],
          begin: Alignment.centerRight,
          end: Alignment.centerLeft,
        ),
        borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
        boxShadow: [
          BoxShadow(
            color: _accentInsurance.withOpacity(0.25),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                ),
                child: const AppIconWidget(
                  AppIcon.insurances,
                  color: Colors.white,
                  size: 26,
                ),
              ),
              const SizedBox(width: OwnerTabDesign.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'إجمالي المودع (حسب التصفية)',
                      style: ownerTabTajawal(
                        size: 12,
                        color: Colors.white.withOpacity(0.9),
                      ),
                      maxLines: 3,
                      overflow: TextOverflow.ellipsis,
                    ),
                    if (buildingHint != null) ...[
                      const SizedBox(height: 2),
                      Text(
                        buildingHint,
                        style: ownerTabTajawal(
                          size: 11,
                          color: Colors.white.withOpacity(0.75),
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: OwnerTabDesign.sm),
          FittedBox(
            fit: BoxFit.scaleDown,
            alignment: AlignmentDirectional.centerStart,
            child: Text(
              _formatCurrency(totalIqd),
              style: ownerTabCairo(
                size: 22,
                weight: FontWeight.w800,
                color: Colors.white,
                height: 1.2,
              ),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            '$count إيداع',
            style: ownerTabTajawal(
              size: 12,
              color: Colors.white.withOpacity(0.85),
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  Widget _buildDepositCard(Map<String, dynamic> deposit) {
    final receipt = deposit['deposit_receipt'] as Map<String, dynamic>?;
    final building = deposit['building'] as Map<String, dynamic>?;
    final unit = deposit['unit'] as Map<String, dynamic>?;
    final insuranceAmount = (deposit['insurance_amount'] is num)
        ? (deposit['insurance_amount'] as num).toDouble()
        : 0.0;
    final notesAr = deposit['notes_ar']?.toString();
    final notes = deposit['notes']?.toString();
    final noteLine = (notesAr != null && notesAr.isNotEmpty)
        ? notesAr
        : (notes != null && notes.isNotEmpty ? notes : null);

    final unitLabel = unit == null
        ? '—'
        : (unit['unit_display_name'] ?? unit['unit_number'] ?? '—').toString();

    final hasReceipt = receipt != null;

    return Material(
      color: OwnerTabDesign.surface,
      borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
      child: InkWell(
        borderRadius: BorderRadius.circular(OwnerTabDesign.rMd),
        onTap: hasReceipt
            ? () {
                Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (context) => ReceiptViewScreen(
                      receiptType: 'insurance_deposit',
                      insuranceDeposit: deposit,
                    ),
                  ),
                );
              }
            : null,
        child: Container(
          padding: const EdgeInsets.all(OwnerTabDesign.md),
          decoration: BoxDecoration(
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
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      color: _accentInsurance.withOpacity(0.12),
                      borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                    ),
                    child: AppIconWidget(
                      AppIcon.insurances,
                      color: _accentInsurance,
                      size: 22,
                    ),
                  ),
                  const SizedBox(width: OwnerTabDesign.sm),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          building?['name_ar']?.toString() ?? '—',
                          style: ownerTabCairo(
                            size: 16,
                            weight: FontWeight.w700,
                            color: OwnerTabDesign.primaryText,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'الوحدة: $unitLabel',
                          style: ownerTabTajawal(
                            size: 13,
                            color: OwnerTabDesign.secondText,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: OwnerTabDesign.sm),
                  Flexible(
                    child: Text(
                      _formatCurrency(insuranceAmount),
                      style: ownerTabCairo(
                        size: 16,
                        weight: FontWeight.w800,
                        color: _accentInsurance,
                      ),
                      textAlign: TextAlign.end,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: OwnerTabDesign.sm),
              _detailRow(
                'تاريخ الإيداع',
                _formatDate(deposit['deposit_date']?.toString()),
              ),
              if (hasReceipt) ...[
                const SizedBox(height: 6),
                _detailRow(
                  'رقم الإيصال',
                  receipt['receipt_number']?.toString() ?? '—',
                ),
                const SizedBox(height: 6),
                _detailRow(
                  'تاريخ الإيصال',
                  _formatDate(receipt['issued_date']?.toString()),
                ),
              ] else ...[
                const SizedBox(height: 6),
                Text(
                  'لا يوجد إيصال مرتبط',
                  style: ownerTabTajawal(
                    size: 12,
                    color: OwnerTabDesign.secondText,
                  ),
                ),
              ],
              if (noteLine != null) ...[
                const SizedBox(height: OwnerTabDesign.sm),
                Text(
                  noteLine,
                  style: ownerTabTajawal(
                    size: 12,
                    color: OwnerTabDesign.secondText,
                  ),
                  maxLines: 3,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
              if (hasReceipt) ...[
                const SizedBox(height: OwnerTabDesign.sm),
                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    Text(
                      'عرض الإيصال',
                      style: ownerTabCairo(
                        size: 13,
                        weight: FontWeight.w600,
                        color: _accentInsurance,
                      ),
                    ),
                    const SizedBox(width: 4),
                    Icon(
                      Icons.chevron_left_rounded,
                      size: 20,
                      color: _accentInsurance,
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _detailRow(String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 100,
          child: Text(
            label,
            style: ownerTabTajawal(
              size: 12,
              color: OwnerTabDesign.secondText,
            ),
          ),
        ),
        Expanded(
          child: Text(
            value,
            style: ownerTabCairo(
              size: 13,
              weight: FontWeight.w600,
              color: OwnerTabDesign.primaryText,
            ),
          ),
        ),
      ],
    );
  }

  Future<void> _onRefresh() async {
    ref.invalidate(ownerInsuranceDepositsProvider);
    await ref.read(ownerInsuranceDepositsProvider.future);
  }

  @override
  Widget build(BuildContext context) {
    final now = DateTime.now();
    final dashboardAsync = ref.watch(
      ownerDashboardProvider(
        DashboardParams(month: now.month, year: now.year),
      ),
    );
    final buildings = dashboardAsync.valueOrNull?.buildings ?? [];

    final depositsAsync = ref.watch(ownerInsuranceDepositsProvider);

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Scaffold(
        backgroundColor: OwnerTabDesign.background,
        body: SafeArea(
          top: true,
          bottom: false,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _buildTopBar(buildings),
              Expanded(
                child: depositsAsync.when(
                  loading: () => RefreshIndicator(
                    color: _accentInsurance,
                    onRefresh: _onRefresh,
                    child: CustomScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      slivers: [
                        SliverPadding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: OwnerTabDesign.lg,
                          ),
                          sliver: SliverList(
                            delegate: SliverChildBuilderDelegate(
                              (context, index) => Padding(
                                padding: const EdgeInsets.only(
                                  bottom: OwnerTabDesign.md,
                                ),
                                child: ShimmerLoading.rectangle(
                                  width: double.infinity,
                                  height: 140,
                                  borderRadius:
                                      BorderRadius.circular(OwnerTabDesign.rMd),
                                ),
                              ),
                              childCount: 6,
                            ),
                          ),
                        ),
                        const SliverToBoxAdapter(
                          child: SizedBox(height: 100),
                        ),
                      ],
                    ),
                  ),
                  error: (error, stack) => RefreshIndicator(
                    color: _accentInsurance,
                    onRefresh: _onRefresh,
                    child: ListView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      padding: const EdgeInsets.all(OwnerTabDesign.lg),
                      children: [
                        Text(
                          'خطأ في تحميل إيداعات التأمين: $error',
                          style: ownerTabCairo(
                            color: OwnerTabDesign.primaryText,
                          ),
                        ),
                      ],
                    ),
                  ),
                  data: (deposits) {
                    final filtered = _filterByBuilding(deposits);
                    final total = filtered.fold<double>(
                      0,
                      (s, d) {
                        final a = d['insurance_amount'];
                        if (a is num) return s + a.toDouble();
                        return s;
                      },
                    );

                    String? buildingHint;
                    if (_selectedBuildingId != null && buildings.isNotEmpty) {
                      try {
                        final ob = buildings.firstWhere(
                          (b) => b.building.id == _selectedBuildingId,
                        );
                        buildingHint = ob.building.nameAr;
                      } catch (_) {}
                    }

                    if (filtered.isEmpty) {
                      return RefreshIndicator(
                        color: _accentInsurance,
                        onRefresh: _onRefresh,
                        child: ListView(
                          physics: const AlwaysScrollableScrollPhysics(),
                          padding: const EdgeInsets.only(bottom: 120),
                          children: [
                            if (deposits.isNotEmpty)
                              _buildSummaryStrip(0, 0, buildingHint),
                            const SizedBox(height: 80),
                            EmptyStateWidget(
                              title: deposits.isEmpty
                                  ? 'لا توجد إيداعات تأمين'
                                  : 'لا توجد نتائج لهذا العقار',
                              semanticIcon: AppIcon.insurances,
                            ),
                          ],
                        ),
                      );
                    }

                    return RefreshIndicator(
                      color: _accentInsurance,
                      onRefresh: _onRefresh,
                      child: CustomScrollView(
                        physics: const AlwaysScrollableScrollPhysics(),
                        slivers: [
                          SliverToBoxAdapter(
                            child: _buildSummaryStrip(
                              filtered.length,
                              total,
                              buildingHint,
                            ),
                          ),
                          SliverPadding(
                            padding: const EdgeInsets.symmetric(
                              horizontal: OwnerTabDesign.lg,
                            ),
                            sliver: SliverList(
                              delegate: SliverChildBuilderDelegate(
                                (context, index) {
                                  return Padding(
                                    padding: const EdgeInsets.only(
                                      bottom: OwnerTabDesign.md,
                                    ),
                                    child: _buildDepositCard(filtered[index]),
                                  );
                                },
                                childCount: filtered.length,
                              ),
                            ),
                          ),
                          const SliverToBoxAdapter(child: SizedBox(height: 100)),
                        ],
                      ),
                    );
                  },
                ),
              ),
          ],
        ),
        ),
      ),
    );
  }
}
