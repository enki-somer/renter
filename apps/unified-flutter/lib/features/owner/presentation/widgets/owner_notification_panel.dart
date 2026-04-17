import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/services/notification_service.dart'
    as notification_service;
import '../../../../core/services/fcm_service.dart';
import '../../../../core/services/notification_handler.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../providers/owner_providers.dart';
import 'warm_ripple_card.dart';

// ─── State / Provider (unchanged) ────────────────────────────────────────────

class NotificationListNotifier
    extends StateNotifier<AsyncValue<List<notification_service.Notification>>> {
  NotificationListNotifier() : super(const AsyncValue.loading()) {
    _loadNotifications();
  }

  final _service = notification_service.NotificationService();

  Future<void> _loadNotifications() async {
    try {
      state = const AsyncValue.loading();
      final notifications = await _service.getNotifications(limit: 50);
      state = AsyncValue.data(notifications);
    } catch (error, stackTrace) {
      state = AsyncValue.error(error, stackTrace);
    }
  }

  Future<void> markAsRead(String notificationId) async {
    final currentState = state;
    if (currentState.hasValue) {
      final updatedNotifications = currentState.value!.map((n) {
        if (n.id == notificationId && !n.isRead) {
          return notification_service.Notification(
            id: n.id,
            type: n.type,
            title: n.title,
            titleAr: n.titleAr,
            body: n.body,
            bodyAr: n.bodyAr,
            data: n.data,
            readAt: DateTime.now(),
            createdAt: n.createdAt,
          );
        }
        return n;
      }).toList();

      final filtered = _service.filterNotifications(updatedNotifications);
      state = AsyncValue.data(filtered);
      await _service.markAsRead(notificationId);
    }
  }

  Future<void> refresh() async => _loadNotifications();
}

final notificationListProvider = StateNotifierProvider.autoDispose<
    NotificationListNotifier,
    AsyncValue<List<notification_service.Notification>>>((ref) {
  return NotificationListNotifier();
});

// ─── Filter category model ────────────────────────────────────────────────────

class _NotifCategory {
  final String id;
  final String label;
  final IconData icon;
  final List<String> types;

  const _NotifCategory({
    required this.id,
    required this.label,
    required this.icon,
    required this.types,
  });
}

const List<_NotifCategory> _kCategories = [
  _NotifCategory(
    id: 'all',
    label: 'الكل',
    icon: Icons.notifications_rounded,
    types: [],
  ),
  _NotifCategory(
    id: 'collection',
    label: 'تحصيل',
    icon: Icons.payments_rounded,
    types: [
      'payment_collected',
      'collection',
      'admin_collection',
      'insurance_collected',
      'insurance_deposited',
      'insurance_deposit',
      'insurance_return',
    ],
  ),
  _NotifCategory(
    id: 'expenses',
    label: 'صرفيات',
    icon: Icons.receipt_long_rounded,
    types: [
      'expense_created',
      'expense_approved',
      'expense_rejected',
    ],
  ),
  _NotifCategory(
    id: 'advance',
    label: 'سلفة',
    icon: Icons.account_balance_wallet_rounded,
    types: [
      'advance_loan',
      'advance_debt',
      'advance_settled',
      'advance_approval_requested',
      'advance_approved',
      'advance_rejected',
    ],
  ),
  _NotifCategory(
    id: 'salary',
    label: 'رواتب',
    icon: Icons.savings_rounded,
    types: [
      'salary_paid',
      'salary_batch_paid',
    ],
  ),
  _NotifCategory(
    id: 'lease',
    label: 'عقود',
    icon: Icons.history_edu_rounded,
    types: [
      'lease_created',
      'lease_expiring_soon',
      'lease_cancelled',
      'lease_cancellation_refund',
      'lease_cancelled_refund',
    ],
  ),
  _NotifCategory(
    id: 'complaints',
    label: 'شكاوى',
    icon: Icons.support_agent_rounded,
    types: [
      'complaint_created',
      'complaint_resolved',
      'complaint_closed',
      'complaint_reopened',
    ],
  ),
];

// ─── Type → visual mapping ────────────────────────────────────────────────────

class _NotifVisual {
  final IconData icon;
  final Color iconBg;
  final Color iconColor;

  const _NotifVisual({
    required this.icon,
    required this.iconBg,
    required this.iconColor,
  });
}

