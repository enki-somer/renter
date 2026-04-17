import 'package:flutter/material.dart';
import 'dart:io';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';

typedef ComplaintFilterType = String; // 'all' | 'pending' | 'in_progress' | 'resolved'

class ComplaintFilterTabs extends StatelessWidget {
  final ComplaintFilterType activeFilter;
  final Function(ComplaintFilterType) onFilterChange;
  final Map<ComplaintFilterType, int> counts;

  const ComplaintFilterTabs({
    super.key,
    required this.activeFilter,
    required this.onFilterChange,
    required this.counts,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    
    final filters = [
      {
        'id': 'all',
        'label': 'الكل',
        'icon': Icons.list,
        'count': counts['all'] ?? 0,
        'activeColor': AppColors.indigo,
      },
      {
        'id': 'pending',
        'label': 'قيد المراجعة',
        'icon': Icons.access_time,
        'count': counts['pending'] ?? 0,
        'activeColor': AppColors.warning,
      },
      {
        'id': 'in_progress',
        'label': 'تحت المعالجة',
        'icon': Icons.sync,
        'count': counts['in_progress'] ?? 0,
        'activeColor': AppColors.info,
      },
      {
        'id': 'resolved',
        'label': 'تم الحل',
        'icon': Icons.check_circle,
        'count': counts['resolved'] ?? 0,
        'activeColor': AppColors.success,
      },
    ];

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: AppSpacing.cardMargin,
        vertical: AppSpacing.md,
      ),
      child: Container(
        decoration: BoxDecoration(
          color: isIOS
              ? AppColors.grayLight.withOpacity(0.3)
              : AppColors.grayLight.withOpacity(0.5),
          borderRadius: AppRadius.buttonRadius(isIOS),
          border: isIOS
              ? Border.all(
                  color: theme.dividerColor.withOpacity(0.1),
                )
              : null,
        ),
        padding: EdgeInsets.all(AppSpacing.xs),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: filters.map((filter) {
            final filterId = filter['id'] as ComplaintFilterType;
            final isActive = activeFilter == filterId;
            final icon = filter['icon'] as IconData;
            final label = filter['label'] as String;
            final count = filter['count'] as int;
            final activeColor = filter['activeColor'] as Color;

            return Expanded(
              child: GestureDetector(
                onTap: () {
                  HapticUtils.tabChange();
                  onFilterChange(filterId);
                },
                child: AnimatedContainer(
                  duration: AppAnimations.fast,
                  curve: AppAnimations.smoothOut,
                  padding: EdgeInsets.symmetric(
                    horizontal: AppSpacing.xs,
                    vertical: AppSpacing.md,
                  ),
                  decoration: BoxDecoration(
                    gradient: isActive
                        ? AppColors.cardGradient(activeColor, opacity: 0.15)
                        : null,
                    color: isActive ? null : Colors.transparent,
                    borderRadius: AppRadius.buttonRadius(isIOS),
                    border: isActive
                        ? Border.all(
                            color: activeColor.withOpacity(0.3),
                            width: 1,
                          )
                        : null,
                    boxShadow: isActive ? AppShadows.ios(context) : AppShadows.none,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        icon,
                        size: 14,
                        color: isActive
                            ? activeColor
                            : (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                      ),
                      SizedBox(width: AppSpacing.xs / 2),
                      Flexible(
                        flex: 1,
                        child: Text(
                          label,
                          style: AppTypography.caption1Style(
                            color: isActive
                                ? AppColors.text(context)
                                : (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                            weight: AppTypography.semiBold,
                          ),
                          textAlign: TextAlign.center,
                          maxLines: 1,
                          overflow: TextOverflow.fade,
                          softWrap: false,
                        ),
                      ),
                      if (count > 0) ...[
                        SizedBox(width: AppSpacing.xs / 2),
                        Container(
                          padding: EdgeInsets.symmetric(
                            horizontal: AppSpacing.xs,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            gradient: isActive
                                ? AppColors.cardGradient(
                                    AppColors.white,
                                    opacity: 0.8,
                                  )
                                : null,
                            color: isActive
                                ? null
                                : AppColors.grayLight.withOpacity(0.5),
                            borderRadius: AppRadius.badgeRadius(),
                          ),
                          child: Text(
                            count.toString(),
                            style: AppTypography.caption2Style(
                              color: isActive
                                  ? AppColors.text(context)
                                  : (AppColors.text(context) ?? AppColors.gray).withOpacity(0.5),
                              weight: AppTypography.bold,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            );
          }).toList(),
        ),
      ),
    );
  }
}
