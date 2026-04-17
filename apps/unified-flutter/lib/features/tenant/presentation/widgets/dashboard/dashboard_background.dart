import 'package:flutter/material.dart';
import 'package:almalakya_mobile/shared/widgets/gradient_background.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';

class DashboardBackground extends StatelessWidget {
  final Widget child;

  const DashboardBackground({
    super.key,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    final colors = isDark
        ? [
            const Color(0xFF1a1a2e),
            const Color(0xFF16213e),
            const Color(0xFF0f3460),
          ]
        : [
            AppColors.background(context),
            AppColors.background(context).withOpacity(0.95),
            AppColors.primary(context).withOpacity(0.05),
          ];

    return GradientBackground(
      colors: colors,
      showPattern: true,
      child: child,
    );
  }
}
