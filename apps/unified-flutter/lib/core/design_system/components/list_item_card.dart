import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// List row card with named slots, optional status strip, animated press.
class ListItemCard extends StatefulWidget {
  const ListItemCard({
    super.key,
    required this.child,
    this.leading,
    this.trailing,
    this.title,
    this.subtitle,
    this.statusColor,
    this.onTap,
    this.padding,
  });

  final Widget child;
  final Widget? leading;
  final Widget? trailing;
  final String? title;
  final String? subtitle;
  /// 4px edge strip color (start side in LTR).
  final Color? statusColor;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry? padding;

  @override
  State<ListItemCard> createState() => _ListItemCardState();
}

class _ListItemCardState extends State<ListItemCard> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final surfaceColor = theme.cardTheme.color ?? theme.colorScheme.surface;
    final padding = widget.padding ?? AppSpacing.listItemPadding;

    Widget content;
    if (widget.title != null || widget.leading != null || widget.trailing != null) {
      content = Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          if (widget.leading != null) ...[
            widget.leading!,
            const SizedBox(width: AppSpacing.md),
          ],
          Expanded(
            child: widget.title != null
                ? Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.title!,
                        style: theme.textTheme.titleMedium,
                        overflow: TextOverflow.ellipsis,
                        maxLines: 1,
                      ),
                      if (widget.subtitle != null) ...[
                        const SizedBox(height: AppSpacing.xs),
                        Text(
                          widget.subtitle!,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                          overflow: TextOverflow.ellipsis,
                          maxLines: 1,
                        ),
                      ],
                    ],
                  )
                : widget.child,
          ),
          if (widget.trailing != null) ...[
            const SizedBox(width: AppSpacing.md),
            widget.trailing!,
          ],
        ],
      );
    } else {
      content = widget.child;
    }

    return AnimatedScale(
      scale: _isPressed && widget.onTap != null ? 0.98 : 1.0,
      duration: AppMotion.fast,
      curve: AppMotion.spring,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTapDown: widget.onTap != null
              ? (_) {
                  HapticFeedback.lightImpact();
                  setState(() => _isPressed = true);
                }
              : null,
          onTapUp: widget.onTap != null
              ? (_) => setState(() => _isPressed = false)
              : null,
          onTapCancel: () => setState(() => _isPressed = false),
          onTap: widget.onTap,
          borderRadius: AppRadius.mediumRadius,
          child: Container(
            decoration: BoxDecoration(
              color: surfaceColor,
              borderRadius: AppRadius.mediumRadius,
              boxShadow: AppElevation.shadow(1),
              border: Border.all(
                color: theme.dividerColor.withValues(alpha: 0.4),
                width: 1,
              ),
            ),
            child: ClipRRect(
              borderRadius: AppRadius.mediumRadius,
              child: IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (widget.statusColor != null)
                      Container(
                        width: 4,
                        color: widget.statusColor,
                      ),
                    Expanded(
                      child: Padding(
                        padding: padding,
                        child: content,
                      ),
                    ),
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