_NotifVisual _visualForType(String type, OwnerThemeExtension t) {
  if (type == 'payment_collected' ||
      type == 'collection' ||
      type == 'admin_collection') {
    return _NotifVisual(
        icon: Icons.check_circle_rounded,
        iconBg: const Color(0xFFE8F5E9),
        iconColor: t.success);
  }
  if (type.startsWith('insurance')) {
    return _NotifVisual(
        icon: Icons.shield_rounded,
        iconBg: const Color(0xFFE3F2FD),
        iconColor: t.secondary);
  }
  if (type == 'expense_created') {
    return const _NotifVisual(
        icon: Icons.receipt_long_rounded,
        iconBg: Color(0xFFFFF3E0),
        iconColor: Color(0xFFEF6C00));
  }
  if (type == 'expense_approved') {
    return _NotifVisual(
        icon: Icons.task_alt_rounded,
        iconBg: const Color(0xFFE8F5E9),
        iconColor: t.success);
  }
  if (type == 'expense_rejected') {
    return _NotifVisual(
        icon: Icons.cancel_rounded,
        iconBg: const Color(0xFFFFEBEE),
        iconColor: t.error);
  }
  if (type == 'advance_loan' || type == 'advance_debt') {
    return _NotifVisual(
        icon: Icons.account_balance_wallet_rounded,
        iconBg: const Color(0xFFF3E5F5),
        iconColor: t.primary);
  }
  if (type == 'advance_settled' || type == 'advance_approved') {
    return _NotifVisual(
        icon: Icons.check_circle_rounded,
        iconBg: const Color(0xFFE8F5E9),
        iconColor: t.success);
  }
  if (type == 'advance_rejected' || type == 'advance_approval_requested') {
    return const _NotifVisual(
        icon: Icons.pending_rounded,
        iconBg: Color(0xFFFFF3E0),
        iconColor: Color(0xFFEF6C00));
  }
  if (type == 'salary_paid' || type == 'salary_batch_paid') {
    return _NotifVisual(
        icon: Icons.payments_rounded,
        iconBg: const Color(0xFFE8F5E9),
        iconColor: t.success);
  }
  if (type == 'lease_created') {
    return _NotifVisual(
        icon: Icons.history_edu_rounded,
        iconBg: const Color(0xFFF3E5F5),
        iconColor: t.primary);
  }
  if (type == 'lease_expiring_soon') {
    return const _NotifVisual(
        icon: Icons.update_rounded,
        iconBg: Color(0xFFFFF3E0),
        iconColor: Color(0xFFEF6C00));
  }
  if (type == 'lease_cancelled' ||
      type == 'lease_cancellation_refund' ||
      type == 'lease_cancelled_refund') {
    return _NotifVisual(
        icon: Icons.cancel_rounded,
        iconBg: const Color(0xFFFFEBEE),
        iconColor: t.error);
  }
  if (type == 'complaint_created') {
    return _NotifVisual(
        icon: Icons.support_agent_rounded,
        iconBg: const Color(0xFFE3F2FD),
        iconColor: t.secondary);
  }
  if (type == 'complaint_resolved') {
    return _NotifVisual(
        icon: Icons.check_circle_rounded,
        iconBg: const Color(0xFFE8F5E9),
        iconColor: t.success);
  }
  if (type == 'complaint_closed') {
    return _NotifVisual(
        icon: Icons.lock_rounded,
        iconBg: const Color(0xFFECEFF1),
        iconColor: t.hint);
  }
  if (type == 'complaint_reopened') {
    return const _NotifVisual(
        icon: Icons.refresh_rounded,
        iconBg: Color(0xFFFFF3E0),
        iconColor: Color(0xFFEF6C00));
  }
  return _NotifVisual(
      icon: Icons.notifications_rounded,
      iconBg: t.surface,
      iconColor: t.hint);
}

// ─── Main widget ──────────────────────────────────────────────────────────────

class OwnerNotificationPanel extends ConsumerStatefulWidget {
  const OwnerNotificationPanel({super.key});

  @override
  ConsumerState<OwnerNotificationPanel> createState() =>
      _OwnerNotificationPanelState();
}

