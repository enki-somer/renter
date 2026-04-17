import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:io';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_dashboard.dart';
import 'package:almalakya_mobile/shared/widgets/animated_card.dart';
import 'package:almalakya_mobile/shared/animations/number_morph.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';

class PaymentStatusCard extends StatelessWidget {
  final TenantDashboard dashboard;

  const PaymentStatusCard({
    super.key,
    required this.dashboard,
  });

  String _formatDate(String dateStr) {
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
      return '${date.day} ${months[date.month - 1]}';
    } catch (e) {
      return dateStr;
    }
  }

  String _formatLeaseRemaining(int days) {
    if (days <= 0) return 'انتهى';
    if (days <= 30) return '$days يوم';
    if (days <= 365) {
      final months = (days / 30).floor();
      return '$months شهر';
    }
    final years = (days / 365).floor();
    final remainingDays = days % 365;
    final months = (remainingDays / 30).floor();
    if (months > 0) {
      return '$years سنة و $months أشهر';
    }
    return '$years سنة';
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final hasLease = dashboard.lease != null;
    final currentPayment = dashboard.currentPayment;
    int leaseDaysRemaining = 0;
    if (dashboard.lease?.leaseEndDate != null) {
      try {
        final endDate = DateTime.parse(dashboard.lease!.leaseEndDate!);
        final today = DateTime.now();
        final difference = endDate.difference(today).inDays;
        leaseDaysRemaining = difference > 0 ? difference : 0;
      } catch (e) {
        leaseDaysRemaining = 0;
      }
    }
    final rentAmount = currentPayment?.amount ?? dashboard.lease?.rentAmount ?? 0.0;
    final dueDate = currentPayment?.dueDate;

    return Directionality(
      textDirection: TextDirection.rtl,
      child: hasLease
          ? Row(
              children: [
                Expanded(
                  child: _buildRentDueCard(
                    context,
                    isIOS,
                    rentAmount,
                    dueDate,
                    animationDelay: 0,
                  ),
                ),
                SizedBox(width: isIOS ? 14 : 16),
                Expanded(
                  child: _buildLeaseEndsCard(
                    context,
                    isIOS,
                    leaseDaysRemaining,
                    animationDelay: 100,
                  ),
                ),
              ],
            )
          : _buildRentDueCard(
              context,
              isIOS,
              rentAmount,
              dueDate,
              animationDelay: 0,
            ),
    );
  }

  Widget _buildRentDueCard(
    BuildContext context,
    bool isIOS,
    double amount,
    String? dueDate,
    {required int animationDelay}
  ) {
    final theme = Theme.of(context);

    return AnimatedCard(
      animationDelay: animationDelay,
      gradient: AppColors.cardGradient(theme.primaryColor, opacity: 0.15),
      padding: AppSpacing.cardPadding(isIOS),
      margin: EdgeInsets.zero,
      child: SizedBox(
        height: isIOS ? 140 : 150,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                width: isIOS ? 52 : 56,
                height: isIOS ? 52 : 56,
                decoration: BoxDecoration(
                  gradient: AppColors.primaryGradient(theme.primaryColor),
                  borderRadius: AppRadius.smAll,
                  boxShadow: AppShadows.colored(theme.primaryColor),
                ),
                child: Icon(
                  Icons.receipt_outlined,
                  color: Colors.white,
                  size: isIOS ? 26 : 28,
                ),
              ),
              if (dueDate != null && dueDate.isNotEmpty)
                Container(
                  padding: EdgeInsets.symmetric(
                    horizontal: isIOS ? 8 : 10,
                    vertical: isIOS ? 4 : 6,
                  ),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.surfaceVariant,
                    borderRadius: BorderRadius.circular(isIOS ? 8 : 10),
                  ),
                  child: Text(
                    _formatDate(dueDate),
                    style: TextStyle(
                      fontSize: isIOS ? 11 : 12,
                      color: theme.textTheme.bodySmall?.color,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 18),
          Text(
            'الإيجار المستحق',
            style: TextStyle(
              fontSize: isIOS ? 13 : 14,
              color: theme.textTheme.bodySmall?.color,
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 8),
          Expanded(
            child: Align(
              alignment: Alignment.centerLeft,
              child: amount > 0
                  ?               NumberMorph(
                      value: amount,
                      suffix: ' د.ع',
                      decimals: 0,
                      style: AppTypography.title2Style(
                        color: theme.textTheme.titleLarge?.color,
                      ),
                    )
                  : FittedBox(
                      fit: BoxFit.scaleDown,
                      alignment: Alignment.centerLeft,
                      child: Text(
                        'لا يوجد',
                        style: TextStyle(
                          fontSize: isIOS ? 20 : 24,
                          fontWeight: FontWeight.bold,
                          color: theme.textTheme.titleLarge?.color,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.visible,
                      ),
                    ),
            ),
          ),
          ],
        ),
      ),
    );
  }

  Widget _buildLeaseEndsCard(
    BuildContext context,
    bool isIOS,
    int daysRemaining,
    {required int animationDelay}
  ) {
    final theme = Theme.of(context);
    final isUrgent = daysRemaining <= 30;

    return AnimatedCard(
      animationDelay: animationDelay,
      gradient: AppColors.cardGradient(
        isUrgent ? AppColors.warning : AppColors.purple,
        opacity: 0.15,
      ),
      padding: AppSpacing.cardPadding(isIOS),
      margin: EdgeInsets.zero,
      child: SizedBox(
        height: isIOS ? 140 : 150,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  width: isIOS ? 52 : 56,
                  height: isIOS ? 52 : 56,
                  decoration: BoxDecoration(
                    gradient: AppColors.primaryGradient(
                      isUrgent ? AppColors.warning : AppColors.purple,
                    ),
                    borderRadius: AppRadius.smAll,
                    boxShadow: AppShadows.colored(
                      isUrgent ? AppColors.warning : AppColors.purple,
                    ),
                  ),
                  child: Icon(
                    Icons.calendar_today,
                    color: Colors.white,
                    size: isIOS ? 26 : 28,
                  ),
                ),
                Icon(
                  Icons.chevron_left,
                  color: theme.textTheme.bodySmall?.color,
                  size: isIOS ? 18 : 20,
                ),
              ],
            ),
            const SizedBox(height: 18),
            Text(
              'ينتهي العقد',
              style: TextStyle(
                fontSize: isIOS ? 13 : 14,
                color: theme.textTheme.bodySmall?.color,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 8),
            Expanded(
              child: Align(
                alignment: Alignment.centerLeft,
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.centerLeft,
                  child: Text(
                    _formatLeaseRemaining(daysRemaining),
                    style: TextStyle(
                      fontSize: isIOS ? 22 : 26,
                      fontWeight: FontWeight.bold,
                      color: isUrgent
                          ? Colors.orange.shade700
                          : theme.textTheme.titleLarge?.color,
                      letterSpacing: 0.5,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.visible,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
