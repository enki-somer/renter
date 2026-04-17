import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Form container with premium fintech soft-depth styling
class LoginFormCard extends StatelessWidget {
  final Widget child;

  const LoginFormCard({
    super.key,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        color: isDark ? DesignColors.darkCard : DesignColors.lightCard,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: isDark ? DesignColors.darkDivider : DesignColors.lightNeutral200,
          width: 1,
        ),
        boxShadow: AppElevation.shadow(2),
      ),
      child: child,
    );
  }
}