class _OwnerNotificationPanelState
    extends ConsumerState<OwnerNotificationPanel> {
  String _selectedCategory = 'all';

  Future<void> _markAsReadAndUpdate(String notificationId) async {
    try {
      await ref
          .read(notificationListProvider.notifier)
          .markAsRead(notificationId);
      ref.invalidate(unreadCountProvider);
      await FCMService().refreshBadgeCount();
    } catch (_) {
      ref.read(notificationListProvider.notifier).refresh();
    }
  }

  List<notification_service.Notification> _applyFilter(
    List<notification_service.Notification> all,
  ) {
    if (_selectedCategory == 'all') return all;
    final cat = _kCategories.firstWhere(
      (c) => c.id == _selectedCategory,
      orElse: () => _kCategories.first,
    );
    if (cat.types.isEmpty) return all;
    return all.where((n) => cat.types.contains(n.type)).toList();
  }

  Map<String, List<notification_service.Notification>> _group(
    List<notification_service.Notification> items,
  ) {
    final today = DateTime.now();
    final todayList = <notification_service.Notification>[];
    final earlierList = <notification_service.Notification>[];
    for (final n in items) {
      final diff = today.difference(n.createdAt);
      if (diff.inHours < 24 && n.createdAt.day == today.day) {
        todayList.add(n);
      } else {
        earlierList.add(n);
      }
    }
    return {
      if (todayList.isNotEmpty) 'اليوم': todayList,
      if (earlierList.isNotEmpty) 'سابقاً': earlierList,
    };
  }

  String _timeAgo(DateTime date) {
    final diff = DateTime.now().difference(date);
    if (diff.inDays > 0) return 'منذ ${diff.inDays} يوم';
    if (diff.inHours > 0) return 'منذ ${diff.inHours} ساعة';
    if (diff.inMinutes > 0) return 'منذ ${diff.inMinutes} دقيقة';
    return 'الآن';
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ownerTheme;
    final notificationsAsync =
        ref.watch<AsyncValue<List<notification_service.Notification>>>(
            notificationListProvider);
    final unreadCount = ref.watch(unreadCountProvider).valueOrNull ?? 0;

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: t.background,
        body: SafeArea(
          child: Column(
            children: [
              _buildHeader(context, t),
              Expanded(
                child: notificationsAsync.when(
                  data: (all) => _buildBody(context, t, all, unreadCount),
                  loading: () =>
                      Center(child: CircularProgressIndicator(color: t.primary)),
                  error: (_, __) => _buildError(context, t),
                ),
              ),
              if (unreadCount > 0) _buildBottomBar(context, t),
            ],
          ),
        ),
      ),
    );
  }

  // ── Header ──────────────────────────────────────────────────────────────────

  Widget _buildHeader(BuildContext context, OwnerThemeExtension t) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: OwnerSpacing.lg,
        vertical: OwnerSpacing.md,
      ),
      decoration: BoxDecoration(
        color: t.surface,
        border: Border(bottom: BorderSide(color: t.divider, width: 1)),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          IconButton(
            onPressed: () => Navigator.of(context).pop(),
            icon: Icon(Icons.arrow_back_ios_new_rounded,
                color: t.primaryText, size: 20),
            padding: EdgeInsets.zero,
            constraints: const BoxConstraints(),
          ),
          Text(
            'التنبيهات',
            style: OwnerTextStyles.titleLarge(color: t.primaryText)
                .copyWith(fontWeight: FontWeight.w800),
          ),
        ],
      ),
    );
  }

  // ── Body ────────────────────────────────────────────────────────────────────

  Widget _buildBody(
    BuildContext context,
    OwnerThemeExtension t,
    List<notification_service.Notification> all,
    int unreadCount,
  ) {
    final filtered = _applyFilter(all);
    final grouped = _group(filtered);

    return RefreshIndicator(
      color: t.primary,
      onRefresh: () async {
        ref.read(notificationListProvider.notifier).refresh();
        ref.invalidate(unreadCountProvider);
        await FCMService().refreshBadgeCount();
      },
      child: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(OwnerSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _buildHeroCard(t, unreadCount),
                  const SizedBox(height: OwnerSpacing.lg),
                  _buildFilterChips(context, t),
                ],
              ),
            ),
          ),
          if (filtered.isEmpty)
            SliverFillRemaining(child: _buildEmpty(t))
          else
            SliverPadding(
              padding: const EdgeInsets.only(
                left: OwnerSpacing.lg,
                right: OwnerSpacing.lg,
                bottom: OwnerSpacing.xl,
              ),
              sliver: SliverList(
                delegate: SliverChildListDelegate([
                  for (final entry in grouped.entries) ...[
                    _SectionHeader(label: entry.key, theme: t),
                    const SizedBox(height: OwnerSpacing.md),
                    for (final n in entry.value) ...[
                      _NotificationItem(
                        notification: n,
                        theme: t,
                        timeAgo: _timeAgo(n.createdAt),
                        onTap: () {
                          NotificationHandler.handleNotificationTap({
                            'type': n.type,
                            'notification_id': n.id,
                            ...?n.data,
                          });
                          _markAsReadAndUpdate(n.id);
                        },
                        onMarkAsRead: () => _markAsReadAndUpdate(n.id),
                      ),
                      const SizedBox(height: OwnerSpacing.sm),
                    ],
                    const SizedBox(height: OwnerSpacing.md),
                  ],
                ]),
              ),
            ),
        ],
      ),
    );
  }

  // ── Hero card ────────────────────────────────────────────────────────────────

  Widget _buildHeroCard(OwnerThemeExtension t, int unreadCount) {
    final heroText = unreadCount > 0
        ? 'لديك $unreadCount تنبيه${unreadCount == 1 ? '' : 'ات'} جديدة'
        : 'لا توجد تنبيهات جديدة';

    return WarmRippleCard(
      height: 140,
      borderRadius: OwnerRadii.lgRadius,
      palette: WarmRipplePalette.nightSlate,
      child: Padding(
        padding: const EdgeInsets.all(OwnerSpacing.lg),
        child: Align(
          alignment: Alignment.centerRight,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                heroText,
                style: OwnerTextStyles.titleLarge(color: Colors.white)
                    .copyWith(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: OwnerSpacing.xs),
              Text(
                'تابع حالة عقاراتك وعقودك اليوم',
                style: OwnerTextStyles.bodySmall(
                    color: Colors.white.withValues(alpha: 0.82)),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ── Filter chips ─────────────────────────────────────────────────────────────

  Widget _buildFilterChips(BuildContext context, OwnerThemeExtension t) {
    return SizedBox(
      height: 40,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: EdgeInsets.zero,
        itemCount: _kCategories.length,
        separatorBuilder: (_, __) => const SizedBox(width: OwnerSpacing.sm),
        itemBuilder: (context, i) {
          final cat = _kCategories[i];
          final isSelected = _selectedCategory == cat.id;
          return _FilterChip(
            category: cat,
            isSelected: isSelected,
            theme: t,
            onTap: () => setState(() => _selectedCategory = cat.id),
          );
        },
      ),
    );
  }

  // ── Empty state ──────────────────────────────────────────────────────────────

  Widget _buildEmpty(OwnerThemeExtension t) {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(Icons.notifications_none_rounded, size: 64, color: t.hint),
        const SizedBox(height: OwnerSpacing.md),
        Text('لا توجد تنبيهات',
            style: OwnerTextStyles.bodyLarge(color: t.secondaryText)),
      ],
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────────

  Widget _buildError(BuildContext context, OwnerThemeExtension t) {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(Icons.error_outline_rounded, size: 64, color: t.error),
        const SizedBox(height: OwnerSpacing.md),
        Text('حدث خطأ في تحميل الإشعارات',
            style: OwnerTextStyles.bodyLarge(color: t.error)),
        const SizedBox(height: OwnerSpacing.sm),
        TextButton(
          onPressed: () =>
              ref.read(notificationListProvider.notifier).refresh(),
          child: Text('إعادة المحاولة',
              style: OwnerTextStyles.labelLarge(color: t.primary)),
        ),
      ],
    );
  }

  // ── Bottom bar ───────────────────────────────────────────────────────────────

  Widget _buildBottomBar(BuildContext context, OwnerThemeExtension t) {
    return Container(
      height: 100,
      padding: const EdgeInsets.all(OwnerSpacing.lg),
      decoration: BoxDecoration(
        color: t.surface,
        border: Border(top: BorderSide(color: t.divider, width: 1)),
        boxShadow: OwnerShadows.sm,
      ),
      child: OutlinedButton.icon(
        onPressed: () async {
          final service = notification_service.NotificationService();
          await service.markAllAsRead();
          ref.read(notificationListProvider.notifier).refresh();
          ref.invalidate(unreadCountProvider);
          await FCMService().refreshBadgeCount();
        },
        icon: Icon(Icons.done_all_rounded, color: t.primary),
        label: Text(
          'تحديد الكل كمقروء',
          style: OwnerTextStyles.labelLarge(color: t.primary),
        ),
        style: OutlinedButton.styleFrom(
          side: BorderSide(color: t.primary),
          minimumSize: const Size(double.infinity, 48),
          shape: const RoundedRectangleBorder(borderRadius: OwnerRadii.mdRadius),
        ),
      ),
    );
  }
}

// ─── Section header ───────────────────────────────────────────────────────────

class _SectionHeader extends StatelessWidget {
  final String label;
  final OwnerThemeExtension theme;

  const _SectionHeader({required this.label, required this.theme});

  @override
  Widget build(BuildContext context) {
    return Text(
      label,
      style: OwnerTextStyles.titleMedium(color: theme.primaryText)
          .copyWith(fontWeight: FontWeight.w700),
    );
  }
}

// ─── Filter chip ──────────────────────────────────────────────────────────────

class _FilterChip extends StatelessWidget {
  final _NotifCategory category;
  final bool isSelected;
  final OwnerThemeExtension theme;
  final VoidCallback onTap;

  const _FilterChip({
    required this.category,
    required this.isSelected,
    required this.theme,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final bg = isSelected ? theme.primary : theme.surface;
    final fg = isSelected ? theme.onPrimary : theme.secondaryText;

    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        curve: Curves.easeInOut,
        padding: const EdgeInsets.symmetric(
          horizontal: OwnerSpacing.md,
          vertical: OwnerSpacing.xs,
        ),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: OwnerRadii.fullRadius,
          border: isSelected ? null : Border.all(color: theme.divider),
          boxShadow: isSelected ? OwnerShadows.md : null,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(category.icon, size: 16, color: fg),
            const SizedBox(width: OwnerSpacing.xs),
            Text(
              category.label,
              style: OwnerTextStyles.labelMedium(color: fg),
            ),
          ],
        ),
      ),
    );
  }
}

