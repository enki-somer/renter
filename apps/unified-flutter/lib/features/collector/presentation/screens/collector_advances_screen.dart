import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_advance.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/advance_create_sheet.dart';
import 'package:almalakya_mobile/shared/widgets/gradient_background.dart';
import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';

typedef _StatusFilter = String;

class CollectorAdvancesScreen extends ConsumerStatefulWidget {
  const CollectorAdvancesScreen({super.key});

  @override
  ConsumerState<CollectorAdvancesScreen> createState() =>
      _CollectorAdvancesScreenState();
}

class _CollectorAdvancesScreenState
    extends ConsumerState<CollectorAdvancesScreen> {
  _StatusFilter _statusFilter = 'all';

  void _openCreate() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useRootNavigator: true,
      isDismissible: true,
      enableDrag: true,
      barrierColor: Colors.black.withValues(alpha: 0.45),
      backgroundColor: Colors.transparent,
      builder: (ctx) => AdvanceCreateSheet(
        onSuccess: () => ref.refresh(collectorAdvancesProvider),
        onClose: () => Navigator.pop(ctx),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final advancesAsync = ref.watch(collectorAdvancesProvider);
    final topPadding = MediaQuery.of(context).padding.top;
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: GradientBackground(
        child: Scaffold(
          backgroundColor: Colors.transparent,
          floatingActionButton: _AdvancesFAB(
            onPressed: _openCreate,
            accentColor:
                isDark ? DesignColors.darkAccent : DesignColors.lightAccent,
          ),
          floatingActionButtonLocation:
              FloatingActionButtonLocation.startFloat,
          body: SafeArea(
            child: advancesAsync.when(
              data: (list) {
                final filtered = _filterAdvances(list);
                return RefreshIndicator(
                  onRefresh: () =>
                      ref.refresh(collectorAdvancesProvider.future),
                  child: CustomScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    slivers: [
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: EdgeInsets.only(
                            top: topPadding + AppSpacing.sm,
                            left: AppSpacing.md,
                            right: AppSpacing.md,
                            bottom: AppSpacing.sm,
                          ),
                          child: _FiltersHeader(
                            statusFilter: _statusFilter,
                            onStatusChanged: (v) =>
                                setState(() => _statusFilter = v),
                          ),
                        ),
                      ),
                      if (filtered.isEmpty)
                        SliverFillRemaining(
                          child: DesignEmptyState(
                            icon: Icons.account_balance_wallet_outlined,
                            title: 'لا توجد سلف',
                            subtitle: _statusFilter != 'all'
                                ? 'جرب تغيير الفلتر'
                                : 'ابدأ بتقديم طلب سلفة جديد',
                            actionLabel: _statusFilter == 'all'
                                ? 'طلب سلفة جديدة'
                                : null,
                            onAction:
                                _statusFilter == 'all' ? _openCreate : null,
                          ),
                        )
                      else
                        SliverPadding(
                          padding: const EdgeInsets.symmetric(
                              horizontal: AppSpacing.md),
                          sliver: SliverList(
                            delegate: SliverChildBuilderDelegate(
                              (context, index) {
                                final a = filtered[index];
                                return Padding(
                                  padding: const EdgeInsets.only(
                                      bottom: AppSpacing.sm),
                                  child: _AdvanceCard(advance: a),
                                );
                              },
                              childCount: filtered.length,
                            ),
                          ),
                        ),
                      const SliverToBoxAdapter(child: SizedBox(height: 80)),
                    ],
                  ),
                );
              },
              loading: () => CustomScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: skeletonExpensesSlivers(
                  context,
                  topPadding: topPadding,
                ),
              ),
              error: (err, _) => Center(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.error_outline_rounded,
                          size: 48, color: theme.colorScheme.error),
                      const SizedBox(height: AppSpacing.md),
                      Text(
                        err is ApiException ? err.message : err.toString(),
                        textAlign: TextAlign.center,
                        style: theme.textTheme.bodyMedium,
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  List<CollectorAdvance> _filterAdvances(List<CollectorAdvance> list) {
    if (_statusFilter == 'all') return list;
    return list.where((a) => a.status == _statusFilter).toList();
  }
}

class _FiltersHeader extends StatelessWidget {
  final _StatusFilter statusFilter;
  final ValueChanged<_StatusFilter> onStatusChanged;

  const _FiltersHeader({
    required this.statusFilter,
    required this.onStatusChanged,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'السلف',
          style: theme.textTheme.headlineSmall?.copyWith(
            fontWeight: FontWeight.bold,
            color: theme.colorScheme.onSurface,
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        DsFilterChipRow(
          chips: [
            DsFilterChip(
                label: 'الكل',
                selected: statusFilter == 'all',
                onTap: () => onStatusChanged('all')),
            DsFilterChip(
                label: 'بانتظار الموافقة',
                selected: statusFilter == 'awaiting_approval',
                onTap: () => onStatusChanged('awaiting_approval')),
            DsFilterChip(
                label: 'نشطة',
                selected: statusFilter == 'pending',
                onTap: () => onStatusChanged('pending')),
            DsFilterChip(
                label: 'مسددة جزئياً',
                selected: statusFilter == 'partially_settled',
                onTap: () => onStatusChanged('partially_settled')),
            DsFilterChip(
                label: 'مسددة بالكامل',
                selected: statusFilter == 'fully_settled',
                onTap: () => onStatusChanged('fully_settled')),
            DsFilterChip(
                label: 'مرفوضة',
                selected: statusFilter == 'rejected',
                onTap: () => onStatusChanged('rejected')),
          ],
        ),
      ],
    );
  }
}

class _AdvanceCard extends StatelessWidget {
  final CollectorAdvance advance;

  const _AdvanceCard({required this.advance});

  String _formatDate(String? s) {
    if (s == null || s.isEmpty) return '-';
    try {
      final dt = DateTime.tryParse(s);
      return dt != null ? DateFormat('y MMMM d', 'ar').format(dt) : s;
    } catch (_) {
      return s;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final a = advance;

    Color statusColor;
    String statusLabel;
    IconData statusIcon;
    switch (a.status) {
      case 'pending':
        statusColor = isDark ? DesignColors.darkInfo : DesignColors.lightInfo;
        statusLabel = 'نشطة';
        statusIcon = Icons.play_circle_outline_rounded;
        break;
      case 'partially_settled':
        statusColor =
            isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
        statusLabel = 'مسددة جزئياً';
        statusIcon = Icons.timelapse_rounded;
        break;
      case 'fully_settled':
        statusColor =
            isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
        statusLabel = 'مسددة بالكامل';
        statusIcon = Icons.check_circle_outline_rounded;
        break;
      case 'rejected':
        statusColor =
            isDark ? DesignColors.darkDanger : DesignColors.lightDanger;
        statusLabel = 'مرفوضة';
        statusIcon = Icons.cancel_outlined;
        break;
      default: // awaiting_approval
        statusColor =
            isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
        statusLabel = 'بانتظار الموافقة';
        statusIcon = Icons.hourglass_empty_rounded;
    }

    final ownerName = a.owner?.name ?? '';
    final buildingName = a.building?.nameAr ?? '';

    return Container(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
            color: theme.colorScheme.outline.withValues(alpha: 0.12)),
        boxShadow: AppElevation.shadow(1),
      ),
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primaryContainer
                        .withValues(alpha: 0.6),
                    borderRadius: AppRadius.smallRadius,
                  ),
                  child: Icon(Icons.account_balance_wallet_rounded,
                      color: theme.colorScheme.primary, size: 22),
                ),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${formatAmount(a.amount)} د.ع',
                        style: theme.textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: statusColor.withValues(alpha: 0.15),
                          borderRadius: AppRadius.smallRadius,
                          border: Border.all(
                              color: statusColor.withValues(alpha: 0.4),
                              width: 1),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(statusIcon, size: 13, color: statusColor),
                            const SizedBox(width: 4),
                            Text(
                              statusLabel,
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                                color: statusColor,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            if (ownerName.isNotEmpty) ...[
              const SizedBox(height: AppSpacing.sm),
              Row(
                children: [
                  Icon(Icons.person_outline_rounded,
                      size: 14,
                      color:
                          theme.colorScheme.onSurface.withValues(alpha: 0.5)),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      ownerName +
                          (buildingName.isNotEmpty ? ' — $buildingName' : ''),
                      style: theme.textTheme.bodySmall?.copyWith(
                        color:
                            theme.colorScheme.onSurface.withValues(alpha: 0.7),
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
            ],
            if (a.status != 'fully_settled' &&
                a.status != 'awaiting_approval' &&
                a.status != 'rejected') ...[
              const SizedBox(height: AppSpacing.sm),
              Row(
                children: [
                  Icon(Icons.account_balance_outlined,
                      size: 14,
                      color:
                          theme.colorScheme.onSurface.withValues(alpha: 0.5)),
                  const SizedBox(width: 6),
                  Text(
                    'المتبقي: ${formatAmount(a.remainingBalance)} د.ع',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color:
                          theme.colorScheme.onSurface.withValues(alpha: 0.7),
                    ),
                  ),
                ],
              ),
            ],
            if (a.rejectionReason != null &&
                a.rejectionReason!.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(
                'سبب الرفض: ${a.rejectionReason}',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
                  fontStyle: FontStyle.italic,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ],
            const SizedBox(height: AppSpacing.sm),
            Row(
              children: [
                Icon(Icons.calendar_today_rounded,
                    size: 14,
                    color:
                        theme.colorScheme.onSurface.withValues(alpha: 0.5)),
                const SizedBox(width: 6),
                Text(
                  _formatDate(a.createdAt),
                  style: theme.textTheme.bodySmall?.copyWith(
                    color:
                        theme.colorScheme.onSurface.withValues(alpha: 0.6),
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

class _AdvancesFAB extends StatefulWidget {
  final VoidCallback onPressed;
  final Color accentColor;

  const _AdvancesFAB({
    required this.onPressed,
    required this.accentColor,
  });

  @override
  State<_AdvancesFAB> createState() => _AdvancesFABState();
}

class _AdvancesFABState extends State<_AdvancesFAB> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    const navBarHeight = 80.0;
    final bottomNavHeight =
        navBarHeight + MediaQuery.of(context).padding.bottom;

    return Padding(
      padding: EdgeInsetsDirectional.only(
        start: AppSpacing.md,
        bottom: bottomNavHeight + AppSpacing.sm,
      ),
      child: AnimatedScale(
        scale: _isPressed ? 0.94 : 1.0,
        duration: AppMotion.fast,
        curve: AppMotion.emphasized,
        child: Container(
          decoration: BoxDecoration(
            gradient: AppGradients.primaryGradient,
            borderRadius: AppRadius.largeRadius,
            boxShadow:
                AppElevation.coloredShadow(DesignColors.lightAccent, level: 2),
          ),
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: widget.onPressed,
              onTapDown: (_) => setState(() => _isPressed = true),
              onTapUp: (_) => setState(() => _isPressed = false),
              onTapCancel: () => setState(() => _isPressed = false),
              borderRadius: AppRadius.largeRadius,
              child: Container(
                width: AppA11y.minTouchTarget + 8,
                height: AppA11y.minTouchTarget + 8,
                alignment: Alignment.center,
                child: const Icon(Icons.add_rounded,
                    size: 28, color: Colors.white),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
