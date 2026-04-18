import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:ui' as ui show TextDirection;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/bills_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/filter_chips.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/mobile_bill_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/mobile_bill_detail.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/monthly_stats_chart.dart';
import 'package:almalakya_mobile/features/tenant/data/models/utility_bill.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';

// Filter state provider
final filterProvider = StateProvider<FilterType>((ref) => 'all');

// Selected month provider
final selectedMonthProvider = StateProvider<DateTime?>((ref) => DateTime.now());

class BillsScreen extends ConsumerStatefulWidget {
  const BillsScreen({super.key});

  @override
  ConsumerState<BillsScreen> createState() => _BillsScreenState();
}

class _BillsScreenState extends ConsumerState<BillsScreen> {
  final ScrollController _scrollController = ScrollController();
  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  void _handleViewBill(UtilityBill bill) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => MobileBillDetail(
          bill: bill,
          onClose: () => Navigator.of(context).pop(),
        ),
      ),
    );
  }

  Map<FilterType, int> _calculateCounts(List<UtilityBill> bills) {
    return {
      'all': bills.length,
      'electric': bills.where((b) => b.billType == 'electric').length,
      'water': bills.where((b) => b.billType == 'water').length,
      'combined': bills.where((b) => b.billType == 'combined').length,
    };
  }

  List<UtilityBill> _filterBills(List<UtilityBill> bills) {
    final filter = ref.watch(filterProvider);
    final selectedMonth = ref.watch(selectedMonthProvider);

    var filtered = bills;

    // Filter by type
    if (filter != 'all') {
      filtered = filtered.where((b) => b.billType == filter).toList();
    }

    // Filter by month
    if (selectedMonth != null) {
      filtered = filtered.where((b) {
        try {
          final billDate = DateTime.parse(b.createdAt);
          return billDate.year == selectedMonth.year &&
              billDate.month == selectedMonth.month;
        } catch (e) {
          return false;
        }
      }).toList();
    }

    return filtered;
  }

  @override
  Widget build(BuildContext context) {
    final billsAsync = ref.watch(billsProvider);
    final filter = ref.watch(filterProvider);
    final selectedMonth = ref.watch(selectedMonthProvider);
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      top: true,
      bottom: true,
    );

    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5),
      body: Directionality(
        textDirection: ui.TextDirection.rtl,
        child: billsAsync.when(
          data: (bills) {
            final counts = _calculateCounts(bills);
            final filteredBills = _filterBills(bills);
            final currentDate = DateTime.now();

            return RefreshIndicator(
              onRefresh: () async {
                await ref.refresh(billsProvider.future);
              },
              child: CustomScrollView(
                controller: _scrollController,
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  // Header
                  SliverAppBar(
                    expandedHeight: 120,
                    floating: false,
                    pinned: true,
                    backgroundColor: Colors.white,
                    elevation: 0,
                    flexibleSpace: FlexibleSpaceBar(
                      background: Container(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: [
                              const Color(0xFF6366F1).withOpacity(0.2),
                              const Color(0xFF6366F1).withOpacity(0.1),
                              Colors.transparent,
                            ],
                          ),
                        ),
                        padding: EdgeInsets.only(
                          top: safeArea.top + 16,
                          left: 16,
                          right: 16,
                          bottom: 16,
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  const Text(
                                    'الفواتير',
                                    style: TextStyle(
                                      fontSize: 28,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.black87,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Row(
                                    children: [
                                      Icon(
                                        Icons.calendar_today,
                                        size: 14,
                                        color: Colors.grey[600],
                                      ),
                                      const SizedBox(width: 4),
                                      Text(
                                        '${bills.length} فاتورة متاحة',
                                        style: TextStyle(
                                          fontSize: 14,
                                          color: Colors.grey[600],
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            Container(
                              width: 56,
                              height: 56,
                              decoration: BoxDecoration(
                                gradient: const LinearGradient(
                                  begin: Alignment.topLeft,
                                  end: Alignment.bottomRight,
                                  colors: [
                                    Color(0xFF6366F1),
                                    Color(0xFF4F46E5),
                                  ],
                                ),
                                borderRadius: BorderRadius.circular(
                                  MobileUIUtils.getBorderRadius('md'),
                                ),
                                boxShadow: MobileUIUtils.getElevation(2),
                              ),
                              child: const Icon(
                                Icons.description,
                                color: Colors.white,
                                size: 28,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  // Filter Chips
                  if (bills.isNotEmpty)
                    SliverToBoxAdapter(
                      child: FilterChips(
                        activeFilter: filter,
                        onFilterChange: (newFilter) {
                          ref.read(filterProvider.notifier).state = newFilter;
                        },
                        counts: counts,
                      ),
                    ),
                  // Month Picker
                  if (bills.isNotEmpty)
                    SliverToBoxAdapter(
                      child: Container(
                        margin: const EdgeInsets.symmetric(
                            horizontal: 16, vertical: 8),
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(
                            MobileUIUtils.getBorderRadius('md'),
                          ),
                          border: Border.all(color: Colors.grey[200]!),
                        ),
                        child: Row(
                          children: [
                            const Text(
                              'اختر الشهر:',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w500,
                                color: Colors.black87,
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: GestureDetector(
                                onTap: () async {
                                  HapticFeedback.mediumImpact();
                                  // Use rootNavigator to get context with MaterialLocalizations
                                  final rootContext =
                                      Navigator.of(context, rootNavigator: true)
                                          .context;
                                  final picked = await showDatePicker(
                                    context: rootContext,
                                    initialDate: selectedMonth ?? currentDate,
                                    firstDate: DateTime(2020),
                                    lastDate: DateTime.now(),
                                    initialDatePickerMode: DatePickerMode.year,
                                    builder: (dialogContext, child) {
                                      return Theme(
                                        data: Theme.of(context).copyWith(
                                          colorScheme: const ColorScheme.light(
                                            primary: Color(0xFF6366F1),
                                          ),
                                        ),
                                        child: child!,
                                      );
                                    },
                                  );
                                  if (picked != null) {
                                    ref
                                            .read(selectedMonthProvider.notifier)
                                            .state =
                                        DateTime(picked.year, picked.month, 1);
                                  }
                                },
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 12,
                                    vertical: 12,
                                  ),
                                  decoration: BoxDecoration(
                                    border:
                                        Border.all(color: Colors.grey[300]!),
                                    borderRadius: BorderRadius.circular(
                                      MobileUIUtils.getBorderRadius('md'),
                                    ),
                                  ),
                                  child: Row(
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(
                                        selectedMonth != null
                                            ? '${selectedMonth!.year}-${selectedMonth!.month.toString().padLeft(2, '0')}'
                                            : 'اختر الشهر',
                                        style: TextStyle(
                                          fontSize: 14,
                                          color: selectedMonth != null
                                              ? Colors.black87
                                              : Colors.grey[600],
                                        ),
                                      ),
                                      Icon(Icons.calendar_today,
                                          size: 18, color: Colors.grey[600]),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),
                            GestureDetector(
                              onTap: () async {
                                HapticFeedback.mediumImpact();
                                ref.read(selectedMonthProvider.notifier).state =
                                    DateTime(
                                  currentDate.year,
                                  currentDate.month,
                                  1,
                                );
                              },
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 12,
                                ),
                                decoration: BoxDecoration(
                                  color: selectedMonth != null &&
                                          selectedMonth!.year ==
                                              currentDate.year &&
                                          selectedMonth!.month ==
                                              currentDate.month
                                      ? Colors.blue[100]
                                      : Colors.grey[100],
                                  borderRadius: BorderRadius.circular(
                                    MobileUIUtils.getBorderRadius('md'),
                                  ),
                                ),
                                child: const Text(
                                  'الحالي',
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  // Monthly Statistics Chart
                  if (bills.isNotEmpty)
                    SliverToBoxAdapter(
                      child: MonthlyStatsChart(
                        bills: bills,
                        filter: filter,
                      ),
                    ),
                  // Bills List
                  if (filteredBills.isEmpty)
                    EmptyStateWidget(
                      icon: Icons.description_outlined,
                      title: 'لا توجد فواتير',
                      subtitle: filter == 'all'
                          ? 'لم يتم رفع أي فواتير بعد'
                          : 'لا توجد فواتير من هذا النوع',
                      useSliver: true,
                      sliverBottomPadding: safeArea.bottom + 100,
                      iconColor: const Color(0xFF6366F1),
                    ),
                  if (filteredBills.isNotEmpty)
                    SliverPadding(
                      padding: EdgeInsets.only(
                        top: 8,
                        bottom: safeArea.bottom + 100,
                      ),
                      sliver: SliverList(
                        delegate: SliverChildBuilderDelegate(
                          (context, index) {
                            final bill = filteredBills[index];
                            return MobileBillCard(
                              bill: bill,
                              onClick: () => _handleViewBill(bill),
                            )
                                .animate()
                                .fadeIn(
                                    delay: (index * 50).ms, duration: 300.ms)
                                .slideY(
                                  begin: 0.1,
                                  end: 0,
                                  delay: (index * 50).ms,
                                  duration: 300.ms,
                                );
                          },
                          childCount: filteredBills.length,
                        ),
                      ),
                    ),
                ],
              ),
            );
          },
          loading: () {
            final safeArea = MobileUIUtils.getSafeAreaPadding(
              context,
              bottom: true,
            );
            return Scaffold(
              backgroundColor: const Color(0xFFF5F5F5),
              body: Padding(
                padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
                child: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const CircularProgressIndicator(),
                      const SizedBox(height: 16),
                      Text(
                        'جاري تحميل الفواتير...',
                        style: TextStyle(color: Colors.grey[600]),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
          error: (error, stack) {
            if (kDebugMode) {
              debugPrint('Bills loading error: $error');
              debugPrint('Stack trace: $stack');
            }
            final safeArea = MobileUIUtils.getSafeAreaPadding(
              context,
              bottom: true,
            );

            return Scaffold(
              backgroundColor: const Color(0xFFF5F5F5),
              body: Padding(
                padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
                child: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.error_outline,
                          size: 64, color: Colors.grey[400]),
                      const SizedBox(height: 16),
                      Text(
                        'فشل في تحميل الفواتير',
                        style: TextStyle(
                          fontSize: 18,
                          color: Colors.grey[600],
                        ),
                      ),
                      const SizedBox(height: 8),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 32),
                        child: Text(
                          error.toString(),
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[500],
                          ),
                          textAlign: TextAlign.center,
                          maxLines: 3,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(height: 24),
                      ElevatedButton(
                        onPressed: () => ref.refresh(billsProvider),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF6366F1),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 24,
                            vertical: 12,
                          ),
                        ),
                        child: const Text(
                          'إعادة المحاولة',
                          style: TextStyle(color: Colors.white),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}
