import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/features/common/data/models/notification.dart' as models;
import 'package:almalakya_mobile/features/common/presentation/providers/notification_provider.dart';
import 'package:intl/intl.dart';

import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';

/// Full-screen notifications screen. Native mobile UX with AppBar and back navigation.
class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(
          leading: IconButton(
            onPressed: () => context.pop(),
            icon: const Icon(Icons.arrow_back_rounded),
          ),
          title: const Text('الإشعارات'),
          actions: const [
            _MarkAllButton(),
          ],
        ),
        body: const _NotificationsList(),
      ),
    );
  }
}

class _MarkAllButton extends ConsumerWidget {
  const _MarkAllButton();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final unreadAsync = ref.watch(notificationUnreadCountProvider);
    final unreadCount = unreadAsync.valueOrNull ?? 0;

    if (unreadCount == 0) return const SizedBox.shrink();

    return TextButton(
      onPressed: () => _markAllAsRead(context, ref),
      child: Text(
        'تعليم الكل',
        style: TextStyle(
          color: Theme.of(context).colorScheme.primary,
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }

  Future<void> _markAllAsRead(BuildContext context, WidgetRef ref) async {
    try {
      await ApiClient().put(ApiEndpoints.markAllNotificationsRead, data: {});
      if (context.mounted) {
        ref.invalidate(notificationUnreadCountProvider);
        ref.invalidate(notificationsListProvider(false));
      }
    } catch (_) {}
  }
}

class _NotificationsList extends ConsumerWidget {
  const _NotificationsList();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final notificationsAsync = ref.watch(notificationsListProvider(false));

    return notificationsAsync.when(
      data: (list) {
        if (list.isEmpty) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.notifications_none_rounded,
                  size: 80,
                  color: Theme.of(context).colorScheme.outline.withValues(alpha: 0.6),
                ),
                const SizedBox(height: AppSpacing.lg),
                Text(
                  'لا توجد إشعارات',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          );
        }
        return RefreshIndicator(
          onRefresh: () async {
            ref.invalidate(notificationUnreadCountProvider);
            ref.invalidate(notificationsListProvider(false));
          },
          child: ListView.separated(
            padding: const EdgeInsets.all(AppSpacing.md),
            itemCount: list.length,
            separatorBuilder: (_, __) => const SizedBox(height: AppSpacing.sm),
            itemBuilder: (context, index) {
              final n = list[index];
              return _NotificationTile(
                notification: n,
                onTap: () => _onNotificationTap(context, ref, n),
              );
            },
          ),
        );
      },
      loading: () => skeletonNotificationsContent(context),
      error: (e, _) => Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.error_outline_rounded,
              size: 48,
              color: Theme.of(context).colorScheme.error,
            ),
            const SizedBox(height: AppSpacing.md),
            Text(
              e is ApiException ? e.message : 'فشل في تحميل الإشعارات',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyMedium,
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _onNotificationTap(
    BuildContext context,
    WidgetRef ref,
    models.Notification n,
  ) async {
    if (n.readAt == null || n.readAt!.isEmpty) {
      try {
        await ApiClient().put(
          ApiEndpoints.markNotificationRead(n.id),
          data: {},
        );
        if (context.mounted) {
          ref.invalidate(notificationUnreadCountProvider);
          ref.invalidate(notificationsListProvider(false));
        }
      } catch (_) {}
    }
    if (context.mounted) context.pop();
  }
}

class _NotificationTile extends StatelessWidget {
  const _NotificationTile({
    required this.notification,
    required this.onTap,
  });

  final models.Notification notification;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isUnread = notification.readAt == null || notification.readAt!.isEmpty;
    final badge = _getTypeBadge(notification.type);

    return Material(
      color: isUnread
          ? theme.colorScheme.primaryContainer.withValues(alpha: 0.3)
          : theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.5),
      borderRadius: AppRadius.mediumRadius,
      child: InkWell(
        onTap: onTap,
        borderRadius: AppRadius.mediumRadius,
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (isUnread)
                    Container(
                      width: 8,
                      height: 8,
                      margin: const EdgeInsets.only(
                        top: 6,
                        left: AppSpacing.xs,
                      ),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.primary,
                        shape: BoxShape.circle,
                      ),
                    ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: badge.color.withValues(alpha: 0.9),
                            borderRadius: AppRadius.smallRadius,
                          ),
                          child: Text(
                            badge.label,
                            style: AppTypography.caption(color: Colors.white)
                                .copyWith(fontWeight: FontWeight.bold),
                          ),
                        ),
                        const SizedBox(height: AppSpacing.xs),
                        Text(
                          notification.bodyAr.isNotEmpty
                              ? notification.bodyAr
                              : notification.body,
                          style: theme.textTheme.bodyMedium,
                          maxLines: 3,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: AppSpacing.xs),
                        Text(
                          _formatRelativeTime(notification.createdAt),
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: theme.colorScheme.outline,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  ({String label, Color color}) _getTypeBadge(String type) {
    switch (type) {
      case 'expense_created':
        return (label: 'مصروف', color: Colors.orange);
      case 'expense_approved':
        return (label: 'مصروف معتمد', color: Colors.green);
      case 'expense_rejected':
        return (label: 'مصروف مرفوض', color: Colors.red);
      case 'payment_collected':
        return (label: 'إيجار', color: Colors.blue);
      case 'bill_acknowledged':
        return (label: 'تأكيد فاتورة', color: Colors.green);
      case 'complaint_created':
        return (label: 'شكوى', color: Colors.red);
      case 'complaint_resolved':
        return (label: 'تم حل الشكوى', color: Colors.green);
      case 'lease_created':
        return (label: 'عقد', color: Colors.purple);
      default:
        return (label: 'إشعار', color: Colors.grey);
    }
  }

  String _formatRelativeTime(String dateStr) {
    if (dateStr.isEmpty) return '';
    final dt = DateTime.tryParse(dateStr);
    if (dt == null) return dateStr;
    final now = DateTime.now();
    final diff = now.difference(dt);

    if (diff.inMinutes < 1) return 'الآن';
    if (diff.inMinutes < 60) return 'منذ ${diff.inMinutes} دقيقة';
    if (diff.inHours < 24) return 'منذ ${diff.inHours} ساعة';
    if (diff.inDays < 7) return 'منذ ${diff.inDays} يوم';
    return DateFormat('d/M/y', 'ar').format(dt);
  }
}
