import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_dashboard.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/collection_modal_sheet.dart';
import 'package:almalakya_mobile/features/common/presentation/screens/receipt_screen.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';
import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';
import 'package:almalakya_mobile/shared/widgets/tenant_avatar.dart';

class CollectorPaymentsScreen extends ConsumerStatefulWidget {
  const CollectorPaymentsScreen({super.key});

  @override
  ConsumerState<CollectorPaymentsScreen> createState() =>
      _CollectorPaymentsScreenState();
}

class _CollectorPaymentsScreenState extends ConsumerState<CollectorPaymentsScreen> {
  String _search = '';
  String? _statusFilter;

  @override
  Widget build(BuildContext context) {
    final dashboardAsync = ref.watch(collectorDashboardProvider);
    final month = ref.watch(collectorMonthProvider);
    final year = ref.watch(collectorYearProvider);
    final building = ref.watch(selectedBuildingProvider);
    final selectedFloorId = ref.watch(selectedFloorIdProvider);

    return Scaffold(
      body: SafeArea(
        child: dashboardAsync.when(
          data: (data) {
            final allUnits = data.units.where((u) => u.lease != null).toList();
            final floors = _deriveFloors(allUnits);
            var units = allUnits;
            if (selectedFloorId != null) {
              units = units.where((u) => u.floorId == selectedFloorId).toList();
            }
            if (_search.isNotEmpty) {
              units = units.where((u) {
                final name = u.renter?.name ?? '';
                final unitNum = u.unitNumber;
                return name.contains(_search) || unitNum.contains(_search);
              }).toList();
            }
            if (_statusFilter != null && _statusFilter!.isNotEmpty) {
              units = units.where((u) => u.paymentStatus == _statusFilter).toList();
            }
            return _buildContent(
              context,
              CollectorDashboardResponse(stats: data.stats, units: units),
              month,
              year,
              building?.nameAr ?? building?.id ?? '',
              floors: floors,
              selectedFloorId: selectedFloorId,
            );
          },
          loading: () => Directionality(
            textDirection: TextDirection.rtl,
            child: CustomScrollView(
              slivers: skeletonPaymentsSlivers(context),
            ),
          ),
          error: (e, _) => Center(child: Text(e is ApiException ? e.message : e.toString())),
        ),
      ),
    );
  }

  static List<_FloorItem> _deriveFloors(List<UnitWithRenter> units) {
    final seen = <String>{};
    final list = <_FloorItem>[];
    for (final u in units) {
      if (seen.contains(u.floorId)) continue;
      seen.add(u.floorId);
      list.add(_FloorItem(u.floorId, u.floorNumber));
    }
    list.sort((a, b) => (a.floorNumber ?? 0).compareTo(b.floorNumber ?? 0));
    return list;
  }

