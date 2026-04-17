import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter/rendering.dart';
import 'dart:ui' as ui show TextDirection;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/complaint_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/complaint_filter_tabs.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/complaint_detail_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/create_complaint_modal.dart';
import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';
import 'package:almalakya_mobile/shared/widgets/image_viewer.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';

// Filter state provider
final complaintFilterProvider =
    StateProvider<ComplaintFilterType>((ref) => 'all');

// Grouped complaints helper
class GroupedComplaints {
  final List<Complaint> today;
  final List<Complaint> yesterday;
  final List<Complaint> lastWeek;
  final List<Complaint> older;

  GroupedComplaints({
    required this.today,
    required this.yesterday,
    required this.lastWeek,
    required this.older,
  });
}

class ComplaintsScreen extends ConsumerStatefulWidget {
  final String? openComplaintId;

  const ComplaintsScreen({super.key, this.openComplaintId});

  @override
  ConsumerState<ComplaintsScreen> createState() => _ComplaintsScreenState();
}

class _ComplaintsScreenState extends ConsumerState<ComplaintsScreen> {
  final ScrollController _scrollController = ScrollController();
  bool _isFabVisible = true;
  bool _hasOpenedComplaintFromRoute = false;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
  }

  @override
  void dispose() {
    _scrollController.removeListener(_onScroll);
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_scrollController.hasClients) {
      final isScrollingDown = _scrollController.position.userScrollDirection ==
          ScrollDirection.reverse;
      if (isScrollingDown && _isFabVisible) {
        setState(() => _isFabVisible = false);
      } else if (!isScrollingDown && !_isFabVisible) {
        setState(() => _isFabVisible = true);
      }
    }
  }

  Map<ComplaintFilterType, int> _calculateCounts(List<Complaint> complaints) {
    return {
      'all': complaints.length,
      'pending': complaints.where((c) => c.status == 'pending').length,
      'in_progress': complaints.where((c) => c.status == 'in_progress').length,
      'resolved': complaints
          .where((c) => c.status == 'resolved' || c.status == 'closed')
          .length,
    };
  }

  List<Complaint> _filterComplaints(List<Complaint> complaints) {
    final filter = ref.watch(complaintFilterProvider);

    if (filter == 'all') return complaints;

    if (filter == 'resolved') {
      return complaints
          .where((c) => c.status == 'resolved' || c.status == 'closed')
          .toList();
    }

    return complaints.where((c) => c.status == filter).toList();
  }

  GroupedComplaints _groupComplaints(List<Complaint> complaints) {
    final groups = DateFormatter.groupByTimePeriod<Complaint>(
      complaints,
      (complaint) {
        try {
          return DateTime.parse(complaint.createdAt);
        } catch (e) {
          return DateTime.now();
        }
      },
    );

    return GroupedComplaints(
      today: groups['today']!,
      yesterday: groups['yesterday']!,
      lastWeek: groups['lastWeek']!,
      older: groups['older']!,
    );
  }

  void _handleViewImage(String? imageUrl) {
    if (imageUrl == null) return;
    final fullUrl = ImageUrlUtils.getImageUrl(imageUrl);
    if (fullUrl == null) return;

    HapticFeedback.mediumImpact();
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => ImageViewer(
          imageUrl: fullUrl,
          alt: 'صورة الشكوى',
          onClose: () => Navigator.of(context).pop(),
        ),
      ),
    );
  }

  Widget _buildEmptyState() {
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );
    return EmptyStateWidget(
      icon: Icons.home,
      title: 'لا توجد شكاوى حالياً',
      subtitle: 'في حال وجود أي مشكلة، يمكنك إرسال شكوى وسيتم متابعتها فوراً.',
      actionLabel: 'إرسال شكوى',
      onAction: _showCreateComplaintModal,
      useSliver: true,
      sliverBottomPadding: safeArea.bottom + 100,
      iconColor: const Color(0xFF14B8A6),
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
      iconColor: const Color(0xFF14B8A6),
    );
  }

  Widget _buildComplaintSection(
      String title, List<Complaint> complaints, int startIndex, int totalCount) {
    if (complaints.isEmpty) {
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
          ...complaints.asMap().entries.map((entry) {
            final index = entry.key;
            final complaint = entry.value;
            return ComplaintCard(
              complaint: complaint,
              sequenceNumber: totalCount - (startIndex + index),
              onTap: () {
                HapticFeedback.mediumImpact();
                showModalBottomSheet<void>(
                  context: context,
                  isScrollControlled: true,
                  useSafeArea: true,
                  builder: (context) => SizedBox(
                    height: MediaQuery.of(context).size.height * 0.95,
                    child: ComplaintDetailScreen(complaint: complaint),
                  ),
                );
              },
              onViewImage: complaint.imageUrl != null
                  ? () => _handleViewImage(complaint.imageUrl)
                  : null,
            )
                .animate()
                .fadeIn(
                    delay: Duration(milliseconds: (startIndex + index) * 50),
                    duration: const Duration(milliseconds: 300))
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
    final complaintsAsync = ref.watch(complaintsProvider);
    final filter = ref.watch(complaintFilterProvider);
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      top: true,
      bottom: true,
    );

    // Determine if FAB should be shown
    final shouldShowFab = complaintsAsync.when(
      data: (complaints) {
        final filteredComplaints = _filterComplaints(complaints);
        // Hide FAB when showing empty state
        return complaints.isNotEmpty && filteredComplaints.isNotEmpty;
      },
      loading: () => false,
      error: (_, __) => false,
    );

    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5),
      body: Stack(
        children: [
          Directionality(
            textDirection: ui.TextDirection.rtl,
            child: complaintsAsync.when(
              data: (complaints) {
                final counts = _calculateCounts(complaints);
                final filteredComplaints = _filterComplaints(complaints);
                final grouped = _groupComplaints(filteredComplaints);

                if (widget.openComplaintId != null &&
                    !_hasOpenedComplaintFromRoute &&
                    complaints.isNotEmpty) {
                  _hasOpenedComplaintFromRoute = true;
                  final complaint = complaints
                      .where((c) => c.id == widget.openComplaintId)
                      .firstOrNull;
                  if (complaint != null) {
                    WidgetsBinding.instance.addPostFrameCallback((_) {
                      if (!mounted) return;
                      showModalBottomSheet<void>(
                        context: context,
                        isScrollControlled: true,
                        useSafeArea: true,
                        builder: (ctx) => SizedBox(
                          height: MediaQuery.of(context).size.height * 0.95,
                          child: ComplaintDetailScreen(complaint: complaint),
                        ),
                      );
                    });
                  }
                }

                return RefreshIndicator(
                  onRefresh: () async {
                    ref.invalidate(complaintsProvider);
                    await ref.read(complaintsProvider.future);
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
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      const Text(
                                        'الشكاوى',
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
                                            Icons.message_outlined,
                                            size: 14,
                                            color: Colors.grey[600],
                                          ),
                                          const SizedBox(width: 4),
                                          Text(
                                            '${complaints.length} شكوى متاحة',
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
                                    Icons.message,
                                    color: Colors.white,
                                    size: 28,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      // Filter Tabs
                      if (complaints.isNotEmpty)
                        SliverToBoxAdapter(
                          child: ComplaintFilterTabs(
                            activeFilter: filter,
                            onFilterChange: (newFilter) {
                              ref.read(complaintFilterProvider.notifier).state =
                                  newFilter;
                            },
                            counts: counts,
                          ),
                        ),
                      // Empty state - No complaints at all
                      if (complaints.isEmpty) _buildEmptyState(),
                      // Empty state - No filtered complaints
                      if (complaints.isNotEmpty && filteredComplaints.isEmpty)
                        _buildEmptyFilterState(),
                      // Complaints List
                      if (filteredComplaints.isNotEmpty) ...[
                        _buildComplaintSection(
                            'اليوم', grouped.today, 0, filteredComplaints.length),
                        _buildComplaintSection(
                            'أمس', grouped.yesterday, grouped.today.length,
                            filteredComplaints.length),
                        _buildComplaintSection(
                          'الأسبوع الماضي',
                          grouped.lastWeek,
                          grouped.today.length + grouped.yesterday.length,
                          filteredComplaints.length,
                        ),
                        _buildComplaintSection(
                          'سابقاً',
                          grouped.older,
                          grouped.today.length +
                              grouped.yesterday.length +
                              grouped.lastWeek.length,
                          filteredComplaints.length,
                        ),
                        // Bottom padding
                        SliverPadding(
                          padding: EdgeInsets.only(
                            top: 8,
                            bottom: safeArea.bottom + 100,
                          ),
                        ),
                      ],
                    ],
                  ),
                );
              },
              loading: () {
                final safeArea = MobileUIUtils.getSafeAreaPadding(
                  context,
                  bottom: true,
                );
                return Padding(
                  padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
                  child: const Center(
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
                );
              },
              error: (error, stack) {
                final safeArea = MobileUIUtils.getSafeAreaPadding(
                  context,
                  bottom: true,
                );
                return Padding(
                  padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
                  child: Center(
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
                          onPressed: () => ref.refresh(complaintsProvider),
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
                );
              },
            ),
          ),
          // Floating Action Button overlay - only show when not in empty state
          if (shouldShowFab)
            Positioned(
              bottom: 0,
              right: 0,
              child: _buildFloatingActionButton(context),
            ),
        ],
      ),
    );
  }

  void _showCreateComplaintModal() {
    HapticFeedback.mediumImpact();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => CreateComplaintModal(
        onSuccess: () {
          // Refresh complaints list in background (non-blocking)
          Future.microtask(() {
            ref.invalidate(complaintsProvider);
          });
        },
      ),
    );
  }

  Widget _buildFloatingActionButton(BuildContext context) {
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );
    final bottomNavHeight = 80.0; // Approximate bottom nav bar height
    final fabBottomPadding = safeArea.bottom + bottomNavHeight + 16.0;

    return Padding(
      padding: EdgeInsets.only(
        bottom: fabBottomPadding,
        right: 16,
      ),
      child: AnimatedSlide(
        duration: const Duration(milliseconds: 200),
        curve: Curves.easeInOut,
        offset: _isFabVisible ? Offset.zero : const Offset(0, 2),
        child: AnimatedOpacity(
          duration: const Duration(milliseconds: 200),
          opacity: _isFabVisible ? 1.0 : 0.0,
          child: Material(
            elevation: MobileUIUtils.isAndroid ? 6 : 0,
            shadowColor: const Color(0xFF6366F1).withOpacity(0.4),
            borderRadius: BorderRadius.circular(
              MobileUIUtils.isIOS ? 28 : 16,
            ),
            child: Container(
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
                  MobileUIUtils.isIOS ? 28 : 16,
                ),
                boxShadow:
                    MobileUIUtils.isIOS ? MobileUIUtils.getElevation(3) : null,
              ),
              child: Material(
                color: Colors.transparent,
                child: InkWell(
                  onTap: _showCreateComplaintModal,
                  borderRadius: BorderRadius.circular(
                    MobileUIUtils.isIOS ? 28 : 16,
                  ),
                  child: Padding(
                    padding: EdgeInsets.symmetric(
                      horizontal: MobileUIUtils.isIOS ? 20 : 16,
                      vertical: MobileUIUtils.isIOS ? 14 : 12,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          MobileUIUtils.isIOS
                              ? Icons.add_circle_outline
                              : Icons.add_comment_rounded,
                          color: Colors.white,
                          size: MobileUIUtils.isIOS ? 20 : 22,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'شكوى جديدة',
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: MobileUIUtils.isIOS
                                ? FontWeight.w600
                                : FontWeight.w500,
                            fontSize: MobileUIUtils.isIOS ? 15 : 16,
                            letterSpacing: MobileUIUtils.isIOS ? -0.2 : 0,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ).animate().fadeIn(duration: 300.ms).scale(
                begin: const Offset(0.8, 0.8),
                end: const Offset(1.0, 1.0),
                delay: 100.ms,
                duration: 300.ms,
                curve: Curves.easeOutBack,
              ),
        ),
      ),
    );
  }
}
