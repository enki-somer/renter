import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_text_styles.dart';

/// Skip button for onboarding
class SkipButton extends StatelessWidget {
  final VoidCallback onPressed;

  const SkipButton({
    super.key,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return TextButton(
      onPressed: onPressed,
      style: TextButton.styleFrom(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        foregroundColor: AppColors.lightTextSecondary,
      ),
      child: Text(
        'تخطي',
        style: AppTextStyles.bodyMedium(
          color: AppColors.lightTextSecondary,
        ),
      ),
    );
  }
}