  Widget _buildContent(
    BuildContext context,
    CollectorDashboardResponse data,
    int month,
    int year,
    String buildingName, {
    required List<_FloorItem> floors,
    required String? selectedFloorId,
  }) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: RefreshIndicator(
        onRefresh: () => ref.refresh(collectorDashboardProvider.future),
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.sm, AppSpacing.md, 0),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (buildingName.isNotEmpty)
                          Text(
                            buildingName,
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                        Text(
                          '${data.units.length} مستأجر',
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                color: Theme.of(context).colorScheme.onSurfaceVariant,
                              ),
                        ),
                      ],
                    ),
                  ),
                  Icon(Icons.arrow_forward_ios, size: 16, color: Theme.of(context).colorScheme.onSurface),
                ],
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.sm, AppSpacing.md, AppSpacing.sm),
              child: DropdownButtonFormField<String?>(
                value: selectedFloorId,
                decoration: InputDecoration(
                  labelText: 'الطابق',
                  filled: true,
                  fillColor: Theme.of(context).colorScheme.surfaceContainerHighest.withOpacity(0.5),
                  border: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
                  enabledBorder: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
                  focusedBorder: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
                ),
                items: [
                  DropdownMenuItem<String?>(
                    value: null,
                    child: Text('الكل'),
                  ),
                  ...floors.map(
                    (f) => DropdownMenuItem<String?>(
                      value: f.floorId,
                      child: Text('طابق ${f.floorNumber ?? '-'}'),
                    ),
                  ),
                ],
                onChanged: (v) => ref.read(selectedFloorIdProvider.notifier).state = v,
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.sm, AppSpacing.md, AppSpacing.md),
              child: TextField(
                onChanged: (v) => setState(() => _search = v),
                decoration: InputDecoration(
                  labelText: 'بحث',
                  hintText: 'اسم المستأجر أو رقم الوحدة',
                  prefixIcon: const Icon(Icons.search),
                  suffixIcon: _search.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear),
                          onPressed: () => setState(() => _search = ''),
                        )
                      : null,
                  filled: true,
                  fillColor: Theme.of(context).colorScheme.surfaceContainerHighest.withOpacity(0.5),
                  border: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
                  enabledBorder: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
                  focusedBorder: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
                ),
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
              child: Row(
                children: [
                  _FilterChip(
                    label: 'الكل',
                    selected: _statusFilter == null,
                    onTap: () => setState(() => _statusFilter = null),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  _FilterChip(
                    label: 'غير مدفوع',
                    selected: _statusFilter == 'unpaid',
                    onTap: () => setState(() => _statusFilter = 'unpaid'),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  _FilterChip(
                    label: 'مدفوع',
                    selected: _statusFilter == 'paid',
                    onTap: () => setState(() => _statusFilter = 'paid'),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  _FilterChip(
                    label: 'جزئي',
                    selected: _statusFilter == 'partial',
                    onTap: () => setState(() => _statusFilter = 'partial'),
                  ),
                ],
              ),
            ),
          ),
          data.units.isEmpty
              ? const SliverFillRemaining(
                  child: EmptyStateWidget(
                    icon: Icons.payment_outlined,
                    title: 'لا توجد وحدات',
                  ),
                )
              : SliverList(
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final unit = data.units[index];
                      return Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.md,
                          vertical: AppSpacing.sm,
                        ),
                        child: _UnitCard(
                          unit: unit,
                          month: month,
                          year: year,
                          onCollect: () => _openCollection(context, unit, month, year),
                          onReceipts: () => _openReceipts(context, unit),
                        ),
                      );
                    },
                    childCount: data.units.length,
                  ),
                ),
          // bottom padding so last card clears the nav bar
          const SliverToBoxAdapter(child: SizedBox(height: kBottomNavigationBarHeight + AppSpacing.xl)),
        ],
        ),
      ),
    );
  }

  void _openCollection(BuildContext context, UnitWithRenter unit, int month, int year) {
    final rentAmount = unit.lease?.rentAmount ?? unit.paymentDetails?.amount ?? 0.0;
    final servicesFee = unit.lease?.servicesFee ?? 0.0;
    final totalAmount = rentAmount + servicesFee;
    final initialAmount = unit.paymentStatus == 'partial' && unit.paymentDetails != null
        ? totalAmount - unit.paymentDetails!.paidAmount
        : null;
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => CollectionModalSheet(
        unit: unit,
        month: month,
        year: year,
        onSuccess: () {
          // ignore: unused_result
          ref.refresh(collectorDashboardProvider);
          if (context.mounted) Navigator.pop(ctx);
        },
        onClose: () => Navigator.pop(ctx),
        initialAmount: initialAmount,
      ),
    );
  }

  void _openReceipts(BuildContext context, UnitWithRenter unit) {
    final leaseId = unit.lease?.id ?? '';
    if (leaseId.isEmpty) return;
    Navigator.of(context, rootNavigator: true).push(
      MaterialPageRoute(
        fullscreenDialog: true,
        builder: (_) => ReceiptScreen(
          leaseId: leaseId,
          unitDisplay: 'طابق ${unit.floorNumber ?? ''} - ${unit.unitNumber}',
          buildingNameAr: unit.buildingNameAr,
          renterName: unit.renter?.name,
          isPaid: unit.paymentStatus == 'paid' || unit.paymentStatus == 'paid_advance',
        ),
      ),
    );
  }
}

