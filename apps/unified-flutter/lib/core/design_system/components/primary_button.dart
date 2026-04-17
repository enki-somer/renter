import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Primary button size.
enum PrimaryButtonSize {
  small(40),
  medium(48),
  large(56);

  const PrimaryButtonSize(this.height);
  final double height;
}

/// Primary CTA. Gradient fill, press scale, loading state, icon slots.
class PrimaryButton extends StatefulWidget {
  const PrimaryButton({
    super.key,
    required this.label,
    this.onPressed,
    this.isLoading = false,
    this.size = PrimaryButtonSize.medium,
    this.leading,
    this.trailing,
    this.gradient,
  });

  final String label;
  final VoidCallback? onPressed;
  final bool isLoading;
  final PrimaryButtonSize size;
  final Widget? leading;
  final Widget? trailing;
  final Gradient? gradient;

  @override
  State<PrimaryButton> createState() => _PrimaryButtonState();
}

class _PrimaryButtonState extends State<PrimaryButton> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final gradient = widget.gradient ?? AppGradients.primaryGradient;
    final onColor = theme.colorScheme.onPrimary;
    final minH = widget.size.height;

    return AnimatedScale(
      scale: _isPressed ? 0.96 : 1.0,
      duration: AppMotion.fast,
      curve: AppMotion.emphasized,
      child: SizedBox(
        height: minH,
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTapDown: widget.onPressed != null && !widget.isLoading
                ? (_) {
                    HapticFeedback.lightImpact();
                    setState(() => _isPressed = true);
                  }
                : null,
            onTapUp: widget.onPressed != null && !widget.isLoading
                ? (_) => setState(() => _isPressed = false)
                : null,
            onTapCancel: () => setState(() => _isPressed = false),
            onTap: widget.isLoading
                ? null
                : widget.onPressed,
            borderRadius: AppRadius.mediumRadius,
            splashColor: onColor.withValues(alpha: 0.2),
            highlightColor: onColor.withValues(alpha: 0.1),
            child: Container(
              decoration: BoxDecoration(
                gradient: widget.onPressed != null && !widget.isLoading
                    ? gradient
                    : LinearGradient(
                        colors: [
                          theme.colorScheme.surfaceContainerHighest,
                          theme.colorScheme.surfaceContainerHighest,
                        ],
                      ),
                borderRadius: AppRadius.mediumRadius,
                boxShadow: AppElevation.shadow(2),
              ),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                child: Center(
                  child: AnimatedSwitcher(
                    duration: AppMotion.normal,
                    child: widget.isLoading
                        ? SizedBox(
                            key: const ValueKey('loading'),
                            height: 24,
                            width: 24,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: widget.onPressed != null
                                  ? onColor
                                  : theme.colorScheme.onSurfaceVariant,
                            ),
                          )
                        : Row(
                            key: const ValueKey('content'),
                            mainAxisSize: MainAxisSize.min,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              if (widget.leading != null) ...[
                                IconTheme.merge(
                                  data: IconThemeData(
                                    size: 20,
                                    color: widget.onPressed != null && !widget.isLoading
                                        ? onColor
                                        : theme.colorScheme.onSurfaceVariant,
                                  ),
                                  child: widget.leading!,
                                ),
                                const SizedBox(width: AppSpacing.sm),
                              ],
                              Text(
                                widget.label,
                                style: AppTypography.button(color: widget.onPressed != null && !widget.isLoading
                                    ? onColor
                                    : theme.colorScheme.onSurfaceVariant),
                              ),
                              if (widget.trailing != null) ...[
                                const SizedBox(width: AppSpacing.sm),
                                IconTheme.merge(
                                  data: IconThemeData(
                                    size: 20,
                                    color: widget.onPressed != null && !widget.isLoading
                                        ? onColor
                                        : theme.colorScheme.onSurfaceVariant,
                                  ),
                                  child: widget.trailing!,
                                ),
                              ],
                            ],
                          ),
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
