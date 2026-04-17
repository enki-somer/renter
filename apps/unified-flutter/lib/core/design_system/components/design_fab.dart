import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// FAB with elevation 4, large radius. Min touch target respected.
class DesignFab extends StatelessWidget {
  const DesignFab({
    super.key,
    required this.onPressed,
    required this.icon,
    this.tooltip,
  });

  final VoidCallback onPressed;
  final Widget icon;
  final String? tooltip;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: AppA11y.minTouchTarget + 8,
      height: AppA11y.minTouchTarget + 8,
      child: FloatingActionButton(
        onPressed: onPressed,
        elevation: AppElevation.level4,
        shape: RoundedRectangleBorder(borderRadius: AppRadius.largeRadius),
        tooltip: tooltip,
        child: icon,
      ),
    );
  }
}
