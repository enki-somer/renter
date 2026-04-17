import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'dart:io';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_dashboard.dart';
import 'package:almalakya_mobile/shared/widgets/animated_card.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';

class ContractCard extends StatelessWidget {
  final TenantDashboard dashboard;

  const ContractCard({
    super.key,
    required this.dashboard,
  });

  String _formatDate(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '';
    try {
      final date = DateTime.parse(dateStr);
      final months = [
        'يناير',
        'فبراير',
        'مارس',
        'أبريل',
        'مايو',
        'يونيو',
        'يوليو',
        'أغسطس',
        'سبتمبر',
        'أكتوبر',
        'نوفمبر',
        'ديسمبر'
      ];
      return '${date.day} ${months[date.month - 1]} ${date.year}';
    } catch (e) {
      return dateStr;
    }
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final lease = dashboard.lease;

    if (lease == null) {
      return const SizedBox.shrink();
    }

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Hero(
        tag: 'contract_${lease.id}',
        child: AnimatedCard(
          animationDelay: 100,
          onTap: () {
            HapticUtils.cardTapImportant();
            context.push('/tenant/contract/${lease.id}');
          },
          gradient: AppColors.cardGradient(AppColors.blue, opacity: 0.12),
          padding: AppSpacing.cardPadding(isIOS),
          margin: EdgeInsets.only(
            bottom: AppSpacing.md,
          ),
          child: Row(
            children: [
              // Animated Icon
              TweenAnimationBuilder<double>(
                tween: Tween(begin: 0.0, end: 1.0),
                duration: const Duration(milliseconds: 600),
                curve: Curves.elasticOut,
                builder: (context, value, child) {
                  return Transform.scale(
                    scale: value,
                    child: child,
                  );
                },
                child: Container(
                  width: isIOS ? 64 : 72,
                  height: isIOS ? 64 : 72,
                  decoration: BoxDecoration(
                    gradient: AppColors.primaryGradient(AppColors.blue),
                    borderRadius: AppRadius.mdAll,
                    boxShadow: AppShadows.colored(AppColors.blue),
                  ),
                  child: const Icon(
                    Icons.description,
                    color: Colors.white,
                    size: 32,
                  ),
                ),
              ),
              const SizedBox(width: 20),
              // Content with Timeline
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'عقد الإيجار',
                      style: AppTypography.getTitle2(context),
                    ),
                    AppSpacing.vMd,
                    // Timeline Visualization
                    if (lease.leaseStartDate.isNotEmpty ||
                        (lease.leaseEndDate != null &&
                            lease.leaseEndDate!.isNotEmpty)) ...[
                      _buildTimelineItem(
                        context,
                        Icons.play_arrow,
                        'من',
                        lease.leaseStartDate.isNotEmpty
                            ? _formatDate(lease.leaseStartDate)
                            : '',
                        Colors.green,
                        isIOS,
                      ),
                      if (lease.leaseStartDate.isNotEmpty &&
                          lease.leaseEndDate != null &&
                          lease.leaseEndDate!.isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Padding(
                          padding: EdgeInsets.only(right: isIOS ? 12 : 14),
                          child: Container(
                            width: 2,
                            height: 20,
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                                colors: [
                                  Colors.green.withOpacity(0.5),
                                  Colors.blue.withOpacity(0.5),
                                ],
                              ),
                              borderRadius: BorderRadius.circular(1),
                            ),
                          ),
                        ),
                        const SizedBox(height: 8),
                      ],
                      _buildTimelineItem(
                        context,
                        Icons.stop,
                        'إلى',
                        lease.leaseEndDate != null &&
                                lease.leaseEndDate!.isNotEmpty
                            ? _formatDate(lease.leaseEndDate)
                            : '',
                        Colors.blue,
                        isIOS,
                      ),
                    ],
                  ],
                ),
              ),
              // Chevron
              Icon(
                Icons.chevron_left,
                color: theme.textTheme.bodySmall?.color,
                size: isIOS ? 24 : 28,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTimelineItem(
    BuildContext context,
    IconData icon,
    String label,
    String date,
    Color color,
    bool isIOS,
  ) {
    final theme = Theme.of(context);
    if (date.isEmpty) return const SizedBox.shrink();

    return Row(
      children: [
        Container(
          width: isIOS ? 24 : 28,
          height: isIOS ? 24 : 28,
          decoration: BoxDecoration(
            color: color.withOpacity(0.15),
            shape: BoxShape.circle,
            border: Border.all(
              color: color.withOpacity(0.5),
              width: 2,
            ),
          ),
          child: Icon(
            icon,
            size: isIOS ? 14 : 16,
            color: color,
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: isIOS ? 11 : 12,
                  color: theme.textTheme.bodySmall?.color,
                ),
                maxLines: 1,
                overflow: TextOverflow.visible,
              ),
              const SizedBox(height: 2),
              FittedBox(
                fit: BoxFit.scaleDown,
                alignment: Alignment.centerLeft,
                child: Text(
                  date,
                  style: TextStyle(
                    fontSize: isIOS ? 13 : 14,
                    fontWeight: FontWeight.w600,
                    color: theme.textTheme.bodyMedium?.color,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.visible,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
