import 'package:flutter/material.dart';
import 'dart:io';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';
import 'package:almalakya_mobile/shared/animations/spring_animation.dart';

/// Primary login button with loading state and platform-adaptive behavior
class LoginButton extends StatefulWidget {
  final VoidCallback? onPressed;
  final bool isLoading;

  const LoginButton({
    super.key,
    required this.onPressed,
    this.isLoading = false,
  });

  @override
  State<LoginButton> createState() => _LoginButtonState();
}

class _LoginButtonState extends State<LoginButton> {
  Future<void> _handleTap() async {
    if (widget.isLoading || widget.onPressed == null) return;

    await HapticUtils.buttonPress();
    widget.onPressed!();
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final primaryColor = Theme.of(context).primaryColor;
    final isEnabled = !widget.isLoading && widget.onPressed != null;

    return SpringAnimation(
      trigger: false,
      scale: AppAnimations.scalePressed,
      onPressed: _handleTap,
      child: AnimatedContainer(
        duration: AppAnimations.fast,
        curve: AppAnimations.smoothOut,
        height: 56,
        decoration: BoxDecoration(
          gradient: isEnabled
              ? AppColors.primaryGradient(primaryColor)
              : LinearGradient(
                  colors: [
                    AppColors.gray.withOpacity(0.3),
                    AppColors.gray.withOpacity(0.2),
                  ],
                ),
          borderRadius: AppRadius.buttonRadius(isIOS),
          boxShadow: isEnabled
              ? AppShadows.colored(primaryColor, opacity: 0.3)
              : AppShadows.none,
        ),
        child: Material(
          color: Colors.transparent,
          child: Center(
            child: AnimatedSwitcher(
              duration: AppAnimations.fast,
              transitionBuilder: (child, animation) {
                return FadeTransition(
                  opacity: animation,
                  child: child,
                );
              },
              child: widget.isLoading
                  ? Row(
                      key: const ValueKey('loading'),
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2.5,
                            valueColor: AlwaysStoppedAnimation<Color>(
                              Colors.white,
                            ),
                          ),
                        ),
                        AppSpacing.hSm,
                        Text(
                          LoginStrings.loggingIn,
                          style: AppTypography.bodyStyle(
                            color: Colors.white,
                            weight: AppTypography.medium,
                          ),
                        ),
                      ],
                    )
                  : Row(
                      key: const ValueKey('idle'),
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          LoginStrings.loginButton,
                          style: AppTypography.bodyStyle(
                            color: Colors.white,
                            weight: AppTypography.semiBold,
                          ),
                        ),
                        AppSpacing.hSm,
                        Icon(
                          Icons.arrow_back_rounded,
                          size: 20,
                          color: Colors.white,
                        ),
                      ],
                    ),
            ),
          ),
        ),
      ),
    );
  }
}
