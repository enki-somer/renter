import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Snackbar type for semantic styling.
enum DesignSnackbarType {
  info,
  success,
  warning,
  error,
}

/// Snackbar with typed variants, colored icon, slide-up animation.
class DesignSnackbar {
  static void show(
    BuildContext context,
    String message, {
    DesignSnackbarType type = DesignSnackbarType.info,
    bool isError = false,
  }) {
    final effectiveType = isError ? DesignSnackbarType.error : type;
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    final (IconData icon, Color color) = switch (effectiveType) {
      DesignSnackbarType.info => (
          Icons.info_outline_rounded,
          isDark ? DesignColors.darkInfo : DesignColors.lightInfo,
        ),
      DesignSnackbarType.success => (
          Icons.check_circle_outline_rounded,
          isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess,
        ),
      DesignSnackbarType.warning => (
          Icons.warning_amber_rounded,
          isDark ? DesignColors.darkWarning : DesignColors.lightWarning,
        ),
      DesignSnackbarType.error => (
          Icons.error_outline_rounded,
          isDark ? DesignColors.darkDanger : DesignColors.lightDanger,
        ),
    };

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            Icon(icon, color: color, size: 22),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: Text(
                message,
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
            ),
          ],
        ),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: AppRadius.mediumRadius),
        margin: const EdgeInsets.all(AppSpacing.md),
        backgroundColor: theme.colorScheme.surfaceContainerHighest,
      ),
    );
  }
}
