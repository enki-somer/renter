import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Card for financial content. Gradient accent strip, optional glow, animated press.
class FinancialCard extends StatefulWidget {
  const FinancialCard({
    super.key,
    required this.child,
    this.onTap,
    this.padding,
    this.glowColor,
    this.isLoading = false,
  });

  final Widget child;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry? padding;
  /// Semantic glow for positive (success) / negative (danger) amounts.
  final Color? glowColor;
  final bool isLoading;

  @override
  State<FinancialCard> createState() => _FinancialCardState();
}

class _FinancialCardState extends State<FinancialCard> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final surfaceColor = theme.cardTheme.color ?? theme.colorScheme.surface;

    final shadows = widget.glowColor != null
        ? AppElevation.coloredShadow(widget.glowColor!, level: 2)
        : AppElevation.shadow(2);

    return AnimatedScale(
      scale: _isPressed && widget.onTap != null ? 0.98 : 1.0,
      duration: AppMotion.fast,
      curve: AppMotion.spring,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTapDown: widget.onTap != null && !widget.isLoading
              ? (_) {
                  HapticFeedback.lightImpact();
                  setState(() => _isPressed = true);
                }
              : null,
          onTapUp: widget.onTap != null ? (_) => setState(() => _isPressed = false) : null,
          onTapCancel: () => setState(() => _isPressed = false),
          onTap: widget.isLoading ? null : widget.onTap,
          borderRadius: AppRadius.largeRadius,
          child: Container(
            decoration: BoxDecoration(
              color: surfaceColor,
              borderRadius: AppRadius.largeRadius,
              boxShadow: shadows,
              border: Border.all(
                color: theme.dividerColor.withValues(alpha: 0.5),
                width: 1,
              ),
            ),
            child: ClipRRect(
              borderRadius: AppRadius.largeRadius,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Container(
                    height: 3,
                    decoration: const BoxDecoration(
                      gradient: AppGradients.primaryGradient,
                    ),
                  ),
                  if (widget.isLoading)
                    ShaderMask(
                      shaderCallback: (bounds) =>
                          AppGradients.cardShimmer(isDark)
                              .createShader(bounds),
                      blendMode: BlendMode.srcATop,
                      child: Opacity(
                        opacity: 0.6,
                        child: Padding(
                          padding: widget.padding ?? AppSpacing.cardPadding,
                          child: widget.child,
                        ),
                      ),
                    )
                  else
                    Padding(
                      padding: widget.padding ?? AppSpacing.cardPadding,
                      child: widget.child,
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