class _FloorItem {
  final String floorId;
  final int? floorNumber;
  _FloorItem(this.floorId, this.floorNumber);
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
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final accentColor = theme.brightness == Brightness.dark
        ? DesignColors.darkAccent
        : DesignColors.lightAccent;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: AppRadius.pillRadius,
        child: AnimatedContainer(
          duration: AppMotion.fast,
          curve: AppMotion.emphasized,
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
          decoration: BoxDecoration(
            gradient: selected ? AppGradients.primaryGradient : null,
            color: selected ? null : colorScheme.surfaceContainerHighest,
            borderRadius: AppRadius.pillRadius,
            boxShadow: selected ? AppElevation.coloredShadow(accentColor, level: 1) : null,
          ),
          child: Text(
            label,
            style: theme.textTheme.labelLarge?.copyWith(
              color: selected ? DesignColors.lightOnAccent : colorScheme.onSurfaceVariant,
              fontWeight: selected ? FontWeight.w600 : FontWeight.w500,
            ),
          ),
        ),
      ),
    );
  }
}

class _UnitCard extends StatelessWidget {
  final UnitWithRenter unit;
  final int month;
  final int year;
  final VoidCallback onCollect;
  final VoidCallback onReceipts;

  const _UnitCard({
    required this.unit,
    required this.month,
    required this.year,
    required this.onCollect,
    required this.onReceipts,
  });

