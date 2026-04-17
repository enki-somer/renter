import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:io';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';

typedef FilterType = String; // 'all' | 'electric' | 'water' | 'combined'

class FilterChips extends StatelessWidget {
  final FilterType activeFilter;
  final Function(FilterType) onFilterChange;
  final Map<FilterType, int> counts;

  const FilterChips({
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
        'icon': Icons.description,
        'count': counts['all'] ?? 0,
        'activeColor': AppColors.blue,
        'inactiveColor': AppColors.gray,
      },
      {
        'id': 'electric',
        'label': 'كهرباء',
        'icon': Icons.bolt,
        'count': counts['electric'] ?? 0,
        'activeColor': AppColors.yellow,
        'inactiveColor': AppColors.gray,
      },
      {
        'id': 'water',
        'label': 'مياه',
        'icon': Icons.water_drop,
        'count': counts['water'] ?? 0,
        'activeColor': AppColors.teal,
        'inactiveColor': AppColors.gray,
      },
      {
        'id': 'combined',
        'label': 'مشتركة',
        'icon': Icons.build,
        'count': counts['combined'] ?? 0,
        'activeColor': AppColors.purple,
        'inactiveColor': AppColors.gray,
      },
    ];

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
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
            final filterId = filter['id'] as FilterType;
            final isActive = activeFilter == filterId;
            final icon = filter['icon'] as IconData;
            final label = filter['label'] as String;
            final count = filter['count'] as int;
            final activeColor = filter['activeColor'] as Color;
            final inactiveColor = filter['inactiveColor'] as Color;

            return Flexible(
              child: GestureDetector(
                onTap: () {
                  HapticUtils.tabChange();
                  onFilterChange(filterId);
                },
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  curve: Curves.easeInOut,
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
                        size: 12,
                        color: isActive
                            ? activeColor
                            : (AppColors.text(context) ?? inactiveColor).withOpacity(0.6),
                      ),
                      SizedBox(width: AppSpacing.xs / 2),
                      Text(
                        label,
                        style: AppTypography.caption1Style(
                          color: isActive
                              ? AppColors.text(context)
                              : (AppColors.text(context) ?? inactiveColor).withOpacity(0.6),
                          weight: AppTypography.semiBold,
                        ),
                        textAlign: TextAlign.center,
                      ),
                      if (count > 0) ...[
                        AppSpacing.hXs,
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