// ─── Notification item ────────────────────────────────────────────────────────

class _NotificationItem extends StatelessWidget {
  final notification_service.Notification notification;
  final OwnerThemeExtension theme;
  final String timeAgo;
  final VoidCallback onTap;
  final VoidCallback onMarkAsRead;

  const _NotificationItem({
    required this.notification,
    required this.theme,
    required this.timeAgo,
    required this.onTap,
    required this.onMarkAsRead,
  });

  @override
  Widget build(BuildContext context) {
    final isRead = notification.isRead;
    final visual = _visualForType(notification.type, theme);
    final t = theme;

    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(OwnerSpacing.md),
        decoration: BoxDecoration(
          color: isRead ? t.background : t.surface,
          borderRadius: OwnerRadii.mdRadius,
          boxShadow: isRead ? null : OwnerShadows.sm,
          border: isRead
              ? Border.all(color: t.divider.withValues(alpha: 0.5))
              : null,
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: visual.iconBg,
                shape: BoxShape.circle,
              ),
              child: Icon(visual.icon, color: visual.iconColor, size: 22),
            ),
            const SizedBox(width: OwnerSpacing.md),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    notification.titleAr,
                    style: OwnerTextStyles.labelLarge(color: t.primaryText)
                        .copyWith(
                      fontWeight:
                          isRead ? FontWeight.w500 : FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: OwnerSpacing.xs),
                  Text(
                    notification.bodyAr,
                    style: OwnerTextStyles.bodySmall(color: t.secondaryText),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: OwnerSpacing.xs),
                  Row(
                    children: [
                      Icon(Icons.access_time_rounded,
                          size: 11, color: t.hint),
                      const SizedBox(width: 3),
                      Text(timeAgo,
                          style: OwnerTextStyles.labelSmall(color: t.hint)),
                    ],
                  ),
                ],
              ),
            ),
            if (!isRead) ...[
              const SizedBox(width: OwnerSpacing.sm),
              GestureDetector(
                onTap: onMarkAsRead,
                child: Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Container(
                    width: 8,
                    height: 8,
                    decoration: BoxDecoration(
                      color: t.primary,
                      shape: BoxShape.circle,
                    ),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
