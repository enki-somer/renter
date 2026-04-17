import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_dashboard.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/collection_modal_sheet.dart';
import 'package:almalakya_mobile/features/common/presentation/screens/receipt_screen.dart';
import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';

class CollectorDashboardScreen extends ConsumerStatefulWidget {
  const CollectorDashboardScreen({super.key});

  @override
  ConsumerState<CollectorDashboardScreen> createState() =>
      _CollectorDashboardScreenState();
}

class _CollectorDashboardScreenState
    extends ConsumerState<CollectorDashboardScreen> {
  UnitWithRenter? _selectedUnitForCollection;
  // ignore: unused_field - reserved for receipts loading state if GhostButton gains isLoading
  UnitWithRenter? _selectedUnitForReceipts;

  @override
  Widget build(BuildContext context) {
    final dashboardAsync = ref.watch(collectorDashboardProvider);
    final month = ref.watch(collectorMonthProvider);
    final year = ref.watch(collectorYearProvider);

    return Scaffold(
      body: SafeArea(
        child: dashboardAsync.when(
          data: (data) => _buildContent(context, data, month, year),
          loading: () => Directionality(
            textDirection: TextDirection.rtl,
            child: CustomScrollView(
              slivers: skeletonDashboardSlivers(context),
            ),
          ),
          error: (err, _) => Center(
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(err is ApiException ? err.message : err.toString(), textAlign: TextAlign.center),
                  const SizedBox(height: AppSpacing.md),
                  TextButton(
                    onPressed: () => ref.refresh(collectorDashboardProvider),
                    child: const Text('إعادة المحاولة'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildContent(
    BuildContext context,
    CollectorDashboardResponse data,
    int month,
    int year,
  ) {
    final width = MediaQuery.sizeOf(context).width;
    final horizontalPadding = EdgeInsets.symmetric(
      horizontal: AppLayout.horizontalPadding(width),
    );

    return Directionality(
      textDirection: TextDirection.rtl,
      child: RefreshIndicator(
        onRefresh: () async {
          // ignore: unused_result
          ref.refresh(collectorDashboardProvider);
        },
        child: CustomScrollView(
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: horizontalPadding,
                child: SectionHeader(title: 'نظرة عامة'),
              ),
            ),
            SliverToBoxAdapter(child: SizedBox(height: AppSpacing.sm)),
            SliverToBoxAdapter(
              child: Padding(
                padding: horizontalPadding,
                child: _StatsCards(stats: data.stats),
              ),
            ),
            SliverToBoxAdapter(child: SizedBox(height: AppSpacing.sectionGap)),
            SliverToBoxAdapter(
              child: Padding(
                padding: horizontalPadding,
                child: SectionHeader(title: 'الوحدات'),
              ),
            ),
            SliverToBoxAdapter(child: SizedBox(height: AppSpacing.sm)),
            data.units.isEmpty
                ? const SliverFillRemaining(
                    child: DesignEmptyState(
                      icon: Icons.home_outlined,
                      title: 'لا توجد وحدات',
                    ),
                  )
                : SliverList(
                    delegate: SliverChildBuilderDelegate(
                      (context, index) {
                        final unit = data.units[index];
                        return Padding(
                          padding: EdgeInsets.only(
                            left: AppLayout.horizontalPadding(width),
                            right: AppLayout.horizontalPadding(width),
                            bottom: AppSpacing.sm,
                          ),
                          child: _UnitCard(
                            unit: unit,
                            month: month,
                            year: year,
                            isCollecting: _selectedUnitForCollection == unit,
                            onCollect: () {
                              setState(() => _selectedUnitForCollection = unit);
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
                                ),
                              ).then((_) =>
                                  setState(() => _selectedUnitForCollection = null));
                            },
                            onReceipts: () {
                              setState(() => _selectedUnitForReceipts = unit);
                              Navigator.of(context, rootNavigator: true).push(
                                MaterialPageRoute(
                                  fullscreenDialog: true,
                                  builder: (_) => ReceiptScreen(
                                    leaseId: unit.lease?.id ?? '',
                                    unitDisplay:
                                        '${unit.buildingNameAr ?? ''} - ${unit.unitNumber}',
                                    buildingNameAr: unit.buildingNameAr,
                                    renterName: unit.renter?.name,
                                    isPaid: unit.paymentStatus == 'paid' ||
                                        unit.paymentStatus == 'paid_advance',
                                  ),
                                ),
                              ).then((_) =>
                                  setState(() => _selectedUnitForReceipts = null));
                            },
                          ),
                        );
                      },
                      childCount: data.units.length,
                    ),
                  ),
            SliverToBoxAdapter(child: SizedBox(height: AppSpacing.lg)),
          ],
        ),
      ),
    );
  }
}

class _StatsCards extends StatelessWidget {
  final CollectorDashboardStats stats;

  const _StatsCards({required this.stats});

  static const _currencyUnit = 'IQD';

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final infoColor =
        isDark ? DesignColors.darkInfo : DesignColors.lightInfo;
    final successColor =
        isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
    final warningColor =
        isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
    final textColor = theme.textTheme.bodyLarge?.color;

    return Row(
      children: [
        Expanded(
          child: Semantics(
            label: 'المتوقع ${formatAmount(stats.totalExpectedCollection)} دينار',
            child: FinancialCard(
              child: _StatCardContent(
                label: 'المتوقع',
                value: formatAmount(stats.totalExpectedCollection),
                unit: _currencyUnit,
                accentColor: infoColor,
                icon: Icons.account_balance_wallet_outlined,
                textColor: textColor,
                theme: theme,
              ),
            ),
          ),
        ),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Semantics(
            label: 'المحصل ${formatAmount(stats.totalCollectedAmount)} دينار',
            child: FinancialCard(
              child: _StatCardContent(
                label: 'المحصل',
                value: formatAmount(stats.totalCollectedAmount),
                unit: _currencyUnit,
                accentColor: successColor,
                icon: Icons.check_circle_outline,
                textColor: textColor,
                theme: theme,
              ),
            ),
          ),
        ),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Semantics(
            label: 'المتبقي ${formatAmount(stats.remainingAmount)} دينار',
            child: FinancialCard(
              child: _StatCardContent(
                label: 'المتبقي',
                value: formatAmount(stats.remainingAmount),
                unit: _currencyUnit,
                accentColor: warningColor,
                icon: Icons.schedule_outlined,
                textColor: textColor,
                theme: theme,
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _StatCardContent extends StatelessWidget {
  final String label;
  final String value;
  final String unit;
  final Color accentColor;
  final IconData icon;
  final Color? textColor;
  final ThemeData theme;

  const _StatCardContent({
    required this.label,
    required this.value,
    required this.unit,
    required this.accentColor,
    required this.icon,
    required this.textColor,
    required this.theme,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(
          children: [
            Icon(icon, size: 20, color: accentColor),
            const SizedBox(width: AppSpacing.sm),
            Text(
              label,
              style: theme.textTheme.bodySmall?.copyWith(color: accentColor),
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
        const SizedBox(height: AppSpacing.sm),
        Directionality(
          textDirection: TextDirection.ltr,
          child: FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            child: Text(
              value,
              style: AppTypography.numericDisplay(color: textColor),
            ),
          ),
        ),
        const SizedBox(height: AppSpacing.xs),
        Text(unit, style: theme.textTheme.bodySmall),
      ],
    );
  }
}

class _UnitCard extends StatelessWidget {
  final UnitWithRenter unit;
  final int month;
  final int year;
  final bool isCollecting;
  final VoidCallback onCollect;
  final VoidCallback onReceipts;

  const _UnitCard({
    required this.unit,
    required this.month,
    required this.year,
    required this.isCollecting,
    required this.onCollect,
    required this.onReceipts,
  });

  Color _statusColor(BuildContext context, String? status) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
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

  String _statusLabel(String? status) {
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
    final name = unit.renter?.name ?? '-';
    final status = unit.paymentStatus;
    final color = _statusColor(context, status);
    final unitDisplay = '${unit.buildingNameAr ?? ''} - ${unit.unitNumber}';
    final hasLease = unit.lease?.id != null;

    return Semantics(
      label: '$unitDisplay، $name، ${_statusLabel(status)}',
      child: ListItemCard(
        onTap: null,
        child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              CircleAvatar(
                backgroundColor: color.withValues(alpha: 0.2),
                child: Text(
                  name.isNotEmpty ? name.substring(0, 1).toUpperCase() : '?',
                  style: theme.textTheme.titleMedium?.copyWith(color: color),
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      unitDisplay,
                      style: theme.textTheme.titleSmall,
                    ),
                    Text(name, style: theme.textTheme.bodyMedium),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: AppSpacing.sm,
                  vertical: AppSpacing.xs,
                ),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.15),
                  borderRadius: AppRadius.smallRadius,
                  border: Border.all(color: color.withValues(alpha: 0.3)),
                ),
                child: Text(
                  _statusLabel(status),
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: color,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: PrimaryButton(
                  label: 'تحصيل',
                  onPressed: onCollect,
                  isLoading: isCollecting,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: GhostButton(
                  label: 'إيصالات',
                  onPressed: hasLease ? onReceipts : null,
                ),
              ),
            ],
          ),
        ],
      ),
    ),
    );
  }
}
