import 'package:flutter/material.dart';
import 'dart:io';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/shared/widgets/glass_container.dart';

/// Form container with glassmorphism styling using design system
class LoginFormCard extends StatelessWidget {
  final Widget child;

  const LoginFormCard({
    super.key,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final primaryColor = theme.primaryColor;

    return GlassContainer(
      padding: AppSpacing.cardPadding(isIOS),
      borderRadius: AppRadius.cardRadiusLarge(isIOS),
      blur: 20,
      opacity: 0.15,
      child: child,
    );
  }
}
