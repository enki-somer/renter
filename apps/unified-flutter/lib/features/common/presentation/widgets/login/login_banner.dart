import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';

/// Animated error banner for login screen with premium fintech styling
class LoginBanner extends StatefulWidget {
  final String message;
  final VoidCallback? onDismiss;

  const LoginBanner({
    super.key,
    required this.message,
    this.onDismiss,
  });

  @override
  State<LoginBanner> createState() => _LoginBannerState();
}

class _LoginBannerState extends State<LoginBanner>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<Offset> _slideAnimation;
  late Animation<double> _fadeAnimation;
  late Animation<double> _iconRotationAnimation;

  @override
  void initState() {
    super.initState();

    _controller = AnimationController(
      vsync: this,
      duration: AppMotion.normal,
    );

    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, -1),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _controller,
        curve: AppMotion.emphasized,
      ),
    );

    _fadeAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(
      CurvedAnimation(
        parent: _controller,
        curve: const Interval(0.0, 0.5, curve: Curves.easeOut),
      ),
    );

    _iconRotationAnimation = Tween<double>(
      begin: 0.0,
      end: 0.25,
    ).animate(
      CurvedAnimation(
        parent: _controller,
        curve: AppMotion.emphasized,
      ),
    );

    _controller.forward();

    // Auto-dismiss after 4 seconds
    Future.delayed(const Duration(seconds: 4), () {
      if (mounted) {
        _dismiss();
      }
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _dismiss() async {
    await _controller.reverse();
    if (mounted && widget.onDismiss != null) {
      widget.onDismiss!();
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return SlideTransition(
      position: _slideAnimation,
      child: FadeTransition(
        opacity: _fadeAnimation,
        child: Container(
          margin: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
          padding: const EdgeInsets.all(AppSpacing.md),
          decoration: BoxDecoration(
            color: (isDark ? DesignColors.darkDanger : DesignColors.lightDanger).withValues(alpha: 0.12),
            borderRadius: AppRadius.largeRadius,
            border: Border.all(
              color: (isDark ? DesignColors.darkDanger : DesignColors.lightDanger).withValues(alpha: 0.3),
              width: 1,
            ),
            boxShadow: AppElevation.shadow(2),
          ),
          child: Row(
            children: [
              RotationTransition(
                turns: _iconRotationAnimation,
                child: Container(
                  padding: const EdgeInsets.all(AppSpacing.sm),
                  decoration: BoxDecoration(
                    color: (isDark ? DesignColors.darkDanger : DesignColors.lightDanger).withValues(alpha: 0.2),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    Icons.error_outline_rounded,
                    color: isDark ? DesignColors.darkDanger : DesignColors.lightDanger,
                    size: 22,
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: Text(
                  widget.message,
                  style: AppTypography.bodyMedium(
                    color: isDark ? DesignColors.darkTextPrimary : DesignColors.lightTextPrimary,
                  ),
                  textAlign: TextAlign.right,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              IconButton(
                icon: Icon(
                  Icons.close_rounded,
                  size: 20,
                  color: isDark ? DesignColors.darkTextSecondary : DesignColors.lightTextSecondary,
                ),
                onPressed: _dismiss,
                tooltip: LoginStrings.dismissErrorLabel,
                padding: EdgeInsets.zero,
                constraints: const BoxConstraints(
                  minWidth: 32,
                  minHeight: 32,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
