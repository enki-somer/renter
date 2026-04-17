import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'dart:io';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/features/tenant/data/models/utility_bill.dart';

class MonthlyStatsChart extends StatelessWidget {
  final List<UtilityBill> bills;
  final String filter; // 'all' | 'electric' | 'water' | 'combined'

  const MonthlyStatsChart({
    super.key,
    required this.bills,
    required this.filter,
  });

  String _formatIQD(double amount) {
    return NumberFormat('#,##0.00', 'en_US').format(amount);
  }

  List<Map<String, dynamic>> _calculateMonthlyStats() {
    // Filter bills by type if needed
    List<UtilityBill> filteredBills = bills;
    if (filter != 'all') {
      filteredBills = bills.where((b) => b.billType == filter).toList();
    }

    if (filteredBills.isEmpty) return [];

    final now = DateTime.now();
    final months = <Map<String, dynamic>>[];

    // Get last 3 months
    for (int i = 0; i < 3; i++) {
      final date = DateTime(now.year, now.month - i, 1);
      final monthKey = '${date.year}-${date.month}';

      // Get bills for this month
      final monthBills = filteredBills.where((b) {
        try {
          final billDate = DateTime.parse(b.createdAt);
          return billDate.year == date.year && billDate.month == date.month;
        } catch (e) {
          return false;
        }
      }).toList();

      final monthAmount = monthBills.fold<double>(
        0.0,
        (sum, bill) => sum + bill.amount,
      );

      // Format month name in Arabic
      final monthNames = [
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
      final monthLabel = monthNames[date.month - 1];

      months.add({
        'month': monthLabel,
        'monthKey': monthKey,
        'amount': monthAmount,
        'date': date,
        'isCurrentMonth': i == 0,
      });
    }

    // Sort by date (oldest first)
    months.sort(
        (a, b) => (a['date'] as DateTime).compareTo(b['date'] as DateTime));

    // Calculate max amount for scaling
    final amounts =
        months.map((m) => m['amount'] as double).where((a) => a > 0).toList();
    final maxAmount =
        amounts.isEmpty ? 1.0 : amounts.reduce((a, b) => a > b ? a : b);

    // Add percentage changes and bar heights
    for (int i = 0; i < months.length; i++) {
      final currentAmount = months[i]['amount'] as double;
      final previousAmount = i > 0 ? months[i - 1]['amount'] as double : 0.0;
      final hasPreviousData = i > 0 && previousAmount > 0;

      final difference = currentAmount - previousAmount;
      final percentage =
          previousAmount > 0 ? ((difference / previousAmount) * 100) : 0.0;

      final currentBarHeight = maxAmount > 0
          ? (currentAmount / maxAmount * 100).clamp(2.0, 100.0)
          : 0.0;
      final previousBarHeight = maxAmount > 0 && hasPreviousData
          ? (previousAmount / maxAmount * 100).clamp(2.0, 100.0)
          : 0.0;

      months[i]['difference'] = difference;
      months[i]['percentage'] = percentage;
      months[i]['currentBarHeight'] = currentBarHeight;
      months[i]['previousBarHeight'] = previousBarHeight;
      months[i]['hasPreviousData'] = hasPreviousData;
    }

    return months;
  }

  String _getChartTitle() {
    switch (filter) {
      case 'electric':
        return 'إحصائيات الكهرباء';
      case 'water':
        return 'إحصائيات المياه';
      case 'combined':
        return 'إحصائيات المشتركة';
      default:
        return 'إحصائيات الفواتير';
    }
  }

  @override
  Widget build(BuildContext context) {
    final stats = _calculateMonthlyStats();
    if (stats.isEmpty) return const SizedBox.shrink();
    final theme = Theme.of(context);
    final isIOS = Platform.isIOS;

    return Container(
      margin: EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: AppSpacing.sm,
      ),
      padding: AppSpacing.cardPadding(isIOS),
      decoration: BoxDecoration(
        gradient: AppColors.cardGradient(
          AppColors.indigo,
          opacity: 0.08,
        ),
        borderRadius: AppRadius.cardRadius(isIOS),
        border: isIOS
            ? Border.all(
                color: theme.dividerColor.withOpacity(0.2),
              )
            : null,
        boxShadow: AppShadows.ios(context),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _getChartTitle(),
                    style: AppTypography.subheadlineStyle(
                      color: AppColors.text(context),
                      weight: AppTypography.bold,
                    ),
                  ),
                  AppSpacing.vXs,
                  Text(
                    'آخر 3 أشهر',
                    style: AppTypography.caption1Style(
                      color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                    ),
                  ),
                ],
              ),
              Row(
                children: [
                  Row(
                    children: [
                      Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(
                          gradient: AppColors.cardGradient(AppColors.blue, opacity: 0.8),
                          shape: BoxShape.circle,
                        ),
                      ),
                      AppSpacing.hXs,
                      Text(
                        'الحالي',
                        style: AppTypography.caption1Style(
                          color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                        ),
                      ),
                    ],
                  ),
                  AppSpacing.hMd,
                  Row(
                    children: [
                      Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(
                          color: AppColors.grayLight,
                          shape: BoxShape.circle,
                        ),
                      ),
                      AppSpacing.hXs,
                      Text(
                        'السابق',
                        style: AppTypography.caption1Style(
                          color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
          AppSpacing.vLg,
          // Chart
          SizedBox(
            height: 180,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: stats.asMap().entries.map((entry) {
                final index = entry.key;
                final stat = entry.value;
                final currentHeight = stat['currentBarHeight'] as double;
                final previousHeight = stat['previousBarHeight'] as double;
                final hasPreviousData = stat['hasPreviousData'] as bool;
                final isCurrentMonth = stat['isCurrentMonth'] as bool;
                final amount = stat['amount'] as double;
                final difference = stat['difference'] as double;
                final percentage = stat['percentage'] as double;

                final colors = [
                  {'current': AppColors.purple, 'previous': AppColors.purple.withOpacity(0.5)},
                  {'current': AppColors.blue, 'previous': AppColors.blue.withOpacity(0.5)},
                  {'current': AppColors.teal, 'previous': AppColors.teal.withOpacity(0.5)},
                ];
                final colorScheme = colors[index % colors.length];

                return Expanded(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        // Amount labels above bars
                        if (amount > 0)
                          Container(
                            margin: EdgeInsets.only(bottom: AppSpacing.xs),
                            padding: EdgeInsets.symmetric(
                              horizontal: AppSpacing.xs,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.surface(context),
                              borderRadius: AppRadius.badgeRadius(),
                              boxShadow: AppShadows.small(context),
                            ),
                            child: Text(
                              _formatIQD(amount),
                              style: AppTypography.caption2Style(
                                color: AppColors.text(context),
                                weight: AppTypography.bold,
                              ),
                            ),
                          ),
                        // Percentage badge for current month
                        if (isCurrentMonth &&
                            hasPreviousData &&
                            difference != 0)
                          Container(
                            margin: EdgeInsets.only(bottom: AppSpacing.xs),
                            padding: EdgeInsets.symmetric(
                              horizontal: AppSpacing.xs,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              gradient: AppColors.primaryGradient(
                                difference > 0 ? AppColors.error : AppColors.success,
                              ),
                              borderRadius: AppRadius.badgeRadius(),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  difference > 0
                                      ? Icons.trending_up
                                      : Icons.trending_down,
                                  size: 12,
                                  color: AppColors.white,
                                ),
                                AppSpacing.hXs,
                                Text(
                                  '${difference > 0 ? '+' : ''}${percentage.toStringAsFixed(0)}%',
                                  style: AppTypography.caption2Style(
                                    color: AppColors.white,
                                    weight: AppTypography.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        // Bars container
                        Expanded(
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              // Previous month bar
                              if (hasPreviousData)
                                Container(
                                  width: 20,
                                  height: previousHeight,
                                  margin: EdgeInsets.only(right: 2),
                                  decoration: BoxDecoration(
                                    gradient: AppColors.cardGradient(
                                      colorScheme['previous'] as Color,
                                      opacity: 0.8,
                                    ),
                                    borderRadius: BorderRadius.only(
                                      topLeft: Radius.circular(AppRadius.xs),
                                      topRight: Radius.circular(AppRadius.xs),
                                    ),
                                    boxShadow: AppShadows.ios(context),
                                  ),
                                ),
                              // Current month bar
                              Container(
                                width: 20,
                                height:
                                    currentHeight.clamp(6.0, double.infinity),
                                margin: EdgeInsets.only(left: 2),
                                decoration: BoxDecoration(
                                  gradient: AppColors.cardGradient(
                                    colorScheme['current'] as Color,
                                    opacity: 0.9,
                                  ),
                                  borderRadius: BorderRadius.only(
                                    topLeft: Radius.circular(AppRadius.xs),
                                    topRight: Radius.circular(AppRadius.xs),
                                  ),
                                  boxShadow: isCurrentMonth
                                      ? AppShadows.small(context)
                                      : AppShadows.ios(context),
                                ),
                              ),
                            ],
                          ),
                        ),
                        AppSpacing.vSm,
                        // Month label
                        Text(
                          stat['month'] as String,
                          style: AppTypography.caption1Style(
                            color: isCurrentMonth
                                ? AppColors.text(context)
                                : (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                            weight: isCurrentMonth
                                ? AppTypography.bold
                                : AppTypography.semiBold,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
          AppSpacing.vMd,
          // Summary cards
          Row(
            children: stats.asMap().entries.map((entry) {
              final index = entry.key;
              final stat = entry.value;
              final amount = stat['amount'] as double;
              final previousAmount =
                  index > 0 ? stats[index - 1]['amount'] as double : 0.0;
              final hasPreviousData = index > 0 && previousAmount > 0;
              final difference = stat['difference'] as double;
              final percentage = stat['percentage'] as double;
              final isCurrentMonth = stat['isCurrentMonth'] as bool;

              return Expanded(
                child: Padding(
                  padding: EdgeInsets.symmetric(horizontal: AppSpacing.xs),
                  child: Column(
                    children: [
                      Text(
                        stat['month'] as String,
                        style: AppTypography.caption2Style(
                          color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.5),
                          weight: AppTypography.semiBold,
                        ),
                      ),
                      AppSpacing.vXs,
                      Text(
                        _formatIQD(amount),
                        style: AppTypography.subheadlineStyle(
                          color: isCurrentMonth
                              ? AppColors.blue
                              : (AppColors.text(context) ?? AppColors.gray).withOpacity(0.7),
                          weight: AppTypography.bold,
                        ),
                      ),
                      if (hasPreviousData && previousAmount > 0) ...[
                        AppSpacing.vXs,
                        Text(
                          'السابق',
                          style: AppTypography.caption2Style(
                            color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.4),
                          ),
                        ),
                        Text(
                          _formatIQD(previousAmount),
                          style: AppTypography.caption1Style(
                            color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                          ),
                        ),
                        if (difference != 0) ...[
                          AppSpacing.vXs,
                          Container(
                            padding: EdgeInsets.symmetric(
                              horizontal: AppSpacing.xs,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              gradient: AppColors.cardGradient(
                                difference > 0 ? AppColors.error : AppColors.success,
                                opacity: 0.15,
                              ),
                              borderRadius: AppRadius.badgeRadius(),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  difference > 0
                                      ? Icons.trending_up
                                      : Icons.trending_down,
                                  size: 10,
                                  color: difference > 0
                                      ? AppColors.error
                                      : AppColors.success,
                                ),
                                AppSpacing.hXs,
                                Text(
                                  '${difference > 0 ? '+' : ''}${percentage.toStringAsFixed(0)}%',
                                  style: AppTypography.caption2Style(
                                    color: difference > 0
                                        ? AppColors.error
                                        : AppColors.success,
                                    weight: AppTypography.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}
