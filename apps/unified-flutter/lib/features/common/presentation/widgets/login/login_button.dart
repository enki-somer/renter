import 'package:flutter/material.dart';
import 'package:haptic_feedback/haptic_feedback.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';

/// Primary login button with indigo gradient and premium fintech styling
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

class _LoginButtonState extends State<LoginButton>
    with SingleTickerProviderStateMixin {
  late AnimationController _scaleController;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _scaleController = AnimationController(
      vsync: this,
      duration: AppMotion.fast,
    );

    _scaleAnimation = Tween<double>(
      begin: 1.0,
      end: 0.96,
    ).animate(
      CurvedAnimation(
        parent: _scaleController,
        curve: AppMotion.emphasized,
      ),
    );
  }

  @override
  void dispose() {
    _scaleController.dispose();
    super.dispose();
  }

  void _handleTapDown(TapDownDetails details) {
    if (!widget.isLoading && widget.onPressed != null) {
      _scaleController.forward();
    }
  }

  void _handleTapUp(TapUpDetails details) {
    if (!widget.isLoading && widget.onPressed != null) {
      _scaleController.reverse();
    }
  }

  void _handleTapCancel() {
    if (!widget.isLoading) {
      _scaleController.reverse();
    }
  }

  Future<void> _handleTap() async {
    if (widget.isLoading || widget.onPressed == null) return;

    // Trigger haptic feedback
    await Haptics.vibrate(HapticsType.light);

    widget.onPressed!();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isEnabled = !widget.isLoading && widget.onPressed != null;
    final onColor = isDark ? DesignColors.darkOnAccent : DesignColors.lightOnAccent;

    return ScaleTransition(
      scale: _scaleAnimation,
      child: GestureDetector(
        onTapDown: _handleTapDown,
        onTapUp: _handleTapUp,
        onTapCancel: _handleTapCancel,
        onTap: _handleTap,
        child: AnimatedContainer(
          duration: AppMotion.fast,
          curve: AppMotion.emphasized,
          height: 56,
          decoration: BoxDecoration(
            borderRadius: AppRadius.mediumRadius,
            gradient: isEnabled ? AppGradients.primaryGradient : null,
            color: isEnabled ? null : (isDark ? DesignColors.darkDisabled : DesignColors.lightDisabled),
            boxShadow: isEnabled
                ? AppElevation.coloredShadow(
                    isDark ? DesignColors.darkAccent : DesignColors.lightAccent,
                    level: 2,
                  )
                : [],
          ),
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: isEnabled ? _handleTap : null,
              borderRadius: AppRadius.mediumRadius,
              splashColor: onColor.withValues(alpha: 0.2),
              highlightColor: onColor.withValues(alpha: 0.1),
              child: Center(
                child: AnimatedSwitcher(
                  duration: AppMotion.normal,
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
                                valueColor: AlwaysStoppedAnimation<Color>(onColor),
                              ),
                            ),
                            const SizedBox(width: AppSpacing.sm),
                            Text(
                              LoginStrings.loggingIn,
                              style: AppTypography.button(color: onColor),
                            ),
                          ],
                        )
                      : Row(
                          key: const ValueKey('idle'),
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              LoginStrings.loginButton,
                              style: AppTypography.button(color: onColor),
                            ),
                            const SizedBox(width: AppSpacing.sm),
                            Transform(
                              alignment: Alignment.center,
                              transform: Matrix4.diagonal3Values(
                                Directionality.of(context) == TextDirection.rtl ? -1.0 : 1.0,
                                1.0,
                                1.0,
                              ),
                              child: Icon(
                                Icons.arrow_forward_rounded,
                                size: 20,
                                color: onColor,
                              ),
                            ),
                          ],
                        ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