  Color _statusColor(BuildContext context, String? status, bool isPromotional) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    if (isPromotional && status == 'paid') {
      return isDark ? DesignColors.darkNeutral500 : DesignColors.lightNeutral500;
    }
    switch (status) {
      case 'paid':
        return isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
      case 'paid_advance':
        return isDark ? DesignColors.darkInfo : DesignColors.lightInfo;
      case 'partial':
        return isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
      case 'unpaid':
        return isDark ? DesignColors.darkDanger : DesignColors.lightDanger;
      default:
        return isDark ? DesignColors.darkNeutral500 : DesignColors.lightNeutral500;
    }
  }

  String _dsStatusKey(String? status, bool isPromotional) {
    if (isPromotional && status == 'paid') return 'approved';
    switch (status) {
      case 'paid':
      case 'paid_advance':
        return 'approved';
      case 'unpaid':
        return 'rejected';
      case 'partial':
        return 'pending';
      default:
        return 'pending';
    }
  }

  String _statusLabel(String? status, bool isPromotional) {
    if (isPromotional && status == 'paid') return 'مدفوع (ترويجي)';
    switch (status) {
      case 'paid':
        return 'مدفوع';
      case 'paid_advance':
        return 'مدفوع مسبقاً';
      case 'partial':
        return 'جزئي';
      case 'unpaid':
        return 'غير مدفوع';
      default:
        return '-';
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final name = unit.renter?.name ?? '-';
    final status = unit.paymentStatus;
    final isPromotional = unit.isPromotional == true;
    final statusColor = _statusColor(context, status, isPromotional);
    final dangerColor = isDark ? DesignColors.darkDanger : DesignColors.lightDanger;
    final warningColor = isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
    final rentAmount = unit.lease?.rentAmount ?? unit.paymentDetails?.amount ?? 0.0;
    final servicesFee = unit.lease?.servicesFee ?? 0.0;
    final totalAmount = rentAmount + servicesFee;
    final cardColor = theme.cardTheme.color ?? theme.colorScheme.surface;
    final isUnpaid = status == 'unpaid';

    return Container(
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: isUnpaid
              ? dangerColor.withOpacity(0.5)
              : theme.dividerColor,
          width: isUnpaid ? 1.5 : 0.8,
        ),
        boxShadow: isUnpaid
            ? AppElevation.coloredShadow(dangerColor, level: 1)
            : AppElevation.shadow(1),
      ),
      child: Material(
        color: Colors.transparent,
        borderRadius: AppRadius.largeRadius,
        child: InkWell(
          borderRadius: AppRadius.largeRadius,
          onTap: isUnpaid ? onCollect : null,
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.md),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header row: name + avatar
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            name,
                            style: theme.textTheme.titleMedium,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'طابق ${unit.floorNumber ?? '-'} — ${unit.unitNumber}',
                            style: theme.textTheme.bodySmall?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: AppSpacing.sm),
                    TenantAvatar(
                      renter: unit.renter,
                      radius: 22,
                      backgroundColor: statusColor.withOpacity(0.18),
                      foregroundColor: statusColor,
                    ),
                  ],
                ),
                const SizedBox(height: AppSpacing.sm),
                // Amount section
                if (status == 'partial' && unit.paymentDetails != null) ...[
                  Text(
                    '${formatAmount(rentAmount)} د.ع',
                    style: AppTypography.numericDisplay(
                        color: theme.colorScheme.onSurface),
                  ),
                  if (servicesFee > 0) ...[
                    const SizedBox(height: 2),
                    Text(
                      '+ رسوم الخدمات: ${formatAmount(servicesFee)} د.ع',
                      style: theme.textTheme.bodySmall,
                    ),
                  ],
                  const SizedBox(height: 4),
                  Text(
                    'المتبقي: ${formatAmount(totalAmount - unit.paymentDetails!.paidAmount)} د.ع',
                    style: AppTypography.titleSmall(color: warningColor),
                  ),
                ] else ...[
                  Text(
                    '${formatAmount(totalAmount > 0 ? totalAmount : rentAmount)} د.ع',
                    style: AppTypography.numericDisplay(
                        color: theme.colorScheme.onSurface),
                  ),
                  if (servicesFee > 0) ...[
                    const SizedBox(height: 2),
                    Text(
                      '+ رسوم الخدمات: ${formatAmount(servicesFee)} د.ع',
                      style: theme.textTheme.bodySmall,
                    ),
                  ],
                ],
                const SizedBox(height: AppSpacing.sm),
                // Status badge + action buttons
                Row(
                  children: [
                    DsStatusBadge(
                      label: _statusLabel(status, isPromotional),
                      status: _dsStatusKey(status, isPromotional),
                    ),
                    const Spacer(),
                    if (isUnpaid)
                      DecoratedBox(
                        decoration: BoxDecoration(
                          borderRadius: AppRadius.mediumRadius,
                          boxShadow: AppElevation.coloredShadow(dangerColor, level: 2),
                        ),
                        child: SizedBox(
                          width: 96,
                          child: PrimaryButton(
                            label: 'تحصيل',
                            size: PrimaryButtonSize.medium,
                            gradient: AppGradients.dangerGradient,
                            onPressed: onCollect,
                          ),
                        ),
                      ),
                    if (status == 'partial') ...[
                      DecoratedBox(
                        decoration: BoxDecoration(
                          borderRadius: AppRadius.mediumRadius,
                          boxShadow: AppElevation.coloredShadow(warningColor, level: 1),
                        ),
                        child: SizedBox(
                          width: 96,
                          child: PrimaryButton(
                            label: 'تحصيل',
                            size: PrimaryButtonSize.medium,
                            gradient: LinearGradient(
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                              colors: [warningColor, DesignColors.darkWarning],
                            ),
                            onPressed: onCollect,
                          ),
                        ),
                      ),
                      const SizedBox(width: AppSpacing.sm),
                      IconButton.outlined(
                        onPressed: unit.lease?.id != null ? onReceipts : null,
                        icon: const Icon(Icons.receipt_long_rounded, size: 20),
                        style: IconButton.styleFrom(
                          minimumSize: const Size(40, 40),
                          padding: EdgeInsets.zero,
                        ),
                      ),
                    ],
                    if (status == 'paid' || status == 'paid_advance')
                      IconButton.outlined(
                        onPressed: unit.lease?.id != null ? onReceipts : null,
                        icon: const Icon(Icons.receipt_long_rounded, size: 20),
                        style: IconButton.styleFrom(
                          minimumSize: const Size(40, 40),
                          padding: EdgeInsets.zero,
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
}
