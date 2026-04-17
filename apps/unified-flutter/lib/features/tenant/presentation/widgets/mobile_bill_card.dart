import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:io';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/features/tenant/data/models/utility_bill.dart';

class MobileBillCard extends StatelessWidget {
  final UtilityBill bill;
  final VoidCallback onClick;

  const MobileBillCard({
    super.key,
    required this.bill,
    required this.onClick,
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

  String _formatIQD(double amount) {
    return NumberFormat('#,##0.00', 'en_US').format(amount);
  }

  Map<String, dynamic> _getBillTypeConfig() {
    switch (bill.billType) {
      case 'electric':
        return {
          'icon': Icons.bolt,
          'label': 'فاتورة كهرباء',
          'color': AppColors.yellow,
        };
      case 'water':
        return {
          'icon': Icons.water_drop,
          'label': 'فاتورة مياه',
          'color': AppColors.teal,
        };
      case 'combined':
      default:
        return {
          'icon': Icons.build,
          'label': 'فاتورة خدمات',
          'color': AppColors.purple,
        };
    }
  }

  @override
  Widget build(BuildContext context) {
    final config = _getBillTypeConfig();
    final icon = config['icon'] as IconData;
    final label = config['label'] as String;
    final color = config['color'] as Color;
    final theme = Theme.of(context);
    final isIOS = Platform.isIOS;

    return GestureDetector(
      onTap: () {
        HapticUtils.cardTap();
        onClick();
      },
      child: Container(
        margin: EdgeInsets.symmetric(
          horizontal: AppSpacing.md,
          vertical: AppSpacing.listItemSpacingCompact,
        ),
        decoration: BoxDecoration(
          color: AppColors.surface(context),
          borderRadius: AppRadius.cardRadius(isIOS),
          border: isIOS
              ? Border.all(
                  color: theme.dividerColor.withOpacity(0.2),
                )
              : null,
          boxShadow: AppShadows.ios(context),
        ),
        child: Column(
          children: [
            // Top border accent
            Container(
              height: 4,
              decoration: BoxDecoration(
                gradient: AppColors.cardGradient(color, opacity: 0.8),
                borderRadius: BorderRadius.only(
                  topLeft: Radius.circular(AppRadius.md),
                  topRight: Radius.circular(AppRadius.md),
                ),
              ),
            ),
            // Card content
            Padding(
              padding: AppSpacing.cardPadding(isIOS),
              child: Row(
                children: [
                  // Left side - Icon & Info
                  Expanded(
                    child: Row(
                      children: [
                        Container(
                          width: 48,
                          height: 48,
                          decoration: BoxDecoration(
                            gradient: AppColors.cardGradient(color, opacity: 0.15),
                            borderRadius: AppRadius.buttonRadius(isIOS),
                          ),
                          child: Icon(
                            icon,
                            size: 24,
                            color: color,
                          ),
                        ),
                        AppSpacing.hMd,
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                label,
                                style: AppTypography.headlineStyle(
                                  color: AppColors.text(context),
                                  weight: AppTypography.semiBold,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              AppSpacing.vXs,
                              Row(
                                children: [
                                  Icon(
                                    Icons.calendar_today,
                                    size: 14,
                                    color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.4),
                                  ),
                                  AppSpacing.hXs,
                                  Text(
                                    _formatDate(bill.createdAt),
                                    style: AppTypography.caption1Style(
                                      color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  // Right side - Amount & Arrow
                  Row(
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            _formatIQD(bill.amount),
                            style: AppTypography.title3Style(
                              color: AppColors.text(context),
                              weight: AppTypography.bold,
                            ),
                          ),
                          AppSpacing.vXs,
                          Text(
                            'د.ع',
                            style: AppTypography.caption1Style(
                              color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                            ),
                          ),
                        ],
                      ),
                      AppSpacing.hMd,
                      Icon(
                        Icons.chevron_left,
                        color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.4),
                        size: 20,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
