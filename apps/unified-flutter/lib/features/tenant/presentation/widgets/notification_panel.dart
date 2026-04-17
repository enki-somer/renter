import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/features/tenant/data/models/notification.dart' as app;
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';

typedef OnNotificationTap = void Function(app.Notification notification);

class NotificationPanel extends ConsumerStatefulWidget {
  final VoidCallback onClose;
  final OnNotificationTap? onNotificationTap;

  const NotificationPanel({
    super.key,
    required this.onClose,
    this.onNotificationTap,
  });

  @override
  ConsumerState<NotificationPanel> createState() => _NotificationPanelState();
}

class _NotificationPanelState extends ConsumerState<NotificationPanel>
    with SingleTickerProviderStateMixin {
  String _filter = 'all'; // 'all' or 'unread'

  @override
  void initState() {
    super.initState();
    // Refresh notifications when panel opens
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        final params = NotificationsParams(
          unreadOnly: _filter == 'unread',
          limit: 50,
        );
        ref.invalidate(notificationsProvider(params));
        ref.invalidate(unreadNotificationCountProvider);
      }
    });
  }

  String _formatTimeAgo(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date);

    if (difference.inDays > 0) {
      if (difference.inDays == 1) return 'منذ يوم';
      if (difference.inDays < 7) return 'منذ ${difference.inDays} أيام';
      if (difference.inDays < 30) {
        final weeks = (difference.inDays / 7).floor();
        return 'منذ $weeks ${weeks == 1 ? 'أسبوع' : 'أسابيع'}';
      }
      if (difference.inDays < 365) {
        final months = (difference.inDays / 30).floor();
        return 'منذ $months ${months == 1 ? 'شهر' : 'أشهر'}';
      }
      final years = (difference.inDays / 365).floor();
      return 'منذ $years ${years == 1 ? 'سنة' : 'سنوات'}';
    } else if (difference.inHours > 0) {
      return 'منذ ${difference.inHours} ${difference.inHours == 1 ? 'ساعة' : 'ساعات'}';
    } else if (difference.inMinutes > 0) {
      return 'منذ ${difference.inMinutes} ${difference.inMinutes == 1 ? 'دقيقة' : 'دقائق'}';
    } else {
      return 'الآن';
    }
  }

  String _getTypeBadge(String type) {
    switch (type) {
      case 'expense_created':
        return 'مصروف';
      case 'expense_approved':
        return 'مصروف معتمد';
      case 'expense_rejected':
        return 'مصروف مرفوض';
      case 'payment_collected':
        return 'إيجار';
      case 'promotional_payment_collected':
        return 'دفعة ترويجية';
      case 'prorata_collected':
        return 'دخول مبكر';
      case 'insurance_collected':
        return 'تحصيل تأمين';
      case 'insurance_deposited':
        return 'إيداع تأمين';
      case 'lease_created':
        return 'عقد';
      case 'advance_settled':
        return 'خصم سلفة';
      case 'advance_loan':
        return 'سلفة';
      case 'rent_reminder':
        return 'تذكير إيجار';
      case 'lease_expiring_soon':
        return 'انتهاء عقد';
      case 'complaint_created':
        return 'شكوى';
      case 'complaint_resolved':
        return 'تم حل الشكوى';
      case 'utility_bill_uploaded':
        return 'فاتورة خدمات';
      case 'utility_bill_updated':
        return 'تحديث فاتورة';
      case 'bill_acknowledged':
        return 'تأكيد فاتورة';
      default:
        return 'إشعار';
    }
  }

  Color _getTypeBadgeColor(String type) {
    switch (type) {
      case 'expense_created':
      case 'rent_reminder':
      case 'lease_expiring_soon':
      case 'complaint_created':
        return Colors.orange;
      case 'expense_approved':
      case 'payment_collected':
      case 'complaint_resolved':
      case 'bill_acknowledged':
        return Colors.green;
      case 'expense_rejected':
        return Colors.red;
      case 'promotional_payment_collected':
        return Colors.amber;
      case 'prorata_collected':
      case 'lease_created':
      case 'advance_settled':
      case 'advance_loan':
        return Colors.purple;
      case 'insurance_collected':
      case 'insurance_deposited':
        return Colors.teal;
      case 'utility_bill_uploaded':
      case 'utility_bill_updated':
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final params = NotificationsParams(
      unreadOnly: _filter == 'unread',
      limit: 50,
    );
    final notificationsAsync = ref.watch(notificationsProvider(params));
    final unreadCountAsync = ref.watch(unreadNotificationCountProvider);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Container(
        constraints: const BoxConstraints(maxHeight: 600),
        decoration: BoxDecoration(
          color: isIOS
              ? theme.scaffoldBackgroundColor.withOpacity(0.95)
              : theme.dialogBackgroundColor,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 20,
              offset: const Offset(0, -5),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Header
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                border: Border(
                  bottom: BorderSide(
                    color: theme.dividerColor.withOpacity(0.1),
                  ),
                ),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'الإشعارات',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.bold,
                      color: theme.textTheme.titleLarge?.color,
                    ),
                  ),
                  Row(
                    children: [
                      unreadCountAsync.when(
                        data: (count) {
                          if (count > 0) {
                            return TextButton(
                              onPressed: () async {
                                await ref.read(
                                    markAllNotificationsReadProvider.future);
                              },
                              child: const Text('تعليم الكل'),
                            );
                          }
                          return const SizedBox.shrink();
                        },
                        loading: () => const SizedBox.shrink(),
                        error: (_, __) => const SizedBox.shrink(),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: widget.onClose,
                      ),
                    ],
                  ),
                ],
              ),
            ),
            // Filter Tabs
            Container(
              margin: const EdgeInsets.all(8),
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: theme.colorScheme.surfaceVariant.withOpacity(0.5),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: _buildFilterTab(
                      context,
                      theme,
                      'الكل',
                      _filter == 'all',
                      () {
                        setState(() => _filter = 'all');
                        final params = NotificationsParams(
                          unreadOnly: false,
                          limit: 50,
                        );
                        ref.invalidate(notificationsProvider(params));
                      },
                    ),
                  ),
                  Expanded(
                    child: unreadCountAsync.when(
                      data: (count) => _buildFilterTab(
                        context,
                        theme,
                        'غير المقروءة${count > 0 ? ' ($count)' : ''}',
                        _filter == 'unread',
                        () {
                          setState(() => _filter = 'unread');
                          final params = NotificationsParams(
                            unreadOnly: true,
                            limit: 50,
                          );
                          ref.invalidate(notificationsProvider(params));
                        },
                      ),
                      loading: () => _buildFilterTab(
                        context,
                        theme,
                        'غير المقروءة',
                        _filter == 'unread',
                        () {
                          setState(() => _filter = 'unread');
                          final params = NotificationsParams(
                            unreadOnly: true,
                            limit: 50,
                          );
                          ref.invalidate(notificationsProvider(params));
                        },
                      ),
                      error: (_, __) => _buildFilterTab(
                        context,
                        theme,
                        'غير المقروءة',
                        _filter == 'unread',
                        () {
                          setState(() => _filter = 'unread');
                          final params = NotificationsParams(
                            unreadOnly: true,
                            limit: 50,
                          );
                          ref.invalidate(notificationsProvider(params));
                        },
                      ),
                    ),
                  ),
                ],
              ),
            ),
            // Notifications List
            Flexible(
              child: notificationsAsync.when(
                data: (notifications) {
                  if (notifications.isEmpty) {
                    return EmptyStateWidget(
                      icon: Icons.notifications_none,
                      title: _filter == 'unread'
                          ? 'لا توجد إشعارات غير مقروءة'
                          : 'لا توجد إشعارات',
                      compact: true,
                      iconColor: theme.primaryColor,
                    );
                  }
                  return ListView.builder(
                    shrinkWrap: true,
                    itemCount: notifications.length,
                    itemBuilder: (context, index) {
                      final notification = notifications[index];
                      final isUnread = notification.readAt == null;
                      final badgeColor = _getTypeBadgeColor(notification.type);
                      final badgeText = _getTypeBadge(notification.type);
                      DateTime? createdAt;
                      try {
                        createdAt = DateTime.parse(notification.createdAt);
                      } catch (e) {
                        createdAt = null;
                      }

                      return InkWell(
                        onTap: () async {
                          if (isUnread) {
                            await ref.read(
                              markNotificationReadProvider(notification.id)
                                  .future,
                            );
                          }
                          widget.onNotificationTap?.call(notification);
                        },
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: isUnread
                                ? theme.primaryColor.withOpacity(0.05)
                                : Colors.transparent,
                            border: Border(
                              bottom: BorderSide(
                                color: theme.dividerColor.withOpacity(0.1),
                                width: 0.5,
                              ),
                            ),
                          ),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // Unread Indicator
                              Container(
                                width: 8,
                                height: 8,
                                margin: const EdgeInsets.only(top: 6, left: 8),
                                decoration: BoxDecoration(
                                  color: isUnread
                                      ? theme.primaryColor
                                      : Colors.transparent,
                                  shape: BoxShape.circle,
                                ),
                              ),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    // Badge
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 10,
                                        vertical: 4,
                                      ),
                                      decoration: BoxDecoration(
                                        color: badgeColor.withOpacity(0.9),
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                      child: Text(
                                        badgeText,
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 11,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    // Notification Text
                                    Text(
                                      notification.bodyAr.isNotEmpty
                                          ? notification.bodyAr
                                          : notification.body,
                                      style: TextStyle(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w500,
                                        color: theme.textTheme.bodyLarge?.color,
                                        height: 1.5,
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    // Time
                                    if (createdAt != null)
                                      Text(
                                        _formatTimeAgo(createdAt),
                                        style: TextStyle(
                                          fontSize: 13,
                                          color:
                                              theme.textTheme.bodySmall?.color,
                                        ),
                                      ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  );
                },
                loading: () => const Center(
                  child: Padding(
                    padding: EdgeInsets.all(32),
                    child: CircularProgressIndicator(),
                  ),
                ),
                error: (error, stack) => Center(
                  child: Padding(
                    padding: const EdgeInsets.all(32),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.error_outline,
                          size: 48,
                          color: theme.colorScheme.error,
                        ),
                        const SizedBox(height: 16),
                        Text(
                          'حدث خطأ في تحميل الإشعارات',
                          style: TextStyle(
                            color: theme.textTheme.bodySmall?.color,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          error.toString(),
                          style: TextStyle(
                            color: theme.textTheme.bodySmall?.color,
                            fontSize: 12,
                          ),
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: 16),
                        ElevatedButton(
                          onPressed: () {
                            ref.invalidate(
                              notificationsProvider(
                                NotificationsParams(
                                  unreadOnly: _filter == 'unread',
                                  limit: 50,
                                ),
                              ),
                            );
                          },
                          child: const Text('إعادة المحاولة'),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterTab(
    BuildContext context,
    ThemeData theme,
    String label,
    bool isActive,
    VoidCallback onTap,
  ) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(6),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: isActive ? theme.scaffoldBackgroundColor : Colors.transparent,
          borderRadius: BorderRadius.circular(6),
        ),
        child: Center(
          child: Text(
            label,
            style: TextStyle(
              fontSize: 13,
              fontWeight: isActive ? FontWeight.w600 : FontWeight.normal,
              color: isActive
                  ? theme.textTheme.titleLarge?.color
                  : theme.textTheme.bodyMedium?.color,
            ),
          ),
        ),
      ),
    );
  }
}
