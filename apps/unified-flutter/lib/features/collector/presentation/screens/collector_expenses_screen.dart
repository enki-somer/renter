import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/features/collector/data/models/expense_receipt.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/expense_upload_sheet.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/expense_viewer_modal.dart';
import 'package:almalakya_mobile/shared/widgets/gradient_background.dart';
import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';

typedef StatusFilter = String; // 'all' | 'pending' | 'approved' | 'rejected'

class CollectorExpensesScreen extends ConsumerStatefulWidget {
  const CollectorExpensesScreen({super.key});

  @override
  ConsumerState<CollectorExpensesScreen> createState() =>
      _CollectorExpensesScreenState();
}

class _CollectorExpensesScreenState extends ConsumerState<CollectorExpensesScreen> {
  final _searchController = TextEditingController();
  StatusFilter _statusFilter = 'all';
  ExpenseReceipt? _selectedExpense;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openUpload() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useRootNavigator: true,
      isDismissible: true,
      enableDrag: true,
      barrierColor: Colors.black.withValues(alpha: 0.45),
      backgroundColor: Colors.transparent,
      builder: (ctx) => ExpenseUploadSheet(
        onSuccess: () => ref.refresh(collectorExpensesProvider),
        onClose: () => Navigator.pop(ctx),
      ),
    );
  }

  void _openViewer(ExpenseReceipt e) {
    setState(() => _selectedExpense = e);
  }

  @override
  Widget build(BuildContext context) {
    final expensesAsync = ref.watch(collectorExpensesProvider);
    final topPadding = MediaQuery.of(context).padding.top;
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: GradientBackground(
        child: Stack(
          children: [
            Scaffold(
              backgroundColor: Colors.transparent,
              floatingActionButton: _ExpensesFloatingButton(
                onPressed: _openUpload,
                accentColor: isDark ? DesignColors.darkAccent : DesignColors.lightAccent,
              ),
              floatingActionButtonLocation: FloatingActionButtonLocation.startFloat,
              body: SafeArea(
                child: expensesAsync.when(
                  data: (list) {
                    final filtered = _filterExpenses(list);
                    return RefreshIndicator(
                      onRefresh: () => ref.refresh(collectorExpensesProvider.future),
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
                              child: _SearchAndFilters(
                                searchController: _searchController,
                                statusFilter: _statusFilter,
                                onStatusChanged: (v) => setState(() => _statusFilter = v),
                                onSearchChanged: () => setState(() {}),
                              ),
                            ),
                          ),
                          if (filtered.isEmpty)
                            SliverFillRemaining(
                              child: DesignEmptyState(
                                icon: Icons.receipt_long_outlined,
                                title: 'لا توجد مصروفات',
                                subtitle: _searchController.text.isNotEmpty || _statusFilter != 'all'
                                    ? 'جرب تغيير الفلتر أو البحث'
                                    : 'ابدأ برفع إيصال مصروف جديد',
                                actionLabel: (_searchController.text.isEmpty && _statusFilter == 'all')
                                    ? 'رفع مصروف جديد'
                                    : null,
                                onAction: (_searchController.text.isEmpty && _statusFilter == 'all')
                                    ? _openUpload
                                    : null,
                              ),
                            )
                          else
                            SliverPadding(
                              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
                              sliver: SliverList(
                                delegate: SliverChildBuilderDelegate(
                                  (context, index) {
                                    final e = filtered[index];
                                    return Padding(
                                      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                                      child: _StaggeredExpenseCard(
                                        index: index,
                                        expense: e,
                                        onTap: () => _openViewer(e),
                                      ),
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
                          Icon(Icons.error_outline_rounded, size: 48, color: theme.colorScheme.error),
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
            if (_selectedExpense != null)
              Positioned.fill(
                child: ExpenseViewerModal(
                  expense: _selectedExpense!,
                  onClose: () => setState(() => _selectedExpense = null),
                ),
              ),
          ],
        ),
      ),
    );
  }

  List<ExpenseReceipt> _filterExpenses(List<ExpenseReceipt> list) {
    var result = list;
    final term = _searchController.text.trim().toLowerCase();
    if (term.isNotEmpty) {
      result = result.where((e) {
        final desc = (e.descriptionAr ?? e.description).toLowerCase();
        final amountStr = formatAmount(e.amount);
        return desc.contains(term) || amountStr.contains(term);
      }).toList();
    }
    if (_statusFilter != 'all') {
      result = result.where((e) => e.status == _statusFilter).toList();
    }
    return result;
  }
}

class _SearchAndFilters extends StatelessWidget {
  final TextEditingController searchController;
  final StatusFilter statusFilter;
  final ValueChanged<StatusFilter> onStatusChanged;
  final VoidCallback onSearchChanged;

  const _SearchAndFilters({
    required this.searchController,
    required this.statusFilter,
    required this.onStatusChanged,
    required this.onSearchChanged,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'المصروفات',
          style: theme.textTheme.headlineSmall?.copyWith(
            fontWeight: FontWeight.bold,
            color: theme.colorScheme.onSurface,
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        DsSearchBar(
          controller: searchController,
          hintText: 'بحث في المصروفات...',
          onChanged: (_) => onSearchChanged(),
        ),
        const SizedBox(height: AppSpacing.md),
        DsFilterChipRow(
          chips: [
            DsFilterChip(label: 'الكل', selected: statusFilter == 'all', onTap: () => onStatusChanged('all')),
            DsFilterChip(label: 'قيد المراجعة', selected: statusFilter == 'pending', onTap: () => onStatusChanged('pending')),
            DsFilterChip(label: 'موافق عليه', selected: statusFilter == 'approved', onTap: () => onStatusChanged('approved')),
            DsFilterChip(label: 'مرفوض', selected: statusFilter == 'rejected', onTap: () => onStatusChanged('rejected')),
          ],
        ),
      ],
    );
  }
}

class _StaggeredExpenseCard extends StatefulWidget {
  final int index;
  final ExpenseReceipt expense;
  final VoidCallback onTap;

  const _StaggeredExpenseCard({
    required this.index,
    required this.expense,
    required this.onTap,
  });

  @override
  State<_StaggeredExpenseCard> createState() => _StaggeredExpenseCardState();
}

class _StaggeredExpenseCardState extends State<_StaggeredExpenseCard>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _opacity;
  late Animation<Offset> _slide;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: AppMotion.normal,
      vsync: this,
    );
    _opacity = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(parent: _controller, curve: AppMotion.emphasized),
    );
    _slide = Tween<Offset>(
      begin: const Offset(0, 0.03),
      end: Offset.zero,
    ).animate(CurvedAnimation(parent: _controller, curve: AppMotion.emphasized));
    Future.delayed(AppMotion.staggerDelay(widget.index), () {
      if (mounted) _controller.forward();
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return FadeTransition(
      opacity: _opacity,
      child: SlideTransition(
        position: _slide,
        child: _ExpenseCard(expense: widget.expense, onTap: widget.onTap),
      ),
    );
  }
}

class _ExpenseCard extends StatelessWidget {
  final ExpenseReceipt expense;
  final VoidCallback onTap;

  const _ExpenseCard({required this.expense, required this.onTap});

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
    final e = expense;
    final isDark = theme.brightness == Brightness.dark;

    Color statusColor;
    String statusLabel;
    switch (e.status) {
      case 'approved':
        statusColor = isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
        statusLabel = 'موافق عليه';
        break;
      case 'rejected':
        statusColor = isDark ? DesignColors.darkDanger : DesignColors.lightDanger;
        statusLabel = 'مرفوض';
        break;
      default:
        statusColor = isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
        statusLabel = 'قيد المراجعة';
    }

    return Container(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(color: theme.colorScheme.outline.withValues(alpha: 0.12)),
        boxShadow: AppElevation.shadow(1),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: AppRadius.largeRadius,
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
                        color: theme.colorScheme.primaryContainer.withValues(alpha: 0.6),
                        borderRadius: AppRadius.smallRadius,
                      ),
                      child: Icon(Icons.receipt_long_rounded, color: theme.colorScheme.primary, size: 22),
                    ),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${formatAmount(e.amount)} د.ع',
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.bold,
                              letterSpacing: 0.2,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: statusColor.withValues(alpha: 0.15),
                              borderRadius: AppRadius.smallRadius,
                              border: Border.all(color: statusColor.withValues(alpha: 0.4), width: 1),
                            ),
                            child: Text(
                              statusLabel,
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                                color: statusColor,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                if ((e.descriptionAr ?? e.description).isNotEmpty) ...[
                  const SizedBox(height: AppSpacing.sm),
                  Text(
                    e.descriptionAr ?? e.description,
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: theme.colorScheme.onSurface.withValues(alpha: 0.75),
                      height: 1.4,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
                const SizedBox(height: AppSpacing.sm),
                Row(
                  children: [
                    Icon(Icons.calendar_today_rounded, size: 14, color: theme.colorScheme.onSurface.withValues(alpha: 0.5)),
                    const SizedBox(width: 6),
                    Text(
                      _formatDate(e.createdAt),
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
                      ),
                    ),
                  ],
                ),
                if (e.reviewNotes != null && e.reviewNotes!.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Text(
                    'ملاحظات: ${e.reviewNotes}',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
                      fontStyle: FontStyle.italic,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ExpensesFloatingButton extends StatefulWidget {
  final VoidCallback onPressed;
  final Color accentColor;

  const _ExpensesFloatingButton({
    required this.onPressed,
    required this.accentColor,
  });

  @override
  State<_ExpensesFloatingButton> createState() => _ExpensesFloatingButtonState();
}

class _ExpensesFloatingButtonState extends State<_ExpensesFloatingButton> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    const navBarHeight = 80.0;
    final bottomNavHeight = navBarHeight + MediaQuery.of(context).padding.bottom;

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
            boxShadow: AppElevation.coloredShadow(DesignColors.lightAccent, level: 2),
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
                child: const Icon(Icons.add_rounded, size: 28, color: Colors.white),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
