import 'dart:ui' as ui show TextDirection;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/features/owner/domain/models/owner_complaint_item.dart';
import 'package:almalakya_mobile/features/owner/presentation/providers/owner_providers.dart';
import 'package:almalakya_mobile/features/owner/presentation/widgets/dashboard_filter_header.dart';
import 'package:almalakya_mobile/features/owner/presentation/widgets/owner_complaint_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/complaint_detail_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/complaint_filter_tabs.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';

final ownerComplaintStatusFilterProvider =
    StateProvider<ComplaintFilterType>((ref) => 'all');

class GroupedOwnerComplaints {
  final List<OwnerComplaintItem> today;
  final List<OwnerComplaintItem> yesterday;
  final List<OwnerComplaintItem> lastWeek;
  final List<OwnerComplaintItem> older;

  GroupedOwnerComplaints({
    required this.today,
    required this.yesterday,
    required this.lastWeek,
    required this.older,
  });
}

class OwnerComplaintsScreen extends ConsumerStatefulWidget {
  const OwnerComplaintsScreen({super.key});

  @override
  ConsumerState<OwnerComplaintsScreen> createState() =>
      _OwnerComplaintsScreenState();
}

class _OwnerComplaintsScreenState extends ConsumerState<OwnerComplaintsScreen> {
  final ScrollController _scrollController = ScrollController();

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  void _navigateBack(BuildContext context) {
    if (context.canPop()) {
      context.pop();
    } else {
      context.go('/owner');
    }
  }

  bool _isInSelectedMonth(String createdAt, DateTime monthRef) {
    final dt = DateTime.tryParse(createdAt);
    if (dt == null) return false;
    final local = dt.isUtc ? dt.toLocal() : dt;
    return local.year == monthRef.year && local.month == monthRef.month;
  }

  /// Pending / in-progress complaints stay visible regardless of month; others
  /// only when created in [monthRef].
  bool _passesMonthFilter(OwnerComplaintItem e, DateTime monthRef) {
    final s = e.complaint.status;
    if (s == 'pending' || s == 'in_progress') return true;
    return _isInSelectedMonth(e.complaint.createdAt, monthRef);
  }

  List<OwnerComplaintItem> _filterByMonth(
    List<OwnerComplaintItem> items,
    DateTime monthRef,
  ) {
    return items.where((e) => _passesMonthFilter(e, monthRef)).toList();
  }

  Map<ComplaintFilterType, int> _calculateCounts(
    List<OwnerComplaintItem> items,
  ) {
    final complaints = items.map((e) => e.complaint).toList();
    return {
      'all': complaints.length,
      'pending': complaints.where((c) => c.status == 'pending').length,
      'in_progress': complaints.where((c) => c.status == 'in_progress').length,
      'resolved': complaints
          .where((c) => c.status == 'resolved' || c.status == 'closed')
          .length,
    };
  }

  List<OwnerComplaintItem> _filterByStatus(
    List<OwnerComplaintItem> items,
    ComplaintFilterType filter,
  ) {
    if (filter == 'all') return items;

    if (filter == 'resolved') {
      return items
          .where((e) =>
              e.complaint.status == 'resolved' ||
              e.complaint.status == 'closed')
          .toList();
    }

    return items.where((e) => e.complaint.status == filter).toList();
  }

  GroupedOwnerComplaints _groupComplaints(List<OwnerComplaintItem> items) {
    final groups = DateFormatter.groupByTimePeriod<OwnerComplaintItem>(
      items,
      (item) {
        try {
          return DateTime.parse(item.complaint.createdAt);
        } catch (_) {
          return DateTime.now();
        }
      },
    );

    return GroupedOwnerComplaints(
      today: groups['today']!,
      yesterday: groups['yesterday']!,
      lastWeek: groups['lastWeek']!,
      older: groups['older']!,
    );
  }

