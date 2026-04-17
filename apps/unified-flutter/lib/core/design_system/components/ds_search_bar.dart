import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Search bar with frosted glass surface, optional expand animation.
class DsSearchBar extends StatefulWidget {
  const DsSearchBar({
    super.key,
    required this.controller,
    this.hintText = 'بحث...',
    this.onChanged,
    this.onSubmitted,
    this.autofocus = false,
    this.expandable = false,
  });

  final TextEditingController controller;
  final String hintText;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final bool autofocus;
  final bool expandable;

  @override
  State<DsSearchBar> createState() => _DsSearchBarState();
}

class _DsSearchBarState extends State<DsSearchBar> {
  bool _isFocused = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Focus(
      onFocusChange: (focused) => setState(() => _isFocused = focused),
      child: ClipRRect(
        borderRadius: AppRadius.mediumRadius,
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 8, sigmaY: 8),
          child: Container(
            decoration: BoxDecoration(
              color: theme.colorScheme.surfaceContainerHighest.withValues(
                alpha: isDark ? 0.6 : 0.7,
              ),
              borderRadius: AppRadius.mediumRadius,
              border: Border.all(
                color: _isFocused
                    ? theme.colorScheme.primary.withValues(alpha: 0.5)
                    : theme.colorScheme.outline.withValues(alpha: 0.2),
                width: _isFocused ? 1.5 : 1,
              ),
            ),
            child: TextField(
              controller: widget.controller,
              onChanged: widget.onChanged,
              onSubmitted: widget.onSubmitted,
              autofocus: widget.autofocus,
              decoration: InputDecoration(
                hintText: widget.hintText,
                prefixIcon: Icon(
                  _isFocused ? Icons.arrow_back_rounded : Icons.search_rounded,
                  size: 22,
                  color: theme.colorScheme.onSurfaceVariant,
                ),
                border: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: AppSpacing.md,
                  vertical: AppSpacing.sm + 4,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
