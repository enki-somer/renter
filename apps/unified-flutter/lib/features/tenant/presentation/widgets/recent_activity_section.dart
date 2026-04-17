import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'dart:io';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/shared/widgets/animated_card.dart';
import 'package:almalakya_mobile/shared/widgets/status_badge.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';

class RecentActivitySection extends ConsumerWidget {
  const RecentActivitySection({super.key});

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

  Color _getStatusColor(String status) {
    final statusLower = status.toLowerCase();
    if (statusLower == 'resolved' ||
        statusLower == 'paid' ||
        statusLower == 'completed' ||
        statusLower == 'مدفوع' ||
        statusLower == 'مكتمل' ||
        statusLower == 'تم الحل') {
      return Colors.green;
    } else if (statusLower == 'in_progress' || statusLower == 'قيد التنفيذ') {
      return Colors.blue;
    } else if (statusLower == 'closed' || statusLower == 'مغلق') {
      return Colors.grey;
    }
    return Colors.orange;
  }

  String _getStatusText(String status, String? statusAr) {
    if (statusAr != null && statusAr.isNotEmpty) {
      return statusAr;
    }
    final statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pending':
        return 'قيد الانتظار';
      case 'in_progress':
        return 'قيد التنفيذ';
      case 'resolved':
        return 'تم الحل';
      case 'closed':
        return 'مغلق';
      case 'paid':
        return 'مدفوع';
      case 'completed':
        return 'مكتمل';
      default:
        return status;
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final complaintsAsync = ref.watch(complaintsProvider);
    final paymentsAsync = ref.watch(paymentHistoryProvider);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          Padding(
            padding: EdgeInsets.symmetric(horizontal: AppSpacing.xs, vertical: AppSpacing.md),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'النشاط الأخير',
                  style: AppTypography.getTitle2(context),
                ),
                TextButton(
                  onPressed: () {
                    HapticUtils.light();
                    context.go('/tenant/complaints');
                  },
                  child: Text(
                    'عرض الكل',
                    style: AppTypography.calloutStyle(
                      color: theme.primaryColor,
                      weight: AppTypography.semiBold,
                    ),
                  ),
                ),
              ],
            ),
          ),
          // Activities List
          complaintsAsync.when(
            data: (complaints) => paymentsAsync.when(
              data: (payments) {
                final activities = <ActivityItem>[];

                // Add complaints
                for (var complaint in complaints.take(3)) {
                  try {
                    activities.add(ActivityItem(
                      id: complaint.id,
                      type: ActivityType.maintenance,
                      title: complaint.descriptionAr ?? complaint.description,
                      status: _getStatusText(complaint.status, null),
                      statusColor: _getStatusColor(complaint.status),
                      date: DateTime.parse(complaint.createdAt),
                    ));
                  } catch (e) {
                    // Skip invalid dates
                  }
                }

                // Add payments
                for (var paymentMonth in payments.take(2)) {
                  if (paymentMonth.payments.isNotEmpty) {
                    final latestPayment = paymentMonth.payments.first;
                    try {
                      final paymentDate = latestPayment.paymentDate != null
                          ? DateTime.parse(latestPayment.paymentDate!)
                          : DateTime(paymentMonth.year, paymentMonth.month);
                      final isPaid = latestPayment.status.toLowerCase() == 'paid' ||
                          latestPayment.status.toLowerCase() == 'completed' ||
                          latestPayment.statusAr == 'مدفوع' ||
                          latestPayment.statusAr == 'مكتمل' ||
                          (latestPayment.paidAmount > 0 &&
                              latestPayment.paidAmount >= latestPayment.amount);

                      activities.add(ActivityItem(
                        id: latestPayment.id,
                        type: ActivityType.payment,
                        title:
                            'دفع الإيجار - ${paymentMonth.monthNameAr.isNotEmpty ? paymentMonth.monthNameAr : paymentMonth.monthName}/${paymentMonth.year}',
                        status: isPaid
                            ? (latestPayment.statusAr.isNotEmpty
                                ? latestPayment.statusAr
                                : 'تمت المعالجة بنجاح')
                            : (latestPayment.statusAr.isNotEmpty
                                ? latestPayment.statusAr
                                : 'قيد الانتظار'),
                        statusColor: isPaid ? Colors.green : Colors.orange,
                        date: paymentDate,
                      ));
                    } catch (e) {
                      // Skip invalid dates
                    }
                  }
                }

                // Sort by date and take last 3
                activities.sort((a, b) => b.date.compareTo(a.date));
                final recentActivities = activities.take(3).toList();

                if (recentActivities.isEmpty) {
                  return const SizedBox.shrink();
                }

                return Column(
                  children: recentActivities.asMap().entries.map((entry) {
                    final index = entry.key;
                    final activity = entry.value;
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: _buildActivityItem(
                        context,
                        theme,
                        isIOS,
                        activity,
                        index,
                        index < recentActivities.length - 1,
                      ),
                    );
                  }).toList(),
                );
              },
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (_, __) => const SizedBox.shrink(),
            ),
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (_, __) => const SizedBox.shrink(),
          ),
        ],
      ),
    );
  }

  Widget _buildActivityItem(
    BuildContext context,
    ThemeData theme,
    bool isIOS,
    ActivityItem activity,
    int index,
    bool showConnector,
  ) {
    return AnimatedCard(
      animationDelay: 400 + (index * 100),
      onTap: () {
        HapticUtils.cardTap();
        if (activity.type == ActivityType.maintenance) {
          context.go('/tenant/complaints');
        } else {
          context.go('/tenant/payments');
        }
      },
      child: LayoutBuilder(
        builder: (context, constraints) {
          return Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Timeline Indicator
          Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: isIOS ? 40 : 44,
                height: isIOS ? 40 : 44,
                decoration: BoxDecoration(
                  color: activity.statusColor.withOpacity(0.15),
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: activity.statusColor.withOpacity(0.5),
                    width: 2,
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: activity.statusColor.withOpacity(0.3),
                      blurRadius: 8,
                      spreadRadius: 1,
                    ),
                  ],
                ),
                child: Icon(
                  activity.type == ActivityType.maintenance
                      ? Icons.build_outlined
                      : Icons.receipt_outlined,
                  color: activity.statusColor,
                  size: isIOS ? 20 : 22,
                ),
              ),
              if (showConnector) ...[
                const SizedBox(height: 4),
                Container(
                  width: 2,
                  height: 40,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [
                        activity.statusColor.withOpacity(0.5),
                        activity.statusColor.withOpacity(0.1),
                      ],
                    ),
                    borderRadius: BorderRadius.circular(1),
                  ),
                ),
              ],
            ],
          ),
          const SizedBox(width: 10),
          // Content
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  activity.title,
                  style: TextStyle(
                    fontSize: isIOS ? 15 : 16,
                    fontWeight: FontWeight.w600,
                    color: theme.textTheme.titleMedium?.color,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 8),
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Flexible(
                      flex: 3,
                      child: StatusBadge(
                        text: activity.status,
                        color: activity.statusColor,
                        animated: true,
                        size: isIOS ? 11 : 12,
                      ),
                    ),
                    const SizedBox(width: 4),
                    Flexible(
                      flex: 2,
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        alignment: Alignment.centerRight,
                        child: Text(
                          _formatTimeAgo(activity.date),
                          style: TextStyle(
                            fontSize: isIOS ? 11 : 12,
                            color: theme.textTheme.bodySmall?.color,
                          ),
                          maxLines: 1,
                          textAlign: TextAlign.end,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(width: 6),
          // Chevron
          Icon(
            Icons.chevron_left,
            color: theme.textTheme.bodySmall?.color,
            size: isIOS ? 18 : 20,
          ),
        ],
      );
        },
      ),
    );
  }
}

enum ActivityType {
  maintenance,
  payment,
}

class ActivityItem {
  final String id;
  final ActivityType type;
  final String title;
  final String status;
  final Color statusColor;
  final DateTime date;

  ActivityItem({
    required this.id,
    required this.type,
    required this.title,
    required this.status,
    required this.statusColor,
    required this.date,
  });
}