  Widget _buildEmptyState() {
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );
    return EmptyStateWidget(
      icon: Icons.visibility_outlined,
      title: 'لا توجد شكاوى حالياً',
      subtitle:
          'تعرض هذه الصفحة شكاوى المستأجرين لمتابعة الحالة فقط — دون تدخل منك.',
      useSliver: true,
      sliverBottomPadding: safeArea.bottom + 100,
      iconColor: const Color(0xFF6366F1),
    );
  }

  Widget _buildEmptyMonthState() {
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );
    return EmptyStateWidget(
      icon: Icons.calendar_month_outlined,
      title: 'لا توجد شكاوى لهذا الشهر',
      subtitle:
          'لا شكاوى مُنشأة في الشهر المحدد، ولا شكاوى قيد المراجعة أو التنفيذ. جرّب شهراً أو مبنى آخر.',
      useSliver: true,
      sliverBottomPadding: safeArea.bottom + 100,
      compact: true,
      iconColor: const Color(0xFF6366F1),
    );
  }

  Widget _buildEmptyFilterState() {
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );
    return EmptyStateWidget(
      icon: Icons.message_outlined,
      title: 'لا توجد شكاوى',
      subtitle: 'لا توجد شكاوى في هذا التصنيف',
      useSliver: true,
      sliverBottomPadding: safeArea.bottom + 100,
      compact: true,
      iconColor: const Color(0xFF6366F1),
    );
  }

  Widget _buildComplaintSection(
    String title,
    List<OwnerComplaintItem> sectionItems,
    int startIndex,
    int totalCount,
  ) {
    if (sectionItems.isEmpty) {
      return const SliverToBoxAdapter(child: SizedBox.shrink());
    }

    return SliverToBoxAdapter(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Text(
              title,
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: Colors.grey[600],
              ),
            ),
          ),
          ...sectionItems.asMap().entries.map((entry) {
            final index = entry.key;
            final row = entry.value;
            return OwnerComplaintCard(
              item: row,
              sequenceNumber: totalCount - (startIndex + index),
              onTap: () {
                HapticFeedback.mediumImpact();
                showModalBottomSheet<void>(
                  context: context,
                  isScrollControlled: true,
                  useSafeArea: true,
                  builder: (context) => SizedBox(
                    height: MediaQuery.of(context).size.height * 0.95,
                    child: ComplaintDetailScreen(
                      complaint: row.complaint,
                      isOwnerView: true,
                      ownerBuildingName: row.buildingName,
                      ownerUnitLabel: row.unitLabel,
                      ownerTenantName: row.tenantName,
                    ),
                  ),
                );
              },
            )
                .animate()
                .fadeIn(
                  delay: Duration(milliseconds: (startIndex + index) * 50),
                  duration: const Duration(milliseconds: 300),
                )
                .slideY(
                  begin: 0.1,
                  end: 0,
                  delay: Duration(milliseconds: (startIndex + index) * 50),
                  duration: const Duration(milliseconds: 300),
                );
          }),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filterState = ref.watch(ownerFilterProvider);
    final complaintsAsync = ref.watch(
      ownerComplaintItemsProvider(filterState.buildingId),
    );
    final statusFilter = ref.watch(ownerComplaintStatusFilterProvider);
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      top: true,
      bottom: true,
    );

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Scaffold(
        backgroundColor: const Color(0xFFF5F5F5),
        body: complaintsAsync.when(
          data: (allItems) {
            final monthItems = _filterByMonth(allItems, filterState.date);
            final counts = _calculateCounts(monthItems);
            final filteredItems = _filterByStatus(monthItems, statusFilter);
            final grouped = _groupComplaints(filteredItems);

            return RefreshIndicator(
              onRefresh: () async {
                ref.invalidate(
                  ownerComplaintItemsProvider(filterState.buildingId),
                );
                await ref.read(
                  ownerComplaintItemsProvider(filterState.buildingId).future,
                );
              },
              child: CustomScrollView(
                controller: _scrollController,
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverAppBar(
                    pinned: true,
                    automaticallyImplyLeading: false,
                    expandedHeight: 132,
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
                          top: safeArea.top + 8,
                          left: 16,
                          right: 16,
                          bottom: 12,
                        ),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Text(
                                    'شكاوى المستأجرين',
                                    style: TextStyle(
                                      fontSize: 26,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.black87,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Row(
                                    children: [
                                      Icon(
                                        Icons.visibility_outlined,
                                        size: 14,
                                        color: Colors.grey[600],
                                      ),
                                      const SizedBox(width: 4),
                                      Expanded(
                                        child: Text(
                                          '${monthItems.length}   شكوى — قيد المراجعة/التنفيذ',
                                          style: TextStyle(
                                            fontSize: 13,
                                            color: Colors.grey[600],
                                            height: 1.35,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Directionality(
                                  textDirection: TextDirection.ltr,
                                  child: IconButton(
                                    padding: EdgeInsets.zero,
                                    visualDensity: VisualDensity.compact,
                                    constraints: const BoxConstraints(
                                      minWidth: 44,
                                      minHeight: 44,
                                    ),
                                    icon: const Icon(
                                      Icons.arrow_back,
                                      color: Colors.black87,
                                    ),
                                    onPressed: () => _navigateBack(context),
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Container(
                                  width: 52,
                                  height: 52,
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
                                    Icons.forum_outlined,
                                    color: Colors.white,
                                    size: 26,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SliverToBoxAdapter(
                    child: DashboardFilterHeader(),
                  ),
                  if (allItems.isNotEmpty && monthItems.isNotEmpty)
                    SliverToBoxAdapter(
                      child: ComplaintFilterTabs(
                        activeFilter: statusFilter,
                        onFilterChange: (newFilter) {
                          ref
                              .read(ownerComplaintStatusFilterProvider.notifier)
                              .state = newFilter;
                        },
                        counts: counts,
                      ),
                    ),
                  if (allItems.isEmpty) _buildEmptyState(),
                  if (allItems.isNotEmpty && monthItems.isEmpty)
                    _buildEmptyMonthState(),
                  if (allItems.isNotEmpty &&
                      monthItems.isNotEmpty &&
                      filteredItems.isEmpty)
                    _buildEmptyFilterState(),
                  if (filteredItems.isNotEmpty) ...[
                    _buildComplaintSection(
                      'اليوم',
                      grouped.today,
                      0,
                      filteredItems.length,
                    ),
                    _buildComplaintSection(
                      'أمس',
                      grouped.yesterday,
                      grouped.today.length,
                      filteredItems.length,
                    ),
                    _buildComplaintSection(
                      'الأسبوع الماضي',
                      grouped.lastWeek,
                      grouped.today.length + grouped.yesterday.length,
                      filteredItems.length,
                    ),
                    _buildComplaintSection(
                      'سابقاً',
                      grouped.older,
                      grouped.today.length +
                          grouped.yesterday.length +
                          grouped.lastWeek.length,
                      filteredItems.length,
                    ),
                    SliverPadding(
                      padding: EdgeInsets.only(
                        bottom: safeArea.bottom + 24,
                      ),
                    ),
                  ],
                ],
              ),
            );
          },
          loading: () => const Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                CircularProgressIndicator(),
                SizedBox(height: 16),
                Text(
                  'جاري تحميل الشكاوى...',
                  style: TextStyle(color: Colors.grey),
                ),
              ],
            ),
          ),
          error: (error, stack) => Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.error_outline,
                    size: 64,
                    color: Colors.grey[400],
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'فشل في تحميل الشكاوى',
                    style: TextStyle(
                      fontSize: 18,
                      color: Colors.grey[600],
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    error.toString(),
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.grey[500],
                    ),
                    textAlign: TextAlign.center,
                    maxLines: 4,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 24),
                  ElevatedButton(
                    onPressed: () => ref.invalidate(
                      ownerComplaintItemsProvider(filterState.buildingId),
                    ),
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
        ),
      ),
    );
  }
}
