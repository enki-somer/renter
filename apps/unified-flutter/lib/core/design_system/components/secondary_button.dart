import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Secondary button size.
enum SecondaryButtonSize {
  small(40),
  medium(48),
  large(56);

  const SecondaryButtonSize(this.height);
  final double height;
}

/// Secondary action: outlined. Animated border on press, ripple with primary.
class SecondaryButton extends StatefulWidget {
  const SecondaryButton({
    super.key,
    required this.label,
    this.onPressed,
    this.size = SecondaryButtonSize.medium,
    this.leading,
    this.trailing,
  });

  final String label;
  final VoidCallback? onPressed;
  final SecondaryButtonSize size;
  final Widget? leading;
  final Widget? trailing;

  @override
  State<SecondaryButton> createState() => _SecondaryButtonState();
}

class _SecondaryButtonState extends State<SecondaryButton> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final primary = theme.colorScheme.primary;
    final minH = widget.size.height;

    return AnimatedContainer(
      duration: AppMotion.fast,
      curve: AppMotion.emphasized,
      decoration: BoxDecoration(
        border: Border.all(
          color: _isPressed ? primary : theme.colorScheme.outline,
          width: _isPressed ? 2 : 1,
        ),
        borderRadius: AppRadius.mediumRadius,
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTapDown: widget.onPressed != null
              ? (_) {
                  HapticFeedback.lightImpact();
                  setState(() => _isPressed = true);
                }
              : null,
          onTapUp: widget.onPressed != null
              ? (_) => setState(() => _isPressed = false)
              : null,
          onTapCancel: () => setState(() => _isPressed = false),
          onTap: widget.onPressed,
          borderRadius: AppRadius.mediumRadius,
          splashColor: primary.withValues(alpha: 0.12),
          highlightColor: primary.withValues(alpha: 0.08),
          child: SizedBox(
            height: minH,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
              child: Center(
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (widget.leading != null) ...[
                      IconTheme.merge(
                        data: IconThemeData(
                          size: 20,
                          color: widget.onPressed != null
                              ? primary
                              : theme.colorScheme.onSurfaceVariant,
                        ),
                        child: widget.leading!,
                      ),
                      const SizedBox(width: AppSpacing.sm),
                    ],
                    Text(
                      widget.label,
                      style: AppTypography.button(
                        color: widget.onPressed != null
                            ? primary
                            : theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                    if (widget.trailing != null) ...[
                      const SizedBox(width: AppSpacing.sm),
                      IconTheme.merge(
                        data: IconThemeData(
                          size: 20,
                          color: widget.onPressed != null
                              ? primary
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
    );
  }
}
