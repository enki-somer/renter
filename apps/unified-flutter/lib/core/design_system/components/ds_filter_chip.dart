import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Animated filter chip with selection state.
class DsFilterChip extends StatefulWidget {
  const DsFilterChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  State<DsFilterChip> createState() => _DsFilterChipState();
}

class _DsFilterChipState extends State<DsFilterChip>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: AppMotion.fast,
      vsync: this,
    );
    _scaleAnimation = Tween<double>(begin: 1.0, end: 1.05).animate(
      CurvedAnimation(parent: _controller, curve: AppMotion.emphasized),
    );
  }

  @override
  void didUpdateWidget(DsFilterChip oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.selected != widget.selected && widget.selected) {
      _controller.forward();
      Future.delayed(AppMotion.fast, () {
        if (mounted) _controller.reverse();
      });
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final primary = theme.colorScheme.primary;

    return ScaleTransition(
      scale: _scaleAnimation,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () {
            HapticFeedback.selectionClick();
            widget.onTap();
          },
          borderRadius: AppRadius.pillRadius,
          child: AnimatedContainer(
            duration: AppMotion.normal,
            curve: AppMotion.emphasized,
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.sm,
            ),
            decoration: BoxDecoration(
              color: widget.selected
                  ? primary.withValues(alpha: 0.15)
                  : theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.5),
              borderRadius: AppRadius.pillRadius,
              border: Border.all(
                color: widget.selected
                    ? primary.withValues(alpha: 0.5)
                    : theme.colorScheme.outline.withValues(alpha: 0.3),
                width: widget.selected ? 1.5 : 1,
              ),
            ),
            child: Text(
              widget.label,
              style: theme.textTheme.labelLarge?.copyWith(
                fontWeight: widget.selected ? FontWeight.w600 : FontWeight.normal,
                color: widget.selected ? primary : theme.colorScheme.onSurface,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Horizontal scrollable row of filter chips.
class DsFilterChipRow extends StatelessWidget {
  const DsFilterChipRow({
    super.key,
    required this.chips,
    this.padding,
  });

  final List<DsFilterChip> chips;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: padding ?? const EdgeInsets.only(bottom: AppSpacing.xs),
      child: Row(
        children: chips
            .expand((c) => [c, const SizedBox(width: AppSpacing.sm)])
            .toList()
          ..removeLast(),
      ),
    );
  }
}
