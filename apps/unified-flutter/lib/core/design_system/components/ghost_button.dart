import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Ghost button size.
enum GhostButtonSize {
  small(40),
  medium(48),
  large(56);

  const GhostButtonSize(this.height);
  final double height;
}

/// Ghost / text-only button. No fill, no border. Press animates opacity.
class GhostButton extends StatefulWidget {
  const GhostButton({
    super.key,
    required this.label,
    this.onPressed,
    this.size = GhostButtonSize.medium,
    this.leading,
    this.trailing,
  });

  final String label;
  final VoidCallback? onPressed;
  final GhostButtonSize size;
  final Widget? leading;
  final Widget? trailing;

  @override
  State<GhostButton> createState() => _GhostButtonState();
}

class _GhostButtonState extends State<GhostButton> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final color = widget.onPressed != null
        ? theme.colorScheme.primary
        : theme.colorScheme.onSurfaceVariant;
    final minH = widget.size.height;

    return AnimatedOpacity(
      opacity: _isPressed ? 0.7 : 1.0,
      duration: AppMotion.fast,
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
          splashColor: color.withValues(alpha: 0.12),
          highlightColor: color.withValues(alpha: 0.08),
          child: SizedBox(
            height: minH,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
              child: Center(
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (widget.leading != null) ...[
                      IconTheme.merge(
                        data: IconThemeData(size: 20, color: color),
                        child: widget.leading!,
                      ),
                      const SizedBox(width: AppSpacing.sm),
                    ],
                    Text(
                      widget.label,
                      style: AppTypography.button(color: color),
                    ),
                    if (widget.trailing != null) ...[
                      const SizedBox(width: AppSpacing.sm),
                      IconTheme.merge(
                        data: IconThemeData(size: 20, color: color),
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
