import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../utils/platform_utils.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

/// Reusable premium card for displaying financial metrics
class FinancialMetricCard extends StatelessWidget {
  final String title;
  final double value;
  final AppIcon icon;
  final LinearGradient gradient;
  final Color iconColor;
  final String? subtitle;
  final double? progressValue; // 0.0 to 1.0 for progress bar
  final bool isArea;
  final bool isCurrency;
  final VoidCallback? onTap;
  final bool showDetailsButton;
  final VoidCallback? onDetailsTap;

  const FinancialMetricCard({
    super.key,
    required this.title,
    required this.value,
    required this.icon,
    required this.gradient,
    required this.iconColor,
    this.subtitle,
    this.progressValue,
    this.isArea = false,
    this.isCurrency = true,
    this.onTap,
    this.showDetailsButton = false,
    this.onDetailsTap,
  });

  String _formatValue() {
    if (isArea) {
      return '${value.toStringAsFixed(2)} م²';
    } else if (isCurrency) {
      final formatter = NumberFormat.currency(
        symbol: '',
        decimalDigits: 0,
        locale: 'ar_IQ',
      );
      return '${formatter.format(value)} د.ع';
    } else {
      return value.toStringAsFixed(0);
    }
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () {
        if (onTap != null) {
          PlatformUtils.lightImpact();
          onTap!();
        }
      },
      child: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              gradient.colors.first.withOpacity(0.15),
              gradient.colors.last.withOpacity(0.05),
            ],
          ),
          borderRadius: BorderRadius.circular(AppRadius.lgCard),
          border: Border.all(
            color: iconColor.withOpacity(0.2),
            width: 1.5,
          ),
          boxShadow: AppOwnerExtensions.cardShadow(color: iconColor),
        ),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header: Title and Icon
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      title,
                      style: AppTextStyles.labelMedium(color: AppColors.lightTextSecondary).copyWith(
                        color: AppColors.lightTextSecondary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.all(AppSpacing.sm),
                    decoration: BoxDecoration(
                      color: iconColor.withOpacity(0.15),
                      shape: BoxShape.circle,
                    ),
                    child: AppIconWidget(
                      icon,
                      color: iconColor,
                      size: AppOwnerExtensions.iconMd,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),

              // Value
              Text(
                _formatValue(),
                style: AppTextStyles.displayMedium(color: AppColors.lightTextPrimary).copyWith(
                  color: iconColor,
                  fontWeight: FontWeight.w800,
                ),
              ),

              // Subtitle (optional)
              if (subtitle != null) ...[
                const SizedBox(height: AppSpacing.xs),
                Text(
                  subtitle!,
                  style: AppTextStyles.labelMedium(color: AppColors.lightTextHint).copyWith(
                    color: AppColors.lightTextHint,
                  ),
                ),
              ],

              // Progress bar (optional)
              if (progressValue != null) ...[
                const SizedBox(height: AppSpacing.lg),
                ClipRRect(
                  borderRadius: BorderRadius.circular(AppRadius.full),
                  child: TweenAnimationBuilder<double>(
                    tween:
                        Tween(begin: 0.0, end: progressValue!.clamp(0.0, 1.0)),
                    duration: AppOwnerExtensions.durationSlow,
                    curve: AppOwnerExtensions.smoothCurve,
                    builder: (context, value, child) {
                      return LinearProgressIndicator(
                        value: value,
                        backgroundColor: AppColors.logoContainerBackground.withOpacity(0.3),
                        valueColor: AlwaysStoppedAnimation<Color>(iconColor),
                        minHeight: 6,
                      );
                    },
                  ),
                ),
              ],

              // Details button (optional)
              if (showDetailsButton && onDetailsTap != null) ...[
                const SizedBox(height: AppSpacing.lg),
                Divider(
                  height: 1,
                  thickness: 1,
                  color: AppColors.lightDivider.withOpacity(0.5),
                ),
                const SizedBox(height: AppSpacing.sm),
                Material(
                  color: Colors.transparent,
                  child: InkWell(
                    onTap: () {
                      PlatformUtils.lightImpact();
                      onDetailsTap!();
                    },
                    borderRadius: BorderRadius.circular(AppRadius.sm),
                    splashColor: iconColor.withOpacity(0.1),
                    highlightColor: iconColor.withOpacity(0.05),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        vertical: AppSpacing.sm,
                        horizontal: AppSpacing.xs,
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.end,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            'عرض التفاصيل',
                            style: AppTextStyles.labelMedium(color: AppColors.lightTextHint).copyWith(
                              color: iconColor.withOpacity(0.9),
                              fontWeight: FontWeight.w600,
                              fontSize: 13,
                            ),
                          ),
                          const SizedBox(width: AppSpacing.xs),
                          TweenAnimationBuilder<double>(
                            tween: Tween(begin: 0.0, end: 1.0),
                            duration: AppOwnerExtensions.durationFast,
                            curve: AppOwnerExtensions.standardCurve,
                            builder: (context, value, child) {
                              return Transform.translate(
                                offset: Offset(-4 * (1 - value), 0),
                                child: Opacity(
                                  opacity: value,
                                  child: AppIconWidget(
                                    AppIcon.chevronLeftRounded,
                                    color: iconColor.withOpacity(0.9),
                                    size: AppOwnerExtensions.iconSm,
                                  ),
                                ),
                              );
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// Compact metric card for grid layouts
class CompactMetricCard extends StatelessWidget {
  final String title;
  final String value;
  final AppIcon icon;
  final Color color;
  final VoidCallback? onTap;

  const CompactMetricCard({
    super.key,
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () {
        if (onTap != null) {
          PlatformUtils.lightImpact();
          onTap!();
        }
      },
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.lg),
        decoration: PlatformUtils.cardDecoration(
          backgroundColor: AppColors.lightSurface,
          borderColor: color.withOpacity(0.2),
          borderRadius: AppRadius.md,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    title,
                    style: AppTextStyles.labelMedium(color: AppColors.lightTextHint).copyWith(
                      color: AppColors.lightTextHint,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.15),
                    shape: BoxShape.circle,
                  ),
                  child: AppIconWidget(
                    icon,
                    color: color,
                    size: 16,
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.sm),
            Text(
              value,
              style: AppFinanceTextStyles.titleLarge.copyWith(
                color: color,
                fontWeight: FontWeight.w700,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
