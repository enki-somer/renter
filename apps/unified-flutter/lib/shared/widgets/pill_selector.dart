import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_finance_text_styles.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';
import 'package:almalakya_mobile/features/owner/presentation/utils/platform_utils.dart';

/// Pill-shaped selector component for building/month filters
/// 30px radius, with selected state styling
class PillSelector extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;
  final Widget? leading;
  final Widget? trailing;

  const PillSelector({
    super.key,
    required this.label,
    required this.isSelected,
    required this.onTap,
    this.leading,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () {
        PlatformUtils.lightImpact();
        onTap();
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        curve: Curves.easeOut,
        padding: EdgeInsets.symmetric(
          horizontal: AppSpacing.lg,
          vertical: AppSpacing.md,
        ),
        decoration: BoxDecoration(
          color: isSelected
              ? AppColors.accentEmerald.withValues(alpha: 0.15)
              : AppColors.lightSurface,
          borderRadius: BorderRadius.circular(AppRadius.pill),
          border: Border.all(
            color: isSelected
                ? AppColors.accentEmerald
                : AppColors.lightDivider.withValues(alpha: 0.5),
            width: isSelected ? 1.5 : 1,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (leading != null) ...[
              leading!,
              SizedBox(width: AppSpacing.sm),
            ],
            Text(
              label,
              style: AppFinanceTextStyles.labelMedium.copyWith(
                color: isSelected
                    ? AppColors.accentEmerald
                    : AppColors.lightTextSecondary,
                fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
              ),
            ),
            if (trailing != null) ...[
              SizedBox(width: AppSpacing.sm),
              trailing!,
            ],
          ],
        ),
      ),
    );
  }
}
