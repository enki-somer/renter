import 'dart:io';
import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';
import 'package:almalakya_mobile/shared/animations/spring_animation.dart';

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
          color: isEnabled
              ? const Color(0xFF1E293B) // on_surface dark
              : const Color(0xFF1E293B).withOpacity(0.45),
          borderRadius: BorderRadius.circular(isIOS ? 20 : 24),
          boxShadow: isEnabled
              ? [
                  BoxShadow(
                    color: const Color(0xFF000000).withOpacity(0.30),
                    blurRadius: 12,
                    offset: const Offset(0, 4),
                  ),
                ]
              : [],
        ),
        child: Material(
          color: Colors.transparent,
          child: Center(
            child: AnimatedSwitcher(
              duration: AppAnimations.fast,
              transitionBuilder: (child, animation) {
                return FadeTransition(opacity: animation, child: child);
              },
              child: widget.isLoading
                  ? Row(
                      key: const ValueKey('loading'),
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2.5,
                            valueColor:
                                AlwaysStoppedAnimation<Color>(Colors.white),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Text(
                          LoginStrings.loggingIn,
                          style: const TextStyle(
                            fontFamily: 'Tajawal',
                            fontSize: 15,
                            fontWeight: FontWeight.w500,
                            color: Colors.white,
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
                          style: const TextStyle(
                            fontFamily: 'Tajawal',
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: Colors.white,
                            letterSpacing: 0.2,
                          ),
                        ),
                        const SizedBox(width: 8),
                        const Icon(
                          Icons.login_rounded,
                          size: 20,
                          color: Color(0xFFE2E8F0), // divider colour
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
